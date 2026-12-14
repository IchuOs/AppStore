// Python for Kids: does its small Python do the same as real Python, and can every lesson be finished?   node --test tools/python.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import test from 'node:test'

const at = path.join(import.meta.dirname, '../apps/python-kids'), need = createRequire(import.meta.url)
const Py = need(path.join(at, 'py.js'))
const out = async (code, more) => { let s = ''; try { await Py.run(code, { print: (t) => { s += t }, ...more }) } catch (e) { if (!(e instanceof Py.Oops)) throw e; s += `!${e.kind}` } return s }

const PROGRAMS = [
  'print("Hello!")', 'print(2+3, 7-10, 2*3*4, 7/2, 8/2, 7//2, -7//2, -7%3, 7%-3, 2**10, 2**-1, 2**3**2, -2**2)', 'print(0.1+0.2, 1.0, 5.50, 3.0*2, 10.5//2, 5.5%2)',
  'print("ha"*3, "a"+"b", "cat "*0, 3*"ab")', 'print(1, "a", True, None, [1,"b",2.5,[None]], (1,), (1,2), {"a":1,2:"x"})', 'print("it\'s", ["it\'s", \'say "hi"\', "both \' \\""], "a\\nb", ["a\\nb\\\\"])',
  'for i in range(3):\n    print(i)', 'for i in range(10, 0, -3):\n    print(i, end=" ")\nprint()\nprint("a", "b", sep="-")', 'x = 5\nx += 2\nx *= 3\nx -= 1\nx //= 4\nprint(x)\nx /= 2\nprint(x)',
  'a, b = 1, 2\na, b = b, a\nprint(a, b)\nc = d = 4\nprint(c + d)', 'if 3 > 2 and not 1 == 2:\n    print("yes")\nelif 1:\n    print("no")\nelse:\n    print("x")', 'n = 0\nwhile True:\n    n += 1\n    if n == 3:\n        continue\n    if n > 5:\n        break\n    print(n)',
  'def f(a, b=2):\n    return a * b\nprint(f(3), f(3, 4), f(b=5, a=1))', 'def g():\n    print("in")\nprint(g())', 'def fib(n):\n    if n < 2:\n        return n\n    return fib(n-1) + fib(n-2)\nprint(fib(12))', 'x = 1\ndef f():\n    global x\n    x = 9\nf()\nprint(x)', 'x = 1\ndef f():\n    x = 9\nf()\nprint(x)',
  'l = ["cat", "dog"]\nl.append("fox")\nprint(l, l[0], l[-1], len(l), l[1:], l[:2], "dog" in l, "cow" not in l)\nl[0] = "bee"\nl.remove("dog")\nl.insert(1, "owl")\nprint(l, l.pop(), l, l.index("owl"))', 'l = [3,1,2]\nl.sort()\nprint(l, sorted([2,3,1], reverse=True), sum(l), min(l), max(4, 9, 2))\nl.sort(reverse=True)\nl.reverse()\nprint(l)',
  'name = "Mia"\nprint(f"Hi {name}, {2+3} and {{x}} {name.upper()}")', 'print("Hello World".lower(), "hello world".title(), "hello".capitalize(), "a b  c".split(), "a,b".split(","), "-".join(["a","b"]), "banana".count("an"), "banana".replace("a","o"))',
  'd = {"cat": 3}\nd["dog"] = 4\nd["cat"] += 1\nfor k in d:\n    print(k, d[k])\nfor k, v in d.items():\n    print(k, v)\nprint(len(d), "cat" in d, d.get("x"), d.get("x", 0))', 'for i, c in enumerate("abc"):\n    print(i, c)\nfor a, b in zip([1,2,3], "xy"):\n    print(a, b)', 'print(int("12") + 1, str(5) + "5", float(3), int(3.9), int(-3.9), bool(""), bool("a"), list("abc"), list(range(3)))',
  'print(round(2.5), round(3.5), round(2.567, 2), round(7), abs(-4), abs(-2.5))', 'print(1 < 2 < 3, 1 < 3 < 2, "a" < "b", [1,2] < [1,3], 1 == 1.0, "1" == 1, 5 if 1 > 2 else 6)', 'print((1 +\n  2) * 3)\n# a note\n\nprint("x") # more', 'for a in range(2):\n  for b in range(2):\n    if b: break\n    print(a, b)\n  print("-")', 'print(True + True, not 0, None == None, 0 or "x", 1 and "y", "" or 0)', 'x = [1]*3\nx += [2]\nprint(x, x + [5], x == [1,1,1,2])', 'print(range(3), range(1,5,2), list(reversed([1,2])))', 'print(0.00001, 123456789.123, 1/3, 100000000000000000.0, -0.0)',
  'if 1: print("one line")\nfor i in range(2): print(i)', 'def twice(w):\n    for i in range(2):\n        print(w)\n    return w + w\nprint(twice("bo"))',
  // mistakes: the same kind of error as real Python, after the same output
  'print("a")\nprnt("b")', 'print("a)', 'print("a"', 'print "a"', 'for i in range(3)\n    print(i)', 'for i in range(3):\nprint(i)', 'print(1)\n  print(2)', 'if 1:\n    print(1)\n   print(2)', 'print("a" + 1)', 'print(1/0)', 'l = [1]\nprint(l[3])', 'd = {}\nprint(d["a"])', 'x = int("a")', 'for i in 5:\n    print(i)', '"a".foo()', 'print(cat)', '5 = x', 'x = ', 'def f(a):\n    pass\nf()', 'def f():\n    pass\nf(1)', 'import nothing_here', 'from random import chioce', 'else:\n    print(1)', 'len(5)', 'range("a")', '1cat = 2', 'for = 3', 'print(1))', 'return 5', 'break', 'if x = 3:\n    pass', 'print(1 2)', 'x = 5\nx()', '"a" < 1', '[1,2].remove(3)', '[].pop()', 'def f():\n    f()\nf()',
]
const REAL = `import json,sys,io,contextlib
o=[]
for c in json.load(sys.stdin):
    b=io.StringIO()
    with contextlib.redirect_stdout(b):
        try: exec(compile(c,"p","exec"),{"__name__":"x"}); e=""
        except BaseException as x: e="!"+("SyntaxError" if type(x) is SyntaxError else type(x).__name__)
    o.append(b.getvalue()+e)
print(json.dumps(o))`
const python = ['python', 'python3'].find((p) => spawnSync(p, ['-c', 'import sys;sys.exit(sys.version_info<(3,10))']).status === 0)

