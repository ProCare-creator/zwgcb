// Run against the local release only. All clocks and data belong to fresh contexts.
const {server,browser,viewport,watch,assert,path}=require('./release-fixture.cjs');
const date='2026-12-17',next='2026-12-18';
const at=(clock,d=date)=>new Date(d+'T'+clock+'+08:00');
const timer=(start='08:47:00')=>({cat:'c0',startISO:at(start).toISOString(),label:'上课',zone:'Asia/Shanghai'});
const make=(id,start,end,label)=>({id,start,end,label,cat:'c1',src:'manual'});
async function run(){
 const app=await server(),b=await browser(),errors=[];
 async function fixture(data={},time='08:59:00',width=390){
  const context=await b.newContext({...viewport(width,width===320?568:width===360?740:844),serviceWorkers:'block',reducedMotion:'reduce',colorScheme:width===360?'dark':'light'});
  const p=await context.newPage();watch(p,errors);p.setDefaultTimeout(6500);
  p.on('pageerror',e=>console.log(e.message));
  await p.addInitScript(seed=>{
   if(!localStorage.getItem('zwgcb-v20-data-v1'))localStorage.setItem('zwgcb-v20-data-v1',JSON.stringify(seed));
  },{days:{[date]:{date,preds:[],caps:[],...data.day}},meta:data.timer?{timer:data.timer}:{}});
  const clock=async(t,d=date)=>p.clock.setFixedTime(at(t,d));
  await clock(time);
  const loc=s=>p.locator(s),click=s=>loc(s).first().click(),act=a=>click('[data-act='+a+']:visible');
  const shot=async name=>{if(process.env.QA_OUTPUT)await p.screenshot({path:path.join(process.env.QA_OUTPUT,name+'.png'),animations:'disabled'})};
  const top=()=>loc('.tl-chart').evaluate(el=>el.getBoundingClientRect().top-document.querySelector('#workspace').getBoundingClientRect().top);
  const see=async minute=>loc('.tl-chart').evaluate((el,m)=>{
   const sc=document.querySelector('#workspace');
   sc.scrollTop+=el.getBoundingClientRect().top-sc.getBoundingClientRect().top+m*1.25-138;
  },minute);
  const resume=()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  const axis=async()=>{
   await loc('.tl-chart').waitFor();
   const ticks=await loc('.tl-axis time').evaluateAll(els=>els.map(el=>[el.textContent,parseFloat(el.style.top)]));
   assert.equal(ticks.length,25);assert.equal(ticks[0][0],'00:00');assert.equal(ticks[24][0],'次日 00:00');
   ticks.forEach(([,y],h)=>assert.equal(y,75*h));assert.equal((await loc('.tl-chart').boundingBox()).height,1800);
  };
  await p.goto(app.origin+'/#tl');await axis();
  if(width===320)await p.addStyleTag({content:'html{font-size:125%!important}'});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const set=async(k,t)=>{
    await click('#tl-'+k);await click('[data-pick=mode]');
    for(const [i,n] of t.split(':').entries())await loc('#schedule-picker input').nth(i).fill(n);
    await click('[data-pick=ok]');
  };
  const close=()=>context.close();
  return {p,loc,act,click,clock,shot,see,top,axis,close,resume,set};
 }
 try{
  {
   const {p,loc,act,click,close}=await fixture({timer:timer('00:01:00')},'17:42:00');
   await act('tlEndAt');
   await click('#tl-end-at');
   await p.tap('[aria-label="17 时"]');await p.tap('[aria-label="35 分"]');
   await p.touchscreen.tap(12,30);
   assert.equal(await loc('#tl-end-at').inputValue(),'17:42');
   await click('#tl-end-at');await p.tap('[aria-label="17 时"]');await p.tap('[aria-label="35 分"]');
   await click('[data-pick=ok]');assert.equal(await loc('#tl-end-at').inputValue(),'17:35');
   await act('tlEndAtSave');await loc('.tl-block.tl .tl-row-main[aria-label*="00:01–17:35"]').waitFor();
   await close();console.log('explicit timer end: cancel then confirm passed');
  }
  for(const width of [390,320,360]){
   const {p,loc,act,click,clock,shot,see,top,axis,close,resume}=await fixture({},'08:59:00',width);
   const y=()=>loc('.tl-now-line').evaluate(el=>parseFloat(el.style.top));
   assert.equal(await y(),539*1.25);
   const inView=async selector=>loc(selector).evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return rect.top>=document.querySelector('.tl-columns').getBoundingClientRect().bottom-1&&rect.bottom<=document.querySelector('#workspace').getBoundingClientRect().bottom+1;
   });
   console.log(width,'offset',await top());
   assert(await inView('.tl-now-line'),'initial');
   await see(960);const parked=await top();
   await clock('09:00:00');await p.waitForFunction(()=>parseFloat(document.querySelector('.tl-now-line').style.top)===675);
   assert(Math.abs(await top()-parked)<=1);
   await act('tlNow');assert(await inView('.tl-now-line'));
   await see(960);await clock('09:06:00');await resume();
   assert.equal(await y(),546*1.25);
   assert(Math.abs(await top()-parked)<=1);
   // Tap at the visible location. Locator.click scrolls the sticky header
   // into the middle before pointerdown, changing the position under test.
   const tap=async s=>{const r=await loc(s).boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
   await tap('[aria-label=前一天]');await loc('.tl-now-line').waitFor({state:'detached'});
   await p.waitForFunction(y=>Math.abs(document.querySelector('.tl-chart').getBoundingClientRect().top-document.querySelector('#workspace').getBoundingClientRect().top-y)<=1,parked);
   assert.equal(await loc('.tl-gap').first().getAttribute('data-end'),'24:00');
   await tap('#day-next');await loc('.tl-now-line').waitFor();
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(r)));await see(870);
   const point=async()=>{
    const r=await loc('.tl-plans').boundingBox();
    await p.touchscreen.tap(r.x+r.width/2,r.y+870*1.25);
    assert.equal(await loc('#tl-start').inputValue(),'14:30');
   };
   const reading=await top();
   await point();await act('jClose');assert.equal(await loc('.tl-block').count(),0);
   assert(Math.abs(await top()-reading)<=1);
   await point();await loc('#tl-label').fill('验证计划');await act('tlSave');
   await loc('.tl-block.plan').waitFor();assert.equal(await loc('.tl-block.plan').count(),1);
   assert(Math.abs(await top()-reading)<=1);
   await click('.tl-block.plan .tl-row-main');await act('tlEdit');await act('tlDelete');
   await loc('.tl-block').waitFor({state:'detached'});await axis();
   assert(Math.abs(await top()-reading)<=1);
   const touch=await p.context().newCDPSession(p);
   for(let i=0;i<8;i++)await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:100,y:Math.round(width===320?430:570)-i*15}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await p.waitForFunction(y=>document.querySelector('.tl-chart').getBoundingClientRect().top-document.querySelector('#workspace').getBoundingClientRect().top<y-20,reading);
   assert(!await loc('#journal-dialog').isVisible());
   await close();console.log(width,'empty day, current line, scroll, tap, save/delete and swipe passed');
  }
  for(const data of [{day:{tlShort:[{id:'s',start:'09:12',cat:'c1',ms:20000}]}},{timer:timer()},{day:{plan:[make('a','11:05','13:05','实验整理'),make('b','11:15','12:05','学习simulate仿真')]}}]){
   const {axis,see,close,loc}=await fixture(data);
   for(const minute of [0,1440]){
    await see(minute);await axis();
    const tick=await loc('.tl-axis time').nth(minute/60).boundingBox();
    const nav=await loc('.tabs').boundingBox(),head=await loc('.tl-columns').boundingBox();
    assert(tick.y>=head.y+head.height&&tick.y+tick.height<=nav.y);
   }
   await close();
  }
  console.log('short only, live only, midday only passed');
  {
   const {loc,click,act,close,see,shot}=await fixture({day:{tl:[make('prev','07:00','08:35','复习')]},timer:timer()});
   await see(495);await click('.tl-near[data-hour="8"]');
   await shot('short-gap');
   await click('#journal-dialog [data-act=tlGap]');
   assert.equal(await loc('#tl-start').inputValue(),'08:35');assert.equal(await loc('#tl-end').inputValue(),'08:47');
   await act('jClose');await close();console.log('08:35–08:47 short gap from hour button passed');
  }
  {
   const {p,loc,act,set,shot,clock,axis,close}=await fixture({timer:timer()});
   await act('tlNew');await loc('#tl-cat').selectOption('c1');await loc('#tl-label').fill('学习');
   await set('start','08:50');await set('end','08:55');await act('tlSave');
   await loc('#j-error').getByText(/上课.*08:47.*08:59/).waitFor();
   assert.equal(await loc('#tl-label').inputValue(),'学习');assert.equal(await loc('#tl-start').inputValue(),'08:50');
   await shot('after-conflict');
   await act('jClose');await p.reload();await axis();
   assert.equal(await loc('.tl-block.tl').count(),0);
   await clock('09:02:00');await act('tlStop');await loc('.tl-block.tl').waitFor();
   await p.reload();await axis();assert.equal(await loc('.tl-block.tl').count(),1);
   assert.equal(await loc('.tl-block.tl').evaluate(el=>el.style.height),'18.75px');
   assert.match(await loc('#tl-summary').innerText(),/上课.*15 分钟/);
   await close();console.log('rejected 08:50–08:55 without closing; 09:02 stopped once');
  }
  {
   const {p,loc,clock,close,axis,act,shot,resume,see}=await fixture({timer:timer('23:55:00')},'23:59:00');
   const current='.week-page:not([inert]) [aria-current=date]';
   const check=async()=>{
    await loc(current+'[data-key="'+next+'"]').waitFor();
    assert.equal(await loc('#day-number').innerText(),'12月18日');
    assert.match(await loc('.tl-elapsed').innerText(),/本次共 12 分钟/);
    assert.match(await loc('.tl-progress').innerText(),/今天已计 7 分钟/);
    assert.equal(await loc('.tl-live').evaluate(el=>el.style.height),'8.75px');
    assert.equal(await loc('.tl-now-line').evaluate(el=>el.style.top),'8.75px');
    assert(await loc('.week-page:not([inert]) [data-key="2026-12-19"]').isDisabled());
   };
   await clock('00:07:00',next);await check();
   await p.reload();await axis();await check();
   await loc('#workspace').evaluate(el=>el.scrollTop=0);await shot('after-midnight');
   await see(0);await shot('after-today');
   await p.goto(app.origin+'/#tl?date='+date);await loc('.tl-progress').getByText('已跨日继续').waitFor();
   assert.match(await loc('.tl-progress').innerText(),/当日计入 5 分钟/);
   assert.doesNotMatch(await loc('#tl-summary').innerText(),/进行中/);
   assert.equal(await loc('.tl-now-line').count(),0);await see(1375);await shot('after-yesterday');
   await resume();assert.equal(await loc('.tl-live').evaluate(el=>el.style.height),'6.25px');
   await act('tlStop');await loc('.tl-live').waitFor({state:'detached'});
   for(const [d,minutes] of [[date,5],[next,7]]){
    await p.goto(app.origin+'/#tl?date='+d);await p.reload();await axis();
    assert.equal(await loc('.tl-block.tl').count(),1);
    assert.equal(await loc('.tl-block.tl').evaluate(el=>parseFloat(el.style.height)),minutes*1.25);
   }
   await clock('03:59:59',next);await resume();
   assert(await loc('.week-page:not([inert]) [data-key="2026-12-19"]').isDisabled());
   await p.goto(app.origin+'/#plan');await loc('#plan-date').waitFor();
   assert.equal(await loc('#plan-date').evaluate(el=>el.value),date);
   await p.goto(app.origin+'/#tl');await axis();await clock('04:00:00',next);await resume();
   assert.equal(await loc(current).getAttribute('data-key'),next);
   assert(await loc('.week-page:not([inert]) [data-key="2026-12-19"]').isEnabled());
   await close();console.log('Shanghai 23:55–00:07 live, reload, yesterday, stop, 04:00 boundary passed');
  }
  {
   const {p,loc,clock,close,axis,resume}=await fixture({timer:timer('23:55:00')},'23:59:00');
   await p.goto(app.origin+'/#tl?date='+date);await axis();await clock('00:07:00',next);await resume();
   assert.equal(await loc('#day-number').innerText(),'12月17日');
   assert.equal(await loc('.week-page:not([inert]) [aria-current=date]').getAttribute('data-key'),next);
   assert.equal(await loc('.tl-now-line').count(),0);await close();
   console.log('explicit selection preserved on midnight resume');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
