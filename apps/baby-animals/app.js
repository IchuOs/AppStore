const PAIRS=[['Dog','Puppy','dog'],['Cat','Kitten','cat'],['Cow','Calf','cow'],['Sheep','Lamb','sheep'],['Horse','Foal',''],['Frog','Tadpole','frog']];
/* The kit has no horse. */
const HORSE='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 92V60Q16 60 10 48L26 26Q34 10 52 8L56 2L62 10Q88 22 86 92Z" fill="#b9713f"/><path d="M62 10Q88 22 86 92H70Q78 40 52 12L56 2Z" fill="#6b3d1f"/><path d="M10 48Q8 58 18 60Q28 60 32 52L22 36Z" fill="#e9c9a4"/><circle cx="38" cy="32" r="4.500" fill="#1b1238"/><circle cx="17" cy="50" r="2.500" fill="#1b1238"/></svg>';
let at=0;
function ask1(){
 const[q,a,p]=PAIRS[at++%PAIRS.length],c=ichu.shuffle([a,...ichu.shuffle(PAIRS.map(x=>x[1]).filter(x=>x!==a)).slice(0,2)]);
 stage.innerHTML=`<div class="two"><div class="sheet quiz">${p?pic(p):HORSE}<p class="num">${q}</p></div><div class="keys">${c.map(v=>`<button class="key words">${v}</button>`).join('')}</div></div>`;
 ichu.say(`What is a baby ${q.toLowerCase()} called?`);choices($('.keys'),a,{skill:q,question:q},ask1);
}
ichu.start(ask1);
