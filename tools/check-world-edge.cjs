// Exercise the same workerd streaming implementation used on the edge. In-memory bindings only.
const {Miniflare,convertV4MiniflareOptions=options=>options}=require(process.env.MINIFLARE_PATH||'miniflare');
const {createHash,randomBytes}=require('node:crypto');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const {prepareLibrary,hash}=await import('./world-library.mjs');
 const {library,parts}=await prepareLibrary(process.argv[2]);
 const origin='https://test.invalid';
 const {buildSync}=require(process.env.ESBUILD_PATH||'esbuild');
 const bundle=buildSync({entryPoints:[path.join(__dirname,'../worker/worker.mjs')],bundle:true,format:'esm',write:false});
 const mf=new Miniflare(convertV4MiniflareOptions({
  host:'127.0.0.1',port:0,workers:[{name:'journal',modules:true,script:bundle.outputFiles[0].text,
  compatibilityDate:'2026-11-12',compatibilityFlags:['enable_request_signal'],
  kvNamespaces:['WORLD'],d1Databases:['VAULT'],bindings:{ALLOWED_ORIGIN:origin}}]
 }));
 try{
  const db=await mf.getD1Database('VAULT'),kv=await mf.getKVNamespace('WORLD');
  const token=randomBytes(32).toString('base64url'),owner='local-test';
  await db.exec('CREATE TABLE users (id TEXT, username TEXT, nickname TEXT, role TEXT, disabled INTEGER);\nCREATE TABLE sessions (user_id TEXT, token_hash BLOB, expires_at INTEGER, last_seen INTEGER);');
  await db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, 0)').bind(owner,'demo','fixture','admin').run();
  const reader='local-reader';
  await db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, 0)').bind(reader,'viewer','fixture','user').run();
  await db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?)').bind(reader,Array.from(createHash('sha256').update(token).digest()),Date.now()+3600000,Date.now()).run();
  await kv.put('catalog-v1',JSON.stringify({owner,...library}));
  const get=(url,headers={},method='GET')=>mf.dispatchFetch(origin+url,{method,headers:{cookie:'__Host-zw='+token,'x-journal-owner':reader,...headers}});
  assert.equal((await get('/api/world/catalog',{'x-journal-owner':owner})).status,403);
  const guestList=await get('/api/world/catalog',{cookie:'','x-journal-owner':'guest'});
  assert.equal(guestList.status,200);
  assert.equal((await guestList.json()).scenes.length,library.scenes.length);
  const list=await get('/api/world/catalog');
  assert.equal(list.status,200);
  const {scenes}=await list.json();assert.equal(scenes.length,library.scenes.length);
  const scene=scenes[0];
  for(const kind of ['portrait','landscape','poster','widePoster','audio']){
   const asset=library.scenes[0].files[kind],url=scene.media[kind],chunks=[];
   for(const [k,data] of parts)if(k.startsWith('m1-'+asset.h+'-')){
    await kv.put(k,Uint8Array.from(data).buffer);chunks.push(data);
   }
   const bytes=Buffer.concat(chunks);
   const guest=await get(url,{cookie:'',range:'bytes=0-1'});assert.equal(guest.status,206);
   const head=await get(url,{},'HEAD');assert.equal(head.status,200);assert.equal(+head.headers.get('content-length'),asset.size);
   for(const [start,end] of [[0,1],[asset.size-125,asset.size-1],...(chunks.length>1?[[2097100,4200000]]:[])]){
    const part=await get(url,{range:'bytes='+start+'-'+end});
    assert.equal(part.status,206);assert.equal(+part.headers.get('content-length'),end-start+1);
    assert.equal(part.headers.get('content-range'),'bytes '+start+'-'+end+'/'+asset.size);
    assert.deepEqual(Buffer.from(await part.arrayBuffer()),bytes.subarray(start,end+1));
   }
   const full=await get(url);
   assert.equal(full.status,200);assert.equal(+full.headers.get('content-length'),asset.size);
   assert.equal(hash(Buffer.from(await full.arrayBuffer())),asset.h);
   console.log('PASS workerd',kind,asset.size,'bytes');
  }
  await db.exec("UPDATE users SET disabled=1 WHERE role='user'");
  assert.equal((await get(scene.media.audio)).status,401);
  assert.equal((await get('/api/world/catalog')).status,401);
  console.log('PASS disabled reader denied on subsequent requests');
 }finally{await mf.dispose()}
})().catch(e=>{console.error(String(e).slice(0,590),e.stack?.split('\n').filter(x=>x.includes('check-world-edge')).slice(-3));process.exitCode=1});
