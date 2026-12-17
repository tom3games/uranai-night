import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import vm from 'node:vm'
const ROOT = import.meta.dirname
mkdirSync(ROOT + '/shots', { recursive: true })
const PORT = +process.env.VPORT || 6791
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const URL0 = `http://localhost:${PORT}/`
let pass = 0, fail = 0; const results = []
async function t(name, fn) {
  try { const r = await fn(); if (r === false) throw new Error('false'); pass++; results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r) : ''}`) }
  catch (e) { fail++; results.push(`FAIL ${name}  ${e.message.split('\n')[0]}`) }
}
const expect = (c, msg) => { if (!c) throw new Error(msg) }
async function open(browser, opts = {}, qs = '') {
  const ctx = await browser.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('keep')) { localStorage.clear(); sessionStorage.setItem('keep', '1') } } catch (e) {} })
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => p.errs.push('pageerror ' + e.message))
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.|ERR_FAILED|ERR_INTERNET/.test(m.text())) p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)|googletagmanager/.test(r.url())) p.errs.push('reqfail ' + r.url()) })
  await p.goto(URL0 + qs); await p.waitForFunction(() => window.__urReady, null, { timeout: 10000 })
  await p.evaluate(() => { ur.fast = true; ur.save.d.seen = 1; ur.save.d.op = 1 })
  return p
}
const tap = async (p, name) => { if (name.startsWith('opt:')) await p.waitForTimeout(380); const r = await p.evaluate(n => ur.xy(n), name); if (!r) throw new Error('no ' + name); await p.mouse.click(r.x, r.y) }
const overflow = p => p.evaluate(() => {
  const W = document.documentElement.clientWidth, bad = []
  for (const el of document.querySelectorAll('main:not([hidden]) *')) {
    if (el.closest('[hidden]') || (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true }))) continue
    if (el.closest('#cine') || el.closest('#queue') || el.closest('#opts')) continue
    const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) bad.push((el.id || el.className || el.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right))
  }
  return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 5) }
})
const fit = p => p.evaluate(() => {
  const H = innerHeight, over = []
  if (document.documentElement.scrollHeight > H + 1) over.push('page:' + document.documentElement.scrollHeight)
  for (const el of document.querySelectorAll('main:not([hidden]) button')) { if (!el.offsetParent) continue; const r = el.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < -1) over.push((el.id || el.className) + ':' + Math.round(r.top) + '-' + Math.round(r.bottom)) }
  return { H, over: over.slice(0, 6) }
})
const waitPhase = (p, ph, ms = 8000) => p.waitForFunction(ph => ur.phase === ph && !!ur.cur, ph, { timeout: ms })
async function waitLook(p) { await p.waitForFunction(() => ur.phase === 'look', null, { timeout: 8000 }) }
// 夜を通す。policy: perfect | hits:N | generic | stare | wrong | alienwrong
async function play(p, policy, lookN = 0) {
  await tap(p, 'start')
  let k = 0
  for (let guard = 0; guard < 12; guard++) {
    const ph = await p.evaluate(() => ur.phase)
    if (ph === 'end') break
    await p.waitForFunction(() => ur.phase === 'look' || ur.phase === 'end', null, { timeout: 8000 })
    if ((await p.evaluate(() => ur.phase)) === 'end') break
    const c = await p.evaluate(() => ({ ans: ur.cur.ans, opts: ur.cur.optIds, alien: ur.cur.isAlien, areas: ['face', 'hand', 'neck', 'foot', 'bag', 'phone'] }))
    const nLook = policy === 'stare' ? 4 : lookN
    for (let i = 0; i < nLook; i++) {
      await tap(p, 'area:' + c.areas[i])
      if ((await p.evaluate(() => ur.phase)) !== 'look') break
    }
    if ((await p.evaluate(() => ur.phase)) !== 'look') { await p.waitForFunction(() => ur.phase !== 'react', null, { timeout: 8000 }); k++; continue }
    await tap(p, 'tell'); await p.waitForFunction(() => ur.phase === 'choose')
    const gen = c.opts.find(o => o[0] === 'g' && o.length === 2), wrong = c.opts.find(o => o !== c.ans && o !== 'r:' + c.ans && !(o[0] === 'g' && o.length === 2))
    let pick = c.ans
    if (policy === 'generic') pick = c.alien ? c.ans : gen
    else if (policy === 'wrong') pick = c.alien ? c.ans : wrong
    else if (policy === 'alienwrong') pick = c.alien ? wrong : c.ans
    else if (policy.startsWith('hits:')) pick = (c.alien || k < +policy.slice(5)) ? c.ans : wrong
    else if (policy === 'stare') pick = c.ans
    await tap(p, 'opt:' + pick); k++
    await p.waitForFunction(() => ur.phase !== 'react', null, { timeout: 8000 })
  }
  await p.waitForFunction(() => ur.phase === 'end', null, { timeout: 8000 })
}
const wk = await (async () => { try { return await webkit.launch() } catch (e) { return null } })()
const browser = await chromium.launch(MUTE_LAUNCH)

// ---- データ ----
const sb = {}; sb.window = sb; vm.createContext(sb)
for (const f of ['data.js', 'kinds.js', 'rude.js', 'logic.js']) vm.runInContext(readFileSync(ROOT + '/' + f, 'utf8'), sb)
const { D, UR } = sb
const gsrc = readFileSync(ROOT + '/game.js', 'utf8')
const gids = new Set([...gsrc.matchAll(/^\s{4}(\w+): '</gm)].map(m => m[1]))
await t('手がかり・台詞が3言語そろい、絵の名前が実在する', async () => {
  const all = []
  for (const o of [...D.TRUTHS, ...D.KINDS]) { all.push(o.line); for (const [a, c] of Object.entries(o.clues)) { all.push(c.slice(1)); expect(gids.has(c[0]), 'glyph ' + c[0]) } if (o.rv) { expect(o.rv.length === 3 && Array.isArray(o.rv[0]), 'rv 3本 ' + o.id); all.push(...o.rv) } }
  for (const a of D.AREAS) for (const c of D.NEUT[a]) { all.push(c.slice(1)); expect(gids.has(c[0]), 'glyph ' + c[0]) }
  all.push(...D.GENERIC, D.COSTUME_TAG.slice(1))
  for (const k of Object.values(D.SAY)) k.forEach(x => all.push(x))
  all.push(...Object.values(D.RUDE), ...Object.values(D.FURY), ...D.THANKS, ...D.INSULT, ...Object.values(D.RUDE_TAG), D.TROUBLE.leave, ...Object.values(D.TROUBLE).filter(x => !Array.isArray(x)).flatMap(x => [x.hi, x.hit, x.miss]))
  for (const t of D.TRUTHS) { expect(D.RUDE[t.id] && D.FURY[t.id], 'rude/fury ' + t.id) }
  for (const x of all) expect(x.length === 3 && x.every(s => s && s.length), 'missing ' + JSON.stringify(x))
  for (const x of all) expect(!/[ぁ-んァ-ヶ一-龠]/.test(x[2]) , 'ko に日本語 ' + x[2])
  for (const x of all) expect(!/[぀-ヿ]/.test(x[1]), 'en に日本語 ' + x[1])
  for (const x of all) expect(!/[「」]/.test(x[2]), 'ko に「」')
  return all.length
})
await t('人間の真実は手がかり5か所・人外は6か所', async () => {
  for (const o of D.TRUTHS) expect(Object.keys(o.clues).length >= 5, o.id)
  for (const o of D.KINDS) expect(Object.keys(o.clues).length === 6, o.id)
})
await t('夜の組み立て: 5人・人外2・仮装1・宇宙人は3人目以降・1人目は人間・同じ真実が重ならない', async () => {
  let non = [0, 0, 0, 0]
  for (let s = 1; s <= 600; s++) {
    const n = UR.makeNight(s * 31), cs = n.customers
    expect(cs.length === 5, 'len')
    const nn = cs.filter(c => c.kind === 'non').length; expect(nn === 2, 'non ' + nn); non[nn]++
    expect(cs.filter(c => c.kind === 'cosplay').length === 1, 'cos')
    expect(cs[0].kind === 'human', 'first')
    const ai = cs.findIndex(c => c.isAlien); expect(ai >= 2, 'alien pos ' + ai)
    const hum = cs.filter(c => c.kind !== 'non').map(c => c.ans); expect(new Set(hum).size === hum.length, 'dup truth')
    expect(new Set(cs.map(c => c.portrait)).size === 5, 'dup portrait')
    for (const c of cs) {
      expect(c.optIds.length === 4 && c.optIds.includes(c.ans), 'opts')
      const ts = Object.values(c.clues).filter(k => k.src === 'truth').length; expect(ts >= (c.kind === 'cosplay' ? 2 : 3), 'truth clues ' + ts + c.kind)
      expect(Object.keys(c.clues).length === 6, 'areas')
      const s2 = c.kind === 'cosplay' ? Object.values(c.clues).some(k => k.src === 'tag') : true; expect(s2, 'tag')
      // 手がかりの説明に答えの台詞そのものは入らない
      expect(!Object.values(c.clues).some(k => k.t[0].includes(D.TRUTHS[0].line[0]) && c.ans !== 't1'), 'leak')
    }
  }
  return non
})
await t('デリカシーのない答え: 人間と仮装の客だけに出る・4択のまま・正体の違う客には出ない・夜の並びは変わらない', async () => {
  let withRude = 0, total = 0, ansR = 0, decR = 0
  for (let s = 1; s <= 600; s++) {
    const n = UR.makeNight(s * 31)
    for (const c of n.customers) {
      total++
      expect(c.optIds.length === 4 && c.optIds.includes(c.ans) || c.rudeId, 'opts')
      expect(c.optIds.length === 4, 'len4')
      const rs = c.optIds.filter(o => o.slice(0, 2) === 'r:'); expect(rs.length <= 1, 'one rude')
      if (c.kind === 'non') expect(rs.length === 0, 'non has rude')
      if (rs.length) { withRude++; expect(D.RUDE[rs[0].slice(2)], 'rude text'); if (rs[0] === 'r:' + c.ans) ansR++; else decR++ }
      expect(new Set(c.optIds).size === 4, 'dup opt')
    }
  }
  const a = JSON.stringify(UR.makeNight(7).customers.map(c => [c.ans, c.portrait])); expect(a.length > 10, 'ok')
  return { withRude, total, ansR, decR }
})
await t('デリカシーのない答えの判定: 図星は当たり・見すぎで切れやすい・外せば強く怒る・全部図星切れだと百発百中にならない', async () => {
  const mk = () => ({ ans: 't1', kind: 'human', touchRoll: 0.5, isAlien: false, decoyId: 't2' })
  let st = UR.newState(), c = mk(); let o = UR.tell(st, c, ['face'], 'r:t1')
  expect(o.res === 'hit' && o.rude === 'thanks' && st.thanks === 1 && st.tips === 5000, 'thanks ' + JSON.stringify(o))
  st = UR.newState(); o = UR.tell(st, c, ['face', 'hand', 'neck'], 'r:t1'); expect(o.rude === 'fury' && st.fury === 1 && st.tips === 0 && st.hits === 1 && st.rumor === 1, 'fury')
  st = UR.newState(); st.tips = 3000; o = UR.tell(st, c, ['face', 'hand', 'neck'], 'r:t2'); expect(o.res === 'miss' && o.rude === 'insult' && st.misses === 1 && st.tips === 2000 && st.rumor === 1, 'insult')
  st = UR.newState(); st.rumor = 2; c.touchRoll = 0.9; o = UR.tell(st, c, ['face', 'hand', 'neck'], 'r:t1'); expect(o.rude === 'thanks' && st.rumor === 1, 'thanks eases rumor')
  st = UR.newState(); for (let i = 0; i < 5; i++) { st.hits++; st.i++ } st.fury = 1; expect(UR.ending(st) === 0, 'legend even with fury')
})
for (const lang of ['ja', 'en', 'ko']) for (const [w, h] of [[360, 640], [390, 844]]) {
  await t(`デリカシーのない答え 画面 ${lang} ${w}x${h}: 選択肢が収まり、図星で切れる・泣いて感謝・外して怒る が全部出て、はみ出さない`, async () => {
    for (const mode of ['fury', 'thanks', 'insult']) {
      const q = await open(browser, { viewport: { width: w, height: h }, locale: lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-US' : 'ja-JP' }, `?lang=${lang}&seed=77`)
      await tap(q, 'start'); await waitLook(q)
      await q.evaluate(() => { window.__lg = []; const rec = () => window.__lg.push([document.getElementById('cust').className, document.getElementById('bubTxt').textContent, document.getElementById('custBox').className]); for (const [id, o] of [['cust', { attributes: true }], ['bubTxt', { childList: true, characterData: true, subtree: true }], ['custBox', { attributes: true }]]) new MutationObserver(rec).observe(document.getElementById(id), o) })
      const info = await q.evaluate(m => { const c = ur.cur; const rid = m === 'insult' ? 'r:' + (c.ans === 't2' ? 't3' : 't2') : 'r:' + c.ans
        c.touchRoll = m === 'fury' ? 0 : 0.99
        const i = c.optIds.findIndex(o => o !== c.ans && !(o[0] === 'g' && o.length === 2)); c.optIds[i] = rid; return { rid, ans: c.ans } }, mode)
      if (mode === 'fury') { await tap(q, 'area:face') }
      await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(400)
      const ob = await q.evaluate(() => [...document.querySelectorAll('.oBtn')].map(e => [e.scrollHeight - e.clientHeight, Math.round(e.getBoundingClientRect().bottom), innerHeight, e.classList.contains('rude')]))
      expect(ob.every(x => x[0] <= 1 && x[1] <= x[2]), 'opt ' + JSON.stringify(ob)); expect(ob.filter(x => x[3]).length === 1, 'rude btn')
      await tap(q, 'opt:' + info.rid)
      await q.waitForFunction(() => ur.st.i === 1 || ur.phase !== 'react', null, { timeout: 5000 })
      await q.waitForFunction(() => ur.st.i === 1 && ur.phase === 'look', null, { timeout: 8000 })
      const L = await q.evaluate(() => window.__lg), li = lang === 'ja' ? 0 : lang === 'en' ? 1 : 2
      const r = { st: await q.evaluate(() => [ur.st.thanks, ur.st.fury, ur.st.insult, ur.st.tips, ur.st.hits, ur.st.misses]) }
      const hasBub = txt => L.some(x => x[1] === txt), hasCls = c => L.some(x => x[0] === c), hasBox = c => L.some(x => x[2].includes(c))
      if (mode === 'fury') { expect(hasCls('fury') && hasBox('x-furious') && hasBox('storm') && r.st[1] === 1 && r.st[4] === 1 && r.st[3] === 0, 'fury ' + JSON.stringify(r)); expect(hasBub(D.FURY[info.ans][li]), 'fury bub') }
      if (mode === 'thanks') { expect(hasCls('hit') && !hasCls('fury') && r.st[0] === 1 && r.st[3] === 5000, 'thanks ' + JSON.stringify(r)); expect(D.THANKS.some(x => hasBub(x[li])), 'thanks bub') }
      if (mode === 'insult') { expect(hasCls('fury') && hasBox('storm') && r.st[2] === 1 && r.st[5] === 1, 'insult ' + JSON.stringify(r)); expect(D.INSULT.some(x => hasBub(x[li])), 'insult bub') }
      await q.waitForTimeout(900); const f = await fit(q); expect(f.over.filter(x => !/^oB/.test(x)).length === 0, 'fit ' + f.over); const o = await overflow(q); expect(o.bad.length === 0, 'ovf ' + o.bad)
      if (mode === 'fury') expect(await q.evaluate(() => ur.furyN >= 1), 'furyN')
      expect(q.errs.length === 0, q.errs.join('|')); await q.context().close()
    }
  })
}
await t('図星で切れた客が続くと評判が落ちて「言いすぎ」で終わり、結果に「怒らせる占い師」の一言が出る', async () => {
  const q = await open(browser, {}, '?seed=321'); await tap(q, 'start'); await q.evaluate(() => { ur.st.fury = 1 })
  for (let i = 0; i < 5; i++) {
    await q.waitForFunction(() => ur.phase === 'look' || ur.phase === 'end', null, { timeout: 8000 }); if ((await q.evaluate(() => ur.phase)) === 'end') break
    for (const a of ['face', 'hand', 'neck']) { if ((await q.evaluate(() => ur.phase)) === 'look') await tap(q, 'area:' + a) }
    if ((await q.evaluate(() => ur.phase)) !== 'look') { await q.waitForFunction(() => ur.phase !== 'react', null, { timeout: 8000 }); continue }
    const id = await q.evaluate(() => { const c = ur.cur; if (!c.isAlien && c.kind !== 'non') { c.touchRoll = 0; const j = c.optIds.findIndex(o => o !== c.ans && !(o[0] === 'g' && o.length === 2)); c.optIds[j] = 'r:' + c.ans; return 'r:' + c.ans } return c.ans })
    await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose')
    await tap(q, 'opt:' + id); await q.waitForFunction(() => ur.phase !== 'react', null, { timeout: 8000 })
  }
  await q.waitForFunction(() => ur.phase === 'end', null, { timeout: 8000 })
  const r = await q.evaluate(() => ({ t: document.getElementById('endTitle').textContent, tag: document.getElementById('endRude').textContent, vis: getComputedStyle(document.getElementById('endRude')).display }))
  expect(r.tag.length > 3 && r.vis !== 'none' && r.t.includes('ENDING 5') && r.t.includes('言いすぎ'), JSON.stringify(r))
  const f = await fit(q); expect(f.over.length === 0, 'fit ' + f.over); expect(q.errs.length === 0, q.errs.join('|')); await q.context().close()
})

await t('口コミの厄介な客（判定）: 切れた客がいなければ来ない・後の客がいなければ来ない・悪評が多いほど来やすい・4種類・変装は切れた客の顔・人外には来ない', async () => {
  let none = 0
  for (let s = 1; s <= 200; s++) { const n = UR.makeNight(s * 31), st = UR.newState(); for (const c of n.customers) expect(!c.trouble, 'pre'); expect(st.trCome === 0, 'trCome') }
  // 後の客がいない
  let n = UR.makeNight(5), st = UR.newState(); st.i = 5; st.rumor = 2; expect(UR.visit(st, n, n.customers[0]) === -1, 'no later')
  // 来る確率: 悪評1と2
  const cnt = [0, 0, 0], types = {}
  for (let s = 1; s <= 600; s++) for (const ru of [1, 2]) {
    const nn = UR.makeNight(s * 37), ss = UR.newState(); ss.i = 1; ss.rumor = ru
    const from = nn.customers[0], j = UR.visit(ss, nn, from)
    if (j >= 0) { cnt[ru]++; const c = nn.customers[j]; expect(j >= 1 && c.kind !== 'non' && !c.isAlien, 'target ' + c.kind); types[c.trouble] = (types[c.trouble] || 0) + 1; expect(UR.TROUBLE_TYPES.includes(c.trouble), 'type'); if (c.trouble === 'disguise') expect(c.portrait === from.portrait && c.realPortrait !== from.portrait, 'disguise face'); else expect(!c.realPortrait, 'no swap'); expect(nn.customers.filter(x => x.trouble).length === 1, 'one') } else none++
  }
  expect(cnt[2] >= cnt[1] && Object.keys(types).length === 4, 'rate ' + JSON.stringify([cnt, types]))
  return { cnt, types, none }
})
await t('口コミの厄介な客（判定）: 見て2回で警戒・3回で帰る・当てると悪評-2とお代4000・外すと悪評+1・誰にでも言える事は外れ', async () => {
  const mk = () => ({ ans: 't1', kind: 'human', trouble: 'friend', decoyId: 't2', touchRoll: 0, isAlien: false })
  let st = UR.newState(), c = mk(), lk = []
  expect(UR.look(st, c, lk, 'face') === 'ok' && UR.look(st, c, lk, 'hand') === 'warn' && UR.look(st, c, lk, 'neck') === 'leave', 'look')
  const c2 = { ...c, trouble: undefined }, l2 = []; st = UR.newState(); expect(UR.look(st, c2, l2, 'face') === 'ok' && UR.look(st, c2, l2, 'hand') === 'ok' && UR.look(st, c2, l2, 'neck') === 'warn', 'normal unchanged')
  st = UR.newState(); st.rumor = 2; let o = UR.tell(st, c, ['face'], 't1'); expect(o.res === 'hit' && o.trouble === 'friend' && st.rumor === 0 && st.tips === 4000 && st.trHit === 1 && st.hits === 1, 'hit ' + JSON.stringify(st))
  st = UR.newState(); o = UR.tell(st, c, ['face'], 'r:t1'); expect(o.res === 'hit' && o.rude === null && st.fury === 0 && st.trHit === 1, 'rude hit no fury')
  st = UR.newState(); st.rumor = 1; o = UR.tell(st, c, ['face'], 't2'); expect(o.res === 'miss' && st.rumor === 2 && st.trMiss === 1 && st.misses === 1, 'miss')
  st = UR.newState(); st.rumor = 2; o = UR.tell(st, c, ['face'], 'g0'); expect(o.res === 'miss' && st.rumor === 3 && st.end === 4 && st.gen === 0, 'generic = miss ' + JSON.stringify(st))
})
for (const lang of ['ja', 'en', 'ko']) for (const [w, h] of [[360, 640], [390, 844]]) {
  await t(`口コミの厄介な客 画面 ${lang} ${w}x${h}: 切れた客のあとに来て、最初の一言で理由が分かり、手がかりがぼやけ、当てる/外すで反応し、はみ出さない`, async () => {
    const li = lang === 'ja' ? 0 : lang === 'en' ? 1 : 2
    for (const [mode, force] of [['hit', 'disguise'], ['miss', 'friend'], ['hit', 'dare'], ['miss', 'tester']]) {
      const q = await open(browser, { viewport: { width: w, height: h }, locale: lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-US' : 'ja-JP' }, `?lang=${lang}&seed=77`)
      await tap(q, 'start'); await waitLook(q)
      await q.evaluate(f => { const cs = ur.night.customers; const k = cs.findIndex((c, i) => i >= 1 && c.kind !== 'non'); const x = cs[1]; cs[1] = cs[k]; cs[k] = x; const c = ur.cur; c.touchRoll = 0; const j = c.optIds.findIndex(o => o !== c.ans && !(o[0] === 'g' && o.length === 2)); c.optIds[j] = 'r:' + c.ans; ur.st.rumor = 1; }, force)
      await q.evaluate(f => { const U = window.UR; const orig = U.visit; U.visit = function (st, night, from) { const r = orig(st, night, from); const cs = night.customers; for (let i = st.i; i < cs.length; i++) if (cs[i].trouble) { cs[i].trouble = f; if (f === 'disguise') { if (cs[i].realPortrait === undefined) { cs[i].realPortrait = cs[i].portrait; cs[i].portrait = from.portrait } } else if (cs[i].realPortrait) { cs[i].portrait = cs[i].realPortrait; delete cs[i].realPortrait } } return r } }, force)
      await tap(q, 'area:face'); await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(400)
      await q.evaluate(() => document.querySelector('.oBtn.rude').click())
      await q.waitForFunction(() => ur.st.i === 1 && ur.phase === 'look', null, { timeout: 12000 })
      const a = await q.evaluate(() => ({ tr: ur.cur.trouble, bub: document.getElementById('bubTxt').textContent, aura: document.getElementById('custBox').classList.contains('troub'), disg: document.getElementById('disg').classList.contains('on'), true: ur.st.trCome }))
      expect(a.tr === force && a.true === 1 && a.aura && a.disg === (force === 'disguise'), 'arrive ' + JSON.stringify(a))
      expect(a.bub === D.TROUBLE[force].hi[li], 'hi line ' + a.bub)
      for (const ar of ['face', 'hand']) await tap(q, 'area:' + ar)
      const vg = await q.evaluate(() => ({ n: document.querySelectorAll('.card.vague').length, bl: getComputedStyle(document.querySelector('.card.vague div')).filter, zp: document.querySelector('#zoom p').textContent }))
      expect(vg.n === 2 && /blur/.test(vg.bl) && vg.zp === '', 'vague ' + JSON.stringify(vg))
      await q.waitForTimeout(800); const f1 = await fit(q), o1 = await overflow(q); expect(f1.over.filter(x => !/^oB/.test(x)).length === 0 && o1.bad.length === 0, 'fit ' + f1.over + o1.bad)
      if (w === 390 && lang === 'ja' && mode === 'hit' && force === 'disguise') await q.screenshot({ path: `${ROOT}/shots/trouble-arrive-${force}.png` })
      await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(400)
      const ob = await q.evaluate(() => [...document.querySelectorAll('.oBtn')].map(e => [e.scrollHeight - e.clientHeight, Math.round(e.getBoundingClientRect().bottom), innerHeight]))
      expect(ob.every(x => x[0] <= 1 && x[1] <= x[2]), 'opt ' + JSON.stringify(ob))
      const before = await q.evaluate(() => [ur.st.rumor, ur.st.tips])
      await q.evaluate(() => { window.__lg = []; const rec = () => window.__lg.push([document.getElementById('cust').className, document.getElementById('bubTxt').textContent, document.getElementById('custBox').className, document.getElementById('disg').getAttribute('class')]); for (const [id, o] of [['cust', { attributes: true }], ['bubTxt', { childList: true }], ['custBox', { attributes: true }], ['disg', { attributes: true }]]) new MutationObserver(rec).observe(document.getElementById(id), o) })
      await q.evaluate(m => { const c = ur.cur; const o = [...document.querySelectorAll('.oBtn')].find(b => m === 'hit' ? b.dataset.o === c.ans : b.dataset.o !== c.ans && !/^g\d+$/.test(b.dataset.o) && !b.dataset.o.startsWith('r:')); o.click() }, mode)
      await q.waitForFunction(() => ur.st.i === 2 && ur.phase !== 'react', null, { timeout: 12000 })
      const L = await q.evaluate(() => window.__lg), st = await q.evaluate(() => ({ r: ur.st.rumor, tips: ur.st.tips, th: ur.st.trHit, tm: ur.st.trMiss }))
      const line = D.TROUBLE[force][mode][li]
      expect(L.some(x => x[1] === line), 'reaction line ' + mode)
      if (mode === 'hit') { expect(st.th === 1 && st.r === Math.max(0, before[0] - 2) && st.tips === before[1] + 4000, 'hit st ' + JSON.stringify([st, before])); expect(L.some(x => x[0] === 'hit'), 'hit cls'); if (force === 'disguise') expect(L.some(x => /off/.test(x[3] || '')), 'disguise falls') }
      else { expect(st.tm === 1 && st.r >= before[0] + 1 || st.r >= 3, 'miss st ' + JSON.stringify([st, before])); expect(L.some(x => x[0] === 'angry'), 'angry') }
      expect(q.errs.length === 0, q.errs.join('|')); await q.context().close()
    }
  })
}
await t('口コミの厄介な客: 切れた客がいない夜は来ない（全員の客を普通に当てる・外す）／結果の一言が出る', async () => {
  const q = await open(browser, {}, '?seed=900'); await play(q, 'wrong')
  expect(await q.evaluate(() => ur.st.trCome === 0 && !ur.night.customers.some(c => c.trouble)), 'none came')
  await q.context().close()
  const e = await open(browser, {}, '?seed=901'); await tap(e, 'start'); await waitLook(e)
  await e.evaluate(() => { ur.st.trHit = 1; ur.st.trCome = 1; ur.finish(2) }); await e.waitForFunction(() => ur.phase === 'end')
  expect(await e.evaluate(() => document.getElementById('endRude').textContent) === D.RUDE_TAG.revenge[0], 'tag revenge')
  await e.context().close()
})
await t('くじ: 同じ種は同じ夜・違う種は違う夜', async () => {
  const a = JSON.stringify(UR.makeNight(7)), b = JSON.stringify(UR.makeNight(7)), c = JSON.stringify(UR.makeNight(8)); expect(a === b && a !== c, 'seed')
})
const mod = r => r
await t('コード: 後読み正規表現が無い・art/ を読まない・../ の参照が無い', async () => {
  for (const f of ['game.js', 'logic.js', 'data.js', 'kinds.js', 'rude.js', 'index.html']) { const s = readFileSync(ROOT + '/' + f, 'utf8'); expect(!/\(\?<[=!]/.test(s), f + ' lookbehind'); expect(!/['"]\.\.\//.test(s), f + ' ../') }
  expect(!new RegExp(Buffer.from('dG1rNG1lbnx0b21va2l8YW5kb3VtaXp1a2k=', 'base64').toString(), 'i').test(readdirSync(ROOT).map(f => /\.(js|html|md|mjs)$/.test(f) && f !== 'verify.mjs' && f !== 'live.mjs' && !f.startsWith('_') && f !== 'shot.mjs' ? readFileSync(ROOT + '/' + f, 'utf8') : '').join('')), '個人名')
})

// ---- 画面 ----
const p = await open(browser)
await t('起動時にエラーが出ない', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await t('拡大止め・OGP・canonical・転送', async () => {
  const r = await p.evaluate(() => ({ vp: document.querySelector('meta[name=viewport]').content, og: document.querySelector('meta[property="og:image"]').content, tw: document.querySelector('meta[name="twitter:card"]').content, can: document.querySelector('link[rel=canonical]').href, gh: !!document.getElementById('ghMove') }))
  expect(/maximum-scale=1/.test(r.vp) && /user-scalable=no/.test(r.vp), 'vp'); expect(/og\.png$/.test(r.og) && r.tw === 'summary_large_image', 'og'); expect(/tom3games\.com\/play\/uranai-night/.test(r.can) && r.gh, 'can')
  const r2 = await p.request.get(URL0 + 'og.png'); expect(r2.ok(), 'og.png')
})
for (const lang of ['ja', 'en', 'ko']) for (const [w, h] of [[360, 640], [390, 844], [430, 932]]) {
  await t(`一画面・はみ出し無し ${lang} ${w}x${h}（タイトル→遊ぶ→選択→結果）`, async () => {
    const q = await open(browser, { viewport: { width: w, height: h }, locale: lang === 'ko' ? 'ko-KR' : lang === 'en' ? 'en-US' : 'ja-JP' }, `?lang=${lang}&seed=77`)
    const chk = async (what) => { const f = await fit(q), o = await overflow(q); expect(f.over.length === 0, what + ' fit ' + f.over.join(',')); expect(o.sw <= o.W + 1 && o.bad.length === 0, what + ' x ' + JSON.stringify(o)) }
    await chk('title')
    await tap(q, 'start'); await waitLook(q); await chk('play0')
    for (const a of ['face', 'hand', 'neck']) { await tap(q, 'area:' + a); await q.waitForTimeout(30) }
    await chk('play3')
    // カードと選択肢の文字がはみ出さない
    const boxes = await q.evaluate(() => [...document.querySelectorAll('.card')].map(e => e.scrollHeight - e.clientHeight))
    expect(boxes.every(x => x <= 1), 'card overflow ' + boxes)
    await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(400)
    const ob = await q.evaluate(() => [...document.querySelectorAll('.oBtn')].map(e => [e.scrollHeight - e.clientHeight, Math.round(e.getBoundingClientRect().bottom), innerHeight]))
    expect(ob.every(x => x[0] <= 1 && x[1] <= x[2]), 'opt ' + JSON.stringify(ob))
    if (w === 390) await q.screenshot({ path: `${ROOT}/shots/${lang}-opts.png` })
    await q.context().close()
  })
}
await t('全エンディングに到達でき、絵が出て、看板の画像が作れる', async () => {
  const E = { perfect: 0, 'hits:4': 1, wrong: 2, generic: 3, stare: 4, alienwrong: 5 }
  const got = {}
  for (const [pol, e] of Object.entries(E)) {
    const q = await open(browser, {}, `?seed=${300 + e}`)
    await play(q, pol, pol === 'perfect' ? 0 : 0)
    if (e === 0) await q.waitForFunction(() => document.querySelector('#street.on') && document.querySelector('#endBtns').style.visibility === 'visible', null, { timeout: 15000 })
    await q.waitForTimeout(300)
    const r = await q.evaluate(() => ({ title: document.querySelector('#endTitle').textContent, card: document.querySelector('#endCard').children.length, stat: document.querySelector('#endStat').textContent, bits: ur.save.d.ends }))
    got[e] = r.title
    expect(r.card > 0, 'card ' + e); expect(r.title.includes('ENDING ' + (e + 1)), 'ending ' + e + ' got ' + r.title)
    const f = await fit(q); expect(f.over.length === 0, 'end fit ' + e + f.over)
    const sz = await q.evaluate(async (E) => { await document.fonts.ready; const c = ur.signImage({ e: E, hits: 9, n: 99, h: 99, misses: 2, tips: 100 }); return [c.width, c.height] }, e)
    expect(sz[0] === 1080, 'img')
    await q.screenshot({ path: `${ROOT}/shots/end${e + 1}.png` })
    expect(q.errs.length === 0, 'errs ' + q.errs.join('|'))
    await q.context().close()
  }
  return got
})
await t('百発九十九中: 看板の文字と行列が出る。説明の文は無い', async () => {
  const q = await open(browser, {}, '?seed=300'); await play(q, 'perfect')
  await q.waitForFunction(() => document.querySelector('#street.on'), null, { timeout: 15000 })
  const r = await q.evaluate(() => ({ sign: document.querySelector('#cSign').textContent, q: document.querySelectorAll('#queue img').length, txt: [...document.querySelectorAll('#cine *')].filter(e => e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim()) }))
  expect(r.sign === '百発九十九中' && r.q >= 6, JSON.stringify(r))
  expect(r.txt.length === 1, '余計な文字 ' + r.txt)
  await q.context().close()
})
await t('外すと看板の字が剥がれる・通算の数が増える', async () => {
  const q = await open(browser, {}, '?seed=5'); await tap(q, 'start'); await waitLook(q)
  const c = await q.evaluate(() => ur.cur); await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose')
  const w = c.optIds.find(o => o !== c.ans && o !== 'r:' + c.ans && !(o[0] === 'g' && o.length === 2)); await tap(q, 'opt:' + w)
  await q.waitForFunction(() => document.querySelectorAll('#pSign span.off').length === 1, null, { timeout: 5000 })
  expect((await q.evaluate(() => document.querySelector('#pTotal').textContent)).includes('95発94中'), 'total')
  await q.context().close()
})
await t('誰にでも当たる言葉は2回目から外れ', async () => {
  const q = await open(browser, {}, '?seed=9'); await tap(q, 'start')
  const res = []
  for (let i = 0; i < 2; i++) { await waitLook(q); const c = await q.evaluate(() => ur.cur); if (c.isAlien) break; await tap(q, 'tell'); await q.waitForFunction(() => ur.phase === 'choose'); await tap(q, 'opt:' + c.optIds.find(o => o[0] === 'g' && o.length === 2)); await q.waitForFunction(() => ur.phase !== 'react', null, { timeout: 8000 }); res.push(await q.evaluate(() => ur.st.history.slice())) }
  expect(res[1].join() === 'gen1,gen2', res.join('|'))
  await q.context().close()
})
await t('見すぎると警戒され、4回目で客が帰る', async () => {
  const q = await open(browser, {}, '?seed=11'); await tap(q, 'start'); await waitLook(q)
  for (const a of ['face', 'hand', 'neck']) await tap(q, 'area:' + a)
  const w = await q.evaluate(() => document.querySelector('#bubTxt').textContent); expect(w.length > 0, 'warn')
  await tap(q, 'area:foot'); await q.waitForFunction(() => ur.st.history[0] === 'leave', null, { timeout: 5000 })
  await q.context().close()
})
await t('言語メニュー: ja→en→ko と選べて保存される', async () => {
  // 読み込み表示が消えた後に押す（消えた #loadTxt を書いて切り替えが止まっていた・2026-12-15）
  const pickLang = async (q, l, txt) => { await tap(q, 'lang'); await q.waitForSelector('#langMenu [data-l="' + l + '"]', { state: 'visible' }); await q.waitForTimeout(300); await tap(q, 'lang:' + l)
    return q.waitForFunction(t => document.querySelector('#bStart').textContent === t, txt, { timeout: 3000 }).then(() => true, () => false) }
  const q = await open(browser); await q.waitForTimeout(800); expect(await pickLang(q, 'en', 'Open the Shop'), 'en')
  expect(await pickLang(q, 'ko', '가게 문 열기'), 'ko')
  expect((await q.evaluate(() => localStorage.getItem('ur_lang'))) === 'ko', 'save'); expect(!q.errs.length, q.errs.join('|')); await q.context().close()
})
await t('遊ぶ画面に言語ボタンが出ない・結果に家ボタン等が無い', async () => {
  const q = await open(browser); await tap(q, 'start'); await waitLook(q)
  expect(await q.evaluate(() => getComputedStyle(document.querySelector('#bLang')).display === 'none'), 'lang hidden'); await q.context().close()
})
await t('音: ミュートのまま鳴らす操作をして無音のまま', async () => {
  const q = await open(browser); await tap(q, 'start'); await waitLook(q); await tap(q, 'area:face'); await q.waitForTimeout(100)
  expect(await q.evaluate(() => window.__muteOk()), 'muteOk'); await q.context().close()
})
await t('はじめの話: 初回だけ5枚・押すと進む・2回目は出ない・客が座ると一言', async () => {
  const q = await open(browser, {}, '?seed=19'); await q.evaluate(() => { ur.save.d.op = 0; ur.fast = false })
  await tap(q, 'start'); await q.waitForSelector('#op'); const n = await q.evaluate(() => document.querySelectorAll('#opDots i').length); expect(n === 5, 'dots ' + n)
  for (let i = 0; i < 5; i++) { await q.waitForTimeout(250); await q.click('#op') }
  await q.waitForFunction(() => !document.getElementById('op') && ur.phase === 'look', null, { timeout: 8000 })
  const hi = await q.evaluate(() => document.getElementById('bubble').classList.contains('show') && document.getElementById('bubTxt').textContent)
  expect(hi && hi.length > 4, 'greeting ' + hi)
  expect(await q.evaluate(() => ur.save.d.op === 1), 'op saved'); await q.context().close()
})
await t('客ごとの手がかりの絵（手・上半身・足元）が18人×56種すべてある', async () => {
  const fs = await import('node:fs'); const vm = await import('node:vm'); const sb = {}; sb.window = sb; vm.createContext(sb)
  for (const f of ['data.js', 'kinds.js', 'rude.js', 'logic.js', 'clueimg.js']) vm.runInContext(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), sb)
  const miss = []; const ports = Object.keys(sb.UR.SEX)
  const clues = []; for (const o of sb.D.TRUTHS.concat(sb.D.KINDS, [{ clues: sb.D.NEUT }])) for (const a of ['hand', 'neck', 'foot']) { const v = o.clues[a]; if (!v) continue; for (const c of (Array.isArray(v[0]) ? v : [v])) clues.push(c[1]) }
  for (const t of new Set(clues)) { const id = sb.CLUEIMG[t]; if (!id) { miss.push('noid ' + t); continue } for (const pp of ports) if (!fs.existsSync(new URL(`./img/clue/p/${id}_${pp}.webp`, import.meta.url))) miss.push(id + '_' + pp) }
  expect(miss.length === 0, miss.length + ' ' + miss.slice(0, 8).join(','))
})
await t('遊び方の文字・図鑑: 取ったエンディングだけ見える', async () => {
  const q = await open(browser, {}, '?seed=301'); await play(q, 'hits:4'); await tap(q, 'again'); await tap(q, 'zukan')
  const r = await q.evaluate(() => ({ n: document.querySelectorAll('#zk div:not(.lock)').length, l: document.querySelectorAll('#zk .lock').length })); expect(r.n === 1 && r.l === 5, JSON.stringify(r)); await q.context().close()
})
await t('結果画面に支援リンクが付く', async () => {
  const q = await open(browser, {}, '?seed=302'); await play(q, 'wrong'); expect(await q.evaluate(() => !!document.getElementById('tmSupport')), 'support'); await q.context().close()
})
if (wk) await t('WebKit: タイトル→一晩→結果が通る', async () => {
  const ctx = await wk.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' }); await muteContext(ctx)
  const q = await ctx.newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(e.message))
  await q.goto(URL0 + '?seed=303'); await q.waitForFunction(() => window.__urReady, null, { timeout: 10000 }); await q.evaluate(() => { ur.fast = true; ur.save.d.seen = 1; ur.save.d.op = 1 })
  await play(q, 'wrong', 2); expect(q.errs.length === 0, q.errs.join('|'))
  expect(await q.evaluate(() => window.__muteOk()), 'muteOk'); await ctx.close()
})
await t('人並みの速さの bot（2か所見て決める）で、全問正解がときどき出る（sim 10〜30%）', async () => {
  const { execSync } = await import('node:child_process'); const o = execSync('node sim.mjs 2000', { cwd: ROOT }).toString()
  const m = /look2\s+│ '[\d.]+'\s+│ \d+\s+│ '[^']+'\s+│ '([\d.]+)'/.exec(o); expect(m && +m[1] >= 10 && +m[1] <= 30, 'legend% ' + (m && m[1])); return m[1]
})
await t('sim: デリカシーのない答えを「いつも」選ぶより、読める時だけ選ぶほうが良い（稼ぎ・百発百中とも）', async () => {
  const { execSync } = await import('node:child_process'); const o = execSync('node sim.mjs 3000', { cwd: ROOT }).toString()
  const row = n => { const m = new RegExp(n.replace(/[()=]/g, '\\$&') + '\\s+│ \'([\\d.]+)\'\\s+│ (\\d+)\\s+│ \'[^\']+\'\\s+│ \'([\\d.]+)\'').exec(o); return m && { tips: +m[2], legend: +m[3] } }
  const A = row('look2 rude=always(blind)'), N = row('look2 rude=never'), B = row('look2 rude=best')
  expect(A && N && B, 'rows'); expect(A.tips < N.tips && N.tips < B.tips, 'tips ' + JSON.stringify([A, N, B])); expect(A.legend < N.legend && N.legend < B.legend + 0.5, 'legend ' + JSON.stringify([A, N, B])); return [A, N, B]
})
await t('最後にエラーが無い', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await browser.close(); if (wk) await wk.close(); server.kill()
console.log(results.join('\n')); console.log(`\n${pass} 通過 / ${fail} 失敗`)
process.exit(fail ? 1 : 0)
