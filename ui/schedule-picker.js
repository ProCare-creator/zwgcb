// The dialog itself receives both backdrop clicks and clicks on its padding.
function dismissOutside(dialog,cancel){
  let start;
  const outside=e=>{
    const r=dialog.getBoundingClientRect();
    return e.target===dialog&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom);
  };
  dialog.addEventListener('pointerdown',e=>{
    start=e.isPrimary&&e.button===0&&outside(e)?e:null;
  });
  dialog.addEventListener('pointercancel',()=>start=null);
  // A touch after a drag may have no synthesized click. Suppress compatibility
  // mouse events before closing so the tap cannot land on a lower editor.
  dialog.addEventListener('touchstart',e=>{
    if(start&&e.cancelable)e.preventDefault();
  },{passive:false});
  function release(e){
    const down=start;
    start=null;
    if(!down||!outside(e)||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>12)return;
    e.preventDefault();
    e.stopPropagation();
    cancel();
  }
  dialog.addEventListener('pointerup',e=>{
    if(e.pointerType==='touch'&&start?.pointerId===e.pointerId)release(e);
  });
  dialog.addEventListener('click',release);
}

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
  let unit=0;
  const inner=n=>n===0||n>12;
  function paint(){
    const n=Number(parts[unit]),dial=find('.pick-dial');
    const hand=find('.pick-hand');
    hand.style.transform='rotate('+n*(unit?6:30)+'deg)';
    hand.style.height=(unit?(n%5?34:41):inner(n)?25.5:41)+'%';
    hand.classList.toggle('fine',!!(unit&&n%5));
    find('[data-pick=unit][data-index="'+unit+'"]').textContent=parts[unit];
    for(const b of dial.querySelectorAll('button')){
      const selected=Number(b.dataset.value)===n;
      b.setAttribute('aria-pressed',String(selected));
      b.tabIndex=selected||(unit&&Number(b.dataset.value)===n-n%5)?0:-1;
    }
    validate();
  }
  function showDial(){
    const dial=find('.pick-dial');
    for(const b of sheet.querySelectorAll('[data-pick=unit]'))
      b.setAttribute('aria-pressed',String(Number(b.dataset.index)===unit));
    dial.setAttribute('aria-label',unit?'分钟':'小时');
    dial.classList.toggle('minutes',!!unit);
    dial.innerHTML='<i class="pick-hand"></i>'+Array.from({length:unit?60:24},(_,n)=>{
      const angle=n*(unit?6:30);
      if(unit&&n%5)return '<i class="pick-tick" style="transform:rotate('+angle+'deg)"></i>';
      const small=!unit&&inner(n),r=small?25.5:41,rad=angle*Math.PI/180;
      return button('number',pad(n),'data-value="'+n+'" aria-label="'+pad(n)+(unit?' 分':' 时')+
        '" class="'+(small?'inner':'outer')+'" style="left:'+(50+r*Math.sin(rad))+'%;top:'+(50-r*Math.cos(rad))+'%"');
    }).join('');
    paint();
  }
  function bindDial(dial){
    let pointer=null,changed=false;
    function point(e){
      const rect=dial.getBoundingClientRect();
      const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
      const radius=Math.hypot(x,y);
      if(radius<.10||(!changed&&radius>.51))return;
      const steps=unit?60:12;
      let n=Math.round(Math.atan2(x,-y)*steps/(2*Math.PI)+steps)%steps;
      if(!unit){
        // Overlap drag zones slightly to avoid 12-hour jumps near the boundary.
        const edge=changed?(inner(Number(parts[0])) ? .35 : .315):.3325;
        if(radius<edge)n=n?n+12:0;
        else if(!n)n=12;
      }
      if(!changed||parts[unit]!==pad(n)){
        changed=true;
        parts[unit]=pad(n);
        paint();
      }
    }
    dial.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||pointer!==null)return;
      pointer=e.pointerId;
      changed=false;
      dial.setPointerCapture(pointer);
      point(e);
    };
    dial.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
    dial.onpointerup=e=>{
      if(e.pointerId!==pointer)return;
      point(e);
      pointer=null;
      if(changed&&!unit){unit=1;showDial()}
    };
    dial.onlostpointercapture=dial.onpointercancel=e=>{if(e.pointerId===pointer)pointer=null};
  }
  function showTime(){
    find('[data-pick=mode]').hidden=clearing;
    find('[data-pick=mode]').textContent=manual?'时钟选择':'手动输入';
    if(optional)find('[data-pick=clear]').hidden=clearing;
    if(clearing){
      content.innerHTML='<p>确认后清除这个时间。</p>'+button('restore','保留时间','class="linkbtn"');
      ok.disabled=false;
      return;
    }
    content.innerHTML='<div class="pick-pair">'+['小时','分钟'].map((label,i)=>manual?
      '<input aria-label="'+label+'" aria-describedby="pick-help" inputmode="numeric" autocomplete="off" data-index="'+i+'" value="'+esc(parts[i])+'">':
      button('unit',parts[i],'data-index="'+i+'" aria-label="调整'+label+'"')
    ).join('<span aria-hidden="true">:</span>')+'</div>'+
      (manual?'':'<div class="pick-dial" role="group"></div>')+'<div class="pick-caption" id="pick-help" role="status"></div>';
    if(manual){
      validate();
      const input=find('input');
      input.focus({preventScroll:true});
      input.select();
    }else{
      bindDial(find('.pick-dial'));
      showDial();
    }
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
  dismissOutside(sheet,finish);
  sheet.oncancel=e=>{e.preventDefault();finish();};
  sheet.onclose=()=>finish();
  sheet.onkeydown=e=>{
    if(!e.target.matches('[data-pick=number],[data-pick=unit]'))return;
    const index=e.target.dataset.index;
    const i=index===undefined?unit:Number(index),max=i?59:23;
    const delta={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];
    if(!delta&&!['Home','End'].includes(e.key))return;
    e.preventDefault();
    const n=Number(parts[i]);
    parts[i]=pad(e.key==='Home'?0:e.key==='End'?max:Math.max(0,Math.min(max,n+delta)));
    if(i!==unit){unit=i;showDial()}else paint();
    if(index===undefined)find('.pick-dial [tabindex="0"]').focus({preventScroll:true});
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
        month=calendarYmd(first).slice(0,7);
        showMonth();
        find('[data-pick='+pick+']').focus({preventScroll:true});
        return;
      }
      case 'day':
        find('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
        el.setAttribute('aria-pressed','true');draft=date;caption();return;
      case 'unit':unit=Number(index);showDial();return;
      case 'number':
        // Pointer selections already ran under capture. Support keyboard/AT activation.
        if(e.detail)return;
        parts[unit]=pad(Number(el.dataset.value));
        unit=1;showDial();
        find('.pick-dial [tabindex="0"]').focus({preventScroll:true});
        return;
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
