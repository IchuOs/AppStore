const LEVELS=[['Adding up to 10','Taking away up to 10'],['Adding, no carrying','Taking away, no borrowing'],['Adding with a carry','Taking away with a borrow']];
function sum(skill){
 const add=skill.startsWith('Adding'),{int}=ichu;
 if(skill.endsWith('up to 10')){const t=int(add?2:1,10),b=int(1,add?t-1:t);return add?{a:t-b,b,op:'+',r:t}:{a:t,b,op:'−',r:t-b}}
 const regroup=/with a/.test(skill);
 for(;;){const a=int(11,89),b=int(2,78),r=add?a+b:a-b;if(r<1||r>99)continue;if((add?a%10+b%10>9:a%10<b%10)===regroup)return{a,b,op:add?'+':'−',r}}
}
/* Wrong answers a child might really give: off by one or by ten, never below zero. */
function near(r){const c=r<=10?[r+1,r-1,r+2,r-2]:[r+10,r-10,r+1,r-1];return ichu.shuffle(c.filter(n=>n>=0)).slice(0,2)}
const rods=n=>`${'<i></i>'.repeat(n/10|0)}<div>${'<u></u>'.repeat(n%10)}</div>`,tens=n=>n>9?`${n/10|0} ${n<20?'ten':'tens'} and ${n%10} ${n%10===1?'one':'ones'}`:`${n}`;
let skills;
function ask1(){
 const skill=skills.next(),{a,b,op,r}=sum(skill),add=op==='+';
 stage.innerHTML=`<div class="arena"><div class="pane eq"><p class="sum"><span>${a}</span><em>${op}</em><span>${b}</span><em>=</em><b class="slot">?</b></p><div class="rods${Math.max(a,b,r)<=10?' few':''}" aria-hidden="true"><div class="r1">${rods(a)}</div><div class="${add?'r2':'r2 gone'}">${rods(b)}</div></div><p class="cap">${add?`${tens(a)}, plus ${tens(b)}`:`Start with ${tens(a)}. Take away ${tens(b)}.`}</p></div><div class="keys trio">${ichu.shuffle([r,...near(r)]).map(v=>`<button class="key">${v}</button>`).join('')}</div></div>`;
 ichu.say(`What is ${a} ${add?'plus':'take away'} ${b}?`);
 choices($('.keys'),r,{skill,question:`${a} ${op} ${b}`,finished:ok=>{skills.done(ok);ichu.save(skills.data)}},ask1,()=>{
  const l=$('.slot');l.textContent=r;l.classList.add('ok');$('.rods').innerHTML=`<div class="r3">${rods(r)}</div>`;$('.cap').textContent=`${a} ${op} ${b} makes ${r}`;
 });
}
ichu.start(({saved})=>{skills=Skills(saved,LEVELS);ask1()});
