// Run locally only. Default is an offline check. No extra files leave the source folder.
import {readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {strict as assert} from 'node:assert';
import {prepareLibrary,hash} from './world-library.mjs';
import {readMobile} from './world-mobile.mjs';

const [dir,n,expected,mode='check',previous='empty',output,expectedMobile]=process.argv.slice(2);
assert(dir&&/^\d+$/.test(n)&&+n>0&&/^[\da-f]{64}$/.test(expected));
const mobile=['check-mobile','publish-mobile','verify-mobile'].includes(mode);
assert(mobile||['check','inspect','publish','verify'].includes(mode));
const pkg=await prepareLibrary(dir,{count:+n,expected});
const delivery=mobile?await readMobile(pkg,output):null;
const {library}=pkg,parts=delivery?.parts||pkg.parts;
if(mobile){
 const digest=hash(delivery.raw);
 console.log('Mobile delivery manifest',digest);
 assert(previous===library.revision&&(mode==='check-mobile'||expectedMobile===digest),'Check the edition and mobile digest');
}
const total=[...parts.values()].reduce((a,c)=>a+c.length,0);
console.log(library.scenes.length,'scenes',total,'bytes',parts.size,'immutable parts',library.revision);
if(mode==='check'||mode==='check-mobile')process.exit(0);
const auth=process.env.CLOUDFLARE_API_TOKEN;
assert(auth,'No Cloudflare credentials configured');
const config=JSON.parse(await readFile(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
const ns=config.kv_namespaces.find(x=>x.binding==='WORLD').id;
const vault=config.d1_databases.find(x=>x.binding==='VAULT').database_id;
assert(/^[a-f0-9]{32}$/.test(ns)&&/^[a-f0-9-]{36}$/.test(vault));
async function api(path,{method='GET',data,json=false,optional=false,raw=false}={}){
 for(let attempt=0;attempt<6;attempt++){
  let code=0;
  try{
   const resp=await fetch('https://api.cloudflare.com/client/v4/'+path,{
    method,redirect:'error',signal:AbortSignal.timeout(75000),
    headers:{Authorization:'Bearer '+auth,...data?{'Content-Type':json?'application/json':'application/octet-stream'}:{}},body:data});
   code=resp.status;
   if(optional&&code===404){await resp.body?.cancel();return null}
   if(code===429||code>=500){await resp.body?.cancel();throw Error('busy')}
   if(!resp.ok){await resp.body?.cancel();throw Error('cf '+method+' failed, status '+code)}
   if(raw)return Buffer.from(await resp.arrayBuffer());
   const r=await resp.json();
   if(!r.success)throw Error('service refused request');
   return r.result;
  }catch(e){
   if((code>=400&&code<500&&code!==429)||attempt===5)throw Error('Cloudflare '+method+' failed: '+(code||e.cause?.code||e.name));
   await delay(Math.min(25000,1450*2**attempt)+Math.floor(Math.random()*800));
  }
 }
}
const accounts=await api('accounts');
assert.equal(accounts.length,1,'Expected one account');
const path='accounts/'+accounts[0].id;
const space=path+'/storage/kv/namespaces/'+ns;
const identity=await api(space);
assert.equal(identity.title,'zwgcb-world-private');
const admin=(await api(path+'/d1/database/'+vault+'/query',{method:'POST',json:true,
 data:JSON.stringify({sql:"SELECT id,disabled FROM users WHERE role='admin' LIMIT 2"})}))[0].results;
assert(admin.length===1&&!admin[0].disabled&&/^[a-zA-Z0-9_-]{1,128}$/.test(admin[0].id),'A single active owner is required');
const owner=admin[0].id;
const get=(key,optional=false)=>api(space+'/values/'+key,{raw:true,optional});
const put=(key,data)=>api(space+'/values/'+key,{method:'PUT',data});
const head=async()=>{
 const b=await get('catalog-v1',true);
 if(b===null)return 'empty';
 const p=JSON.parse(b);
 assert(p.owner===owner&&p.schema===1&&p.revision===hash(JSON.stringify(p.scenes)),'Check owner and catalog');
 return p.revision;
};
const before=await head();
console.log('Owner and namespace verified. Current revision:',before);
if(mode==='inspect')process.exit(0);
const verify=mode==='verify'||mode==='verify-mobile';
assert(verify?before===library.revision:before===previous||before===library.revision,'Check the current revision first');
if(mobile){
 const prior=await get(delivery.key,true);
 assert(before===library.revision&&(!prior||prior.equals(delivery.raw)),'Keep the existing active delivery set');
}
const existing=await api(space+'/keys?prefix=m1-&limit=1000');
const keys=new Set(existing.map(k=>k.name));
const work=[...parts.entries()];
let uploaded=0,checked=0,stopped=false;
async function pump(){
 while(work.length&&!stopped){
  const [k,data]=work.shift();
  if(!keys.has(k)&&!verify){await put(k,data);uploaded++}
  // No manifest ever points at unverified bytes, including after an interrupted transfer.
  let ok=false;
  for(let j=0;j<4&&!ok;j++){
   const b=await get(k,true);
   if(b&&b.equals(data)){ok=true;break}
   if(!b){await delay([2000,8000,55000,0][j]);continue}
   throw Error('Different bytes under immutable key');
  }
  assert(ok,'A media part is missing');
  checked++;
  if(checked%10===0||checked===1||checked===parts.size)console.log('Checked',checked,'of',parts.size,'new',uploaded);
 }
}
await Promise.all(Array.from({length:3},()=>pump().catch(e=>{stopped=true;throw e})));
if(mobile){
 // Never replace catalog-v1 or any original. This optional overlay only
 // becomes visible once all compact variants have been read back.
 assert.equal(await head(),before,'Active edition changed');
 const prior=await get(delivery.key,true);
 assert(!prior||prior.equals(delivery.raw),'Conflicting mobile manifest');
 if(!verify&&!prior)await put(delivery.key,delivery.raw);
 assert((await get(delivery.key)).equals(delivery.raw),'Mobile catalog readback mismatch');
 assert.equal(await head(),before,'Check active edition');
 console.log('Verified optional mobile variants',checked,'new',uploaded,'original catalog unchanged');
 process.exit(0);
}
const release=Buffer.from(JSON.stringify({owner,...library}));
if(!verify&&before!==library.revision){
 assert((await head())===before,'Catalog changed during upload');
 const version='catalog-v1-'+library.revision;
 await put(version,release);
 assert((await get(version)).equals(release));
 await put('catalog-v1',release);
}
assert((await get('catalog-v1')).equals(release),'Catalog readback mismatch');
console.log('Verified private library',library.revision);
