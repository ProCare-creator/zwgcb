import {accountSession,hasAccountCookie,withRenewal} from './accounts.mjs';

const enc=new TextEncoder();
const hash=s=>crypto.subtle.digest('SHA-256',enc.encode(s));
const random=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').slice(0,43);
const guestCookie=token=>'__Host-claude='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=34560000';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'private, no-store'}});
const fail=(status,code)=>reply({error:{code}},status);
const period=15*60*1000;

// Reserve attempts before comparing, so concurrent failures cannot outrun the limit.
async function attempt(db,key,now){
 const row=await db.prepare(`INSERT INTO claude_attempts(bucket,started,attempts) VALUES(?,?,1)
 ON CONFLICT(bucket) DO UPDATE SET
 attempts=CASE WHEN started<=? THEN 1 ELSE attempts+1 END,
 started=CASE WHEN started<=? THEN excluded.started ELSE started END
 RETURNING attempts`).bind(key,now,now-period,now-period).first();
 return row.attempts;
}
async function networkKey(req,env){
 const raw=req.headers.get('cf-connecting-ip')||'local';
 return btoa(String.fromCharCode(...new Uint8Array(await hash(env.AUTH_PEPPER+'|claude|'+raw))));
}
async function matches(secret,value){
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const signature=await crypto.subtle.sign('HMAC',key,enc.encode(secret));
 return crypto.subtle.verify('HMAC',key,signature,enc.encode(value));
}

// The optional identity hint can only deny a stale tab. It never authenticates it.
export async function claudeAccess(req,env,mode,readBody,serve){
 const db=env.VAULT;
 if(!db||!env.AUTH_PEPPER||enc.encode(env.AUTH_PEPPER).length<32)return fail(503,'accounts_unavailable');
 const session=await accountSession(req,env);
 if(!session&&hasAccountCookie(req))return fail(401,'no_session');
 const user=session?.user;
 const expected=req.headers.get('x-journal-owner');
 if(expected!==null&&expected!==(user?.id||'guest'))return fail(409,'identity_changed');
 let token,guest;
 if(!user){
   token=/(?:^|;\s*)__Host-claude=([\w-]{43})(?:;|$)/.exec(req.headers.get('cookie')||'')?.[1];
   if(env.CLAUDE_GUEST_ACCESS==='open'){
     // A stable per-browser rate-limit bucket, never an account credential.
     // Do not create a permanent grant or a database row for every visitor.
     token ||= random();
     guest={id:btoa(String.fromCharCode(...new Uint8Array(await hash(env.AUTH_PEPPER+'|visitor|'+token))))};
   }else if(token)guest=await db.prepare('SELECT id FROM claude_guests WHERE token_hash=?').bind(await hash(token)).first();
 }
 let allowed=user?user.role==='admin'||!!await db.prepare('SELECT 1 FROM claude_accounts WHERE user_id=?').bind(user.id).first():!!guest;
 const finish=r=>{
   if(session)return withRenewal(r,session);
   if(guest)r.headers.set('set-cookie',guestCookie(token));
   return r;
 };
 if(mode==='redeem'&&!allowed){
   const secret=env.CLAUDE_INVITE_CODE;
   if(!secret?.trim())return fail(503,'invite_unconfigured');
   let input;
   try{input=await readBody(req,1024)}catch{return fail(400,'bad_request')}
   if(typeof input?.code!=='string'||!input.code||input.code.length>256)return fail(400,'bad_request');
   const now=Date.now(),ip='net:'+await networkKey(req,env);
   if(await attempt(db,ip,now)>12||user&&await attempt(db,'user:'+user.id,now)>6)return fail(429,'rate_limited');
   if(!await matches(secret,input.code))return fail(403,'invalid_invite');
   if(user){
     await db.prepare('INSERT INTO claude_accounts(user_id,granted_at) VALUES(?,?) ON CONFLICT(user_id) DO NOTHING').bind(user.id,now).run();
   }else{
     token=random();guest={id:crypto.randomUUID()};
     await db.prepare('INSERT INTO claude_guests(token_hash,id,granted_at) VALUES(?,?,?)').bind(await hash(token),guest.id,now).run();
   }
   // Successful users on a shared network do not consume one another's failure budget.
   await db.prepare('UPDATE claude_attempts SET attempts=attempts-1 WHERE bucket IN (?,?) AND started<=? AND attempts>0').bind(ip,user?'user:'+user.id:ip,now).run();
   await db.prepare('DELETE FROM claude_attempts WHERE started<=?').bind(now-period).run();
   allowed=true;
 }
 if(mode==='boot')return finish(reply({user:user??null,claudeAllowed:allowed,guestOpen:!user&&env.CLAUDE_GUEST_ACCESS==='open'}));
 if(mode==='access'||mode==='redeem')return finish(reply({allowed,accountId:user?.id??null}));
 if(!allowed)return finish(fail(user?403:401,user?'forbidden':'unauthorized'));
 // Keep the per-identity quota. A second ceiling prevents cookie resets from buying new quota.
 const keys=user?[user.id]:['guest:'+guest.id,'guest-net:'+await networkKey(req,env)];
 return finish(await serve(keys));
}
