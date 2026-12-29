// Real browser and the production Worker with a local, in-memory guest catalog.
const {server,browser,viewport,watch,assert}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs');
 const {readMobile}=await import('./world-mobile.mjs');
 const pkg=await prepareLibrary(process.argv[2]);await readMobile(pkg,process.argv[3]);
 const app=await server(),b=await browser(),errors=[],requests=[];
 app.installWorld(pkg);
 try{
  const c=await b.newContext({...viewport(),reducedMotion:'reduce'});
  await c.addInitScript(()=>Object.defineProperty(navigator.connection,'effectiveType',{value:'3g'}));
  const p=await c.newPage();watch(p,errors);p.setDefaultTimeout(30000);
  await p.clock.setFixedTime(new Date('2026-12-28T14:00:00+08:00'));
  p.on('response',r=>{
   const path=new URL(r.url()).pathname;
   if(!path.startsWith('/api/world/media/'))return;
   requests.push({kind:path.split('/')[5],range:r.request().headers().range,
    status:r.status(),response:r.headers()['content-range']});
  });
  const visible=(kind)=>p.waitForFunction(k=>{
   const v=document.querySelector('#world-stage video.ww-shown');
   return v?.src.includes('/'+k+'/')&&v.readyState>=2&&v.currentTime>0;
  },kind);
  const video=p.locator('#world-stage video.ww-shown');
  await p.goto(app.origin+'/',{waitUntil:'domcontentloaded'});
  await p.locator('#world-welcome[open] .ww-cta').tap();
  await visible('mobile');
  await video.evaluate(v=>{v.playbackRate=4});
  await p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.ended);
  const verify=kind=>{
   const rows=requests.filter(r=>r.kind===kind);
   assert(rows.length>1,JSON.stringify(rows));
   for(const row of rows){
    assert.equal(row.status,206);
    const m=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(row.response||'');
    assert(m,JSON.stringify(row));
    if(/^bytes=\d+-$/.test(row.range))assert(+m[2]-m[1]+1<=262144,JSON.stringify(row));
   }
   return rows;
  };
  const first=verify('mobile');
  assert(first.some(r=>{const [end,total]=r.response.split('-')[1].split('/');return Number(end)+1===Number(total)}));
  console.log('PASS complete mobile playback with',first.length,'bounded responses');
  await video.evaluate(async v=>{v.currentTime=3;await v.play()});
  await p.setViewportSize({width:844,height:390});await visible('mobileWide');
  await video.evaluate(async v=>{v.playbackRate=2;v.currentTime=v.duration*.82;await v.play()});
  await p.waitForFunction(()=>{const v=document.querySelector('#world-stage video.ww-shown');return v&&!v.seeking&&v.currentTime>v.duration*.87});
  await p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.ended);
  const second=verify('mobileWide');
  assert(!requests.some(r=>['portrait','landscape'].includes(r.kind)));
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  console.log('PASS rotated, sought and finished landscape playback with',second.length,'bounded responses, no original fallback');
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
