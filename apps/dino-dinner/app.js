/* A dino at a table with a tray. The tray has room for 5, 10 or 20, in rows of five, as on a ten frame. */
const FOOD={apple:['apple','apples'],cookie:['cookie','cookies'],mango:['mango','mangoes'],pizza:['pizza slice','pizza slices'],pancakes:['pancake plate','pancake plates'],corn:['corn cob','corn cobs'],taco:['taco','tacos'],cake:['cake','cakes'],bread:['loaf of bread','loaves of bread']};
/* On a tall screen the tray hangs above the dino, on a wide one it stands next to him. */
let tall=false;const side=()=>tall?320:620,shift=()=>tall?85:0;
let state={level:0,run:[]},last=0,menu=[],turn=0;
const spot=(i,full)=>{const s=full===20?70:84,g=full===20?74:90;return[side()+(i%5-2)*g,(tall?{5:-100,10:-160,20:-262}:{5:408,10:322,20:170})[full]+(i/5|0)*g,s]};
const food=(f,i,full,cls='',wait1=0)=>{const[x,y,s]=spot(i,full);return`<image class="food ${cls}" data-i="${i}" href="/kit/6/pictures/${f}.svg" x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}"${wait1?` style="animation-delay:${wait1}ms"`:''}/>`};
const fern=(x,y,s,f,g)=>`<g transform="translate(${x} ${y}) scale(${s})">${[-64,-38,-12,14,40,66].map((a,i)=>`<path d="M0 0Q-24-60 0-130Q24-60 0 0Z" fill="${i%2?f:g}" transform="rotate(${a})"/>`).join('')}</g>`;
const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0Q-2-110 12-200L30-196Q20-100 22 0Z" fill="#a0693f"/><path d="M8 0Q16-100 24-198L30-196Q20-100 22 0Z" fill="#7a4a2a"/>${[[-95,-30],[-70,-85],[10,-110],[80,-80],[100,-25]].map(([a,b],i)=>`<path d="M20-200Q${a*.6+20} ${-200+b*1.1} ${20+a} ${-200+b+46}Q${a*.4+20} ${-200+b*.3} 20-200Z" fill="${i%2?'#23914f':'#3fb96b'}"/>`).join('')}<circle cx="14" cy="-190" r="11" fill="#7a4a2a"/><circle cx="32" cy="-188" r="11" fill="#8f5a35"/></g>`;
const BACK=`<circle cx="800" cy="70" r="46" fill="#ffd23f"/><circle cx="800" cy="70" r="64" fill="#ffd23f" opacity=".25"/><g fill="#fff" opacity=".9"><path d="M60 96a24 24 0 0 1 6-47a34 34 0 0 1 64-4a28 28 0 0 1 14 51Z"/><path d="M430 62a18 18 0 0 1 4-35a26 26 0 0 1 48-3a21 21 0 0 1 11 38Z"/></g>
 <path d="M520 360L650 130H700L840 360Z" fill="#9a8ac4"/><path d="M690 130H700L840 360H720Q740 240 690 130Z" fill="#7d6dac"/><path d="M650 130H700L716 158Q700 150 690 166T664 158T634 160Z" fill="#ff7a45"/><path d="M674 122q-14-16 0-30t0-30" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
 <path d="M-900 330Q-300 270 60 320T520 310T960 322T1900 300V1500H-900Z" fill="#7ed08a"/><path d="M-900 380Q-300 330 100 372T620 360T1900 360V1500H-900Z" fill="#4fb86c"/>`;
