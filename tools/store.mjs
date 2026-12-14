// Looks after the IchuOs AppStore. Needs only Node.js.
//
//   node tools/store.mjs check                              are all apps in order?
//   node tools/store.mjs new <id> "<Name>"                  start a new app from template/
//   node tools/store.mjs bump <id> fix|feature|big "<why>"  the next version, with a line in CHANGES.md
//   node tools/store.mjs publish                            put every new version and page in store/, and seal the list
//   node tools/store.mjs system <file> <version> <build> "<news>"   a new IchuOs for laptops, made with system/send.mjs pack
//
// A published version never changes. The list is sealed with a key that is kept outside this folder (~/.ichuos/store.key);
// IchuOs knows the other half, tools/store.pub, and refuses anything that was not sealed with it.
import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { gzipSync, gunzipSync } from 'node:zlib'

const root = path.resolve(process.env.ICHUOS_STORE_DIR || path.join(import.meta.dirname, '..'))
const at = (...p) => path.join(root, ...p), keyFile = process.env.ICHUOS_STORE_KEY || path.join(os.homedir(), '.ichuos', 'store.key')
const KINDS = new Set(['.html', '.js', '.css', '.json', '.svg', '.png', '.jpg', '.webp', '.mp3', '.ogg', '.wav', '.woff2'])
const USES = [] // what an app may ask for, beyond the plain box. IchuOs 6.0 gives nothing extra yet.
const ID = /^[a-z][a-z0-9-]{1,29}$/, PLAIN = /^[^<>&"`\\\x00-\x1f]+$/, VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/
const sha = (b) => createHash('sha256').update(b).digest('hex')
const parts = (v) => v.split('.').map(Number), newer = (a, b) => { const x = parts(a), y = parts(b); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0); return 0 }
const stop = (text) => { console.error(`\n  ${text}\n`); process.exit(1) }

