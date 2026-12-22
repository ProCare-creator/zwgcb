// Both clock views share the same system numerals and fixed SVG viewport.
(function(g){
  const days='日一二三四五六';
  function paint(face,stamp,scene){
    const date=scene?.realDate||new Date();
    const time=scene?.realTime||String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
    if(face.getAttribute('aria-label')!==time){
      face.setAttribute('aria-label',time);
      let digits=face.querySelector('text');
      if(!digits){
        digits=document.createElementNS('http://www.w3.org/2000/svg','text');
        digits.setAttribute('x','121.5');
        digits.setAttribute('y','66');
        digits.setAttribute('text-anchor','middle');
        face.replaceChildren(digits);
      }
      digits.textContent=time;
    }
    const label=(date.getMonth()+1)+'月'+date.getDate()+'日';
    const text=label+'<i></i>星期'+days[date.getDay()];
    if(stamp.innerHTML!==text)stamp.innerHTML=text;
  }
  g.StreamFace={paint};
})(globalThis);
