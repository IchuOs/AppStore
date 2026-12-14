const DOTS=[
 {n:'a star',c:'#ffd23f',at:[[50,8],[62,36],[92,39],[69,59],[76,90],[50,73],[24,90],[31,59],[8,39],[38,36]],eyes:[[42,48],[58,48]],in:'M44 57q6 6 12 0'},
 {n:'a crown',c:'#ffd23f',at:[[12,84],[7,30],[29,54],[50,16],[71,54],[93,30],[88,84]],in:'M13 74H87M50 58v8M30 64v5M70 64v5'},
 {n:'a boat',c:'#f0343c',at:[[44,8],[82,54],[54,54],[54,66],[94,66],[80,90],[20,90],[6,66],[42,66],[42,26]],in:'M42 66H54M42 54H54'},
 {n:'a cat',c:'#f5821f',at:[[18,12],[38,26],[62,26],[82,12],[91,44],[84,70],[66,88],[34,88],[16,70],[9,44]],eyes:[[35,50],[65,50]],in:'M46 62h8l-4 5zM50 67v4M42 74q4 2 8-3q4 5 8 3M8 60l18 3M8 72l18-3M92 60l-18 3M92 72l-18-3'},
 {n:'a house',c:'#ff7aa8',at:[[20,92],[20,50],[8,50],[50,8],[66,24],[66,14],[80,14],[80,38],[92,50],[80,50],[80,92]],in:'M42 92V66h16v26M28 56h10v10H28zM62 56h10v10H62z'},
 {n:'a heart',c:'#f0343c',at:[[50,92],[30,74],[14,55],[7,36],[13,19],[28,11],[42,16],[50,29],[58,16],[72,11],[87,19],[93,36],[86,55],[70,74]],eyes:[[38,42],[62,42]],in:'M39 56q11 11 22 0'},
 {n:'a fish',c:'#f5821f',at:[[5,50],[17,35],[33,25],[51,24],[66,33],[77,44],[94,25],[89,50],[94,75],[77,56],[66,67],[51,76],[33,75],[17,65]],eyes:[[22,46]],in:'M36 34q9 16 0 32M50 42q10 8 0 16'},
 {n:'a rocket',c:'#2f7de1',at:[[50,5],[62,21],[68,40],[68,60],[85,77],[85,93],[66,81],[50,85],[34,81],[15,93],[15,77],[32,60],[32,40],[38,21]],in:'M42 42a8 8 0 1 0 16 0a8 8 0 1 0-16 0M32 60V81M68 60V81M38 21H62'},
 {n:'a tree',c:'#3fb96b',at:[[50,5],[69,28],[59,28],[79,51],[68,51],[90,76],[57,76],[57,93],[43,93],[43,76],[10,76],[32,51],[21,51],[41,28],[31,28]],in:'M43 76H57'},
 {n:'a dinosaur',c:'#3fb96b',at:[[9,22],[22,10],[34,18],[36,36],[44,49],[58,43],[73,47],[83,60],[97,80],[79,75],[78,92],[66,92],[63,78],[50,78],[47,92],[35,92],[33,75],[25,60],[22,43],[20,30]],eyes:[[24,20]],in:'M50 58h.1M62 56h.1M72 62h.1M58 67h.1'}
];
/* Where a number sits: straight out from the corner, away from the picture. */
function labelAt(P,i,far=7){
 const at=n=>P[(n+P.length)%P.length],side=Math.sign(P.reduce((s,[x,y],n)=>s+x*at(n+1)[1]-at(n+1)[0]*y,0));
 const out=([a,b],[c,d])=>{const l=Math.hypot(c-a,d-b);return[side*(d-b)/l,-side*(c-a)/l]};
 const[a,b]=[out(at(i-1),at(i)),out(at(i),at(i+1))],x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y)||1;
 return[P[i][0]+x/l*far,P[i][1]+y/l*far];
}

let dot=0;
function join(){
  const p=DOTS[dot%DOTS.length],P=p.at;let k=0;ichu.say(`Join the dots, from 1 to ${P.length}.`);
  const draw=()=>{const end=k===P.length,pts=P.slice(0,k).join(' ');
   stage.innerHTML=`<svg class="fit" viewBox="-12 -6 124 112">${Array.from({length:40},(_,i)=>`<circle cx="${(i*37)%124-12}" cy="${(i*53)%112-6}" r="${.25+i%3*.2}" fill="#fff" opacity=".5"/>`).join('')}${end?`<polygon points="${pts}" fill="${p.c}" stroke="#5ff0ee" stroke-width="2.5" stroke-linejoin="round"/><path d="${p.in||''}" fill="none" stroke="#1b1238" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${(p.eyes||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#1b1238"/>`).join('')}`:`<polyline points="${pts}" fill="none" stroke="#5ff0ee" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`}${end?'':P.map(([x,y],i)=>{const[a,b]=labelAt(P,i);return`<g class="dot" data-i="${i}" role="button" tabindex="0" aria-label="Dot ${i+1}"><circle cx="${x}" cy="${y}" r="7" fill="${i===k?'#ffd23f':'#fff'}" opacity="${i===k?.35:0}"/><circle cx="${x}" cy="${y}" r="2.4" fill="${i<k?'#5ff0ee':'#ffd23f'}"/><text x="${a}" y="${b+1.8}">${i+1}</text></g>`}).join('')}</svg>`;
   for(const g of stage.querySelectorAll('.dot')){const go=()=>{if(+g.dataset.i!==k)return;k++;ichu.sound(330+k*35);draw();if(k===P.length){dot++;ichu.save({dot});ichu.say(`It is ${p.n}!`);win(join)}else stage.querySelector(`[data-i="${k}"]`).focus({preventScroll:true})};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}}
  };draw();
 }
ichu.start(({saved})=>{dot=saved?.dot|0;join()});
