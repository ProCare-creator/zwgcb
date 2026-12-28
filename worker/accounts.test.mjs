import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes,createHash} from 'node:crypto';
import {createHandler} from './worker.mjs';
const enc=n=>randomBytes(n).toString('base64url');
test('second migration preserves existing users and gives their original credentials 600000 iterations',t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const sql=file=>readFileSync(new URL('./migrations/'+file,import.meta.url),'utf8');
 db.exec(sql('0001_accounts.sql'));
 db.exec("INSERT INTO users(id,username,role,kdf_salt,auth_hash,wrapped_keys,recovery_wrapped,recovery_hash,created_at,last_seen) VALUES('1','existing','user',randomblob(16),randomblob(32),randomblob(92),randomblob(92),randomblob(32),1,1)");
 const before=db.prepare('SELECT * FROM users').get();db.exec(sql('0002_user_kdf_iter.sql'));
 const {kdf_iter,...after}=db.prepare('SELECT * FROM users').get();assert.equal(kdf_iter,600000);assert.deepEqual(after,{...before});
 assert.throws(()=>db.exec('UPDATE users SET kdf_iter=99999'));
});
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 db.exec('PRAGMA foreign_keys=ON;'+readFileSync(new URL('./migrations/0001_accounts.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('./migrations/0002_user_kdf_iter.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('./migrations/0003_claude_access.sql',import.meta.url),'utf8'));
 const wrap=(sql,v=[])=>{const q=db.prepare(sql);return {bind:(...a)=>wrap(sql,a.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)),first:async()=>q.get(...v),all:async()=>({results:q.all(...v),meta:{size_after:4096}}),run:async()=>({meta:{changes:q.run(...v).changes}}),query:/^SELECT/i.test(sql)};};
 const VAULT={prepare:wrap,batch:async ops=>{db.exec('BEGIN');try{const result=[];for(const op of ops)result.push(await (op.query?op.all():op.run()));db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}};
 const env={VAULT,AI_BASE_URL:'https://mock.invalid',AI_API_KEY:enc(16),MODEL_EXPLORE:'mock',MODEL_SUMMARY:'mock',MAX_TOKENS_EXPLORE:900,MAX_TOKENS_SUMMARY:500,ALLOWED_ORIGIN:'https://zwgcb.cn',AUTH_PEPPER:enc(32),ACCESS_TOKEN:enc(24),AI_RATE_LIMITER:{limit:async()=>({success:true})}};
 const make=(username,invite)=>({username,invite,kdf_salt:enc(16),authKey:enc(32),recoveryAuth:enc(32),wrapped_keys:enc(92),recovery_wrapped:enc(92)});
 const api=async(path,b,c='',headers={})=>{const r=await createHandler()(new Request(env.ALLOWED_ORIGIN+'/api/'+path,{method:b===undefined?'GET':'POST',headers:{origin:env.ALLOWED_ORIGIN,'content-type':'application/json',Cookie:c,...headers},body:JSON.stringify(b)}),env);return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0],retry:r.headers.get('retry-after')};};
 return {db,env,make,api};
}
test('account sync requires matching owner and session, atomic base, quota, bounded history and cascade',async t=>{
 const {api,db,uc,ac,id}=await users(t);
 db.exec(readFileSync(new URL('./migrations/0004_journal_sync.sql',import.meta.url),'utf8'));
 const hdr={'x-journal-owner':id},send=(base,payload)=>api('journal',{base,payload},uc,hdr);
 const data=Buffer.concat([Buffer.from('XLYS\x01'),randomBytes(420000)]).toString('base64');
 assert.equal((await api('journal',undefined,'',hdr)).status,401);
 assert.equal((await api('journal',undefined,ac,hdr)).status,403);
 assert.equal((await api('journal',{base:0,payload:data},uc,{...hdr,origin:'https://wrong.invalid'})).status,403);
 assert.equal((await send(0,'not encrypted')).status,400);
 assert.equal((await send(0,data)).status,200);
 assert.equal((await send(0,data)).status,409);
 assert.equal((await api('journal?revision=1',undefined,uc,hdr)).body.payload,data);
 db.exec("UPDATE users SET quota_bytes=1 WHERE role='user'");
 assert.equal((await send(1,data)).body.error,'quota');
 db.exec("UPDATE users SET quota_bytes=52428800 WHERE role='user'");
 db.exec("CREATE TRIGGER fail_upload BEFORE INSERT ON journal_parts WHEN NEW.part=1 BEGIN SELECT RAISE(ABORT,'failure'); END;");
 assert.equal((await send(1,data)).status,503);
 db.exec('DROP TRIGGER fail_upload');
 for(let i=1;i<4;i++)assert.equal((await send(i,data)).status,200);
 assert.deepEqual((await api('journal',undefined,uc,hdr)).body.versions.map(v=>v.revision),[4,3,2]);
 assert.equal((await api('journal?revision=1',undefined,uc,hdr)).status,404);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM journal_parts').get().n,6);
 assert.equal((await api('admin/overview',undefined,ac)).body.users.find(u=>u.id===id).used_bytes,data.length*3);
 db.prepare('DELETE FROM users WHERE id=?').run(id);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM journal_parts').get().n,0);
});
async function users(t){
 const f=fixture(t),{db,env,make,api}=f,admin=make('owner',enc(32));
 db.prepare('INSERT INTO invites(code_hash,id,created_at,expires_at) VALUES(?,?,?,?)').run(createHash('sha256').update(admin.invite).digest(), 'seed', Date.now(), Date.now()+60000);
 assert.equal((await api('auth/register',admin)).status,201);
 db.exec("UPDATE users SET role='admin' WHERE username='owner'");
 const ac=(await api('auth/login',admin)).cookie,invite=(await api('admin/invite',{},ac)).body.code;
 const user=make('reader',invite);assert.equal((await api('auth/register',user)).status,201);const login=await api('auth/login',user);
 return {...f,ac,user,uc:login.cookie,id:login.body.user.id,db};
}
test('iterations belong to the credential and update atomically on password change and recovery',async t=>{
 const {api,user,uc,make}=await users(t),params=async u=>(await api('auth/salt?u='+u)).body;
 for(const u of ['owner','reader','unknown'])assert.equal((await params(u)).kdf_iter,600000);
 const next=make('reader','');
 for(const n of [99999,2000001,null,'150000',123456.5])assert.equal((await api('auth/password',{...next,currentAuth:user.authKey,kdf_iter:n},uc)).status,400);
 assert.equal((await params('reader')).kdf_salt,user.kdf_salt);
 assert.equal((await api('auth/password',{...next,currentAuth:user.authKey,kdf_iter:180000},uc)).status,200);
 assert.equal((await params('reader')).kdf_iter,180000);assert.equal((await params('owner')).kdf_iter,600000);
 const tok=(await api('auth/recover/start',{username:'reader',recoveryAuth:user.recoveryAuth})).body.token;
 assert.equal((await api('auth/recover/finish',{...user,token:tok,kdf_iter:750000})).status,200);
 assert.equal((await params('reader')).kdf_iter,750000);
});
test('invitations expire or revoke; deletion requires the exact name and leaves the admin intact',async t=>{
 const {db,ac,id,uc,api,make}=await users(t);
 for(const kind of ['revoked','expired']){
  const code=(await api('admin/invite',{},ac)).body.code;
  if(kind==='revoked'){const {id}=db.prepare('SELECT id FROM invites WHERE used_by IS NULL AND revoked=0').get();await api('admin/revoke',{id},ac);}
  else db.exec('UPDATE invites SET expires_at=0 WHERE used_by IS NULL');
  assert.notEqual((await api('auth/register',make('new_'+kind,code))).status,201);
 }
 assert.equal((await api('admin/user',{action:'delete',id,confirm:'typo'},ac)).status,400);
 db.exec('CREATE TABLE docs(user_id TEXT,k TEXT, size INTEGER,deleted INTEGER); CREATE TABLE history(user_id TEXT,k TEXT);');
 db.prepare('INSERT INTO docs VALUES(?,?,?,0)').run(id,'sample',128);db.prepare('INSERT INTO history VALUES(?,?)').run(id,'sample');
 const stats=(await api('admin/overview',undefined,ac)).body.users.find(x=>x.id===id);assert.equal(stats.doc_count,1);assert.equal(stats.used_bytes,128);assert.ok(!('k' in stats));
 assert.equal((await api('admin/user',{action:'delete',id,confirm:'reader'},ac)).status,200);assert.equal((await api('auth/me',undefined,uc)).status,401);
 for(const table of ['docs','history'])assert.equal(db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0);
 assert.equal((await api('auth/me',undefined,ac)).body.user.role,'admin');
});
test('a reset is short-lived, single use, and revokes existing sessions',async t=>{
 const {db,user,api,uc}=await users(t);
 const start=()=>api('auth/recover/start',{username:user.username,recoveryAuth:user.recoveryAuth});
 const finish=token=>api('auth/recover/finish',{token,kdf_salt:enc(16),authKey:enc(32),wrapped_keys:enc(92)});
 const first=(await start()).body.token;db.exec('UPDATE resets SET expires_at=0');assert.equal((await finish(first)).status,401);
 const token=(await start()).body.token;assert.equal((await finish(token)).status,200);assert.equal((await finish(token)).status,401);assert.equal((await api('auth/me',undefined,uc)).status,401);
});
test('cookie slides hourly, expires, checks origin; user cannot use legacy credentials alongside session',async t=>{
 const {db,id,uc,env,api}=await users(t);
 assert.equal((await api('auth/me',undefined,uc)).cookie,undefined);
 db.prepare('UPDATE sessions SET last_seen=? WHERE user_id=?').run(Date.now()-3600001,id);assert.equal((await api('auth/me',undefined,uc)).cookie,uc);
 assert.equal((await api('auth/logout',{},uc,{origin:'https://other.example'})).status,403);
 assert.equal((await api('health',undefined,uc,{authorization:'Bearer '+env.ACCESS_TOKEN})).status,403);
 db.prepare('UPDATE sessions SET expires_at=0 WHERE user_id=?').run(id);assert.equal((await api('auth/me',undefined,uc)).status,401);
});
test('IP failure limit applies across distinct usernames; fake salts are stable and account-specific',async t=>{
 const {api}=fixture(t),salt=async n=>(await api('auth/salt?u='+n)).body.kdf_salt;assert.equal(await salt('abc'),await salt('abc'));assert.notEqual(await salt('abc'),await salt('abcd'));
 for(let i=0;i<20;i++){const r=await api('auth/login',{username:'test_'+i,authKey:enc(32)});assert.equal(r.status,i===19?429:401);if(i===19)assert.ok(Number(r.retry)>=3599);}
});

