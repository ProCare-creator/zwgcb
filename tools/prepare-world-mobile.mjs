// Offline transport copies of an already verified edition. Originals are read-only.
// node tools/prepare-world-mobile.mjs <published directory> <private output directory>
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile,writeFile,mkdir,rename,stat} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute,sep} from 'node:path';
import {strict as assert} from 'node:assert';
import {prepareLibrary,hash,partSize} from './world-library.mjs';
const run=promisify(execFile);
const [source,output]=process.argv.slice(2);
assert(source&&output,'Pass a verified local library and a separate output folder.');
const src=resolve(source),out=resolve(output);
function within(a,b){const rel=relative(a,b);return !rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel))}
assert(!within(src,out)&&!within(out,src),'Keep sources and generated files separate');
const {library}=await prepareLibrary(src);
const dir=join(out,library.revision);
await mkdir(dir,{recursive:true});
const plans=[
 ['mobile','portrait','video.mp4','540:720'],
 ['mobileWide','landscape','wide.mp4','832:468']
];
const call=(name,args)=>run(name,args,{windowsHide:true,maxBuffer:2**20});
const ff=args=>call('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args]);
const existing=file=>stat(file).then(s=>s.isFile(),()=>false);
async function encode(input,file,size,seconds){
 const temp=file+'.partial.mp4';
 const common=['-threads','2','-i',input,'-map','0:v:0','-an','-sn','-dn','-map_metadata','-1',
   '-vf','fps=24,scale='+size+':flags=lanczos,setsar=1,format=yuv420p','-c:v','libx264','-threads','4',
   '-preset','medium','-profile:v','high','-g','48','-keyint_min','24','-b:v',Math.floor(15100/seconds)+'k',
   '-maxrate','850k','-bufsize','950k','-passlogfile',file+'.stats'];
 await ff([...common,'-pass','1','-f','null','-']);
 await ff([...common,'-pass','2','-movflags','+faststart',temp]);
 await rename(temp,file);
}
async function preview(input,file){
 const temp=file+'.part.webp';
 // Use one small frame from the same clip for the shuffled cards.
 for(const [size,q] of [['132:176',50],['108:144',38],['90:120',26]]){
  await ff(['-threads','2','-i',input,'-map','0:v:0','-an','-frames:v','1','-vf','scale='+size+':flags=lanczos','-c:v','libwebp','-quality',String(q),'-map_metadata','-1',temp]);
  if((await stat(temp)).size<=4096){await rename(temp,file);return}
 }
 throw Error('Oversized preview '+file);
}
let index=0,completed=0,total=0;const results=[];
async function work(){
 while(index<library.scenes.length){
  const n=index++,s=library.scenes[n],files={},base=join(src,'scenes',s.id);
  const thumb=join(dir,s.id+'.webp');
  if(!await existing(thumb))await preview(join(base,'video.mp4'),thumb);
  const bytes=await readFile(thumb);assert(bytes.length<=4096&&bytes.toString('ascii',8,12)==='WEBP');
  for(const [kind,original,name,size] of plans){
   const file=join(dir,s.id+'-'+kind+'.mp4');
   if(!await existing(file))await encode(join(base,name),file,size,s.seconds);
   const probe=await call('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,duration,codec_type','-of','json',file]);
   const {streams}=JSON.parse(probe.stdout),[v]=streams;
   assert(streams.length===1&&v.codec_name==='h264'&&v.width+':'+v.height===size&&Math.abs(+v.duration-s.seconds)<.15,'Unexpected format '+file);
   const data=await readFile(file);
   assert(data.length<=partSize&&data.indexOf('moov')>0&&data.indexOf('moov')<data.indexOf('mdat'),'Check size and fast-start '+file+' '+data.length);
   files[kind]={h:hash(data),size:data.length,source:s.files[original].h};total+=data.length;
  }
  results[n]={id:s.id,rev:s.rev,thumb:bytes.toString('base64'),files};
  console.log(++completed+'/'+library.scenes.length,s.id,files.mobile.size,files.mobileWide.size,bytes.length);
 }
}
await Promise.all([work(),work(),work()]);
const manifest=JSON.stringify({schema:1,revision:library.revision,scenes:results});
assert(Buffer.byteLength(manifest)<1024*1024);
await writeFile(join(dir,'delivery.json'),manifest);
console.log('Checked',results.length*2,'silent mobile files',total,'bytes, index',Buffer.byteLength(manifest),'bytes',hash(manifest));
