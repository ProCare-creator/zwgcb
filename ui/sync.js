// File compatibility. Legacy GitHub envelopes and pre-v20 JSON never bypass
// the review, isolated staging and explicit cutover used by a .stream file.
const syncBytesToText=bytes=>{
  let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(s);
};
const syncTextToBytes=text=>Uint8Array.from(atob(text.replace(/\s/g,'')),c=>c.charCodeAt(0));
async function openCompatibleFile(file,pass){
  if(!file||file.size>vaultCodec.max||!file.size)throw Error('请选择完整的记录文件，最大 64 MiB。');
  const first=await file.slice(0,128).text();
  if(!first.trimStart().startsWith('{'))return vaultCodec.open(file,pass);
  const incompatible=()=>{throw Error('无法识别这份旧版文件，请保留原件。')};
  const validKeys=(v,keys)=>plainMap(v)&&Object.keys(v).every(k=>keys.includes(k));
  let data;try{data=JSON.parse(await file.text())}catch{incompatible()}
  let legacy,del={},date,source;
  if(data?.cipher!==undefined||data?.kdf!==undefined){
    if(!validKeys(data,['app','v','kdf','cipher','salt','iv','data'])||data.app!=='自我观察本'||
       data.v!==1||data.kdf!=='PBKDF2-SHA256-200000'||data.cipher!=='AES-256-GCM')incompatible();
    if(!globalThis.crypto?.subtle||!pass)throw Error('请用支持加密的浏览器打开，输入原 GitHub 同步密码。');
    try{
      const salt=syncTextToBytes(data.salt),iv=syncTextToBytes(data.iv);
      if(salt.length!==16||iv.length!==12)incompatible();
      const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
      const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},key,{name:'AES-GCM',length:256},false,['decrypt']);
      const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv},aes,syncTextToBytes(data.data));
      data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(clear));
    }catch{throw Error('旧版同步密码不匹配或文件已损坏。')}
    if(!validKeys(data,['cols','del','at']))incompatible();
    legacy=data.cols;del=data.del??{};date=data.at;source='旧版 GitHub 加密文件';
  }else{
    if(data?.app!=='自我观察本'||!validKeys(data,['app','exportedAt',...COLS]))incompatible();
    legacy=data;date=data.exportedAt;source='旧版明文 JSON（不含独立草稿和删除标记）';
  }
  if(!plainMap(legacy)||!COLS.every(c=>plainMap(legacy[c]))||!date||!Number.isFinite(new Date(date).getTime()))incompatible();
  const snap=upgradeSnapshot(legacy,del);
  // Number only genuinely unnumbered legacy rows. Existing numbers and invalid
  // counters are left for the regular consistency checker, never silently fixed.
  const hs=Object.values(snap.cols.hyps),meta=snap.cols.meta;
  let high=hs.reduce((n,x)=>Math.max(n,x.no||0),0);
  if(hs.length&&!meta.counters)meta.counters={hypSeq:high};
  if(hs.length&&(!Number.isSafeInteger(meta.counters.hypSeq)||meta.counters.hypSeq<high))incompatible();
  for(const h of hs)if(h.no==null){
    if(h.parent||h.child||h.status==='revised')throw Error('此文件仍有未整理的旧假设，请先在原版打开，确认迁移完成后再次导出。');
    h.no=++meta.counters.hypSeq;
  }
  recordModel.validate(snap);
  const digest=await vaultCodec.hash(snap);
  return {snap,id:digest.slice(0,32),digest,stats:recordModel.stats(snap),source,created:new Date(date).toISOString(),zone:'旧版未记录时区'};
}

