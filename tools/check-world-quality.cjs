// Use real video bytes and hold selected requests to reproduce a slow connection.
const {server,browser,viewport,watch,assert}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs'),{readMobile}=await import('./world-mobile.mjs');
 const pkg=await prepareLibrary(process.argv[2]);await readMobile(pkg,process.argv[3]);
 const app=await server(),b=await browser(),errors=[];
 app.installWorld(pkg);
 async function test(mode,desktop,network){
  const options=desktop?{viewport:{width:1280,height:800},timezoneId:'Asia/Shanghai'}:viewport();
  const c=await b.newContext({...options,serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await c.newPage();watch(p,errors);p.setDefaultTimeout(22000);
  await p.clock.setFixedTime(new Date('2026-12-28T14:00:00+08:00'));
  await p.addInitScript(net=>{
   if(!net)Object.defineProperty(navigator,'connection',{value:undefined});
   else for(const [key,value] of Object.entries(net))Object.defineProperty(navigator.connection,key,{value});
  },network);
  const seen=[],video=p.locator('#world-stage video.ww-shown');
  const visible=kind=>p.waitForFunction(k=>{
   const v=document.querySelector('#world-stage video.ww-shown');
   return v?.src.includes('/'+k+'/')&&v.readyState>=2&&!v.paused&&v.currentTime>.02;
  },kind);
  let unblock;
  const hold=new Promise(ok=>unblock=ok);
  await p.route('**/api/world/media/**',async r=>{
   const req=r.request(),[, , , ,id,kind]=new URL(req.url()).pathname.split('/');
   if(!['portrait','landscape','mobile','mobileWide'].includes(kind))return r.continue();
   seen.push({id,kind});
   if(kind==='portrait'&&mode==='stall'&&seen.length===1)
    return r.continue({headers:{...req.headers(),range:'bytes=0-524287'}});
   if(kind==='portrait'&&['stall','timeout'].includes(mode)){
    await hold;return r.abort().catch(()=>{});
   }
   return r.continue();
  });
  try{
   await p.goto(app.origin+'/',{waitUntil:'domcontentloaded'});
   await p.locator('#world-welcome[open] .ww-cta').click();
   if(mode==='HD'){
    await visible(desktop?'landscape':'portrait');
    const alpine=seen[0].id.startsWith('ALP-');
    assert.equal(await video.evaluate(v=>v.videoWidth),desktop?(alpine?1280:1920):(alpine?900:1080));
    await p.setViewportSize(desktop?{width:540,height:840}:{width:844,height:390});
    await visible(desktop?'portrait':'landscape');
    assert.equal(await video.evaluate(v=>v.videoWidth),desktop?(alpine?900:1080):(alpine?1280:1920));
    assert(seen.every(r=>!r.kind.startsWith('mobile')));
   }else{
    if(mode==='stall'){
     await visible('portrait');
     await p.waitForFunction(()=>{
      const v=document.querySelector('#world-stage video.ww-shown');
      return v&&v.currentTime>.1&&v.readyState<3;
     });
    }
    const at=await p.evaluate(()=>document.querySelector('#world-stage video.ww-shown')?.currentTime||0);
    await visible(desktop?'mobileWide':'mobile');
    if(mode==='stall'){
     const after=await video.evaluate(v=>v.currentTime);
     assert(at>0&&after>=at-.15&&after<at+1.5,JSON.stringify({at,after}));
     console.log('Playback resumed',at,after);
     await p.setViewportSize({width:844,height:390});await visible('mobileWide');
    }
    assert.equal(seen[0].kind,mode==='slow'?'mobileWide':'portrait');
   }
   assert.equal(new Set(seen.map(r=>r.id)).size,1);
   const count=await p.evaluate(async()=>{
    const read=q=>new Promise((ok,bad)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)});
    const db=await read(indexedDB.open('zwgcb-v20'));
    try{return (await read(db.transaction('docs').objectStore('docs').get(['meta','world:v1']))).visits.length}
    finally{db.close()}
   });
   assert.equal(count,1);
   console.log('PASS',mode,desktop?'desktop':'mobile',[...new Set(seen.map(r=>r.kind))],count,'visit');
  }finally{unblock();await c.close()}
 }
 try{
  await test('HD',false,null);
  await test('HD',true,{downlink:10,effectiveType:'4g'});
  await test('slow',true,{downlink:1.2,effectiveType:'4g'});
  await test('stall',false,null);
  await test('timeout',false,null);
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
