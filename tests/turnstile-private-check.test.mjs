import test from 'node:test';
import assert from 'node:assert/strict';
import {checkTurnstile,createTemporaryKey,publicCode} from '../jj-diagnostico-turnstile.mjs';
const now=1700000000000,key=(now+120000)+'.'+'a'.repeat(64);
function widget(){let options;return {render(_c,o){options=o;assert.equal(o.action,'jj_request');return 1},execute(){queueMicrotask(()=>options.callback('mock-token'))},remove(){}};}
test('requires a current temporary key before challenge',async()=>{
 for(const bad of ['',(now-1)+'.'+'a'.repeat(64),(now+300001)+'.'+'a'.repeat(64)]){
  assert.equal((await checkTurnstile({key:bad,now:()=>now})).ok,false);
 }
});
test('posts challenge to fixed receiver, avoids storage, requires explicit confirmation',async()=>{
 const result=await checkTurnstile({key,container:{},api:widget(),now:()=>now,fetcher:async(url,opts)=>{
  assert.equal(url,'https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/__jj_turnstile_check');
  assert.equal(opts.headers.Authorization,'Bearer '+key);assert.equal(opts.body,'mock-token');
  assert.equal(opts.credentials,'omit');assert.equal(opts.cache,'no-store');
  return Response.json({verified:true});
 }});
 assert.deepEqual(result,{ok:true});
 for(const response of [Response.json({verified:false}),Response.json({verified:true},{status:403}),Response.json({})]){
  const r=await checkTurnstile({key,container:{},api:widget(),now:()=>now,fetcher:async()=>response});assert.equal(r.ok,false);
 }
});

test('temporary key uses 32 random bytes, exact five-minute validity and no external source',()=>{
 assert.equal(createTemporaryKey(()=>now,{getRandomValues:b=>{b.fill(0xa5);return b}}),(now+300000)+'.'+'a5'.repeat(32));
});

test('the public code includes only expiration and a fingerprint of the full key',async()=>{
 const {createHash}=await import('node:crypto');
 const code=await publicCode(key);
 assert.equal(code,key.slice(0,14)+createHash('sha256').update(key).digest('hex'));
 assert.notEqual(code,key);
});
test('a challenge finishing after expiry never sends a token',async()=>{
 let time=now,calls=0;
 const api=widget(),execute=api.execute;
 api.execute=()=>{time+=120000;execute();};
 const result=await checkTurnstile({key,api,container:{},now:()=>time,fetcher:()=>{calls++;}});
 assert.equal(result.reason,'expired');
 assert.equal(calls,0);
});

test('integrated test requires an exact receipt and never posts customer fields',async()=>{
 const id='jj_private_probe_'+(await publicCode(key)).slice(14,46);
 const run=async(status,data)=>checkTurnstile({key,container:{},api:widget(),delivery:true,now:()=>now,fetcher:async(url,opts)=>{
  assert.equal(url,'https://jj-receptor-pruebas.home-repair-jj30-cd4.workers.dev/__jj_delivery_check');
  assert.equal(opts.body,'mock-token');
  assert.equal(opts.credentials,'omit');
  return Response.json(data,{status});
 }});
 assert.deepEqual(await run(201,{received:true,id}),{ok:true,id});
 for(const data of [{verified:true},{received:true,id:'wrong'},{received:false,id}])assert.equal((await run(201,data)).ok,false);
 assert.equal((await run(200,{received:true,id})).ok,false);
 assert.deepEqual(await run(409,{}),{ok:false,reason:'duplicate'});
});
