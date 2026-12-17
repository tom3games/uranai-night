import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = +process.env.PORT || 6798
const OUT = process.env.OUT
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const browser = await chromium.launch(MUTE_LAUNCH)
const mode = process.argv[2] || 'friend'
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' }); await muteContext(ctx)
const q = await ctx.newPage(); q.on('pageerror', e => console.log('ERR', e.message)); q.on('console', m => m.type() === 'error' && console.log('C', m.text().slice(0, 150)))
await q.goto(`http://localhost:${PORT}/?seed=${process.env.SEED||12345}`); await q.waitForFunction(() => window.__urReady)
await q.evaluate(() => { ur.save.d.seen = 1; ur.save.d.op = 1 })
await q.evaluate(() => document.getElementById('bStart').click()); await q.waitForFunction(() => ur.phase === 'look', null, { timeout: 8000 })
if (mode === 'sheet') {
  for (let i = 1; i <= 16; i++) {
    const id = 'p' + ('0' + i).slice(-2)
    await q.evaluate(id => { const c = ur.cur; c.portrait = id; c.trouble = 'disguise'; ur.next && 0 }, id)
    await q.evaluate(id => { document.getElementById('cust').src = 'img/' + id + '.webp'; const d = document.getElementById('disg'); d.setAttribute('class','on'); d.style.top = (28 - 7) + '%'; document.getElementById('custBox').classList.add('troub') }, id)
    await q.waitForTimeout(250)
    const b = await q.locator('#custBox').boundingBox()
    await q.screenshot({ path: `${OUT}/dg-${id}.png`, clip: { x: b.x, y: b.y, width: b.width, height: b.height * 0.6 } })
  }
} else {
  // 1人目で厄介な客が出る夜にする: 1人目を切れさせて、次の人を厄介にする
  await q.evaluate(() => { const c = ur.cur; c.touchRoll = 0; const j = c.optIds.findIndex(o => o !== c.ans && !(o[0] === 'g' && o.length === 2)); c.optIds[j] = 'r:' + c.ans; ur.st.rumor = 2 })
  await q.evaluate(() => document.getElementById('bTell').click()); await q.waitForFunction(() => ur.phase === 'choose')
  await q.evaluate(() => { const cs = ur.night.customers; const k = cs.findIndex((c, i) => i >= 1 && c.kind !== 'non'); const x = cs[1]; cs[1] = cs[k]; cs[k] = x })
  const forced = process.argv[3] || 'friend'
  await q.evaluate(f => { const U = UR; const orig = U.visit; U.visit = function (st, night, from) { const j = orig(st, night, from); return j } ; window.__f = f }, forced)
  await q.evaluate(() => document.querySelector('.oBtn.rude').click())
  await q.waitForFunction(() => ur.st.i === 1 && ur.phase === 'look', null, { timeout: 12000 })
  const info = await q.evaluate(() => ({ t: ur.cur.trouble, p: ur.cur.portrait }))
  console.log(JSON.stringify(info))
  await q.waitForTimeout(700); await q.screenshot({ path: `${OUT}/tr-arrive.png` })
  for (const a of ['face', 'hand']) { await q.evaluate(a => document.querySelector('#areas [data-a=' + a + ']').click(), a); await q.waitForTimeout(250) }
  await q.screenshot({ path: `${OUT}/tr-looks.png` })
  await q.evaluate(() => document.getElementById('bTell').click()); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(400)
  const hit = process.argv[4] !== 'miss'
  await q.evaluate(h => { const c = ur.cur; const o = [...document.querySelectorAll('.oBtn')].find(b => h ? b.dataset.o === c.ans : b.dataset.o !== c.ans && !b.dataset.o.startsWith('g') && !b.dataset.o.startsWith('r:')); o.click() }, hit)
  await q.waitForTimeout(900); await q.screenshot({ path: `${OUT}/tr-react1.png` })
  await q.waitForTimeout(1200); await q.screenshot({ path: `${OUT}/tr-react2.png` })
}
await browser.close(); server.kill()
