const T=['#1b1238','#f0343c','#f5821f','#ffd23f','#3fb96b','#1c5fe0','#8a4fd0','#ff8fb7'];
/* The drawing is kept as lines, on a page 1000 wide, so it fits any screen: [color, width of the pen, x, y, x, y, ...]. old is a picture from before. */
let lines=[],old='',c=T[1],now=null;
ichu.start(({saved})=>{
 if(Array.isArray(saved?.lines))lines=saved.lines;if(typeof saved?.old==='string'&&saved.old.startsWith('data:image/'))old=saved.old;
 stage.innerHTML=`<div class="paint"><div class="sheet"><canvas aria-label="Drawing page" role="img"></canvas></div><div class="tins">${T.map(x=>`<button aria-label="Marker ${x}" class="${x===c?'on':''}" style="--c:${x}" data-c="${x}"></button>`).join('')}<button class="wipe" aria-label="New page">New</button></div></div>`;
 const v=$('canvas'),g=v.getContext('2d');let k=1,photo=null;
 const line=l=>{g.strokeStyle=T[l[0]];g.lineWidth=l[1]*k;g.beginPath();g.moveTo(l[2]*k,l[3]*k);for(let i=2;i<l.length;i+=2)g.lineTo(l[i]*k,l[i+1]*k);g.stroke()};
 const all=()=>{const r=v.getBoundingClientRect();if(!r.width)return;k=r.width/1000;v.width=r.width*2;v.height=r.height*2;g.scale(2,2);g.lineCap=g.lineJoin='round';if(photo){const f=Math.min(r.width/photo.width,r.height/photo.height);g.drawImage(photo,0,0,photo.width*f,photo.height*f)}lines.forEach(line)};
 const keep=()=>{
  /* A very full page is kept a little less exactly. */
  for(let gap=6;JSON.stringify({lines,old}).length>58000&&gap<60;gap*=1.6)lines=lines.map(l=>{const o=l.slice(0,4);for(let i=4;i<l.length;i+=2)if(i>=l.length-2||Math.hypot(l[i]-o.at(-2),l[i+1]-o.at(-1))>gap)o.push(l[i],l[i+1]);return o});
  ichu.save({lines,old});
 };
 if(old){photo=new Image;const p=photo;photo=null;p.onload=()=>{photo=p;all()};p.src=old}
 const at=e=>{const r=v.getBoundingClientRect();return[Math.round((e.clientX-r.x)/k),Math.round((e.clientY-r.y)/k)]};
 v.onpointerdown=e=>{v.setPointerCapture(e.pointerId);now=[T.indexOf(c),Math.round(14/k),...at(e)];lines.push(now);line(now)};
 v.onpointermove=e=>{if(!now)return;const p=at(e),x=now.at(-2),y=now.at(-1);if(Math.hypot(p[0]-x,p[1]-y)<3)return;now.push(...p);line([now[0],now[1],x,y,...p])};
 v.onpointerup=v.onpointercancel=()=>{if(now)keep();now=null};
 stage.onclick=e=>{const b=e.target.closest('.tins button');if(!b)return;if(!b.dataset.c){lines=[];old='';photo=null;keep();return all()}c=b.dataset.c;$$('.tins button').forEach(x=>x.classList.toggle('on',x===b))};
 new ResizeObserver(all).observe(v);
});
