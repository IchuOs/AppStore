/* Words by length. A picture is in art.js, or else in /kit/6/pictures. */
const WORDS={
 '3-letter words':'ant bag bat bed bee bow box bug bus can cap car cat cow cup dog ear egg eye fan fox hat hen hut jam jar jet key log map mop mug net nut one owl pan pen pie pig pin pot red saw six sun tea ten tie two van web'.split(' '),
 '4-letter words':'ball bear bell bike bird blue boat bone book bowl bulb cake coin cork corn crab cube door drum duck fire fish five flag four frog gift kite lamp leaf lion lock milk moon nest nine pear pink rice ring rock rose ship shoe soap sock star taco tent tree vase wand'.split(' '),
 '5-letter words':'apple black bread broom brown brush camel candy chair chick clock cloud crown eight ghost grape green heart house igloo lemon llama mango melon moose mouse onion panda phone piano pizza plane plant robot ruler seven sheep shell shirt snail snake spoon table teddy three tiger tooth train truck watch whale white'.split(' '),
 'Long words':['rocket','flower','balloon','bottle','cookie','hedgehog','kangaroo','marble','monkey','pancakes','potato','sponge','toucan']};
const KINDS=Object.keys(WORDS),LEVELS=[[KINDS[0]],[KINDS[1]],[KINDS[2],KINDS[2],KINDS[2],KINDS[3]]],V='aeiou',ALL=new Set(Object.values(WORDS).flat());
/* Every word of a kind comes once before one comes again. */
const bags={};
function nextWord(kind){if(!bags[kind]?.length)bags[kind]=ichu.shuffle(WORDS[kind]);return bags[kind].pop()}
/* One missing letter, and wrong letters of the same kind: vowels for a vowel, consonants for a consonant. A letter that makes another of our words is never a choice. */
function spell(kind,w=nextWord(kind)){
 const g=ichu.int(0,w.length-1),l=w[g],fits=s=>ichu.shuffle([...s].filter(x=>x!==l&&!ALL.has(w.slice(0,g)+x+w.slice(g+1)))),same=fits(V.includes(l)?V:'bcdfghklmnprstvw');
 return{w,g,r:l,c:ichu.shuffle([l,...[...same,...fits('mrst')].slice(0,3)])};
}
/* The letters to build a whole word from: its own and two or three more. */
function tiles(w){const more=ichu.shuffle([...'abcdefghiklmnoprstuw'].filter(x=>!w.includes(x)));return ichu.shuffle([...w,...more.slice(0,w.length<5?3:2)])}
const art=w=>typeof ART==='object'&&Object.hasOwn(ART,w)?`<svg class="art" viewBox="0 0 100 100" role="img" aria-label="Picture of the word">${ART[w]}</svg>`:pic(w,'Picture of the word');
let skills,pickd=0,honey=0,n=0;
const keep=()=>ichu.save({...skills.data,pick:pickd});
const bar=()=>`<div class="bar">${ichu.level==null?`<div class="seg" role="group" aria-label="How long the words are"><button data-len="0" aria-pressed="${!pickd}">Mix</button>${[3,4,5].map(x=>`<button data-len="${x}" aria-pressed="${pickd===x}">${x} letters</button>`).join('')}</div>`:''}<div class="comb" role="img" aria-label="${honey} of 10 filled with honey">${Array.from({length:10},(_,i)=>`<i class="${i<honey?'full':''}"></i>`).join('')}</div></div>`;
/** A finished word fills one cell of the honeycomb. */
function filled(){honey=honey>=10?1:honey+1;$$('.comb i').forEach((x,i)=>x.classList.toggle('full',i<honey));$('.bee')?.classList.add('fly')}
function ask1(){
 const kind=pickd?KINDS[pickd-3]:skills.next(),done=ok=>{if(!pickd)skills.done(ok);keep()};
 n++%3===2&&kind!==KINDS[3]?whole(kind,done):gap(kind,done);
 $('.bar').onclick=e=>{const b=e.target.closest('[data-len]');if(!b)return;pickd=+b.dataset.len;n=0;keep();ichu.sound('tap');ask1()};
 $('.disc').onclick=()=>ichu.say($('.disc').dataset.w);
}
const scene=(w,boxes,keys,cls,tip)=>{stage.innerHTML=`<div class="arena sp">${bar()}<div class="pane spell"><button class="disc" data-w="${w}" aria-label="Hear the word">${art(w)}</button><p class="word${w.length>6?' long':''}">${boxes}</p><p class="tip">${tip}</p><img class="bee" src="/kit/6/pictures/bee.svg" alt=""></div><div class="keys ${cls}">${keys.map(l=>`<button class="key">${l}</button>`).join('')}</div></div>`;ichu.say(w)};
function gap(kind,finished){
 const{w,g,r,c}=spell(kind);
 scene(w,[...w].map((l,i)=>i===g?'<u>&nbsp;</u>':`<span>${l}</span>`).join(''),c,'quad','Which letter is missing?');
 choices($('.keys'),r,{skill:kind,question:w.slice(0,g)+'_'+w.slice(g+1),finished},ask1,()=>{const u=$('.word u');u.textContent=r;u.classList.add('ok');filled()});
}
function whole(kind,finished){
 const w=nextWord(kind),k=tiles(w);let at=0,wrong='';
 scene(w,[...w].map(()=>'<u>&nbsp;</u>').join(''),k,'tiles','Now spell the whole word!');
 const u=$$('.word u');u[0].classList.add('here');
 for(const b of $$('.keys button'))b.onclick=()=>{
  if(at>=w.length||b.disabled)return;
  if(b.textContent!==w[at]){wrong||=w.slice(0,at)+b.textContent;return no(b)}
  b.disabled=true;u[at].textContent=w[at];u[at].classList.remove('here');u[at].classList.add('ok');at++;
  if(at<w.length){ichu.sound('tap');return u[at].classList.add('here')}
  ichu.answer({skill:kind,ok:!wrong,question:`Spell ${w}`,given:wrong,right:w});finished(!wrong);filled();win(ask1);
 };
}
ichu.start(({saved})=>{skills=Skills(saved,LEVELS);pickd=ichu.level==null&&[3,4,5].includes(saved?.pick)?saved.pick:0;ask1()});
