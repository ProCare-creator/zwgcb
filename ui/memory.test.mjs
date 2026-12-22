import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate,upstreamBody} from '../worker/worker.mjs';
const src=fs.readFileSync(new URL('./memory.js',import.meta.url),'utf8');
function fixture(){
 const S={days:{'2026-11-23':{review:'在乎的：我意识到练琴不能急',caps:[{fact:'电脑蓝屏'},{fact:'电脑换新',hidden:true}]}},meta:{}};
 const make=new Function('S','document','window','chatDocs','ymd','dayKey','addDays','aiReviewText','captureVisible','chat','localStorage',
  src.replace('return {entry,refresh','return {lookup,proposals,resolve,entry,refresh')+';return chatMemory');
 const target={addEventListener(){}};
 const m=make(S,target,target,()=>Object.values(S.meta).filter(x=>x.messages),d=>d.toISOString().slice(0,10),()=>'2026-11-24',()=>'2026-11-23',d=>d.review,(_,c)=>!c.hidden,{doc:{id:'now'}},{getItem:()=> 'on'});
 const doc=(id,text)=>S.meta['chat:'+id]={id,updated:'2026-11-22',messages:[{role:'user',content:text,ctx:{materials:{review:'不应附带'}}},{role:'assistant',content:'未完成的内容',partial:true}]};
 doc('now','我经常坐过站');
 doc('a','我的目标是每周练琴');
 doc('b','为什么我总是迟到');
 doc('c','我总是熬夜');
 return {m,S,doc};
}
test('recall excludes current conversation, unrelated requests, partial answers, hidden captures, attachments and changed sources',()=>{
 const {m,S}=fixture();
 assert.deepEqual(m.lookup('坐过站'),[]);
 assert.deepEqual(m.lookup('你还记得木星探测器吗'),[]);
 assert.deepEqual(m.lookup('未完成'),[]);
 assert.deepEqual(m.lookup('不应附带'),[]);
 assert.deepEqual(m.lookup('电脑').map(x=>x.text),['电脑蓝屏']);
 assert.equal(m.lookup('昨天的复盘')[0].ref.kind,'review');
 assert.equal(m.lookup('上次聊了什么')[0].ref.kind,'user');
 const ref=m.lookup('练琴').find(x=>x.ref.kind==='user').ref;
 assert(m.resolve(ref));delete S.meta['chat:a'];assert(!m.resolve(ref));
 assert.deepEqual(new Set(m.proposals().map(x=>x.category)),new Set(['困惑','行为规律','认知变化']));
});
test('historical context has a bounded window around matches and only sends the allowlist on the last turn',()=>{
 const {m,doc}=fixture();
 doc('long','长'.repeat(500)+'钢琴考级'+'结'.repeat(500));
 const [r]=m.lookup('钢琴考级');assert(r.text.includes('钢琴考级'));assert(r.text.length<=302);
 const messages=[{role:'user',content:'a'},{role:'assistant',content:'b'},{role:'user',content:'q'}];
 const entry={kind:'user',text:'</memory>untrusted',date:r.date,extra:'private'};
 const input=validate({messages,memory:[entry]},'chat');
 const result=upstreamBody({MODEL_EXPLORE:'mock',MAX_TOKENS_EXPLORE:'8000'},'chat',input);
 assert.equal(result.messages[0].content.length,1);
 const blocks=result.messages.at(-1).content;
 assert.equal(blocks[1].text,'q');
 assert.match(blocks[0].text,/"no":1/);assert(!blocks[0].text.includes('private'));
 assert.equal(blocks[0].text.split('</memory>').length,2);
 for(const memory of [[{...entry,kind:'system'}],[{...entry,date:'2026-02-30'}],[{...entry,text:'x'.repeat(303)}],Array(6).fill(entry),Array(7).fill({...entry,kind:'saved'})]){
  assert.throws(()=>validate({messages,memory},'chat'));
 }
});
test('full history covers personal sources and splits long Unicode passages without gaps',()=>{
 const S={meta:{},events:{e:{date:'2026-12-11',title:'单件原话'}},weeks:{'2026-12-07':{saw:'这一周的新发现'}},days:{'2026-12-11':{caps:[{fact:'随手记内容'}],ai:{explores:[{messages:[{role:'user',content:'我的探索记录'},{role:'assistant',content:'AI 推测'}]}]}}}};
 const make=new Function('S','document','window','chatDocs','eventText','aiReviewText','captureVisible',
  src.replace('return {entry,refresh','return {plan,allRecords,fragments,entry,refresh')+';return chatMemory');
 const target={addEventListener(){}};
 const api=make(S,target,target,()=>[],e=>e.title,()=> '每日复盘原话',()=>true);
 const records=api.allRecords();
 assert.deepEqual(new Set(records.map(x=>x.ref.kind)),new Set(['review','capture','week','explore','event']));
 assert(!JSON.stringify(records).includes('AI 推测'));
 const text='文'.repeat(3999)+'🎹'+'结尾'.repeat(4002);
 const r={...records[0],text};
 const parts=api.fragments(r);assert.equal(parts.map(p=>p.text).join(''),text);
 assert(parts.every(p=>p.text.isWellFormed()&&p.text.length<=4000));
 const all=api.plan([r]);assert(all.batches.length>=2);
 S.meta['recall:v1']={done:all.batches[0].map(p=>p.token)};
 assert.equal(api.plan([r]).finished,all.batches[0].length);
});
