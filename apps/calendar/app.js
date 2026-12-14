const M=['January','February','March','April','May','June','July','August','September','October','November','December'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const LEVELS=[['Days of the week'],['Days of the week','Order of the months'],['Days of the week','Order of the months','Reading the calendar','Reading the calendar']];
/* A color for every day and every month, light then dark. White is easy to read on all of the dark ones. */
const DC=['#d92b3f','#c9570a','#9a6b00','#15803f','#0a7f94','#2563d9','#8a3fc9'];
const MC=[['#5ab4f0','#1f6fb8'],['#ff8fb7','#c42764'],['#6fd3a8','#14805a'],['#86a8ff','#3f5bc9'],['#ff9fd0','#b63a8c'],['#ffc94a','#b96a00'],['#ff8a6b','#c93a22'],['#3fd0dc','#0a7688'],['#ffa95c','#b8540c'],['#f08a4b','#a3420f'],['#c99a6b','#7d4f26'],['#4fc07c','#176b3c']];
function question(skill,year){
 const{int,pick,shuffle}=ichu,c=(all,right,not)=>shuffle([right,...shuffle(all.filter(x=>x!==right&&x!==not)).slice(0,2)]),after=int(0,1);
 if(skill==='Days of the week'){
  const d=int(0,6),r=DAYS[(d+(after?1:6))%7],at=(d+(after?1:6))%7;
  return{q:pick([`Which day comes ${after?'after':'before'} ${DAYS[d]}?`,after?`Today is ${DAYS[d]}. What day is tomorrow?`:`Today is ${DAYS[d]}. What day was yesterday?`]),r,c:c(DAYS,r,DAYS[d]),week:[d,at]};
 }
 if(skill==='Order of the months'){const m=int(0,11),at=(m+(after?1:11))%12,r=M[at];return{q:`Which month comes ${after?'after':'before'} ${M[m]}?`,r,c:c(M,r,M[m]),year:[m,at]}}
 const month=int(0,11),last=new Date(year,month+1,0).getDate(),kind=int(0,3);
 if(kind===0)return{q:`How many days does ${M[month]} have?`,r:String(last),c:shuffle([String(last),...shuffle(['28','29','30','31'].filter(x=>x!==String(last))).slice(0,2)]),month};
 if(kind===1){const w=int(0,6),n=Array.from({length:last},(_,i)=>i+1).filter(x=>new Date(year,month,x).getDay()===w).length;return{q:`How many ${DAYS[w]}s are in ${M[month]}?`,r:String(n),c:shuffle(['3','4','5']),month,col:w}}
 const day=int(1,last),r=DAYS[new Date(year,month,day).getDay()];
 return{q:`What day is ${M[month]} ${day}?`,r,c:c(DAYS,r),month,day};
}
/* A little picture for every month, 200 by 150. */
const P=(n,x,y,s,r=0)=>`<image href="/kit/6/pictures/${n}.svg" x="${x}" y="${y}" width="${s}" height="${s}"${r?` transform="rotate(${r} ${x+s/2} ${y+s/2})"`:''}/>`;
const flake=(x,y,s)=>`<path d="M${x} ${y-s}V${y+s}M${x-s*.87} ${y-s/2}L${x+s*.87} ${y+s/2}M${x+s*.87} ${y-s/2}L${x-s*.87} ${y+s/2}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const hill=(a,b)=>`<path d="M-200 122Q-60 96 40 116T200 108T420 118V400H-200Z" fill="${a}"/><path d="M-200 138Q-40 118 90 134T420 130V400H-200Z" fill="${b}"/>`;
const SCENE=[
 ()=>hill('#eaf6ff','#fff')+flake(26,26,9)+flake(70,52,6)+flake(176,30,8)+flake(150,74,5)+`<circle cx="104" cy="104" r="30" fill="#fff"/><path d="M118 78a30 30 0 0 1 4 50Q130 100 118 78Z" fill="#d5e6f5"/><circle cx="104" cy="62" r="21" fill="#fff"/><rect x="88" y="20" width="32" height="24" rx="4" fill="#1b1238"/><rect x="80" y="41" width="48" height="7" rx="3.500" fill="#1b1238"/><rect x="88" y="34" width="32" height="7" fill="#f0343c"/><circle cx="97" cy="58" r="3" fill="#1b1238"/><circle cx="111" cy="58" r="3" fill="#1b1238"/><path d="M104 64l20 5-20 3z" fill="#f5821f"/><path d="M84 79Q104 90 124 79L122 88Q104 97 86 88Z" fill="#f0343c"/><circle cx="104" cy="102" r="3" fill="#1b1238"/><circle cx="104" cy="114" r="3" fill="#1b1238"/>`,
 ()=>hill('#ffc3d8','#ff9cbf')+P('heart',58,24,84)+P('heart',18,56,38,-16)+P('heart',148,50,40,14),
 ()=>hill('#a8e6a1','#6fcb76')+P('cloud',6,10,52)+P('cloud',140,34,42)+P('kite',68,8,86,8)+P('flower',20,86,34)+P('flower',150,92,30),
 ()=>hill('#a3dd8f','#6fc06a')+P('cloud',20,0,78)+P('cloud',92,8,86)+`<path d="M44 70l-6 14M68 76l-6 14M92 70l-6 14M124 80l-6 14M150 74l-6 14" stroke="#e1f3ff" stroke-width="5" stroke-linecap="round"/>`+P('duck',74,84,50),
 ()=>hill('#a8e6a1','#62c070')+P('sun',146,2,48)+P('flower',14,62,64)+P('flower',74,46,78)+P('flower',140,70,52)+P('bee',54,20,34),
 ()=>hill('#ffe9b8','#f3cf86')+P('sun',58,4,88)+P('tree',4,52,74)+P('ball',142,92,38),
 ()=>hill('#57c7e8','#f6dc9c')+P('star',22,10,38)+P('star',142,6,46,14)+P('star',88,0,28)+P('boat',66,42,74)+P('ball',18,104,34)+P('shell',150,108,30),
 ()=>hill('#2fb4d8','#f6dc9c')+P('sun',140,4,52)+P('crab',22,84,54)+P('shell',96,98,38)+P('fish',74,48,40)+P('shell',148,104,30),
 ()=>hill('#c7dd7c','#9cc45a')+P('tree',10,16,104)+P('apple',112,86,40)+P('apple',148,92,34)+P('book',126,38,52),
 ()=>hill('#eab676','#cf8a43')+P('leaf',26,12,44,-20)+P('leaf',84,28,36,30)+P('leaf',138,8,50,10)+P('fox',70,64,66)+P('leaf',18,96,32,60)+P('leaf',152,98,30,-50),
 ()=>hill('#d9b07e','#b5834c')+P('cloud',14,4,56)+P('cloud',124,12,52)+P('hedgehog',64,56,78)+P('leaf',20,98,30,40)+P('leaf',152,96,32,-30),
 ()=>hill('#eaf6ff','#fff')+flake(24,30,8)+flake(174,40,8)+flake(54,14,5)+`<path d="M100 18L132 62H118L146 98H54L82 62H68Z" fill="#23935a"/><path d="M100 18L132 62H118L146 98H108Q116 60 100 18Z" fill="#14693c"/><rect x="92" y="98" width="16" height="18" fill="#8a4b2a"/><circle cx="90" cy="60" r="5" fill="#f0343c"/><circle cx="110" cy="74" r="5" fill="#ffd23f"/><circle cx="82" cy="86" r="5" fill="#5cc8ff"/><circle cx="120" cy="90" r="5" fill="#f0343c"/>`+P('star',84,0,32)+`<rect x="26" y="98" width="34" height="28" rx="4" fill="#8a4fd0"/><rect x="39" y="98" width="8" height="28" fill="#ffd23f"/><rect x="148" y="102" width="28" height="24" rx="4" fill="#f0343c"/><rect x="158" y="102" width="8" height="24" fill="#fff"/>`
];
const scene=(m,cls='')=>`<svg class="scene" viewBox="0 0 200 150" preserveAspectRatio="${cls||"xMidYMax slice"}" aria-hidden="true">${SCENE[m]()}</svg>`,paint=m=>`--a:${MC[m][0]};--b:${MC[m][1]}`;
let skills,month=0,year=0,picked=0;
/* Every weekday keeps its own color, from the name down to the last number. */
const grid=(y,m,cell)=>`<div class="days">${DAYS.map((d,i)=>`<b class="w" style="--d:${DC[i]}">${d.slice(0,3)}</b>`).join('')}${'<i></i>'.repeat(new Date(y,m,1).getDay())}${Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>cell(i+1,new Date(y,m,i+1).getDay())).join('')}</div>`;
function away(y,m,d){const t=new Date(),n=Math.round((Date.UTC(y,m,d)-Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))/864e5);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':n>0?`In ${n} days`:`${-n} days ago`}
function page(say=''){
 const t=new Date(),here=month===t.getMonth();if(!picked)picked=here?t.getDate():1;const w=new Date(year,month,picked).getDay();
 ichu.colors(...MC[month]);ichu.say(say);
 stage.innerHTML=`<div class="arena cal" style="${paint(month)}"><div class="months">${M.map((m,i)=>`<button aria-pressed="${i===month}" aria-label="${m}" data-m="${i}" style="${paint(i)}">${m.slice(0,3)}</button>`).join('')}</div>
  <div class="pane sheet2"><aside><div class="top"><button data-m="${(month+11)%12}" aria-label="Month before">${ico('left')}</button><h3>${M[month]}</h3><button data-m="${(month+1)%12}" aria-label="Month after">${ico('right')}</button></div>${scene(month,"xMidYMax meet")}<div class="card9" style="--d:${DC[w]}"><em>${DAYS[w]}</em><strong>${picked}</strong><span>${away(year,month,picked)}</span></div><button class="get quizme">Quiz me</button></aside>
  ${grid(year,month,(d,w)=>`<button data-d="${d}" style="--d:${DC[w]}" class="${here&&d===t.getDate()?'now':''}" aria-label="${DAYS[w]}, ${M[month]} ${d}" aria-pressed="${d===picked}">${d}</button>`)}</div></div>`;
 stage.onclick=e=>{
  if(e.target.closest('.quizme'))return quiz();
  const b=e.target.closest('[data-m],[data-d]');if(!b)return;const k=b.getAttribute('aria-label');ichu.sound('tap');
  if(b.dataset.d){picked=+b.dataset.d;const a=away(year,month,picked);page(`${DAYS[new Date(year,month,picked).getDay()]}, ${M[month]} ${picked}. ${a}.`)}
  else{month=+b.dataset.m;picked=0;page(M[month])}
  $$('[aria-label]').find(x=>x.getAttribute('aria-label')===k)?.focus({preventScroll:true});
 };
}
/* What helps to find the answer: a train with seven cars, the months in a row of pictures, or the page itself. */
function help(q,y){
 if(q.week){const[a,b]=q.week;return`<div class="train"><svg class="engine" viewBox="0 0 100 90" aria-hidden="true"><path d="M8 22H44V66H8Z" fill="#1b1238"/><rect x="2" y="14" width="48" height="11" rx="5" fill="#f0343c"/><rect x="16" y="31" width="20" height="17" rx="3" fill="#bfe9f7"/><path d="M42 36H82Q96 38 96 52V66H42Z" fill="#f0343c"/><path d="M68 36L64 14H86L82 36Z" fill="#ffb01f"/><circle cx="24" cy="72" r="13" fill="#1b1238"/><circle cx="24" cy="72" r="5" fill="#ffd23f"/><circle cx="58" cy="74" r="11" fill="#1b1238"/><circle cx="58" cy="74" r="4" fill="#ffd23f"/><circle cx="84" cy="74" r="11" fill="#1b1238"/><circle cx="84" cy="74" r="4" fill="#ffd23f"/></svg>${DAYS.map((d,i)=>`<span style="--d:${DC[i]}" class="${i===b?'ask9':i===a?'is':'dim'}">${i===b?'?':d.slice(0,3)}</span>`).join('')}</div>`}
 if(q.year){const[a,b]=q.year;return`<div class="tiles9">${M.map((m,i)=>`<span style="${paint(i)}" class="${i===b?'ask9':i===a?'is':''}">${i===b?'?':`${scene(i)}<em>${m.slice(0,3)}</em>`}</span>`).join('')}</div>`}
 return`<div class="mini" style="${paint(q.month)}"><h4>${M[q.month]}</h4>${grid(y,q.month,(d,w)=>`<span style="--d:${DC[w]}" class="${d===q.day?'now':q.col===w?'col':''}">${d}</span>`)}</div>`;
}
function quiz(){
 const skill=skills.next(),y=new Date().getFullYear(),q=question(skill,y),m=q.month??q.year?.[0]??month,day=q.c.some(x=>DAYS.includes(x)),mon=q.c.some(x=>M.includes(x));
 ichu.colors(...MC[m]);
 stage.innerHTML=`<div class="arena ask8"><div class="pane dateq"><button class="get have back2">${ico('left')} Calendar</button><h3>${q.q}</h3>${help(q,y)}</div><div class="keys trio">${q.c.map(v=>`<button class="key words" style="--k:${day?DC[DAYS.indexOf(v)]:mon?MC[M.indexOf(v)][1]:'#1b1238'}">${v}</button>`).join('')}</div></div>`;
 ichu.say(q.q);stage.onclick=e=>{if(e.target.closest('.back2'))page()};
 choices($('.keys'),q.r,{skill,question:q.q,finished:ok=>{skills.done(ok);ichu.save(skills.data)}},quiz,()=>{
  const a=$('.ask9');if(a){a.classList.add('got');a.innerHTML=q.week?q.r.slice(0,3):`${scene(q.year[1])}<em>${q.r.slice(0,3)}</em>`}
 });
}
ichu.start(({saved})=>{const t=new Date();month=t.getMonth();year=t.getFullYear();skills=Skills(saved,LEVELS);page()});
