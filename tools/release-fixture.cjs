// Serve committed build locally. Authentication runs the unmodified Worker and all migrations in memory.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {randomBytes,createHash}=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const base=path.join(__dirname,'..'),dist=path.join(base,'dist');
const random=()=>randomBytes(24).toString('base64url');
const browser=()=>require(process.env.PLAYWRIGHT_PATH||'playwright').chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const mime={mp4:'video/mp4',js:'text/javascript',html:'text/html',css:'text/css',webmanifest:'application/manifest+json',woff:'font/woff',png:'image/png',webp:'image/webp',jpg:'image/jpeg',txt:'text/plain'};
const viewport=(width=390,height=844)=>({viewport:{width,height},hasTouch:true,isMobile:true,locale:'zh-CN',timezoneId:'Asia/Shanghai',deviceScaleFactor:1});
async function server({code,model,port=0,guestClaude=code?'invite':'open'}={}){
 const {createHandler}=await import('../worker/worker.mjs');
 const db=new DatabaseSync(':memory:');
 for(const f of fs.readdirSync(path.join(base,'worker/migrations')).filter(x=>x.endsWith('.sql')).sort())db.exec(fs.readFileSync(path.join(base,'worker/migrations',f),'utf8'));
 const wrap=(sql,v=[])=>{
  const q=db.prepare(sql);
  return {bind:(...a)=>wrap(sql,a.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)),
   first:async()=>q.get(...v),all:async()=>({results:q.all(...v),meta:{size_after:4096}}),
   run:async()=>({meta:{changes:q.run(...v).changes}}),query:/^SELECT/i.test(sql)};
 };
 const VAULT={prepare:wrap,batch:async ops=>{
   db.exec('BEGIN');
   try{const result=[];for(const op of ops)result.push(await(op.query?op.all():op.run()));db.exec('COMMIT');return result}
   catch(e){db.exec('ROLLBACK');throw e}
 }};
 const app={dir:dist,fail:'',api:[],bad:[]};
 const handle=createHandler({fetcher:model||(()=>{throw Error('No upstream requests in tests')})});
 const env={VAULT,AUTH_PEPPER:random(),AI_RATE_LIMITER:{limit:async()=>({success:true})},MODEL_SUMMARY:'fixture',MODEL_EXPLORE:'fixture'};
 if(model)Object.assign(env,{AI_BASE_URL:'https://mock.invalid',AI_API_KEY:random(),MAX_TOKENS_SUMMARY:'8000',MAX_TOKENS_EXPLORE:'32000'});
 env.CLAUDE_INVITE_CODE=code;
 env.CLAUDE_GUEST_ACCESS=guestClaude;
 app.configure=value=>env.CLAUDE_INVITE_CODE=value;
 const s=http.createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,app.origin);
   if(u.pathname.startsWith('/api/')){
    let body='';for await(const b of req)body+=b;
    const response=await handle(new Request(u,{method:req.method,headers:req.headers,...body?{body}:{}}),env);
    app.api.push([u.pathname,response.status]);
    res.writeHead(response.status,Object.fromEntries(response.headers.entries()));if(response.body)for await(const chunk of response.body){if(res.destroyed)break;res.write(chunk)}res.end();return;
   }
   const file=decodeURIComponent(u.pathname.slice(1))||'index.html',name=path.resolve(app.dir,file);
   const type=mime[path.extname(file).slice(1)];
   if(app.beforeAsset)await app.beforeAsset(file);
   if(app.fail===file){res.writeHead(503).end();return}
   if(!type||!name.startsWith(app.dir+path.sep)||!fs.existsSync(name)){res.writeHead(404).end();return}
   if(file.startsWith('river/assets/video/')){
     const response=await handle(new Request(u,{headers:req.headers}),{ASSETS:{fetch:async()=>new Response(fs.readFileSync(name),{headers:{'content-type':'video/mp4'}})}});
     res.writeHead(response.status,Object.fromEntries(response.headers.entries()));
     res.end(Buffer.from(await response.arrayBuffer()));return;
   }
   res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
   if(app.overrides?.has(file)){res.end(app.overrides.get(file));return}
   if(file==='index.html'&&app.edge){
     const html=fs.readFileSync(name,'utf8').replace('</body>',app.edge+'</body>');
     res.end(html);return;
   }
   res.end(fs.readFileSync(name));
  }catch(e){app.bad.push(e.name);res.writeHead(500).end()}
 });
 await new Promise(r=>s.listen(port,'127.0.0.1',r));
 app.origin=env.ALLOWED_ORIGIN='http://127.0.0.1:'+s.address().port;
 app.close=()=>{s.close();s.closeAllConnections();db.close()};
 app.invite=()=>{const code=random();db.prepare('INSERT INTO invites(code_hash,id,created_at,expires_at) VALUES(?,?,?,?)').run(createHash('sha256').update(code).digest(),random(),Date.now(),Date.now()+600000);return code};
 app.promote=()=>db.exec("UPDATE users SET role='admin' WHERE username='observer'");
 app.installWorld=({library,parts,mobile})=>{
  let publisher=db.prepare("SELECT id FROM users WHERE role='admin' AND disabled=0").get();
  if(!publisher){
   db.prepare("INSERT INTO users(id,username,role,kdf_salt,auth_hash,wrapped_keys,recovery_wrapped,recovery_hash,created_at,last_seen) VALUES(?,'publisher','admin',randomblob(16),randomblob(32),randomblob(92),randomblob(32),randomblob(32),?,?)").run(random(),Date.now(),Date.now());
   publisher=db.prepare("SELECT id FROM users WHERE username='publisher'").get();
  }
  const {id}=publisher;
  env.WORLD={get:async key=>key==='catalog-v1'?{...library,owner:id}:
   key==='delivery-v1-'+library.revision?mobile||null:parts.has(key)?Uint8Array.from(parts.get(key)).buffer:null};
 };
 return app;
}
const watch=(p,log)=>{
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>log.push(e.message));
};
module.exports={server,browser,dist,random,viewport,watch,assert,fs,path};
