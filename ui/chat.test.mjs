import {test} from 'node:test';
import {existsSync} from 'node:fs';
const worker=new URL('../worker/worker.mjs',import.meta.url);
const {validate,upstreamBody}=await import(existsSync(worker)?worker:new URL('../../zwgcb/worker/worker.mjs',import.meta.url));
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=['claude-protocol.mjs','claude-history.js','claude-client.js','claude-center.js','ai.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').split('export {')[0]).join('\n')+'\n'+readFileSync(new URL('./chat.js',import.meta.url),'utf8');
test('failed question stays local, the diagnostic contains only safe fields and no model output section',async()=>{
 for(const [name,message,reason] of [['QuotaExceededError','secret','quota'],['Error','另一个页面已更新记录','conflict'],['InvalidStateError','secret','closed'],['SecurityError','secret','blocked'],['Error','secret','unknown']]){
  let calls=0;const b=setup(async()=>{calls++});b.mode='idb';
  b.journalWrite=async()=>{throw Object.assign(Error(message),{name})};
  await b.api.chatSend('用户私密问题');
  assert.equal(calls,0);assert.equal(b.api.chat.input,'用户私密问题');assert.equal(b.api.chat.doc.messages.length,0);
  const d=b.api.claudeHistory()[0],text=b.api.claudeReport(d);
  assert.equal(d.saveReason,reason);assert.match(text,/未发送，未调用模型/);assert.match(text,/IndexedDB/);
  assert.doesNotMatch(text,/secret|用户私密问题|项目要求强度/);
 }
});
test('aborted local transaction retries once, failed final save retains response without second request',async()=>{
 let calls=0,writes=0;const b=setup(async()=>{calls++;return stream(events('回复仍在'))});
 const write=b.journalWrite;
 b.journalWrite=async rows=>{
  writes++;if(writes===1)throw Object.assign(Error('abort'),{name:'AbortError'});
  if(writes===3)throw Object.assign(Error('space'),{name:'QuotaExceededError'});
  return write(rows);
 };
 await b.api.chatSend('问题');
 assert.equal(calls,1);assert.equal(writes,3);
 const d=b.api.claudeHistory()[0];assert.equal(d.saveStep,'after');assert.equal(d.localRetry,true);
 assert.equal(b.api.chat.doc.messages.at(-1).content,'回复仍在');
 assert.match(b.api.claudeReport(d),/请求结束后保存对话/);
});
function setup(fetcher=async()=>{throw Error('unexpected fetch');}){
 let seq=12,id=0;const document=new EventTarget();document.visibilityState='visible';
 const S={days:{},hyps:{h12:{id:'h12',no:12,text:'在只写第一步时，我可能会更早开始。',ev:[{id:'old',note:'旧证据'}]}},meta:{}};
 const b={crypto,identityLife:new AbortController(),initialClaudeAccess:true,accountHost:true,accountUser:{role:'admin'},document,window:new EventTarget(),navigator:{onLine:true},location:{origin:'http://localhost',hostname:'localhost',hash:'#chat'},history:{replaceState(_a,_b,hash){b.location.hash=hash;}},localStorage:{getItem:()=>null},$:s=>s==='#ai-confirm'?{addEventListener(){}}:null,ui:{},uiPrefs:{},drafts:{},S,route:'chat',mode:'test',newId:()=>String(++id),clone:structuredClone,saveDrafts:()=>true,saveUIPrefs(){},needReady:()=>true,render(){},toast(){},esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),dayKey:()=> '2026-11-17',ymd:d=>d.toISOString().slice(0,10),addDays:()=> '2026-11-18',validDate:s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&!isNaN(new Date(s))&&new Date(s).toISOString().startsWith(s),sameText:(a,c)=>a.replace(/[\s。]/g,'')===c.replace(/[\s。]/g,''),hypText:h=>h.text,getDay:d=>structuredClone(S.days[d]||{date:d,preds:[]}),makeHyp:o=>({...o,id:String(++id),no:++seq,status:'test',ev:[]}),LS_DRAFT:'stream20-drafts-v1',journalWrite:async rows=>{for(const [c,k,v] of rows){if(v===undefined)delete S[c][k];else S[c][k]=structuredClone(v);}},fetch:fetcher,AbortController,AbortSignal,TextEncoder,TextDecoder,URLSearchParams,performance,setTimeout:(f,ms)=>{const t=setTimeout(f,ms);t.unref();return t;},clearTimeout,requestAnimationFrame:()=>0,cancelAnimationFrame(){}};
 vm.createContext(b);vm.runInContext(src+';globalThis.api={chat,ai,chatParse,chatNewDoc,chatSend,chatAddCard,chatUndoCard,chatCardHTML,chatMessagesHTML,chatSourceLabel,chatSourceFind,chatSourceChanges,chatStats,chatSave,chatLoad,chatDraft,CHAT_ACTIONS,claudeHistory,claudeClear,claudeReport,claudeSave,aiNewDiagnostic,claudeMark,claudeMatches,claudePanel,claudeLabel};',b);b.api.chat.doc=b.api.chatNewDoc();return b;
}
const events=(text,stop='end_turn')=>[{type:'content_block_delta',delta:{type:'thinking_delta',thinking:'PRIVATE_THOUGHT'}},{type:'content_block_delta',delta:{type:'text_delta',text}},{type:'message_delta',delta:{stop_reason:stop},usage:{output_tokens:70}},{type:'message_stop'}];
function stream(ev){const bytes=new TextEncoder().encode(ev.map(e=>'data: '+JSON.stringify(e)+'\r\n\r\n').join(''));return new Response(new ReadableStream({start(c){for(let i=0;i<bytes.length;i+=5)c.enqueue(bytes.slice(i,i+5));c.close();}}),{headers:{'content-type':'text/event-stream'}});}
function reply(b,text){b.api.chat.doc.messages=[{role:'user',content:'虚构陈述',at:'2026-11-17'},{role:'assistant',content:text,at:'2026-11-17'}];return b.api.chat.doc;}
test('standalone tags buffer across every character boundary and preserve raw text',()=>{
 const {chatParse:p}=setup().api,tag='<hyp>在只定第一步时，我可能会更快开始。</hyp>';
 for(let i=1;i<tag.length;i++)assert.equal(p('前文\n'+tag.slice(0,i),false).parts.map(x=>x.text).join(''),'前文\n');
 assert.equal(p('前文\n'+tag+'\n后文').parts[1].type,'hyp');
 for(const bad of ['<hyp extra="x">猜测</hyp>','<hyp>未闭合','<pred date="2026-02-30">日期错</pred>','<ev no="12" kind="oops">事实</ev>','<ev no="12" no="13" kind="sup">重复属性</ev>','<hyp>'+ '字'.repeat(301)+'</hyp>','正文 <hyp>行内</hyp>','<script>alert(1)</script>'])assert.equal(p(bad).parts[0].text,bad);
 const result=p(tag+'\n<pred date="2026-11-18">明天写一段</pred>\n<ev no="12" kind="sup">事实</ev>\n<ask>先试哪一步？</ask>\n<ask>什么时候开始？</ask>');
 assert.equal(result.parts.filter(x=>x.type!=='text').length,2);assert.equal(result.asks.length,2);assert.match(result.parts.at(-1).text,/<ev/);
 assert.equal(p('<ask>中间的问题</ask>\n还有正文').asks.length,0);
});
test('hypothesis uses regular numbering, persists edited card state and undoes only its own item',async()=>{
 const b=setup(),d=reply(b,'<hyp>在压力大时，我可能会更晚开始。</hyp>');
 b.api.chat.edits.set(d.id+':1:0','在任务大时，我可能会先整理桌面。');await b.api.chatAddCard('1:0');
 const h=Object.values(b.S.hyps).find(h=>h.no===13);assert.ok(h);assert.equal(b.S.meta.counters.hypSeq,13);assert.equal(h.status,'test');assert.equal(h.text,'在任务大时，我可能会先整理桌面。');assert.equal(h.src.type,'chat');assert.equal(h.src.chatId,d.id);
 assert.equal(b.S.meta['chat:'+d.id].cards['1:0'].status,'added');assert.match(b.api.chatCardHTML(b.api.chatParse(d.messages[1].content).parts[0],'1:0'),/已加入 H13/);
 await b.api.chatAddCard('1:0');assert.equal(Object.keys(b.S.hyps).length,2);await b.api.chatUndoCard('1:0');assert.equal(Object.keys(b.S.hyps).length,1);assert.equal(d.cards['1:0'].status,'undone');
});
test('duplicate hypotheses and predictions do not create or undo existing targets',async()=>{
 const b=setup(),d=reply(b,'<hyp>在只写第一步时，我可能会更早开始。</hyp>');await b.api.chatAddCard('1:0');assert.equal(Object.keys(b.S.hyps).length,1);assert.equal(d.cards['1:0'].existing,true);await b.api.chatUndoCard('1:0');assert.ok(b.S.hyps.h12);
 b.S.days['2026-11-18']={date:'2026-11-18',preds:[{id:'existing',text:'写一段'}]};reply(b,'<pred date="2026-11-18">写一段。</pred>');d.cards={};await b.api.chatAddCard('1:0');assert.equal(b.S.days['2026-11-18'].preds.length,1);assert.equal(d.cards['1:0'].ref.id,'existing');
});
test('prediction and weak evidence save their exact source; undo preserves unrelated data',async()=>{
 const b=setup(),d=reply(b,'<pred date="2026-11-18">明天十点写完一段。</pred>\n<ev no="12" kind="con">昨天只写第一步，仍拖到晚上。</ev>');
 await b.api.chatAddCard('1:0');const p=b.S.days['2026-11-18'].preds[0];assert.equal(p.kind,'specific');assert.equal(p.src,'chat');assert.equal(p.chatId,d.id);assert.equal(p.result,'');assert.equal(p.hid,null);
 await b.api.chatAddCard('1:1');const ev=b.S.hyps.h12.ev[1];assert.equal(ev.str,'weak');assert.equal(ev.kind,'con');assert.equal(ev.src,'chat:'+d.id);assert.match(b.api.chatSourceLabel('ev',ev),/data-msg="1"/);
 b.S.days['2026-11-18'].preds.push({id:'later',text:'另一个'});b.S.hyps.h12.ev.push({id:'later',note:'另一个'});await b.api.chatUndoCard('1:0');await b.api.chatUndoCard('1:1');assert.deepEqual(b.S.days['2026-11-18'].preds.map(x=>x.id),['later']);assert.deepEqual(b.S.hyps.h12.ev.map(x=>x.id),['old','later']);
 delete b.S.meta['chat:'+d.id];assert.match(b.api.chatSourceLabel('pred',p),/对话已删除/);
});
test('unknown evidence target is disabled and never writes',async()=>{
 const b=setup(),d=reply(b,'<ev no="999" kind="sup">事实</ev>');assert.match(b.api.chatCardHTML(b.api.chatParse(d.messages[1].content).parts[0],'1:0'),/找不到 H999/);await b.api.chatAddCard('1:0');assert.equal(Object.keys(d.cards).length,0);
});
test('chat sends raw markers and only opted context, autosaves text but never thoughts',async()=>{
 const sent=[],text='<hyp>在只做五分钟时，我可能会更快开始。</hyp>';const b=setup(async(_u,o)=>{sent.push(JSON.parse(o.body));return stream(events(text));});
 await b.api.chatSend('虚构第一轮');const id=b.api.chat.doc.id;assert.equal(sent[0].materials,undefined);assert.equal(sent[0].hyps[0].ev,undefined);assert.equal(Object.keys(b.S.meta).length,1);assert.ok(!JSON.stringify(b.S).includes('PRIVATE_THOUGHT'));
 b.api.chat.attachment={date:'2026-11-17',materials:{review:'选中记录'}};await b.api.chatSend('第二轮');assert.equal(sent[1].messages[1].content,text);assert.equal(sent[1].messages[2].ctx.materials.review,'选中记录');assert.equal(b.S.meta['chat:'+id].messages[2].ctx.date,'2026-11-17');assert.equal(b.api.chat.attachment,null);
 b.uiPrefs.chatHyps=false;await b.api.chatSend('第三轮');assert.equal(sent[2].materials,undefined);assert.equal(sent[2].hyps,undefined);assert.ok(!JSON.stringify(b.drafts).includes('PRIVATE_THOUGHT'));
});
test('truncated and interrupted replies survive, oversized input never leaves browser',async()=>{
 for(const ev of [events('截断文字','max_tokens'),events('断开的文字').slice(0,-2)]){const b=setup(async()=>stream(ev));await b.api.chatSend('虚构');assert.ok(b.api.chat.doc.messages[1].content);assert.equal(Object.keys(b.S.meta).length,1);assert.ok(b.api.chat.doc.messages[1].stopReason==='max_tokens'||b.api.chat.doc.messages[1].partial);}
 const b=setup();await b.api.chatSend('字'.repeat(90000));assert.equal(b.api.chat.doc.messages.length,0);assert.equal(b.api.chat.error,'这次对话太长了，开一个新对话继续');
});
test('failed local writes roll back target and leave the conversation available for retry',async()=>{
 const b=setup();b.mode='local';b.journalWrite=async()=>{throw Error('local-save');};const d=reply(b,'<hyp>在压力大时，我可能会更晚开始。</hyp>');await b.api.chatAddCard('1:0');assert.equal(Object.keys(b.S.hyps).length,1);assert.equal(b.api.chat.doc,d);assert.equal(d.messages.length,2);assert.match(b.api.chat.error,/没有保存成功/);
});
test('three local sends preserve the original snapshot and only cache the system and final user text',async()=>{
 const requests=[],wire=[],env={MODEL_EXPLORE:'mock',MAX_TOKENS_EXPLORE:'32000'};
 const b=setup(async(_url,o)=>{const raw=JSON.parse(o.body);requests.push(raw);wire.push(upstreamBody(env,'chat',validate(raw,'chat')));return stream(events('虚构回复'));});
 const attachment={date:'2026-11-17',materials:{review:'蓝卡片 <旧记录>'}};
 b.api.chat.attachment=attachment;
 for(const [i,q] of ['第一次','第二次','第三次'].entries()){
   await b.api.chatSend(q);attachment.materials.review='已经变化';
   const raw=requests[i],body=wire[i];assert.equal(raw.messages[0].ctx.materials.review,'蓝卡片 <旧记录>');
   assert.ok(raw.messages.slice(1).every(m=>!m.ctx));assert.equal(raw.messages.length,2*i+1);
   const blocks=body.messages.flatMap(m=>m.content);assert.equal(blocks.filter(v=>v.text.startsWith('<materials>')).length,1);
   assert.match(body.messages[0].content[0].text,/^<materials>/);assert.ok(body.messages[0].content[0].text.includes('\\u003c旧记录>'));
   assert.equal(body.messages[0].content[1].text,'第一次');assert.equal(blocks.filter(v=>v.text.startsWith('<hypotheses>')).length,1);
   assert.match(body.messages.at(-1).content.at(-1).text,/^<hypotheses>/);assert.equal(blocks.at(-2).text,q);
   assert.deepEqual([...body.system,...blocks].filter(v=>v.cache_control),[body.system[0],blocks.at(-2)]);
 }
 const id=b.api.chat.doc.id;assert.equal(b.S.meta['chat:'+id].messages[0].ctx.materials.review,'蓝卡片 <旧记录>');
 b.api.chat.doc.messages[0].ctx.materials.review='字'.repeat(90000);await b.api.chatSend('第四次');assert.equal(requests.length,3);assert.match(b.api.chat.error,/太长/);
});
test('chat HTML renders imported dates, identifiers, labels and roles as inert text',()=>{
 const b=setup(),d=reply(b,'<pred date="2026-11-18">测试</pred>'),sample='<em>样本</em>';
 d.messages[0].ctx={date:'2026-'+sample};d.cards['1:0']={status:'added',type:'pred',ref:{date:'2026-'+sample}};
 d.messages.push({role:'other" '+sample,content:sample});let html=b.api.chatMessagesHTML();
 assert.ok(!html.includes(sample));assert.ok(!html.includes('other"'));assert.ok(html.includes('&lt;em>'));
 d.cards['1:0']={status:'added',type:'hyp',ref:{no:sample}};html=b.api.chatMessagesHTML();assert.ok(!html.includes(sample));
});
test('initial and first text flush immediately, then stream draft checkpoints are one second apart and final reply is flushed',async()=>{
 let now=0;const checkpoints=[],b=setup(async()=>{let i=0;return new Response(new ReadableStream({pull(c){
   now+=100;const e=i<25?{type:'content_block_delta',delta:{type:'text_delta',text:'甲'}}:{type:'message_stop'};
   c.enqueue(new TextEncoder().encode('data: '+JSON.stringify(e)+'\n\n'));if(++i===26)c.close();
 }},{highWaterMark:0}),{headers:{'content-type':'text/event-stream'}});});
 b.performance={now:()=>now};b.saveDrafts=()=>{const r=b.api.chat.request,d=b.drafts['chat:'+b.api.chat.doc.id];if(r&&d?.reply)checkpoints.push([now,!!r.finishedAt,d.reply.content.length]);return true;};
 await b.api.chatSend('虚构限频检查');assert.deepEqual(checkpoints,[[0,false,0],[100,false,1],[1100,false,11],[2100,false,21],[2600,true,25]]);
});