test('the same as real Python', { skip: !python && 'there is no Python here' }, async () => {
  const r = spawnSync(python, ['-W', 'ignore', '-c', REAL], { input: JSON.stringify(PROGRAMS), encoding: 'utf8' }), real = JSON.parse(r.stdout)
  const wrong = []
  for (const [i, c] of PROGRAMS.entries()) { const mine = await out(c); if (mine !== real[i]) wrong.push({ code: c, mine, real: real[i] }) }
  assert.deepEqual(wrong, [])
})
test('sums made up by chance', { skip: !python && 'there is no Python here' }, async () => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)], n = () => pick(['0', '1', '2', '3', '7', '10', '2.5', '0.5', '-4', 'True']), e = (d) => d ? `(${e(d - 1)} ${pick(['+', '-', '*', '/', '//', '%', '<', '==', 'and', 'or'])} ${e(d - 1)})` : n()
  const all = Array.from({ length: 3000 }, () => `print(${e(3)})`), real = JSON.parse(spawnSync(python, ['-W', 'ignore', '-c', REAL], { input: JSON.stringify(all), encoding: 'utf8', maxBuffer: 1e8 }).stdout)
  const wrong = []
  for (const [i, c] of all.entries()) { const mine = await out(c); if (mine !== real[i] && !mine.includes('Too much')) wrong.push([c, mine, real[i]]) }
  assert.deepEqual(wrong.slice(0, 5), [])
})
test('a program that never ends is stopped', async () => { assert.equal(await out('while True:\n    pass'), '!Too long') })

globalThis.Py = Py
const L = need(path.join(at, 'lessons.js')), play = async (code, s) => { const w = L.world(s.map); let no = null; try { await Py.run(code, { mods: w.mods, print: w.print }) } catch (e) { if (!(e instanceof Py.Oops)) throw e; no = e } return { w, no, did: no ? `!${no.kind}` : L.did(w, s) } }
for (const c of L.CHAPTERS) test(`lesson ${c.n}`, async () => {
  for (const [i, s] of c.steps.entries()) {
    const where = `${c.n} ${i + 1}`, ok = await play(L.solved(s), s)
    assert.equal(ok.no, null, `${where}: ${ok.no?.say}`)
    if (s.map) { assert.equal(ok.w.eaten, ok.w.all, `${where}: apples left`); assert.equal(ok.w.bonks, 0, `${where}: bumps`) } else assert.ok(ok.w.out || ok.w.lines.length, `${where}: nothing happens`)
    if (s.t === 'make') for (const [k, x] of L.slotsOf(s).entries()) for (const o of x.split('|')) { const f = L.right(s); f[k] = o; assert.equal((await play(L.fill(s, f), s)).no, null, `${where}: ${o}`) }
    if (s.t === 'tap') { // a wrong piece in any gap must not be right
      assert.equal(new Set(s.bag).size, s.bag.length)
      for (const [k] of L.slotsOf(s).entries()) for (const b of s.bag) { const f = L.right(s); f[k] = b; assert.notEqual((await play(L.fill(s, f), s)).did, ok.did, `${where}: ${b} also works`) }
    }
    if (s.t === 'bug') { assert.notEqual((await play(s.code, s)).did, ok.did, `${where}: nothing is broken`); const l = s.code.split('\n'); l[s.line - 1] = s.fix[1]; assert.notEqual((await play(l.join('\n'), s)).did, ok.did, `${where}: both fixes work`) }
    if (s.t === 'guess') {
      const o = ok.w.out.trim().split('\n'), truth = s.pics ? ok.w.shows.at(-1) : s.count ? `${o.length} time${o.length === 1 ? '' : 's'}` : s.shape ? { 3: 'a triangle', 4: 'a square' }[ok.w.lines.length] : s.last ? o.at(-1) : o.join(' ')
      assert.equal(s.q[0], truth, where); assert.equal(new Set(s.q).size, 3)
    }
    if (s.t === 'type') for (const x of L.slotsOf(s)) assert.match(x, /^(\?name|[a-z0-9]+)$/)
  }
})
test('the ready programs work', async () => { for (const i of L.IDEAS) { const r = await play(i.code, {}); assert.equal(r.no, null, `${i.n}: ${r.no?.say}`) } })
test('what the lessons say about plain Python is true', { skip: !python && 'there is no Python here' }, async () => {
  const all = L.CHAPTERS.flatMap((c) => c.steps).filter((s) => !/import/.test(s.code)).map((s) => L.solved(s)), real = JSON.parse(spawnSync(python, ['-c', REAL], { input: JSON.stringify(all), encoding: 'utf8' }).stdout)
  assert.ok(all.length > 30); for (const [i, c] of all.entries()) assert.equal(await out(c), real[i], c)
})
