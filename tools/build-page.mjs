import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {minify} from 'terser';
const root=new URL('../',import.meta.url);
let html=await fs.readFile(new URL('ui/app.html',root),'utf8');
for(const [tag,files] of [['/* ACCOUNT_BOOT */',['account-boot.js']],['/* ACCOUNT_UI */',['account-crypto.js','accounts.js']]]){
 const chunks=await Promise.all(files.map(f=>fs.readFile(new URL('ui/'+f,root),'utf8')));html=html.replace(tag,()=>chunks.join('\n'));
}
const journalFiles=['timeline-core.js','timeline.js','memo.js','chat-plan.js'];
const journal=(await Promise.all(journalFiles.map(f=>fs.readFile(new URL('ui/'+f,root),'utf8')))).join('\n');
html=html.replace('/* AI_UI_START */',()=>journal+'\n/* AI_UI_START */');
const storage=await fs.readFile(new URL('ui/storage.js',root),'utf8');
html=html.replace('/* LOCAL_DOCUMENT_STORE */',()=>storage);
const js=(await fs.readFile(new URL('ui/ai.js',root),'utf8'))+'\n'+(await fs.readFile(new URL('ui/chat.js',root),'utf8')),css=(await fs.readFile(new URL('ui/timeline.css',root),'utf8'))+'\n'+(await fs.readFile(new URL('ui/ai.css',root),'utf8'))+'\n'+(await fs.readFile(new URL('ui/chat.css',root),'utf8'));
html=html.replace('/* AI_CSS_START */',()=>'/* AI_CSS_START */\n'+css).replace('/* AI_UI_START */',()=>'/* AI_UI_START */\n'+js);
for(const match of [...html.matchAll(/<script(?![^>]*\bsrc\s*=)(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]){
 const result=await minify(match[1],{
  compress:false,
  mangle:{reserved:['render','refresh','A','S','ai','chat']},
  format:{comments:/BOOT_APP/,max_line_len:180}
 });
 html=html.replace(match[0],()=>'<script>\n'+result.code+'\n</script>');
}
html=html.replace(/\r\n/g,'\n'); // Keep byte counts and artifacts identical across checkouts.
if(Buffer.byteLength(html)>380000)throw Error('index.html exceeds the 380 KB limit: '+Buffer.byteLength(html));
// Keep the original page budget and minifier settings. Only the new feature is external.
const today = (await Promise.all(['checklist.js','today.js'].map(file=>fs.readFile(new URL('ui/'+file,root),'utf8')))).join('\n');
const script = (await minify(today,{compress:false,format:{max_line_len:180}})).code + '\n';
const style = (await fs.readFile(new URL('ui/today.css',root),'utf8')).replace(/\r\n/g,'\n');
for (const [name,source] of [['today.js',script],['today.css',style],['index.html',html]]) {
 await fs.writeFile(new URL(name,root),source);
}
console.log('Local checklist assets: '+Buffer.byteLength(script)+' JS + '+Buffer.byteLength(style)+' CSS bytes');
console.log('Built index.html: '+Buffer.byteLength(html)+' bytes; gzip: '+gzipSync(html).length+' bytes');
