/* The lessons, and the little worlds they play in. No screen code here, so tools/python.test.mjs can play every lesson by itself.

   A step: t says what the child does.
     see    look at the code and press play
     make   change the yellow parts as you like:            [[one|two|three]]
     tap    put the right pieces in the gaps:               [[the right piece]]   bag: pieces that are wrong
     type   type the missing part, letter by letter:        [[Hello]]   or your own words: [[?name]]
     guess  say what will happen, then see it happen:       q: the choices, the first one is right (they are shuffled on the screen)
     bug    one line is wrong; find it, then pick what it should be:   line, fix: the first one is right
   map: the garden. M Monty, a apple, r rock, . grass */
const GO='from garden import *\n\n',ART='from turtle import *\n\n',PICS='from pictures import show\n\n';
const CHAPTERS=[
{n:'Say hello',pic:'bell',skill:'Giving commands in order',a:'#5aa2ff',b:'#1c4fc0',got:'You can make the computer talk with print!',code:'print("Hello!")',steps:[
 {t:'see',say:'This is Monty the snake. Monty does what your code says. Press the green button!',code:'print("Hello!")'},
 {t:'make',say:'print makes Monty talk. Tap a yellow word to pick what Monty says. Then press play.',code:'print("[[Hello!|I like cake|Boo!|Good morning]]")'},
 {t:'tap',say:'Which word makes Monty talk? Put it in the gap.',code:'[[print]]("Hi!")',bag:['jump','cake']},
 {t:'guess',say:'What will Monty say?',code:'print("moo")',q:['moo','print','meow']},
 {t:'type',say:'Now you type! Find the letters on the keys.',code:'print("[[hi]]")'},
 {t:'tap',say:'Code goes from top to bottom. Help Monty count down to the rocket!',code:'print("3")\n[[print("2")]]\n[[print("1")]]\nprint("Go!")',bag:['print("9")']},
 {t:'bug',say:'Oh no, one word is spelled wrong. Tap the line that is broken.',code:'print("I")\nprnt("love")\nprint("you")',line:2,fix:['print("love")','pront("love")']},
 {t:'type',say:'Type your own name, and Monty says hello to you.',code:'print("Hello")\nprint("[[?name]]")'}]},
{n:'Picture show',pic:'star',skill:'Giving commands in order',a:'#ff7fb0',b:'#c02468',got:'You can show pictures with code!',code:'show("cat")',steps:[
 {t:'see',say:'The first line opens a box full of pictures. Then show puts one on the screen.',code:PICS+'show("cat")'},
 {t:'make',say:'Pick another picture and press play.',code:PICS+'show("[[rocket|dog|pizza|tiger]]")'},
 {t:'tap',say:'Show the frog first, and then the moon.',code:PICS+'show("[[frog]]")\nshow("[[moon]]")',bag:['bus']},
 {t:'guess',say:'Which picture comes last?',code:PICS+'show("sun")\nshow("fish")',q:['fish','sun','car'],pics:true,last:true},
 {t:'type',say:'Type the word bee, and see who comes.',code:PICS+'show("[[bee]]")'},
 {t:'bug',say:'Words need these little marks on both sides. One line forgot them. Which one?',code:PICS+'show("apple")\nshow(cake)\nshow("egg")',line:4,fix:['show("cake")','show[cake]']},
 {t:'make',say:'Make your own picture story! Change everything you like.',code:PICS+'print("One day")\nshow("[[lion|panda|robot|duck]]")\nprint("found a")\nshow("[[cake|crown|kite|key]]")'}]},
{n:'The garden',pic:'apple',skill:'Giving commands in order',a:'#4fd18b',b:'#0e8a5a',got:'You can walk Monty through the garden, one command at a time!',code:'go_right()',steps:[
 {t:'see',say:'Monty is hungry! Watch how go right moves one step, and eat eats the apple.',code:GO+'go_right()\neat()',map:['....','Ma..','....']},
 {t:'tap',say:'Bring Monty to the apple, and eat it.',code:GO+'[[go_right()]]\n[[go_right()]]\n[[eat()]]',bag:['go_left()'],map:['....','M.a.','....']},
 {t:'tap',say:'Now the apple is higher. Which way first?',code:GO+'[[go_up()]]\n[[go_right()]]\n[[eat()]]',bag:['go_down()'],map:['.a..','M...','....']},
 {t:'see',say:'A number in the brackets means: do that many steps.',code:GO+'go_right(3)\neat()',map:['....','M..a','....']},
 {t:'type',say:'Count the steps to the apple and type the number.',code:GO+'go_right([[4]])\neat()',map:['.....','M...a','.....']},
 {t:'tap',say:'A rock is in the way. Walk around it!',code:GO+'[[go_up()]]\n[[go_right(2)]]\n[[go_down()]]\n[[eat()]]',bag:['go_left(2)'],map:['....','Mra.','....']},
 {t:'bug',say:'Monty walks the wrong way. Press play to look, then tap the wrong line.',code:GO+'go_right(2)\ngo_up()\neat()',line:4,fix:['go_down()','go_left()'],map:['....','M...','..a.']},
 {t:'tap',say:'Two apples! Eat them both.',code:GO+'[[go_right()]]\n[[eat()]]\n[[go_down(2)]]\n[[eat()]]',bag:['go_up()'],map:['Ma..','....','.a..']}]},
{n:'Numbers',pic:'coin',skill:'Numbers and sums in code',a:'#ffb43d',b:'#d9610c',got:'You know that numbers can be added, and that words can be repeated!',code:'print(2 + 3)',steps:[
 {t:'see',say:'Python is very good at sums. No little marks around numbers!',code:'print(2 + 3)'},
 {t:'make',say:'Make your own sum.',code:'print([[4|1|7|10]] + [[4|2|5|100]])'},
 {t:'guess',say:'What will Monty say now?',code:'print(5 - 1)',q:['4','5 - 1','6']},
 {t:'guess',say:'Careful! Now there are little marks around it. What will Monty say?',code:'print("5 - 1")',q:['5 - 1','4','51']},
 {t:'see',say:'A star means times. Even words can do it!',code:'print("ha" * 3)'},
 {t:'type',say:'Monty wants to say ho ho ho ho. How many times?',code:'print("ho " * [[4]])'},
 {t:'tap',say:'Three apples and two apples. Which sum finds how many there are?',code:'print([[3 + 2]])',bag:['3 - 2','"3 + 2"']},
 {t:'make',say:'A comma puts words and numbers next to each other.',code:'print("I have", [[2|3|10]] * 2, "[[socks|eyes|cookies]]")'}]},
{n:'Again, again!',pic:'drum',skill:'Repeating with for',a:'#a98bff',b:'#5b34c9',got:'You can repeat things with for. Real programmers do that every day!',code:'for i in range(3):',steps:[
 {t:'see',say:'for does something again and again. This one does it three times. See how the line below starts a bit further in?',code:'for i in range(3):\n    print("Hip hip hooray!")'},
 {t:'make',say:'How many times, and what? You choose!',code:'for i in range([[2|4|6]]):\n    print("[[Quack|Choo choo|Knock knock]]")'},
 {t:'guess',say:'How many times does Monty say woof?',code:'for i in range(2):\n    print("woof")',q:['2 times','1 time','3 times'],count:true},
 {t:'type',say:'Make Monty say yes five times.',code:'for i in range([[5]]):\n    print("yes")'},
 {t:'tap',say:'Walk and eat, walk and eat. Put both inside the for, so they are done again and again.',code:GO+'for i in range(3):\n    [[go_right()]]\n    [[eat()]]',bag:['go_left()'],map:['.....','Maaa.','.....']},
 {t:'guess',say:'The line at the end is not inside the for. What does Monty say last?',code:'for i in range(2):\n    print("tick")\nprint("ding")',q:['ding','tick','range'],last:true},
 {t:'bug',say:'Monty should climb the stairs, but the number is too small. Tap the wrong line.',code:GO+'for i in range(1):\n    go_right()\n    go_up()\n    eat()',line:3,fix:['for i in range(3):','for i in range(0):'],map:['...a','..a.','.a..','M...']},
 {t:'see',say:'Here is a secret: i counts along, and Python starts counting at zero!',code:'for i in range(4):\n    print(i)\nprint("Go!")'}]},
{n:'Paint with code',pic:'kite',skill:'Drawing with the turtle',a:'#45cdcb',b:'#07798c',got:'You can draw with the turtle. It is a real part of Python!',code:'forward(100)',steps:[
 {t:'see',say:'This turtle has a pen. It draws where it walks.',code:ART+'forward(100)'},
 {t:'see',say:'right 90 turns the turtle around a corner. It does not walk, it only turns.',code:ART+'forward(100)\nright(90)\nforward(100)'},
 {t:'make',say:'Pick a color and a thick or a thin pen.',code:ART+'color("[[red|blue|green|orange]]")\npensize([[10|3|25]])\nforward(120)\nright(90)\nforward(120)'},
 {t:'tap',say:'Finish the square. It has four sides!',code:ART+'for i in range([[4]]):\n    forward(100)\n    right(90)',bag:['2','3']},
 {t:'guess',say:'What will this draw?',code:ART+'for i in range(3):\n    forward(120)\n    right(120)',q:['a triangle','a circle','a square'],shape:3},
 {t:'make',say:'One small number makes a star. Pick your own color!',code:ART+'color("[[gold|purple|deeppink]]")\npensize(6)\nfor i in range(5):\n    forward(160)\n    right(144)'},
 {t:'tap',say:'A flower is a circle, again and again. Which word draws a circle?',code:ART+'color("hotpink")\npensize(5)\nfor i in range(8):\n    [[circle]](50)\n    right(45)',bag:['square','forward']},
 {t:'make',say:'A rainbow wheel! Change it and see what happens.',code:ART+'pensize([[8|3|14]])\nfor c in ["red", "orange", "gold",\n          "green", "blue", "purple"]:\n    color(c)\n    circle([[60|40|80]])\n    right(60)'}]},
{n:'Boxes with names',pic:'box',skill:'Keeping things in variables',a:'#ff9a6b',b:'#d0402b',got:'You can keep things in a box with a name. That is called a variable!',code:'pet = "cat"',steps:[
 {t:'see',say:'Put the word cat in a box, and write pet on the box. Then print what is inside.',code:'pet = "cat"\nprint(pet)'},
 {t:'make',say:'Put something else in the box.',code:'pet = "[[dragon|goldfish|dinosaur]]"\nprint("My pet is a", pet)'},
 {t:'guess',say:'What is in the box called apples?',code:'apples = 3\nprint(apples)',q:['3','apples','box']},
 {t:'guess',say:'First there are two. Then one more comes in. What will Monty say?',code:'eggs = 2\neggs = eggs + 1\nprint(eggs)',q:['3','2','eggs']},
 {t:'tap',say:'The box has the name age. Which word goes in the gap?',code:'age = 6\nprint("I am", [[age]])',bag:['"age"','box']},
 {t:'type',say:'Type the name of the box, so Monty can look inside.',code:'toy = "robot"\nprint([[toy]])'},
 {t:'bug',say:'The box is called name. One line uses a name that is not there.',code:'name = "Monty"\nprint("Hi")\nprint(nam)',line:3,fix:['print(name)','print("nam")']},
 {t:'make',say:'A birthday card! Fill the boxes.',code:PICS+'friend = "[[Grandma|Dad|Teddy|my friend]]"\ncandles = [[3|6|10]]\n\nprint("Happy birthday", friend)\nshow("cake")\nprint("*" * candles)'}]},
{n:'What if?',pic:'key',skill:'Choosing with if',a:'#6f8cff',b:'#2c2f9e',got:'Your code can choose by itself with if and else!',code:'if rain == "yes":',steps:[
 {t:'see',say:'if means: only when it is true. Two equal signs ask: are these the same?',code:'weather = "rain"\n\nif weather == "rain":\n    print("Take your boots!")'},
 {t:'make',say:'Change the weather. When is Monty silent?',code:'weather = "[[sun|rain]]"\n\nif weather == "sun":\n    print("Let us swim!")'},
 {t:'see',say:'else is for all the other times.',code:'snack = "soup"\n\nif snack == "cake":\n    print("Yummy!")\nelse:\n    print("Where is the cake?")'},
 {t:'guess',say:'Is 5 more than 3? What will Monty say?',code:'if 5 > 3:\n    print("yes")\nelse:\n    print("no")',q:['yes','no','5 > 3']},
 {t:'tap',say:'Monty may only eat when there is an apple. Put the right question after if.',code:GO+'for i in range(4):\n    go_right()\n    if [[apple_here()]]:\n        eat()',bag:['1 > 2','"apple" == "egg"'],map:['.....','M.a.a','.....']},
 {t:'guess',say:'Look at the age. What will Monty say?',code:'age = 6\n\nif age < 5:\n    print("little")\nelse:\n    print("big")',q:['big','little','6']},
 {t:'bug',say:'Monty should say hot when it is 30. One line asks the wrong thing.',code:'heat = 30\nif heat < 20:\n    print("hot")\nelse:\n    print("cold")',line:2,fix:['if heat > 20:','if heat == 20:']},
 {t:'make',say:'A magic answer machine! Play it again and again, the answer changes.',code:'from random import choice\n\nprint("Will I find a [[unicorn|treasure|dinosaur]]?")\nprint(choice(["Yes!", "No!", "Maybe", "Ask the cat"]))'}]},
{n:'Lists',pic:'book',skill:'Lists of things',a:'#3fd0a4',b:'#0a6f78',got:'You can keep many things in one list, and go through them one by one!',code:'zoo = ["lion", "fox"]',steps:[
 {t:'see',say:'A list keeps many things in a row, between square brackets.',code:'zoo = ["lion", "fox", "bee"]\nprint(zoo)'},
 {t:'see',say:'for takes them out of the list, one by one.',code:PICS+'zoo = ["lion", "fox", "bee"]\n\nfor animal in zoo:\n    show(animal)'},
 {t:'make',say:'Fill the lunch box!',code:PICS+'lunch = ["[[pizza|taco|bread]]", "[[apple|mango|corn]]", "[[cookie|cake|pancakes]]"]\n\nfor food in lunch:\n    show(food)'},
 {t:'guess',say:'Python counts from zero. Who is number zero?',code:'team = ["Ann", "Bob", "Eve"]\nprint(team[0])',q:['Ann','Bob','Eve']},
 {t:'tap',say:'One more friend wants to join the list. append puts it at the end.',code:PICS+'friends = ["cat", "dog"]\nfriends.[[append]]("frog")\n\nfor f in friends:\n    show(f)',bag:['eat','print']},
 {t:'guess',say:'len counts how many there are. What will Monty say?',code:'toys = ["ball", "kite", "car", "bus"]\nprint(len(toys))',q:['4','3','bus']},
 {t:'bug',say:'Between the things in a list comes a comma. Which line forgot one?',code:'a = ["red", "blue"]\nb = [1 2, 3]\nprint(a)\nprint(b)',line:2,fix:['b = [1, 2, 3]','b = [12, 3']},
 {t:'make',say:'A robot that makes silly sentences. Press play a few times!',code:'from random import choice\n\nwho = ["A cow", "The king", "My sock"]\nwhat = ["eats", "kisses", "[[paints|tickles|drives]]"]\n\nprint(choice(who), choice(what), "a [[banana|frog|train]]")'}]},
{n:'Your own command',pic:'crown',skill:'Making your own commands',a:'#ffc93d',b:'#c9571a',got:'You made your own commands. You are a Python programmer!',code:'def party():',steps:[
 {t:'see',say:'def teaches Python a new word. Here it learns what party means. The last line says: do it!',code:PICS+'def party():\n    show("balloon")\n    show("cake")\n    print("Hooray!")\n\nparty()'},
 {t:'guess',say:'The new word is used two times. How often does Monty say clap?',code:'def clap():\n    print("clap")\n\nclap()\nclap()',q:['2 times','1 time','3 times'],count:true},
 {t:'tap',say:'Monty learned how to bark. Now tell Monty to do it.',code:'def bark():\n    print("Woof woof!")\n\n[[bark()]]',bag:['print(bark)','meow()']},
 {t:'see',say:'A new command can get something in its brackets. Here it is a name.',code:'def hello(name):\n    print("Hello", name)\n\nhello("Monty")\nhello("moon")'},
 {t:'tap',say:'Teach the turtle to draw a square, then draw three of them.',code:ART+'def square(size):\n    for i in range(4):\n        forward(size)\n        right(90)\n\nsquare(40)\nsquare(80)\n[[square(120)]]',bag:['circle(120)','size(120)']},
 {t:'bug',say:'A new command is taught with def. One line got that word wrong.',code:'daf sing():\n    print("la la la")\n\nsing()',line:1,fix:['def sing():','for sing():']},
 {t:'make',say:'Your own flower garden! Everything you learned is in here.',code:ART+'def flower(c):\n    color(c)\n    for i in range(8):\n        circle([[30|20|45]])\n        right(45)\n\nflower("[[red|purple|orange]]")\nforward(140)\nflower("[[blue|hotpink|gold]]")'}]}
];

