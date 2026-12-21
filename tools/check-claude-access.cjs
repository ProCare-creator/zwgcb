'use strict';
const {server,browser,viewport,watch,assert,path,random}=require('./release-fixture.cjs');
const {model}=require('./claude-preview.cjs');
const code=random(),errors=[],out=process.env.QA_OUTPUT;
const shot=async(p,name)=>{if(out){await p.waitForTimeout(350);await p.screenshot({path:path.join(out,name+'.png'),scale:'css'})}};
const routes=['pred','review','hyps','design','more','records','chat','settings'];
const labels=['预测','复盘','假设','设计','回顾','我的记录','Claude','账号设置'];
const visible=(p,s)=>p.locator(s).first().waitFor();
async function nav(p,r){
 await p.click('#navOther');await visible(p,'#navList');
 assert.deepEqual(await p.locator('nav .in > * span').allTextContents(),['计划','时序','今天','随手记','更多']);
 assert.deepEqual(await p.locator('#navList a span').allTextContents(),labels);
 assert.deepEqual(await p.locator('#navList a').evaluateAll(a=>a.map(v=>v.hash.slice(1))),routes);
 assert.equal(await p.locator('#sync,.top-tools [href="#settings"]').count(),0);
 await p.click('#navList [data-r='+r+']');
 await p.waitForSelector('#navList',{state:'hidden'});
}
async function matrix(p,role,granted){
 for(const r of routes){
   await nav(p,r);
   if(r==='chat'&&!granted){await visible(p,'#claude-code');await p.click('#claude-cancel');continue}
   await visible(p,r==='chat'?'#view[data-view=chat] #chat-input':'#view[data-view='+r+']');
   if(r==='more')await visible(p,'#calendar-frame');
   if(r==='records')await visible(p,'#vault-pass');
   if(r==='review')await visible(p,'.journal-main');
 }
 console.log('PASS navigation',role);
}
async function redeem(p){
 await visible(p,'#claude-code');await p.fill('#claude-code',code);
 await p.evaluate(()=>{const f=document.querySelector('#claude-form');f.requestSubmit();f.requestSubmit()});
 await visible(p,'#chat-input');
}
async function send(p,q,stop=false){
 await p.fill('#chat-input',q);await p.click('[data-act=chatSend]');
 await visible(p,'[data-act=chatStop]');
 await p.waitForFunction(()=>[...document.querySelectorAll('.assistant')].at(-1)?.textContent.includes('可以'));
 if(stop)await p.click('[data-act=chatStop]');
 await visible(p,'[data-act=chatSend]');
}
async function accounts(p,app){
 const a=random(),b=random(),pw=random();
 const enter=async(page,name,pass,register)=>{
   const click=k=>page.click('[data-account='+k+']');
   await page.goto(app.origin+'/#settings');await click(register?'register':'login');
   if(register)await page.fill('#ac-invite',app.invite());
   await page.fill('#ac-user',name);await page.fill('#ac-pass',pass);
   if(register)await page.fill('#ac-confirm',pass);
   await click('submit');
   if(register){
     await visible(page,'#ac-receipt');if(name==='observer')app.promote();
     await page.check('#ac-ack');await click('ack');
   }
   await visible(page,'[data-account=logout]');
 };
 const logout=async()=>{
   await p.goto(app.origin+'/#settings');await p.click('[data-account=logout]');await p.click('[data-account=keep]');await visible(p,'[data-account=login]');
 };
 const history=async(page,expected)=>{
   await nav(page,'chat');await page.click('[data-act=chatList]');
   const list=await page.innerText('#chat-list-items');
   assert.equal(await page.locator('[data-act=chatOpen]').count(),expected?1:0);
   if(expected)assert(list.includes(expected));
   await page.click('[data-act=chatListClose]');await page.waitForTimeout(300);
 };
 const diagnostics=async expected=>{
   await p.goto(app.origin+'/#settings');await p.click('[data-claude=open]');
   await visible(p,'#claude-list');assert.equal(await p.locator('#claude-list .claude-row').count(),expected);
   await p.click('[data-claude=close]');
 };
 const another=await p.context().newPage();watch(another,errors);
 await another.goto(app.origin+'/#chat');await visible(another,'#chat-input');
 await enter(p,'alpha',a,true);
 await visible(another,'#claude-code');assert.equal(await another.locator('#chat-input').count(),0);await another.close();
 await matrix(p,'account before redemption',false);await diagnostics(0);
 await nav(p,'chat');await redeem(p);await send(p,'仅在甲设备的文字');
 await matrix(p,'granted account',true);await diagnostics(1);
 const second=await browser();
 try{
   const remote=await second.newPage(viewport());watch(remote,errors);
   await enter(remote,'alpha',a,false);await history(remote,null);
 }finally{await second.close()}
 await logout();await history(p,'访客测试');
 await enter(p,'beta',b,true);await diagnostics(0);await nav(p,'chat');await visible(p,'#claude-code');await p.click('#claude-cancel');
 await logout();await enter(p,'observer',pw,true);await visible(p,'[data-account=manage]');
 await matrix(p,'admin',true);await history(p,null);await logout();
 assert.equal(await p.locator('[data-account=manage]').count(),0);await history(p,'访客测试');
 await enter(p,'alpha',a,false);await diagnostics(1);await history(p,'仅在甲设备');await logout();
 console.log('PASS account switch, admin logout, two browser processes, multiple tabs, isolated history');
}
async function test(){
 const app=await server({code,model}),b=await browser();
 let p;
 try{
 for(const [width,height] of [[390,844],[360,720],[320,568]]){
   const c=await b.newContext({...viewport(width,height),serviceWorkers:'block'});
   p=await c.newPage();watch(p,errors);
   await p.goto(app.origin+'/#review');await visible(p,'.journal-main');
   if(width===390)await shot(p,'01-top');
   for(const theme of ['light','dark']){
     await p.evaluate(t=>{document.documentElement.dataset.theme=t;document.documentElement.style.fontSize=t==='dark'?'21px':''},theme);
     await p.click('#navOther');await visible(p,'#navList');
     const boxes=await p.locator('#navList a').evaluateAll(els=>els.map(a=>{
       const b=a.getBoundingClientRect();return [b.x,b.y,b.width,b.height,a.scrollWidth-a.clientWidth,b.right];
     }));
     assert.equal(new Set(boxes.map(b=>b[0])).size,2);assert.equal(new Set(boxes.map(b=>b[1])).size,4);
     assert(boxes.every(b=>b[4]<=1&&b[5]<=width&&b[0]>=0),JSON.stringify(boxes));
     const menu=await p.locator('#navList').evaluate(el=>{
       const css=getComputedStyle(el),a=el.querySelector('a');
       return [el.offsetWidth,css.padding,css.borderRadius,getComputedStyle(a).fontSize,
         [...el.querySelectorAll('a span')].every(span=>span.offsetHeight<=parseFloat(getComputedStyle(span).lineHeight)+1)];
     });
     if(theme==='light'){
       assert.deepEqual(menu,[230,'10px','17px','15px',true]);
       assert(boxes.every(b=>b[3]===52));
     }else assert(menu[0]>230&&menu[0]<=width-24&&menu[4],JSON.stringify(menu));
     await shot(p,width+'-'+theme+'-menu');await p.keyboard.press('Escape');
     assert.equal(await p.evaluate(()=>document.activeElement.id),'navOther');
     await nav(p,'chat');await visible(p,'#claude-code');await shot(p,width+'-'+theme+'-gate');
     await p.setViewportSize({width,height:280});await p.fill('#claude-code','invalid');await p.keyboard.press('Enter');
     await p.waitForFunction(()=>document.querySelector('#claude-error').textContent.includes('不正确'));
     await p.locator('#claude-ok').scrollIntoViewIfNeeded();await shot(p,width+'-'+theme+'-keyboard');
     await p.setViewportSize({width,height});await p.click('#claude-cancel');
   }
   if(width===390){
     await p.evaluate(()=>{document.documentElement.dataset.theme='light';document.documentElement.style.fontSize=''});
     await matrix(p,'guest',false);
     await p.click('[data-r=capture]');await p.fill('#f-fact','尚未发出的随手记');
     await p.click('#navOther');await p.click('#navOther');assert(await p.isHidden('#navList'));
     await p.click('#navOther');await p.mouse.click(24,215);assert(await p.isHidden('#navList'));
     await p.tap('#navOther');await p.tap('nav .in [data-r=tl]');
     assert(await p.isHidden('#navList'));assert.equal(new URL(p.url()).hash,'#capture');
     await p.tap('#navOther');await p.goBack();assert(await p.isHidden('#navList'));
     assert.equal(await p.evaluate(()=>document.activeElement.id),'navOther');
     for(const how of ['mask','touch','escape','back','refresh']){
       await nav(p,'chat');await visible(p,'#claude-code');
       if(how==='refresh'){await p.reload();await visible(p,'#claude-code');await p.click('#claude-cancel');assert.equal(new URL(p.url()).hash,'#capture')}
       if(how==='touch')await p.touchscreen.tap(8,80);
       if(how==='mask')await p.mouse.click(8,80);
       if(how==='escape')await p.keyboard.press('Escape');
       if(how==='back')await p.goBack();
       await p.waitForSelector('#claude-access',{state:'hidden'});
       assert.equal(await p.inputValue('#f-fact'),'尚未发出的随手记');
     }
     await c.setOffline(true);await nav(p,'chat');await visible(p,'#claude-error');assert(await p.isHidden('#claude-code'));
     await c.setOffline(false);await p.click('#claude-ok');await visible(p,'#claude-code');
     app.configure(undefined);await p.fill('#claude-code','invalid');await p.click('#claude-ok');
     await p.waitForFunction(()=>document.querySelector('#claude-error').textContent.includes('配置'));app.configure(code);
     await p.click('#claude-cancel');
     await p.route('**/api/claude/redeem',async r=>{await new Promise(d=>setTimeout(d,600));await r.fulfill({json:{allowed:true,accountId:null}}).catch(()=>{})});
     await nav(p,'chat');await p.fill('#claude-code','invalid');await p.click('#claude-ok');await p.click('#claude-cancel');
     await p.waitForTimeout(780);assert.equal(new URL(p.url()).hash,'#capture');
     await p.unroute('**/api/claude/redeem');
     await p.goto(app.origin+'/#chat?id=unavailable');await visible(p,'#claude-code');
     await p.fill('#claude-code','invalid');await p.click('#claude-ok');await p.waitForSelector('#claude-error:not(:empty)');
     await shot(p,'04-error');
     const n=app.api.length;await redeem(p);
     assert.equal(new URL(p.url()).hash,'#chat?id=unavailable');assert.equal(app.api.slice(n).filter(a=>a[0].endsWith('/redeem')).length,1);
     await p.click('[data-act=chatNew]');await send(p,'我想养成每天写两句复盘的习惯。');await shot(p,'05-chat');
     await send(p,'先从哪里开始？',true);assert.match(await p.innerText('#chat-feed'),/未完成/);
     await p.click('.chat-title');await p.fill('#chat-name','访客测试');await p.click('[data-act=chatRenameSave]');
     await p.waitForSelector('#chat-dialog',{state:'hidden'});await p.reload();await visible(p,'#chat-input');
     assert.equal(await p.locator('.chat-message').count(),4);
     await p.click('[data-act=chatList]');await p.fill('#chat-search','访客测试');await visible(p,'[data-act=chatOpen]');
     await p.click('[data-act=chatOpen]');await visible(p,'#chat-input');
     await accounts(p,app);
   }
   await c.close();console.log('PASS viewports',width);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }catch(e){console.error(e,errors,app.api.slice(-6));if(p&&!p.isClosed())await shot(p,'failed');throw e}
 finally{await b.close();app.close()}
}
test().catch(()=>process.exitCode=1);
