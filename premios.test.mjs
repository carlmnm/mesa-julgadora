import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const {apurar,catalog,rules}=vm.runInNewContext(readFileSync('public/premios.js','utf8')+';({apurar,catalog,rules})');
assert.equal(catalog.length,69);
assert.equal(rules.length,69);
const seen=new Set();
function run(data){
  const awards=apurar(data);
  for(const award of awards){
    seen.add(award.id);
    assert.ok(award.winners.length);
    assert.doesNotMatch(JSON.stringify(award),/NaN|undefined|Infinity/);
  }
  return new Map(awards.map(a=>[a.id,a.winners]));
}
const criteria=['Figurino','Relevância','Polêmica','Sincronia','Originalidade','Aplausos','Fechação','Fanfarra','Evolução'];
const schools=['A','B','C'];
assert.equal(run({schools,criteria,votes:[]}).size,0);
const make=(matrix)=>matrix.flatMap((row,i)=>row.map((score,j)=>({
  user:'j'+i,school:schools[j],comment:['KKKK!! 🎺?','oi',''][i],first:500*i+100*j+1,updated:500*i+100*j+2,edits:i,
  scores:Object.fromEntries(criteria.map(c=>[c,score]))
})));
const votes=make([[10,1,5],[7,10,8],[8,9,7]]);
const data={schools,criteria,votes,visitors:['j0','ausente'],ended:5000};
const first=run(data);
assert.equal(first.get(48)[0].name,'j0');
assert.equal(first.get(61)[0].name,'ausente');
assert.equal(first.get(55)[0].name,'j0');
assert.equal(first.get(56)[0].name,'j2');
assert.equal(first.get(23)[0].name,'j0');
assert.equal(first.get(26)[0].name,'j0');
assert.ok(!run({...data,preferences:{48:{enabled:false}}}).has(48));
const tied=run({...data,votes:make([[10,10,10],[10,10,10]])});
assert.equal(tied.get(1).length,2);
assert.ok(!tied.has(48));
const more=make([[10,7,6],[7,10,5],[8,8,6]]);
Object.assign(more[2].scores,{Originalidade:10,Figurino:10,Relevância:3,Evolução:1});
Object.assign(more[0].scores,{Polêmica:9});
run({...data,votes:more});
run({...data,votes:make([[9,7,10],[7,10,1],[8,7,5]])});
const old=run({schools,criteria,votes:votes.map(({first,updated,edits,...v})=>v)});
for(let i=55;i<=62;i++)assert.ok(!old.has(i));
assert.deepEqual(Array.from({length:69},(_,i)=>i+1).filter(id=>!seen.has(id)),[]);
console.log('69 prêmios cobertos');