/* Ready programs to look at, change and keep. */
const IDEAS=[
 {n:'Countdown',pic:'rocket',code:PICS+'for i in range(5):\n    print(5 - i)\n\nprint("Lift off!")\nshow("rocket")'},
 {n:'Birthday card',pic:'cake',code:PICS+'name = "Grandma"\n\nprint("Happy birthday")\nprint(name)\nshow("cake")\nshow("balloon")'},
 {n:'Flower',pic:'flower',code:ART+'pensize(5)\ncolor("hotpink")\n\nfor i in range(12):\n    circle(50)\n    right(30)\n\ncolor("gold")\ndot(40)'},
 {n:'Zoo parade',pic:'lion',code:PICS+'zoo = ["lion", "tiger", "monkey",\n       "panda", "camel", "toucan"]\n\nfor animal in zoo:\n    show(animal)'},
 {n:'A little song',pic:'drum',code:'from music import play\n\nsong = ["C", "C", "G", "G", "A", "A", "G"]\n\nfor note in song:\n    play(note)'},
 {n:'Lucky number',pic:'coin',code:'from random import randint\n\nnumber = randint(1, 10)\nprint("Your lucky number is", number)\n\nif number > 5:\n    print("That is a big one!")\nelse:\n    print("Small and nice!")'},
 {n:'Star snail',pic:'snail',code:ART+'pensize(3)\ncolor("purple")\n\nfor i in range(40):\n    forward(i * 6)\n    right(144)'},
 {n:'House',pic:'house',code:ART+'pensize(6)\ncolor("orange")\nfor i in range(4):\n    forward(120)\n    right(90)\n\ncolor("red")\nleft(60)\nforward(120)\nright(120)\nforward(120)'}
];

