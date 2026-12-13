// One active outing. Use the journal's meta collection for both templates and progress.
// No clock-based expiry: a half-finished check may be needed again tomorrow.
function checklistModel(read) {
  const common = '摸到钥匙和校园卡';
  const defaults = () => ({
    scene: 0,
    places: [
      {name: '图书馆', items: [common, '电脑装进包里', '充电器和线都带上']},
      {name: '实验室', items: [common, '电脑和充电器', '实验记录本']},
      {name: '教室', items: [common, '课本和笔记本', '笔袋']}
    ],
    extra: [], checked: [], skipped: [], leaving: false
  });
  const label = x => typeof x === 'string' && x.trim().length > 0;
  const labels = a => Array.isArray(a) && a.every(label);
  function current(){
    const s = read();
    if (s === undefined) return defaults();
    if (!s || !Number.isInteger(s.scene) || !Array.isArray(s.places) || !s.places[s.scene]
        || !s.places.every(p => p && label(p.name) && labels(p.items) && p.items.length)
        || !labels(s.extra) || !labels(s.checked) || !labels(s.skipped) || typeof s.leaving !== 'boolean') {
      throw Error('这份清单格式异常，原记录已保留。');
    }
    return s;
  }
  const all = s => [...new Set([...s.places[s.scene].items, ...s.extra])];
  const items = s => all(s).filter(x => !s.leaving || !s.skipped.includes(x));
  const pending = s => items(s).filter(x => !s.checked.includes(x) && !s.skipped.includes(x));
  const toggle = (a,x) => a.includes(x) ? a.filter(v => v !== x) : [...a,x];

  // Immutable updates allow journalWrite to roll back a failed transaction.
  function update(s, action, value){
    const next = {...s};
    if (action === 'check' || action === 'skip') {
      if (!items(s).includes(value) || (s.leaving && action === 'skip')) return s;
      next.checked = action === 'check' ? toggle(s.checked,value) : s.checked.filter(x => x !== value);
      next.skipped = action === 'skip' ? toggle(s.skipped,value) : s.skipped.filter(x => x !== value);
    } else if (action === 'confirm') {
      if (pending(s).length) return s;
      next.leaving = !s.leaving;
      next.checked = [];
      if (s.leaving) {
        next.skipped = [];
        next.extra = [];
      }
    } else if (s.leaving) {
      return s;
    } else if (action === 'add') {
      const item = value.trim();
      if (!item) throw Error('写下这次要带的物品。');
      if (all(s).includes(item)) throw Error('这件已经在清单里了。');
      next.extra = [...s.extra,item];
    } else if (action === 'place' || action === 'edit') {
      if (action === 'place') {
        if (!Number.isInteger(value) || !s.places[value] || value === s.scene) return s;
        next.scene = value;
      } else {
        const name = value.name.trim();
        const list = [...new Set(value.text.split(/\r?\n/).map(x => x.trim()).filter(Boolean))];
        if (!name || !list.length) throw Error('请填写场景名，至少保留一项物品。');
        if (s.places.some((p,i) => i !== s.scene && p.name === name)) throw Error('这个场景名已经用了。');
        next.places = s.places.map((p,i) => i === s.scene ? {name,items:list} : p);
        next.extra = s.extra.filter(x => !list.includes(x));
      }
      const keep = new Set(all(next));
      next.checked = s.checked.filter(x => keep.has(x));
      next.skipped = s.skipped.filter(x => keep.has(x));
    } else return s;
    return next;
  }

  return {current, items, pending, update};
}

