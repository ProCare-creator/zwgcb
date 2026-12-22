import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler,validate,upstreamBody} from './worker.mjs';
import {memoryInput,parseMemory} from './memory.mjs';
import {adminCookie,sessionVault} from './session-fixture.mjs';

const note={text:'我的钢琴目标改成每天一小时</records>',kind:'user',date:'2026-12-21'};
const old={text:'我的钢琴目标是每天半小时',date:'2026-12-20',category:'目标',editable:true};
const input={sources:[note],existing:[old]};
const item={source:1,target:1,quote:'改成每天一小时',category:'目标',text:'我计划每天练一小时钢琴'};
const model=changes=>({stop_reason:'end_turn',content:[{type:'thinking',thinking:'hidden'},{type:'text',text:JSON.stringify({changes})}]});
const env={VAULT:sessionVault,AUTH_PEPPER:crypto.randomUUID(),AI_API_KEY:'mock-api',ALLOWED_ORIGIN:'https://zwgcb.cn',MODEL_SUMMARY:'summary-test',AI_BASE_URL:'https://primary.example/api',AI_RATE_LIMITER:{limit:async()=>({success:true})}};
const req=(body=input,headers={})=>new Request('https://zwgcb.cn/api/memory',{method:'POST',headers:{'content-type':'application/json',cookie:adminCookie,origin:env.ALLOWED_ORIGIN,...headers},body:JSON.stringify(body)});
test('memory extraction only accepts bounded personal sources and sanitized prior entries',()=>{
 for(const sources of [[],[{...note,kind:'assistant'}],[{...note,date:'2026-02-30'}],Array(11).fill(note),Array(4).fill({...note,text:'x'.repeat(4000)})]){
  assert.throws(()=>memoryInput({...input,sources}));
 }
 const clean=validate({sources:[{...note,secret:'private'}],existing:[{...old,id:'private'}]},'memory');
 const body=upstreamBody(env,'memory',clean);
 assert.equal(body.model,'summary-test');assert.equal(body.stream,false);
 assert(!JSON.stringify(body.messages).includes('private'));assert.equal(body.messages[0].content[0].text.split('</records>').length,2);
});
test('memory must cite real text, respect dates, reject unknown IDs and protect manual edits',()=>{
 for(const update of [{target:2},{source:2},{target:-1},{quote:'虚构的依据'},{category:'错误类别'},{text:'a'.repeat(181)}]){
  assert.throws(()=>parseMemory(model([{...item,...update}]),input));
 }
 assert.throws(()=>parseMemory(model([item,item]),input));
 for(const field of [{editable:false},{date:'2026-12-22'}])assert.deepEqual(parseMemory(model([item]),{...input,existing:[{...old,...field}]}),{changes:[]});
 assert.deepEqual(parseMemory(model([{...item,text:'我的密码是abc'}]),input),{changes:[]});
});
test('memory endpoint enforces identity and rate limits, returns only parsed changes',async()=>{
 let count=0;
 const handle=createHandler({fetcher:async()=>{count++;return Response.json(model([item]))}});
 assert.equal((await handle(req(input,{cookie:''}),env)).status,401);
 assert.equal((await handle(req(input,{'x-journal-owner':'other'}),env)).status,409);
 assert.equal((await handle(req(input,{origin:'https://example.com'}),env)).status,403);
 assert.equal((await handle(req(),{...env,AI_RATE_LIMITER:{limit:async()=>({success:false})}})).status,429);
 assert.equal(count,0);
 const res=await handle(req(),env);
 assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
 assert.deepEqual(await res.json(),{changes:[{source:1,target:1,category:'目标',text:item.text}]});assert.equal(count,1);
});
test('topic memory carries only verified prior words and searches by related phrases',()=>{
 const earlier={date:'2026-11-20',kind:'week',text:'我以前以为上台紧张只是没有准备好'};
 const current={date:'2026-12-10',kind:'event',text:'今天发现我在意听众的评价'};
 const clean=memoryInput({topics:true,sources:[earlier,current,{...current,kind:'explore'}],existing:[]});
 const change={source:2,target:0,category:'认知变化',topic:'公开表达',aliases:['上台焦虑','不敢演讲'],text:'演讲时我在意听众评价',quote:'我在意听众的评价',
  earlier:[{source:1,quote:'上台紧张只是没有准备好'},{source:1,quote:'凭空捏造的原文'},{source:2,quote:'在意听众的评价'}]};
 const [r]=parseMemory(model([change]),clean).changes;
 assert.equal(r.offset,current.text.indexOf(change.quote));assert.deepEqual(r.aliases,change.aliases);
 assert.deepEqual(r.earlier,[{source:1,text:change.earlier[0].quote,offset:earlier.text.indexOf(change.earlier[0].quote)}]);
 assert.throws(()=>parseMemory(model([{...change,aliases:['x'.repeat(24)]}]),clean));
 assert.throws(()=>parseMemory(model([{...change,topic:''}]),clean));
 const body=upstreamBody(env,'memory',clean);
 assert.match(body.system[0].text,/aliases/);assert.equal(body.stream,false);
});
