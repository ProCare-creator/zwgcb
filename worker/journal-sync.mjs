import {accountSession,withRenewal} from './accounts.mjs';

// Base64 chunks stay below the D1 row limit. Keep two predecessors for recovery.
const max=8*1024*1024, chunk=512*1024;
export async function journalSync(req,env,readBody){
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
 const error=(code,status)=>reply({error:code},status);
 try{
  const write=req.method==='POST',url=new URL(req.url);
  if(!write&&req.method!=='GET')return error('method',405);
  if((write||req.headers.has('Origin'))&&req.headers.get('Origin')!==env.ALLOWED_ORIGIN)return error('origin',403);
  if(!env.VAULT||!env.ALLOWED_ORIGIN)return error('unavailable',503);
  const session=await accountSession(req,env);
  if(!session)return error('login',401);
  const owner=session.user.id;
  if(req.headers.get('x-journal-owner')!==owner)return error('identity',403);
  const stmt=(sql,...args)=>env.VAULT.prepare(sql).bind(...args);
  const ok=data=>withRenewal(reply({owner,...data}),session);
  if(!write){
   if(!url.searchParams.has('revision')){
    const {results}=await stmt('SELECT revision,created,size FROM journal_snapshots WHERE user_id=? ORDER BY revision DESC LIMIT 3',owner).all();
    return ok({versions:results});
   }
   const rev=Number(url.searchParams.get('revision'));
   if(!Number.isSafeInteger(rev)||rev<1)return error('invalid',400);
   const {results}=await stmt('SELECT s.size,p.payload FROM journal_snapshots s JOIN journal_parts p ON s.upload=p.upload WHERE s.user_id=? AND s.revision=? ORDER BY p.part',owner,rev).all();
   if(!results.length)return error('gone',404);
   const payload=results.map(x=>x.payload).join('');
   if(payload.length!==results[0].size)return error('corrupt',503);
   return ok({revision:rev,payload});
  }
  let body;
  try{body=await readBody(req,max+128)}catch(e){return e.message==='too_large'?error('large',413):error('invalid',400)}
  const {base,payload}=body||{};
  if(!Number.isSafeInteger(base)||base<0||base>=Number.MAX_SAFE_INTEGER||
     typeof payload!=='string'||payload.length<72||payload.length>max||payload.length%4||
     !/^WExZUw[E-H][a-zA-Z0-9+/]+={0,2}$/.test(payload))return error('invalid',400);
  const upload=crypto.randomUUID(),created=Date.now();
  // Every part depends on the new server-generated id. A stale write creates no rows.
  const ops=[stmt(`INSERT INTO journal_snapshots(user_id,revision,upload,created,size)
    SELECT id,?,?,?,? FROM users WHERE id=? AND disabled=0
    AND EXISTS(SELECT 1 FROM sessions WHERE user_id=? AND token_hash=? AND expires_at>?)
    AND COALESCE((SELECT MAX(revision) FROM journal_snapshots WHERE user_id=?),0)=?
    AND quota_bytes >= ? + COALESCE((SELECT SUM(size) FROM journal_snapshots WHERE user_id=? AND revision>=?),0)`,
    base+1,upload,created,payload.length,owner,owner,session.hash,created,owner,base,payload.length,owner,base-1)];
  for(let i=0;i<payload.length;i+=chunk)
   ops.push(stmt('INSERT INTO journal_parts SELECT upload,?,? FROM journal_snapshots WHERE upload=?',i/chunk,payload.slice(i,i+chunk),upload));
  ops.push(stmt('DELETE FROM journal_snapshots WHERE user_id=? AND revision<? AND EXISTS(SELECT 1 FROM journal_snapshots WHERE upload=?)',owner,base-1,upload));
  const [insert]=await env.VAULT.batch(ops);
  if(!insert.meta.changes){
   const head=await stmt('SELECT COALESCE(MAX(revision),0) AS rev FROM journal_snapshots WHERE user_id=?',owner).first();
   if(head.rev!==base)return error('changed',409);
   if(!(await accountSession(req,env)))return error('login',401);
   return error('quota',413);
  }
  return ok({revision:base+1,created,size:payload.length});
 }catch{return error('unavailable',503)}
}
