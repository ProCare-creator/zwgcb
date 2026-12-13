// Templates reference a catalog by ID. An outing owns its snapshots, including
// the label the person actually saw. Nothing here depends on a day boundary.
function checklistModel(read) {
  const key = name => name.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  const kinds = ['thing', 'before', 'leave'];
  const validName = x => typeof x === 'string' && !!key(x);
  const words = a => Array.isArray(a) && a.every(validName);
  const distinct = a => new Set(a).size === a.length;
  const match = (a,b) => a.id === b.id || key(a.name) === key(b.name);
  const copy = value => JSON.parse(JSON.stringify(value));
  const byId = (a,id) => a.find(x => x.id === id);
  const place = (s,id=s.scene) => byId(s.places,id);
  const members = (s,scope) => scope === 'fixed' ? s.fixed : scope === 'extra' ? s.extra : place(s,scope)?.items;
  const groups = s => [s.fixed, ...s.places.map(p => p.items), s.extra];
  const item = (s,id) => byId(s.catalog,id);
  const enabled = a => a.filter(x => !x.off);
  const toggle = (ids,id) => ids.includes(id) ? ids.filter(x => x !== id) : [...ids,id];
  const snapshot = ({id,name}) => ({id,name});
  const idFor = (s,prefix) => prefix + (++s.seq);
  const bad = () => { throw Error('这份清单格式异常，原记录已保留。'); };

  function prune(s) {
    const used=new Set(groups(s).flat().map(r=>r.id));
    s.catalog=s.catalog.filter(x=>used.has(x.id));
  }
  function validate(s) {
    const list = a => Array.isArray(a) && a.every(x=>x && validName(x.id)) && distinct(a.map(x=>x.id));
    const named = a => list(a) && a.every(x=>validName(x.name));
    const t=s.trip;
    if (s.schema !== 2 || !Number.isSafeInteger(s.seq) || s.seq<0 ||
        !named(s.places) || !enabled(s.places).length || !place(s) || place(s).off ||
        !named(s.catalog) || !s.catalog.every(x=>kinds.includes(x.kind)) ||
        !groups(s).every(a => list(a) && a.every(x => item(s,x.id))) ||
        !words(s.checked) || !words(s.skipped) ||
        (t !== null && (!t || !Number.isSafeInteger(t.stop) || t.stop<1 || !validName(t.name) ||
          !named(t.bag) || !named(t.actions) || !named(t.needs) ||
          !t.bag.every(x => !x.status || ['given','returned'].includes(x.status)) ||
          !distinct([...t.bag,...t.actions].map(x=>x.id))))) bad();
    return s;
  }

  // Called on the editor's draft only. Shared items have a single definition.
  function addRow(s,scope,name,kind='thing') {
    name = name.trim();
    if (!name || !kinds.includes(kind)) throw Error('请写下物品或动作。');
    const rows=members(s,scope);
    const found=s.catalog.find(x=>x.kind===kind && key(x.name)===key(name));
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
    if (s.catalog.some(x=>x.kind===row.kind && x.id!==id && key(x.name)===key(name)))
      throw Error('这个名称已经存在。可删除本项，再添加已有名称。');
    row.name=name;
  }
  function editRow(s,scope,id,name,kind) {
    if (!id) return addRow(s,scope,name,kind);
    const old=item(s,id), rows=members(s,scope), at=rows.findIndex(x=>x.id===id);
    const sharedTemp=scope==='extra' && groups(s).some(a=>a!==rows && byId(a,id));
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
  function resolve(s,scene=s.scene,extra=true) {
    const ids=new Set([...enabled(s.fixed),...enabled(place(s,scene).items),...(extra?enabled(s.extra):[])].map(x=>x.id));
    return [...ids].map(id=>item(s,id));
  }
  const carried = s => s.trip.bag.filter(x=>!x.status);
  const items = s => s.trip ? [...carried(s),...s.trip.actions] : resolve(s).filter(x=>x.kind!=='leave');
  const pending = s => items(s).filter(x=>!s.checked.includes(x.id) && !s.skipped.includes(x.id));
  const missing = s => s.trip.needs.filter(x=>!carried(s).some(b=>match(b,x)));

  function stop(s,scene) {
    const first=!s.trip;
    const rows=resolve(s,scene,first);
    const bag=first ? rows.filter(x=>x.kind==='thing' && !s.skipped.includes(x.id)).map(snapshot)
      : s.trip.bag.map(x=>x.status ? {...snapshot(x),status:x.status} : snapshot(x));
    return {
      name:place(s,scene).name, stop:first?1:s.trip.stop+1, bag,
      actions:rows.filter(x=>x.kind==='leave').map(snapshot),
      needs:first?[]:rows.filter(x=>x.kind==='thing' && !bag.some(b=>!b.status && match(x,b))).map(snapshot)
    };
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
        s.trip={...stop(s,s.scene),actions:[]}; // Do not extend an in-progress v1 check.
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
    if ('schema' in s) return validate(s);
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
    if (action==='check' || action==='skip') {
      const row=byId(items(s),value);
      if (!row || (action==='skip' && (t || row.kind!=='thing'))) return s;
      next.checked=action==='check'?toggle(s.checked,value):s.checked.filter(id=>id!==value);
      next.skipped=action==='skip'?toggle(s.skipped,value):s.skipped.filter(id=>id!==value);
    } else if (action==='place') {
      if (t || !place(s,value) || place(s,value).off || value===s.scene) return s;
      next.scene=value;
    } else if (action==='edit') {
      const {places,seq,catalog,fixed,extra,scene}=copy(value);
      Object.assign(next,{places,seq,catalog,fixed,extra,scene});
      // Never treat an edited name as something the user has already packed.
      if (!t) {
        const unchanged=id=>item(s,id)?.name===item(next,id)?.name;
        next.checked=next.checked.filter(unchanged);
        next.skipped=next.skipped.filter(unchanged);
      }
    } else if (action==='add') {
      const name=value.trim();
      if (!name) throw Error('写下这次要带的物品。');
      if (!t) {
        if (items(s).some(x=>x.kind==='thing' && key(x.name)===key(name))) throw Error('这件已经在清单里了。');
        addRow(next,'extra',name);
      } else {
        const prior=t.bag.find(x=>key(x.name)===key(name));
        if (prior) throw Error(prior.status?'这件已交出或归还，请在下方撤销。':'这件已经在清单里了。');
        const known=[...t.needs,...s.catalog.filter(x=>x.kind==='thing')].find(x=>key(x.name)===key(name));
        if (known && byId(t.bag,known.id)) throw Error('这件已按出发时的名称记录。');
        const entry=known?snapshot(known):{id:idFor(next,'i'),name};
        next.trip.bag.push({...entry,added:true});
      }
    } else if (action==='acquire') {
      const row=t && byId(missing(s),value);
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
      } else {
        if (row.status) return s;
        row.status=action==='give'?'given':'returned';
        row.wasChecked=s.checked.includes(row.id);
      }
    } else if (['depart','next','finish'].includes(action)) {
      if (pending(s).length || (action==='depart' ? !!t : !t)) return s;
      if (action==='next') {
        if (!place(s,value) || place(s,value).off || value===s.scene) return s;
        next.scene=value;
      }
      next.trip=action==='finish'?null:stop(s,next.scene);
      next.checked=[]; next.skipped=[]; next.extra=[];
      prune(next);
    } else return s;
    const visible=new Set(items(next).map(x=>x.id));
    next.checked=next.checked.filter(id=>visible.has(id));
    next.skipped=next.skipped.filter(id=>visible.has(id));
    return validate(next);
  }
  return {current,items,pending,missing,update,copy,place,enabled,members,item,addRow,editRow,rename,changePlace,manage,groups};
}
