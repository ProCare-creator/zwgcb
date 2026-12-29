// The navigation must remain usable above the conversation on both sides of
// the desktop breakpoint. No real accounts, journal content or paid API.
const {server,browser,viewport,watch,path,assert}=require('./release-fixture.cjs');
(async()=>{
 const app=await server(),b=await browser(),errors=[];
 if(process.env.NAV_PREVIOUS)app.dir=path.resolve(process.env.NAV_PREVIOUS);
 const shot=async(p,n)=>{if(process.env.WORLD_SHOTS)await p.screenshot({path:path.join(process.env.WORLD_SHOTS,n+'.png')})};
 const blocked=async(p,selector)=>p.locator(selector).evaluateAll(list=>list.filter(el=>{
  const box=el.getBoundingClientRect();
  return !box.width||!box.height||!el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
 }).map(el=>el.dataset.r||el.id));
 try{
  for(const [width,height] of [[1280,800],[1024,640],[1440,900],[1023,740],[768,1024],[390,844],[320,568]]){
   const opts=width>=1024?{viewport:{width,height},locale:'zh-CN',timezoneId:'Asia/Shanghai'}:viewport(width,height);
   const c=await b.newContext(opts),p=await c.newPage();watch(p,errors);
   await p.goto(app.origin+'/#chat',{waitUntil:'domcontentloaded'});
   await p.locator('#chat-input').waitFor();await p.waitForFunction(()=>navigator.serviceWorker.controller);
   const press=s=>width>=1024?p.locator(s).click():p.locator(s).tap();
   const tabs='nav.tabs .in > a, #navOther';
   assert.equal(await p.locator(tabs).count(),5);
   const primary=await blocked(p,tabs);
   if(primary.length)console.log('Blocked primary controls',width,primary);
   if(width===1280)await shot(p,process.env.NAV_PREVIOUS?'旧版-电脑聊天':'新版-电脑聊天');
   await press('#navOther');await p.locator('#navList:not([hidden])').waitFor();
   assert.equal(await p.locator('#navList a').count(),8);
   const missing=await blocked(p,'#navList a');
   if(width===1280)await shot(p,process.env.NAV_PREVIOUS?'旧版-电脑更多':'新版-电脑更多');
   assert.deepEqual({primary,missing},{primary:[],missing:[]});
   await press('#navList [data-r=settings]');await p.locator('#check-update').waitFor();
   await press('#check-update');await p.locator('#app-update[data-status=latest]').waitFor();
   assert.match(await p.innerText('#update-status'),/最新/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   await press('#navOther');await press('#navList [data-r=chat]');await p.locator('#chat-input').waitFor();
   assert.deepEqual(await blocked(p,tabs),[]);
   console.log('PASS',width,height,'guest Claude > all navigation targets > settings > latest > Claude');
   await c.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
