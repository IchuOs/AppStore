/* The screens: the map, a lesson, and My programs. */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],main=$('main');
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),wait=ms=>new Promise(r=>setTimeout(r,ms)),pic=n=>`<img src="/kit/6/pictures/${n}.svg" alt="${n}" draggable="false">`;
const I={play:'<path d="M8 5l11 7-11 7Z" fill="currentColor"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor"/>',next:'<path d="M9 5l7 7-7 7"/>',back:'<path d="M15 5l-7 7 7 7"/>',say:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>',erase:'<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5"/>',map:'<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2ZM9 4v14M15 6v14"/>',plus:'<path d="M12 5v14M5 12h14"/>',bin:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7"/>',keys:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',enter:'<path d="M19 6v6a2 2 0 0 1-2 2H6M10 10l-4 4 4 4"/>',tab:'<path d="M4 7v10M8 12h12M15 7l5 5-5 5"/>'};
const isNo=g=>/^\d+$/.test(g||'');
const ico=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

/* ---- Monty ---- */
const monty=(mood='happy')=>`<svg class="monty ${mood}" viewBox="0 0 220 240" aria-hidden="true">
 <ellipse cx="112" cy="222" rx="96" ry="12" fill="#12204f" opacity=".16"/>
 <path d="M186 198q26-4 24-30" fill="none" stroke="#ffd23f" stroke-width="17" stroke-linecap="round"/>
 <rect x="18" y="176" width="184" height="44" rx="22" fill="#2f6fd6"/><path d="M110 176h70a22 22 0 0 1 0 44h-70q50-8 50-22t-50-22Z" fill="#1f52b0"/>
 <rect x="34" y="146" width="152" height="40" rx="20" fill="#ffd23f"/><path d="M110 146h56a20 20 0 0 1 0 40h-56q42-8 42-20t-42-20Z" fill="#f2b21b"/>
 <rect x="52" y="118" width="116" height="38" rx="19" fill="#3f86f0"/><path d="M110 118h39a19 19 0 0 1 0 38h-39q32-7 32-19t-32-19Z" fill="#2863c8"/>
 <g class="m-head"><path d="M110 128V88" stroke="#3f86f0" stroke-width="42" stroke-linecap="round"/><path d="M104 128V96" stroke="#ffe27a" stroke-width="15" stroke-linecap="round"/>
 <rect x="46" y="16" width="128" height="92" rx="46" fill="#4c93fb"/><path d="M122 16h6a46 46 0 0 1 0 92h-34q62-8 62-48t-34-44Z" fill="#2f6fd6"/><path d="M92 22q18-8 36 0l-18 14Z" fill="#ffd23f"/>
 <g class="m-tongue"><path d="M110 90v18M110 108l-7 9M110 108l7 9" fill="none" stroke="#f0343c" stroke-width="5" stroke-linecap="round"/></g>
 <g class="m-eyes"><circle cx="82" cy="56" r="17" fill="#fff"/><circle cx="138" cy="56" r="17" fill="#fff"/><circle cx="85" cy="58" r="9" fill="#1b1238"/><circle cx="135" cy="58" r="9" fill="#1b1238"/><circle cx="88" cy="54" r="3.200" fill="#fff"/><circle cx="138" cy="54" r="3.200" fill="#fff"/></g>
 <g class="m-glad" fill="none" stroke="#1b1238" stroke-width="7" stroke-linecap="round"><path d="M68 60q14-18 28 0M124 60q14-18 28 0"/></g>
 <circle cx="64" cy="80" r="8" fill="#ff8fb7" opacity=".85"/><circle cx="156" cy="80" r="8" fill="#ff8fb7" opacity=".85"/>
 <path class="m-smile" d="M92 80q18 16 36 0" fill="none" stroke="#1b1238" stroke-width="6" stroke-linecap="round"/><path class="m-talk" d="M92 78h36q-2 20-18 20t-18-20Z" fill="#7a1038"/><path class="m-sad" d="M96 88q14-12 28 0" fill="none" stroke="#1b1238" stroke-width="6" stroke-linecap="round"/></g></svg>`;
const mood=m=>$$('.monty').forEach(e=>{e.setAttribute('class',`monty ${m}`)});

/* ---- Code, in colors ---- */
const CODE=/(#.*)|("[^"]*"?|'[^']*'?)|\b(for|in|if|elif|else|while|def|return|from|import|and|or|not|True|False|None|break|continue|pass|global)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()/g;
const paint=t=>{let o='',p=0;for(const m of t.matchAll(CODE)){o+=esc(t.slice(p,m.index));const k=m[1]?'c':m[2]?'s':m[3]?'k':m[4]?'n':'f';o+=`<i class="${k}">${esc(m[0])}</i>`;p=m.index+m[0].length}return o+esc(t.slice(p))};

/* ---- The stage: what a program does, to look at ---- */
let show=null,quick=0;
const pause=ms=>wait(quick>90?8:quick>30?ms/3.5:ms);
function stage(el,code,map){
 const kind=map||/from garden/.test(code)?'garden':/from turtle|import turtle/.test(code)?'turtle':'talk';
 el.className=`stage ${kind}`;quick=0;let w,bub;
 const bubbles=()=>el.querySelector('.bubs'),scroll=()=>{const b=bubbles();if(b)b.scrollTop=1e6};
 const on=async(what,d)=>{
  quick++;
  if(what==='print'){
   const b=bubbles(),text=d.replace(/\n$/,'');if(!bub){bub=document.createElement('p');b.append(bub)}bub.textContent+=text;if(!bub.textContent.trim())bub.textContent+=' ';const said=bub.textContent;if(d.endsWith('\n'))bub=null;scroll();
   mood('talk');if(quick<14&&said.trim()&&!bub){ichu.say(said);await wait(Math.min(1700,420+said.length*62))}else{ichu.sound(420+quick%8*30);await pause(170)}mood('happy');
  }else if(what==='show'){const b=bubbles();bub=null;b.insertAdjacentHTML('beforeend',`<span class="pop1">${pic(d)}</span>`);scroll();ichu.sound('tap');if(quick<14)ichu.say(d);await pause(700)}
  else if(what==='note'){const b=bubbles(),k='CDEFGAB'.indexOf(d.k);b.insertAdjacentHTML('beforeend',`<span class="nt" style="--k:${k}">${d.k}</span>`);scroll();ichu.sound(d.hz);await wait(430*d.l)}
  else if(what==='sleep')await wait(d*1000);
  else if(what==='walk'){garden();ichu.sound(380);await pause(330)}
  else if(what==='bonk'){const h=$('.g-head',el);h?.animate?.([{translate:'0 0'},{translate:'7px 0'},{translate:'-7px 0'},{translate:'0 0'}],{duration:240});ichu.sound('tap');await pause(360)}
  else if(what==='eat'){garden(true);ichu.sound('right');await pause(420)}
  else if(what==='empty'){ichu.sound('tap');await pause(300)}
  else turtle(what,d)&&await pause(what==='turn'?150:what==='line'||what==='circle'?300:120);
 };
 /* The garden: Monty grows with every apple. */
 let trail=[];
 function garden(ate){
  const g=w.garden,last=trail[0];if(!last||last[0]!==g.x||last[1]!==g.y)trail.unshift([g.x,g.y]);trail.length=Math.min(trail.length,3+w.eaten);
  const turn={right:0,down:90,left:180,up:-90}[g.face];
  const line=trail.map(p=>p.map(v=>v*100+50).join(' ')).join('L');$('.g-body',el).innerHTML=trail.length>1?`<path d="M${line}" fill="none" stroke="#2f6fd6" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/><path d="M${line}" fill="none" stroke="#ffd23f" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 33"/>`:'';
  $('.g-head',el).style.transform=`translate(${g.x*100+50}px,${g.y*100+50}px)`;$('.g-face',el).setAttribute('transform',`rotate(${turn}) ${g.face==='left'?'scale(1 -1)':''}`);
  $$('.g-apple',el).forEach(a=>{if(!g.apples.has(a.dataset.at)&&!a.classList.contains('gone')){a.classList.add('gone')}});if(ate)$('.g-count',el).textContent=`${w.eaten} of ${w.all}`;
 }
 /* The turtle. The picture is 500 by 400 and zooms out when the drawing is bigger. */
 let box=[-250,-200,500,400];
 const wider=(x,y,m=20)=>{const[a,b,c,d]=box,l=Math.min(a,x-m),t=Math.min(b,y-m),r=Math.max(a+c,x+m),u=Math.max(b+d,y+m);if(l!==a||t!==b||r!==a+c||u!==b+d){box=[l,t,r-l,u-t];$('svg.paper',el).setAttribute('viewBox',box.join(' '))}};
 function turtle(what,d){
  const t=w.turtle,g=$('.ink',el);if(!g)return false;
  if(what==='line'){wider(d.x2,-d.y2);if(d.down)g.insertAdjacentHTML('beforeend',`<path d="M${d.x1} ${-d.y1}L${d.x2} ${-d.y2}" pathLength="1" class="draw" stroke="${d.c}" stroke-width="${d.s}"/>`)}
  if(what==='circle'){wider(d.x+d.r,-d.y+d.r);wider(d.x-d.r,-d.y-d.r);if(d.down)g.insertAdjacentHTML('beforeend',`<circle cx="${d.x}" cy="${-d.y}" r="${d.r}" pathLength="1" class="draw" stroke="${d.c}" stroke-width="${d.s}"/>`)}
  if(what==='dot'){wider(d.x,-d.y,d.r+10);g.insertAdjacentHTML('beforeend',`<circle cx="${d.x}" cy="${-d.y}" r="${d.r}" style="fill:${d.c};stroke:none"/>`)}
  if(what==='area')g.insertAdjacentHTML('beforeend',`<path d="M${d.area.map(p=>`${p[0]} ${-p[1]}`).join('L')}Z" style="fill:${d.c};stroke:none"/>`);
  const e=$('.tur',el);e.style.transform=`translate(${t.x}px,${-t.y}px) rotate(${-t.a}deg)`;e.style.display=t.seen?'':'none';$('.tur .pen',el).setAttribute('fill',t.c);if(what==='line'||what==='circle')ichu.sound(300+w.lines.length%10*25);return true;
 }
 const fresh=()=>{
  w=world(map,on,Py);bub=null;trail=[];quick=0;box=[-250,-200,500,400];const g=w.garden;
  el.innerHTML=kind==='garden'?`<svg class="plot" viewBox="-6 -6 ${g.w*100+12} ${g.h*100+12}" preserveAspectRatio="xMidYMid meet"><rect x="-6" y="-6" width="${g.w*100+12}" height="${g.h*100+12}" rx="34" fill="#7fcf8c"/>${Array.from({length:g.w*g.h},(_,i)=>{const x=i%g.w,y=i/g.w|0;return`<rect x="${x*100+4}" y="${y*100+4}" width="92" height="92" rx="22" fill="${(x+y)%2?'#a5e2a6':'#b6eab5'}"/>`}).join('')}${[...g.rocks].map(k=>{const[x,y]=k.split(',');return`<image href="/kit/6/pictures/rock.svg" x="${x*100+12}" y="${y*100+12}" width="76" height="76"/>`}).join('')}${[...g.apples].map(k=>{const[x,y]=k.split(',');return`<g class="g-apple" data-at="${k}" style="transform-origin:${x*100+50}px ${y*100+50}px"><image href="/kit/6/pictures/apple.svg" x="${x*100+17}" y="${y*100+15}" width="66" height="66"/></g>`}).join('')}<g class="g-body"></g><g class="g-head"><g class="g-face"><circle r="38" fill="#4c93fb"/><path d="M0-38a38 38 0 0 1 0 76q22-12 22-38T0-38Z" fill="#2f6fd6"/><path d="M36 0h14M50 0l9-7M50 0l9 7" stroke="#f0343c" stroke-width="4.500" fill="none" stroke-linecap="round"/><circle cx="10" cy="-17" r="11" fill="#fff"/><circle cx="10" cy="17" r="11" fill="#fff"/><circle cx="13" cy="-17" r="5.500" fill="#1b1238"/><circle cx="13" cy="17" r="5.500" fill="#1b1238"/></g></g></svg><span class="g-count">0 of ${w.all}</span><div class="bubs side"></div>`
   :kind==='turtle'?`<svg class="paper" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid meet"><g class="ink"></g><g class="tur"><path d="M-20-12q-8-10-14-4M-20 12q-8 10-14 4M8-15q4-12 12-9M8 15q4 12 12 9" stroke="#15915c" stroke-width="9" stroke-linecap="round" fill="none"/><ellipse cx="25" cy="0" rx="11" ry="9" fill="#3fb96b"/><circle cx="28" cy="-4" r="2" fill="#1b1238"/><circle cx="28" cy="4" r="2" fill="#1b1238"/><ellipse rx="23" ry="19" fill="#0f7a4b"/><path d="M-12-8L0-14 12-8V8L0 14-12 8Z" fill="#3fb96b"/><circle class="pen" r="5" fill="black"/></g></svg><div class="bubs side"></div>`
   :`<div class="sky"></div>${monty()}<div class="bubs"></div>`;
  if(kind==='garden')garden();return w;
 };
 fresh();return{fresh,get w(){return w},kind};
}

/* ---- Running a program ---- */
let live=null;
const stopRun=()=>{if(live){live.off=true;live=null}};
async function go(code,st,codeEl){
 stopRun();const me=live={off:false},w=st.fresh();let no=null,n=0;
 const mark=(l,c='at')=>{$$('.ln',codeEl).forEach(e=>e.classList.remove('at','bad'));const e=$(`.ln[data-l="${l}"]`,codeEl);e?.classList.add(c);e?.scrollIntoView({block:'nearest'})};
 try{await Py.run(code,{mods:w.mods,print:w.print,most:6000,stopped:()=>me.off,line:async l=>{n++;mark(l);const t=code.split('\n')[l-1]||'';await wait(n>90?4:n>30?50:n>12?130:/^\s*(from|import)/.test(t)?130:260)}})}
 catch(e){if(e instanceof Py.Stop)return null;if(!(e instanceof Py.Oops)){console.error(e);e=new Py.Oops('Oops','Something went wrong inside the app.',1)}no=e}
 if(me.off)return null;live=null;mark(no?no.line:0,'bad');if(no)mood('oops');return{w,no};
}

/* ---- What is kept ---- */
let keepers={done:{},mine:[],ch:0};const save=()=>ichu.save(keepers);
const doneIn=i=>keepers.done[i]?.length||0,full=i=>doneIn(i)>=CHAPTERS[i].steps.length;
let leave=()=>{};const screen=()=>{stopRun();leave();leave=()=>{};onkeydown=null};

/* ---- The map ---- */
const SPOTS={wide:[[7.5,72],[17.5,38],[28,70],[38.5,34],[49,68],[58.5,32],[68.5,68],[77.5,36],[86,72],[91.5,40]],tall:[[20,14],[52,19],[82,29],[54,38],[22,45],[44,57],[78,55],[80,73],[49,77],[20,68]]};
function map(){
 screen();ichu.colors('#4b8bff','#1b3f9c');const tall=innerHeight>innerWidth,P=SPOTS[tall?'tall':'wide'],next=CHAPTERS.findIndex((_,i)=>!full(i)),at=next<0?CHAPTERS.length-1:next;
 main.className='land';main.innerHTML=`<svg class="way" aria-hidden="true"></svg>${CHAPTERS.map((c,i)=>`<button class="node${i===at?' now':''}${full(i)?' full':''}" data-c="${i}" style="left:${P[i][0]}%;top:${P[i][1]}%;--a:${c.a};--b:${c.b};--p:${doneIn(i)/c.steps.length}"><span>${pic(c.pic)}${full(i)?`<em>${ico('ok')}</em>`:''}</span><b>${c.n}</b>${i===at?monty():''}</button>`).join('')}<button class="mine" data-mine>${pic('teddy').replace('teddy.svg','robot.svg').replace('alt="teddy"','alt=""')}<span><b>My programs</b><small>Type anything you like</small></span>${ico('next')}</button>`;
 const draw=()=>{const r=main.getBoundingClientRect(),xy=P.map(([x,y])=>[x/100*r.width,y/100*r.height]);$('.way').setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);let d=`M${xy[0]}`;xy.slice(1).forEach(([x,y],i)=>{const[a,b]=xy[i];d+=tall?`C${a+(x-a)*.6} ${b} ${x-(x-a)*.4} ${y} ${x} ${y}`:`C${(a+x)/2} ${b} ${(a+x)/2} ${y} ${x} ${y}`});$('.way').innerHTML=`<path d="${d}" class="w1"/><path d="${d}" class="w2"/>`};draw();
 const re=()=>{if((innerHeight>innerWidth)!==tall)map();else draw()};addEventListener('resize',re);leave=()=>removeEventListener('resize',re);
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;ichu.sound('tap');if('mine'in b.dataset)shelf();else{const i=+b.dataset.c;lesson(i,full(i)?0:CHAPTERS[i].steps.findIndex((_,k)=>!keepers.done[i]?.includes(k)))}};
 ichu.say(doneIn(0)?'Where do you want to go?':'Hello! Let us learn Python, the language of computers. Tap the bell.');
}

