/* ==========================================================
   儿童互动科学馆 · 共享运行时
   DOM 工具、存档、声音、路由、弹窗、记录（证据）引擎。
   不含任何科学模型和关卡内容，两款构建时各自打包一份。
   ========================================================== */
"use strict";
const K = {};

/* ---------------- DOM ---------------- */
K.el = function (tag, attrs, ...kids) {
  const e = document.createElement(tag);
  K._attrs(e, attrs); K._kids(e, kids); return e;
};
K.svg = function (tag, attrs, ...kids) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  K._attrs(e, attrs); K._kids(e, kids); return e;
};
K._attrs = function (e, a) {
  if (!a) return;
  for (const k in a) {
    const v = a[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.setAttribute('class', v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
};
K._kids = function (e, kids) {
  for (const c of kids.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
};
K.clear = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
K.$ = (s, r = document) => r.querySelector(s);
K.clone = o => JSON.parse(JSON.stringify(o));
K.round = (x, n = 2) => { const p = Math.pow(10, n); return Math.round(x * p) / p; };
K.snap = (x, s = 0.5) => Math.round(x / s) * s;
K.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
K.fmt = function (x, n = 1) { // 读数：整数不带小数，其余保留 n 位
  const r = K.round(x, n); const s = Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(n);
  return s === '-0' ? '0' : s.replace('-', '−');
};
K.signed = function (x, n = 1) { const s = K.fmt(x, n); return x > 1e-9 ? '+' + s : s; };
K.uid = () => Math.random().toString(36).slice(2, 9);
K.now = () => Date.now();

/* ---------------- 图标（线性，原创） ---------------- */
K.ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>',
  reset: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-3h4l1.5 3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  hint: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>',
};
K.icon = function (name, extra) {
  const s = K.svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: extra || '' });
  s.innerHTML = K.ICONS[name] || ''; return s;
};
K.iconBtn = function (name, label, onclick, attrs) {
  return K.el('button', Object.assign({ class: 'icon-btn', 'aria-label': label, title: label, onclick }, attrs || {}), K.icon(name));
};

/* ---------------- 存档：按产品与版本隔离 ---------------- */
K.makeStore = function (key, defaults) {
  const st = { key, available: true, data: null, warned: false };
  let raw = null;
  try {
    const probe = key + '.probe';
    window.localStorage.setItem(probe, '1'); window.localStorage.removeItem(probe);
    raw = window.localStorage.getItem(key);
  } catch (e) { st.available = false; }
  let parsed = null;
  if (raw) { try { parsed = JSON.parse(raw); } catch (e) { parsed = null; } }
  st.data = (parsed && parsed.v === defaults.v) ? Object.assign(K.clone(defaults), parsed) : K.clone(defaults);
  st.save = function () {
    if (!st.available) return false;
    try { window.localStorage.setItem(key, JSON.stringify(st.data)); return true; }
    catch (e) { st.available = false; K.toast('存档空间不可用，本次进度不会保存'); return false; }
  };
  st.wipe = function () {
    st.data = K.clone(defaults);
    if (st.available) { try { window.localStorage.removeItem(key); } catch (e) { } }
  };
  return st;
};

/* 页面很忙时刷新，浏览器偶尔会给新页面一个空存储（磁盘上的数据还在，再载入一次就恢复）。
   用 window.name 记住“这个标签页存过进度”：存过却读到空，就自动重新载入，最多 5 次、间隔逐次加长。返回 true 表示正在重载。 */
K.recoverStore = function (st) {
  const TAG = 'kejian:' + st.key; let has = false; try { has = window.localStorage.getItem(st.key) !== null; } catch (e) { return false; }
  const left = window.name === TAG ? 0 : window.name.indexOf(TAG + ':retry') === 0 ? +window.name.slice(TAG.length + 6) || 1 : -1;
  if (!has && left >= 0 && left < 5) { window.name = TAG + ':retry' + (left + 1); setTimeout(() => window.location.reload(), left * 200); return true; }
  window.name = has ? TAG : ''; const save = st.save; st.save = function () { const ok = save(); if (ok) window.name = TAG; return ok; };
  return false;
};

/* ---------------- 声音：WebAudio 合成，无外部文件 ---------------- */
K.Sound = (function () {
  let ctx = null;
  const S = { muted: false };
  function ac() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { ctx = new C(); } catch (e) { ctx = null; } return ctx;
  }
  function tone(f, t0, dur, type, vol) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime + t0);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, c.currentTime + t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02);
  }
  S.play = function (name) {
    if (S.muted) return;
    const c = ac(); if (!c) return; if (c.state === 'suspended') c.resume();
    switch (name) {
      case 'tap': tone(660, 0, .06, 'triangle', .07); break;
      case 'tick': tone(980, 0, .03, 'square', .025); break;
      case 'snap': tone(520, 0, .05, 'triangle', .08); tone(780, .04, .07, 'triangle', .06); break;
      case 'ok': tone(660, 0, .12, 'sine', .12); tone(880, .1, .16, 'sine', .12); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .09, .22, 'sine', .12)); break;
      case 'err': tone(300, 0, .12, 'triangle', .1); tone(240, .1, .16, 'triangle', .08); break;
      case 'shot': tone(1400, 0, .04, 'square', .04); tone(900, .05, .08, 'triangle', .06); break;
      case 'on': tone(440, 0, .05, 'triangle', .06); tone(880, .03, .1, 'sine', .08); break;
      case 'off': tone(500, 0, .06, 'triangle', .06); tone(260, .04, .1, 'sine', .06); break;
    }
  };
  return S;
})();

