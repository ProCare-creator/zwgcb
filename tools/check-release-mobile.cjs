const {server,browser,dist,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
const live=process.argv.includes('--public'), out=process.env.QA_OUTPUT;
const sha=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const log={live,results:[],errors:[],failed:[],unexpected:[]};
const sizes=[[390,844],[360,800],[393,852],[430,932],[320,568],[844,390],[820,1180]];
const shot=(p,name)=>out?p.screenshot({path:path.join(out,(live?'正式-':'预发-')+name+'.png'),scale:'css'}):null;
const inspect=async(p,selector)=>{
 await p.locator(selector).first().scrollIntoViewIfNeeded();
 const b=await p.locator(selector).first().evaluate(el=>{
  const box=el.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
  return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,hit:el.contains(document.elementFromPoint(x,y)),height:Math.round(box.height)}
 });
 assert.equal(b.overflow,0,selector);assert(b.hit,selector+' '+JSON.stringify(b));return b;
};
const state=p=>p.locator('[data-pack=check]').first().getAttribute('aria-checked');
async function openChecklist(p){
  await p.waitForSelector('#view[data-view="home"] :is([data-flow=pack],[data-pack=check])');
  if(!await p.locator('[data-pack=check]').first().isVisible())await p.locator('[data-flow=pack]').first().tap();
  await p.waitForSelector('#view[data-view="home"] [data-pack="check"]');
}
(async()=>{
 const app=live?null:await server(),url=live?'https://zwgcb.cn':app.origin,b=await browser();
 try{
 log.browser=b.version();log.origin=url;
 for(const [w,h] of sizes){
  const c=await b.newContext({...viewport(w,h),timezoneId:'Asia/Shanghai',acceptDownloads:false});
  const p=await c.newPage();watch(p,log.errors);p.setDefaultTimeout(live?30000:10000);
  p.on('request',r=>{const u=new URL(r.url());if(u.protocol.startsWith('http')&&(u.origin!==url||r.method()!=='GET'))log.unexpected.push(u.pathname)});
  const res=[];
  p.on('response',r=>{const u=new URL(r.url());if(u.origin!==url)return;res.push([u.pathname,r.status(),r.headers()['content-type']]);
    if(r.status()>=400&&u.pathname!=='/api/auth/me')log.failed.push(u.pathname)});
  const first=await p.goto(url+'/',{waitUntil:'domcontentloaded',timeout:45000});
  const report={w,h,status:first.status(),entry:sha(await first.body())};
  assert.equal(report.entry,sha(fs.readFileSync(path.join(dist,'index.html'))));
  await openChecklist(p);
  assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),'v7.6.0');
  report.ready=await p.evaluate(()=>Math.round(performance.now()));
  report.tabCount=await p.locator('nav.tabs .in > *').count();assert.equal(report.tabCount,5);
  report.hit=await inspect(p,'[data-pack=check]');
  await p.waitForFunction(()=>window.stream?.view?.status?.ids?.length>0);await p.evaluate(()=>document.fonts.ready);
  report.photographs=await p.evaluate(()=>stream.view.status.ids);
  report.soundsBeforeGesture=res.filter(r=>r[0].includes('assets/audio/')).length;assert.equal(report.soundsBeforeGesture,0);
  await p.waitForTimeout(850);await shot(p,w+'-今天');
  const prev=await state(p);await p.locator('[data-pack=check]').first().tap();
  await p.waitForFunction(a=>document.querySelector('[data-pack=check]')?.getAttribute('aria-checked')!==a,prev);
  if(w===390){
    await p.waitForFunction(()=>navigator.serviceWorker?.controller);
    await p.tap('#breathe');await p.waitForSelector('#returnToday');await p.waitForTimeout(450);
    await shot(p,w+'-溪流');
    await p.tap('#returnToday');await p.waitForSelector('#soundToday');
    await p.tap('#soundToday');await p.waitForFunction(()=>document.querySelector('#soundToday')?.getAttribute('aria-pressed')==='true');
    if(!res.some(r=>r[0].includes('assets/audio/')))await p.waitForResponse(r=>r.url().includes('/river/assets/audio/')&&r.status()===200,{timeout:12000}).catch(()=>{});
    assert(res.some(r=>r[0].includes('/river/assets/audio/')&&r[1]===200));
    await p.tap('#soundToday');
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    await c.setOffline(true);const reopen=await p.reload({waitUntil:'domcontentloaded'});
    await openChecklist(p);assert(reopen.fromServiceWorker());assert.notEqual(await state(p),prev);
    report.offline=true;await c.setOffline(false);
    await p.locator('[data-pack=check]').first().tap();await p.waitForFunction(a=>document.querySelector('[data-pack=check]')?.getAttribute('aria-checked')===a,prev);
  }
  await p.tap('#navOther');await inspect(p,'#navList a[data-r=records]');await p.tap('#navList a[data-r=records]');
  await p.waitForSelector('#vault-pass');await p.waitForTimeout(430);await inspect(p,'#vault-pass');if(w===390)await shot(p,w+'-记录');
  await p.tap('#navOther');await inspect(p,'#navList a[data-r=settings]');if(w===390)await shot(p,w+'-更多');
  await p.tap('#navList a[data-r=settings]');await p.waitForSelector('#account-card');await p.waitForTimeout(430);
  await inspect(p,'[data-account=login]');await p.tap('[data-account=login]');await p.waitForSelector('#ac-user');
  if(w===390)await shot(p,w+'-登录');
  if(!live&&w===393){
    await p.tap('[data-account=back]');await p.tap('nav.tabs [data-r=capture]');await p.waitForSelector('#f-fact');
    await p.fill('#f-fact','切回后继续写的合成草稿');
    await p.setViewportSize({width:w,height:455});await p.waitForTimeout(380);
    report.keyboard=await inspect(p,'[data-act=saveCap]');
    await p.setViewportSize({width:w,height:h});await p.reload();await p.waitForSelector('#f-fact');assert.equal(await p.inputValue('#f-fact'),'切回后继续写的合成草稿');
  }
  if(w===390)report.requests=res;
  log.results.push(report);console.log('PASS',w,h,report.ready,report.photographs);
  await c.close();
 }
 assert.deepEqual(log.failed,[]);assert.deepEqual(log.unexpected,[]);assert.deepEqual(log.errors,[]);log.pass=true;
 }finally{
  if(out)fs.writeFileSync(path.join(out,live?'public.json':'mobile.json'),JSON.stringify(log,null,2));
  console.log(log.errors,log.failed,log.unexpected);
  await b.close();app?.close()
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
