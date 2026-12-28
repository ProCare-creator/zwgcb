import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from './worker.mjs';
import {sessionVault,adminCookie} from './session-fixture.mjs';

const base='https://example.test',admin='fixture-admin';
const CHUNK=2*1024*1024;
const handle=createHandler(),hash='1'.repeat(64),data=Buffer.alloc(CHUNK*2+105);
for(let i=0;i<data.length;i++)data[i]=i%199;
const kinds=['portrait','landscape','audio','poster','widePoster'];
const media='/api/world/media/TEST-01/portrait/'+hash,catalog='/api/world/catalog';
function fixture(){
 const doc={owner:admin,schema:1,revision:'x',scenes:[{id:'TEST-01',seconds:41,
  files:Object.fromEntries(kinds.map(k=>[k,{size:data.length,h:hash}]))}]};
 const reads=[];
 const env={VAULT:sessionVault,ALLOWED_ORIGIN:base,WORLD:{async get(k){
  reads.push(k);
  if(k==='catalog-v1')return doc;
  if(!k.startsWith('m1-'+hash+'-'))throw Error('Invalid path');
  const pos=Number(k.split('-')[2])*CHUNK;
  return Uint8Array.from(data.subarray(pos,pos+CHUNK)).buffer;
 }}};
 const req=(url=media,headers={},method='GET')=>handle(new Request(base+url,{method,headers:{
  cookie:adminCookie,'x-journal-owner':admin,...headers}}),env);
 return {doc,reads,env,req};
}
test('Reject stale, cross-origin and mismatched catalog requests',async()=>{
 const {req,env,reads,doc}=fixture();
 for(const path of [catalog,media,media.replace('portrait','audio'),media.replace('portrait','poster')]){
  for(const method of ['GET','HEAD']){
   for(const [headers,status] of [[{cookie:'__Host-zw='+'e'.repeat(43)},401],[{origin:'https://elsewhere.test'},403],[{'sec-fetch-site':'cross-site'},403]]){
    const r=await req(path,headers,method);
    assert.equal(r.status,status);assert.match(r.headers.get('cache-control'),/no-store/);
    assert.equal(await r.text(),'');
   }
  }
 }
 assert.equal((await req(catalog,{'x-journal-owner':'older'})).status,403);
 assert.equal((await req(media,{},'POST')).status,405);
 assert.deepEqual(reads,[]);
 doc.owner='another';
 assert.equal((await req(media)).status,403);
 assert.equal((await req(catalog)).status,403);
 assert.deepEqual(reads,['catalog-v1','catalog-v1']);
});
test('Guests see the same selected scenes without an account or publisher details',async()=>{
 const {req,env,doc}=fixture();
 env.VAULT={prepare:sql=>{assert.match(sql,/role='admin' AND disabled=0/);return {first:async()=>({id:admin})}}};
 const guest={cookie:'','x-journal-owner':'guest'};
 assert.equal((await req(catalog,{cookie:''})).status,403);
 const response=await req(catalog,guest),list=await response.json();
 assert.equal(response.status,200);assert.equal(response.headers.get('set-cookie'),null);
 assert.equal(list.owner,undefined);assert.equal(list.scenes[0].files,undefined);
 for(const path of Object.values(list.scenes[0].media)){
  const r=await req(path,{cookie:'',range:'bytes=0-1'});assert.equal(r.status,206);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),data.subarray(0,2));
 }
 doc.owner='disabled';
 assert.equal((await req(catalog,guest)).status,403);
 assert.equal((await req(media,guest)).status,403);
});
test('Ordinary accounts read the published library under their own identity',async()=>{
 const {req,env,reads,doc}=fixture();
 const reader={id:'reader',role:'user',last_seen:Date.now()};
 const headers={'x-journal-owner':reader.id};
 env.VAULT={prepare:sql=>sql.includes('FROM sessions')
  ?{bind:()=>({first:async()=>reader})}:{first:async()=>({id:admin})}};
 assert.equal((await req(catalog)).status,403);
 assert.deepEqual(reads,[]);
 const list=await req(catalog,headers);
 assert.equal(list.status,200);
 const body=await list.json();
 assert.equal(body.owner,undefined);
 for(const kind of kinds){
  const path=body.scenes[0].media[kind];
  const res=await req(path,{range:'bytes=0-1'});
  assert.equal(res.status,206);
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),data.subarray(0,2));
 }
 doc.owner=reader.id;
 assert.equal((await req(catalog,headers)).status,403);
 assert.equal((await req(media)).status,403);
 doc.owner=admin;
 reader.role='unknown';
 assert.equal((await req(catalog,headers)).status,403);
 assert.equal((await req(media)).status,403);
});
test('Only listed immutable media and fields are published',async()=>{
 const {req,env,reads,doc}=fixture();
 doc.scenes[0].internal='not for the client';
 const r=await req(catalog),body=await r.json();
 assert.equal(r.status,200);assert.equal(body.owner,undefined);
 assert.equal(body.scenes[0].internal,undefined);assert.equal(body.scenes[0].files,undefined);
 assert.equal(body.scenes[0].media.portrait,media);
 for(const path of [media+'?x=1',media.replace('TEST','OTHER'),media.replace(hash,'2'.repeat(64)),media.replace('portrait','other'),'/api/world/private']){
  assert.equal((await req(path)).status,404);
 }
 for(const [kind,type] of Object.entries({portrait:'video/mp4',landscape:'video/mp4',audio:'audio/mp4',poster:'image/jpeg',widePoster:'image/jpeg'})){
  const h=await req(media.replace('portrait',kind),{},'HEAD');
  assert.equal(h.headers.get('content-type'),type);
  assert.equal(h.headers.get('content-length'),String(data.length));
  assert.equal(h.headers.get('cross-origin-resource-policy'),'same-origin');
  assert.equal(await h.text(),'');
 }
 assert(reads.every(k=>k==='catalog-v1'));
 env.WORLD.get=async k=>k==='catalog-v1'?doc:null;
 assert.equal((await req(media)).status,503);
 delete env.WORLD;
 assert.equal((await req(media)).status,503);
});
test('Chromium mobile playback yields between pieces, supports seeks and preserves all explicit byte requests',async()=>{
 const {req,env,doc}=fixture(),revision='c'.repeat(64),small='d'.repeat(64);
 doc.revision=revision;doc.scenes[0].rev=3;
 const size=729023,bytes=data.subarray(0,size);
 const file={size,h:small,source:hash};
 const row={id:'TEST-01',rev:3,files:{mobile:file,mobileWide:file}};
 const get=env.WORLD.get;
 env.WORLD.get=async key=>key==='delivery-v1-'+revision?{schema:1,revision,scenes:[row]}:
  key==='m1-'+small+'-0'?Uint8Array.from(bytes).buffer:get(key);
 const {media:urls}=(await (await req(catalog,{'x-world-delivery':'1'})).json()).scenes[0];
 const movie={'user-agent':'Mozilla/5.0 Chrome/144.0.0.0 Mobile Safari/537.36','sec-fetch-dest':'video'};
 for(const path of [urls.mobile,urls.mobileWide]){
  let start=0;
  const chunks=[];
  while(start<size){
   const r=await req(path,{...movie,range:'bytes='+start+'-'});
   assert.equal(r.status,206);
   const n=Math.min(256*1024,size-start);
   assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+(start+n-1)+'/'+size);
   assert.equal(r.headers.get('content-length'),String(n));
   assert.equal(r.headers.get('etag'),'"'+small+'"');
   assert.match(r.headers.get('cache-control'),/no-store/);
   chunks.push(Buffer.from(await r.arrayBuffer()));start+=n;
  }
  assert.deepEqual(Buffer.concat(chunks),bytes);
  for(const [extra,a,b,status] of [
   [{range:'bytes=19751-'},19751,19751+262144,206],
   [{range:'bytes=0-','user-agent':'Mozilla/5.0 HeadlessChrome/144.0.0.0'},0,262144,206],
   [{range:'bytes=0-1'},0,2,206],
   [{range:'bytes=15-552000'},15,552001,206],
   [{range:'bytes=-380000'},size-380000,size,206],
   [{range:'bytes=5-','user-agent':'Safari/605.1'},5,size,206],
   [{range:'bytes=0-','sec-fetch-dest':'empty'},0,size,206],
   [{range:'bytes=12-','if-range':'"previous"'},0,size,200],
   [{},0,size,200]]){
   const r=await req(path,{...movie,...extra});
   assert.equal(r.status,status);assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes.subarray(a,b));
  }
  assert.equal((await req(path,{...movie,range:'bytes='+size+'-'})).status,416);
  assert.equal((await req(path,{...movie,cookie:'__Host-zw='+'e'.repeat(43),range:'bytes=262144-'})).status,401);
 }
 const original=await req(urls.portrait,{...movie,range:'bytes=0-'});
 assert.equal(original.headers.get('content-length'),String(data.length));
 await original.arrayBuffer();
});
test('Mobile overlays are opt-in, bound to the active edition and originals, range accessible and fail back safely',async()=>{
 const {req,env,doc}=fixture(),revision='a'.repeat(64),small='b'.repeat(64);
 doc.revision=revision;doc.scenes[0].rev=3;
 const file={size:1024,h:small,source:hash};
 const row={id:'TEST-01',rev:3,thumb:'UklGRabc',files:{mobile:file,mobileWide:file}};
 const supplemental={schema:1,revision,scenes:[row]};
 const get=env.WORLD.get;
 env.WORLD.get=async k=>k==='delivery-v1-'+revision?supplemental:k==='m1-'+small+'-0'?Uint8Array.from(data.subarray(0,1024)).buffer:get(k);
 const list=async(keys={'x-world-delivery':'1'})=>(await (await req(catalog,keys)).json()).scenes[0];
 const legacy=await list({});assert(!legacy.thumb&&!legacy.media.mobile);
 const first=await list();assert.equal(first.thumb,row.thumb);
 assert.equal(first.media.poster,legacy.media.poster);
 for(const k of ['mobile','mobileWide']){
  const url=first.media[k];assert.equal(url,'/api/world/media/TEST-01/'+k+'/'+small);
  const r=await req(url,{range:'bytes=7-19'});
  assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes 7-19/1024');
  assert.equal(r.headers.get('content-type'),'video/mp4');
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),data.subarray(7,20));
  assert.equal((await req(url,{cookie:'__Host-zw=expired'})).status,401);
  assert.equal((await req(url.replace(small,hash))).status,404);
  assert.equal((await req(url,{origin:'https://wrong.invalid'})).status,403);
 }
 row.thumb='https://wrong.invalid/';assert.equal((await list()).thumb,undefined);
 row.rev=4;assert.equal((await list()).media.mobile,undefined);
 row.rev=3;file.source='0'.repeat(64);
 assert.equal((await req(first.media.mobile)).status,404);
 assert.equal((await req(media,{},'HEAD')).status,200);
 file.source=hash;doc.revision='c'.repeat(64);
 assert.equal((await list()).media.mobile,undefined);
 assert.equal((await req(first.media.mobile)).status,404);
});
test('Safari probe, suffix, chunk boundary, seek, full length and invalid ranges',async()=>{
 const {req,reads}=fixture();
 for(const [range,start,end] of [['0-1',0,1],['-18',data.length-18,data.length-1],[(CHUNK-7)+'-'+(CHUNK+7),CHUNK-7,CHUNK+7],[(2*CHUNK)+'-',CHUNK*2,data.length-1],['10-99999999',10,data.length-1]]){
  reads.length=0;
  const r=await req(media,{range:'bytes='+range});
  assert.equal(r.status,206);assert.equal(r.headers.get('content-range'),'bytes '+start+'-'+end+'/'+data.length);
  assert.equal(+r.headers.get('content-length'),end-start+1);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),data.subarray(start,end+1));
  assert.equal(reads.length,2+Math.floor(end/CHUNK)-Math.floor(start/CHUNK));
 }
 for(const range of ['bytes=3-2','bytes=0-2,5-7','bytes=-0','bytes=-','bytes='+data.length+'-']){
  const r=await req(media,{range});assert.equal(r.status,416);
  assert.equal(r.headers.get('content-range'),'bytes */'+data.length);
 }
 for(const headers of [{},{range:'bytes=15-20','if-range':'"old"'}]){
  const r=await req(media,headers);assert.equal(r.status,200);
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),data);
 }
});
