// HTTP and HTTPS have separate local journals. Never strand an existing
// journal by redirecting an established browser, or transmit its records.
if(location.origin==='http://zwgcb.cn'){
 try{
   if(window.localStorage.length===0){
     location.replace('https://zwgcb.cn/api/update'+location.hash);
     return;
   }
 }catch{} // Unavailable storage is not proof of an empty journal.
}
const accountHost=location.origin==='https://zwgcb.cn'||['127.0.0.1','localhost'].includes(location.hostname);
const activeKey='zwgcb-account-device',nativeStore=(()=>{try{return window.localStorage;}catch{return {getItem(){throw Error('存储不可用');},setItem(){throw Error('存储不可用');},removeItem(){throw Error('存储不可用');}};}})();
if(accountHost){const loading=document.querySelector('#view');if(loading){loading.textContent='正在打开记录本…';loading.setAttribute('aria-busy','true');}}
const validAccount=u=>!!u&&typeof u.id==='string'&&/^[a-z0-9_-]{1,128}$/i.test(u.id)&&typeof u.username==='string'&&['admin','user'].includes(u.role);
function cachedAccount(){
 try{const value=JSON.parse(nativeStore.getItem(activeKey));return validAccount(value)?value:null;}catch{return null;}
}
let accountStoreLocked=false,accountVerified=false,bootClaude,guestCheckedUntil=0;
const identityLife=new AbortController();
// Cover the river while the device's account or guest history is still unknown.
const worldCurtain=document.getElementById('world-curtain');
const finishWorldBoot=()=>{
 if(!worldCurtain?.isConnected)return;
 worldCurtain.remove();
 window.dispatchEvent(new Event('stream20:scene-ready'));
};
if(worldCurtain&&accountHost&&['','#home'].includes(location.hash)){
 worldCurtain.hidden=false;
 identityLife.signal.addEventListener('abort',finishWorldBoot,{once:true});
}
const accountUser=await (async()=>{
 if(!accountHost)return null;
 const cached=cachedAccount();
 try{
   const {status,data}=await readJournalJSON('/api/auth/me',{'x-journal-boot':'1'},identityLife.signal,[4500]);
   if(status!==200&&status!==401)return cachedAccount();
   const user=status===401?null:data.user;
   if(user!==null&&!validAccount(user))return cachedAccount();
   // Another tab may have changed sessions while /me was in flight.
   if(cachedAccount()?.id!==cached?.id){location.reload();accountStoreLocked=true;return null;}
   try{if(user)nativeStore.setItem(activeKey,JSON.stringify(user));else nativeStore.removeItem(activeKey);}
   catch{accountStoreLocked=true;}
   if(status===200&&typeof data.claudeAllowed==='boolean'){
    bootClaude=data.claudeAllowed;
    // Memory only, for opening the UI. All paid requests have their own
    // server-side owner, session, grant and rate-limit checks.
    if(!user&&bootClaude&&data.guestOpen===true)guestCheckedUntil=performance.now()+300000;
   }
   accountVerified=true;return user;
 }catch{return cachedAccount();}
})();
if(accountHost){try{const pref=JSON.parse(nativeStore.getItem('zwgcb-ui'+(accountUser?':'+accountUser.id:''))||'{}');if(['dark','light'].includes(pref.theme))document.documentElement.dataset.theme=pref.theme;else delete document.documentElement.dataset.theme;}catch{}}
// A destructive logout takes the exclusive lock and checks durable data, including other tabs' writes.
const deviceLease=accountUser?'journal-device:'+accountUser.id:'';
let releaseLease=null,leaseHeld=null;
async function shareDevice(){
 if(!deviceLease||!navigator.locks)return;
 await new Promise((resolve,reject)=>{leaseHeld=navigator.locks.request(deviceLease,{mode:'shared'},()=>new Promise(done=>{releaseLease=done;resolve();}));leaseHeld.catch(reject);});
}
await shareDevice();
if(accountHost)document.querySelector('#view')?.removeAttribute('aria-busy');
// Remove the retired AI credential from this device, including the pre-account key.
try{nativeStore.removeItem('zwgcb-ai');if(accountUser)nativeStore.removeItem('zwgcb-ai:'+accountUser.id);}catch{}
const accountSuffix=accountUser?':'+accountUser.id:'';
function checkAccount(){
 if(accountStoreLocked||(accountHost&&accountUser?.id!==cachedAccount()?.id))throw Error('本机账号已变化，请刷新后继续。');
}
const scopedKey=k=>(k==='stream20-ui'?'zwgcb-ui':k.replace(/^stream20-/,'zwgcb-v20-'))+accountSuffix;
const localStorage={
 getItem:k=>nativeStore.getItem(scopedKey(k)),
 setItem:(k,v)=>{checkAccount();nativeStore.setItem(scopedKey(k),v);},
 removeItem:k=>{checkAccount();nativeStore.removeItem(scopedKey(k));}
};
if(accountHost){
 window.addEventListener('storage',e=>{
   if(e.key!==activeKey&&e.key!==null)return;
   if(e.key===null||accountUser?.id!==cachedAccount()?.id||accountUser?.role!==cachedAccount()?.role){
     accountStoreLocked=true;identityLife.abort();document.querySelector('#view')?.replaceChildren();location.reload();
   }
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
}

// A cached device profile may open the local journal, never grant AI access.
async function queryClaude(signal,code){
 if(!accountHost)throw Error('secure_site_required');
 checkAccount();
 const redeem=code!==undefined;
 const owner=AbortSignal.any([signal,identityLife.signal]);
 owner.throwIfAborted();
 if(!redeem&&!accountUser&&performance.now()<guestCheckedUntil)return true;
 const headers={'x-journal-owner':accountUser?.id||'guest'};
 let status,data;
 if(redeem){
  const r=await fetch('/api/claude/redeem',{signal:AbortSignal.any([owner,AbortSignal.timeout(10000)]),
   credentials:'same-origin',cache:'no-store',method:'POST',headers:{...headers,'content-type':'application/json'},
   body:JSON.stringify({code})});
  status=r.status;data=await r.json();
 }else{
  // The access endpoint verifies the session and supplied owner together.
  ({status,data}=await readJournalJSON('/api/claude/access',headers,owner,[6500,11000]));
 }
 owner.throwIfAborted();
 checkAccount();
 if(status!==200)throw Error(data?.error?.code||'unavailable');
 if(data.accountId!==(accountUser?.id??null)||typeof data.allowed!=='boolean')throw Error('identity_changed');
 return data.allowed;
}
const initialClaudeAccess=accountVerified&&(bootClaude??await queryClaude(identityLife.signal).catch(()=>false));