test('interruption, recovery snapshot and concurrent recovery clicks preserve one question',async()=>{
 const sent=[],original='同一段很长的上下文应该保留下来。';
 const b=setup(async(_u,o)=>{
  sent.push(JSON.parse(o.body));
  if(sent.length===1)return stream(events(original).slice(0,-1));
  if(sent.length===2)return stream(events('新回答').slice(0,-2));
  return stream(events(original+'接下去。'));
 });
 b.window.confirm=()=>true;
 const {chat,chatSend,CHAT_ACTIONS}=b.api;
 chat.attachment={date:'2026-11-17',materials:{review:'原材料'}};
 await Promise.all([chatSend('原题'),chatSend('重复')]);
 assert.equal(sent.length,1);
 b.S.hyps.h12.text='变化';b.uiPrefs.chatHyps=false;chat.attachment={date:'2026-11-18',materials:{review:'后来'}};
 const run=op=>CHAT_ACTIONS.chatRecover({dataset:{op,id:chat.doc.messages.at(-1).generation.id}});
 await run('retry');assert.equal(chat.doc.messages[1].content,'新回答');
 await run('restore');assert.equal(chat.doc.messages[1].content,original);
 await Promise.all([run('continue'),run('continue')]);
 assert.equal(sent.length,3);assert.deepEqual(sent[0],sent[1]);assert.deepEqual(sent[0].hyps,sent[2].hyps);
 assert.deepEqual(sent[0].messages[0],sent[2].messages[0]);assert.equal(sent[2].messages[1].content,original);
 assert.equal(chat.doc.messages.length,2);assert.equal(chat.doc.messages[1].content,original+'接下去。');assert.equal(chat.attachment.materials.review,'后来');
});
test('hidden, reload and offline preserve exactly one incomplete reply and wall elapsed',async()=>{
 let out;const b=setup(async()=>new Response(new ReadableStream({start(c){out=c}}),{headers:{'content-type':'text/event-stream'}}));
 const {chat,chatSend,chatLoad,claudeLabel}=b.api;
 const pending=chatSend('原问题');
 await new Promise(resolve=>setImmediate(resolve));
 const r=chat.request;r.diag.start-=64000;assert.match(claudeLabel(r),/64 秒/);
 out.enqueue(new TextEncoder().encode('data: '+JSON.stringify(events('第一片')[1])+'\n\ndata: '+JSON.stringify(events('第二片')[1])+'\n\n'));
 await new Promise(resolve=>setImmediate(resolve));
 b.document.visibilityState='hidden';b.document.dispatchEvent(new Event('visibilitychange'));
 const saved=structuredClone(b.drafts);
 b.navigator.onLine=false;b.window.dispatchEvent(new Event('offline'));await pending;
 assert.equal(r.diag.code,'offline');assert.equal(r.diag.result,'partial');
 const fresh=setup();fresh.S.meta={'chat:1':{...chat.doc,id:'1',messages:chat.doc.messages.slice(0,1)}};
 fresh.location.hash='#chat?id=1';fresh.drafts['chat:1']=Object.values(saved)[0];fresh.api.chat.doc=null;
 const restored=fresh.api.chatLoad();assert.equal(restored.messages[1].content,'第一片第二片');assert.equal(restored.messages[1].partial,true);
 assert.equal(fresh.api.chatLoad().messages.length,2);
});
test('diagnostics keep 30 across sessions, isolate probes, sanitize on write and on export',()=>{
 const db=new Map(),store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
 const b=setup();b.localStorage=store;
 const ids=[];
 for(let i=0;i<31;i++){
  const d=b.api.aiNewDiagnostic('chat');ids.push(d.id);
  Object.assign(d,{start:10000+i,model:'claude-opus-5-5',result:i%2?'failed':'partial',code:'PRIVATE_KEY',returned:'claude-opus-5-5-SECRET',attempts:[{n:1,node:'primary',body:'SECRET',code:'SECRET'}],events:[{ms:1,name:'SECRET'}],headers:'Authorization: SECRET',effort:'xhigh',stopReason:'SECRET',text:'SECRET'});
  b.api.claudeSave(d);
 }
 b.api.aiNewDiagnostic('probe');b.api.aiNewDiagnostic('health');
 const f=setup();f.localStorage=store;
 const rows=f.api.claudeHistory();assert.equal(rows.length,30);assert.equal(rows[0].id,ids[30]);assert.equal(rows[29].id,ids[1]);assert.equal(f.api.claudeHistory('probe').length,2);
 assert.doesNotMatch([...db.values()].join(''),/SECRET|Authorization|PRIVATE_KEY/);
 const report=f.api.claudeReport({...rows[0],returned:'SECRET',attempts:[{node:'primary',code:'SECRET'}]});
 assert.doesNotMatch(report,/SECRET/);assert.match(report,/上游确认生效强度  未获取/);
 f.api.claudePanel.filter='failed';assert.equal(rows.filter(f.api.claudeMatches).length,15);
 f.api.claudePanel.filter='partial';f.api.claudePanel.query=ids[30];assert.equal(rows.filter(f.api.claudeMatches).length,1);
 db.set('business','kept');f.api.claudeClear();assert.deepEqual([...db.values()],['kept']);
});
test('failed diagnostic storage never blocks normal answer or persists model thinking',async()=>{
 const b=setup(async()=>stream(events('回答')));b.localStorage={getItem(){throw Error()},setItem(){throw Error()}};
 await b.api.chatSend('问题');assert.equal(b.api.chat.doc.messages[1].content,'回答');assert.equal(b.api.claudeHistory()[0].result,'ok');
 assert.doesNotMatch(JSON.stringify(b.api.claudeHistory()),/回答|问题|PRIVATE_THOUGHT/);
});
test('stop while fetch ignores abort does not overwrite a newer request',async()=>{
 let release;const b=setup(()=>new Promise(r=>{release=r}));
 const pending=b.api.chatSend('第一条');await new Promise(r=>setImmediate(r));
 b.api.CHAT_ACTIONS.chatStop();await pending;
 assert.equal(b.api.chat.doc.messages[1].content,'');assert.equal(b.api.ai.diag.result,'stopped');
 b.fetch=async()=>stream(events('当前回复'));await b.api.chatSend('第二条');
 release(stream(events('延迟内容')));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(b.api.chat.doc.messages.at(-1).content,'当前回复');assert.equal(b.api.ai.diag.result,'ok');
});

