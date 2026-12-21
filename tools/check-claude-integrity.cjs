// Synthetic responses, ephemeral Chrome profile and a local in-memory Worker only.
'use strict';
const {server,viewport,random,watch,assert,path,fs}=require('./release-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const day='2026-11-24',code=random(),errors=[],requests=[];
const replies=[
 ['<hyp>假设甲</hyp>\n<pred date="'+day+'">虚构预测</pred>','end_turn'],
 ['<ev no="1" kind="con">原版反例</ev>'],
 ['<ev no="1" kind="sup">新版支持</ev>'],
 ['完整总结甲','end_turn'],['草稿乙','max_tokens'],['草稿丙'],['补完','end_turn'],['模拟写入失败','end_turn']
];
async function model(url,o){
 const q=JSON.parse(o.body),[text,stop]=replies[requests.length];requests.push(q);
 const events=[{type:'message_start',message:{model:'fixture'}},{type:'content_block_delta',delta:{type:'text_delta',text}}];
 if(stop)events.push({type:'message_delta',delta:{stop_reason:stop}},{type:'message_stop'});
 return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''),{headers:{'content-type':'text/event-stream'}});
}
async function snapshot(p){
 return p.evaluate(async()=>{
  if(location.hostname!=='127.0.0.1')throw Error('loopback only');
  const read=r=>new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
  const db=await read(indexedDB.open('zwgcb-v20'));
  try{
   const tx=db.transaction(['docs','control']),docs=tx.objectStore('docs');
   const [keys,rows,forms]=await Promise.all([read(docs.getAllKeys()),read(docs.getAll()),read(tx.objectStore('control').get('drafts'))]);
   const col=c=>rows.filter((_,i)=>keys[i][0]===c);
   return {hyp:col('hyps')[0],chat:col('meta').find(x=>x.messages),day:col('days')[0],drafts:forms['stream20-drafts-v1']||{}};
  }finally{db.close()}
 });
}
async function test(){
 const profile=fs.mkdtempSync(path.resolve(process.env.QA_OUTPUT||require('os').tmpdir(),'integrity-'));
 const app=await server({code,model});
 let c,p;
 const launch=async url=>{
  c=await chromium.launchPersistentContext(profile,{...viewport(320,690),serviceWorkers:'block',headless:true,
   executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  p=c.pages()[0];watch(p,errors);p.on('dialog',d=>d.accept());await p.goto(url);
 };
 const click=k=>p.click('[data-act="'+k+'"]');
 const send=async t=>{await p.fill('#chat-input',t);await click('chatSend');await p.waitForSelector('[data-act=chatSend]')};
 const card=k=>p.locator('[data-card-key="'+k+'"]');
 const add=async k=>{await card(k).locator('[data-act=chatAdd]').click();await card(k).locator('[data-act=chatCardJump]').waitFor()};
 const fit=async()=>{for(const width of [320,360,390]){
  await p.setViewportSize({width,height:720});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }};
 try{
  await launch(app.origin+'/#chat');await p.fill('#claude-code',code);await p.click('#claude-ok');
  await send('准备');await add('1:0');await add('1:1');await send('对照');await add('3:0');
  const a=await snapshot(p),first=a.chat.messages[3].generation.id;
  assert.equal(a.hyp.ev[0].note,'原版反例');assert.equal(a.hyp.ev[0].kind,'con');
  assert.equal(a.chat.cards['3:0'].ref.hypId,a.hyp.id);assert.equal(a.chat.cards['3:0'].ref.id,a.hyp.ev[0].id);
  await p.click('[data-op=retry]');await add('3:0');
  await p.reload();await card('3:0').locator('[data-act=chatUndo]').waitFor();
  const b=await snapshot(p);assert.equal(b.hyp.ev.length,2);assert.deepEqual(b.hyp.ev[0],a.hyp.ev[0]);
  assert.equal(b.hyp.ev[1].kind,'sup');assert.equal(b.hyp.ev[1].note,'新版支持');
  assert.notEqual(b.hyp.ev[0].id,b.hyp.ev[1].id);assert.equal(b.chat.cards['3:0'].ref.id,b.hyp.ev[1].id);
  await card('3:0').locator('[data-act=chatUndo]').click();await card('3:0').locator('[data-act=chatAdd]').waitFor();
  await p.click('[data-op=restore]');await card('3:0').locator('[data-act=chatCardJump]').waitFor();
  const link=p.url();await c.close();await launch(link);
  await card('3:0').locator('[data-act=chatCardJump]').waitFor();await fit();
  const restored=await snapshot(p);assert.deepEqual(restored.hyp.ev,a.hyp.ev);assert.equal(restored.hyp.id,a.hyp.id);
  assert.deepEqual(restored.chat.cards,a.chat.cards);assert.deepEqual(restored.chat.messages,a.chat.messages);
  await p.click('.assistant:last-child [data-claude]');assert.ok((await p.innerText('#claude-center')).includes(first));
  assert.doesNotMatch(await p.innerText('#claude-center'),/反例|支持|对照/);await p.click('[data-claude=close]');
  assert.equal(requests.length,3);console.log('PASS persistent evidence, version, undo, restore, diagnostic and restart');
  const url=app.origin+'/#ai?day='+day;await p.goto(url);
  await click('aiGenerate');await click('aiConsentAccept');await p.waitForSelector('#ai-saved-summary');
  const initial=await snapshot(p);assert.equal(initial.day.ai.summary.text,'完整总结甲');
  await click('aiGenerate');await p.waitForSelector('[data-act=aiViewSaved]');
  assert.match(await p.innerText('.ai-summary-pane'),/输出长度限制/);
  await c.close();await launch(url);await click('aiViewSaved');await fit();
  const partial=await snapshot(p);
  assert.equal(await p.textContent('#ai-saved-summary'),'完整总结甲');
  assert.equal(await p.textContent('#ai-summary-partial'),'草稿乙');
  assert.deepEqual(partial.day,initial.day);assert.equal(partial.drafts['ai-summary:'+day].text,'草稿乙');
  await p.click('[data-op=retry]');await p.waitForSelector('[data-op=restore]');
  assert.deepEqual((await snapshot(p)).day,initial.day);
  await p.click('[data-op=continue]');await p.waitForFunction(()=>document.querySelector('#ai-saved-summary')?.textContent==='草稿丙补完');
  await p.reload();await p.waitForSelector('#ai-saved-summary');
  const final=await snapshot(p);assert.equal(final.day.ai.summary.text,'草稿丙补完');assert.equal(final.drafts['ai-summary:'+day],undefined);
  assert.deepEqual(final.hyp,restored.hyp);assert.deepEqual(final.day.preds,initial.day.preds);
  // Abort only a real summary transaction, leaving draft writes operational.
  await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(value,...args){
    const q=put.call(this,value,...args);
    if(this.name==='docs'&&value?.ai?.summary?.text==='模拟写入失败')this.transaction.abort();
    return q;
   };
  });
  await click('aiGenerate');await click('aiConsentAccept');await p.waitForSelector('[data-act=aiViewSaved]');
  assert.match(await p.innerText('.ai-summary-pane'),/没存成功/);
  assert.equal(await p.textContent('#ai-saved-summary'),'草稿丙补完');
  await p.reload();await p.waitForSelector('[data-act=aiViewSaved]');
  const failed=await snapshot(p);
  assert.deepEqual(failed.day,final.day);assert.equal(failed.drafts['ai-summary:'+day].text,'模拟写入失败');
  assert.equal(await p.textContent('#ai-saved-summary'),'草稿丙补完');
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);assert.equal(requests.length,replies.length);
  console.log('PASS official summary and draft across restart, continuation, atomic commit, widths 320/360/390');
 }catch(e){console.error(errors,requests.length,await p?.locator('body').innerText({timeout:1000}).then(x=>x.slice(-550)).catch(()=>''));throw e}
 finally{await c?.close();app.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
