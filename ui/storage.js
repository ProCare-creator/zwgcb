// A generation changes on every switch, including a switch back to the same edition.
const PRIMARY_KEY='stream20-idb-primary', DEL_KEY='stream20-del';
const journalName=(user=accountUser)=>user?'zwgcb-v20-u-'+user.id:'zwgcb-v20';
const formerJournal=()=>accountUser?'zwgcb-u-'+accountUser.id:'zwgcb';
const conflict='另一个页面已更新记录，请保留输入，刷新后重试。';
const disk={db:null,persistent:'未申请',notice:'',active:'base',epoch:0,del:{},inputs:{},pending:new Set(),errors:new Set()};
const equalData=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function blankCols(){return Object.fromEntries(COLS.map(c=>[c,Object.create(null)]))}
const draftKeys=[LS_DRAFT,...['plan-drafts','interrupt-draft','quick-draft','flow-draft','design-draft','inputs'].map(x=>'stream20-'+x)];
const slotKey=(id,key)=>id==='base'?key:[id,key];
const rowKey=(id,c,k)=>id==='base'?[c,k]:[id,c,k];
const table=id=>id==='base'?'docs':'editions';
const freshMarker=()=>({format:20,active:'base',rev:0,epoch:0,list:{base:{label:'最初的记录',created:Date.now()}}});
const failRecord=()=>{throw Error('记录结构无法确认，已暂停写入。')};
const assertMarker=m=>{if(![20,21].includes(m?.format)||!m.list?.[m.active]||!Number.isSafeInteger(m.rev)||!Number.isSafeInteger(m.epoch))failRecord()};
const guard=(m,token)=>{
  checkAccount();
  assertMarker(m);
  if(m.active!==disk.active||m.epoch!==disk.epoch||token&&m.rev!==token.rev)throw Error(conflict);
};
// A tab with unsaved text or an undoable removal vetoes snapshots in sister tabs.
// Web Locks disappear when a page closes. No heartbeat or private data is exchanged.
const busyName=()=> scopedKey('stream20-pending-'+disk.epoch);
let unlockPending;
function updatePendingLock(){
  if(typeof syncLabel==="function"&&ready)syncLabel();
  if(!navigator.locks)return;
  const busy=disk.errors.size||pendingCaps.size||memoState.dirty||disk.pending.size;
  if(busy&&!unlockPending){
    const held=new Promise(resolve=>unlockPending=resolve);
    navigator.locks.request(busyName(),{mode:'shared'},()=>held).catch(()=>{unlockPending=null});
  }else if(!busy&&unlockPending){unlockPending();unlockPending=null}
}
async function checkBusyPages(){
  if(navigator.locks&&!(await navigator.locks.request(busyName(),{ifAvailable:true},lock=>!!lock)))
    throw Error('另一页还有未保存的输入，请先完成保存或撤销，稍后重试。');
}
function track(task){
  disk.pending.add(task);updatePendingLock();
  const done=()=>{disk.pending.delete(task);updatePendingLock()};
  task.then(()=>{done();if(typeof deviceSync!=='undefined')deviceSync.schedule()},done);
  return task;
}
function openJournal(user=accountUser){
  return new Promise((resolve,reject)=>{
    const r=indexedDB.open(journalName(user),1);let blocked=false;
    r.onupgradeneeded=()=>{for(const name of ['docs','control','editions'])r.result.createObjectStore(name)};
    r.onblocked=()=>{blocked=true;reject(Error('blocked'))};
    r.onerror=()=>reject(r.error);
    r.onsuccess=()=>{const db=r.result;if(blocked)return db.close();db.onversionchange=()=>db.close();resolve(db)};
  });
}
// Reopen a closed handle only. Never create, migrate or seed a database here.
async function reconnectJournal(){
  if(mode!=='idb'||!disk.db||identityLife.signal.aborted)return false;
  const prior=disk.db;
  try{prior.transaction('control','readonly');return false}catch(e){if(e.name!=='InvalidStateError')return false}
  const next=await new Promise((resolve,reject)=>{
    const q=indexedDB.open(journalName(),1);let blocked=false;
    q.onblocked=()=>{blocked=true;reject(Error('blocked'))};
    q.onupgradeneeded=()=>q.transaction.abort();
    q.onerror=()=>reject(q.error);
    q.onsuccess=()=>blocked?q.result.close():resolve(q.result);
  });
  try{
    const m=await requestValue(next.transaction('control','readonly').objectStore('control').get('primary'));
    guard(m);
    if(identityLife.signal.aborted||m.list[m.active].created!==disk.marker.list[disk.active].created||prior!==disk.db)return false;
    next.onversionchange=()=>next.close();disk.db=next;return true;
  }finally{if(disk.db!==next)next.close()}
}
const requestValue=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function atomic(names,write,fn){
  checkAccount();
  const t=disk.db.transaction(names,write?'readwrite':'readonly',write?{durability:'strict'}:undefined);
  const done=new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onabort=()=>no(t.error||Error('写入中止'))});
  done.catch(()=>{});
  try{
    const ctl=t.objectStore('control');
    const m=await requestValue(ctl.get('primary'));
    const result=await fn(t,ctl,m);
    if(write)checkAccount();
    await done;
    return result;
  }catch(e){try{t.abort()}catch{}await done.catch(()=>{});throw e}
}
function saveSlot(t,ctl,id,snap){
  const docs=t.objectStore(table(id));
  for(const c of COLS)for(const [k,v] of Object.entries(snap.cols[c]))docs.put(v,rowKey(id,c,k));
  for(const k of ['del','drafts'])ctl.put(snap[k],slotKey(id,k));
}
async function loadSlot(t,ctl,id){
  const store=t.objectStore(table(id)),range=id==='base'?undefined:IDBKeyRange.bound([id],[id,[]]);
  const [keys,values,del,inputs]=await Promise.all([store.getAllKeys(range),store.getAll(range),
    ctl.get(slotKey(id,'del')),ctl.get(slotKey(id,'drafts'))].map(requestValue));
  const cols=blankCols();
  if(!del||!inputs||keys.length!==values.length)failRecord();
  keys.forEach((key,i)=>{
    const [c,k]=key.slice(-2);
    if(!COLS.includes(c)||typeof k!=='string'||key.length!==(id==='base'?2:3))failRecord();
    cols[c][k]=values[i];
  });
  return {cols,del,drafts:inputs};
}
// Only the previous release of this same identity is a migration source.
// Never enumerate databases, import another account or rewrite the old store.
const legacyKeys=['zwgcb-data-v1','zwgcb-del','zwgcb-drafts-v1','zwgcb-idb-primary'];
const legacyStrings=()=>legacyKeys.map(k=>localStorage.getItem(k));
const plainMap=v=>v&&typeof v==='object'&&!Array.isArray(v);
function upgradeSnapshot(old,del={},forms={}){
  const cols=blankCols();
  if(!plainMap(old)||Object.keys(old).some(k=>!COLS.includes(k)&&!['app','savedAt','exportedAt'].includes(k))||!plainMap(del)||!plainMap(forms))failRecord();
  for(const [key,value] of Object.entries(del)){
    if(!COLS.includes(key.split('/')[0])||!Number.isSafeInteger(value)||value<=0)failRecord();
  }
  for(const c of COLS){
    if(c in old&&!plainMap(old[c]))failRecord();
    for(const [id,v] of Object.entries(old[c]||{})){
      if(!id||Object.hasOwn(Object.prototype,id)||!plainMap(v)&&!(c==='meta'&&id==='tlcats'&&Array.isArray(v)))failRecord();
      if(del[c+'/'+id]&&del[c+'/'+id]>=(v._t||(id==='tlcats'&&old[c].tlcatsUpdated?._t)||0))continue;
      delete del[c+'/'+id];cols[c][id]=v;
    }
  }
  const list=cols.meta['checklist:v1'];
  if(list?.schema!==undefined&&list.schema!==2||list?.trip?.version!==undefined&&list.trip.version!==19||
     list?.outing?.version!==undefined&&list.outing.version!==19||
     cols.meta.planning?.version!==undefined&&cols.meta.planning.version!==1)failRecord();
  // In early chat drafts, the last saved chat could live only under d.doc.
  // Migrate the body and editor residue in the same transaction.
  for(const [key,d] of Object.entries(forms)){
    if(!key.startsWith('chat:'))continue;
    if(del['meta/'+key]){delete forms[key];continue}
    if(!d?.doc)continue;
    const saved=cols.meta[key],doc=d.doc;
    if('chat:'+doc.id!==key||!Array.isArray(doc.messages))failRecord();
    if(!saved||doc.updated>=saved.updated)cols.meta[key]=doc;
    delete d.doc;
    if(!d.input&&!d.attachment&&!d.reply)delete forms[key];
  }
  const d=Object.keys(forms).length?{[LS_DRAFT]:forms}:{};
  const snap={cols,del,drafts:d};cleanDetached(snap);return snap;
}
function legacySnapshot(raw){
  return upgradeSnapshot(JSON.parse(raw??'{}'),JSON.parse(localStorage.getItem(DEL_KEY)??'{}'),JSON.parse(localStorage.getItem(LS_DRAFT)??'{}'));
}
function readPrevious(){
  return new Promise((ok,no)=>{
    const q=indexedDB.open(formerJournal(),1);
    let missing=false,blocked=false;
    q.onupgradeneeded=e=>{missing=e.oldVersion===0;q.transaction.abort()};
    q.onerror=e=>{e.preventDefault();missing?ok(null):no(q.error)};
    q.onblocked=()=>{blocked=true;no(Error('blocked'))};
    q.onsuccess=()=>{
      const db=q.result;if(blocked)return db.close();
      try{
        const tx=db.transaction(['docs','control'],'readonly'),ctl=tx.objectStore('control'),docs=tx.objectStore('docs');
        const marker=ctl.get('primary'),keys=ctl.get('accountKeys'),ids=docs.getAllKeys(),data=docs.getAll();
        tx.onabort=()=>{db.close();no(tx.error||Error('旧库读取中止'))};
        tx.oncomplete=()=>{
          db.close();
          try{
            const rows=blankCols();
            if(!marker.result&&ids.result.length)failRecord();
            if(marker.result&&(!plainMap(marker.result)||marker.result.format!==undefined))failRecord();
            for(const [i,key] of ids.result.entries()){
              if(!Array.isArray(key)||key.length!==2||!COLS.includes(key[0])||typeof key[1]!=='string')failRecord();
              rows[key[0]][key[1]]=data.result[i];
            }
            ok({rows,primary:!!marker.result,keys:keys.result,hash:marker.result?.hash});
          }catch(e){no(e)}
        };
      }catch(e){db.close();no(e)}
    };
  });
}
function previousSnapshot(strings,history){
  const [raw,del,forms,wasIDB]=strings;
  if(wasIDB==='1'&&!history?.primary)failRecord();
  return upgradeSnapshot(history?.primary?history.rows:JSON.parse(raw??'{}'),JSON.parse(del??'{}'),JSON.parse(forms??'{}'));
}
function cleanDetached(snap){
  const {cols,drafts:d}=snap;
  const forms=d[LS_DRAFT]||{};
  for(const key in forms)if(key.startsWith('event:')&&!/^event:new(?:\||$)/.test(key)&&!cols.events[key.slice(6)])delete forms[key];
  const designDraft=d['stream20-design-draft'];
  if(designDraft?.sources?.some(({type,id})=>{
    if(type==='day'){const e=cols.days[id.slice(0,10)]?.evening;return !e||(e.sourceId||id.slice(0,10))!==id}
    return !cols[type==='hyp'?'hyps':'events'][id]
  }))detachInput(designDraft);
}
function detachInput(d){if(!d.id&&!d.customName)d.name='';d.sources=[];delete d.basis;d.removed=true}
async function readOrMigrate(wasPrimary,raw){
  const exists=await atomic('control',false,(_,ctl,m)=>!!m);
  disk.foundPrimary=exists;
  let history,strings,seed;
  if(!exists){
    if(wasPrimary)failRecord();
    strings=legacyStrings();
    history=accountHost?await readPrevious():null;
    if(raw!==null&&history?.primary)failRecord();
    seed=raw!==null?legacySnapshot(raw):previousSnapshot(strings,history);
  }
  return atomic(['control','docs','editions'],true,async(t,ctl,m)=>{
    if(m){disk.foundPrimary=true;assertMarker(m);return {m,snap:await loadSlot(t,ctl,m.active)}}
    if(!seed||await requestValue(t.objectStore('docs').count())||await requestValue(t.objectStore('editions').count()))failRecord();
    m=freshMarker();
    if(history?.primary||strings.some(x=>x!==null))m.previous=history?.primary?'idb':'local';
    if(accountUser&&history?.keys&&!await requestValue(ctl.get('accountKeys'))){
      const {dek,mack}=history.keys;
      if(dek?.extractable!==false||mack?.extractable!==false||dek.algorithm.name!=='AES-GCM'||mack.algorithm.name!=='HMAC')failRecord();
      ctl.put({dek,mack},'accountKeys');
    }
    saveSlot(t,ctl,'base',seed);
    const snap=await loadSlot(t,ctl,'base');
    if(!sameSlot(seed,snap)||raw!==localStorage.getItem(LS_KEY)||!equalData(strings,legacyStrings()))failRecord();
    ctl.put(m,'primary');return {m,snap,migrated:true};
  });
}
function sameSlot(a,b){
  return equalData(a.del,b.del)&&equalData(a.drafts,b.drafts)&&COLS.every(c=>
    Object.keys(a.cols[c]).length===Object.keys(b.cols[c]).length&&Object.entries(a.cols[c]).every(([k,v])=>equalData(v,b.cols[c][k])));
}
// Fallback never splits the state into independent keys. Web Locks serialize checking and replacing it.
function localState(raw){
  if(raw===null&&mode==='local'&&disk.local!==null)failRecord();
  const data=JSON.parse(raw??'{}');
  if(!data?._local)return {m:freshMarker(),snap:legacySnapshot(raw),other:{}};
  const {m,del,drafts,other}=data._local;
  assertMarker(m);
  if(!del||!drafts||!other||COLS.some(c=>!data[c]||typeof data[c]!=='object'||Array.isArray(data[c])))failRecord();
  return {m,other,snap:{cols:Object.fromEntries(COLS.map(c=>[c,data[c]])),del,drafts}};
}
function localAtomic(fn){
  if(!navigator.locks)throw Error('浏览器无法保护多个页面的写入，已暂停保存。');
  return navigator.locks.request(scopedKey('stream20-local'),()=>{
    const raw=localStorage.getItem(LS_KEY);
    if(localStorage.getItem(PRIMARY_KEY)==='1'||raw!==disk.local)throw Error(conflict);
    const state=localState(raw);guard(state.m);
    const result=fn(state);
    const {snap:{cols,del,drafts},m,other}=state,next=JSON.stringify({...cols,_local:{m,del,drafts,other}});
    localStorage.setItem(LS_KEY,next);disk.local=next;
    return result;
  });
}
async function startJournal(){
  let wasPrimary=true,raw,result;
  try{
    checkAccount();
    wasPrimary=localStorage.getItem(PRIMARY_KEY)==='1';raw=localStorage.getItem(LS_KEY);
    if(!wasPrimary&&raw&&JSON.parse(raw)?._local)throw Error('local');
    disk.db=await openJournal();
    result=await readOrMigrate(wasPrimary,raw);
    mode='idb';
    try{
      localStorage.setItem(PRIMARY_KEY,'1');
      if(result.m.previous)disk.notice='已从原版本独立转入记录。旧版原件保留，后续两边各自保存。';
      if(raw!==null)disk.notice='发现独立的旧快照。已隔离，未覆盖本机记录。';
    }catch{disk.notice='浏览器未能保存主库识别标志。请先备份。'}
  }catch(e){
    const entered=!!disk.db;
    disk.db?.close();disk.db=null;
    if(wasPrimary||entered||accountStoreLocked||e.name==='VersionError'||e.message==='blocked'){
      disk.notice='本机数据库暂时打不开。请关闭其他页面并刷新重试。请保留浏览器数据，也可以在新环境恢复备份。';render();return;
    }
    try{
      checkAccount();
      if(!navigator.locks)failRecord();
      if(raw===null){
        // First fallback use needs a complete v20 value, not an empty editable mirror of an unavailable primary.
        await navigator.locks.request(scopedKey('stream20-local'),()=>{
          if(localStorage.getItem(PRIMARY_KEY)==='1')failRecord();
          raw=localStorage.getItem(LS_KEY);if(raw!==null)return;
          const snap=previousSnapshot(legacyStrings(),null),m=freshMarker();
          raw=JSON.stringify({...snap.cols,_local:{m,del:snap.del,drafts:snap.drafts,other:{}}});
          localStorage.setItem(LS_KEY,raw);
        });
      }
      result=localState(raw);
      disk.local=raw;mode='local';
      disk.notice='正在使用容量较小的本机备用存储。建议尽早备份。';
    }catch{disk.notice='旧格式记录无法读取。原数据已保留，暂未开放写入，请检查浏览器存储后重试。';render();return}
  }
  checkAccount();
  const {snap,m}=result;
  S=snap.cols;Object.assign(disk,{active:m.active,epoch:m.epoch,del:snap.del,inputs:snap.drafts,marker:m});
  drafts=clone(disk.inputs[LS_DRAFT]||{});draftBasis=clone(drafts);
  const extra=disk.inputs['stream20-inputs'];
  if(extra?.hypNew)ui.hypNew=clone(extra.hypNew);
  if(extra?.hypOpen&&S.hyps[extra.hypOpen.id]){ui.hypOpen=clone(extra.hypOpen);ui.hypFilter='all'}
  document.dispatchEvent(new Event('stream20:loaded'));
  ready=true;refresh();await migrateHyps();
}
function checkInputVersion(m){guard(m);if(m.privacy!==disk.marker.privacy)throw Error(conflict)}
function saveInput(key,value){
  if(!ready||!draftKeys.includes(key))throw Error('草稿暂不可用');
  const before=disk.failedInputs?.has(key)?disk.failedInputs.get(key):disk.inputs[key];
  if(equalData(before,value)&&!disk.errors.has(key))return;
  const apply=(m,d,ctl)=>{
    checkInputVersion(m);
    // An editor may release only its own draft. Never erase a second tab's unsubmitted text.
    if(!equalData(d[key],before)&&!equalData(d[key],value)){
      if(value===undefined)return;
      throw Error(conflict);
    }
    if(value===undefined)delete d[key];else d[key]=value;
    m.rev++;
    if(ctl){ctl.put(d,slotKey(disk.active,'drafts'));ctl.put(m,'primary')}
  };
  const task=mode==='idb'?atomic('control',true,async(t,ctl,m)=>apply(m,await requestValue(ctl.get(slotKey(disk.active,'drafts'))),ctl))
    :localAtomic(({m,snap})=>apply(m,snap.drafts));
  if(value===undefined)delete disk.inputs[key];else disk.inputs[key]=value;
  track(task.then(()=>{
    disk.errors.delete(key);disk.failedInputs?.delete(key);
  },e=>{
    disk.inputConflict=e.message===conflict;disk.errors.add(key);disk.failedInputs??=new Map();if(!disk.failedInputs.has(key))disk.failedInputs.set(key,before);
  }));
}
const draftStore={
  getItem:key=>JSON.stringify(disk.inputs[key]??null),
  setItem:(key,raw)=>saveInput(key,JSON.parse(raw)),
  removeItem:key=>saveInput(key,undefined)
};
function updateDeletions(changes,before,del,d,m){
  const removed=[],stamp=Date.now();
  changes.forEach(([c,k,v],i)=>{
    if(v===undefined){
      del[c+'/'+k]=stamp;
      if(c==='events'||c==='hyps')removed.push({type:c==='events'?'event':'hyp',id:k});
      if(c==='meta'&&k.startsWith('chat:'))removed.push({type:'chat',id:k.slice(5)});
    }else delete del[c+'/'+k];
    if(c==='days'&&before[i]?.caps?.length){
      const live=new Set((v?.caps||[]).map(x=>x.id));
      for(const cap of before[i].caps)if(!live.has(cap.id))removed.push({type:'cap',id:k+'|'+cap.id});
    }
    if(c==='days'&&before[i]?.evening&&!v?.evening){
      const id=before[i].evening.sourceId||k;del['review/'+id]=stamp;removed.push({type:'day',id});
    }
  });
  if(removed.length){
    m.privacy=(m.privacy||0)+1;
    for(const {type,id} of removed){
      const forms=d[LS_DRAFT]||{},design=d['stream20-design-draft'],x=d['stream20-inputs'];
      if(type==='event')delete forms['event:'+id];
      if(type==='chat')delete forms['chat:'+id];
      if(type==='cap'){
        delete forms['capture:'+id];delete forms['event:new|'+id];
        if(id.slice(11).startsWith('world-'))delete forms['world:'+id.slice(17)];
      }
      if(type==='day')for(const k of ['evening:','min:'])delete forms[k+id.slice(0,10)];
      if(type==='hyp'&&x?.hypOpen?.id===id)delete x.hypOpen;
      if(design?.sources?.some(s=>s.type===type&&s.id===id))detachInput(design);
    }
  }
  return removed;
}
function writeRows(rows,old,check=[],consume=[]){
  if(!ready)throw Error('本机记录未打开。');
  const inputs=consume.map(([key,field])=>[key,field,disk.inputs[key]]);
  const id=disk.active,verify=rows.map(([c,k],i)=>[c,k,old[i]]).concat(check);
  const apply=(m,del,d,values,save)=>{
    guard(m);
    verify.forEach(([c,k,expected],i)=>{
      if(!equalData(expected,values[i])||disk.del[c+'/'+k]!==del[c+'/'+k])throw Error(conflict);
    });
    for(const [key,field,value] of inputs){
      // A saved checklist is guarded by its own before-image and source versions.
      // A second editor owns its separate draft until it saves or cancels.
      if(key==='stream20-design-draft'&&d[key]?.token!==value?.token)continue;
      if(!equalData(d[key],value)&&!(disk.failedInputs?.has(key)&&equalData(d[key],disk.failedInputs.get(key))))throw Error(conflict);
      if(field&&d[key])delete d[key][field];
      else if(!field)delete d[key];
    }
    const removed=updateDeletions(rows,old,del,d,m);
    if(ui.hypSaving&&d['stream20-inputs']&&equalData(d['stream20-inputs'],disk.inputs['stream20-inputs'])){
      const entry=d['stream20-inputs'];
      if(entry.hypOpen&&rows.some(([c,k])=>c==='hyps'&&k===entry.hypOpen.id))delete entry.hypOpen;
      if(entry.hypNew&&rows.some(([c],i)=>c==='hyps'&&!old[i]))delete entry.hypNew;
      if(!entry.hypNew&&!entry.hypOpen)delete d['stream20-inputs'];
    }
    if(rows.some(([c,k,v])=>c==='meta'&&k==='planning'&&v?.flowVersion||c==='days'&&[...v?.tl||[],...v?.tlShort||[]].some(x=>x.budget||x.actualPlace||x.linkLog)))m.format=21;
    m.rev++;m.list[id].changed=Date.now();
    save(removed);
    return {del,d,m,removed};
  };
  const task=mode==='idb'?atomic(['control',table(id)],true,async(t,ctl,m)=>{
    const docs=t.objectStore(table(id));
    const [del,d,...values]=await Promise.all([ctl.get(slotKey(id,'del')),ctl.get(slotKey(id,'drafts')),
      ...verify.map(([c,k])=>docs.get(rowKey(id,c,k)))].map(requestValue));
    return apply(m,del,d,values,removed=>{
      for(const [c,k,v] of rows){const key=rowKey(id,c,k);if(v===undefined)docs.delete(key);else docs.put(v,key)}
      ctl.put(del,slotKey(id,'del'));
      if(removed.length||inputs.length||ui.hypSaving)ctl.put(d,slotKey(id,'drafts'));
      ctl.put(m,'primary');
    });
  }):localAtomic(({m,snap})=>apply(m,snap.del,snap.drafts,verify.map(([c,k])=>snap.cols[c][k]),()=>{
    for(const [c,k,v] of rows){if(v===undefined)delete snap.cols[c][k];else snap.cols[c][k]=v}
  }));
  return track(task.then(({del,d,m,removed})=>{
    disk.writeError=null;
    for(const [c,k] of rows){const key=c+'/'+k;if(del[key])disk.del[key]=del[key];else delete disk.del[key]}
    if(ui.hypSaving&&!d['stream20-inputs']){
      delete disk.inputs['stream20-inputs'];disk.errors.delete('stream20-inputs');disk.failedInputs?.delete('stream20-inputs');
    }
    for(const [key,,value] of inputs)if(disk.inputs[key]===value){
      if(key in d)disk.inputs[key]=d[key];else delete disk.inputs[key];
      disk.errors.delete(key);disk.failedInputs?.delete(key);
    }
    if(removed.length){
      for(const k of [LS_DRAFT,'stream20-design-draft','stream20-inputs']){if(k in d)disk.inputs[k]=d[k];else delete disk.inputs[k]}
      for(const {type,id} of removed)if(type==='cap'&&id.slice(11).startsWith('world-')){
        const field='world:'+id.slice(17);delete drafts[field];delete draftBasis[field];
      }
      disk.marker.privacy=m.privacy;
    }
    disk.marker.list=m.list;
  },error=>{
    disk.writeError=error.message||'write';
    throw error;
  }));
}
async function stableSnapshot(id=disk.active){
  checkAccount();
  if(!ready||hasActiveConversation())throw Error('请等当前回复和记录保存完成后重试。');
  flushWritingDraft();
  if(memoState.dirty)await memoFlush();
  while(disk.pending.size)await Promise.all([...disk.pending]);
  await checkBusyPages();
  if(hasActiveConversation()||disk.errors.size||pendingCaps.size||ui.reviewSaving||ui.hypSaving||tlState.busy||!hypsMigrated)throw Error('还有未完成的保存，请先处理或重试。');
  if(mode==='local'){
    const raw=localStorage.getItem(LS_KEY);if(raw!==disk.local)throw Error(conflict);
    const {m,snap,other}=localState(raw);guard(m);return {m,snap:id===m.active?snap:other[id],created:new Date().toISOString()};
  }
  return atomic(['control',table(id)],false,async(t,ctl,m)=>{
    guard(m);const created=new Date().toISOString();
    return {m,snap:await loadSlot(t,ctl,id),created};
  });
}
function hasActiveConversation(){
  return (typeof ai!=='undefined'&&(ai.request||ai.hypRequest))||
    (typeof chat!=='undefined'&&(chat.request||chat.busy?.size||chat.queues?.size));
}
async function requestPersistence(){
  try{disk.persistent=navigator.storage?.persist?(await navigator.storage.persist()?'已获准':'未获准'):'浏览器不支持'}
  catch{disk.persistent='未获准'}
  const el=$('#disk-persist');if(el)el.textContent=disk.persistent;
}
function diskInfo(){
  const count=COLS.reduce((n,c)=>n+Object.keys(S[c]).length,0);
  return '<div id="disk-info"><p>本机存储：'+(mode==='idb'?'IndexedDB':'localStorage')+' · '+count+' 份文档</p><p class="fine">持久存储：<span id="disk-persist">'+disk.persistent+'</span></p>'+backupLine()+(disk.notice?'<p class="warn">'+esc(disk.notice)+'</p>':'')+'</div>';
}