const evidence=(text,kind='sup')=>'<ev no="12" kind="'+kind+'">'+text+'</ev>';
function recoveryFixture(responses){
 const requests=[],session=new Map(),b=setup(async()=>{
  requests.push(1);const result=responses.shift();
  return result==null?new Response('{}',{status:500}):stream(events(result).slice(0,-2));
 });
 b.window.confirm=()=>true;b.sessionStorage={getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)};
 const {chat,chatLoad,chatSend,chatAddCard,chatUndoCard,CHAT_ACTIONS}=b.api;
 const now=()=>chat.doc.messages.at(-1);
 return {b,chat,now,requests,ev:()=>b.S.hyps.h12.ev,send:()=>chatSend('问题'),
  act:op=>CHAT_ACTIONS.chatRecover({dataset:{op,id:now().generation.id}}),
  add:()=>chatAddCard('1:0'),undo:()=>chatUndoCard('1:0'),
  reload:()=>{chat.doc=null;return chatLoad()}};
}
test('four versions use distinct evidence; reload and double undo preserve every unrelated byte',async()=>{
 const {b,chat,now,act,add,undo,ev,send,reload,requests}=recoveryFixture([evidence('原文','con'),...Array(3).fill(evidence('支持'))]);
 await send();await Promise.all([add(),add()]);const original=structuredClone(now()),first=structuredClone(ev());
 assert.equal(first.length,2);assert.equal(first[1].kind,'con');
 for(let i=1;i<=3;i++){
  await act('retry');await add();await add();assert.equal(ev().length,i+2);
  assert.equal(ev().at(-1).kind,'sup');assert.equal(ev().at(-1).id,chat.doc.cards['1:0'].ref.id);
  assert.equal(chat.doc.cards['1:0'].ref.hypId,'h12');assert.deepEqual(ev().slice(0,2),first);
 }
 assert.equal(new Set(ev().map(e=>e.id)).size,5);
 const before=structuredClone(ev().slice(0,-1));
 reload();assert.match(b.api.chatMessagesHTML(),/撤销/);await undo();await undo();
 assert.deepEqual(ev(),before);assert.equal(reload().cards['1:0'].status,'undone');
 await act('restore');assert.deepEqual(structuredClone(now()),original);
 assert.equal(reload().cards['1:0'].ref.id,first[1].id);assert.match(b.api.chatMessagesHTML(),/已加入 H12/);
 await add();assert.deepEqual(ev(),before);assert.equal(requests.length,4);
});
test('no undo for existing, edited, shared, conflicting or archived evidence',async()=>{
 for(const condition of ['existing','edited','shared','conflict','archive']){
  const {b,chat,add,undo,ev,send,reload}=recoveryFixture([evidence('记录')]);await send();await add();
  const doc=chat.doc,card=doc.cards['1:0'];
  if(condition==='existing'||condition==='conflict'){
   delete doc.cards['1:0'];
   if(condition==='conflict')ev()[1].kind='con';
   await add();
   if(condition==='existing')assert.equal(doc.cards['1:0'].existing,true);
   else assert.equal(doc.cards['1:0'],undefined);
  }
  if(condition==='edited')ev()[1].str='strong';
  if(condition==='archive')b.S.hyps.h12.history=[{ev:structuredClone(ev())}];
  if(condition==='shared')b.S.meta['chat:other']={id:'other',messages:[],cards:{'1:0':structuredClone(card)}};
  const before=structuredClone(b.S.hyps);await undo();reload();assert.deepEqual(b.S.hyps,before);
 }
});
test('failed evidence add or undo never publishes a false status; restored cards re-check missing targets',async()=>{
 const {b,add,act,undo,ev,send,reload}=recoveryFixture([evidence('原证据'),evidence('新证据')]);
 await send();const commit=b.journalWrite,fail=async()=>{throw Error('quota')};
 b.journalWrite=fail;await add();assert.equal(ev().length,1);assert.match(b.api.chat.error,/没有保存/);
 assert.doesNotMatch(b.api.chatMessagesHTML(),/已加入 H12/);
 b.journalWrite=commit;await add();b.journalWrite=fail;await undo();
 assert.match(b.api.chat.error,/撤销没存成功/);assert.equal(reload().cards['1:0'].status,'added');assert.equal(ev().length,2);
 b.journalWrite=commit;await act('retry');ev().pop();await act('restore');reload();
 assert.doesNotMatch(b.api.chatMessagesHTML(),/已加入 H12/);await add();assert.equal(ev().at(-1).note,'原证据');
});
test('chat sources survive failed continuations, restore, missing diagnostics and another retry',async()=>{
 const {b,act,now,send,reload,requests}=recoveryFixture(['甲','乙',null,null,null,'新增','丙']);
 await send();const first=now().generation.id;
 await act('retry');const second=now().generation.id;
 for(let i=0;i<3;i++){await act('continue');reload();assert.equal(now().generation.id,second);assert.equal(now().generation.lastFailure,b.api.ai.diag.id)}
 assert.match(b.api.chatMessagesHTML(),/最近失败诊断/);
 await act('continue');assert.equal(now().content,'乙新增');assert.equal(now().generation.version,second);
 assert.ok(b.api.chatMessagesHTML().includes(second));const snapshot=JSON.stringify(b.api.claudeHistory());
 await act('restore');reload();assert.equal(now().generation.id,first);assert.equal(requests.length,6);
 assert.equal(JSON.stringify(b.api.claudeHistory()),snapshot);assert.ok(b.api.chatMessagesHTML().includes(first));
 assert.ok(!b.api.chatMessagesHTML().includes(second));
 b.localStorage.removeItem=()=>{};b.api.claudeClear();
 b.api.aiNewDiagnostic('chat');assert.equal(vm.runInContext('claudeHistory().length',b),1);
 assert.match(vm.runInContext('claudeDetails(claudeHistory().find(x=>x.id===chat.doc.messages[1].generation.id))',b),/已不在当前保存范围内/);
 await act('retry');assert.notEqual(now().generation.id,first);assert.equal(now().content,'丙');
});
test('account abort leaves a second account and same-position evidence untouched',async()=>{
 let release;const a=setup(()=>new Promise(done=>release=done));a.accountUser={id:'alpha'};
 const pending=a.api.chatSend('甲');await new Promise(setImmediate);
 const beta=recoveryFixture([evidence('乙','con')]);beta.b.accountUser={id:'beta'};await beta.send();await beta.add();
 a.identityLife.abort();a.accountUser=beta.b.accountUser;a.S=beta.b.S;a.drafts=beta.b.drafts;
 const before=structuredClone(a.S);release(stream(events(evidence('甲'))));await pending;
 assert.deepEqual(a.S,before);assert.equal(beta.ev()[1].note,'乙');assert.doesNotMatch(beta.b.api.chatMessagesHTML(),/甲/);
});