function createChecklist({read, write, esc, toast, openJournalDialog, jClose, md, wdOf, ymd}) {
  const $ = s => document.querySelector(s);
  const {current, items, pending, update} = checklistModel(read);
  const svg = (d,cls='') => '<svg class="'+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const pencil = svg('M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4');
  const arrow = svg('M4 12h16m-6-6 6 6-6 6');
  const check = svg('m5 12 4 4 10-10');
  const pin = svg('M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0');
  const btn = (action,text,attrs='') => '<button type="button" class="pack-'+action+'" data-pack="'+action+'" '+attrs+'>'+text+'</button>';
  let highlight = false;
  function place(s) {
    const name = esc(s.places[s.scene].name);
    if (s.leaving) return '<span class="pack-place">'+pin+'<span>'+name+'</span></span>';
    const options = s.places.map((p,i) => '<option value="'+i+'"'+(s.scene===i?' selected':'')+'>'+esc(p.name)+'</option>').join('');
    return '<label class="pack-place">'+pin+'<span>'+name+'</span>'+svg('m6 9 6 6 6-6')+
      '<select id="pack-place" aria-label="切换场景">'+options+'</select></label>';
  }

  function row(s,x,i) {
    const done = s.checked.includes(x), skip = s.skipped.includes(x);
    const key = 'data-index="'+i+'"';
    const mark = '<span class="pack-box">'+(done ? check : skip ? svg('M6 12h12') : '')+'</span>';
    const main = btn('check',mark+'<span>'+esc(x)+'</span>',key+' role="checkbox" aria-checked="'+done+'" id="pack-item-'+i+'"');
    const side = s.leaving || done ? '' : btn('skip',skip?'撤销':'这次不带',key+' id="pack-skip-'+i+'" aria-pressed="'+skip+'" aria-label="'+(skip?'撤销这次不带':'这次不带')+'，'+esc(x)+'"');
    return '<li class="pack-row '+(done?'is-checked':skip?'is-skipped':highlight?'is-missing':'')+'">'+main+side+'</li>';
  }
  function view() {
    let s;
    try { s = current(); } catch (e) { return '<p role="alert">'+esc(e.message)+'</p>'; }
    const now = ymd(new Date()), left = pending(s), list = items(s);
    const date = '<time datetime="'+now+'">'+md(now)+' · '+wdOf(now)+'</time>';
    const edit = s.leaving ? '' : btn('edit',pencil+'编辑清单');
    const stage = s.leaving
      ? '<span>出门前</span>'+arrow+'<strong>离开时核对</strong>'
      : '<strong>出门前</strong>'+arrow+'<span>离开时</span>';
    const remaining = left.length ? '还剩 '+left.length+' 项' : '已核对完';
    const progress = '<div class="pack-progress" aria-hidden="true"><i style="width:'+Math.round(100*(1-left.length/(list.length||1)))+'%"></i></div>';
    const warn = highlight && left.length ? '<p class="pack-warn" role="alert">还没核对「'+esc(left[0])+'」'+(left.length>1?'等 '+left.length+' 项':'')+'。</p>' : '';
    const lines = list.map((x,i) => row(s,x,i)).join('');
    const add = s.leaving ? '' : btn('add',svg('M5 12h14M12 5v14')+'临时加一件');
    return '<div class="pack"><div class="pack-date"><h1>今天</h1>'+date+edit+'</div>'+
      '<section aria-labelledby="pack-title" class="pack-sheet">'+
      '<header><h2 id="pack-title">必看清单</h2>'+place(s)+'</header>'+
      '<div class="pack-stage">'+stage+'<span role="status">'+remaining+'</span></div>'+
      progress+warn+(lines?'<ul class="pack-list">'+lines+'</ul>':'<p class="muted">本次没有需要带回的物品。</p>')+
      '<footer>'+add+btn('confirm',(s.leaving?'结束本次出行':'确认出发')+arrow)+'</footer></section></div>';
  }

  let dialogState = null, saving = Promise.resolve();
  function openEditor(action,s) {
    const p = s.places[s.scene], add = action === 'add';
    dialogState = {action, scene:s.scene, stamp:s._t};
    const fields = add
      ? '<label>物品<input type="text" maxlength="80" name="item" placeholder="例如，雨伞" autocomplete="off" enterkeyhint="done"></label>'
      : '<label>场景名<input type="text" name="place" maxlength="16" value="'+esc(p.name)+'"></label>'+
        '<label>每行一项<textarea rows="5" name="lines">'+esc(p.items.join('\n'))+'</textarea></label>'+
        '<p class="fine">只修改这个场景。新增或改名的物品需要重新勾选。</p>';
    openJournalDialog('<form id="pack-form"><h2>'+(add?'临时加一件':'编辑清单')+'</h2>'+fields+
      '<p class="warn" id="pack-error" role="alert"></p><div class="row"><button class="btn" type="submit">'+(add?'加入本次':'保存清单')+'</button>'+
      btn('cancel','取消')+'</div></form>');
    if (add) $('#pack-form input').focus();
  }
  function queue(action,value,dialog=null) {
    const run = async () => {
      const s = current();
      if (dialog && (dialog.scene !== s.scene || dialog.stamp !== s._t || s.leaving))
        throw Error('清单已更新，请关闭后重新编辑。');
      if (action === 'confirm' && value !== s.leaving) return;
      if (action === 'confirm' && pending(s).length) {
        highlight = true;
        if ($('.pack')) {
          $('.pack').outerHTML = view();
          const first = $('.is-missing .pack-check');
          first?.focus({preventScroll:true});
          first?.scrollIntoView({block:'nearest'});
        }
        return;
      }
      const next = update(s,action,value);
      if (next === s) return;
      if (action === 'confirm' || action === 'place' || !pending(next).length) highlight = false;
      await write(next);
      if (dialog && dialogState === dialog && $('#pack-form')) jClose();
      if (action === 'confirm' && $('.pack')) {
        window.scrollTo(0,0);
        toast(s.leaving ? '本次出行已结束，可以开始下一趟了。' : '已出发，离开时记得再核对。');
      }
    };
    saving = saving.then(run).catch(e => {
      const select = $('#pack-place');
      if (select) select.value = String(read()?.scene ?? 0);
      const error = $('#pack-error');
      if (dialog && error && dialogState === dialog && error.closest('dialog').open) error.textContent = e.message;
      else toast(e.message || '本机保存失败，请重试。');
    });
    return saving;
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-pack]');
    if (!button) return;
    const {pack:action,index} = button.dataset;
    if (action === 'cancel') { dialogState = null; jClose(); return; }
    if (action === 'add' || action === 'edit') { openEditor(action,current()); return; }
    queue(action,action === 'confirm' ? current().leaving : items(current())[Number(index)]);
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'pack-place') queue('place',Number(e.target.value));
  });
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'pack-form') return;
    e.preventDefault();
    const f = e.target, submit = f.querySelector('[type=submit]');
    if (submit.disabled) return;
    const data = new FormData(f), action = dialogState.action;
    submit.disabled = true;
    await queue(action,action==='add' ? data.get('item') : {name:data.get('place'),text:data.get('lines')},dialogState);
    submit.disabled = false;
  });
  return {view, leave(){ highlight = false; dialogState = null; }};
}
