/* The ways to say a time, how the clock looks, and the clock itself. */
const LEVELS=[['O’clock','Half past'],['O’clock','Half past','Quarter past and quarter to'],['O’clock','Half past','Quarter past and quarter to','Five-minute times']];
let my={},skills;const keep=()=>ichu.save({...skills.data,clk:my.clk,look:my.look});
function timeFor(skill){const m=skill==='O’clock'?0:skill==='Half past'?30:skill==='Five-minute times'?ichu.pick([5,10,20,25,35,40,50,55]):ichu.pick([15,45]);return ichu.int(0,11)*60+m}
/* Playing goes through all twelve places of the long hand, and through every way to say a time, before one comes again. */
const ALLMIN=[0,5,10,15,20,25,30,35,40,45,50,55],skillOf=m=>m===0?'O’clock':m===30?'Half past':m%15?'Five-minute times':'Quarter past and quarter to',bag={};
const draw1=(k,all)=>{if(!bag[k]?.length)bag[k]=ichu.shuffle(all);return bag[k].pop()};
function nextTime(last){
 const own=ichu.level==null?ALLMIN:ALLMIN.filter(m=>LEVELS[ichu.level].includes(skillOf(m)));let t;
 do{const m=ichu.goal&&Math.random()<.5?timeFor(ichu.goal)%60:draw1('min'+ichu.level,own);t=ichu.int(0,11)*60+m}while(t===last);return t;
}
/* Other times that are easy to mix up: an hour off, past and to the wrong way round, and five minutes off. */
function others(t){const m=t%60,h=t-m,all=[t+60,t-60,h+(60-m)%60,h+(60-m)%60-60,t+5,t-5,t+30].map(x=>(x+720)%720);return ichu.shuffle([...new Set(all)].filter(x=>x!==t))}
const hourOf=t=>Math.floor(((t%720)+720)%720/60)||12;
/* Every American way to say a time, in steps of 5 minutes. Each way is a list of [words, 'h' for the hour, 'm' for the minutes or '']. */
const NAMES=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],MINS={5:'oh five',10:'ten',15:'fifteen',20:'twenty',25:'twenty-five',30:'thirty',35:'thirty-five',40:'forty',45:'forty-five',50:'fifty',55:'fifty-five'};
function clockWays(t){
 const m=t%60,h=[String(hourOf(t)),'h'],n=[String(hourOf(t+60)),'h'],k=m>30?60-m:m,w=(a,b,c)=>[[a,'m'],[b,''],c];
 if(!m)return[[h,['o’clock','m']]];
 const read=[[NAMES[hourOf(t)].replace(/^./,c=>c.toUpperCase()),'h'],[MINS[m],'m']];
 if(m===30)return[read,w('Half','past',h),w('30 minutes','past',h)];
 const[a,b,c]=m<30?['past','after',h]:['to','till',n];
 return k===15?[read,w('Quarter',a,c),w('Quarter',b,c),w('15',a,c),w('15',b,c)]:[read,w(String(k),a,c),w(String(k),b,c),w(`${k} minutes`,a,c)];
}
const wayText=w=>w.map(p=>p[0]).join(' ');
const CLOCK_PARTS=[['bg','Around'],['rim','Rim'],['ring','Ring'],['dial','Face'],['nums','Numbers'],['one','One number'],['mins','Minutes'],['hub','Middle'],['hh','Hour hand'],['mh','Minute hand'],['past','Past'],['to','To']];
const look1=(n,s)=>{const c=s.split(' ').map(x=>'#'+x);return{n,c:Object.fromEntries(['bg','rim','ring','dial','nums','mins','hh','mh','hub','past','to'].map((k,i)=>[k,c[i]]))}};
const LOOKS={
 light:[look1('Classic','f5821f ffffff dfe9ff fbf9ff 1b1238 1c5fe0 f0343c 1c5fe0 1b1238 1c5fe0 f5821f'),look1('Candy','ff7fb0 ffffff ffd9ea fff7fb 5b1a4a b81d6e 8a4fd0 e0357f 5b1a4a e0357f 8a4fd0'),look1('Ocean','1f9fd0 0b4f7a c9f0f7 f4fdff 0b3a5c 0a7488 f26a2b 0a7fa8 0b3a5c 0a9fc0 f5a21f'),look1('Garden','4fb562 1f6b3a dcf5c9 fbfff2 1d4a2a 2c7a35 e0432a 1f8a4c 1d4a2a 3fb96b f0a81b'),look1('Sunny','f0a500 ff8a3d fff0b8 fffdf2 4a2a12 a3540a d8342c 0a7c86 4a2a12 0a9fa8 e8632b')],
 dark:[look1('Night','2a2160 3b3176 231a52 140f33 ffffff 8fb4ff ff5a61 5b93ff ffffff 5b93ff ffa04a'),look1('Space','0e1030 6d5cff 1b1d4a 0b0c24 ffe27a a99cff ffd23f 8f7bff ffffff 8f7bff ff8fb7'),look1('Neon','15151d 1de9b6 1a1a22 0c0c12 39ffb0 ff5fd2 ff3fb4 22e5ff ffffff 22e5ff ffe14a'),look1('Deep sea','06303f 0aa5b5 0a3b4a 052430 c9fbff 5ff0ee ff9a5a 5ff0ee ffffff 1fc0c8 ff9a5a'),look1('Lava','3a0d12 ff6a2b 3a1216 1d070a ffd9b8 ff9a5a ffd23f ff5a3d ffffff ff5a3d ffd23f')]
};
const TINTS=['#ffffff','#b9aedd','#1b1238','#f0343c','#f5821f','#ffd23f','#8bd450','#15915c','#0aa5b5','#5cc8ff','#1c5fe0','#34276a','#8a4fd0','#e0357f','#ff9cc4','#a0623a'];

