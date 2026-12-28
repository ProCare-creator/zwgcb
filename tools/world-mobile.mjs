// Attach optional, privately stored mobile delivery assets to a verified edition.
import {readFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {resolve,join} from 'node:path';
import {hash,partSize} from './world-library.mjs';
export async function readMobile(pkg,output){
 const {library}=pkg,dir=resolve(output,library.revision);
 const raw=await readFile(join(dir,'delivery.json'));
 const doc=JSON.parse(raw);
 assert.equal(doc.schema,1);assert.equal(doc.revision,library.revision);
 assert.equal(doc.scenes.length,library.scenes.length);
 assert(raw.length<=1024*1024);
 const parts=new Map();
 const scenes=[];
 for(const [i,scene] of library.scenes.entries()){
  const row=doc.scenes[i];
  assert.equal(row.id,scene.id);assert.equal(row.rev,scene.rev);
  const thumb=await readFile(join(dir,row.id+'.webp'));
  assert(thumb.length<=4096&&thumb.toString('ascii',8,12)==='WEBP'&&thumb.toString('base64')===row.thumb);
  const files={};
  for(const [kind,src] of [['mobile','portrait'],['mobileWide','landscape']]){
   const f=await readFile(join(dir,row.id+'-'+kind+'.mp4'));
   assert(f.length<=partSize&&f.length>1024&&f.toString('ascii',4,8)==='ftyp'&&f.indexOf('moov')>0&&f.indexOf('moov')<f.indexOf('mdat'));
   const h=hash(f);
   files[kind]={h,size:f.length,source:scene.files[src].h};
   assert.deepEqual(row.files[kind],files[kind]);
   parts.set('m1-'+h+'-0',f);
  }
  scenes.push({id:row.id,rev:row.rev,thumb:row.thumb,files});
 }
 const checked=Buffer.from(JSON.stringify({schema:1,revision:library.revision,scenes}));
 assert(checked.equals(raw),'Unexpected fields in mobile manifest');
 pkg.mobile=doc;
 for(const [key,data] of parts)pkg.parts.set(key,data);
 return {raw,key:'delivery-v1-'+library.revision,parts};
}
