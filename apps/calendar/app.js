const M=['January','February','March','April','May','June','July','August','September','October','November','December'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const LEVELS=[['Days of the week'],['Days of the week','Order of the months'],['Order of the months','Reading the calendar']];
const MC=['#2f7de1','#f5821f','#129a5b','#8a4fd0','#e02b35','#ffd23f'],mt=i=>i%6===5||i%6===1?'#1b1238':'#fff';
function question(skill,year){
 const{int,shuffle}=ichu,c=(all,right,not)=>shuffle([right,...shuffle(all.filter(x=>x!==right&&x!==not)).slice(0,2)]),after=int(0,1);
 if(skill==='Days of the week'){const d=int(0,6),r=DAYS[(d+(after?1:6))%7];return{q:`Which day comes ${after?'after':'before'} ${DAYS[d]}?`,r,c:c(DAYS,r,DAYS[d])}}
 if(skill==='Order of the months'){const m=int(0,11),r=M[(m+(after?1:11))%12];return{q:`Which month comes ${after?'after':'before'} ${M[m]}?`,r,c:c(M,r,M[m])}}
 const month=int(0,11),day=int(1,new Date(year,month+1,0).getDate()),r=DAYS[new Date(year,month,day).getDay()];
 return{q:`What day is ${M[month]} ${day}?`,r,c:c(DAYS,r),month,day};
}
let skills,month=new Date().getMonth();
const days=(y,m,mark)=>'<span></span>'.repeat(new Date(y,m,1).getDay())+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>`<span class="${i+1===mark?'now':''}">${i+1}</span>`).join('');
function page(){
 const now=new Date(),y=now.getFullYear(),here=month===now.getMonth();ichu.say('');
 stage.innerHTML=`<div class="arena cal" style="--m:${MC[month%6]};--mt:${mt(month)}"><div class="months">${M.map((m,i)=>`<button aria-pressed="${i===month}" aria-label="${m}" data-m="${i}" style="--m:${MC[i%6]};--mt:${mt(i)}">${m.slice(0,3)}</button>`).join('')}</div>
  <div class="pane sheet2"><aside><p>${y}</p><h3>${M[month]}</h3><b>${here?now.getDate():new Date(y,month+1,0).getDate()}</b><span>${here?DAYS[now.getDay()]+', today':'days in this month'}</span><div><button data-m="${(month+11)%12}" aria-label="Month before">‹</button><button data-m="${(month+1)%12}" aria-label="Month after">›</button></div><button class="get quizme">Quiz me</button></aside><div class="days">${DAYS.map(d=>`<span class="w">${d.slice(0,3)}</span>`).join('')}${days(y,month,here?now.getDate():0)}</div></div></div>`;
 stage.onclick=e=>{if(e.target.closest('.quizme'))return quiz();const b=e.target.closest('[data-m]');if(!b)return;const k=b.getAttribute('aria-label');month=+b.dataset.m;page();$(`[aria-label="${k}"]`)?.focus()};
}
function quiz(){
 const skill=skills.next(),y=new Date().getFullYear(),q=question(skill,y),m=q.month??0;
 /* Reading questions show the month, so the answer can be found on the page. */
 const sheet=q.day?`<div class="days mini">${DAYS.map(d=>`<span class="w">${d.slice(0,3)}</span>`).join('')}${days(y,m,q.day)}</div>`:'';
 stage.innerHTML=`<div class="arena"><div class="pane dateq" style="--m:${MC[m%6]};--mt:${mt(m)}"><h3>${q.q}</h3>${sheet}<button class="get have back2">Back to the calendar</button></div><div class="keys trio">${q.c.map(v=>`<button class="key words">${v}</button>`).join('')}</div></div>`;
 ichu.say(q.q);stage.onclick=e=>{if(e.target.closest('.back2'))page()};
 choices($('.keys'),q.r,{skill,question:q.q,finished:ok=>{skills.done(ok);ichu.save(skills.data)}},quiz);
}
ichu.start(({saved})=>{skills=Skills(saved,LEVELS);page()});
