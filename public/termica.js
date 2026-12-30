function resumirUrna({votes,schools,year,geradoEm}) {
  const rows=schools.map(name=>{
    const ballots=votes.filter(v=>v.school===name);
    const scores=ballots.flatMap(v=>Object.values(v.scores));
    const mean=scores.length?Number((scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(2)):null;
    const comments=ballots.filter(v=>v.comment?.trim()).map(v=>({user:v.user,comment:v.comment.trim()}));
    return {name,count:ballots.length,mean,comments};
  }).sort((a,b)=>b.mean-a.mean);
  return {year,geradoEm,rows,total:votes.length,jury:new Set(votes.map(v=>v.user)).size};
}

function cupomTermico(summary,mm,includeComments=true) {
  // Mesma relação de pixels por milímetro, escala e limiar do Estúdio Térmica.
  const canvas=document.createElement('canvas');
  const w=canvas.width=Math.round(mm*3.7795*3);
  const ctx=canvas.getContext('2d');
  const pad=14, right=w-pad;
  const draw=[];
  let y=16;
  const font=size=>'bold '+size+'px "Courier New",monospace';
  function text(value,x,size,align='left'){
    const top=y;
    draw.push(()=>{
      ctx.font=font(size);
      ctx.textAlign=align;
      ctx.fillText(value,x,top);
    });
  }
  function center(value,size){
    ctx.font=font(size);
    while(ctx.measureText(value).width>w-2*pad)ctx.font=font(--size);
    text(value,w/2,size,'center');
    y+=size+9;
  }
  function rule(){
    const top=y+5;
    draw.push(()=>ctx.fillRect(pad,top,w-2*pad,3));
    y+=20;
  }
  function printComment({user,comment}){
    const bold='bold 23px Arial, sans-serif', regular='22px Arial, sans-serif';
    let x=pad;
    function word(value,style){
      ctx.font=style;
      const width=ctx.measureText(value).width;
      if(x>pad && x+width>right){
        x=pad;
        y+=26;
      }
      if(width>right-pad){
        let part='';
        for(const c of value){
          if(part && ctx.measureText(part+c).width>right-pad){
            word(part,style);
            part='';
          }
          part+=c;
        }
        if(part)word(part,style);
        return;
      }
      const left=x,top=y;
      draw.push(()=>{
        ctx.font=style;
        ctx.textAlign='left';
        ctx.fillText(value,left,top);
      });
      x+=width+ctx.measureText(' ').width;
    }
    word(user+':',bold);
    for(const token of comment.split(/\s+/u))word(token,regular);
    y+=30;
  }
  center('SESSETEMBRO',38);
  center('São João do Sabugi • RN',25);
  rule();
  center('BOCA DE URNA',36);
  if(summary.geradoEm){
    const date=new Date(summary.geradoEm);
    const options={timeZone:'America/Fortaleza'};
    center(date.toLocaleDateString('pt-BR',options)+' • '+date.toLocaleTimeString('pt-BR',{...options,hour:'2-digit',minute:'2-digit'}),26);
  }else center('Edição '+summary.year,27);
  center(summary.jury+(summary.jury===1?' jurado':' jurados')+' • '+summary.total+(summary.total===1?' avaliação':' avaliações'),26);
  rule();
  text('DESFILE',pad,25);
  text('VOTOS',right-115,25,'right');
  text('MÉDIA',right,25,'right');
  y+=40;
  for(const row of summary.rows){
    const pos=summary.rows.findIndex(other=>other.mean===row.mean)+1;
    text(row.count?pos+'º':'–',pad,28);
    text(row.count,right-115,29,'right');
    text(row.count?row.mean.toFixed(2).replace('.',','):'–',right,29,'right');
    ctx.font=font(28);
    let line='';
    for(const c of row.name){
      if(ctx.measureText(line+c).width>right-200-(pad+57)){
        text(line,pad+57,28);
        y+=34;
        line='';
      }
      line+=c;
    }
    text(line,pad+57,28);
    y+=35;
    if(includeComments && row.comments?.length){
      row.comments.forEach(printComment);
      y+=6;
    }
    if(includeComments && summary.rows.some(r=>r.comments?.length) && row!==summary.rows.at(-1)){
      const top=y;
      draw.push(()=>ctx.fillRect(pad,top,w-2*pad,1));
      y+=9;
    }
  }
  rule();
  center('BIXO SOLTO',27);
  center('Often imitated, never duplicated',23);
  canvas.height=y+16;
  ctx.fillStyle='white';
  ctx.fillRect(0,0,w,canvas.height);
  ctx.fillStyle='black';
  ctx.textBaseline='top';
  draw.forEach(fn=>fn());
  const pixels=ctx.getImageData(0,0,w,canvas.height);
  const a=pixels.data;
  for(let i=0;i<a.length;i+=4){
    a[i]=a[i+1]=a[i+2]=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)<160?0:255;
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function configurarTermica(data){
  const box=document.getElementById('termica');
  const source=document.getElementById('origemTermica');
  const width=document.getElementById('larguraTermica');
  const include=document.getElementById('comentariosTermica');
  const preview=document.getElementById('previaTermica');
  const link=document.getElementById('baixarTermica');
  const send=document.getElementById('enviarTermica');
  const options=[];
  box.open=false;
  source.replaceChildren();
  if(data.historical){
    options.push(data.historical);
    source.add(new Option('Arquivo de 07/09/2026 · '+data.historical.total+' avaliações','0'));
  }
  options.push(resumirUrna(data));
  source.add(new Option('Edição '+data.year+' · '+data.votes.length+(data.votes.length===1?' avaliação':' avaliações'),String(options.length-1)));
  if(data.year!==2026)source.selectedIndex=options.length-1;
  let version=0;
  function render(){
    if(!box.open)return;
    const current=++version;
    const summary=options[source.selectedIndex];
    const mm=Number(width.value);
    const count=summary.rows.reduce((n,row)=>n+(row.comments?.length||0),0);
    include.disabled=!count;
    document.getElementById('qtdTermica').textContent=count?'Incluir nomes e comentários ('+count+')':'Sem comentários nesta edição';
    const detailed=include.checked && count>0;
    const canvas=cupomTermico(summary,mm,detailed);
    const suffix=summary.geradoEm?'2026-09-07':'edicao-'+data.year;
    link.download='boca-de-urna-'+suffix+'-'+mm+'mm'+(detailed?'-comentarios':'')+'.png';
    preview.src=link.href=canvas.toDataURL('image/png');
    document.getElementById('medidaTermica').textContent=canvas.width+' × '+canvas.height+' px · '+mm+' mm · '+Math.round(canvas.height*mm/canvas.width)+' mm de comprimento. Mantenha a proporção no aplicativo de impressão.';
    send.hidden=true;
    if(navigator.canShare && navigator.share)canvas.toBlob(blob=>{
      if(!blob || version!==current)return;
      const file=new File([blob],link.download,{type:'image/png'});
      send.hidden=!navigator.canShare({files:[file]});
      send.onclick=async()=>{
        try { await navigator.share({files:[file]}); }
        catch(e){ if(e.name!=='AbortError')mostrarAviso('Baixe o PNG e abra no aplicativo da impressora.'); }
      };
    });
  }
  box.ontoggle=source.onchange=width.onchange=include.onchange=render;
}
