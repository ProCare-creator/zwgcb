import {mkdir,copyFile,readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Cloudflare builds only from committed assets. Never copy an entire local folder.
const root=new URL('./',import.meta.url), dist=new URL('./dist/',root);
const sw=await readFile(new URL('sw.js',root),'utf8');
const shell=JSON.parse(sw.match(/SHELL=(\{[\s\S]*?\n\});/)[1]);
const allowed=['index.html','manifest.webmanifest','fonts/title.woff','surface.js','today.js','today.css','environment.js','journal.js','icons/galaxy-192.png','icons/galaxy-512.png','icons/galaxy-maskable-512.png','icons/galaxy-apple.png','icons/galaxy-welcome.webp'];
for(const [ref,expected] of Object.entries(shell)){
 const name=ref.split('?')[0]||'index.html';
 if(!allowed.includes(name))throw Error('Unknown asset '+name);
 const bytes=await readFile(new URL(name,root));
 if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Rebuild the release with npm run build:page. Mismatch in '+name);
 if(name==='index.html'&&bytes.length>380000)throw Error('Document too large');
}
if(Object.keys(shell).length!==allowed.length)throw Error('Incomplete shell');
allowed.push('sw.js','fonts/ofl.txt','icons/galaxy-welcome.png');
for(const id of ['morning','day','dusk','night','spring','autumn','winter']){
 for(const ext of ['jpg','webp'])allowed.push('river/assets/visual/'+id+'.'+ext);
}
for(const key of ['spring','morning','day','autumn','winter']){
 const file='river/assets/video/'+key+'.mp4';
 const bytes=await readFile(new URL(file,root));
 if(bytes.length>10*1024*1024||bytes.toString('ascii',4,8)!=='ftyp'||bytes.indexOf('moov')<0||bytes.indexOf('moov')>bytes.indexOf('mdat'))
  throw Error('Expected a fast-start mobile MP4: '+file);
 allowed.push(file);
}
for(const season of ['spring','summer','autumn','winter']){
 for(const track of season==='winter'?['stream','falls','wind']:['stream','falls','wind','plants','drops','animals'])
  allowed.push('river/assets/audio/'+season+'-'+track+'.js');
}
for(const name of allowed){
 const to=new URL(name,dist);
 await mkdir(new URL('./',to),{recursive:true});
 await copyFile(new URL(name,root),to);
}
// Let the edge compress the bundles on the wire. They carry integrity hashes
// and are verified again after decompression by the offline installer.
const headers=['/*','  X-Content-Type-Options: nosniff','  Referrer-Policy: same-origin',
 '/river/assets/*','  Cache-Control: public, max-age=604800'];
for(const name of ['',...allowed.filter(f=>!f.startsWith('river/'))]){
 const compress=/\.(css|js)$/.test(name)&&name!=='sw.js';
 headers.push('/'+name,'  Cache-Control: no-cache'+(compress?'':', no-transform'));
 if(name==='sw.js')headers.push('  Service-Worker-Allowed: /');
}
await writeFile(new URL('_headers',dist),headers.join('\n')+'\n');
const check=async(dir,prefix='')=>{
 for(const file of await readdir(dir,{withFileTypes:true})){
  const key=prefix+file.name;
  if(file.isDirectory())await check(new URL(file.name+'/',dir),key+'/');
  else if(!file.isFile()||!allowed.includes(key)&&key!=='_headers')throw Error('Unexpected public file '+key);
 }
};
await check(dist);
console.log('Validated',allowed.length,'public assets plus _headers.');
