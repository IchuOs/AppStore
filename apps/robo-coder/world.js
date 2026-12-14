/* The island the robot walks on. World(el,puzzle,look) draws it; go, fwd and turn move the robot. Load after play.js. */
const tri=(x,y,w,h,f,g)=>`<path d="M${x-w/2} ${y}L${x} ${y-h}L${x+w/2} ${y}Z" fill="${f}"/><path d="M${x} ${y-h}L${x+w/2} ${y}H${x+w*.12}Z" fill="${g}"/>`;
const stone=(f,g)=>`<path d="M-38 12Q-42-26-14-36T32-20Q44 0 38 12Q0 26-38 12Z" fill="${g}"/><path d="M-38 12Q-42-26-14-36q16-4 22 2Q-14-12-10 17-28 17-38 12Z" fill="${f}"/>`;
const LOOK=[
 {n:'Meadow',sky:['#9be3f5','#3fa9d8'],top:['#a6e388','#93d873'],side:'#b97f45',foam:'#ffffff66',props:[
  `<ellipse cy="10" rx="30" ry="9" fill="#1b12382b"/><rect x="-7" y="-22" width="14" height="32" rx="5" fill="#8a5a3c"/><circle cy="-52" r="31" fill="#3fa85c"/><circle cx="-20" cy="-34" r="20" fill="#3fa85c"/><circle cx="20" cy="-34" r="20" fill="#23854a"/><path d="M8-82A31 31 0 0 1 20-28Q32-58 8-82Z" fill="#23854a"/><circle cx="-12" cy="-56" r="5" fill="#f0343c"/><circle cx="9" cy="-40" r="5" fill="#f0343c"/><circle cx="-22" cy="-30" r="4.500" fill="#f0343c"/>`,
  stone('#c3cbe0','#8f9bb8'),
  `<ellipse cy="10" rx="36" ry="9" fill="#1b12382b"/><circle cx="-18" cy="-8" r="21" fill="#4fb562"/><circle cx="16" cy="-10" r="23" fill="#2f9350"/><circle cy="-22" r="21" fill="#5fc873"/><circle cx="-14" cy="-14" r="4" fill="#ff8fb7"/><circle cx="8" cy="-26" r="4" fill="#fff"/><circle cx="20" cy="-6" r="4" fill="#ffd23f"/>`]},
 {n:'Desert',sky:['#ffd9a0','#f08a4b'],top:['#ffe3a3','#fbd58a'],side:'#c9803f',foam:'#fff3d666',props:[
  `<ellipse cy="10" rx="28" ry="8" fill="#1b12382b"/><rect x="-13" y="-74" width="26" height="84" rx="13" fill="#3fa85c"/><path d="M2-74q11 0 11 13V-3q0 13-11 13Q10-30 2-74Z" fill="#23854a"/><path d="M-13-26H-26Q-34-26-34-36V-48M13-36H25Q33-36 33-46V-58" stroke="#3fa85c" stroke-width="14" fill="none" stroke-linecap="round"/><circle cy="-78" r="7" fill="#ff6fa0"/>`,
  stone('#f0a06a','#bf6a3a'),
  `<ellipse cy="10" rx="32" ry="8" fill="#1b12382b"/>${tri(0,10,72,66,'#f5c15f','#cf8f2e')}`]},
 {n:'Candy land',sky:['#ffd3ec','#b57bea'],top:['#ffc1de','#ffb0d4'],side:'#a8568f',foam:'#ffffff80',props:[
  `<ellipse cy="10" rx="22" ry="7" fill="#1b12382b"/><rect x="-4" y="-44" width="8" height="54" rx="4" fill="#fff"/><circle cy="-58" r="31" fill="#f0343c"/><path d="M0-58Q-4-76 12-76Q28-70 22-50Q10-30-10-38Q-28-50-20-72" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  `<ellipse cy="10" rx="36" ry="9" fill="#1b12382b"/><ellipse cy="-8" rx="38" ry="24" fill="#d99a5b"/><ellipse cy="-15" rx="36" ry="20" fill="#8a4fd0"/><ellipse cy="-16" rx="11" ry="6" fill="#a86a34"/><path d="M-22-18l6-5M-6-30l8 1M16-26l6 4M22-12l-5 5M-14-4l7 2" stroke="#ffe27a" stroke-width="4" stroke-linecap="round"/>`,
  `<ellipse cy="10" rx="30" ry="8" fill="#1b12382b"/><path d="M-28-14H28L20 10H-20Z" fill="#5cc8ff"/><path d="M8-14H28L20 10H6Z" fill="#2aa0da"/><path d="M-32-14Q-34-34-16-36Q-12-58 8-52Q26-50 22-34Q36-30 32-14Z" fill="#fff"/><circle cx="2" cy="-58" r="8" fill="#f0343c"/>`]},
 {n:'Snow',sky:['#cfe9ff','#6f9be6'],top:['#ffffff','#eef6ff'],side:'#8fb4e0',foam:'#ffffffb0',props:[
  `<ellipse cy="10" rx="30" ry="8" fill="#1b123822"/><rect x="-6" y="-8" width="12" height="18" fill="#7a4a35"/>${tri(0,-2,70,44,'#2f9368','#1c6f4c')}${tri(0,-28,54,38,'#37a576','#1f7d56')}${tri(0,-52,38,34,'#eaf6ff','#c3dcf2')}`,
  stone('#d9efff','#8fc0ea'),
  `<ellipse cy="10" rx="30" ry="8" fill="#1b123822"/><circle cy="-8" r="24" fill="#fff"/><path d="M8-31A24 24 0 0 1 8 15Q26-8 8-31Z" fill="#cfe1f3"/><circle cy="-42" r="17" fill="#fff"/><circle cx="-6" cy="-45" r="2.500" fill="#1b1238"/><circle cx="6" cy="-45" r="2.500" fill="#1b1238"/><path d="M0-41l14 4-14 2z" fill="#f5821f"/><path d="M-15-30Q0-22 15-30L13-23Q0-16-13-23Z" fill="#f0343c"/>`]},
 {n:'Space',sky:['#4a3bb0','#150f3a'],top:['#8f7fe6','#7f6edb'],side:'#4a3b9c',foam:'#ffffff1c',props:[
  `<ellipse cy="10" rx="30" ry="8" fill="#1b123855"/><path d="M-22 10L-30-24L-18-44L-6-20V10Z" fill="#5ff0ee"/><path d="M-18-44L-6-20V10H-14Z" fill="#1fb8d0"/><path d="M-8 10V-46L6-70L20-44V10Z" fill="#a9f7f5"/><path d="M6-70L20-44V10H8Z" fill="#38cfe0"/><path d="M18 10L22-18L32-26L34 10Z" fill="#5ff0ee"/>`,
  `<ellipse cy="10" rx="34" ry="8" fill="#1b123855"/><circle cy="-16" r="32" fill="#c9bff5"/><path d="M8-47A32 32 0 0 1 8 15Q30-16 8-47Z" fill="#9a8ce0"/><circle cx="-12" cy="-24" r="8" fill="#9a8ce0"/><circle cx="10" cy="-6" r="6" fill="#7d6dcc"/><circle cx="-10" cy="1" r="5" fill="#9a8ce0"/>`,
  `<ellipse cy="10" rx="26" ry="7" fill="#1b123855"/><path d="M-20 10L-8-34H8L20 10" stroke="#cfd6ee" stroke-width="6" fill="none"/><path d="M-30-54A32 26 0 0 0 30-30Z" fill="#eef1fb"/><path d="M0-42L16-66" stroke="#cfd6ee" stroke-width="5"/><circle cx="18" cy="-69" r="7" fill="#f0343c"/>`]}
];
const BATTERY='<ellipse cy="14" rx="18" ry="6" fill="#1b123833"/><g class="bob"><rect x="-7" y="-42" width="14" height="9" rx="3" fill="#cfd6ee"/><rect x="-17" y="-35" width="34" height="44" rx="9" fill="#1fae68"/><path d="M6-35H8Q17-35 17-26V0Q17 9 8 9H3Q12-12 6-35Z" fill="#12814a"/><path d="M4-29L-9-10H-1L-4 4L9-15H1Z" fill="#ffe27a"/></g>';
const GOAL='<ellipse cy="10" rx="40" ry="18" fill="#ffffff8c"/><ellipse cy="10" rx="28" ry="12" fill="#ffd23f"/><g class="bob"><path d="M0-66l12 25 28 4-20 19 5 28-25-13-25 13 5-28-20-19 28-4z" fill="#ffd23f" stroke="#e08a00" stroke-width="5" stroke-linejoin="round"/><path d="M0-66l12 25 28 4-20 19 5 28-25-13Z" fill="#ffb01f"/><circle cx="-8" cy="-27" r="4" fill="#1b1238"/><circle cx="8" cy="-27" r="4" fill="#1b1238"/><path d="M-7-17q7 7 14 0" stroke="#1b1238" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>';
const GX=[0,1,0,-1],GY=[-1,0,1,0];
function World(el,p,look){
 const L=LOOK[look],W=100,H=100,gap=390,px=x=>x*W+50,py=y=>y*H+50;let x,y,d,got,spin,dead=0;
 const put=(a,b,t,c='',more='')=>`<g transform="translate(${px(a)} ${py(b)})" class="${c}" ${more}>${t}</g>`,cells=[...Array(p.h)].map((_,b)=>[...Array(p.w)].map((_,a)=>[a,b]));
 const far=look===4?Array.from({length:46},(_,i)=>`<circle cx="${(i*397)%1000}" cy="${(i*263)%1000}" r="${1.5+i%3}" fill="#fff" opacity="${.35+i%4*.15}"/>`).join('')+'<circle cx="860" cy="130" r="80" fill="#ff8fb7"/><path d="M900 61A80 80 0 0 1 880 207Q960 140 900 61Z" fill="#d95f92"/><ellipse cx="860" cy="134" rx="130" ry="22" fill="none" stroke="#ffd23f" stroke-width="11" transform="rotate(-16 860 134)"/>':Array.from({length:12},(_,i)=>`<path d="M${(i*271)%960} ${(i*173+60)%980}q22-16 44 0t44 0" stroke="#fff" stroke-width="7" opacity=".38" fill="none" stroke-linecap="round"/>`).join('');
 el.querySelectorAll('.far,.island').forEach(n=>n.remove());el.style.background=`linear-gradient(${L.sky[0]},${L.sky[1]})`;
 el.insertAdjacentHTML('afterbegin',`<svg class="far" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${far}</svg><svg class="island" viewBox="-24 -70 ${p.w*W+48} ${p.h*H+142}" role="img" aria-label="An island with ${p.w} by ${p.h} squares">
  <rect x="-16" y="22" width="${p.w*W+32}" height="${p.h*H+34}" rx="40" fill="${L.foam}"/><rect x="-6" y="-6" width="${p.w*W+12}" height="${p.h*H+38}" rx="26" fill="${L.side}"/><rect x="-6" y="-6" width="${p.w*W+12}" height="${p.h*H+12}" rx="26" fill="${L.top[1]}"/>
  ${cells.flat().map(([a,b])=>`<rect x="${a*W+3}" y="${b*H+3}" width="94" height="${H-6}" rx="16" fill="${L.top[(a+b)%2]}"/><rect x="${a*W+3}" y="${b*H+3}" width="94" height="${H-6}" rx="16" fill="none" stroke="#ffffff59" stroke-width="3"/>`).join('')}
  <g class="trail"></g><g class="nose"><path d="M-19-47L0-68L19-47Q0-57-19-47Z" fill="#ffd23f" stroke="#1b1238" stroke-width="5" stroke-linejoin="round"/></g>
  ${cells.map((r,b)=>`<g data-row="${b}">${r.map(([a])=>{const k=a+','+b;return p.x.includes(k)?put(a,b+.16,`<g transform="scale(.95)">${L.props[(a*7+b*5+a*b)%3]}</g>`):p.e.includes(k)?put(a,b,BATTERY,'cell',`data-e="${k}"`):a===p.g[0]&&b===p.g[1]?put(a,b,GOAL,'goal'):''}).join('')}</g>`).join('')}<g class="who"><g transform="translate(0 6) scale(.93)">${ROBOT}</g></g></svg>`);
 const svg=$('.island',el),who=$('.who',svg),nose=$('.nose',svg),trail=$('.trail',svg),T=(a,b)=>`translate(${px(a)}px,${py(b)}px)`,easy=on=>{nose.style.transition=on&&!ichu.calm?'transform .28s ease-in-out':'none'};
 const row=n=>$(`[data-row="${n}"]`,svg).append(who),face=()=>{who.dataset.d=d;nose.style.transform=`${T(x,y)} rotate(${spin*90}deg)`};
 const lit=()=>$('.goal',svg).classList.toggle('off',got.size<p.e.length),ok=(a,b)=>a>=0&&b>=0&&a<p.w&&b<p.h&&!p.x.includes(a+','+b);
 const hop=()=>{if(!ichu.calm)$('.hop',who).animate([{transform:'none'},{transform:'translateY(-9px)'},{transform:'none'}],{duration:gap*.82,easing:'ease-in-out'})};
 const api={
  get home(){return x===p.g[0]&&y===p.g[1]},get left(){return p.e.length-got.size},onget(){},
  wall:()=>!ok(x+GX[d],y+GY[d]),
  reset(){dead++;[x,y,d]=p.s;spin=d;got=new Set;who.getAnimations().forEach(a=>a.cancel());who.style.transform=T(x,y);easy(false);face();row(y);trail.innerHTML='';$$('.cell',svg).forEach(c=>c.classList.remove('got'));lit();api.onget()},
  async fwd(){
   easy(true);const a=x+GX[d],b=y+GY[d],me=dead;who.classList.add('walk');clearTimeout(who.rest);who.rest=setTimeout(()=>who.classList.remove('walk'),gap+90);
   if(!ok(a,b)){ichu.sound('wrong');if(!ichu.calm)who.animate([{translate:'0 0'},{translate:`${GX[d]*24}px ${GY[d]*20}px`},{translate:'0 0'},{translate:'-6px 0'},{translate:'6px 0'},{translate:'0 0'}],{duration:420});await wait(gap);return false}
   trail.insertAdjacentHTML('beforeend',`<ellipse cx="${px(x)}" cy="${py(y)+8}" rx="11" ry="8" fill="#1b1238" opacity=".2"/>`);
   const from=T(x,y);row(Math.max(y,b));x=a;y=b;who.style.transform=T(x,y);if(!ichu.calm)who.animate([{transform:from},{transform:T(x,y)}],{duration:gap*.82,easing:'ease-in-out'});hop();face();ichu.sound('tap');await wait(gap);if(me!==dead)return false;row(y);
   const k=x+','+y,c=$(`[data-e="${k}"]`,svg);if(c&&!got.has(k)){got.add(k);c.classList.add('got');ichu.sound(520+got.size*130);lit();api.onget();await wait(120)}
   return true},
  async turn(t){easy(true);spin+=t;d=(d+t+4)%4;face();ichu.sound(360);await wait(gap*.8);return true},
  async go(n){let t=(n-d+4)%4;if(t===3)t=-1;if(t){easy(true);spin+=t;d=n;face();await wait(gap*.35)}return api.fwd()},
  /* It turns to us, catches the star, and jumps with both arms up while paper stars fly. */
  async cheer(){
   who.classList.remove('walk');who.dataset.d=2;nose.style.opacity=0;who.classList.add('won');row(p.h-1);const star=$('.goal .bob',svg);$('.goal',svg).style.opacity=1;$('[data-row="'+(p.h-1)+'"]',svg).append($('.goal',svg));star.classList.remove('bob');
   if(ichu.calm)return;
   star.animate([{transform:'none'},{transform:'translateY(-150px) scale(1.25) rotate(200deg)',offset:.45},{transform:'translateY(-88px) scale(.95) rotate(360deg)'}],{duration:800,easing:'ease-out',fill:'forwards'});
   [523,659,784,1047].forEach((n,i)=>setTimeout(()=>ichu.sound(n),i*130));
   const C=['#f0343c','#ffd23f','#1fae68','#5cc8ff','#ff7fb0','#8a4fd0'];
   for(let i=0;i<34;i++){const n=document.createElementNS('http://www.w3.org/2000/svg','path');n.setAttribute('d',i%2?'M0-11L3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z':'M-6-9H6V9H-6Z');n.setAttribute('fill',C[i%6]);svg.append(n);const a=i/34*6.283,q=90+Math.random()*190,o=`translate(${px(x)}px,${py(y)-100}px)`;n.animate([{transform:o+' scale(.3)',opacity:1},{transform:`${o} translate(${Math.cos(a)*q}px,${Math.sin(a)*q-70}px) rotate(${q*2}deg) scale(1.3)`,opacity:1,offset:.5},{transform:`${o} translate(${Math.cos(a)*q*1.15}px,${Math.sin(a)*q+150}px) rotate(${q*5}deg)`,opacity:0}],{duration:1500,delay:420+Math.random()*250,easing:'ease-out',fill:'both'}).onfinish=()=>n.remove()}
   await wait(1500);
  }
 };
 api.reset();return api;
}