/* ---- A lesson ---- */
function lesson(ci,si){
 screen();const c=CHAPTERS[ci],s=c.steps[si],n=c.steps.length;keepers.ch=ci;ichu.colors(c.a,c.b);
 const slots=slotsOf(s),vals=slots.map(x=>s.t==='make'?x.split('|')[0]:''),sure=s.t==='see'||s.t==='make';let now=0,tries=0,wrong='',done=false,busy=false,broken=s.t==='bug'?'look':'',bagged=null;
 main.className='learn';main.innerHTML=`<div class="prog"><button class="rnd" data-x="map" aria-label="To the map">${ico('map')}</button><div class="dots">${c.steps.map((_,k)=>`<button data-go="${k}" class="${k===si?'on':''}${keepers.done[ci]?.includes(k)?' ok':''}" aria-label="Step ${k+1}"></button>`).join('')}</div></div>
  <section class="stage"></section><section class="desk"><div class="task"><p></p><button class="rnd" data-x="say" aria-label="Hear it again">${ico('say')}</button></div><div class="code" aria-label="Python code"></div><div class="tray"></div><button class="run" data-x="run">${ico('play')}<b>Play</b></button></section>`;
 const st=stage($('.stage'),s.code,s.map),codeEl=$('.code'),tray=$('.tray'),run=$('.run');
 const tell=(t,k='')=>{$('.task p').textContent=t;$('.task').className=`task ${k}`;ichu.say(t)};
 let lines=s.code.split('\n');
 const program=()=>s.t==='bug'?lines.join('\n'):fill(s,s.t==='type'?vals.map((v,k)=>v||(slots[k][0]==='?'?'':'')):vals);
 function code(){
  let k=0;const src=s.t==='bug'?lines:s.code.split('\n');
  codeEl.innerHTML=src.map((l,i)=>{
   const pad=l.match(/^ */)[0].length,body=pieces(l.slice(pad)).map(p=>{
    if(p.slot===undefined)return paint(p.text);const me=k++,v=vals[me];
    if(s.t==='make')return`<button class="sl mk${me===now?' on':''}" data-s="${me}">${esc(v)}</button>`;
    if(s.t==='type'){const goal=p.slot[0]==='?'?null:p.slot;return`<span class="sl ty${me===now&&!done?' on':''}">${goal?[...goal].map((g,j)=>`<u class="${j<v.length?'in':j===v.length&&me===now?'cur':''}">${esc(v[j]||'')}</u>`).join(''):`<u class="free">${esc(v)}<i class="car"></i></u>`}</span>`}
    return`<button class="sl tp${v?' in':''}${me===now&&!v?' on':''}" data-s="${me}" aria-label="${v?esc(v):'Empty gap'}">${v?paint(v):''}</button>`;
   }).join('');
   return`<div class="ln${l?'':' gap'}${broken&&l.trim()?' pickme':''}${broken==='fix'&&i===s.line-1?' bug':''}" data-l="${i+1}"><s>${i+1}</s>${'<tt></tt>'.repeat(pad/4)}<span>${body||'&nbsp;'}</span></div>`;
  }).join('');
 }
 const keyboard=()=>{
  const g=slots[now],free=g?.[0]==='?',digits=isNo(g),next=free||digits?'':g?.[vals[now].length];
  return`<div class="kb">${(digits?['1234567890']:['qwertyuiop','asdfghjkl','zxcvbnm']).map((r,i)=>`<div>${[...r].map(x=>`<button data-k="${x}" class="${x===next?'hint':''}">${free&&!vals[now]?x.toUpperCase():x}</button>`).join('')}${i===2||digits?`<button data-k="back" class="wd" aria-label="Erase">${ico('erase')}</button>`:''}</div>`).join('')}</div>`;
 };
 function bag(){
  const good=done;tray.hidden=false;
  if(s.t==='see'||good&&s.t!=='make')tray.innerHTML='';
  else if(s.t==='make')tray.innerHTML=`<div class="chips">${slots[now].split('|').map(v=>`<button class="chip${vals[now]===v?' on':''}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
  else if(s.t==='tap'){bagged??=ichu.shuffle([...slots,...s.bag]).map(v=>({v,used:-1}));tray.innerHTML=`<div class="chips">${bagged.map((b,i)=>`<button class="chip cd" data-b="${i}"${b.used>=0?' disabled':''}>${paint(b.v)}</button>`).join('')}</div>`}
  else if(s.t==='type')tray.innerHTML=keyboard();
  else if(s.t==='guess'){bagged??=ichu.shuffle(s.q);tray.innerHTML=`<div class="chips">${bagged.map(v=>`<button class="chip qz" data-q="${esc(v)}">${s.pics?pic(v):esc(v)}</button>`).join('')}</div>`}
  else if(s.t==='bug')tray.innerHTML=broken==='fix'?`<div class="chips">${(bagged??=ichu.shuffle(s.fix)).map(v=>`<button class="chip cd" data-f="${esc(v)}">${paint(v)}</button>`).join('')}</div>`:'';
 }
 const ready=()=>s.t==='tap'?vals.every(Boolean):s.t==='type'?slots.every((g,k)=>g[0]==='?'?vals[k].trim():isNo(g)?vals[k].length===g.length:vals[k]===g):s.t==='guess'?done:true;
 const button=()=>{run.disabled=busy?false:!ready();run.classList.toggle('stop',busy);run.classList.toggle('hid',s.t==='guess'&&!done);run.innerHTML=busy?`${ico('stop')}<b>Stop</b>`:`${ico('play')}<b>${done?'Again':'Play'}</b>`;$('.nx')?.remove();if(done&&!busy)run.insertAdjacentHTML('afterend',`<button class="nx" data-x="next"><b>${si+1<n?'Next':'Finish'}</b>${ico('next')}</button>`)};
 /* A long program gets smaller letters, so that it always fits. */
 const all=solved(s).split('\n');codeEl.style.setProperty('--fit',Math.max(.6,Math.min(1,33/Math.max(...all.map(l=>l.length)),(innerHeight>innerWidth?7.1:6.6)/all.reduce((n,l)=>n+(l?1:.5),0))).toFixed(3));
 const draw=()=>{code();bag();button()};
 const CHEER=['Yes! That is it!','Great work!','You did it!','Super!','Monty is proud of you!'];
 function win(text){
  const first=!done;done=true;broken='';if(!(keepers.done[ci]??=[]).includes(si)){keepers.done[ci].push(si);save()}$(`[data-go="${si}"]`).classList.add('ok');
  if(first&&!sure){ichu.answer({skill:c.skill,ok:tries===0,question:s.t==='guess'?`${s.say} ${s.code.split('\n').filter(l=>l&&!/import/.test(l)).join(' / ')}`:s.say,given:wrong,right:s.t==='guess'?s.q[0]:s.t==='bug'?s.fix[0]:slots.join(' ')});ichu.star()}else if(first)ichu.sound('right');
  mood('glad');tell(text||ichu.pick(CHEER),'good');draw();
 }
 const miss=(t,g)=>{if(!tries++)wrong=g||'';ichu.sound('wrong');mood('oops');tell(t,'no')};
 async function play(){
  if(busy){stopRun();busy=false;st.fresh();return button()}
  busy=true;button();$$('button',tray).forEach(b=>b.disabled=true);const r=await go(program(),st,codeEl);if(!r||!codeEl.isConnected)return;busy=false;await wait(350);if(!codeEl.isConnected)return;
  if(done){mood('glad');return button()}
  if(sure){if(r.no)tell(r.no.say,'no');else win(s.t==='make'?'Nice! Change it again, or go on.':'');return draw()}
  if(s.t==='guess'){draw();return}
  const good=world(s.map);await Py.run(solved(s),{mods:good.mods,print:good.print});
  const same1=!r.no&&(s.t==='type'&&slots.some(x=>x[0]==='?')||did(r.w,s)===did(good,s));
  if(s.t==='bug'){button();if(same1)win();else if(broken==='look')tell(r.no?`${r.no.say} Tap the line that is wrong.`:'That did not go right. Tap the line that is wrong.');else{miss('That did not fix it. Try the other one.',lines[s.line-1].trim());lines=s.code.split('\n');draw()}return}
  if(same1)return win();
  if(s.t==='type'){miss(r.no?r.no.say:s.map&&r.w.bonks?'Almost! Monty is not at the apple. Try another number.':'Not yet. Try another number.',vals.join(' '));vals.fill('');now=0;return draw()}
  miss(r.no?r.no.say:s.map?r.w.eaten?'Good start! But there is still an apple. Change the pieces and try again.':r.w.bonks?'Bonk! Monty did not get the apple. Take a piece out and try another.':'Monty is still hungry. Take a piece out and try another.':'Not yet. Take a piece out and try another one.',vals.join(' '));draw();
 }
 const key=k=>{
  if(busy||done||s.t!=='type')return;const g=slots[now],free=g[0]==='?';
  if(k==='back'){vals[now]=vals[now].slice(0,-1);ichu.sound('tap')}
  else if(free){if(vals[now].length>=10||!/^[\p{L}]$/u.test(k))return;vals[now]+=vals[now]?k.toLowerCase():k.toUpperCase();ichu.sound(440)}
  else if(isNo(g)){if(!/^\d$/.test(k))return;vals[now]=(vals[now].length>=g.length?'':vals[now])+k;ichu.sound(440);ichu.say(k)}
  else if(k.toLowerCase()===g[vals[now].length]){vals[now]+=g[vals[now].length];ichu.sound(440+vals[now].length*40);if(vals[now]===g&&now<slots.length-1)now++}
  else{ichu.sound('tap');$('.hint',tray)?.animate?.([{scale:1},{scale:1.25},{scale:1}],{duration:300});return}
  draw();if(ready()&&!free&&!isNo(g))ichu.sound('right');
 };
 main.onclick=e=>{
  const b=e.target.closest('button'),d=b?.dataset||{},l=e.target.closest('.ln');
  if(d.x==='map')return map();if(d.x==='say')return ichu.say($('.task p').textContent);if(d.go)return lesson(ci,+d.go);if(d.x==='next')return si+1<n?lesson(ci,si+1):finish(ci);if(d.x==='run')return play();
  if(busy)return;
  if(broken&&l&&l.classList.contains('pickme')){
   if(+l.dataset.l===s.line){broken='fix';ichu.sound('right');tell('Yes, that line! What should it be?');return draw()}
   l.animate?.([{translate:'0 0'},{translate:'-6px 0'},{translate:'6px 0'},{translate:'0 0'}],{duration:260});return miss('That line is fine. Look at the others.',`line ${l.dataset.l}`);
  }
  if(d.s!==undefined){const k=+d.s;if(s.t==='tap'&&vals[k]){if(done)return;const x=bagged.find(q=>q.used===k);if(x)x.used=-1;vals[k]='';now=vals.indexOf('')}else now=k;ichu.sound('tap');return draw()}
  if(d.v!==undefined){vals[now]=b.textContent;ichu.sound('tap');if(/^[\w !?]+$/.test(b.textContent))ichu.say(b.textContent);return draw()}
  if(d.b){const x=bagged[+d.b],k=vals[now]?vals.indexOf(''):now;if(k<0)return;x.used=k;vals[k]=x.v;const f=vals.indexOf('');now=f<0?k:f;ichu.sound('tap');return draw()}
  if(d.q!==undefined){if(b.disabled)return;if(d.q===s.q[0]){b.classList.add('yes');win('Right! Now watch.');return setTimeout(()=>{if(codeEl.isConnected&&!busy)play()},1100)}b.disabled=true;b.classList.add('no');return miss('Hmm, not that one. Try again.',d.q)}
  if(d.f!==undefined){const old=s.code.split('\n');old[s.line-1]=old[s.line-1].match(/^ */)[0]+d.f;lines=old;ichu.sound('tap');code();return play()}
  if(d.k)key(d.k);
 };
 onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Enter'&&!e.target.closest?.('button')){e.preventDefault();if(done&&!busy)$('.nx')?.click();else if(!run.disabled&&!run.classList.contains('hid'))play()}else if(s.t==='type'){if(e.key==='Backspace'){e.preventDefault();key('back')}else if(e.key.length===1&&e.key!==' ')key(e.key)}};
 draw();tell(s.say);
}

