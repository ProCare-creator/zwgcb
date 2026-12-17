const {server,browser,dist,viewport,assert,path}=require('./release-fixture.cjs');
(async()=>{
 assert(process.env.OLD_BUILD&&process.env.PREVIOUS_730,'Set OLD_BUILD and PREVIOUS_730 to the 6.15 and 7.3.0 releases');
 const app=await server(),b=await browser();
 try{
  for(const previous of [process.env.OLD_BUILD,process.env.PREVIOUS_730,null]){
   const c=await b.newContext(viewport(420,850));
   const p=await c.newPage();p.setDefaultTimeout(15000);
   p.on('pageerror',e=>console.error(e.message));
   let old;
   if(previous){
    app.dir=path.resolve(previous);
    old=await c.newPage();
    await old.goto(app.origin+'/#capture');
    await old.waitForSelector('#f-fact');
    await old.waitForFunction(()=>navigator.serviceWorker.controller);
    await old.fill('#f-fact','保留这一条测试草稿');
    await old.waitForTimeout(850);
    console.log('before',await old.locator('nav.tabs .in > *:visible').count(),await old.evaluate(()=>caches.keys()));
   }
   app.dir=dist;
   await p.goto(app.origin+'/api/update#capture');
   if(old){
    await p.getByText(/新版已下载/).waitFor();
    assert.equal(await old.inputValue('#f-fact'),'保留这一条测试草稿');
    await old.close();
   }
   await p.waitForSelector('#f-fact');
   assert.equal(await p.getAttribute('meta[name=application-version]','content'),'v7.3.1');
   assert.equal(await p.locator('nav.tabs .in > *').count(),5);
   if(old)assert.equal(await p.inputValue('#f-fact'),'保留这一条测试草稿');
   assert.equal(await p.evaluate(async()=>!!await caches.match('/api/update')),false);
   await c.setOffline(true);
   assert((await p.reload()).fromServiceWorker());
   await p.waitForSelector('#navOther');
   if(old)assert.equal(await p.inputValue('#f-fact'),'保留这一条测试草稿');
   console.log('PASS',previous||'fresh','-> 5 tabs, reload offline, draft intact');
   await c.close();
  }
 }finally{await b.close();app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
