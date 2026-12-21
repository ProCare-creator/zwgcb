import {release} from './release.mjs';
// Even the 6.15 offline worker lets /api/ requests through. This page must
// remain self-contained: old navigation and asset caches may still be active.
export function updatePage(){
 return new Response(`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>更新溪流之上</title>
<style>
:root{color-scheme:light dark;background:#f4f1e9;color:#253d35;font:17px/1.7 system-ui}
main{max-width:24em;margin:16vh auto 0;padding:24px}
h1{font:600 24px serif}button{font:inherit;background:#315747;color:#fffdf6;padding:10px 24px;border:0;border-radius:12px}
@media(prefers-color-scheme:dark){:root{background:#17221e;color:#eeecdf}button{background:#bacfa6;color:#18271d}}
</style></head><body>
<main><h1>溪流之上 · ${release.version}</h1><p role="status" id="status">正在检查正式版本，请保持联网。</p>
<button hidden onclick="location.reload()">重试更新</button></main>
<script>
const statusText=document.querySelector('#status'),retry=document.querySelector('button');
const home='/'+location.hash;
const target=${JSON.stringify(release)};
async function update(){
 if(!('serviceWorker' in navigator)){location.replace(home);return}
 const sw=navigator.serviceWorker;
 const registration=await sw.register('/sw.js',{scope:'/',updateViaCache:'none'});
 if(!registration.installing)await registration.update();
 const deadline=Date.now()+90000;
 while(Date.now()<deadline){
   const worker=registration.installing||registration.waiting||registration.active;
   if(!worker||worker.state==='redundant')throw Error();
   if(worker.state==='installed'||worker.state==='activated'){
     const channel=new MessageChannel();
     const result=await new Promise(resolve=>{
       const timer=setTimeout(()=>resolve(null),1800);
       channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
       worker.postMessage({type:'journal-update',verify:true},[channel.port2]);
     });
     channel.port1.close();
     if(result==='busy'){
       statusText.textContent='新版已下载。请保存输入，关闭其他「溪流之上」标签页和桌面应用，保留本页。关闭后会自动继续。';
     }else if(registration.active===worker&&worker.state==='activated'&&!registration.installing&&!registration.waiting){
       // A failed installation may leave the old active worker answering "ready".
       if(result?.status!=='ready'||result.build!==target.build||result.version!==target.version){
         statusText.textContent='当前窗口还没启用 '+target.version+'。请检查网络，关闭其他「溪流之上」页面后重试。无需清除网站数据。';
         retry.hidden=false;return;
       }
       if(sw.controller===worker){
         try{sessionStorage.setItem('zwgcb-updated',target.version)}catch{}
         location.replace(home);return;
       }
     }else if(!result&&registration.active===worker&&!registration.installing&&!registration.waiting){
       throw Error();
     }
   }
   await new Promise(resolve=>setTimeout(resolve,700));
 }
 throw Error();
}
update().catch(()=>{
 statusText.textContent='更新尚未完成。请保持联网，保存输入并关闭其他溪流之上页面后重试。无需清除网站数据。';
 retry.hidden=false;
});
</script></body></html>`,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-frame-options':'DENY','referrer-policy':'no-referrer'}});
}
