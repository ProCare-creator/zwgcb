import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const source=['claude-protocol.mjs','claude-history.js','claude-client.js','claude-center.js','ai.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').split('export {')[0]).join('\n');
const date='2026-11-13';
const ctx={selection:{review:true},materials:{review:'虚构记录：今天写了十分钟。',preds:[],caps:[],hyps:[]}};
function setup(fetcher=async()=>{throw Error('unexpected request');},wake){
 const document=new EventTarget();document.visibilityState='visible';
 const box={crypto,identityLife:new AbortController(),initialClaudeAccess:true,accountHost:true,accountUser:{role:'admin'},document,window:new EventTarget(),navigator:{onLine:true,wakeLock:wake},location:{origin:'http://localhost',hostname:'localhost'},localStorage:{getItem:()=>null},$:()=>({addEventListener(){}}),newId:()=> 'test-id',drafts:{},uiPrefs:{},saveDrafts:()=>true,clone:structuredClone,fetch:fetcher,AbortController,AbortSignal,TextEncoder,TextDecoder,performance,setTimeout,clearTimeout,requestAnimationFrame:fn=>setTimeout(fn,0),cancelAnimationFrame:clearTimeout,route:'ai',mode:'test',hm:()=> '12:00',S:{days:{[date]:{date}},meta:{}},getDay:()=>structuredClone(box.S.days[date]),LS_DRAFT:'stream20-drafts-v1',
 journalWrite:async rows=>{for(const [col,id,value] of rows)box.S[col][id]=structuredClone(value);}};
 vm.createContext(box);vm.runInContext(source+`;aiRender=()=>{};aiPaint=()=>{};globalThis.api={ai,aiSession,aiRun,aiRecover,aiStreamEvent,aiNewDiagnostic,aiKeepAwake,aiSaveDraft,aiRunHyps,aiHypAdd,aiHypEdit,aiHypCards};`,box);
 box.api.ai.date=date;return box;
}
const event=(type,extra={})=>({type,...extra});
function stream(events){
 const bytes=new TextEncoder().encode(events.map(e=>'event: '+e.type+'\r\ndata: '+JSON.stringify(e)+'\r\n\r\n').join(''));
 return new Response(new ReadableStream({start(c){for(let i=0;i<bytes.length;i+=7)c.enqueue(bytes.slice(i,i+7));c.close();}}),{headers:{'content-type':'text/event-stream','x-ai-effort':'applied'}});
}
const events=(text,reason='end_turn')=>[
 event('message_start',{message:{model:'mock-model',usage:{input_tokens:50}}}),
 event('content_block_start',{content_block:{type:'thinking',thinking:'仅内存'}}),
 event('content_block_delta',{delta:{type:'thinking_delta',thinking:'思考摘要'}}),
 event('content_block_start',{content_block:{type:'text',text:text.slice(0,2)}}),
 event('content_block_delta',{delta:{type:'text_delta',text:text.slice(2)}}),
 event('message_delta',{delta:{stop_reason:reason},usage:{output_tokens:8000}}),event('message_stop')
];
test('fragmented UTF-8 SSE separates thinking, text, stop reason and usage',async()=>{
 const box=setup(async()=>stream(events('这是正文'))),s=box.api.aiSession();
 await box.api.aiRun('summary',s,ctx);
 assert.equal(box.S.days[date].ai.summary.text,'这是正文');assert.equal(s.summaryThinking,'仅内存思考摘要');
 assert.equal(box.api.ai.diag.thinking,true);assert.equal(box.api.ai.diag.stopReason,'end_turn');assert.equal(box.api.ai.diag.output_tokens,8000);assert.equal(box.api.ai.diag.effort,undefined,'legacy applied is not provider confirmation');
 assert.ok(!JSON.stringify(box.S).includes('思考摘要'));assert.ok(!JSON.stringify(box.drafts).includes('思考摘要'));
});
test('first truncation survives reload, thinking-only retry and eventual completion',async()=>{
 const box=setup(async()=>stream(events('已有正文','max_tokens'))),s=box.api.aiSession();
 await box.api.aiRun('summary',s,ctx);
 const before=structuredClone(box.drafts[summaryKey]),request=box.api.ai.diag.id;
 assert.equal(box.S.days[date].ai?.summary,undefined);
 assert.equal(before.text,'已有正文');assert.equal(before.generation.id,request);
 assert.equal(before.generation.stopReason,'max_tokens');assert.equal(before.generation.state,'partial');
 assert.equal(s.summaryError,'');
 box.api.ai.sessions.clear();
 assert.equal(box.api.aiSession().summaryPreview,before.text);
 box.fetch=async()=>stream(events('','max_tokens'));
 await recover(box,'summary','retry');
 assert.equal(box.api.aiSession().summaryError,'这次想得太久，没来得及回答，请重试');
 assert.equal(box.S.days[date].ai?.summary,undefined);
 assert.equal(box.drafts[summaryKey].text,before.text);
 assert.equal(box.drafts[summaryKey].generation.id,request);
 assert.equal(box.drafts[summaryKey].generation.lastFailure,box.api.ai.diag.id);
 box.fetch=async()=>stream(events('补完'));
 await recover(box,'summary','continue');
 const saved=box.S.days[date].ai.summary;
 assert.equal(saved.text,'已有正文补完');assert.equal(saved.stopReason,'end_turn');
 assert.equal(saved.generation.state,'ok');assert.equal(saved.generation.version,request);
 assert.equal(box.drafts[summaryKey],undefined);
});
test('explore truncation survives drafts and only message text is sent in the next round',async()=>{
 const sent=[];const box=setup(async(_url,opts)=>{sent.push(JSON.parse(opts.body));return stream(events('未完的回复','max_tokens'));}),s=box.api.aiSession();s.input='虚构问题';
 await box.api.aiRun('explore',s,ctx);assert.equal(s.messages.at(-1).stopReason,'max_tokens');assert.equal(box.drafts['ai-explore:'+date].messages.at(-1).stopReason,'max_tokens');
 s.input='请接着回答';await box.api.aiRun('explore',s,ctx);
 assert.equal(s.messages[1].stopReason,'max_tokens');assert.ok(!JSON.stringify(sent).includes('thinking'));assert.ok(!JSON.stringify(sent).includes('stopReason'));assert.ok(!JSON.stringify(box.drafts).includes('思考摘要'));
});
test('thinking-only explore keeps a retry and never creates an empty assistant message',async()=>{
 const box=setup(async()=>stream(events('','max_tokens'))),s=box.api.aiSession();s.input='虚构问题';
 await box.api.aiRun('explore',s,ctx);assert.equal(s.messages.length,1);assert.equal(s.retry.question,'虚构问题');assert.equal(s.exploreError,'这次想得太久，没来得及回答，请重试');
});
test('incomplete and error streams preserve old summary and release screen lock',async()=>{
 for(const response of [()=>stream(events('部分文字').slice(0,-2)),()=>new Response('{}',{status:500})]){
  let releases=0;const box=setup(async()=>response(),{request:async()=>({addEventListener(){},release:async()=>{releases++;}})}),s=box.api.aiSession();box.S.days[date].ai={summary:{text:'旧总结'}};
  await box.api.aiRun('summary',s,ctx);assert.equal(box.S.days[date].ai.summary.text,'旧总结');assert.equal(releases,1);assert.ok(s.summaryError);
 }
});
test('wake lock re-acquires on visibility and releases on abort, including late acquisition',async()=>{
 let requested=0,released=0,locks=[];
 const wake={request:async()=>{requested++;const lock=new EventTarget();lock.release=async()=>{released++;lock.dispatchEvent(new Event('release'));};locks.push(lock);return lock;}};
 const box=setup(undefined,wake),r={ctl:new AbortController()};const cleanup=box.api.aiKeepAwake(r);await new Promise(setImmediate);assert.equal(requested,1);
 await locks[0].release();box.document.dispatchEvent(new Event('visibilitychange'));await new Promise(setImmediate);assert.equal(requested,2);r.ctl.abort();assert.equal(released,2);cleanup();assert.equal(released,2);
 let resolve;box.navigator.wakeLock={request:()=>new Promise(r=>resolve=r)};const next={ctl:new AbortController()};box.api.aiKeepAwake(next);next.ctl.abort();resolve({release:async()=>{released++;}});await new Promise(setImmediate);assert.equal(released,3);
});
test('unsupported or denied wake lock never prevents generation',async()=>{
 for(const wake of [undefined,{request:async()=>{throw Error('denied');}}]){const box=setup(async()=>stream(events('正常回答')),wake);await box.api.aiRun('summary',box.api.aiSession(),ctx);assert.equal(box.S.days[date].ai.summary.text,'正常回答');}
});
const hypFixture={text:'在先做五分钟时，可能会更容易开始。',why:'我只做了五分钟就开始了。',near:1};
const hypContext={chat:{id:'chat-1',date,messages:[{role:'user',content:'我只做了五分钟就开始了。'},{role:'assistant',content:'观察下一次。'}]},payload:{messages:[{role:'user',content:'我只做了五分钟就开始了。'}],hyps:[{no:1,text:'已有假设'}]}};
test('extraction sends only confirmed payload, persists no proposals and rejects unknown near',async()=>{
 let sent;const box=setup(async(_url,opts)=>{sent=JSON.parse(opts.body);return new Response(JSON.stringify({hyps:[hypFixture,{...hypFixture,near:99}]}),{headers:{'x-ai-effort':'applied'}});});const before=JSON.stringify(box.S);
 await box.api.aiRunHyps(structuredClone(hypContext));assert.deepEqual(sent,hypContext.payload);assert.equal(JSON.stringify(box.S),before);assert.equal(JSON.stringify(box.drafts),'{}');
 const rows=box.api.ai.hypResults.get(date+'|chat-1').hyps;assert.equal(rows.length,2);assert.equal(rows[0].near,1);assert.equal(rows[1].near,null);assert.equal(rows[0].added,undefined);
});
test('empty, 401 and malformed extraction responses do not create records',async()=>{
 for(const [status,data] of [[200,{hyps:[]}],[401,{error:{code:'unauthorized'}}],[200,{hyps:[{text:'missing why'}]}]]){
  const box=setup(async()=>new Response(JSON.stringify(data),{status}));const before=JSON.stringify(box.S);await box.api.aiRunHyps(structuredClone(hypContext));
  assert.equal(JSON.stringify(box.S),before);assert.equal(box.api.ai.hypRequest,null);const state=box.api.ai.hypResults.get(date+'|chat-1');
  if(status===401){assert.match(state.error,/确认 Claude 使用权限/);}else if(data.hyps.length)assert.ok(state.error);else assert.equal(state.hyps.length,0);
 }
});
test('explicit confirmation uses makeHyp, saves source, and double-click does not duplicate',async()=>{
 const box=setup();box.S.hyps={};let number=1,puts=0;
 box.needReady=()=>true;box.nextNo=()=>number+1;box.dayKey=()=>date;
 const appPath=new URL('./app.html',import.meta.url);
 const app=readFileSync(existsSync(appPath)?appPath:new URL('../../zwgcb/ui/app.html',import.meta.url),'utf8');vm.runInContext(app.slice(app.indexOf('function makeHyp('),app.indexOf('function pushHistory(')),box);
 const commit=box.journalWrite;
 box.journalWrite=async rows=>{puts++;await new Promise(setImmediate);await commit(rows);number=box.S.meta.counters.hypSeq;};
 const row={...hypFixture},state={chat:structuredClone(hypContext.chat),hyps:[row]};box.api.ai.hypResults.set(date+'|chat-1',state);
 const el={dataset:{chat:'chat-1',index:'0'}};box.api.aiHypEdit(el);assert.equal(puts,0);assert.equal(number,1);row.edit='在先做三分钟时，可能会开始。';
 await Promise.all([box.api.aiHypAdd(el),box.api.aiHypAdd(el)]);
 assert.equal(number,2);assert.equal(puts,1);assert.equal(Object.keys(box.S.hyps).length,1);const saved=box.S.hyps['test-id'];assert.equal(saved.no,2);assert.equal(saved.status,'test');assert.equal(saved.ev.length,0);assert.equal(saved.text,row.edit||row.text);assert.equal(saved.src.chatId,'chat-1');assert.equal(row.added.no,2);
 assert.equal(box.S.days[date].ai.explores[0].id,'chat-1');assert.ok(!JSON.stringify(box.S).includes('"why"'));
});
test('failed source save cannot create a hypothesis; retry retains one source',async()=>{
 const box=setup();box.S.hyps={};box.needReady=()=>true;let failed=true,created=0;
 box.makeHyp=o=>{created++;return {id:'h1',no:1,...o};};const commit=box.journalWrite;
 box.journalWrite=async rows=>{if(failed)throw Error('save failed');await commit(rows);};
 const row={...hypFixture,edit:hypFixture.text},state={chat:structuredClone(hypContext.chat),hyps:[row]};box.api.ai.hypResults.set(date+'|chat-1',state);const el={dataset:{chat:'chat-1',index:'0'}};
 await box.api.aiHypAdd(el);assert.equal(created,1);assert.equal(box.S.days[date].ai,undefined);assert.deepEqual(box.S.hyps,{});assert.deepEqual(box.S.meta,{});assert.equal(row.added,undefined);assert.ok(row.error);
 failed=false;await box.api.aiHypAdd(el);assert.equal(created,2);assert.equal(box.S.days[date].ai.explores.length,1);assert.equal(row.added.no,1);
});

