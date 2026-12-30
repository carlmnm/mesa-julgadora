let revisionLimpeza;
function descartarRevisao(){
  revisionLimpeza=null;
  el('cleanReview').hidden=true;
  const link=el('downloadClean');
  if(link.href) URL.revokeObjectURL(link.href);
  link.removeAttribute('href');
  for(const field of ['cleanPassword','cleanConfirm']){
    el(field).value='';
    el(field).disabled=true;
  }
  el('doClean').disabled=true;
}
function atualizarLimpeza(){
  descartarRevisao();
  const action=el('cleanAction').value;
  el('afterLabel').hidden=action==='history';
  el('cleanYears').hidden=action!=='history';
  el('cleanHint').textContent={
    current:'Apaga votos, comentários, horários e participação da edição '+panelData.year+'. Preserva contas, desfiles, critérios, prêmios e histórico.',
    history:'Apaga somente as edições arquivadas marcadas, com seus votos, configurações e prêmios. A urna atual permanece como está.',
    system:'Apaga todas as votações, arquivos anuais da urna, personalizações e contas de jurados. Encerra as demais sessões. Mantém o ano '+panelData.year+' e restaura os desfiles, critérios e prêmios originais.'
  }[action];
  el('reviewClean').disabled=action==='history' && !el('cleanYears').querySelector(':checked');
}
function iniciarLimpeza(){
  el('cleanForm').reset();
  el('maintenance').open=false;
  el('cleanYears').replaceChildren();
  const legend=document.createElement('legend');
  legend.textContent=panelData.history.length?'Edições a apagar':'Nenhuma edição arquivada';
  el('cleanYears').append(legend);
  for(const year of panelData.history){
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='checkbox';
    input.value=year;
    label.append(input,String(year));
    el('cleanYears').append(label);
  }
  atualizarLimpeza();
}
for(const field of ['cleanAction','cleanYears','cleanAfter'])el(field).onchange=atualizarLimpeza;
el('maintenance').ontoggle=()=>{if(!el('maintenance').open)descartarRevisao()};
el('reviewClean').onclick=()=>handle(async()=>{
  descartarRevisao();
  const plan={action:el('cleanAction').value,stamp:panelData.stamp,
    closed:el('cleanAfter').value==='closed',
    years:Array.from(el('cleanYears').querySelectorAll(':checked'),input=>Number(input.value))};
  revisionLimpeza=plan;
  const d=await api('cleanup-preview',plan);
  if(revisionLimpeza!==plan || !el('maintenance').open)return;
  plan.check=d.check;
  const counts=el('cleanCounts');
  counts.replaceChildren();
  for(const c of d.counts){
    const line=document.createElement('p');
    line.textContent=c.year+' · Votos '+c.votes+' · Comentários '+c.comments+' · Participações '+c.visits+' · Prêmios personalizados a apagar '+c.custom;
    counts.append(line);
  }
  if(plan.action==='system')counts.append('Contas de jurados a apagar · '+d.users);
  const backup=el('downloadClean');
  backup.href=URL.createObjectURL(new Blob([JSON.stringify(d.backup,null,2)],{type:'application/json'}));
  backup.download='boca-de-urna-backup-'+panelData.year+'.json';
  el('cleanReview').hidden=false;
  for(const field of ['doClean','cleanPassword','cleanConfirm'])el(field).disabled=false;
  el('cleanReview').scrollIntoView({block:'nearest'});
});
el('cleanForm').onsubmit=e=>{
  e.preventDefault();
  const plan=revisionLimpeza;
  if(!plan?.check || el('doClean').disabled)return;
  const password=el('cleanPassword').value;
  const confirmation=el('cleanConfirm').value;
  el('cleanPassword').value='';
  el('doClean').disabled=true;
  handle(async()=>{
    try{
      await api('cleanup',{...plan,password,confirmation});
      descartarRevisao();
      location.reload();
    }catch(err){
      descartarRevisao();
      throw err;
    }
  });
};
el('recoverForm').onsubmit=e=>{
  e.preventDefault();
  const form=e.target;
  const {code,password,repeat}=Object.fromEntries(new FormData(form));
  if(password!==repeat)return mostrarAviso('As senhas não coincidem.');
  handle(async()=>{
    await api('recover',{code,password});
    form.reset();
    el('recovery').open=false;
    el('username').value='charles';
    el('password').value='';
    mostrarAviso('Acesso recuperado. Entre como charles com a nova senha.');
  });
};
