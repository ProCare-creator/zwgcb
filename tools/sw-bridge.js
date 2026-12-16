// The 6.15 worker overwrites index.html in the background even if the new
// worker failed to download. Its separate root entry is still self-contained.
// Run before any data access, including when all external scripts are offline.
if(navigator.serviceWorker?.controller && 'caches' in window)window.waitForOldShell=(async()=>{
 const name='zwgcb-v6.15.0';
 if(!await caches.has(name))return false;
 const cache=await caches.open(name),saved=await cache.match('./');
 const text=(await saved?.text()||'').replace(/<script\b[^>]*\bsrc=["']https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^"']*["'][^>]*><\/script>\r?\n?(?=<\/body>)/i,'');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
 if(digest!=='e63cdf9dd2ba6da78b0e4461a0da1fd93a8090a80290caef33aa263fe0fba065')throw Error('Unknown previous shell');
 await cache.put('./index.html',new Response(text,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 const key='zwgcb-shell-retry',now=Date.now();
 if(Math.abs(now-Number(sessionStorage.getItem(key)))<3000)throw Error('Already retried');
 sessionStorage.setItem(key,String(now));
 location.reload();
 return true;
})().catch(()=>{
 const note=document.createElement('div'),button=document.createElement('button');
 note.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#f4f1e9;color:#253d35;padding:20vh 10vw;font:17px/1.7 system-ui';
 note.textContent='更新还没完成。请联网，保存并关闭其他自我观察本页面，然后重新打开。请保留网站数据。';
 button.textContent='重试';button.style.cssText='display:block;margin-top:24px;padding:12px 24px';
 button.onclick=()=>location.reload();note.append(button);document.body.append(note);
 return true;
});
