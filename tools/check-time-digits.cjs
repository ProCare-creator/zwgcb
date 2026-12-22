const {server,browser,viewport,watch,assert,path}=require('./release-fixture.cjs');
const date='2026-12-22';
const instant=t=>new Date(date+'T'+t+'+08:00');
const seed={days:{[date]:{date,preds:[],caps:[],plan:[{id:'example',cat:'c1',src:'manual',label:'上午',start:'08:30',end:'12:00'}]}},meta:{timer:{cat:'c0',startISO:instant('08:30:00').toISOString(),label:'上午（结束时间待确认）',zone:'Asia/Shanghai'}}};
async function run(){
 const app=await server(),b=await browser(),errors=[];
 try{
  for(const [width,height] of [[375,667],[320,568],[390,844],[430,932]]){
   const context=await b.newContext({...viewport(width,height),serviceWorkers:'block',reducedMotion:'reduce'});
   const p=await context.newPage();watch(p,errors);p.setDefaultTimeout(5500);
   await p.addInitScript(data=>localStorage.setItem('zwgcb-v20-data-v1',JSON.stringify(data)),seed);
   await p.clock.setFixedTime(instant('09:10:31'));
   const first=s=>p.locator(s).first();
   const verify=async(...selectors)=>{
    for(const s of selectors){
     const styles=await first(s).evaluate(el=>{
      const cs=getComputedStyle(el);return [cs.fontFamily,cs.fontVariantNumeric];
     });
     assert(styles[0].startsWith('system-ui')&&styles[1].includes('tabular-nums')&&styles[1].includes('lining-nums'),s+': '+styles);
    }
   };
   const snap=async name=>{
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    if(process.env.QA_OUTPUT)await p.screenshot({path:path.join(process.env.QA_OUTPUT,width+'-'+name+'.png'),animations:'disabled'});
   };
   await p.goto(app.origin+'/#home');
   await first('.action-page .tl-elapsed').waitFor();
   await first('#localDigits text').waitFor();
   await first('#river-digits text').waitFor({state:'attached'});
   await verify('#localDigits text','#river-digits text','.action-page .tl-elapsed');
   assert.equal(await first('.action-page .tl-elapsed').innerText(),'00:40:31');
   assert.equal(await first('#localDigits text').textContent(),'09:10');
   await snap('timer');
   const metrics=await p.evaluate(()=>{
    const timer=document.querySelector('.action-page .tl-elapsed'),face=document.querySelector('#localDigits'),stamp=document.querySelector('#localDate');
    const saved=timer.textContent,original=face.getAttribute('aria-label'),widths=[],clockWidths=[];
    for(let n=0;n<10;n++){
     timer.textContent='00:40:3'+n;
     widths.push(timer.getBoundingClientRect().width);
     StreamFace.paint(face,stamp,{realTime:'1'+n+':5'+n});
     const text=face.querySelector('text');
     clockWidths.push(text.getComputedTextLength());
     if(text.textContent!==face.getAttribute('aria-label'))throw Error('Incorrect clock');
    }
    timer.textContent=saved;StreamFace.paint(face,stamp,{realTime:original});
    return [new Set(widths).size,new Set(clockWidths).size,Math.max(...clockWidths),timer.scrollWidth-timer.clientWidth];
   });
   assert.deepEqual(metrics.slice(0,2),[1,1]);assert(metrics[2]<243&&metrics[3]<=1,JSON.stringify(metrics));
   await p.evaluate(()=>location.hash='tl');
   await first('.fx-tabs [data-flow=axis]').click();
   await first('.tl-axis time').waitFor();
   assert.equal(await p.locator('.tl-axis time').count(),25);
   await verify('.tl-axis time','.tl-body time','.tl-body small','.tl-progress small','.tl-spent','#tl-now .tl-elapsed');
   assert(await p.locator('.tl-axis time').evaluateAll(nodes=>nodes.every(e=>e.scrollWidth<=e.clientWidth+1)));
   await first('[data-row=example]').scrollIntoViewIfNeeded();
   await snap('timeline');
   await first('[data-act=tlNewPlan]').click();
   await verify('#tl-start','#tl-end');
   await first('#tl-start').click();
   await first('.pick-dial').waitFor();
   await verify('.pick-dial button','.pick-pair button','.pick-pair span');
   assert(await first('#schedule-picker').evaluate(el=>getComputedStyle(el).backgroundColor.startsWith('rgb(')));
   await snap('picker');
   await first('[data-pick=mode]').click();
   await verify('.pick-pair input');
   await first('.pick-pair input').fill('14');
   await p.locator('.pick-pair input').nth(1).fill('35');
   await first('[data-pick=ok]').click();
   assert.equal(await first('#tl-start').inputValue(),'14:35');
   await context.close();
   console.log('PASS',width,metrics);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
