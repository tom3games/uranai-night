// 一晩だけ占い師。画面と流れ。判定は logic.js
(function () {
  var $ = function (s) { return document.querySelector(s) }
  var IDX = { ja: 0, en: 1, ko: 2 }
  var URLG = 'https://tom3games.com/play/uranai-night/'
  var q = new URLSearchParams(location.search)
  var lang = q.get('lang') || (function () { try { return localStorage.getItem('ur_lang') } catch (e) { return null } })() || (/^ko/i.test(navigator.language) ? 'ko' : /^ja/i.test(navigator.language) ? 'ja' : 'en')
  if (!IDX.hasOwnProperty(lang)) lang = 'en'
  var T = function (x) { return Array.isArray(x) ? x[IDX[lang]] : x[lang] }
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k] }) }
  var UI = function (k, o) { var s = T(D.UI[k]); return o ? fmt(s, o) : s }
  var api = window.ur = { fast: false, st: null, night: null, cur: null, looks: [], phase: 'title', lang: function () { return lang } }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, api.fast ? 15 : ms) }) }

  // ---- 小さな絵 ----
  var G = {
    eye: '<path d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7S5 17 2 12z"/><circle cx="12" cy="12" r="3.2"/>',
    ring: '<ellipse cx="12" cy="14" rx="6" ry="5.5"/><path d="M8.5 9.5 12 5l3.5 4.5"/>',
    chain: '<path d="M4 6c0 9 4 13 8 13s8-4 8-13"/><circle cx="12" cy="19" r="2"/>',
    charm: '<path d="M12 3v4M8 7h8l1 12H7z"/><path d="M10 12h4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
    id: '<path d="M8 2l2 6M16 2l-2 6"/><rect x="6" y="8" width="12" height="13" rx="1.5"/><circle cx="12" cy="13" r="2"/><path d="M9 18h6"/>',
    shoe: '<path d="M3 17c0-4 2-6 4-7l3 3 5 1c3 1 5 2 5 5v1H3z"/><path d="M3 20h18"/>',
    paper: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
    box: '<path d="M3 8l9-4 9 4v10l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v10"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4M15 12v3"/>',
    map: '<path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    hand: '<path d="M7 12V5a1.5 1.5 0 013 0v6V3.5a1.5 1.5 0 013 0V11V5a1.5 1.5 0 013 0v9c0 4-3 7-6 7s-6-3-7-6l-1-3a1.5 1.5 0 012.5-1z"/>',
    pill: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M12 8.5l3 4"/>',
    brush: '<path d="M20 3l1 1-9 9-2-2z"/><path d="M10 12c-3 0-4 2-4 4s-1 4-3 5c4 1 9 0 9-5z"/>',
    book: '<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6"/><path d="M20 4v14h-6"/>',
    pen: '<path d="M4 20l1-5L17 3l4 4L9 19z"/><path d="M14 6l4 4"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5h5"/>',
    gift: '<rect x="4" y="9" width="16" height="12" rx="1"/><path d="M3 9h18v-3H3zM12 6v15M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"/>',
    ear: '<path d="M8 20c-2-2-2-5 0-7 1-1 1-3 1-4a4 4 0 118 0c0 3-2 4-3 6s-3 4-6 5z"/>',
    tail: '<path d="M4 20c3-1 4-4 5-7s4-4 6-7c2 3 1 6-1 9-2 3-6 5-10 5z"/>',
    leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19L15 9"/>',
    drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/>',
    snow: '<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/>',
    tag: '<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/>',
    plug: '<path d="M8 3v5M16 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v4"/>',
    star: '<circle cx="12" cy="12" r="8"/><path d="M4 11c5 2 11 2 16 0"/>',
    bag: '<path d="M5 8h14l1 13H4z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    faint: '<path d="M6 21v-9a6 6 0 0112 0v9l-3-2-3 2-3-2z" stroke-dasharray="2 2"/><circle cx="10" cy="11" r="1"/><circle cx="14" cy="11" r="1"/>',
    scythe: '<path d="M5 21L17 4M17 4c-5-2-10 0-12 5 4-2 8-2 12-1z"/>',
    mouth: '<path d="M4 12c3 4 13 4 16 0-3-2-13-2-16 0z"/>',
    dish: '<ellipse cx="12" cy="8" rx="8" ry="3"/><path d="M5 9c0 6 3 10 7 10s7-4 7-10"/>',
    cucumber: '<path d="M5 19L19 5c1 2 0 4-1 5L9 19c-1 1-3 1-4 0z"/>',
    tofu: '<path d="M3 10l9-5 9 5-9 6z"/><path d="M3 10v4l9 6 9-6v-4"/>',
    scarf: '<path d="M4 6h16v5H4zM6 11l-1 10h4l1-10"/>',
    screw: '<circle cx="12" cy="12" r="8"/><path d="M8 8l8 8M12 4v16" stroke-dasharray="3 2"/>',
    hair: '<path d="M6 20c2-4 3-8 3-16M12 20c1-6 2-10 2-16M18 20c-1-5-1-9 0-14"/>',
    paw: '<circle cx="7" cy="10" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="17" cy="10" r="2"/><path d="M7 17c1-4 9-4 10 0 0 3-3 3-5 3s-5 0-5-3z"/>',
    shell: '<path d="M4 18c0-8 4-13 8-13s8 5 8 13z"/><path d="M12 5v13M8 8l-2 10M16 8l2 10"/>',
    neckx: '<path d="M8 3v8c0 3-3 4-3 8M16 3v8c0 3 3 4 3 8"/><path d="M10 14l4 4M14 14l-4 4"/>',
    rate: '<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M8 10h8M8 14h5"/>',
    mark: '<path d="M7 20c-2-6 0-12 4-14s7 2 6 8-6 9-10 6z"/>',
    head: '<path d="M5 14a7 7 0 0114 0"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/>',
    tie: '<path d="M9 3h6l-1 5 2 12-4 2-4-2 2-12z"/>',
    tape: '<rect x="3" y="12" width="18" height="6" rx="1"/><path d="M6 12v6M10 12v6M14 12v6M18 12v6"/>',
    tan: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    sand: '<path d="M3 19c3-3 6-3 9 0s6 3 9 0M5 14c2-2 4-2 7 0s5 2 7 0"/>',
    band: '<ellipse cx="12" cy="12" rx="8" ry="4"/><ellipse cx="12" cy="14" rx="8" ry="4"/>',
    nail: '<path d="M8 21V10a4 4 0 018 0v11"/><path d="M10 10c0-2 4-2 4 0"/>',
    patch: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    gum: '<rect x="4" y="8" width="16" height="9" rx="2"/><path d="M8 8v9M12 8v9M16 8v9"/>',
    scent: '<rect x="7" y="10" width="10" height="11" rx="2"/><path d="M10 10V6h4v4M12 3v3"/>',
    incense: '<path d="M12 21V8M10 21h4M12 8c-2-2 2-3 0-6"/>',
    cable: '<path d="M3 15h5v-4h4v4h9"/><path d="M8 11V8M12 11V8"/>',
    port: '<rect x="5" y="9" width="14" height="6" rx="3"/><path d="M9 12h6"/>',
    ice: '<path d="M12 3l7 5v8l-7 5-7-5V8z"/><path d="M12 3v18M5 8l14 8M19 8L5 16"/>',
    frost: '<path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9"/><circle cx="12" cy="12" r="2"/>',
    breath: '<path d="M3 9c4-3 6 3 10 0s6 0 8-1M3 15c4-3 6 3 10 0s6 0 8-1"/>',
    water: '<path d="M3 15c3-3 6 3 9 0s6-3 9 0M3 19c3-3 6 3 9 0s6-3 9 0"/>'
  }
  var gl = function (id, sz, col) { return '<svg viewBox="0 0 24 24" width="' + (sz || 24) + '" height="' + (sz || 24) + '" fill="none" stroke="' + (col || '#e8c26a') + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (G[id] || G.eye) + '</svg>' }
  var AREA_G = { face: 'eye', hand: 'hand', neck: 'chain', foot: 'shoe', bag: 'bag', phone: 'phone' }

  // ---- 保存 ----
  var save = (function () {
    var d = { ends: 0, plays: 0, seen: 0, best: 0 }
    try { var s = JSON.parse(localStorage.getItem('ur_v1') || 'null'); if (s) d = Object.assign(d, s) } catch (e) {}
    return { d: d, w: function () { try { localStorage.setItem('ur_v1', JSON.stringify(d)) } catch (e) {} } }
  })()

  // ---- 看板 ----
  var PEEL = [2, 0, 1, 3]
  function signHTML(misses) {
    var tk = D.SIGN[lang], off = PEEL.slice(0, Math.min(4, misses))
    return tk.map(function (t, i) { return '<span class="' + (off.indexOf(i) >= 0 ? 'off' : '') + '">' + t + '</span>' }).join(lang === 'en' ? '&nbsp;' : '')
  }
  function setSign(el, misses) { el.innerHTML = signHTML(misses) }
  var BASE = 99 - UR.NIGHT_N // 一晩全部当てると 99発99中（結果は百発九十九中）
  function total() { var st = api.st; return st ? { n: BASE + st.i, h: BASE + st.hits } : { n: BASE, h: BASE } }
  function totalTxt() { var t = total(); return UI('total', t) }

  // ---- 画面切替 ----
  function show(v) {
    ['Title', 'Play', 'End'].forEach(function (n) { $('#v' + n).hidden = n.toLowerCase() !== v })
    document.body.dataset.v = v; api.phase = v
  }
  function applyLang() {
    document.documentElement.lang = lang
    $('#langCur').textContent = lang === 'ko' ? '한국' : lang.toUpperCase()
    var lt = $('#loadTxt'); if (lt) lt.textContent = UI('loading') // 読み込み表示は起動後に消える
    $('#tTitle').textContent = UI('title'); $('#tSub').textContent = UI('sub')
    $('#bStart').textContent = UI('start'); $('#bHow').textContent = UI('how')
    $('#bAgain').textContent = UI('again'); $('#bTell').textContent = UI('tell')
    $('#bZukan').textContent = UI('zukan', { k: countBits(save.d.ends) })
    setSign($('#tSign'), 0); $('#tTotal').textContent = UI('total', { n: 90, h: 90 })
    $('#langMenu').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.l === lang)) })
    if (api.phase === 'play') { renderAreas(); renderCards(); renderOpts(); $('#pTotal').textContent = totalTxt(); setSign($('#pSign'), api.st.misses) }
    if (api.phase === 'end') renderEnd(true)
    if (!$('#modal').hidden && api.modal) api.modal()
  }
  function countBits(m) { var c = 0; for (var i = 0; i < 6; i++) if (m & (1 << i)) c++; return c }
  function setLang(l) { lang = l; try { localStorage.setItem('ur_lang', l) } catch (e) {} applyLang() }

  // ---- 音 ----
  function sfx(n, o) { try { Snd.play(n, o) } catch (e) {} }
  var SNDDEF = { whoosh: ['snd/whoosh.mp3'], puff: ['snd/puff.mp3'], thud: ['snd/thud.mp3'], boom: ['snd/boom.mp3'], ding: ['snd/ding1.mp3', 'snd/ding3.mp3'], glass: ['snd/glass1.mp3', 'snd/glass2.mp3'], door: ['snd/door.mp3'], doorclose: ['snd/doorclose.mp3'], paper: ['snd/paper.mp3'], slam: ['snd/slam.mp3'], coin: ['snd/coin.mp3'], bell: ['snd/bell.mp3'], tick: ['snd/tick.mp3'] }

  // ---- 遊ぶ ----
  function newGame() {
    var seed = q.get('seed') ? +q.get('seed') : Math.floor(Math.random() * 1e9)
    api.night = UR.makeNight(seed); api.st = UR.newState(); api.seed = seed
    save.d.plays++; save.w()
    $('#dots').innerHTML = api.night.customers.map(function () { return '<i></i>' }).join('')
    show('play'); renderPlayTop()
    try { Snd.init(); Snd.loop('amb', 'snd/amb.mp3', 0.16); Snd.loop('bgm', 'snd/bgm.mp3', 0.42) } catch (e) {}
    nextCustomer()
  }
  function renderPlayTop() {
    var st = api.st
    setSign($('#pSign'), st.misses); $('#pTotal').textContent = totalTxt()
    var d = $('#dots').children
    for (var i = 0; i < d.length; i++) {
      var h = st.history[i]
      d[i].className = h ? (h === 'hit' || h === 'gen1' ? 'hit' : 'miss') : (i === st.i ? 'now' : '')
    }
  }
  // 変装の目の高さ（客の絵ごと・箱の高さに対する%）
  var DISG_Y = {}
  async function nextCustomer() {
    var st = api.st
    var c = api.night.customers[st.i]; api.cur = c; api.looks = []; api.shown = {}
    var box = $('#custBox'), img = $('#cust')
    box.className = 'in0'; img.className = ''; $('#glyphOver').style.opacity = 0; hideBubble(); clearReact()
    img.src = 'img/' + c.portrait + '.webp'; hideZoom(); preloadClues(c)
    renderAreas(); renderCards(); renderPips(); renderPlayTop(); closeOpts()
    $('#bTell').disabled = true
    await wait(260); sfx('door', { vol: 0.5 })
    box.className = ''
    var dg = $('#disg'); dg.setAttribute('class', c.trouble === 'disguise' ? 'on' : ''); dg.style.top = ((DISG_Y[c.portrait] || 28) - 7) + '%'
    if (c.trouble) box.classList.add('troub')
    await wait(500)
    api.phase = 'look'; $('#bTell').disabled = false
    renderAreas()
    // 座った客の一言（正体や「いま」をにおわせるだけ）。口コミで来た厄介な客は、来た理由がこの一言で分かる
    if (c.trouble) { sfx('tick', { vol: 0.8 }); say(T(D.TROUBLE[c.trouble].hi), 4200) }
    else { var hi = D.HI[c.ans]; if (hi && !api.looks.length) say(T(hi), 3200) }
  }
  function renderPips() {
    var n = api.looks.length, h = ''
    for (var i = 0; i < 4; i++) h += '<svg viewBox="0 0 24 24" class="' + (i < n ? 'on' : '') + '"><path d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7S5 17 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
    $('#pips').innerHTML = h
  }
  function renderAreas() {
    var h = ''
    D.AREAS.forEach(function (a) {
      var done = api.looks.indexOf(a) >= 0
      h += '<button data-a="' + a + '" class="' + (done ? 'done' : '') + '"' + (done || api.phase !== 'look' ? ' disabled' : '') + ' aria-label="' + T(D.AREA_NAME[a]) + '">' + gl(AREA_G[a], 24) + '<span>' + T(D.AREA_NAME[a]) + '</span></button>'
    })
    $('#areas').innerHTML = h
    $('#areas').querySelectorAll('button').forEach(function (b) { b.onclick = function () { doLook(b.dataset.a) } })
  }
  function renderCards() {
    var c = api.cur, h = ''
    if (!c) { $('#cards').innerHTML = ''; return }
    api.looks.forEach(function (a) {
      var k = c.clues[a]
      h += '<div class="card' + (c.trouble ? ' vague' : '') + '" data-a="' + a + '">' + gl(k.g, 24) + '<div><b>' + T(D.AREA_NAME[a]) + '</b>' + T(k.t) + '</div></div>'
    })
    if (!api.looks.length && api.st.i === 0) h = '<div id="guide">' + UI('lookFirst') + '</div>'
    $('#cards').innerHTML = h
    $('#cards').querySelectorAll('.card[data-a]').forEach(function (el) { el.onclick = function () { if (api.phase === 'look') showZoom(el.dataset.a) } })
  }
  // 見た場所の絵を真ん中に大きく出す。顔はその客本人の絵を拡大、ほかは手がかりの絵
  var zoomTimer = 0
  // 手・首元・足元は、その客の服のまま描いた絵（img/clue/p/c002_p11.webp）
  function clueSrc(a, k) { if (a === 'face') return 'img/' + api.cur.portrait + '.webp'; var id = window.CLUEIMG && CLUEIMG[k.t[0]]; if (!id) return ''; if (a === 'hand' || a === 'neck' || a === 'foot' || k.src === 'tag') return 'img/clue/p/' + id + '_' + api.cur.portrait + '.webp'; return 'img/clue/' + id + '.webp' }
  function showZoom(a) {
    var c = api.cur, k = c && c.clues[a]; if (!k) return
    var src = clueSrc(a, k), z = $('#zoom'); if (!src) return
    z.style.backgroundImage = 'url(' + src + ')'; z.className = a === 'face' ? 'face' : ''
    z.querySelector('p').textContent = c.trouble ? '' : T(k.t); z.setAttribute('aria-label', c.trouble ? '' : T(k.t))
    void z.offsetWidth; z.classList.add('on')
    clearTimeout(zoomTimer); zoomTimer = setTimeout(hideZoom, api.fast ? 20 : c.trouble ? 1500 : 2200)
  }
  function hideZoom() { clearTimeout(zoomTimer); $('#zoom').classList.remove('on') }
  function preloadClues(c) { D.AREAS.forEach(function (a) { var k = c.clues[a]; if (k && a !== 'face') { var s = clueSrc(a, k); if (s) (new Image()).src = s } }) }
  var bubTimer = 0
  function say(txt, ms) {
    $('#bubTxt').textContent = txt; $('#bubble').classList.add('show')
    clearTimeout(bubTimer); if (ms) bubTimer = setTimeout(hideBubble, api.fast ? 40 : ms)
  }
  function hideBubble() { $('#bubble').classList.remove('show') }
  function doLook(a) {
    if (api.phase !== 'look') return
    var st = api.st, c = api.cur
    var r = UR.look(st, c, api.looks, a)
    if (r === null) return
    sfx('ding', { vol: 0.45 })
    renderAreas(); renderCards(); renderPips(); showZoom(a)
    if (r === 'warn') { say(T(D.SAY.warn[0]), 1800); sfx('tick', { vol: 0.8 }) }
    if (r === 'leave') customerLeaves()
    if (st.end !== null && r !== 'leave') { /* 通報は返事のあとに */ }
  }
  async function customerLeaves() {
    api.phase = 'react'; closeOpts()
    var st = api.st, c = api.cur
    var mad = Math.random() < 0.5
    if (c.trouble) mad = true
    say(T(c.trouble ? D.TROUBLE.leave : mad ? D.SAY.leaveAngry[0] : D.SAY.leave[0]), c.trouble ? 2200 : 1600); $('#cust').className = mad ? 'angry' : 'miss'; sfx('slam', { vol: mad ? 0.8 : 0.5 })
    UR.leave(st, c)
    renderPlayTop(); setSign($('#pSign'), st.misses)
    await wait(c.trouble ? 2300 : 1700); await afterCustomer(c.trouble)
  }
  function openOpts() {
    if (api.phase !== 'look') return
    api.phase = 'choose'; hideZoom(); renderOpts(); $('#opts').classList.add('show'); sfx('glass', { vol: 0.5 })
  }
  function closeOpts() { $('#opts').classList.remove('show') }
  function optText(id) {
    if (id[0] === 'g' && id.length === 2) return D.GENERIC[+id[1]]
    if (id.slice(0, 2) === 'r:') return D.RUDE[id.slice(2)]
    return UR.lineOf(id)
  }
  function renderOpts() {
    var c = api.cur; if (!c) return
    var h = c.optIds.map(function (id) { return '<button class="oBtn' + (id[0] === 'r' ? ' rude' : '') + '" data-o="' + id + '">' + T(optText(id)) + '</button>' }).join('')
    $('#opts').innerHTML = h + '<button class="oBack">' + UI('look') + '</button>'
    $('#opts').querySelectorAll('.oBtn').forEach(function (b) { b.onclick = function () { choose(b.dataset.o) } })
    $('#opts .oBack').onclick = function () { if (api.phase === 'choose') { api.phase = 'look'; closeOpts(); renderAreas() } }
  }
  // ---- 当てた瞬間の動き ----
  var REACT = { t1: 'cry', t2: 'bow', t3: 'back', t4: 'slump', t5: 'jump', t6: 'pray', t7: 'leap', t8: 'faint', t9: 'run' }
  function rfx(cls, n, f) {
    var box = $('#rfx'); if (!box) return
    for (var i = 0; i < n; i++) { var e = document.createElement('i'); e.className = cls; var o = f(i); e.style.left = o.x + '%'; e.style.top = o.y + '%'; if (o.dx != null) e.style.setProperty('--dx', o.dx + '%'); if (o.dy != null) e.style.setProperty('--dy', o.dy + '%'); if (o.d) e.style.animationDelay = o.d + 's'; if (o.txt) e.textContent = o.txt; box.appendChild(e) }
  }
  function react(kind) {
    var box = $('#custBox'), F = api.fast ? 0.02 : 1
    box.classList.add('x-' + kind)
    if (kind === 'cry') { rfx('tear', 14, function (i) { return { x: i % 2 ? 56 : 41, y: 30, dx: (i % 2 ? 1 : -1) * (10 + (i * 7) % 18), d: (i >> 1) * 0.16 * F } }); sfx('slam', { vol: 0.15, rate: 1.8 }) }
    if (kind === 'jump') { rfx('spark', 10, function (i) { var a = i / 10 * 6.28; return { x: 46, y: 22, dx: Math.cos(a) * 160, dy: Math.sin(a) * 160, d: (i % 3) * 0.12 * F } }); sfx('ding', { vol: 0.5 }) }
    if (kind === 'pray') { sfx('bell', { vol: 0.3, rate: 1.5 }) }
    if (kind === 'leap') { sfx('whoosh', { vol: 0.5, rate: 1.4 }); setTimeout(function () { sfx('thud', { vol: 0.6 }) }, 560 * F) }
    if (kind === 'faint') { setTimeout(function () { sfx('thud', { vol: 0.9 }); sfx('boom', { vol: 0.5 }); $('#vPlay').classList.add('quake'); setTimeout(function () { $('#vPlay').classList.remove('quake') }, 400) }, 1350 * F); rfx('zz', 3, function (i) { return { x: 30 + i * 6, y: 60 - i * 6, txt: '…', d: (1.5 + i * 0.25) * F } }) }
    if (kind === 'run') { setTimeout(function () { sfx('whoosh', { vol: 0.8 }); rfx('dust', 5, function (i) { return { x: 30 + i * 6, y: 80, dx: -60 - i * 20, d: i * 0.05 } }) }, 480 * F); setTimeout(function () { sfx('door', { vol: 0.6, rate: 1.3 }) }, 1100 * F) }
    if (kind === 'slump') { setTimeout(function () { sfx('thud', { vol: 0.5, rate: 0.8 }) }, 450 * F) }
    if (kind === 'back') { sfx('slam', { vol: 0.2, rate: 2 }) }
    if (kind === 'bow') { setTimeout(function () { sfx('thud', { vol: 0.25, rate: 1.6 }) }, 220 * F) }
    if (kind === 'furious') {
      var Fq = api.fast ? 5 : 1
      rfx('redflash', 1, function () { return { x: 0, y: 0 } })
      rfx('steam', 6, function (i) { return { x: 36 + i * 5, y: 14, dx: (i % 2 ? 1 : -1) * (8 + i * 4), d: (i % 3) * 0.12 * Fq } })
      rfx('bang', 1, function () { return { x: 62, y: 8, txt: '!!' } })
      sfx('slam', { vol: 0.9, rate: 0.7 }); setTimeout(function () { sfx('slam', { vol: 0.9, rate: 0.8 }) }, 300 * Fq); setTimeout(function () { sfx('slam', { vol: 0.9, rate: 0.9 }) }, 600 * Fq)
      var vp = $('#vPlay'); vp.classList.add('quake'); setTimeout(function () { vp.classList.remove('quake'); void vp.offsetWidth; vp.classList.add('quake'); setTimeout(function () { vp.classList.remove('quake') }, 450) }, 500 * Fq)
      setTimeout(function () { sfx('whoosh', { vol: 0.8, rate: 1.2 }); rfx('dust', 5, function (i) { return { x: 30 + i * 6, y: 80, dx: -60 - i * 20, d: i * 0.05 } }) }, 1700 * Fq)
    }
    if (kind === 'poof') { sfx('puff', { vol: 0.9 }); sfx('boom', { vol: 0.45 }); rfx('flash', 1, function () { return { x: 0, y: 0 } }); rfx('smoke', 9, function (i) { var a = i / 9 * 6.28; return { x: 35, y: 30, dx: Math.cos(a) * 90, dy: Math.sin(a) * 70 - 20, d: (i % 3) * 0.05 } }) }
  }
  api.react = react
  function clearReact() { var b = $('#rfx'); if (b) b.innerHTML = '' }

  async function choose(id) {
    if (api.phase !== 'choose') return
    api.phase = 'react'; closeOpts()
    var st = api.st, c = api.cur
    var out = UR.tell(st, c, api.looks, id)
    var img = $('#cust')
    await wait(300)
    if (out.trouble) {
      var TT = D.TROUBLE[out.trouble]
      if (out.res === 'hit') {
        img.className = 'hit'; if (REACT[c.ans]) react(REACT[c.ans]); react('jump'); say(T(TT.hit), 3000); sfx('bell', { vol: 0.8 }); sfx('coin', { vol: 0.7 })
        var dgo = $('#disg'); if (dgo.classList.contains('on')) dgo.classList.add('off')
        rfx('spark', 8, function (i) { var a = i / 8 * 6.28; return { x: 46, y: 22, dx: Math.cos(a) * 190, dy: Math.sin(a) * 190, d: (i % 3) * 0.1 } })
      } else {
        img.className = 'angry'; say(T(TT.miss), 2600); sfx('slam', { vol: 0.8 }); setTimeout(function () { sfx('slam', { vol: 0.6 }) }, api.fast ? 5 : 260)
        $('#vPlay').classList.add('quake'); setTimeout(function () { $('#vPlay').classList.remove('quake') }, 500); out.angry = true
      }
    } else if (out.rude === 'fury' || out.rude === 'insult') {
      // デリカシーのない答えで切れる客（図星でも、外れでも）。顔が真っ赤になって立ち上がり、机を叩き、捨て台詞を残して走って出ていく
      img.className = 'fury'; react('furious')
      say(T(out.rude === 'fury' ? D.FURY[c.ans] : pickOf(D.INSULT)), 3000)
      out.angry = true; api.furyN = (api.furyN || 0) + 1
      if (out.rude === 'fury') UR.visit(st, api.night, c)
    } else if (out.rude === 'thanks') {
      img.className = 'hit'; react('cry'); react('jump'); say(T(pickOf(D.THANKS)), 3000); sfx('bell', { vol: 0.7 }); sfx('coin', { vol: 0.6 })
    } else if (out.res === 'hit') {
      var kind = c.kind === 'non' ? c.ans : null
      if (kind) {
        var cls = { alien: 'rv-alien', kappa: 'rv-kappa', tanuki: 'rv-tanuki', kitsune: 'rv-kitsune', ghost: 'rv-ghost', yuki: 'rv-yuki', rokuro: 'rv-rokuro', robot: 'rv-robot', shini: 'rv-shini' }[kind]
        react('poof'); await wait(api.fast ? 5 : 220); img.className = cls
        var kk = UR.byId(kind); var gv = $('#glyphOver'); gv.innerHTML = gl(kk.clues.face[0] === 'eye' ? (kk.clues.hand[0] === 'hand' ? kk.clues.neck[0] : kk.clues.hand[0]) : kk.clues.face[0], 80, '#fff'); gv.style.color = '#fff'; gv.style.opacity = 1
        api.rvN = (api.rvN || 0) + 1; say(T(kk.rv[(api.night.seed + api.rvN) % kk.rv.length]), 3000)
      } else { img.className = 'hit'; if (REACT[c.ans]) react(REACT[c.ans]); var ht = D.HIT[c.ans]; say(T(ht && Math.random() < 0.75 ? ht : pickOf(D.SAY.hit)), 2600) }
      sfx('bell', { vol: 0.7 }); sfx('coin', { vol: 0.5 })
    } else if (out.res === 'gen1') {
      say(T(D.SAY.generic1[0]), 1700); sfx('coin', { vol: 0.3 })
    } else if (out.res === 'gen2') {
      img.className = 'miss'; say(T(D.SAY.generic2[0]), 1900); sfx('slam', { vol: 0.5 })
    } else if (c.isAlien) {
      react('poof'); img.className = 'rv-alien'; say(T(D.SAY.alien[0]), 2400); sfx('glass', { vol: 0.7 })
    } else if (out.costumeKind) {
      img.className = 'miss'; say(T(D.SAY.costume[0]), 2000); sfx('slam', { vol: 0.5 })
    } else if (c.kind === 'human' && UR.byId(id) && UR.byId(id).kind) {
      img.className = 'miss'; say(T(D.SAY.human[0]), 2000); sfx('slam', { vol: 0.5 })
    } else if (c.kind === 'non' && UR.byId(id) && !UR.byId(id).kind) {
      img.className = 'miss'; say(T(D.SAY.nonHuman[0]), 2200); sfx('slam', { vol: 0.5 })
    } else if (Math.random() < 0.45) {
      // 怒って帰る
      img.className = 'angry'; say(T(pickOf(D.SAY.angry)), 2300); sfx('slam', { vol: 0.8 }); setTimeout(function () { sfx('slam', { vol: 0.6 }) }, api.fast ? 5 : 260)
      $('#vPlay').classList.add('quake'); setTimeout(function () { $('#vPlay').classList.remove('quake') }, 500)
      out.angry = true
    } else {
      img.className = 'miss'; say(T(pickOf(D.SAY.miss)), 1800); sfx('slam', { vol: 0.5 })
    }
    renderPlayTop(); setSign($('#pSign'), st.misses); $('#pTotal').textContent = totalTxt()
    if (out.res === 'miss' || out.res === 'gen2') { var sg = $('#pSign'); sg.style.transform = 'rotate(-4deg)'; setTimeout(function () { sg.style.transform = '' }, 400) }
    await wait(out.trouble ? 3300 : out.rude ? 3300 : out.res === 'hit' && c.kind === 'non' ? 3200 : 2300)
    await afterCustomer(out.angry)
  }
  var rr = 0; function pickOf(a) { rr = (rr + 1) % a.length; return a[(api.night.seed + api.st.i + rr) % a.length] }
  async function afterCustomer(angry) {
    hideBubble()
    var st = api.st, e = UR.ending(st)
    var bx = $('#custBox'), keep = (bx.className.match(/x-\w+/g) || []).join(' '), ran = /x-run/.test(keep)
    bx.className = (angry ? 'storm' : 'out') + ' ' + keep; if (!ran) sfx(angry ? 'doorclose' : 'door', { vol: angry ? 0.9 : 0.4 })
    await wait(450)
    if (e !== null) return finish(e)
    nextCustomer()
  }

  // ---- 終わり ----
  var endCtx = null
  async function finish(e) {
    var st = api.st
    save.d.ends |= (1 << e); if (st.hits > save.d.best) save.d.best = st.hits; save.w()
    endCtx = { e: e, rude: { thanks: st.thanks, fury: st.fury, insult: st.insult }, tr: { hit: st.trHit, miss: st.trMiss, come: st.trCome }, hits: st.hits, n: BASE + st.i, h: BASE + st.hits, misses: st.misses, tips: st.tips, portraits: api.night.customers.map(function (c) { return c.portrait }), last: api.cur }
    try { Snd.loop('amb', null) } catch (x) {}
    show('end'); renderEnd(false)
  }
  // 見すぎでなく、客を怒らせすぎて評判が落ちた終わり方は言葉を変える
  function endObj(cx) { return cx.e === 4 && cx.rude && cx.rude.fury >= 2 ? D.ENDING4B : D.ENDING[cx.e] }
  function endCard(e, cx) {
    var el = $('#endCard'); var ND = D.ENDING
    var p = cx.last ? cx.last.portrait : 'p01'
    var anyP = cx.portraits[Math.min(cx.portraits.length - 1, 2)]
    if (e === 1) {
      el.innerHTML = '<div class="ec"><div class="mag"><div class="mh">' + ({ ja: '街のうわさ', en: 'LOCAL GOSSIP', ko: '동네 소문' }[lang]) + '</div><img src="img/' + anyP + '.webp" alt=""><h2>' + T(ND[1].h) + '</h2><div class="bars"><i></i><i style="width:92%"></i><i style="width:80%"></i><i style="width:96%"></i></div></div></div>'
    } else if (e === 2) {
      el.innerHTML = '<div class="ec peelc"><div class="sign" id="peelSign"></div></div>'
      var s = $('#peelSign'); setSign(s, Math.min(cx.misses, 3))
      var left = [0, 1, 2, 3].filter(function (i) { return PEEL.slice(0, Math.min(cx.misses, 3)).indexOf(i) < 0 })
      setTimeout(function () { PEEL.slice(Math.min(cx.misses, 3)).forEach(function (idx, k) { setTimeout(function () { s.children[idx] && s.children[idx].classList.add('off') }, api.fast ? 10 : 700 * (k + 1)) }) }, api.fast ? 10 : 600)
    } else if (e === 3) {
      el.innerHTML = '<div class="ec"><div class="thumb"><img src="img/' + anyP + '.webp" alt=""><h2>' + T(ND[3].h) + '</h2><svg class="arrow" viewBox="0 0 80 60"><path d="M4 40C20 10 50 10 70 30M70 30l-14-2M70 30l-6 13" stroke="#e8181f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="len">12:48</span></div></div>'
    } else if (e === 4) {
      el.innerHTML = '<div class="news"><div class="flash"></div><img src="img/' + 'p02' + '.webp" alt=""><div class="band"><small>NEWS</small>' + T(endObj(cx).h) + '</div></div>'
    } else if (e === 5) {
      el.innerHTML = '<div class="alienc"><div class="bub">' + T(D.SAY.alien[0]) + '</div><img src="img/' + (cx.last && cx.last.isAlien ? cx.last.portrait : 'a1') + '.webp" alt=""></div>'
    }
  }
  var cineTimers = []
  function cine(cx) {
    var el = $('#endCard'); var P = cx.portraits.slice()
    el.innerHTML = '<div id="cine">' +
      '<div class="st on" id="stA"><div id="orb"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="#2f7fd6"/><path d="M28 36c8-8 18-4 20 4s-8 12-14 10-12-4-6-14zM56 56c8-4 18 0 16 10s-12 12-16 6-4-12 0-16z" fill="#3ea05a"/><path class="crack" d="M50 12l-6 18 10 10-8 14 6 12 -2 20"/></svg></div></div>' +
      '<div class="st" id="stB"><div id="fig"><svg viewBox="0 0 60 100"><path d="M30 4c-8 0-12 6-12 14 0 5 2 8 4 10-8 6-14 24-16 70h48c-2-46-8-64-16-70 2-2 4-5 4-10 0-8-4-14-12-14z" fill="#0b0518" stroke="#3b2860" stroke-width="2"/><path d="M22 30c4 6 12 6 16 0" stroke="#3b2860" stroke-width="2" fill="none"/></svg></div></div>' +
      '<div class="st" id="street"><svg class="bld" viewBox="0 0 360 260" preserveAspectRatio="none"><path d="M0 260V70h60V30h70v60h30V50h60v40h40V20h70v240z" fill="#10081f"/><rect x="40" y="110" width="14" height="18" fill="#e8c26a" opacity=".5"/><rect x="200" y="100" width="14" height="18" fill="#e8c26a" opacity=".6"/><rect x="290" y="80" width="14" height="18" fill="#e8c26a" opacity=".4"/><rect x="110" y="120" width="70" height="140" fill="#1e1034"/><rect x="120" y="130" width="22" height="130" fill="#2a1840"/><path d="M0 240h360v20H0z" fill="#06020e"/></svg><div class="sign legend" id="cSign"></div><div id="queue"></div></div>' +
      '</div>'
    $('#cSign').textContent = D.SIGN_LEGEND[lang]
    $('#queue').innerHTML = P.concat(P).slice(0, 8).map(function (p) { return '<img src="img/' + p + '.webp" alt="">' }).join('')
    var A = $('#stA'), B = $('#stB'), C = $('#street'), done = false
    function at(ms, f) { cineTimers.push(setTimeout(f, api.fast ? ms / 40 : ms)) }
    function end() { if (done) return; done = true; cineTimers.forEach(clearTimeout); A.classList.remove('on'); B.classList.remove('on'); C.classList.add('on'); revealEndUI() }
    at(300, function () { $('#orb').classList.add('go'); sfx('glass', { vol: 0.8 }); sfx('bell', { vol: 0.6 }) })
    at(3600, function () { A.classList.remove('on'); B.classList.add('on'); at(300, function () { $('#fig').classList.add('go'); sfx('door', { vol: 0.6 }) }) })
    at(6700, function () { sfx('doorclose', { vol: 0.8 }); B.classList.remove('on') })
    at(8200, function () { C.classList.add('on'); sfx('bell', { vol: 0.4 }) })
    at(11200, end)
    $('#cine').onclick = function () { if (!done && api.cineSkippable) end() }
    api.cineSkippable = false; at(1500, function () { api.cineSkippable = true })
    api.cineEnd = end
  }
  function revealEndUI() { ['#endTitle', '#endStat', '#endRude', '#endBtns', '#endExtra'].forEach(function (s) { $(s).style.visibility = 'visible' }) }
  function renderEnd(relang) {
    var cx = endCtx; if (!cx) return
    var e = cx.e, ND = D.ENDING
    $('#endTitle').innerHTML = '<small>ENDING ' + (e + 1) + ' / 6</small>' + T(endObj(cx).t)
    $('#endStat').textContent = totalTxtEnd(cx) + '　' + UI('earned', { y: cx.tips.toLocaleString() })
    var rt = cx.rude, rk = !rt ? null : rt.insult ? (rt.thanks + rt.fury ? 'mix' : 'insult') : rt.thanks >= rt.fury && rt.thanks ? 'thanks' : rt.fury ? 'fury' : null
    var tr = cx.tr, tk = tr && tr.miss ? 'worse' : tr && tr.hit ? 'revenge' : null; if (tk) rk = tk
    var re = $('#endRude'); re.textContent = rk ? T(D.RUDE_TAG[rk]) : ''; re.style.display = rk ? '' : 'none'
    $('#bAgain').textContent = UI('again'); $('#bZukan') && 0
    if (relang) {
      if (e === 0) { var cs = $('#cSign'); if (cs) cs.textContent = D.SIGN_LEGEND[lang] } else endCard(e, cx)
      return
    }
    if (e === 0) { ['#endTitle', '#endStat', '#endRude', '#endBtns', '#endExtra'].forEach(function (s) { $(s).style.visibility = 'hidden' }); cine(cx) }
    else { endCard(e, cx); revealEndUI() }
  }
  function totalTxtEnd(cx) { var n = cx.e === 0 ? 100 : cx.n, h = cx.e === 0 ? 99 : cx.h; return UI('total', { n: n, h: h }) }

  // ---- 共有（看板の画像）----
  function signImage(cx) {
    var W = 1080, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H
    var x = c.getContext('2d'), fam = lang === 'ko' ? '"Nanum Myeongjo","Shippori Mincho B1",serif' : '"Shippori Mincho B1","Hiragino Mincho ProN",serif'
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120a22'); g.addColorStop(1, '#3a2250'); x.fillStyle = g; x.fillRect(0, 0, W, H)
    var rg = x.createRadialGradient(W / 2, 420, 40, W / 2, 420, 620); rg.addColorStop(0, 'rgba(232,194,106,.3)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H)
    var e = cx.e, txt, toks = D.SIGN[lang]
    var off = e === 0 ? [] : PEEL.slice(0, Math.min(4, e === 2 ? 4 : cx.misses))
    txt = e === 0 ? [D.SIGN_LEGEND[lang]] : toks.map(function (t, i) { return off.indexOf(i) >= 0 ? '' : t })
    var disp = e === 0 ? D.SIGN_LEGEND[lang] : txt.map(function (t, i) { return t || (lang === 'en' ? '   ' : '　') }).join(lang === 'en' ? ' ' : '')
    var bx = 80, by = 190, bw = 920, bh = 300
    var bg = x.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, '#e8c88a'); bg.addColorStop(1, '#c79a54')
    x.fillStyle = bg; x.strokeStyle = '#6b3f17'; x.lineWidth = 10; x.beginPath(); x.roundRect(bx, by, bw, bh, 18); x.fill(); x.stroke()
    x.fillStyle = '#2a1608'; x.textAlign = 'center'; x.textBaseline = 'middle'
    var fs = 190; x.font = '800 ' + fs + 'px ' + fam
    while (x.measureText(disp).width > bw - 60 && fs > 40) { fs -= 6; x.font = '800 ' + fs + 'px ' + fam }
    x.fillText(disp, W / 2, by + bh / 2 + 6)
    x.fillStyle = '#e8c26a'; x.font = '800 74px ' + fam; x.fillText(totalTxtEnd(cx), W / 2, 610)
    x.fillStyle = '#efe2c6'; x.font = '800 84px ' + fam; x.fillText(T(endObj(cx).t), W / 2, 760)
    x.fillStyle = 'rgba(239,226,198,.75)'; x.font = '700 44px ' + fam; x.fillText(T(D.UI.title), W / 2, 890)
    x.fillStyle = 'rgba(232,194,106,.9)'; x.font = '600 34px sans-serif'; x.fillText('tom3games.com/play/uranai-night', W / 2, 990)
    return c
  }
  async function share() {
    var cx = endCtx; if (!cx) return
    var text = (UI('shareText', { e: T(endObj(cx).t), n: cx.e === 0 ? 100 : cx.n, h: cx.e === 0 ? 99 : cx.h }) + '\n' + D.UI.tag).replace(/\n(#[^\n]*)$/, '\n' + ({ ja: '作', ko: '제작' }[lang] || 'by') + ' @ktomo_dev\n$1')
    try { TM && TM.share && TM.share('x') } catch (e) {}
    try {
      await document.fonts.load('800 100px "Shippori Mincho B1"', '百'); await document.fonts.load('800 100px "Nanum Myeongjo"', '백')
    } catch (e) {}
    try {
      var cv = signImage(cx)
      var blob = await new Promise(function (r) { cv.toBlob(r, 'image/png') })
      var f = new File([blob], 'uranai-night.png', { type: 'image/png' })
      api.lastShareImg = blob.size
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share) { await navigator.share({ files: [f], text: text + '\n' + URLG }); return }
    } catch (e) { if (e && e.name === 'AbortError') return }
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(URLG), '_blank', 'noopener')
  }

  // ---- モーダル ----
  function modal(fn) { api.modal = fn; fn(); $('#modal').hidden = false }
  function closeModal() { $('#modal').hidden = true; api.modal = null }
  function howModal(after) {
    modal(function () {
      $('#modalBox').innerHTML = '<h3>' + UI('how') + '</h3><ol>' + D.UI.howBody.map(function (b, i) { return '<li><i>' + (i + 1) + '</i><span>' + T(b) + '</span></li>' }).join('') + '</ol><button class="bigBtn" id="mOk" style="align-self:center">' + UI('ok') + '</button><div id="credit">SE: CC0 (Kenney / OpenGameArt)</div>'
      $('#mOk').onclick = function () { closeModal(); if (after) after() }
    })
  }
  function zukanModal() {
    modal(function () {
      var h = ''
      for (var i = 0; i < 6; i++) h += save.d.ends & (1 << i) ? '<div><small>' + (i + 1) + '/6</small>' + T(D.ENDING[i].t) + '</div>' : '<div class="lock">？</div>'
      $('#modalBox').innerHTML = '<h3>' + UI('zukan', { k: countBits(save.d.ends) }) + '</h3><div id="zk">' + h + '</div><button class="bigBtn" id="mOk" style="align-self:center">' + UI('ok') + '</button>'
      $('#mOk').onclick = closeModal
    })
  }

  // ---- 起動 ----
  function xy(name) {
    var el = { start: '#bStart', how: '#bHow', zukan: '#bZukan', tell: '#bTell', again: '#bAgain', share: '#bShare', lang: '#bLang', snd: '#bSnd' }[name]
    if (!el && name.indexOf('area:') === 0) el = '#areas [data-a="' + name.slice(5) + '"]'
    if (!el && name.indexOf('opt:') === 0) el = '#opts [data-o="' + name.slice(4) + '"]'
    if (!el && name.indexOf('lang:') === 0) el = '#langMenu [data-l="' + name.slice(5) + '"]'
    var e = $(el); if (!e) return null
    if (name.indexOf('opt:') === 0) e.scrollIntoView({ block: 'nearest' })
    var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  async function boot() {
    Snd.def(SNDDEF)
    applyLang()
    var imgs = ['bg'].concat(['p01', 'p02', 'a1', 'ft']).map(function (n) { return 'img/' + n + '.webp' })
    var done = 0, bar = $('#loadBar i')
    await Promise.all(imgs.map(function (u) { return new Promise(function (r) { var im = new Image(); im.onload = im.onerror = function () { done++; bar.style.width = (done / imgs.length * 100) + '%'; r() }; im.src = u }) }))
    // 残りの絵は裏で読む
    for (var i = 1; i <= 16; i++) { var p = new Image(); p.src = 'img/p' + ('0' + i).slice(-2) + '.webp' }
    var l = $('#loading'); l.style.pointerEvents = 'none'; l.style.opacity = 0; setTimeout(function () { l.remove() }, 400)
    window.__urReady = true; window.__jsUp = true
  }
  // はじめの話（最初の1回だけ・とばせる）
  function opening(done) {
    var O = D.OPENING, i = -1, timer = 0, el = document.createElement('div')
    el.id = 'op'
    el.innerHTML = '<div class="opv" id="opStreet"><div class="bgimg"></div><svg class="bld" viewBox="0 0 360 260" preserveAspectRatio="xMidYMax slice"><path d="M0 260V70h60V30h70v60h30V50h60v40h40V20h70v240z" fill="#10081f"/><rect x="40" y="110" width="14" height="18" fill="#e8c26a" opacity=".5"/><rect x="200" y="100" width="14" height="18" fill="#e8c26a" opacity=".6"/><rect x="290" y="80" width="14" height="18" fill="#e8c26a" opacity=".4"/><rect x="110" y="120" width="70" height="140" fill="#1e1034"/><rect x="120" y="130" width="22" height="130" fill="#2a1840"/><path d="M0 240h360v20H0z" fill="#06020e"/></svg><div class="sign" id="opSign"></div></div>' +
      '<div class="opv" id="opYou"><div class="bgimg"></div><img src="img/ft.webp" alt=""></div>' +
      '<p id="opTxt"></p><button id="opSkip" type="button"></button><div id="opDots"></div>'
    document.body.appendChild(el)
    setSign($('#opSign'), 0)
    $('#opSkip').textContent = UI('opSkip')
    $('#opDots').innerHTML = O.map(function () { return '<i></i>' }).join('')
    function step() {
      clearTimeout(timer); i++
      if (i >= O.length) return close()
      var v = O[i].v
      el.className = 'v-' + v
      $('#opTxt').classList.remove('on'); void $('#opTxt').offsetWidth
      $('#opTxt').textContent = T(O[i].t); $('#opTxt').classList.add('on')
      var d = $('#opDots').children; for (var k = 0; k < d.length; k++) d[k].className = k <= i ? 'on' : ''
      if (v === 'sign') sfx('bell', { vol: 0.4 }); if (v === 'you') sfx('glass', { vol: 0.5 })
      timer = setTimeout(step, api.fast ? 20 : 3400)
    }
    function close() { clearTimeout(timer); el.classList.add('out'); setTimeout(function () { el.remove() }, api.fast ? 0 : 400); done() }
    el.onclick = function (e) { if (e.target.id === 'opSkip') { i = O.length; return close() } step() }
    api.opStep = step
    setTimeout(step, api.fast ? 0 : 120)
  }
  $('#bStart').onclick = function () {
    try { Snd.init() } catch (e) {}
    var go = function () {
      if (!save.d.seen) { save.d.seen = 1; save.w(); howModal(function () { newGame() }); return }
      newGame()
    }
    if (!save.d.op && !q.get('noop')) { save.d.op = 1; save.w(); opening(go); return }
    go()
  }
  $('#bHow').onclick = function () { try { Snd.init() } catch (e) {} howModal() }
  $('#bZukan').onclick = function () { try { Snd.init() } catch (e) {} zukanModal() }
  $('#bTell').onclick = openOpts
  $('#zoom').onclick = hideZoom
  $('#bAgain').onclick = function () { if (api.cineEnd) cineTimers.forEach(clearTimeout); show('title'); $('#bZukan').textContent = UI('zukan', { k: countBits(save.d.ends) }) }
  $('#bShare').onclick = share
  $('#modal').onclick = function (e) { if (e.target === $('#modal')) closeModal() }
  $('#bLang').onclick = function (e) { var m = $('#langMenu'); m.hidden = !m.hidden; $('#bLang').setAttribute('aria-expanded', String(!m.hidden)); e.stopPropagation() }
  $('#langMenu').onclick = function (e) { var b = e.target.closest('button'); if (b) { setLang(b.dataset.l); $('#langMenu').hidden = true } e.stopPropagation() }
  document.addEventListener('click', function () { $('#langMenu').hidden = true })
  $('#bSnd').onclick = function () { try { Snd.init(); Snd.setMute(!Snd.muted) } catch (e) {}; $('#sndWave').style.opacity = Snd.muted ? 0.15 : 1 }
  api.xy = xy; api.newGame = newGame; api.finish = finish; api.signImage = signImage; api.share = share; api.T = T
  api.jump = function (i) { var st = api.st; st.i = i; st.hits = i; st.history = []; for (var k = 0; k < i; k++) st.history.push('hit'); nextCustomer() }
  api.setLang = setLang; api.save = save
  boot()
})()