/* ---- The end of a chapter ---- */
function finish(ci){
 screen();const c=CHAPTERS[ci],last=ci+1>=CHAPTERS.length;main.className='fin';ichu.sound('done');
 main.innerHTML=`<section class="card1"><div class="badge" style="--a:${c.a};--b:${c.b}">${pic(c.pic)}</div><h1>${c.n}</h1><p>${c.got}</p><code>${paint(c.code)}</code><div class="two">${last?'':`<button class="run" data-n>${ico('play')}<b>Next chapter</b></button>`}<button class="nx" data-mine><b>Make my own program</b></button><button class="nx" data-m>${ico('map')}<b>Map</b></button></div></section>${monty('glad')}`;
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;if('n'in b.dataset)lesson(ci+1,0);else if('mine'in b.dataset)shelf();else map()};ichu.say(`You finished ${c.n}! ${c.got}`);
}

/* ---- My programs ---- */
function shelf(){
 screen();ichu.colors('#4b8bff','#1b3f9c');main.className='shelf';const mine=keepers.mine;
 main.innerHTML=`<div class="prog"><button class="rnd" data-x aria-label="To the map">${ico('map')}</button><h1>My programs</h1></div><div class="rows"><h2>Mine</h2><div class="gr">${mine.length<12?`<button class="cd1 new1" data-new>${ico('plus')}<b>New program</b></button>`:''}${mine.map((m,i)=>`<button class="cd1" data-m="${i}" style="--a:#7a8cff;--b:#3c3fb0"><span>${pic(m.pic||'star')}</span><b>${esc(m.n)}</b></button>`).join('')}</div><h2>Ideas to try and change</h2><div class="gr">${IDEAS.map((m,i)=>`<button class="cd1" data-i="${i}" style="--a:${CHAPTERS[i%9].a};--b:${CHAPTERS[i%9].b}"><span>${pic(m.pic)}</span><b>${m.n}</b></button>`).join('')}</div></div>`;
 main.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;ichu.sound('tap');if('x'in d)map();else if('new'in d)lab({n:`Program ${mine.length+1}`,code:'print("Hello!")\n',pic:'star'},-1);else if(d.m)lab(mine[+d.m],+d.m);else lab({...IDEAS[+d.i]},-1)};
 ichu.say('These are your programs. Make a new one, or try an idea.');
}
const SNIPS=[['print','print("‸")'],['show','show("‸")','from pictures import show'],['for','for i in range(3):\n    ‸'],['if','if ‸ == 1:\n    '],['box = 5','box = ‸5'],['" "','"‸"'],['( )','(‸)'],['forward','forward(100)\n‸','from turtle import *'],['right','right(90)\n‸','from turtle import *'],['color','color("‸red")','from turtle import *'],['circle','circle(50)\n‸','from turtle import *'],['play','play("‸C")','from music import play'],['choice','choice(["‸", ""])','from random import choice'],['def','def ‸():\n    ']];
function lab(m,at){
 screen();main.className='learn lab';let busy=false,deck='letters',up=false,keysOn=false,sure=false;
 main.innerHTML=`<div class="prog"><button class="rnd" data-x="back" aria-label="Back">${ico('back')}</button><h1>${esc(m.n)}</h1><span class="kept"></span><button class="rnd" data-x="bin" aria-label="Throw away">${ico('bin')}</button></div><section class="stage"></section><section class="desk"><div class="edit"><div class="code"></div><textarea spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" inputmode="none" aria-label="Your Python code"></textarea></div><div class="oops" hidden></div><div class="snips">${SNIPS.map(([n],i)=>`<button data-n="${i}">${paint(n)}</button>`).join('')}</div><div class="tray"></div><div class="two"><button class="rnd" data-x="keys" aria-label="Keys on the screen">${ico('keys')}</button><button class="run" data-x="run">${ico('play')}<b>Play</b></button></div></section>`;
 const ta=$('textarea'),codeEl=$('.edit .code'),st0=$('.stage'),run=$('.run');ta.value=m.code;let st=stage(st0,m.code);
 const show1=()=>{codeEl.innerHTML=ta.value.split('\n').map((l,i)=>`<div class="ln" data-l="${i+1}"><s>${i+1}</s><span>${paint(l)||'&nbsp;'}</span></div>`).join('');const p=codeEl;ta.style.height='';ta.style.height=p.scrollHeight+'px';ta.style.width=Math.max(p.scrollWidth,p.clientWidth)+'px'};
 let t;const changed=()=>{show1();$('.oops').hidden=true;clearTimeout(t);t=setTimeout(store,900)};
 const store=()=>{clearTimeout(t);const code=ta.value.slice(0,3000);if(code===m.code&&at>=0)return;if(at<0&&code===m.code)return;m={...m,code};if(at<0){if(keepers.mine.length>=12)return $('.kept').textContent='Your shelf is full';keepers.mine.push(m);at=keepers.mine.length-1}else keepers.mine[at]=m;save();$('.kept').textContent='Kept'};
 leave=()=>store();
 const put=(text,back=0)=>{ta.focus({preventScroll:true});const a=ta.selectionStart,b=ta.selectionEnd;ta.setRangeText(text,a-(a===b?back:0),b,'end');changed()};
 const inner=()=>ta.value.slice(ta.value.lastIndexOf('\n',ta.selectionStart-1)+1,ta.selectionStart);
 const enter=()=>{const l=inner(),pad=l.match(/^ */)[0]+(/:\s*$/.test(l)?'    ':'');put('\n'+pad)};
 const snip=i=>{
  const[,text,need]=SNIPS[i],pad=inner().match(/^ */)[0];let x=text.replaceAll('\n','\n'+pad);const line=/^(for|if|def|box|forward|right\(|color|circle|print|show|play)/.test(text),full1=inner().trim()&&line;if(full1)x='\n'+pad+x;
  const a=ta.selectionStart,j=x.indexOf('‸');ta.setRangeText(x.replace('‸',''),a,ta.selectionEnd,'end');let c=a+j;
  if(need&&!ta.value.includes(need)){const have=need.split(' import ')[0];if(!ta.value.includes(have+' import *')){ta.value=need+'\n'+(/^from|^import/.test(ta.value)?'':'\n')+ta.value;c+=need.length+(/^from|^import/.test(ta.value.slice(need.length+1))?1:2)}}
  ta.focus({preventScroll:true});ta.setSelectionRange(c,c);changed();
 };
 const keys=()=>{const R=deck==='letters'?['qwertyuiop','asdfghjkl','zxcvbnm']:['1234567890','"()[]{}:,.','=+-*/<>_#!?'];$('.tray').innerHTML=keysOn?`<div class="kb">${R.map((r,i)=>`<div>${i===2&&deck==='letters'?`<button class="wd${up?' lit':''}" data-k="up" aria-label="Capital letter">Aa</button>`:''}${[...r].map(x=>`<button data-k="${esc(x)}">${esc(up?x.toUpperCase():x)}</button>`).join('')}${i===2?`<button class="wd" data-k="back" aria-label="Erase">${ico('erase')}</button>`:''}</div>`).join('')}<div><button class="wd" data-k="deck">${deck==='letters'?'1 + "':'abc'}</button><button class="wd" data-k="tab" aria-label="Four spaces">${ico('tab')}</button><button class="sp" data-k=" ">space</button><button class="wd" data-k="left" aria-label="Left">${ico('back')}</button><button class="wd" data-k="rightk" aria-label="Right">${ico('next')}</button><button class="wd" data-k="enter" aria-label="New line">${ico('enter')}</button></div></div>`:'';main.classList.toggle('typing',keysOn)};
 async function play(){
  if(busy){stopRun();busy=false;st.fresh();return label()}
  $('.oops').hidden=true;store();busy=true;label();st=stage(st0,ta.value);const r=await go(ta.value,st,codeEl);if(!r||!codeEl.isConnected)return;busy=false;label();
  if(r.no){const o=$('.oops');o.innerHTML=`<b>Line ${r.no.line}</b> ${esc(r.no.say)}<small>Python calls this ${/Error$/.test(r.no.kind)?`a ${r.no.kind}`:'a little oops'}</small>`;o.hidden=false;ichu.sound('wrong');ichu.say(r.no.say)}else{ichu.sound('right');mood('glad')}
 }
 const label=()=>{run.classList.toggle('stop',busy);run.innerHTML=busy?`${ico('stop')}<b>Stop</b>`:`${ico('play')}<b>Play</b>`};
 ta.oninput=changed;ta.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.shiftKey)){e.preventDefault();play()}else if(e.key==='Enter'){e.preventDefault();enter()}else if(e.key==='Tab'){e.preventDefault();put('    ')}};
 ta.onpointerdown=e=>{if(e.pointerType==='touch'&&!keysOn){keysOn=true;keys()}};
 $('.tray').onpointerdown=$('.snips').onpointerdown=e=>e.preventDefault();$('.tray').onmousedown=$('.snips').onmousedown=e=>e.preventDefault();
 main.onclick=e=>{
  const b=e.target.closest('button'),d=b?.dataset;if(!d)return;
  if(d.x!=='bin'&&sure){sure=false;$('[data-x=bin]').classList.remove('sure')}
  if(d.x==='back')shelf();else if(d.x==='run')play();else if(d.x==='keys'){keysOn=!keysOn;keys();ta.focus({preventScroll:true})}
  else if(d.x==='bin'){if(!sure){sure=true;b.classList.add('sure');return ichu.say('Throw this program away? Tap the bin once more.')}leave=()=>{};clearTimeout(t);if(at>=0){keepers.mine.splice(at,1);save()}shelf()}
  else if(d.n!==undefined){ichu.sound('tap');snip(+d.n)}
  else if(d.k!==undefined){const k=d.k;ichu.sound('tap');if(k==='up'){up=!up;keys()}else if(k==='deck'){deck=deck==='letters'?'signs':'letters';keys()}else if(k==='back'){const l=inner();put('',/^( {4})+$/.test(l)?4:ta.selectionStart?1:0)}else if(k==='enter')enter();else if(k==='tab')put('    ');else if(k==='left'||k==='rightk'){const p=Math.max(0,Math.min(ta.value.length,ta.selectionStart+(k==='left'?-1:1)));ta.focus({preventScroll:true});ta.setSelectionRange(p,p)}else{put(up?k.toUpperCase():k);if(up){up=false;keys()}}}
 };
 keys();show1();ichu.say('This is your own program. Change it, and press play.');
}

ichu.onpause(()=>stopRun());
ichu.start(({saved})=>{if(saved?.done)keepers={...keepers,...saved,mine:Array.isArray(saved.mine)?saved.mine:[]};map()});
