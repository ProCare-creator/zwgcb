// Full local integration, no production account or online media. Run with the private release folder as argv[2].
const {server,browser,dist,random,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs');
 const {release}=await import('../worker/release.mjs');
 const pkg=await prepareLibrary(process.argv[2]),count=pkg.library.scenes.length;
 if(process.argv[3])await (await import('./world-mobile.mjs')).readMobile(pkg,process.argv[3]);
 assert(count>=11);
 const app=await server(),b=await browser(),errors=[],pass=random(),shots=process.env.WORLD_SHOTS,sw=!!process.env.WORLD_SW;
 let p;
 async function page(){
  // Keep the live clock outside the 04:00–08:00 interval on every run.
  const hour=(new Date().getUTCHours()+8)%24;
  const context=await b.newContext({...viewport(375,559),timezoneId:hour>=3&&hour<8?'UTC':'Asia/Shanghai',serviceWorkers:process.env.WORLD_SW?'allow':'block'});
  await context.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:undefined}));
  const out=await context.newPage();watch(out,errors);
  out.setDefaultTimeout(18000);
  await context.route('**/*',r=>new URL(r.request().url()).origin===app.origin?r.continue():r.abort());
  await out.goto(app.origin+'/#settings');
  return out;
 }
 const show=async sel=>p.locator(sel).first().waitFor({state:'visible'});
 const gone=async sel=>p.locator(sel).first().waitFor({state:'hidden'});
 const tap=async sel=>p.locator(sel).first().tap();
 const account=cmd=>tap('[data-account="'+cmd+'"]');
 const cloud=cmd=>tap('[data-cloud="'+cmd+'"]:enabled');
 const route=async key=>{await p.evaluate(k=>location.hash=k,key);await p.waitForSelector('#view[data-view="'+key+'"]')};
 const shot=async name=>{
  if(!shots)return;
  await p.waitForTimeout(450);
  await p.screenshot({path:path.join(shots,'world-'+name+'.jpg'),type:'jpeg',quality:90});
 };
 async function login(create=false,username='viewer'){
  await account(create?'register':'login');
  if(create){await p.fill('#ac-invite',app.invite());await p.fill('#ac-confirm',pass)}
  await p.fill('#ac-user',username);await p.fill('#ac-pass',pass);await account('submit');
  if(create){await p.check('#ac-ack');await account('ack')}
  await show('[data-account=logout]');
 }
 const enter=async()=>{await tap('#breathe');await show('#river-shell[data-mode=nature] #world-meet')};
 const ready=async()=>{
  await p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.readyState>=2);
  await show('#world-view');
  await p.waitForFunction(()=>!window.stream.isQuiet&&!document.querySelector('#world-back').disabled);
 };
 const title=()=>p.textContent('#world-name');
 const sceneVideo=()=>p.locator('#world-stage video.ww-shown');
 const waitFormat=async wide=>p.waitForFunction(wide=>{
  const v=document.querySelector('#world-stage video.ww-shown');
  return v&&(wide?['832x468','1280x720','1920x1080']:['540x720','900x1200','1080x1440']).includes(v.videoWidth+'x'+v.videoHeight);
 },wide);
 const act=async(ids)=>{for(const id of ids)await tap('#world-'+id)};
 try{
  if(process.env.PREVIOUS_SITE)app.dir=path.resolve(process.env.PREVIOUS_SITE);
  p=await page();
  await show('[data-account=register]');
  if(!sw)await p.waitForSelector('#world-home',{state:'attached'});
  assert(!app.api.some(([url])=>url.startsWith('/api/world/')));
  await login(true,'observer');app.promote();app.installWorld(pkg);
  await p.context().close();
  p=await page();await login(true);
  assert.equal(await p.evaluate(async()=> (await fetch('/api/admin/overview')).status),403);
  assert.equal(await p.evaluate(async()=> (await (await fetch('/api/claude/access')).json()).allowed),false);
  await route('capture');await p.fill('#f-fact','旧日的测试记录');await tap('[data-act=saveCap]');
  await p.waitForFunction(()=>document.querySelector('#view').textContent.includes('旧日的测试记录'));
  console.log('PASS no media requested on settings, ordinary account has no admin or automatic Claude access');
  await route('settings');app.dir=dist;
  if(sw){
   await p.waitForFunction(()=>navigator.serviceWorker?.controller);
   await p.goto(app.origin+'/api/update#settings');
   await p.waitForSelector('meta[name=application-version][content="'+release.version+'"]',{state:'attached',timeout:45000});
   await p.waitForFunction(async version=>!!navigator.serviceWorker.controller&&(await caches.keys()).some(k=>k.startsWith('zwgcb-shell-'+version+'-')),release.version);
   console.log('PASS installed shell updated via production update route');
  }else await p.reload();
  await show('#account-sync');await show('[data-account=logout]');
  await p.waitForSelector('#world-home',{state:'attached'});
  await route('capture');assert.match(await p.innerText('#view'),/旧日的测试记录/);
  assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),release.version);
  await route('settings');await cloud('enable');await show('[data-cloud=view-1]');
  await route('home');await show('#world-invite');await shot('invite');
  assert(!app.api.some(([url])=>url.startsWith('/api/world/media/')));
  const hand=await p.getAttribute('#world-invite','data-count');
  // Hold the catalog response until the first paint and check the whole handoff.
  let resumeCatalog;
  const blocked=new Promise(resolve=>{resumeCatalog=resolve});
  await p.route('**/api/world/catalog',async r=>{await blocked;await r.continue()},{times:1});
  await p.evaluate(()=>{
   document.querySelector('#world-invite').addEventListener('click',()=>{
    window.drawFrames=[];
    function sample(){
     const deck=document.querySelector('.ww-direct');
     if(!deck&&window.drawFrames.length)return;
     const style=sel=>getComputedStyle(document.querySelector(sel));
     window.drawFrames.push(!!deck&&getComputedStyle(deck).opacity==='1'&&
      style('#river-photo').visibility==='hidden'&&style('#app').visibility==='hidden'&&
      !!document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.ww-direct'));
     if(deck)requestAnimationFrame(sample);
    }
    sample();
   },{once:true});
  });
  await tap('#world-invite');await show('.ww-direct.ww-preparing .ww-fan');
  await shot('immediate');
  assert.equal(await p.locator('.ww-print').count(),0);
  resumeCatalog();await show('.ww-direct .ww-skip');
  await p.waitForSelector('.ww-direct:not(.ww-preparing)');
  assert(await p.evaluate(()=>window.drawFrames.length>1&&window.drawFrames.every(Boolean)));
  console.log('PASS first frame and slow catalog show cards without a river flash');
  await tap('#world-cancel');await gone('.ww-deck');
  await tap('#returnToday');await show('#world-invite');
  assert.equal(await p.getAttribute('#world-invite','data-count'),hand);
  await enter();
  await shot('home');
  if(process.env.WORLD_LAYOUT)await require('./world-layout.cjs')(p,pkg.library.scenes,'home');
  console.log('PASS first launch and upgrade, existing entry retained, no video download before selection');
  assert(!app.api.some(([url])=>url.includes('/audio/')));
  const left=await p.textContent('#world-count');
  await p.route('**/api/world/media/**',async r=>{await new Promise(d=>setTimeout(d,1400));await r.abort().catch(()=>{})});
  await tap('#world-meet');await show('.ww-deck');await tap('#world-cancel');await gone('#world-loading');await gone('.ww-deck');
  await p.unroute('**/api/world/media/**');
  assert.equal(await p.textContent('#world-count'),left);
  await p.route('**/api/world/media/**',r=>r.abort());
  await tap('#world-meet');await show('#world-notice');
  assert.equal(await p.textContent('#world-count'),left);
  await p.unroute('**/api/world/media/**');
  await p.evaluate(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    if(!this.closest('#world-stage'))return play.call(this);
    HTMLMediaElement.prototype.play=play;
    return Promise.reject(new DOMException('Test requires a tap','NotAllowedError'));
   };
  });
  await tap('#world-meet');await show('.ww-skip');
  const chosen=await p.textContent('.ww-chosen strong');
  assert.equal(await p.locator('.ww-print').count(),11);
  if(pkg.mobile)assert.equal(new Set(await p.locator('.ww-print:not(.ww-chosen) img').evaluateAll(nodes=>nodes.map(n=>n.src))).size,10);
  else assert.equal(await p.locator('.ww-print:not(.ww-chosen) canvas').count(),10);
  await shot('shuffle');await shot('deal');await shot('draw');
  await show('.ww-intro>span');
  const intro=await p.textContent('.ww-intro>span');
  assert(intro);
  await shot('intro');
  assert(await p.locator('#world-stage video').evaluate(v=>v.paused&&v.currentTime===0));
  assert(await p.locator('.ww-intro>span').evaluate(el=>{
   const rect=el.getBoundingClientRect();
   return Math.abs(rect.left+rect.width/2-innerWidth/2)<1&&Math.abs(rect.top+rect.height/2-innerHeight/2)<1;
  }));
  assert.equal(await p.textContent('#world-count'),left);
  await show('#world-play-now');
  assert.equal(await p.textContent('#world-count'),left);
  await tap('#world-play-now');await ready();
  console.log('PASS browser autoplay refusal and manual start, cancellation and failed media cost zero visits');
  const firstTitle=await title();
  assert.equal(firstTitle,chosen);await gone('.ww-deck');
  assert.equal(await p.textContent('#world-line'),intro);
  await waitFormat(false);await shot('scene');
  if(process.env.WORLD_LAYOUT)await require('./world-layout.cjs')(p,pkg.library.scenes,'scene');
  await tap('#world-sound');
  await p.waitForFunction(()=>document.querySelector('#world-sound')?.getAttribute('aria-pressed')==='true');
  await p.waitForFunction(()=>{
   const a=document.getElementById('world-soundtrack'),v=document.querySelector('#world-stage video.ww-shown');
   return !a.paused&&a.currentTime>.1&&Math.abs(a.currentTime-v.currentTime)<.45;
  });
  assert(app.api.some(([url,status])=>url.includes('/audio/')&&[200,206].includes(status)));
  await tap('#world-sound');await tap('#world-toggle');assert(await sceneVideo().evaluate(v=>v.paused));
  await tap('#world-fit');await tap('#world-fit');
  await p.locator('#world-seek').evaluate(el=>{el.value='9';el.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.setViewportSize({width:667,height:325});await waitFormat(true);
  assert(Math.abs(await sceneVideo().evaluate(v=>v.currentTime)-9)<.5);
  await shot('landscape');
  await p.setViewportSize({width:375,height:559});await waitFormat(false);
  await p.touchscreen.tap(146,195);await gone('#world-name');await p.touchscreen.tap(146,195);await show('#world-name');
  console.log('PASS failure retains quota, real audio, orientation preserves position, tap to hide/show');
  await tap('#world-like');await show('#world-like[aria-pressed=true]');
  await tap('#world-memo');const msg='记住眼前的风和水。';
  await p.fill('#world-memo-text',msg);await shot('memo');await tap('#world-dismiss');await gone('#world-sheet');
  await tap('#world-memo');assert.equal(await p.inputValue('#world-memo-text'),msg);
  await tap('#world-save');await gone('#world-sheet');
  await tap('#world-pin');await show('#world-pin[aria-pressed=true]');
  await tap('#world-trail');await shot('history');assert.equal(await p.locator('[data-play]').count(),1);
  await tap('[data-filter=stars]');assert.equal(await p.locator('[data-play]').count(),1);
  await tap('[data-play]');await ready();assert.equal(await title(),firstTitle);
  await tap('#returnToday');await p.waitForSelector('body[data-space=today] #world-stage img.ww-shown',{state:'attached'});
  await route('capture');assert.match(await p.innerText('#view'),new RegExp(msg));
  await tap('[data-cap-ref*="|world-"] .cap-compact');
  await tap('[data-world-link]');await ready();assert.equal(await title(),firstTitle);
  await tap('#returnToday');await show('#view[data-view=capture]');
  await route('settings');
  // A visible previous revision does not imply that the last write made it to the remote head.
  if(process.env.WORLD_SYNC_MANUAL)await cloud('run');
  await p.waitForFunction(()=>/已加密同步至|已核对，内容一致/.test(document.querySelector('#account-sync')?.textContent)&&
    document.querySelector('#account-sync [data-cloud^=view-]:not([data-cloud=view-1])'));
  console.log('PASS one visit, star, draft, linked journal capture, background, encrypted synchronization');
  const original=p;
  p=await page();await login();await show('#account-sync');
  await show('[data-cloud^=view-]');await tap('[data-cloud^=view-]');await show('#vault-preview');
  assert.match(await p.innerText('#vault-preview'),/遇见世界/);
  assert.match(await p.innerText('#vault-preview'),/收藏风景/);
  await tap('#vault-restore');await tap('#vault-switch');await show('#vault-active:not([data-id=base])');
  await route('home');await tap('#breathe');await ready();
  assert.equal(await title(),firstTitle);
  await show('#world-like[aria-pressed=true]');await show('#world-pin[aria-pressed=true]');
  await tap('#world-memo');assert.equal(await p.inputValue('#world-memo-text'),msg);await tap('#world-dismiss');
  console.log('PASS new-device restoration includes exact scene, star, background and note');
  await p.context().close();p=original;
  await route('home');await tap('#breathe');await ready();
  await tap('#world-pin');await show('#world-pin[aria-pressed=false]');
  await act(['options','free','dismiss']);await gone('#world-sheet');
  const names=new Set();
  for(let i=0;i<count;i++){
   const seen=app.api.length;
   await tap('#world-again');await tap('.ww-skip');
   await p.waitForFunction(()=>document.querySelector('#world-time').textContent.includes('自由体验')&&document.querySelector('#river-shell').classList.contains('river-quiet'));
   await ready();await waitFormat(false);
   assert(app.api.slice(seen).some(([k,s])=>k.includes('/portrait/')&&[200,206].includes(s)));
   names.add(await title());
  }
  assert.equal(names.size,count);
  if(sw){
   const cached=await p.evaluate(async()=>Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).map(r=>r.url))));
   assert(!cached.flat().some(url=>url.includes('/api/world/')));
   console.log('PASS no private files or catalog entries in application caches');
  }
  await tap('#world-trail');await tap('[data-filter=all]');
  for(let shown=20;shown<count+1;shown+=20)await tap('#world-more');
  assert.equal(await p.locator('[data-play]').count(),count+1);
  console.log('PASS',count,'consecutive real files without repetition; replay and rotation created no extra visits');
  await tap('#world-dismiss');await tap('#world-back');await show('#world-meet');await tap('#returnToday');
  await tap('#breathe');await tap('#world-footprints');await tap('[data-play]');await ready();
  const drag=await p.context().newCDPSession(p);
  const touch=(type,y)=>drag.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:122,y}]});
  await touch('touchStart',268);
  for(let i=0;i<=10;i++)await touch('touchMove',260-i*21);
  await touch('touchEnd',50);
  await p.waitForFunction(()=>document.body.dataset.space==='today');
  await p.waitForTimeout(800);
  console.log('PASS original swipe up to return to the journal');
  await route('settings');await p.waitForTimeout(350);await account('logout');
  await account('keep');await show('[data-account=login]');
  await p.waitForSelector('#world-home',{state:'attached'});
  assert.equal((await p.request.get(app.origin+'/api/world/catalog',{headers:{'x-journal-owner':'guest'}})).status(),200);
  await route('capture');assert(!(await p.innerText('#view')).includes(msg));await route('settings');
  console.log('PASS logout restores guest access without revealing account notes');
  await login(false,'observer');await show('[data-account=manage]');
  await route('capture');assert(!(await p.innerText('#view')).includes(msg));
  await route('home');await show('#world-invite');await enter();
  await tap('#world-footprints');await tap('[data-filter=all]');
  assert.equal(await p.locator('[data-play]').count(),0);
  console.log('PASS administrator retains access with separate notes and history on the same device');
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  console.log('PASS no page exceptions or local server failures');
 }catch(e){
  console.error('Failure at',p?.url(),errors,app.bad,app.api.slice(-6).map(([url,status])=>[url.slice(0,26),status]));
  if(p&&!p.isClosed()){
   await shot('failure').catch(()=>{});
   console.error(await p.evaluate(()=>({space:document.body.dataset.space,visible:document.body.innerText.slice(-490)})).catch(()=>{}));
  }
  throw e;
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(-3));process.exitCode=1});
