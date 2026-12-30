// A posição no catálogo identifica o prêmio nas edições já salvas.
const groups = ['Mesa julgadora','Comentários','Na avenida','Encontros e desencontros','Contra o relógio','Clássicos da mesa'];
const catalog = `
Bolsa Dez|O dinheiro é público e a nota também. Distribuiu nota máxima sem responsabilidade fiscal.
Carrasco de São João do Sabugi|Acordou e escolheu a violência.
Em cima do muro|Não agradou, não desagradou e não se comprometeu com absolutamente nada.
Mega-Sena|A Caixa Econômica Federal agradece a variedade numérica.
Inimigo do povo|A democracia venceu, apesar dos seus esforços.
Defensor das causas perdidas|Quando ninguém mais acreditava, ainda enxergava potencial.
Mãe Dináh|Adivinhou o rumo da apuração. A Polícia Federal investigará.
Voto vencido|Se dependesse dessa pessoa, o resultado seria outro. Felizmente, vivemos numa democracia.
Clubista do ano|A imparcialidade ficou em casa. Veio de jurado e vestido de torcida organizada.
Coração de gelo|A perfeição existe, mas aparentemente não passou por São João do Sabugi.
Coração de mãe|Todo mundo merece um lugar no pódio e um pedaço de bolo.
Fiscal da ABNT|Encontrou uma nota de confiança e decidiu construir uma carreira em cima dela.
O próprio meme|Não veio pelo patriotismo. Veio pelo entretenimento.
Presidente da Comissão de Fechação|Reconhece uma diva a quilômetros de distância.
Surdo de Taubaté|Nenhuma bateria foi capaz de sensibilizar esse coração.
Miranda Priestly do Seridó|Flores? Na primavera? Que inovador.
Paulo Freire da avenida|Enquanto vocês viam um desfile, essa pessoa via uma oportunidade pedagógica.
Nada me impressiona|Assistiu a tudo com a expressão de quem aguarda atendimento no INSS.
Machado de Assis do Seridó|A Academia Brasileira de Letras já foi comunicada.
Twitter em 2009|Tanta emoção em tão poucas teclas.
Fiscal de tudo|Não deixou passar absolutamente nada. O Ministério Público deseja conhecer seu trabalho.
KKKKKKK Awards|Achou graça até onde não tinha.
Calma, Beyoncé!|Digitou como se estivesse anunciando o fim dos tempos.
GRITANDO BAIXO|O teclado estava funcionando perfeitamente. A estabilidade emocional permanece sob investigação.
Central de questionamentos|Veio com dúvidas e aparentemente saiu com ainda mais.
Uma imagem vale mil palavras|A língua portuguesa foi oficialmente substituída por hieróglifos digitais.
Redação do ENEM|Só faltou apresentar uma proposta de intervenção respeitando os direitos humanos.
Entretenimento puro|Garantiu assunto para o almoço de domingo.
Serviu tudo|Entregou conceito, execução e uma quantidade irresponsável de autoestima.
São Paulo Fashion Week|A avenida virou passarela e ninguém avisou à Victoria’s Secret.
Rock in Rio do Seridó|O cachê ainda não foi divulgado, mas a apresentação foi digna de palco principal.
Coreia do Norte|Até os pensamentos pareciam estar marchando juntos.
Muito conceito, pouca compreensão|A proposta era tão inovadora que até hoje estamos tentando entender.
Racha da mesa julgadora|Dividiu opiniões, destruiu amizades e quase encerrou o grupo do WhatsApp.
Paz mundial|Pela primeira vez na história, esse grupo concordou com alguma coisa.
Instagramável|Nas fotos ficou tudo perfeito. Ainda bem que fotografia não tem movimento.
Campeão moral|Ganhou várias batalhas e perdeu a guerra.
O importante é participar|E participou.
Vice de respeito|Perdeu por tão pouco que já pode solicitar a recontagem.
Favorito da arquibancada|O STF ainda não se pronunciou, mas o povo já decidiu.
Falado sim, esquecido jamais|Pode até não levar o troféu, mas levou a atenção de todo mundo.
Passou e ninguém viu|Há testemunhas de que participou.
Almas gêmeas|Já podem dividir a mesma conta.
Inimigos naturais|A convivência permanece um mistério.
Copiou, só não fez igual|Coincidência estatística ou cola descarada? O conselho de ética decidirá.
Maria vai com as outras|Uma representação estatisticamente precisa da opinião pública.
Extraterrestre|Assistiu a um desfile que aparentemente não foi transmitido para o restante da mesa.
O voto que decidiu a eleição|Se essa pessoa tivesse ficado em casa, estaríamos comemorando outro resultado. A democracia é muito delicada.
Efeito borboleta|Uma única pessoa foi capaz de alterar a ordem constitucional da avenida.
Amor não correspondido|Enxergou beleza onde o restante da mesa enxergou um problema.
Precisão cirúrgica|Uma calculadora científica disfarçada de ser humano.
Do céu ao inferno|Como cabe tanta emoção na mesma ficha?
A nota da discórdia|Estamos verificando se todos estavam na mesma avenida.
Unanimidade nacional|Aconteceu o impossível. Registrem a data.
The Flash|Terminou antes de a última alegoria desaparecer no horizonte.
Internet Explorer|A apuração só não saiu ontem porque estávamos esperando essa criatura.
Indecisão é meu sobrenome|Mudou tanto de opinião que quase precisou de uma urna exclusiva.
Convicções inabaláveis|Pode até estar errado, mas está errado com muita segurança.
Aos 45 do segundo tempo|Salvou a democracia por uma questão de segundos.
Voto expresso|A velocidade de julgamento supera qualquer tribunal brasileiro.
Funcionário fantasma|Compareceu apenas para garantir a presença.
Foi comprar uma água|Saiu rapidinho e retornou em outra era geológica.
Tá amando todo mundo|Amando tudo e todes. Distribuiu generosidade nas notas.
Tá achando o mundo azedo|Nam, desfile véi pôdi.
Morde e assopra|Esculhamba mas também faz uma graça.
Mais ou menos|Mais ou menos ok, mais ou menos bacana.
O diferentão|Elu sabe de algo que nós não sabemos.
Autor do Manifesto|Tinha muita coisa entalada. Já pode postar a carta aberta?
Voto de silêncio|Meu silêncio é uma poesia, eu calada sou uma poeta. — Mara Maravilha
`.trim().split('\n').map((line,i)=>{
  const [title,text] = line.split('|');
  return {id:i+1,title,text,enabled:true,group:[18,27,42,54,62,69].findIndex(end=>i<end)};
});

