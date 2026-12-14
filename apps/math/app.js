const LEVELS=[['Adding up to 10','Taking away up to 10','Missing numbers','Stories'],['Adding, no carrying','Taking away, no borrowing','Missing numbers','Stories','Stories'],['Adding with a carry','Taking away with a borrow','Missing numbers','Stories']];
const work=(a,o,b)=>o==='+'?a+b:o==='×'?a*b:a-b;
function sum(skill){
 const add=skill.startsWith('Adding'),{int}=ichu;
 if(skill.endsWith('up to 10')){const t=int(add?2:1,10),b=int(1,add?t-1:t);return add?{a:t-b,b,op:'+',r:t}:{a:t,b,op:'−',r:t-b}}
 const regroup=/with a/.test(skill);
 for(;;){const a=int(11,89),b=int(2,78),r=add?a+b:a-b;if(r<1||r>99)continue;if((add?a%10+b%10>9:a%10<b%10)===regroup)return{a,b,op:add?'+':'−',r}}
}
/* A sum with a hole in it, a row of numbers that goes on, or three numbers to add. parts is what to show, with null for the hole. */
function missing(level){
 const{int,pick}=ichu,kind=int(0,2);
 if(kind===0){const t=int(...[[4,10],[11,20],[21,60]][level]),a=int(1,t-1);if(Math.random()<.5)return{parts:[a,'+',null,'=',t],r:t-a,say:`${a} plus what makes ${t}?`};return{parts:[t,'−',null,'=',t-a],r:a,say:`${t} take away what makes ${t-a}?`}}
 if(kind===1){const by=pick([[1,2],[2,5,10],[3,4,5,10]][level]),s=by*int(level?0:1,level?6:4)+(level===2?int(0,3):0),row=[0,1,2,3,4].map(i=>s+i*by),g=int(1,4),down=level&&Math.random()<.3;if(down)row.reverse();return{row:row.map((x,i)=>i===g?null:x),r:row[g],say:'Look at the numbers. Which one is missing?'}}
 const top=[4,9,20][level],[a,b,c]=[int(1,top),int(1,top),int(1,top)];return{parts:[a,'+',b,'+',c,'=',null],r:a+b+c,say:`What is ${a} plus ${b} plus ${c}?`};
}
const answer=s=>s.length>6?work(work(s[3],s[4],s[5]),s[6],s[7]):work(s[3],s[4],s[5]);
const bags={};
function story(level){const l=bags[level]?.length?bags[level]:bags[level]=ichu.shuffle(STORIES.filter(s=>s[0]===level));return l.pop()}
/* Wrong answers a child might really give: off by one or by ten, never below zero. */
function near(r){const c=r<=10?[r+1,r-1,r+2,r-2]:[r+10,r-10,r+1,r-1];return ichu.shuffle(c.filter(n=>n>=0)).slice(0,2)}
const rods=n=>`${'<i></i>'.repeat(n/10|0)}<div>${'<u></u>'.repeat(n%10)}</div>`,tens=n=>n>9?`${n/10|0} ${n<20?'ten':'tens'} and ${n%10} ${n%10===1?'one':'ones'}`:`${n}`;
let skills,pickd=-1,last='';
const level=()=>ichu.level??(pickd>=0?pickd:skills.level),keep=()=>ichu.save({...skills.data,pick:pickd});
function draw(pane,r,words){
 const l=level();
 stage.innerHTML=`<div class="arena ma">${ichu.level==null?`<div class="seg" role="group" aria-label="How hard">${['Easy','Medium','Hard'].map((x,i)=>`<button data-l="${i}" aria-pressed="${i===l}">${x}</button>`).join('')}</div>`:''}${pane}<div class="keys trio">${ichu.shuffle([r,...near(r)]).map(v=>`<button class="key">${v}</button>`).join('')}</div></div>`;
 ichu.say(words);
 stage.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;pickd=+b.dataset.l;keep();ichu.sound('tap');ask1()};
}
const go=(skill,question,r,done)=>choices($('.keys'),r,{skill,question,finished:ok=>{if(pickd<0)skills.done(ok);keep()}},ask1,done);
function ask1(){
 const own=LEVELS[level()];let skill;do skill=ichu.goal&&LEVELS.flat().includes(ichu.goal)&&Math.random()<.65?ichu.goal:ichu.pick(own);while(skill===last&&skill!==ichu.goal&&new Set(own).size>1);last=skill;
 skill==='Stories'?tell(story(level())):skill==='Missing numbers'?hole(missing(level())):plain(skill);
}
function plain(skill){
 const{a,b,op,r}=sum(skill),add=op==='+';
 draw(`<div class="pane eq"><p class="sum"><span>${a}</span><em>${op}</em><span>${b}</span><em>=</em><b class="slot">?</b></p><div class="rods${Math.max(a,b,r)<=10?' few':''}" aria-hidden="true"><div class="r1">${rods(a)}</div><div class="${add?'r2':'r2 gone'}">${rods(b)}</div></div><p class="cap">${add?`${tens(a)}, plus ${tens(b)}`:`Start with ${tens(a)}. Take away ${tens(b)}.`}</p></div>`,r,`What is ${a} ${add?'plus':'take away'} ${b}?`);
 go(skill,`${a} ${op} ${b}`,r,()=>{
  const l=$('.slot');l.textContent=r;l.classList.add('ok');$('.rods').innerHTML=`<div class="r3">${rods(r)}</div>`;$('.cap').textContent=`${a} ${op} ${b} makes ${r}`;
 });
}
function hole(q){
 const slot='<b class="slot">?</b>',show=q.row?`<p class="row9">${q.row.map((n,i)=>n==null?slot:`<span style="--h:${205+i*28}">${n}</span>`).join('')}</p>`:`<p class="sum${q.parts.length>6?' many':''}">${q.parts.map(x=>x==null?slot:typeof x==='number'?`<span>${x}</span>`:`<em>${x}</em>`).join('')}</p>`;
 draw(`<div class="pane eq"><p class="cap big">${q.row?'Which number is missing?':q.parts.at(-1)==null?'Add all three':'What goes in the box?'}</p>${show}</div>`,q.r,q.say);
 go('Missing numbers',(q.row??q.parts).map(x=>x??'_').join(q.row?', ':' '),q.r,()=>{const l=$('.slot');l.textContent=q.r;l.classList.add('ok')});
}
/* The picture of a story: rows of things, pale ones for what goes away. Big numbers are tens and ones. */
function picture([,name,,a,op,b,op2,c]){
 const one=k=>`<img src="/kit/6/pictures/${name}.svg" alt=""${k?` class="${k}"`:''}>`;
 if(op==='×')return`<div class="groups">${Array.from({length:a},()=>`<div>${one().repeat(b)}</div>`).join('')}</div>`;
 if(Math.max(a,work(a,op,b))>20)return`<div class="rods"><div class="r1">${rods(a)}</div><div class="r2${op==='−'?' gone':''}">${rods(b)}</div>${c?`<div class="r4${op2==='−'?' gone':''}">${rods(c)}</div>`:''}</div>`;
 return`<div class="things">${op==='−'?one().repeat(a-b)+one('away').repeat(b):one().repeat(a)+'<s></s>'+one().repeat(b)}${c?`<s></s>${one(op2==='−'?'away':'').repeat(c)}`:''}</div>`;
}
function tell(s){
 const r=answer(s),eq=`${s[3]} ${s[4]} ${s[5]}${s.length>6?` ${s[6]} ${s[7]}`:''}`;
 draw(`<div class="pane eq tale"><p class="say9">${s[2]}</p>${picture(s)}<p class="sum small" hidden><span>${eq}</span><em>=</em><b class="slot ok">${r}</b></p></div>`,r,s[2]);
 go('Stories',s[2],r,()=>{$('.sum').hidden=false});
}
ichu.start(({saved})=>{skills=Skills(saved,LEVELS);pickd=[0,1,2].includes(saved?.pick)?saved.pick:-1;ask1()});