/* ---------------- 无障碍播报 / 提示 / 弹窗 ---------------- */
K.live = null;
K.announce = function (msg) {
  if (!K.live) { K.live = K.el('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' }); document.body.appendChild(K.live); }
  K.live.textContent = ''; setTimeout(() => { K.live.textContent = msg; }, 30);
};
K.toast = function (msg) {
  let t = K.$('.toast');
  if (!t) { t = K.el('div', { class: 'toast', role: 'status' }); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show'); clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2400);
};
K.modalOpen = 0;
K.modal = function ({ title, body, actions, dismiss = true, cls }) {
  return new Promise(res => {
    const prev = document.activeElement;
    const box = K.el('div', { class: 'modal ' + (cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '提示' });
    const wrap = K.el('div', { class: 'modal-wrap' }, box);
    if (title) box.appendChild(K.el('h2', { text: title }));
    if (body) box.appendChild(typeof body === 'string' ? K.el('p', { html: body }) : body);
    const acts = K.el('div', { class: 'actions' });
    const close = v => { wrap.remove(); K.modalOpen--; document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); res(v); };
    (actions || [{ label: '好的', value: true, primary: true }]).forEach(a => {
      acts.appendChild(K.el('button', { class: 'btn ' + (a.primary ? 'primary' : a.danger ? 'ghost' : ''), 'data-value': String(a.value), onclick: () => close(a.value) }, a.label));
    });
    box.appendChild(acts);
    const onKey = e => { if (e.key === 'Escape' && dismiss) { e.stopPropagation(); close(null); } };
    document.addEventListener('keydown', onKey, true);
    if (dismiss) wrap.addEventListener('click', e => { if (e.target === wrap) close(null); });
    document.body.appendChild(wrap); K.modalOpen++;
    setTimeout(() => { const f = box.querySelector('.btn.primary') || box.querySelector('button'); if (f) f.focus(); }, 30);
  });
};
K.confirm = (title, text, yes = '确定', no = '取消') =>
  K.modal({ title, body: text, actions: [{ label: no, value: false }, { label: yes, value: true, primary: true }] });

/* 讲话框：face + 文本，可带状态色 */
K.sayBox = function (text, kind, face) {
  const s = K.el('div', { class: 'say ' + (kind || ''), role: 'status', 'aria-live': 'polite' },
    K.el('span', { class: 'face', 'aria-hidden': 'true', text: face || ({ ok: '🎉', warn: '🔍', bad: '🤔', info: '💡' }[kind] || '🙂') }),
    K.el('div', { class: 'grow', html: text }));
  return s;
};

/* ---------------- 设置（静音 / 减少动态） ---------------- */
K.applySettings = function (st) {
  K.Sound.muted = !!st.muted;
  document.documentElement.classList.toggle('reduce', !!st.reduceMotion);
};
K.reduced = function () {
  return document.documentElement.classList.contains('reduce') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
};

/* ---------------- 路由 ---------------- */
K.Router = function (root, onChange) {
  const R = { stack: [], screens: {}, cur: null, cleanup: null };
  R.add = (name, fn) => { R.screens[name] = fn; };
  R.render = function (entry) {
    if (R.cleanup) { try { R.cleanup(); } catch (e) { console.error(e); } }
    R.cleanup = null; K.clear(root);
    const out = R.screens[entry.name](entry.params || {}, R);
    const node = out && out.node ? out.node : out;
    R.cleanup = out && out.cleanup ? out.cleanup : null;
    root.appendChild(node); R.cur = entry;
    if (onChange) onChange(entry);
    const h = root.querySelector('h1,[data-autofocus]'); if (h && h.focus) h.focus({ preventScroll: true });
  };
  R.go = function (name, params, opt) {
    const entry = { name, params: params || {} };
    if (opt && opt.replace) R.stack[R.stack.length - 1] = entry; else R.stack.push(entry);
    R.render(entry);
  };
  R.back = function () {
    if (R.stack.length > 1) { R.stack.pop(); R.render(R.stack[R.stack.length - 1]); }
    else R.go('home', {}, { replace: true });
  };
  R.reset = function (name, params) { R.stack = []; R.go(name, params); };
  return R;
};

/* ---------------- 顶栏 ---------------- */
K.topbar = function ({ title, sub, onBack, extra, app }) {
  const bar = K.el('header', { class: 'topbar' });
  if (onBack) bar.appendChild(K.iconBtn('back', '返回', onBack, { 'data-k': 'back' }));
  bar.appendChild(K.el('h1', { class: 'title', tabindex: '-1', style: { margin: 0 } }, title, sub ? K.el('small', { text: sub }) : null));
  if (extra) extra.forEach(x => bar.appendChild(x));
  if (app) {
    const mb = K.iconBtn(app.store.data.settings.muted ? 'mute' : 'sound', app.store.data.settings.muted ? '打开声音' : '静音', () => {
      const s = app.store.data.settings; s.muted = !s.muted; K.applySettings(s); app.store.save();
      K.clear(mb).appendChild(K.icon(s.muted ? 'mute' : 'sound'));
      mb.setAttribute('aria-label', s.muted ? '打开声音' : '静音'); mb.title = mb.getAttribute('aria-label');
      K.toast(s.muted ? '已静音' : '声音已打开');
    }, { 'data-k': 'mute' });
    bar.appendChild(mb);
    bar.appendChild(K.iconBtn('gear', '设置', () => app.router.go('settings'), { 'data-k': 'settings' }));
  }
  return bar;
};

/* 步骤条 */
K.stepper = function (steps, cur, doneUpTo, onPick) {
  const nav = K.el('nav', { class: 'stepper', 'aria-label': '查案步骤' });
  steps.forEach((s, i) => {
    const can = i <= doneUpTo + 1;
    const b = K.el('button', {
      class: i <= doneUpTo ? 'done' : '', 'aria-current': i === cur ? 'step' : null, disabled: can ? null : true,
      'data-step': s.id, onclick: () => can && onPick(i)
    }, K.el('i', { text: i <= doneUpTo ? '✓' : String(i + 1) }), s.label);
    nav.appendChild(b);
  });
  return nav;
};

/* 分段按钮 */
K.seg = function (opts, val, onPick, label) {
  const g = K.el('div', { class: 'seg', role: 'group', 'aria-label': label || '' });
  opts.forEach(([v, t]) => g.appendChild(K.el('button', { 'aria-pressed': String(v === val), 'data-v': String(v), onclick: () => onPick(v) }, t)));
  return g;
};
K.toggle = function (label, on, onFlip, attrs) {
  const b = K.el('button', Object.assign({ class: 'toggle', 'aria-pressed': String(!!on), onclick: () => { const n = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(n)); onFlip(n); } }, attrs || {}), K.el('i'), label);
  return b;
};

