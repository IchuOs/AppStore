const ring=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0-${2*r} 0Z`,SKY='M3 3H397V297H3Z';
const PAGES=[
 {n:'Rocket',z:[SKY,ring(84,60,32),ring(324,92,38),'M268 106Q330 70 384 74Q392 84 324 108T268 106Z','M3 250Q70 196 150 232T300 226T397 236V297H3Z','M176 214Q168 262 200 282Q232 262 224 214Z','M164 136Q126 156 130 222L170 202Z','M236 136Q274 156 270 222L230 202Z','M200 18Q254 84 232 214H168Q146 84 200 18Z','M200 18Q230 52 238 92H162Q170 52 200 18Z',ring(200,128,22),'M166 180H236L232 214H168Z','M72 130l8 17 18 2-13 13 3 18-16-9-16 9 3-18-13-13 18-2Z']},
 {n:'Butterfly',z:[SKY,'M3 240Q100 210 200 240T397 236V297H3Z','M192 130Q150 30 84 44Q30 60 60 130Q90 176 192 150Z','M208 130Q250 30 316 44Q370 60 340 130Q310 176 208 150Z','M192 150Q96 160 96 216Q110 262 160 240Q188 220 194 170Z','M208 150Q304 160 304 216Q290 262 240 240Q212 220 206 170Z',ring(108,92,24),ring(292,92,24),ring(142,204,17),ring(258,204,17),'M200 92Q216 100 212 160Q210 220 200 240Q190 220 188 160Q184 100 200 92Z',ring(200,80,17)],ink:'M194 64Q184 40 166 34M206 64Q216 40 234 34M195 79h.1M206 79h.1'},
 {n:'Fish',z:[SKY,'M3 252Q80 226 160 252T320 246T397 254V297H3Z','M286 150L362 92Q346 150 362 208Z','M150 88Q190 34 236 82Z','M74 150Q110 76 196 78T300 150Q262 224 190 222T74 150Z','M152 84Q182 150 152 216Q180 226 204 222Q232 150 204 78Q176 76 152 84Z',ring(114,136,17),'M204 146Q250 132 252 166Q236 184 204 168Z','M40 262Q20 216 42 190Q58 220 52 262Z','M366 262Q350 226 368 196Q386 226 378 262Z',ring(52,96,14),ring(76,58,10),ring(40,44,8)],ink:'M112 134h.1M88 170q12 8 22 2'},
 {n:'House',z:[SKY,ring(60,60,30),'M276 70a20 20 0 0 1 24-28a30 30 0 0 1 54 6a18 18 0 0 1 10 34H288a14 14 0 0 1-12-12Z','M3 224Q130 190 260 220T397 214V297H3Z','M318 250V176H338V250Z',ring(328,146,42),'M240 68H264V126H240Z','M110 130H270V256H110Z','M88 134L190 54L292 134Z','M172 256V196a20 20 0 0 1 40 0V256Z','M126 156H160V190H126Z','M222 156H256V190H222Z','M176 256H208L232 297H150Z'],ink:'M143 156V190M126 173H160M239 156V190M222 173H256M203 228h.1'},
 {n:'Car',z:[SKY,ring(330,58,32),'M50 80a20 20 0 0 1 22-28a30 30 0 0 1 56 4a18 18 0 0 1 8 36H64a14 14 0 0 1-14-12Z','M3 210H397V297H3Z','M44 214Q36 160 88 156L128 108Q138 98 154 98H226Q242 98 252 110L288 154Q352 156 356 200Q358 222 340 222H60Q46 222 44 214Z','M110 154L140 118H180V154Z','M194 118H228Q238 118 244 126L266 154H194Z',ring(110,222,32),ring(290,222,32),ring(110,222,13),ring(290,222,13),'M332 170H354Q358 186 356 194H332Z'],ink:'M187 160V214M200 172h16M30 274h44M130 274h44M230 274h44M330 274h44'}
];
const T=['#f0343c','#f5821f','#ffd23f','#3fb96b','#0aa5b5','#1c5fe0','#8a4fd0','#ff8fb7','#a0623a','#ffffff'];
let my={page:0,paint:{}},tin='#f0343c';const keep=()=>ichu.save(my);
function page(){
 const pg=PAGES[my.page%PAGES.length||0],fill=my.paint[pg.n]??=[];
  stage.innerHTML=`<div class="paint"><div class="sheet"><svg class="fit" viewBox="0 0 400 300" role="img" aria-label="${pg.n} to color"><g stroke="#1b1238" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${pg.z.map((d,i)=>`<path data-p="${i}" d="${d}" fill="${esc(fill[i]||'#ffffff')}"/>`).join('')}<path d="${pg.ink||''}" fill="none" pointer-events="none"/></g></svg></div><div class="tins">${T.map(c=>`<button aria-label="Color ${c}" class="${c===tin?'on':''}" style="--c:${c}" data-c="${c}"></button>`).join('')}<button class="wipe" data-a="next">Next picture</button><button class="wipe" data-a="new">Start over</button></div></div>`;
  stage.onclick=e=>{
   const p=e.target.closest('[data-p]'),b=e.target.closest('.tins button');
   if(p){fill[p.dataset.p]=tin;p.setAttribute('fill',tin);ichu.sound(440);keep()}
   else if(b?.dataset.c){tin=b.dataset.c;stage.querySelectorAll('.tins button').forEach(x=>x.classList.toggle('on',x===b))}
   else if(b){if(b.dataset.a==='next')my.page=((my.page||0)+1)%PAGES.length;else my.paint[pg.n]=[];keep();page();stage.querySelector(`[data-a=${b.dataset.a}]`).focus({preventScroll:true})}
  };
 }
ichu.start(({saved})=>{my={page:saved?.page|0,paint:saved?.paint&&typeof saved.paint==='object'?saved.paint:{}};page()});