const DINO=`<g class="dino"><path d="M70 560Q50 400 140 350Q235 310 330 350Q420 400 400 560Z" fill="#3fb96b"/><path d="M300 338Q420 390 400 560H330Q370 430 300 338Z" fill="#23914f"/><path d="M150 560Q146 440 235 432Q324 440 320 560Z" fill="#c9f0c4"/>
 <g class="head"><g fill="#ffb01f"><path d="M118 130L92 74L156 92Z"/><path d="M168 92L170 26L222 72Z"/><path d="M248 72L300 26L302 92Z"/><path d="M314 92L378 74L352 130Z"/></g><path d="M86 210Q86 70 235 68T384 210Q392 250 384 286Q366 372 235 374T86 286Q78 250 86 210Z" fill="#47c474"/><path d="M290 76Q384 100 384 210Q392 250 384 286Q366 372 235 374Q350 340 344 230Q344 130 290 76Z" fill="#2ba05a"/>
 <g fill="#8fe6a8"><circle cx="132" cy="140" r="10"/><circle cx="158" cy="116" r="7"/><circle cx="118" cy="168" r="6"/></g>
 <path d="M112 280Q112 226 235 226T358 280Q356 360 235 360T112 280Z" fill="#a8ecb4"/><ellipse cx="206" cy="246" rx="7" ry="5" fill="#1d7a43"/><ellipse cx="264" cy="246" rx="7" ry="5" fill="#1d7a43"/>
 <g class="eyes"><circle cx="168" cy="178" r="36" fill="#fff"/><circle cx="302" cy="178" r="36" fill="#fff"/><circle cx="177" cy="182" r="21" fill="#1b1238"/><circle cx="311" cy="182" r="21" fill="#1b1238"/><circle cx="185" cy="173" r="8" fill="#fff"/><circle cx="319" cy="173" r="8" fill="#fff"/><g class="lid"><circle cx="168" cy="178" r="37" fill="#47c474"/><circle cx="302" cy="178" r="37" fill="#47c474"/></g></g>
 <g class="happy"><path d="M136 188Q168 148 200 188M270 188Q302 148 334 188" stroke="#1b1238" stroke-width="11" fill="none" stroke-linecap="round"/></g><circle cx="126" cy="240" r="17" fill="#ff9cb8" opacity=".75"/><circle cx="344" cy="240" r="17" fill="#ff9cb8" opacity=".75"/>
 <g class="shut1"><path d="M166 290Q235 342 304 290" stroke="#1d7a43" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M186 303l10 18 12-10zM262 311l12 10 10-18z" fill="#fff"/></g>
 <g class="open1"><ellipse cx="235" cy="306" rx="58" ry="42" fill="#7a1f3a"/><path d="M196 330Q235 296 274 330Q260 348 235 348T196 330Z" fill="#ff7f9a"/><path d="M188 280l12 18 12-24zM258 274l12 24 12-18z" fill="#fff"/></g></g>
 <path d="M150 366Q235 408 320 366L300 452L235 494L170 452Z" fill="#fff"/><path d="M235 388Q300 384 320 366L300 452L235 494Z" fill="#e3e8f8"/><path d="M235 468Q206 446 212 428Q224 416 235 430Q246 416 258 428Q264 446 235 468Z" fill="#f0343c"/>
 <g class="love" fill="#ff5a8c">${[[90,60],[235,20],[390,66]].map(([x,y],i)=>`<path style="animation-delay:${i*180}ms" d="M${x} ${y+20}q-30-20-20-36q12-12 20 4q8-16 20-4q10 16-20 36Z"/>`).join('')}</g></g>`;
