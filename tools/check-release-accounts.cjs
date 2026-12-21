const {server,browser,dist,random,viewport,watch,assert,fs,path}=require('./release-fixture.cjs');
(async()=>{
 const errors=[],checks=[];
 // Supply the existing fixture's synthetic AI configuration. Health must stay local.
 const app=await server({model:()=>{errors.push('Unexpected model call');throw Error('Health must not invoke a model')}}),b=await browser();
 if(process.env.OLD_BUILD)app.dir=path.resolve(process.env.OLD_BUILD);
 const c=await b.newContext({...viewport(393,852),serviceWorkers:'block'}),p=await c.newPage();
 watch(p,errors);
 const check=x=>{checks.push(x);console.log('PASS',x)};
 const route=async k=>{await p.goto(app.origin+'/#'+k);await p.waitForSelector('#view[data-view="'+k+'"]')};
 const click=k=>p.locator('[data-account="'+k+'"]').first().click(),fill=(k,v)=>p.fill('#ac-'+k,v);
 const wait=k=>p.waitForSelector('[data-account="'+k+'"]');
 const register=async(u,pw,invite)=>{
  await click('register');await fill('invite',invite);await fill('user',u);await fill('pass',pw);await fill('confirm',pw);
  await click('submit');await p.waitForSelector('#ac-receipt');const code=await p.innerText('#ac-receipt');
  if(u==='observer')app.promote();
  await p.check('#ac-ack');await click('ack');await wait('logout');return code;
 };
 const login=async(u,pw)=>{await click('login');await fill('user',u);await fill('pass',pw);await click('submit');await wait('logout')};
 const logout=async()=>{await route('settings');await click('logout');await click('keep');await wait('login')};
 const status=endpoint=>p.evaluate(async x=>(await fetch('/api/'+x)).status,endpoint);
 const five=async()=>{assert.equal(await p.locator('nav.tabs .in > *').count(),5)};
 const act=async name=>p.locator('[data-act='+name+']').first().click();
 const capture=async text=>{
  await route('capture');await p.fill('#f-fact',text);await act('saveCap');
  await p.waitForFunction(t=>document.querySelector('#view').textContent.includes(t),text);
 };
 const checkText=async(text,yes=true)=>{
  await route('capture');await p.waitForSelector('#f-fact');assert.equal((await p.innerText('#view')).includes(text),yes);
 };
 const A=random(),B=random(),C=random();
 try{
  await route('settings');await wait('login');assert.equal(await status('health'),401);
  await capture('访客独有的随手记');await route('settings');
  await register('observer',A,app.invite());await wait('manage');
  assert.equal(await status('health'),200);await checkText('访客独有的随手记',false);
  await capture('旧版管理员的随手记');await route('settings');
  check('旧版注册、访客记录隔离、管理员权限');
  if(app.dir!==dist){
   app.dir=dist;await p.reload();await wait('manage');
   await five();await checkText('旧版管理员的随手记');check('保留旧会话与账号数据，初次升级到新版');
  }
  await route('settings');await click('manage');await click('issue');
  const invite=await p.locator('#account-card code').innerText();
  await click('back');check('管理入口与邀请码');
  await logout();await checkText('访客独有的随手记');await checkText('旧版管理员的随手记',false);
  await route('settings');const code=await register('student',B,invite);await five();
  assert.equal(await p.locator('[data-account="manage"]').count(),0);
  assert.equal(await status('admin/overview'),403);assert.equal(await status('health'),403);
  await p.goto(app.origin+'/#chat');await p.waitForSelector('#claude-code');await p.click('#claude-cancel');
  assert.equal(await p.locator('#chat-input').count(),0);
  await checkText('旧版管理员的随手记',false);await capture('普通用户的随手记');
  check('普通用户注册、账号隔离、前端和 Worker 权限');
  await logout();await click('recover');await fill('user','student');await fill('code',code);await fill('pass',C);await fill('confirm',C);await click('submit');await wait('login');
  await login('student',C);await checkText('普通用户的随手记');
  check('恢复码重设密码及重新登录后原记录可读');
  await logout();await login('observer',A);await wait('manage');await five();
  await checkText('旧版管理员的随手记');await checkText('普通用户的随手记',false);
  check('原管理员凭据登录与记录保留');
  assert.deepEqual(errors,[]);assert.deepEqual(app.bad,[]);
  if(process.env.QA_OUTPUT)fs.writeFileSync(path.join(process.env.QA_OUTPUT,'accounts.json'),JSON.stringify({checks,api:app.api,errors},null,2));
 }catch(e){console.log('step',checks.length,app.api.slice(-5),app.bad,errors,await p.locator('#ac-note').textContent({timeout:300}).catch(()=>''));throw e}
 finally{await b.close();app.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
