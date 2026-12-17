// Local build, isolated Shanghai clocks. QA_OUTPUT optionally captures the comparison.
const {server,browser,viewport,watch,assert,path}=require('./release-fixture.cjs');
const day='2026-12-17',next='2026-12-18',name='复习笔记';
const row=(id,label)=>({id,label,start:'08:47',end:'09:47',cat:'c1',src:'manual'});
async function run(){
 const app=await server(),b=await browser(),errors=[];
 async function scenario(title,fn,{width=390,alternate=false,seed={},time='08:59'}={}){
  const context=await b.newContext({...viewport(width,width===320?568:width===360?740:844),
   serviceWorkers:'block',reducedMotion:'reduce',colorScheme:(width===360)!==alternate?'dark':'light'});
  try{
   const p=await context.newPage();watch(p,errors);p.setDefaultTimeout(5000);
   const clock=(t,d=day)=>p.clock.setFixedTime(new Date(d+'T'+t+':00+08:00'));
   await clock(time);
   await p.addInitScript(data=>{
    const key='zwgcb-v20-data-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data));
   },{days:{[day]:{date:day,preds:[],caps:[],...seed}},meta:{}});
   const loc=s=>p.locator(s),click=s=>loc(s).first().click(),act=a=>click('[data-act='+a+']:visible');
   const shot=async id=>{
    if(process.env.QA_OUTPUT)await p.screenshot({path:path.join(process.env.QA_OUTPUT,(process.env.QA_PREFIX||'after')+'-'+id+'.png'),animations:'disabled'});
   };
   const go=async(d,refresh=false)=>{
    await p.goto(app.origin+'/#tl'+(d?'?date='+d:''));
    if(refresh)await p.reload();
    await loc('.tl-chart').waitFor();
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
   };
   const set=async(k,t,plan=false)=>{
    const s=plan?'#plan-form [name='+k+']':'#tl-'+k;
    await click(s);await click('[data-pick=mode]');
    for(const [i,v] of t.split(':').entries())await loc('#schedule-picker input').nth(i).fill(v);
    await click('[data-pick=ok]');assert.equal(await loc(s).inputValue(),t);
   };
   const closed=()=>loc('#journal-dialog').waitFor({state:'hidden'});
   const resume=()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await go();
   if((width===320)!==alternate)await p.addStyleTag({content:'html{font-size:125%!important}'});
   await fn({p,clock,loc,click,act,shot,go,set,closed,resume});
   console.log('PASS',title);
  }catch(e){console.error('FAIL',title,e.message);errors.push(title)}
  finally{await context.close()}
 }
 try{
  await scenario('independent backfill',async({p,loc,click,act,shot,set,closed,go,clock,resume})=>{
   await act('tlNew');await shot('default');
   const values=()=>Promise.all(['start','end'].map(k=>loc('#tl-'+k).inputValue()));
   const initial=await values();console.log('initial',initial);
   await loc('#tl-label').fill('学习');
   for(const start of ['08:59','08:50']){
    const end=start==='08:59'?'09:29':'09:05';
    await set('start',start);await set('end',end);await act('tlSave');
    await p.waitForFunction(()=>!document.querySelector('#journal-dialog').open||document.querySelector('#j-error')?.textContent);
    if(!await loc('#journal-dialog').isVisible()){
     await p.reload();await loc('.tl-block.tl').waitFor();
     await loc('#tl-summary').scrollIntoViewIfNeeded();await shot('future');
     assert.fail('future persisted '+await loc('#tl-summary').innerText());
    }
    await shot('future');assert.match(await loc('#j-error').innerText(),/未来|当前/);
    assert.deepEqual(await values(),[start,end]);assert.equal(await loc('#tl-label').inputValue(),'学习');
   }
   assert.deepEqual(initial,['08:29','08:59']);
   await go(day,true);assert.equal(await loc('.tl-block.tl').count(),0);
   await act('tlNew');await set('start','08:35');await act('tlSave');await closed();
   await go(day,true);assert.equal(await loc('.tl-block.tl').count(),1);
   await click('.tl-near[data-hour="8"]');await click('#journal-dialog .tl-entry .tl-row-main');
   await set('end','09:01');await act('tlSave');
   assert.match(await loc('#j-error').innerText(),/未来|当前/);
   await act('jClose');await act('tlStart');await loc('.tl-live').waitFor();
   await clock('09:12');await resume();await act('tlStop');await go(day,true);
   assert.equal(await loc('.tl-block.tl').count(),2);
   assert.match(await loc('#tl-summary').innerText(),/37 分钟/);
  });
  await scenario('gap spanning midnight',async({loc,clock,go,click,act,set,closed})=>{
   await clock('00:07',next);await go(day,true);
   await click('.tl-gap[data-start="00:00"]');await set('start','23:55');await set('end','00:08');
   await act('tlSave');assert.match(await loc('#j-error').innerText(),/未来|当前/);
   for(const d of [next,day]){await go(d,true);assert.equal(await loc('.tl-block.tl').count(),0)}
   await act('tlNew');await set('start','23:55');await set('end','00:07');await act('tlSave');await closed();
   for(const [d,n] of [[day,5],[next,7]]){
    await go(d,true);assert.equal((await loc('.tl-block.tl').boundingBox()).height,n*1.25);
   }
  });
  await scenario('tomorrow',async({loc,act,go,closed})=>{
   await go(next);assert.equal(await loc('[data-act=tlNew]:visible:enabled').count(),0);
   await act('tlNewPlan');await act('tlSave');await closed();await go(next,true);
   assert.equal(await loc('.tl-block.plan').count(),1);
  });
  for(const linked of [false,true])await scenario(linked?'planning task':'standalone split',async({p,clock,loc,click,act,shot,go,set,closed,resume})=>{
   if(linked){
    await p.goto(app.origin+'/#plan');await loc('#plan-form [name=title]').fill(name);
    await click('[data-do=timing]');
   }else{
    await act('tlNewPlan');await loc('#tl-label').fill(name);await loc('#tl-cat').selectOption('c1');
   }
   await set('start','23:55',linked);await set('end','00:35',linked);
   if(linked){await click('#plan-form [type=submit]');await loc('.leaf-task').waitFor();await go()}
   else{await act('tlSave');await closed()}
   await click('.tl-near[data-hour="23"]');await click('#journal-dialog .tl-entry .tl-row-main');
   await click('#journal-dialog [data-act=tlFromPlan]');await loc('.tl-live').waitFor();
   await clock('00:07',next);await resume();await loc('.tl-progress').getByText(/今天已计/).waitFor();
   const states=[];
   for(const refresh of [false,true]){
    if(refresh)await go(next,true);
    const card=loc('.tl-block.plan');
    states.push(await card.innerText());
    if(!linked&&refresh)await shot('running');
    await click('.tl-block.plan .tl-row-main');
    states.push(await loc('#journal-dialog').innerText());await act('jClose');
   }
   const summaries=[];
   for(const live of [true,false]){
    if(!live){await act('tlStop');await loc('.tl-live').waitFor({state:'hidden'})}
    for(const [d,n] of [[day,5],[next,7]]){
     await go(d,true);
     const summary=await loc('#tl-summary').innerText();summaries.push({d,n,summary,live});
     if(!live){
      await loc('#tl-summary').scrollIntoViewIfNeeded();if(!linked)await shot('summary-'+n);
      assert.equal(await loc('.tl-block.tl').count(),1);
      assert.equal((await loc('.tl-block.tl').boundingBox()).height,n*1.25);
     }
    }
   }
   console.log(states[0],summaries.map(x=>x.summary.split('\n').find(s=>s.includes('实际做了'))));
   for(const state of states){assert.match(state,/计时中/);assert.doesNotMatch(state,/开始/)}
   for(const {n,summary,live} of summaries){
    assert.ok(summary.includes(' · '+n+' 分钟'));
    assert.ok(summary.includes(name+' → 实际做了 '+n+' 分钟'));
    assert.ok(summary.includes('按计划完成 '+n+' 分钟'));
    assert.equal(summary.includes('计时中'),live);
   }
  },{time:'23:55'});
  for(const width of [320,360,390])for(const alternate of [false,true])for(const parallel of [false,true]){
   const plan=[row('a','复习笔记')];if(parallel)plan.push(row('b','实验整理'));
   // An existing anomalous actual must remain reachable for correction.
   const tl=parallel?[row('old','旧记录')]:[];
   await scenario('line '+width+(alternate?' alternate':'')+(parallel?' parallel':' single'),async({p,loc,shot,click,act,clock,resume})=>{
    await shot('line-'+width+(parallel?'-pair':'')+(alternate?'-alt':''));
    const line=loc('.tl-now-line'),chart=loc('.tl-chart');
    const y=async()=> (await chart.boundingBox()).y;
    const start=await y();
    assert.equal((await line.boundingBox()).y-start,539*1.25);
    assert.equal(await line.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
    // At the line height, hiding the indicator must not change a single
    // pixel inside a card. Its dot and the free column still have to change.
    const strip=async el=>{
     const {x,width}=await el.boundingBox(),{y}=await line.boundingBox();
     const clip={x:Math.ceil(x)+2,y:Math.floor(y)-2,width:Math.floor(width)-5,height:5};
     const snap=()=>p.screenshot({clip,animations:'disabled'});
     const visible=await snap();
     const hide=await p.addStyleTag({content:'.tl-now-line{visibility:hidden}'});
     const hidden=await snap();await hide.evaluate(el=>el.remove());
     return visible.equals(hidden);
    };
    for(const el of await loc('.tl-block').all())assert.ok(await strip(el),'line overlays card');
    if(!parallel)assert.ok(!await strip(loc('.tl-actual')),'missing line in free space');
    await clock('09:00');await resume();assert.equal(await y(),start);
    assert.equal((await line.boundingBox()).y-start,540*1.25);
    for(const r of plan){
     await click('.tl-block[data-row='+r.id+'] .tl-row-main');
     assert.equal(await loc('.tl-title').innerText(),r.label);await act('jClose');
    }
    if(parallel){
     await click('.tl-block.tl .tl-row-main');assert.equal(await loc('#tl-label').inputValue(),'旧记录');
    }else{
     if(await loc('.tl-block.plan .tl-inline').isVisible())await click('.tl-block.plan .tl-inline');
     else{await click('.tl-block.plan .tl-row-main');await click('#journal-dialog .tl-inline')}
     await loc('.tl-live').waitFor();
     assert.match(await loc('.tl-live').innerText(),/复习笔记/);
    }
    assert.equal(await loc('.tl-now-line').count(),1);
   },{width,alternate,seed:{plan,tl}});
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