const ARMS=`<g><path d="M76 452Q40 480 76 506" stroke="#3fb96b" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M394 452Q424 480 390 506" stroke="#23914f" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M58 518V404M46 404v30q12 12 24 0V404" stroke="#cfd6ee" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M410 518V440" stroke="#cfd6ee" stroke-width="9" stroke-linecap="round"/><ellipse cx="410" cy="418" rx="16" ry="24" fill="#cfd6ee"/><circle cx="66" cy="498" r="21" fill="#47c474"/><circle cx="402" cy="498" r="21" fill="#2ba05a"/></g>`;
const CLOTH=`<rect x="-900" y="500" width="2800" height="900" fill="#f0475a"/>${Array.from({length:36},(_,i)=>`<rect x="${-900+i*80}" y="500" width="40" height="900" fill="#fff" opacity=".28"/>`).join('')}${Array.from({length:12},(_,i)=>`<rect x="-900" y="${532+i*80}" width="2800" height="40" fill="#fff" opacity=".28"/>`).join('')}<rect x="-900" y="494" width="2800" height="14" fill="#c92f44"/>`;
const words=(f,n)=>FOOD[f][n===1?0:1];
function draw(p,f,fed){
 {const q=$('#scene').getBoundingClientRect();tall=q.height>q.width}
 const rows=p.full/5,X=side(),[,y0]=spot(0,p.full),g=p.full===20?74:90,w=g*5+36,h=g*rows+36,top=y0-g/2-18;
 $('#scene').innerHTML=`<svg viewBox="${tall?"0 -430 640 990":"0 0 900 560"}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${p.have} ${words(f,p.have)} on a tray for ${p.full}">${BACK}${palm(16,430,1.15)}${palm(884,420,1)}${fern(430,470,.8,'#2f9d58','#23804a')}${fern(836,480,.95,'#3fb96b','#2a8f52')}<g transform="translate(${shift()} 0)">${DINO}</g>${CLOTH}<g transform="translate(${shift()} 0)">${ARMS}</g>
  ${tall?`<path d="M${X-w/2+40} ${top+20}V-1600M${X+w/2-40} ${top+20}V-1600" stroke="#8a5a3c" stroke-width="12"/>`:`<path d="M${X-w/2+20} ${top+h}H${X+w/2-20}L${X+w/2-40} 520H${X-w/2+40}Z" fill="#8a5a3c"/>`}<rect x="${X-w/2}" y="${top+9}" width="${w}" height="${h}" rx="34" fill="#8a5a3c"/><rect x="${X-w/2}" y="${top}" width="${w}" height="${h}" rx="34" fill="#d99f63"/><rect x="${X-w/2+9}" y="${top+9}" width="${w-18}" height="${h-18}" rx="26" fill="#f7dcae"/>
  ${Array.from({length:p.full},(_,i)=>{const[x,y,s]=spot(i,p.full);return`<circle cx="${x}" cy="${y}" r="${s*.46}" fill="#fff9ea" stroke="#cf9a58" stroke-width="3"${i<p.have?'':' stroke-dasharray="7 8"'}/>`}).join('')}
  ${Array.from({length:fed?p.full:p.have},(_,i)=>food(f,i,p.full,i<p.have?'':'new',i<p.have?0:(i-p.have)*90+1)).join('')}
  <g transform="translate(${X} ${top-52})"><path d="M-150 0q-34 4-58 22q8-28 22-40Z" fill="#fff"/><rect x="-180" y="-38" width="360" height="70" rx="35" fill="#fff"/><text y="10" text-anchor="middle" font-size="${fed?38:34}" fill="#1b1238">${fed?`${p.have} + ${p.right} = ${p.full}`:`I want ${p.full}!`}</text></g></svg>`;
}
/* The food flies into his mouth, one after the other. */
async function eat(p,me){
 const s=$('#scene');s.classList.add('eat');
 $$('.food',s).reverse().forEach((n,i)=>{const[x,y]=spot(+n.dataset.i,p.full);n.classList.remove('new');n.animate([{transform:'none',opacity:1},{transform:`translate(${(235+shift()-x)*.5}px,${306-y-110}px) scale(.8)`,opacity:1,offset:.55},{transform:`translate(${235+shift()-x}px,${306-y}px) scale(.25)`,opacity:0}],{duration:ichu.calm?1:520,delay:ichu.calm?0:i*70,fill:'both',easing:'ease-in'})});
 for(let i=0;i<Math.min(6,p.full/2);i++){await wait(p.full*70/6+30);if(me!==turn)return;ichu.sound(i%2?240:200)}
 await wait(420);if(me!==turn)return;s.classList.remove('eat');s.classList.add('full9');
}
function question(){
 const p=plate(state.level,last),me=++turn;last=p.have;let wrong='',done=false;
 if(!menu.length)menu=ichu.shuffle(Object.keys(FOOD));const f=menu.pop();
 $('.plates').innerHTML=PLATES.map((x,i)=>`<button data-l="${i}" aria-pressed="${i===state.level}">Up to ${x.full}</button>`).join('');
 $('#scene').classList.remove('eat','full9','no9');draw(p,f);
 ichu.say(`Dino wants ${p.full} ${words(f,p.full)}. There ${p.have===1?'is':'are'} ${p.have}. How many more?`);
 $('#answers').replaceChildren(...ichu.shuffle(p.choices).map(n=>{
  const b=document.createElement('button');b.className='answer';b.innerHTML=`<span>${n}</span><img src="/kit/6/pictures/${f}.svg" alt="">`;b.setAttribute('aria-label',`${n} more`);
  b.onclick=async()=>{
   if(done)return;
   if(n!==p.right){wrong||=String(n);const s=$('#scene');s.classList.remove('no9');void s.offsetWidth;s.classList.add('no9');return no(b)}
   done=true;b.classList.add('yes');$('#scene').classList.remove('no9');draw(p,f,true);
   ichu.answer({skill:p.skill,ok:!wrong,question:`${p.have} + ? = ${p.full}`,given:wrong,right:p.right});state=next(state,!wrong);ichu.save(state);
   await wait(p.right*90+900);if(me!==turn)return;ichu.star();await eat(p,me);await wait(1500);if(me===turn)question();
  };return b;
 }));
}
ichu.start(({saved})=>{
 if(saved&&PLATES[saved.level]&&Array.isArray(saved.run))state=saved;
 tap($('.plates'),'button',b=>{state={level:+b.dataset.l,run:[]};ichu.save(state);ichu.sound('tap');question()});
 question();
});
