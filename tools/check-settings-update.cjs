// Simulate the next release solely in this local fixture. No deploy or live account.
const {server,browser,viewport,dist,assert,fs,path,watch}=require('./release-fixture.cjs');
const {createHash}=require('node:crypto');
(async()=>{
 const {release}=await import('../worker/release.mjs');
 const current={...release},version='v99.0.1';
 const doc=fs.readFileSync(path.join(dist,'index.html'),'utf8');
 const next=doc.replace('name="application-version" content="'+current.version+'"','name="application-version" content="'+version+'"');
 assert.notEqual(next,doc);
 const sha=x=>createHash('sha256').update(x).digest('hex');
 const sw=fs.readFileSync(path.join(dist,'sw.js'),'utf8').replace('VERSION="'+current.version+'"','VERSION="'+version+'"').replace(sha(doc),sha(next));
 const changes=new Map([['index.html',next],['sw.js',sw]]);
 const app=await server(),b=await browser(),errors=[];
 const swap=on=>{
  app.overrides=on?changes:null;
  Object.assign(release,on?{version,build:sha(next).slice(0,16)}:current);
 };
 const show=(p,q)=>p.locator(q).first().waitFor({state:'visible',timeout:24000});
 const shot=async(p,name)=>{if(process.env.WORLD_SHOTS){
  await p.locator('#app-update').scrollIntoViewIfNeeded();await p.waitForTimeout(250);
  await p.screenshot({path:path.join(process.env.WORLD_SHOTS,'设置-'+name+'.png')});
 }};
 const begin=async(width=390)=>{
  swap(false);const c=await b.newContext(viewport(width,844));
  const p=await c.newPage();watch(p,errors);p.setDefaultTimeout(20000);
  await p.goto(app.origin+'/#settings',{waitUntil:'domcontentloaded'});
  await show(p,'#check-update');await p.waitForFunction(()=>navigator.serviceWorker.controller);
  return {p,c};
 };
 const check=async(p,state)=>{
  await p.locator('#check-update').tap();
  await show(p,'#app-update[data-status="'+state+'"]');
 };
 const meta=p=>p.getAttribute('meta[name=application-version]','content');
 const upgraded=async p=>{
  await p.locator('meta[name=application-version][content="'+version+'"]').waitFor({state:'attached',timeout:30000});
  await show(p,'#check-update');
  const cachesList=await p.evaluate(()=>caches.keys());
  assert(cachesList.some(n=>n.includes(version)));
  assert(!(await p.evaluate(async()=>!!await caches.match('/api/release'))));
 };
 try{
  {
   const {p,c}=await begin();
   await check(p,'latest');await shot(p,'最新');
   assert.match(await p.innerText('#update-status'),/最新/);
   await c.setOffline(true);await check(p,'failed');
   assert.match(await p.innerText('#update-status'),/离线/);
   await c.setOffline(false);await check(p,'latest');
   swap(true);app.fail='index.html';
   await check(p,'failed');app.fail='';
   assert.equal(await meta(p),current.version);
   await c.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});
   await show(p,'#check-update');assert.equal(await meta(p),current.version);
   await c.close();console.log('PASS latest, offline, interrupted installation keeps working release');
  }
  {
   const {p,c}=await begin(320);
   const draft=await c.newPage();watch(draft,errors);
   await draft.goto(app.origin+'/#capture');
   await draft.fill('#f-fact','离开后仍可继续的测试草稿');
   await draft.waitForTimeout(850);
   swap(true);await check(p,'ready');
   await shot(p,'退出后更新');
   assert.equal(await meta(p),current.version);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   assert.equal(await draft.inputValue('#f-fact'),'离开后仍可继续的测试草稿');
   await p.close();assert.equal(await meta(draft),current.version);
   assert(await draft.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));
   await draft.close();
   const reopened=await c.newPage();watch(reopened,errors);
   await reopened.goto(app.origin+'/#settings',{waitUntil:'domcontentloaded'});
   await upgraded(reopened);
   await reopened.goto(app.origin+'/#capture');
   await show(reopened,'#f-fact');
   assert.equal(await reopened.inputValue('#f-fact'),'离开后仍可继续的测试草稿');
   await c.close();console.log('PASS closing only one tab keeps draft and current UI, last exit activates new release with draft intact');
  }
  {
   const {p,c}=await begin();
   swap(true);await check(p,'ready');
   await p.locator('[data-account=login]').tap();await show(p,'#ac-user');
   await p.fill('#ac-user','temporary');
   await p.locator('#apply-update').tap();
   assert.match(await p.innerText('#update-status'),/未完成/);
   assert.equal(await p.inputValue('#ac-user'),'temporary');
   await p.locator('[data-account=back]').tap();
   const second=await c.newPage();watch(second,errors);await second.goto(app.origin+'/#settings');await show(second,'#check-update');
   await p.locator('#apply-update').tap();
   await p.waitForURL(app.origin+'/api/update#settings');
   await p.getByText(/新版已下载/).waitFor();
   assert.equal(await meta(second),current.version);await second.close();
   await upgraded(p);await check(p,'latest');
   await c.close();console.log('PASS immediate update protects account input and other windows and returns to settings');
  }
  if(process.argv[2]&&process.argv[3]){
   const {prepareLibrary}=await import('./world-library.mjs');
   const {readMobile}=await import('./world-mobile.mjs');
   const pkg=await prepareLibrary(process.argv[2]);await readMobile(pkg,process.argv[3]);app.installWorld(pkg);
   const {p,c}=await begin();
   let resume;
   const hold=new Promise(ok=>resume=ok);
   app.beforeAsset=k=>k==='index.html'?hold:undefined;
   try{
    swap(true);await p.locator('#check-update').tap();
    await p.waitForFunction(()=>document.querySelector('#update-status')?.textContent.includes('下载并校验'));
    const jump=async hash=>{await p.evaluate(h=>location.hash=h,hash);await p.locator('#view[data-view='+hash+']').waitFor({state:'attached'})};
    await jump('chat');await show(p,'#chat-input');
    assert.equal(await p.isVisible('#claude-access'),false);
    await p.clock.setFixedTime(new Date('2026-12-28T14:00:00+08:00'));
    await jump('home');await show(p,'#world-invite');
    await p.locator('#world-invite').tap();await p.locator('.ww-skip').tap();
    await p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.currentTime>0.01);
    assert.equal(await meta(p),current.version);
    await p.waitForFunction(()=>!window.stream.isQuiet);await p.locator('#returnToday').tap();
    await jump('settings');await show(p,'#app-update[data-status=checking]');
    resume();await show(p,'#app-update[data-status=ready]');
    console.log('PASS unfinished update does not block Claude, mobile drawing or returning to the journal');
   }finally{resume();app.beforeAsset=null;await c.close()}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }finally{swap(false);await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
