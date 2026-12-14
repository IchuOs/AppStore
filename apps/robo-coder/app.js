/* Ten levels, two in each world. Two solved puzzles open the next level, and the map lets you go anywhere. */
const HOW=['Get the battery, then go to the star. Put the arrows in order.','Now there are two batteries. Get them all!','It is far! Put an arrow inside repeat, and choose how many times.','Use two repeats, one after the other.','Find the steps that come again and again. Put them inside repeat.','Some steps come again, and then the way is straight. Use two repeats.','Now I turn on the spot. Forward walks the way I look.','Repeat forward, turn, and repeat forward again.','Put a repeat inside a repeat!','Repeat until the star. If there is a rock in front, turn. Then walk.'];
let my,puz,world,tries,blocks,told=-1,busy=false;
const keep=()=>ichu.save({at:my.at,wins:my.wins}),lookOf=l=>l>>1;
const power=()=>{const n=puz.e.length;$('#power').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i<n-world.left?'on':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2L5 14h6l-1.500 8L19 9.500h-6.500Z"/></svg></i>`).join('');$('#power').setAttribute('aria-label',`${n-world.left} of ${n} batteries`)};
function fresh(){
 const l=my.at;puz=ROBO.puzzle(l);tries=0;busy=false;world=World($('#stage'),puz,lookOf(l));world.onget=power;power();
 $('#level').innerHTML=`<b>${l+1}</b><span>${LOOK[lookOf(l)].n}</span>${ico('down')}`;$('#level').setAttribute('aria-label',`Level ${l+1}. Choose a level`);
 blocks.max=puz.max;blocks.palette=puz.palette;blocks.prog=l===2?[{k:'R',n:2,in:[]}]:l===9?[{k:'U1',in:[]}]:[];
 ichu.say(told===l?ichu.pick(['Here is a new one. Get the batteries and go to the star!','Can you help me again?','Where do I go now?']):HOW[l]);told=l;
}
function map(open=$('#map').hidden){
 if(blocks.running||busy)return;const m=$('#map');m.hidden=!open;if(!open)return;
 m.innerHTML=`<h2>Where do you want to go?</h2><div>${Array.from({length:ROBO.stages},(_,i)=>{const L=LOOK[lookOf(i)],w=my.wins[i]??0;return`<button data-go="${i}" aria-label="Level ${i+1}, ${L.n}" aria-pressed="${i===my.at}" style="background:linear-gradient(${L.sky[0]},${L.sky[1]})"><svg viewBox="-50 -110 100 130" aria-hidden="true">${L.props[i%2?2:0]}</svg><b>${i+1}</b><em>${[0,1].map(n=>`<svg viewBox="0 0 24 24" class="${n<w?'on':''}"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8Z"/></svg>`).join('')}</em></button>`}).join('')}</div><button class="button" data-close>Back</button>`;
}
/* The big cheer: the robot dances in front of turning rays. It goes on by itself, or at once with a tap. */
function party(l,n,up){
 const w=$('#win'),S='<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8Z"/>',cheer=ichu.pick(['You did it!','Great coding!','Hooray!','Super!']);
 w.style.background=`radial-gradient(${LOOK[lookOf(l)].sky[0]},${LOOK[lookOf(l)].sky[1]})`;
 w.innerHTML=`<svg class="rays" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${Array.from({length:12},(_,i)=>`<path d="M0 0L-26-260H26Z" transform="rotate(${i*30})"/>`).join('')}</g></svg><h2>${cheer}</h2><svg class="who won dance" data-d="2" viewBox="-80 -205 160 222" aria-hidden="true">${ROBOT}<g class="prize"><path transform="translate(0 -152)" d="M0-31l10 21 23 3-17 16 5 22-21-11-21 11 5-22-17-16 23-3z" fill="#ffd23f" stroke="#e08a00" stroke-width="5" stroke-linejoin="round"/></g></svg><div class="got9">${[0,1].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}${i===n-1?' new':''}">${S}</svg>`).join('')}<b>${up?`Level ${l+2} is next!`:n<2?'One more to go!':'All done. Play more!'}</b></div><button class="button">Next</button>`;
 w.hidden=false;ichu.say(`${cheer} ${up?`Level ${l+2} is next.`:''}`);
 return new Promise(r=>{let t;const go=()=>{clearTimeout(t);w.hidden=true;w.innerHTML='';r()};t=setTimeout(go,ichu.calm?2600:4200);w.onclick=go});
}
async function play(){
 if(busy)return;if(!blocks.count)return ichu.say('Tap a block first. Then press the green button.');
 map(false);world.reset();let bump=false;
 const ok=await blocks.run({act:async b=>{const i=['U','G','D','H'].indexOf(b.k),r=await(i>=0?world.go(i):b.k==='F'?world.fwd():world.turn(b.k==='L'?-1:1));if(!r)bump=true;return r},test:b=>b.k==='U1'?world.home:world.wall()});
 if(!ok&&!bump)return world.reset(); // stopped by hand
 tries++;
 if(world.home&&!world.left&&!bump){
  busy=true;ichu.star();ichu.answer({skill:puz.skill,ok:tries===1,question:`Robot puzzle, level ${my.at+1}`,given:tries===1?'':`${tries} tries`,right:'Reached the star'});
  my.wins[my.at]=(my.wins[my.at]??0)+1;const up=my.wins[my.at]>=2&&my.at<ROBO.stages-1;const done=my.at,n=Math.min(2,my.wins[done]);if(up)my.at++;keep();await world.cheer();await party(done,n,up);return fresh();
 }
 ichu.say(bump?'Bump! Look at the step before the bump.':world.home?'You are at the star, but a battery is still out there.':tries>=3?'Nearly. Look at the last step that worked. What comes after it?':'I stopped too early. What comes next?');
 busy=true;await wait(1100);busy=false;world.reset();
}
ichu.start(({saved})=>{
 /* Version 6.0 kept seven levels as {level,run}. */
 my={at:Number.isInteger(saved?.at)?Math.min(ROBO.stages-1,Math.max(0,saved.at)):[0,1,2,4,6,8,9][saved?.level]??0,wins:Array.isArray(saved?.wins)?saved.wins:[]};
 blocks=Blocks($('#code'),{defs:BOT,palette:['U'],program:[],onchange(){if(world&&!blocks?.running&&!busy)world.reset()},onrun:play});
 $('#level').onclick=()=>{ichu.sound('tap');map()};
 tap($('#map'),'button',b=>{ichu.sound('tap');$('#map').hidden=true;if(b.dataset.go){my.at=+b.dataset.go;keep();fresh()}});
 fresh();
});
