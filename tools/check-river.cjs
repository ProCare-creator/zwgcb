// Exercise migration from the previous deployed shell in one new, isolated origin.
// PREVIOUS_SITE is a copy of the v7.0.0 public files, never an existing profile.
const {server,browser,dist,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
const log={errors:[],checks:[],video:[]};
const pass=s=>{log.checks.push(s);console.log('PASS',s)};
(async()=>{
 const app=await server(),b=await browser(),c=await b.newContext(viewport());
 try{
  app.dir=path.resolve(process.env.PREVIOUS_SITE);
  const page=async()=>{
    const p=await c.newPage();watch(p,log.errors);
    p.on('response',r=>{if(r.url().includes('/video/'))log.video.push([new URL(r.url()).pathname,r.status()])});
    return p;
  };
  let p=await page();
  await p.goto(app.origin+'/');await p.waitForSelector('[data-pack=check]');
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&stream.view.status?.ids?.length);
  assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),'v7.0.0');
  const item=p=>p.locator('[data-pack=check]').first();
  await item(p).tap();await p.waitForSelector('[data-pack=check][aria-checked=true]');
  await p.tap('nav.tabs [data-r=capture]');await p.fill('#f-fact','保留我的测试草稿');
  await p.waitForTimeout(680);
  app.dir=dist;
  await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()});
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);
  assert.equal(await p.inputValue('#f-fact'),'保留我的测试草稿');
  assert.equal(log.video.length,0);
  pass('新版在后台完整安装，旧版保留勾选和输入，未预缓存视频');
  await p.fill('#f-fact','更新期间补完测试草稿');await p.waitForTimeout(700);
  await p.close();await new Promise(r=>setTimeout(r,720));
  await c.setOffline(true);
  p=await page();const response=await p.goto(app.origin+'/');
  assert(response.fromServiceWorker());
  await p.waitForSelector('[data-pack=check]');
  assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),'v7.4.0');
  assert.equal(await item(p).getAttribute('aria-checked'),'true');
  await p.waitForFunction(()=>stream.view.status?.ids?.length>0);
  assert.equal(log.video.length,0);
  await p.tap('nav.tabs [data-r=capture]');await p.waitForSelector('#f-fact');
  assert.equal(await p.inputValue('#f-fact'),'更新期间补完测试草稿');
  pass('旧页面关闭后离线启动新版，照片、清单和最新草稿均可用');
  await c.setOffline(false);await p.tap('nav.tabs [data-r=home]');
  await p.tap('#breathe');await p.tap('#river-settings');
  const select=(group,value)=>p.tap('#river-'+group+' button[value='+value+']');
  await select('period','morning');await select('season','summer');
  const flowing=()=>p.waitForFunction(()=>{
    const v=document.querySelector('#river-photo video');
    return v?.currentSrc.endsWith('/morning.mp4')&&!v.paused&&v.currentTime>.1&&v.readyState>=2&&Number(getComputedStyle(v).opacity)>.95;
  });
  await flowing();
  const now=await p.evaluate(()=>({
    clock:document.querySelector('#localTime').dateTime,env:stream.scene.time,real:stream.scene.realTime,
    position:document.querySelector('video').currentTime,
    sound:stream.audio.status().enabled,
    flags:[...document.querySelectorAll('video')].map(v=>[v.muted,v.playsInline,v.loop,v.controls])
  }));
  assert(now.clock.endsWith(now.real)&&now.env==='06:30'&&!now.sound);
  assert.deepEqual(now.flags,[[true,true,true,false]]);
  assert(log.video.some(([file,status])=>file.endsWith('morning.mp4')&&status===206));
  await p.tap('#river-close');await p.tap('#returnToday');await item(p).tap();
  const after=await p.evaluate(()=>document.querySelector('video').currentTime);
  assert.notEqual(after,now.position);
  await p.reload();await flowing();
  log.summer=now;pass('恢复网络后夏季清晨只使用一段静音行内视频，应用时钟独立，刷新可恢复偏好');
  await p.tap('#breathe');await p.tap('#river-settings');
  await select('period','dusk');
  await p.waitForFunction(()=>stream.view.status?.ids.includes('dusk')&&stream.view.motion.state==='static');
  await select('period','night');
  await p.waitForFunction(()=>stream.view.status?.ids.includes('night')&&stream.view.motion.state==='static');
  assert(await p.evaluate(()=>document.querySelector('video').paused&&!document.querySelector('video').getAttribute('src')));
  await select('motion','static');await select('period','morning');
  const n=log.video.length;await p.reload();
  await p.waitForFunction(()=>stream.view.status?.ids.includes('morning')&&stream.view.motion.state==='static');
  assert.equal(n,log.video.length);
  pass('黄昏夜晚不使用视频，静态偏好在重开后不发起视频下载');
  assert.deepEqual(log.errors,[]);log.pass=true;
 }finally{
  if(process.env.QA_OUTPUT)fs.writeFileSync(path.join(process.env.QA_OUTPUT,'river-upgrade.json'),JSON.stringify(log,null,2));
  await b.close();app.close();
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
