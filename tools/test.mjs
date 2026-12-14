// Asks the learning apps thousands of questions and checks every answer.   node --test tools/test.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

const root = path.join(import.meta.dirname, '..'), many = (f, n = 3000) => { for (let i = 0; i < n; i++) f() }
/** The functions of one app, without a screen. */
function load(id, names, more = []) {
  const ichu = { level: null, goal: '', start() {}, int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: (a) => a[Math.floor(Math.random() * a.length)], shuffle: (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]) }
  const box = vm.createContext({ ichu, document: {}, $: () => null, addEventListener() {}, Math, Date })
  const code = ['kit/6/learn.js', ...more.map((f) => `apps/${id}/${f}`), `apps/${id}/app.js`].map((f) => readFileSync(path.join(root, f), 'utf8')).join('\n')
  return vm.runInContext(`${code}\n;({ichu,Skills,${names}})`, box)
}

const m = load('math', 'sum,near,LEVELS,missing,answer,STORIES', ['stories.js'])
test('sums match their skill and stay between 0 and 99', () => {
  for (const s of new Set(m.LEVELS.flat())) if (/^(Adding|Taking)/.test(s)) many(() => {
    const { a, b, op, r: x } = m.sum(s)
    assert.equal(x, op === '+' ? a + b : a - b); assert.ok(x >= 0 && x <= 99 && b > 0)
    if (s === 'Adding with a carry') assert.ok(a % 10 + b % 10 > 9)
    if (s === 'Adding, no carrying') assert.ok(a % 10 + b % 10 <= 9)
    if (s === 'Taking away with a borrow') assert.ok(a % 10 < b % 10)
    if (s === 'Taking away, no borrowing') assert.ok(a % 10 >= b % 10)
    if (s.includes('up to 10')) assert.ok(a <= 10 && x <= 10)
  })
})
test('three different answers, none below zero', () => { for (let n = 0; n < 100; n++) { const c = [n, ...m.near(n)]; assert.equal(new Set(c).size, 3); assert.ok(c.every((x) => x >= 0)) } })
test('levels go up after 8 of 10 and down after three misses', () => {
  const s = m.Skills(null, m.LEVELS)
  for (let i = 0; i < 10; i++) s.done(i !== 0 && i !== 4)
  assert.equal(s.level, 1)
  for (let i = 0; i < 3; i++) s.done(false)
  assert.equal(s.level, 0)
  for (let i = 0; i < 40; i++) s.done(true)
  assert.equal(s.level, 2); assert.equal(m.Skills(s.data, m.LEVELS).level, 2)
  m.ichu.level = 0; assert.equal(s.level, 0); m.ichu.level = null
})
test('the goal comes up more often, also from another level', () => { m.ichu.goal = 'Adding with a carry'; const s = m.Skills(null, m.LEVELS); let n = 0; many(() => { n += s.next() === m.ichu.goal }, 2000); assert.ok(n > 1100 && n < 1500); m.ichu.goal = '' })

const k = load('calendar', 'question,LEVELS,DAYS')
test('date questions have one right answer among three', () => {
  for (const s of new Set(k.LEVELS.flat())) many(() => {
    const q = k.question(s, 2026)
    assert.equal(new Set(q.c).size, 3); assert.ok(q.c.includes(q.r))
    if (q.day) assert.equal(k.DAYS[new Date(2026, q.month, q.day).getDay()], q.r)
    else if (q.month != null && q.col == null) assert.equal(+q.r, new Date(2026, q.month + 1, 0).getDate())
    else if (q.col != null) { let n = 0; for (let d = new Date(2026, q.month, 1); d.getMonth() === q.month; d.setDate(d.getDate() + 1)) n += d.getDay() === q.col; assert.equal(+q.r, n) } else assert.ok(!q.c.some((c) => q.q.includes(c)))
  })
})

