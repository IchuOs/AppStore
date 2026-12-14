const K=[['C',261.6,'#f0343c'],['D',293.7,'#f5821f'],['E',329.6,'#ffd23f'],['F',349.2,'#3fd08a'],['G',392,'#0aa5b5'],['A',440,'#2f7de1'],['B',493.9,'#8a4fd0'],['C',523.3,'#ff7aa8']],S=[0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0];
let playing=0;
ichu.start(()=>{
 stage.innerHTML=`<div class="piano"><div>${K.map(([n,,c],i)=>`<button style="--c:${c}" aria-label="${n}, key ${i+1}"><span>${n}</span></button>`).join('')}</div><button class="get have" id="song">Show me Twinkle Twinkle</button></div>`;
 const k=$$('.piano>div button'),hit=i=>{ichu.sound(K[i][1]);k[i].classList.add('hit');setTimeout(()=>k[i].classList.remove('hit'),220)};
 k.forEach((b,i)=>{b.onpointerdown=()=>hit(i);b.onclick=e=>{if(!e.detail)hit(i)}});
 addEventListener('keydown',e=>{const i=+e.key-1;if(k[i]&&!e.repeat)hit(i)});
 const song=$('#song'),stop=()=>{clearTimeout(playing);song.disabled=false},go=i=>{if(S[i]>=0)hit(S[i]);if(i===S.length-1)return stop();playing=setTimeout(()=>go(i+1),420)};
 song.onclick=()=>{song.disabled=true;go(0)};ichu.onpause(stop);
});
