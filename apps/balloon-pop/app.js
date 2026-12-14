function pop(){
 const spots=ichu.shuffle([[10,14],[30,6],[50,16],[70,5],[90,15],[18,54],[40,50],[62,56],[84,52]]),c=['#f0343c','#ffd23f','#3fd08a','#ff7aa8','#8a4fd0'];let want=1,slip=null;
 stage.innerHTML=`<div class="pop9"><h2 class="ask">Pop number <span>1</span></h2><div>${spots.map(([x,y],i)=>`<button data-n="${i+1}" style="left:${x}%;top:${y}%;--c:${c[i%5]};animation-delay:-${i*.7}s" aria-label="Balloon ${i+1}"><svg viewBox="0 0 80 120" aria-hidden="true"><path d="M40 92Q30 106 42 119" stroke="#fff" stroke-width="3" fill="none"/><path d="M4 42C4 18 20 4 40 4s36 14 36 38-22 46-36 46S4 66 4 42Z" fill="${c[i%5]}"/><path d="M54 7Q76 17 76 42T40 88Q70 60 54 7Z" fill="#1b1238" opacity=".2"/><path d="M33 94l7-9 7 9Z" fill="${c[i%5]}"/><path d="M16 36q3-14 15-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/></svg><b>${i+1}</b></button>`).join('')}</div></div>`;
 ichu.say('Pop the balloons in order. Start with 1.');
 stage.onclick=e=>{
  const b=e.target.closest('.pop9 button');if(!b||want>9)return;
  if(+b.dataset.n!==want){slip??=[`What comes after ${want-1}?`,b.dataset.n,String(want)];return no(b)}
  ichu.sound(300+want*55);want++;b.style.visibility='hidden';
  if(want<=9){ichu.say(String(want));$('h2 span').textContent=want;return}
  const[q,g,r]=slip??['Count from 1 to 9','','9'];ichu.answer({skill:'Counting from 1 to 9',ok:!slip,question:q,given:g,right:r,again:!!slip,other:slip?String(+r+1===+g?+r+2:+r+1):''});$('h2').textContent='All popped!';win(pop);
 };
}
ichu.start(pop);
