'use strict';
const VERSION="v7.0.0",SHELL={
 "today.js?v=0d9a228147744b8c": "0d9a228147744b8cebe575df5aee4678f0c8ad574e932c5c3c97a3cd58e125a2",
 "today.css?v=ac3bf5bb13a94cdf": "ac3bf5bb13a94cdf4c523e6de9e1934197029d7d3c4e0bb2b0f441b28e0dbfbb",
 "journal.js?v=b3364e82355c7472": "b3364e82355c7472a836d2d521b56639d0be43da1349788a2f87ed87af927fd9",
 "environment.js?v=4291a91fc21b8994": "4291a91fc21b8994243029a1a7693a096f1aae83c7df90d8e8cbce119b352185",
 "surface.js?v=19b44b384432ea2c": "19b44b384432ea2c702b6682f7514be64784b5357e6ebb9f08f368cd2dcc5866",
 "": "20068dd3eaa3f0206cf17d52d8aa49270264b94cd66a305e7a11f0ce34ef9227",
 "manifest.webmanifest": "deb61fd8232d888d0416596b858243a139ba60ea829ae505cf4e8de857dff9ab",
 "fonts/title.woff": "b4a36d8725e026a5d2420b817d4b8ebfc065a3c5813457b9fc8199a4bad287b3",
 "icons/icon-192.png": "5f7dee05cb429805c40ab1208cff36cec65b1b17f04dc6d60ae8976f6b88ed36",
 "icons/icon-512.png": "ca69002494314eca583db00f531349aa7f2bffb0261c00fa955aaaa0722df4b9",
 "icons/icon-maskable-512.png": "a67437a14a23de27fac5547730ad7dbc5965216647747be7b75bd08800923689",
 "icons/apple-touch-icon.png": "a21304a355ed34ce8f81f2ea2912ed787c3da207f9c96cd41689df8266f07cb3"
};
const CACHE='zwgcb-shell-'+VERSION+'-'+SHELL[''].slice(0,16)+'-r2';
const MEDIA='zwgcb-river-media-1';
const base=new URL(self.registration.scope);
const url=k=>new URL(k,base).href;
const media=k=>/^river\/assets\/(?:visual\/(?:spring|autumn|winter|morning|day|dusk|night)\.(?:jpg|webp)|audio\/(?:summer|spring|winter|autumn)-(?:stream|falls|wind|plants|drops|animals)\.js)$/.test(k);
const key=u=>u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.pathname.slice(base.pathname.length):null;
const sha=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
async function fresh(k){
 const r=await fetch(url(k),{cache:'reload',credentials:'omit',redirect:'error'});
 if(r.ok&&await sha(r.clone())===SHELL[k])return r;
 // Edge analytics may append a beacon to the document. Only cache the original
 // document if the entire reconstructed response passes the release digest.
 if(k===''&&r.status===200&&r.headers.get('content-type')?.startsWith('text/html')){
   const html=(await r.text()).replace(/<script\b[^>]*\bsrc=["']https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^"']*["'][^>]*><\/script>\r?\n?(?=<\/body>)/i,'');
   const headers=new Headers(r.headers);
   for(const h of ['content-length','content-encoding','etag','content-md5','digest'])headers.delete(h);
   const original=new Response(html,{headers});
   if(await sha(original.clone())===SHELL[k])return original;
 }
 throw Error('Incomplete release '+k);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // All code and the entry document have to agree before this worker can activate.
 const fetched=await Promise.all(Object.keys(SHELL).map(async k=>[k,await fresh(k)]));
 await Promise.all(fetched.map(([k,r])=>cache.put(url(k),r)));
 // The old application auto-reloads on controllerchange. Let its pages finish first.
 if(!self.registration.active)await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys()){
   if(name!==CACHE&&/^zwgcb-(?:shell-v\d|v\d+\.\d+\.\d+(?:$|-today-))/.test(name))await caches.delete(name);
 }
 await self.clients.claim();
})()));
async function resource(k,isMedia=false){
 const store=await caches.open(isMedia?MEDIA:CACHE);
 const cached=await store.match(url(k));
 if(cached)return cached;
 const r=isMedia?await fetch(url(k),{credentials:'omit',cache:'force-cache'}):await fresh(k);
 if(r.status===200&&!r.redirected&&!/text\/html/i.test(r.headers.get('content-type')||'')){
   try{await store.put(url(k),r.clone())}catch{}
 }
 return r;
}
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url),path=key(u);
 if(r.method!=='GET'||path===null||r.headers.has('Range'))return;
 if(r.mode==='navigate'&&(path===''||path==='index.html'))event.respondWith(resource(''));
 else if(Object.hasOwn(SHELL,path+u.search))event.respondWith(resource(path+u.search));
 else if(media(path))event.respondWith(resource(path,true));
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='stream20-accessed'||!Array.isArray(event.data.list))return;
 event.waitUntil((async()=>{
  const seen=new Set(event.data.list.map(x=>key(new URL(x))).filter(k=>k&&media(k)));
  for(const k of seen)try{await resource(k,true)}catch{}
  const cache=await caches.open(MEDIA);
  const keys=(await cache.keys()).map(req=>key(new URL(req.url)));
  event.source?.postMessage({type:'stream20-state',photos:keys.filter(k=>k?.includes('/visual/')).length,tracks:keys.filter(k=>k?.includes('/audio/')).length});
 })());
});
