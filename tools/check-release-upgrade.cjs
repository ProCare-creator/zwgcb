const {server,browser,dist,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
const result={cases:[],errors:[]};
const pass=x=>{console.log('PASS',x);result.cases.push(x)};
(async()=>{
 const app=await server(),b=await browser(),c=await b.newContext(viewport(390,844));
 try{
 if(!process.env.OLD_BUILD)throw Error('Point OLD_BUILD to a local export of the v6.15.0 public files.');
 app.dir=path.resolve(process.env.OLD_BUILD);
 const page=async()=>{const p=await c.newPage();watch(p,result.errors);return p};
 const p=await page();
 await p.goto(app.origin+'/#capture');await p.waitForSelector('#f-fact');
 await p.waitForFunction(()=>navigator.serviceWorker.controller);
 assert((await p.evaluate(()=>caches.keys())).includes('zwgcb-v6.15.0'));
 const old='升级的时候我正在写这条记录';
 await p.fill('#f-fact',old);await p.waitForTimeout(720);
 assert((await p.evaluate(()=>localStorage.getItem('zwgcb-drafts-v1'))).includes(old));
 const update=()=>p.evaluate(async()=>{
   const r=await navigator.serviceWorker.getRegistration();
   const change=new Promise(resolve=>r.addEventListener('updatefound',()=>{
     const w=r.installing;
     w.addEventListener('statechange',()=>{if(['installed','redundant'].includes(w.state))resolve(w.state)});
   },{once:true}));
   await r.update();return Promise.race([change,new Promise(ok=>setTimeout(()=>ok('timeout'),9000))])
 });
 app.dir=dist;app.fail='journal.js';
 assert.equal(await update(),'redundant');assert.equal(await p.inputValue('#f-fact'),old);
 assert((await p.evaluate(()=>caches.keys())).includes('zwgcb-v6.15.0'));
 await c.setOffline(true);const reload=await p.reload();assert(reload.fromServiceWorker());await p.waitForSelector('#f-fact');
 assert.equal(await p.inputValue('#f-fact'),old);
 pass('新版脚本不可用时安装中止，旧缓存离线重开和旧稿可用');
 app.fail='';await c.setOffline(false);
 const beacon='<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/fixture" data-cf-beacon="{}"></script>\n';
 app.edge='<div>unverified</div>'+beacon;
 assert.equal(await update(),'redundant');assert.equal(await p.inputValue('#f-fact'),old);
 pass('统计脚本以外还有修改时拒绝缓存，保留旧版');
 app.edge=beacon;
 assert.equal(await update(),'installed');assert.equal(await p.inputValue('#f-fact'),old);
 await p.fill('#f-fact',old+'，写完再关页');await p.waitForTimeout(710);
 const before=await p.evaluate(()=>localStorage.getItem('zwgcb-drafts-v1'));
 assert(before.includes('写完再关页'));await p.close();
 pass('更新等候期间旧页仍可输入和保存');
 await new Promise(r=>setTimeout(r,550));await c.setOffline(true);
 const q=await page();const res=await q.goto(app.origin+'/');assert(res.fromServiceWorker());
 assert.deepEqual(await res.body(),fs.readFileSync(path.join(dist,'index.html')));
 pass('含统计脚本的响应只缓存通过校验的原版首页');
 await q.waitForSelector('[data-pack=check]');
 assert.equal(await q.locator('meta[name=application-version]').getAttribute('content'),'v7.4.0');
 await q.tap('nav.tabs [data-r=capture]');await q.waitForSelector('#f-fact');
 assert.equal(await q.inputValue('#f-fact'),old+'，写完再关页');
 assert.equal(await q.evaluate(()=>localStorage.getItem('zwgcb-drafts-v1')),before);
 result.caches=await q.evaluate(()=>caches.keys());
 assert(!result.caches.includes('zwgcb-v6.15.0')&&result.caches.some(x=>x.startsWith('zwgcb-shell-v7.4.0')));
 pass('旧页全部关闭后，离线直接启动新版，移除旧资源缓存，旧稿迁移且原件未改');
 await q.click('[data-act=saveCap]');await q.waitForFunction(()=>document.querySelector('#view').innerText.includes('写完再关页'));
 await c.setOffline(false);await q.reload();await q.waitForFunction(()=>document.querySelector('#view').innerText.includes('写完再关页'));
 const day=await q.evaluate(()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')});
 await q.goto(app.origin+'/#more?day='+day);await q.click('[data-act=summaryMenu]');
 const [dl]=await Promise.all([q.waitForEvent('download'),q.click('[data-act=summaryWord]')]);
 assert(dl.suggestedFilename().endsWith('.docx'));const doc=fs.readFileSync(await dl.path());
 assert.equal(doc.subarray(0,2).toString(),'PK');assert(doc.includes(Buffer.from('word/document.xml')));
 pass('离线提交后重新联网，记录可读并从回顾导出 Word');
 assert.deepEqual(result.errors,[]);result.passed=true;
 }finally{
 if(process.env.QA_OUTPUT)fs.writeFileSync(path.join(process.env.QA_OUTPUT,'upgrade.json'),JSON.stringify(result,null,2));
 await b.close();app.close()
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
