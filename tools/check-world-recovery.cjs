// Simulate interrupted reads and long, progressing transfers with local footage.
// No personal application storage or external service is used.
const {server,browser,viewport,assert}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs'),{readMobile}=await import('./world-mobile.mjs');
 const pkg=await prepareLibrary(process.argv[2]);
 await readMobile(pkg,process.argv[3]);
 const app=await server(),b=await browser(),errors=[];
 app.installWorld(pkg);
 const ctx=await b.newContext({...viewport(),serviceWorkers:'block',reducedMotion:'reduce'});
 await ctx.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{value:true}));
 const p=await ctx.newPage();p.setDefaultTimeout(18000);p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-12-28T14:10:00+08:00')});
 const show=s=>p.locator(s).first().waitFor();
 const alive=()=>p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.currentTime>0.01);
 const visits=()=>p.evaluate(async()=>{
  const read=q=>new Promise((ok,bad)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)});
  const db=await read(indexedDB.open('zwgcb-v20'));
  try{return (await read(db.transaction('docs').objectStore('docs').get(['meta','world:v1'])))?.visits||[]}finally{db.close()}
 });
 const enter=async()=>{await p.goto(app.origin+'/',{waitUntil:'domcontentloaded'});await show('#world-welcome[open] #world-first')};
 try{
  let n=0;
  const cat='**/api/world/catalog',light='**/api/world/media/*/mobile/*';
  await p.route(cat,r=>++n===1?r.fulfill({status:503}):r.continue());
  let chosen='';
  await p.route(light,r=>{chosen=new URL(r.request().url()).pathname.split('/')[4];return r.fulfill({status:503})});
  await enter();await p.locator('.ww-cta').tap();await alive();
  assert.equal(n,2);
  const first=await visits();assert.equal(first.length,1);assert.equal(first[0].scene,chosen);
  assert(await p.locator('video.ww-shown').evaluate(v=>v.src.includes('/portrait/')));
  console.log('PASS temporary catalog error recovered, missing mobile file retried as original, same choice, one visit');
  await p.unroute(light);await p.unroute(cat);
  let resume,requested;const waiting=new Promise(ok=>resume=ok),started=new Promise(ok=>requested=ok);
  await p.route(light,async r=>{requested();await waiting;await r.continue().catch(()=>{})});
  await p.reload({waitUntil:'domcontentloaded'});await started;
  await p.clock.fastForward(18000);
  await p.locator('#world-stage video').evaluate(v=>v.dispatchEvent(new Event('progress')));
  await p.clock.fastForward(14000);
  assert.equal(await p.locator('#world-message').textContent(),'');
  assert(await p.isVisible('#world-loading'));
  resume();await alive();assert.equal((await visits()).length,1);
  console.log('PASS transfer progress can span 32s without hitting previous 25s cutoff, replay costs nothing');
  await p.unroute(light);await p.locator('#returnToday').tap();
  await p.clock.fastForward(24*60*60*1000);await enter();
  let attempts=0;
  await p.route(cat,async r=>{attempts++;await r.fulfill({status:403})});
  await p.locator('.ww-cta').tap();await show('#world-journal');assert.equal(attempts,1);
  assert.match(await p.innerText('#world-message'),/身份/);assert.equal((await visits()).length,1);
  await p.unroute(cat);
  let release,hit;const block=new Promise(ok=>release=ok),reached=new Promise(ok=>hit=ok);
  await p.route(cat,async r=>{hit();await block;await r.continue().catch(()=>{})},{times:1});
  await p.locator('.ww-cta').tap();await reached;await p.locator('#world-cancel').tap();
  release();await show('#world-first:enabled');
  await p.locator('.ww-cta').tap();await alive();
  assert.equal((await visits()).length,2);
  console.log('PASS no retry on 403, cancellation releases the next draw and never writes a second visit');
  await p.route('**/api/auth/me',r=>r.fulfill({status:503}));
  let checks=0;
  await p.route('**/api/claude/access',r=>++checks===1?r.abort():r.continue());
  await p.goto(app.origin+'/?new#chat',{waitUntil:'domcontentloaded'});await show('#chat-input');
  assert.equal(checks,2);assert(!await p.isVisible('#claude-access'));
  assert(!app.api.some(([s])=>s==='/api/chat'||s==='/api/claude/redeem'));
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  console.log('PASS interrupted boot and Claude permission read recover, no invite and zero retries of paid requests');
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
