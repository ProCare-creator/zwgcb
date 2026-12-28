'use strict';
const VERSION="v7.10.0",SHELL={
 "today.js?v=74390a2265043e9e": "74390a2265043e9e6344542518141a833f14484a46e1f187bb188d92a923a07e",
 "today.css?v=8839b50f110cf90e": "8839b50f110cf90ef91305abd13714bc8ff08bf35897417df1e2f7d040b0360e",
 "journal.js?v=9b9f730be13eb0dc": "9b9f730be13eb0dc621cc454b3e4093fa58d007abe9ba884597976d0b717e2ef",
 "environment.js?v=436a81ee9d8c4fd0": "436a81ee9d8c4fd0df2aacbcda72a4ad91699b95ebcd56e827ceafa4689173ed",
 "surface.js?v=e330e778e2fd6939": "e330e778e2fd693926be34ba26d65e45a1addf130bbf3a46773f27a942e39be6",
 "": "998c611bfea9191a36f7667c67681d240aa6a03b06c5a46baabbdc9b224ccf0e",
 "manifest.webmanifest": "db17dbc93235788a171dc4b33234456c0bbebdfae686365ce45447e118929427",
 "fonts/title.woff": "b4a36d8725e026a5d2420b817d4b8ebfc065a3c5813457b9fc8199a4bad287b3",
 "icons/galaxy-192.png": "808f8e7173c308bbfb27c2d9324183b8efa9d2b74574a4b9d8bd4288d13897e1",
 "icons/galaxy-512.png": "a4c57d50dbf876ba937282cf63ab4ca397766a6f406499c7ac276558dd4da244",
 "icons/galaxy-maskable-512.png": "37c3df6f54df2d896e30f556666657df5758ed6fc5d2df15c18009b6637fef4f",
 "icons/galaxy-apple.png": "dde58327540956181d02104d29b56e3dcb9767f255bcd279d8be027a89920796",
 "icons/galaxy-welcome.png": "4e40eb302b4b4c22ff84285b14cb72e0856e5c78ba8eed8cc3a778cf0b148681"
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
     event.ports[0].postMessage(event.data.verify
       ? {status:'ready',version:VERSION,build:SHELL[''].slice(0,16)}
       : 'ready');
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
