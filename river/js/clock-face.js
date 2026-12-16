// 24 小时钟的等宽字位。数字单独绘制以保持不同设备上的字形与字距。
(function(g){
  const figures=[
    'M24 1C38 1 46 17 46 36S38 71 24 71 2 55 2 36 10 1 24 1ZM24 3.8C13 3.8 9.7 19 9.7 36S13 68.2 24 68.2 38.3 53 38.3 36 35 3.8 24 3.8Z',
    'M10 14V11L28 1H29V60Q29 67 40 67V70H10V67Q22 67 22 60V10Z',
    'M4 19Q9 1 25 1C37 1 44 9 44 20C44 33 32 43 11 63H34Q40 63 44 53H47L43 70H3V67C27 41 36 33 36 20Q36 6 23 6Q12 6 6 20Z',
    'M5 15Q11 1 25 1C36 1 43 7 43 16Q43 26 29 33C40 34 46 41 46 50C46 63 35 71 21 71Q5 71 2 60L5 58Q10 68 21 68C32 68 38 61 38 51Q38 36 19 36H15V33C27 32 36 26 36 17Q36 6 24 6Q13 6 7 16Z',
    'M29 70V51H1V48L33 1H36V46H47V51H36V70ZM29 46V13L6 46Z',
    'M10 2H43L41 9H12L10 29C29 22 45 31 45 48C45 62 34 71 21 71Q7 71 2 61L5 59Q11 68 21 68C31 68 37 60 37 49C37 34 24 27 7 34L6 33Z',
    'M41 3C24 7 12 20 10 37Q16 29 27 29C38 29 46 37 46 49C46 62 37 71 25 71C10 71 2 60 2 42C2 20 18 3 41 .5ZM10 44C10 60 16 68 25 68Q38 68 38 50Q38 33 25 33Q16 33 10 41Z',
    'M4 2H46V5C33 29 25 48 19 70H11C18 48 28 29 40 9H14Q7 9 5 18H2Z',
    'M33 33Q46 40 46 52C46 64 36 71 23 71C11 71 2 64 2 54Q2 42 16 35C8 30 5 25 5 18C5 8 14 1 25 1C36 1 44 8 44 17Q44 27 33 33ZM30 31Q38 26 38 17Q38 4 25 4Q12 4 12 16C12 23 19 26 30 31ZM19 37Q9 43 9 54C9 63 15 68 24 68C34 68 39 62 39 54Q39 46 19 37Z',
    'M7 69C24 65 36 52 38 35Q32 43 21 43C10 43 2 35 2 23C2 10 11 1 23 1C38 1 46 12 46 30C46 52 30 69 7 71.5ZM38 28C38 12 32 4 23 4Q10 4 10 22Q10 39 23 39Q32 39 38 31Z'
  ];
  const days='日一二三四五六';
  function paint(face,stamp,scene){
    const date=scene?.realDate||new Date();
    const time=scene?.realTime||String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
    if(face.getAttribute('aria-label')!==time){
      face.setAttribute('aria-label',time);
      face.innerHTML=[0,1,3,4].map((i,n)=>'<path transform="translate('+[0,55,140,195][n]+',0)" d="'+figures[time[i]]+'"/>').join('')+
        '<circle cx="121" cy="22" r="4.2"/><circle cx="121" cy="53" r="4.2"/>';
    }
    const label=(date.getMonth()+1)+'月'+date.getDate()+'日';
    const text=label+'<i></i>星期'+days[date.getDay()];
    if(stamp.innerHTML!==text)stamp.innerHTML=text;
  }
  g.StreamFace={paint};
})(globalThis);
