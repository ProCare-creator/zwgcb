const {viewport,assert,path,fs,dist}=require('./release-fixture.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
   args:['--disable-features=HttpsUpgrades,HttpsFirstBalancedModeAutoEnable,HttpsFirstBalancedMode,HttpsFirstModeV2,HttpsFirstModeV2ForEngagedSites']});
 try{
 const c=await b.newContext({...viewport(410,820),serviceWorkers:'block'}),errors=[],reqs=[];
 c.setDefaultTimeout(7500);
 c.on('page',p=>p.on('pageerror',e=>{console.log(e.message);errors.push(e.name)}));
 await c.route('**/*',async route=>{
  const r=route.request(),u=new URL(r.url());
  if(r.method()!=='GET'||u.hostname!=='zwgcb.cn') {reqs.push(r.method());return route.abort()}
  if(u.pathname==='/api/update'){
    const {updatePage}=await import('../worker/update.mjs');
    return route.fulfill({contentType:'text/html',body:await updatePage().text()});
  }
  if(u.pathname.startsWith('/api/')){
    reqs.push(u.protocol+u.pathname);
    return u.pathname==='/api/auth/me'?route.fulfill({status:401,json:{}}):route.fulfill({json:{accountId:null,allowed:false}});
  }
  const file=path.join(dist,u.pathname.slice(1)||'index.html');
  if(!fs.existsSync(file))return route.abort();
  return route.fulfill({path:file});
 });
 await c.addInitScript(()=>{
   if(location.pathname==='/api/update')delete Navigator.prototype.serviceWorker;
   if(location.origin==='http://zwgcb.cn'&&!localStorage.length)localStorage.setItem('zwgcb-v20-data-v1',JSON.stringify({days:{}}));
 });
 const src=await c.newPage(),dest=await c.newPage();
 const fact='原页的随手记',draft='还没提交的草稿',other='正式站新写的记录';
 async function save(p,url,text){
   await p.goto(url+'/#capture');
   console.log('loaded',p.url());assert.equal(p.url(),url+'/#capture');
   await p.fill('#f-fact',text);
   await p.tap('[data-act=saveCap]');
   await p.waitForFunction(t=>document.querySelector('#view').innerText.includes(t),text);
 }
 await save(src,'http://zwgcb.cn',fact);await src.fill('#f-fact',draft);await src.waitForTimeout(900);
 await save(dest,'https://zwgcb.cn',other);await dest.close();
 await src.goto('http://zwgcb.cn/#records');
 const copy=async()=>{
  const [p]=await Promise.all([c.waitForEvent('page'),src.tap('#vault-transfer')]);
  await p.waitForSelector('#vault-preview,#vault-error:not(:empty)');
  assert.equal(await p.innerText('#vault-error'),'');
  assert.match(await p.innerText('#vault-preview'),/随手记/);
  assert.equal(await p.evaluate(()=>window.opener),null);
  return p;
 };
 const canceled=await copy();await canceled.click('#vault-cancel');await canceled.goto('https://zwgcb.cn/#capture');
 await canceled.getByText(other,{exact:true}).first().waitFor();await canceled.close();
 const p=await copy();await p.tap('#vault-restore');await p.tap('#vault-switch');
 await p.waitForSelector('[data-version=base]');
 await p.goto('https://zwgcb.cn/#capture');await p.waitForFunction(t=>document.querySelector('#view').innerText.includes(t),fact);
 assert.equal(await p.inputValue('#f-fact'),draft);
 await p.goto('https://zwgcb.cn/#records');await p.tap('[data-version=base]');await p.tap('#vault-switch');
 await p.waitForSelector('#vault-active[data-id=base]');await p.goto('https://zwgcb.cn/#capture');
 await p.getByText(other,{exact:true}).first().waitFor();
 await src.goto('http://zwgcb.cn/#capture');await src.getByText(fact,{exact:true}).first().waitFor();
 assert.equal(await src.inputValue('#f-fact'),draft);
 assert(reqs.every(x=>['https:/api/auth/me','https:/api/claude/access'].includes(x)));
 assert.deepEqual(errors,[]);
 console.log('PASS cancel, transfer, switch back, source preserved, no remote writes');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
