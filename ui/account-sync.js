// One opt-in binding per local account. An unknown cloud head always needs review.
const accountSync=(()=>{
 const slot='account-sync-v1',owner=accountUser?.id;
 let cfg=null,versions=[],loaded=false,busy=false,pending=false,timer,problem='',note='',reviewed=0,suspicious=false;
 const messages={
  login:'登录已过期。请保留本机数据并重新登录。',identity:'账号已变化，请核对登录状态。',keys:'本机缺少账号钥匙。请保留记录退出，再登录原账号。',
  large:'加密备份超过 6 MiB。请先在「我的记录」另存完整备份。',quota:'云端空间不足，请保留本机记录，联系管理员核对额度。',
  changed:'云端有其他版本，已暂停上传。请先核对两份记录。',gone:'该版本已轮换，请重新检查云端。',
  reduced:'本机版本回退或记录明显减少，已暂停上传。请核对云端版本。',
  local:'本机记录或同步设置已变化，请保留输入并重新打开核对。',empty:'本机没有可确认的正式记录，已阻止上传空备份。',
  corrupt:'云端版本解密或校验失败。请保留本机记录，试试其他版本。',preview:'请在「我的记录」完成当前操作后重新核对。',
  unavailable:'暂时连不上同步服务。请稍后重试。',saving:'本机仍有未完成的保存，请保留页面，等保存完成后重试。',
  invalid:'备份未通过检查，未上传。请保留本机记录。',edition:'已切换本机记录。请核对云端后重新开启。'
 };
 const fail=code=>{throw Object.assign(Error(code),{syncCode:code})};
 const active=()=>{checkAccount();if(!owner||identityLife.signal.aborted||!ready||mode!=='idb')fail('identity')};
 const head=()=>versions[0]?.revision||0;
 const bound=()=>cfg&&cfg.edition===disk.active&&cfg.epoch===disk.epoch;
 const different=()=>loaded&&head()!==(cfg?.base||0);
 const issue=()=>cfg?(problem||(!bound()?messages.edition:different()?messages.changed:suspicious?messages.reduced:'')):'';
 function card(){
  if(!owner)return '';
  const button=(op,title)=>'<button type="button" class="btn ghost sm" data-cloud="'+op+'"'+(busy?' disabled':'')+'>'+title+'</button> ';
  const label=busy?'正在核对…':!navigator.onLine?'离线，保留在本机':problem||issue()||(pending?'等待同步':note);
  let html='<section class="card" id="account-sync"><h2 class="stage">账号同步</h2>';
  if(mode!=='idb'||!globalThis.crypto?.subtle)return html+'<p>需要可用的本机主数据库和浏览器加密功能。请保留原记录。</p></section>';
  html+='<p class="fine">'+(cfg?(cfg.base?'已开启 · 最近同步 '+esc(claudeTime(cfg.at)):'已开启 · 等待第一份记录'):'此设备未开启自动同步')+'</p>'+
   '<p class="fine">仅同步此账号正在使用的一份记录，含聊天、复盘和草稿。保存后自动加密上传，云端保留最近三版。换设备后先核对，再另存副本。请妥善保管密码和恢复码。</p>'+
   '<p role="status" class="'+(problem||issue()?'warn':'fine')+'">'+esc(label)+'</p>';
  if(!cfg||problem||different())html+=button('check','检查云端');
  if(cfg)html+=button('run','立即同步')+button('off','停止同步');
  if(loaded&&(!bound()||different()||suspicious)){
   if(head()&&disk.marker?.list?.[disk.active]?.backup&&reviewed!==head())
    html+=button('link','核对并开启此副本的同步');
   if(!head()||reviewed===head())html+=button('enable',head()?'以本机为最新版并开启同步':'开启自动同步');
   else html+='<p class="fine">云端已有记录。请先核对最新版，当前数据不会被覆盖。</p>';
  }
  if(loaded&&!head())html+='<p class="fine">此账号还没有云端备份。</p>';
  for(const v of versions)html+='<p class="fine">'+button('view-'+v.revision,'核对第 '+v.revision+' 版')+esc(claudeTime(v.created))+' · '+Math.ceil(v.size/1024)+' KB</p>';
  return html+'<a href="#records">查找旧记录与本机副本</a></section>';
 }
 function paint(){
  const panel=document.getElementById('account-sync');
  if(panel)panel.outerHTML=card();
  if(ready)syncLabel();
 }
 async function api(path='',body){
  active();
  const ctl=new AbortController(),stop=()=>ctl.abort(),timeout=setTimeout(stop,45000);
  identityLife.signal.addEventListener('abort',stop,{once:true});
  try{
   const resp=await fetch('/api/journal'+path,{method:body?'POST':'GET',cache:'no-store',credentials:'same-origin',redirect:'error',
    signal:ctl.signal,headers:{'x-journal-owner':owner,...body?{'content-type':'application/json'}:{}},body:body?JSON.stringify(body):undefined});
   const data=await resp.json();active();
   if(!resp.ok)fail(Object.hasOwn(messages,data.error)?data.error:'unavailable');
   if(data.owner!==owner)fail('identity');
   return data;
  }catch(e){if(e.syncCode)throw e;fail('unavailable')}
  finally{clearTimeout(timeout);identityLife.signal.removeEventListener('abort',stop)}
 }
 async function list(){
  const {versions:rows}=await api();
  if(!Array.isArray(rows)||rows.length>3||rows.some((v,i)=>!Number.isSafeInteger(v.revision)||v.revision<1||!Number.isSafeInteger(v.created)||v.created>8640000000000000||!Number.isSafeInteger(v.size)||v.size<=0||v.size>8388608||i&&v.revision!==rows[i-1].revision-1))fail('unavailable');
  versions=rows;loaded=true;
 }
 const read=()=>atomic('control',false,async(t,c,m)=>{guard(m);return (await requestValue(c.get(slot)))||null});
 async function store(next){
  active();
  await atomic('control',true,async(t,c,m)=>{
   guard(m);
   if(!equalData((await requestValue(c.get(slot)))||null,cfg))fail('local');
   if(next)c.put(next,slot);else c.delete(slot);
  });
  cfg=next;
 }
 async function password(revision){
  const keys=await atomic('control',false,(t,c,m)=>{guard(m);return requestValue(c.get('accountKeys'))});
  if(!keys?.mack)fail('keys');
  const tag=new TextEncoder().encode('zwgcb/journal/v1/'+owner+'/'+revision);
  return syncBytesToText(new Uint8Array(await crypto.subtle.sign('HMAC',keys.mack,tag)));
 }
 async function download(rev){
  const {revision,payload}=await api('?revision='+rev);
  const key=await password(rev);
  if(rev!==revision||typeof payload!=='string'||payload.length>8388608)fail('corrupt');
  try{return await vaultCodec.open(new Blob([syncTextToBytes(payload)]),key)}catch{fail('corrupt')}
 }
 async function sync(enable,link=false,automatic=false){
  const expected=enable||link?head():cfg?.base;
  if(link&&!expected)fail('changed');
  if(!enable&&!link&&!bound())fail('edition');
  if(enable&&expected&&reviewed!==expected)fail('changed');
  if(enable&&expected&&!await askUser('将当前本机记录上传为新版。云端只保留最近三版，最早的一版可能会被移除。确认已核对差异？','使用本机记录',true))return;
  await list();
  if(head()!==expected)fail('changed');
  if(automatic&&hasActiveConversation()&&!disk.writeError&&!disk.errors.size){pending=true;return}
  if(disk.writeError||hasActiveConversation())fail('saving');
  let local;
  try{local=await stableSnapshot()}catch{fail('saving')}
  const {snap,m,created}=local;
  recordModel.repairMovedSources(snap);
  try{recordModel.validate(snap)}catch{fail('invalid')}
  const stats=recordModel.stats(snap);
  if(!Object.entries(stats.counts).some(([k,v])=>k!=='未提交草稿'&&v>0)&&!stats.from){
   if(expected)fail('empty');
   if(enable)await store({base:0,edition:m.active,epoch:m.epoch});
   note='写下第一份正式记录后会自动同步。';return;
  }
  const digest=await vaultCodec.hash(snap);
  const count=Object.entries(stats.counts).reduce((n,[k,v])=>k==='未提交草稿'?n:n+v,0);
  const binding={digest,edition:m.active,epoch:m.epoch,birth:m.list[m.active].created,rev:m.rev,count};
  if(!enable&&!link&&expected&&(binding.birth!==cfg.birth||m.rev<cfg.rev||count*2<cfg.count)){
   suspicious=true;fail('reduced');
  }
  suspicious=false;
  if(!enable&&!link&&digest===cfg.digest){note='已核对，内容一致。';return}
  if((enable||link)&&expected){
   const remote=await download(expected);
   if(remote.digest===digest){
    await store({...binding,base:expected,at:versions[0].created});
    note='本机和云端一致，已开启自动同步。';return;
   }
   if(link)fail('changed');
  }
  const key=await password(expected+1);
  const file=await vaultCodec.pack(snap,key,undefined,created);
  if(file.size>6*1024*1024)fail('large');
  const payload=syncBytesToText(new Uint8Array(await file.arrayBuffer()));
  await atomic('control',false,async(t,c,current)=>{
   guard(current);
   if(!equalData((await requestValue(c.get(slot)))||null,cfg))fail('local');
   if(current.rev!==m.rev||disk.writeError||disk.errors.size)fail('saving');
  });
  const v=await api('',{base:expected,payload});
  if(v.revision!==expected+1||!Number.isSafeInteger(v.created)||v.size!==payload.length)fail('unavailable');
  versions=[v,...versions].slice(0,3);
  await store({...binding,base:v.revision,at:v.created});
  reviewed=0;note='已加密同步至第 '+v.revision+' 版。';
 }
 async function act(op){
  if(busy)return;
  clearTimeout(timer);busy=true;pending=false;note=problem='';paint();
  try{
   active();
   const run=async()=>{
    cfg=await read();
    if(op==='off'){await store(null);reviewed=0;suspicious=false;note='已停止此设备的同步，本机和云端记录均保留。';return}
    if(op==='check'||op==='start'&&!bound()){await list();return}
    if(op.startsWith('view-')){
     const rev=Number(op.slice(5)),data=await download(rev);
     active();if(route!=='settings')return;
     location.hash='records';
     for(let i=0;i<80&&!(route==='records'&&document.getElementById('vault-result'));i++)await new Promise(r=>setTimeout(r,25));
     active();await vault.previewCloud({...data,source:'账号同步 · 第 '+rev+' 版'});
     if(rev===head())reviewed=rev;
     return;
    }
    await sync(op==='enable',op==='link',op==='auto'||op==='start');
   };
   if(navigator.locks)await navigator.locks.request('journal-sync:'+owner,run);else await run();
  }catch(e){
   problem=messages[e.syncCode]||messages.local;
   if(e.syncCode==='changed')try{await list()}catch{}
   if(e.syncCode==='saving'&&cfg&&!disk.writeError&&!disk.errors.size)schedule(10000);
   if(route==='records')toast(problem);
  }finally{busy=false;if(!cfg)pending=false;paint();if(pending&&cfg)schedule()}
 }
 function schedule(ms=4500){
  if(identityLife.signal.aborted)return;
  if(busy){pending=true;return}
  if(!cfg){pending=false;return}
  if(!bound()||different()||suspicious)return;
  clearTimeout(timer);pending=true;
  timer=setTimeout(()=>{
   if(busy||!navigator.onLine)return;
   // An in-progress answer is expected. Let its final local save restart the delay.
   if(hasActiveConversation()&&!disk.writeError&&!disk.errors.size){schedule();return}
   void act('auto');
  },ms);
 }
 async function start(){
  if(!owner||mode!=='idb')return;
  await act('start');
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest?.('#account-sync [data-cloud]');
  if(btn&&!busy){e.preventDefault();void act(btn.dataset.cloud)}
 });
 if(owner){
  addEventListener('offline',paint);
  addEventListener('online',()=>{if(cfg)schedule(800);else if(ready&&mode==='idb')void act('check')});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(900)});
  identityLife.signal.addEventListener('abort',()=>clearTimeout(timer));
 }
 return {card,start,schedule,issue,get updating(){return busy}};
})();
