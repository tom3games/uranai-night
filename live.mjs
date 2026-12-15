import './mute-auto.mjs'
import { chromium, webkit } from 'playwright'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
// 公開版の確認。URL=... node live.mjs（既定は横丁）
const URL0 = process.env.URL || 'https://tom3games.com/play/uranai-night/'
let fail = 0
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ }
for (const [name, eng] of [['chromium', chromium], ['webkit', webkit]]) {
  const b = await eng.launch(name === 'chromium' ? MUTE_LAUNCH : {}); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' }); await muteContext(ctx)
  const p = await ctx.newPage(); const errs = []
  p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => { if (!/fonts\.|googletag|admax|ninja|adm\./.test(r.url())) errs.push('rf ' + r.url()) })
  await p.goto(URL0 + '?v=live'); await p.waitForFunction(() => window.__urReady, null, { timeout: 20000 })
  await p.evaluate(() => { ur.fast = true; ur.save.d.seen = 1 })
  let r = await p.evaluate(() => ur.xy('start')); await p.mouse.click(r.x, r.y)
  await p.waitForFunction(() => ur.phase === 'look', null, { timeout: 8000 })
  for (const a of ['face', 'hand']) { r = await p.evaluate(a => ur.xy('area:' + a), a); await p.mouse.click(r.x, r.y) }
  r = await p.evaluate(() => ur.xy('tell')); await p.mouse.click(r.x, r.y); await p.waitForFunction(() => ur.phase === 'choose'); await p.waitForTimeout(400)
  r = await p.evaluate(() => ur.xy('opt:' + ur.cur.ans)); await p.mouse.click(r.x, r.y)
  await p.waitForFunction(() => ur.st.i === 1, null, { timeout: 8000 })
  ok(errs.length === 0, name + ' 通し・エラー無し ' + errs.join('|'))
  await b.close()
}
const o = await fetch(URL0 + 'og.png'); ok(o.ok, 'og.png ' + o.status)
process.exit(fail ? 1 : 0)
