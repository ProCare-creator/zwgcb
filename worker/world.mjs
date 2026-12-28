import {accountSession,hasAccountCookie,withRenewal} from './accounts.mjs';

// The catalog exists only in the private binding. An immutable filename alone
// never grants access. Guests read only the publisher's active selection.
const CHUNK=2*1024*1024;
// Keep open-ended mobile playback requests short on Chromium. In high-latency
// connections a cancelled large response can still delay the next small GET.
// Full downloads, explicit byte ranges, Safari probes and the source files
// keep their original semantics. The player resumes from Content-Range.
const PLAYBACK_WINDOW=256*1024;
const types={portrait:'video/mp4',landscape:'video/mp4',poster:'image/jpeg',widePoster:'image/jpeg',audio:'audio/mp4'};
const mobileKinds={mobile:'portrait',mobileWide:'landscape'};
const fileRoute=/^\/api\/world\/media\/([A-Z0-9-]{3,42})\/(portrait|landscape|poster|widePoster|audio|mobile|mobileWide)\/([a-f0-9]{64})$/;
// A transport copy is valid only for an exact, currently published original.
// Older catalogs and partial releases continue to work with their original files.
async function mobileIndex(store,doc){
 if(!/^[a-f0-9]{64}$/.test(doc.revision))return null;
 try{
  const index=await store.get('delivery-v1-'+doc.revision,'json');
  if(index?.schema!==1||index.revision!==doc.revision||!Array.isArray(index.scenes)||index.scenes.length!==doc.scenes.length)return null;
  const byId=new Map();
  for(const [i,scene] of doc.scenes.entries()){
   const row=index.scenes[i];
   if(row?.id!==scene.id||row.rev!==scene.rev)return null;
   for(const [kind,source] of Object.entries(mobileKinds)){
    const f=row.files?.[kind];
    if(!f||f.source!==scene.files[source].h||!/^[a-f0-9]{64}$/.test(f.h)||!Number.isSafeInteger(f.size)||f.size<=0||f.size>CHUNK)return null;
   }
   byId.set(scene.id,row);
  }
  return byId;
 }catch{return null}
}
const policy={
 'Cache-Control':'private, no-store, no-transform',
 'Cross-Origin-Resource-Policy':'same-origin',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'Vary':'Cookie, Origin'
};
function selectRange(request,size,etag){
 const h=request.headers.get('range');
 const cond=request.headers.get('if-range');
 if(request.method==='HEAD'||!h||cond&&cond!==etag)return {start:0,end:size-1,status:200};
 const m=/^bytes=(\d*)-(\d*)$/i.exec(h.trim());
 if(!m||!m[1]&&!m[2])return null;
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 return start>=size||end<start?null:{start,end,status:206};
}
async function deliver(store,request,asset,kind){
 const {size,h}=asset;
 if(!Number.isSafeInteger(size)||size<=0||size>10*1024*1024)throw Error('byte length');
 const etag='"'+h+'"';
 const headers=new Headers({...policy,'Content-Type':types[mobileKinds[kind]||kind],'Accept-Ranges':'bytes','ETag':etag});
 const r=selectRange(request,size,etag);
 if(!r){
  headers.set('Content-Range','bytes */'+size);
  return new Response(null,{status:416,headers});
 }
 const {start,status}=r;
 const bounded=status===206&&mobileKinds[kind]&&request.headers.get('sec-fetch-dest')==='video'&&
   /^bytes=\d+-$/i.test(request.headers.get('range')||'')&&
   /\b(?:Chrome|HeadlessChrome|Chromium)\/\d+/.test(request.headers.get('user-agent')||'');
 const end=bounded?Math.min(r.end,start+PLAYBACK_WINDOW-1):r.end,length=end-start+1;
 headers.set('Content-Length',String(length));
 if(status===206)headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
 if(request.method==='HEAD')return new Response(null,{headers});
 const first=Math.floor(start/CHUNK),last=Math.floor(end/CHUNK);
 const part=async i=>{
  const buf=await store.get('m1-'+h+'-'+i,{type:'arrayBuffer',cacheTtl:86400});
  const offset=i*CHUNK;
  if(!buf||buf.byteLength!==Math.min(CHUNK,size-offset))throw Error('media unavailable');
  return new Uint8Array(buf).subarray(Math.max(0,start-offset),end-offset+1);
 };
 const firstBytes=await part(first);
 if(first===last)return new Response(firstBytes,{status,headers});
 // FixedLengthStream preserves byte counts for seeking on Safari. Only keep
 // the current part live, and stop reading KV as soon as the client leaves.
 const {readable,writable}=typeof FixedLengthStream==='function'
  ?new FixedLengthStream(length):new TransformStream();
 const writer=writable.getWriter();
 void (async()=>{
  try{
   await writer.write(firstBytes);
   for(let i=first+1;i<=last;i++){
    if(request.signal.aborted)throw Error('closed');
    await writer.write(await part(i));
   }
   await writer.close();
  }catch{await writer.abort(new Error('media interrupted')).catch(()=>{})}
 })();
 return new Response(readable,{status,headers});
}
export async function world(request,env){
 const deny=status=>new Response(null,{status,headers:policy});
 try{
  if(!['GET','HEAD'].includes(request.method))return deny(405);
  const url=new URL(request.url),origin=request.headers.get('origin');
  if(!env.ALLOWED_ORIGIN||url.origin!==env.ALLOWED_ORIGIN||origin!==null&&origin!==env.ALLOWED_ORIGIN||
    request.headers.get('sec-fetch-site')==='cross-site')return deny(403);
  const catalog=url.pathname==='/api/world/catalog',match=fileRoute.exec(url.pathname);
  if(url.search||!catalog&&!match)return deny(404);
  const session=await accountSession(request,env);
  if(!session&&hasAccountCookie(request))return deny(401);
  const user=session?.user;
  if(user&&(!['admin','user'].includes(user.role)||!user.id))return deny(403);
  if(catalog&&request.headers.get('x-journal-owner')!==(user?.id||'guest'))return deny(403);
  if(!env.WORLD)return deny(503);
  const [doc,publisher]=await Promise.all([
   env.WORLD.get('catalog-v1','json'),
   user?.role==='admin'?user:env.VAULT.prepare("SELECT id FROM users WHERE role='admin' AND disabled=0").first()
  ]);
  if(doc?.schema!==1||!Array.isArray(doc.scenes)||!doc.scenes.length||doc.scenes.length>150)return deny(503);
  // The owner identifies the publisher. Readers use their own journal identity.
  if(!publisher?.id||doc.owner!==publisher.id)return deny(403);
  const compact=(catalog?request.headers.get('x-world-delivery')==='1':!!mobileKinds[match[2]])?
    await mobileIndex(env.WORLD,doc):null;
  if(catalog){
   const scenes=doc.scenes.map(s=>{
    const {id,rev,name,region,seconds,lines,group,pace,tags,source,mark}=s;
    const media=Object.fromEntries(Object.keys(types).map(kind=>{
     const asset=s.files[kind];
     if(!/^[a-f0-9]{64}$/.test(asset.h))throw Error('unpublished');
     return [kind,'/api/world/media/'+id+'/'+kind+'/'+asset.h];
    }));
    const copy=compact?.get(id);
    if(copy)for(const k of Object.keys(mobileKinds))media[k]='/api/world/media/'+id+'/'+k+'/'+copy.files[k].h;
    const thumb=typeof copy?.thumb==='string'&&copy.thumb.length<=5464&&/^UklGR[A-Za-z0-9+/]+=*$/.test(copy.thumb)?copy.thumb:undefined;
    return {id,rev,name,region,seconds,lines,group,pace,tags,source,mark,media,thumb};
   });
   const response=request.method==='HEAD'?new Response(null,{headers:policy}):
    Response.json({schema:1,revision:doc.revision,scenes},{headers:policy});
   return withRenewal(response,session);
  }
  const [,id,kind,h]=match,item=doc.scenes.find(x=>x.id===id);
  const asset=mobileKinds[kind]?compact?.get(id)?.files[kind]:item?.files[kind];
  if(!item||asset?.h!==h)return deny(404);
  return withRenewal(await deliver(env.WORLD,request,asset,kind),session);
 }catch{return deny(503)}
}
