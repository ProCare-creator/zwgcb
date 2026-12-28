// Exercise the actual static release and Worker with a local library only.
const {server,browser,viewport,watch,assert,path}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs');
 const library=await prepareLibrary(process.argv[2]);
 const app=await server(),b=await browser(),errors=[];
 app.installWorld(library);
 const c=await b.newContext({...viewport(390,844),timezoneId:'America/Los_Angeles',serviceWorkers:'block'});
 const p=await c.newPage();watch(p,errors);p.setDefaultTimeout(20000);
 let launch=0;
 const shot=async name=>{if(process.env.WORLD_SHOTS)await p.screenshot({path:path.join(process.env.WORLD_SHOTS,name+'.png')})};
 const show=id=>p.locator(id).first().waitFor({state:'visible'});
 const hide=id=>p.locator(id).first().waitFor({state:'hidden'});
 const tap=id=>p.locator(id).first().tap();
 const clock=(day,time)=>p.clock.setFixedTime(new Date('2026-12-'+day+'T'+time+':00+08:00'));
 const enter=async(hash='')=>{
  await p.goto(app.origin+'/?launch='+(++launch)+hash,{waitUntil:'domcontentloaded'});
  await p.waitForSelector('#world-home',{state:'attached'});
 };
 const gate='#world-welcome[open][data-view=draw] #world-first:enabled';
 const running=async()=>{
  await p.waitForFunction(()=>document.querySelector('#world-welcome')?.open===false&&document.querySelector('#world-stage video.ww-shown')?.readyState>=2);
  await p.waitForFunction(()=>!window.stream.isQuiet&&!document.querySelector('#world-back').disabled);
  assert(await p.locator('#world-stage video.ww-shown').evaluate(v=>v.muted&&!v.paused));
  return p.textContent('#world-name');
 };
 const guestState=()=>p.evaluate(async()=>{
  const read=q=>new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
  const db=await read(indexedDB.open('zwgcb-v20'));
  try{return (await read(db.transaction('docs').objectStore('docs').get(['meta','world:v1'])))||{visits:[]}}finally{db.close()}
 });
 try{
  await clock(28,'09:10');
  await p.goto(app.origin+'/#settings');await show('#zone-choice');
  await p.selectOption('#zone-choice','Asia/Shanghai');
  await enter('#review');await show('#view[data-view=review]');await hide('#world-welcome');
  await enter('#chat');await show('#chat-input');await hide('#claude-access');
  assert(!app.api.some(([url])=>url.startsWith('/api/world/')));
  console.log('PASS direct links and guest Claude without a code, no unnecessary media');
  await enter();await show(gate);
  assert.match(await p.locator('.ww-galaxy').evaluate(el=>getComputedStyle(el).backgroundImage),/galaxy-welcome\.webp/);
  assert.equal(await p.getAttribute('#world-welcome time','datetime'),'2026-12-28');
  await p.keyboard.press('Escape');await show(gate);
  await p.evaluate(()=>document.querySelector('#world-first').click());await show('.ww-skip');
  await tap('#world-cancel');await show(gate);
  assert.equal((await guestState()).visits.length,0);
  await tap(gate);await show('.ww-skip');await p.waitForTimeout(1100);await shot('抽取中');
  await show('.ww-intro');await running();await p.waitForTimeout(500);await shot('首张风景');
  const first=await p.textContent('#world-name');
  assert.equal((await guestState()).visits.length,1);
  await tap('#world-like');await show('#world-like[aria-pressed=true]');
  await tap('#world-pin');await show('#world-pin[aria-pressed=true]');
  await tap('#world-memo');await p.fill('#world-memo-text','访客风景手记');
  await tap('#world-save');await hide('#world-sheet');
  await tap('#returnToday');await show('body[data-space=today] #view[data-view=home]');
  await hide('#world-invite');await p.waitForTimeout(550);
  await enter('#capture');assert.match(await p.innerText('#view'),/访客风景手记/);
  await tap('[data-cap-ref*="|world-"] .cap-compact');await tap('[data-world-link]');assert.equal(await running(),first);
  console.log('PASS first draw required, Escape/cancel do not unlock, guest pin, star and note linked');
  let release;
  const wait=new Promise(resolve=>{release=resolve});
  await p.route('**/api/world/media/*/portrait/*',async r=>{await wait;await r.continue()});
  await clock(28,'12:00');await enter('#home');
  await show('.ww-film-cover');await hide('#world-first');await shot('中午重开');
  release();assert.equal(await running(),first);
  await p.unroute('**/api/world/media/*/portrait/*');
  assert.equal((await guestState()).visits.length,1);
  assert.match(await p.textContent('#world-next'),/还可遇见 1 次/);
  await tap('#world-again');await tap('.ww-skip');const second=await running();
  assert.notEqual(second,first);assert.equal((await guestState()).visits.length,2);
  for(const [day,time] of [[28,'22:00'],[29,'00:00'],[29,'03:59'],[29,'04:00'],[29,'07:59']]){
   await clock(day,time);await p.reload();assert.equal(await running(),second);
   assert.equal((await guestState()).visits.length,2);
  }
  console.log('PASS selected zone governs grants, latest daily overrides pin and survives midnight and 04:00');
  await clock(29,'08:00');await p.reload();await show(gate);
  await p.route('**/api/world/catalog',r=>r.abort(),{times:2});
  await tap(gate);await show('#world-journal');await p.waitForTimeout(900);await shot('载入失败');
  assert.equal((await guestState()).visits.length,2);
  await p.emulateMedia({reducedMotion:'reduce'});await tap(gate);await running();
  assert.equal((await guestState()).visits.length,3);
  console.log('PASS next morning, failed media is free, retry with reduced motion');
  await clock(30,'03:59');await p.reload();await running();
  await clock(30,'08:01');await p.reload();await show(gate);
  await clock(31,'04:00');await p.evaluate(()=>window.dispatchEvent(new Event('stream:minute')));
  await hide('#world-welcome');await show('body[data-space=today] #view');
  assert.equal((await guestState()).visits.length,3);
  await clock(31,'08:00');await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await show(gate);await hide('#world-journal');
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  console.log('PASS no active hand at 04:00 with no prior visit, no page or server errors');
 }catch(err){
  console.error(p.url(),errors,app.bad,app.api.slice(-4).map(([url,s])=>[url.slice(0,34),s]));
  console.error(await p.evaluate(()=>[document.body.dataset.space,document.querySelector('#world-welcome')?.outerHTML.slice(0,280),document.querySelector('#world-message')?.innerText]).catch(()=>{}));
  await shot('landing-failure').catch(()=>{});throw err;
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
