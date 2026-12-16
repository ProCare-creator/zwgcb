'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {browser,server,dist,viewport}=require('./release-fixture.cjs');
const live=true,short=false;
const dir=path.join(__dirname,live?'live':'qa',process.env.RUN_ID||'capture');
fs.mkdirSync(dir,{recursive:true});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const log={live,start:new Date().toISOString(),errors:[],requests:[],chapters:[],visits:[],checks:[],unexpected:[]};
const save=()=>fs.writeFileSync(path.join(dir,'capture.json'),JSON.stringify(log,null,2));
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 const app=null,b=await browser();
 const origin=live?'https://zwgcb.cn':app.origin;
 log.origin=origin;log.version=b.version();
 const c=await b.newContext({...viewport(),deviceScaleFactor:2,reducedMotion:'no-preference',acceptDownloads:false});
 const p=await c.newPage();p.setDefaultTimeout(78000);
 p.on('pageerror',e=>log.errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url())&&(r.method()!=='GET'||new URL(r.url()).origin!==origin))log.unexpected.push([r.method(),new URL(r.url()).pathname])});
 p.on('response',r=>{const u=new URL(r.url()),h=r.headers();
  if(u.pathname.endsWith('.mp4')||u.pathname.endsWith('.webp'))log.requests.push({path:u.pathname,code:r.status(),type:h['content-type'],range:h['content-range'],size:h['content-length']});
 });
 p.on('requestfailed',r=>console.log('Network',new URL(r.url()).pathname,r.failure()?.errorText));p.on('response',r=>console.log('HTTP',r.status(),new URL(r.url()).pathname));const cd=await c.newCDPSession(p);
 let rolling=false,count=0,chapter,limit=false;
 cd.on('Page.screencastFrame',e=>{
  cd.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
  const stamp=e.metadata.timestamp;
  if(!rolling||!chapter||!stamp||stamp<(chapter.frames.at(-1)?.[1]||0)+.031)return;
  const id=++count;
  fs.writeFileSync(path.join(dir,id+'.jpg'),Buffer.from(e.data,'base64'));
  chapter.frames.push([id,stamp]);
 });
 async function mark(title){
  if(!rolling){
   await cd.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:780,maxHeight:1688,everyNthFrame:1});
   rolling=true;
  }
  chapter={title,frames:[]};log.chapters.push(chapter);console.log('Record',title);save()
 }
 async function stop(){
  if(!rolling)return;
  rolling=false;
  await cd.send('Page.stopScreencast');save()
 }
 const tap=async sel=>{await p.locator(sel).first().tap();await sleep(390)};
 const choose=async (g,key)=>{await tap('#river-'+g+' [value="'+key+'"]');await p.waitForSelector('#river-'+g+' [value="'+key+'"][aria-pressed=true]')};
 const open=async()=>{await tap('#breathe');await sleep(460);await tap('#river-settings');await sleep(240)};
 const home=async()=>{await tap('#river-close');await tap('#returnToday');await sleep(600)};
 const info=()=>p.evaluate(()=>{
  const v=document.querySelector('#river-shell video'),s=stream.scene,t=stream.view.motion.status(),rect=v?.getBoundingClientRect(),box=document.querySelector('#river-photo')?.getBoundingClientRect();
  return {now:Date.now(),state:t.state,image:s.scene.image,phase:s.phase,season:s.season,env:s.time,clock:s.realTime,
    homeClock:document.querySelector('#localTime').dateTime,natureClock:document.querySelector('#river-clock').dateTime,
    choice:stream.prefs.environment,video:v?.getAttribute('src'),t:v?.currentTime,frames:v?.getVideoPlaybackQuality().totalVideoFrames,
    dropped:v?.getVideoPlaybackQuality().droppedVideoFrames,duration:v?.duration,width:v?.videoWidth,height:v?.videoHeight,ready:v?.readyState,
    opacity:v&&Number(getComputedStyle(v).opacity),view:stream.mode,paused:v?.paused,loop:v?.loop,muted:v?.muted,inline:v?.playsInline,
    count:document.querySelectorAll('video').length,photo:stream.view.status?.ids,audio:stream.audio.status().enabled,
    rect:rect&&[rect.width,rect.height,rect.y],screen:box&&[box.width,box.height,box.y],page:document.querySelector('#view').dataset.view};
 });
 const wait=async (key,animated=true)=>{
  await p.waitForFunction(([key,animated])=>{
    const v=document.querySelector('#river-shell video'),s=window.stream,m=s?.view?.motion?.status();
    if(!s||s.scene.scene.image!==key||!s.view.status?.ids?.includes(key))return false;
    return animated?m?.state==='playing'&&v?.readyState>=2&&!v.paused&&v.currentSrc.endsWith('/'+key+'.mp4')&&Number(getComputedStyle(v).opacity)>.95:
     m?.state==='static'&&(!v||(v.paused&&Number(getComputedStyle(v).opacity)<.01&&!v.hasAttribute('src')));
  },[key,animated]);
  await sleep(500);
  const snap=await info();log.visits.push(snap);
  assert(snap.homeClock.endsWith(snap.clock)&&snap.natureClock.endsWith(snap.clock));assert(!snap.audio);
  if(animated)assert(snap.inline&&snap.loop&&snap.muted&&snap.count===1&&snap.frames>0);
  console.log('Seen',key,snap.state,snap.video,snap.frames);
 };
 const shot=async key=>p.screenshot({path:path.join(dir,key+'.png'),scale:'css'});
 async function sample(key,len=5300){
  const a=await info();const at=Date.now();
  await shot(key+'-a');await sleep(920);const mid=await info();await shot(key+'-b');
  await sleep(Math.max(300,len-(Date.now()-at)));const last=await info();
  assert(a.video.endsWith(key+'.mp4')&&a.view==='today'&&a.frames<mid.frames&&mid.frames<last.frames);
  assert(a.t!==mid.t&&mid.t!==last.t);
  log.checks.push({key,a,mid,last});save();
 }
 try{
  const res=await p.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:120000});
  log.entry=hash(await res.body());assert.equal(log.entry,hash(fs.readFileSync(path.join(dist,'index.html'))));
  await p.waitForSelector('[data-pack="check"]');
  await p.waitForFunction(()=>window.stream?.view?.status?.ids?.length>0);
  log.first=await info();assert.equal(log.first.choice.season,'auto');assert.equal(log.first.choice.period,'auto');
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  await sleep(750);
  if(log.first.season==='summer'&&!log.first.video){
    await open();await choose('season','winter');await home();
  }
  await p.waitForFunction(()=>stream.view.motion.state==='playing');
  await sleep(500);
  assert.equal([...new Set(log.requests.filter(x=>x.path.endsWith('.mp4')).map(x=>x.path))].length,1);
  await mark('01-home-river-home');
  await sleep(950);await tap('[data-pack=check]');await sleep(850);await tap('[data-pack=check]');
  await tap('#breathe');await sleep(2500);await tap('#returnToday');await sleep(1300);
  await mark('02-spring');
  await open();await choose('season','spring');await wait('spring');await home();await sample('spring',short?2500:5550);
  if(!short){
   await mark('03-summer-morning');
   await open();await choose('period','morning');await choose('season','summer');await wait('morning');await shot('settings');await home();await sample('morning',5800);
   await mark('04-summer-day');
   await open();await choose('period','day');await wait('day');await home();await sample('day',5500);
   await mark('05-dusk-night');
   await open();await choose('period','dusk');await wait('dusk',false);await shot('dusk-menu');await tap('#river-close');await sleep(1350);await shot('dusk');
   await tap('#river-settings');await choose('period','night');await wait('night',false);await shot('night-menu');await tap('#river-close');await sleep(1400);await shot('night');await tap('#returnToday');await sleep(640);
   await mark('06-autumn');
   await open();await choose('season','autumn');await choose('period','auto');await wait('autumn');await home();await sample('autumn',5900);
   await mark('07-winter');
   await open();await choose('season','winter');await wait('winter');await home();await sample('winter',5400);
   await mark('08-controls');
   await open();await choose('motion','static');await wait('winter',false);await sleep(450);
   await choose('motion','dynamic');await wait('winter');await tap('#river-natural-reset');await sleep(650);
   await home();await sleep(900);
   await stop();
   const reset=await info();assert(reset.choice.season==='auto'&&reset.choice.period==='auto');log.reset=reset;
   await open();await choose('period','morning');await choose('season','summer');await wait('morning');await home();
   await p.reload({waitUntil:'domcontentloaded'});await wait('morning');const pinned=await info();
   assert.equal(pinned.choice.period,'morning');assert.equal(pinned.choice.season,'summer');log.pinned=pinned;
   const baseline=await info();await sleep(8400);const end=await info();
   log.loop={baseline,end};
   assert(end.frames>baseline.frames&&end.t<8&&end.now-baseline.now>8000&&!end.paused);
  }
  await stop();
  assert.deepEqual(log.errors,[]);assert.deepEqual(log.unexpected,[]);
  assert(log.chapters.every(x=>x.frames.length>10));
  log.passed=true;
 }catch(e){
  console.log('last',await info().catch(()=>null));await shot('issue').catch(()=>{});throw e
 }finally{
  await stop().catch(()=>{});save();await b.close();app?.close();
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})


