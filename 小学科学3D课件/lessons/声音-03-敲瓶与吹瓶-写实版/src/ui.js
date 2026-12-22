/* 《敲瓶与吹瓶》写实版界面：明亮教材模板。三种用法共用一套步骤：课堂演示 / 自己探索 / 自由实验 */
"use strict";
(function () {
  const D = DATA, el = K.el, $ = K.$, CN = ['①', '②', '③', '④', '⑤'], root = document.getElementById('app');
  Object.assign(K.ICONS, { gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>', pen: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', note: '<path d="M5 4h14v16H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>' });
  const store = K.makeStore(D.product.storeKey, { v: 1, settings: { muted: false, reduceMotion: false, light: true, q: 'auto' }, done: {} }), set = store.data.settings;
  if (K.recoverStore(store)) return;
  K.applySettings(set);
  const A = { mode: 'home', idx: 0, list: D.steps, R: {}, notes: false, view: 'wide', timers: [], ear: null }; window.__APP = A; A.store = store;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); A.timers.push(t); return t; }, stopTimers = () => { A.timers.forEach(clearTimeout); A.timers = []; };
  const cls = () => A.mode === 'class', step = () => A.list[A.idx], st = id => A.R[id || step().id] || (A.R[id || step().id] = { heard: [], votes: {} });

  /* ---------- 固定层 ---------- */
  const world = el('div', { class: 'world', role: 'application', 'aria-label': '五只装水的玻璃瓶，点瓶子发声' }), tags = el('div', { class: 'tags', 'aria-hidden': 'true' }), top = el('header', { class: 'top' }), layer = el('div', {}), dock = el('div', { class: 'dock' });
  const lines = K.svg('svg', { class: 'lines', 'aria-hidden': 'true' }), cl = el('div', { class: 'callouts', 'aria-hidden': 'true' }), pipK = el('span', { class: 'k' }), pipT = el('b'), pip = el('div', { class: 'pip', 'aria-hidden': 'true' }, el('div', { class: 'win' }), el('div', { class: 'cap' }, pipK, pipT));
  root.append(world, tags, lines, cl, pip, layer, dock, top);
  const no = CN.map((c, i) => el('div', { class: 'tag no', text: String(i + 1) })), axH = el('div', { class: 'tag ax', text: '高' }), axL = el('div', { class: 'tag ax', text: '低' }), lgT = el('div', { class: 'tag lg tap', text: '敲' }), lgB = el('div', { class: 'tag lg blow', text: '吹' }), call = el('div', { class: 'tag call' });
  tags.append(...no, axH, axL, lgT, lgB, call);
  const S = A.S = STAGE.create(world, { onTap, onPlay, onLevel, onFrame: labels, onLost: () => K.modal({ title: '3D 画面中断了', body: '请刷新页面重新打开。进度已经保存。' }) });
  if (!S) { K.clear(root).appendChild(el('div', { style: { padding: '40px', textAlign: 'center' }, text: '这台设备的浏览器不支持 3D 画面，请换用新版 Chrome、Edge 或 Safari 打开。' })); return; }
  const v = new THREE.Vector3(), put = (t, x, y, z, on) => { const p = S.E.project(v.set(x, y, z)); t.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; t.style.display = on && p.ok ? '' : 'none'; };
  function anchor(t) {
    const i = t.b < 0 ? (A.callAt || 0) : t.b, h = S.YH(S.levels[i]) + .095;
    if (t.at === 'water') return [S.X(i) - .12, Math.max(.32, h * .55), .62];
    if (t.at === 'top') return [S.X(i), h + .02, .58];
    if (t.at === 'wall') return [S.X(i) - .64, 2.25, .2];
    if (t.at === 'air') return [S.X(i), (h + 3.7) / 2, .35];
    return [S.X(i), 2, .6];
  }
  function curTags() {
    if (!['learn', 'class'].includes(A.mode)) return [];
    const s = step(), r = st(), out = [];
    (s.tags || []).forEach(t => { if (t.when === 'done' ? r.done : t.when === 'todo' ? !r.done : true) out.push(t); });
    if (A.call) out.push({ b: -1, at: 'wall', text: A.call, dx: -200, dy: -30, call: 1 });
    return out;
  }
  let tagSig = '';
  function labels() {
    const T = curTags(), sig = T.map(t => t.text + t.b).join('|');
    if (sig !== tagSig) { tagSig = sig; K.clear(cl); T.forEach(t => cl.append(el('div', { class: 'co' + (t.call ? ' tag call' : ''), text: t.text }))); }
    let h = ''; const sc = portrait() ? .55 : (cls() ? 1.25 : 1), dk = dock.offsetParent ? dock.getBoundingClientRect() : null;
    T.forEach((t, k) => {
      const e = cl.children[k], [x, y, z] = anchor(t), q = S.E.project(v.set(x, y, z)); if (!e) return;
      if (!q.ok) { e.style.display = 'none'; return; } e.style.display = '';
      const w = e.offsetWidth, hh = e.offsetHeight, L = Math.max(8, Math.min(innerWidth - w - 8, q.x + t.dx * sc - w / 2)), lim = dk && L + w > dk.left - 6 && L < dk.right + 6 ? dk.top : innerHeight, Tp = Math.max(70, Math.min(lim - hh - 8, q.y + t.dy * sc - hh / 2));
      e.style.transform = `translate(${L.toFixed(1)}px,${Tp.toFixed(1)}px)`;
      const ex = Math.max(L + 10, Math.min(L + w - 10, q.x)), ey = q.y < Tp ? Tp : q.y > Tp + hh ? Tp + hh : Tp + hh / 2;
      h += `<line x1="${ex.toFixed(1)}" y1="${ey.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="6"/>`;
    });
    if (h !== lines._h) { lines.innerHTML = h; lines._h = h; }
    updatePip(); spdProgress();
  }
  /* 画中画：被敲或被吹那只瓶子的实时特写 */
  const pipCam = new THREE.PerspectiveCamera(24, 1, .1, 80); let pipOn = false;
  function updatePip() {
    const s = ['learn', 'class'].includes(A.mode) ? step() : null;
    const on = (A.mode === 'lab' && !A.ear) || !!(s && (s.demo || s.type === 'listen'));
    if (on !== pipOn) { pipOn = on; root.classList.toggle('haspip', on); setTimeout(() => insets(), 0); }
    if (!on) { S.E.pip = null; return; }
    const i = A.last ? A.last.i : (A.callAt || 2), m = A.last ? A.last.mode : S.mode, hw = S.YH(S.levels[i]) + .095;
    const py = Math.min(3.0, Math.max(1.35, hw)); pipCam.fov = 30; pipCam.position.set(S.X(i) + .55, py + .75, 6.6); pipCam.lookAt(S.X(i) + .1, py - .5, 0);
    S.E.pip = { el: pip.querySelector('.win'), cam: pipCam, hide: S.fx, before: () => S.bottles.forEach(b => { const u = b.air.material.uniforms.uPx; u._v = u.value; u.value *= .5; }), after: () => S.bottles.forEach(b => { const u = b.air.material.uniforms.uPx; u.value = u._v; }) };
    const k = `慢放 ${Math.round(AC.SLOW / (S.E.timeScale || 1))} 倍 · ${CN[i]} 号`, t = m === 'tap' ? '瓶壁一扁一圆，水面起波纹' : '瓶里的空气一挤一松';
    if (pipK.textContent !== k) pipK.textContent = k; if (pipT.textContent !== t) pipT.textContent = t;
  }
  /* 慢动作条：重放、倍速、进度 */
  function spdProgress() {
    const bar = $('.spd .bar i'); if (!bar) return; let f = 0;
    if (A.last) { const v0 = S.bottles[A.last.i].vib; if (v0.kind) { const dec = v0.kind === 'tap' ? .42 : .30, dur = Math.log(Math.max(.04, v0.a) / .03) / dec; f = K.clamp(v0.t / dur, 0, 1); } }
    bar.style.width = (f * 100).toFixed(1) + '%';
  }
  function spdBar() {
    const ts = S.E.timeScale || 1;
    return el('div', { class: 'spd' }, el('button', { class: 'rp', 'data-k': 'replay', 'aria-label': '再放一次', title: '再放一次', onclick: () => { if (A.last) S.play(A.last.i, { mode: A.last.mode, force: A.last.force }); else K.toast('先点一只瓶子'); } }, K.icon('play')),
      el('div', { class: 'r' }, el('div', { class: 't', text: '慢动作' }), el('div', { class: 'bar' }, el('i')), el('div', { class: 'sp', role: 'group', 'aria-label': '慢动作速度' }, [.25, .5, 1, 2].map(x => el('button', { 'data-k': 'sp-' + x, 'aria-pressed': String(ts === x), onclick: () => { S.E.timeScale = x; upd(); } }, x + '×')))));
  }
  /* 音高图：越往上声音越高（敲：琥珀色，吹：青色） */
  function chart() {
    const W = 320, H = 132, px = i => 44 + i * 62, py = (m, x) => 104 - AC.height(m, AC.freq(m, x)) * 84;
    const g = K.svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': '音高图：越往上声音越高' });
    let h = `<line class="gd" x1="30" y1="20" x2="${W - 8}" y2="20"/><line class="gd" x1="30" y1="104" x2="${W - 8}" y2="104"/><text class="ax" x="6" y="25">高</text><text class="ax" x="6" y="109">低</text>`;
    for (let i = 0; i < 5; i++) h += `<text class="nm" x="${px(i)}" y="127">${i + 1}</text>`;
    if (S.tune) S.tune.forEach((f, i) => { h += `<circle class="tg" cx="${px(i)}" cy="${(104 - AC.height('tap', f) * 84).toFixed(1)}" r="10"/>`; });
    ['tap', 'blow'].forEach(m => { const P = [0, 1, 2, 3, 4].filter(i => S.marks[m][i]); if (P.length > 1) h += `<polyline class="ln ${m}" points="${P.map(i => px(i) + ',' + py(m, S.target[i]).toFixed(1)).join(' ')}"/>`; P.forEach(i => { const y = py(m, S.target[i]); h += `<circle class="pt ${m}" data-m="${m}" data-i="${i}" data-y="${((104 - y) / 84).toFixed(4)}" cx="${px(i)}" cy="${y.toFixed(1)}" r="7"/>`; }); if (P.length === 5) h += `<text class="lg ${m}" x="${px(4) + 14}" y="${(py(m, S.target[4]) + 5).toFixed(1)}">${m === 'tap' ? '敲' : '吹'}</text>`; });
    g.innerHTML = h; return g;
  }
  /* ---------- 波形卡：同样 10 毫秒里振动了几下 ---------- */
  const wc = el('canvas', { width: 480, height: 96 }), w1 = el('span', { text: '点一下瓶子' }), w2 = el('span', { text: '' }), wave = el('div', { class: 'wave' }, el('div', { class: 'w1' }, w1, w2), wc, el('div', { class: 'w2', text: '同样 10 毫秒：波越密，声音越高' }));
  function drawWave(f, a, mode) {
    const g = wc.getContext('2d'), W = wc.width, H = wc.height, cs = getComputedStyle(document.body.parentElement); g.clearRect(0, 0, W, H); g.strokeStyle = cs.getPropertyValue('--line'); g.lineWidth = 2; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); if (!f) return;
    g.strokeStyle = cs.getPropertyValue(mode === 'tap' ? '--gold' : '--cyan'); g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= W; x += 1.5) g.lineTo(x, H / 2 - Math.sin(2 * Math.PI * f * x / W * .01) * (H / 2 - 6) * (.25 + .75 * a)); g.stroke();
  }
  function onPlay(i, mode, f, force) {
    A.last = { i, mode, f, force }; drawWave(f, force, mode); w1.textContent = A.ear && A.ear.on ? '？号瓶' : `${mode === 'tap' ? '敲' : '吹'} ${CN[i]}`; w2.textContent = `每秒 ${Math.round(f)} 次`;
  }
  const portrait = () => innerWidth < innerHeight;
  function placeWave() {
    const s = A.mode === 'lab' ? { type: 'lab' } : ['class', 'learn'].includes(A.mode) ? step() : null, want = s && (['listen', 'lab', 'tune', 'life'].includes(s.type) || s.demo), slot = $('.pan .slot'); wave.remove(); if (!want) return;
    if (slot) { wave.classList.add('in'); slot.prepend(wave); }
  }

  /* ---------- 声音与镜头 ---------- */
  function view(name, i) { A.view = name; S.view(name, i === undefined ? 2 : i); dock.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name || (name === 'pair' && b.dataset.view === 'wide')))); }
  function insets(cut) {
    const W = innerWidth, H = innerHeight, p = $('.pan'), br = $('.top .brand'), sb = $('.steps');
    const tb = br && br.offsetParent ? br.getBoundingClientRect().bottom + 4 : 64; let o;
    if (A.mode === 'home') { const e = $('.home .ent'); o = { l: 0, r: 0, t: tb, b: e ? H - e.getBoundingClientRect().top + 6 : 160 }; }
    else if (p && portrait()) { const r = p.getBoundingClientRect(); o = { l: 6, r: 6, t: tb, b: H - r.top + 58 }; }
    else if (p) { const r = p.getBoundingClientRect(), sbt = sb && sb.offsetParent ? sb.getBoundingClientRect().top : H; o = { l: 12, r: W - r.left + 10, t: tb, b: H - sbt + (H < 480 ? 56 : 66) }; }
    else o = { l: 8, r: 8, t: tb, b: 20 };
    S.E.setInsets(o, cut);
  }
  function onTap(i) {
    if (A.mode === 'home') { S.play(i); return; }
    if (A.ear && A.ear.on) return earGuess(i);
    if (A.mode === 'lab') { S.play(i); S.mark(S.mode, i); return; }
    const s = step(), r = st();
    if (s.type === 'predict' || s.guess) { if (cls()) K.toast('先举手，再揭晓'); else if (s.type === 'predict') pick(i); else K.toast('先选一个猜想，再听'); return; }
    if (s.type === 'rule' || s.type === 'card') { S.play(i); return; }
    S.play(i);
    if (s.type === 'listen') { S.mark(s.mode, i); if (!r.heard[i]) { r.heard[i] = true; if (all(r.heard)) { finish(s); K.Sound.play('ok'); } else upd(); } }
    if (s.demo) { A.callAt = i; }
  }
  const all = a => [0, 1, 2, 3, 4].every(i => a[i]);
  function finish(s) { st(s.id).done = true; store.data.done[s.id] = 1; store.save(); upd(); setTimeout(() => { const b = document.querySelector('.pan .bd'); const r = b && b.querySelector('.res'); if (r) { const d = r.getBoundingClientRect().bottom + 10 - b.getBoundingClientRect().bottom; if (d > 0) b.scrollTop += d; } }, 80); K.announce((s.done || '').replace(/<[^>]+>/g, '')); }

  /* ---------- 进入一步 ---------- */
  const seen = id => A.R[id] && A.R[id].done;
  function enter(cut) {
    stopTimers(); S.quiet(); S.rate = .55; A.call = null; A.ear = null; const s = step(), r = st(), seq = A.list.map(x => x.id), before = id => seq.indexOf(id) >= 0 && seq.indexOf(id) < A.idx;
    S.setColor(0, 'aqua'); S.edit = []; S.tune = null; S.force = .7; S.setMode(s.mode || 'tap'); S.show.air = s.id === 'see-blow'; S.show.pitch = !(s.demo || s.type === 'life');
    S.clearMarks(); if (before('try-tap')) S.marks.tap = [1, 1, 1, 1, 1]; if (before('try-blow')) S.marks.blow = [1, 1, 1, 1, 1]; if (s.type === 'listen') S.marks[s.mode] = r.heard.slice();
    if (s.type === 'tune') { const base = AC.PRESET.scale, lv = base.slice(); if (!r.lv) { lv[1] += .15; lv[3] -= .16; r.lv = lv; } S.setLevels(r.lv, cut); S.marks.blow = []; S.tune = base.map((x, i) => AC.tap(x)); s.fix.forEach(i => S.edit[i] = !r['ok' + i]); }
    else S.setLevels(AC.PRESET.stairs, cut);
    if (s.type === 'choice' && r.done && s.label) A.call = s.label;
    render(); view(s.demo || s.type === 'life' ? 'pair' : 'wide'); insets(cut); if (!A.last) drawWave(0);
  }
  function go(i) { if (i < 0 || i >= A.list.length) return; A.idx = i; enter(); }

  /* ---------- 面板 ---------- */
  const res = (html, k) => el('div', { class: 'res ' + (k || ''), role: 'status', html });
  function upd() { const b = $('.pan .bd'), y = b ? b.scrollTop : 0; render(); const n = $('.pan .bd'); if (n) { n.scrollTop = y; const x = n.querySelector('.res:last-of-type'); if (x && st().done && !A.scrolled) x.scrollIntoView({ block: 'nearest' }); } }
  function render() {
    K.clear(layer); K.clear(dock); renderTop(); root.classList.toggle('cls', cls());
    if (A.mode === 'home') return home(); if (A.mode === 'lab') return lab();
    const s = step(), r = st(), bd = el('div', { class: 'bd' }), last = A.idx === A.list.length - 1;
    bd.append(el('div', { class: 'lbl', text: `第 ${A.idx + 1} 步 · ${s.name}` }), el('h2', { tabindex: '-1', text: s.title })); if (s.text) bd.append(el('p', { html: s.text }));
    ({ predict, listen, choice, rule, tune, life, card })[s.type](s, r, bd);
    const sl = bd.querySelector('.slot'); if (s.type === 'tune') bd.insertBefore(chart(), bd.querySelector('.rrow')); else if (sl && s.type === 'listen') sl.append(chart()); if (s.type === 'rule') bd.append(chart());
    if (s.why && r.done) bd.append(el('div', { class: 'why' }, el('h3', { text: '原理解析' }), s.why.map(([a, b], k) => el('div', { class: 'wb' }, el('i', { text: String(k + 1) }), el('div', {}, el('b', { text: a }), el('p', { text: b }))))));
    if (cls() && A.notes) bd.append(el('dl', { class: 'note', 'data-k': 'notes' }, el('dt', { text: `可以这样问（约 ${s.t.min} 分钟）` }), el('dd', { text: s.t.ask }), el('dt', { text: '期待听到' }), el('dd', { text: s.t.expect }), el('dt', { text: '提示' }), el('dd', { text: s.t.tip })));
    const can = cls() || r.done, dots = el('nav', { class: 'dots', 'aria-label': '学习步骤' }, A.list.map((x, i) => el('button', { class: (seen(x.id) ? 'd ' : '') + (i === A.idx ? 'c' : ''), 'aria-label': `${i + 1} ${x.name}`, title: x.name, 'aria-current': i === A.idx ? 'step' : null, disabled: cls() || i <= A.idx || seen(x.id) || (i > 0 && seen(A.list[i - 1].id)) ? null : true, onclick: () => go(i) }, el('i'))));
    const bar = el('nav', { class: 'steps', 'aria-label': '学习步骤（大图）' }, el('div', { class: 'cards' }, A.list.map((x, i) => el('button', { class: 'stc' + (seen(x.id) ? ' d' : '') + (i === A.idx ? ' c' : ''), 'aria-current': i === A.idx ? 'step' : null, disabled: cls() || i <= A.idx || seen(x.id) || (i > 0 && seen(A.list[i - 1].id)) ? null : true, onclick: () => go(i) }, el('i', { text: seen(x.id) && i !== A.idx ? '✓' : String(i + 1) }), el('span', { text: x.name })))), spdBar());
    layer.append(bar, el('section', { class: 'pan', 'aria-label': s.name }, dots, bd, el('div', { class: 'ft' },
      A.idx ? el('button', { class: 'btn', 'data-k': 'prev', onclick: () => go(A.idx - 1) }, '上一步') : null,
      last ? el('button', { class: 'btn pri', 'data-k': 'to-lab', onclick: () => open('lab') }, '去自由实验') : el('button', { class: 'btn pri', 'data-k': 'next', disabled: can ? null : true, onclick: () => go(A.idx + 1) }, '下一步：' + A.list[A.idx + 1].name))));
    tools(); placeWave(); marks(); requestAnimationFrame(() => { const c = $('.steps .stc.c'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  }
  function marks() { const s = A.mode === 'lab' ? null : step(), r = s && st(); S.sel = s && s.type === 'predict' && r.pick !== undefined && !cls() ? r.pick : -1; no.forEach((t, i) => { t.classList.toggle('on', !!(s && s.type === 'predict' && r.pick === i && !r.done0)); t.classList.toggle('right', !!(s && ((s.type === 'predict' && cls() && r.reveal && i === s.answer) || (s.type === 'listen' && r.done && i === (s.mode === 'tap' ? 0 : 4))))); }); }
  function slot(bd) { bd.append(el('div', { class: 'slot' })); }
  /* 举手计票：老师点加减 */
  function voteRow(r, key, label, ok, big) { const n = r.votes[key] || 0, tot = Math.max(1, ...Object.values(r.votes)); const ch = d => { r.votes[key] = Math.max(0, n + d); upd(); }; return el('div', { class: 'opt v' + (big ? ' big1' : '') + (r.reveal && ok ? ' ok' : ''), 'data-k': 'v' + key }, el('span', { text: label }), r.reveal && ok ? el('span', { class: 'm', text: '答案' }) : null, el('div', { class: 'vote' }, el('button', { 'aria-label': label + ' 减一票', onclick: () => ch(-1) }, '−'), el('span', { text: String(n) }), el('button', { 'aria-label': label + ' 加一票', onclick: () => ch(1) }, '+')), el('div', { class: 'bar', style: { width: n / tot * 100 + '%' } })); }
  const revealBtn = (r, fn) => el('button', { class: 'btn pri', 'data-k': 'reveal', disabled: r.reveal ? true : null, onclick: () => { r.reveal = true; r.done = true; K.Sound.play('ok'); if (fn) fn(); upd(); } }, r.reveal ? '已揭晓' : '揭晓');
  function pick(i) { const r = st(); r.pick = i; r.done = true; store.data.done[step().id] = 1; store.save(); K.Sound.play('tap'); upd(); }
  function predict(s, r, bd) {
    if (cls()) { bd.append(el('div', { class: 'opts' }, CN.map((c, i) => voteRow(r, i, c, i === s.answer, true)))); bd.append(res('先不揭晓。下一步敲给大家听，用耳朵找答案。', 'inf')); return; }
    bd.append(el('div', { class: 'opts five', role: 'group', 'aria-label': '选一只瓶子' }, CN.map((c, i) => el('button', { class: 'opt' + (r.pick === i ? ' sel' : ''), 'data-k': 'p' + i, 'aria-pressed': String(r.pick === i), 'aria-label': `${i + 1} 号瓶`, onclick: () => pick(i) }, String(i + 1)))));
    bd.append(r.pick === undefined ? el('p', { text: '点瓶子，或者点上面的数字。' }) : res(`你猜的是 <b>${CN[r.pick]}</b> 号。猜错也没关系，下一步去听一听。`, 'inf'));
  }
  function listen(s, r, bd) {
    bd.append(el('div', { class: 'prog ' + s.mode }, CN.map((c, i) => el('button', { class: r.heard[i] ? 'd' : '', 'data-k': 'h' + i, 'aria-label': `${s.mode === 'tap' ? '敲' : '吹'} ${i + 1} 号瓶`, onclick: () => onTap(i) }, String(i + 1))))); slot(bd);
    if (!r.done) return; const g = A.R[s.mode === 'tap' ? 'guess-tap' : 'guess-blow'], a = s.mode === 'tap' ? 0 : 1;
    bd.append(res(s.done)); if (!cls() && g && g.pick !== undefined) bd.append(res(g.pick === a ? '和你猜的一样！' : `你刚才猜的是“${s.mode === 'tap' ? CN[g.pick] + ' 最高' : D.steps.find(x => x.id === 'guess-blow').options[g.pick]}”。实验给了新的答案。`, 'inf'));
    bd.append(el('div', { class: 'rowb' }, el('button', { class: 'btn sm', 'data-k': 'run5', onclick: () => run5(s.mode) }, `连着${s.mode === 'tap' ? '敲' : '吹'}一遍`)));
  }
  function run5(mode) { stopTimers(); [0, 1, 2, 3, 4].forEach(i => later(() => S.play(i, { mode, dur: .62 }), i * (mode === 'tap' ? 380 : 620))); }
  function demo(list) {
    stopTimers(); S.quiet(); A.callAt = list[0];
    if (list.length === 1) { view('close', list[0]); S.play(list[0]); return; }
    view('pair'); S.play(list[0]); later(() => S.play(list[1]), 1300); later(() => { S.quiet(); list.forEach(i => S.play(i, { mute: true, keep: true })); }, 2700);
  }
  function choice(s, r, bd) {
    if (s.demo) { bd.append(el('div', { class: 'rowb' }, s.demo.map((d, i) => el('button', { class: 'btn sm', 'data-k': 'demo' + i, onclick: () => demo(d[1]) }, d[0])))); slot(bd); }
    const win = () => { A.call = s.label || null; };
    if (cls()) { bd.append(el('div', { class: 'opts' }, s.options.map((o, i) => voteRow(r, i, o, i === s.answer && !s.guess)))); bd.append(s.guess ? res('先不揭晓。下一步吹给大家听。', 'inf') : el('div', { class: 'rowb' }, revealBtn(r, win))); if (r.reveal && s.done) bd.append(res(s.done)); return; }
    bd.append(el('div', { class: 'opts' }, s.options.map((o, i) => { const sel = r.pick === i, good = sel && !s.guess && i === s.answer, bad = sel && !s.guess && i !== s.answer; return el('button', { class: 'opt' + (good ? ' ok' : bad ? ' no' : sel ? ' sel' : ''), 'data-k': 'o' + i, 'aria-pressed': String(sel), onclick: () => { r.pick = i; if (s.guess || i === s.answer) { win(); K.Sound.play(s.guess ? 'tap' : 'ok'); finish(s); } else { K.Sound.play('err'); upd(); } } }, el('span', { text: o }), good ? el('span', { class: 'm', text: '对了' }) : bad ? el('span', { class: 'm', text: '再看看' }) : null); })));
    if (r.done) bd.append(s.guess ? res('记住你的猜想，下一步去吹一吹。', 'inf') : res(s.done)); else if (r.pick !== undefined && !s.guess) bd.append(res('再放一次慢动作：画面里哪一样东西在动来动去？', 'bad'));
  }
  function rule(s, r, bd) {
    r.a = r.a || {}; s.rows.forEach((w, i) => { const ok = r.a[i] === w.a, show = r.a[i] !== undefined; bd.append(el('div', { class: 'rrow' }, el('span', { text: w.q }), el('div', { class: 'seg', role: 'group', 'aria-label': w.q }, w.o.map((o, j) => el('button', { 'aria-pressed': String(r.a[i] === j), 'data-k': `r${i}${j}`, onclick: () => { r.a[i] = j; K.Sound.play(j === w.a ? 'snap' : 'err'); if (s.rows.every((x, k) => r.a[k] === x.a)) finish(s); else { r.done = false; upd(); } } }, o))), show ? el('em', { class: ok ? '' : 'x', text: ok ? w.r : '想想刚才的慢动作，再选一次' }) : null)); });
    if (r.done) bd.append(el('div', { style: { height: '12px' } }), res(s.done));
  }
  /* 调音 */
  function onLevel(i, x, fin) {
    if (A.mode === 'lab') { if (fin) { S.play(i); upd(); } return; } const s = step(); if (s.type !== 'tune') return; const r = st(); r.lv = S.target.slice(); if (!fin) return;
    const c = AC.cents(AC.tap(x), S.tune[i]); S.play(i); r['c' + i] = c; if (Math.abs(c) < 22) { S.setLevel(i, AC.solve('tap', S.tune[i])); r.lv = S.target.slice(); r['ok' + i] = true; S.edit[i] = false; later(() => K.Sound.play('ok'), 350); if (s.fix.every(k => r['ok' + k])) { finish(s); return; } } upd();
  }
  function tune(s, r, bd) {
    s.fix.forEach(i => { const ok = r['ok' + i], c = r['c' + i]; bd.append(el('div', { class: 'rrow' }, el('span', { text: CN[i] + (ok ? ' 调准了' : c === undefined ? ' 还没调' : c < 0 ? ' 偏低：倒掉一点' : ' 偏高：加一点水') }), ok ? null : el('div', { class: 'seg', style: { marginLeft: 'auto' } }, [['倒掉', -.02], ['加水', .02]].map(([t, d]) => el('button', { 'data-k': `t${i}${d > 0 ? 'p' : 'm'}`, 'aria-label': `${CN[i]} ${t}一点`, onclick: () => { S.setLevel(i, S.target[i] + d); onLevel(i, S.target[i], true); } }, t))))); });
    bd.append(el('div', { style: { height: '12px' } })); if (r.done) { bd.append(res(s.done)); bd.append(el('div', { class: 'rowb' }, el('button', { class: 'btn sm pri', 'data-k': 'song-tap', onclick: () => song('tap') }, '敲着演奏'), el('button', { class: 'btn sm', 'data-k': 'song-blow', onclick: () => { song('blow'); r.flip = true; later(upd, 300); } }, '换成吹，再奏一遍'))); if (r.flip) bd.append(res(s.after, 'inf')); } slot(bd);
  }
  function song(mode) {
    stopTimers(); S.setMode(mode); const T = D.tune; let t = 250; T.notes.forEach((n, k) => { const d = T.beats[k] * (mode === 'tap' ? 400 : 460); later(() => S.play(5 - n, { mode, dur: Math.max(.3, d / 1000 * 1.05) }), t); t += d; });
    later(() => { if (A.mode !== 'lab') S.setMode('tap'); }, t + 900); K.toast(T.name + ' · ' + T.by);
  }
  /* 换个地方用一用 */
  function runDemo(d) {
    stopTimers(); S.quiet(); S.setLevels(AC.PRESET.stairs);
    if (d === 'pour') { S.rate = 2; S.setLevel(2, .08); view('close', 2); later(() => { S.rate = .24; S.setLevel(2, .92); }, 900); later(() => { S.rate = .55; }, 5200); }
    if (d === 'force') { view('close', 2); [.18, .5, 1].forEach((f, k) => later(() => S.play(2, { force: f }), 500 + k * 1300)); }
    if (d === 'color') { view('close', 0); S.setColor(0, 'aqua'); later(() => S.play(0), 500); later(() => S.setColor(0, 'red'), 1700); later(() => S.play(0), 2300); }
  }
  function life(s, r, bd) {
    r.c = r.c || 0; r.a = r.a || {}; const c = s.cases[r.c], a = r.a[r.c], solved = cls() ? r['rv' + r.c] : a === c.a;
    bd.append(el('p', {}, `第 ${r.c + 1} 题 / 共 ${s.cases.length} 题`), el('p', { style: { fontWeight: 650 }, text: c.q }), el('div', { class: 'rowb' }, el('button', { class: 'btn sm', 'data-k': 'ldemo', onclick: () => runDemo(c.demo) }, c.btn)));
    if (cls()) { const vr = r['vv' + r.c] = r['vv' + r.c] || { votes: {} }; vr.reveal = r['rv' + r.c]; bd.append(el('div', { class: 'opts' }, c.o.map((o, i) => voteRow(vr, i, o, i === c.a)))); if (!solved) bd.append(el('div', { class: 'rowb' }, el('button', { class: 'btn pri', 'data-k': 'reveal', onclick: () => { r['rv' + r.c] = true; K.Sound.play('ok'); if (s.cases.every((x, k) => r['rv' + k])) r.done = true; upd(); } }, '揭晓'))); }
    else bd.append(el('div', { class: 'opts' }, c.o.map((o, i) => el('button', { class: 'opt' + (a === i ? (i === c.a ? ' ok' : ' no') : ''), 'data-k': 'l' + i, onclick: () => { r.a[r.c] = i; K.Sound.play(i === c.a ? 'ok' : 'err'); if (s.cases.every((x, k) => r.a[k] === x.a)) finish(s); else upd(); } }, el('span', { text: o }), a === i ? el('span', { class: 'm', text: i === c.a ? '对了' : '再听听' }) : null))));
    if (solved) { bd.append(res(c.r)); if (r.c < s.cases.length - 1) bd.append(el('div', { class: 'rowb' }, el('button', { class: 'btn', 'data-k': 'lnext', onclick: () => { r.c++; stopTimers(); S.quiet(); S.rate = 2; S.setColor(0, 'aqua'); S.setLevels(AC.PRESET.stairs); view('pair'); A.scrolled = true; render(); A.scrolled = false; } }, '下一题'))); else bd.append(res(s.done, 'inf')); }
    slot(bd);
  }
  function card(s, r, bd) { r.done = true; store.data.done[s.id] = 1; store.save(); bd.append(el('ul', { class: 'pts' }, s.points.map(p => el('li', { html: p }))), res(s.ask, 'inf'), el('div', { class: 'rowb' }, el('button', { class: 'btn sm', 'data-k': 'again', onclick: () => { A.R = {}; go(0); } }, '从头再来'), el('button', { class: 'btn sm', 'data-k': 'homework', onclick: parent }, '回家做一做'))); }

  /* ---------- 工具条 ---------- */
  function tools() {
    const s = A.mode === 'lab' ? null : step(), tg = (t, k, k2) => el('button', { 'aria-pressed': String(S.show[k]), 'data-k': 'sh-' + k, onclick: e => { S.show[k] = !S.show[k]; e.currentTarget.setAttribute('aria-pressed', String(S.show[k])); if (k === 'wave' && !S.show.wave) S.E.scene; } }, t);
    if (A.mode === 'lab') dock.append(el('div', { class: 'grp' }, [['tap', '敲'], ['blow', '吹']].map(([m, t]) => el('button', { 'aria-pressed': String(S.mode === m), 'data-k': 'm-' + m, onclick: () => { stopTimers(); S.setMode(m); render(); } }, t))));
    dock.append(el('div', { class: 'grp' }, [['wide', '正面'], ['close', '近看'], ['top', '俯看']].map(([m, t]) => el('button', { 'aria-pressed': String(A.view === m), 'data-view': m, 'data-k': 'v-' + m, onclick: () => view(m === 'wide' && !S.show.pitch ? 'pair' : m, A.last ? A.last.i : 2) }, t))), el('div', { class: 'grp' }, tg('声波', 'wave'), tg('空气', 'air')),
      el('div', { class: 'grp spdc' }, el('button', { 'data-k': 'spd-cycle', 'aria-label': '慢动作速度', title: '慢动作速度', onclick: e => { const L = [.25, .5, 1, 2], n = L[(L.indexOf(S.E.timeScale || 1) + 1) % 4]; S.E.timeScale = n; e.currentTarget.textContent = n + '×'; } }, (S.E.timeScale || 1) + '×')));
  }

  /* ---------- 自由实验 ---------- */
  function lab() {
    const bd = el('div', { class: 'bd lab' }), P = [['stairs', '阶梯'], ['same', '一样多'], ['scale', '敲的音阶'], ['blowScale', '吹的音阶']];
    if (A.ear) { earPanel(bd); } else {
      bd.append(el('h2', { text: '自由实验台' }), el('p', { text: '上下拖动水面，点瓶子听一听。' }));
      const f = i => [AC.tap(S.target[i]), AC.blow(S.target[i])];
      bd.append(el('table', {}, el('thead', {}, el('tr', {}, ['瓶子', '水位', '敲·每秒', '吹·每秒'].map(t => el('th', { text: t })))), el('tbody', {}, CN.map((c, i) => el('tr', {}, el('td', { text: c }), el('td', {}, el('span', { class: 'lvb' }, [['−', -.08], ['+', .08]].map(([t, d]) => el('button', { 'data-k': `w${i}${d > 0 ? 'p' : 'm'}`, 'aria-label': `${i + 1} 号瓶${d > 0 ? '加水' : '倒掉一点水'}`, onclick: () => { S.setLevel(i, S.target[i] + d); upd(); later(() => S.play(i), 260); } }, t)))), el('td', { class: 'a', text: Math.round(f(i)[0]) }), el('td', { class: 'b', text: Math.round(f(i)[1]) }))))));
      slot(bd); bd.querySelector('.slot').append(chart());
      bd.append(el('h3', { text: '水位' }), el('div', { class: 'rowb' }, P.map(([k, t]) => el('button', { class: 'btn sm', 'data-k': 'ps-' + k, onclick: () => { S.setLevels(AC.PRESET[k]); if (k === 'scale') S.setMode('tap'); if (k === 'blowScale') S.setMode('blow'); render(); } }, t))));
      bd.append(el('h3', { text: '用力大小' }), el('div', { class: 'seg' }, [[.25, '轻'], [.7, '中'], [1, '重']].map(([x, t]) => el('button', { 'aria-pressed': String(S.force === x), 'data-k': 'f' + t, onclick: () => { S.force = x; upd(); if (A.last) S.play(A.last.i); } }, t))));
      bd.append(el('h3', { text: '玩一玩' }), el('div', { class: 'rowb' }, el('button', { class: 'btn sm', 'data-k': 'lab-song', onclick: () => { S.setLevels(AC.PRESET.scale); upd(); later(() => song(S.mode), 900); } }, `用“${S.mode === 'tap' ? '敲' : '吹'}”奏《欢乐颂》`), el('button', { class: 'btn sm', 'data-k': 'ear', onclick: earStart }, '听音猜瓶')));
    }
    layer.append(el('nav', { class: 'steps lab', 'aria-label': '慢动作' }, spdBar()), el('section', { class: 'pan', 'aria-label': '自由实验台' }, bd)); tools(); placeWave(); marks();
  }
  function earStart() { stopTimers(); S.quiet(); A.ear = { on: true, score: 0, n: 0, msg: null }; S.clearMarks(); S.edit = []; earNew(); }
  function earNew() { const e = A.ear; let i; do { i = Math.random() * 5 | 0; } while (i === e.i); e.i = i; e.on = true; e.msg = null; w1.textContent = '？号瓶'; w2.textContent = ''; drawWave(0); render(); later(earPlay, 350); }
  function earPlay() { const e = A.ear; if (!e) return; const f = AC.freq(S.mode, S.target[e.i]); SND[S.mode](f, .7, 0, 0); onPlay(e.i, S.mode, f, .7); }
  function earGuess(i) { const e = A.ear; e.n++; e.on = false; if (i === e.i) { e.score++; e.msg = [`对了，就是 <b>${CN[i]}</b>！`, '']; K.Sound.play('ok'); } else { e.msg = [`这次是 <b>${CN[e.i]}</b>，你点的是 ${CN[i]}。再敲两只比一比。`, 'bad']; K.Sound.play('err'); } later(() => S.play(e.i), 500); render(); }
  function earPanel(bd) { const e = A.ear; bd.append(el('h2', { text: '听音猜瓶' }), el('p', { text: `现在用“${S.mode === 'tap' ? '敲' : '吹'}”。听声音，或者看波形密不密，再点你猜的瓶子。` })); slot(bd); if (e.msg) bd.append(res(...e.msg)); bd.append(el('p', { text: `猜对 ${e.score} 次 / 共 ${e.n} 次` }), el('div', { class: 'rowb' }, e.on ? el('button', { class: 'btn sm pri', 'data-k': 'ear-play', onclick: earPlay }, '再听一次') : el('button', { class: 'btn sm pri', 'data-k': 'ear-next', onclick: earNew }, '下一个'), el('button', { class: 'btn sm', 'data-k': 'ear-exit', onclick: () => open('lab') }, '回到实验台'))); }

  /* ---------- 首页与切换 ---------- */
  function open(mode, quick) {
    stopTimers(); S.quiet(); A.ear = null; A.call = null; if (A.pen) penOff(); A.mode = mode; A.last = null; w1.textContent = '点一下瓶子'; w2.textContent = '';
    if (mode === 'learn' || mode === 'class') { A.R = {}; A.list = D.steps.filter(s => !quick || s.quick); A.quick = quick; A.idx = 0; enter(); return; }
    S.setColor(0, 'aqua'); S.rate = .55; S.tune = null; S.force = .7; S.show.air = false; S.setMode('tap'); S.setLevels(AC.PRESET.stairs);
    if (mode === 'lab') { S.show.pitch = true; S.marks = { tap: [1, 1, 1, 1, 1], blow: [1, 1, 1, 1, 1] }; S.edit = [1, 1, 1, 1, 1]; render(); view('wide'); insets(); }
    else { S.show.pitch = false; S.clearMarks(); S.edit = []; render(); view('hero'); insets(); }
  }
  function home() {
    const n = D.steps.filter(s => store.data.done[s.id]).length;
    layer.append(el('main', { class: 'home' }, el('div', { class: 'ent' },
      el('button', { class: 'btn pri', 'data-k': 'learn', onclick: () => open('learn') }, '自己探索', el('small', { text: n ? `10 步闯关 · 做过 ${n} 步` : '先猜再试，10 步闯关' })),
      el('button', { class: 'btn', 'data-k': 'class', onclick: pickClass }, '课堂演示', el('small', { text: '大字、计票、提问提示' })),
      el('button', { class: 'btn', 'data-k': 'lab', onclick: () => open('lab') }, '自由实验', el('small', { text: '随便调水，听音猜瓶' }))),
      el('div', { class: 'foot' }, el('button', { 'data-k': 'series', onclick: series }, `${D.series.topic}第 ${D.series.now + 1} 课`), el('button', { 'data-k': 'parent', onclick: parent }, '给家长和老师'))));
  }
  function pickClass() { const m = q => D.steps.filter(s => !q || s.quick).reduce((a, s) => a + s.t.min, 0); K.modal({ title: '课堂演示', body: el('div', {}, el('p', { text: `速讲版 ${D.steps.filter(s => s.quick).length} 步，约 ${m(true)} 分钟；完整版 ${D.steps.length} 步，约 ${m(false)} 分钟，多了调音和迁移练习。时间是设计值，请按班级情况调整。` }), el('p', { text: '翻页笔或 ← → 换步，数字键 1～5 发声，N 看提问提示，P 画笔，F 全屏。' })), actions: [{ label: '速讲版', value: 'q' }, { label: '完整版', value: 'f', primary: true }] }).then(v => { if (v) open('class', v === 'q'); }); }
  function series() { const s = D.series; K.modal({ title: '这节课在哪里', body: el('div', {}, el('h3', { text: '按专题：由浅入深' }), el('ol', { class: 'path' }, s.list.map((t, i) => el('li', { class: i === s.now ? 'now' : '' }, t, el('span', { text: i === s.now ? '正在学' : '计划中' })))), el('h3', { text: '按上课内容：可以配合这些主题' }), el('ul', { class: 'path nb' }, s.book.map(b => el('li', {}, b[0], el('span', { text: b[1] })))), el('p', { style: { fontSize: '14px' }, text: '适合小学三至六年级学习声音时使用。本课件为原创，与任何教材出版方无关。' })) }); }
  function parent() { const p = D.parent; K.modal({ title: '给家长和老师', body: el('div', {}, el('h3', { text: '孩子会学到' }), el('p', { html: p.learn }), el('h3', { text: '可以这样问' }), el('ul', { class: 'pts' }, p.ask.map(t => el('li', { text: t }))), el('h3', { text: '回家做一做' }), el('p', { html: p.home }), el('h3', { text: '注意安全' }), el('p', { text: p.safe }), el('h3', { text: '画面和声音怎么来的' }), el('p', { text: p.model })) }); }

  /* ---------- 顶栏 ---------- */
  function setLight() { document.documentElement.classList.add('light'); }
  function renderTop() {
    K.clear(top); top.classList.toggle('stp', A.mode !== 'home'); const ib = (n, t, f, k, on) => K.iconBtn(n, t, f, { class: 'ib', 'data-k': k, 'aria-pressed': on === undefined ? null : String(on) });
    const [t1, t2] = D.product.sub.split('·').map(x => x.trim()), sub = A.mode === 'home' ? D.hook.replace('\n', '') : { learn: '自己探索', class: '课堂演示' + (A.quick ? ' · 速讲版' : ''), lab: '自由实验' }[A.mode] + (A.mode !== 'lab' && step() ? ` · ${A.idx + 1} / ${A.list.length}` : '');
    if (A.mode !== 'home') top.append(ib('home', '回首页', () => open('home'), 'home'));
    top.append(el('div', { class: 'brand' }, el('div', { class: 'tagz' }, el('span', { text: t1 }), el('span', { text: t2 })), el('h1', { tabindex: '-1' }, D.product.title), el('div', { class: 'sub', text: sub })));
    const tl = el('div', { class: 'tools' });
    if (cls()) tl.append(ib('note', '提问提示（N）', () => { A.notes = !A.notes; upd(); renderTop(); const n = $('[data-k=notes]'); if (n) n.scrollIntoView({ block: 'nearest' }); }, 'note', A.notes), ib('pen', '画笔（P）', () => A.pen ? penOff() : penOn(), 'pen', !!A.pen), document.documentElement.requestFullscreen ? ib('full', '全屏（F）', full, 'full') : null);
    tl.append(ib(set.muted ? 'mute' : 'sound', set.muted ? '打开声音' : '静音', () => { set.muted = !set.muted; K.applySettings(set); if (set.muted) SND.pourOff(); store.save(); renderTop(); }, 'mute'), ib('gear', '设置', settings, 'gear'));
    top.append(tl);
  }
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => K.toast('这个浏览器不允许全屏')); };
  function applyQ() { if (set.q === 'auto') S.E.setQuality(Math.min(innerWidth, innerHeight) < 600 ? 'mid' : 'high', true); else S.E.setQuality(set.q, false); S.setTheme(1); }
  function settings() {
    const row = (t, c) => el('div', { class: 'setr' }, el('span', { text: t }), c), seg = (o, val, f) => { const g = el('div', { class: 'seg' }, o.map(([x, t]) => el('button', { 'data-k': 'set-' + x, 'aria-pressed': String(x === val), onclick: e => { g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); f(x); store.save(); } }, t))); return g; };
    K.modal({ title: '设置', body: el('div', {}, row('画质（卡顿就调低）', seg([['auto', '自动'], ['high', '高'], ['mid', '中'], ['low', '低']], set.q, x => { set.q = x; applyQ(); })), row('减少镜头移动', seg([['on', '开'], ['off', '关']], set.reduceMotion ? 'on' : 'off', x => { set.reduceMotion = x === 'on'; K.applySettings(set); })), row('学习记录只存在这台设备上', el('button', { class: 'btn sm', 'data-k': 'wipe', onclick: () => K.confirm('清除学习记录？', '做过的步骤会清空，设置保留。', '清除').then(y => { if (y) { store.data.done = {}; store.save(); if (A.mode === 'home') render(); K.toast('已清除'); } }) }, '清除'))) });
  }
  /* ---------- 画笔 ---------- */
  function penOn() {
    const c = el('canvas', { class: 'pen', 'data-k': 'pen-canvas' }), g = c.getContext('2d'), k = devicePixelRatio || 1; c.width = innerWidth * k; c.height = innerHeight * k; g.lineWidth = 6 * k; g.lineCap = g.lineJoin = 'round'; let col = '#ff5a4a', on = null; const bar = el('div', { class: 'pbar', role: 'toolbar', 'aria-label': '画笔' });
    ['#ff5a4a', '#ffd23f', '#37d6e0', '#ffffff'].forEach((x, i) => bar.append(el('button', { class: 'c', 'aria-label': ['红', '黄', '青', '白'][i], 'aria-pressed': String(!i), onclick: e => { col = x; bar.querySelectorAll('.c').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); } }, el('i', { style: { background: x } })))); bar.append(el('button', { onclick: () => g.clearRect(0, 0, c.width, c.height) }, '擦掉'), el('button', { 'data-k': 'pen-off', onclick: penOff }, '收起'));
    c.addEventListener('pointerdown', e => { on = [e.clientX * k, e.clientY * k]; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (!on) return; g.strokeStyle = col; g.beginPath(); g.moveTo(...on); on = [e.clientX * k, e.clientY * k]; g.lineTo(...on); g.stroke(); }); c.addEventListener('pointerup', () => on = null); c.addEventListener('pointercancel', () => on = null);
    A.pen = { c, bar }; root.append(c, bar); renderTop();
  }
  function penOff() { if (!A.pen) return; A.pen.c.remove(); A.pen.bar.remove(); A.pen = null; renderTop(); }

  addEventListener('keydown', e => {
    if (K.modalOpen || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (/^[1-5]$/.test(k)) { SND.unlock(); onTap(+k - 1); } if (!['learn', 'class'].includes(A.mode)) return;
    if (['ArrowRight', 'PageDown'].includes(k)) { if (cls() || st().done) go(A.idx + 1); e.preventDefault(); } if (['ArrowLeft', 'PageUp'].includes(k)) { go(A.idx - 1); e.preventDefault(); }
    if (cls()) { const c = { n: 'note', p: 'pen', f: 'full' }[k.toLowerCase()]; if (c) { const b = $(`[data-k=${c}]`); if (b) b.click(); } if (k === 'Escape') penOff(); }
  });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { placeWave(); insets(); if (A.pen) { penOff(); penOn(); } }, 120); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopTimers(); SND.pourOff(); } });
  document.documentElement.classList.add('light'); S.onReady = () => { insets(true); S.view(A.mode === 'home' ? 'hero' : A.view, 2, true); };
  A.ready = true; S.begin(AC.PRESET.stairs, set.light, set.q === 'auto' ? null : set.q); open('home'); insets(true); S.view('hero', 2, true);
  Object.assign(A, { go, open, step, st, song, insets });
})();
