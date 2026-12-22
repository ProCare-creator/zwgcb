// The time override belongs to one question on this tab, never to the journal clock.
const aiClock=(()=>{
 const key=()=>scopedKey('stream20-ai-time-once');
 const auto=()=>uiPrefs.aiTimeAuto!==false;
 let next=null,loaded=false;
 function pending(){
  if(!loaded){
   loaded=true;
   try{
    const t=JSON.parse(sessionStorage.getItem(key()));
    if(validDate(t?.date)&&typeof t.clock==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.clock)&&appZone.options.has(t.zone)&&Number.isInteger(t.offset)&&t.offset>=-720&&t.offset<=840)next=t;
   }catch{}
  }
  return next;
 }
 function set(t){
  next=t;loaded=true;
  try{if(t)sessionStorage.setItem(key(),JSON.stringify(t));else sessionStorage.removeItem(key())}catch{}

 }
 function currentLabel(){
  const {date,clock}=appZone.parts();
  return appZone.options.get(appZone.selected)+' · '+date+' '+clock;
 }
 function label(t){return t.date+' '+t.clock+' · '+appZone.options.get(t.zone)}
 function options(){
  const t=pending();
  return '<div class="ai-time-summary"><div><strong>AI 参考时间</strong><p class="fine" data-clock-now>'+esc(currentLabel())+'</p></div>'+
   '<button type="button" class="linkbtn" data-act="clockEdit">'+(t?'修改':'指定时间')+' ›</button></div>'+
   (t?chip():'<p class="fine" data-time-mode>默认跟随项目时钟。'+(auto()?'AI 可根据问题临时切换。':'AI 自动切换已关闭。')+'</p>');
 }
 function card(){return AI_ON?'<section class="card" id="ai-time-settings">'+options()+'</section>':''}
 function chip(){
  const t=pending();if(!t)return '';
  return '<div class="ai-time-once"><button type="button" class="linkbtn" data-act="clockEdit">下次提问 · '+esc(label(t))+'</button>'+
   '<button type="button" class="linkbtn" data-act="clockClear">取消</button></div>';
 }
 function edit(){
  const d=$('#chat-dialog'),t=pending()||appZone.parts();
  d.innerHTML='<div class="ai-time-panel"><header class="row"><h2>AI 参考时间</h2><button type="button" class="icon-button" data-act="chatDialogClose" aria-label="关闭">×</button></header>'+
   '<p class="fine">项目时钟</p><p data-clock-now>'+esc(currentLabel())+'</p>'+
   '<label class="chat-toggle"><input type="checkbox" id="ai-time-auto"'+(auto()?' checked':'')+'>允许 AI 根据问题临时切换</label>'+
   '<p class="fine">默认按项目时间回答。例如问“假设现在是明早八点”，AI 可以按那个时间回答。只影响本次提问。</p>'+
   '<fieldset><legend>仅指定下一次提问</legend><label>日期<input id="ai-time-date" type="date" min="1000-01-01" max="9999-12-31" value="'+esc(t.date)+'"></label>'+
   '<label>时分<input id="ai-time-clock" type="time" step="60" value="'+esc(t.clock)+'"></label></fieldset>'+
   '<p class="fine">手动指定优先，按当前项目时区解释。用于下一条聊天或复盘探索，不会切换记录日期或发送该日记录。</p>'+
   '<p role="alert" id="ai-time-error" class="ai-error"></p><div class="row"><button class="btn ghost sm" type="button" data-act="clockFollow">跟随项目</button><button class="btn sm" type="button" data-act="clockApply">用于下次提问</button></div></div>';
  if(!d.open)d.showModal();
  d.scrollTop=0;
 }
 function apply(custom){
  let t=null;
  if(custom){
   const date=$('#ai-time-date').value,clock=$('#ai-time-clock').value,error=$('#ai-time-error');
   if(!validDate(date)||date<'1000-01-01'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)){error.textContent='请选择完整的日期和时分。';return}
   const ms=appZone.instant(date+'T'+clock),local=appZone.parts(ms);
   if(!Number.isFinite(ms)||local.date!==date||local.clock!==clock){error.textContent='这个时区当天没有这个时刻，请换一个时间。';return}
   t={date,clock,zone:appZone.selected,offset:appZone.offset(ms)/60000};
  }
  saveAuto();
  set(t);$('#chat-dialog').close();render(true);
  toast(t?'已指定下次提问的参考时间。':'已跟随项目时钟。');
 }
 function saveAuto(){
  uiPrefs.aiTimeAuto=$('#ai-time-auto').checked;saveUIPrefs();
  for(const el of document.querySelectorAll('[data-time-mode]'))el.textContent='默认跟随项目时钟。'+(auto()?'AI 可根据问题临时切换。':'AI 自动切换已关闭。');
 }
 document.addEventListener('change',e=>{if(e.target.id==='ai-time-auto')saveAuto()});
 function clear(){
  set(null);
  if($('#chat-dialog').open)$('#chat-dialog').close();
  render(true);
 }
 function prepare(payload,selected,question,prior){
  const time=payload.projectTime=appZone.forAI(selected);
  time.allowAuto=auto();
  const t=question?pending():prior;
  if(t)time.reference={date:t.date,clock:t.clock,zone:t.zone,offset:t.offset};
  return t;
 }
 function consume(t){if(t&&t===pending())set(null)}
 function update(){for(const el of document.querySelectorAll('[data-clock-now]'))el.textContent=currentLabel()}
 for(const name of ['stream:minute','stream:zone'])window.addEventListener(name,update);
 return {prepare,consume,pending,card,chip,options,edit,apply,clear,label};
})();
