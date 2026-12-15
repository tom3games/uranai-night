// 占いの館の BGM を音で組み立てる（外の素材を使わない）。node art/make-bgm.mjs → snd/bgm.wav（ffmpeg で mp3 に）
// ヒジャーズ（D・E♭・F#・G・A・B♭・C）の怪しい音階。低いうなり＋ハープの爪弾き＋おりん＋息のような高い音。継ぎ目なく繰り返せる
import fs from 'node:fs'
const SR = 44100, BPM = 66, BEAT = 60 / BPM, BARS = 16, LEN = BARS * 4 * BEAT, N = Math.round(LEN * SR), TAIL = Math.round(6 * SR)
const L = new Float32Array(N + TAIL), R = new Float32Array(N + TAIL)
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const hz = m => 440 * Math.pow(2, (m - 69) / 12)
// D ヒジャーズ（MIDI）
const SC = [62, 63, 66, 67, 69, 70, 72, 74, 75, 78, 79, 81]
function add(buf, i, v) { if (i >= 0 && i < buf.length) buf[i] += v }
// 1) うなり（D2 と A2、ゆっくり揺れる）
for (let i = 0; i < N; i++) {
  const t = i / SR, sw = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / LEN * 2)
  let v = 0
  for (const [f, a] of [[hz(38), 0.16], [hz(45), 0.09], [hz(50), 0.05], [hz(57), 0.025 * sw]]) {
    v += a * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.003 * t) + 0.12 * Math.sin(2 * Math.PI * f * 3.01 * t))
  }
  v *= 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.11 * t)
  L[i] += v * 0.5; R[i] += v * 0.48
}
// 2) ハープの爪弾き（Karplus-Strong）
function pluck(t0, m, amp, pan) {
  const f = hz(m), p = Math.round(SR / f), d = Math.round(3.2 * SR), buf = new Float32Array(p)
  for (let k = 0; k < p; k++) buf[k] = (rnd() * 2 - 1)
  let idx = 0, s0 = Math.round(t0 * SR)
  for (let i = 0; i < d; i++) {
    const a = buf[idx], b = buf[(idx + 1) % p]; buf[idx] = 0.4985 * (a + b); idx = (idx + 1) % p
    const v = a * amp * Math.min(1, i / 40)
    add(L, s0 + i, v * (1 - pan)); add(R, s0 + i, v * pan)
  }
}
const pattern = [0, 4, 7, 5, 3, 4, 2, 1]
for (let bar = 0; bar < BARS; bar++) {
  const phrase = Math.floor(bar / 4) % 4
  for (let s = 0; s < 8; s++) {
    if (bar % 4 === 3 && s > 4) continue // 4小節ごとに少し休む
    if (rnd() < 0.18) continue
    const deg = pattern[(s + phrase * 3) % 8] + (phrase === 2 ? 2 : 0)
    const m = SC[Math.min(SC.length - 1, deg)]
    const t = (bar * 4 + s * 0.5 + (s % 2 ? 0.04 : 0)) * BEAT
    pluck(t, m, 0.32 * (s === 0 ? 1.2 : 0.85), 0.3 + 0.4 * rnd())
  }
}
// 3) おりん（倍音が整数でない鐘）。4小節ごと
function bowl(t0, f, amp) {
  const s0 = Math.round(t0 * SR), d = Math.round(7 * SR)
  const parts = [[1, 1, 3.5], [2.76, 0.5, 2.6], [5.4, 0.25, 1.6], [8.9, 0.12, 1.0]]
  for (let i = 0; i < d; i++) {
    const t = i / SR; let v = 0
    for (const [r, a, dec] of parts) v += a * Math.exp(-t / dec) * Math.sin(2 * Math.PI * f * r * t + 0.3 * Math.sin(2 * Math.PI * 4.5 * t))
    v *= amp * Math.min(1, i / 60)
    add(L, s0 + i, v * 0.55); add(R, s0 + i, v * 0.45)
  }
}
for (let bar = 0; bar < BARS; bar += 4) bowl(bar * 4 * BEAT, hz(bar % 8 ? 69 : 74), 0.14)
// 4) 息のような高い音（ノイズを細い帯に）
let lp = 0, bp = 0
for (let i = 0; i < N; i++) {
  const t = i / SR, n = rnd() * 2 - 1, fc = 0.06 + 0.02 * Math.sin(2 * Math.PI * t / 9)
  lp += fc * (n - lp); bp += 0.3 * (lp - bp)
  const env = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * t / (LEN / 4) - Math.PI / 2), 2)
  const v = (lp - bp) * 0.5 * env
  L[i] += v; R[i] -= v * 0.8
}
// 5) 残響（くし形4本＋オールパス2本）
function reverb(x) {
  const y = new Float32Array(x.length), combs = [1557, 1617, 1491, 1422].map(d => ({ d, b: new Float32Array(d), i: 0 }))
  for (let n = 0; n < x.length; n++) { let s = 0; for (const c of combs) { const o = c.b[c.i]; c.b[c.i] = x[n] + o * 0.82; c.i = (c.i + 1) % c.d; s += o } y[n] = s / 4 }
  for (const d of [225, 556]) { const b = new Float32Array(d); let k = 0; for (let n = 0; n < y.length; n++) { const o = b[k]; const v = y[n] + o * 0.5; b[k] = v; y[n] = o - v * 0.5; k = (k + 1) % d } }
  return y
}
const wl = reverb(L), wr = reverb(R)
const OL = new Float32Array(N), OR = new Float32Array(N)
for (let i = 0; i < N + TAIL; i++) { const j = i % N; OL[j] += L[i] * 0.72 + wl[i] * 0.5; OR[j] += R[i] * 0.72 + wr[i] * 0.5 } // はみ出した残響を頭に回す＝継ぎ目なし
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(OL[i]), Math.abs(OR[i]))
const g = 0.89 / pk, out = Buffer.alloc(44 + N * 4)
out.write('RIFF', 0); out.writeUInt32LE(36 + N * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) { out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, OL[i] * g)) * 32767), 44 + i * 4); out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, OR[i] * g)) * 32767), 46 + i * 4) }
fs.writeFileSync(new URL('../snd/bgm.wav', import.meta.url), out)
console.log('bgm', LEN.toFixed(1) + 's')
