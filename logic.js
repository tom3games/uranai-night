// 一晩の組み立てと判定（画面に触らない部分）。node の sim.mjs からも読める
(function () {
  var NIGHT_N = 5, WARN_AT = 3, LEAVE_AT = 4, RUMOR_MAX = 3, RUDE_P = 0.75, HUMAN_PORTRAITS = 16
  function rng(seed) { var a = seed >>> 0; return function () { a += 0x6D2B79F5; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function pick(a, r) { return a[Math.floor(r() * a.length)] }
  // 客の絵の性別（手・首元・足元の手がかりの絵をこれに合わせる）
  var SEX = { p01: 'f', p02: 'm', p03: 'f', p04: 'm', p05: 'f', p06: 'm', p07: 'f', p08: 'm', p09: 'f', p10: 'm', p11: 'f', p12: 'm', p13: 'f', p14: 'm', p15: 'm', p16: 'f', a1: 'f', a2: 'm' }
  function byId(id) { for (var i = 0; i < D.TRUTHS.length; i++) if (D.TRUTHS[i].id === id) return D.TRUTHS[i]; for (var k = 0; k < D.KINDS.length; k++) if (D.KINDS[k].id === id) return D.KINDS[k]; return null }
  var lineOf = function (id) { return byId(id).line }

  // 見る場所を n か所、obj が手がかりを持つ所から free の中で選ぶ
  function place(obj, n, free, r) {
    var cand = shuffle(free.filter(function (a) { return obj.clues[a] }), r).slice(0, n)
    return cand
  }
  function buildCustomer(kind, o, r, ctx) {
    // kind: 'human' | 'non' | 'cosplay'。o: {tid, decoyId, portrait}
    var free = D.AREAS.slice(), clues = {}
    function put(area, c, src, tid) { clues[area] = { g: c[0], t: [c[1], c[2], c[3]], src: src, tid: tid }; free.splice(free.indexOf(area), 1) }
    var ans = o.tid, opts = []
    var truthObj = byId(ans)
    if (kind === 'human') {
      var nT = r() < 0.4 ? 4 : 3, ta = place(truthObj, nT, free, r)
      ta.forEach(function (a) { put(a, truthObj.clues[a], 'truth', ans) })
      var dec = byId(o.decoyId)
      place(dec, r() < 0.5 ? 2 : 1, free, r).forEach(function (a) { put(a, dec.clues[a], 'decoy', dec.id) })
    } else if (kind === 'non') {
      place(truthObj, 4, free, r).forEach(function (a) { put(a, truthObj.clues[a], 'truth', ans) })
      var dh = byId(o.decoyId)
      place(dh, 1, free, r).forEach(function (a) { put(a, dh.clues[a], 'decoy', dh.id) })
    } else {
      place(truthObj, 3, free, r).forEach(function (a) { put(a, truthObj.clues[a], 'truth', ans) })
      var kd = byId(o.decoyId)
      place(kd, 2, free, r).forEach(function (a) { put(a, kd.clues[a], 'decoy', kd.id) })
      if (free.length) put(pick(free, r), D.COSTUME_TAG, 'tag', 'tag')
    }
    // 残りは普通の手がかり
    free.slice().forEach(function (a) { put(a, pick(D.NEUT[a], r), 'neutral', null) })
    return { kind: kind, ans: ans, decoyId: o.decoyId, portrait: o.portrait, clues: clues, optIds: o.optIds }
  }

  // 一晩の客を決める。seed が同じなら同じ夜
  function makeNight(seed) {
    var r = rng(seed)
    var others = shuffle(D.KINDS.slice(1), r).slice(0, 1)
    var nonKinds = [D.KINDS[0]].concat(others)
    var nHuman = NIGHT_N - nonKinds.length - 1
    var truths = shuffle(D.TRUTHS.map(function (t) { return t.id }), r)
    var slots = []
    // 1人目は人間。人外は2人目より後ろ（宇宙人は3人目以降）
    var order = shuffle(nonKinds.map(function (k) { return { k: 'non', id: k.id } }).concat([{ k: 'cosplay' }]), r)
    var pos = []; for (var i = 1; i < NIGHT_N; i++) pos.push(i)
    var posP = shuffle(pos, r)
    var arr = new Array(NIGHT_N).fill(null)
    // 宇宙人を3人目以降に
    var ai = order.findIndex(function (x) { return x.id === 'alien' }); var alien = order.splice(ai, 1)[0]
    var late = pos.filter(function (p) { return p >= 2 }); var ap = pick(late, r); arr[ap] = alien
    var rest = shuffle(pos.filter(function (p) { return p !== ap }), r)
    order.forEach(function (x, i) { arr[rest[i]] = x })
    var ti = 0, pHum = shuffle(Array.apply(null, Array(HUMAN_PORTRAITS)).map(function (_, i) { return i + 1 }), r), pi = 0
    var pAl = shuffle([1, 2], r)
    var humanIds = D.TRUTHS.map(function (t) { return t.id })
    var customers = []
    for (var s = 0; s < NIGHT_N; s++) {
      var x = arr[s] || { k: 'human' }
      var c
      if (x.k === 'human') {
        var tid = truths[ti++]
        var roll = r(), decoyId, optIds
        var others2 = humanIds.filter(function (i) { return i !== tid })
        if (roll < 0.85) decoyId = pick(others2, r); else decoyId = pick(D.KINDS, r).id
        var R
        if (r() < 0.3) { R = pick(D.KINDS.filter(function (k) { return k.id !== decoyId }), r).id } else R = pick(others2.filter(function (i) { return i !== decoyId }), r)
        c = buildCustomer('human', { tid: tid, decoyId: decoyId, portrait: 'p' + ('0' + pHum[pi++]).slice(-2) }, r)
        c.optIds = [tid, decoyId, R]
      } else if (x.k === 'non') {
        var dId = pick(humanIds, r), R2 = r() < 0.2 ? pick(D.KINDS.filter(function (k) { return k.id !== x.id }), r).id : pick(humanIds.filter(function (i) { return i !== dId }), r)
        // 雪女は女の人の絵に化ける
        if (x.id === 'yuki') { for (var fj = pi; fj < pHum.length; fj++) if (SEX['p' + ('0' + pHum[fj]).slice(-2)] === 'f') { var tmp = pHum[pi]; pHum[pi] = pHum[fj]; pHum[fj] = tmp; break } }
        c = buildCustomer('non', { tid: x.id, decoyId: dId, portrait: x.id === 'alien' ? 'a' + pAl[0] : 'p' + ('0' + pHum[pi++]).slice(-2) }, r)
        c.optIds = [x.id, dId, R2]
      } else {
        var tid2 = truths[ti++], kd = pick(D.KINDS.filter(function (k) { return k.id !== 'alien' }), r).id
        var R3 = pick(humanIds.filter(function (i) { return i !== tid2 }), r)
        c = buildCustomer('cosplay', { tid: tid2, decoyId: kd, portrait: 'p' + ('0' + pHum[pi++]).slice(-2) }, r)
        c.optIds = [tid2, kd, R3]
      }
      var g = Math.floor(r() * D.GENERIC.length)
      // デリカシーのない答え（別の乱数で決める。夜の並びは変えない）。人間と仮装の客だけ。外れの選択肢1つと入れ替える
      var rr = rng(seed * 977 + s * 131 + 7); var rudeRoll = rr(), rudeWho = rr(), touch = rr()
      c.touchRoll = touch; c.rudeId = null
      if (c.kind !== 'non' && rudeRoll < RUDE_P) {
        var dTruth = D.TRUTHS.some(function (t) { return t.id === c.decoyId })
        var third = humanIds.filter(function (i) { return i !== c.ans && i !== c.decoyId })[Math.floor(rr() * (humanIds.length - 2))]
        var rid = rudeWho < 0.45 ? c.ans : (rudeWho < 0.65 && dTruth) ? c.decoyId : third
        c.rudeId = 'r:' + rid; c.optIds[2] = c.rudeId
      }
      c.optIds = shuffle(c.optIds.concat(['g' + g]), r)
      c.isAlien = c.ans === 'alien'
      customers.push(c)
    }
    return { seed: seed, customers: customers }
  }

  function newState() { return { i: 0, hits: 0, misses: 0, gen: 0, rumor: 0, tips: 0, history: [], end: null, thanks: 0, fury: 0, insult: 0, trHit: 0, trMiss: 0, trCome: 0 } }
  // 見る。返り値: 'ok' | 'warn' | 'leave'
  function look(st, cust, looks, area) {
    if (looks.indexOf(area) >= 0) return null
    looks.push(area)
    var lv = cust && cust.trouble ? LEAVE_AT - 1 : LEAVE_AT, wn = cust && cust.trouble ? WARN_AT - 1 : WARN_AT
    if (looks.length === lv) { st.rumor++; return 'leave' }
    if (looks.length === wn) { st.rumor++; return 'warn' }
    return 'ok'
  }
  // 占う。optId は選んだ台詞の id。返り値: {res:'hit'|'miss'|'gen1'|'gen2', alienFail}
  function tell(st, cust, looks, optId) {
    var res, rude = null
    if (cust.trouble) return tellTrouble(st, cust, looks, optId)
    if (optId.slice(0, 2) === 'r:') {
      // デリカシーのない答え。当たれば客の機嫌しだい（見すぎた客ほど切れる）。外せば強く怒る
      if (optId.slice(2) === cust.ans) {
        res = 'hit'; st.hits++
        rude = cust.touchRoll < 0.3 + 0.15 * Math.max(0, looks.length - 1) ? 'fury' : 'thanks'
        if (rude === 'fury') { st.fury++; st.rumor++ } else { st.thanks++; st.tips += 5000; st.rumor = Math.max(0, st.rumor - 1) }
      } else { res = 'miss'; st.misses++; rude = 'insult'; st.insult++; st.rumor++; st.tips = Math.max(0, st.tips - 1000) }
      st.i++; st.history.push(res)
      if (looks.length <= 2 && st.rumor > 0) st.rumor = Math.max(0, st.rumor - 0.5)
      if (st.rumor >= RUMOR_MAX) st.end = 4
      return { res: res, rude: rude, alienFail: false, costumeKind: false, tooKind: false }
    }
    if (optId[0] === 'g' && optId.length === 2) { res = st.gen === 0 ? 'gen1' : 'gen2'; st.gen++ ; if (res === 'gen1') { st.tips += 500 } else st.misses++ }
    else if (optId === cust.ans) { res = 'hit'; st.hits++; st.tips += Math.max(1500, 3000 - 500 * Math.max(0, looks.length - 1)) }
    else { res = 'miss'; st.misses++ }
    var out = { res: res, alienFail: cust.isAlien && res !== 'hit', costumeKind: cust.kind === 'cosplay' && optId === cust.decoyId, tooKind: res === 'miss' && optId !== cust.ans && !!byId(optId) && byId(optId).kind }
    if (looks.length <= 2 && st.rumor > 0) st.rumor = Math.max(0, st.rumor - 0.5)
    st.i++
    st.history.push(res)
    if (out.alienFail) st.end = 5
    else if (st.rumor >= RUMOR_MAX) st.end = 4
    return out
  }
  // 口コミで来た厄介な客。当てると評判が大きく戻る（悪評-2・お代4000）。外す・誰にでも言える事を言うと悪評+1
  function tellTrouble(st, cust, looks, optId) {
    var res, isR = optId.slice(0, 2) === 'r:', id = isR ? optId.slice(2) : optId
    if (id === cust.ans) {
      res = 'hit'; st.hits++; st.trHit++; st.tips += 4000; st.rumor = Math.max(0, st.rumor - 2)
    } else { res = 'miss'; st.misses++; st.trMiss++; st.rumor++; if (isR) st.tips = Math.max(0, st.tips - 1000) }
    st.i++; st.history.push(res)
    if (st.rumor >= RUMOR_MAX) st.end = 4
    return { res: res, rude: null, trouble: cust.trouble, alienFail: cust.isAlien && res !== 'hit', costumeKind: false, tooKind: false }
  }
  // 図星で切れた客の口コミ。同じ夜の後の客のひとりが、その悪評で来た厄介な客になる。悪評が多いほど来やすい。後の客がいなければ来ない
  var TROUBLE_TYPES = ['friend', 'tester', 'dare', 'disguise']
  function visit(st, night, from) {
    var cs = night.customers, j = -1
    for (var i = st.i; i < cs.length; i++) if (cs[i].kind !== 'non' && !cs[i].trouble) { j = i; break }
    if (j < 0) return -1
    var r = rng(night.seed * 53 + st.i * 17 + 3)
    if (r() >= Math.min(1, 0.55 + 0.3 * st.rumor)) return -1
    var type = TROUBLE_TYPES[Math.floor(r() * TROUBLE_TYPES.length)]
    cs[j].trouble = type; st.trCome++
    if (type === 'disguise') { cs[j].realPortrait = cs[j].portrait; cs[j].portrait = from.portrait }
    return j
  }
  function leave(st, cust) { st.misses++; st.i++; st.history.push('leave'); if (cust.isAlien) { /* 逃げられただけ */ } if (st.rumor >= RUMOR_MAX) st.end = 4 }
  // 終わり方（0〜5）。進行中は null
  function ending(st) {
    if (st.end !== null) return st.end
    if (st.i < NIGHT_N) return null
    if (st.hits === NIGHT_N) return 0
    if (st.hits >= NIGHT_N - 1) return 1
    if (st.gen >= 3) return 3
    return 2
  }
  var UR = { visit: visit, TROUBLE_TYPES: TROUBLE_TYPES, SEX: SEX, rng: rng, shuffle: shuffle, byId: byId, lineOf: lineOf, makeNight: makeNight, newState: newState, look: look, tell: tell, leave: leave, ending: ending, NIGHT_N: NIGHT_N, WARN_AT: WARN_AT, LEAVE_AT: LEAVE_AT, RUMOR_MAX: RUMOR_MAX }
  if (typeof window !== 'undefined') window.UR = UR
  if (typeof module !== 'undefined') module.exports = UR
})()