/* ---------------- 撤销栈 ---------------- */
K.History = function (limit = 60) {
  const H = { stack: [] };
  H.push = s => { H.stack.push(K.clone(s)); if (H.stack.length > limit) H.stack.shift(); };
  H.pop = () => H.stack.pop();
  H.clear = () => { H.stack = []; };
  H.size = () => H.stack.length;
  return H;
};

/* ---------------- 记录引擎 ----------------
   孩子先“记下之前”，改一个条件，再“记下之后”，生成一张不可改的对比卡。
   每张卡：案件、版本、装置、前后条件、观测、改变了什么。
   product.diff(before, after) -> {changes:[{key,text,delta}], text}
   ------------------------------------------- */
K.makeCard = function ({ caseId, version, bench, before, after, diff, extra }) {
  return Object.freeze({
    id: 'c' + K.uid(), caseId, version, bench, at: K.now(),
    before: Object.freeze(K.clone(before)), after: Object.freeze(K.clone(after)),
    changes: Object.freeze(K.clone(diff.changes)), text: diff.text, extra: extra ? K.clone(extra) : null
  });
};

/* 简易补间动画（用于回放），尊重减少动态 */
K.animate = function (dur, step, done) {
  if (K.reduced()) { step(1); if (done) done(); return () => { }; }
  let stop = false; const t0 = performance.now();
  function f(t) { if (stop) return; const k = Math.min(1, (t - t0) / dur); step(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) requestAnimationFrame(f); else if (done) done(); }
  requestAnimationFrame(f); return () => { stop = true; };
};

/* 彩纸庆祝（减少动态时跳过） */
K.confetti = function (host) {
  if (K.reduced()) return;
  const c = K.el('canvas', { 'aria-hidden': 'true', style: { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 70 } });
  document.body.appendChild(c); const g = c.getContext('2d'); const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
  const cols = ['#ffc24b', '#ff8a3d', '#3ec7b4', '#7b8cff', '#ff6b9a', '#ffffff'];
  const ps = Array.from({ length: 90 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 18 * devicePixelRatio, vy: (-8 - Math.random() * 12) * devicePixelRatio, r: (4 + Math.random() * 5) * devicePixelRatio, a: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
  let n = 0;
  (function f() { g.clearRect(0, 0, W, H); ps.forEach(p => { p.vy += .45 * devicePixelRatio; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.a += .2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }); if (++n < 90) requestAnimationFrame(f); else c.remove(); })();
};