test('summary and exploration recovery after reload use original materials and preserve the question',async()=>{
 for(const mode of ['summary','explore']){
  const b=setup(async()=>stream(events('已收到').slice(0,-2))),s=b.api.aiSession();
  s.input='原来的问题';await b.api.aiRun(mode,s,ctx);
  const id=b.api.ai.diag.id;
  let payload;
  const f=setup(async(url,o)=>{payload=JSON.parse(o.body);return stream(events('新的段落'))});
  f.window.confirm=()=>true;f.drafts=structuredClone(b.drafts);f.S.days[date].review='另外的内容';
  const session=f.api.aiSession();
  await f.api.aiRecover(mode,{dataset:{id,op:'continue'}});
  assert.equal(f.api.ai.diag.result,'ok');assert.deepEqual(payload.materials,ctx.materials);
  if(mode==='summary'){
   assert.equal(payload.continueFrom,'已收到');assert.equal(f.S.days[date].ai.summary.text,'已收到新的段落');
  }else{
   assert.equal(payload.messages[0].content,'原来的问题');assert.equal(payload.messages[1].content,'已收到');
   assert.equal(session.messages.length,2);assert.equal(session.messages[1].content,'已收到新的段落');
  }
 }
});

const summaryKey='ai-summary:'+date;
const currentDraft=(b,mode)=>mode==='summary'?b.drafts[summaryKey]:b.drafts['ai-explore:'+date].messages.at(-1);
function recover(b,mode,op){
 b.window.confirm=()=>true;
 return b.api.aiRecover(mode,{dataset:{op,id:currentDraft(b,mode).generation.id}});
}
test('first truncation is draft-only, then an empty attempt retains its text and source',async()=>{
 const b=setup(async()=>stream(events('已有正文','max_tokens'))),s=b.api.aiSession();
 await b.api.aiRun('summary',s,ctx);
 const before=structuredClone(b.drafts[summaryKey]);
 assert.equal(before.generation.stopReason,'max_tokens');assert.equal(s.summaryError,'');
 assert.equal(b.S.days[date].ai?.summary,undefined);
 b.fetch=async()=>stream(events('','max_tokens'));
 await b.api.aiRun('summary',s,ctx);
 assert.equal(s.summaryError,'这次想得太久，没来得及回答，请重试');
 assert.equal(b.drafts[summaryKey].text,'已有正文');
 assert.equal(b.drafts[summaryKey].generation.id,before.generation.id);
 assert.equal(b.S.days[date].ai?.summary,undefined);
});
test('only confirmed termination can replace a saved summary',async()=>{
 for(const reply of [
  ...['length','max_tokens','stop_sequence','refusal','unknown',null].map(reason=>()=>stream(events('草稿',reason))),
  ()=>stream(events('草稿').slice(0,-1)),()=>stream(events('  ')),
  ()=>stream([...events('草稿','max_tokens').slice(0,-1),...events('').slice(-2)]),
  ()=>new Response('data: {\n\n',{headers:{'content-type':'text/event-stream'}}),
  ()=>new Response('{}',{status:500})
 ]){
  const b=setup(reply);b.S.days[date].ai={summary:{text:'完整'},explores:[{id:'untouched'}]};
  const before=structuredClone(b.S);
  await b.api.aiRun('summary',b.api.aiSession(),ctx);
  assert.notEqual(b.api.ai.diag.result,'ok');assert.deepEqual(b.S,before);
  assert.ok(b.drafts[summaryKey].generation);
 }
});
for(const mode of ['summary','explore'])test(mode+' protects the initial version across reload, repeated failures, partial continuations and stop',async()=>{
 let n=0;
 const fetcher=async()=>{n++;return n===1?stream(events('甲','max_tokens')):n===2?stream(events('乙').slice(0,-2)):
  n<=5?new Response('{}',{status:500}):n===6?stream(events('新增').slice(0,-1)):
  new Response(new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('data: '+JSON.stringify(events('丙')[3])+'\n\n'))}}),{headers:{'content-type':'text/event-stream'}})};
 let b=setup(fetcher);
 b.S.days[date].ai={summary:{text:'原完整总结'}};
 const reload=()=>{const fresh=setup(fetcher);fresh.drafts=structuredClone(b.drafts);fresh.S.days=structuredClone(b.S.days);b=fresh;b.api.aiSession()};
 const current=()=>currentDraft(b,mode),act=op=>recover(b,mode,op);
 const s=b.api.aiSession();s.input='问题';await b.api.aiRun(mode,s,ctx);
 const first=structuredClone(current());
 await act('retry');const second=current().generation.id;
 reload();
 for(let i=0;i<3;i++){
  await act('continue');
  assert.equal(current().generation.id,second);assert.equal(current().generation.lastFailure,b.api.ai.diag.id);
  assert.equal(current().text||current().content,'乙');
 }
 await act('continue');
 assert.equal(current().text||current().content,'乙新增');
 assert.equal(current().generation.version,second);assert.equal(current().generation.contributors[0],second);
 const pending=act('retry');await new Promise(setImmediate);
 const r=b.api.ai.request;r.stopped=true;r.ctl.abort();await pending;
 assert.equal(current().generation.state,'stopped');assert.equal(current().generation.previous.text,'甲');
 assert.equal(current().generation.previous.generation.previous,undefined);
 reload();await act('restore');
 assert.deepEqual(structuredClone(current()),first);assert.equal(n,7);
 assert.equal(b.S.days[date].ai.summary.text,'原完整总结');
});
test('summary retries retain the last complete result through failed commit then replace atomically',async()=>{
 const b=setup(async()=>stream(events('B','length'))),s=b.api.aiSession();
 const day=b.S.days[date];day.ai={summary:{text:'A'}};
 await b.api.aiRun('summary',s,ctx);
 b.fetch=async()=>new Response('{}',{status:500});await recover(b,'summary','continue');
 b.api.ai.sessions.clear();assert.equal(b.api.aiSession().summaryPreview,'B');
 b.fetch=async()=>stream(events('C').slice(0,-2));await recover(b,'summary','retry');
 const commit=b.journalWrite;b.journalWrite=async()=>{throw Error('full')};
 b.fetch=async()=>stream(events('续'));await recover(b,'summary','continue');
 assert.equal(b.S.days[date].ai.summary.text,'A');assert.equal(b.drafts[summaryKey].text,'C续');
 assert.match(b.api.aiSession().summaryError,/没存成功/);
 b.journalWrite=async(rows,check,consume)=>{assert.equal(consume[0][1],summaryKey);await commit(rows)};
 await recover(b,'summary','continue');
 assert.equal(b.S.days[date].ai.summary.text,'C续续');assert.equal(b.drafts[summaryKey],undefined);
});
test('stopped, superseded and logged-out requests never publish a late summary',async()=>{
 for(const action of ['stopped','superseded','logout']){
  let release;const b=setup(()=>new Promise(resolve=>release=resolve)),s=b.api.aiSession();
  b.S.days[date].ai={summary:{text:'A'}};
  const pending=b.api.aiRun('summary',s,ctx);
  if(action==='stopped'){
   const r=b.api.ai.request;r.stopped=true;r.ctl.abort();await pending;
   b.fetch=async()=>stream(events('新'));await b.api.aiRun('summary',s,ctx);
  }else{
   if(action==='logout'){b.identityLife.abort();b.accountUser={id:'accountB'};b.drafts={}}
   b.S.days[date].ai.summary={text:'新'};
  }
  release(stream(events('迟到')));await pending;
  assert.equal(b.S.days[date].ai.summary.text,'新');
  if(action==='logout')assert.deepEqual(b.drafts,{});
 }
});

