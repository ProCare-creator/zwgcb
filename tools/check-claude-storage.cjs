'use strict';
const {server,viewport,watch,assert,fs,path,random,dist}=require('./release-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {model}=require('./claude-preview.cjs');
const os=require('node:os');
const code=random(),errors=[],out=process.env.QA_OUTPUT;
const shot=(p,name)=>out?p.screenshot({path:path.join(out,name+'.png'),scale:'css'}):null;
async function test(){
 const profile=fs.mkdtempSync(path.resolve(out||os.tmpdir(),'stream-access-'));
 const app=await server({code,model});
 let c,p;
 const launch=async()=>{
   c=await chromium.launchPersistentContext(profile,{...viewport(),headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
   p=c.pages()[0];watch(p,errors);p.setDefaultNavigationTimeout(45000);
 };
 const go=async r=>{await p.goto(app.origin+'/#'+r,{waitUntil:'domcontentloaded'});await p.waitForSelector('#view[data-view='+r+']',{state:'attached'})};
 const hidden=s=>p.waitForSelector(s,{state:'hidden'});
 try{
   await launch();await go('capture');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await p.evaluate(()=>{
     const put=IDBObjectStore.prototype.put;
     window.broken=true;
     IDBObjectStore.prototype.put=function(...args){
       if(window.broken&&this.name==='control'&&args[1]==='drafts')throw new DOMException('full','QuotaExceededError');
       return put.apply(this,args);
     };
   });
   await p.fill('#f-fact','存储中断时保留输入');
   await p.waitForSelector('#save-warning');await p.waitForTimeout(1100);
   await shot(p,'06-write');assert.equal(await p.inputValue('#f-fact'),'存储中断时保留输入');
   await p.evaluate(()=>window.broken=false);await p.click('#save-warning button');await hidden('#save-warning');
   await p.reload();await p.waitForSelector('#f-fact');assert.equal(await p.inputValue('#f-fact'),'存储中断时保留输入');
   await c.setOffline(true);await p.fill('#f-fact','离线草稿');await p.waitForTimeout(300);assert(await p.isHidden('#save-warning'));await c.setOffline(false);
   console.log('PASS failed IndexedDB draft, persistent alert, retry, reload, offline');
   let sha='v1',bytes=null,fail=false;
   await c.route('https://api.github.com/**',async r=>{
     const req=r.request();
     if(fail)return r.fulfill({status:503,json:{}});
     if(req.method()==='PUT'){
       bytes=req.postDataJSON().content;return r.fulfill({json:{content:{sha}}});
     }
     if(!req.url().includes('/contents/'))return r.fulfill({json:{private:true}});
     return bytes?r.fulfill({json:{sha,type:'file',encoding:'base64',content:bytes,size:Buffer.from(bytes,'base64').length}}):r.fulfill({status:404,json:{}});
   });
   await go('settings');
   const gh=k=>p.click('[data-github='+k+']');
   await gh('edit');await p.fill('#gh-repo','sample/journal');await p.fill('#gh-token',random());await p.fill('#gh-pass',random());await gh('setup');
   await p.waitForSelector('[data-github=run]');
   fail=true;await gh('run');await p.waitForSelector('#save-warning');await p.waitForSelector('[data-github=run]:enabled');
   fail=false;await gh('run');await hidden('#save-warning');await p.waitForFunction(()=>document.querySelector('#gh-state')?.textContent.includes('同步'));
   await go('capture');await p.fill('#f-fact','另一份输入');await p.waitForTimeout(320);
   sha='changed';await go('settings');await gh('run');await p.waitForSelector('[data-github=keep]');
   await p.waitForSelector('#save-warning');await shot(p,'07-sync');
   await gh('keep');await p.click('.decision[open] [data-accept]');await hidden('#save-warning');
   await p.waitForSelector('[data-github=off]:enabled');await gh('off');await p.click('.decision[open] [data-accept]');await hidden('[data-github=off]');
   console.log('PASS simulated private repo sync, pause, conflict, explicit recovery');
   await p.goto(app.origin+'/#chat');await p.waitForSelector('#claude-code');
   await p.fill('#claude-code',code);await p.keyboard.press('Enter');await p.waitForSelector('#chat-input');
   const cookie=(await c.cookies()).find(x=>x.name==='__Host-claude');
   assert(cookie&&cookie.secure&&cookie.httpOnly&&cookie.sameSite==='Strict'&&cookie.expires>Date.now()/1000+300*86400);
   await p.fill('#chat-input','访客本机对话');await p.click('[data-act=chatSend]');await p.waitForSelector('.assistant');await p.waitForSelector('[data-act=chatSend]');
   const url=p.url();
   await go('records');const pass=random();
   await p.fill('#vault-pass',pass);await p.fill('#vault-repeat',pass);
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#vault-create')]);
   const file=fs.readFileSync(await download.path());assert(!file.includes(cookie.value));
   await p.waitForFunction(()=>navigator.serviceWorker.controller);
   await c.close();await launch();await p.goto(url);await p.waitForSelector('#chat-input');
   assert.match(await p.innerText('#chat-feed'),/访客本机对话/);
   console.log('PASS persistent Chrome restart and deep link, Secure HttpOnly SameSite lifetime');
   const updated=fs.mkdtempSync(path.join(os.tmpdir(),'stream-shell-'));
   for(const f of ['index.html','sw.js','manifest.webmanifest','icons','fonts','journal.js','surface.js','today.js','today.css','environment.js']){
     fs.cpSync(path.join(dist,f),path.join(updated,f),{recursive:true});
   }
   const sw=path.join(updated,'sw.js');
   fs.writeFileSync(sw,fs.readFileSync(sw,'utf8').replace(/const VERSION="v[\d.]+"/,'const VERSION="v99.0.0"'));
   app.dir=updated;
   await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()});
   await p.waitForFunction(async()=>(await navigator.serviceWorker.getRegistration())?.waiting?.state==='installed');
   assert(await p.evaluate(async()=>(await caches.keys()).some(x=>x.includes('v99.0.0'))));
   await c.close();await launch();await p.goto(url);await p.waitForSelector('#chat-input');
   assert.match(await p.innerText('#chat-feed'),/访客本机对话/);
   assert.equal(await p.evaluate(async()=>!!await caches.match('/api/claude/access')),false);
   console.log('PASS simulated service worker version change, no cached access response');
   app.dir=dist;
   const session=await c.newCDPSession(p);
   await p.goto('about:blank');await session.send('Storage.clearDataForOrigin',{origin:app.origin,storageTypes:'all'});
   await go('records');await p.setInputFiles('#vault-file',{name:'copy.stream',mimeType:'application/octet-stream',buffer:file});
   await p.fill('#vault-unlock',pass);await p.click('#vault-check');await p.waitForSelector('#vault-preview');
   await p.click('#vault-restore');await p.click('#vault-switch');await p.waitForSelector('#vault-active:not([data-id="base"])');
   await p.goto(url);await p.waitForSelector('#claude-code');assert.equal(await p.locator('#chat-input').count(),0);
   await p.fill('#claude-code',code);await p.click('#claude-ok');await p.waitForSelector('#chat-input');
   assert.match(await p.innerText('#chat-feed'),/访客本机对话/);
   console.log('PASS site data cleared, encrypted restore without authorization, re-redeem');
   await c.clearCookies();await p.reload();await p.waitForSelector('#claude-code');
   for(let i=0;i<13;i++){
     await p.fill('#claude-code','invalid');await p.click('#claude-ok');await p.waitForSelector('#claude-error:not(:empty)');
     if((await p.innerText('#claude-error')).includes('过多'))break;
   }
   assert.match(await p.innerText('#claude-error'),/过多/);
   console.log('PASS throttling UI');
   assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }catch(e){console.error(e,errors,app.api.slice(-5));if(p&&!p.isClosed())await shot(p,'storage-failed');throw e}
 finally{await c?.close();app.close()}
}
test().catch(()=>process.exitCode=1);
