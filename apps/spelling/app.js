const WORDS={'3-letter words':['car','sun','hat','cup','bus','key','egg','bed','cat'],'4-letter words':['star','moon','fish','tree','cake','ball','bell','boat','leaf','kite','drum'],'Long words':['rocket','crown','heart','flower','apple','house','cloud','robot','balloon']};
const LEVELS=Object.keys(WORDS).map(k=>[k]);
/* One missing letter, and wrong letters of the same kind: vowels for a vowel, consonants for a consonant. */
function spell(skill,not){
 const w=ichu.pick(WORDS[skill].filter(x=>x!==not)),g=ichu.int(0,w.length-1),l=w[g],V='aeiou',pool=[...(V.includes(l)?V:'bcdfghklmnprstvw')].filter(x=>x!==l);
 return{w,g,r:l,c:ichu.shuffle([l,...ichu.shuffle(pool).slice(0,3)])};
}
let skills;
function ask1(last=''){
 const skill=skills.next(),{w,g,r,c}=spell(skill,last);
 stage.innerHTML=`<div class="arena"><div class="pane spell"><div class="disc">${pic(w,'Picture of the word')}</div><p class="word">${[...w].map((l,i)=>i===g?'<u>&nbsp;</u>':`<span>${l}</span>`).join('')}</p></div><div class="keys quad">${c.map(l=>`<button class="key">${l}</button>`).join('')}</div></div>`;
 ichu.say(w);
 choices($('.keys'),r,{skill,question:w.slice(0,g)+'_'+w.slice(g+1),finished:ok=>{skills.done(ok);ichu.save(skills.data)}},()=>ask1(w),()=>{const u=$('u');u.textContent=r;u.classList.add('ok')});
}
ichu.start(({saved})=>{skills=Skills(saved,LEVELS);ask1()});
