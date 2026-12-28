import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {minify} from 'terser';
const root=new URL('../',import.meta.url);
const read=async name=>(await fs.readFile(new URL(name,root),'utf8')).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const ui=name=>read('ui/'+name);
const join=async files=>(await Promise.all(files.map(ui))).join('\n');
const checksum=buf=>createHash('sha256').update(buf).digest('hex');
const compact=async source=>(await minify(source,{compress:false,mangle:{reserved:['render','refresh','A','S','ai','chat']},format:{max_line_len:200}})).code+'\n';
let html=await ui('app.html');
const insert=(token,body)=>{
 if(html.split(token).length!==2)throw Error('Invalid slot '+token);
 html=html.replace(token,()=>body);
};
insert('/* MOTION_RULES */',await ui('page-motion.js'));
insert('/* ACCOUNT_BOOT */',await join(['journal-network.js','account-boot.js','time-zone.js']));
insert('/* PAGE_DECK */',await join(['page-cache.js','river-motion.js','pager.js']));
insert('/* ACCOUNT_UI */',await join(['account-crypto.js','accounts.js','app-update.js']));
insert('/* LOCAL_DOCUMENT_STORE */',await join(['storage.js','records-model.js','vault-codec.js','vault.js','account-sync.js','sync.js']));
insert('/* JOURNAL_COMPONENTS */',await join(['decision.js','timeline-core.js','schedule-picker.js','timeline.js','memo.js','plan-time.js','flow-core.js','resume-time.js','action-state.js','chat-plan.js']));
insert('/* AI_UI_START */',(await ui('claude-protocol.mjs')).split('export {')[0]+await join(['claude-history.js','claude-client.js','claude-center.js','ai-clock.js','ai.js','chat.js','memory.js','claude-access.js']));
insert('/* PLANNER */',(await ui('reschedule.js'))+'\n'+await ui('plans.js'));
insert('/* FLOW */',await ui('flow.js'));
insert('/* STREAM_WORLD */',await join(['world-model.js','world-draw.js','world-welcome.js','world.js']));
insert('/* RESTART */',await ui('restart.js'));
insert('/* DESIGN_MODULE */',await join(['design.js','trip-history.js','review.js']));
insert('/* AI_CSS_START */',await join(['timeline.css','schedule-picker.css','ai.css','chat.css','memory.css']));
insert('/* STAGE16_CSS */',await join(['plans.css','restart.css']));
insert('/* DESIGN_STYLE */',await join(['vault.css','review.css','trip-history.css','design.css','release.css','pager.css','flow.css']));
const mount=await read('river/mount.html');
const streams=[...mount.matchAll(/<script defer src="(river\/js\/[a-z-]+\.js)"><\/script>/g)];
if(streams.length!==11)throw Error('River scripts missing');
insert('<!-- STREAM_MOUNT -->',mount.slice(0,streams[0].index));
const styles=[...html.slice(0,html.indexOf("</head>")).matchAll(/<style>([\s\S]*?)<\/style>/g)];
if(styles.length!==2)throw Error('Expected two stylesheet sections');
const css=[styles[0][1],await join(['today.css','outing.css']),await read('river/stream.css'),await read('river/settings.css'),await read('surface.css'),styles[1][1],await join(['world.css','world-draw.css','world-welcome.css'])].join('\n');
html=html.replace(/<link rel="stylesheet"[^>]+>/g,'');
insert(styles[0][0],'<link rel="stylesheet" href="today.css">');
insert(styles[1][0],'');
const script=html.match(/<script>([\s\S]*?)<\/script>/);
insert(script[0],'<script src="journal.js"></script>');
insert('<script src="surface.js"></script>','<script src="surface.js"></script>\n<script defer src="environment.js"></script>');
// Keep the transition guard inline so it works after an interrupted 6.15 update.
insert('<script src="today.js"></script>','<script>'+await read('tools/sw-bridge.js')+'</script>\n<script src="today.js"></script>');
// Seven tiny stills are part of the shell. No additional request or decoder
// is needed for a missing season when offline or on a slow first visit.
const posters={};
for(const k of ['spring','morning','day','dusk','night','autumn','winter']){
 const data=await fs.readFile(new URL('river/posters/'+k+'.webp',root));
 if(data.length>5000)throw Error('Oversized preview: '+k);
 posters[k]=data.toString('base64');
}
const files={
 'today.js':await compact(await join(['checklist.js','today.js'])),
 'today.css':css.replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n'),
 'journal.js':await compact(script[1]),
 'environment.js':'window.StreamPreviews='+JSON.stringify(posters)+';\n'+await compact((await Promise.all(streams.map(m=>read(m[1])))).join('\n;\n'))
};
const shell={};
for(const [name,text] of Object.entries(files))await fs.writeFile(new URL(name,root),text);
for(const [name,text] of Object.entries({...files,'surface.js':await read('surface.js')})){
 const hash=checksum(text);
 const ref=name+'?v='+hash.slice(0,16);
 insert('"'+name+'"','"'+ref+'" integrity="sha256-'+Buffer.from(hash,'hex').toString('base64')+'"');
 shell[ref]=hash;
 console.log(name,Buffer.byteLength(text),'bytes',gzipSync(text).length,'gzip');
}
if(Buffer.byteLength(html)>380000)throw Error('Page exceeds 380 KB');
await fs.writeFile(new URL('index.html',root),html);
shell['']=checksum(html);
for(const f of ['manifest.webmanifest','fonts/title.woff','icons/galaxy-192.png','icons/galaxy-512.png','icons/galaxy-maskable-512.png','icons/galaxy-apple.png','icons/galaxy-welcome.webp'])
 shell[f]=checksum(await fs.readFile(new URL(f,root)));
const version=html.match(/name="application-version" content="(v[\d.]+)"/)[1];
await fs.writeFile(new URL('worker/release.mjs',root),
 '// Generated by tools/build-page.mjs for the update page.\nexport const release='+JSON.stringify({version,build:shell[''].slice(0,16)})+';\n');
const sw=(await read('tools/sw-template.js')).replace('/* RELEASE */','const VERSION='+JSON.stringify(version)+',SHELL='+JSON.stringify(shell,null,1)+';');
await fs.writeFile(new URL('sw.js',root),sw);
console.log(version,'index',Buffer.byteLength(html),'bytes',gzipSync(html).length,'gzip',shell['']);
