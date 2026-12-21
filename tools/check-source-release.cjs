// Synthetic responses, ephemeral Chrome profile and a local in-memory Worker only.
'use strict';
const {server,viewport,random,watch,assert,path,fs}=require('./release-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const day='2026-11-24',code=random(),errors=[],requests=[];
const {execFileSync}=require('node:child_process');
const question='第二轮具体问题',answer='回答 A 的片段\n<ev no="1" kind="con">原版反例</ev>\n<ev no="1" kind="sup">原版支持</ev>',replacement='回答 B 已完成';
const replies=[
 ['<hyp>假设甲</hyp>\n<pred date="'+day+'">虚构预测</pred>','end_turn'],
 ['<ev no="1" kind="sup">旧版证据</ev>','end_turn'],['历史完整总结','end_turn'],[answer],[replacement,'end_turn'],['未完成 C'],['未完成 D'],['新总结草稿','max_tokens'],['旧客户端截断','max_tokens']
];
async function model(url,o){
 const q=JSON.parse(o.body),[text,stop]=replies[requests.length];requests.push(q);
 const events=[{type:'message_start',message:{model:'fixture'}},{type:'content_block_delta',delta:{type:'text_delta',text}}];
 if(stop)events.push({type:'message_delta',delta:{stop_reason:stop}},{type:'message_stop'});
 return new Response(events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join(''),{headers:{'content-type':'text/event-stream'}});
}
async function snapshot(p){
  return p.evaluate(async()=>{
    if(location.hostname!=='127.0.0.1')throw Error('synthetic local context required');
    const wait=q=>new Promise((yes,no)=>{q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error);});
    const q=indexedDB.open('zwgcb-v20');q.onupgradeneeded=()=>q.transaction.abort();
    const db=await wait(q);
    try{
      const tx=db.transaction(['docs','control','editions']),ctl=tx.objectStore('control');
      const m=await wait(ctl.get('primary')),active=m.active,base=active==='base';
      const store=tx.objectStore(base?'docs':'editions'),range=base?undefined:IDBKeyRange.bound([active],[active,[]]);
      const side=k=>wait(ctl.get(base?k:[active,k]));
      const [drafts,del,keys,values]=await Promise.all([side('drafts'),side('del'),wait(store.getAllKeys(range)),wait(store.getAll(range))]);
      const cols={days:{},weeks:{},hyps:{},events:{},archives:{},meta:{}};
      keys.forEach((key,i)=>{const [c,id]=key.slice(-2);cols[c][id]=values[i]});
      return {cols,del,drafts};
    }finally{db.close();}
  });
}
async function test(){
 const fresh=()=>fs.mkdtempSync(path.resolve(process.env.QA_OUTPUT||require('os').tmpdir(),'source-'));
 const app=await server({code,model});
 let c,p,old=true,profile=fresh();
 const legacy=new Map();
 for(const name of ['index.html','journal.js','surface.js','today.js','today.css','environment.js']){
  legacy.set(name,execFileSync('git',['show','387f6f3:'+name],{cwd:path.join(__dirname,'..'),maxBuffer:2**21}));
 }
 const launch=async url=>{
  c=await chromium.launchPersistentContext(profile,{...viewport(320,690),serviceWorkers:'block',headless:true,
   executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  p=c.pages()[0];watch(p,errors);p.on('pageerror',e=>console.error(p.url(),old?'legacy':'current',e.stack));p.on('dialog',d=>d.accept());await p.route('**/*',r=>{
   const u=new URL(r.request().url()),name=u.pathname.slice(1)||'index.html';
   if(u.origin!==app.origin)return r.abort();
   if(old&&legacy.has(name))return r.fulfill({body:legacy.get(name),contentType:'text/'+(name.endsWith('.js')?'javascript':name.split('.').pop())+'; charset=utf-8'});
   return r.continue();
  });
  await p.goto(app.origin+'/#'+url);
 };
 const click=k=>p.click('[data-act="'+k+'"]');
 const send=async t=>{await p.fill('#chat-input',t);await click('chatSend');await p.waitForSelector('[data-act=chatSend]')};
 const card=k=>p.locator('[data-card-key="'+k+'"]');
 const add=async k=>{await card(k).locator('[data-act=chatAdd]').click();await card(k).locator('[data-act=chatCardJump]').waitFor()};
 const go=route=>p.goto(app.origin+'/#'+route);
 const pw=random(),ai='ai?day='+day;
 const openChat=async route=>{await go(route);await p.fill('#claude-code',code);await p.click('#claude-ok');await p.waitForSelector('#chat-input')};
 const backup=async()=>{
  await go('records');await p.fill('#vault-pass',pw);await p.fill('#vault-repeat',pw);
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#vault-create')]);
  const data=fs.readFileSync(await dl.path());await dl.delete();return data;
 };
 const load=async(file,valid=true,pass=pw)=>{
  await go('records');await p.reload();await p.waitForSelector('#vault-active');
  const before=await snapshot(p);
  await p.setInputFiles('#vault-file',{name:'synthetic.stream',mimeType:'application/octet-stream',buffer:file});
  await p.fill('#vault-unlock',pass);await p.click('#vault-check');
  if(!valid){
   await p.waitForSelector('#vault-error:not(:empty)');assert.equal(await p.locator('#vault-restore:visible').count(),0);
   assert.deepEqual(await snapshot(p),before);return;
  }
  await p.waitForSelector('#vault-preview');await p.click('#vault-restore');await p.waitForSelector('#vault-switch');
  assert.deepEqual(await snapshot(p),before);
  await p.click('#vault-switch');await p.waitForSelector('#vault-active:not([data-id="base"])');
  await p.reload();await p.waitForSelector('#vault-active');
 };
 const capture=async text=>{
  await go('capture');await p.fill('#f-fact',text);await click('saveCap');
  await p.waitForFunction(t=>document.querySelector('#view').innerText.includes(t),text);
 };
 const chat=s=>Object.values(s.cols.meta).find(x=>x.messages?.[0]?.content==='第一轮');
 const hyp=s=>Object.values(s.cols.hyps)[0];
 const con=()=>p.locator('.recent-evidence li').filter({hasText:'原版反例'}).locator('.chat-source');
 const history=async()=>{
  const n=requests.length;await go('hyps');await con().click();await p.waitForSelector('.chat-origin');
  assert.deepEqual(await p.locator('.chat-origin .ai-prose').allTextContents(),[question,answer]);
  assert.match(await p.innerText('.chat-origin'),/中断/);await click('chatOpenCurrent');
  await p.waitForSelector('[data-message="3"]');
  assert.match(await p.innerText('[data-message="3"]'),/回答 B 已完成/);
  assert.equal(requests.length,n);
 };
 const restart=async(route,clean=false)=>{await c.close();if(clean)profile=fresh();await launch(route)};
 try{
  await launch('settings');await p.click('[data-act=theme][data-v=dark]');
  await go('review');await p.click('[data-act=open][data-type=min]');await p.fill('#f-q1','旧版每日复盘');await click('saveMin');
  await p.waitForSelector('#f-q1',{state:'hidden'});
  await capture('历史复盘材料');await openChat('chat');await send('第一轮');await add('1:0');await add('1:1');
  await click('chatNew');await send('旧证据问题');await add('1:0');
  await go(ai);await click('aiGenerate');await click('aiConsentAccept');await p.waitForSelector('#ai-saved-summary');
  const v1=await backup(),initial=await snapshot(p),route='chat?id='+chat(initial).id;
  assert.equal(initial.cols.days[day].ai.summary.text,'历史完整总结');
  assert.ok(JSON.stringify(initial.cols.days).includes('历史复盘材料'));
  assert.equal(hyp(initial).ev[0].note,'旧版证据');assert.ok(Object.values(initial.cols.days).some(d=>d.evening?.raw.q1==='旧版每日复盘'&&d.evening.at));
  old=false;await p.reload();await p.waitForSelector('#vault-active');
  assert.deepEqual(await snapshot(p),initial);assert.equal(await p.getAttribute('html','data-theme'),'dark');
  await go('hyps');await p.click('.recent-evidence .chat-source');await p.waitForSelector('.chat-cited[data-message="1"]');assert.match(await p.innerText('.chat-cited'),/旧版证据/);
  await go('hyps');await p.click('.hyp .chat-source[data-type=hyp]');await p.waitForSelector('.chat-cited[data-message="1"]');
  await send(question);await card('3:0').waitFor();
  const unlinked=await snapshot(p);
  await p.evaluate(()=>{
   const put=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(value,...args){
    const q=put.call(this,value,...args);
    if(this.name==='docs'&&value?.sources?.length){IDBObjectStore.prototype.put=put;this.transaction.abort()}
    return q;
   };
  });
  await card('3:0').locator('[data-act=chatAdd]').click();await p.getByText('没有保存成功，请保留页面后重试。').waitFor();
  assert.deepEqual((await snapshot(p)).cols,unlinked.cols);
  await add('3:0');await add('3:1');
  const a=await snapshot(p),s=chat(a).sources[0];
  assert.equal(s.links.length,2);assert.equal(chat(a).sources.length,1);assert.equal(s.answer,answer);
  assert.equal(s.request,chat(a).messages[3].generation.id);assert.equal(s.state,'partial');
  assert.deepEqual(hyp(a).ev[0],hyp(initial).ev[0]);assert.equal(hyp(a).ev[1].kind,'con');assert.equal(hyp(a).ev[1].id,s.links[0].id);
  assert.equal(hyp(a).ev[2].kind,'sup');assert.equal(hyp(a).ev[2].id,s.links[1].id);
  await go('hyps');await con().click();await p.waitForSelector('.chat-cited[data-message="3"]');
  assert.match(await p.innerText('.chat-cited'),/回答 A 的片段/);
  await p.click('[data-op=retry]');await p.waitForSelector('[data-act=chatSend]');
  const b=await snapshot(p);assert.deepEqual(hyp(b),hyp(a));assert.deepEqual(chat(b).sources,[s]);
  assert.equal(chat(b).messages[3].content,replacement);await history();
  await p.reload();await p.waitForSelector('#chat-input');
  // A scroll queued by focus/scrollIntoView can arrive after route teardown.
  const feed=await p.locator('#chat-feed').elementHandle();
  await go('hyps');await con().waitFor();await feed.evaluate(el=>el.dispatchEvent(new Event('scroll')));
  await feed.dispose();await history();
  console.log('PASS old data, transactional failure, exact second answer before/after replacement and reload');
  await send('第三轮');await p.click('[data-op=retry]');await p.waitForSelector('[data-op=restore]');
  await go(ai);await click('aiGenerate');await click('aiConsentAccept');await p.waitForSelector('[data-act=aiViewSaved]');
  await restart(ai);await click('aiViewSaved');await history();
  const v2=await backup(),current=await snapshot(p);
  assert.deepEqual(current.cols.days,initial.cols.days);assert.deepEqual(hyp(current),hyp(a));
  assert.equal(current.drafts['stream20-drafts-v1']['ai-summary:'+day].text,'新总结草稿');
  assert.equal(chat(current).messages[5].generation.previous.text,'未完成 C');
  assert.equal(chat(current).messages[5].content,'未完成 D');
  const bad=Buffer.from(v2);bad[bad.length-1]^=1;
  await load(v2,false,random());await load(bad,false);assert.deepEqual(await snapshot(p),current);
  console.log('PASS restart, summary protection, recovery copy, wrong password and corrupt backup');
  await restart('records',true);await load(v1);assert.deepEqual(await snapshot(p),initial);
  await capture('升级后新增');assert.ok((await backup()).length>0);
  assert.ok(JSON.stringify((await snapshot(p)).cols.days).includes('升级后新增'));
  console.log('PASS old encrypted backup to new client, append and export');
  await restart('records',true);await load(v2);assert.deepEqual(await snapshot(p),current);
  await openChat(route);await history();await go(ai);await click('aiViewSaved');
  assert.equal(await p.textContent('#ai-saved-summary'),'历史完整总结');
  assert.equal(await p.textContent('#ai-summary-partial'),'新总结草稿');
  console.log('PASS new encrypted restore, all objects and exact history');
  old=true;await p.reload();await p.waitForSelector('#ai-saved-summary');
  await go(route);await p.waitForSelector('#chat-input');
  assert.deepEqual(await snapshot(p),current);
  await click('chatRename');await p.fill('#chat-name','旧版改名');await click('chatRenameSave');await p.waitForSelector('#chat-name',{state:'hidden'});
  const renamed=await snapshot(p);assert.equal(chat(renamed).title,'旧版改名');
  assert.deepEqual(chat(renamed).sources,chat(current).sources);assert.deepEqual(chat(renamed).messages,chat(current).messages);
  await load(v2,false);
  old=false;await p.reload();await p.waitForSelector('#vault-active');assert.deepEqual(await snapshot(p),renamed);await history();
  console.log('PASS old in-place read and rename, rejected new archive, re-upgrade preserves references');
  // Destructive legacy writer experiment on the restored synthetic copy only.
  old=true;await go(ai);await p.reload();await click('aiGenerate');await click('aiConsentAccept');
  await p.waitForFunction(()=>document.querySelector('#ai-saved-summary')?.textContent==='旧客户端截断');
  const overwritten=(await snapshot(p)).cols.days[day].ai.summary;
  assert.equal(overwritten.stopReason,'max_tokens');assert.equal(overwritten.text,'旧客户端截断');
  old=false;await p.reload();await p.waitForSelector('[data-act=aiViewSaved]');
  assert.deepEqual((await snapshot(p)).cols.days[day].ai.summary,overwritten);
  console.log('PASS reproduced unsafe old summary overwrite on disposable copy');
  await go('hyps');await click('hypMenu');await p.click('[data-act=hypAct][data-v=evs]');
  await p.click('[data-act=evDelAsk][data-i="2"]');await click('evDel');
  await p.waitForSelector('[data-act=evDel]',{state:'hidden'});await p.reload();await history();
  const single=await snapshot(p);assert.deepEqual(chat(single).sources[0].links,[s.links[0]]);
  assert.deepEqual(hyp(single).ev,hyp(a).ev.slice(0,2));
  await click('chatList');await p.click('[data-act=chatDelete][data-id="'+chat(single).id+'"]');await click('chatDeleteConfirm');
  await p.waitForSelector('[data-act=chatDeleteConfirm]',{state:'hidden'});await p.reload();await go('hyps');
  await p.getByText('对话已删除',{exact:true}).first().waitFor();
  const gone=await snapshot(p);assert.equal(chat(gone),undefined);assert.deepEqual(hyp(gone),hyp(single));
  assert.ok(!JSON.stringify(gone).includes('回答 A 的片段'));
  console.log('PASS deletion of one shared citation, then chat and its snapshot without deleting independent evidence');
  old=true;await restart('records',true);await load(v1);assert.deepEqual(await snapshot(p),initial);
  old=false;await p.reload();await p.waitForSelector('#vault-active');assert.deepEqual(await snapshot(p),initial);
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);assert.equal(requests.length,replies.length);
  console.log('PASS isolated rollback using pre-upgrade backup, re-upgrade and zero extra calls');
 }catch(e){console.error(errors,requests.length,p?.url(),await p?.locator('body').innerText({timeout:1000}).then(x=>x.slice(-550)).catch(()=>''));throw e}
 finally{await c?.close();app.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