test('retired token alone grants neither registration on an empty database nor AI access',async t=>{
 const {db,env,make,api}=fixture(t);
 assert.equal((await api('auth/register',make('first',env.ACCESS_TOKEN))).status,401);
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM users').get().n,0);
 for(const path of ['health','summary','explore','chat','hyps']){
  assert.equal((await api(path,path==='health'?undefined:{},'',{authorization:'Bearer '+env.ACCESS_TOKEN})).status,401);
 }
});

test('Claude grants do not change registration, roles or data ownership, and stale sessions never inherit guest access',async t=>{
 const {db,api,env,user,uc,ac,id}=await users(t);
 const code=enc(15),redeem=(cookie,value=code,headers)=>api('claude/redeem',{code:value},cookie,headers);
 const access=c=>api('claude/access',undefined,c);
 const invites=db.prepare('SELECT * FROM invites').all();
 assert.equal((await redeem(uc)).status,503);
 env.CLAUDE_INVITE_CODE=code;
 assert.equal((await redeem(uc,enc(5))).body.error.code,'invalid_invite');
 assert.equal((await redeem(uc,code,{origin:'https://other.example'})).status,403);
 assert.equal((await redeem(uc,code,{'x-journal-owner':'guest'})).status,409);
 const g=(await redeem()).cookie,g2=(await redeem()).cookie;
 assert.notEqual(g,g2);
 assert.equal((await redeem(g)).cookie,g);
 assert.equal(db.prepare('SELECT count(*) n FROM claude_guests').get().n,2);
 assert.equal((await access(uc+'; '+g)).body.allowed,false);
 assert.equal((await access(ac)).body.allowed,true);
 assert.equal((await access(g)).body.allowed,true);
 assert.equal((await access('__Host-zw=bad; '+g)).status,401);
 assert.equal((await access()).body.allowed,false);
 assert.equal((await redeem(uc+'; '+g)).body.accountId,id);
 assert.equal((await redeem(uc)).status,200);
 assert.deepEqual(db.prepare('SELECT * FROM invites').all(),invites);
 assert.equal((await api('auth/me',undefined,uc)).body.user.role,'user');
 assert.equal((await api('admin/invite',{},uc)).status,403);
 assert.equal((await api('admin/overview',undefined,g)).status,401);
 assert.equal((await api('admin/overview',undefined,uc)).status,403);
 const next=(await api('auth/login',user)).cookie;
 delete env.CLAUDE_INVITE_CODE;
 for(const c of [next,ac,g])assert.equal((await access(c)).body.allowed,true);
 assert.equal((await redeem()).status,503);
 db.exec('UPDATE sessions SET last_seen=0');
 assert.equal((await access(next)).cookie,next);
 db.exec("UPDATE users SET disabled=1 WHERE username='reader'");
 assert.equal((await access(next+'; '+g)).status,401);
 assert.equal((await api('health',undefined,next+'; '+g)).status,401);
 db.exec('UPDATE sessions SET expires_at=1');
 assert.equal((await access(ac+'; '+g)).status,401);
 env.VAULT={prepare(){throw Error('offline')}};
 assert.equal((await access(g)).status,503);
});
test('AI endpoints enforce the same access matrix before model requests and use independent quota keys',async t=>{
 const {api,env,ac,uc,id}=await users(t),code=enc(12),keys=[];
 Object.assign(env,{CLAUDE_INVITE_CODE:code,AI_BASE_URL:'https://mock.invalid',AI_API_KEY:enc(16),MODEL_EXPLORE:'mock',MODEL_SUMMARY:'mock',MAX_TOKENS_EXPLORE:900,MAX_TOKENS_SUMMARY:500});
 let hits=0,limited=false;
 env.AI_RATE_LIMITER.limit=async({key})=>{keys.push(key);return {success:!limited}};
 const handle=createHandler({fetcher:async(_,opts)=>{
   hits++;
   if(!JSON.parse(opts.body).stream)return Response.json({stop_reason:'end_turn',content:[{type:'text',text:'{"hyps":[]}'}]});
   return new Response('data: {"type":"message_stop"}\n\n',{headers:{'content-type':'text/event-stream'}});
 }});
 const messages=[{role:'user',content:'测试'}],day={date:'2026-01-02',materials:{review:'材料'}};
 async function matrix(cookie,expected){
   const start=hits;
   for(const [mode,input] of Object.entries({chat:{messages},summary:day,explore:{...day,messages},hyps:{messages,hyps:[]},health:null})){
     const r=await handle(new Request(env.ALLOWED_ORIGIN+'/api/'+mode,{headers:{cookie,origin:env.ALLOWED_ORIGIN,'content-type':'application/json'},method:input?'POST':'GET',body:input?JSON.stringify(input):undefined}),env);
     assert.equal(r.status,expected,mode);await r.text();
   }
   assert.equal(hits-start,expected===200?4:0);
 }
 await matrix('',401);await matrix(uc,403);await matrix(ac,200);
 const guest=(await api('claude/redeem',{code})).cookie;
 await matrix(guest+'; '+uc,403);await matrix(guest,200);
 const key=keys.at(-2);assert.match(key,/^guest:/);
 await matrix((await api('claude/redeem',{code},guest)).cookie,200);assert.equal(keys.at(-2),key);
 const second=(await api('claude/redeem',{code})).cookie;
 await matrix(second,200);assert.notEqual(keys.at(-2),key);
 await api('claude/redeem',{code},uc);await matrix(uc,200);assert.equal(keys.at(-1),id);
 limited=true;await matrix(guest,429);await matrix(uc,429);
});
test('Authenticated boot returns one owner-scoped permission result, preserving classic /me and stale-session checks',async t=>{
 const {api,env,db,ac,uc,id}=await users(t);
 const head={'x-journal-boot':'1'};
 assert.equal((await api('auth/me')).status,401);
 assert.deepEqual((await api('auth/me',undefined,'',head)).body,{user:null,claudeAllowed:false,guestOpen:false});
 env.CLAUDE_GUEST_ACCESS='open';
 let counted=0;env.AI_RATE_LIMITER.limit=async()=>{counted++;return {success:true}};
 const guest=await api('auth/me',undefined,'',head);
 assert.deepEqual(guest.body,{user:null,claudeAllowed:true,guestOpen:true});
 assert.match(guest.cookie,/^__Host-claude=/);
 assert.equal((await api('auth/me',undefined,guest.cookie,head)).cookie,guest.cookie);
 assert.equal((await api('auth/me',undefined,'__Host-zw=expired; '+guest.cookie,head)).status,401);
 assert.equal((await api('auth/me',undefined,'',{...head,origin:'https://elsewhere.test'})).status,403);
 assert.equal((await api('auth/me',{},'',head)).status,405);
 const ordinary=(await api('auth/me',undefined,uc+'; '+guest.cookie,head)).body;
 assert.equal(ordinary.user.id,id);assert.equal(ordinary.claudeAllowed,false);assert.equal(ordinary.guestOpen,false);
 assert.equal((await api('auth/me',undefined,uc,{...head,'x-journal-owner':'guest'})).status,409);
 const admin=(await api('auth/me',undefined,ac,head)).body;
 assert.equal(admin.user.role,'admin');assert.equal(admin.claudeAllowed,true);assert.equal(admin.guestOpen,false);
 assert.deepEqual(Object.keys((await api('auth/me',undefined,uc)).body),['user']);
 assert.equal(counted,0);assert.equal(db.prepare('SELECT count(*) n FROM claude_guests').get().n,0);
});
test('Open guest Claude keeps browser and network limits without permanent grants or account access',async t=>{
 const {api,env,db,uc,id}=await users(t),keys=[];
 env.CLAUDE_GUEST_ACCESS='open';
 const guest={'x-journal-owner':'guest'};
 const access=await api('claude/access',undefined,'',guest);
 assert.deepEqual(access.body,{allowed:true,accountId:null});
 assert.match(access.cookie,/^__Host-claude=[\w-]{43}$/);
 assert.equal((await api('claude/access',undefined,access.cookie,guest)).cookie,access.cookie);
 assert.equal(db.prepare('SELECT count(*) n FROM claude_guests').get().n,0);
 assert.equal((await api('admin/overview',undefined,access.cookie)).status,401);
 assert.equal((await api('journal',undefined,access.cookie,{'x-journal-owner':id})).status,401);
 assert.equal((await api('claude/access',undefined,uc,guest)).status,409);
 assert.equal((await api('claude/access',undefined,uc+'; '+access.cookie)).body.allowed,false);
 assert.equal((await api('claude/access',undefined,'__Host-zw=expired; '+access.cookie)).status,401);
 env.AI_RATE_LIMITER.limit=async({key})=>{keys.push(key);return {success:!key.startsWith('guest-net:')}};
 for(const path of ['health','chat','explore','summary','hyps','memory']){
  const r=await api(path,path==='health'?undefined:{},access.cookie,guest);
  assert.equal(r.status,429,path);assert.equal(r.retry,'60');
  assert.match(keys.at(-2),/^guest:/);assert.match(keys.at(-1),/^guest-net:/);
  assert.deepEqual(keys.slice(-2),keys.slice(0,2));
 }
 assert.equal((await api('health',undefined,'',guest)).status,429);
 assert.notEqual(keys.at(-2),keys[0]);assert.equal(keys.at(-1),keys[1]);
 env.AI_RATE_LIMITER.limit=async()=>({success:true});
 assert.equal((await api('health',undefined,access.cookie,guest)).status,200);
 delete env.CLAUDE_GUEST_ACCESS;
 assert.equal((await api('claude/access',undefined,access.cookie,guest)).body.allowed,false);
});
test('failed redemption throttling covers concurrent attempts and expires without affecting AI grants',async t=>{
 const {env,api,db,uc,ac}=await users(t),code=env.CLAUDE_INVITE_CODE=enc(20);
 const results=await Promise.all(Array.from({length:10},()=>api('claude/redeem',{code:enc(8)},uc)));
 assert.equal(results.filter(r=>r.status===429).length,4);
 assert.equal((await api('claude/redeem',{code},uc)).status,429);
 assert.equal((await api('health',undefined,ac)).status,200);
 db.exec('UPDATE claude_attempts SET started=1');
 assert.equal((await api('claude/redeem',{code},uc)).status,200);
});