// Only guest journals can opt into this transport. Authenticated journal keys,
// local checkpoints, other editions and credential settings never enter a file.
const deviceSync=accountUser?accountSync:(()=>{
  const fileName='zwgcb-data-v20.stream',legacyName='zwgcb-data.json',slot='guest-sync-v20';
  const defaults='未启用。访客可将当前这份记录加密后同步到自己的 GitHub 私有仓库。';
  let current=null,edit=false,busy=false,notice='',problem=false,remote=null,timer=null,pending=false,old=null;
  const allowed=()=>!accountUser&&mode==='idb'&&ready&&globalThis.crypto?.subtle;
  function label(){
    if(!navigator.onLine)return '离线 · 本机保存';
    if(!current||accountUser)return '本机保存';
    if(current.edition!==disk.active)return '同步暂停';
    return busy?'同步中…':problem?'同步暂停':pending?'等待同步':current.at?'已同步 '+hm(new Date(current.at)):'本机保存';
  }
  const button=(op,text)=>'<button type="button" class="btn ghost sm" data-github="'+op+'"'+(busy?' disabled':'')+'>'+text+'</button>';
  function card(){
    if(accountUser)return '';
    const saved=current||old;
    let body='<p class="fine">'+(current?'已选择 '+esc(current.repo)+'。只同步开启时的这份访客记录，包含未提交的草稿。':
      old?'原同步设置仍在，此版本不会自动改写旧文件。可取回旧文件或开启独立新版同步。':defaults)+'</p>';
    if(current?.edition&&current.edition!==disk.active)body+='<p class="warn">当前已切换到另一份记录，同步已暂停。切回原来的记录后可以继续。</p>';
    if(!allowed())body+='<p class="fine">需要支持加密和主数据库的浏览器。仍可使用本机备份。</p>';
    else if(edit){
      body+='<label class="f">私有仓库<input id="gh-repo" autocomplete="off" value="'+esc(saved?.repo||'')+'" placeholder="所属用户/仓库名"></label>'+
        '<label class="f">仅授予这个仓库的内容读写权限<input type="password" id="gh-token" autocomplete="off" placeholder="'+(saved?'留空沿用已存密钥':'访问密钥')+'"></label>'+
        '<label class="f">同步密码，至少 8 位<input type="password" id="gh-pass" autocomplete="new-password" placeholder="'+(saved?'留空沿用原密码':'请单独保管')+'"></label>'+
        '<p class="fine">只有你知道同步密码。设备会保存加密后的连接设置以便重开后继续。此功能不能防止能使用当前浏览器的人访问记录。新版使用独立文件，不会覆盖旧版。</p>'+
        button('setup','连接并开启同步')+button('old','检查旧版同步文件')+button('cancel','取消');
    }else{
      if(current)body+=button('run','立即同步')+button('open','查看云端记录');
      if(saved)body+=button('old','检查旧版同步文件');
      body+=button('edit',saved?'修改同步设置':'设置同步');
      if(current)body+=button('off','停止新版同步');
    }
    if(remote)body+='<p class="warn">云端与本机内容不同，已停止自动覆盖。可先核对云端文件，恢复为独立副本，原来的记录仍保留。</p>'+button('inspect','核对云端文件')+button('keep','确认使用本机这一份');
    return '<section class="card" id="guest-sync"><h2 class="stage">访客同步</h2><p class="fine">'+esc(label())+'</p>'+body+
      '<p id="gh-state" class="'+(problem?'warn':'fine')+'" role="status">'+esc(notice)+'</p></section>';
  }
  function paint(){
    const panel=document.getElementById('guest-sync');if(panel)panel.outerHTML=card();
    syncLabel();
  }
  function error(text){throw Error(text)}
  const requireActive=()=>{
    checkAccount();
    if(!allowed())error('当前记录未启用访客同步。');
  };
  async function getSetting(){
    return atomic('control',false,async(t,ctl,m)=>{guard(m);return requestValue(ctl.get(slot))});
  }
  async function store(profile,revision){
    requireActive();
    let wrapped;
    if(profile){
      const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(profile)));
      wrapped={key,iv,bytes,id:crypto.randomUUID()};
    }
    const lastRevision=await atomic('control',true,async(t,ctl,m)=>{
      guard(m);
      const last=await requestValue(ctl.get(slot));
      if(last?.id!==current?.setting)error('其他页面已变更同步设置，请刷新。');
      if(wrapped)ctl.put(wrapped,slot);else ctl.delete(slot);
      return m.rev;
    });
    current=profile?{...profile,setting:wrapped.id}:null;
    if(current&&revision!==lastRevision)queueMicrotask(()=>schedule(1000));
  }
  function validate(cfg){
    if(!/^[a-z0-9_-]+\/[a-z0-9_.-]+$/i.test(cfg.repo)||/\/\.{1,2}$/.test(cfg.repo))error('请按「用户/仓库」填写仓库名。');
    if(!cfg.token||!cfg.pass)error('请填写访问密钥和同步密码。');
  }
  async function request(cfg,path,raw=false,body=null){
    requireActive();validate(cfg);
    const r=await fetch('https://api.github.com/repos/'+cfg.repo+path,{
      headers:{Authorization:'Bearer '+cfg.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json',
        'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},
      method:body?'PUT':'GET',body:body?JSON.stringify(body):undefined,redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(60000)});
    requireActive();
    if(path&&!body&&r.status===404)return null;
    if([409,422].includes(r.status))error('云端文件已经变化，请再次检查。');
    if(!r.ok)error('无法连接私有仓库，请核对访问密钥、仓库名和读写权限。');
    return raw?r.blob():r.json();
  }
  async function fetchFile(cfg,name){
    const repo=await request(cfg,'');
    if(repo.private!==true)error('只能使用私有仓库。');
    const path='/contents/'+name,j=await request(cfg,path);
    if(!j)return null;
    if(j.type!=='file'||!j.sha||j.size>vaultCodec.max)error('云端文件结构或大小不受支持。');
    const blob=j.encoding==='base64'&&j.content?new Blob([syncTextToBytes(j.content)]):await request(cfg,path,true);
    if(!blob||blob.size!==j.size)error('云端文件下载不完整。');
    return {sha:j.sha,file:new File([blob],name,{type:'application/octet-stream'})};
  }
  async function inspect(file){
    if(!file)error('仓库中未找到这份文件。');
    location.hash='records';
    for(let n=0;n<60;n++){
      const picker=document.getElementById('vault-file');
      if(picker){
        const dt=new DataTransfer();dt.items.add(file);
        picker.files=dt.files;picker.dispatchEvent(new Event('change',{bubbles:true}));
        picker.scrollIntoView({block:'center'});document.getElementById('vault-unlock')?.focus();return;
      }
      await new Promise(done=>setTimeout(done,30));
    }
    error('请重新打开「我的记录」检查文件。');
  }
  const setupFields=()=>{
    const val=k=>document.getElementById('gh-'+k)?.value||'',saved=current||old;
    const repo=edit?val('repo').trim():saved?.repo||'';
    const reusable=repo===saved?.repo;
    const cfg={repo,token:val('token').trim()||(reusable?saved.token:''),pass:val('pass')||(reusable?saved.pass:''),edition:disk.active};
    validate(cfg);return cfg;
  };
  async function commit(cfg,force){
    if(!cfg||cfg.edition!==disk.active)error('切回原先的记录再同步。');
    if(cfg.pass.length<8)error('新版同步密码至少 8 位。可先检查旧文件，再设置新密码。');
    const local=await stableSnapshot(),snapshot=local.snap;
    recordModel.repairMovedSources(snapshot);
    const digest=await vaultCodec.hash(snapshot),found=await fetchFile(cfg,fileName);
    if((found?.sha||null)!==(cfg.sha||null)){
      if(!found)error('云端文件已移除，请重新设置后再上传。');
      const fromCloud=await vaultCodec.open(found.file,cfg.pass);
      if(fromCloud.digest!==digest&&force!==found.sha){
        remote={...found,cfg};edit=false;error('检测到不同的云端记录，请先核对。');
      }
      if(fromCloud.digest===digest){
        edit=false;remote=null;
        await store({...cfg,sha:found.sha,digest,at:Date.now()},local.m.rev);
        notice='两份记录一致。';return;
      }
    }
    if(!force&&found?.sha===cfg.sha&&digest===cfg.digest){notice='记录已同步。';return;}
    if(force&&found?.sha!==force)error('云端记录已变化，请重新核对。');
    const file=await vaultCodec.pack(snapshot,cfg.pass,undefined,local.created);
    const body={message:'更新加密记录',content:syncBytesToText(new Uint8Array(await file.arrayBuffer()))};
    if(found)body.sha=found.sha;
    const latest=await getSetting();
    if(latest?.id!==current?.setting)error('同步设置有变化，请刷新后重试。');
    const result=await request(cfg,'/contents/'+fileName,false,body);
    if(!result?.content?.sha)error('云端尚未确认写入，请重新检查。');
    edit=false;remote=null;
    await store({...cfg,sha:result.content.sha,digest,at:Date.now()},local.m.rev);
    notice='这份记录已加密同步。';
  }
  async function act(op){
    if(busy)return;
    if(op==='cancel'||op==='edit'){edit=op==='edit';notice='';problem=false;remote=null;paint();if(!edit)schedule(1000);return;}
    if(op==='keep'&&(!remote||!await askUser('将用当前这份记录替换云端最新版。请先核对并另存云端文件。','替换云端记录',true)))return;
    if(op==='off'&&!await askUser('停止新版自动同步并移除本机新版连接设置？原记录和仓库文件都保留。','停止同步',true))return;
    if(['setup','run','off','keep'].includes(op)){clearTimeout(timer);pending=false;}
    busy=true;problem=false;notice='正在检查…';syncLabel();
    if(document.getElementById('gh-state'))document.getElementById('gh-state').textContent=notice;
    try{
      requireActive();
      const run=async()=>{
        // Check before even reading the repository. A stale tab must not keep
        // using an access token after another tab stopped or changed sync.
        const saved=await getSetting();
        if(saved?.id!==current?.setting){
          clearTimeout(timer);pending=false;current=null;remote=null;
          error('另一页面已修改同步设置。本页已停止连接，请刷新。');
        }
        if(op==='off'){await store(null);clearTimeout(timer);remote=null;notice='已停止新版同步。';return}
        if(op==='inspect')return inspect(remote?.file);
        if(op==='old'||op==='open'){
          const cfg=op==='open'?current:(!edit&&old?old:setupFields());
          const result=await fetchFile(cfg,op==='open'?fileName:legacyName);
          await inspect(result?.file);notice='请在「我的记录」输入同步密码，核对文件。';return;
        }
        const cfg=op==='setup'?setupFields():op==='keep'?remote?.cfg:current;
        if(op==='setup'&&current&&cfg.repo===current.repo&&cfg.edition===current.edition&&cfg.pass!==current.pass){
          const oldCopy=await fetchFile(current,fileName);
          if(!oldCopy||oldCopy.sha!==current.sha)error('云端文件有变化，请先核对。');
          await vaultCodec.open(oldCopy.file,current.pass);
          cfg.sha=current.sha;
        }
        await commit(cfg,op==='keep'?remote?.sha:null);
      };
      if(navigator.locks)await navigator.locks.request('zwgcb-v20-guest-sync',run);else await run();
    }catch(e){problem=true;notice=e.name==='Error'?e.message:'同步暂未完成，请检查网络、仓库权限和本机存储。'}
    finally{busy=false;paint()}
  }
  function schedule(ms=4000){
    if(!current||accountUser||edit||remote||current.edition!==disk.active)return;
    pending=true;clearTimeout(timer);syncLabel();
    timer=setTimeout(()=>{
      if(!current||edit||remote||!navigator.onLine)return;
      if(busy)return schedule(1000);
      pending=false;void act('run');
    },ms);
  }
  async function start(){
    if(!allowed())return;
    try{
      const previous=JSON.parse(localStorage.getItem('zwgcb-sync')||'null');
      if(previous?.repo&&previous?.token&&previous?.pass)old=previous;
    }catch{}
    try{
      const saved=await getSetting();
      if(saved){
        const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},saved.key,saved.bytes);
        current={...JSON.parse(new TextDecoder().decode(bytes)),setting:saved.id};
        validate(current);schedule(1500);
      }
    }catch{problem=true;notice='本机同步设置暂时无法读取。原记录仍在。'}
    if(!edit)paint();
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest?.('[data-github]');if(b){event.preventDefault();void act(b.dataset.github)}
  });
  addEventListener('online',()=>schedule(900));
  addEventListener('hashchange',()=>{
    if(edit&&location.hash.split('?')[0]!=='#settings'){edit=false;schedule(1000)}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(900)});
  function issue(){
    if(accountUser)return '';
    if(remote)return '云端与本机内容不同，已暂停覆盖。请核对两份记录。';
    if(current&&current.edition!==disk.active)return '已切换记录，同步暂停。切回原记录后可继续。';
    return problem&&navigator.onLine?'同步暂停。'+notice:'';
  }
  return {card,label,start,schedule,issue,get updating(){return busy||edit}};
})();
const syncCard=()=>deviceSync.card();

const startDeviceSync=()=>deviceSync.start();
