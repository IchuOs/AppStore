/* Chess rules and a gentle robot. A board is 64 letters: PNBRQK white, pnbrqk black, '.' empty. Square 0 is the top left. */
const Chess=(()=>{
 const white=p=>p!=='.'&&p===p.toUpperCase(),side=p=>p==='.'?0:white(p)?1:-1,X=i=>i%8,Y=i=>i>>3,START='rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';
 const RAY={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};RAY.q=RAY.k=[...RAY.b,...RAY.r];const HOP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
 const fresh=()=>({b:[...START],t:1,c:'KQkq',ep:-1});
 /* Moves without asking whether the king is safe. */
 function raw(g,from){
  const p=g.b[from],s=side(p),k=p.toLowerCase(),x=X(from),y=Y(from),out=[];const add=(a,b)=>{if(a<0||b<0||a>7||b>7)return false;const i=b*8+a,q=side(g.b[i]);if(q===s)return false;out.push(i);return!q};
  if(k==='p'){const d=-s,f=(a,b)=>a>=0&&a<8&&b>=0&&b<8?b*8+a:-1,one=f(x,y+d);if(one>=0&&g.b[one]==='.'){out.push(one);const two=f(x,y+2*d);if(y===(s>0?6:1)&&g.b[two]==='.')out.push(two)}for(const e of[-1,1]){const i=f(x+e,y+d);if(i>=0&&(side(g.b[i])===-s||i===g.ep))out.push(i)}}
  else if(k==='n')HOP.forEach(([a,b])=>add(x+a,y+b));
  else for(const[a,b]of RAY[k])for(let n=1;n<(k==='k'?2:8);n++)if(!add(x+a*n,y+b*n))break;
  return out;
 }
 const hit=(g,i,by)=>g.b.some((p,j)=>side(p)===by&&(p.toLowerCase()==='p'?Y(i)===Y(j)-by&&Math.abs(X(i)-X(j))===1:raw(g,j).includes(i)));
 const check=(g,s)=>{const k=g.b.indexOf(s>0?'K':'k');return k>=0&&hit(g,k,-s)};
 function play(g,from,to){
  const b=[...g.b],p=b[from],s=side(p),k=p.toLowerCase();let ep=-1,c=g.c;b[from]='.';
  if(k==='p'){if(to===g.ep)b[to+8*s]='.';if(Math.abs(to-from)===16)ep=(to+from)/2}
  if(k==='k'&&Math.abs(to-from)===2){const r=to>from?from+3:from-4;b[(to+from)/2]=b[r];b[r]='.'}
  b[to]=k==='p'&&(Y(to)===0||Y(to)===7)?(s>0?'Q':'q'):p;
  for(const[i,m]of[[0,'q'],[7,'k'],[56,'Q'],[63,'K'],[4,'qk'],[60,'QK']])if(from===i||to===i)c=c.replace(new RegExp(`[${m}]`,'g'),'');
  return{b,t:-g.t,c,ep};
 }
 function moves(g,from){
  const s=side(g.b[from]);if(s!==g.t)return[];const out=raw(g,from).filter(to=>!check(play(g,from,to),s));
  if(g.b[from].toLowerCase()==='k'&&!check(g,s)){const r=s>0?60:4;if(from===r)for(const[f,m,e]of[[s>0?'K':'k',1,[r+1,r+2]],[s>0?'Q':'q',-1,[r-1,r-2,r-3]]])if(g.c.includes(f)&&e.every(i=>g.b[i]==='.')&&!hit(g,r+m,-s)&&!hit(g,r+2*m,-s))out.push(r+2*m)}
  return out;
 }
 const all=g=>g.b.flatMap((p,i)=>side(p)===g.t?moves(g,i).map(t=>[i,t]):[]),VAL={p:100,n:310,b:320,r:500,q:900,k:0};
 const worth=g=>g.b.reduce((n,p,i)=>p==='.'?n:n+side(p)*(VAL[p.toLowerCase()]+(3.5-Math.abs(3.5-X(i)))*3+(3.5-Math.abs(3.5-Y(i)))*3+(p.toLowerCase()==='p'?(white(p)?6-Y(i):Y(i)-1)*5:0)),0);
 function look(g,d,a,z){const m=all(g);if(!m.length)return check(g,g.t)?-99999-d:0;if(!d)return g.t*worth(g);m.sort((p,q)=>(g.b[q[1]]!=='.')-(g.b[p[1]]!=='.'));for(const[f,t]of m){a=Math.max(a,-look(play(g,f,t),d-1,-z,-a));if(a>=z)break}return a}
 /* skill 0: often plays anything. 1: takes what it can. 2: thinks one move further. */
 function robot(g,skill){const m=all(g);if(!m.length)return null;if(Math.random()<[.5,.18,.04][skill])return m[Math.random()*m.length|0];return m.map(([f,t])=>[-look(play(g,f,t),[0,1,2][skill],-1e9,1e9)+Math.random()*25,[f,t]]).sort((a,b)=>b[0]-a[0])[0][1]}
 return{fresh,raw,moves,all,play,check,robot,side,X,Y};
})();
if(typeof module!=='undefined')module.exports=Chess;
