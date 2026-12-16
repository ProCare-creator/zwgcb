'use strict';
// Serve the actual legacy and current compiled sites successively from one ephemeral loopback origin.
// There is no route interception for local resources. Both workers run their shipped install/fetch code.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
assert(process.env.OLD_BUILD&&process.env.QA_OUTPUT,'Set OLD_BUILD and QA_OUTPUT first');
const out=path.resolve(process.env.QA_OUTPUT),old=path.resolve(process.env.OLD_BUILD),now=path.resolve(__dirname,'../dist');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const report={old:hash(fs.readFileSync(path.join(old,'index.html'))),current:hash(fs.readFileSync(path.join(now,'index.html'))),visits:[],unexpected:[],requests:[]};
report.worker=hash(fs.readFileSync(path.join(now,'sw.js')));
report.fault=process.env.FAULT_ASSET||'journal.js';
report.beacon=process.env.TEST_BEACON==='1';
function shell(dir){
  const body=fs.readFileSync(path.join(dir,'index.html'));
  // An inert trailing script exercises the HTML rewriting path. It is never fetched.
  if(!report.beacon)return body;
  const extra='<script type="application/json" defer src="https://static.cloudflareinsights.com/beacon.min.js/vSynthetic" data-cf-beacon="{}" crossorigin="anonymous"></script>\n';
  return Buffer.from(body.toString('utf8').replace(/<\/body>(?=\s*<\/html>\s*$)/i,extra+'</body>'));
}
report.oldServed=hash(shell(old));report.currentServed=hash(shell(now));
if(report.beacon){assert.notEqual(report.oldServed,report.old);assert.notEqual(report.currentServed,report.current)}
let state='old',faults=0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1'),k=decodeURIComponent(u.pathname.slice(1))||'index.html';
  if(state==='offline'){res.destroy();return}
  res.setHeader('Cache-Control','no-cache');
  if(k==='api/auth/me'){res.writeHead(401,{'Content-Type':'application/json'});res.end('{}');return}
  const ext=path.extname(k),dir=state==='old'?old:now,file=path.resolve(dir,k);
  if(['sw.js','index.html','journal.js'].includes(k))report.requests.push([state,u.pathname,req.headers['sec-fetch-dest'],req.headers['cache-control']]);
  if(state==='failed'&&k===report.fault){faults++;res.writeHead(503);res.end('synthetic offline');return}
  if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.woff':'font/woff','.png':'image/png','.webmanifest':'application/manifest+json'};
  res.writeHead(200,{'Content-Type':(mime[ext]||'application/octet-stream')+(['.js','.css','.html'].includes(ext)?'; charset=utf-8':'')});
  res.end(k==='index.html'?shell(dir):fs.readFileSync(file));
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const site='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  const c=await browser.newContext({serviceWorkers:'allow',locale:'zh-CN',reducedMotion:'reduce'});
  await c.route(url=>url.origin!==site,r=>{report.unexpected.push(new URL(r.request().url()).origin);return r.abort()});
  async function page(){
    const p=await c.newPage();p.setDefaultTimeout(7000);
    await p.goto(site+'/#memo',{waitUntil:'domcontentloaded'});return p;
  }
  async function observe(p,step){
    await p.waitForTimeout(450);
    const data=await p.evaluate(async step=>{
      const names=await caches.keys(),legacy=names.includes('zwgcb-v6.15.0')?await caches.open('zwgcb-v6.15.0'):null;
      const get=async k=>{const r=await legacy?.match(k);if(!r)return null;
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('')};
      const reg=await navigator.serviceWorker.getRegistration();
      return {step,legacyRoot:await get('./'),legacyIndex:await get('./index.html'),cacheNames:names,
        controller:navigator.serviceWorker.controller?.state,waiting:reg?.waiting?.state,installing:reg?.installing?.state,
        externalScript:!!document.querySelector('script[src*="journal.js"]'),canWrite:!!document.querySelector('[data-act=memoNew]'),
        memo:!!document.querySelector('.memo-item')?.textContent.includes('合成备忘'),retry:document.body.innerText.includes('重试')};
    },step);
    report.visits.push(data);console.log(step,JSON.stringify(data));return data;
  }
  try{
    let p=await page();
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await p.click('[data-act=memoNew]');await p.fill('#memo-text','合成备忘，仅限本次离线测试');
    await p.waitForFunction(()=>document.querySelector('#memo-status')?.textContent==='已保存');
    await p.evaluate(()=>location.hash='memo');await p.waitForSelector('.memo-item');
    const a=await observe(p,'已安装 6.15.0');
    assert.equal(a.legacyRoot,report.oldServed);assert.equal(a.legacyIndex,report.oldServed);assert.ok(a.memo);
    await p.close();state='failed';p=await page();
    for(let i=0;i<35&&!faults;i++)await sleep(100);
    if(!faults)await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update().catch(()=>{})});
    for(let i=0;i<35&&!faults;i++)await sleep(100);
    assert.ok(faults);await sleep(500);
    const b=await observe(p,'新版 '+report.fault+' 返回 503，安装失败');
    assert.equal(b.waiting,undefined);
    report.failedInstallations=faults;
    await p.close();state='offline';await c.setOffline(true);
    for(let i=1;i<=2;i++){
      p=await page();
      await p.waitForSelector('.memo-item',{timeout:1800}).catch(()=>{});
      const offline=await observe(p,'断网后第 '+i+' 次冷开');
      if(i===2&&offline.canWrite&&offline.memo){
        await p.click('.memo-item');await p.fill('#memo-text','合成备忘，断网后补记');
        await p.waitForFunction(()=>document.querySelector('#memo-status')?.textContent==='已保存');
        report.editedOffline=true;
      }
      await p.close();
    }
    const failed=report.visits.slice(2).some(x=>!x.memo||!x.canWrite);
    report.offlineUnavailable=failed;
    state='recovered';await c.setOffline(false);
    p=await page();
    await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).update().catch(()=>{})});
    await p.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();return !!reg?.waiting||!(await caches.keys()).includes('zwgcb-v6.15.0')});
    await observe(p,'网络恢复，完整安装');
    await p.close();await sleep(650);
    state='offline';await c.setOffline(true);p=await page();await p.waitForSelector('.memo-item');
    const z=await observe(p,'成功升级后离线打开');
    assert.ok(z.externalScript&&z.memo&&z.canWrite);assert.equal(z.legacyRoot,null);
    if(report.editedOffline){
      await p.click('.memo-item');assert.equal(await p.inputValue('#memo-text'),'合成备忘，断网后补记');
      report.offlineEditMigrated=true;
    }
    assert.deepEqual(report.unexpected,[]);
    assert.equal(report.current,hash(fs.readFileSync(path.join(now,'index.html'))));
    assert.equal(report.worker,hash(fs.readFileSync(path.join(now,'sw.js'))));
    assert.equal(report.offlineUnavailable,false,'断网时旧版不能继续使用');
    report.complete=true;
  }finally{
    await browser.close();server.close();server.closeAllConnections();
    const name='sw-615-'+report.current.slice(0,8)+'-'+report.fault.replace(/\W/g,'')+(report.beacon?'-beacon':'')+'.json';
    fs.writeFileSync(path.join(out,name),JSON.stringify(report,null,2)+'\n');
  }
})().catch(e=>{console.error(e);process.exitCode=1});