function apurar({votes,schools,criteria,visitors=[],ended,preferences={}}) {
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const avg=a=>sum(a)/a.length;
  const sd=a=>{const m=avg(a);return Math.sqrt(avg(a.map(x=>(x-m)**2)))};
  const fmt=x=>x.toFixed(2).replace('.',',');
  const clock=t=>new Date(t).toLocaleTimeString('pt-BR',{timeZone:'America/Fortaleza'});
  const duration=ms=>ms<1000?ms+' ms':Math.floor(ms/60000)+' min '+((ms%60000)/1000).toFixed(1).replace('.',',')+' s';
  const count=(s,re)=>(s.match(re)||[]).length;
  const rows=votes.map(v=>({...v,mean:avg(Object.values(v.scores)),comment:(v.comment||'').trim()}));
  const players=[...new Set(rows.map(v=>v.user))].map(name=>{
    const list=rows.filter(v=>v.user===name),notes=list.flatMap(v=>Object.values(v.scores));
    const comments=list.map(v=>v.comment).filter(Boolean);
    return {name,list,notes,comments,str:comments.join(' '),mean:avg(notes),dev:sd(notes)};
  });
  const full=players.filter(p=>p.list.length===schools.length);
  const entries=schools.map(name=>{
    const list=rows.filter(v=>v.school===name);
    return {name,list,mean:avg(list.flatMap(v=>Object.values(v.scores))),dev:sd(list.map(v=>v.mean)),
      comments:list.filter(v=>v.comment).length};
  }).filter(s=>s.list.length);
  const result=[];
  function pick(id,pool,metric,proof,low=false,positive=false){
    const def=catalog[id-1], item={...def,...preferences[id]};
    if(!item.enabled)return;
    const values=pool.map(p=>({p,value:metric(p)})).filter(r=>Number.isFinite(r.value)&&(!positive||r.value>0));
    if(!values.length)return;
    const best=values.reduce((a,b)=>(low?a.value<b.value:a.value>b.value)?a:b).value;
    const winners=values.filter(r=>Math.abs(r.value-best)<1e-9).map(({p,value})=>({
      name:p.name,proof:proof(p,value)
    }));
    result.push({...item,winners});
  }
  const each=(id,pool,proof)=>pick(id,pool,()=>1,proof);
  const most=(id,metric,label,pool=players)=>pick(id,pool,metric,(p,n)=>n+' '+label,false,true);
  const key=label=>criteria.find(c=>c.toLowerCase()===label.toLowerCase());
  const by=(p,label)=>p.list.map(v=>v.scores[key(label)]);
  const noteCount=(id,test,label)=>pick(id,players,p=>p.notes.filter(test).length,
    (p,n)=>n+' de '+p.notes.length+' notas '+label,false,true);
  noteCount(1,x=>x===10,'iguais a 10');
  noteCount(2,x=>x<5,'abaixo de 5');
  noteCount(3,x=>x===5||x===6,'entre 5 e 6');
  most(4,p=>new Set(p.notes).size,'notas distintas de 10 possíveis');
  const ranked=entries.map(s=>({...s,score:+s.mean.toFixed(2)})).sort((a,b)=>b.score-a.score);
  const first=ranked[0], last=ranked.at(-1);
  const contest=ranked.length>=2 && first.score>last.score;
  const solo=contest && first.score>ranked[1].score;
  function extremes(id,s,low){
    if(s.list.length>1)pick(id,s.list.map(v=>({...v,name:v.user})),v=>v.mean,
      (v,n)=>s.name+' · '+fmt(n)+' contra média '+fmt(s.mean),low);
  }
  if(solo)extremes(5,first,true);
  if(contest && ranked.at(-2).score>last.score)extremes(6,last,false);
  const rank=(a,n)=>1+a.filter(x=>x>n).length;
  const distance=(a,b)=>sum(a.map((x,i)=>Math.abs(rank(a,x)-rank(b,b[i]))));
  const official=ranked.map(s=>s.score);
  if(contest){
    const diff=p=>distance(official,ranked.map(s=>+p.list.find(v=>v.school===s.name).mean.toFixed(2)));
    for(const id of [7,8])pick(id,full,diff,(p,n)=>n+' posições de diferença somadas em '+schools.length+' desfiles',id===7,id===8);
  }
  {
    const favorites=players.filter(p=>p.list.length>=2).map(p=>({...p,sorted:[...p.list].sort((a,b)=>b.mean-a.mean)})).filter(p=>p.sorted[0].mean>p.sorted[1].mean);
    pick(9,favorites,p=>p.sorted[0].mean-avg(p.sorted.slice(1).map(v=>v.mean)),
      (p,n)=>p.sorted[0].school+' · '+fmt(p.sorted[0].mean)+' contra '+fmt(p.sorted[0].mean-n)+' nos demais',false,true);
  }
  each(10,players.filter(p=>!p.notes.includes(10)),p=>'Nenhum 10 em '+p.notes.length+' notas');
  each(11,players.filter(p=>Math.min(...p.notes)>=7),p=>'Mínima '+Math.min(...p.notes)+' em '+p.notes.length+' notas');
  const freq=players.flatMap(p=>[...new Set(p.notes)].map(x=>({name:p.name,x,n:p.notes.filter(y=>x===y).length})));
  pick(12,freq.filter(p=>p.n>1),p=>p.n,p=>'Nota '+p.x+' repetida '+p.n+' vezes');
  if(key('Polêmica'))most(13,p=>by(p,'Polêmica').filter(x=>x===10).length,'notas 10 em Polêmica');
  const criterion=(id,pool,label,low=false)=>{
    if(key(label))pick(id,pool,p=>avg(by(p,label)),(p,n)=>label+' · média '+fmt(n)+' em '+p.list.length+' avaliações',low);
  };
  ['Fechação','Fanfarra','Figurino','Relevância','Aplausos'].forEach((label,i)=>criterion(14+i,players,label,[1,2,4].includes(i)));
  const comments=rows.filter(v=>v.comment).map(v=>({...v,name:v.user}));
  for(const id of [19,20])pick(id,comments,v=>[...v.comment].length,(v,n)=>n+' caracteres sobre '+v.school,id===20);
  each(21,full.filter(p=>p.comments.length===schools.length),p=>p.comments.length+' de '+schools.length+' desfiles comentados');
  most(22,p=>count(p.str,/k{3,}|(?:ha){2,}h?|(?:rs){2,}|(?:hua){2,}/gi),'sequências de risadas');
  most(23,p=>count(p.str,/!/g),'exclamações');
  pick(24,players,p=>count(p.str,/\p{Lu}/gu)/count(p.str,/\p{L}/gu),(p,n)=>fmt(100*n)+'% das letras em maiúsculas',false,true);
  most(25,p=>count(p.str,/\?/g),'interrogações');
  const segmenter=Intl.Segmenter ? new Intl.Segmenter('pt-BR') : {segment:s=>Array.from(s,segment=>({segment}))};
  most(26,p=>[...segmenter.segment(p.str)].filter(x=>/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(x.segment)).length,'emojis');
  pick(27,players,p=>count(p.str,/[\p{L}\p{N}]+/gu)/p.comments.length,(p,n)=>fmt(n)+' palavras por comentário',false,true);
  ['Polêmica','Fechação','Figurino','Fanfarra','Sincronia'].forEach((label,i)=>criterion(28+i,entries,label));
  criterion(40,entries,'Aplausos');
  for(const [id,a,b] of [[33,'Originalidade','Relevância'],[36,'Figurino','Evolução']]){
    if(key(a)&&key(b))pick(id,entries.filter(s=>avg(by(s,a))>=7 && avg(by(s,b))<7),
      s=>avg(by(s,a))-avg(by(s,b)),s=>a+' '+fmt(avg(by(s,a)))+' · '+b+' '+fmt(avg(by(s,b))));
  }
  for(const id of [34,35])pick(id,entries.filter(s=>s.list.length>1),s=>s.dev,
    (s,n)=>'Desvio padrão das médias de '+s.list.length+' jurados · '+fmt(n),id===35,id===34);
  if(contest){
    const wins=s=>criteria.filter(c=>avg(by(s,c))===Math.max(...entries.map(e=>avg(by(e,c)))));
    pick(37,ranked.filter(s=>s.score<first.score),s=>wins(s).length,
      (s,n)=>n+' primeiras colocações · '+wins(s).join(', '),false,true);
    each(38,ranked.filter(s=>s.score===last.score),s=>'Média '+fmt(s.score)+' em '+s.list.length+' avaliações');
    if(solo && first.score-ranked[1].score<=0.25000001)
      each(39,ranked.filter(s=>s.score===ranked[1].score),s=>fmt(first.score-s.score)+' ponto atrás de '+first.name);
  }
  if(comments.length)for(const id of [41,42])pick(id,entries,s=>s.comments,(s,n)=>n+' comentários em '+s.list.length+' avaliações',id===42);
  const pairs=[];
  players.forEach((p,i)=>players.slice(i+1).forEach(q=>{
    const gaps=[];
    for(const v of p.list){
      const other=q.list.find(w=>w.school===v.school);
      if(other)for(const c of criteria)gaps.push(Math.abs(v.scores[c]-other.scores[c]));
    }
    if(gaps.length)pairs.push({name:p.name+' & '+q.name,n:gaps.length,mean:avg(gaps),same:gaps.filter(x=>!x).length});
  }));
  for(const id of [43,44])pick(id,pairs,p=>p.mean,(p,n)=>'Diferença média de '+fmt(n)+' em '+p.n+' notas em comum',id===43,id===44);
  pick(45,pairs,p=>p.same,(p,n)=>n+' de '+p.n+' notas idênticas',false,true);
  const gaps=[],differences=[],cells=[],ranges=[];
  for(const s of entries){
    for(const v of s.list){
      const vals=Object.values(v.scores);
      const hi=Math.max(...vals),lo=Math.min(...vals);
      ranges.push({name:v.user,spread:hi-lo,details:s.name+' · '+criteria.find(c=>v.scores[c]===hi)+' '+hi+' × '+criteria.find(c=>v.scores[c]===lo)+' '+lo});
      if(s.list.length>1)differences.push({name:v.user,school:s.name,mean:v.mean,other:avg(s.list.filter(w=>w!==v).map(w=>w.mean))});
    }
    if(s.list.length<2)continue;
    for(const c of criteria){
      const vals=by(s,c),total=sum(vals),lo=Math.min(...vals),hi=Math.max(...vals);
      cells.push({name:s.name+' · '+c,lo,hi,size:vals.length});
      s.list.forEach((v,i)=>{
        const other=(total-vals[i])/(vals.length-1);
        gaps.push({name:v.user,school:s.name,c,score:vals[i],other,gap:Math.abs(vals[i]-other)});
      });
    }
  }
  const compared=players.map(p=>({...p,gaps:gaps.filter(g=>g.name===p.name)}));
  for(const id of [46,47])pick(id,compared,p=>avg(p.gaps.map(g=>g.gap)),
    (p,n)=>'Distância média dos demais · '+fmt(n)+' em '+p.gaps.length+' notas',id===46,id===47);
  most(51,p=>p.gaps.filter(g=>g.gap===0).length,'notas iguais à média dos demais',compared);
  if(contest){
    const without=players.map(({name})=>{
      const scores=ranked.map(s=>+avg(s.list.filter(v=>v.user!==name).flatMap(v=>Object.values(v.scores))).toFixed(2));
      const top=Math.max(...scores);
      return {name,scores,top,winner:ranked[scores.indexOf(top)]};
    }).filter(p=>p.scores.every(Number.isFinite));
    if(solo)each(48,without.filter(p=>p.winner!==first && p.scores.filter(x=>x===p.top).length===1),
      p=>'Com o voto · '+first.name+' '+fmt(first.score)+' / Sem o voto · '+p.winner.name+' '+fmt(p.top));
    pick(49,without,p=>distance(official,p.scores),(p,n)=>n+' posições deslocadas sem esse jurado',false,true);
  }
  pick(50,differences,p=>p.mean-p.other,p=>p.school+' · '+fmt(p.mean)+' contra '+fmt(p.other)+' dos demais',false,true);
  pick(52,ranges,p=>p.spread,p=>p.details,false,true);
  pick(53,cells,p=>p.hi-p.lo,p=>'De '+p.lo+' a '+p.hi+' entre '+p.size+' jurados',false,true);
  each(54,cells.filter(p=>p.lo===p.hi),p=>p.size+' jurados deram '+p.lo);
  const timed=full.filter(p=>p.list.every(v=>v.first)).map(p=>({...p,done:Math.max(...p.list.map(v=>v.first))}));
  if(timed.length===full.length){
    pick(55,timed,p=>p.done,p=>'Concluiu às '+clock(p.done),true);
    if(timed.length>1)pick(56,timed,p=>p.done,p=>'Concluiu às '+clock(p.done));
  }
  most(57,p=>sum(p.list.map(v=>v.edits||0)),'alterações de avaliações');
  each(58,timed.filter(p=>p.list.every(v=>v.edits===0)),p=>p.list.length+' fichas sem alterações');
  if(ended)pick(59,rows.filter(v=>v.updated && v.updated<=ended).map(v=>({...v,name:v.user})),v=>v.updated,
    v=>v.school+' · '+duration(ended-v.updated)+' antes do encerramento');
  const intervals=players.flatMap(p=>{
    const a=p.list.filter(v=>v.first).sort((a,b)=>a.first-b.first);
    return a.slice(1).map((v,i)=>({name:p.name,from:a[i].school,to:v.school,ms:v.first-a[i].first}));
  });
  for(const id of [60,62])pick(id,intervals,p=>p.ms,(p,n)=>p.from+' → '+p.to+' · '+duration(n),id===60);
  each(61,visitors.filter(name=>!players.some(p=>p.name===name)).map(name=>({name})),()=>'Acessou a urna aberta · 0 avaliações');
  for(const id of [63,64])pick(id,players,p=>p.mean,(p,n)=>'Média '+fmt(n)+' em '+p.notes.length+' notas',id===64);
  for(const id of [65,66])pick(id,players.filter(p=>p.notes.length>1),p=>p.dev,(p,n)=>'Desvio padrão '+fmt(n)+' em '+p.notes.length+' notas',id===66,id===65);
  pick(67,gaps,g=>g.gap,g=>g.school+' · '+g.c+' '+g.score+' contra '+fmt(g.other)+' dos demais',false,true);
  most(68,p=>sum(p.comments.map(c=>[...c].length)),'caracteres em comentários');
  if(comments.length)each(69,players.filter(p=>!p.comments.length),p=>'0 comentários em '+p.list.length+' avaliações');
  return result.sort((a,b)=>a.id-b.id);
}

