let at=0;
function ask1(){
 const n=at++%6+1,q=`2 x ${n}`,a=2*n,c=ichu.shuffle([a,...ichu.shuffle([2,4,6,8,10,12].filter(x=>x!==a)).slice(0,2)]);
 stage.innerHTML=`<div class="two"><div class="sheet quiz"><div class="pairs" aria-hidden="true">${`<span>${pic('star')}${pic('star')}</span>`.repeat(n)}</div><p class="num">${q}</p></div><div class="keys">${c.map(v=>`<button class="key words">${v}</button>`).join('')}</div></div>`;
 ichu.say(`What is 2 times ${n}?`);choices($('.keys'),a,{skill:q,question:q},ask1);
}
ichu.start(ask1);
