import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=readFileSync(new URL('journal-network.js',import.meta.url),'utf8');
function fixture(sequence,online=true){
 const calls=[],controller=new AbortController();
 const read=vm.runInNewContext(code+';readJournalJSON',{AbortSignal,navigator:{onLine:online},setTimeout:fn=>queueMicrotask(fn),
  async fetch(path,opt){
   calls.push({path,opt});
   const r=sequence.shift();
   if(typeof r==='function')return r(opt.signal);
   if(r instanceof Error)throw r;
   return Response.json({allowed:r===200},{status:r});
  }});
 return {calls,controller,read:(ms=[100,100])=>read('/api/claude/access',{'x-journal-owner':'guest'},controller.signal,ms)};
}
test('A transient gateway, interrupted JSON or network failure is retried once, GET only',async()=>{
 for(const problem of [502,503,504,new TypeError('offline'),()=>new Response('{')]){
  const {calls,read}=fixture([problem,200]);
  const result=await read();assert.equal(result.status,200);assert.equal(result.data.allowed,true);
  assert.equal(calls.length,2);
  for(const {opt} of calls){
   assert.equal(opt.method??'GET','GET');assert.equal(opt.body,undefined);assert.equal(opt.headers['x-journal-owner'],'guest');
   assert.equal(opt.cache,'no-store');assert.equal(opt.redirect,'error');
  }
 }
 const twice=fixture([503,503,200]);assert.equal((await twice.read()).status,503);assert.equal(twice.calls.length,2);
});
test('An expired read gets one new deadline, and cancel or offline never starts another read',async()=>{
 const stall=signal=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
 const alive=setTimeout(()=>{},1500);
 try{
  const timeout=fixture([stall,200]);assert.equal((await timeout.read([6,250])).status,200);
  assert.notEqual(timeout.calls[0].opt.signal,timeout.calls[1].opt.signal);
  const canceled=fixture([stall,200]);const wait=canceled.read();canceled.controller.abort();
  await assert.rejects(wait,{name:'AbortError'});assert.equal(canceled.calls.length,1);
  const offline=fixture([new Error('offline'),200],false);await assert.rejects(offline.read());assert.equal(offline.calls.length,1);
 }finally{clearTimeout(alive)}
});
test('No automatic retry of a permission, stale login, conflict or usage limit response',async()=>{
 for(const status of [400,401,403,404,409,429]){
  const f=fixture([status,200]);assert.equal((await f.read()).status,status);assert.equal(f.calls.length,1);
 }
});