function walk(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name)
    if (e.isSymbolicLink()) throw new Error(`${e.name} is a link to somewhere else`)
    return e.isDirectory() ? walk(f, base) : [[path.relative(base, f).split(path.sep).join('/'), f]]
  }).sort((a, b) => (a[0] < b[0] ? -1 : 1))
}
const ids = () => readdirSync(at('apps'), { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name).sort()
const card = (id) => JSON.parse(readFileSync(at('apps', id, 'app.json'), 'utf8'))

/** The card and files of one app. Throws an Error in plain words when something is wrong. */
function read(id) {
  const bad = (t) => { throw new Error(t) }
  if (!ID.test(id)) bad('the folder name must be small letters, numbers and dashes')
  const files = walk(at('apps', id)).filter(([n]) => n !== 'CHANGES.md')
  for (const [n] of files) if (!KINDS.has(path.extname(n).toLowerCase()) || n.split('/').some((x) => !/^(?!\.)[A-Za-z0-9_.-]+$/.test(x))) bad(`${n} is not a kind of file an app may have`)
  for (const need of ['app.json', 'index.html', 'icon.svg']) if (!files.some(([n]) => n === need)) bad(`${need} is missing`)
  if (files.length > 200 || files.reduce((s, [, f]) => s + readFileSync(f).length, 0) > 20_000_000) bad('it is too big (at most 200 files and 20 MB)')
  let c
  try { c = card(id) } catch { bad('app.json cannot be read') }
  const text = (k, v, most) => (typeof v === 'string' && v.trim() && v.length <= most && PLAIN.test(v)) || bad(`"${k}" in app.json must be plain text of at most ${most} letters`)
  text('name', c.name, 16); text('about', c.about, 90)
  if (!VERSION.test(c.version ?? '')) bad('"version" in app.json must look like 6.0.0')
  if (!/^\d{1,4}\.\d{1,4}$/.test(c.needs ?? '')) bad('"needs" in app.json must be an IchuOs version such as 6.0')
  if (!['Learn', 'Programming', 'Play', 'Create'].includes(c.group)) bad('"group" in app.json must be Learn, Programming, Play or Create')
  if (c.group === 'Programming' && newer(`${c.needs}.0`, '6.3.0') < 0) bad('the group Programming came with IchuOs 6.3, so "needs" must be at least 6.3')
  if (!Array.isArray(c.skills) || c.skills.length > 8 || (['Learn', 'Programming'].includes(c.group) && !c.skills.length)) bad('"skills" in app.json must be a list of 1 to 8 for a Learn app, and at most 8 for others')
  c.skills.forEach((s) => text('skills', s, 40))
  if (!Array.isArray(c.ages) || c.ages.length !== 2 || !c.ages.every(Number.isInteger) || c.ages[0] > c.ages[1]) bad('"ages" in app.json must be two numbers such as [5, 8]')
  if (!Array.isArray(c.colors) || c.colors.length !== 2 || !c.colors.every((x) => /^#[0-9a-f]{6}$/.test(x))) bad('"colors" in app.json must be two colors such as "#3fd08a"')
  if ('levels' in c && c.levels !== 3) bad('"levels" in app.json can only be 3: easy, medium and hard, for the parent to choose')
  if (!Array.isArray(c.uses) || c.uses.some((u) => !USES.includes(u))) bad('"uses" in app.json asks for something IchuOs does not know')
  const kits = new Set(files.filter(([n]) => /\.(html|js|css)$/.test(n)).flatMap(([, f]) => [...readFileSync(f, 'utf8').matchAll(/\/kit\/([^/'"`\s]*)/g)].map((m) => m[1])))
  if (!readFileSync(at('apps', id, 'index.html'), 'utf8').includes('/ichu.js') || kits.size !== 1) bad('index.html must load /kit/6/ichu.js, and all of the app must use one kit')
  const kit = [...kits][0]
  if (!existsSync(at('kit', kit, 'ichu.js'))) bad(`there is no kit ${kit}`)
  if (+kit > parts(c.needs)[0]) bad(`kit ${kit} comes with IchuOs ${kit}, so "needs" must be at least ${kit}.0`)
  const since61 = files.some(([n, f]) => /\.(html|js)$/.test(n) && /\/learn\.(js|css)|ichu\.(settings|colors|level|goal)\b/.test(readFileSync(f, 'utf8')))
  if ((since61 || c.levels) && newer(`${c.needs}.0`, '6.1.0') < 0) bad('it uses something from IchuOs 6.1, so "needs" must be at least 6.1')
  const log = existsSync(at('apps', id, 'CHANGES.md')) ? readFileSync(at('apps', id, 'CHANGES.md'), 'utf8').replace(/\r/g, '') : ''
  const note = log.split(/^## /m).slice(1).find((s) => s.startsWith(`${c.version}\n`))?.slice(c.version.length).trim().replace(/\s+/g, ' ')
  if (!note) bad(`CHANGES.md says nothing about ${c.version}`)
  text('what is new', note, 300)
  return { id, card: c, note, files, raw: JSON.stringify({ files: Object.fromEntries(files.map(([n, f]) => [n, readFileSync(f).toString('base64')])) }) }
}

/** The page of an app in the AppStore: more words from pages/words.json, and up to four pictures, pages/<id>-1.webp and so on, 1024 by 576. */
function page(id) {
  const bad = (t) => { throw new Error(t) }, f = at('pages/words.json')
  const more = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8'))[id] ?? '' : '', shots = []
  if (more && (typeof more !== 'string' || more.length > 400 || !PLAIN.test(more))) bad('its words in pages/words.json must be plain text of at most 400 letters')
  for (let n = 1; n < 5 && existsSync(at('pages', `${id}-${n}.webp`)); n++) {
    const raw = readFileSync(at('pages', `${id}-${n}.webp`))
    if (raw.length > 300_000 || raw.toString('latin1', 0, 4) !== 'RIFF' || raw.toString('latin1', 8, 12) !== 'WEBP') bad(`pages/${id}-${n}.webp must be a WebP picture of at most 300 KB`)
    shots.push({ file: `pictures/${id}-${sha(raw).slice(0, 10)}.webp`, size: raw.length, sha256: sha(raw), raw })
  }
  return { more, shots }
}

/** The sealed list, or an empty one before the first publish. */
function list(pub) {
  if (!existsSync(at('store/catalog.json'))) return { format: 1, serial: 0, date: '', apps: [] }
  const { seal, data } = JSON.parse(readFileSync(at('store/catalog.json'), 'utf8'))
  if (!verify(null, Buffer.from(data), pub, Buffer.from(seal, 'hex'))) stop('store/catalog.json was changed by hand, or sealed with another key.')
  return JSON.parse(data)
}
const pubKey = () => existsSync(at('tools/store.pub')) ? createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(readFileSync(at('tools/store.pub'), 'utf8').trim(), 'hex')]), format: 'der', type: 'spki' }) : null

function check() {
  let wrong = 0
  const good = [], pub = pubKey(), was = pub ? list(pub) : { apps: [] }
  for (const id of ids()) {
    try {
      const a = read(id), out = was.apps.find((x) => x.id === id), last = out?.versions[0], same = out?.versions.find((v) => v.version === a.card.version)
      if (last && !a.card.draft) {
        if (newer(a.card.version, last.version) < 0) throw new Error(`version ${a.card.version} is older than the published ${last.version}`)
        if (same && same.content !== sha(a.raw)) throw new Error(`it changed, but ${a.card.version} is already published. Run: node tools/store.mjs bump ${id} fix "what changed"`)
      }
      good.push({ ...a, page: page(id), state: a.card.draft ? 'draft' : same ? 'published' : 'new' })
    } catch (e) { wrong++; console.log(`PROBLEM  ${id}: ${e.message}`) }
  }
  // What is already in the store must be exactly what was sealed.
  for (const a of was.apps) for (const v of a.versions) {
    const f = at('store', v.file), b = existsSync(f) ? readFileSync(f) : null
    if (!b || b.length !== v.size || sha(b) !== v.sha256 || sha(gunzipSync(b)) !== v.content) { wrong++; console.log(`PROBLEM  ${v.file} is missing or was changed after it was published`) }
  }
  for (const a of was.apps) for (const p of a.shots ?? []) if (!existsSync(at('store', p.file)) || sha(readFileSync(at('store', p.file))) !== p.sha256) { wrong++; console.log(`PROBLEM  ${p.file} is missing or was changed after it was published`) }
  const s = was.ichuos, b = s && existsSync(at('store', s.file)) ? readFileSync(at('store', s.file)) : null
  if (s && (!b || b.length !== s.size || sha(b) !== s.sha256)) { wrong++; console.log(`PROBLEM  ${s.file} is missing or was changed after it was published`) }
  return { good, wrong, was }
}

const tile = (a, icon) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="tile" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="${a.colors[0]}"/><stop offset="1" stop-color="${a.colors[1]}"/></linearGradient></defs><rect width="100" height="100" rx="25" fill="url(#tile)"/><svg x="15" y="15" width="70" height="70"${/viewBox="[^"]+"/.exec(icon) ? ` ${/viewBox="[^"]+"/.exec(icon)[0]}` : ''} overflow="visible">${icon.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg></svg>\n`

/** The other half of this store's key must be on this computer. */
function myKey() {
  if (!existsSync(keyFile)) stop(`The key that seals the store is not on this computer: ${keyFile}`)
  const key = createPrivateKey(readFileSync(keyFile))
  if (createPublicKey(key).export({ format: 'der', type: 'spki' }).subarray(12).toString('hex') !== readFileSync(at('tools/store.pub'), 'utf8').trim()) stop(`${keyFile} is not the key of this store.`)
  return key
}
function seal(key, list) {
  const data = JSON.stringify(list)
  writeFileSync(at('store/catalog.json'), `${JSON.stringify({ seal: sign(null, Buffer.from(data), key).toString('hex'), data })}\n`)
}

/** Only the newest IchuOs is kept: a laptop always goes to the newest one. */
function system(file, version, build, news) {
  if (!file || !existsSync(file) || !VERSION.test(version ?? '') || !/^\d{1,5}$/.test(build ?? '') || !news || news.length > 300 || !PLAIN.test(news)) stop('For example: system ichuos.ichu 6.2.0 9 "Controls and About"')
  const key = myKey(), was = list(pubKey()), raw = readFileSync(file)
  if (was.ichuos && +build <= was.ichuos.build) stop(`Build ${was.ichuos.build} is already published, so this one needs a higher number.`)
  gunzipSync(raw)
  rmSync(at('store/system'), { recursive: true, force: true }); mkdirSync(at('store/system'), { recursive: true })
  writeFileSync(at(`store/system/ichuos-${build}.ichu`), raw)
  seal(key, { ...was, serial: was.serial + 1, date: new Date().toISOString().slice(0, 10), ichuos: { version, build: +build, file: `system/ichuos-${build}.ichu`, size: raw.length, sha256: sha(raw), new: news } })
  console.log(`published  IchuOs ${version}, build ${build}`)
}

function showcase(apps) {
  const f = at('README.md'), text = readFileSync(f, 'utf8'), [a, b] = ['<!-- apps -->', '<!-- /apps -->']
  if (!text.includes(a)) return
  const part = ['Learn', 'Programming', 'Play', 'Create'].map((g) => {
    const l = apps.filter((x) => x.group === g)
    return l.length ? `### ${g}\n\n| | App | What you do | Version |\n|---|---|---|---|\n${l.map((x) => `| <img src="store/icons/${x.id}.svg" width="56" alt=""> | [${x.name}](apps/${x.id}) | ${x.about} | [${x.versions[0].version}](apps/${x.id}/CHANGES.md) |`).join('\n')}\n` : ''
  }).join('\n')
  writeFileSync(f, `${text.slice(0, text.indexOf(a) + a.length)}\n\n${apps.length} apps.\n\n${part}\n${text.slice(text.indexOf(b))}`)
}

function publish() {
  if (!existsSync(keyFile)) {
    if (existsSync(at('tools/store.pub'))) stop(`The key that seals the store is not on this computer: ${keyFile}`)
    const { privateKey, publicKey } = generateKeyPairSync('ed25519')
    mkdirSync(path.dirname(keyFile), { recursive: true })
    writeFileSync(keyFile, privateKey.export({ format: 'pem', type: 'pkcs8' }), { mode: 0o600, flag: 'wx' })
    writeFileSync(at('tools/store.pub'), `${publicKey.export({ format: 'der', type: 'spki' }).subarray(12).toString('hex')}\n`)
    console.log(`Made the key that seals the store: ${keyFile}\nKeep a copy of it somewhere safe. Never put it in this folder.`)
  }
  const key = myKey()
  const { good, wrong, was } = check()
  if (wrong) stop('Nothing was published.')
  const fresh = good.filter((a) => a.state === 'new'), date = new Date().toISOString().slice(0, 10)
  const look = (a) => ({ more: a.page.more, shots: a.page.shots.map(({ raw, ...s }) => s) }), old = new Map(was.apps.map((a) => [a.id, a]))
  const pages = good.filter((a) => a.state !== 'draft' && JSON.stringify(look(a)) !== JSON.stringify({ more: old.get(a.id)?.more ?? '', shots: old.get(a.id)?.shots ?? [] }))
  if (!fresh.length && !pages.length) return console.log('Everything is already published.')
  mkdirSync(at('store/packages'), { recursive: true }); mkdirSync(at('store/icons'), { recursive: true })
  const apps = new Map(was.apps.map((a) => [a.id, a]))
  for (const a of fresh) {
    const c = a.card, pack = gzipSync(a.raw, { level: 9 }), file = `packages/${a.id}-${c.version}.ichu`, icon = readFileSync(at('apps', a.id, 'icon.svg'), 'utf8')
    writeFileSync(at('store', file), pack, { flag: 'wx' })
    writeFileSync(at('store/icons', `${a.id}.svg`), tile(c, icon))
    apps.set(a.id, { id: a.id, name: c.name, about: c.about, group: c.group, skills: c.skills, ages: c.ages, colors: c.colors, icon, new: a.note, date, ...look(a), versions: [{ version: c.version, needs: c.needs, uses: c.uses, file, size: pack.length, sha256: sha(pack), content: sha(a.raw) }, ...(apps.get(a.id)?.versions ?? [])] })
    console.log(`published  ${c.name} ${c.version}`)
  }
  for (const a of pages) {
    mkdirSync(at('store/pictures'), { recursive: true })
    for (const s of a.page.shots) writeFileSync(at('store', s.file), s.raw)
    apps.set(a.id, { ...apps.get(a.id), ...look(a) })
    console.log(`page       ${a.card.name}, ${a.page.shots.length} ${a.page.shots.length === 1 ? 'picture' : 'pictures'}`)
  }
  const used = new Set([...apps.values()].flatMap((a) => (a.shots ?? []).map((s) => path.basename(s.file))))
  if (existsSync(at('store/pictures'))) for (const f of readdirSync(at('store/pictures'))) if (!used.has(f)) rmSync(at('store/pictures', f))
  const all = [...apps.values()].sort((a, b) => (a.id < b.id ? -1 : 1)), list2 = { ...was, format: 1, serial: was.serial + 1, date, apps: all }
  seal(key, list2)
  showcase(all)
  console.log('\nNow send it to GitHub: git add -A, git commit, git push')
}

function bump(id, how, why) {
  if (!id || !ids().includes(id)) stop('Say which app, for example: bump clock fix "The hands are longer"')
  const i = { big: 0, feature: 1, fix: 2 }[how]
  if (i === undefined || !why) stop('Say how big the change is (fix, feature or big) and what changed.')
  const c = card(id), v = parts(c.version).map((n, k) => (k < i ? n : k === i ? n + 1 : 0)).join('.')
  const f = at('apps', id, 'app.json')
  writeFileSync(f, readFileSync(f, 'utf8').replace(/("version":\s*")[^"]+/, `$1${v}`))
  const l = at('apps', id, 'CHANGES.md'), log = existsSync(l) ? readFileSync(l, 'utf8') : '# What is new\n'
  writeFileSync(l, log.replace(/^# What is new\n+/, `# What is new\n\n## ${v}\n\n${why}\n\n`))
  console.log(`${c.name} is now ${v}`)
}

function create(id, name) {
  if (!ID.test(id ?? '') || !name) stop('For example: new star-counter "Star Counter"')
  if (existsSync(at('apps', id))) stop(`There is already an app called ${id}.`)
  cpSync(at('template'), at('apps', id), { recursive: true })
  const f = at('apps', id, 'app.json')
  writeFileSync(f, readFileSync(f, 'utf8').replace(/("name":\s*)"[^"]*"/, (_, a) => a + JSON.stringify(name)))
  console.log(`Made apps/${id}. It is a draft until you take "draft" out of app.json.`)
}

const [what, ...rest] = process.argv.slice(2)
if (what === 'check') {
  const { good, wrong } = check()
  for (const a of good) console.log(`${a.state.padEnd(9)}  ${a.id} ${a.card.version}`)
  process.exit(wrong ? 1 : 0)
} else if (what === 'publish') publish()
else if (what === 'system') system(...rest)
else if (what === 'bump') bump(...rest)
else if (what === 'new') create(...rest)
else console.log(readFileSync(import.meta.filename, 'utf8').split('\n').slice(0, 10).join('\n').replaceAll(/^\/\/ ?/gm, ''))
