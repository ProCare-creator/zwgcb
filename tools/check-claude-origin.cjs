const {browser,viewport,assert,path,fs,dist}=require('./release-fixture.cjs');
(async()=>{
 // Model a mobile browser which does not automatically upgrade typed HTTP URLs.
 const b=await browser();
 try{
  for(const returning of [true,false]){
   const c=await b.newContext({...viewport(420,850),serviceWorkers:'block'});
   const page=await c.newPage(),requests=[];
   page.setDefaultTimeout(6500);
   await c.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.port==='8080')return route.fulfill({contentType:'text/html',body:'<iframe name="site" width="415" height="820" src="http://zwgcb.cn/#tl"></iframe>'});
    if(u.hostname!=='zwgcb.cn')return route.abort();
    if(u.pathname==='/api/update'){
     const {updatePage}=await import('../worker/update.mjs');
     return route.fulfill({contentType:'text/html',body:await updatePage().text()});
    }
    if(u.pathname.startsWith('/api/')){
     requests.push(u.href);
     return u.pathname==='/api/auth/me'?route.fulfill({status:401,json:{}}):route.fulfill({json:{accountId:null,allowed:false}});
    }
    const file=path.join(dist,u.pathname.slice(1)||'index.html');
    if(!fs.existsSync(file))return route.abort();
    return route.fulfill({path:file});
   });
   await c.addInitScript(()=>{if(location.pathname==='/api/update')delete Navigator.prototype.serviceWorker});
   if(returning)await page.addInitScript(()=>{
    if(location.protocol==='http:')localStorage.setItem('zwgcb-v20-data-v1',JSON.stringify({days:{}}));
   });
   await page.goto('http://zwgcb.cn:8080/');

   const p=page.frame('site');
   await p.waitForSelector('#view[data-view=tl]');
   await p.tap('#navOther');await p.tap('#navList [data-r=chat]');
   await p.waitForSelector('#claude-access[open]');
   console.log(p.url(),await p.innerText('#claude-access'),requests.length);
   if(returning){
    assert.equal(p.url(),'http://zwgcb.cn/#chat');
    assert.equal(requests.length,0);
    assert(await p.isHidden('#claude-code'));
    assert.match(await p.innerText('#claude-hint'),/HTTPS/);
    assert.equal(await p.innerText('#claude-error'),'');
    const [secure]=await Promise.all([c.waitForEvent('page'),p.tap('#claude-ok')]);
    await secure.waitForSelector('#claude-code');
    assert.equal(secure.url(),'https://zwgcb.cn/#chat');
    assert.equal(await secure.evaluate(()=>window.opener),null);
    assert.equal(p.url(),'http://zwgcb.cn/#tl');
    assert.equal(await p.evaluate(()=>localStorage.getItem('zwgcb-v20-data-v1')),JSON.stringify({days:{}}));
   }else{
    assert.equal(p.url(),'https://zwgcb.cn/#chat');
    assert(await p.isVisible('#claude-code'));
   }
   assert(requests.includes('https://zwgcb.cn/api/claude/access'));
   assert(requests.every(url=>url.startsWith('https://zwgcb.cn/')));
   await c.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
