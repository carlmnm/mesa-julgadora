const el = id => document.getElementById(id);
let panelData;

async function api(path,body) {
    const res = await fetch('/api/'+path,body ? {
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
    } : {});
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Falha ao acessar a urna.');
    return data;
}

async function handle(task) {
    try { await task(); }
    catch (e) { mostrarAviso(e.message); }
}

async function backHome() {
    await handle(async()=>{
        appData = await api('my-votes');
        myVotes = Object.fromEntries(appData.votes.map(v=>[v.school,v]));
        urnaEncerrada = appData.closed;
        el('schoolTitle').textContent = 'Desfiles · '+appData.year;
        renderSchools();
        showScreen('schools-screen');
    });
}

function openPanel() {
    handle(async()=>{ await loadPanel(); showScreen('panel'); });
}
function refreshPanel() { handle(loadPanel); }

async function loadPanel() {
    const d = panelData = await api('admin');
    el('panelTitle').textContent = d.year + (d.closed?' · Encerrada':' · Aberta');
    const complete = d.progress.filter(p=>!p.missing.length).length;
    el('summary').textContent = complete+' de '+d.progress.length+' jurados concluíram · '+d.count+' avaliações salvas';
    el('progress').innerHTML = d.progress.map(p=>
        '<p><b>'+escaparHtml(p.name)+'</b> · '+(d.schools.length-p.missing.length)+'/'+d.schools.length+
        '<br><small>'+(p.missing.length?'Faltam '+p.missing.map(escaparHtml).join(', '):'✓ Concluído')+'</small></p>').join('');
    el('closeVote').hidden = d.closed;
    el('report').hidden = el('reopen').hidden = !d.closed;
    el('backup').href = '/api/backup?year='+d.year;
    el('members').replaceChildren();
    for (const {name} of d.progress) {
        if (name==='charles') continue;
        const item = document.createElement('details');
        item.innerHTML = '<summary></summary><form><label>Redefinir senha<input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label><button>Salvar nova senha</button></form><button class="secondary">Remover acesso</button>';
        item.querySelector('summary').textContent = name;
        item.querySelector('form').onsubmit = e=>{
            e.preventDefault();
            manage({name,password:e.target.elements.password.value,action:'edit'});
        };
        const rename = document.createElement('button');
        rename.textContent = 'Editar nome de usuário';
        rename.className = 'secondary';
        rename.onclick = ()=>{
            const next = prompt('Novo nome de usuário',name);
            if (next && next!==name) manage({action:'rename',name,next});
        };
        item.insertBefore(rename,item.querySelector('form'));
        item.lastElementChild.onclick = ()=>{
            if(confirm('Remover o acesso de '+name+'? Os votos serão preservados.')) manage({name,action:'remove'});
        };
        el('members').append(item);
    }
    const locked = d.closed || d.count>0;
    el('lock').textContent = locked?'Para preservar os votos, edite apenas em uma urna aberta e vazia.':'Um nome por linha. Salve antes do primeiro voto.';
    for (const field of ['schools','criteria']) el('settings').elements[field].value=d[field].join('\n');
    for(const input of el('settings').elements) input.disabled=locked;
    const year = el('newYear').elements.year;
    year.min = year.value = d.year+1;
    el('newYear').querySelector('button').disabled = !d.closed;
    el('archives').innerHTML = d.history.map(y=>'<button onclick="showResults('+y+')">Resultados de '+y+'</button><a href="/api/backup?year='+y+'">Baixar votos de '+y+'</a>').join('') || 'Nenhuma edição arquivada.';
}

function manage(body) {
    handle(async()=>{
        await api('account',body);
        el('accountForm').reset();
        await loadPanel();
        mostrarAviso({rename:'Nome atualizado.',create:'Jurado cadastrado.',edit:'Senha atualizada.',remove:'Acesso removido.'}[body.action]);
    });
}
el('accountForm').onsubmit = e=>{
    e.preventDefault();
    manage({...Object.fromEntries(new FormData(e.target)),action:'create'});
};
el('passForm').onsubmit = e=>{
    e.preventDefault();
    handle(async()=>{
        await api('password',Object.fromEntries(new FormData(e.target)));
        e.target.reset();
        mostrarAviso('Senha atualizada.');
    });
};
el('settings').onsubmit = e=>{
    e.preventDefault();
    const lines = key=>e.target.elements[key].value.split('\n').map(v=>v.trim()).filter(Boolean);
    handle(async()=>{
        await api('config',{stamp:panelData.stamp,schools:lines('schools'),criteria:lines('criteria')});
        await loadPanel();
        mostrarAviso('Configuração salva.');
    });
};
el('newYear').onsubmit = e=>{
    e.preventDefault();
    const year = Number(e.target.elements.year.value);
    if(confirm('Arquivar '+panelData.year+' e abrir '+year+'? Edições arquivadas ficam apenas para consulta.'))
        handle(async()=>{await api('new',{year,stamp:panelData.stamp}); await loadPanel();});
};
function reopenVote(){
    if(confirm('Permitir novos votos e alterações nesta edição?'))
        handle(async()=>{await api('reopen',{stamp:panelData.stamp}); await loadPanel();});
}
function finishVote(){
    handle(async()=>{
        await loadPanel();
        const pending = panelData.progress.filter(p=>p.missing.length).map(p=>p.name);
        if (!confirm('Encerrar a votação de '+panelData.year+'?')) return;
        if (pending.length && !confirm('Ainda faltam avaliações de '+pending.join(', ')+'. Encerrar mesmo assim?')) return;
        await api('encerrar-votacao',{stamp:panelData.stamp,force:!!pending.length});
        await loadPanel();
        showResults();
    });
}
function showResults(year=panelData.year){
    handle(async()=>renderReport(await api('results?year='+year)));
}