const isHex=c=>/^#[0-9a-f]{6}$/.test(c),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hex=v=>'#'+v.map(x=>Math.round(Math.min(255,Math.max(0,x))).toString(16).padStart(2,'0')).join('');
const blend=(a,b,k)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>v+(y[i]-v)*k))};
const lum=c=>{const[r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},apart=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)};
const INK='#1b1238',inkOn=c=>apart('#ffffff',c)>=3||apart('#ffffff',c)>apart(INK,c)?'#ffffff':INK;
/* The same color, only as much darker or lighter as it must be to be read on bg. */
function readable(c,bg,least=4.5){const to=apart('#ffffff',bg)>apart('#000000',bg)?'#ffffff':'#000000';for(let k=0;k<=1;k+=.05){const x=blend(c,to,k);if(apart(x,bg)>=least)return x}return to}
function hsl(c){const[r,g,b]=rgb(c).map(v=>v/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,h=!d?0:hi===r?((g-b)/d+6)%6:hi===g?(b-r)/d+2:(r-g)/d+4;return[Math.round(h*60),Math.round((hi+lo)*50)]}
function fromHsl(h,l){l/=100;const a=.88*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))};return hex([f(0),f(8),f(4)])}

/* my.look = {dark, light:{parts}, night:{parts}, hideMins, hideShade}. In the parts, n1 to n12 are single numbers. */
const lookNow=()=>{const l=my.look??={},k=l.dark?'night':'light',was=l[k]&&typeof l[k]==='object'?l[k]:{},base=LOOKS[l.dark?'dark':'light'][0].c,c={...base};for(const[p,v]of Object.entries(was))if((p in base||/^n([1-9]|1[0-2])$/.test(p))&&isHex(v))c[p]=v;return c};
const setLook=c=>{my.look[my.look.dark?'night':'light']=c;keep()};
let onePart='nums',oneNum=12,looking=false;

