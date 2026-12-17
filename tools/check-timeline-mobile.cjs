// Real release files with an isolated, synthetic admin for the chat link.
const {server,browser,viewport,watch,assert,path}=require('./release-fixture.cjs');
const date='2026-12-17';
function sample(){
 const plan=[
  ['a','08:35','10:15','掌握bp网络'],
  ['b','10:15','10:20','休息看看书'],
  ['c','10:20','10:25','学习simulate仿真'],
  ['d','10:25','10:35','梳理笔记'],
  ['e','10:35','11:05','回顾今天的反向传播推导和调参步骤并整理需要复查的部分'],
  ['f','11:05','13:05','实验整理'],
  ['g','11:15','12:05','学习simulate仿真'],
  ['h','13:05','14:15','SimulationExperimentsWithVeryLongContinuousNamesAndNoSpaces']
 ].map(([id,start,end,label])=>({id,start,end,label,cat:id==='b'?'c6':'c1',src:id==='a'?{type:'chat',chatId:'demo'}:'manual'}));
 return {days:{[date]:{date,plan,preds:[],caps:[]},'2026-12-16':{date:'2026-12-16',caps:[{id:'cap',fact:'读书',at:'08:00'}],preds:[]}},
   meta:{'chat:demo':{id:'demo',title:'学习安排',messages:[],cards:{},created:date,updated:date}}};
}
async function run(){
 const app=await server(),b=await browser(),errors=[];
 try{
  for(const [width,height] of [[390,844],[320,568],[360,740]]){
   const context=await b.newContext({...viewport(width,height),colorScheme:width===360?'dark':'light',serviceWorkers:'block'});
   const p=await context.newPage();watch(p,errors);p.setDefaultTimeout(4000);
   p.on('pageerror',e=>console.log(e.message));
   await context.route('**/api/auth/me',route=>route.fulfill({json:{user:{id:'synthetic',role:'admin',username:'synthetic'}}}));
   await context.route('**/api/claude/access',r=>r.fulfill({json:{allowed:true,accountId:'synthetic'}}));
   await p.addInitScript(seed=>{
    if(!localStorage.getItem('zwgcb-v20-data-v1:synthetic'))localStorage.setItem('zwgcb-v20-data-v1:synthetic',JSON.stringify(seed));
   },sample());
   await p.clock.setFixedTime(new Date(date+'T08:59:00+08:00'));
   const one=s=>p.locator(s).first(),click=s=>one(s).click(),shot=name=>process.env.QA_OUTPUT&&p.screenshot({path:path.join(process.env.QA_OUTPUT,width+'-'+name+'.png'),animations:'disabled'});
   await p.goto(app.origin+'/#tl');await one('[data-row=a]').waitFor();
   if(width===320)await p.addStyleTag({content:'html{font-size:125%!important}'});
   const see=minute=>one('.tl-chart').evaluate((chart,m)=>{
    const sc=document.querySelector('#workspace');
    sc.scrollTop+=chart.getBoundingClientRect().top-sc.getBoundingClientRect().top+1.25*m-150;
   },minute);
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   for(const [minute,name] of [[0,'zero'],[665,'noon'],[1365,'end']]){
    await see(minute);await shot(name);
    if(name!=='noon'){
     const tick=one('.tl-axis time:'+(minute?'last-of-type':'first-of-type'));
     const r=await tick.boundingBox(),head=await one('.tl-columns').boundingBox(),nav=await one('.tabs').boundingBox();
     assert(r.y>=head.y+head.height&&r.y+r.height<=nav.y,JSON.stringify({r,head,nav}));
    }
   }
   await see(665);
   await shot('cards');
   const geometry=await p.locator('.tl-block').evaluateAll(nodes=>nodes.map(el=>{
    const rect=el.getBoundingClientRect(),body=el.firstElementChild;
    return [el.dataset.row,rect.width,rect.height,body.scrollHeight,body.scrollWidth,el.className];
   }));
   console.log(width,geometry);
   for(const [id,w,h,bh,bw] of geometry){assert(bh<=h+1,id+' height');assert(bw<=w+1,id+' width')}
   assert.equal(geometry[1][2],6.25);assert.equal(geometry[1][1],geometry[2][1]);assert.equal(geometry[1][1],geometry[0][1]);
   assert(Math.abs(geometry[5][1]*2-geometry[0][1])<1);
   const details=async row=>{
    assert.equal(await one('#journal-dialog h2').textContent(),row.label);
    assert.match(await one('#journal-dialog p').innerText(),new RegExp(row.start+'–'+row.end));
    await click('#journal-dialog [data-act=jClose]');
   };
   for(const row of sample().days[date].plan){
    const block=p.locator('.tl-chart .tl-block.plan[data-row="'+row.id+'"]');
    if(['b','c','d'].includes(row.id)){
     await click('.tl-axis .tl-near[data-hour="10"]');
     await click('#journal-dialog .tl-entry [data-id="'+row.id+'"].tl-row-main');
    }else{
     const title=block.getByRole('button',{name:row.label+' '+row.start+'–'+row.end,exact:true});
     assert(await title.isVisible(),'missing in-block title '+row.id);
     assert.equal(await title.innerText(),row.label);
     await title.click();
     await details(row);
     if(!['f','g'].includes(row.id))continue;
     await title.press('Enter');await details(row);
     await see(665);
     const r=await block.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height*.7);
    }
    await details(row);
    assert.equal(await p.locator('.tl-live').count(),0);
   }
   await click('.tl-block.plan[data-row=a] .tl-row-main');
   await click('#journal-dialog .tl-chat');await p.waitForURL('**/#chat?id=demo');
   assert.equal(await p.locator('#journal-dialog[open]').count(),0);
   await p.goto(app.origin+'/#tl');await one('[data-row=a]').waitFor();
   await see(600);await shot('short');
   await click('.tl-near[data-hour="10"]');await shot('short-list');
   await click('#journal-dialog .tl-entry [data-act=tlFromPlan][data-id=c]');
   await one('.tl-live').waitFor();assert.match(await one('.tl-progress').innerText(),/学习simulate仿真/);
   assert.equal(await p.locator('#journal-dialog[open]').count(),0);
   console.log(width,'cards, links, actions passed');
   await one('#workspace').evaluate(el=>el.scrollTop=0);
   const center='.week-page:not([inert]) ',day=n=>center+'.week-day[data-key="2026-12-'+n+'"]';
   const verify=async(key,recorded,today)=>{
    await one(center+'.week-day.selected[data-key="'+key+'"]').waitFor();
    await p.waitForFunction(()=>!document.documentElement.classList.contains('day-transition'));
    await one(center+'.week-selection').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})))});
    const state=await one(center+'.week-day.selected').evaluate(el=>{
     const b=el.querySelector('b'),i=el.querySelector('i'),indicator=el.parentElement.querySelector('.week-selection');
     const a=b.getBoundingClientRect(),r=indicator.getBoundingClientRect();
     return {dx:Math.abs(r.x+r.width/2-a.x-a.width/2),dy:Math.abs(r.y-a.y),
      dot:getComputedStyle(i).backgroundColor!=='rgba(0, 0, 0, 0)',gap:i.getBoundingClientRect().top-a.bottom,
      current:el.getAttribute('aria-current'),pressed:el.getAttribute('aria-pressed'),outline:getComputedStyle(b).outlineStyle};
    });
    assert(state.dx<1&&state.dy<1&&state.gap>=3,JSON.stringify(state));
    assert.equal(state.dot,recorded);assert.equal(state.current,today?'date':null);assert.equal(state.pressed,'true');assert.equal(state.outline,'none');
   };
   await verify(date,false,true);
   await shot('week-empty');
   assert(await one(day(18)).isEnabled());assert(await one(day(19)).isDisabled());
   await click(day(16));await verify('2026-12-16',true,false);await shot('week-other');
   assert.equal(await one(day(17)+' b').evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
   await one(day(18)).focus();await p.keyboard.press('Enter');await verify('2026-12-18',false,false);
   assert.equal(await p.locator('[data-act=tlGap]').count(),0);
   await click(day(17));await verify(date,false,true);
   const touch=await context.newCDPSession(p),rect=await one('#week-scroller').boundingBox();
   const swipe=async dir=>{
    for(let i=0;i<=10;i++){
     const x=rect.x+rect.width*(.5+dir*(i-5)*.08),y=rect.y+rect.height/2;
     await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y}]});
    }
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   };
   await swipe(1);await verify('2026-12-10',false,false);await shot('week-swipe');
   await swipe(-1);await verify(date,false,true);
   // Same date, fresh account with a capture. A plan alone above has no dot.
   await context.route('**/api/auth/me',route=>route.fulfill({json:{user:{id:'recorded',role:'admin',username:'recorded'}}}));
   await context.route('**/api/claude/access',r=>r.fulfill({json:{allowed:true,accountId:'recorded'}}));
   const withCapture=sample();withCapture.days[date].caps=[{id:'note',fact:'学习',at:'08:00'}];
   await p.evaluate(seed=>localStorage.setItem('zwgcb-v20-data-v1:recorded',JSON.stringify(seed)),withCapture);
   await p.reload();await one('[data-row=a]').waitFor();await verify(date,true,true);await shot('week-recorded');
   console.log(width,'week including touch and keyboard passed');
   await context.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
