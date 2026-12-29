'use strict';
const VERSION="v7.10.4",SHELL={
 "today.js?v=74390a2265043e9e": "74390a2265043e9e6344542518141a833f14484a46e1f187bb188d92a923a07e",
 "today.css?v=8bec6a560d1e32fc": "8bec6a560d1e32fcba3c63671adab6690b6dcf628ed3cf6e97dc99ca07f43c88",
 "journal.js?v=e916f76dfa5ac796": "e916f76dfa5ac79696a51576cdf51b4a78ce7db6a23d6cbfa4b208b681ccf4f7",
 "environment.js?v=e8c4a43f20947dfc": "e8c4a43f20947dfc326814dd0cea04e3741d0bce9b163b4516c20ac97a99afc2",
 "surface.js?v=57706123ace483d8": "57706123ace483d8375f042dc3eb0f37d1bf7771dea2fa44b5ac7b27876e6466",
 "": "b57e7cc71480d90ef7b64a91e2dc476821dc635ef595fb87ddb90d407bdfafaa",
 "manifest.webmanifest": "db17dbc93235788a171dc4b33234456c0bbebdfae686365ce45447e118929427",
 "fonts/title.woff": "b4a36d8725e026a5d2420b817d4b8ebfc065a3c5813457b9fc8199a4bad287b3",
 "icons/galaxy-192.png": "808f8e7173c308bbfb27c2d9324183b8efa9d2b74574a4b9d8bd4288d13897e1",
 "icons/galaxy-512.png": "a4c57d50dbf876ba937282cf63ab4ca397766a6f406499c7ac276558dd4da244",
 "icons/galaxy-maskable-512.png": "37c3df6f54df2d896e30f556666657df5758ed6fc5d2df15c18009b6637fef4f",
 "icons/galaxy-apple.png": "dde58327540956181d02104d29b56e3dcb9767f255bcd279d8be027a89920796",
 "icons/galaxy-welcome.webp": "8ae3225aa9f9be6c6b4fcdb3b7849f83357e96cc9f96ff863a76d48c300206e2"
};
const CACHE='zwgcb-shell-'+VERSION+'-'+SHELL[''].slice(0,16);
// System launcher icons are unused by the journal UI. Keep any verified copies
// across upgrades and serve new ones on demand through the same integrity check.
const launcher=k=>/^icons\/galaxy-(?:maskable-)?512\.png$/.test(k);
const MEDIA='zwgcb-river-media-1';
const base=new URL(self.registration.scope);
const url=k=>new URL(k,base).href;
const media=k=>/^river\/assets\/(?:visual\/(?:spring|autumn|winter|morning|day|dusk|night)\.(?:jpg|webp)|audio\/(?:summer|spring|winter|autumn)-(?:stream|falls|wind|plants|drops|animals)\.js)$/.test(k);
const key=u=>u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.pathname.slice(base.pathname.length):null;
const sha=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
async function fresh(k,reuse=false){
 const r=await fetch(url(k),{cache:reuse?'force-cache':'reload',credentials:'omit',redirect:'error',priority:reuse?'low':'auto'});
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
 // A stale browser cache is never sufficient to install a release.
 if(reuse&&r.ok)return fresh(k);
 throw Error('Incomplete release '+k);
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Reuse only byte-verified shell files, never API responses, drafts or video.
 // Limit background connections so installation cannot starve a foreground draw.
 const names=(await caches.keys()).filter(n=>n!==CACHE&&n.startsWith('zwgcb-shell-v'));
 const old=names.length?await caches.open(names.at(-1)):null;
 const queue=Object.keys(SHELL).filter(k=>!launcher(k));
 const total=queue.length;
 let done=0;
 const announce=async()=>{
  const message={type:'journal-install',version:VERSION,build:SHELL[''].slice(0,16),done:++done,total};
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows)client.postMessage(message);
 };
 async function copy(){
  while(queue.length){
   const k=queue.shift();
   let r=await cache.match(url(k))||await old?.match(url(k));
   if(!r||await sha(r.clone())!==SHELL[k])r=await fresh(k,true);
   await cache.put(url(k),r);
   await announce().catch(()=>{});
  }
 }
 await Promise.all([copy(),copy()]);
 if(old)for(const k of Object.keys(SHELL).filter(launcher)){
  try{
   const r=await old.match(url(k));
   if(r&&await sha(r.clone())===SHELL[k])await cache.put(url(k),r);
  }catch{} // Optional shortcuts must not delay or prevent activation.
 }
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
 const r=isMedia?await fetch(url(k),{credentials:'omit',cache:'force-cache',priority:'low'}):await fresh(k);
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
 // Read-only version query. Only an installed worker can be reported as ready
 // by Settings. Early activation still belongs exclusively to /api/update.
 if(event.data?.type==='journal-version'&&event.ports[0]&&event.source?.type==='window'){
  event.ports[0].postMessage({version:VERSION,build:SHELL[''].slice(0,16)});
  return;
 }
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
