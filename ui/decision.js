// Keep the editor mounted while requesting a decision. Never infer one from dismissal.
let activeDecision;
function decide({title,body='',options=[],input,action='继续',danger=false,preview}){
  if(activeDecision)return Promise.resolve(null);
  const parent=document.querySelector('dialog[open]'),focus=document.activeElement;
  const dialog=document.createElement('dialog'),events=new AbortController(),{signal}=events;
  dialog.className='fx decision';dialog.setAttribute('aria-labelledby','decision-title');
  dialog.innerHTML='<header tabindex="-1" autofocus><h2 id="decision-title">'+esc(title)+'</h2></header>'+
    '<div class="decision-scroll">'+(body?'<p>'+esc(body)+'</p>':'')+
    options.map(([id,label,hint,risk],i)=>'<button type="button" data-choice="'+i+'" aria-pressed="false" class="'+(risk?'risk':'')+'">'+esc(label)+(hint?'<small>'+esc(hint)+'</small>':'')+'</button>').join('')+
    (input!==undefined?'<input aria-labelledby="decision-title" value="'+esc(input)+'">':'')+
    '<p aria-live="polite"></p></div><footer><button type="button" data-cancel>取消</button>'+
    (!options.length||preview?'<button type="button" data-accept class="go'+(danger?' risk':'')+'" '+(preview?'disabled':'')+'>'+esc(action)+'</button>':'')+'</footer>';
  document.body.append(dialog);
  activeDecision=dialog;
  const accept=dialog.querySelector('[data-accept]'),field=dialog.querySelector('input'),header=dialog.querySelector('header');
  let selected=null,origin;
  return new Promise(resolve=>{
    function finish(value=null){
      if(signal.aborted)return;
      events.abort();activeDecision=null;
      dialog.close();dialog.remove();parent?.classList.remove('decision-under');
      if(focus?.isConnected)focus.focus({preventScroll:true});
      resolve(value);
    }
    const dismiss=()=>finish();
    for(const type of ['hashchange','pagehide'])window.addEventListener(type,dismiss,{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)dismiss()},{signal});
    dialog.oncancel=e=>{e.preventDefault();dismiss()};
    dialog.onclose=dismiss;
    dialog.onclick=e=>{
      if(signal.aborted)return;
      const btn=e.target.closest('button');
      if(e.target===dialog||btn?.hasAttribute('data-cancel'))return dismiss();
      if(!btn||btn.disabled)return;
      if(btn===accept)return finish(field?field.value:preview?selected:true);
      const option=options[+btn.dataset.choice];
      if(!option)return;
      if(!preview)return finish(option[0]);
      selected=option[0];
      for(const node of dialog.querySelectorAll('[data-choice]'))node.setAttribute('aria-pressed',String(node===btn));
      const details=preview(selected);
      dialog.querySelector('[aria-live]').textContent=details.message;
      accept.textContent=details.label;accept.disabled=false;
      accept.classList.toggle('risk',!!option[3]);
    };
    header.onpointerdown=e=>{origin=e.clientY;header.setPointerCapture(e.pointerId)};
    header.onpointermove=e=>{if(origin!=null)dialog.style.translate='0 '+Math.max(0,e.clientY-origin)+'px'};
    header.onpointerup=e=>{
      if(e.clientY-origin>85&&(!field||field.value===input))return dismiss();
      header.onpointercancel();
    };
    header.onpointercancel=()=>{origin=null;dialog.style.translate=''};
    const fit=()=>{
      const v=window.visualViewport;
      dialog.style.setProperty('--available',(v?.height||innerHeight)+'px');
      dialog.style.bottom=Math.max(0,innerHeight-(v?.height||innerHeight)-(v?.offsetTop||0))+'px';
    };
    window.visualViewport?.addEventListener('resize',fit,{signal});
    parent?.classList.add('decision-under');fit();dialog.showModal();
    if(field)field.focus();
  });
}
const askUser=(body,action='继续',danger=false)=>decide({title:danger?'请核对影响范围':'请核对安排',body,action,danger});
const askText=(title,input='')=>decide({title,input,action:'确定'});
