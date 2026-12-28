// Keep the current editor mounted while a protected URL is pending.
const isClaude=hash=>/^#(?:ai|chat)(?:$|\?)/.test(hash);
const gate=$('#claude-access'),codeField=$('#claude-code'),gateError=$('#claude-error');
let challenge=null;
function setClaude(value){
 AI_ON=value;
 document.documentElement.classList.toggle('journal-no-ai',!value);
}
function closeClaude(){
 if(!challenge)return;
 const {controller,focus}=challenge;
 challenge=null;
 controller.abort();
 $('#claude-wait').hidden=true;
 gate.close();
 codeField.value='';
 gateError.textContent='';
 focus?.focus({preventScroll:true});
 requestAnimationFrame(()=>{if(!challenge)window.dispatchEvent(new CustomEvent('stream20:checking-access',{detail:false}))});
}
function cancelClaude(){
 if(!challenge)return;
 const {source}=challenge;
 closeClaude();
 history.replaceState(null,'',source);
}
function claudeRoute(event){
 const dest=location.hash;
 if(challenge){
   const old=challenge;
   closeClaude();
   if(dest===old.source||(!dest&&old.source==='#home'))return true;
 }
 if(!isClaude(dest))return false;
 const source=event?.oldURL?new URL(event.oldURL).hash||'#home':dest;
 openClaude(dest,source);
 return true;
}
function openClaude(dest,source){
 history.replaceState({claudeFrom:source},'',dest);
 const focus=document.activeElement===document.body?$('#navOther'):document.activeElement;
 challenge={dest,source,focus,controller:new AbortController(),busy:false};
 void checkClaude(challenge);
}
async function checkClaude(pending,code){
 if(pending.busy)return;
 pending.busy=true;
 gateError.textContent='';
 const submit=$('#claude-ok');
 submit.disabled=true;
 codeField.readOnly=true;
 if(!gate.open)$('#claude-wait').hidden=false;
 // A slow identity request takes precedence over an ambient movie. A
 // locally confirmed guest enters immediately without disturbing playback.
 const pause=setTimeout(()=>{
  if(challenge===pending)window.dispatchEvent(new CustomEvent('stream20:checking-access',{detail:true}));
 },180);
 try{
   const allowed=await queryClaude(pending.controller.signal,code);
   if(challenge!==pending||location.hash!==pending.dest)return;
   if(!allowed&&code!==undefined)throw Error('unavailable');
   setClaude(allowed);
   if(allowed){
     closeClaude();
     history.replaceState(null,'',location.href);
     queueMicrotask(enterRoute);
     return;
   }
   codeField.hidden=false;
   $('#claude-hint').textContent='输入邀请码，开启对话';
   submit.textContent='确认';
 }catch(e){
   if(challenge!==pending)return;
   if(e.message==='secure_site_required'){
     codeField.hidden=true;
     $('#claude-hint').textContent='Claude 需要在 HTTPS 正式站打开。新标签页与当前页面的本地记录分开保存，原记录仍在这里。';
     submit.textContent='打开正式站';
     return;
   }
   const reason={
     invalid_invite:'邀请码不正确，请重新输入',
     invite_unconfigured:'服务尚未配置邀请码，请联系管理员。',
     rate_limited:'尝试过多，请在 15 分钟后重试。',
     no_session:'登录已失效，请到账号设置重新登录。',
     identity_changed:'当前账号已变化，请刷新页面。',
     accounts_unavailable:'授权服务暂不可用，请稍后再试。'
   }[e.message];
   gateError.textContent=reason||'暂时无法确认权限，请检查网络后重试。';
   if(code===undefined){
     codeField.hidden=true;
     $('#claude-hint').textContent='未能确认使用权限';
     submit.textContent='重试';
   }
 }finally{
   clearTimeout(pause);
   if(challenge===pending){
     $('#claude-wait').hidden=true;
     pending.busy=false;
     submit.disabled=false;
     codeField.readOnly=false;
     if(!gate.open)gate.showModal();
     if(codeField.hidden)submit.focus();
     else{codeField.focus();codeField.select();}
   }
 }
}
$('#claude-form').onsubmit=e=>{
 e.preventDefault();
 if(!challenge||challenge.busy)return;
 if(!accountHost){
   const target=challenge.dest.startsWith('#ai')?'#ai':'#chat';
   window.open('https://zwgcb.cn/api/update'+target,'_blank','noopener,noreferrer');
   cancelClaude();
   return;
 }
 if(!codeField.hidden&&!codeField.value.trim()){
   gateError.textContent='请输入邀请码';codeField.focus();return;
 }
 void checkClaude(challenge,codeField.hidden?undefined:codeField.value.trim());
};
codeField.oninput=()=>gateError.textContent='';
$('#claude-cancel').onclick=cancelClaude;
gate.oncancel=e=>{e.preventDefault();cancelClaude()};
dismissOutside(gate,cancelClaude);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&challenge&&!gate.open)cancelClaude();
});
identityLife.signal.addEventListener('abort',()=>{
 setClaude(false);
 closeClaude();
 for(const r of [ai.request,ai.hypRequest,chat.request])r?.ctl.abort();
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
});
