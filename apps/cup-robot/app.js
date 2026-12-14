/* Cup Robot. The table is a line of steps. A cup is two steps wide, and the stack of cups stands at -2.
   In a goal, c is where the left side of a cup is and h how many cups are under it. Every goal can be built from the bottom up. */
const GOAL=[[[2,0]],[[2,0],[4,0]],[[3,0],[3,1]],[[2,0],[4,0],[3,1]],[[1,0],[3,0],[5,0]],[[2,0],[4,0],[2,1],[4,1]],[[2,0],[4,0],[6,0],[3,1],[5,1]],[[1,0],[3,0],[5,0],[2,1],[4,1],[3,2]]];
const HOME=-2,END=6,STEP=60,TALL=94,NEST=16,TABLE=112,COLORS=['#f0343c','#1c5fe0','#ffb01f','#8a4fd0','#15915c','#e8662a'];
const I=d=>`<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const DEFS={P:{t:'Pick up a cup',i:I('<path d="M30 88L36 50H64L70 88ZM50 40V10M34 24L50 8L66 24"/>'),c:'#0f8f58'},G:{t:'Right',i:ico('right'),c:'#1c5fe0',n:[1,8,2]},H:{t:'Left',i:ico('left'),c:'#1c5fe0',n:[1,8,1]},D:{t:'Put it down',i:I('<path d="M30 92L36 54H64L70 92ZM50 8V40M34 26L50 42L66 26"/>'),c:'#d6246a'}};
const WORDS=b=>b.k==='G'||b.k==='H'?`${b.n} ${b.n===1?'step':'steps'} ${b.k==='G'?'right':'left'}`:b.k==='P'?'Pick up a cup from the stack':DEFS[b.k].t;

/* Drawing. The table top is y 0, up is negative. A cup stands upside down; its point 0,0 is the middle of its top. */
const mid=c=>(c+1)*STEP,BODY='M-34 0H34Q38 0 39 5L49 84H-49L-39 5Q-38 0-34 0Z';
const cup=c=>`<path d="${BODY}" fill="${c}"/><path d="M14 0H34Q38 0 39 5L49 84H24Q26 36 14 0Z" fill="#1b1238" opacity=".16"/><path d="M-27 10L-35 70" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/><rect x="-54" y="80" width="108" height="14" rx="7" fill="${c}"/><rect x="-54" y="80" width="108" height="14" rx="7" fill="#fff" opacity=".34"/>`;
const place=(c,bottom,what,more='')=>`<g transform="translate(${mid(c)} ${-bottom-TALL})" ${more}>${what}</g>`;
const want=g=>{const x=g.map(p=>mid(p[0])),a=Math.min(...x)-64,w=Math.max(...x)+64-a,h=TALL*(1+Math.max(...g.map(p=>p[1])))+16;return`<svg class="want" viewBox="${a} ${8-h} ${w} ${h}" style="aspect-ratio:${w}/${h}">${g.map(([c,h],i)=>place(c,h*TALL,cup(COLORS[i]))).join('')}</svg>`};

let steps,goal,blocks,at,held,put,left,tries,won=false,last=-1,why='',rest;
function scene(){
 at=HOME;held=null;put=[];left=goal.map((_,i)=>COLORS[i]).reverse();
 const s=$('#stage').getBoundingClientRect(),shape=s.width/s.height||1,w=Math.max(660,650*shape),h=w/shape,top=TABLE-h;
 rest=top+156;
 $('#stage').innerHTML=`<svg viewBox="${180-w/2} ${top} ${w} ${h}" preserveAspectRatio="xMidYMax slice"><defs><clipPath id="below"><rect x="-200" y="${top+80}" width="400" height="2000"/></clipPath></defs>
 <path d="M-2000 0H3000V900H-2000Z" fill="#e0ab70"/><path d="M-2000 0H3000V16H-2000Z" fill="#b97f45"/>
 <path d="M${mid(HOME)} 58H${mid(END)}" stroke="#b97f45" stroke-width="6" stroke-linecap="round"/>
 ${Array.from({length:END-HOME+1},(_,i)=>`<circle class="mark1" data-at="${i+HOME}" cx="${mid(i+HOME)}" cy="58" r="22" fill="#fff"/>${i?`<text x="${mid(i+HOME)}" y="67" text-anchor="middle" font-size="26" font-weight="700" fill="#1b1238">${i}</text>`:`<path d="M${mid(HOME)-9} 69l3-20h12l3 20z" fill="#1b1238"/>`}`).join('')}
 ${goal.map(([c,h])=>place(c,h*TALL,`<path d="M-34 2H34L48 91H-48Z" fill="#ffffff8c" stroke="#7a6cab" stroke-width="4" stroke-linejoin="round" stroke-dasharray="10 8"/>`,`class="goal" data-goal="${c},${h}"`)).join('')}
 <g id="stack"></g><g id="cups"></g>
 <path d="M-2000 ${top+22}H3000" stroke="#8fa0c9" stroke-width="14"/><path d="M-2000 ${top+18}H3000" stroke="#c3cee9" stroke-width="5"/>
 <g id="bot"><g clip-path="url(#below)"><g id="claw"><path d="M0-1400V${rest-16}" stroke="#8fa0c9" stroke-width="20"/><path d="M-5-1400V${rest-16}" stroke="#c3cee9" stroke-width="6"/><g id="hold"></g>${[-1,1].map(n=>`<g class="finger" data-side="${n}" style="transform-origin:${n*34}px ${rest-10}px"><path d="M${n*34} ${rest-10}L${n*50} ${rest+8}L${n*47} ${rest+36}" fill="none" stroke="#1b1238" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}<rect x="-44" y="${rest-22}" width="88" height="22" rx="11" fill="#1b1238"/></g></g>
 <rect x="-34" y="${top+14}" width="68" height="20" rx="10" fill="#1b1238"/><g class="face"><g transform="translate(-52 ${top+14}) scale(1.04)"><rect x="14" y="26" width="72" height="56" rx="26" fill="#fff"/><path d="M64 26a26 26 0 0 1 22 26v4a26 26 0 0 1-26 26H44q30-6 30-34q0-14-10-22Z" fill="#d5dcf1"/><rect x="22" y="35" width="56" height="38" rx="18" fill="#1b1238"/><rect x="36" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><rect x="56" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><path d="M44 62q6 6 12 0" stroke="#5ff0ee" stroke-width="3.500" fill="none" stroke-linecap="round"/></g></g></g></svg>`;
 stack();side();open(true);
}
const stack=()=>{$('#stack').innerHTML=left.map((c,i)=>place(HOME,i*NEST,cup(c))).join('')};
const side=()=>{$('#bot').style.transform=`translate(${mid(at)}px,0)`;$$('.mark1').forEach(m=>m.classList.toggle('here',+m.dataset.at===at))};
/** Brings the claw to the top of a cup that stands this high, or all the way up. */
const reach=bottom=>{$('#claw').style.transform=`translate(0,${bottom==null?0:-bottom-TALL-rest}px)`};
const open=yes=>$$('.finger').forEach(f=>{f.style.transform=yes?`rotate(${-f.dataset.side*16}deg)`:''});
const under=c=>put.filter(p=>Math.abs(p[0]-c)<2).reduce((m,p)=>Math.max(m,p[1]+1),0);
const stuck=text=>{why=text;return false};
async function act(b){
 if(b.k==='P'){
  if(held)return stuck('The hand is full. Put this cup down first.');
  if(!left.length)return stuck('All the cups are used.');
  if(at!==HOME){at=HOME;side();await wait(330)}
  reach((left.length-1)*NEST);await wait(310);open(false);ichu.sound('tap');await wait(130);
  held=left.pop();stack();$('#hold').innerHTML=`<g transform="translate(0 ${rest})">${cup(held)}</g>`;reach();await wait(320);
 }else if(b.k==='D'){
  if(!held)return stuck('The hand is empty. Pick up a cup first.');
  if(at<0)return stuck('The stack is in the way. Move right first.');
  const h=under(at);if(h>2)return stuck('That tower is too tall for the robot.');
  reach(h*TALL);await wait(320);
  $('#hold').innerHTML='';$('#cups').insertAdjacentHTML('beforeend',place(at,h*TALL,cup(held)));put.push([at,h]);held=null;
  $(`[data-goal="${at},${h}"]`)?.classList.add('done');open(true);ichu.sound(300+h*90);await wait(130);reach();await wait(310);
 }else for(let i=0;i<b.n;i++){
  const n=at+(b.k==='G'?1:-1);if(n<HOME||n>END)return stuck('The robot cannot go any further that way.');
  at=n;side();await wait(300);
 }
}
const same=()=>put.length===goal.length&&goal.every(g=>put.some(p=>p+''===g+''));
function fresh(){
 const l=steps.level;goal=GOAL[l];
 if(l===GOAL.length-1&&last>=l-1){const i=last===l?ichu.pick([3,5,6]):l;goal=GOAL[i];last=i}else last=l;
 tries=0;won=false;$('#next').hidden=true;blocks.prog=l<2?[{k:'P'},{k:'G',n:goal[0][0]-HOME}]:[];scene();
 ichu.say(l?'Build this one. Tell the robot every step: pick up, move, put down.':'Put the cup on the dotted one. Pick up, move right, then put it down.');
}
async function play(){
 if(!blocks.count)return ichu.say('Tap a block first.');
 scene();why='';const ok=await blocks.run({act});
 if(!ok&&!why)return; // stopped by hand
 tries++;
 if(!ok||!same()){$$('.goal:not(.done)').forEach(g=>g.classList.add('miss'));return ichu.say(why||(held?'The robot still holds a cup. Put it down.':put.length<goal.length?'Not all the cups are there yet. What comes next?':'Look at the dotted cups. Which step is different?'))}
 $('.face').classList.add('glad');
 if(won)return ichu.sound('right');
 won=true;$('#next').hidden=false;
 ichu.answer({skill:'Writing exact steps',ok:tries===1,question:`Stack ${goal.length} ${goal.length===1?'cup':'cups'}`,given:tries===1?'':`${tries} tries`,right:'Built it'});ichu.star();
 const l=steps.level;steps.done(tries<=2);if(steps.level===l&&l<GOAL.length-1)steps=Ladder({level:l+1},GOAL.length);ichu.save(steps.data);
 ichu.say('You built it! Do it with real cups now, or go to the next one.');
}
/** A grown-up is the robot: one card for each step. */
function real(){
 const l=blocks.prog,el=$('#real');if(!l.length)return ichu.say('Make a program first.');
 let i=-1;el.hidden=false;
 const show=()=>{
  const b=l[i],over=i>=l.length;
  el.innerHTML=`<button class="button" data-x>Close</button><div class="big pop">${b?`<span class="sign" style="background:${DEFS[b.k].c}">${DEFS[b.k].i}</span><b>${WORDS(b)}</b><span>${i+1} of ${l.length}</span>`:over?`${want(goal)}<b>Did it work?</b>`:`${want(goal)}<p>A grown-up is the robot now. Put ${goal.length} ${goal.length===1?'cup':'cups'} in a stack. One step is half a cup wide. Do only what the card says!</p>`}</div><button class="button" data-n>${over?'We did it!':i<0?'Start':'Next'}</button>`;
  ichu.say(b?WORDS(b):over?'Did it work? Look at your cups.':'A grown-up is the robot now. Do only what the card says!');
  $('[data-x]',el).onclick=()=>{el.hidden=true};
  $('[data-n]',el).onclick=()=>{if(over){el.hidden=true;return ichu.star()}i++;show()};
 };show();
}
ichu.start(({saved})=>{
 steps=Ladder(saved,GOAL.length);goal=GOAL[steps.level];
 blocks=Blocks($('#code'),{defs:DEFS,palette:['P','H','G','D'],max:26,onrun:play,onchange(){if(blocks&&!blocks.running)scene()}});
 $('#be').onclick=()=>{if(!blocks.running)real()};$('#next').onclick=()=>{if(!blocks.running)fresh()};
 new ResizeObserver(()=>{if(!blocks.running&&!put.length)scene()}).observe($('#stage'));
 fresh();
});
