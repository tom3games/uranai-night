import '../mute-auto.mjs'   // ブラウザでは音を出さない。音は記録して後から重ねる
// X 用の縦動画（1080x1920・30fps）。node promo/film.mjs
// はじめの話（噂→晩ごはん→あなただ→習ったことない）→ 1人目: 渡せない気持ちを当てて走って出ていく
// → 2人目: 狸を見抜いて耳が出る → 3人目: 外して怒って帰る → 早送りで朝 → 看板が剥がれる
// 種 19。字幕は結果の予告1つ
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve, open, Recorder, mix, encode, inspect, stills } from '../../_shared/promo-film.mjs'
import { TAP_HAND_INIT } from '../../_shared/tap-hand.mjs'

const ROOT = new URL('..', import.meta.url).pathname
const TMP = process.env.FRAMES || join(tmpdir(), 'uranai-frames-' + Date.now()); mkdirSync(TMP, { recursive: true })
const OUT_DIR = join(homedir(), 'Desktop/バカゲー動画'); mkdirSync(OUT_DIR, { recursive: true })
const OUT = join(OUT_DIR, 'uranai-night-x-1080x1920.mp4')

// 撮影用の差し替え（ゲームのファイルは変えない）: 当てた時は「いま」の一言・外した時は怒って帰る
const srv = await serve(ROOT, { 'game.js': [
  ["say(T(ht && Math.random() < 0.75 ? ht : pickOf(D.SAY.hit)), 2600)", "say(T(ht || pickOf(D.SAY.hit)), 2600)"],
  ["} else if (Math.random() < 0.45) {", "} else if (true) {"],
] })
const { b, p, errs } = await open({ chromium, port: srv.port, path: '/?seed=19&lang=ja', ready: '__urReady' })
await p.evaluate(() => localStorage.setItem('ur_v1', JSON.stringify({ ends: 0, plays: 0, seen: 1, best: 0 })))   // 遊び方の窓は出さない（はじめの話は出す）
await p.context().addInitScript(TAP_HAND_INIT)
await p.reload(); await p.waitForFunction(() => window.__urReady)
await p.evaluate(() => {
  const F = window.__film
  const st = document.createElement('style')
  st.textContent = `#__cap{position:fixed;left:0;right:0;top:92px;text-align:center;white-space:nowrap;font:900 31px/1.35 "Hiragino Sans",sans-serif;color:#fff;-webkit-text-stroke:7px #111;paint-order:stroke fill;z-index:99999;pointer-events:none}
  #tmSupport,[id*=upport],ins,iframe,#bLang,#langWrap{display:none!important}`
  document.head.appendChild(st)
  F.hookSnd(); F.on()
  F.click = el => { const r = el.getBoundingClientRect(); window.__hand && __hand.tap(r.x + r.width / 2, r.y + r.height / 2); el.click() }
  F.q = s => document.querySelector(s)
  const c = document.createElement('div'); c.id = '__cap'; c.innerHTML = '百発百中の占い師に<br>なってみた結果'; document.body.appendChild(c)
  F.w = 0
})
for (let i = 0; i < 6; i++) await p.evaluate(() => window.__film.adv())

const rec = new Recorder(p, TMP), marks = []
const mk = n => { marks.push([n, +rec.sec.toFixed(2)]); console.log(n, rec.sec.toFixed(2)) }
// 台本: [待つコマ, CSSセレクタ or 関数の文字列]。null は待つだけ
const play = async (name, steps, o = {}) => {
  await rec.run((F, steps) => {
    F.i = F.i || 0; F.w = (F.w || 0) + 1
    const s = steps[F.i]; if (!s) { F.i = 0; F.w = 0; return true }
    if (F.w < s[0]) return false
    if (s[1] && s[1][0] === '!') (0, eval)(s[1].slice(1)); else if (s[1]) { const el = F.q(s[1]); if (el) F.click(el); else console.error('no ' + s[1]) }
    F.i++; F.w = 0; return false
  }, { max: 30 * 40, arg: steps, ff: !!o.ff }); mk(name)
}
const until = async (name, cond, o = {}) => { await rec.run(new Function('return ' + cond)(), { max: 30 * (o.max || 120), ff: !!o.ff }); mk(name) }
const look = `(F) => window.ur.phase === 'look'`

// タイトル → はじめの話
await play('タイトル', [[40, '#bStart']])
await play('はじめの話', [[66, '#op'], [70, '#op'], [26, '#op'], [48, '#op'], [70, '#op'], [16, null]])
await p.evaluate(() => { const c = document.getElementById('__cap'); c && c.remove() })
// 1人目（渡せない気持ち）: 一言 → 手と上半身を見る → 当てる → 走って出ていく
await until('1人目が座る', look, { max: 8 })
await play('1人目', [[56, '#areas [data-a="hand"]'], [44, '#areas [data-a="neck"]'], [44, '#bTell'], [26, '#opts [data-o="t9"]'], [92, null]])
// 2人目（狸）
await until('2人目が座る', look, { max: 8 })
await play('2人目 狸', [[40, '#areas [data-a="foot"]'], [40, '#areas [data-a="hand"]'], [40, '#bTell'], [24, '#opts [data-o="tanuki"]'], [80, null]])
// 3人目（やめようとしている）: わざと外して怒らせる
await until('3人目が座る', look, { max: 8 })
await play('3人目 怒る', [[40, '#areas [data-a="phone"]'], [34, '#bTell'], [24, '#opts [data-o="t9"]'], [84, null]])
// 残り6人は早送り（見ずに最初の台詞を言う）
await until('早送り', `(F) => { const u = window.ur; if (u.phase === 'end') return true; F.k = (F.k || 0) + 1; if (u.phase === 'look' && F.k % 12 === 0) document.getElementById('bTell').click(); else if (u.phase === 'choose' && F.k % 12 === 6) { const b = document.querySelector('#opts .oBtn'); b && b.click() } return false }`, { ff: true, max: 200 })
await until('終わりの絵', `(F) => { F.e = (F.e || 0) + 1; return F.e > 150 }`, { max: 8 })

const { recs, gains } = await p.evaluate(() => ({ recs: __film.rec, gains: __film.gains }))
console.log(JSON.stringify({ sec: rec.sec, errs }))
console.log(JSON.stringify(marks))
await b.close(); srv.close()
const wav = join(TMP, 'a.wav')
mix({ rec: recs, gains, dur: rec.sec, root: ROOT, out: wav })
encode({ frames: TMP, wav, out: OUT, crf: 19 })
const ts = [0.5, ...marks.map(m => Math.max(0.1, m[1] - 0.4)), rec.sec - 0.3]
console.log(JSON.stringify({ info: inspect(OUT), stills: stills(OUT, ts, join(TMP, 'still')) }, null, 1), OUT)