function citedFixture(replies){
 const requests=[],b=setup(async(_,o)=>{
  requests.push(JSON.parse(o.body));
  const [text,complete,reason]=replies.shift();
  const chunks=events(text,reason);
  return stream(complete?chunks:chunks.slice(0,-2));
 });
 b.window.confirm=()=>true;
 // Run the same citation cleanup hook as journalWrite before the in-memory commit.
 const commit=b.journalWrite;
 b.journalWrite=rows=>commit(b.api.chatSourceChanges(rows));
 const api=b.api,doc=()=>api.chat.doc,ev=()=>b.S.hyps.h12.ev.slice(1);
 const lookup=(item,type='ev')=>api.chatSourceFind(doc(),type,item.id,item.operation);
 const recover=op=>api.CHAT_ACTIONS.chatRecover({dataset:{op,id:doc().messages.at(-1).generation.id}});
 const reload=()=>{api.chat.doc=null;api.chatLoad()};
 return {b,api,doc,ev,lookup,recover,reload,requests};
}
test('citation: second-turn counterexample keeps exact original answer, never first turn or replacement',async()=>{
 const a='当时的观察\n'+evidence('原版反例','con');
 const {b,api,doc,ev,lookup,recover,reload,requests}=citedFixture([['第一轮',true],[a],['新版回答',true]]);
 await api.chatSend('问题一');api.chat.attachment={date:'2026-11-17',materials:{review:'PRIVATE_MATERIAL'}};
 await api.chatSend('问题二');await api.chatAddCard('3:0');
 const first=structuredClone(ev()[0]),g=doc().messages[3].generation;
 assert.equal(lookup(first).index,3);assert.equal(first.kind,'con');
 assert.equal(lookup(first).source.questionId,doc().messages[2].sourceId);
 assert.equal(lookup(first).source.links[0].hypId,'h12');
 await recover('retry');reload();
 assert.deepEqual(ev()[0],first);assert.equal(doc().messages[3].content,'新版回答');
 const {source,index}=lookup(first);assert.equal(index,-1);assert.equal(source.request,g.id);assert.equal(source.version,g.version);
 assert.equal(source.question,'问题二');assert.equal(source.answer,a);assert.equal(source.state,'partial');
 assert.match(api.chatSourceLabel('ev',first),/查看历史来源/);
 assert.doesNotMatch(JSON.stringify(source),/PRIVATE_|第一轮|新版回答|hyps|materials/);
 assert.equal(requests.length,3);assert.equal(b.S.meta['chat:'+doc().id].sources.length,1);
});
test('citation: support and counterexample share one snapshot, deletion retains live or archived references only',async()=>{
 const {api,b,doc,ev,lookup,reload}=citedFixture([[evidence('支持')+'\n'+evidence('反例','con')]]);
 await api.chatSend('问题');await api.chatAddCard('1:0');await api.chatAddCard('1:1');
 const [one,two]=ev();assert.equal(doc().sources.length,1);assert.equal(lookup(one).source,lookup(two).source);
 assert.deepEqual(Array.from(doc().sources[0].links,l=>l.slot),[0,1]);
 const h=structuredClone(b.S.hyps.h12);h.ev=h.ev.filter(e=>e.id!==one.id);
 await b.journalWrite([['hyps',h.id,h]]);reload();
 assert.equal(doc().sources[0].links.length,1);assert.equal(lookup(two).source.links[0].id,two.id);
 h.history=[{ev:h.ev}];h.ev=[];await b.journalWrite([['hyps',h.id,h]]);reload();
 assert.ok(lookup(two).source);
 await b.journalWrite([['hyps',h.id,undefined]]);reload();assert.equal(doc().sources,undefined);
});
test('citation: same card slot in four versions, 31 subsequent diagnostics then manual clear',async()=>{
 const {api,b,doc,ev,lookup,reload,recover}=citedFixture(['甲','乙','丙','丁'].map(t=>[evidence(t)]));
 const store=new Map();b.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 await api.chatSend('问题');
 for(let n=0;n<4;n++){if(n)await recover('retry');await api.chatAddCard('1:0')}
 const ids=doc().sources.map(s=>s.request);assert.equal(new Set(ids).size,4);
 for(let n=0;n<31;n++)api.aiNewDiagnostic('chat');
 assert.ok(!api.claudeHistory().some(d=>d.id===ids[0]));api.claudeClear();reload();
 assert.equal(api.claudeHistory().length,0);
 for(const [i,e] of ev().entries()){
  assert.equal(lookup(e).source.request,ids[i]);assert.equal(lookup(e).source.answer,evidence(e.note));
  assert.equal(lookup(e).index,i===3?1:-1);
 }
});
test('citation: continuation shares a version but must not change the quoted revision',async()=>{
 const text=evidence('原证据');
 const {api,ev,doc,recover,lookup}=citedFixture([[text,true,'max_tokens'],['\n补充文字',true]]);
 await api.chatSend('问题');await api.chatAddCard('1:0');await recover('continue');
 const {source,index}=lookup(ev()[0]),m=doc().messages[1];
 assert.equal(index,-1);assert.equal(source.answer,text);assert.equal(source.stopReason,'max_tokens');
 assert.equal(source.version,m.generation.version);assert.notEqual(source.request,m.generation.id);
 assert.equal(m.content,text+'\n补充文字');
});
test('citation: hypothesis and prediction retain their joint source through replacement and independent deletion',async()=>{
 const text='<hyp>假设新</hyp>\n<pred date="2026-11-18">预测新</pred>';
 const {api,b,doc,lookup,recover,reload}=citedFixture([[text],['替代',true]]);
 await api.chatSend('问题');await api.chatAddCard('1:0');await api.chatAddCard('1:1');await recover('retry');
 const h=Object.values(b.S.hyps).find(h=>h.no===13),p=b.S.days['2026-11-18'].preds[0];
 assert.equal(lookup(h,'hyp').source.answer,text);assert.equal(lookup(p,'pred').source,lookup(h,'hyp').source);
 await b.journalWrite([['days','2026-11-18',{preds:[]}]]);reload();assert.equal(lookup(h,'hyp').source.links.length,1);
 await b.journalWrite([['hyps',h.id,undefined]]);reload();assert.equal(doc().sources,undefined);
});
test('citation: stale legacy slots and duplicate cards cannot impersonate a lost answer',async()=>{
 const {api,b,ev,doc,recover}=citedFixture([[evidence('旧')],['新',true]]);
 await api.chatSend('问题');await api.chatAddCard('1:0');const e=ev()[0];
 delete doc().sources;delete b.S.meta['chat:'+doc().id].sources;
 assert.match(api.chatSourceLabel('ev',e),/data-msg="1"/);
 await recover('retry');assert.equal(doc().sources[0].answer,evidence('旧'));
 const stored=b.S.meta['chat:'+doc().id];delete stored.sources;
 stored.cards['1:0']={status:'added',existing:true,type:'ev',ref:{id:e.id}};
 const html=api.chatSourceLabel('ev',e);assert.match(html,/无法完整恢复/);assert.doesNotMatch(html,/data-msg/);
});
test('citation: failed legacy protection prevents replacement and a second charge',async()=>{
 const {api,b,doc,recover,requests}=citedFixture([[evidence('保留')],['不应请求',true]]);
 await api.chatSend('问题');await api.chatAddCard('1:0');delete doc().sources;delete b.S.meta['chat:'+doc().id].sources;
 b.journalWrite=async()=>{throw Error('full')};await recover('retry');
 assert.equal(requests.length,1);assert.equal(doc().messages[1].content,evidence('保留'));
 assert.match(api.chat.error,/来源未能保存/);
});
test('citation: account-local lookup of identical chat and evidence keys cannot cross accounts',async()=>{
 const a=citedFixture([[evidence('甲')]]),b=citedFixture([[evidence('乙')]]);
 for(const [fixture,owner] of [[a,'alpha'],[b,'beta']]){
  fixture.b.accountUser={id:owner};await fixture.api.chatSend(owner);await fixture.api.chatAddCard('1:0');
 }
 assert.equal(a.doc().id,b.doc().id);
 const link=b.doc().sources[0].links[0];link.id=a.ev()[0].id;link.operation=a.ev()[0].operation;
 assert.equal(b.lookup(a.ev()[0]).source.answer,evidence('乙'));assert.equal(a.lookup(a.ev()[0]).source.answer,evidence('甲'));
});
test('citation: legacy draft overlay preserves last committed source, ambiguous continuation is never guessed',async()=>{
 const {b,api,ev,doc,reload,lookup}=citedFixture([[evidence('原片段')]]);
 await api.chatSend('原问题');await api.chatAddCard('1:0');
 const key='chat:'+doc().id,stored=b.S.meta[key],old=stored.messages[1],e=ev()[0];
 delete stored.sources;delete stored.messages[0].sourceId;
 const id=crypto.randomUUID();
 b.drafts[key]={userAt:stored.messages[0].at,index:1,reply:{...old,content:'新草稿',generation:{id,base:old.generation.id,state:'partial'}}};
 api.chat.doc=null;assert.match(api.chatSourceLabel('ev',e),/查看历史来源/);
 reload();assert.equal(doc().messages[1].content,'新草稿');assert.equal(lookup(e).index,-1);
 assert.equal(lookup(e).source.answer,old.content);await api.chatSave(doc());
 assert.equal(b.S.meta[key].sources[0].answer,old.content);
 old.generation.contributors=['prior'];
 assert.equal(api.chatSourceFind(stored,'ev',e.id,e.operation).source,undefined);
});
