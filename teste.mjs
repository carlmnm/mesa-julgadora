import assert from 'node:assert/strict';
const origin = 'http://localhost:8796';
let cookie = '';
async function api(path,status,body) {
  const r = await fetch(origin+'/api/'+path,{
    headers:{origin,cookie,'Content-Type':'application/json'},
    method: body ? 'POST':'GET',body:JSON.stringify(body)
  });
  assert.equal(r.status,status,path+' '+r.status);
  if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie').split(';')[0];
  return r.json();
}
const {schools,criteria} = await api('data',200);
await api('vote',401,{});
await api('login',200,{user:'teste',password:'fake'});
const vote = {user:'charles',school:schools[0],scores:Object.fromEntries(criteria.map(c=>[c,9]))};
await api('encerrar-votacao',403,{user:'charles'});
await api('vote',400,{...vote,scores:{}});
await api('vote',200,vote);
await api('vote',200,{...vote,comment:'editado'});
const {votes} = await api('my-votes',200);
assert.equal(votes.length,1);
assert.equal(votes[0].user,'teste');
assert.equal(votes[0].comment,'editado');
await api('backup',403);
await api('logout',200,{});
await api('session',401);
await api('login',200,{user:'charles',password:'fakeadmin'});
await api('results',423);
assert.deepEqual((await api('backup',200)).votes,votes);
await api('encerrar-votacao',200,{});
await api('vote',423,vote);
assert.deepEqual((await api('results',200)).votes,votes);
console.log('OK');
