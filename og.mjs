import './mute-auto.mjs'
// SNS 用の og.png（1200x630）。河童の客の正体を言い当てた瞬間＋右にタイトル
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import vm from 'node:vm'
import fs from 'node:fs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
const ROOT = import.meta.dirname, PORT = 6811
const sb = {}; sb.window = sb; vm.createContext(sb)
for (const f of ['data.js', 'kinds.js', 'rude.js', 'logic.js']) vm.runInContext(fs.readFileSync(ROOT + '/' + f, 'utf8'), sb)
let seed = 0, idx = -1
for (let s = 1; s < 500; s++) { const n = sb.UR.makeNight(s); const i = n.customers.findIndex(c => c.ans === 'kappa'); if (i >= 2 && i <= 5) { seed = s; idx = i; break } }
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const b = await chromium.launch(MUTE_LAUNCH)
const ctx = await b.newContext({ viewport: { width: 380, height: 760 }, deviceScaleFactor: 2, locale: 'ja-JP' }); await muteContext(ctx)
const p = await ctx.newPage()
await p.goto(`http://localhost:${PORT}/?seed=${seed}`); await p.waitForFunction(() => window.__urReady); await p.waitForTimeout(600)
await p.evaluate(() => { ur.save.d.seen = 1 })
const tap = async n => { const r = await p.evaluate(n => ur.xy(n), n); await p.mouse.click(r.x, r.y) }
await tap('start'); await p.waitForFunction(() => ur.phase === 'look'); await p.evaluate(i => ur.jump(i), idx)
await p.waitForTimeout(1200)
const c = await p.evaluate(() => ({ ans: ur.cur.ans, areas: Object.entries(ur.cur.clues).filter(([a, k]) => k.src === 'truth').map(([a]) => a) }))
for (const a of c.areas.slice(0, 2)) { await tap('area:' + a); await p.waitForTimeout(250) }
await tap('tell'); await p.waitForTimeout(700); await tap('opt:' + c.ans); await p.waitForTimeout(1300)
const box = await p.evaluate(() => { const r = document.querySelector('#vPlay .wrap').getBoundingClientRect(); const a = document.querySelector('#areas').getBoundingClientRect(); const s = document.querySelector('.top').getBoundingClientRect(); return { x: r.left, y: s.top, width: r.width, height: document.querySelector('#cards').getBoundingClientRect().bottom - s.top + 6 } })
const shot = await p.screenshot({ type: 'png', clip: box })
const img = 'data:image/png;base64,' + shot.toString('base64')
const bgd = 'data:image/webp;base64,' + fs.readFileSync(ROOT + '/img/bg.webp').toString('base64')
const og = await b.newPage({ viewport: { width: 1200, height: 630 } })
await og.setContent(`<!doctype html><html><head><link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@800&display=swap" rel="stylesheet"><style>
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#1b1030 url(${bgd}) center/cover;position:relative;font-family:"Shippori Mincho B1",serif}
body::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(18,10,34,.5),rgba(18,10,34,.88))}
.shot{position:absolute;left:60px;top:30px;height:570px;border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.7);border:3px solid #e8c26a}
.r{position:absolute;left:560px;right:40px;top:40px;bottom:40px;display:flex;flex-direction:column;justify-content:center;color:#efe2c6}
.sign{align-self:flex-start;font-size:120px;font-weight:800;color:#2a1608;background:linear-gradient(#e8c88a,#c79a54);padding:4px 30px;border:7px solid #6b3f17;border-radius:12px;box-shadow:0 0 0 4px #2a1608,0 0 50px rgba(232,194,106,.5);letter-spacing:.05em;white-space:nowrap}
h1{margin:34px 0 0;font-size:70px;white-space:nowrap;letter-spacing:.06em}
.s{margin-top:18px;font-size:34px;color:#e8c26a;line-height:1.5}
</style></head><body><img class="shot" src="${img}"><div class="r"><div class="sign">百発百中</div><h1>一晩だけ占い師</h1><div class="s">客の体を見て、言い当てろ。<br>ただし、人間じゃない客もまざる。</div></div></body></html>`)
await og.waitForTimeout(1800)
await og.screenshot({ path: `${ROOT}/og.png` })
await b.close(); server.kill()
console.log('og.png seed', seed, 'idx', idx)
