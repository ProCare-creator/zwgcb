// A permanent action is a catalog row referenced by one template. Belongings
// can share IDs. Outings retain the exact labels included in their checklists.
function checklistModel(read, dayKey=()=>'') {
  const key = name => name.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  const kinds = ['thing', 'before', 'leave'];
  const validName = x => typeof x === 'string' && !!key(x);
  const words = a => Array.isArray(a) && a.every(validName);
  const distinct = a => new Set(a).size === a.length;
  const match = (a,b) => a.id&&b.id?a.id===b.id:key(a.name)===key(b.name);
  const copy = value => JSON.parse(JSON.stringify(value));
  const byId = (a,id) => a.find(x => x.id === id);
  const place = (s,id=s.scene) => byId(s.places,id);
  const members = (s,scope) => scope === 'fixed' ? s.fixed : scope === 'extra' ? s.extra : place(s,scope)?.items;
  const groups = s => [s.fixed, ...s.places.map(p => p.items), s.extra];
  const item = (s,id) => byId(s.catalog,id);
  const enabled = a => a.filter(x => !x.off);
  const toggle = (ids,id) => ids.includes(id) ? ids.filter(x => x !== id) : [...ids,id];
  const snapshot = ({id,name,sources,quantity}) => ({id,name,...quantity?{quantity}:{}, ...(sources?.length?{sources:copy(sources)}:{})});
  const idFor = (s,prefix) => prefix + (++s.seq);
  const bad = () => { throw Error('这份清单格式异常，原记录已保留。'); };

  // Older versions allowed the same action ID to appear in several templates.
  // Give other memberships independent IDs, leaving active references intact.
  // Do not touch the saved input, in-progress station or completed history.
  function splitActions(s) {
    const catalog=new Map(s.catalog.map(x=>[x.id,x])), used=new Set();
    const active=[s.fixed,place(s).items,s.extra];
    const rows=active.flat();
    for(const row of [ ...enabled(rows), ...rows.filter(r=>r.off), ...groups(s).filter(a=>!active.includes(a)).flat() ]){
      const x=catalog.get(row.id);
      if(x.kind==='thing')continue;
      if(used.has(row.id)){
        row.id=idFor(s,'i');
        s.catalog.push({...copy(x),id:row.id});
      }else used.add(row.id);
    }
    return s;
  }

  function prune(s) {
    const used=new Set(groups(s).flat().map(r=>r.id));
    for (const r of s.requirements||[]) used.add(r.id);
    for (const r of s.trip?.bag||[]) used.add(r.id);
    for (const r of s.trip?.decisions||[]) if(r.mode==='pickup')used.add(r.id);
    s.catalog=s.catalog.filter(x=>used.has(x.id));
  }
  function validate(s) {
    const list = a => Array.isArray(a) && a.every(x=>x && validName(x.id)) && distinct(a.map(x=>x.id));
    const named = a => list(a) && a.every(x=>validName(x.name));
    if(!named(s.catalog)) bad();
    const catalog=new Map(s.catalog.map(x=>[x.id,x]));
    const t=s.trip;
    if (s.schema !== 2 || !Number.isSafeInteger(s.seq) || s.seq<0 ||
        !named(s.places) || !enabled(s.places).length || !place(s) || place(s).off ||
        !s.catalog.every(x=>kinds.includes(x.kind)) ||
        !groups(s).every(a => list(a) && a.every(x => catalog.has(x.id))) ||
        !words(s.checked) || !words(s.skipped) ||
        (s.packing!==undefined && (t || s.packing?.scene!==s.scene || !named(s.packing.actions) ||
          !s.packing.actions.every(x=>Number.isSafeInteger(x.index) && x.index>=0))) ||
        (s.requirements!==undefined && (!Array.isArray(s.requirements) ||
          !s.requirements.every(r=>r && validName(r.taskId) && validName(r.day) &&
            catalog.get(r.id)?.kind==='thing' && typeof r.placeId==='string') ||
          !distinct(s.requirements.map(sourceKey)))) ||
        (t !== null && (!t || !Number.isSafeInteger(t.stop) || t.stop<1 || !validName(t.name) ||
          !named(t.bag) || !named(t.actions) || !named(t.needs) ||
          !t.bag.every(x => !x.status || ['given','returned'].includes(x.status)) ||
          !distinct([...t.bag,...t.actions].map(x=>x.id))))) bad();
    const validRoute=a=>named(a)&&a.every(r=>validName(r.scene));
    const o=s.outing;
    if(o!==undefined&&(t||o?.version!==19||!validName(o.day)||!validRoute(o.route)||!o.route.length||
      o.route[0].scene!==s.scene||(o.away!==undefined&&!words(o.away))||!list(o.decisions)||!o.decisions.every(x=>
        ['take','pickup','later','omit'].includes(x.mode)&&words(x.keys)&&validName(x.scene))))bad();
    if(t?.version===19&&(!validRoute(t.route)||!validRoute(t.remaining)||!named(t.departure)||
       !Array.isArray(t.events)||!Array.isArray(t.stops)||!Array.isArray(t.decisions)))bad();
    return s;
  }

  // Only references leave the private journal. No copy of the observation,
  // hypothesis or its text ever goes into a rule's metadata or its history.
  function refs(list=[]){
    const out=new Map();
    for(const ref of list){
      if(!validName(ref?.type)||!validName(ref?.id))throw Error('来源编号无效。');
      const {type,id}=ref;
      out.set(JSON.stringify([type,id]),{type,id});
    }
    return [...out.values()];
  }
  const overlaps=(a,b)=>a===b||a==='fixed'||b==='fixed';
  const actionKey=name=>key(name||'').replace(/[。.]+$/u,'');
  function rules(s) {
    const catalog=new Map(s.catalog.map(x=>[x.id,x])), list=[];
    for(const p of [{id:'fixed',items:s.fixed},...s.places]){
      const order={before:0,leave:0};
      for(const row of p.items){
        const x=catalog.get(row.id);
        if(x.kind==='thing') continue;
        list.push({id:x.id,scope:p.id,kind:x.kind,name:x.name,index:order[x.kind]++,
          sceneOff:!!p.off,off:!!row.off,sources:refs(x.refs),origin:x.origin||'template',template:!x.origin,
          createdAt:x.createdAt||0,updatedAt:x.updatedAt||0,keptAt:x.keptAt||0,history:x.history||[]});
      }
    }
    return list;
  }
  function assertUnique(s,{id,kind,name,scope}){
    if(!actionKey(name))throw Error('请写下一个具体动作。');
    if(scope==='extra'){
      if(s.extra.some(r=>r.id!==id && item(s,r.id).kind===kind && actionKey(item(s,r.id).name)===actionKey(name)))
        throw Error('临时清单里已经有这个动作。');
      return;
    }
    const hit=rules(s).find(x=>x.id!==id && x.kind===kind && overlaps(x.scope,scope) && actionKey(x.name)===actionKey(name));
    if(hit) throw Error((hit.scope==='fixed'?'所有出行':place(s,hit.scope).name)+'已包含相同动作'+
      (hit.off?'（已停用）':'')+'。可以在「设计」中编辑或恢复。');
  }
  // Candidate retrieval only. Similar wording and former labels are never
  // authoritative matches and never cause a merge or a change of scope.
  function similar(s,data) {
    const target=actionKey(data.name), links=refs(data.sources), candidates=[];
    const tokens=value=>{
      const out=new Set();
      // Common instruction verbs alone carry little information about what
      // should actually be checked. Require another two-character match.
      for(const part of value.split(/检查|确认|看一眼|一眼|回头|一下|看看|带上|拿走|拿上|记得|核对|[\s\p{P}]+/u)){
        for(let i=1;i<part.length;i++)out.add(part.slice(i-1,i+1));
      }
      return out;
    };
    const wanted=tokens(target);
    for(const x of rules(s)){
      if(x.id===data.id || x.kind!==data.kind || !overlaps(x.scope,data.scope))continue;
      const label=actionKey(x.name);
      const exact=!!target && label===target;
      const previous=!!target && !exact && x.history.some(h=>actionKey(h.name)===target);
      const sameSource=links.some(a=>x.sources.some(b=>a.type===b.type && a.id===b.id));
      let common=0;
      for(const token of tokens(label))if(wanted.has(token)) common++;
      if(exact || previous || sameSource || common) candidates.push({...x,exact,previous,sameSource,common});
    }
    return candidates.sort((a,b)=>b.exact-a.exact || b.previous-a.previous || b.sameSource-a.sameSource || b.common-a.common);
  }
  function stamp(s,r,op,at=Date.now()){
    const x=item(s,r.id);
    x.updatedAt=at;
    if(op==='create') x.createdAt=at;
    if(op==='keep') x.keptAt=at;
    const {scope,name,kind,index,off}=r;
    (x.history??=[]).push({op,at,scope,name,kind,index,off});
  }
  // Record changes made by the original checklist editor in the same row.
  function rememberEdits(before,after){
    const records=new Map(rules(before).map(x=>[x.id,x])), now=Date.now();
    for(const x of rules(after)){
      const old=records.get(x.id);
      if(!old)stamp(after,x,'create',now);
      else if(old.name!==x.name||old.kind!==x.kind||old.scope!==x.scope||old.index!==x.index||old.off!==x.off){
        if(!old.history.length)stamp(after,old,'original',0);
        stamp(after,x,old.off!==x.off?(x.off?'pause':'resume'):'save',now);
      }
    }
  }
  function unlink(s,{type,id}){
    let next;
    for(const x of rules(s)){
      const filtered=x.sources.filter(src=>src.type!==type || src.id!==id);
      if(filtered.length===x.sources.length)continue;
      next??=copy(s);
      item(next,x.id).refs=filtered;
      stamp(next,x,'unlink');
    }
    return next||s;
  }
  // Position is relative to all actions of this kind in this template,
  // including paused ones. Preserve interleaved item order on a text edit.
  function put(s,old,data,simulate=false){
    const {scope,kind}=data, name=(data.name||'').trim();
    if(!['before','leave'].includes(kind))throw Error('请选择出门前或离开时。');
    if(!scope || scope!=='fixed' && !place(s,scope))throw Error('请选择适用场景。');
    if(!simulate){
      if(place(s,scope)?.off && old?.scope!==scope)throw Error('请先恢复这个场景。');
      assertUnique(s,{id:old?.id,scope,kind,name});
    }
    const rows=members(s,scope);
    const x=old?item(s,old.id):{id:idFor(s,'i'),origin:data.sources?.length?'source':'manual'};
    const same=old?.scope===scope && old.kind===kind;
    const index=Number.isInteger(data.index)?Math.max(0,data.index):same?old.index:Infinity;
    if(!old)s.catalog.push(x);
    if(!same || index!==old.index){
      let row={id:x.id};
      if(old){
        const from=members(s,old.scope);
        row=from.splice(from.findIndex(r=>r.id===x.id),1)[0];
      }
      const group=new Set(s.catalog.filter(r=>r.kind===kind).map(r=>r.id));
      const peers=rows.filter(r=>group.has(r.id));
      const pos=peers[index]?rows.indexOf(peers[index]):peers.length?rows.indexOf(peers.at(-1))+1:rows.length;
      rows.splice(pos,0,row);
    }
    if(simulate)delete byId(rows,x.id).off;
    Object.assign(x,{kind,name});
    return x;
  }
  function design(s,op,data={}){
    const old=data.id && byId(rules(s),data.id);
    if(!old && (data.id || op!=='save'))throw Error('这条设计已不存在，请刷新后重试。');
    const next=copy(s);
    if(!s.trip && !s.packing && (s.checked.length||s.skipped.length))next.packing=packingRecord(s);
    let x=old && item(next,old.id);
    if(op==='remove'){
      manage(next,old.scope,old.id,'remove');
      return validate(project(next));
    }
    if(op==='save'){
      x=put(next,old,data);
    }else if(op==='pause'||op==='resume'){
      if(op==='resume')assertUnique(next,old);
      byId(members(next,old.scope),old.id).off=op==='pause';
    }else if(!['link','keep'].includes(op))throw Error('未知的设计操作。');
    const links=refs([...(old?.sources||[]),...(['save','resume','link'].includes(op)?data.sources||[]:[])]);
    const linked=links.length!==(old?.sources.length||0);
    if(linked)x.refs=links;
    const changed=byId(rules(next),x.id);
    const edited=!old || ['scope','kind','name','index','off'].some(k=>changed[k]!==old[k]);
    if(!edited && !linked && op!=='keep')return s;
    if(old && !old.history.length)stamp(next,old,'original',0);
    stamp(next,changed,!old?'create':!edited&&linked?'link':op);
    return validate(project(next));
  }
  function preview(s,data,sceneId){
    if(!data.scope || !['before','leave'].includes(data.kind) || data.scope!=='fixed' && !place(s,data.scope))return [];
    const scene=data.scope==='fixed'?(place(s,sceneId)?.id||s.scene):data.scope;
    const next=copy(s), old=data.id && byId(rules(next),data.id);
    const x=put(next,old,data,true);
    const rows=resolve(next,scene,false,x.id);
    const list=data.kind==='leave'?rows.filter(r=>r.kind==='thing').concat(rows.filter(r=>r.kind==='leave')):
      rows.filter(r=>r.kind!=='leave');
    return list.map(({id,name,kind})=>({id,name,kind,draft:id===x.id}));
  }

  // Called on the editor's draft only. Shared items have a single definition.
  function addRow(s,scope,name,kind='thing') {
    name = name.trim();
    if (!name || !kinds.includes(kind)) throw Error('请写下物品或动作。');
    const rows=members(s,scope);
    if(kind!=='thing')assertUnique(s,{scope,kind,name});
    const found=kind==='thing' && knownThing(s,name);
    if (found && byId(rows,found.id)) throw Error('这一组已经有了，请检查是否已停用。');
    const row=found || {id:idFor(s,'i'), name, kind};
    if (!found) s.catalog.push(row);
    rows.push({id:row.id});
    return row;
  }
  function rename(s,id,name) {
    name=name.trim();
    const row=item(s,id);
    if (!name) throw Error('名称不能为空。');
    if(row.kind!=='thing')assertUnique(s,{scope:byId(rules(s),id)?.scope||'extra',kind:row.kind,id,name});
    else if (s.catalog.some(x=>x.kind===row.kind && x.id!==id && key(x.name)===key(name)))
      throw Error('这个名称已经存在。可删除本项，再添加已有名称。');
    row.name=name;
  }
  function editRow(s,scope,id,name,kind) {
    if (!id) return addRow(s,scope,name,kind);
    const old=item(s,id), rows=members(s,scope), at=rows.findIndex(x=>x.id===id);
    if(old.kind!=='thing' && kind!==old.kind && scope!=='extra'){
      if(!['before','leave'].includes(kind))throw Error('检查动作不会放进背包。请单独添加随身物品。');
      assertUnique(s,{scope,id,kind,name});
      old.kind=kind;
      old.name=name.trim();
      return old;
    }
    const sharedTemp=scope==='extra' && (groups(s).some(a=>a!==rows && byId(a,id)) ||
        (s.requirements||[]).some(r=>r.id===id) || (s.trip?.bag||[]).some(r=>r.id===id));
    if (old.kind===kind) {
      if (old.name===name.trim()) return;
      if (!sharedTemp) return rename(s,id,name);
      if (key(old.name)===key(name)) return;
    }
    // A temporary alias must never rename an item in a permanent template.
    addRow(s,scope,name,kind);
    const added=rows.pop();
    rows[at]={...rows[at],id:added.id};
    prune(s);
  }
  function changePlace(s,id,name) {
    name=name.trim();
    if (!name) throw Error('请填写场景名。');
    if (s.places.some(x=>x.id!==id && key(x.name)===key(name))) throw Error('这个场景名已经用了。');
    if (id) { place(s,id).name=name; return id; }
    const p={id:idFor(s,'p'),name,items:[]};
    s.places.push(p);
    return p.id;
  }
  function manage(s,scope,id,action) {
    const rows=scope==='places'?s.places:members(s,scope);
    const index=rows.findIndex(x=>x.id===id);
    if (index<0) return;
    const row=rows[index];
    if (action==='up' || action==='down') {
      const to=index+(action==='up'?-1:1);
      if (rows[to]) [rows[to],rows[index]]=[rows[index],rows[to]];
      return;
    }
    if (action!=='remove' && action!=='pause') return;
    if (scope==='places' && !row.off && enabled(rows).length===1) throw Error('请至少保留一个可用场景。');
    if (scope==='places' && id===s.scene && s.trip) throw Error('本次出行结束后再停用或删除当前场景。');
    if (action==='pause') row.off=!row.off;
    else rows.splice(index,1);
    if (scope==='places' && id===s.scene) s.scene=enabled(rows)[0].id;
    prune(s);
  }
  // Names are used only to interpret fresh input. From then on the catalog ID
  // follows a rename. Restrict synonyms to the supplied, known template labels.
  const aliases = [
    ['摸到钥匙和校园卡','钥匙','校园卡','钥匙和校园卡'],
    ['电脑装进包里','电脑','笔记本电脑'],
    ['充电器和线都带上','充电器','充电线','充电器和线']
  ];
  function knownThing(s,name,index) {
    const text=key(name), group=aliases.find(g=>g.includes(text));
    const find=k=>index?index.names.get(k):s.catalog.find(x=>x.kind==='thing' && key(x.name)===k);
    return find(text) || (group && (find(group[0]) || (group===aliases[1]&&group.map(find).find(Boolean))));
  }
  function itemText(s,task){
    const a=task.items;
    if (!Array.isArray(a)) return a||'';
    return a.map(r=>{
      if(typeof r==='string') return r;
      const x=item(s,r.id);
      // Preserve a short alias in the input, unless the catalog label changed.
      const label=x && (!r.name || knownThing(s,r.name)?.id!==r.id) ? x.name : r.name;
      return r.quantity?label+'×'+r.quantity:label;
    }).filter(Boolean).join('、');
  }
  function sourceKey(r){return JSON.stringify([r.taskId,r.day,r.placeId,r.id]);}
  function parseThings(s,input,index){
    const tokens = Array.isArray(input) ? input : (input||'').split(/[、，,;；\r\n]+/);
    const rows=new Map();
    for(const token of tokens){
      let x=token?.id && index.ids.get(token.id);
      let name=(typeof token==='string'?token:token?.name||x?.name||'').trim();
      const amount=typeof token==='string'?name.match(/^(.+)×([1-9]\d{0,4})$/):null;
      const quantity=amount?Number(amount[2]):token?.quantity;
      if(amount)name=amount[1].trim();
      if(!name) continue;
      if(name.length>80) throw Error('每件物品最多 80 个字，多件物品请用顿号分开。');
      if(!x) x=knownThing(s,name,index);
      if(!x){
        x={id:idFor(s,'i'),name,kind:'thing'};
        s.catalog.push(x);
        index.ids.set(x.id,x);
        index.names.set(key(name),x);
      }
      if(x.kind!=='thing') throw Error('请检查计划中的随身物品。');
      if(knownThing(s,name,index)?.id!==x.id) name=x.name;
      if(quantity)rows.set(x.id,{id:x.id,name,quantity:(rows.get(x.id)?.quantity||0)+quantity});
      else if(!rows.has(x.id)) rows.set(x.id,{id:x.id,name});
    }
    return [...rows.values()];
  }
  // The caller supplies a private planning draft and commits both documents in
  // a single journalWrite. No live document, template or actual bag is edited.
  function syncPlans(s,tasks){
    const next=copy(s);
    const used=new Set((s.requirements||[]).filter(r=>r.used).map(sourceKey));
    const index={ids:new Map(),names:new Map()};
    for(const x of next.catalog){
      index.ids.set(x.id,x);
      if(x.kind==='thing') index.names.set(key(x.name),x);
    }
    next.requirements=[];
    for(const task of tasks){
      task.items=parseThings(next,task.items,index);
      for(const {id,quantity} of task.items){
        const r={id,taskId:task.id,day:task.day,placeId:task.placeId||'',title:task.title};
        if(quantity)r.quantity=quantity;
        if(task.places?.length>1)r.alternatives=[...task.places];
        if(task.done || task.cancelled || task.held || task.forward || task.uncertain) r.inactive=true;
        if(used.has(sourceKey(r))) r.used=true;
        next.requirements.push(r);
      }
    }
    prune(next);
    return validate(project(next));
  }
  function baseIds(s,scene=s.scene,extra=true){
    return new Set([...enabled(s.fixed),...enabled(place(s,scene).items),...(extra?enabled(s.extra):[])].map(x=>x.id));
  }
  function planned(s,scene=s.scene){
    const day=dayKey(), sources=new Map();
    for(const r of s.requirements||[]){
      if(r.inactive || r.used || r.day!==day || (r.placeId && r.placeId!==scene&&!r.alternatives?.includes(scene))) continue;
      if(!sources.has(r.id)) sources.set(r.id,[]);
      sources.get(r.id).push(r);
    }
    return sources;
  }
  function resolve(s,scene=s.scene,extra=true,draftId) {
    const ids=baseIds(s,scene,false), src=planned(s,scene);
    for(const id of src.keys()) ids.add(id);
    if(extra) for(const x of enabled(s.extra)) ids.add(x.id);
    const catalog=new Map(s.catalog.map(x=>[x.id,x]));
    const seen=new Set(), signature=x=>x.kind+':'+actionKey(x.name);
    if(draftId)seen.add(signature(catalog.get(draftId)));
    return [...ids].map(id=>src.has(id)?{...catalog.get(id),sources:src.get(id)}:catalog.get(id)).filter(x=>{
      if(x.kind==='thing'||x.id===draftId)return true;
      const k=signature(x);
      if(seen.has(k))return false;
      seen.add(k);
      return true;
    });
  }
  // A route is an intention. Never call stop() while assembling its belongings.
  const available=(s,id)=>s.places.some(p=>p.id===id&&!p.off);
  const routeOf=s=>s.trip?[{id:s.trip.stopId||'current',scene:s.scene,name:s.trip.name},...(s.trip.remaining||[])]:
    s.outing?.route||[{id:'',scene:s.scene,name:place(s).name}];
  const activeSources=s=>(s.requirements||[]).filter(r=>r.day===dayKey()&&!r.inactive&&!r.used&&(!r.placeId||available(s,r.placeId)||r.alternatives?.some(id=>available(s,id))));
  const decision=(s,id)=>byId(s.outing?.decisions||[],id);
  const excluded=(s,id)=>['later','pickup','omit'].includes(decision(s,id)?.mode);
  // Keep an item's independent owners even when the first owner is removed.
  function inventory(s){
    const all=new Map(), order=new Set(), sources=activeSources(s);
    const own=(id,scope='',source)=>{
      if(!all.has(id))all.set(id,{...item(s,id),owners:[],sources:[]});
      const row=all.get(id);
      if(scope&&!row.owners.includes(scope))row.owners.push(scope);
      if(source)row.sources.push(source);
    };
    const take=(id,scope)=>{own(id,scope);order.add(id);};
    const group=scope=>{
      for(const {id} of enabled(members(s,scope)))if(item(s,id).kind==='thing')take(id,scope);
    };
    const destination=r=>r.alternatives?routeOf(s).find(p=>r.alternatives.includes(p.scene))?.scene||r.alternatives.find(id=>available(s,id)):r.placeId;
    for(const r of sources)own(r.id,destination(r)||'any',r);
    group('fixed');
    for(const scene of new Set(routeOf(s).map(x=>x.scene))){
      group(scene);
      for(const r of sources)if(!r.placeId||destination(r)===scene)order.add(r.id);
    }
    for(const x of s.outing?.decisions||[])if(x.mode==='take'&&all.has(x.id))order.add(x.id);
    group('extra');
    for(const x of all.values()){
      const sources=x.sources.filter(r=>r.quantity&&(!r.placeId||routeOf(s).some(o=>o.scene===destination(r))));
      if(sources.length)x.quantity=sources.reduce((n,r)=>n+r.quantity,0);
    }
    const excludedScenes=new Set((s.outing?.away||[]).filter(id=>!routeOf(s).some(r=>r.scene===id)));
    const selected=[...order].filter(id=>!excluded(s,id)).map(id=>all.get(id));
    const ahead=[...all.values()].filter(x=>!order.has(x.id)&&!excluded(s,x.id)&&x.owners.some(id=>!excludedScenes.has(id)));
    const deferred=[...all.values()].filter(x=>excluded(s,x.id));
    return {selected,ahead,deferred,all};
  }
  function itinerary(s,rows){
    if(!Array.isArray(rows)||!rows.length||rows.some(r=>!available(s,r.scene)))throw Error('请保留一个可用的目的地。');
    const prior=routeOf(s);
    const route=rows.map(r=>({
      id:r.id&&prior.some(p=>p.id===r.id&&p.scene===r.scene)?r.id:idFor(s,'via'),
      scene:r.scene,name:place(s,r.scene).name
    }));
    if(!distinct(route.map(r=>r.id)))bad();
    if(s.trip){
      if(route[0].scene!==s.scene)throw Error('请先核对当前站。');
      s.trip.remaining=route.slice(1);
      delete s.trip.diverted;
    }else{
      s.scene=route[0].scene;
      s.outing={version:19,day:dayKey(),route,decisions:s.outing?.decisions||[],away:(s.outing?.away||[]).filter(id=>!route.some(r=>r.scene===id))};
    }
  }
  function reconcileOuting(s){
    if(!s.outing)return;
    if(s.outing.day!==dayKey()){delete s.outing;return;}
    const o=s.outing;
    if(o.route[0].scene!==s.scene)o.route[0]={id:idFor(s,'via'),scene:s.scene};
    o.route=o.route.filter(r=>available(s,r.scene)).map(r=>({...r,name:place(s,r.scene).name}));
    if(o.away)o.away=o.away.filter(id=>available(s,id)&&!o.route.some(r=>r.scene===id));
    const active=new Set(activeSources(s).map(sourceKey));
    const templates=new Set(o.route.flatMap(r=>[...baseIds(s,r.scene)]));
    o.decisions=o.decisions.flatMap(d=>{
      const thing=item(s,d.id);
      if(thing?.kind!=='thing'||!available(s,d.scene))return [];
      // The decision belongs to one item, but each source can be rescheduled independently.
      // Never attach an expired decision to another task or a coincidentally matching template.
      const keys=d.keys.filter(k=>active.has(k));
      if(d.keys.length?!keys.length:!templates.has(d.id))return [];
      return [{...d,name:thing.name,keys}];
    });
  }
  const carried = s => s.trip.bag.filter(x=>!x.status);
  function packingRecord(s){
    const actions=[];
    resolve(s).filter(x=>x.kind!=='leave').forEach((x,index)=>{
      if(x.kind==='before')actions.push({id:x.id,name:x.name,index,...(x.origin?{origin:x.origin}:{})});
    });
    return {scene:s.scene,name:place(s).name,day:s.packDay||dayKey(),actions};
  }
  // Temporary actions edited explicitly for this outing must not be deferred
  // until a future outing, when the temporary list itself no longer exists.
  function refreshTemporary(before,after){
    const temporary=s=>JSON.stringify(s.extra.map(r=>[r.id,r.off,item(s,r.id).kind,item(s,r.id).name]));
    if(temporary(before)===temporary(after))return;
    const prior=new Set(before.extra.map(row=>row.id));
    const actions=after.packing.actions.filter(x=>!prior.has(x.id));
    const names=new Set(actions.map(x=>actionKey(x.name)));
    let index=resolve(after).filter(x=>x.kind==='thing').length+actions.length;
    for(const r of enabled(after.extra)){
      const x=item(after,r.id);
      if(x.kind==='before'&&!names.has(actionKey(x.name)))actions.push({id:x.id,name:x.name,index:index++});
    }
    after.packing.actions=actions;
  }
  // Freeze only the actions. New plan items and temporary belongings must
  // still be packable, even after the first check in this outing.
  function items(s){
    if(s.trip)return [...carried(s),...s.trip.actions];
    // Preserve the first scene's interleaved action order and the frozen checks.
    const list=inventory(s).selected;
    if(!s.packing){
      resolve(s).filter(x=>x.kind!=='leave').forEach((x,i)=>{
        if(x.kind==='before')list.splice(i,0,x);
      });
      return list;
    }
    for(const {id,name,index} of s.packing.actions)list.splice(index,0,{id,name,kind:'before'});
    return list;
  }
  const pending = s => items(s).filter(x=>!s.checked.includes(x.id) && !s.skipped.includes(x.id));
  const missing = s => s.trip.needs.filter(x=>!carried(s).some(b=>match(b,x))&&
    !s.trip.events?.some(e=>e.id===x.id&&['give','return'].includes(e.op)));
  // Read-only preview for the route editor, before any leaving checks.
  function shortfall(s,scene){
    if(!s.trip||!available(s,scene))return [];
    const temp={...s,scene,trip:stop(s,scene)};
    return missing(project(temp));
  }

  function stationRecord(s){
    const t=s.trip;
    return {id:t.stopId||((t.id||'legacy')+'/'+t.stop),arrived:['arrived','leave'].includes(t.phase),
      events:copy(t.events||[]),...(t.routeId?{routeId:t.routeId}:{}),
      scene:s.scene, name:t.name, day:t.stationDay||dayKey(), stop:t.stop,
      bag:copy(t.bag), actions:copy(t.actions), checked:[...s.checked], sources:copy(t.sources||[])};
  }
  function stop(s,scene,redirect=false) {
    const first=!s.trip;
    const rows=resolve(s,scene,first);
    const bag=first ? items(s).filter(x=>x.kind==='thing' && !s.skipped.includes(x.id)).map(snapshot)
      : redirect ? copy(s.trip.bag) : s.trip.bag.map(x=>x.status ? {...snapshot(x),status:x.status} : snapshot(x));
    const base=baseIds(s,scene,first);
    const t={
      name:place(s,scene).name, stop:first?1:s.trip.stop+(redirect?0:1), bag,
      actions:rows.filter(x=>x.kind==='leave').map(x=>({...snapshot(x),...(x.origin?{origin:x.origin}:{})})),
      needs:first?[]:rows.filter(x=>base.has(x.id) && x.kind==='thing' &&
        !bag.some(b=>!b.status && match(x,b))).map(({id,name})=>({id,name}))
    };
    // Freeze the disclosure decision alongside the station snapshot. A later
    // edit, unlink or deletion must not make a station's actions appear early.
    if(rows.some(x=>x.kind==='leave' && (x.origin||x.history?.length||x.refs?.length)))t.deferred=true;
    if(dayKey()){
      t.day=s.trip?.day||dayKey();
      if(first){
        const route=routeOf(s).map((r,i)=>({...r,id:r.id||'first'}));
        Object.assign(t,{version:19,departure:copy(bag),departedAt:Date.now(),route,remaining:route.slice(1),routeId:route[0].id,
          decisions:copy(s.outing?.decisions||[]),events:[]});
      }else{
        for(const k of ['version','departure','departedAt','route','remaining','decisions','handled'])
          if(s.trip[k]!==undefined)t[k]=copy(s.trip[k]);
        t.events=redirect?copy(s.trip.events||[]):[];
        if(!redirect&&t.remaining){
          const i=t.remaining.findIndex(r=>r.scene===scene);
          if(i>=0)t.routeId=t.remaining.splice(i,1)[0].id;
        }
        if(redirect){
          t.stopId=s.trip.stopId;
          const original=s.trip.diverted||{routeId:s.trip.routeId||'',scene:s.scene,remaining:copy(s.trip.remaining||[])};
          t.remaining=copy(original.remaining);
          if(original.scene===scene){if(original.routeId)t.routeId=original.routeId;}
          else{
            t.diverted=copy(original);
            const i=t.remaining.findIndex(r=>r.scene===scene);
            if(i>=0)t.routeId=t.remaining.splice(i,1)[0].id;
          }
        }
      }
      t.ignored=[];
      t.pickups=[];
      for(const d of t.decisions||[]){
        if(d.mode==='omit'||d.mode==='later')t.ignored.push(d.id);
        if(d.mode==='pickup'&&d.scene===scene)t.pickups.push(d.id);
        if(d.mode==='pickup'&&d.scene!==scene&&(first||t.remaining.some(r=>r.scene===d.scene)))t.ignored.push(d.id);
      }
      if(!first)t.needs=t.needs.filter(x=>!t.ignored.includes(x.id));
      for(const d of t.decisions||[])if(d.mode==='pickup'&&d.scene===scene&&!t.needs.some(x=>x.id===d.id)&&
        !t.bag.some(x=>x.id===d.id))t.needs.push({id:d.id,name:d.name});
      t.stationDay=dayKey();
      if(first){
        const before=copy(s.packing||packingRecord(s));
        before.checked=before.actions.filter(x=>s.checked.includes(x.id)).map(x=>x.id);
        t.before=before;
      }else if(s.trip.before)t.before=copy(s.trip.before);
      t.stops=copy(s.trip?.stops||[]);
      if(!first && !redirect) t.stops.push(stationRecord(s));
      if(!first && s.trip.id) t.id=s.trip.id;
      t.waived=first?rows.filter(x=>s.skipped.includes(x.id)).flatMap(x=>(x.sources||[]).map(sourceKey))
        :[...(s.trip.waived||[])];
      if(redirect) t.phase='transit';
    }
    return t;
  }

  // Active requirements may change even without a checklist write (e.g. at
  // 04:00). Only the missing hints are recomputed; packed names stay frozen.
  function project(s){
    const t=s.trip;
    if(!t)reconcileOuting(s);
    if(t){
      if(t.remaining)t.remaining=t.remaining.filter(x=>available(s,x.scene)).map(x=>({...x,name:place(s,x.scene).name}));
      t.needs=t.needs.filter(x=>!x.fromPlan);
      const handled=new Set([...(t.handled||[]),...(t.waived||[]),...(t.sources||[]).map(sourceKey)]);
      // A pickup can be a template-only item, including the first destination.
      for(const id of t.pickups||[]){
        const x=item(s,id);
        if(x&&!t.ignored?.includes(id)&&!carried(s).some(b=>match(x,b))&&
           !t.needs.some(b=>match(x,b))&&!t.bag.some(b=>b.status&&match(b,x))&&
           (baseIds(s,s.scene,false).has(id)||planned(s).has(id)))
          t.needs.push({id,name:x.name,fromPlan:true});
      }
      for(const [id,sources] of planned(s)){
        const x=item(s,id);
        const fresh=sources.filter(r=>!handled.has(sourceKey(r)));
        if(!fresh.length||t.ignored?.includes(id)) continue;
        if(carried(s).some(b=>match(b,x))){
          (t.sources??=[]).push(...copy(fresh));
        }else if(!t.needs.some(b=>match(b,x))){
          t.needs.push({id,name:x.name,sources:copy(fresh),fromPlan:true});
        }
      }
    }else if(s.packDay && s.packDay!==dayKey()){
      const persistent=baseIds(s);
      for(const r of s.packing?.actions||[])persistent.add(r.id);
      s.checked=s.checked.filter(id=>persistent.has(id));
      s.skipped=s.skipped.filter(id=>persistent.has(id));
    }
    if(!t&&s.amounts){
      const desired=inventory(s).all;
      for(const [id,n] of Object.entries(s.amounts)){
        if(!desired.get(id)?.quantity)delete s.amounts[id];
        else if(desired.get(id).quantity>n)s.checked=s.checked.filter(k=>k!==id);
      }
      if(!Object.keys(s.amounts).length)delete s.amounts;
    }
    const visible=new Set(items(s).map(x=>x.id));
    s.checked=s.checked.filter(id=>visible.has(id));
    s.skipped=s.skipped.filter(id=>visible.has(id));
    if(!t && !s.packing && dayKey() && (s.checked.length || s.skipped.length)){
      const before=packingRecord(s);
      if(before.actions.length)s.packing=before;
    }
    return s;
  }
  function archive(next,s){
    const t=s.trip;
    const stops=[...copy(t.stops||[]),stationRecord(s)];
    // Packing, arriving and checking are not evidence of using an item.
    const used=new Set(t.handled||[]);
    for(const r of next.requirements||[]) if(used.has(sourceKey(r))) r.used=true;
    // The app extracts this into its own document in the same commit as finish.
    next.completedTrip={id:t.id||idFor(next,'out'),day:t.day||dayKey(),
      endedDay:dayKey(),stops,bag:copy(t.bag)};
    if(t.before)next.completedTrip.before=copy(t.before);
    for(const k of ['version','departure','departedAt','route','handled'])
      if(t[k]!==undefined)next.completedTrip[k]=copy(t[k]);
  }

  // v1 stored exact text as keys. Build deterministic IDs in memory and only
  // write the new schema on the next successful user edit.
  function upgrade(old) {
    const s={schema:2,seq:0,scene:'',catalog:[],fixed:[],places:[],extra:[],checked:[],skipped:[],trip:null};
    const common='摸到钥匙和校园卡', pc='电脑装进包里', power='充电器和线都带上';
    const bundle='电脑和充电器';
    const defaults=[
      {name:'图书馆',items:[common,pc,power],action:'看一眼插座和桌面'},
      {name:'实验室',items:[common,pc,power,'实验记录本'],action:'检查工位和插座'},
      {name:'教室',items:[common,'课本和笔记本','笔袋'],action:'回头看椅背和桌面'}
    ];
    // Only expand the stock lab's bundled row. Never infer the contents of a custom label.
    const stockLab=p=>p.name==='实验室' && p.items.length===3 && p.items[0]===common &&
      p.items[1]===bundle && p.items[2]==='实验记录本';
    const places=old ? old.places.map(p=>{
      if (stockLab(p)) return defaults[1];
      const stock=defaults.find(x=>p.name===x.name && p.items.length===x.items.length && p.items.every((n,i)=>n===x.items[i]));
      return stock || {name:p.name,items:p.items};
    }) : defaults;
    const shared=places.every(p=>p.items.includes(common));
    if (shared) addRow(s,'fixed',common);
    for (const p of places) {
      const id=changePlace(s,null,p.name);
      const seen=new Set();
      for (const name of p.items) {
        if ((shared && name===common) || seen.has(key(name))) continue;
        seen.add(key(name));
        addRow(s,id,name);
      }
      if (p.action) addRow(s,id,p.action,'leave');
    }
    s.scene=s.places[old?.scene ?? 0].id;
    if (old) {
      if (old._t!==undefined) s._t=old._t;
      for (const name of old.extra) if (!s.extra.some(r=>key(item(s,r.id).name)===key(name))) addRow(s,'extra',name);
      const marked=names=>{
        const expanded=stockLab(old.places[old.scene]) && names.includes(bundle)?[...names,pc,power]:names;
        return items(s).filter(x=>expanded.some(n=>key(n)===key(x.name))).map(x=>x.id);
      };
      s.skipped=marked(old.skipped);
      s.checked=marked(old.checked).filter(id=>!s.skipped.includes(id));
      if (old.leaving) {
        s.trip={...stop(s,s.scene),actions:[]};
        // A legacy leaving check has no evidence of when it originally departed.
        for(const k of ['version','departure','departedAt','route','remaining','routeId','events','decisions','pickups','ignored'])delete s.trip[k]; // Do not extend an in-progress v1 check.
        s.skipped=[]; s.extra=[];
        prune(s);
      }
    }
    return s;
  }
  function current() {
    const s=read();
    if (s===undefined) return upgrade();
    if (!s || typeof s!=='object') bad();
    if ('schema' in s) return validate(project(splitActions(copy(validate(s)))));
    if (!Array.isArray(s.places) || !Number.isInteger(s.scene) || !s.places[s.scene] ||
        !s.places.every(p=>p && validName(p.name) && words(p.items) && p.items.length) ||
        !words(s.extra) || !words(s.checked) || !words(s.skipped) || typeof s.leaving!=='boolean') bad();
    return validate(upgrade(s));
  }

  // Immutable transitions keep journalWrite rollback safe. Only a confirmed
  // departure/transfer creates a new station, never a scene preview or edit.
  function update(s,action,value) {
    const t=s.trip;
    const next=copy(s);
    if(action==='route'){
      itinerary(next,value);
    }else if(action==='away'||action==='reconsider'){
      if(t||!available(s,value)||routeOf(s).some(r=>r.scene===value))return s;
      if(!next.outing)itinerary(next,routeOf(s));
      const away=new Set(next.outing.away||[]);
      if(action==='away')away.add(value);else away.delete(value);
      next.outing.away=[...away];
    }else if(action==='decision'){
      if(t)return s;
      const {id,mode,scene}=value;
      const x=inventory(s).all.get(id);
      if(!x||!['take','pickup','later','omit'].includes(mode)||!available(s,scene))return s;
      if(!next.outing)itinerary(next,routeOf(s));
      const list=next.outing.decisions.filter(d=>d.id!==id);
      list.push({id,mode,scene,name:x.name,keys:x.sources.map(sourceKey)});
      next.outing.decisions=list;
      next.skipped=s.skipped.filter(k=>k!==id);
    }else if(action==='needMode'){
      if(!t||!byId(missing(s),value.id))return s;
      needMode(next.trip,value.id,value.mode);
    }else if(action==='reveal'){
      if(!t?.deferred || t.phase!=='transit' || t.showLeave || t.stop!==value)return s;
      next.trip.showLeave=true;
    }else if (action==='check' || action==='skip') {
      const row=byId(items(s),value);
      if (!row || (action==='skip' && (t || row.kind!=='thing'))) return s;
      next.checked=action==='check'?toggle(s.checked,value):s.checked.filter(id=>id!==value);
      next.skipped=action==='skip'?toggle(s.skipped,value):s.skipped.filter(id=>id!==value);
      if(!t&&row.quantity){
        if(next.checked.includes(value))(next.amounts??={})[value]=row.quantity;
        else if(next.amounts)delete next.amounts[value];
      }
      if(!t && dayKey()) next.packDay=dayKey();
      if(!t && !next.checked.length && !next.skipped.length)delete next.packing;
    } else if (action==='place') {
      if (t || !place(s,value) || place(s,value).off || value===s.scene) return s;
      next.scene=value;
      if(next.outing)next.outing.route[0]={id:idFor(next,'via'),scene:value,name:place(s,value).name};
    } else if (action==='edit') {
      const {places,seq,catalog,fixed,extra,scene}=copy(value);
      if(t && scene!==s.scene)throw Error('本次出行仍在进行，请先核对本站。');
      Object.assign(next,{places,seq,catalog,fixed,extra,scene});
      rememberEdits(s,next);
      if(next.packing)refreshTemporary(s,next);
      // Never treat an edited name as something the user has already packed.
      if (!t) {
        const unchanged=id=>s.packing?.actions.some(x=>x.id===id && !byId(s.extra,id))||item(s,id)?.name===item(next,id)?.name;
        next.checked=next.checked.filter(unchanged);
        next.skipped=next.skipped.filter(unchanged);
      }
    } else if (action==='add') {
      const name=value.trim();
      if (!name) throw Error('写下这次要带的物品。');
      if (!t) {
        const known=knownThing(next,name);
        if(known && baseIds(s).has(known.id)) throw Error('这件已经在清单里了。');
        // A manual reference may also own an existing plan-only row. When
        // that task moves or is deleted, this independent reference survives.
        addRow(next,'extra',known?.name||name);
        if(known&&next.outing)next.outing.decisions=next.outing.decisions.filter(d=>d.id!==known.id);
      } else {
        const prior=t.bag.find(x=>key(x.name)===key(name));
        if (prior) throw Error(prior.status?'这件已交出或归还，请在下方撤销。':'这件已经在清单里了。');
        const known=t.needs.find(x=>key(x.name)===key(name))||knownThing(s,name);
        if (known && byId(t.bag,known.id)) throw Error('这件已按出发时的名称记录。');
        const entry=known?snapshot(known):{id:idFor(next,'i'),name};
        next.trip.bag.push({...entry,added:true});
        if(!item(next,entry.id)) next.catalog.push({id:entry.id,name:entry.name,kind:'thing'});
      }
    } else if (action==='acquire') {
      const row=t && (byId(missing(s),value)||t.bag.find(x=>x.id===value&&x.status));
      if (!row) return s;
      const prior=t.bag.find(x=>match(x,row));
      if (prior) {
        const entry=byId(next.trip.bag,prior.id);
        delete entry.status;
        delete entry.wasChecked;
      } else next.trip.bag.push({...snapshot(row),added:true});
    } else if (action==='give' || action==='return' || action==='restore' || action==='undoAdd') {
      const row=t && byId(next.trip.bag,value);
      if (!row) return s;
      if (action==='restore') {
        if (!row.status) return s;
        delete row.status;
        if (row.wasChecked) next.checked.push(row.id);
        delete row.wasChecked;
      } else if (action==='undoAdd') {
        if (!row.added || row.status) return s;
        next.trip.bag=next.trip.bag.filter(x=>x.id!==row.id);
        if(next.trip.sources) next.trip.sources=next.trip.sources.filter(x=>x.id!==row.id);
        prune(next);
      } else {
        if (row.status) return s;
        row.status=action==='give'?'given':'returned';
        row.wasChecked=s.checked.includes(row.id);
      }
    } else if(action==='redirect'){
      // Older stations without an explicit phase may already be occupied.
      // They must be archived via "next", never silently reinterpreted.
      if(t?.phase!=='transit' || !place(s,value) || place(s,value).off || value===s.scene) return s;
      next.scene=value;
      next.trip=stop(s,value,true);
      next.checked=next.checked.filter(id=>byId(t.bag,id));
    } else if (['depart','next','finish'].includes(action)) {
      if (pending(s).length || (action==='depart' ? !!t : !t)) return s;
      const modes=action==='next'&&typeof value==='object'?value.modes:null;
      if (action==='next') {
        value=typeof value==='object'?value.to:value;
        if (!available(s,value) || (value===s.scene&&t.remaining?.[0]?.scene!==value)) return s;
        next.scene=value;
      }
      next.trip=action==='finish'?null:stop(s,next.scene);
      if(next.trip)next.trip.phase='transit';
      if(dayKey() && next.trip && !next.trip.id) next.trip.id=idFor(next,'out');
      if(next.trip&&dayKey()){
        next.trip.stopId=next.trip.id+'/'+next.trip.stop;
        if(!t&&next.trip.routeId==='first'){
          next.trip.routeId=next.trip.route[0].id=idFor(next,'via');
        }
        if(modes)for(const [id,mode] of modes)needMode(next.trip,id,mode);
      }
      if(dayKey() && action==='finish') archive(next,s);
      if(action==='finish'&&value?.prepare&&available(s,value.prepare))next.scene=value.prepare;
      delete next.outing;
      delete next.packing;
      next.checked=[]; next.skipped=[]; next.extra=[];delete next.amounts;
      prune(next);
    } else return s;
    if(t&&dayKey()&&['give','return','restore','undoAdd','add','acquire'].includes(action)){
      const row=action==='add'?next.trip.bag.at(-1):byId(t.bag,value)||byId(t.needs,value);
      const {id,name}=row;
      if(action==='give'||action==='return'){
        next.trip.needs=next.trip.needs.filter(n=>n.id!==id);
        next.trip.pickups=(t.pickups||[]).filter(k=>k!==id);
      }
      (next.trip.events??=[]).push({op:action,id,name,transit:t.phase==='transit'});
      if(action==='restore'){
        const undone=t.events?.findLast(e=>e.id===id&&e.key)?.key;
        if(undone)next.trip.handled=(t.handled||[]).filter(k=>k!==undone);
      }else if(['give','return'].includes(action)&&['arrived','leave'].includes(t.phase)){
        const here=planned(s).get(id)||[];
        // A single handoff cannot settle several different tasks by inference.
        if(here.length===1){
          const key=sourceKey(here[0]);
          next.trip.events.at(-1).key=key;
          next.trip.handled=[...new Set([...(t.handled||[]),key])];
        }
      }
    }
    if(!t && s.packing && next.scene!==s.scene){
      // Explicitly choosing a new destination starts a fresh action check.
      // A common action may meanwhile have changed name or scope.
      const prior=new Set(s.packing.actions.map(x=>x.id));
      next.checked=next.checked.filter(id=>!prior.has(id));
      delete next.packing;
    }
    return validate(project(next));
  }
  function needMode(t,id,mode){
    if(mode==='continue'){t.pickups=(t.pickups||[]).filter(k=>k!==id);return;}
    if(!['omit','pickup'].includes(mode))return;
    if(mode==='omit'){
      (t.ignored??=[]).push(id);
      t.needs=t.needs.filter(x=>x.id!==id);
    }else if(!t.pickups?.includes(id))(t.pickups??=[]).push(id);
  }
  return {inventory,routeOf,decision,shortfall,current,items,pending,missing,update,copy,place,enabled,members,item,addRow,editRow,rename,changePlace,manage,groups,syncPlans,itemText,
    rules,design,similar,preview,unlink};
}
