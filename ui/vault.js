// The inactive edition and its catalog entry become visible in one transaction.
// Only a second, guarded transaction may change the active edition.
const vault=(()=>{
  let ticket=null,busy=false,run=0;
  const fmt=x=>x?new Date(x).toLocaleString('zh-CN',{hour12:false,timeZone:globalThis.StreamZone?.selected||undefined}):'还没有';
  const dayRange=s=>!s.from?'还没有带日期的记录':s.from===s.to?s.from:s.from+' 至 '+s.to;
  const total=s=>Object.values(s.documents).reduce((a,b)=>a+b,0);
  const id=key=>document.getElementById('vault-'+key);
  const btn=(name,label,style='')=>'<button type="button" class="btn '+style+'" id="vault-'+name+'">'+label+'</button>';
  const pwd=(name,label)=>'<label>'+label+'<input id="vault-'+name+'" type="password" maxlength="1024" autocomplete="off" spellcheck="false"></label>';
  const block=(title,h)=>'<section class="vault-part"><h2>'+title+'</h2>'+h+'</section>';
  const dateInput=(name,text)=>'<label>'+text+'<input type="date" id="vault-'+name+'"></label>';
  const grid=s=>'<div class="vault-grid">'+Object.entries(s.counts).filter(([,v])=>v).map(([k,v])=>'<span>'+esc(k)+' <b>'+v+'</b></span>').join('')+'</div>';

  const logKey=()=> 'stream20-vault-log';
  function log(what,time){
    let info={};
    try{info=JSON.parse(localStorage.getItem(logKey())||'{}')||{};
      if(what){info[what]=time;localStorage.setItem(logKey(),JSON.stringify(info))}
    }catch{}
    return '上次生成　'+esc(fmt(info.pack))+'<br>上次验过文件　'+esc(fmt(info.check));
  }
  function list(m){
    return Object.entries(m.list).filter(([k])=>k!==disk.active).map(([k,r])=>
      '<div class="vault-copy"><strong>'+esc(r.label)+'</strong> · '+esc(k.slice(0,7))+
      '<p class="fine">'+(r.staged?'尚未启用 · ':'保留于 ')+esc(fmt(r.pausedAt||r.created))+'</p>'+
      '<button type="button" class="btn ghost sm" data-version="'+esc(k)+'">核对与切换</button> '+
      '<button type="button" class="linkbtn" data-discard="'+esc(k)+'">移除此份</button></div>').join('');
  }
  const pauseKey='stream20-interrupt-draft';
  // A restored running timer is frozen. Only the matching unsubmitted interruption
  // can supply its proposed end; never pair by task title or by wall clock alone.
  function pendingPause(){
    const p=disk.inputs[pauseKey],pending=S.meta.pendingTimer,t=pending?.timer;
    if(!t?.taskId||!p?.id||p.edit||p.taskId!==t.taskId||p.timerStart!==t.startISO||typeof p.note!=='string')return null;
    if(!(Date.parse(t.startISO)<=Date.parse(p.at)&&Date.parse(p.at)<=Date.parse(pending.until)))return null;
    const last=interruptLatest(p.taskId);
    if((last?.id||'')!==p.previousId||(last?.rev||0)!==p.previousRev||
       interruptLog(p.taskId).some(x=>x.id===p.id||x.editId===p.id))return null;
    return planTimeOpen(planTimeTasks().find(x=>x.id===p.taskId))?p:null;
  }
  function recoveredLog(p,finish,next){
    const {id,taskId,timerStart,note}=p,at=finish.toISOString();
    const records=interruptLog(taskId).slice(),last=records.at(-1);
    if(last?.status==='pending')records[records.length-1]=interruptClose(last,'replaced',at);
    const row={id,taskId,day:planTimeTask(taskId).day,at,note,timerStart,status:'pending',rev:1};
    if(next&&note.trim())next.actionStep=note.trim();
    records.push(next?interruptClose(row,'resumed',next.startISO):row);
    return ['meta','interruptions',interruptRevise(S.meta.interruptions,taskId,records)];
  }
  function timerSection(){
    const pending=S.meta.pendingTimer;
    if(!pending)return '';
    const {timer:t,until}=pending,p=pendingPause(),stop=p?.at||until,duration=Date.parse(stop)-Date.parse(t.startISO);
    const draft=p?'<p>你在 '+esc(fmt(p.at))+' 点了「被打断了」。按这个时刻停表，之后到备份时的时间不计入。</p>'+
      '<p id="vault-pause-note">中断草稿　'+esc(p.note||'还没写说明')+'</p><p class="fine">确认后保存中断和说明。可以回到「今天」继续写。</p>':'';
    return block('上次计时，等你确认','<p>'+esc(t.label||tlCat(t.cat).name)+' · '+esc(t.zone||pending.zone)+'</p><p>从 '+esc(fmt(t.startISO))+' 到 '+esc(fmt(stop))+'（按本机时间显示）。之后的时间没有计入。</p>'+draft+
      '<label>实际投入秒数，可改到毫秒<input id="vault-seconds" type="number" min="0" step="0.001" value="'+Math.max(0,duration/1000)+'"></label>'+
      btn('end',p?'确认中断并保存说明':'按这段时长结束')+' '+btn('restart',p?'保存中断后从现在继续':'记入后从现在继续','ghost')+'<p class="fine">若不计入原来的时段，请把秒数改为 0。</p>');
  }
  // One-way, in-browser handoff. A server cannot see either origin's local journal.
  const plain='http://zwgcb.cn',secure='https://zwgcb.cn';
  const receiveId=location.origin===secure&&/^#records\?receive=([0-9a-f]{32})$/.exec(location.hash)?.[1];
  function transferSection(){
    if(location.origin===plain)return block('转到 HTTPS 正式站',
      '<p>把上面这份记录和草稿复制到同一浏览器的新标签页。原页保留，核对后再切换。请允许打开新标签页。</p>'+
      btn('transfer','复制到正式站'));
    if(receiveId)return block('从原页面接收记录',
      '<p>正在核对本机记录。请保留原页面。当前'+(accountUser?'账号为 '+esc(accountUser.username):'使用访客身份')+'。</p>');
    return '';
  }
  async function transfer(valid){
    if(location.origin!==plain||window.top!==window)throw Error('请在原浏览器中直接打开有记录的页面。');
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    const target=window.open(secure+'/api/update#records?receive='+token,'_blank');
    if(!target)throw Error('浏览器没有打开正式站。请允许新标签页后重试。');
    let stop;
    const readyForCopy=new Promise(resolve=>{
      const listen=e=>{
        if(e.origin===secure&&e.source===target&&e.data?.type==='journal-ready'&&e.data.id===token)resolve(true);
      };
      const timeout=setTimeout(()=>resolve(false),180000);
      stop=()=>{clearTimeout(timeout);window.removeEventListener('message',listen)};
      window.addEventListener('message',listen);
    });
    try{
      message('请在新标签页核对。保留此页，直到确认转移成功。');
      const {snap,created}=await stableSnapshot();
      recordModel.repairMovedSources(snap);
      recordModel.validate(snap);
      const payload=JSON.stringify(snap);
      if(new TextEncoder().encode(payload).length>vaultCodec.max)throw Error('记录过大，无法一次转移。');
      if(!await readyForCopy||!valid()||target.closed)throw Error('未能连接新页面，请重试。');
      target.postMessage({type:'journal-copy',id:token,payload,created},secure);
      message('已向正式站标签页发送副本。请在那里核对，本页原记录仍保留。');
    }finally{stop()}
  }
  function receive(){
    if(!receiveId)return false;
    const source=window.opener,tag=++run;
    const valid=()=>tag===run&&route==='records'&&location.hash==='#records?receive='+receiveId;
    const timeout=setTimeout(()=>{
      stop();
      if(valid())message('未收到记录。请返回有数据的原页面，重新点「复制到正式站」。',true);
    },90000);
    function stop(){clearTimeout(timeout);window.removeEventListener('message',listen)}
    async function listen(e){
      if(!source||e.source!==source||e.origin!==plain||e.data?.type!=='journal-copy'||e.data.id!==receiveId)return;
      stop();
      if(!valid())return;
      window.opener=null;
      try{
        const {payload,created}=e.data;
        if(typeof payload!=='string'||new TextEncoder().encode(payload).length>vaultCodec.max||
           typeof created!=='string'||new Date(created).toISOString()!==created)throw Error();
        const snap=JSON.parse(payload);
        recordModel.validate(snap);
        const digest=await vaultCodec.hash(snap),local=await stableSnapshot();
        if(!valid())return;
        const data={snap,id:digest.slice(0,32),created,stats:recordModel.stats(snap),source:'本机 HTTP 页面'};
        const preview=compare(local,data);
        ticket={local,data};
        id('result').innerHTML=preview;
        message('已收到。请核对「待用」一栏，当前记录还没有改变。');
        reveal(id('preview'));
      }catch{
        if(valid())message('未能核对完整记录，请保留两页，返回原页面查看提示。',true);
      }
    }
    if(!source){stop();message('请从有数据的原页面点「复制到正式站」。',true);return true}
    window.addEventListener('message',listen);
    source.postMessage({type:'journal-ready',id:receiveId},plain);
    return true;
  }
  function view(){
    const m=disk.marker,s=recordModel.stats({cols:S,drafts:disk.inputs}),copies=list(m);
    return '<div class="vault">'+
      '<header id="vault-active" data-id="'+esc(disk.active)+'"><div class="vault-kicker">正在使用 · '+esc(m.list[disk.active].label)+(disk.active==='base'?'':' · '+esc(disk.active.slice(0,7)))+'</div>'+
      '<h1>'+esc(s.from?dayRange(s):'从今天，留下一份记录')+'</h1>'+
      '<p>保存在这台设备的当前浏览器里。'+(location.protocol==='file:'?'你打开的是文件版。':'本机入口 '+esc(location.host)+'。')+'清除网站数据或更换浏览器后，需用备份找回。</p>'+
      (disk.notice?'<p class="warn">'+esc(disk.notice)+'</p>':'')+grid(s)+
      '<p class="fine" id="vault-log">'+log()+'</p></header>'+
      block('找不到以前的记录？','<p>这里是'+(accountUser?'账号「'+esc(accountUser.username)+'」':'访客')+'的记录。先看下方「本机保留的其他记录」，再核对原来的账号、网址、浏览器和主屏幕入口。切换账号前请保留本机记录。不要清除网站数据。</p>'+(accountUser?'<a href="#settings">去设置检查账号同步</a>':'<a href="#settings">核对登录账号</a>'))+
      transferSection()+timerSection()+
      block('带走完整记录','<p>账号同步需要在设置中开启。也可将备份文件另存一处，记住备份密码。忘记后无法解开文件。</p>'+
      '<div class="vault-fields">'+pwd('pass','设置密码，至少 8 位')+pwd('repeat','再输入一次')+'</div>'+
      btn('create','创建完整备份')+'<p class="fine">仅备份文件加密。本机记录仍保存在浏览器中。</p>')+
      '<div id="vault-messages"><p id="vault-status" role="status"></p><p id="vault-error" role="alert"></p></div>'+
      block('检查备份与恢复','<p>选择 .stream 备份或旧版 JSON。先核对内容，再决定是否恢复。</p><label class="vault-file">选择备份文件<input type="file" accept=".stream,.json,application/json,application/octet-stream" id="vault-file"></label>'+
      pwd('unlock','备份密码，旧版明文 JSON 可留空')+btn('check','检查备份文件','ghost')+'<div id="vault-result"></div>')+
      '<div id="vault-versions">'+(copies?block('本机保留的其他记录','<p>每一份都独立保留，不自动合并。</p>'+copies):'')+'</div>'+
      block('留一份可读的文字','<p>静态网页可以独立阅读，不能用来恢复。日期留空表示不限。</p><div class="vault-fields">'+dateInput('from','从')+dateInput('to','到')+'</div>'+
      '<label class="vault-agree"><input id="vault-private" type="checkbox">我知道这份文件含未加密的私人内容</label>'+btn('read','导出阅读版 HTML','ghost'))+'</div>';
  }
  function download(file,name){
    const a=document.createElement('a'),url=URL.createObjectURL(file);
    a.href=url;a.download=name;document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  }
  const reveal=el=>el?.scrollIntoView({block:'nearest'});
  const message=(s,err=false)=>{
    if(!id('status'))return;
    id('status').textContent=err?'':s;id('error').textContent=err?s:'';
    reveal(id('messages'));
  };
  const nextFrame=()=>new Promise(resolve=>setTimeout(resolve,25));
  const versionName=(m,k)=>m.list[k].label+' · '+k.slice(0,7);
  function compare(local,data,prior){
    const a=local.snap,b=data.snap,s=recordModel.stats(a),warnings=[];
    let unique=0,newer=0,diff=0,revive=0;
    for(const c of COLS)for(const [k,v] of Object.entries(a.cols[c])){
      const other=b.cols[c][k];
      if(!other)unique++;
      else if(!equalData(v,other)){diff++;if((v._t||0)>(other._t||0))newer++}
    }
    for(const key in a.del){
      const i=key.indexOf('/'),c=key.slice(0,i),k=key.slice(i+1);
      if(c==='review'){
        const d=k.slice(0,10),e=b.cols.days[d]?.evening;
        if(e&&(e.sourceId||d)===k)revive++;
      }else if(b.cols[c]?.[k])revive++;
    }
    if(unique)warnings.push('当前有 '+unique+' 份文档在另一份里找不到。');
    if(newer||local.m.list[disk.active].changed>Date.parse(data.created))warnings.push('本机有更新的记录，切换后仍会保留。');
    if(diff)warnings.push('有 '+diff+' 份同编号文档内容不同，包含计划与清单等关联数据。');
    if(s.counts.未提交草稿&&!equalData(a.drafts,b.drafts))warnings.push('两份记录里的草稿不同。');
    if(revive)warnings.push('这份记录含本机已删除的内容（'+revive+' 处）。切换后原文可能重新可见。');
    const meta=b.cols.meta;
    const plan=meta.planning;
    if(plan){
      const sources=new Set(plan.sources?.map(x=>x.id));
      const missing=plan.tasks.filter(t=>t.source&&!sources.has(t.source));
      if(missing.length)warnings.push('来源缺失，保留历史行动，不自动改绑：'+missing.map(t=>t.title+'（'+t.source+'）').join('、'));
      if(!plan.sources||!plan.rules)warnings.push('旧计划未提供完整来源与规则集合，仅恢复实际存在的记录。');
    }
    if(meta['checklist:v1']?.trip)warnings.push('有一趟出行还在进行。');
    const describeTimer=t=>(t.label||tlCat(t.cat).name)+' · '+fmt(t.startISO);
    const localTimer=a.cols.meta.timer||a.cols.meta.pendingTimer?.timer,targetTimer=meta.timer||meta.pendingTimer?.timer;
    if(localTimer&&targetTimer)warnings.push('两份副本都有计时。当前「'+describeTimer(localTimer)+'」，待用「'+describeTimer(targetTimer)+'」。分别核对，时长不会叠加。');
    if(meta.timer||meta.pendingTimer)warnings.push('有计时待你确认，之后的时间不会自动计入。');
    if(a.cols.meta.timer)warnings.push('当前计时在切换时暂停，切回后需确认。');
    if(!prior&&Object.values(local.m.list).some(x=>x.backup===data.id))warnings.push('这份备份已经恢复过。再次恢复会另存一份，不会叠加记录。');
    const rows=Object.entries(data.stats.counts).filter(([k,v])=>v||s.counts[k]).map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+s.counts[k]+'</td><td>'+v+'</td></tr>').join('');
    return '<section id="vault-preview"><h3>'+(prior?'切换前核对':data.source==='本机 HTTP 页面'?'原页面记录核对':'文件检查通过')+'</h3><p>'+esc(fmt(data.created))+' · '+esc(data.zone||'本机副本')+(prior?'':' · '+(/^[0-9]/.test(data.source)?'v':'')+esc(data.source))+'</p>'+
      '<p>当前　'+esc(dayRange(s))+'<br>待用　'+esc(dayRange(data.stats))+'</p>'+
      '<table><thead><tr><th>内容</th><th>当前</th><th>待用</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      warnings.map(x=>'<p class="warn">'+esc(x)+'</p>').join('')+
      '<p>两份记录分别保存，不合并。切换后随时可以回来。</p>'+
      (prior?'':btn('restore','另存一份并核对'))+' <button class="linkbtn" id="vault-cancel">取消</button><div id="vault-report"></div></section>';
  }
  function freeze(meta,until,zone){
    if(!meta.timer)return;
    meta.pendingTimer={timer:meta.timer,until,zone:meta.timer.zone||zone||tlZone(),_t:Date.parse(until)};
    delete meta.timer;
  }
  const fingerprint=snap=>vaultCodec.hash([COLS.map(c=>Object.keys(snap.cols[c]).sort().map(k=>[k,snap.cols[c][k]])),snap.del,snap.drafts]);
  async function stage(local,data){
    const key=crypto.randomUUID(),snap=data.snap;
    if(snap.cols.meta.timer)delete snap.del['meta/pendingTimer'];
    freeze(snap.cols.meta,data.created,data.zone);
    recordModel.validate(snap);
    const imprint=await fingerprint(snap);
    const add=m=>{
      guard(m,local.m);
      if(snap.cols.meta.planning?.flowVersion)m.format=21;
      m.list[key]={label:'恢复自 '+data.created.slice(0,10),created:Date.now(),backup:data.id,staged:true,imprint};m.rev++;
      return m;
    };
    if(mode==='idb')return atomic(['control','editions'],true,(t,ctl,m)=>{
      add(m);saveSlot(t,ctl,key,snap);ctl.put(m,'primary');return {key,m};
    });
    return localAtomic(state=>{const m=add(state.m);state.other[key]=snap;return {key,m}});
  }
  async function change(key,token,discard=false){
    const mutate=(m,snap)=>{
      guard(m,token);
      if(!Object.hasOwn(m.list,key)||key===m.active)throw Error(conflict);
      if(discard)delete m.list[key];
      else{
        const now=Date.now();
        m.list[m.active].pausedAt=now;
        if(snap.timer)freeze(snap,new Date(m.list[key].pausedAt||now).toISOString());
        delete m.list[key].staged;delete m.list[key].imprint;m.active=key;m.epoch++;
      }
      m.rev++;return m;
    };
    if(mode==='local')return localAtomic(state=>{
      const old=state.m.active;
      if(!discard&&state.other[key].cols.meta.timer)delete state.other[key].del['meta/pendingTimer'];
      mutate(state.m,state.other[key].cols.meta);
      if(!discard){state.other[old]=state.snap;state.snap=state.other[key]}
      delete state.other[key];return state.m;
    });
    return atomic(['control',table(key)],true,async(t,ctl,m)=>{
      const docs=t.objectStore(table(key)),timerKey=rowKey(key,'meta','timer');
      const timer=await requestValue(docs.get(timerKey)),meta={timer};
      mutate(m,meta);
      if(discard){
        if(key==='base')docs.clear();else docs.delete(IDBKeyRange.bound([key],[key,[]]));
        for(const name of ['del','drafts'])ctl.delete(slotKey(key,name));
      }else if(timer){
        const delKey=slotKey(key,'del'),del=await requestValue(ctl.get(delKey));
        delete del['meta/pendingTimer'];ctl.put(del,delKey);
        docs.delete(timerKey);docs.put(meta.pendingTimer,rowKey(key,'meta','pendingTimer'));
      }
      ctl.put(m,'primary');return m;
    });
  }
  function showCopies(m){
    disk.marker.list=m.list;
    const copies=list(m);id('versions').innerHTML=copies?block('本机保留的其他记录',copies):'';
  }
  function report(key,m,snap){
    ticket={key,m};
    id('report').innerHTML='<h3>读回核对通过</h3><p>'+esc(versionName(m,key))+' · '+total(recordModel.stats(snap))+' 份文档。正文、编号、删除标记、草稿和关联已核对。</p>'+
      '<p>切换后，当前这份记录和之后的新增内容都可以分别找回。</p>'+btn('switch','确认切换到这份记录');
    if(id('restore'))id('restore').remove();
    reveal(id('report'));
  }
  function clear(){ticket=null;if(id('result'))id('result').innerHTML=''}
  function leave(){run++;clear()}
  async function act(button){
    if(busy)return;
    const op=button.id.slice(6),tag=++run;
    const valid=()=>tag===run&&route==='records';
    const status=async text=>{if(!valid())throw Error('操作已取消');message(text);await nextFrame();if(!valid())throw Error('操作已取消')};
    const getPass=key=>{const input=id(key),value=input.value;input.value='';return value};
    busy=true;button.disabled=true;
    try{
      button.closest('.vault-part')?.append(id('messages'));
      if(op==='transfer')return await transfer(valid);
      if(op==='cancel'){clear();message('已取消，仍在使用原来的记录。');return}
      if(op==='end'||op==='restart'){
        const {timer,until}=S.meta.pendingTimer,p=pendingPause(),ms=Math.round(id('seconds').valueAsNumber*1000);
        if(!Number.isSafeInteger(ms)||ms<0||ms>366*86400000)throw Error('请核对实际秒数（最多 366 天）。');
        const finish=new Date(Date.parse(timer.startISO)+ms);
        if(+finish>Date.now()||p&&+finish>Date.parse(until))throw Error('中断时刻不能晚于备份或当前时间。');
        const entries=tlSplit(timer,finish).map(x=>({...x,kind:tlShortRow(x.row)?'tlShort':'tl'}));
        if(op==='restart'&&timer.taskId)planTimeTask(timer.taskId);
        const next=op==='restart'?{...timer,startISO:new Date().toISOString(),zone:tlZone()}:undefined;
        const changes=[['meta','pendingTimer'],['meta','timer',next]];
        if(p)changes.push(recoveredLog(p,finish,next));
        // Persist the actual rows, interruption, timer transition and draft removal together.
        await tlPersist(entries,changes,null,false,()=>{location.hash='tl'},[],p?[[pauseKey]]:[]);return;
      }
      if(op==='create'||op==='read'){
        const full=op==='create',pass=full?getPass('pass'):'',confirm=full?getPass('repeat'):'';
        const from=id('from').value,to=id('to').value;
        if(full&&pass!==confirm)throw Error('两次密码不一致，请重新输入。');
        if(!full&&(!id('private').checked||from&&to&&from>to))throw Error('请核对日期，并确认导出未加密的私人文字。');
        await status('正在核对保存中的内容…');
        const {snap,created}=await stableSnapshot(),day=ymd(new Date(created));
        recordModel.repairMovedSources(snap);
        await status(full?'正在校验并加密整份记录…':'正在整理所选日期的记录…');
        const file=full?await vaultCodec.pack(snap,pass,'7.0.0',created):new Blob([recordModel.readable(snap,from,to)],{type:'text/html;charset=utf-8'});
        if(!valid())return;
        if(full)id('log').innerHTML=log('pack',created);
        download(file,'自我观察本_'+(full?'完整备份_':'阅读版_')+day+(full?'.stream':'.html'));
        message(full?'已生成备份并发起下载。请找到下载的文件，在下方重新选择并检查。':'已发起阅读版下载，请妥善保管。');
        return;
      }
      if(op==='check'){
        clear();const file=id('file').files[0],pass=getPass('unlock');
        await status('正在解密并核对文件结构、编号与关联…');
        const data=await openCompatibleFile(file,pass),local=await stableSnapshot();
        if(!valid())return;
        ticket={local,data};id('log').innerHTML=log('check',Date.now());
        message('文件可以打开。当前记录没有改变。');
        id('result').innerHTML=compare(local,data);
        reveal(id('preview'));return;
      }
      if(op==='restore'){
        const {local,data}=ticket;
        await status('正在写入独立副本。当前记录仍可使用…');
        const {key,m}=await stage(local,data);
        if(!valid())return;
        showCopies(m);
        await status('正在重新读取并逐份比对…');
        const saved=await stableSnapshot(key);
        if(!valid())return;
        guard(saved.m,m);
        if(!sameSlot(saved.snap,data.snap))throw Error('新副本与原文件不一致，请保留原文件。');
        recordModel.validate(saved.snap);
        message('核对完成，等待你确认。');report(key,m,saved.snap);return;
      }
      if(button.dataset.version){
        clear();const key=button.dataset.version;
        await status('正在核对保留的记录…');
        const local=await stableSnapshot(),target=await stableSnapshot(key);
        if(!valid())return;
        guard(target.m,local.m);recordModel.validate(target.snap);
        const r=target.m.list[key];
        if(r.staged&&await fingerprint(target.snap)!==r.imprint)throw Error('副本与文件不一致。请重新选择原文件。');
        if(!valid())return;
        id('result').innerHTML=compare(local,{snap:target.snap,stats:recordModel.stats(target.snap),created:r.changed||r.created},true);
        report(key,target.m,target.snap);return;
      }
      if(button.dataset.discard){
        clear();const key=button.dataset.discard,{m}=await stableSnapshot();
        if(!valid()||!await askUser('永久移除「'+versionName(m,key)+'」？其中独有的记录将无法找回。正在使用的记录不变。','永久移除副本',true)||!valid())return;
        const updated=await change(key,m,true);
        if(valid()){id('active').after(id('messages'));showCopies(updated);message('已移除所选副本。')}return;
      }
      if(op==='switch'){
        const {key,m}=ticket;
        await status('正在确认其他页面没有新增内容…');
        await checkBusyPages();
        if(!valid()||disk.pending.size||disk.errors.size)throw Error(conflict);
        await change(key,m);
        try{localStorage.setItem('stream20-switch',newId())}catch{}
        location.replace(location.href.split('#')[0]+'#records');location.reload();
      }
    }catch(e){
      if(valid()){
        const err=e.name==='QuotaExceededError'?'空间不足，请保留备份并腾出空间。':e.name==='AbortError'?'写入中止，请重试。':e.message;
        message((err||'操作没有完成，请重试。')+' 当前记录未被替换。',true);
        if(op==='restore'||op==='switch')clear();
      }
    }finally{button.disabled=false;busy=false}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('.vault button');if(b){e.preventDefault();act(b)}
  });
  document.addEventListener('change',e=>{if(e.target===id('file')){leave();message('文件已选择，输入密码即可核对。')}});
  window.addEventListener('storage',e=>{
    if(e.key===scopedKey('stream20-switch')){disk.notice='其他页面已切换记录，请刷新本页。';toast(disk.notice)}
  });
  async function previewCloud(data){
    const tag=run;
    if(busy||route!=='records'||!id('result'))throw Error('preview');
    const local=await stableSnapshot();
    if(busy||tag!==run||route!=='records'||!id('result'))throw Error('preview');
    const preview=compare(local,data);
    ticket={local,data};id('result').innerHTML=preview;
    message('账号备份已解密核对。另存副本后还需确认切换，原记录会保留。');
    reveal(id('preview'));
  }
  return {view,leave,pendingPause,receive,previewCloud};
})();
