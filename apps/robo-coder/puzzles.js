/* Puzzles for Robo Coder. No drawing here, so it can be tested. Directions: 0 up, 1 right, 2 down, 3 left.
   Each puzzle is made from a program that solves it, so there is always an answer. A puzzle: {w,h,s:[x,y,d],g:[x,y],x:['1,2',…] blocked,
   e:['2,2',…] batteries, max blocks, palette, answer, skill}. The star only lights up when the robot has all batteries. */
const ROBO=(()=>{
 const dx=[0,1,0,-1],dy=[-1,0,1,0],A4=['U','G','D','H'],int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[int(0,a.length-1)],size=l=>l.reduce((n,b)=>n+1+(b.in?size(b.in):0),0);
 const R=(n,...l)=>({k:'R',n,in:l.flat()}),go=(d,n=1)=>Array.from({length:n},()=>({k:A4[d]})),F=n=>Array.from({length:n},()=>({k:'F'})),side=d=>(d+pick([1,3]))%4;
 /* The squares the robot visits. */
 function trace(s,prog){const out=[[s[0],s[1]]];let[x,y,d]=s;const run=l=>{for(const b of l){if(b.k==='R')for(let i=0;i<b.n;i++)run(b.in);else if(b.k==='A')d=(d+1)%4;else if(b.k==='L')d=(d+3)%4;else{const i=A4.indexOf(b.k);if(i>=0)d=i;x+=dx[d];y+=dy[d];out.push([x,y])}}};run(prog);return out}
 function make({prog,w,h,open,gems,extra=0,palette,skill,least=0,first}){
  for(let i=0;i<20000;i++){
   const a=prog(),s=[int(0,w-1),int(0,h-1),first==null?int(0,3):first],path=trace(s,a),keys=path.map(String);
   if(path.length<=least||!path.every(([x,y])=>x>=0&&y>=0&&x<w&&y<h)||new Set(keys).size<keys.length)continue;
   if(A4.includes(palette[0])){const f=path[1];s[2]=[0,1,2,3].find(d=>s[0]+dx[d]===f[0]&&s[1]+dy[d]===f[1])}
   const max=size(a)+extra;if(palette.includes('R')&&path.length-1<=max)continue; // it must need repeat
   const mids=keys.slice(1,-1),e=[];for(let j=1;j<=gems;j++)e.push(mids[Math.min(mids.length-1,Math.round(j*mids.length/(gems+1)))]);
   const x=[];for(let b=0;b<h;b++)for(let c=0;c<w;c++)if(!keys.includes(c+','+b)&&Math.random()>open)x.push(c+','+b);
   return{w,h,s,g:path.at(-1),x,e:[...new Set(e)],max,palette,answer:a,skill};
  }throw Error('no puzzle');
 }
 const T=()=>({k:pick(['L','A'])});
 /* One rule for the whole way: walk, and turn the same way at every wall. */
 function wall(){
  for(;;){const t=pick(['L','A']),w=7,h=6;let s=[int(0,w-1),int(0,h-1)],d=int(0,3);const d0=d,p=[s],must=[],legs=int(3,5);
   for(let i=0;i<legs;i++){for(let n=int(1,4);n--;){s=[s[0]+dx[d],s[1]+dy[d]];p.push(s)}if(i<legs-1){must.push(s[0]+dx[d]+','+(s[1]+dy[d]));d=(d+(t==='A'?1:3))%4}}
   const keys=p.map(String);if(p.length<7||new Set(keys).size<keys.length||!p.every(([x,y])=>x>=0&&y>=0&&x<w&&y<h)||must.some(m=>keys.includes(m)))continue;
   const x=[];for(let b=0;b<h;b++)for(let c=0;c<w;c++)if(!keys.includes(c+','+b))x.push(c+','+b);
   return{w,h,s:[...p[0],d0],g:p.at(-1),x,e:[keys[keys.length>>1]],max:4,palette:['F','L','A','U1','W'],answer:[{k:'U1',in:[{k:'W',in:[{k:t}]},{k:'F'}]}],skill:'Using if'};
  }
 }
 const arrows={palette:A4,skill:'Steps in order'},rep={palette:[...A4,'R'],skill:'Using repeat'};
 const corners=(n,lo,hi)=>()=>{let d=int(0,3);const a=[];for(let i=0;i<=n;i++){a.push(...go(d,int(lo,hi)));d=side(d)}return a};
 const STAGES=[
  ()=>make({...arrows,prog:corners(1,1,2),w:5,h:4,open:.45,gems:1,extra:2,least:2}),
  ()=>make({...arrows,prog:corners(pick([2,3]),1,3),w:6,h:5,open:.4,gems:2,extra:2,least:5}),
  ()=>make({...rep,prog:()=>[R(int(4,5),go(int(0,3)))],w:6,h:5,open:.4,gems:1,extra:1}),
  ()=>make({...rep,prog:()=>{const d=int(0,3);return[R(int(3,5),go(d)),R(int(3,4),go(side(d)))]},w:7,h:6,open:.45,gems:2}),
  ()=>make({...rep,prog:()=>{const d=int(0,3),q=side(d);return[R(int(3,4),Math.random()<.5?[...go(d),...go(q)]:[...go(d,2),...go(q)])]},w:7,h:6,open:.35,gems:3}),
  ()=>make({...rep,prog:()=>{const d=int(0,3),q=side(d);return[R(int(2,3),go(d),go(q)),...go(d,pick([0,1])),R(int(3,4),go(q))]},w:8,h:6,open:.3,gems:3}),
  ()=>make({palette:['F','L','A'],skill:'Turning left and right',prog:()=>[...F(int(1,3)),T(),...F(int(2,3)),T(),...F(int(1,2))],w:6,h:5,open:.4,gems:2,extra:2}),
  ()=>make({palette:['F','L','A','R'],skill:'Turning left and right',prog:()=>{const t=T();return[R(int(3,4),F(1)),t,R(int(3,4),F(1))]},w:7,h:6,open:.35,gems:2}),
  ()=>make({palette:['F','L','A','R'],skill:'Using repeat',prog:()=>{const t=T(),u={k:t.k==='L'?'A':'L'};return[R(int(2,3),R(int(2,3),F(1)),t,F(int(1,2)),u)]},w:8,h:6,open:.25,gems:3}),
  wall];
 /* Plays a program the way the page does. True when it ends on the star with every battery. */
 function solves(p,prog){
  let[x,y,d]=p.s,n=0;const got=new Set,free=(a,b)=>a>=0&&b>=0&&a<p.w&&b<p.h&&!p.x.includes(a+','+b),home=()=>x===p.g[0]&&y===p.g[1];
  const run=l=>{for(const b of l){if(++n>400)throw 0;if(b.k==='R')for(let i=0;i<b.n;i++)run(b.in);else if(b.k==='U1'){while(!home()){if(!b.in.length||++n>400)throw 0;run(b.in)}}else if(b.k==='W'){if(!free(x+dx[d],y+dy[d]))run(b.in)}
   else if(b.k==='A')d=(d+1)%4;else if(b.k==='L')d=(d+3)%4;else{const i=A4.indexOf(b.k);if(i>=0)d=i;if(!free(x+dx[d],y+dy[d]))throw 0;x+=dx[d];y+=dy[d];got.add(x+','+y)}}};
  try{run(prog)}catch(e){if(e)throw e;return false}return home()&&p.e.every(c=>got.has(c));
 }
 return{stages:STAGES.length,puzzle:i=>STAGES[i](),solves,size};
})();
if(typeof module!=='undefined')module.exports=ROBO;
