import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = 6797
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const browser = await chromium.launch(MUTE_LAUNCH)
const mode = process.argv[2] || 'fury', lang = process.argv[3] || 'ja'
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' }); await muteContext(ctx)
const q = await ctx.newPage(); q.on('console', m => console.log('C', m.text().slice(0,150))); q.on('requestfailed', r => console.log('RF', r.url())); q.on('pageerror', e => console.log('ERR', e.message)); await q.goto(`http://localhost:${PORT}/?lang=${lang}&seed=77`); await q.waitForFunction(() => window.__urReady, null, { timeout: 10000 })
await q.evaluate(() => { ur.save.d.seen = 1; ur.save.d.op = 1 })
await q.evaluate(() => document.getElementById('bStart').click()); await q.waitForFunction(() => ur.phase === 'look', null, { timeout: 8000 })
await q.evaluate(m => { const c = ur.cur; c.touchRoll = m === 'thanks' ? 0.99 : 0; const j = c.optIds.findIndex(o => o !== c.ans && !(o[0] === 'g' && o.length === 2)); c.optIds[j] = 'r:' + c.ans }, mode)
await q.evaluate(() => document.getElementById('bTell').click()); await q.waitForFunction(() => ur.phase === 'choose'); await q.waitForTimeout(500)
await q.screenshot({ path: `shots/rude-${mode}-opts.png` })
await q.evaluate(() => document.querySelector('.oBtn.rude').click())
for (const ms of [700, 700, 900, 1000]) { await q.waitForTimeout(ms); await q.screenshot({ path: `shots/rude-${mode}-${lang}-${ms}-${Date.now() % 100000}.png` }) }
await browser.close(); server.kill()
