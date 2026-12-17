// Only planner and timeline fields opt in. Native modal stacking keeps the
// original editor nodes (including unsaved fields and scroll) intact.
function openSchedulePicker(trigger){
  if($('#schedule-picker'))return;
  const calendar=trigger.dataset.schedule==='date',optional=trigger.hasAttribute('data-optional');
  const sheet=document.createElement('dialog');
  sheet.id='schedule-picker';
  sheet.setAttribute('aria-labelledby','schedule-heading');
  const button=(action,label,attrs='')=>'<button type="button" data-pick="'+action+'" '+attrs+'>'+label+'</button>';
  const original=trigger.value;
  let draft=original,month=calendar?original.slice(0,7):'',manual=false,clearing=false;
  const parts=(original||hm(new Date())).split(':');
  sheet.innerHTML='<header><h2 id="schedule-heading">'+esc(trigger.getAttribute('aria-label'))+'</h2>'+
    (calendar?'':button('mode','手动输入','class="linkbtn"'))+'</header>'+
    '<div class="pick-content"></div><footer>'+button('cancel','取消','class="btn ghost"')+
    (optional?button('clear','清除','class="linkbtn"'):'')+button('ok','确认','class="btn"')+'</footer>';
  const find=s=>sheet.querySelector(s),content=find('.pick-content'),ok=find('[data-pick=ok]');
  function showMonth(){
    const first=parse(month+'-01'),count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
    content.innerHTML='<div class="pick-month">'+button('prev','‹','aria-label="上月"'+(month==='1000-01'?' disabled':''))+
      '<strong aria-live="polite">'+first.getFullYear()+'年'+(first.getMonth()+1)+'月</strong>'+
      button('next','›','aria-label="下月"'+(month==='9999-12'?' disabled':''))+'</div>'+
      '<div class="pick-grid">'+Array.from('一二三四五六日',d=>'<span>'+d+'</span>').join('')+
      '<i></i>'.repeat((first.getDay()+6)%7)+Array.from({length:count},(_,i)=>{
        const k=month+'-'+pad(i+1);
        return button('day',i+1,'data-date="'+k+'" aria-label="'+k+' '+wdOf(k)+'" aria-pressed="'+(draft===k)+'"');
      }).join('')+'</div><div class="pick-caption" aria-live="polite"></div>';
    caption();
  }
  function caption(){
    find('.pick-caption').textContent='已选　'+draft.slice(0,4)+'年'+md(draft)+' '+wdOf(draft);
  }
  function validate(){
    const errors=parts.map((n,i)=>/^\d{2}$/.test(n)&&Number(n)<(i?60:24)?'':(i?'分钟应为 00–59':'小时应为 00–23'));
    ok.disabled=errors.some(Boolean);
    find('.pick-caption').textContent=errors.filter(Boolean).join('，');
    sheet.querySelectorAll('input').forEach((el,i)=>el.setAttribute('aria-invalid',String(!!errors[i])));
    if(!ok.disabled)draft=parts.join(':');
    return !ok.disabled;
  }
  function showTime(){
    find('[data-pick=mode]').hidden=clearing;
    find('[data-pick=mode]').textContent=manual?'点选时间':'手动输入';
    if(optional)find('[data-pick=clear]').hidden=clearing;
    if(clearing){
      content.innerHTML='<p>确认后清除这个时间。</p>'+button('restore','保留时间','class="linkbtn"');
      ok.disabled=false;
      return;
    }
    content.innerHTML='<div class="pick-pair">'+['小时','分钟'].map((label,i)=>{
      const input='<input aria-label="'+label+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+i+'" value="'+esc(parts[i])+'">';
      const list=()=>'<strong>'+esc(parts[i])+'</strong><div class="pick-list" role="group" aria-label="'+label+'">'+
        Array.from({length:i?60:24},(_,n)=>button('number',pad(n),'data-index="'+i+'" aria-label="'+pad(n)+(i?' 分':' 时')+'" aria-pressed="'+(pad(n)===parts[i])+'"')).join('')+'</div>';
      return '<div><span>'+label+'</span>'+(manual?input:list())+'</div>';
    }).join('')+'</div><div class="pick-caption" id="pick-help" role="status"></div>';
    validate();
    sheet.querySelectorAll('.pick-list').forEach(list=>{
      const selected=list.querySelector('[aria-pressed=true]');
      list.scrollTop=selected.offsetTop-(list.clientHeight-selected.offsetHeight)/2;
    });
    if(manual)find('input').select();
  }
  const viewport=window.visualViewport;
  function fit(){
    sheet.style.setProperty('--visible',(viewport?.height||innerHeight)+'px');
    sheet.style.bottom=Math.max(0,innerHeight-(viewport?.height||innerHeight)-(viewport?.offsetTop||0))+'px';
    if(sheet.contains(document.activeElement)&&document.activeElement.matches('input'))
      document.activeElement.scrollIntoView({block:'nearest'});
  }
  const back=()=>finish(false,true);
  function finish(commit=false,popped=false){
    if(!sheet.isConnected)return;
    window.removeEventListener('popstate',back);
    for(const event of ['scroll','resize'])viewport?.removeEventListener(event,fit);
    sheet.close();
    sheet.remove();
    if(!popped&&history.state?.schedulePicker)history.back();
    if(commit&&trigger.isConnected){
      trigger.value=clearing?'':draft;
      trigger.dispatchEvent(new Event('change',{bubbles:true}));
    }
    (trigger.id==='plan-date'?$('#plan-date'):trigger)?.focus({preventScroll:true});
  }
  sheet.oncancel=e=>{e.preventDefault();finish();};
  sheet.onclose=()=>finish();
  sheet.onkeydown=e=>{
    const option=e.target.closest('[data-pick=number]');
    if(!option||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    e.preventDefault();
    const next={ArrowUp:option.previousElementSibling,ArrowDown:option.nextElementSibling,
      Home:option.parentElement.firstElementChild,End:option.parentElement.lastElementChild}[e.key];
    if(next){next.click();next.focus();}
  };
  sheet.oninput=e=>{parts[e.target.dataset.index]=e.target.value;validate();};
  sheet.onclick=e=>{
    const el=e.target.closest('[data-pick]');
    if(!el)return;
    const {pick,date,index}=el.dataset;
    switch(pick){
      case 'cancel':return finish();
      case 'ok':if(calendar||clearing||validate())finish(true);return;
      case 'prev':case 'next':{
        const first=parse(month+'-01');
        first.setMonth(first.getMonth()+(pick==='next'?1:-1));
        month=ymd(first).slice(0,7);
        showMonth();
        find('[data-pick='+pick+']').focus({preventScroll:true});
        return;
      }
      case 'day':
        find('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
        el.setAttribute('aria-pressed','true');draft=date;caption();return;
      case 'number':
        el.parentElement.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
        el.setAttribute('aria-pressed','true');
        el.parentElement.previousElementSibling.textContent=parts[index]=el.textContent;
        validate();return;
      case 'clear':clearing=true;break;
      case 'restore':clearing=false;break;
      case 'mode':
        if(!validate()){find('[aria-invalid=true]')?.focus();return;}
        clearing=false;manual=!manual;break;
    }
    showTime();
  };
  document.body.append(sheet);
  history.pushState({schedulePicker:true},'');
  window.addEventListener('popstate',back);
  for(const event of ['scroll','resize'])viewport?.addEventListener(event,fit);
  fit();
  sheet.showModal();
  if(calendar)showMonth();else showTime();
}

document.addEventListener('click',event=>{
  const field=event.target.closest('[data-schedule]');
  if(field)openSchedulePicker(field);
});
document.addEventListener('keydown',event=>{
  if(event.target.matches('input[data-schedule]')&&['Enter',' '].includes(event.key)){
    event.preventDefault();openSchedulePicker(event.target);
  }
});
