'use strict';
// The browser has a fresh, non-persistent context for each role/device.
// Intercept every resource locally, never use a login, token, user profile or upstream service.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const dist=path.resolve(root,'dist'),origin='http://127.0.0.1:49319',pw='Synthetic-Book-0726',day='2026-11-24';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const fail=[],evidence=[],check=name=>{evidence.push(name);console.log('PASS',name);};
const stream=text=>[
  {type:'message_start',message:{model:'mock',usage:{input_tokens:7}}},
  {type:'content_block_delta',delta:{type:'thinking_delta',thinking:'TEST_THOUGHT_MUST_STAY_IN_MEMORY'}},
  {type:'content_block_delta',delta:{type:'text_delta',text}},
  {type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:8}},
  {type:'message_stop'}
].map(e=>'event: '+e.type+'\ndata: '+JSON.stringify(e)+'\n\n').join('');
let browser,current,step='setup';
const act=(p,k)=>p.locator('[data-act="'+k+'"]:visible').first();
const click=async(p,k)=>{step=k;await act(p,k).click();};
const go=async(p,hash,expected=hash.split('?')[0])=>{
  step='navigate '+hash;
  await p.evaluate(hash=>{location.hash=hash},hash);
  await p.locator('#view[data-view="'+expected+'"]').waitFor({state:'attached'});
};
async function setup(role,route='settings',viewport={width:412,height:860},legacy){
  const c=await browser.newContext({serviceWorkers:'block',viewport,acceptDownloads:true,timezoneId:'Asia/Shanghai',locale:'zh-CN',reducedMotion:'reduce'});
  const calls=[],user=role?{id:'test_'+role,role,username:'synthetic_'+role}:null;
  await c.route('**/*',async r=>{
    const req=r.request(),u=new URL(req.url()),key=u.pathname;
    if(u.origin!==origin){fail.push('external network attempted');return r.abort();}
    if(key==='/api/auth/me')return r.fulfill({status:user?200:401,json:{user}});
    if(key==='/api/claude/access')return r.fulfill({json:{accountId:user?.id??null,allowed:role==='admin'}});
    if(key==='/api/journal'&&req.method()==='GET'&&user&&req.headers()['x-journal-owner']===user.id)
      return r.fulfill({json:{owner:user.id,versions:[]}});
    if(key.startsWith('/api/')){
      const body=req.postDataJSON()||{};
      calls.push({key,body});
      if(role!=='admin'){fail.push('unexpected non-admin AI request');return r.fulfill({status:403,json:{}});}
      if(key==='/api/hyps')return r.fulfill({json:{hyps:[{text:'先记录一句再开始，可能更容易进入状态。',why:'不会存入个人假设的说明',near:null}]}});
      const text={
        '/api/summary':'虚构总结：先写十分钟。',
        '/api/explore':'探索回复：再观察一次。',
        '/api/chat':'保留消息正文。\n<hyp>先准备笔记本时，可能更愿意开始。</hyp>\n<pred date="'+day+'">今晚写下一段</pred>\n<plan date="'+day+'">\n12:00-12:30 学习 复习小节\n</plan>'
      }[key];
      if(!text){fail.push('unmocked endpoint '+key);return r.abort();}
      return r.fulfill({contentType:'text/event-stream; charset=utf-8',body:stream(text)});
    }
    const asset=path.resolve(dist,key==='/'?'index.html':decodeURIComponent(key.slice(1)));
    if(!asset.startsWith(dist+path.sep)||!fs.existsSync(asset)||!fs.statSync(asset).isFile())return r.fulfill({status:404,body:''});
    return r.fulfill({path:asset,contentType:types[path.extname(asset)]||'application/octet-stream'});
  });
  const p=current=await c.newPage();p.setDefaultTimeout(12000);
  p.on('pageerror',err=>fail.push(err.message));
  if(legacy)await p.addInitScript(data=>{
    if(location.origin!=='http://127.0.0.1:49319'||sessionStorage.seeded)return;
    sessionStorage.seeded='1';
    for(const [k,v] of Object.entries(data))localStorage.setItem('zwgcb-'+k+':test_admin',JSON.stringify(v));
  },legacy);
  await p.clock.setFixedTime(new Date(day+'T10:05:00+08:00'));
  await p.goto(origin+'/#'+route,{waitUntil:'domcontentloaded'});
  await p.locator('#view[data-view]').waitFor({state:'attached'});
  return {p,c,calls};
}
async function snapshot(p){
  return p.evaluate(async()=>{
    if(location.origin!=='http://127.0.0.1:49319')throw Error('synthetic local context required');
    const wait=q=>new Promise((yes,no)=>{q.onsuccess=()=>yes(q.result);q.onerror=()=>no(q.error);});
    const q=indexedDB.open('zwgcb-v20-u-test_admin');q.onupgradeneeded=()=>q.transaction.abort();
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
async function download(p,id){
  step='download '+id;
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#vault-'+id).click()]);
  const content=fs.readFileSync(await dl.path());
  await dl.delete();return content;
}
async function roleCheck(role){
  const {p,c,calls}=await setup(role);
  await p.locator('#account-card').waitFor();
  assert.equal(await p.locator('#settings-ai,#settings-chat,[data-account=manage]').count(),0);
  await p.click('#navOther');
  await p.click('[data-r=chat]');
  await p.waitForSelector('#claude-code');await p.click('#claude-cancel');
  await p.evaluate(day=>location.hash='#ai?day='+day,day);
  await p.waitForSelector('#claude-code');await p.keyboard.press('Escape');
  assert.equal(await p.locator('#chat-input,.ai-entry,.ai-page').count(),0);
  assert.deepEqual(calls,[]);check((role||'guest')+' can open the gate but cannot read or call AI');await c.close();
}
async function planFollowup(){
 const {p,c,calls}=await setup('admin','chat',{width:375,height:667});
 try{
  const send=async n=>{
   await p.fill('#chat-input','测试追问 '+n);await click(p,'chatSend');
   await p.waitForFunction(n=>document.querySelectorAll('.chat-message.assistant').length===n||
    !document.querySelector('#save-warning').hidden,n);
   await act(p,'chatSend').waitFor();
   assert.equal(await p.isVisible('#save-warning'),false);
   assert.equal(calls.length,n);
  };
  await send(1);await click(p,'planAdd');await act(p,'planUndo').waitFor();
  const original=(await snapshot(p)).cols.days[day].plan;
  await send(2);
  const replace=async()=>{
   await click(p,'planAdd');await click(p,'planReplace');
   await p.waitForSelector('[data-act=planUndo][data-key="3:2"]');
  };
  await replace();
  await p.click('[data-act=planUndo][data-key="3:2"]');
  await act(p,'planAdd').waitFor();
  assert.deepEqual((await snapshot(p)).cols.days[day].plan,original);
  await replace();
  const plan=(await snapshot(p)).cols.days[day].plan;
  assert.notEqual(plan[0].id,original[0].id);
  await p.clock.setFixedTime(new Date(day+'T10:05:11+08:00'));
  await send(3);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('[data-message="5"]');
  const {cols}=await snapshot(p);
  assert.deepEqual(cols.days[day].plan,plan);
  const doc=Object.values(cols.meta).find(row=>row.messages);
  assert.equal(doc.messages.length,6);
  assert.equal(doc.cards['3:2'].replaced,undefined);
  check('plan replacement, undo, expiry and next chat persist after reload');
 }finally{await c.close()}
}
async function storageFaults(){
 const {p,c,calls}=await setup('admin','chat',{width:375,height:667});
 await p.fill('#chat-input','模拟本机保存失败');
 await p.evaluate(()=>{
  const tx=IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction=function(names,mode,...args){
   if(mode==='readwrite'&&Array.isArray(names)&&names.includes('docs')){
    IDBDatabase.prototype.transaction=tx;
    throw new DOMException('private','QuotaExceededError');
   }
   return tx.call(this,names,mode,...args);
  };
 });
 await click(p,'chatSend');await p.waitForSelector('[data-act=chatCopyUnsaved]');
 assert.deepEqual(calls,[]);assert.equal(await p.inputValue('#chat-input'),'模拟本机保存失败');
 assert.match(await p.innerText('.chat-composer'),/未发送.*存储额度不足/);
 await p.evaluate(()=>{
  const tx=IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction=function(names,mode,...args){
   if(mode==='readwrite'&&Array.isArray(names)&&names.includes('docs')){
    IDBDatabase.prototype.transaction=tx;
    this.close();
   }
   return tx.call(this,names,mode,...args);
  };
 });
 await click(p,'chatSend');
 await p.waitForFunction(()=>document.querySelector('#chat-feed')?.textContent.includes('保留消息正文'));
 await p.locator('[data-act=chatSend]').waitFor();
 assert.deepEqual(calls.map(x=>x.key),['/api/chat']);
 assert.equal(Object.keys((await snapshot(p)).cols.meta).filter(k=>k.startsWith('chat:')).length,1);
 check('quota retains text and blocks sending, closed IDB reopens without duplicate chat requests');
 await c.close();
}
async function create(){
  const {p,c,calls}=await setup('admin');
  await p.locator('#settings-ai').waitFor();await p.locator('#settings-chat').waitFor();
  await p.click('#navOther');await p.locator('#navList [data-r=chat]').waitFor();
  await p.click('#navList [data-r=pred]');
  await p.click('[data-type=morning][data-key="'+day+'"]');await p.fill('#f-specific','会写十分钟');
  await click(p,'saveMorning');await p.locator('[data-pred-id]').first().waitFor();
  await go(p,'review');await p.locator('.ai-entry').click();await click(p,'aiGenerate');
  await p.locator('#ai-confirm[open]').waitFor();assert.equal(calls.length,0);
  assert.match(await p.textContent('#ai-material-preview'),/会写十分钟/);
  await click(p,'aiConsentAccept');await p.locator('#ai-saved-summary').waitFor();
  assert.match(await p.textContent('#ai-saved-summary'),/虚构总结/);
  assert.equal(calls[0].body.materials.preds[0].text,'会写十分钟');
  await click(p,'aiToExplore');await p.fill('#ai-question','怎么验证这件事？');await click(p,'aiSend');
  if(await p.locator('#ai-confirm').isVisible())await click(p,'aiConsentAccept');
  await p.locator('.ai-messages .assistant').filter({hasText:'探索回复'}).waitFor();
  assert.match(calls[1].body.summary,/虚构总结/);await click(p,'aiSaveExplore');
  await p.locator('.ai-history [aria-controls=ai-history]').click();await click(p,'aiHypExtract');
  assert.equal(calls.length,2);await click(p,'aiConsentAccept');await click(p,'aiHypEdit');
  await p.fill('textarea[data-ai-hyp-edit]','先记一句，也许更容易开始。');await click(p,'aiHypAdd');
  await p.locator('[data-act=aiHypJump]').waitFor();await p.fill('#ai-question','未提交的探索测试草稿');
  check('admin consent, summary, explore, extraction, edited confirmation and hypothesis number');
  await go(p,'review');await p.click('#navOther');await p.click('#navList [data-r=chat]');
  for(const name of ['open','on','manage','add'])await p.click('[data-mem="'+name+'"]');
  await p.fill('#mem-text','长期记忆加密测试');await p.click('[data-mem=save]');
  await p.waitForSelector('[data-mem=edit]');await click(p,'chatDialogClose');
  await click(p,'chatOptions');await p.locator('#chat-dialog [data-chat-hyps]').uncheck();
  await click(p,'chatChooseDate');await click(p,'aiConsentAccept');
  await p.fill('#chat-input','虚构测试对话');await click(p,'chatSend');
  await p.locator('.chat-message.assistant').filter({hasText:'保留消息正文'}).waitFor();
  await p.locator('[data-act=chatSend]').waitFor();
  assert.equal(calls[3].body.memory[0].kind,'saved');
  assert.equal(calls[3].body.hyps,undefined);assert.equal(calls[3].body.messages[0].ctx.materials.preds[0].text,'会写十分钟');
  for(const key of ['1:0','1:1']){
    await p.click('[data-act=chatAdd][data-key="'+key+'"]');
    await p.locator('[data-act=chatCardJump][data-key="'+key+'"]').waitFor();
  }
  await click(p,'planAdd');await p.locator('[data-act=planUndo]').waitFor();
  const savedHash=new URL(p.url()).hash;
  await p.fill('#chat-input','已有对话中未发出的文字');await click(p,'chatNew');await p.fill('#chat-input','独立的聊天草稿');
  await go(p,'records');await p.fill('#vault-pass',pw);await p.fill('#vault-repeat',pw);
  const file=await download(p,'create'),before=await snapshot(p);
  assert.equal(file.subarray(0,4).toString(),'XLYS');assert.ok(!file.includes('虚构测试对话'));assert.ok(!file.includes('长期记忆加密测试'));
  assert.equal(before.cols.meta.counters.hypSeq,2);assert.equal(Object.keys(before.cols.hyps).length,2);
  const d=before.cols.days[day];
  assert.equal(d.ai.explores.length,1);assert.equal(d.preds.length,2);assert.equal(d.plan.length,1);assert.equal(d.plan[0].label,'复习小节');
  assert.ok(Object.values(before.cols.hyps).some(h=>h.src.type==='ai'&&h.src.chatId===d.ai.explores[0].id));
  const chat=before.cols.meta['chat:'+d.plan[0].src.chatId];assert.equal(Object.keys(chat.cards).length,3);
  assert.equal(Object.keys(before.drafts['stream20-drafts-v1']).length,3);
  assert.doesNotMatch(JSON.stringify(before),/TEST_THOUGHT|不会存入个人假设的说明|synthetic_admin/);
  assert.deepEqual(calls.map(v=>v.key),['/api/summary','/api/explore','/api/hyps','/api/chat']);
  check('chat permission, selected context, suppressed hypothesis list, three cards, three drafts, encrypted download');
  await p.check('#vault-private');
  const html=(await download(p,'read')).toString();
  assert.match(html,/长期记忆加密测试/);assert.match(html,/虚构总结/);assert.match(html,/探索回复/);assert.match(html,/虚构测试对话/);
  assert.doesNotMatch(html,/TEST_THOUGHT|未提交的探索测试草稿|已有对话中未发出的文字|独立的聊天草稿|<hyp>/);
  await c.close();check('reading copy excludes unsent inputs and transient reasoning');
  return {file,before,savedHash};
}
async function recover({file,before,savedHash}){
  const {p,c,calls}=await setup('admin','records',{width:1280,height:820});
  assert.equal(Object.keys((await snapshot(p)).cols.days).length,0);
  await p.setInputFiles('#vault-file',{name:'synthetic.stream',mimeType:'application/octet-stream',buffer:file});
  await p.fill('#vault-unlock',pw);await p.click('#vault-check');await p.locator('#vault-preview').waitFor();
  assert.match(await p.textContent('#vault-preview'),/7\.0\.0/);
  assert.match(await p.textContent('#vault-preview'),/聊天对话/);
  await p.click('#vault-restore');await p.locator('#vault-switch').waitFor();
  assert.equal(Object.keys((await snapshot(p)).cols.days).length,0);
  await p.click('#vault-switch');await p.locator('#vault-active:not([data-id="base"])').waitFor();
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('#vault-active').waitFor();
  assert.deepEqual(await snapshot(p),before);
  await go(p,savedHash.slice(1));
  assert.match(await p.locator('[data-mem=open]').innerText(),/开启/);
  await p.click('.mem-refs summary');await p.click('.mem-refs button');
  assert.match(await p.locator('.mem-body').innerText(),/长期记忆加密测试/);await click(p,'chatDialogClose');
  assert.equal(await p.inputValue('#chat-input'),'已有对话中未发出的文字');
  assert.equal(await p.locator('[data-act=planUndo],[data-act=chatUndo]').count(),0);
  await click(p,'chatList');await p.locator('[data-act=chatOpen]').filter({hasText:'独立的聊天草稿'}).click();
  await p.waitForFunction(()=>document.getElementById('chat-input')?.value==='独立的聊天草稿');
  await go(p,'review');await p.locator('.ai-entry').click();
  assert.equal(await p.inputValue('#ai-question'),'未提交的探索测试草稿');
  await go(p,'hyps');await p.locator('[data-act=aiHypSource]').click();
  await p.locator('.ai-history-item:visible').waitFor();
  await go(p,'hyps');await p.locator('[data-act=chatSource]').first().click();
  await p.locator('.chat-message.assistant').filter({hasText:'保留消息正文'}).waitFor();
  assert.deepEqual(calls,[]);check('fresh device restores exact snapshot after preview, switch and restart, reopens three drafts and follows both source types without calls');
  await c.close();
}
async function oldChat(){
  const at=day+'T02:00:00.000Z';
  const doc={id:'old',title:'旧设备',created:at,updated:at,cards:{},messages:[{role:'user',content:'只留在旧草稿里的聊天',at}]};
  const deleted={...doc,id:'deleted',title:'已删除的对话'};
  const legacy={
    'data-v1':{days:{},meta:{'chat:deleted':deleted}},
    del:{'meta/chat:deleted':Date.parse(at)+1},
    'drafts-v1':{
      'chat:old':{doc,input:'等下再发的文字',attachment:null},
      'chat:deleted':{doc:deleted,input:'已删除的输入'},
      ['ai-explore:'+day]:{id:'oldround',input:'来自旧探索的草稿',messages:[],materials:null,selection:null,contextSummary:'',model:''}
    }
  };
  const {p,c,calls}=await setup('admin','chat?id=old',undefined,legacy);
  await p.locator('#chat-input').waitFor();
  assert.match(await p.textContent('#chat-feed'),/只留在旧草稿里的聊天/);
  assert.equal(await p.inputValue('#chat-input'),'等下再发的文字');
  const after=await snapshot(p),forms=after.drafts['stream20-drafts-v1'];
  assert.deepEqual(after.cols.meta['chat:old'],doc);
  assert.equal(after.cols.meta['chat:deleted'],undefined);assert.equal(forms['chat:deleted'],undefined);
  assert.equal(forms['chat:old'].doc,undefined);assert.equal(forms['chat:old'].input,'等下再发的文字');
  await click(p,'chatList');await click(p,'chatDelete');await click(p,'chatDeleteConfirm');
  await p.locator('#chat-dialog[open]').waitFor({state:'detached'});
  await p.reload({waitUntil:'domcontentloaded'});await p.locator('#chat-input').waitFor();
  const fresh=await snapshot(p);
  assert.equal(fresh.cols.meta['chat:old'],undefined);assert.ok(fresh.del['meta/chat:old']);
  assert.equal(fresh.drafts['stream20-drafts-v1']['chat:old'],undefined);
  await go(p,'review');await p.locator('.ai-entry').click();
  assert.equal(await p.inputValue('#ai-question'),'来自旧探索的草稿');assert.deepEqual(calls,[]);
  check('legacy draft-only conversation migrated once, deletion tombstones prevent resurrection and old exploration reopens');
  await c.close();
}
async function memoryRoundtrip(){
  const {p,c,calls}=await setup('admin','chat',{width:375,height:667});
  const mem=async key=>{step='memory '+key;await p.locator('[data-mem="'+key+'"]:visible').first().click()};
  const send=async(text,n=1)=>{
    await p.fill('#chat-input',text);await click(p,'chatSend');
    await p.waitForFunction(n=>document.querySelectorAll('.chat-message.assistant').length===n,n);
    await act(p,'chatSend').waitFor();
  };
  await send('我的目标是每天练习钢琴。青竹读书会定在周三。');
  await send('这周还想去看枫叶。',2);
  assert.equal(calls.at(-1).body.messages.length,3);
  await click(p,'chatNew');await send('青竹读书会是哪天');
  assert.equal(calls.at(-1).body.memory,undefined);
  await click(p,'chatNew');
  await mem('open');await mem('on');await mem('manage');
  assert.equal(await p.locator('[data-mem=review]').count(),1);
  await mem('review');assert.equal(await p.inputValue('#mem-text'),'我的目标是每天练习钢琴');
  await p.fill('#mem-text','每天练习钢琴半小时');await mem('save');await p.waitForSelector('[data-mem=edit]');
  await click(p,'chatDialogClose');
  const query='青竹读书会定在什么时候？';
  await p.fill('#chat-input',query);await mem('open');
  assert.match(await p.locator('.mem-panel').innerText(),/周三/);
  assert.equal(await p.evaluate(()=>document.querySelector('#chat-dialog').scrollWidth<=document.querySelector('#chat-dialog').clientWidth),true);
  await mem('done');await send(query);
  const body=calls.at(-1).body;
  assert.equal(body.messages.length,1);
  assert.equal(body.memory[0].kind,'saved');assert.match(body.memory[0].text,/半小时/);
  assert(body.memory.some(m=>m.kind==='user'&&m.text.includes('周三')));
  assert(!JSON.stringify(body).includes('枫叶'));
  await p.reload({waitUntil:'domcontentloaded'});
  await p.click('.mem-refs summary');
  await p.locator('.mem-refs button').nth(1).click();
  await p.waitForSelector('.chat-cited');assert.match(await p.locator('.chat-cited').innerText(),/周三/);
  await click(p,'chatNew');await p.fill('#chat-input',query);await mem('open');await mem('skip');await send(query);
  assert.equal(calls.at(-1).body.memory,undefined);
  const state=await snapshot(p);
  const model=new Function(fs.readFileSync(path.join(root,'ui/records-model.js'),'utf8')+';return recordModel')();
  assert(model.validate(state));assert.equal(model.stats(state).counts.长期记忆,1);
  await mem('open');await mem('manage');await mem('edit');
  p.once('dialog',d=>d.accept());await mem('remove');await p.waitForSelector('[data-mem=add]');
  await p.locator('.mem-panel [data-mem=open]').click();await mem('off');await click(p,'chatDialogClose');
  await click(p,'chatNew');await send(query);assert.equal(calls.at(-1).body.memory,undefined);
  assert.equal(Object.keys((await snapshot(p)).cols.meta).filter(k=>k.startsWith('memory:')).length,0);
  await c.close();check('memory opt-in, confirmation, preview, relevance, persisted source, skip, backup validation and deletion');
}
async function automaticMemory(){
  const {p,c}=await setup('admin','chat',{width:375,height:667});
  const requests=[];
  let hold=false,release;
  await p.route('**/api/memory',async r=>{
    const body=r.request().postDataJSON();requests.push(body);
    if(hold)await new Promise(done=>release=done);
    const text=body.sources[0].text;
    const change={text,source:1,category:'目标',target:body.existing.length&&text.includes('钢琴')?1:0};
    await r.fulfill({json:{changes:[change]}}).catch(()=>{});
  });
  const mem=async key=>{step='auto '+key;await p.locator('[data-mem="'+key+'"]:visible').first().click()};
  const notes=async()=>Object.entries((await snapshot(p)).cols.meta).filter(([k])=>k.startsWith('memory:')).map(([,m])=>m);
  const until=async fn=>{for(let i=0;i<100;i++){if(await fn())return;await p.waitForTimeout(70)}throw Error('condition timed out '+step)};
  const send=async text=>{
    step=text;await p.fill('#chat-input',text);await click(p,'chatSend');
    await p.waitForSelector('.chat-message.assistant');await act(p,'chatSend').waitFor();
  };
  const first='我想每天练钢琴半小时',second='现在改成每天练钢琴一小时';
  await mem('open');await mem('on');await mem('explain');await mem('autoOn');await click(p,'chatDialogClose');
  await send(first);await until(async()=>!!(await notes())[0]?.auto);
  assert.equal(requests[0].sources.length,1);assert.equal(requests[0].sources[0].text,first);
  assert(!JSON.stringify(requests).includes('保留消息正文'));
  await click(p,'chatNew');await send(second);
  await until(async()=>!!(await notes())[0]?.history?.length);
  const [m]=await notes();assert.equal(m.text,second);assert.equal(m.history[0].text,first);
  assert.equal((await notes()).length,1);
  await p.reload({waitUntil:'domcontentloaded'});
  await mem('open');await mem('manage');await mem('past');await mem('restore');await mem('save');await p.waitForSelector('[data-mem=edit]');
  assert.equal((await notes())[0].text,first);assert(!(await notes())[0].auto);
  await click(p,'chatDialogClose');await click(p,'chatNew');
  await send('钢琴计划再变化');await until(()=>requests.length===3);assert.equal(requests[2].existing[0].editable,false);
  await click(p,'chatNew');await p.fill('#chat-input','这条我只想聊聊');await mem('open');await p.check('[data-no-memory]');await mem('done');
  await send('这条我只想聊聊，补充一句');assert.equal(requests.length,3);
  await go(p,'review');await p.click('[data-act=open][data-type=min]');await p.fill('#f-q1','我希望每天早上跑步');await click(p,'saveMin');
  await until(async()=>(await notes()).length===2);assert.equal(requests[3].sources[0].kind,'review');
  const model=new Function(fs.readFileSync(path.join(root,'ui/records-model.js'),'utf8')+';return recordModel')();
  const state=await snapshot(p);assert(model.validate(state));assert.equal(model.stats(state).counts.长期记忆,2);
  assert((await notes()).some(x=>x.text===first));
  await go(p,'chat');await mem('open');await mem('pick');await p.fill('#memory-filter','钢琴半小时');await p.locator('[data-select-memory]').first().check();
  await mem('collect');await p.locator('#memory-status').filter({hasText:'已整理过'}).waitFor();assert.equal(requests.length,4);
  await click(p,'chatDialogClose');await click(p,'chatNew');hold=true;await send('我想学习一项新技能');await until(()=>!!release);
  await mem('open');await mem('autoOff');release();await click(p,'chatDialogClose');await click(p,'chatNew');await send('这一次不要自动整理');
  assert.equal(requests.length,5);assert.equal((await notes()).length,2);
  await go(p,'records');await p.fill('#vault-pass',pw);await p.fill('#vault-repeat',pw);
  const file=await download(p,'create'),before=await snapshot(p);
  assert(!file.includes(first)&&!file.includes(second));await c.close();
  const other=await setup('admin','records'),device=other.p;
  await device.setInputFiles('#vault-file',{name:'memory.stream',mimeType:'application/octet-stream',buffer:file});
  await device.fill('#vault-unlock',pw);await device.click('#vault-check');await device.locator('#vault-preview').waitFor();
  await device.click('#vault-restore');await device.click('#vault-switch');await device.locator('#vault-active:not([data-id="base"])').waitFor();
  await device.reload({waitUntil:'domcontentloaded'});await device.locator('#vault-active').waitFor();
  assert.deepEqual(await snapshot(device),before);
  await go(device,'chat');await device.click('[data-mem=open]');await device.click('[data-mem=manage]');await device.click('[data-mem=past]');
  assert.match(await device.locator('.mem-panel').innerText(),/钢琴一小时/);
  assert.deepEqual(other.calls,[]);await other.c.close();check('automatic chat and review extraction, update, history, restore, manual lock, per-turn privacy, historical selection and cancellation');
}
async function bulkMemory(){
  const at=day+'T02:00:00.000Z',long='我希望学会平静面对结果。'+'随笔'.repeat(6320)+'结尾要开始演讲';
  const doc={id:'bulk',title:'历史',created:at,updated:at,cards:{},messages:[
    {role:'user',content:long,at},{role:'assistant',content:'助手内容禁止发送',at},
    {role:'user',content:'这是不能用于整理的原文',at,noRecall:true},{role:'assistant',content:'收到',at}]};
  const {p,c}=await setup('admin','chat',{width:375,height:667},{'data-v1':{days:{},meta:{'chat:bulk':doc}}});
  const requests=[];
  await p.route('**/api/memory',async r=>{
    const body=r.request().postDataJSON();requests.push(body);
    const end=body.sources.at(-1).text.endsWith('结尾要开始演讲');
    const change={source:body.sources.length,target:end?1:0,category:'目标',offset:end?body.sources[0].text.indexOf('结尾'):0,topic:'公开表达',aliases:['怕上台','开口紧张'],text:end?'我想开始演讲':'我希望学会平静面对结果'};
    await r.fulfill({json:{changes:[change]}});
  });
  const mem=async key=>{step='bulk '+key;await p.locator('[data-mem="'+key+'"]:visible').first().click()};
  await mem('open');await mem('on');await mem('explain');await mem('autoOn');await mem('bulk');
  assert.match(await p.locator('.mem-counts').innerText(),/待整理 4 段/);
  await mem('start');await p.waitForSelector('.mem-counts progress[value="3"]');await mem('pause');
  assert.equal(requests.length,1);
  await p.reload({waitUntil:'domcontentloaded'});await mem('open');await mem('bulk');
  assert.match(await p.locator('.mem-counts').innerText(),/待整理 1 段/);
  await mem('start');await p.waitForSelector('.mem-topic');await p.locator('#memory-status').filter({hasText:'历史整理完成'}).waitFor();
  assert.equal(requests.length,2);
  assert.equal(requests.flatMap(b=>b.sources).map(r=>r.text).join(''),long);
  assert(requests.every(b=>b.topics&&b.sources.every(x=>x.text.length<=4000)));
  assert.equal(requests[1].existing.length,1);
  assert.match(await p.locator('.mem-topic').innerText(),/公开表达/);
  const state=await snapshot(p);
  const model=new Function(fs.readFileSync(path.join(root,'ui/records-model.js'),'utf8')+';return recordModel')();
  assert(model.validate(state));assert.equal(state.cols.meta['recall:v1'].done.length,4);
  await mem('bulk');assert.equal(await p.locator('[data-mem=start]').count(),0);
  await click(p,'chatDialogClose');await p.fill('#chat-input','我为什么会怕上台？');await mem('open');
  assert.match(await p.locator('.mem-panel').innerText(),/我的原话/);assert.match(await p.locator('.mem-panel').innerText(),/结尾要开始演讲/);
  await c.close();check('long history: all characters, stop, resume after reload, exclude private data, merge topics, recall by alias and skip completed');
}
async function projectClock(){
  const {p,c,calls}=await setup('admin','settings',{width:375,height:667});
  step='select project time';
  await p.selectOption('#zone-choice','America/Los_Angeles');
  await p.locator('#ai-time-settings [data-act=clockEdit]').click();
  assert.match(await p.locator('.ai-time-panel [data-clock-now]').innerText(),/2026-11-23 18:05/);
  assert(await p.isChecked('#ai-time-auto'));
  await p.fill('#ai-time-date','2026-03-08');await p.fill('#ai-time-clock','02:30');await click(p,'clockApply');
  assert.match(await p.innerText('#ai-time-error'),/没有这个时刻/);
  await p.fill('#ai-time-date','2026-07-01');await p.fill('#ai-time-clock','01:29');await click(p,'clockApply');
  assert.equal(await p.inputValue('#zone-choice'),'America/Los_Angeles');
  await go(p,'chat');
  assert.match(await p.innerText('.ai-time-once'),/2026-07-01 01:29/);
  const send=async(text,n)=>{
    await p.fill('#chat-input',text);await click(p,'chatSend');
    await p.waitForFunction(n=>document.querySelectorAll('.chat-message.assistant').length===n,n);await act(p,'chatSend').waitFor();
    return calls.at(-1).body.projectTime;
  };
  const t=await send('现在的日期和时间是几点？',1);
  assert.equal(t.date,'2026-11-23');assert.equal(t.clock,'18:05');assert.equal(t.offset,-480);
  assert.deepEqual(t.reference,{date:'2026-07-01',clock:'01:29',zone:'America/Los_Angeles',offset:-420});
  assert.equal(await p.locator('.ai-time-once').count(),0);
  assert.match(await p.innerText('.chat-message.user .chat-context'),/01:29/);
  await p.clock.setFixedTime(new Date('2026-11-24T10:12:00+08:00'));
  const next=await send('假设现在是明天下午三点',2);assert.equal(next.reference,undefined);assert(next.allowAuto);assert.equal(next.clock,'18:12');
  await click(p,'chatOptions');await click(p,'clockEdit');await p.uncheck('#ai-time-auto');await click(p,'clockFollow');
  assert.equal((await send('现在呢',3)).allowAuto,false);
  const state=await snapshot(p);
  const model=new Function(fs.readFileSync(path.join(root,'ui/records-model.js'),'utf8')+';return recordModel')();
  assert(model.validate(state));
  await c.close();check('project zone vs device, skipped DST hour, temporary reference, updated clock and auto switch');
}
(async()=>{
  const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
  browser=await chromium.launch({headless:true,executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--mute-audio','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  try{
    await roleCheck(null);await roleCheck('user');await storageFaults();await planFollowup();await memoryRoundtrip();await automaticMemory();await bulkMemory();await projectClock();
    const data=await create();await recover(data);await oldChat();assert.deepEqual(fail,[]);
    console.log(JSON.stringify({checks:evidence.length,bytes:data.file.length,errors:fail}));
  }catch(e){
    console.error('During',step,fail);
    if(current&&!current.isClosed())console.error(await current.locator('body').innerText({timeout:1500}).then(t=>t.slice(-1000)).catch(()=>''));throw e;
  }finally{await browser.close();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
