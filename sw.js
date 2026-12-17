'use strict';
const VERSION="v7.3.1",SHELL={
 "today.js?v=0d9a228147744b8c": "0d9a228147744b8cebe575df5aee4678f0c8ad574e932c5c3c97a3cd58e125a2",
 "today.css?v=1f77895f97e3b8d9": "1f77895f97e3b8d9b65e3f8632aefd9b8fc40ae41bb1d92415ce655271ab0d65",
 "journal.js?v=a2c69907f548dd44": "a2c69907f548dd4487257fe11104f9e4fa4ac0f5f2330b15d264514fb9a7b250",
 "environment.js?v=293dcb316271258a": "293dcb316271258a51407078e45ef66e21b2731ea2e0a00161d668ace9f7ca26",
 "surface.js?v=06df6072fdce076d": "06df6072fdce076d958f3232f6774013da13a61eb855dc5f18898ae95059e6df",
 "": "f2b1ed974a8d12fccef7eed6980bbbf3c03312b68e7cecc7a5146482980476b8",
 "manifest.webmanifest": "deb61fd8232d888d0416596b858243a139ba60ea829ae505cf4e8de857dff9ab",
 "fonts/title.woff": "b4a36d8725e026a5d2420b817d4b8ebfc065a3c5813457b9fc8199a4bad287b3",
 "icons/icon-192.png": "5f7dee05cb429805c40ab1208cff36cec65b1b17f04dc6d60ae8976f6b88ed36",
 "icons/icon-512.png": "ca69002494314eca583db00f531349aa7f2bffb0261c00fa955aaaa0722df4b9",
 "icons/icon-maskable-512.png": "a67437a14a23de27fac5547730ad7dbc5965216647747be7b75bd08800923689",
 "icons/apple-touch-icon.png": "a21304a355ed34ce8f81f2ea2912ed787c3da207f9c96cd41689df8266f07cb3"
};
const CACHE='zwgcb-shell-'+VERSION+'-'+SHELL[''].slice(0,16);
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
 // Let the browser's media cache and the HTTP Range handler serve movies.
 if(r.method!=='GET'||path===null||path.startsWith('river/assets/video/')||r.headers.has('Range'))return;
 if(r.mode==='navigate'&&(path===''||path==='index.html'))event.respondWith(resource(''));
 else if(Object.hasOwn(SHELL,path+u.search))event.respondWith(resource(path+u.search));
 else if(media(path))event.respondWith(resource(path,true));
});
self.addEventListener('message',event=>{
 // Only the dedicated update page can request early activation. A legacy
 // client's controllerchange handler may reload it with unsaved text.
 if(event.data?.type==='journal-update'&&event.ports[0]&&event.source?.type==='window'&&
    event.source.url.split('#')[0]===url('api/update')){
   event.waitUntil((async()=>{
     const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
     const waiting=self.registration.waiting?.state==='installed';
     if(waiting&&clients.some(c=>c.url.split('#')[0]!==url('api/update'))){
       event.ports[0].postMessage('busy');return;
     }
     if(waiting)await self.skipWaiting();
     event.ports[0].postMessage('ready');
   })());
   return;
 }
 if(event.data?.type!=='stream20-accessed'||!Array.isArray(event.data.list))return;
 event.waitUntil((async()=>{
  const seen=new Set(event.data.list.map(x=>key(new URL(x))).filter(k=>k&&media(k)));
  for(const k of seen)try{await resource(k,true)}catch{}
  const cache=await caches.open(MEDIA);
  const keys=(await cache.keys()).map(req=>key(new URL(req.url)));
  event.source?.postMessage({type:'stream20-state',photos:keys.filter(k=>k?.includes('/visual/')).length,tracks:keys.filter(k=>k?.includes('/audio/')).length});
 })());
});