test('a hypothesis keeps its exact exploration after regeneration and a second extraction',async()=>{
 const b=setup(async()=>stream(events('第一版').slice(0,-2))),s=b.api.aiSession();
 b.S.hyps={};b.needReady=()=>true;b.makeHyp=o=>({...o,id:crypto.randomUUID(),no:Object.keys(b.S.hyps).length+1});
 s.input='问题';await b.api.aiRun('explore',s,ctx);
 const add=async()=>{
  const chat={id:s.roundId,date,messages:structuredClone(s.messages)},row={...hypFixture,edit:hypFixture.text};
  b.api.ai.hypResults.set(date+'|'+chat.id,{chat,hyps:[row]});
  await b.api.aiHypAdd({dataset:{chat:chat.id,index:'0'}});return b.S.hyps[row.added.id].src.chatId;
 };
 const first=await add(),original=structuredClone(b.S.days[date].ai.explores[0]);
 b.fetch=async()=>stream(events('第二版').slice(0,-2));
 await recover(b,'explore','retry');const second=await add();
 assert.notEqual(second,first);const rows=b.S.days[date].ai.explores;
 assert.deepEqual(rows.find(m=>m.id===first),original);
 assert.equal(rows.find(m=>m.id===second).messages.at(-1).content,'第二版');
 assert.equal(b.drafts['ai-explore:'+date].id,second);
});
