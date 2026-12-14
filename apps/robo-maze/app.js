const FACE='<rect x="14" y="26" width="72" height="56" rx="26" fill="#f0343c"/><path d="M64 26a26 26 0 0 1 22 26v4a26 26 0 0 1-26 26H44q30-6 30-34q0-14-10-22Z" fill="#d5dcf1"/><rect x="22" y="35" width="56" height="38" rx="18" fill="#1b1238"/><rect x="36" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><rect x="56" y="45" width="8" height="13" rx="4" fill="#5ff0ee"/><path d="M44 62q6 6 12 0" stroke="#5ff0ee" stroke-width="3.500" fill="none" stroke-linecap="round"/>';
const W=9,H=6,D={ArrowRight:1,ArrowLeft:-1,ArrowDown:W,ArrowUp:-W};let step;
addEventListener('keydown',e=>{if(D[e.key]){e.preventDefault();step?.(e.key)}});
function maze(){
 const open=Array.from({length:W*H},()=>new Set()),seen=new Set([0]),st=[0];
 const near=p=>Object.values(D).map(d=>[d,p+d]).filter(([d,q])=>q>=0&&q<W*H&&!(d===1&&p%W===W-1)&&!(d===-1&&p%W===0));
 while(st.length){const p=st.at(-1),n=near(p).filter(([,q])=>!seen.has(q));if(!n.length){st.pop();continue}const[,q]=ichu.pick(n);open[p].add(q);open[q].add(p);seen.add(q);st.push(q)}
 let me=0,done=false;const path=[0],end=W*H-1,xy=p=>[p%W*20+10,(p/W|0)*20+10];
 let w='';for(let p=0;p<W*H;p++){const[x,y]=xy(p);if(p%W<W-1&&!open[p].has(p+1))w+=`M${x+10} ${y-10}v20`;if(p<W*(H-1)&&!open[p].has(p+W))w+=`M${x-10} ${y+10}h20`}
 const[ex,ey]=xy(end);
 stage.innerHTML=`<div class="maze"><svg viewBox="-4 -4 ${W*20+8} ${H*20+8}" role="img" aria-label="Maze. Use the arrow keys to move the robot to the star."><rect x="-1" y="-1" width="${W*20+2}" height="${H*20+2}" rx="5" fill="#fff" stroke="#1b1238" stroke-width="3"/><polyline id="trail" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${w}" stroke="#4b5bd6" stroke-width="3" stroke-linecap="round"/><image href="/kit/6/pictures/star.svg" x="${ex-8}" y="${ey-8}" width="16" height="16"/><g id="bot" class="slide"><g transform="translate(-9 -10) scale(.18)"><path d="M50 30V8" stroke="#f0343c" stroke-width="9"/><circle cx="50" cy="6" r="11" fill="#f0343c"/>${FACE}</g></g></svg><div class="arrows">${[['ArrowUp','M12 4l8 10H4Z','Up'],['ArrowLeft','M4 12l10-8v16Z','Left'],['ArrowDown','M12 20L4 10h16Z','Down'],['ArrowRight','M20 12L10 20V4Z','Right']].map(([k,d,n])=>`<button data-k="${k}" aria-label="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>`).join('')}</div></div>`;
 const draw=()=>{const[x,y]=xy(me);$('#bot').setAttribute('style',`transform:translate(${x}px,${y}px)`);$('#trail').setAttribute('points',path.map(p=>xy(p).join()).join(' '))};draw();
 step=k=>{const q=me+D[k];if(done||!open[me].has(q))return;me=q;if(path.at(-2)===q)path.pop();else path.push(q);draw();if(me===end){done=true;win(maze)}};
 stage.onclick=e=>{const b=e.target.closest('[data-k]');if(b)step(b.dataset.k)};
 /* Slide a finger to drive. */
 const m=$('.maze svg');let at=null;
 m.onpointerdown=e=>{at=[e.clientX,e.clientY];m.setPointerCapture(e.pointerId)};
 m.onpointermove=e=>{if(!at)return;const cell=m.getBoundingClientRect().width/9.4*.7;for(let n=0;n<9;n++){const x=e.clientX-at[0],y=e.clientY-at[1],side=Math.abs(x)>Math.abs(y);if(Math.max(Math.abs(x),Math.abs(y))<cell)break;step(side?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp');at=side?[at[0]+Math.sign(x)*cell,e.clientY]:[e.clientX,at[1]+Math.sign(y)*cell]}};
 m.onpointerup=m.onpointercancel=()=>{at=null};
}
ichu.start(()=>{ichu.say('Help the robot find the star.');maze()});
