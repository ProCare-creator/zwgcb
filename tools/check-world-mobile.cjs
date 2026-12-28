// Isolated Chrome session, real journal assets, in-memory Worker. Measure cold mobile use.
const {server,browser,viewport,assert,path}=require('./release-fixture.cjs');
(async()=>{
 const {prepareLibrary}=await import('./world-library.mjs');
 const pkg=await prepareLibrary(process.argv[2]);const old=process.env.OLD_SHELL;
 if(!old&&process.argv[3]){
  const {readMobile}=await import('./world-mobile.mjs');
  await readMobile(pkg,process.argv[3]);
 }
 const app=await server(),b=await browser();
 if(old)app.dir=path.resolve(old);
 app.installWorld(pkg);
 const c=await b.newContext({...viewport(),serviceWorkers:process.env.WORLD_SW?'allow':'block'}),p=await c.newPage();
 const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');
 const rate=Number(process.env.WORLD_KBPS||900);
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:210,downloadThroughput:rate*1000/8,uploadThroughput:128000,connectionType:'cellular3g'});
 const errors=[],sent=[],t0=Date.now(),now=()=>Date.now()-t0;
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{const u=new URL(r.url()).pathname;if(u.startsWith('/api/')||u.startsWith('/river/assets/'))sent.push([now(),u,r.headers().range||''])});
 await p.clock.setFixedTime(new Date('2026-12-28T14:10:00+08:00'));
 p.setDefaultTimeout(60000);
 try{
  await p.goto(app.origin+'/',{waitUntil:'domcontentloaded'});
  await p.locator('#world-welcome[open] #world-first:enabled').waitFor();
  const start=now();console.log('Shell ready',start,'ms at',rate,'kbps, previous',!!old);
  await p.locator('.ww-cta').tap();
  await p.waitForFunction(()=>document.querySelector('#world-stage video.ww-shown')?.currentTime>0.02||!!document.querySelector('#world-message')?.textContent,null,{timeout:80000});
  const wait=now()-start,notice=await p.textContent('#world-message');
  const counts=Object.fromEntries(['river/assets/video','river/assets/visual','/poster/','/widePoster/','/portrait/','/mobile/','/api/auth/me','/claude/access'].map(key=>[key,sent.filter(e=>e[1].includes(key)).length]));
  console.log('DRAW',wait,'ms',notice||'playing',counts);
  if(old)return;
  assert.equal(notice,'');assert.equal(counts['/poster/'],0);assert.equal(counts['river/assets/video'],0);
  // Browsers may issue a metadata range and continue with another range on play.
  assert.equal(new Set(sent.map(e=>e[1]).filter(s=>s.includes('/mobile/'))).size,1);
  assert.equal(counts['/portrait/'],0);assert.equal(counts['river/assets/visual'],0);
  assert.equal(counts['/claude/access'],0);
  assert.equal(counts['/api/auth/me'],1);
  await p.waitForFunction(()=>!window.stream.isQuiet);
  await p.locator('#returnToday').tap();
  await p.locator('body[data-space=today] #view[data-view=home]').waitFor();
  await p.locator('#navOther').tap();
  const chat=now();
  await p.locator('#navList a[data-r="chat"]').tap();
  await p.locator('#chat-input').waitFor({timeout:4000});
  assert(!await p.isVisible('#claude-access'));
  assert.equal(sent.filter(x=>x[1].includes('/claude/access')).length,0);
  console.log('CHAT',now()-chat,'ms, errors',errors);assert.deepEqual(errors,[]);
  console.log('PASS mobile film, no extra cover traffic, guest chat via More menu');
  if(process.env.WORLD_SW){
   await p.locator('#navOther').tap();await p.locator('#navList a[data-r="settings"]').tap();
   await p.locator('#check-update').tap();
   await p.locator('#app-update[data-status=latest]').waitFor();
   assert(!sent.some(x=>x[1].startsWith('/river/assets/video/')));
   assert(!sent.some(x=>x[1].startsWith('/river/assets/visual/')));
   await p.waitForFunction(()=>stream.view.status?.paths?.length);
   assert(!sent.some(x=>x[1].startsWith('/river/assets/video/')));
   console.log('PASS settings update check ahead of ambient requests, photo restored after idle');
  }
 }finally{
  console.log('Requests',sent.map(([ms,s,range])=>[ms,s.replace(/\/media\/[^/]+\/([^/]+)\/.+$/,'/$1'),range]));
  await b.close();app.close()
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
