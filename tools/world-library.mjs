// Private release tooling. Never stage the supplied directory, media or a user's journal.
import {readFile,realpath} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';

export const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const partSize=2*1024*1024;
const media={
 portrait:['video','video.mp4','hash'], landscape:['wide','wide.mp4','wideHash'],
 audio:['originalMix','ambient.m4a','mixHash'], poster:['cover','cover.jpg'], widePoster:['widePoster','wide.jpg']
};
function clean(t,max=80){
 assert(typeof t==='string'&&t.trim()&&t.length<=max&&!/[\u0000-\u001f]/.test(t),'Invalid text');
 return t.trim();
}
export async function prepareLibrary(dir,{count,expected}={}){
 const root=await realpath(resolve(dir));
 const read=async file=>{
  const source=await realpath(resolve(root,file));
  assert(source.startsWith(root+sep),'File outside source directory');
  return readFile(source);
 };
 const checks=new Map((await read('数据核验.sha256')).toString('utf8').trim().split(/\r?\n/).map(line=>[line.slice(66),line.slice(0,64)]));
 const blob=await read('catalog.json');
 assert.equal(hash(blob),checks.get('catalog.json'));
 if(expected)assert.equal(hash(blob),expected);
 const raw=JSON.parse(blob);
 assert(raw.schema===1&&raw.edition==='stream-world/1'&&Array.isArray(raw.scenes));
 const parts=new Map(),scenes=[],ids=new Set();
 for(const item of raw.scenes){
  if(item.status!=='active'||item.localOK!==true)continue;
  const {id,rev,seconds,source,media:m}=item;
  assert(/^[A-Z0-9-]{3,42}$/.test(id)&&!ids.has(id),'Invalid or duplicate scene');
  ids.add(id);
  assert(Number.isInteger(seconds)&&seconds>=30&&seconds<=60&&Number.isSafeInteger(rev)&&rev>0);
  assert(Number.isInteger(m.mixRevision)&&m.mixRevision===rev,'Regenerate edited audio before publishing');
  assert(item.lines.length>0&&item.lines.length<=12);
  const base='scenes/'+id+'/';
  assert.deepEqual(JSON.parse(await read(base+'metadata.json')),item);
  const files={};
  for(const [role,[field,name,checksum]] of Object.entries(media)){
   const file=base+name;
   assert.equal(m[field],file);
   const data=await read(file),h=hash(data),size=data.length;
   assert.equal(h,checks.get(file));
   if(checksum)assert.equal(h,m[checksum]);
   assert(size>1024&&size<=(name.endsWith('.mp4')?10485760:partSize));
   if(name.endsWith('.jpg'))assert.equal(data.readUInt16BE(0),0xffd8);
   else{
    assert.equal(data.toString('ascii',4,8),'ftyp');
    assert(data.indexOf('moov')>0&&data.indexOf('moov')<data.indexOf('mdat'),'Media must be fast-start');
   }
   files[role]={h,size};
   for(let pos=0;pos<size;pos+=partSize)parts.set('m1-'+h+'-'+pos/partSize,data.subarray(pos,pos+partSize));
  }
  scenes.push({id,rev,seconds,name:clean(item.name),region:clean(item.region),group:clean(item.group),
   pace:clean(item.pace),tags:item.tags.slice(0,12).map(t=>clean(t)),lines:item.lines.map(t=>clean(t,160)),
   source:clean(source.label,160),mark:clean(source.mark,120),files});
 }
 assert(scenes.length>0&&scenes.length<=150);
 if(count)assert.equal(scenes.length,count);
 const revision=hash(JSON.stringify(scenes));
 return {library:{schema:1,revision,scenes},parts};
}