function paintClock(arena,face){
 const c=lookNow(),dark=!!my.look.dark,panel=dark?'#1c1540':'#fffdfa',v={};
 for(const k in c)v['--'+k]=c[k];
 Object.assign(v,{'--onhh':inkOn(c.hh),'--onmh':inkOn(c.mh),'--ohh':inkOn(c.hh),'--omh':inkOn(c.mh),'--hole':inkOn(c.hub),'--wpast':readable(c.past,c.dial),'--wto':readable(c.to,c.dial),'--th':readable(c.hh,panel),'--tpast':readable(c.past,panel),'--tto':readable(c.to,panel)});
 for(const k in v)arena.style.setProperty(k,v[k]);
 arena.classList.toggle('dark5',dark);face.classList.toggle('nomins',!!my.look.hideMins);face.classList.toggle('noshade',!!my.look.hideShade);
 /* A number that would disappear into its background gets an outline. */
 const mark=(g,t,bg)=>{g.style.setProperty('--t',t);g.style.setProperty('--line',apart(t,bg)<2.6?inkOn(bg):'transparent')};
 face.querySelectorAll('.hour').forEach(g=>mark(g,c['n'+g.dataset.hour]||c.nums,c.dial));face.querySelectorAll('[data-min]').forEach(g=>mark(g,c.mins,c.ring));
 let b=c.bg;while(apart(b,'#ffffff')<2)b=blend(b,'#000000',.06);ichu.colors(b,blend(b,'#000000',.24));
}
/* The settings next to the clock. show(t) sets the hands, so the part being colored can be seen. */
function clockColors(box,arena,face,show){
 const now=()=>{const c=lookNow();return onePart==='one'?c['n'+oneNum]||c.nums:c[onePart]};
 const name=k=>k==='one'?`Number ${oneNum}`:CLOCK_PARTS.find(p=>p[0]===k)[1];
 const dot=(k,c)=>k==='one'?c['n'+oneNum]||c.nums:c[k];
 const draw=()=>{
  const c=lookNow(),set=LOOKS[my.look.dark?'dark':'light'],v=now(),[h,l]=hsl(v),same=x=>Object.keys(x).every(k=>c[k]===x[k])&&!Object.keys(c).some(k=>/^n\d/.test(k));
  box.innerHTML=`<div class="row5"><div class="seg" role="group" aria-label="Light or dark"><button data-dark="0" aria-pressed="${!my.look.dark}">Light</button><button data-dark="1" aria-pressed="${!!my.look.dark}">Dark</button></div><button class="tog5" data-hide="hideMins" aria-pressed="${!my.look.hideMins}">Minutes</button><button class="tog5" data-hide="hideShade" aria-pressed="${!my.look.hideShade}">Shading</button></div>
  <div class="looks">${set.map((x,i)=>`<button data-look="${i}" aria-label="${x.n}" aria-pressed="${same(x.c)}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${x.c.rim}"/><circle cx="24" cy="24" r="20.500" fill="${x.c.ring}"/><circle cx="24" cy="24" r="15" fill="${x.c.dial}"/><path d="M24 24V11" stroke="${x.c.mh}" stroke-width="4" stroke-linecap="round"/><path d="M24 24l7 5" stroke="${x.c.hh}" stroke-width="5" stroke-linecap="round"/></svg><span>${x.n}</span></button>`).join('')}</div>
  <p class="tip5">Tap a part here or on the clock. Then pick its color.</p>
  <div class="parts5">${CLOCK_PARTS.map(([k])=>`<button data-part1="${k}" aria-pressed="${k===onePart}"><i style="background:${dot(k,c)}"></i>${name(k)}</button>`).join('')}</div>
  <div class="tints5">${TINTS.map(x=>`<button data-tint="${x}" style="background:${x}" aria-label="Color ${x}" aria-pressed="${x===v}"></button>`).join('')}</div>
  <label class="slide5">Color<input type="range" data-s="h" min="0" max="359" value="${h}" aria-label="Color"></label><label class="slide5">Light<input type="range" data-s="l" min="6" max="96" value="${l}" aria-label="Light or dark"></label>`;
  tracks(h);
 };
 const tracks=h=>{const l=box.querySelector('[data-s=l]');if(l)l.style.setProperty('--track',`linear-gradient(90deg,${[8,30,50,70,94].map(x=>fromHsl(h,x)).join()})`)};
 const put=v=>{const c=lookNow();if(onePart==='one')c['n'+oneNum]=v;else{c[onePart]=v;if(onePart==='nums')for(const k in c)if(/^n\d/.test(k))delete c[k]}setLook(c);paintClock(arena,face)};
 const select=k=>{if(/^n\d/.test(k)){oneNum=+k.slice(1);k='one'}onePart=k;if(k==='past')show(140);if(k==='to')show(640);ichu.sound('tap');draw()};
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.dark){my.look.dark=d.dark==='1';keep();paintClock(arena,face);draw()}
  else if(d.hide){my.look[d.hide]=!my.look[d.hide];keep();paintClock(arena,face);draw()}
  else if(d.look){setLook({...LOOKS[my.look.dark?'dark':'light'][d.look].c});paintClock(arena,face);draw()}
  else if(d.part1)return select(d.part1);
  else if(d.tint){put(d.tint);draw()}
  const s=Object.entries(d)[0];box.querySelector(`[data-${s[0]}="${s[1]}"]`)?.focus({preventScroll:true});
 };
 box.oninput=e=>{const h=+box.querySelector('[data-s=h]').value,l=+box.querySelector('[data-s=l]').value;put(fromHsl(h,l));tracks(h);box.querySelector(`[data-part1="${onePart}"] i`).style.background=now();box.querySelector('.tints5 [aria-pressed=true]')?.setAttribute('aria-pressed','false');box.querySelector('.looks [aria-pressed=true]')?.setAttribute('aria-pressed','false')};
 face.onclick=e=>{const p=e.target.closest('[data-part]');if(p)select(p.dataset.part==='shade'?(face.classList.contains('to')?'to':'past'):p.dataset.part)};
 draw();
}
function clock(last){
  const learn=looking||(my.clk??='learn')==='learn';
  const goalT=nextTime(last),skill=skillOf(goalT%60);
  const goalWays=clockWays(goalT),goalWay=goalWays[draw1('way'+goalT%60,goalWays.map((_,i)=>i))],words=wayText(goalWay),snap=5,game=learn?'':draw1('game',['set','set','digits','words','words']),say2=t=>`${Math.floor(t/60)||12}:${String(t%60).padStart(2,'0')}`;
  let t=looking?140:learn?315:game!=='set'?goalT:goalT===60?240:60,peek=false,done=false,hand=null,wrong='',spin=t;const spots12=r=>Array.from({length:12},(_,i)=>[160+r*Math.sin(i*Math.PI/6),160-r*Math.cos(i*Math.PI/6)].map(v=>+v.toFixed(2)));
  const low=w=>w.replace(/^[A-Z]/,c=>c.toLowerCase()),two=t=>`<span class="h">${Math.floor(t/60)||12}</span>:<span class="m">${String(t%60).padStart(2,'0')}</span>`;
  const tint=w=>w.map(([x,k])=>k?`<b class="${k}">${esc(x)}</b>`:esc(x)).join(' ');
  const rows=(l,t)=>`<div class="ways${t%60>30?' to':''}">${l.map(w=>`<button data-say="${esc(wayText(w))}"><span>${tint(w)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg></button>`).join('')}</div>`;
  const JUMP=[[0,'o’clock'],[15,'quarter past'],[30,'half past'],[45,'quarter to']];
  const tabs=`<div class="seg clk" role="group" aria-label="Clock"><button data-clk="learn" aria-pressed="${learn&&!looking}">Learn</button><button data-clk="play" aria-pressed="${!learn}">Play</button></div>`;
  const way=w=>goalT%60?w[goalWays.indexOf(goalWay)]??w[0]:w[0],picks=game==='words'||game==='digits'?ichu.shuffle([goalT,...others(goalT).filter(x=>game==='digits'||clockWays(x).length===goalWays.length).slice(0,2)]):[];
  ichu.say(looking?'':learn?'Turn the hands. Tap a line to hear it.':game==='set'?`Set the clock to ${low(words)}`:'What time is it?');
  stage.innerHTML=`<div class="arena side"><svg class="face" viewBox="0 0 320 320" role="slider" tabindex="0" aria-label="Clock hands. Arrow keys move the time." aria-valuenow="0">
   <circle data-part="rim" cx="160" cy="160" r="158" fill="var(--rim)"/><circle data-part="ring" cx="160" cy="160" r="150" fill="var(--ring)"/><circle data-part="dial" cx="160" cy="160" r="124" fill="var(--dial)"/><path id="gone" data-part="shade"/><text id="side5" dy=".35em"></text>
   ${Array.from({length:60},(_,i)=>i%5?`<circle cx="160" cy="23" r="1.700" class="tick" transform="rotate(${i*6} 160 160)"/>`:'').join('')}
   ${spots12(138).map(([x,y],i)=>`<g class="mark" data-part="mins" data-min="${i*5}"><circle cx="${x}" cy="${y}" r="12.500"/><text x="${x}" y="${y}" dy=".36em" font-size="12.500">${String(i*5).padStart(2,'0')}</text></g>`).join('')}
   <g class="shade"><g id="mh" data-part="mh"><path d="M154.500 43a5.500 5.500 0 0 1 11 0L168 178a8 8 0 0 1-16 0Z"/></g></g>
   <g class="shade"><g id="hh" data-part="hh"><path d="M152 86a8 8 0 0 1 16 0L171 178a11 11 0 0 1-22 0Z"/></g></g><circle cx="160" cy="160" r="13" data-part="hub" fill="var(--hub)"/><circle cx="160" cy="160" r="4.500" fill="var(--hole)" pointer-events="none"/>
   ${spots12(103).map(([x,y],i)=>`<g class="mark hour" data-part="n${i||12}" data-hour="${i||12}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y}" dy=".36em" font-size="25">${i||12}</text></g>`).join('')}</svg>
   <div class="pane told">${looking?'<div class="set5"><h4>Clock settings</h4><button class="get done5">Done</button></div><div id="colors5"></div>':tabs+(learn?`<div class="big5" id="mine"></div><p id="why5"></p><div id="ways5"></div><div class="jump">${JUMP.map(([m,n])=>`<button data-min1="${m}">${n}</button>`).join('')}</div>`:game!=='set'?`<p>Look at the clock</p><h3>What time is it?</h3><div class="picks">${picks.map(x=>`<button data-t="${x}"${x%60>30?' class="to"':''}>${game==='digits'?two(x):tint(way(clockWays(x)))}</button>`).join('')}</div>`:`<p>Set the clock to</p><h3${goalT%60>30?' class="to"':''}>${tint(goalWay)}</h3><div class="pair"><button class="peek"><small>Need help?</small><b>Show me</b></button><span><small>Your clock</small><b id="mine"></b></span></div><button class="get check">Check</button>`)}</div></div>`;
  const gap=(a,b)=>Math.abs((a-b+540)%360-180),c=stage.querySelector('.face'),draw=()=>{
   const more=t%60>30;let d=(t-spin%720+1080)%720-360;if(d<-360)d+=720;spin+=d;$('#mh').style.transform=`rotate(${spin*6}deg)`;$('#hh').style.transform=`rotate(${spin/2}deg)`; /* never the long way round */
   const m=t%60,a=m*Math.PI/30;$('#gone').setAttribute('d',m?`M160 160V36A124 124 0 0 ${more?0:1} ${160+124*Math.sin(a)} ${160-124*Math.cos(a)}Z`:'');c.classList.toggle('to',more);
   const far=x=>Math.min(gap(x,m*6),gap(x,t/2)),q=[40,65,90,115,140].map(x=>more?360-x:x).sort((x,y)=>far(y)-far(x))[0]*Math.PI/180,s5=$('#side5'); /* the word goes where no hand covers it */
   s5.textContent=m?more?'to':'past':'';s5.setAttribute('x',160+62*Math.sin(q));s5.setAttribute('y',160-62*Math.cos(q));
   c.querySelectorAll('.mark').forEach(g=>g.classList.toggle('on',g.dataset.min?+g.dataset.min===m:+g.dataset.hour===(Math.floor(t/60)||12)));c.querySelectorAll('.hour').forEach(g=>g.classList.toggle('over',g.dataset.hour%12*5===m));c.querySelectorAll('.hour').forEach(g=>g.classList.toggle('next',more&&+g.dataset.hour===(Math.floor(t/60)+1)%12||more&&+g.dataset.hour===12&&Math.floor(t/60)===11));
   c.setAttribute('aria-valuenow',t);c.setAttribute('aria-valuetext',game&&game!=='set'?'What time is it?':say2(t));if(looking)return;if(game&&game!=='set')return;$('#mine').innerHTML=two(t);if(!learn)return;
   const h=Math.floor(t/60)||12,n=h%12+1;$('#mine').classList.toggle('to',more);$('#ways5').innerHTML=rows(clockWays(t),t);
   $('#why5').textContent=!m?'The long hand points straight up.':m===30?`The long hand went halfway around. It is 30 minutes past ${h}.`:more?`${60-m} more minutes until ${n}.`:`The long hand went ${m} minutes past the 12. It is ${m} minutes past ${h}.`;
  };
  const speak=()=>{const w=clockWays(t);ichu.say(wayText(w[1]||w[0]))};
  stage.onclick=e=>{
   const b=e.target.closest('[data-clk],[data-say],[data-min1],.peek,.onward,.done5');if(!b)return;const d=b.dataset;
   if(b.matches('.done5'))return flip();
   if(d.clk){if(d.clk!==my.clk){my.clk=d.clk;keep();clock()}}
   else if(d.say){stage.querySelectorAll('.ways .now').forEach(x=>x.classList.remove('now'));b.classList.add('now');ichu.say(d.say)}
   else if(d.min1){t=t-t%60+ +d.min1;draw();speak()}
   else if(b.matches('.peek')){peek=true;b.querySelector('small').textContent='Make it';b.querySelector('b').innerHTML=two(goalT)}
   else clock(goalT);
  };
  const arena=stage.querySelector('.arena');paintClock(arena,c);
  if(looking)clockColors($('#colors5'),arena,c,x=>{t=x;draw()});
  const box=$('#mine')?.parentNode,right=()=>{
    done=true;const ok=!wrong&&!peek;skills.done(ok);keep();ichu.answer({skill,ok,question:game==='words'?`The clock shows ${say2(goalT)}`:game==='digits'?'Reading the clock':words,given:wrong,right:game==='words'?words:say2(goalT),again:game==='set'&&!!wrong,other:say2((goalT+60)%720)});const rest=goalWays.filter(w=>wayText(w)!==words),p=stage.querySelector('.told');ichu.star();
    p.innerHTML=`<p>Yes! It is</p><h3${goalT%60>30?' class="to"':''}>${tint(goalWay)}</h3>${rest.length?`<p>You can also say</p>${rows(rest,goalT)}`:`<div class="big5">${two(goalT)}</div>`}<button class="get check onward">Next</button>`;
    ichu.say(rest.length?`Yes! ${words}. You can also say ${low(wayText(rest[0]))}.`:`Yes! ${words}.`);p.querySelector('.onward').focus({preventScroll:true});
  };
  if(!learn&&game!=='set')for(const b of stage.querySelectorAll('.picks button'))b.onclick=()=>{if(done)return;const x=+b.dataset.t;if(x===goalT)return right();wrong||=game==='digits'?say2(x):wayText(way(clockWays(x)));b.style.opacity=.4;no(b)};
  if(!learn&&game==='set')
  stage.querySelector('.check').onclick=()=>{
   if(done)return;
   if(t===goalT)right();
   else{wrong||=say2(t);ichu.sound('wrong');box.classList.remove('no');void box.offsetWidth;box.classList.add('no')}
  };
  const at=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;return[(Math.atan2(x,-y)*180/Math.PI+360)%360,Math.hypot(x,y)/r.width*320]};
  c.onpointerdown=e=>{if(done||looking||game&&game!=='set')return;const[a,d]=at(e),gm=gap(a,t*6%360),gh=gap(a,t/2);hand=gm<22&&gh<22?d<82?'h':'m':gh<gm?'h':'m';c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!hand||done)return;const[a]=at(e),m=t%60;if(hand==='h')t=((Math.round((a*2-m)/60)*60+m)%720+720)%720;else{let d=Math.round(a/(snap*6))*snap%60-m;if(d>30)d-=60;if(d<=-30)d+=60;t=(t+d+720)%720}draw()};
  c.onpointerup=()=>{if(hand&&learn)speak();hand=null};c.onpointercancel=()=>{hand=null};
  c.onkeydown=e=>{const d={ArrowRight:snap,ArrowUp:snap,ArrowLeft:-snap,ArrowDown:-snap}[e.key];if(d&&!done&&!looking&&(!game||game==='set')){e.preventDefault();t=(t+d+720)%720;draw()}};draw();
 }
const flip=()=>{looking=!looking;clock()};
ichu.start(({saved})=>{my={clk:saved?.clk==='play'?'play':'learn',look:saved?.look&&typeof saved.look==='object'?saved.look:{}};skills=Skills(saved,LEVELS);ichu.settings(flip);clock()});