const code=id=>String(id).padStart(2,'0');
function awardCard(item) {
  const article=document.createElement('article');
  article.className='award';
  const line=(tag,value)=>{
    const child=document.createElement(tag);
    child.textContent=value;
    article.append(child);
  };
  line('small','Nº '+code(item.id)+'   /   '+groups[item.group]);
  line('h4',item.title);
  for(const w of item.winners){
    line('strong',w.name);
    line('div',w.proof);
  }
  const names=[...new Set(item.winners.map(w=>w.name))].join(', ');
  if(item.text)line('p',item.text.replaceAll('{nome}',()=>names));
  return article;
}
function renderAwards(data) {
  const awards=apurar(data);
  const wrapper=el('premios-wrapper'), list=el('premios-lista'), nav=el('awardNav');
  wrapper.style.display=awards.length?'block':'none';
  nav.replaceChildren();
  list.replaceChildren();
  const buttons=[];
  function choose(index){
    for(const [i,button] of buttons.entries())button.setAttribute('aria-pressed',i===index);
    for(const card of list.children)card.classList.toggle('filtered',index!==0 && Number(card.dataset.group)!==index-1);
  }
  ['Todos',...groups].forEach((name,i)=>{
    const b=document.createElement('button');
    const count=i?awards.filter(a=>a.group===i-1).length:awards.length;
    b.textContent=name+' · '+count;
    b.hidden=!count;
    b.onclick=()=>choose(i);
    buttons.push(b);
    nav.append(b);
  });
  for(const item of awards){
    const card=awardCard(item);
    card.dataset.group=item.group;
    list.append(card);
  }
  choose(0);
}
let editing=1;
function editorItem(id){
  return {...catalog[id-1],...panelData.preferences?.[id]};
}
function fillEditor(id){
  editing=Number(id);
  const item=editorItem(editing);
  el('awardRule').textContent=rules[editing-1];
  el('awardTitle').value=item.title;
  el('awardText').value=item.text;
  el('awardEnabled').checked=item.enabled;
  el('awardInfo').textContent='Original · '+item.title+'   /   '+groups[item.group];
  el('awardStatus').textContent='';
  previewAward();
}
function previewAward(){
  const item=editorItem(editing);
  const demo={...item,title:el('awardTitle').value,text:el('awardText').value,
    winners:[{name:'Exemplo',proof:'Aqui entram os números calculados na apuração.'}]};
  el('awardPreview').replaceChildren(awardCard(demo));
}
function listEditor(){
  const query=el('awardFind').value.trim().toLowerCase();
  const entries=catalog.map(d=>editorItem(d.id)).filter(d=>
    [code(d.id),d.title,catalog[d.id-1].title,groups[d.group]].join(' ').toLowerCase().includes(query));
  const select=el('awardSelect');
  select.replaceChildren(...entries.map(d=>new Option(code(d.id)+' · '+d.title+(d.enabled?'':' (oculto)'),d.id)));
  el('awardFields').hidden=!entries.length;
  select.hidden=!entries.length;
  el('editorCount').textContent=entries.length+' encontrados · '+catalog.filter(d=>editorItem(d.id).enabled).length+' ativos na edição '+panelData.year;
  if(entries.length){
    select.value=entries.find(d=>d.id===editing)?.id||entries[0].id;
    fillEditor(select.value);
  }
}
function saveAward(reset=false){
  if(reset && !confirm('Restaurar título, frase e visibilidade deste prêmio?'))return;
  const payload={id:editing,title:el('awardTitle').value.trim(),text:el('awardText').value.trim(),
    enabled:el('awardEnabled').checked,stamp:panelData.stamp,reset};
  if(!reset&&!payload.title)return mostrarAviso('Dê um título ao prêmio.');
  handle(async()=>{
    const result=await api('awards',payload);
    panelData.preferences=result.preferences;
    el('awardFind').value='';
    listEditor();
    el('awardStatus').textContent=reset?'Original restaurado.':'Salvo na edição '+panelData.year+'.';
  });
}
const rules = `
Mais notas 10.
Mais notas de 1 a 4.
Mais notas 5 ou 6.
Maior quantidade de notas distintas.
Menor média individual para o campeão isolado.
Maior média individual para o último colocado isolado.
Menor soma das diferenças de posição entre o ranking pessoal completo e o geral.
Maior soma das diferenças de posição entre o ranking pessoal completo e o geral.
Maior distância entre a média do favorito e a média dos demais desfiles avaliados.
Nenhum 10 entre as notas registradas.
Nenhuma nota menor que 7.
Maior número de repetições da mesma nota.
Mais notas 10 em Polêmica.
Maior média dada em Fechação.
Menor média dada em Fanfarra.
Menor média dada em Figurino.
Maior média dada em Relevância.
Menor média dada em Aplausos.
Comentário individual mais longo em caracteres.
Comentário não vazio mais curto em caracteres.
Comentou em todos os desfiles.
Mais sequências de risadas como kkk, haha, rsrs e huahua.
Mais pontos de exclamação.
Maior percentual de maiúsculas entre as letras dos comentários.
Mais pontos de interrogação.
Mais emojis escritos nos comentários.
Maior média de palavras por comentário não vazio.
Maior média do desfile em Polêmica.
Maior média do desfile em Fechação.
Maior média do desfile em Figurino.
Maior média do desfile em Fanfarra.
Maior média do desfile em Sincronia.
Maior diferença entre Originalidade (7 ou mais) e Relevância (abaixo de 7).
Maior desvio padrão entre médias individuais do desfile.
Menor desvio padrão entre médias individuais do desfile.
Maior diferença entre Figurino (7 ou mais) e Evolução (abaixo de 7).
Mais lideranças em critérios, incluindo empates, entre os desfiles que não venceram.
Última média geral entre desfiles com avaliações.
Segundo lugar a até 0,25 ponto do primeiro.
Maior média do desfile em Aplausos.
Mais comentários recebidos.
Menos comentários entre os desfiles avaliados.
Menor diferença média absoluta nas notas em comum.
Maior diferença média absoluta nas notas em comum.
Mais notas iguais no mesmo desfile e critério.
Menor distância média absoluta para as notas dos demais.
Maior distância média absoluta para as notas dos demais.
Sem o jurado, outro desfile venceria isoladamente. Todos precisam continuar com notas.
Maior soma das mudanças de posição sem o jurado. Todos precisam continuar com notas.
Maior diferença positiva entre a média individual de um desfile e a dos demais.
Mais notas exatamente iguais à média dos outros jurados.
Maior distância entre duas notas da mesma ficha.
Maior diferença entre a menor e a maior nota de um critério no mesmo desfile.
Todos os jurados que avaliaram o desfile deram a mesma nota ao critério. Mínimo de dois.
Primeiro a salvar uma ficha de cada desfile.
Último a concluir todos os desfiles entre pelo menos dois concluintes.
Mais alterações de notas ou comentários já salvos.
Completou todos os desfiles sem alterar fichas.
Último registro ou alteração antes do encerramento.
Menor intervalo entre os primeiros envios de dois desfiles consecutivos pelo mesmo jurado.
Acessou a urna aberta e não registrou nenhum voto.
Maior intervalo entre os primeiros envios de dois desfiles consecutivos pelo mesmo jurado.
Maior média de todas as notas dadas.
Menor média de todas as notas dadas.
Maior desvio padrão das notas dadas.
Menor desvio padrão das notas dadas.
Maior diferença de uma nota para a média dos demais no mesmo desfile e critério.
Maior soma de caracteres escritos nos comentários.
Votou sem escrever comentários enquanto outros escreveram.
`.trim().split('\n');