/* ---- Slots: the [[ ]] in the code ---- */
const pieces=code=>code.split(/(\[\[.*?\]\])/).map(p=>/^\[\[.*\]\]$/.test(p)?{slot:p.slice(2,-2)}:{text:p});
const slotsOf=s=>pieces(s.code).filter(p=>p.slot!==undefined).map(p=>p.slot);
/* The program, with these words in the gaps. */
const fill=(s,words)=>{let i=0;return pieces(s.code).map(p=>p.slot===undefined?p.text:words[i++]??'').join('')};
const right=s=>slotsOf(s).map(x=>s.t==='make'?x.split('|')[0]:x.startsWith('?')?'Mia':x);
/* The program as it should be. */
const solved=s=>{const c=fill(s,right(s));if(s.t!=='bug')return c;const l=c.split('\n'),old=l[s.line-1];l[s.line-1]=old.match(/^ */)[0]+s.fix[0];return l.join('\n')};

/* ---- The worlds. on(what, data) tells the screen, and may return a promise to wait for. ---- */
const PICTURES='apple ball balloon bed bee bell boat book bottle box bread bug bus cake camel car cat chick cloud coin cookie cork corn cow crab crown cup dog drum duck duckie egg fish flag flower fox frog hat heart hedgehog hen house jam kangaroo key kite leaf lion llama log mango marble monkey moon moose mug net pan pancakes panda pig pizza potato rice robot rock rocket sheep shell ship snail sponge spoon star sun taco tea teddy tiger toucan tree'.split(' ');
const NOTES={C:262,D:294,E:330,F:349,G:392,A:440,B:494};
const TINT='red orange gold yellow green lime blue skyblue navy purple violet pink hotpink deeppink brown black white gray grey teal turquoise tomato coral crimson magenta cyan salmon orchid indigo'.split(' ');
function world(map,on=()=>{},py=Py){
 const w={out:'',shows:[],lines:[],notes:[],eaten:0,bonks:0},{some,num,Oops,str}=py,bad=(k,t)=>{throw new Oops(k,t)};
 const n=(x,what)=>typeof x==='number'||x?.constructor?.name==='Float'?num(x):bad('TypeError',`${what} needs a number.`);
 const m=w.garden={w:map?map[0].length:5,h:map?map.length:4,apples:new Set,rocks:new Set,x:0,y:map?0:2,face:'right'};
 map?.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='M'){m.x=x;m.y=y}if(c==='a')m.apples.add(x+','+y);if(c==='r')m.rocks.add(x+','+y)}));
 if(!map){m.apples.add('2,2');m.apples.add('4,0')}
 w.all=m.apples.size;
 const walk=(dx,dy,face)=>some(async(k=1)=>{
  k=n(k,`go_${face}`);if(k!==Math.floor(k)||k<0)bad('ValueError','Monty can only take whole steps.');m.face=face;
  for(let i=0;i<Math.min(k,20);i++){const x=m.x+dx,y=m.y+dy;if(x<0||y<0||x>=m.w||y>=m.h||m.rocks.has(x+','+y)){w.bonks++;await on('bonk',m);break}m.x=x;m.y=y;await on('walk',m)}
 },0,1);
 const t=w.turtle={x:0,y:0,a:0,down:true,c:'black',size:3,fill:'black',shape:null,seen:true};
 const go=async d=>{const r=t.a*Math.PI/180,x=t.x+Math.cos(r)*d,y=t.y+Math.sin(r)*d;await to(x,y)};
 const to=async(x,y)=>{const l={x1:t.x,y1:t.y,x2:x,y2:y,c:t.c,s:t.size,down:t.down};t.x=x;t.y=y;t.shape?.push([x,y]);if(t.down)w.lines.push(l);if(w.lines.length>4000)bad('Too much','That is a lot of lines. Make a smaller drawing.');await on('line',l)};
 const turn=k=>some(async d=>{t.a+=k*n(d,k>0?'left':'right');await on('turn',t)},1,1),tint=c=>typeof c==='string'&&(TINT.includes(c.toLowerCase())||/^#[0-9a-f]{6}$/i.test(c))?c.toLowerCase():bad('ValueError',`The turtle does not have the color ${str(c)}. Try red, blue or green.`);
 const forward=some(d=>go(n(d,'forward')),1,1),backward=some(d=>go(-n(d,'backward')),1,1),left=turn(1),rightT=turn(-1);
 const circle=some(async r=>{r=n(r,'circle');const a0=t.a*Math.PI/180,cx=t.x-Math.sin(a0)*r,cy=t.y+Math.cos(a0)*r,l={round:true,x:cx,y:cy,r:Math.abs(r),c:t.c,s:t.size,down:t.down,a:t.a,sign:Math.sign(r)};if(t.shape)for(let k=1;k<=36;k++){const q=a0-Math.sign(r)*Math.PI/2+Math.sign(r)*k*Math.PI/18;t.shape.push([cx+Math.cos(q)*Math.abs(r),cy+Math.sin(q)*Math.abs(r)])}if(t.down)w.lines.push(l);if(w.lines.length>4000)bad('Too much','That is a lot of circles.');await on('circle',l)},1,1);
 const pu=some(()=>{t.down=false},0,0),pd=some(()=>{t.down=true},0,0),goto1=some((x,y)=>to(n(x,'goto'),n(y,'goto')),2,2);
 w.mods={
  garden:{go_right:walk(1,0,'right'),go_left:walk(-1,0,'left'),go_up:walk(0,-1,'up'),go_down:walk(0,1,'down'),apple_here:some(()=>m.apples.has(m.x+','+m.y),0,0),
   eat:some(async()=>{const k=m.x+','+m.y;if(m.apples.delete(k)){w.eaten++;await on('eat',m)}else{w.bonks++;await on('empty',m)}},0,0)},
  pictures:{show:some(async p=>{p=typeof p==='string'?p.toLowerCase():p;if(!PICTURES.includes(p))bad('ValueError',`There is no picture called ${str(p)}. Try cat, rocket or cake.`);w.shows.push(p);w.out+=`<${p}>`;await on('show',p)},1,1)},
  music:{play:some(async(k,l=1)=>{k=typeof k==='string'?k.toUpperCase():k;if(!NOTES[k])bad('ValueError','The notes are called C D E F G A B.');w.notes.push(k);w.out+=`~${k}`;await on('note',{k,hz:NOTES[k],l:Math.min(4,Math.max(.1,n(l,'play')))})},1,2)},
  time:{sleep:some(async s=>{await on('sleep',Math.min(5,Math.max(0,n(s,'sleep'))))},1,1)},
  turtle:{forward,fd:forward,backward,bk:backward,back:backward,left,lt:left,right:rightT,rt:rightT,circle,penup:pu,up:pu,pendown:pd,down:pd,goto:goto1,
   color:some(async(c,f)=>{t.c=tint(c);t.fill=f===undefined?t.c:tint(f);await on('turn',t)},1,2),pencolor:some(c=>{t.c=tint(c)},1,1),fillcolor:some(c=>{t.fill=tint(c)},1,1),pensize:some(s=>{t.size=Math.min(80,Math.max(1,n(s,'pensize')))},1,1),
   dot:some(async(s=10)=>{const l={dot:true,x:t.x,y:t.y,r:n(s,'dot')/2,c:t.c};w.lines.push(l);await on('dot',l)},0,1),
   begin_fill:some(()=>{t.shape=[[t.x,t.y]]},0,0),end_fill:some(async()=>{const l={area:t.shape||[],c:t.fill};t.shape=null;w.lines.push(l);await on('area',l)},0,0),
   home:some(async()=>{await to(0,0);t.a=0;await on('turn',t)},0,0),speed:some(()=>{},0,1),shape:some(()=>{},0,1),hideturtle:some(async()=>{t.seen=false;await on('turn',t)},0,0),showturtle:some(async()=>{t.seen=true;await on('turn',t)},0,0),done:some(()=>{},0,0)}
 };
 w.mods.turtle.setpos=goto1;
 w.print=async s=>{w.out+=s;if(w.out.length>20000)bad('Too much','Monty is out of breath. That is a lot of words!');await on('print',s)};
 return w;
}
/* What a program did, to compare two of them. In the garden only the apples count: there is more than one way to get there. */
const did=(w,s)=>s.map?w.eaten+' of '+w.all:JSON.stringify([w.out,w.lines.map(l=>Object.values(l).map(v=>typeof v==='number'?Math.round(v*10)/10:v))]);
if(typeof module!=='undefined')module.exports={CHAPTERS,IDEAS,PICTURES,pieces,slotsOf,fill,right,solved,world,did};
