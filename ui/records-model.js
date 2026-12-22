// Pure readers shared by the application and the opt-in legacy exporter.
// Never re-run a business mutation (archive import, checklist project, timer, etc.) here.
const recordModel=(()=>{
  const groups=['days','hyps','weeks','events','archives','meta'];
  const entries=Object.entries,values=Object.values,keys=Object.keys,has=Object.hasOwn;
  const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const str=x=>typeof x==='string',word=x=>str(x)&&!!x.trim();
  const int=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
  const ok=(v,what='记录结构')=>{if(!v)throw Error(what+'无法通过核对。请保留原文件，检查来源版本或换一份完整备份。');};
  const array=(v,w)=>{ok(Array.isArray(v),w);return v;};
  const strings=(v,w)=>array(v,w).every(str);
  const known=(v,allowed,w)=>ok(obj(v)&&keys(v).every(k=>allowed.includes(k)),w||'字段或版本');
  const isDate=x=>str(x)&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const date=x=>ok(isDate(x),'记录日期');
  const iso=x=>ok(str(x)&&/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(x)&&isDate(x.slice(0,10))&&Number.isFinite(Date.parse(x)),'时间戳');
  const time=x=>str(x)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x);
  const zones=new Set();
  const zone=z=>{
    if(z===undefined||zones.has(z))return;
    ok(word(z)&&z.length<=128,'计时时区');
    try{new Intl.DateTimeFormat('zh-CN',{timeZone:z});}catch{ok(false,'计时时区');}
    zones.add(z);
  };
  const validId=x=>word(x)&&x.length<=256&&!/[\s"'<>\\\x00-\x1f]/.test(x)&&!has(Object.prototype,x)&&x!=='prototype';
  const id=x=>ok(validId(x),'记录编号');
  const remember=(set,x,w)=>{id(x);ok(!set.has(x),w+'编号重复，');set.add(x);};
  function index(rows,w,named=false){
    const map=new Map();
    for(const r of array(rows,w)){
      id(r?.id);ok(!map.has(r.id),w+'编号重复，');
      if(named)ok(word(r.name),w+'名称');
      map.set(r.id,r);
    }
    return map;
  }
  const ref=(map,key,w)=>ok(map.has(key),w+'关联');
  const unique=(a,w)=>ok(strings(a,w)&&new Set(a).size===a.length,w);
  // In older releases D.line contained a pre-rendered phrase. Reject all
  // markup outside its fixed small vocabulary, even when the field is in a draft.
  const markup=/<(?:div class="(?:hmeta|hs)"|span class="(?:hno|pre|st (?:test|revised))"|br|\/div|\/span)>/g;
  function safeTree(x,level=0){
    ok(level<=48,'嵌套层数');
    if(x===null||typeof x==='boolean')return;
    if(str(x)){ok(x.length<=8*1024*1024,'单段文字长度');return;}
    if(typeof x==='number'){ok(Number.isFinite(x)&&Math.abs(x)<=Number.MAX_SAFE_INTEGER,'数值');return;}
    if(Array.isArray(x)){ok(x.length<=200000,'列表长度');for(const v of x)safeTree(v,level+1);return;}
    ok(obj(x),'字段类型');
    for(const k of keys(x)){
      ok(!has(Object.prototype,k)&&k!=='prototype'&&k.length<=4096&&!/[\x00-\x1f<>]/.test(k),'字段名称');
      const v=x[k];
      if(k==='line')ok(str(v)&&!v.replace(markup,'').includes('<'),'复盘显示格式');
      if(k==='_t')ok(int(v),'更新时间');
      if(k==='id'&&str(v))ok(!/["'<>\\\x00-\x1f]/.test(v),'编号');
      if(k==='inten')ok(v===''||int(v)&&v<=5,'情绪强度');
      safeTree(v,level+1);
    }
  }

  // The same model also runs outside the journal, without account or network access.
  // Only user-facing material belongs here. Never accept credentials, diagnostics,
  // model thinking or executable actions in a conversation or its attachments.
  function material(m,full=false){
    known(m,['review','preds','caps','hyps','timeline'],'聊天所选材料');
    if(m.review!=null||full)ok(str(m.review),'材料文字');
    if(m.timeline!=null)ok(strings(m.timeline,'时序材料'),'时序材料');
    for(const p of array(full?m.preds:m.preds??[],'预测材料')){
      known(p,['text','result','actual'],'预测材料');ok(values(p).every(str),'预测材料');
    }
    for(const c of array(full?m.caps:m.caps??[],'随手记材料')){
      known(c,['time','fact','emos','inten','quote','care'],'随手记材料');
      if(c.emos!=null)ok(strings(c.emos,'随手记材料'),'随手记材料');
      for(const k of ['time','fact','quote','care'])if(k in c)ok(str(c[k]),'随手记材料');
    }
    for(const h of array(full?m.hyps:m.hyps??[],'假设材料')){
      known(h,['no','text','sup','con'],'假设材料');
      ok(str(h.text)&&int(h.no)&&['sup','con'].every(k=>!(k in h)||int(h[k])),'假设材料');
    }
  }
  function attachment(ctx){
    known(ctx,['date','materials'],'聊天附件');date(ctx.date);
    if(ctx.materials!==undefined)material(ctx.materials);
  }
  function memoryVersion(v){
    iso(v.updated);
    ok(word(v.text)&&v.text.length<=180&&['目标','困惑','认知变化','行为规律','其他'].includes(v.category),'长期记忆');
    if(v.source!==undefined)memoryRef(v.source,true);
    if(v.auto!==undefined)ok(v.auto===true&&v.source,'自动记忆来源');
    if(v.sourceDate!==undefined)date(v.sourceDate);
    if(v.sourceOffset!==undefined)ok(int(v.sourceOffset)&&v.source,'记忆原句位置');
    if(v.topic!==undefined)ok(word(v.topic)&&v.topic.length<=24,'记忆主题');
    if(v.aliases!==undefined)ok(strings(v.aliases,'主题搜索词')&&v.aliases.length<=6&&v.aliases.every(a=>word(a)&&a.length<=20),'主题搜索词');
  }
  function memoryRef(r,personal=false){
    known(r,['kind','key','index','stamp'],'记忆来源');
    ok(['user','assistant','saved','review','capture','week','event','explore'].includes(r.kind)&&int(r.index)&&str(r.stamp)&&/^[a-z0-9]{1,7}$/.test(r.stamp),'记忆位置');
    if(personal)ok(['user','review','capture','week','event','explore'].includes(r.kind),'记忆原文');
    if(['review','capture','week','explore'].includes(r.kind))date(r.key);else id(r.key);
  }
  function generation(g,chat=false,nested=false){
    known(g,['id','state','previous','version','contributors','lastFailure','stopReason',...(chat?['base','hyps','refs']:[])],'回复恢复字段');
    id(g.id);ok(['unknown','ok','failed','partial','stopped'].includes(g.state),'回复状态');
    if(g.refs!==undefined){
      ok(array(g.refs,'记忆来源').length<=11,'记忆来源数量');
      for(const ref of g.refs)memoryRef(ref);
    }
    if(g.base!=null)id(g.base);
    for(const key of ['version','lastFailure'])if(g[key]!=null)id(g[key]);
    if(g.stopReason!=null)ok(str(g.stopReason),'回复结束原因');
    if(g.contributors!=null){
      ok(array(g.contributors,'续写请求').length<=29,'续写请求数量');
      g.contributors.forEach(id);
    }
    if(g.previous!=null){
      ok(!nested,'嵌套原回答');
      if(!str(g.previous)){
        const p=g.previous;known(p,['text','generation','stopReason',...(chat?['at','cards']:[])],'原回答');
        ok(str(p.text)&&(!p.stopReason||str(p.stopReason)),'原回答内容');
        if(p.at!=null)iso(p.at);
        generation(p.generation,chat,true);
        if(p.cards!=null)chatCards(p.cards);
      }
    }
    for(const h of array(g.hyps??[],'原假设')){known(h,['no','text'],'原假设');ok(int(h.no)&&str(h.text),'原假设')}
  }
  function message(msg,chat=false){
    known(msg,chat?['role','content','at','ctx','partial','stopReason','generation','sourceId','noRecall','timeRef']:['role','content','stopReason','partial','generation','timeRef'],'对话字段');
    ok(['user','assistant'].includes(msg.role)&&str(msg.content),'对话文字及角色');
    if(msg.at!=null)iso(msg.at);
    if(msg.timeRef!==undefined){
      const ref=msg.timeRef;
      known(ref,['date','clock','zone','offset'],'提问参考时间');
      date(ref.date);
      ok(msg.role==='user'&&time(ref.clock)&&str(ref.zone)&&/^[A-Za-z_/]*$/.test(ref.zone)&&ref.zone.length<=64&&Number.isInteger(ref.offset)&&ref.offset>=-720&&ref.offset<=840,'提问参考时间');
    }
    if(msg.noRecall!==undefined)ok(msg.role==='user'&&msg.noRecall===true,'跳过记忆');
    if(msg.sourceId!=null){ok(msg.role==='user','来源问题');id(msg.sourceId)}
    if(msg.ctx!=null){ok(msg.role==='user','聊天材料归属');attachment(msg.ctx);}
    if(msg.generation!=null){
      ok(msg.role==='assistant','回复归属');generation(msg.generation,chat);
    }
    if(msg.partial!=null)ok(typeof msg.partial==='boolean','回复完成状态');
    if(msg.stopReason!=null)ok(str(msg.stopReason),'回复结束原因');
  }
  function conversation(k,d){
    known(d,['id','title','created','updated','messages','cards','sources','_t'],'聊天记录字段');
    id(d.id);ok(k==='chat:'+d.id&&str(d.title),'聊天标题和编号');iso(d.created);iso(d.updated);
    for(const msg of array(d.messages,'聊天消息'))message(msg,true);
    if(d.cards!=null)chatCards(d.cards,d.messages);
    if(d.sources!=null){
      const questions=new Map(),seen=new Set();
      for(const m of d.messages)if(m.sourceId){ok(!questions.has(m.sourceId),'来源问题编号');questions.set(m.sourceId,m.content)}
      for(const s of index(d.sources,'聊天历史来源').values()){
        known(s,['id','questionId','question','answer','state','at','request','version','stopReason','links'],'聊天历史来源');
        id(s.questionId);ok(word(s.answer)&&word(s.question)&&questions.get(s.questionId)===s.question,'来源问题与回答');
        ok(['ok','stopped','partial','unknown'].includes(s.state),'来源完成状态');
        if(s.at!=null)iso(s.at);
        if(s.stopReason!=null)ok(str(s.stopReason),'来源停止原因');
        if(s.request!=null||s.version!=null){id(s.request);id(s.version)}
        ok(array(s.links,'来源引用').length>0,'来源引用');
        for(const l of s.links){
          known(l,['type','id','slot','operation','hypId','linkedAt'],'来源卡片');
          ok(['hyp','pred','ev'].includes(l.type)&&[0,1].includes(l.slot),'来源卡片位置');id(l.id);
          if(l.linkedAt!=null)iso(l.linkedAt);
          if(l.type==='ev'){id(l.hypId);if(l.operation!=null)id(l.operation)}
          else ok(l.hypId==null&&l.operation==null,'来源卡片类型');
          const key=JSON.stringify([l.type,l.id,l.operation]);ok(!seen.has(key),'来源引用重复');seen.add(key);
        }
      }
    }
  }
  function chatCards(cards,messages){
    ok(obj(cards),'聊天卡片');
    for(const [key,c] of entries(cards)){
      known(c,['type','text','status','existing','ref','undoUntil','replaced','operation','kind','date','source'],'聊天卡片字段');
      ok(/^(?:0|[1-9]\d*):[012]$/.test(key)&&(!messages||messages[key.split(':')[0]]?.role==='assistant'),'聊天卡片来源');
      ok(['hyp','pred','ev','plan'].includes(c.type)&&['added','undone'].includes(c.status)&&str(c.text),'聊天卡片类型');
      if(c.source!=null)ok(str(c.source),'卡片原文');
      if(c.operation!=null){
        ok(c.type==='ev'&&['sup','con'].includes(c.kind)&&!c.existing,'证据写入');
        id(c.operation);date(c.date);
      }
      if(c.existing!=null)ok(typeof c.existing==='boolean','已有卡片标志');
      if(c.undoUntil!=null)ok(int(c.undoUntil),'卡片时间');
      const r=c.ref;
      if(c.replaced!=null){
        ok(c.type==='plan','替换的时段');
        for(const row of index(c.replaced,'原时间计划').values())ok(time(row.start)&&(time(row.end)||row.end==='24:00')&&row.start<row.end,'原时间计划');
      }
      // A target may have been deleted independently. Keep its identity, never relink by title.
      if(!r&&c.status==='undone')continue;
      if(c.type==='plan'){
        known(r,['date','ids'],'计划卡片');date(r.date);unique(r.ids,'计划卡片时段');r.ids.forEach(id);
      }else if(c.type==='pred'){
        known(r,['date','id'],'预测卡片');date(r.date);id(r.id);
      }else{
        known(r,['id','no','hypId'],'假设或证据卡片');id(r.id);ok(int(r.no)&&r.no>0,'假设编号');
        if(c.type==='ev')id(r.hypId);
      }
    }
  }
  function dayAI(a){
    known(a,['summary','explores'],'当天 AI 记录');
    if(a.summary!=null){
      const s=a.summary;known(s,['text','at','model','stopReason','stopped','generation'],'当天总结');
      if(s.generation!=null)generation(s.generation);
      ok(str(s.text)&&(s.model==null||str(s.model))&&(s.stopReason==null||str(s.stopReason))&&(s.stopped==null||typeof s.stopped==='boolean'),'当天总结');
      iso(s.at);
    }
    for(const x of index(a.explores||[],'探索记录').values()){
      known(x,['id','at','model','messages'],'探索字段');iso(x.at);
      if(x.model!=null)ok(str(x.model),'探索模型');
      for(const msg of array(x.messages,'探索消息'))message(msg);
    }
  }
  function exploreDraft(k,d){
    date(k.slice('ai-explore:'.length));
    known(d,['id','messages','input','materials','selection','contextSummary','model'],'探索草稿');
    if(d.id!=null)id(d.id);
    for(const msg of array(d.messages||[],'探索草稿'))message(msg);
    for(const key of ['input','contextSummary','model'])if(d[key]!=null)ok(str(d[key]),'探索文字');
    if(d.materials!=null)material(d.materials,true);
    if(d.selection!=null){
      known(d.selection,['review','preds','caps','events','archives','hyps','timeline'],'探索材料选择');
      ok(values(d.selection).every(v=>typeof v==='boolean'),'探索材料选择');
    }
  }
  function chatDraft(k,d,saved){
    id(k.slice(5));known(d,['input','attachment','reply','index','userAt'],'聊天草稿');
    if(d.input!=null)ok(str(d.input),'聊天输入');
    if(d.attachment!=null)attachment(d.attachment);
    if(d.reply!=null){
      message(d.reply,true);
      const user=saved?.messages[d.index-1];
      ok(int(d.index)&&d.index>0&&d.reply.role==='assistant'&&user?.role==='user'&&user.at===d.userAt,'未完成回复与原消息');
      iso(d.userAt);
    }
  }
  // Old local journals could retain both the old day and a surviving source for one decision.
  // Repair the outgoing copy only when the moved task is identifiable. Imports remain strict.
  function repairMovedSources(snap){
    const s=snap.cols.meta['checklist:v1'],o=s?.outing;
    if(!o||s.trip||o.version!==19||!Array.isArray(o.decisions)||!Array.isArray(s.requirements))return;
    const live=new Set(),moved=new Map();
    for(const r of s.requirements){
      if(r.day===o.day&&!r.used&&!r.inactive)live.add(JSON.stringify([r.taskId,r.day,r.placeId||'',r.id]));
      else if(r.day!==o.day)moved.set(JSON.stringify([r.taskId,r.placeId||'',r.id]),r.day);
    }
    for(const d of o.decisions){
      if(!Array.isArray(d.keys)||d.keys.length<2||!d.keys.some(k=>live.has(k)))continue;
      d.keys=d.keys.filter(k=>{
        if(live.has(k))return true;
        try{
          const v=JSON.parse(k);
          return !(Array.isArray(v)&&v.length===4&&v[1]===o.day&&v[3]===d.id&&
            moved.has(JSON.stringify([v[0],v[2],v[3]]))&&JSON.stringify(v)===k);
        }catch{return true}
      });
    }
  }

  function worldRecord(w){
    const title='遇见世界';
    known(w,['_t','visits','stars','background'],title);
    const visits=new Set(),scenes=new Set(),daily=new Set(),byDay=new Map();
    for(const v of array(w.visits,title)){
      known(v,['id','scene','kind','day','time','at','name','region','rev','group','pace','tags','line'],title);
      ok(str(v.id)&&/^[a-z0-9]{4,64}$/.test(v.id)&&!visits.has(v.id),title);
      visits.add(v.id);
      ok(str(v.scene)&&/^[A-Z0-9-]{3,42}$/.test(v.scene)&&int(v.rev)&&v.rev>0,title);
      scenes.add(v.scene);
      date(v.day);iso(v.at);ok(time(v.time)&&['daily','free'].includes(v.kind),title);
      if(v.kind==='daily'){
        const key=v.day+'|'+v.scene;
        ok(!daily.has(key)&&(byDay.get(v.day)||0)<3,title);
        daily.add(key);byDay.set(v.day,(byDay.get(v.day)||0)+1);
      }
      ok(array(v.tags,title).length<=12&&[v.name,v.region,v.group,v.pace,v.line,...v.tags].every(t=>word(t)&&t.length<=160),title);
    }
    const stars=array(w.stars,title);
    ok(stars.every(k=>scenes.has(k))&&new Set(stars).size===stars.length,title);
    ok(w.background===null||visits.has(w.background),title);
  }
  function validate(snap){
    safeTree(snap);
    known(snap,['cols','del','drafts'],'备份内容');
    const {cols,del,drafts}=snap;
    known(cols,groups,'集合名称');
    ok(groups.every(c=>obj(cols[c]))&&obj(del)&&obj(drafts),'集合、草稿或删除信息');
    const {days,events,hyps,weeks,archives,meta:m}=cols;
    for(const [k,stamp] of entries(del)){
      const i=k.indexOf('/'),c=k.slice(0,i),name=k.slice(i+1);
      ok(i>0&&(groups.includes(c)||c==='review')&&word(name)&&int(stamp)&&stamp>0,'删除标记');
      if(c==='review'){
        const d=name.slice(0,10),e=days[d]?.evening;date(d);
        ok(!e||(e.sourceId||d)!==name,'已删除的每日复盘');
      }else if(has(cols[c],name)){
        const updated=cols[c][name]?._t??(name==='tlcats'&&m.tlcatsUpdated?._t);
        ok(int(updated)&&updated>stamp,'已删除的记录');
      }
    }
    for(const c of groups)for(const [k,v] of entries(cols[c])){
      if(c!=='meta')id(k);
      ok(obj(v)||c==='meta'&&k==='tlcats'&&Array.isArray(v),'文档');
      if(['events','hyps','archives'].includes(c))ok(v.id===k,'文档内外编号');
      if(c!=='meta')ok(v.version===undefined&&v.schema===undefined,'文档版本');
    }
    const b=m.planning||{},s=m['checklist:v1'],trips=m.tripHistory?.trips||[];
    const taskList=b.tasks||[],taskMap=index(taskList,'计划任务'),focus=index(b.focuses||[],'周重点'),directions=index(b.directions||[],'长期方向');
    const task=k=>ref(taskMap,k,'计划任务');
    const timeIds=new Set(),capIds=new Set(),predIds=new Set(),noteIds=new Set(),checkKeys=new Set();
    const hypLink=k=>{if(k)ok(has(hyps,k)||has(del,'hyps/'+k),'假设关联');};
    const categories=['planning','checklist:v1','interruptions','actionSteps','timer','pendingTimer','tripHistory','reflows','tlcats','tlcatsUpdated','counters'];
    for(const [k,v] of entries(m)){
      if(k.startsWith('chat:'))conversation(k,v);
      else if(k==='world:v1')worldRecord(v);
      else if(k==='recall:v1'){
        known(v,['done','_t'],'记忆整理进度');
        ok(strings(v.done,'记忆整理进度')&&v.done.every(x=>/^[a-z0-9]{1,7}:[a-z0-9]{1,7}:[a-z0-9]{1,7}$/.test(x)),'记忆进度编号');
      }
      else if(k.startsWith('memory:')){
        const fields=['text','category','updated','source','auto','sourceDate','topic','aliases','sourceOffset'];
        known(v,['id','history','_t',...fields],'长期记忆字段');
        id(v.id);ok(k==='memory:'+v.id,'长期记忆编号');memoryVersion(v);
        if(v.history!==undefined){
          ok(array(v.history,'记忆历史').length<=10,'记忆历史长度');
          for(const h of v.history){known(h,fields,'记忆历史字段');memoryVersion(h)}
        }
      }
      else if(k.startsWith('memo:')){
        ok(k==='memo:'+v.id&&str(v.text),'备忘录');id(v.id);
        if(v.created)iso(v.created);if(v.updated)iso(v.updated);
      }else if(k.startsWith('checkNote:')){ok(str(v.text),'检查反馈');checkKeys.add(k);}
      else ok(categories.includes(k),'未知记录类别');
      if(k!=='checklist:v1')ok(v.schema===undefined,'记录结构版本');
      if(v.version!==undefined)ok(['planning','actionSteps'].includes(k)&&v.version===1,'业务版本');
    }
    if(m.planning){
      known(b,['_t','version','tasks','directions','focuses','primary','moves','home','prepared','sources','rules','here','choice','flowVersion'],'计划字段或版本');
      ok(Array.isArray(b.tasks),'计划清单');
      if(b.flowVersion!==undefined){
        ok(b.flowVersion===1,'行动版本');
        // Early timer-only upgrades may carry no flow collections at all.
        if(has(b,'sources')||has(b,'rules')||taskList.some(t=>t.rule||t.source)){
          for(const k of ['sources','rules','directions','focuses','moves'])array(b[k],'计划缺少 '+k+' 集合，');
          ok(obj(b.primary),'计划缺少每日重点表，');
        }
      }
      const sources=index(b.sources||[],'来源'),rules=index(b.rules||[],'规则'),seen=new Set();
      for(const x of sources.values()){
        ok(word(x.title),'来源名称');if(x.due)date(x.due);if(x.start)date(x.start);
        if(x.clock!==undefined&&x.clock!=='')ok(time(x.clock)&&!!x.due,'任务「'+x.title+'」截止时刻或日期');
        if(x.directionId)ref(directions,x.directionId,'方向');
      }
      for(const r of rules.values()){
        ok(word(r.title)&&['work','quota','cycle','month','daily','budget','days'].includes(r.mode)&&str(r.days),'规则');
        date(r.start);if(r.until)date(r.until);
        if(r.directionId)ref(directions,r.directionId,'固定任务方向');
        if(r.series)id(r.series);
        if(r.places)ok(strings(r.places,'规则地点'),'规则地点');
        if(r.mode==='quota')ok(int(+r.count)&&+r.count>0,'每周次数');
      }
      for(const t of taskList){
        if(t.directionId)ref(directions,t.directionId,'行动方向');
        if(t.series)id(t.series);
        if(t.instance)id(t.instance);
        if(t.rule)ref(rules,t.rule,'行动「'+t.title+'」所属规则');
        if(t.origin){
          date(t.origin);id(t.rule);
          const r=rules.get(t.rule),series=r.series||r.id;
          ok(!t.series||t.series===series,'行动「'+t.title+'」所属系列');
          const key=JSON.stringify([series,t.origin,r.mode==='quota'?t.instance||t.id:'']);
          ok(!seen.has(key),'固定任务「'+r.title+'」'+t.origin+' 重复发生，');seen.add(key);
        }
        if(t.source)id(t.source);
        if(t.stage!=null)ok(str(t.stage),'阶段目标');
        if(t.places)ok(strings(t.places,'地点'),'地点');
        if(t.continuations)for(const c of array(t.continuations,'接续')){task(c.id);ok(str(c.note),'接续内容')}
        if(t.resultLog)for(const r of array(t.resultLog,'结果')){id(r.id);date(r.day);ok(str(r.outcome),'行动结果')}
        if(t.sourceLog)ok(strings(t.sourceLog,'来源历史'),'来源历史');
        if(t.finishedDay)date(t.finishedDay);
        if(t.forward)task(t.forward);
        for(const v of array(t.versions||[],'排期版本')){
          date(v.day);ok(int(v.at)&&Array.isArray(v.slots),'原始安排');
          for(const p of v.slots){date(p.date);id(p.id);ok(time(p.start)&&(time(p.end)||p.end==='24:00'),'原时段')}
        }
      }
      for(const t of taskList){
        known(t,['id','day','title','first','mini','criteria','when','placeId','placeName','focusId','done','cancelled','items','createdAt','updatedAt','completedAt','actionEpoch','savedSlot','source','sourceTitle','rule','origin','series','instance','places','estimate','before','arrival','uncertain','versions','pending','started','held','forward','feedback','outcome','next','finishedDay','continuations','custom','exception','withdrawn','sourceLog','resultLog','inherited','detached','directionId','stage'],'任务字段');
        date(t.day);ok(word(t.title),'任务名称');
        for(const k of ['done','cancelled','started','pending','held'])if(k in t)ok(typeof t[k]==='boolean','任务状态');
        for(const k of ['createdAt','updatedAt','completedAt'])if(t[k]!=null)ok(int(t[k]),'任务时间');
        if(t.focusId)ref(focus,t.focusId,'周重点');
        if(t.items!=null)ok(str(t.items)||Array.isArray(t.items),'任务物品');
      }
      for(const d of directions.values())ok(word(d.title),'长期方向');
      for(const f of focus.values()){date(f.week);ok(word(f.title),'周重点');if(f.directionId)ref(directions,f.directionId,'方向');}
      for(const [d,k] of entries(b.primary||{})){date(d);task(k);ok(taskMap.get(k).day===d,'重点日期');}
      for(const x of array(b.moves||[],'改期记录')){date(x.from);date(x.to);task(x.id);}
      for(const [d,p] of entries(b.prepared||{})){
        date(d);ok(int(p.at),'提前安排时间');index(p.tasks,'提前安排');
        for(const x of p.tasks)task(x.id);
      }
    }
    function evidence(ev){
      for(const e of array(ev,'证据列表')){
        ok(obj(e)&&['sup','con'].includes(e.kind)&&(!e.str||['weak','strong'].includes(e.str)),'证据');
        if(e.date)date(e.date);
        if(e.note!=null)ok(str(e.note),'证据文字');
      }
    }
    let high=0;const numbers=new Set();
    for(const h of values(hyps)){
      ok(int(h.no)&&h.no>0&&!numbers.has(h.no),'假设编号');
      high=Math.max(high,h.no);numbers.add(h.no);
      date(h.created);if(h.revisedOn)date(h.revisedOn);
      if(h.updated)iso(h.updated);
      ok((word(h.text)||word(h.sit)||word(h.rea))&&['test','solid','revised'].includes(h.status),'假设');
      evidence(h.ev);
      for(const past of array(h.history||[],'假设历史')){
        ok(obj(past),'历史假设');if(past.from)date(past.from);if(past.to)date(past.to);
        evidence(past.ev||[]);
      }
    }
    if(m.counters||high)ok(int(m.counters?.hypSeq)&&m.counters.hypSeq>=high,'假设编号计数器');
    function interval(row,short=false,live=true){
      if(live)remember(timeIds,row?.id,'时间片');else id(row?.id);
      ok(time(row.start)&&(time(row.end)||row.end==='24:00'||short&&!row.end),'时段起止');
      if(row.taskId)task(row.taskId);
      if(row.detached){
        const old=row.detached;
        task(old.taskId);date(old.date);
        ok(int(old.at)&&time(old.start)&&(time(old.end)||old.end==='24:00'),'原关联时段');
      }
      if(row.planId)id(row.planId);
      if(row.cat)id(row.cat);
      zone(row.zone);
      if(row.ms!==undefined)ok(int(row.ms)&&row.ms>0,'时段毫秒数');
      if(row.offsetMs!==undefined)ok(int(row.offsetMs)&&row.offsetMs<60000,'时段偏移');
      if('startISO' in row||'endISO' in row){
        iso(row.startISO);iso(row.endISO);
        const ms=Date.parse(row.endISO)-Date.parse(row.startISO);
        ok(ms>0&&(row.ms===undefined||ms===row.ms),'时段长度');
      }else ok(row.ms>0||!short&&row.end>row.start,'时段长度');
    }
    for(const [k,d] of entries(days)){
      date(k);ok(d.date===k,'每日记录日期');
      known(d,['date','preds','caps','evening','skip','plan','tl','tlShort','ai','_t'],'每日记录字段');
      if(d.ai!=null)dayAI(d.ai);
      for(const p of array(d.preds||[],'预测')){
        remember(predIds,p?.id,'预测');ok(str(p.text),'预测文字');hypLink(p.hid);if(p.at)iso(p.at);
        ok(!p.id.includes('.')&&(!p.result||['hit','miss','half'].includes(p.result)),'预测结果');
      }
      for(const c of array(d.caps||[],'随手记')){
        remember(capIds,c?.id,'随手记');iso(c.at);hypLink(c.hyp);
        for(const a of ['body','emos','tags'])if(c[a]!=null)ok(strings(c[a],'随手记'),'随手记');
        if(c.reviewId)ok(events[c.reviewId]?.capRef===k+'|'+c.id,'随手记与单件复盘');
      }
      const e=d.evening;
      if(e!=null){
        ok(['std','min'].includes(e.mode)&&obj(e.raw),'每日复盘');
        if(e.at)iso(e.at);if(e.edited)iso(e.edited);
        if(e.sourceId)ok(validId(e.sourceId)&&e.sourceId.split('|')[0]===k,'每日复盘来源');
        hypLink(e.D?.hid);
      }
      for(const g of ['plan','tl','tlShort'])for(const row of array(d[g]||[],'时间片'))interval(row,g==='tlShort');
    }
    for(const e of values(events)){
      date(e.date);
      ok(word(e.title)||word(e.facts),'单件复盘正文');
      if(e.created)iso(e.created);if(e.updated)iso(e.updated);
      for(const a of ['body','emos'])if(e[a]!=null)ok(strings(e[a],'单件复盘'),'单件复盘');
      hypLink(e.Dres?.hid);
    }
    for(const [k,w] of entries(weeks)){
      date(k);if(w.at)iso(w.at);
      ok(strings(w.said||[],'周复盘')&&strings(w.did||[],'周复盘'),'周复盘');
    }
    for(const a of values(archives)){
      date(a.date);iso(a.imported);
      ok(a.data?.format==='review-archive/v1'&&a.data.date===a.date&&word(a.data.summary?.headline),'对话存档');
      for(const rows of [a.data.summary.points,a.data.open_questions,a.data.claude_view,a.data.deep_dive?.timeline,a.data.deep_dive?.gaps])if(rows!=null)ok(strings(rows,'存档段落'),'存档段落');
      for(const p of array(a.data.predictions||[],'存档预测'))ok(str(p?.text),'存档预测');
      for(const x of array(a.applied,'存档的假设操作')){
        ok(int(x.no)&&['new','evidence','update'].includes(x.kind),'存档的假设操作');
        evidence(x.ev||[]);
      }
      if(a.resolvedQ)ok(array(a.resolvedQ,'存档的问题').every(int),'存档的问题');
    }
    for(const c of index(m.tlcats||[],'时序类别',true).values())if(c.color)ok(/^#[0-9a-f]{6}$/i.test(c.color),'类别色彩');
    const timer=m.timer||m.pendingTimer?.timer;
    ok(!(m.timer&&m.pendingTimer),'重复计时');
    if(m.pendingTimer){ok(obj(timer),'待确认计时');iso(m.pendingTimer.until);zone(m.pendingTimer.zone);}
    if(timer){
      known(timer,['_t','cat','label','startISO','zone','actionStep','taskId','planDates','planId','actualPlace'],'计时字段');
      id(timer.cat);iso(timer.startISO);zone(timer.zone);
      if(timer.taskId)task(timer.taskId);
      if(timer.planId)id(timer.planId);
      for(const [d,k] of entries(timer.planDates||{})){date(d);id(k);}
    }
    for(const k of ['actionSteps','interruptions'])if(m[k]){
      ok(obj(m[k].byTask),'行动记录');
      for(const [t,content] of entries(m[k].byTask)){
        task(t);
        for(const x of k==='interruptions'?array(content,'中断记录'):[content]){
          remember(noteIds,x?.id,'行动记录');ok(x.taskId===t,'行动与任务');
          if(k==='actionSteps'){ok(str(x.step),'下一步');iso(x.confirmedAt);}
          else{
            date(x.day);iso(x.at);if(x.timerStart)iso(x.timerStart);if(x.closedAt)iso(x.closedAt);
            ok(str(x.note)&&int(x.rev)&&['pending','resumed','cancelled','done','replaced'].includes(x.status),'中断记录');
          }
        }
      }
    }
    const partList=stamp=>{
      ok(obj(stamp),'调整快照');
      for(const x of array(stamp.parts,'调整时段')){date(x.date);interval(x.row,false,false);}
      for(const t of array(stamp.tasks,'调整中的任务'))task(t.id);
    };
    if(m.reflows){
      const r=m.reflows;ok(obj(r.original),'首次重排');
      for(const [d,first] of entries(r.original)){date(d);partList(first);}
      for(const x of index(r.records,'调整记录').values()){
        date(x.day);iso(x.at);if(x.undoneAt)iso(x.undoneAt);
        ok(has(r.original,x.day)&&Array.isArray(x.rows),'重排历史');
        partList(x.before);partList(x.after);
        if(x.marks){
          const z=x.marks;unique(z.checked,'撤销勾选');unique(z.skipped,'撤销跳过');
          if(z.route)for(const p of array(z.route,'撤销路线'))ok(Array.isArray(p)&&p.length===2&&p.every(validId),'撤销路线');
          if(z.items)for(const i of index(z.items,'撤销物品').values())ok(Array.isArray(i.basis),'撤销依据');
        }
      }
    }
    const seenTrips=new Set(),seq=x=>{
      if(s?.schema!==2)return;
      const n=/^(?:i|p|via|out)(\d+)$/.exec(x);
      if(n)ok(+n[1]<=s.seq,'清单编号计数器');
    };
    const named=(a,w)=>{const map=index(a,w,true);for(const k of map.keys())seq(k);return map;};
    const checkSources=refs=>{
      for(const p of array(refs||[],'行为来源')){
        known(p,['type','id'],'行为来源字段');id(p.id);ok(['day','hyp','event'].includes(p.type),'行为来源');
        if(p.type==='event')ok(has(events,p.id)||has(del,'events/'+p.id),'单件来源');
        if(p.type==='hyp')hypLink(p.id);
        if(p.type==='day')date(p.id.split('|')[0]);
      }
    };
    const available=new Set(),catalog=new Map(),requirements=new Set();
    const sourceKey=x=>JSON.stringify([x.taskId,x.day,x.placeId||'',x.id]);
    function sourceRefs(list){
      for(const x of array(list||[],'物品来源')){
        id(x.id);date(x.day);task(x.taskId);
      }
    }
    function route(a,live){
      for(const v of named(a,'路线站次').values()){
        known(v,['scene','id','name'],'路线字段');id(v.scene);
        if(live)ref(available,v.scene,'待到达站');
      }
    }
    function decisions(a,live){
      for(const x of index(a,'出行决定').values()){
        known(x,['id','mode','scene','name','keys'],'物品决定字段');
        ok(['take','later','pickup','omit'].includes(x.mode)&&word(x.name),'物品决定');
        id(x.scene);unique(x.keys,'物品来源');
        if(live){
          ref(available,x.scene,'取物地点');ref(catalog,x.id,'物品决定');
          for(const k of x.keys){ref(requirements,k,'决定与计划');ok(JSON.parse(k)[3]===x.id,'决定与物品');}
        }
      }
    }
    function bag(rows){
      const byId=named(rows,'随身物品');
      for(const x of byId.values()){
        ok(!x.status||['given','returned'].includes(x.status),'物品去向');sourceRefs(x.sources);
      }
      return byId;
    }
    function actions(t,x,phase){
      const byId=named(x.actions,'检查动作');
      for(const k of byId.keys()){
        if(t)checkKeys.delete('checkNote:'+JSON.stringify([t.id,phase,x.stop||0,k]));
      }
      return byId;
    }
    function checks(t,x,checked,phase){
      const a=actions(t,x,phase),b=phase==='leave'?bag(x.bag):new Map();
      for(const k of a.keys())ok(!b.has(k),'动作与物品编号');
      if(checked!==undefined){
        unique(checked,'勾选编号');
        for(const k of checked)ok(a.has(k)||b.has(k),'勾选内容');
      }
      if(x.day)date(x.day);sourceRefs(x.sources);
      for(const e of array(x.events||[],'物品变动')){
        id(e.id);ok(word(e.name)&&['add','acquire','give','return','restore','undoAdd'].includes(e.op),'物品变动');
      }
    }
    function trip(t,live){
      const common=['version','id','day','departedAt','departure','route','handled','stops','before','bag'];
      known(t,common.concat(live?['stopId','stop','name','phase','deferred','showLeave','stationDay','remaining','routeId','diverted','decisions','actions','waived','ignored','pickups','needs','sources','events']:['endedDay']),'出行字段');
      if(!live||t.id){remember(seenTrips,t.id,'出行');seq(t.id);}
      if(!live||t.day)date(t.day);
      if(!live)date(t.endedDay);
      const modern=t.version===19;
      ok(modern||t.version===undefined&&!('departure' in t||'remaining' in t||'route' in t),'出行版本');
      if(modern){
        id(t.id);date(t.day);
        ok(int(t.departedAt)&&Array.isArray(t.stops)&&t.route?.length,'出发快照');
        route(t.route,false);bag(t.departure);
        if(t.handled)unique(t.handled,'已处理需求');
      }
      if(t.before)checks(t,t.before,t.before.checked,'before');
      const stops=array(t.stops||[],'实到站次');
      for(let n=0;n<stops.length;n++){
        const x=stops[n];
        ok(word(x.name)&&x.stop===n+1,'实际站号');
        if(modern){
          ok(x.id===t.id+'/'+x.stop&&Array.isArray(x.checked)&&Array.isArray(x.events),'实际站次');
          date(x.day);id(x.scene);
        }
        checks(t,x,x.checked,'leave');
      }
      if(!live){bag(t.bag);ok(!modern||stops.length>0,'已结束出行');return;}
      ok(int(t.stop)&&t.stop>0&&word(t.name),'当前站');
      if(modern){
        ok(t.stop===stops.length+1&&t.stopId===t.id+'/'+t.stop&&['transit','arrived','leave'].includes(t.phase),'进行中的站次');
        date(t.stationDay);route(t.remaining,true);decisions(t.decisions,false);
        ok(Array.isArray(t.events),'本站物品变动');
        if(t.routeId)id(t.routeId);
        if(t.diverted){id(t.diverted.scene);route(t.diverted.remaining,false);}
      }
      named(t.needs,'缺少物品');checks(null,t,s.checked,'leave');
    }
    if(s&&s.schema===undefined){
      known(s,['_t','scene','places','extra','checked','skipped','leaving'],'旧清单字段');
      ok(int(s.scene)&&array(s.places,'旧地点')[s.scene]&&typeof s.leaving==='boolean','旧清单');
      for(const p of s.places)ok(word(p.name)&&array(p.items,'旧物品').length&&p.items.every(word),'旧地点');
      for(const a of [s.checked,s.skipped,s.extra])ok(array(a,'旧清单').every(word),'旧清单');
    }else if(s){
      known(s,['_t','schema','seq','scene','fixed','places','catalog','extra','checked','skipped','trip','requirements','packDay','packing','outing','amounts'],'清单字段或版本');
      ok(s.schema===2&&int(s.seq)&&(s.trip===null||obj(s.trip)),'清单结构或版本');
      for(const [k,v] of named(s.catalog,'清单目录')){
        ok(['thing','before','leave'].includes(v.kind),'目录类型');catalog.set(k,v);checkSources(v.refs);
        if(v.history)for(const row of array(v.history,'动作版本'))ok(int(row.at)&&word(row.name),'过去的动作');
      }
      for(const p of named(s.places,'地点').values())if(!p.off)available.add(p.id);
      ref(available,s.scene,'当前地点');
      for(const list of [s.fixed,s.extra,...s.places.map(p=>p.items)])for(const k of index(list,'清单模板').keys())ref(catalog,k,'清单模板');
      unique(s.checked,'清单勾选');unique(s.skipped,'清单跳过');
      if(s.packDay)date(s.packDay);
      for(const [k,n] of entries(s.amounts||{})){ref(catalog,k,'已备物品');ok(int(n),'已备数量')}
      for(const x of array(s.requirements||[],'计划需求')){
        const k=sourceKey(x);task(x.taskId);date(x.day);const t=taskMap.get(x.taskId);
        ok(!requirements.has(k)&&catalog.get(x.id)?.kind==='thing'&&t.day===x.day&&(t.placeId||'')===x.placeId,'计划所需物品');
        requirements.add(k);
      }
      if(s.outing){
        const o=s.outing;
        known(o,['day','version','route','away','decisions'],'出发前字段');
        ok(!s.trip&&o.version===19&&o.route?.[0]?.scene===s.scene,'出发前路线或版本');
        date(o.day);route(o.route,true);decisions(o.decisions,true);
        if(o.away){unique(o.away,'暂不考虑地点');for(const k of o.away)ref(available,k,'暂不考虑地点');}
      }
      if(s.packing){
        ok(!s.trip&&s.packing.scene===s.scene,'出发检查');
        for(const x of actions(null,s.packing,'before').values())ok(int(x.index),'出发动作顺序');
      }
      if(s.trip)trip(s.trip,true);
    }
    const assigned=new Set();
    for(const t of taskList)if(Array.isArray(t.items))for(const row of t.items){
      if(str(row))continue;
      const k=sourceKey({...row,day:t.day,taskId:t.id,placeId:t.placeId});
      ok(!assigned.has(k)&&requirements.has(k),'任务与清单物品');assigned.add(k);
    }
    ok(assigned.size===requirements.size,'计划需求数量');
    if(m.tripHistory){
      known(m.tripHistory,['trips','_t'],'出行历史版本');array(m.tripHistory.trips,'出行历史');
      for(const t of trips)trip(t,false);
    }
    ok(!checkKeys.size,'反馈与历史站次');
    known(drafts,['drafts-v1','plan-drafts','interrupt-draft','quick-draft','flow-draft','design-draft','inputs'].map(k=>'stream20-'+k),'草稿类别');
    for(const d of values(drafts))ok(obj(d),'草稿内容');
    for(const [k,d] of entries(drafts['stream20-drafts-v1']||{})){
      if(k.startsWith('world:')){
        known(d,['text'],'风景手记草稿');
        ok(str(d.text)&&d.text.length<=6000&&m['world:v1']?.visits.some(v=>v.id===k.slice(6)),'风景手记草稿');
        continue;
      }
      if(k.startsWith('chat:')){
        ok(!has(del,'meta/'+k),'已删除的聊天草稿');
        chatDraft(k,d,m[k]);continue;
      }
      if(k.startsWith('ai-summary:')){
        date(k.slice(11));known(d,['text','materials','generation'],'总结草稿');
        ok(str(d.text),'总结草稿');material(d.materials,true);generation(d.generation);continue;
      }
      if(k.startsWith('ai-explore:')){exploreDraft(k,d);continue;}
      ok(obj(d)&&/^(morning|evening|min|week|event|capture|import):/.test(k),'表单草稿');
      if(k.startsWith('event:'))ok(!has(del,'events/'+k.slice(6)),'已删除的单件草稿');
      if(/^(evening|min):/.test(k)&&d._reviewBase)ok(days[k.split(':')[1]]?.evening,'已删除的复盘草稿');
    }
    const design=drafts['stream20-design-draft'];
    if(design)checkSources(design.sources);
    return true;
  }
  const civil=t=>{try{return new Date(t).toISOString().slice(0,10);}catch{return '';}};
  function draftCount(drafts){
    let n=0;
    for(const [k,v] of entries(drafts||{})){
      if(!v)continue;
      if(k==='stream20-plan-drafts')for(const [d,row] of entries(v))n+=d.startsWith('week:')?keys(row).length:1;
      else if(k==='stream20-quick-draft')n+=(word(v.title)?1:0)+keys(v.drafts||{}).length;
      else if(['stream20-drafts-v1','stream20-inputs'].includes(k))n+=values(v).filter(Boolean).length;
      else if(keys(v).length)n++;
    }
    return n;
  }
  const designs=m=>(m['checklist:v1']?.catalog||[]).filter(x=>x.kind!=='thing'&&(x.origin||x.refs?.length||x.history?.length));
  const memories=m=>entries(m).filter(([k])=>k.startsWith('memory:')).map(([,v])=>v);
  const memos=m=>entries(m).filter(([k])=>k.startsWith('memo:')).map(([,v])=>v);
  const conversations=m=>entries(m).filter(([k])=>k.startsWith('chat:')).map(([,v])=>v);
  function stats({cols,drafts}){
    const documents=Object.fromEntries(groups.map(c=>[c,keys(cols[c]).length]));
    const {days,hyps,weeks,archives,events,meta:m}=cols;
    const plan=m.planning||{},tasks=plan.tasks||[],list=m['checklist:v1'],trips=m.tripHistory?.trips||[],notes=memos(m),rules=designs(m);
    const logs=values(m.interruptions?.byTask||{}).flat(),flows=m.reflows?.records||[];
    let from='',to='';
    const add=k=>{if(k&&(!from||k<from))from=k;if(k&&k>to)to=k;};
    let caps=0,actual=0;
    for(const [k,d] of entries(days)){add(k);caps+=d.caps?.length||0;actual+=(d.tl?.length||0)+(d.tlShort?.length||0);}
    for(const k of keys(weeks))add(k);
    for(const h of values(hyps)){
      add(h.created);add(h.revisedOn);
      for(const v of [h,...h.history||[]])for(const e of v.ev||[])add(e.date);
    }
    for(const x of [...values(events),...values(archives)])add(x.date);
    for(const x of [...tasks,...flows,...logs])add(x.day);
    for(const x of plan.focuses||[])add(x.week);
    for(const x of trips){add(x.day);add(x.endedDay);}
    add(list?.trip?.day);add(list?.outing?.day);add(list?.packDay);
    for(const x of memories(m))add(civil(x.updated));
    for(const x of notes){add(civil(x.created));add(civil(x.updated));}
    for(const v of m['world:v1']?.visits||[])add(v.day);
    const chats=conversations(m),summaries=values(days).filter(x=>x.ai?.summary).length;
    const explores=values(days).reduce((n,x)=>n+(x.ai?.explores?.length||0),0);
    for(const c of chats){
      add(civil(c.created));add(civil(c.updated));
      for(const message of c.messages)if(message.at)add(civil(message.at));
    }
    // Use UTC only as a fallback for objects that never had a record-day key.
    if(!from){
      for(const x of rules)if(x.createdAt)add(civil(x.createdAt));
      add(civil(m.timer?.startISO||m.pendingTimer?.timer?.startISO));
    }
    return {from,to,counts:{每日记录:documents.days,单件复盘:documents.events,个人假设:documents.hyps,行为设计:rules.length,
      出行历史:trips.length,...(plan.flowVersion?{来源任务:(plan.sources||[]).length,固定规则:(plan.rules||[]).length}:{}),未完成计划:tasks.filter(x=>!x.done&&!x.cancelled&&!x.held&&!x.forward).length,未提交草稿:draftCount(drafts),
      周复盘:documents.weeks,对话归档:documents.archives,随手记:caps,备忘录:notes.length,实际时段:actual,中断记录:logs.length,调整记录:flows.length,
      // Keep byte-for-byte statistics for existing phase-20 encrypted files.
      ...(m['world:v1']?{遇见世界:m['world:v1'].visits.length,收藏风景:m['world:v1'].stars.length}:{}),
      ...(memories(m).length?{长期记忆:memories(m).length}:{}),
      ...(chats.length?{聊天对话:chats.length,聊天消息:chats.reduce((n,x)=>n+x.messages.length,0)}:{}),
      ...(summaries?{AI总结:summaries}:{}),...(explores?{AI探索:explores}:{})},documents};
  }

  const escapeText=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDuration=ms=>{
    if(!Number.isFinite(ms)||ms<=0)return '';
    const minute=Math.floor(ms/60000),sec=ms%60000/1000;
    return [minute?minute+' 分钟':'',sec?sec+' 秒':''].filter(Boolean).join(' ');
  };
  const rowDuration=r=>{
    const asMinutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
    const ms=r.ms??(r.startISO?Date.parse(r.endISO)-Date.parse(r.startISO):(asMinutes(r.end)-asMinutes(r.start))*60000);
    return fmtDuration(ms);
  };
  function readable(snap,from='',to=''){
    validate(snap);
    if(from)date(from);if(to)date(to);
    if(from&&to&&from>to)throw Error('起始日期不能晚于结束日期。');
    const {days,hyps,events,weeks,archives,meta:m}=snap.cols;
    const book=m.planning||{},s=m['checklist:v1'],summary=stats(snap);
    const within=d=>d?(!from||d>=from)&&(!to||d<=to):!from&&!to;
    const pages=new Map(),x=escapeText;
    const lines=a=>(a||[]).filter(Boolean).join('、');
    const pair=(k,v)=>v==null||v===''?'':'<p><b>'+x(k)+'</b>'+x(v)+'</p>';
    const prose=v=>v?'<p>'+x(v)+'</p>':'';
    const piece=(h,html)=>!html?'':'<article><h3>'+x(h)+'</h3>'+html+'</article>';
    const add=(d,h,html)=>{
      if(!html||!within(d))return;
      if(!pages.has(d))pages.set(d,[]);
      pages.get(d).push(piece(h,html));
    };
    const next=r=>r.nextIf||r.nextThen?pair('下次','如果'+(r.nextIf||'……')+'，我就'+(r.nextThen||'……')):'';
    const after=k=>pair('写完的感觉',({light:'轻一点',same:'差不多',heavy:'更沉了'})[k]);
    const hyp=k=>hyps[k]?'H'+hyps[k].no:k?'原假设已移除':'';
    const linked=o=>pair('关联假设',o?.text||hyp(o?.hid));
    const htext=h=>h.text||'在'+(h.sit||'……')+'时，我可能会'+(h.rea||'……');
    const decision=({done,cancelled})=>done?'已完成':cancelled?'已取消':'未完成';
    const turn=msg=>pair((msg.role==='user'?'我':'Claude')+(msg.partial?' · 未完成':msg.stopReason==='max_tokens'?' · 已截断':''),msg.content);
    for(const c of conversations(m)){
      // Filter each turn independently. Do not repeat another day's attachment or auto-title.
      const byDate=new Map(),start=civil(c.created);
      for(const message of c.messages){
        const day=civil(message.at)||start;
        if(!within(day))continue;
        if(!byDate.has(day))byDate.set(day,[]);
        byDate.get(day).push(turn(message));
      }
      for(const [day,parts] of byDate)add(day,within(start)?'聊天 · '+c.title:'聊天 · 续',parts.join(''));
    }
    const world=m['world:v1'];
    if(world)for(const v of world.visits){
      const flags=[world.stars.includes(v.scene)&&'已收藏',world.background===v.id&&'当前背景',v.kind==='free'&&'自由体验'].filter(Boolean);
      add(v.day,'遇见世界 · '+v.name,pair(v.time,v.region)+prose(v.line)+prose(flags.join(' · ')));
    }
    const tasks=new Map((book.tasks||[]).map(t=>[t.id,t]));
    const dirs=new Map((book.directions||[]).map(x=>[x.id,x]));
    const focuses=new Map((book.focuses||[]).map(x=>[x.id,x]));
    const cats=new Map((m.tlcats||['上课','学习','运动','吃饭','娱乐','社交','休息','睡觉','通勤','杂事'].map((name,i)=>({name,id:'c'+i}))).map(r=>[r.id,r.name]));
    const actual=r=>[r.start+(r.end&&r.end!==r.start?'–'+r.end:''),r.label||tasks.get(r.taskId)?.title,cats.get(r.cat)].filter(Boolean).join(' · ');
    for(const [k,pre] of entries(book.prepared||{}))
      add(k,'提前的安排',pre.tasks.map(t=>pair(t.id===pre.primary?'最重要':t.slot||'未定时',t.title+(t.id===pre.primary&&t.slot?' · '+t.slot:''))).join(''));
    for(const w of focuses.values())
      add(w.week,'本周重点',prose(w.title)+pair('长期方向',dirs.get(w.directionId)?.title));
    for(const t of tasks.values()){
      let html=prose(t.title)+pair('第一步',t.first)+pair('最小行动',t.mini)+pair('完成标准',t.criteria)+pair('何时',t.when)+pair('地点',t.placeName);
      html+=pair('要带上',Array.isArray(t.items)?lines(t.items.map(v=>str(v)?v:v.name)):t.items)+pair('周重点',focuses.get(t.focusId)?.title);
      html+=pair('来源',(book.sources||[]).find(x=>x.id===t.source)?.title||t.sourceTitle)+pair('预计分钟',t.estimate)+pair('结果',t.outcome)+pair('反馈',t.feedback)+pair('下一步',t.next);
      html+=pair('保留的一步',m.actionSteps?.byTask?.[t.id]?.step);
      add(t.day,(book.primary?.[t.day]===t.id?'最重要的计划':'计划')+' · '+decision(t),html);
    }
    for(const [k,d] of entries(days)){
      if(!within(k))continue;
      let html=(d.plan||[]).map(row=>pair('计划',actual(row))).join('');
      const saved=[...d.tl||[],...d.tlShort||[]].sort((a,b)=>a.start.localeCompare(b.start));
      for(const row of saved)html+=pair('投入',actual(row)+' · '+rowDuration(row))+pair('当时在做',row.actionStep);
      add(k,'计划与实际',html);
      add(k,'预测与对照',(d.preds||[]).map(p=>pair(({hit:'符合',miss:'落空',half:'部分符合'})[p.result]||'预测',p.text)+pair('实际',p.actual)+pair('关联假设',hyp(p.hid))).join(''));
      for(const c of d.caps||[]){
        const feeling=lines(c.emos)+(c.inten?'　强度 '+c.inten+'/5':'');
        add(k,'随手记',prose(c.fact)+pair('原话',c.quote)+pair('感受',feeling)+pair('身体',lines(c.body))+pair('我做了',c.did)+pair('想做没做',c.wanted)+pair('在乎',c.care)+pair('标记',lines(c.tags))+pair(c.hypKind==='con'?'反例':'支持',hyp(c.hyp)));
      }
      const e=d.evening;
      if(e){
        const r=e.raw,a=r.A||{},c=r.C||{};
        const body=pair('投入最多',lines([a.b0,a.b1,a.b2]))+pair('主动做的事',a.self)+pair('意外',r.surprise||e.surprise)+
          pair('那一刻',c.fact||r.q1)+pair('原话',c.quote)+pair('身体',c.body)+pair('行动',c.did)+pair('在乎',c.care||r.q2)+
          pair('换个角度',c.third)+pair('下次想试',r.q3)+linked(e.D)+pair('留意',r.E?.watch||e.E?.watch)+
          pair('明天的预测',r.E?.tmr||e.E?.tmr)+next(r)+after(e.after);
        add(k,e.mode==='std'?'每日复盘':'轻量复盘',body||prose('当天已回看。'));
      }
      if(d.skip)add(k,'留白',prose(d.skip.reason));
      if(d.ai?.summary)add(k,'AI 总结'+(d.ai.summary.stopped?' · 已停止':d.ai.summary.stopReason==='max_tokens'?' · 已截断':''),prose(d.ai.summary.text));
      for(const [i,round] of (d.ai?.explores||[]).entries())add(k,'AI 探索 · 第 '+(i+1)+' 轮',round.messages.map(turn).join(''));
    }
    for(const x of values(m.interruptions?.byTask||{}).flat()){
      const state=({pending:'待继续',replaced:'另留说明',done:'已完成',cancelled:'已取消',resumed:'已继续'})[x.status];
      const ms=x.timerStart?Date.parse(x.at)-Date.parse(x.timerStart):0;
      add(x.day,'中断 · '+state,prose(tasks.get(x.taskId)?.title)+pair('当段计时',fmtDuration(ms))+pair('回来之后',x.note));
    }
    for(const a of m.reflows?.records||[])add(a.day,'当日调整'+(a.undoneAt?' · 已撤销':''),a.rows.map(r=>pair(r.title||'安排',[r.before,r.after].filter(Boolean).join(' → '))).join(''));
    for(const e of values(events)){
      const refs=e.capRef?.split('|')||[];
      add(e.date,'单件复盘 · '+e.title,prose(e.facts)+pair('原话',e.quote)+pair('感受',lines(e.emos)+(e.inten?'　强度 '+e.inten+'/5':''))+pair('身体',lines(e.body))+
        pair('事前预期',e.expect)+pair('实际差异',e.gap)+pair('岔路口',e.fork)+pair('别的做法',e.alt)+pair('选择的原因',e.why)+pair('在乎',e.care)+pair('换作朋友',e.friend)+
        linked(e.Dres)+next(e)+after(e.after)+pair('起点',isDate(refs[0])?refs[0]+' 的随手记':'')||prose('仅保存了标题。'));
    }
    const evText=e=>{
      const rev=e.src?.startsWith('review:')?e.src.slice(7):'',d=rev.slice(0,10),review=days[d]?.evening;
      const original=review&&within(d)&&(review.sourceId||d)===rev?review.raw?.q1:'';
      return pair((e.kind==='con'?'反例':'支持')+(e.str==='weak'?' · 弱':e.str==='strong'?' · 强':''),
        [e.date,e.note||original||(rev?'来源不可用':'')].filter(Boolean).join('　')||'未写说明');
    };
    const links=new Map();
    const mark=(k,d,t)=>{if(k&&within(d)){if(!links.has(k))links.set(k,[]);links.get(k).push(d+' '+t);}};
    for(const e of values(events))mark(e.Dres?.hid,e.date,e.title);
    for(const [k,d] of entries(days))mark(d.evening?.D?.hid,k,'每日复盘');
    for(const h of values(hyps)){
      for(const v of [...h.history||[],h]){
        const k=v===h?h.revisedOn||h.created:v.from||h.created;
        const ev=(v.ev||[]).filter(e=>within(e.date||k));
        const label=v!==h?'过去的表述':h.status==='solid'?'较可信':'待验证';
        if(within(k)||ev.length)add(within(k)?k:ev[0].date,'假设 H'+h.no+' · '+label,prose(htext(v))+ev.map(evText).join('')+pair('相关复盘',lines(links.get(h.id))));
      }
    }
    const places=new Map((s?.places||[]).map(p=>[p.id,p]));
    const sceneName=id=>id==='fixed'?'每次出门':places.get(id)?.name||'原场景已移除';
    const source=r=>{
      if(r.type==='event'){
        const e=events[r.id];return e?[e.date,within(e.date)?e.title:'单件复盘'].join(' '):'原复盘已移除';
      }
      if(r.type==='hyp')return hyp(r.id);
      const day=r.id.slice(0,10),e=days[day]?.evening;
      return e&&(e.sourceId||day)===r.id?day+' 每日复盘':'原复盘已移除';
    };
    for(const rule of designs(m)){
      const scope=[{id:'fixed',items:s.fixed},...s.places].find(p=>p.items.some(i=>i.id===rule.id));
      const off=scope?.off||scope?.items.find(i=>i.id===rule.id)?.off;
      const when=(rule.history||[]).filter(v=>v.at).map(v=>civil(v.at)).filter(within);
      const day=when.at(-1)||civil(rule.createdAt||rule.updatedAt);
      const scene=sceneName(scope?.id);
      add(day,'行为设计 · '+(off?'已停用':'已启用'),prose('如果'+(rule.kind==='leave'?'我准备离开'+(scope?.id==='fixed'?'所在地点':scene):'我准备出门'+(scope?.id==='fixed'?'':'去'+scene))+'，我就'+rule.name)+
        pair('来源',lines((rule.refs||[]).map(source)))+pair('曾经的写法',lines([...new Set((rule.history||[]).filter(v=>v.at&&within(civil(v.at))&&v.name!==rule.name).map(v=>v.name))])));
    }
    for(const t of m.tripHistory?.trips||[]){
      if(!within(t.day))continue;
      const route=(t.route||[]).map(p=>p.name).join(' → ');
      const visited=t.stops.filter(q=>q.arrived).map(q=>q.name).join(' → ');
      let body=pair('原定路线',route)+pair('确认到达',visited)+pair('出发时',lines(t.departure?.map(b=>b.name)));
      for(const q of [t.before,...t.stops].filter(Boolean)){
        const before=q===t.before;
        if(before&&!q.actions?.length)continue;
        body+='<h4>'+x(before?'出门前':'第 '+q.stop+' 站 · '+q.name)+'</h4>';
        for(const event of q.events||[])body+=pair(({give:'交出',return:'归还',add:'添加',restore:'恢复随身',acquire:'获得',undoAdd:'撤销添加'})[event.op],event.name);
        for(const a of q.actions||[]){
          body+=pair(!q.checked?'检查':q.checked.includes(a.id)?'已勾选':'未勾选',a.name);
          const note=m['checkNote:'+JSON.stringify([t.id,before?'before':'leave',q.stop||0,a.id])];
          if(note)body+=pair('亲自记录的结果',note.text);
        }
      }
      add(t.day,'出行回看',body+pair('结束时随身',lines(t.bag.filter(b=>!b.status).map(b=>b.name))));
    }
    for(const arc of values(archives)){
      const a=arc.data,dd=a.deep_dive||{};
      let body=prose(a.summary.headline)+(a.summary.points||[]).map(prose).join('');
      for(const p of a.predictions||[])body+=pair('预测',p.text)+pair('实际',p.actual)+pair('判断',p.result);
      body+=pair('时刻',dd.moment)+(dd.timeline||[]).map(prose).join('')+pair('记不清的地方',lines(dd.gaps));
      for(const it of arc.applied)body+=pair('H'+it.no,it.text)+pair('原来的判断',it.oldText)+(it.ev||[]).map(evText).join('');
      body+=pair('行动',a.if_then)+pair('明天的预测',a.tomorrow_prediction);
      for(const [i,q] of (a.open_questions||[]).entries())body+=pair(arc.resolvedQ?.includes(i)?'已解决':'待解问题',q);
      body+=pair('对话中的其他观点',lines(a.claude_view));
      add(arc.date,'对话存档',body);
    }
    for(const [d,w] of entries(weeks))add(d,'这一周的观察',pair('预测偏差',w.dir)+pair('我说在乎',lines(w.said))+pair('时间实际去了',lines(w.did))+pair('曾以为',w.was)+pair('这周看到',w.saw));
    for(const v of memories(m))add(civil(v.updated),(v.auto?'AI 整理 · ':'长期记忆 · ')+v.category,prose(v.text));
    for(const v of memos(m))add(civil(v.updated||v.created),'备忘',prose(v.text));
    const sections=[...pages.keys()].sort().map(k=>'<section><h2>'+x(k||'未注明日期')+'</h2>'+pages.get(k).join('')+'</section>').join('');
    const range=[from||summary.from,to||summary.to].filter(Boolean).join(' 至 ');
    return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
      '<title>我的观察记录</title><style>'+
      '*{box-sizing:border-box}body{margin:auto;background:#f7f5ef;color:#273e38;max-width:48rem;padding:clamp(1rem,6vw,4.6rem);font:17px/1.85 "Songti SC","SimSun",serif;overflow-wrap:anywhere}'+
      'header{border-top:3px solid #386451;padding-top:1rem}small,b,h2,h3,h4{font:500 .87rem/1.8 system-ui,sans-serif;color:#486651}'+
      'h1{font-size:2rem;line-height:1.35;margin:.4em 0}h2{margin:3rem 0 .9rem;padding-top:.75rem;border-top:1px solid #bac7bc;font-size:1.35rem;letter-spacing:.04em}'+
      'article{margin:1.5rem 0}h3{font-size:1.06rem;color:#193d32;font-weight:600;margin-bottom:.45rem}h4{margin:.5rem 0}p{white-space:pre-wrap;margin:.15em 0}b{margin-right:.9em}'+
      '@media print{body{background:white;font-size:11pt;padding:0}h2,h3,h4{break-after:avoid}article{break-inside:avoid}}</style>'+
      '<header><small>溪流之上　·　个人阅读本</small><h1>我的观察记录</h1>'+prose(range)+
      '<small>私人明文，妥善保管。这里只收录供阅读的记录，不能用来恢复应用。周记录归在周一，出行归在出发日。仅有时间戳的设计、备忘和聊天消息按协调世界时归日。不含未发送的草稿和聊天附件。</small></header>'+
      (sections||prose('所选日期内没有可阅读的正文。'))+'</html>';
  }
  return {validate,stats,readable,repairMovedSources};
})();