const w = load('spelling', 'spell,tiles,WORDS,ART', ['art.js'])
test('at least 50 different words of 3, of 4 and of 5 letters', () => { for (const n of [3, 4, 5]) { const l = w.WORDS[`${n}-letter words`]; assert.ok(new Set(l).size >= 50 && new Set(l).size === l.length); assert.ok(l.every((x) => x.length === n)) } })
test('spelling', () => {
  const all = new Set(Object.values(w.WORDS).flat())
  for (const s of Object.keys(w.WORDS)) many(() => {
    const q = w.spell(s); assert.equal(q.w[q.g], q.r); assert.equal(new Set(q.c).size, 4); assert.ok(q.c.includes(q.r))
    assert.equal(q.c.filter((l) => all.has(q.w.slice(0, q.g) + l + q.w.slice(q.g + 1))).length, 1)
    const t = [...w.tiles(q.w)]; for (const l of q.w) { assert.ok(t.includes(l)); t.splice(t.indexOf(l), 1) }
  })
})
test('every spelling word has a picture', () => { for (const x of Object.values(w.WORDS).flat()) assert.ok(w.ART[x] || existsSync(path.join(root, `kit/6/pictures/${x}.svg`)), x) })
test('fifty stories in math, with a picture and a right answer', () => {
  assert.equal(m.STORIES.length, 50); assert.equal(new Set(m.STORIES.map((s) => s[2])).size, 50)
  for (const s of m.STORIES) { assert.ok(existsSync(path.join(root, `kit/6/pictures/${s[1]}.svg`)), s[1]); assert.ok(Number.isInteger(m.answer(s)) && m.answer(s) > 0, s[2]); assert.equal(m.near(m.answer(s)).length, 2) }
})
test('missing numbers', () => { for (const l of [0, 1, 2]) many(() => {
  const q = m.missing(l)
  if (q.row) { const x = [...q.row]; x[x.indexOf(null)] = q.r; for (let i = 2; i < 5; i++) assert.equal(x[i] - x[i - 1], x[1] - x[0]); assert.ok(x.every((n) => n >= 0)) }
  else { const x = q.parts.map((p) => p ?? q.r), at = x.indexOf('='); let n = x[0]; for (let i = 1; i < at; i += 2) n += x[i] === '+' ? x[i + 1] : -x[i + 1]; assert.equal(n, x[at + 1]) }
}) })
test('robot puzzles can be solved, and need every battery', () => {
  const R = createRequire(import.meta.url)('../apps/robo-coder/puzzles.js')
  for (let l = 0; l < R.stages; l++) many(() => { const p = R.puzzle(l); assert.ok(R.solves(p, p.answer)); assert.ok(R.size(p.answer) <= p.max && p.e.length > 0 && !p.e.includes(p.g + '')) }, 500)
})

const r = load('clock', 'clockWays,wayText,timeFor,LEVELS,nextTime,others,skillOf')
test('every way to say a time means that time',()=>{
 const W=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],N={oh:0,five:5,ten:10,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50};
 const read=s=>{s=s.toLowerCase();let m;
  if(m=s.match(/^(\d+) o’clock$/))return m[1]%12*60;
  if(m=s.match(/^(quarter|half|\d+)( minutes)? (past|after|to|till) (\d+)$/)){const k=m[1]==='quarter'?15:m[1]==='half'?30:+m[1],up=/past|after/.test(m[3]);return(m[4]%12*60+(up?k:-k)+720)%720}
  const[h,...r]=s.split(' ');return W.indexOf(h)%12*60+r.join('-').split('-').reduce((a,x)=>a+N[x],0)};
 for(let t=0;t<720;t+=5){const l=r.clockWays(t).map(r.wayText);assert.equal(new Set(l).size,l.length);assert.ok(l.length>=(t%60?3:1));for(const s of l)assert.equal(read(s),t,s)}
 assert.deepEqual([...r.clockWays(315).map(r.wayText)],['Five fifteen','Quarter past 5','Quarter after 5','15 past 5','15 after 5']);
 assert.deepEqual([...r.clockWays(705).map(r.wayText)],['Eleven forty-five','Quarter to 12','Quarter till 12','15 to 12','15 till 12']);
});
test('clock times fit their skill', () => { for (const s of new Set(r.LEVELS.flat())) many(() => { const t = r.timeFor(s), x = t % 60; assert.ok(t >= 0 && t < 720 && (s === 'O’clock' ? x === 0 : s === 'Half past' ? x === 30 : s.startsWith('Quarter') ? x === 15 || x === 45 : x % 5 === 0 && x % 15 !== 0)) }) })
test('playing asks all twelve places of the long hand before one comes again', () => many(() => { const l = Array.from({ length: 12 }, () => r.nextTime() % 60); assert.equal(new Set(l).size, 12) }, 300))
test('wrong times are never right, whatever words are used', () => {
  for (let t = 0; t < 720; t += 5) { const o = [...r.others(t)], n = r.clockWays(t).length, same = o.filter((x) => r.clockWays(x).length === n); assert.ok(!o.includes(t) && o.length > 1 && same.length > 1, t); r.clockWays(t).forEach((w, i) => assert.ok(same.every((x) => r.wayText(r.clockWays(x)[i]) !== r.wayText(w)))) }
})
