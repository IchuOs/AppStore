function deal(){
 const deck=ichu.shuffle(['rocket','star','moon','fish','heart','flower'].flatMap(p=>[p,p]));let up=[],found=0;
 stage.innerHTML=`<div class="memo">${deck.map((p,i)=>`<button data-i="${i}" aria-label="Card ${i+1}">${pic(p)}</button>`).join('')}</div>`;
 stage.onclick=e=>{
  const b=e.target.closest('.memo button');if(!b||b.classList.contains('up')||up.length===2)return;
  ichu.sound('tap');b.classList.add('up');b.setAttribute('aria-label',deck[b.dataset.i]);up.push(b);if(up.length<2)return;
  const[x,y]=up;
  if(deck[x.dataset.i]===deck[y.dataset.i]){up=[];found++;x.classList.add('ok');y.classList.add('ok');if(found===6)win(deal);else ichu.sound('right')}
  else setTimeout(()=>{for(const c of up){c.classList.remove('up');c.setAttribute('aria-label',`Card ${+c.dataset.i+1}`)}up=[]},850);
 };
}
ichu.start(deal);
