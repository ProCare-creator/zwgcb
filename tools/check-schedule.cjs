// Run after both builds, with PLAYWRIGHT_PATH, CHROME_PATH and optional QA_OUTPUT.
const {server,browser,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
const out=process.env.QA_OUTPUT,date='2026-12-17';
async function run(){
 const app=await server(),b=await browser(),errors=[];
 try{
  for(const [width,height] of [[390,844],[320,568],[360,740],[430,932]]){
   const context=await b.newContext({...viewport(width,height),colorScheme:width===360?'dark':'light',reducedMotion:'reduce',serviceWorkers:width===390?'allow':'block'});
   const p=await context.newPage();watch(p,errors);p.setDefaultTimeout(4500);
   p.on('pageerror',e=>console.error(e.message));
   const clock=(at,day=date)=>p.clock.setFixedTime(new Date(day+'T'+at+'+08:00'));
   const one=s=>p.locator(s).first(),click=s=>one(s).click(),value=s=>one(s).evaluate(el=>el.value);
   const act=a=>click('[data-act="'+a+'"]:visible'),pick=a=>click('[data-pick='+a+']');
   const shot=async name=>{
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    if(out)await p.screenshot({path:path.join(out,width+'-'+name+'.png'),animations:'disabled'});
   };
   const go=async hash=>{await p.goto(app.origin+'/#'+hash);await one('#view[data-view="'+hash.split('?')[0]+'"]').waitFor()};
   const enter=async time=>{
    await pick('mode');
    for(const [i,n] of time.split(':').entries())await p.locator('#schedule-picker input').nth(i).fill(n);
   };
   const setTime=async (s,time)=>{await click(s);await enter(time);await pick('ok');assert.equal(await value(s),time)};
   await clock('08:47:00');
   await go('plan');
   if(width===320)await p.addStyleTag({content:'html{font-size:125%!important}'});
   const day=k=>click('[data-date="'+k+'"][data-pick=day]');
   const selected=()=>one('[data-pick=day][aria-pressed=true]').getAttribute('data-date');
   const outside=async()=>{
    const box=await one('#schedule-picker').boundingBox();
    assert(box.y>4);
    await p.touchscreen.tap(10,Math.floor(box.y/2));
    await p.waitForSelector('#schedule-picker',{state:'detached'});
   };
   const dial=one('.pick-dial'),pair=()=>p.locator('.pick-pair button').allTextContents();
   const measure=async()=>{
    const r=await dial.boundingBox(),footer=await one('#schedule-picker footer').boundingBox();
    assert(Math.abs(r.width-r.height)<1&&r.x>=0&&r.x+r.width<=width&&r.y>0&&r.y+r.height<=footer.y&&footer.y+footer.height<=height+.1);
    const buttons=await dial.locator('button').evaluateAll(els=>els.map(el=>{
     const {x,y,width,height}=el.getBoundingClientRect();
     return {x:x+width/2,y:y+height/2,r:width/2,hit:document.elementFromPoint(x+width/2,y+height/2)===el};
    }));
    for(const [i,b] of buttons.entries()){
     assert(b.hit&&Math.hypot(b.x-r.x-r.width/2,b.y-r.y-r.height/2)+b.r<=r.width/2+1);
     for(const a of buttons.slice(0,i))assert(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r-1);
    }
    return buttons.length;
   };
   const coord=async(n,hour=false)=>{
    const b=await dial.boundingBox(),angle=n*Math.PI/(hour?6:30),r=hour&&(!n||n>12) ? .255 : .41;
    return {x:b.x+b.width*(.5+r*Math.sin(angle)),y:b.y+b.height*(.5-r*Math.cos(angle))};
   };
   const tap=async(n,hour=false)=>{const {x,y}=await coord(n,hour);await p.touchscreen.tap(x,y)};
   const cdp=await context.newCDPSession(p);
   const touch=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
   const drag=async(hour,n)=>{
    await touch('touchStart',await coord(3,hour));
    await touch('touchMove',await coord(n,hour));
    await p.waitForFunction(([i,v])=>document.querySelectorAll('.pick-pair button')[i].textContent===v,[hour?0:1,String(n).padStart(2,'0')]);
    await touch('touchEnd');
   };
   await click('#plan-date');await day('2026-12-18');await outside();
   assert.equal(await value('#plan-date'),date);
   assert(await one('#plan-date').evaluate(el=>document.activeElement===el));
   await click('#plan-date');await day('2026-12-18');await pick('cancel');
   assert.equal(await value('#plan-date'),date);
   await click('#plan-date');await pick('next');await day('2027-01-01');await p.keyboard.press('Escape');
   assert.equal(await value('#plan-date'),date);
   for(const n of [16,17,18,20,31]){
    const k='2026-12-'+n;
    await click('#plan-date');await day(k);
    if(n===17)await shot('december');
    await pick('ok');assert.equal(await value('#plan-date'),k);
    await click('#plan-date');assert.equal(await selected(),k);await pick('cancel');
   }
   await click('#plan-date');
   for(let i=0;i<4;i++)await pick('prev');
   await day('2026-08-31');await shot('august');
   assert.equal(await p.locator('[data-pick=day]').count(),31);
   await pick('ok');await click('#plan-date');assert.equal(await selected(),'2026-08-31');
   if(width===390){
    for(let i=0;i<30;i++)await pick('prev');
    await day('2024-02-29');await pick('ok');assert.equal(await value('#plan-date'),'2024-02-29');
   }else await pick('cancel');
   await click('[data-do=today]');
   const start='#plan-form [name=start]',end='#plan-form [name=end]';
   await one('#plan-form [name=title]').fill('掌握bp网络');
   await click('[data-do=timing]');
   await p.evaluate(()=>{window.changes=0;document.addEventListener('change',e=>{if(e.target.name==='start')window.changes++})});
   await click(start);await click('[aria-label="08 时"]');await click('[aria-label="05 分"]');
   await shot('choose');await pick('mode');await shot('manual');
   if(width===320){
    await p.setViewportSize({width,height:275});
    await p.locator('#schedule-picker input').last().focus();
    await shot('keyboard');
    for(const selector of ['#schedule-picker input:last-child','[data-pick=ok]']){
     const rect=await one(selector).boundingBox();
     assert(rect.y>=0&&rect.y+rect.height<=275);
    }
    await p.setViewportSize({width,height});
   }
   assert.deepEqual(await p.locator('#schedule-picker input').evaluateAll(els=>els.map(e=>e.value)),['08','05']);
   await pick('mode');await pick('ok');assert.equal(await value(start),'08:05');assert.equal(await p.evaluate(()=>window.changes),1);
   await click(start);
   assert.equal(await measure(),24);
   await shot('hours');
   await drag(true,17);assert.equal(await measure(),12);
   await drag(false,37);assert.deepEqual(await pair(),['17','37']);
   await shot('minutes');
   await pick('mode');assert.deepEqual(await p.locator('#schedule-picker input').evaluateAll(els=>els.map(e=>e.value)),['17','37']);
   await pick('mode');assert.deepEqual(await pair(),['17','37']);
   await click('[aria-label="调整小时"]');assert.equal(await measure(),24);
   await touch('touchStart',await coord(12,true));await touch('touchMove',{x:50,y:4});await touch('touchEnd');
   assert(await dial.isVisible());
   await outside();assert.equal(await value(start),'08:05');
   await click(start);await enter('12:19');await outside();
   await click(start);await pick('clear');await outside();
   assert.equal(await value(start),'08:05');assert.equal(await p.evaluate(()=>window.changes),1);
   await click(start);
   for(let h=0;h<24;h++){
    await tap(h,true);
    assert.equal((await pair())[0],String(h).padStart(2,'0'));
    assert(await one('.pick-dial.minutes').isVisible());
    if(h!==23)await click('[aria-label="调整小时"]');
   }
   for(let m=0;m<60;m++){
    await tap(m);
    assert.equal((await pair())[1],String(m).padStart(2,'0'));
   }
   await pick('cancel');
   for(const t of ['00:00','12:00','12:19','17:37','23:59']){
    await click(start);await tap(+t.slice(0,2),true);await tap(+t.slice(3));
    assert.equal((await pair()).join(':'),t);await pick('ok');assert.equal(await value(start),t);
   }
   await setTime(start,'08:05');
   console.log(width,'24 hours, 60 minutes, touch drag, masking and geometry passed');
   await click(start);await one('[aria-label="08 时"]').press('ArrowDown');
   await click('[aria-label="调整分钟"]');
   await one('[aria-label="05 分"]').press('End');
   assert.deepEqual(await p.locator('.pick-pair button').allTextContents(),['09','59']);
   await pick('cancel');
   await click(start);await enter('24:61');assert(await one('[data-pick=ok]').isDisabled());
   await p.locator('#schedule-picker input').first().fill('1');await pick('mode');
   assert(await one('[data-pick=ok]').isDisabled());await pick('cancel');
   await click(start);await pick('clear');await pick('cancel');assert.equal(await value(start),'08:05');
   await click(start);await pick('clear');await pick('ok');assert.equal(await value(start),'');
   for(const t of ['00:00','12:00','17:37','23:59','08:35'])await setTime(start,t);
   await setTime(end,'10:15');
   await click('#plan-form [type=submit]');await one('.leaf-task').waitFor();
   await go('tl');await act('tlNewPlan');await one('#tl-label').fill('午夜测试');
   await one('#tl-cat').selectOption({index:1});const cat=await value('#tl-cat');
   const before=await value('#tl-start');
   const position=()=>p.evaluate(()=>['workspace','journal-dialog'].map(id=>document.getElementById(id).scrollTop));
   const parked=await position();
   await click('#tl-start');await drag(true,17);await drag(false,37);await outside();
   assert.deepEqual(await position(),parked);
   assert.equal(await value('#tl-start'),before);assert.equal(await value('#tl-label'),'午夜测试');
   assert.equal(await value('#tl-cat'),cat);assert.equal(await p.evaluate(()=>document.activeElement.id),'tl-start');
   await click('#tl-start');await enter('08:05');await p.goBack();
   assert.equal(await value('#tl-label'),'午夜测试');assert.equal(await value('#tl-cat'),cat);
   assert.equal(await p.evaluate(()=>document.activeElement.id),'tl-start');
   await setTime('#tl-start','23:55');await setTime('#tl-end','23:55');
   await click('[data-field=end][data-delta="5"]');assert.equal(await value('#tl-end'),'00:00');
   await act('tlSave');await one('#journal-dialog').waitFor({state:'hidden'});
   await p.reload();await one('.tl-block.plan').waitFor();
   await click('.tl-near[data-hour="23"]');
   await click('#journal-dialog .tl-entry .tl-row-main');
   await act('tlEdit');
   assert.equal(await value('#tl-end'),'00:00');assert.equal(await value('#tl-start'),'23:55');
   await act('tlDelete');await one('#journal-dialog').waitFor({state:'hidden'});
   console.log(width,'picker checks passed');
   await act('tlFromPlan');
   await one('.tl-live').waitFor();
   assert.match(await one('.tl-progress').innerText(),/掌握bp网络/);
   await clock('08:59:00');
   await one('.tl-progress').getByText('已持续 12 分钟',{exact:true}).waitFor();
   await p.reload();await one('.tl-live').waitFor();
   assert.equal(await one('.tl-live').evaluate(el=>el.style.height),'15px');
   assert.equal(await one('.tl-live').evaluate(el=>parseFloat(el.style.top)),527*1.25);
   assert.equal(await one('.tl-state:visible').innerText(),'计时中');
   const ranges=()=>p.locator('.tl-chart .tl-gap').evaluateAll(els=>els.map(el=>[el.dataset.start,el.dataset.end]));
   const coverage=async end=>{
    const sorted=(await ranges()).sort(([a],[b])=>a.localeCompare(b));
    let cursor='00:00';
    for(const [a,b] of sorted){assert.equal(a,cursor);assert(b>a&&b<=end);cursor=b}
    assert.equal(cursor,end);
   };
   await coverage('08:47');
   await shot('live');
   const tapAt=async minute=>{
    const box=await one('.tl-actual').boundingBox();
    await p.touchscreen.tap(box.x+box.width/2,box.y+minute*1.25);
   };
   await tapAt(530);assert.equal(await p.locator('#journal-dialog[open]').count(),0);
   await tapAt(520);
   assert.equal(await value('#tl-start'),'08:35');assert.equal(await value('#tl-end'),'08:47');
   await one('#tl-label').fill('准备');await act('tlSave');
   await one('.tl-block.tl').waitFor();await coverage('08:35');
   await click('.tl-near[data-hour="8"]');await click('#journal-dialog .tl-row-main');
   await setTime('#tl-end','08:48');await act('tlSave');
   await one('#j-error').getByText(/重叠/).waitFor();assert.equal(await value('#tl-label'),'准备');
   await act('jClose');await act('tlNew');
   await one('#tl-label').fill('未保存');await clock('09:02:00');
   await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   assert.equal(await value('#tl-label'),'未保存');await act('jClose');await act('tlStop');
   await one('.tl-live').waitFor({state:'detached'});
   await p.reload();await one('.tl-block.tl').waitFor();
   assert.equal(await p.locator('.tl-block.tl').count(),2);
   assert.equal(await p.locator('.tl-block.tl .tl-row-main[aria-label*="08:47–09:02"]').count(),1);
   assert.match(await one('#tl-summary').innerText(),/实际做了 15 分钟/);
   assert.equal(await p.locator('.tl-live').count(),0);
   console.log(width,'live + stop + reload passed');
   if(width===390){
    await go('plan');
    const cases=[[16,'00:00'],[17,'08:05'],[18,'12:00'],[20,'17:37'],[31,'23:59']];
    for(const [n,t] of cases){
     await click('#plan-date');await day('2026-12-'+n);await pick('ok');
     if(await one('[data-do=new]').isVisible())await click('[data-do=new]');
     await one('#plan-form [name=title]').fill('日期测试'+n);
     await click('[data-do=timing]');await setTime(start,t);await setTime(end,t==='23:59'?'00:00':'18:00');
     await click('#plan-form [type=submit]');await p.getByText('日期测试'+n,{exact:true}).first().waitFor();
    }
    await p.reload();
    for(const [n,t] of cases){
     await click('#plan-date');await day('2026-12-'+n);await pick('ok');
     await p.getByText('日期测试'+n,{exact:true}).first().click();
     assert.equal(await value(start),t);
     assert.equal(await value(end),t==='23:59'?'00:00':'18:00');
    }
    console.log('five stored dates and times reopened after reload');
    await p.waitForFunction(()=>navigator.serviceWorker.controller);
    const shell=await p.evaluate(async()=>{
     const cache=await caches.open((await caches.keys()).find(name=>name.startsWith('zwgcb-shell-')));
     return (await cache.keys()).map(req=>new URL(req.url).pathname);
    });
    assert.equal(shell.filter(k=>!k.endsWith('512.png')).length,11);
    for(const asset of ['/journal.js','/today.css','/icons/galaxy-welcome.webp'])assert(shell.includes(asset));
    await context.setOffline(true);
    const response=await p.reload();
    assert(response.fromServiceWorker());
    await click('#plan-date');await day('2026-12-31');await pick('ok');
    await p.getByText('日期测试31',{exact:true}).first().click();await click(start);
    assert.deepEqual(await p.locator('.pick-pair button').allTextContents(),['23','59']);
    await pick('cancel');await context.setOffline(false);
    console.log('11 required offline assets and offline date/time editors passed');
   }
   await context.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
