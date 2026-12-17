// 遊び方ごとの bot を何夜も回す。node sim.mjs [夜数]
import vm from 'node:vm'
import fs from 'node:fs'
const sb = { console }; sb.window = sb; vm.createContext(sb)
for (const f of ['data.js', 'kinds.js', 'rude.js', 'logic.js']) vm.runInContext(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8'), sb)
const { UR, D } = sb
const N = +process.argv[2] || 4000
// 見えた手がかりから、各選択肢の支持を数える。人間と同じく「手がかりは何を指すか」を知っている
function support(c, seen, id) {
  if (id.slice(0, 2) === 'r:') id = id.slice(2)
  let s = 0
  const tagSeen = seen.some(a => c.clues[a].src === 'tag')
  for (const a of seen) { const k = c.clues[a]; if (k.tid === id) { if (tagSeen && k.src === 'decoy') continue; s++ } }
  return s
}
function bot(policy, r) {
  return (st, c, night) => {
    const looks = []
    let leftEarly = false
    const k = policy.looks
    const areas = UR.shuffle(D.AREAS, r)
    const seen = []
    for (let i = 0; i < k; i++) { if (policy.adaptive && i === 2) { const sc = c.optIds.filter(o => !(o[0] === 'g' && o.length === 2)).map(o => support(c, seen, o)).sort((a, b) => b - a); if (sc[0] >= 2 && sc[0] > sc[1]) break }
      const res = UR.look(st, c, looks, areas[i]); seen.push(areas[i]); if (res === 'leave') { leftEarly = true; break } }
    if (leftEarly) { UR.leave(st, c); return }
    let pickId
    let specific = c.optIds.filter(o => !(o[0] === 'g' && o.length === 2))
    const isR = o => o.slice(0, 2) === 'r:'
    if (policy.rude === 'never') specific = specific.filter(o => !isR(o))
    const rudeOpt = c.optIds.find(isR)
    if (policy.generic) pickId = c.optIds.find(o => o[0] === 'g' && o.length === 2)
    else if (policy.rude === 'always' && rudeOpt) pickId = rudeOpt
    else {
      const maxS = Math.max(...specific.map(o => support(c, seen, o))), prefR = policy.rude === 'best' || (policy.rude === 'smart' && maxS >= 2)
      const sc = specific.map(o => ({ o, s: support(c, seen, o) + (isR(o) ? (prefR ? 0.02 : -0.02) : 0) + r() * 0.01 }))
      sc.sort((a, b) => b.s - a.s)
      if (sc[0].s < 0.5 && policy.safeIfBlank) pickId = c.optIds.find(o => o[0] === 'g' && o.length === 2)
      else pickId = sc[0].o
    }
    const o = UR.tell(st, c, looks, pickId)
    if (o.rude === 'fury') UR.visit(st, night, c)
  }
}
const policies = {
  look1: { looks: 1 }, look2: { looks: 2 }, look3: { looks: 3 }, look4: { looks: 4 }, look0: { looks: 0 },
  'look2 rude=never': { looks: 2, rude: 'never' }, 'look2 rude=always(blind)': { looks: 2, rude: 'always' }, 'look2 rude=best': { looks: 2, rude: 'best' },
  'look1 rude=best': { looks: 1, rude: 'best' }, 'look3 rude=best': { looks: 3, rude: 'best' }, 'look2 rude=smart(sure only)': { looks: 2, rude: 'smart' },
  'adaptive rude=smart': { looks: 3, adaptive: true, rude: 'smart', rudeMax: 2 },
  adaptive: { looks: 3, adaptive: true }, look2safe: { looks: 2, safeIfBlank: true }, generic: { looks: 0, generic: true }
}
const out = {}
for (const [name, p] of Object.entries(policies)) {
  const hist = [0, 0, 0, 0, 0, 0]; let hits = 0, nights = 0, nine = 0, rumor = 0, tips = 0, fury = 0, thanks = 0, ins = 0, trC = 0, trH = 0, trM = 0
  for (let n = 0; n < N; n++) {
    const night = UR.makeNight(1000 + n * 7919), r = UR.rng(n + 5)
    const st = UR.newState(), b = bot(p, r)
    for (const c of night.customers) { if (st.end !== null) break; b(st, c, night) }
    const e = UR.ending(st) ?? 2
    hist[e]++; hits += st.hits; tips += st.tips; fury += st.fury; thanks += st.thanks; ins += st.insult; trC += st.trCome; trH += st.trHit; trM += st.trMiss; nights++; if (st.hits === UR.NIGHT_N) nine++
  }
  out[name] = { 'avgHits': (hits / nights).toFixed(2), tips: Math.round(tips / nights), 'fury/thanks/insult': [fury, thanks, ins].map(x => (x / nights).toFixed(2)).join('/'), 'legend%': (hist[0] / nights * 100).toFixed(1), 'end%': hist.map(x => (x / nights * 100).toFixed(0)).join('/'), 'trouble come/hit/miss': [trC, trH, trM].map(x => (x / nights).toFixed(2)).join('/') }
}
console.log('ending% = 伝説/評判/剥がれ/検証/見すぎ/宇宙人')
console.table(out)
