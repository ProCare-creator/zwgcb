// Two isolated browser profiles, synthetic account and an in-memory Worker database.
const {server,browser,random,viewport,watch,assert,dist}=require('./release-fixture.cjs');
(async()=>{
 const app=await server(),b=await browser(),errors=[],pw=random();
 const profile=async()=>{
  const c=await b.newContext({...viewport(375,667),serviceWorkers:'block'}),p=await c.newPage();
  watch(p,errors);
  await p.goto(app.origin+'/#settings');
  return p;
 };
 const click=(p,k)=>p.locator('[data-account="'+k+'"]').first().click();
 const cloud=(p,k)=>p.locator('[data-cloud="'+k+'"]:enabled').click();
 const route=async(p,k)=>{await p.evaluate(k=>location.hash=k,k);await p.waitForSelector('#view[data-view="'+k+'"]')};
 async function login(p,first=false){
  await click(p,first?'register':'login');
  if(first){await p.fill('#ac-invite',app.invite());await p.fill('#ac-confirm',pw)}
  await p.fill('#ac-user','syncdemo');await p.fill('#ac-pass',pw);await click(p,'submit');
  if(first){await p.check('#ac-ack');await click(p,'ack')}
  await p.waitForSelector('[data-account=logout]');
 }
 const capture=async(p,text)=>{
  await route(p,'capture');await p.fill('#f-fact',text);await p.click('[data-act=saveCap]');
  await p.waitForFunction(t=>document.querySelector('#view').textContent.includes(t),text);
  await route(p,'settings');
 };
 let p;
 try{
  if(process.env.SYNC_OLD_BUILD)app.dir=process.env.SYNC_OLD_BUILD;
  const a=p=await profile();await login(a,true);
  if(app.dir!==dist){
   await capture(a,'升级前的本机记录');app.dir=dist;await a.reload();
   await a.waitForSelector('#account-sync');await route(a,'capture');
   assert.match(await a.innerText('#view'),/升级前的本机记录/);
   await route(a,'settings');console.log('PASS retained same-account journal after upgrade');
  }
  await cloud(a,'enable');
  await a.getByText('已开启',{exact:false}).first().waitFor();
  const first=process.env.SYNC_OLD_BUILD?2:1;
  await capture(a,'来自旧设备的记录');
  await a.waitForSelector('[data-cloud=view-'+first+']');
  console.log('PASS opt-in, automatic encrypted upload from first device');
  const x=p=await profile();await login(x);
  await x.waitForSelector('[data-cloud=view-'+first+']');
  assert.equal(await x.locator('[data-cloud=enable]').count(),0);
  await capture(x,'另一台设备的独立内容');
  await cloud(x,'view-'+first);await x.waitForSelector('#vault-preview');
  await x.click('#vault-restore');await x.click('#vault-switch');
  await x.waitForSelector('#vault-active:not([data-id=base])');
  await x.waitForSelector('#vault-versions [data-version=base]');
  await route(x,'capture');assert.match(await x.innerText('#view'),/来自旧设备/);
  console.log('PASS new device login, preview, staged restore, original retained');
  await route(x,'settings');await cloud(x,'link');
  await x.waitForFunction(()=>document.querySelector('#account-sync')?.textContent.includes('最近同步'));
  await a.context().setOffline(true);
  await capture(a,'第二版内容');assert.match(await a.innerText('#account-sync'),/离线/);
  await a.context().setOffline(false);await a.waitForSelector('[data-cloud=view-'+(first+1)+']');
  console.log('PASS offline changes synced on reconnect');
  await capture(x,'并发内容');await cloud(x,'run');
  await x.waitForSelector('[data-cloud=view-'+(first+1)+']');
  assert.match(await x.innerText('#account-sync'),/暂停上传/);
  assert.equal(await x.locator('[data-cloud=view-'+(first+2)+']').count(),0);
  await x.route('**/api/journal?revision=*',async r=>{
   const response=await r.fetch(),data=await response.json();
   data.payload=data.payload.slice(0,80)+'!'+data.payload.slice(81);
   await r.fulfill({response,json:data});
  });
  await cloud(x,'view-'+(first+1));await x.getByText(/解密或校验失败/).first().waitFor();
  assert.equal(await x.locator('#vault-preview').count(),0);console.log('PASS corrupt download rejected before restore');
  await cloud(x,'off');await x.waitForSelector('[data-cloud=check]:enabled');
  assert.equal(await x.locator('[data-cloud=run]').count(),0);
  console.log('PASS conflict pauses, no overwrite, stop sync');
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
 }catch(e){console.error(errors,app.api.slice(-10),await p?.locator('#view').innerText({timeout:1000}).catch(()=>''));throw e}
 finally{await b.close();app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
