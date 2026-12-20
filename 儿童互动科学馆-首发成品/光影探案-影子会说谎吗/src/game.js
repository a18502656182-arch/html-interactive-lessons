/* ==========================================================
   光影实验室 · 探案篇《影子会说谎吗》——案件引擎与页面
   每个案件是 content.json 里的一条数据：两种说法、两个复原台、隐藏的真实现场、记录员做的那一次测试。
   现场记录、复原台读数、证据卡、判定全部由同一个 Shadow 计算器算出。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, cases: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const router = K.Router(document.getElementById('app'), e => { if (['case', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); } });
  const APP = { store, router }; window.__APP = APP;
  const U = LUI.make({ N, store, router, APP, D });
  const { obs, near, fmt, one, describe, describeOutlines, explain, readouts, nudgeBar, viewBar, screen } = U;

  /* ---------------- 案件通用判定 ---------------- */
  const STEPS = [{ id: 'scene', label: '现场' }, { id: 'guess', label: '猜想' }, { id: 'probe', label: '取证' }, { id: 'check', label: '核对' }, { id: 'close', label: '结案' }];
  const caseById = id => D.cases.find(c => c.id === id);
  function caseState(id, ver) {
    const c = store.data.cases[id] || (store.data.cases[id] = {});
    return c[ver] || (c[ver] = { step: 0, maxStep: 0, hyp: null, choice: null, bench: null, benches: {}, photos: [], reproduced: {}, reveal: false, sel: [], closed: false, helps: 0, fb: null });
  }
  /* 复原到现场：轮廓（位置、宽度、道数）一致、没有遮片，指定的灯在指定位置 */
  function reproduced(c, sc) {
    if (sc.lamps.some(l => l.covered)) return false;
    const o = obs(sc).outlines, t = c.repro.outlines;
    if (o.length !== t.length || !t.every((x, i) => near(o[i].center, x.center) && near(o[i].width, x.width))) return false;
    return Object.entries(c.repro.lamps || {}).every(([id, x]) => { const l = sc.lamps.find(q => q.id === id); return l && near(l.x, x); });
  }
  function applyTest(sc, t) {
    const s = K.clone(sc);
    if (t.kind === 'lamp-move') s.lamps.find(l => l.id === t.id).x += t.delta;
    if (t.kind === 'cover') s.lamps.find(l => l.id === t.id).covered = true;
    if (t.kind === 'prop-depth') s.props.find(p => p.id === t.id).d = t.to;
    return s;
  }
  function testText(t) {
    if (t.kind === 'lamp-move') return `把${N[t.id]}${t.delta > 0 ? '向右' : '向左'}挪了 ${Math.abs(t.delta)} 格`;
    if (t.kind === 'cover') return `用遮片挡住了${N[t.id]}位的出光口`;
    return `把${N[t.id]}挪到了离灯 ${t.to} 格`;
  }
  function frames(c, v) {
    const V = c.versions[v], truth = c.truth[V.answer], fs = [];
    if (c.rehearsal) fs.push({ scene: c.rehearsal, cap: '彩排：' + describeOutlines(c.rehearsal) });
    fs.push({ scene: truth, cap: (c.rehearsal ? '演出：' : '现场：') + describeOutlines(truth) });
    const after = applyTest(truth, V.test);
    fs.push({ scene: after, gated: true, cap: `记录员${testText(V.test)}后：<b>${describeOutlines(after)}</b>` });
    return fs;
  }
  function validCard(card, c, v) {
    const t = c.versions[v].test;
    if (!card.before) return { ok: false, photo: true, msg: c.photoMsg };
    if (!reproduced(c, card.before)) return { ok: false, msg: `这张对比卡开始时${describeOutlines(card.before)}${card.before.lamps.some(l => l.covered) ? '，还挡着遮片' : ''}，和现场没对齐。` };
    if (card.changes.length !== 1) return { ok: false, msg: `这张对比卡一次改了 ${card.changes.length} 样东西，分不清是谁造成的。` };
    const ch = card.changes[0];
    if (ch.kind !== t.kind) return { ok: false, msg: `这张对比卡是“${ch.text}”。记录员做的是：${testText(t)}。` };
    if (ch.id !== t.id) return { ok: false, msg: `记录员动的是${N[t.id]}，这张动的是${N[ch.id]}。` };
    if (t.kind === 'lamp-move') {
      if (!near(Math.abs(ch.delta), Math.abs(t.delta))) return { ok: false, msg: '记录里灯只走了一格。' };
      if (Math.sign(ch.delta) !== Math.sign(t.delta)) return { ok: false, msg: `记录里灯是${t.delta > 0 ? '向右' : '向左'}挪的。` };
    }
    if (t.kind === 'cover' && !ch.covered) return { ok: false, msg: `记录员是挡上了遮片，不是拿开。` };
    if (t.kind === 'prop-depth' && !near(card.after.props.find(p => p.id === t.id).d, t.to)) return { ok: false, msg: `记录里${N[t.id]}被挪到了离灯 ${t.to} 格。` };
    return { ok: true };
  }
  function wrongHyp(cards, c, v) {
    const V = c.versions[v], rec = applyTest(c.truth[V.answer], V.test);
    return `对照一下：记录员${testText(V.test)}后，记录里是“<b>${describeOutlines(rec)}</b>”。` + cards.map(cd => `复原台${c.benches[cd.bench].short}做同样的事后是“${describeOutlines(cd.after)}”`).join('；') + '。哪一个和记录一样？';
  }
  function lerpScene(a, b, k) {
    const s = K.clone(b);
    s.lamps.forEach(l => { const la = a.lamps.find(q => q.id === l.id); if (la) { l.x = la.x + (l.x - la.x) * k; if (!!la.covered !== !!l.covered) l.covered = k < .5 ? la.covered : l.covered; if (la.on !== l.on) l.on = k < .5 ? la.on : l.on; } });
    s.props.forEach(q => { const pa = a.props.find(z => z.id === q.id); if (pa) { q.d = pa.d + (q.d - pa.d) * k; q.w = pa.w + (q.w - pa.w) * k; q.x = pa.x + (q.x - pa.x) * k; } });
    if (a.props.length !== b.props.length || a.props.some(p => !b.props.find(q => q.id === p.id))) return k < .5 ? K.clone(a) : K.clone(b);
    return s;
  }
  const caseStatus = (id, ver) => { const s = (store.data.cases[id] || {})[ver]; return s ? (s.closed ? 'closed' : s.maxStep > 0 ? 'open' : 'new') : 'new'; };

  /* ======================= 首页 ======================= */
  router.add('home', () => {
    const H = D.home; let mode = 'near', moved = false;
    const scOf = () => { const s = K.clone(H.scenes[mode]); s.lamps[0].x = moved ? 1 : 0; return s; };
    const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    const setBadge = () => { const o = one(stage.scene); const base = one(H.scenes[mode]); badge.innerHTML = moved ? `灯右挪 1 格：影子中心 <b>${fmt(o.center)}</b>，跑了 <b>${fmt(Math.abs(o.center - base.center))}</b> 格` : `影子宽 <b>${fmt(o.width)}</b> 格 · 中心 <b>${fmt(o.center)}</b>`; };
    const stage = STAGE3D.Stage({ scene: scOf(), edit: {}, names: N, explain: true, onChange: () => setBadge() });
    const segBox = K.el('div', { class: 'home-seg' });
    const renderSeg = () => { K.clear(segBox); segBox.append(
      K.seg([['near', '摆法甲：小兔挪近了'], ['big', '摆法乙：换成大兔']], mode, v => { mode = v; stage.setScene(scOf(), true); setBadge(); renderSeg(); }, '两种摆法'),
      K.el('button', { class: 'btn small', 'data-k': 'home-move', onclick: () => { moved = !moved; stage.setScene(scOf(), true); setBadge(); renderSeg(); K.Sound.play('tick'); } }, moved ? '灯挪回正中' : '灯右挪 1 格')); };
    renderSeg(); setBadge();
    const last = store.data.last, closedN = D.cases.reduce((n, c) => n + ['main', 'retest'].filter(v => caseStatus(c.id, v) === 'closed').length, 0);
    const node = screen('home', K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, stage.el), segBox,
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-cases', onclick: () => router.go('cases') }, '开始查案', K.el('small', { text: `5 个案件 · 每案带复验 · 已结 ${closedN}/10` })),
        K.el('button', { class: 'btn secondary', 'data-k': 'go-puzzle', onclick: () => router.go('puzzle') }, '我来出一题', K.el('small', { text: '定格一个影子，交给家人还原' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次') : null,
        K.el('button', { class: 'btn small', 'data-k': 'go-progress', onclick: () => router.go('progress') }, '我的结案记录'),
        K.el('button', { class: 'btn small', 'data-k': 'go-parent', onclick: () => router.go('parent') }, '家长看这里')));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 案卷 ======================= */
  router.add('cases', () => {
    const grid = K.el('div', { class: 'path' });
    D.cases.forEach((c, i) => {
      const m = caseStatus(c.id, 'main'), r = caseStatus(c.id, 'retest');
      grid.appendChild(K.el('div', { class: 'casefile' + (m === 'closed' ? ' done' : '') },
        K.el('button', { class: 'lv', 'data-k': 'open-' + c.id, onclick: () => router.go('case', { id: c.id, ver: 'main' }) },
          K.el('div', { class: 'num', text: String(i + 1) }),
          K.el('div', {}, K.el('h3', { text: c.title }), K.el('p', { text: c.story.slice(0, 34) + '……' }), K.el('span', { class: 'skill', text: c.skill })),
          m === 'closed' ? K.el('span', { class: 'chip ok state' }, '已结案') : m === 'open' ? K.el('span', { class: 'chip info state' }, '调查中') : null),
        K.el('button', { class: 'retest' + (m === 'closed' ? '' : ' locked'), 'data-k': 'open-' + c.id + '-retest', 'aria-disabled': m === 'closed' ? null : 'true', onclick: () => m === 'closed' ? router.go('case', { id: c.id, ver: 'retest' }) : K.toast('先把主案结案，复验才会出现') },
          K.el('span', { text: '复验' }), K.el('span', { class: 'muted', text: m === 'closed' ? '换了一个条件，照抄上次的答案不灵了' : '主案结案后开放' }),
          r === 'closed' ? K.el('span', { class: 'chip ok' }, '已结案') : null)));
    });
    return screen('', K.topbar({ title: '案卷', sub: '自己动手取证', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每个案子都有两种说法，第一张记录两种都能解释。先在两个复原台上复原现场，再做记录员做过的那一次测试，用证据说话。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 案件 ======================= */
  router.add('case', p => {
    const c = caseById(p.id), v = p.ver || 'main', V = c.versions[v];
    const cs = caseState(c.id, v), benchIds = Object.keys(c.benches);
    benchIds.forEach(b => { if (!cs.benches[b]) cs.benches[b] = K.clone(c.benches[b].scene); });
    if (!cs.bench) cs.bench = benchIds[0];
    const hist = {}; benchIds.forEach(b => hist[b] = K.History());
    let msg = '', kind = 'info', stage = null, dock = null, stepNav = null;
    const node = screen('case-screen'), body = K.el('div', { class: 'work case-body' });
    const top = K.topbar({ title: `${c.title}${v === 'retest' ? ' · 复验' : ''}`, sub: c.tag + (v === 'retest' ? ' · 换了一个条件' : ''), onBack: () => router.back(), app: APP });
    node.append(top, body);
    const setStep = i => { cs.step = i; cs.maxStep = Math.max(cs.maxStep, i); store.save(); render(); };
    const hypLabel = id => { const h = c.hyps.find(x => x[0] === id); return h ? `说法${h[1]}` : ''; };

    function recBox(compact) {
      const box = K.el('div', { class: 'recbox', 'data-k': 'record' }, K.el('div', { class: 'rec-head' }, K.el('span', { class: 'rec-dot' }), K.el('b', { text: '现场记录' }), K.el('span', { class: 'muted', text: '记录仪只记下幕布上的轮廓和读数' })));
      const row = K.el('div', { class: 'frames' });
      frames(c, v).forEach(f => {
        if (f.gated && !cs.reveal) { row.appendChild(K.el('div', { class: 'frame locked', 'data-k': 'frame-locked' }, K.el('div', { class: 'lockbox', text: '还有一段记录：先在两个复原台上都复原出现场' }))); return; }
        row.appendChild(K.el('div', { class: 'frame' + (f.gated && cs.justRevealed ? ' new' : '') }, SCREENART.thumb(f.scene, { mode: 'record', w: compact ? 160 : 220, h: compact ? 72 : 99 }), K.el('div', { class: 'cap', html: f.cap })));
      });
      box.append(row, K.el('div', { class: 'row' }, K.el('button', { class: 'btn small', 'data-k': 'replay', onclick: replay }, '▶ 重看现场')));
      return box;
    }
    function replay() {
      const fs = frames(c, v).filter(f => !f.gated || cs.reveal);
      const cv = K.el('canvas', { style: { width: '100%', borderRadius: '12px', display: 'block' } }), cap = K.el('p', { class: 'muted', style: { marginTop: '8px' } });
      K.modal({ title: '现场回放', body: K.el('div', {}, cv, cap), actions: [{ label: '关闭', value: true, primary: true }] });
      const W = () => Math.min(460, innerWidth - 80); let i = 0;
      const play = () => { if (i >= fs.length - 1 || !document.body.contains(cv)) return; const a = fs[i].scene, b = fs[i + 1].scene; cap.innerHTML = fs[i + 1].cap;
        K.animate(1300, k => SCREENART.draw(cv, lerpScene(a, b, k), { mode: 'record', w: W(), dpr: 2 }), () => { i++; setTimeout(play, 800); }); };
      setTimeout(() => { SCREENART.draw(cv, fs[0].scene, { mode: 'record', w: W(), dpr: 2 }); cv.style.width = '100%'; cv.style.height = 'auto'; cap.innerHTML = fs[0].cap; setTimeout(play, 700); }, 50);
    }
    function hypButtons(key) {
      return K.el('div', { class: 'hyps', role: 'group', 'aria-label': '选择说法' }, c.hyps.map(([id, b, t]) =>
        K.el('button', { class: 'hyp', 'aria-pressed': String(cs[key] === id), 'data-k': key + '-' + id, onclick: ev => { cs[key] = cs[key] === id ? null : id; store.save(); K.Sound.play('tap'); ev.currentTarget.parentElement.querySelectorAll('.hyp').forEach(h => h.setAttribute('aria-pressed', String(h.getAttribute('data-k') === key + '-' + cs[key]))); } },
          K.el('span', { class: 'badge', text: b }), K.el('span', { text: t }))));
    }
    /* ---- 取证 ---- */
    const benchScene = () => cs.benches[cs.bench];
    function onBenchChange(before, sc) {
      cs.benches[cs.bench] = K.clone(sc);
      msg = explain(before, sc, true) || ''; kind = 'info';
      const ok = reproduced(c, sc);
      if (ok && !cs.reproduced[cs.bench]) {
        cs.reproduced[cs.bench] = true; msg += `<br><b>复原台${c.benches[cs.bench].short}复原出现场了。</b>`; kind = 'ok'; K.Sound.play('ok');
        if (benchIds.every(b => cs.reproduced[b]) && !cs.reveal) { cs.reveal = true; cs.justRevealed = true; msg += '<br>现场记录多了一段！点“看现场记录”。'; K.toast('新的现场记录出现了'); }
        else if (!benchIds.every(b => cs.reproduced[b])) msg += ' 再去另一个复原台试试。';
      }
      store.save(); renderDock();
    }
    function changeBench(fn) { const b = benchScene(), s = K.clone(b); fn(s); hist[cs.bench].push(b); stage.setScene(s, true); onBenchChange(b, s); }
    function takePhoto() {
      const sc = benchScene(), prev = [...cs.photos].reverse().find(ph => ph.bench === cs.bench), before = prev ? prev.after : null;
      const df = before ? Shadow.diff(before, sc, N) : { changes: [], text: '' };
      if (before && !df.changes.length) { msg = '和上一张一模一样。先改一个条件，再记下。'; kind = 'warn'; K.Sound.play('err'); renderDock(); return; }
      cs.photos.push(K.makeCard({ caseId: c.id, version: v, bench: cs.bench, before, after: sc, diff: df })); K.Sound.play('shot');
      msg = before ? `记下了一张对比卡：${df.text}。${describe(before)} → ${describe(sc)}。` : `拍下了第一张：${describe(sc)}。只做一件事后再记一次，就得到一张对比卡。`;
      kind = 'ok'; store.save(); renderDock();
    }
    function helpMe() {
      cs.helps++;
      const B = c.benches[cs.bench];
      if (!benchIds.every(b => cs.reproduced[b])) {
        if (cs.helps > 1 && !cs.reproduced[cs.bench]) { const before = benchScene(), s = K.clone(c.truth[cs.bench]); hist[cs.bench].push(before); stage.setScene(s, true); onBenchChange(before, s); msg = '示范：我帮你把这个复原台摆回现场的样子了。接下来的记录和对比，要你自己来。<br>' + msg; kind = 'info'; renderDock(); return; }
        msg = `先把影子复原成现场的样子：${describeOutlines(c.truth[V.answer])}。${B.hint}`;
      } else if (!cs.photos.some(x => x.before)) msg = `先按“记下”拍一张，再只做记录员做过的那件事（${testText(V.test)}），再按一次“记下”。`;
      else if (benchIds.some(b => !cs.photos.some(x => x.bench === b && x.before))) msg = '两个复原台都要做同样的测试，才能比较。';
      else msg = '去“核对”，选一个说法，再挑出两个复原台上各一张对比卡。';
      kind = 'info'; renderDock();
    }
    function cardEl(cd, selectable) {
      const sel = cs.sel.includes(cd.id), idx = cs.photos.filter(x => x.bench === cd.bench).indexOf(cd) + 1;
      const pic = K.el('div', { class: 'pic' }, cd.before ? [SCREENART.thumb(cd.before, { w: 84, h: 38 }), K.el('span', { class: 'arr', text: '→' }), SCREENART.thumb(cd.after, { w: 84, h: 38 })] : SCREENART.thumb(cd.after, { w: 172, h: 77 }));
      return K.el(selectable ? 'button' : 'div', {
        class: 'ecard' + (sel ? ' sel' : ''), 'data-card': cd.id, 'aria-pressed': selectable ? String(sel) : null,
        onclick: selectable ? ev => { const on = !cs.sel.includes(cd.id); cs.sel = on ? cs.sel.concat(cd.id) : cs.sel.filter(x => x !== cd.id); ev.currentTarget.classList.toggle('sel', on); ev.currentTarget.setAttribute('aria-pressed', String(on)); K.Sound.play('tap'); store.save(); } : null
      }, K.el('span', { class: 'check', text: '✓' }),
        K.el('div', { class: 'tag' }, K.el('span', { text: `复原台${c.benches[cd.bench].short} · 第 ${idx} 张` }), K.el('span', { text: cd.before ? '对比卡' : '照片' })), pic,
        K.el('div', { class: 'txt', html: cd.before ? `${cd.text}<br>${describe(cd.before)} → <b>${describe(cd.after)}</b>` : describe(cd.after) }),
        cd.changes.length > 1 ? K.el('span', { class: 'chip warn flag', text: `改了 ${cd.changes.length} 样` }) : null);
    }
    function renderDock() {
      if (!dock) return; K.clear(dock);
      const B = c.benches[cs.bench], sc = benchScene();
      dock.appendChild(K.el('div', { class: 'bench-tabs' }, K.seg(benchIds.map(b => [b, `复原台${c.benches[b].short}` + (cs.reproduced[b] ? ' ✓' : '')]), cs.bench, b => { if (b === cs.bench) return; cs.bench = b; msg = ''; store.save(); render(); }, '切换复原台')));
      dock.appendChild(K.el('div', { class: 'bench-title' }, K.el('b', { text: B.label }), K.el('span', { class: 'chip lock', text: B.lock })));
      dock.appendChild(K.sayBox(msg || (cs.reproduced[cs.bench] ? (cs.reveal ? `复原好了。先按“记下”，再只做记录员做过的那件事（${testText(V.test)}），再按“记下”。` : '这个复原台复原好了。再去另一个复原台。') : `先把影子复原成现场的样子：${describeOutlines(c.truth[V.answer])}。`), kind));
      dock.appendChild(readouts(sc, B.edit, null, { outlines: true }));
      const nb = nudgeBar(stage, B.edit); if (nb) dock.appendChild(nb);
      const extra = K.el('div', { class: 'ctl-row' });
      if (B.sizes) extra.appendChild(K.seg(B.sizes.map(w => [w, w === 2 ? '小兔（宽 2）' : '大兔（宽 4）']), sc.props[0].w, w => changeBench(s => { s.props[0].w = w; }), '道具大小'));
      (B.toggles || []).forEach(id => extra.appendChild(K.toggle(`遮住${N[id]}位`, !!sc.lamps.find(l => l.id === id).covered, cv => changeBench(s => { s.lamps.find(l => l.id === id).covered = cv; }), { 'data-k': 'cover-' + id })));
      if (extra.children.length) dock.appendChild(extra);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn primary small', 'data-k': 'photo', onclick: takePhoto }, '记下'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist[cs.bench].size() ? null : true, onclick: () => { const pr = hist[cs.bench].pop(); if (pr) { stage.setScene(pr, true); cs.benches[cs.bench] = pr; msg = '撤销了一步（已经记下的卡片不会变）。'; store.save(); renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'bench-reset', onclick: () => { hist[cs.bench].push(benchScene()); cs.benches[cs.bench] = K.clone(B.scene); stage.setScene(cs.benches[cs.bench], true); msg = '这个复原台回到了开始的样子。'; store.save(); renderDock(); } }, '复原台复位'),
        K.el('button', { class: 'btn small', 'data-k': 'see-record', onclick: () => { cs.justRevealed = false; K.modal({ title: '现场记录', body: recBox(false), actions: [{ label: '回去取证', value: 1, primary: true }] }); } }, '看现场记录'),
        K.el('button', { class: 'btn small', 'data-k': 'help', onclick: helpMe }, '求助')));
      dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '13px', fontWeight: 600 }, text: `我的记录（${cs.photos.length} 张，记下后不会被改动）` }));
      dock.appendChild(K.el('div', { class: 'cards', 'data-k': 'cards' }, cs.photos.length ? cs.photos.slice().reverse().map(cd => cardEl(cd, false)) : K.el('div', { class: 'muted', style: { fontSize: '13px' }, text: '还没有记录。' })));
      dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(3) }, '去核对 →'));
    }
    /* ---- 核对 ---- */
    function submit() {
      const cards = cs.photos.filter(x => cs.sel.includes(x.id));
      const say = (m, k) => { cs.fb = m; cs.fbKind = k || 'bad'; K.Sound.play(k === 'ok' ? 'ok' : 'err'); store.save(); render(); };
      if (!cs.choice) return say('先选一个你认为和记录对得上的说法。', 'warn');
      if (!cs.reveal) return say('先把两个复原台都复原出现场，拿到第二段记录再核对。', 'warn');
      if (!cards.length) return say('从你的记录里挑出能说明问题的卡片，再提交。', 'warn');
      const checks = cards.map(cd => ({ cd, r: validCard(cd, c, v) }));
      if (checks.every(x => x.r.photo)) return say(checks[0].r.msg);
      const bad = checks.find(x => !x.r.ok && !x.r.photo);
      if (bad) return say(`复原台${c.benches[bad.cd.bench].short}的这张：${bad.r.msg}`);
      const good = checks.filter(x => x.r.ok), missing = benchIds.filter(b => !good.some(x => x.cd.bench === b));
      if (missing.length) return say(`还缺复原台${c.benches[missing[0]].short}上的同样测试。两个说法都试过，才能比出谁对。`, 'warn');
      const goodCards = benchIds.map(b => good.find(x => x.cd.bench === b).cd);
      if (cs.choice !== V.answer) return say(wrongHyp(goodCards, c, v));
      cs.closed = true; cs.closedAt = K.now(); cs.keyCards = goodCards.map(x => x.id); cs.fb = null;
      K.Sound.play('win'); K.confetti(); store.save(); setStep(4);
    }
    function closing() {
      const ans = V.answer, last = frames(c, v).slice(-1)[0];
      const keys = (cs.keyCards || []).map(id => cs.photos.find(x => x.id === id)).filter(Boolean);
      const box = K.el('div', { class: 'card closing', 'data-k': 'closing' }, K.el('div', { class: 'closed-stamp', text: '结案' }), K.el('h2', { text: `${hypLabel(ans)}和记录对得上` }), K.el('p', { html: '<b>' + c.done[ans] + '</b>' }),
        K.el('h3', { text: '对照回放：现场记录 vs 你的两张对比卡' }));
      box.appendChild(K.el('div', { class: 'rec-final' }, SCREENART.thumb(last.scene, { mode: 'record', w: 320, h: 143 }), K.el('div', { class: 'muted', style: { fontSize: '13px' }, html: '现场：' + last.cap })));
      const side = K.el('div', { class: 'side' });
      const cvs = keys.map(cd => { const cv = K.el('canvas'); side.appendChild(K.el('div', { class: 'side-item' + (cd.bench === ans ? ' match' : ' miss') }, K.el('b', { text: `复原台${c.benches[cd.bench].short}` + (cd.bench === ans ? ' · 对得上' : ' · 对不上') }), cv, K.el('div', { class: 'muted', style: { fontSize: '12.5px' }, html: `${cd.text}<br>${describe(cd.before)} → <b>${describe(cd.after)}</b>` }))); return { cv, cd }; });
      box.appendChild(side);
      let k = 0; const loop = () => { if (!document.body.contains(box)) return; K.animate(1100, t => cvs.forEach(({ cv, cd }) => SCREENART.draw(cv, lerpScene(cd.before, cd.after, k % 2 ? 1 - t : t), { w: Math.max(140, Math.min(300, (innerWidth - 90) / 2)), dpr: 2, measure: true })), () => { k++; setTimeout(loop, 800); }); };
      setTimeout(loop, 200);
      box.append(K.sayBox(c.closing, 'ok'), K.el('div', { class: 'parent-q', text: '家长可以追问：' + c.parentQ }),
        K.el('div', { class: 'row', style: { marginTop: '10px' } },
          v === 'main' ? K.el('button', { class: 'btn primary grow', 'data-k': 'to-retest', onclick: () => router.go('case', { id: c.id, ver: 'retest' }, { replace: true }) }, '开始复验 →') : null,
          v === 'retest' && D.cases[D.cases.indexOf(c) + 1] ? K.el('button', { class: 'btn primary grow', 'data-k': 'next-case', onclick: () => router.go('case', { id: D.cases[D.cases.indexOf(c) + 1].id, ver: 'main' }, { replace: true }) }, '下一个案件 →') : null,
          K.el('button', { class: 'btn', 'data-k': 'to-cases', onclick: () => router.back() }, '回到案卷')));
      return box;
    }
    function render() {
      if (stage) { stage.destroy(); stage = null; } dock = null; K.clear(body); if (stepNav) stepNav.remove();
      stepNav = K.stepper(STEPS, cs.step, cs.closed ? 4 : Math.min(cs.maxStep, 3) - 1, i => { if (i === 4 && !cs.closed) return; setStep(i); });
      top.after(stepNav);
      const pane = K.el('div', { class: 'scroll grow case-pane' }), col = K.el('div', { class: 'case-col' }); pane.appendChild(col);
      if (cs.step === 0) {
        col.append(K.el('div', { class: 'story' }, K.el('div', { class: 'who', text: c.tag + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { text: v === 'retest' ? c.retestStory : c.story })), recBox(false),
          K.el('button', { class: 'btn primary block', 'data-k': 'start', onclick: () => setStep(cs.maxStep > 0 && !cs.closed ? cs.maxStep : 1) }, cs.maxStep > 0 && !cs.closed ? '继续调查 →' : '开始调查 →'),
          cs.maxStep > 0 ? K.el('button', { class: 'btn ghost block', 'data-k': 'restart-case', onclick: async () => { if (!await K.confirm('重开这个案子？', '这个版本的记录卡、选择和进度都会清空，另一个版本不受影响。', '重开')) return; delete store.data.cases[c.id][v]; store.save(); router.go('case', { id: c.id, ver: v }, { replace: true }); } }, '重开这个案子') : '');
        body.appendChild(pane);
      } else if (cs.step === 1) {
        col.append(K.el('h2', { text: '你觉得哪个说法对？' }), K.el('p', { class: 'muted', text: '先选一个也可以，之后随时能改。选对了也不会直接过关——要靠你自己取证。' }), hypButtons('hyp'),
          K.el('button', { class: 'btn primary block', 'data-k': 'to-probe', onclick: () => setStep(2) }, '去复原台取证 →'));
        body.appendChild(pane);
      } else if (cs.step === 2) {
        const B = c.benches[cs.bench];
        stage = STAGE3D.Stage({ scene: benchScene(), edit: B.edit, names: N, explain: true, selected: Object.keys(B.edit).find(k => k.startsWith('P')) || Object.keys(B.edit)[0],
          onChange: (sc, fin, info) => { if (!fin) return; if (info.before) hist[cs.bench].push(info.before); onBenchChange(info.before || benchScene(), sc); },
          onSelect: () => renderDock() });
        viewBar(stage);
        dock = K.el('div', { class: 'dock panel' });
        body.append(K.el('div', { class: 'stage' }, stage.el), dock); renderDock();
      } else if (cs.step === 3) {
        col.append(K.el('h2', { text: '核对证据' }), recBox(true),
          K.el('div', { class: 'card' }, K.el('h3', { text: '1. 哪个说法和记录对得上？' }), hypButtons('choice'),
            K.el('h3', { style: { marginTop: '12px' }, text: '2. 挑出能说明问题的卡片（可多选）' }),
            K.el('div', { class: 'cards', 'data-k': 'pick-cards' }, cs.photos.length ? cs.photos.map(cd => cardEl(cd, true)) : K.el('div', { class: 'muted', text: '还没有记录，先去取证。' })),
            cs.fb ? K.sayBox(cs.fb, cs.fbKind || 'bad') : null,
            K.el('div', { class: 'row', style: { marginTop: '10px' } },
              K.el('button', { class: 'btn', 'data-k': 'back-probe', onclick: () => setStep(2) }, '← 回去取证'),
              K.el('button', { class: 'btn primary grow', 'data-k': 'submit', onclick: submit }, '提交核对'))));
        body.appendChild(pane);
      } else { body.appendChild(pane); col.appendChild(closing()); }
    }
    render();
    return { node, cleanup: () => { if (stage) stage.destroy(); } };
  });

  /* ======================= 结案记录 ======================= */
  router.add('progress', () => {
    const list = K.el('div', { class: 'prog-list' });
    const n = D.cases.reduce((a, c) => a + ['main', 'retest'].filter(v => caseStatus(c.id, v) === 'closed').length, 0);
    list.appendChild(K.el('h2', { text: `已结案 ${n} / 10` }));
    D.cases.forEach(c => ['main', 'retest'].forEach(v => {
      const s = (store.data.cases[c.id] || {})[v], closed = s && s.closed, key = closed ? (s.keyCards || []).map(id => s.photos.find(x => x.id === id)).filter(Boolean) : [];
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': `prog-${c.id}-${v}` },
        closed ? SCREENART.thumb(frames(c, v).slice(-1)[0].scene, { mode: 'record', w: 120, h: 54 }) : K.el('div', { class: 'ph', text: c.tag.slice(-1) }),
        K.el('div', { class: 'grow' }, K.el('h3', { text: `${c.title}${v === 'retest' ? ' · 复验' : ''}` }), K.el('p', { class: 'muted', style: { fontSize: '13px', margin: 0 }, text: closed ? key.map(cd => `复原台${c.benches[cd.bench].short}：${cd.text}`).join('；') : (s && s.maxStep ? '调查中' : '还没开始') })),
        K.el('button', { class: 'btn small', 'data-k': `redo-${c.id}-${v}`, onclick: () => v === 'retest' && caseStatus(c.id, 'main') !== 'closed' ? K.toast('先把主案结案') : router.go('case', { id: c.id, ver: v }) }, closed ? '看记录' : '去查案')));
    }));
    return screen('', K.topbar({ title: '我的结案记录', sub: '点任意一项回看或重查', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });

  /* ======================= 家长页 ======================= */
  router.add('parent', () => {
    const col = K.el('div', { class: 'prog-list' });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }), K.el('p', { text: '每个案子里，第一张记录两种说法都能解释。孩子要在两个 3D 复原台上分别复原现场，再亲手做同一次测试，用自己拍下的对比卡说明哪种说法对、另一种错在哪。选对说法不能直接过关，必须拿出证据。' })));
    let any = false;
    D.cases.forEach(c => ['main', 'retest'].forEach(v => {
      const s = (store.data.cases[c.id] || {})[v]; if (!s || !s.closed) return; any = true;
      const key = (s.keyCards || []).map(id => s.photos.find(x => x.id === id)).filter(Boolean);
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: `${c.tag}：${c.title}${v === 'retest' ? '（复验）' : ''}` }),
        K.el('p', { class: 'muted', text: `孩子拍下的关键对比：` + key.map(cd => `复原台${c.benches[cd.bench].short}——${cd.text}，${describe(cd.before)} → ${describe(cd.after)}`).join('；') + `。一共记下 ${s.photos.length} 张卡片。` }),
        K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    }));
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子结案后，这里会出现他实际拍下的关键对比和一句可以追问的问题。这里不打分，也不贴能力标签。' })));
    col.appendChild(K.el('details', { class: 'card' }, K.el('summary', { text: '展开：对应学段和内容边界' }), D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t))));
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  U.addPuzzle(D.cases[0].rehearsal);
  U.addSettings('案件进度、记录卡、出题和设置都会清空。');
  U.boot();
})();
