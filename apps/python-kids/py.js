/* A small Python. It reads and runs the part of the language that the lessons use, the way real Python does it: the test in
   AppStore/tools/python.test.mjs compares the two. A program can not reach anything outside the app. No screen code here.
   run(code,{mods,print,line,input}) gives a promise; line(n) and every command of mods may return a promise, and the program waits. */
const Py=(()=>{
const KEY=new Set('if elif else for while in not and or def return pass break continue import from True False None global is as class try except finally with lambda del raise yield assert async await nonlocal'.split(' '));
/* An error has Python's own name, plain words for a child, and the line. */
class Oops extends Error{constructor(kind,say,line){super(say);this.kind=kind;this.say=say;this.line=line}}
class Stop extends Error{}
const syn=(say,n)=>new Oops('SyntaxError',say,n);
class Float{constructor(v){this.v=v}}
const list=v=>({t:'list',v}),tuple=v=>({t:'tuple',v}),isF=x=>x instanceof Float,isNum=x=>typeof x==='number'||isF(x)||typeof x==='boolean',num=x=>isF(x)?x.v:+x;

/* From letters to words. Spaces in front of a line become 'in' and 'out'. */
function words(code){
 const out=[],pile=[0],lines=code.replace(/\r/g,'').split('\n'),open=[];
 const put=(k,v,n)=>out.push({k,v,n});
 lines.forEach((raw,i)=>{
  const n=i+1,s=raw.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\t/g,'    ');let p=0;
  if(!open.length){
   if(/^\s*(#.*)?$/.test(s))return;
   const w=s.match(/^ */)[0].length;p=w;
   if(w>pile.at(-1)){pile.push(w);put('in','',n)}
   else{while(w<pile.at(-1)){pile.pop();put('out','',n)}if(w!==pile.at(-1))throw new Oops('IndentationError','The spaces in front of this line do not fit. Line it up with the lines above.',n)}
  }
  while(p<s.length){
   const r=s.slice(p);let m;
   if(m=r.match(/^ +/)){p+=m[0].length;continue}
   if(r[0]==='#')break;
   if(m=r.match(/^([fF]?)(["'])/)){
    const q=m[2],f=!!m[1];let j=m[0].length,v='';
    for(;;){
     if(j>=r.length)throw syn(`The words need a ${q} at the end too.`,n);
     if(r[j]===q)break;
     if(r[j]==='\\'){const e={n:'\n',t:'\t','\\':'\\','"':'"',"'":"'"}[r[j+1]];if(e===undefined){v+=r[j];j++}else{v+=e;j+=2}continue}
     v+=r[j++];
    }
    put(f?'fstr':'str',v,n);p+=j+1;continue;
   }
   if(m=r.match(/^(\d+\.\d*|\.\d+)/)){put('num',new Float(+m[0]),n);p+=m[0].length;continue}
   if(m=r.match(/^\d+/)){
    if(/^[A-Za-z_]/.test(r.slice(m[0].length)))throw syn('A name can not start with a number.',n);
    if(/^0+[1-9]/.test(m[0]))throw syn('A number can not start with 0.',n);
    put('num',+m[0],n);p+=m[0].length;continue;
   }
   if(m=r.match(/^[\p{L}_][\p{L}\p{N}_]*/u)){put(KEY.has(m[0])?'key':'name',m[0],n);p+=m[0].length;continue}
   if(m=r.match(/^(\*\*=|\/\/=|\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|[-+*\/%<>=()[\]{},:.])/)){
    const o=m[0];
    if('([{'.includes(o))open.push([o,n]);
    if(')]}'.includes(o)){const a=open.pop();if(!a||'([{'.indexOf(a[0])!==')]}'.indexOf(o))throw syn(`There is a ${o} too many, or it does not fit.`,n)}
    put('op',o,n);p+=o.length;continue;
   }
   throw syn(`Python does not know the sign ${r[0]}`,n);
  }
  if(!open.length)put('end','',n);
 });
 if(open.length)throw syn(`A ${open.at(-1)[0]} was opened and never closed.`,open.at(-1)[1]);
 while(pile.length>1){pile.pop();put('out','',lines.length)}
 put('stop','',lines.length);return out;
}

/* From words to a tree. s: a statement, x: an expression, n: its line. */
function parse(code){
 const T=words(code);let i=0;
 const now=()=>T[i],is=(v,k='op')=>T[i].k===k&&T[i].v===v,take=(v,k='op')=>is(v,k)?T[i++]:null,kw=v=>take(v,'key');
 const need=(v,say)=>{const t=take(v);if(!t)throw syn(say||`Python expected ${v} here.`,now().n);return t};
 const word=()=>{const t=now();if(t.k!=='name')throw syn(t.k==='key'?`The word ${t.v} belongs to Python. Pick another name.`:'Python expected a name here.',t.n);i++;return t.v};
 function body(what){
  if(!take(':'))throw syn(`The line with ${what} ends with a colon  :`,now().n);
  if(now().k!=='end')return[simple()];
  const n=T[i++].n;
  if(now().k!=='in')throw new Oops('IndentationError',`The line after ${what} starts with 4 spaces, so Python knows it belongs inside.`,now().k==='stop'?n:now().n);
  i++;const l=[];while(now().k!=='out'&&now().k!=='stop')l.push(stmt());if(now().k==='out')i++;return l;
 }
 function stmt(){
  const t=now(),n=t.n;
  if(t.k==='in')throw new Oops('IndentationError','This line has spaces in front that should not be there.',n);
  if(kw('if')){const c=[[expr(),body('if')]];let no=null;for(;;){if(kw('elif'))c.push([expr(),body('elif')]);else{if(kw('else'))no=body('else');break}}return{s:'if',c,no,n}}
  if(kw('while'))return{s:'while',c:expr(),b:body('while'),n};
  if(kw('for')){const v=target();if(!kw('in'))throw syn('A for line says: for … in …',now().n);return{s:'for',v,e:exprs(),b:body('for'),n}}
  if(kw('def')){
   const f=word(),a=[];need('(','After the new name come round brackets ( )');
   while(!take(')')){const p=word();a.push([p,take('=')?expr():null]);if(!take(',')&&!is(')'))throw syn('Put a comma between the names in the brackets.',now().n)}
   return{s:'def',f,a,b:body('def'),n};
  }
  if(is('elif','key')||is('else','key'))throw syn(`${t.v} needs an if above it, lined up with it.`,n);
  return simple();
 }
 function simple(){
  const n=now().n,s=small(n),t=now();
  if(t.k!=='end')throw syn(t.k==='str'||t.k==='fstr'||t.k==='name'||t.k==='num'?s.s==='expr'&&s.e.x==='name'?`${s.e.v} needs round brackets ( ) around what comes next.`:'Something is missing between these words. Maybe a comma?':is('=')?'One = puts a thing in a box. To compare, use two: ==':'Python did not expect this here.',n);
  i++;return s;
 }
 function small(n){
  if(kw('pass'))return{s:'pass',n};if(kw('break'))return{s:'break',n};if(kw('continue'))return{s:'continue',n};
  if(kw('return'))return{s:'return',e:now().k==='end'?null:exprs(),n};
  if(kw('global')){const l=[word()];while(take(','))l.push(word());return{s:'global',l,n}}
  if(kw('import')){const m=word();return{s:'import',m,as:kw('as')?word():m,n}}
  if(kw('from')){
   const m=word();if(!kw('import'))throw syn('It goes: from … import …',n);if(take('*'))return{s:'from',m,all:true,n};
   const l=[];do{const a=word();l.push([a,kw('as')?word():a])}while(take(','));return{s:'from',m,l,n};
  }
  if(now().k==='key'&&!['not','True','False','None'].includes(now().v))throw syn(`${now().v} can not be used here.`,n);
  const a=exprs();
  if(is('=')){const to=[a];while(take('='))to.push(exprs());const e=to.pop();to.forEach(x=>canHold(x,n));return{s:'set',to,e,n}}
  for(const o of['+=','-=','*=','/=','//=','%=','**='])if(take(o)){canHold(a,n);if(a.x!=='name'&&a.x!=='at')throw syn('Only one box at a time here.',n);return{s:'aug',to:a,o:o.slice(0,-1),e:exprs(),n}}
  return{s:'expr',e:a,n};
 }
 function canHold(x,n){if(x.x==='tuple'||x.x==='list')return x.l.forEach(y=>canHold(y,n));if(x.x!=='name'&&x.x!=='at')throw syn('On the left of = stands a name, like a label on a box.',n)}
 function target(){const l=[{x:'name',v:word()}];while(take(','))l.push({x:'name',v:word()});return l.length>1?{x:'tuple',l}:l[0]}
 function exprs(){const a=expr();if(!is(','))return a;const l=[a];while(take(',')){if(now().k==='end'||is('=')||is(')')||is(':'))break;l.push(expr())}return{x:'tuple',l}}
 function expr(){const a=or();if(is('if','key')){const n=T[i++].n,c=or();if(!kw('else'))throw syn('This if needs an else.',n);return{x:'pick',c,a,b:expr(),n}}return a}
 function or(){let a=and();while(kw('or'))a={x:'or',a,b:and()};return a}
 function and(){let a=not();while(kw('and'))a={x:'and',a,b:not()};return a}
 function not(){return kw('not')?{x:'not',a:not()}:cmp()}
 function cmp(){
  const a=sum(),l=[];
  for(;;){
   const t=now();let o;
   if(t.k==='op'&&['==','!=','<','>','<=','>='].includes(t.v)){o=t.v;i++}
   else if(kw('in'))o='in';
   else if(is('not','key')&&T[i+1].v==='in'){i+=2;o='not in'}
   else if(kw('is'))o=kw('not')?'!=':'==';
   else break;
   l.push([o,sum()]);
  }
  return l.length?{x:'cmp',a,l}:a;
 }
 function side(next,ops){let a=next();for(;;){const t=now();if(t.k==='op'&&ops.includes(t.v)){i++;a={x:'bin',o:t.v,a,b:next()}}else return a}}
 function sum(){return side(mul,['+','-'])}
 function mul(){return side(neg,['*','/','//','%'])}
 function neg(){if(take('-'))return{x:'neg',a:neg()};if(take('+'))return neg();return pow()}
 function pow(){const a=tail();return take('**')?{x:'bin',o:'**',a,b:neg()}:a}
 function tail(){
  let a=atom();
  for(;;){
   const n=now().n;
   if(take('(')){
    const args=[],named={};
    while(!take(')')){
     if(now().k==='name'&&T[i+1].k==='op'&&T[i+1].v==='='){const k=word();i++;named[k]=expr()}else args.push(expr());
     if(!take(',')&&!is(')'))throw syn('Something is missing between these. Maybe a comma?',n);
    }
    a={x:'call',f:a,args,named,n};
   }else if(take('[')){
    const lo=is(':')?null:expr();
    if(take(':')){const hi=is(']')?null:expr();need(']');a={x:'cut',a,lo,hi}}else{need(']');a={x:'at',a,i:lo}}
   }else if(take('.'))a={x:'dot',a,v:word()};
   else return a;
  }
 }
 function atom(){
  const t=T[i++],n=t.n;
  if(t.k==='num')return{x:'val',v:t.v};
  if(t.k==='str'||t.k==='fstr'){let a=piece(t);while(now().k==='str'||now().k==='fstr')a={x:'bin',o:'+',a,b:piece(T[i++])};return a}
  if(t.k==='name')return{x:'name',v:t.v};
  if(t.k==='key'&&['True','False','None'].includes(t.v))return{x:'val',v:{True:true,False:false,None:null}[t.v]};
  if(t.k==='op'&&t.v==='('){if(take(')'))return{x:'tuple',l:[]};const a=exprs();need(')','The round bracket ( needs a ) at the end.');return a}
  if(t.k==='op'&&t.v==='['){
   const l=[];
   while(!take(']')){l.push(expr());if(is('for','key'))throw syn('This app does not know a for inside [ ] yet. Put the for on its own line.',n);if(!take(',')&&!is(']'))throw syn('Put a comma between the things in the list.',n)}
   return{x:'list',l};
  }
  if(t.k==='op'&&t.v==='{'){
   const l=[];
   while(!take('}')){const k=expr();need(':','In { } every name gets a colon and a value.');l.push([k,expr()]);if(!take(',')&&!is('}'))throw syn('Put a comma between the pairs.',n)}
   return{x:'dict',l};
  }
  i--;
  if(t.k==='end'||t.k==='stop')throw syn('This line stops too early. Something is missing at the end.',n);
  if(t.k==='key')throw syn(`${t.v} can not be used here.`,n);
  throw syn(t.v==='='?'One = puts a thing in a box. To compare, use two: ==':`Python did not expect ${t.v||'this'} here.`,n);
 }
 /* Words, or words with { } in them. */
 function piece(t){
  if(t.k==='str')return{x:'val',v:t.v};
  const l=[],s=t.v;let b='';
  for(let j=0;j<s.length;j++){
   if(s[j]===s[j+1]&&'{}'.includes(s[j])){b+=s[j++];continue}
   if(s[j]==='{'){
    const e=s.indexOf('}',j),p=s.slice(j+1,e);if(e<0)throw syn('A { in the words needs a } too.',t.n);if(!p.trim())throw syn('There is nothing between { and }.',t.n);
    if(b)l.push({x:'val',v:b});b='';let a;try{a=parse(p.trim())[0]}catch(x){x.line=t.n;throw x}if(a?.s!=='expr')throw syn('Between { and } goes a name or a sum.',t.n);l.push(a.e);j=e;continue;
   }
   if(s[j]==='}')throw syn('There is a } too many in the words.',t.n);
   b+=s[j];
  }
  if(b||!l.length)l.push({x:'val',v:b});return{x:'join',l};
 }
 const all=[];while(now().k!=='stop')all.push(stmt());return all;
}

/* ---- Things a program works with ---- */
const typ=x=>x===null||x===undefined?'nothing':typeof x==='string'?'words':typeof x==='boolean'?'True or False':isNum(x)?'a number':{list:'a list',tuple:'a group',dict:'a dictionary',range:'a range',fn:'a command',mod:'a toolbox'}[x.t];
function fl(v){
 if(v===Infinity)return'inf';if(v===-Infinity)return'-inf';if(Number.isNaN(v))return'nan';
 const a=Math.abs(v);if(Number.isInteger(v)&&a<1e16)return(Object.is(v,-0)?'-0':v)+'.0';
 if(a<1e-4||a>=1e16){const[m,e]=v.toExponential().split('e');return`${m}e${e[0]}${e.slice(1).padStart(2,'0')}`}return String(v);
}
const repr=x=>{if(typeof x!=='string')return str(x);const q=x.includes("'")&&!x.includes('"')?'"':"'";return q+x.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replaceAll(q,'\\'+q)+q};
function str(x){
 if(typeof x==='string')return x;if(x===null||x===undefined)return'None';if(x===true)return'True';if(x===false)return'False';if(isF(x))return fl(x.v);if(typeof x==='number')return String(x);
 if(x.t==='list')return`[${x.v.map(repr).join(', ')}]`;if(x.t==='tuple')return`(${x.v.map(repr).join(', ')}${x.v.length===1?',':''})`;if(x.t==='dict')return`{${[...x.v.values()].map(([k,v])=>`${repr(k)}: ${repr(v)}`).join(', ')}}`;
 if(x.t==='range')return`range(${x.a}, ${x.b}${x.s===1?'':`, ${x.s}`})`;return`<${x.n}>`;
}
const size=x=>typeof x==='string'?[...x].length:x?.t==='dict'?x.v.size:x?.t==='range'?many(x).length:x?.t==='list'||x?.t==='tuple'?x.v.length:null;
const yes=x=>x===null||x===undefined?false:isNum(x)?num(x)!==0:(size(x)??1)>0;
const rows=x=>x?.t==='list'||x?.t==='tuple';
function same(a,b){
 if(isNum(a)&&isNum(b))return num(a)===num(b);if(a===b)return true;if(!a||!b||a.t!==b.t||!a.t)return false;
 if(rows(a))return a.v.length===b.v.length&&a.v.every((x,i)=>same(x,b.v[i]));if(a.t==='range')return same(list(many(a)),list(many(b)));
 return a.t==='dict'&&a.v.size===b.v.size&&[...a.v].every(([k,[,v]])=>b.v.has(k)&&same(v,b.v.get(k)[1]));
}
const key=k=>{if(k?.t&&k.t!=='tuple')throw new Oops('TypeError',`${typ(k)} can not be a name in a dictionary.`);return isNum(k)?'n'+num(k):repr(k)};
function many(x){
 if(typeof x==='string')return[...x];if(rows(x))return x.v;if(x?.t==='dict')return[...x.v.values()].map(e=>e[0]);
 if(x?.t==='range'){const o=[];for(let k=x.a;x.s>0?k<x.b:k>x.b;k+=x.s){o.push(k);if(o.length>100000)throw new Oops('Too much','That is a very long row. Try a smaller number.')}return o}
 throw new Oops('TypeError',`Python can not go through ${typ(x)} one by one.${isNum(x)?` Try range(${str(x)})`:''}`);
}
const big=v=>{if(!Number.isSafeInteger(v))throw new Oops('Too much','That number is too big for this app.');return v+0};
function bin(o,a,b){
 if(isNum(a)&&isNum(b)){
  const x=num(a),y=num(b),f=isF(a)||isF(b),r=v=>f?new Float(v):big(v);
  if(['/','//','%'].includes(o)&&y===0)throw new Oops('ZeroDivisionError','Nothing can be shared between 0 friends. Divide by another number.');
  if(o==='+')return r(x+y);if(o==='-')return r(x-y);if(o==='*')return r(x*y);if(o==='/')return new Float(x/y);const m=x%y,left=m?(m<0)!==(y<0)?m+y:m:y<0?-0:0;if(o==='%')return r(left);
  if(o==='//'){if(!f)return r(Math.floor(x/y));const d=(x-left)/y,k=Math.floor(d);return r(d?d-k>.5?k+1:k:x/y<0||Object.is(x/y,-0)?-0:0)}
  return!f&&y<0?new Float(x**y):r(x**y);
 }
 if(o==='+'){
  if(typeof a==='string'&&typeof b==='string')return a+b;if(rows(a)&&a.t===b?.t)return{t:a.t,v:[...a.v,...b.v]};
  throw new Oops('TypeError',`${typ(a).replace(/^./,c=>c.toUpperCase())} and ${typ(b)} do not stick together with +. With print you can put a comma between them.`);
 }
 if(o==='*'){
  const[s,n]=isNum(b)?[a,b]:[b,a];
  if(isNum(n)&&!isF(n)&&(typeof s==='string'||rows(s))){
   const k=Math.max(0,num(n));if((s.length??s.v.length)*k>20000)throw new Oops('Too much','That would be very, very long. Try a smaller number.');
   return typeof s==='string'?s.repeat(k):{t:s.t,v:Array.from({length:k},()=>s.v).flat()};
  }
 }
 throw new Oops('TypeError',`Python can not do ${typ(a)} ${o} ${typ(b)}.`);
}
function comp(o,a,b){
 if(o==='==')return same(a,b);if(o==='!=')return!same(a,b);
 if(o==='in'||o==='not in'){
  if(typeof b==='string'&&typeof a!=='string')throw new Oops('TypeError','Only words can be inside words.');
  const r=typeof b==='string'?b.includes(a):b?.t==='dict'?b.v.has(key(a)):many(b).some(x=>same(x,a));return o==='in'?r:!r;
 }
 let d;
 if(isNum(a)&&isNum(b))d=num(a)-num(b);
 else if(typeof a==='string'&&typeof b==='string')d=a<b?-1:a>b?1:0;
 else if(rows(a)&&a.t===b?.t){d=a.v.length-b.v.length;for(let i=0;i<Math.min(a.v.length,b.v.length);i++)if(!same(a.v[i],b.v[i])){d=comp('<',a.v[i],b.v[i])?-1:1;break}}
 else throw new Oops('TypeError',`Python can not say which is more: ${typ(a)} or ${typ(b)}.`);
 return o==='<'?d<0:o==='>'?d>0:o==='<='?d<=0:d>=0;
}
/* A word that looks like this one, for "Did you mean". */
function near(w,l){
 const far=(a,b)=>{let p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
 const r=[...l].map(x=>[far(w.toLowerCase(),x.toLowerCase()),x]).sort((a,b)=>a[0]-b[0])[0];return r&&r[0]<=(w.length>3?2:1)?r[1]:'';
}
const whole=(x,what)=>{if(typeof x==='boolean')return+x;if(typeof x!=='number')throw new Oops('TypeError',`${what} needs a whole number, and got ${typ(x)}.`);return x};
const place=(l,i)=>{let k=whole(i,'[ ]');if(k<0)k+=l.length;if(k<0||k>=l.length)throw new Oops('IndexError',l.length?`There is nothing at place ${i}. The first place is 0, the last is ${l.length-1}.`:'It is empty, so there is nothing to take.');return k};
const inOrder=(l,back)=>{const o=l.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>comp('<',a,b)?-1:comp('<',b,a)?1:back?j-i:i-j).map(x=>x[0]);return back?o.reverse():o};
const cap=s=>s.slice(0,1).toUpperCase()+s.slice(1).toLowerCase(),found=(l,x)=>{const i=l.v.findIndex(y=>same(x,y));if(i<0)throw new Oops('ValueError',`${repr(x)} is not in the list.`);return i};

/* What words, lists and dictionaries can do after a dot. */
const CAN={
 str:{upper:s=>s.toUpperCase(),lower:s=>s.toLowerCase(),title:s=>s.replace(/\p{L}+/gu,cap),capitalize:cap,strip:s=>s.trim(),count:(s,a)=>a===''?s.length+1:s.split(a).length-1,replace:(s,a,b)=>s.replaceAll(a,()=>b),startswith:(s,a)=>s.startsWith(a),endswith:(s,a)=>s.endsWith(a),find:(s,a)=>s.indexOf(a),isdigit:s=>/^\d+$/.test(s),
  split:(s,a)=>list(a===undefined?s.trim().split(/\s+/).filter(Boolean):s.split(a)),join(s,l){const v=many(l);if(v.some(x=>typeof x!=='string'))throw new Oops('TypeError','join only sticks words together.');return v.join(s)}},
 list:{append(l,x){l.v.push(x)},pop:(l,i=-1)=>l.v.splice(place(l.v,i),1)[0],insert(l,i,x){l.v.splice(i,0,x)},remove(l,x){l.v.splice(found(l,x),1)},reverse(l){l.v.reverse()},count:(l,x)=>l.v.filter(y=>same(x,y)).length,index:found,clear(l){l.v.length=0},extend(l,m){l.v.push(...many(m))},copy:l=>list([...l.v]),
  sort:Object.assign((l,a,named)=>{l.v.splice(0,l.v.length,...inOrder(l.v,yes(named.reverse)))},{raw:true})},
 tuple:{count:(l,x)=>l.v.filter(y=>same(x,y)).length,index:found},
 dict:{keys:d=>list(many(d)),values:d=>list([...d.v.values()].map(e=>e[1])),items:d=>list([...d.v.values()].map(e=>tuple([...e]))),get:(d,k,o=null)=>d.v.has(key(k))?d.v.get(key(k))[1]:o}
};
const toInt=x=>{if(typeof x==='string'){if(!/^\s*[+-]?\d+\s*$/.test(x))throw new Oops('ValueError',`${repr(x)} is not a whole number.`);return big(+x)}if(isNum(x))return big(Math.trunc(num(x)));throw new Oops('TypeError',`int can not make a number from ${typ(x)}.`)};
const toFloat=x=>{if(typeof x==='string'){if(!/^\s*[+-]?(\d+\.?\d*|\.\d+)\s*$/.test(x))throw new Oops('ValueError',`${repr(x)} is not a number.`);return new Float(+x)}if(isNum(x))return new Float(num(x));throw new Oops('TypeError','float needs a number.')};
const needNum=(x,w)=>{if(!isNum(x))throw new Oops('TypeError',`${w} needs a number.`);return x};
function most(n,s,a){const l=a.length===1?many(a[0]):a;if(!l.length)throw new Oops('ValueError',`${n} needs at least one thing.`);return l.reduce((x,y)=>comp(s,y,x)?y:x)}
/* [fewest, most] things in the brackets. raw: gets (things, named things). */
const some=(f,min,max)=>Object.assign(f,{min,max}),raw=f=>Object.assign(f,{raw:true});
const builtins=host=>({
 print:raw((a,n)=>host.print(a.map(str).join(n.sep??' ')+(n.end??'\n'))),
 input:some(q=>{if(!host.input)throw new Oops('Not here','input does not work in this app yet.');return host.input(q===undefined?'':str(q))},0,1),
 len:some(x=>{const n=size(x);if(n===null)throw new Oops('TypeError',`len counts words and lists, and this is ${typ(x)}.`);return n},1,1),
 range:some((...a)=>{a=a.map(x=>whole(x,'range'));const[p,q,s=1]=a.length===1?[0,a[0]]:a;if(!s)throw new Oops('ValueError','The step of range can not be 0.');return{t:'range',a:p,b:q,s}},1,3),
 str:some((x='')=>str(x),0,1),int:some((x=0)=>toInt(x),0,1),float:some((x=0)=>toFloat(x),0,1),bool:some((x=false)=>yes(x),0,1),list:some(x=>list(x===undefined?[]:[...many(x)]),0,1),
 abs:some(x=>isF(needNum(x,'abs'))?new Float(Math.abs(x.v)):Math.abs(x),1,1),min:(...a)=>most('min','<',a),max:(...a)=>most('max','>',a),sum:some((l,s=0)=>many(l).reduce((a,b)=>bin('+',a,b),s),1,2),
 sorted:raw((a,n)=>list(inOrder(many(a[0]),yes(n.reverse)))),reversed:some(l=>list([...many(l)].reverse()),1,1),enumerate:some((l,s=0)=>list(many(l).map((x,i)=>tuple([i+s,x]))),1,2),
 zip:(...l)=>{const m=l.map(many);return list(Array.from({length:Math.min(...m.map(x=>x.length))},(_,i)=>tuple(m.map(x=>x[i]))))},
 round:some((x,n)=>{const v=num(needNum(x,'round'));if(n===undefined||n===null){const f=Math.floor(v),d=v-f;return big(d<.5?f:d>.5?f+1:f%2?f+1:f)}return isF(x)?new Float(Number(v.toFixed(n))):x},1,2)
});
const RANDOM={
 randint:some((a,b)=>{whole(a,'randint');whole(b,'randint');if(b<a)throw new Oops('ValueError','The first number of randint is the smallest one.');return a+Math.floor(Math.random()*(b-a+1))},2,2),
 choice:some(l=>{const v=many(l);if(!v.length)throw new Oops('IndexError','There is nothing to choose from.');return v[Math.floor(Math.random()*v.length)]},1,1),
 shuffle:some(l=>{if(l?.t!=='list')throw new Oops('TypeError','shuffle needs a list.');for(let i=l.v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l.v[i],l.v[j]]=[l.v[j],l.v[i]]}},1,1),
 random:some(()=>new Float(Math.random()),0,0)
};

/* ---- Running ---- */
class Back extends Error{constructor(v){super();this.v=v}}
const BREAK='break',NEXT='continue';
async function run(code,{mods={},print=()=>{},line,input,most:limit=20000,stopped=()=>false}={}){
 const tree=parse(code),fns=o=>Object.fromEntries(Object.entries(o).map(([n,f])=>[n,{t:'fn',n,f}])),all=fns(builtins({print,input})),top=new Map,boxes={random:RANDOM,...mods};let steps=0,at=1,deep=0;
 const tick=async n=>{at=n;if(stopped())throw new Stop;if(++steps>limit)throw new Oops('Too long','This program goes on and on, so I stopped it.',n);if(line)await line(n);else if(steps%500===0)await 0};
 const get=(n,S)=>{
  if(S.env?.has(n)&&!S.glob.has(n))return S.env.get(n);if(top.has(n))return top.get(n);if(Object.hasOwn(all,n))return all[n];
  const s=near(n,[...(S.env?.keys()||[]),...top.keys(),...Object.keys(all)]);throw new Oops('NameError',`Python does not know ${n}.${s?` Did you mean ${s}?`:` If these are words to say, put " around them.`}`);
 };
 const put=async(x,v,S)=>{
  if(x.x==='name'){if(S.env&&!S.glob.has(x.v))S.env.set(x.v,v);else top.set(x.v,v);return}
  if(x.x==='at'){const a=await ev(x.a,S),i=await ev(x.i,S);if(a?.t==='list')a.v[place(a.v,i)]=v;else if(a?.t==='dict')a.v.set(key(i),[i,v]);else throw new Oops('TypeError',`Places in ${typ(a)} can not be changed.`);return}
  const l=many(v);if(l.length!==x.l.length)throw new Oops('ValueError',`There are ${x.l.length} names for ${l.length} things.`);for(let i=0;i<l.length;i++)await put(x.l[i],l[i],S);
 };
 const call=async(f,args,named,n)=>{
  if(f?.t!=='fn')throw new Oops('TypeError',`${typ(f).replace(/^./,c=>c.toUpperCase())} is not a command, so ( ) does not work after it.`);
  if(f.f){
   const g=f.f,k=Object.keys(named).find(k=>!g.raw||!['sep','end','reverse'].includes(k));if(k)throw new Oops('TypeError',`${f.n} does not know ${k}.`);
   if(args.length>(g.max??99)||args.length<(g.min??0))throw new Oops('TypeError',g.max===0?`${f.n} wants nothing in its brackets.`:`${f.n} wants ${g.min===g.max?g.min:`${g.min} to ${g.max}`} ${g.max===1?'thing':'things'} in its brackets.`);
   const r=await(g.raw?f.me?g(f.me,args,named):g(args,named):f.me!==undefined?g(f.me,...args):g(...args));at=n;return r===undefined?null:r;
  }
  const env=new Map,d=f.d;if(args.length>d.a.length)throw new Oops('TypeError',d.a.length?`${d.f} takes ${d.a.length} ${d.a.length===1?'thing':'things'}, and got ${args.length}.`:`${d.f} wants nothing in its brackets.`);
  for(const k in named)if(!d.a.some(p=>p[0]===k))throw new Oops('TypeError',`${d.f} does not know ${k}.`);
  d.a.forEach(([p],i)=>{if(i<args.length)env.set(p,args[i]);else if(Object.hasOwn(named,p))env.set(p,named[p]);else if(i in f.def)env.set(p,f.def[i]);else throw new Oops('TypeError',`${d.f} still needs ${p} in its brackets.`)});
  if(++deep>150)throw new Oops('RecursionError',`${d.f} keeps calling itself and never stops.`);
  try{const r=await block(d.b,{env,glob:new Set});if(r)throw new Oops('SyntaxError',`${r} only works inside a loop.`);return null}catch(e){if(e instanceof Back)return e.v;throw e}finally{deep--;at=n}
 };
 const ev=async(x,S)=>{
  switch(x.x){
   case'val':return x.v;
   case'name':return get(x.v,S);
   case'bin':{const a=await ev(x.a,S);return bin(x.o,a,await ev(x.b,S))}
   case'neg':{const a=needNum(await ev(x.a,S),'-');return isF(a)?new Float(-a.v):0-a}
   case'not':return!yes(await ev(x.a,S));
   case'and':{const a=await ev(x.a,S);return yes(a)?ev(x.b,S):a}
   case'or':{const a=await ev(x.a,S);return yes(a)?a:ev(x.b,S)}
   case'pick':return yes(await ev(x.c,S))?ev(x.a,S):ev(x.b,S);
   case'cmp':{let a=await ev(x.a,S);for(const[o,y]of x.l){const b=await ev(y,S);if(!comp(o,a,b))return false;a=b}return true}
   case'join':{let s='';for(const p of x.l)s+=str(await ev(p,S));return s}
   case'list':case'tuple':{const v=[];for(const y of x.l)v.push(await ev(y,S));return{t:x.x,v}}
   case'dict':{const v=new Map;for(const[k,y]of x.l){const a=await ev(k,S);v.set(key(a),[a,await ev(y,S)])}return{t:'dict',v}}
   case'at':{
    const a=await ev(x.a,S),i=await ev(x.i,S);
    if(a?.t==='dict'){if(!a.v.has(key(i)))throw new Oops('KeyError',`${repr(i)} is not in there.`);return a.v.get(key(i))[1]}
    if(typeof a!=='string'&&!rows(a)&&a?.t!=='range')throw new Oops('TypeError',`${typ(a).replace(/^./,c=>c.toUpperCase())} has no places to look in.`);const l=many(a);return l[place(l,i)];
   }
   case'cut':{const a=await ev(x.a,S),w=async y=>{const v=y?await ev(y,S):null;return v===null?undefined:whole(v,'[ : ]')},l=many(a).slice(await w(x.lo)??0,await w(x.hi));return typeof a==='string'?l.join(''):{t:a.t==='tuple'?'tuple':'list',v:l}}
   case'dot':{
    const a=await ev(x.a,S);if(a?.t==='mod'){if(!Object.hasOwn(a.v,x.v)){const s=near(x.v,Object.keys(a.v));throw new Oops('AttributeError',`${a.n} has no ${x.v}.${s?` Did you mean ${s}?`:''}`)}return a.v[x.v]}
    const c=CAN[typeof a==='string'?'str':a?.t];if(!c||!Object.hasOwn(c,x.v)){const s=c&&near(x.v,Object.keys(c));throw new Oops('AttributeError',`${typ(a).replace(/^./,c=>c.toUpperCase())} can not do ${x.v}.${s?` Did you mean ${s}?`:''}`)}
    return{t:'fn',n:x.v,f:c[x.v],me:a};
   }
   case'call':{const f=await ev(x.f,S),a=[],m={};for(const y of x.args)a.push(await ev(y,S));for(const k in x.named)m[k]=await ev(x.named[k],S);return call(f,a,m,x.n)}
  }
 };
 const box=m=>{if(!Object.hasOwn(boxes,m)){const s=near(m,Object.keys(boxes));throw new Oops('ModuleNotFoundError',`There is no toolbox called ${m} here.${s?` Did you mean ${s}?`:''}`)}return fns(boxes[m])};
 const block=async(l,S)=>{for(const s of l){const r=await step(s,S);if(r)return r}};
 const step=async(s,S)=>{
  await tick(s.n);const here=S.env||top;
  switch(s.s){
   case'pass':return;case'break':return BREAK;case'continue':return NEXT;
   case'expr':await ev(s.e,S);return;
   case'set':{const v=await ev(s.e,S);for(const t of s.to)await put(t,v,S);return}
   case'aug':{const a=await ev(s.to,S),b=await ev(s.e,S);if(a?.t==='list'&&s.o==='+')a.v.push(...many(b));else await put(s.to,bin(s.o,a,b),S);return}
   case'if':for(const[c,b]of s.c)if(yes(await ev(c,S)))return block(b,S);return s.no?block(s.no,S):undefined;
   case'while':while(yes(await ev(s.c,S))){if(await block(s.b,S)===BREAK)return;await tick(s.n)}return;
   case'for':{const l=many(await ev(s.e,S));for(let i=0;i<l.length;i++){if(i)await tick(s.n);await put(s.v,l[i],S);if(await block(s.b,S)===BREAK)return}return}
   case'def':{const def={};for(let i=0;i<s.a.length;i++)if(s.a[i][1])def[i]=await ev(s.a[i][1],S);here.set(s.f,{t:'fn',n:s.f,d:s,def});return}
   case'return':if(!S.env)throw new Oops('SyntaxError','return only works inside def.');throw new Back(s.e?await ev(s.e,S):null);
   case'global':s.l.forEach(n=>S.glob.add(n));return;
   case'import':here.set(s.as,{t:'mod',n:s.m,v:box(s.m)});return;
   case'from':{
    const m=box(s.m);if(s.all){for(const k in m)here.set(k,m[k]);return}
    for(const[a,b]of s.l){if(!Object.hasOwn(m,a)){const q=near(a,Object.keys(m));throw new Oops('ImportError',`${s.m} has no ${a}.${q?` Did you mean ${q}?`:''}`)}here.set(b,m[a])}
   }
  }
 };
 try{const r=await block(tree,{env:null,glob:new Set});if(r)throw new Oops('SyntaxError',`${r} only works inside a loop.`)}catch(e){if(e instanceof Oops&&!e.line)e.line=at;throw e}
 return{vars:top};
}
return{run,parse,str,num,many,some,Oops,Stop,KEY};
})();
if(typeof module!=='undefined')module.exports=Py;
