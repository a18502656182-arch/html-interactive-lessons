/* ==========================================================
   A 款：光影实验室《影子会说谎吗》——玩法与页面
   科学计算全部调用 Shadow；画面调用 VIEW / ART；内容来自 DATA。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, lab: null, ch: {}, cases: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const root = document.getElementById('app');
  const router = K.Router(root, e => {
    if (['lab', 'challenge', 'case', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); }
  });
  const APP = { store, router };
  window.__APP = APP; // 供自动化测试读取状态（只读用途）

  /* ---------------- 小工具 ---------------- */
  const obsOf = sc => Shadow.observe(sc);
  const near = (a, b) => Math.abs(a - b) < 0.011;
  const fmt = K.fmt;
  function one(sc) { const o = obsOf(sc).outlines; return o.length === 1 ? o[0] : null; }
  function describeObs(sc) {
    const ob = obsOf(sc);
    if (ob.lit === 0) return '灯都没亮';
    if (!ob.outlines.length) return '幕布上没有影子';
    if (ob.outlines.length === 1) return `影子 ${fmt(ob.outlines[0].width)} 格宽，中心在 ${fmt(ob.outlines[0].center)}`;
    return `${ob.outlines.length} 道影子：` + ob.outlines.map(o => `中心 ${fmt(o.center)}、宽 ${fmt(o.width)}`).join('；');
  }
  /* 把“刚才→现在”说成一句话，引用孩子刚做的动作 */
  function explainChange(before, after, explain) {
    const df = Shadow.diff(before, after, N); if (!df.changes.length) return null;
    const a = obsOf(before), b = obsOf(after);
    let out;
    if (a.outlines.length === 1 && b.outlines.length === 1) {
      const wa = a.outlines[0].width, wb = b.outlines[0].width, ca = a.outlines[0].center, cb = b.outlines[0].center;
      const parts = [];
      if (!near(wa, wb)) parts.push(`影子从 <b>${fmt(wa)} 格</b>变到 <b>${fmt(wb)} 格</b>`);
      if (!near(ca, cb)) parts.push(`影子中心从 <b>${fmt(ca)}</b> 跑到 <b>${fmt(cb)}</b>`);
      out = parts.length ? parts.join('，') : '影子的宽度和位置都没变';
    } else if (a.outlines.length !== b.outlines.length) out = `幕布上的影子从 <b>${a.outlines.length} 道</b>变成 <b>${b.outlines.length} 道</b>`;
    else out = '现在' + describeObs(after);
    let s = `你${df.text}，${out}。`;
    if (explain) {
      const k = df.changes[0].kind;
      const why = {
        'prop-depth': '道具离灯越近，从灯出发擦过它两边的光线张得越开，落到幕布上就越宽。',
        'lamp-move': '灯、道具边缘和影子边缘总在一条直线上。灯往一边挪，影子就往另一边跑。',
        'lamp-switch': '每一盏亮着的灯都会被道具挡出一个影子。',
        'cover': '遮住一盏灯，就少了这盏灯挡出的那道影子。',
        'prop-size': '道具变宽，挡住的光也跟着变宽。',
        'prop-x': '道具横着挪，影子也跟着挪，而且挪得更远。'
      }[k];
      if (why) s += `<br><span class="muted">看原因：${why}</span>`;
    }
    return s;
  }
  function readouts(sc, hl, edit) {
    const ob = obsOf(sc); const box = K.el('div', { class: 'readouts' });
    if (ob.outlines.length === 1) {
      box.appendChild(K.el('div', { class: 'readout' + (hl === 'w' ? ' hl' : ''), 'data-r': 'width' }, K.el('b', { text: fmt(ob.outlines[0].width) }), K.el('span', { text: '影子宽（格）' })));
      box.appendChild(K.el('div', { class: 'readout' + (hl === 'c' ? ' hl' : ''), 'data-r': 'center' }, K.el('b', { text: fmt(ob.outlines[0].center) }), K.el('span', { text: '影子中心' })));
    } else if (ob.outlines.length > 1) {
      ob.outlines.forEach((o, i) => box.appendChild(K.el('div', { class: 'readout', 'data-r': 'o' + i }, K.el('b', { text: fmt(o.center) }), K.el('span', { text: `第 ${i + 1} 道 · 宽 ${fmt(o.width)}` }))));
    } else box.appendChild(K.el('div', { class: 'readout' }, K.el('b', { text: '—' }), K.el('span', { text: ob.lit ? '没有影子' : '灯没亮' })));
    sc.props.filter(p => !edit || (edit[p.id] && edit[p.id].d)).forEach(p => box.appendChild(K.el('div', { class: 'readout', 'data-r': 'd-' + p.id }, K.el('b', { text: fmt(p.d) }), K.el('span', { text: (N[p.id] || '道具') + '离灯' }))));
    sc.props.filter(p => edit && edit[p.id] && edit[p.id].x).forEach(p => box.appendChild(K.el('div', { class: 'readout', 'data-r': 'x-' + p.id }, K.el('b', { text: fmt(p.x) }), K.el('span', { text: (N[p.id] || '道具') + '横向位置' }))));
    sc.lamps.filter(l => l.on && (!edit || edit[l.id])).forEach(l => box.appendChild(K.el('div', { class: 'readout', 'data-r': 'x-' + l.id }, K.el('b', { text: fmt(l.x) }), K.el('span', { text: (N[l.id] || '灯') + '位置' }))));
    return box;
  }
  /* 选中物体的点按微调 */
  function nudgeBar(stage, edit) {
    const id = stage.selected && edit[stage.selected] ? stage.selected : Object.keys(edit)[0];
    if (!id) return null;
    if (stage.selected !== id) stage.select(id);
    const e = edit[id]; const wrap = K.el('div', { class: 'ctl-row' });
    if (Object.keys(edit).length > 1) {
      wrap.appendChild(K.seg(Object.keys(edit).map(k => [k, N[k] || k]), id, v => { stage.select(v); }, '选择要移动的物体'));
    }
    if (e.x) wrap.appendChild(K.el('div', { class: 'nudge' },
      K.el('button', { 'aria-label': (N[id] || '') + '向左挪', 'data-k': 'left', onclick: () => stage.nudge(id, 'x', -1) }, '◀'),
      K.el('span', { class: 'label', text: '左右' }),
      K.el('button', { 'aria-label': (N[id] || '') + '向右挪', 'data-k': 'right', onclick: () => stage.nudge(id, 'x', 1) }, '▶')));
    if (e.d) wrap.appendChild(K.el('div', { class: 'nudge' },
      K.el('button', { 'aria-label': (N[id] || '') + '靠近灯', 'data-k': 'closer', onclick: () => stage.nudge(id, 'd', -1) }, '▼'),
      K.el('span', { class: 'label', text: '近灯 · 近幕布' }),
      K.el('button', { 'aria-label': (N[id] || '') + '靠近幕布', 'data-k': 'farther', onclick: () => stage.nudge(id, 'd', 1) }, '▲')));
    return wrap;
  }
  function screen(cls, ...kids) { return K.el('section', { class: 'screen ' + (cls || '') }, ...kids); }
  function lockChips(list) { return K.el('div', { class: 'locks' }, list.map(t => K.el('span', { class: 'chip lock' }, '🔒 ' + t))); }

  /* ======================= 首屏 ======================= */
  router.add('home', () => {
    const H = D.home; let won = false;
    const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    const setBadge = sc => { const o = one(sc); const w = o ? o.width : 0; badge.innerHTML = `影子宽 <b>${fmt(w)}</b> 格`; badge.classList.toggle('win', near(w, 8)); if (near(w, 8)) badge.innerHTML = `两倍啦！影子 <b>8</b> 格 · 小兔没换，只是挪近了灯`; if (near(w, 8) && !won) { won = true; K.Sound.play('win'); K.announce(H.win); } };
    const stage = VIEW.Stage({ scene: H.scene, edit: H.edit, names: N, selected: 'P', onChange: (sc, fin) => setBadge(sc) });
    setBadge(H.scene);
    const last = store.data.last;
    const lastLabel = last ? ({ lab: '自由实验台', challenge: '实验挑战', case: '案件', puzzle: '我来出一题' }[last.name] || '') : '';
    const node = screen('home',
      K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, stage.el),
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-play', onclick: () => router.go('play') }, '做实验', K.el('small', { text: '自由实验 · 3 个挑战' })),
        K.el('button', { class: 'btn secondary', 'data-k': 'go-cases', onclick: () => router.go('cases') }, '查案子', K.el('small', { text: '2 个案件 · 各有复验' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次：' + lastLabel) : null,
        K.el('button', { class: 'btn small', 'data-k': 'go-puzzle', onclick: () => router.go('puzzle') }, '我来出一题'),
        K.el('button', { class: 'btn small', 'data-k': 'go-progress', onclick: () => router.go('progress') }, '我的发现'),
        K.el('button', { class: 'btn small', 'data-k': 'go-parent', onclick: () => router.go('parent') }, '家长看这里')));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 做实验：目录 ======================= */
  function menuArt(kind) {
    const s = K.svg('svg', { viewBox: '-1.6 -1.6 3.2 3.2', width: 76, height: 76, 'aria-hidden': 'true' });
    s.appendChild(K.svg('circle', { cx: 0, cy: 0, r: 1.5, fill: 'rgba(255,213,138,.18)' }));
    if (kind === 'case') { s.appendChild(K.svg('circle', { cx: -.2, cy: -.2, r: .75, fill: 'none', stroke: '#ffd58a', 'stroke-width': .16 })); s.appendChild(K.svg('line', { x1: .35, y1: .35, x2: 1.05, y2: 1.05, stroke: '#ffd58a', 'stroke-width': .22, 'stroke-linecap': 'round' })); s.appendChild(ART.bunnyIcon(.75, '#ffe3c7', -.2, -.15)); }
    else if (kind === 'two') { s.appendChild(ART.bunnyIcon(1.1, '#1d1638', -.55, .15)); s.appendChild(ART.bunnyIcon(1.1, '#1d1638', .55, .15)); }
    else s.appendChild(ART.bunnyIcon(kind === 'big' ? 1.7 : 1.3, kind === 'lab' ? '#ffe3c7' : '#1d1638', 0, .1));
    return s;
  }
  router.add('play', () => {
    const ch = store.data.ch;
    const grid = K.el('div', { class: 'menu-grid' },
      K.el('button', { class: 'mcard', 'data-k': 'open-lab', onclick: () => router.go('lab') }, K.el('div', { class: 'art' }, menuArt('lab')),
        K.el('div', {}, K.el('h3', { text: '自由实验台' }), K.el('p', { text: '一盏或两盏灯，随便挪，随时定格“刚才”和“现在”来回比。' }))),
      D.challenges.map((c, i) => K.el('button', { class: 'mcard', 'data-k': 'open-' + c.id, onclick: () => router.go('challenge', { id: c.id }) },
        K.el('div', { class: 'art' }, menuArt(['big', 'one', 'two'][i])),
        K.el('div', {}, K.el('h3', { text: `挑战 ${i + 1}　${c.title}` }), K.el('p', { text: c.short })),
        ch[c.id] && ch[c.id].done ? K.el('span', { class: 'chip ok state' }, '✓ 已发现') : null)));
    return screen('', K.topbar({ title: '做实验', sub: '光影实验室', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '先随便玩，再接挑战。每一题都只改一样东西。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 自由实验台 ======================= */
  router.add('lab', () => {
    const L = store.data.lab || (store.data.lab = { mode: 'one', scene: K.clone(D.lab.one), explain: true, view: 'both', frozen: null });
    const hist = K.History();
    let msg = '拖动灯或小兔，看幕布上的影子怎么变。', msgKind = 'info', peek = false;
    const editOf = () => L.mode === 'one' ? D.lab.editOne : D.lab.editTwo;
    const stage = VIEW.Stage({
      scene: L.scene, edit: editOf(), names: N, explain: L.explain, view: L.view, selected: 'P',
      onChange: (sc, fin, info) => {
        if (!fin) { msg = '正在移动……松手后再读数。'; msgKind = 'info'; renderDock(true); return; }
        if (info.before) hist.push(info.before);
        msg = explainChange(info.before || L.scene, sc, L.explain) || msg; msgKind = 'info';
        L.scene = K.clone(sc); store.save(); renderDock();
      },
      onSelect: () => renderDock()
    });
    stage.setFrozen(L.frozen);
    const dock = K.el('div', { class: 'dock panel' });
    function apply(newScene, why) {
      hist.push(L.scene); const before = L.scene; L.scene = K.clone(newScene); stage.setScene(L.scene, true);
      msg = why || explainChange(before, L.scene, L.explain) || msg; store.save(); renderDock();
    }
    function renderDock(light) {
      K.clear(dock);
      dock.appendChild(K.sayBox(msg, msgKind));
      dock.appendChild(readouts(L.scene));
      if (light) return;
      if (L.frozen) {
        const a = one(L.frozen), b = one(L.scene);
        dock.appendChild(K.el('div', { class: 'row' },
          K.el('span', { class: 'chip info', 'data-k': 'compare' }, a && b ? `刚才 ${fmt(a.width)} 格 → 现在 ${fmt(b.width)} 格` : `刚才：${describeObs(L.frozen)}`),
          K.el('button', { class: 'btn small', 'data-k': 'peek', 'aria-pressed': String(peek), onclick: () => { peek = !peek; stage.setPeek(peek); renderDock(); } }, peek ? '看现在' : '看刚才'),
          K.el('button', { class: 'btn small ghost', 'data-k': 'unfreeze', onclick: () => { L.frozen = null; peek = false; stage.setPeek(false); stage.setFrozen(null); store.save(); renderDock(); } }, '清除定格')));
      }
      const nb = nudgeBar(stage, editOf()); if (nb) dock.appendChild(nb);
      const lampRow = K.el('div', { class: 'ctl-row' });
      L.scene.lamps.forEach(l => {
        lampRow.appendChild(K.toggle((N[l.id] || '灯') + (l.on ? '开着' : '关着'), l.on, on => { const s = K.clone(L.scene); s.lamps.find(q => q.id === l.id).on = on; apply(s); }, { 'data-k': 'on-' + l.id }));
        lampRow.appendChild(K.toggle('遮' + (N[l.id] || '灯'), !!l.covered, c => { const s = K.clone(L.scene); s.lamps.find(q => q.id === l.id).covered = c; apply(s); }, { 'data-k': 'cover-' + l.id }));
      });
      dock.appendChild(lampRow);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.seg([['one', '一盏灯'], ['two', '两盏灯']], L.mode, v => { if (v === L.mode) return; hist.push(L.scene); L.mode = v; L.scene = K.clone(v === 'one' ? D.lab.one : D.lab.two); stage.setEdit(editOf()); stage.setScene(L.scene, true); msg = v === 'one' ? '换成一盏灯。' : '换成两盏灯：每盏灯都会挡出一个影子，重叠的地方更暗。'; store.save(); renderDock(); }, '灯的数量'),
        K.toggle('看原因', L.explain, b => { L.explain = b; stage.setExplain(b); store.save(); renderDock(); }, { 'data-k': 'explain' }),
        K.seg([['both', '两个都看'], ['screen', '看幕布'], ['path', '看光路']], L.view, v => { L.view = v; stage.setView(v); store.save(); renderDock(); }, '视角')));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { L.frozen = K.clone(L.scene); stage.setFrozen(L.frozen); K.Sound.play('shot'); msg = '定格好了。现在随便改，虚线框会一直留着“刚才”。'; store.save(); renderDock(); } }, '📌 定格“刚才”'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const p = hist.pop(); if (!p) return; const before = L.scene; L.scene = p; stage.setScene(p, true); msg = '撤销了一步。' + (explainChange(before, p, false) || ''); store.save(); renderDock(); } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(L.scene); L.scene = K.clone(L.mode === 'one' ? D.lab.one : D.lab.two); stage.setScene(L.scene, true); msg = '复位了：回到开始的位置。'; store.save(); renderDock(); } }, '复位')));
    }
    renderDock();
    const node = screen('', K.topbar({ title: '自由实验台', sub: '没有标准答案，随便试', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 挑战 A1–A3 ======================= */
  router.add('challenge', p => {
    const C = D.challenges.find(c => c.id === p.id);
    const st = store.data.ch[C.id] || (store.data.ch[C.id] = { done: false, guess: null, tries: 0 });
    const run = { scene: K.clone(C.scene), steps: [false, false, false], awaitAns: null, wrongWay: false, solved: false, frozen: null };
    const hist = K.History();
    let msg = C.goal, kind = 'info';
    const isA3 = C.id === 'A3';
    const stage = VIEW.Stage({
      scene: run.scene, edit: C.edit, names: N, target: C.target, selected: Object.keys(C.edit)[0],
      lampRail: [-3, 3], propRail: C.edit.P && C.edit.P.d ? { P: C.edit.P.d } : null,
      onChange: (sc, fin, info) => {
        if (!fin) { msg = '正在移动……'; kind = 'info'; renderDock(true); return; }
        if (info.before) hist.push(info.before);
        afterChange(info.before || run.scene, sc);
      },
      onSelect: () => renderDock()
    });
    function afterChange(before, sc) {
      run.scene = K.clone(sc);
      msg = explainChange(before, sc, true) || msg; kind = 'info';
      // 方向提示（首次错误给观察提示）
      const df = Shadow.diff(before, sc, N).changes[0];
      if (df && C.id === 'A1' && df.kind === 'prop-depth' && df.delta > 0) { msg += '<br>' + C.hintWrongWay; kind = 'warn'; }
      if (df && C.id === 'A2' && df.kind === 'lamp-move' && df.delta < 0 && sc.lamps[0].x < 0) { msg += '<br>' + C.hintWrongWay; kind = 'warn'; }
      if (isA3) a3Track(before, sc);
      renderDock();
    }
    function sepOK(sc) {
      const ob = obsOf(sc); if (sc.lamps.some(l => !l.on || l.covered)) return false;
      return ob.outlines.length === 2 && near(ob.outlines[0].center, -3) && near(ob.outlines[1].center, 3) && ob.outlines.every(o => near(o.width, 4));
    }
    function a3Track(before, sc) {
      if (!run.steps[0] && sepOK(sc)) { run.steps[0] = true; msg = '两道影子分开了！左边那道在 −3，右边那道在 +3。<br>下一步：暂时遮住一盏灯，看看哪一道不见了。'; kind = 'ok'; K.Sound.play('ok'); }
      else if (run.steps[0] && !run.steps[1]) {
        const cov = sc.lamps.filter(l => l.covered);
        if (cov.length === 1 && sc.lamps.every(l => l.on)) { run.awaitAns = cov[0].id; askVanish(); }
      } else if (run.steps[1] && !run.steps[2] && sepOK(sc)) { run.steps[2] = true; msg = '两道影子都回来了。三步都做到了，点“验证”吧。'; kind = 'ok'; K.Sound.play('ok'); }
    }
    async function askVanish() {
      const v = await K.modal({ title: '哪一道影子不见了？', body: '看看幕布：刚才两道影子都在，现在哪一边空了？', actions: [{ label: '左边那道', value: 'left' }, { label: '右边那道', value: 'right' }] });
      if (!v) { msg = '想好了再点“回答：哪道不见了”。'; renderDock(); return; }
      const gone = run.awaitAns === 'R' ? 'left' : 'right';
      if (v === gone) { run.steps[1] = true; msg = `对！遮住${N[run.awaitAns]}，${gone === 'left' ? '左' : '右'}边那道影子就不见了——它是${N[run.awaitAns]}挡出来的。<br>最后：拿开遮片，让两道影子回来。`; kind = 'ok'; K.Sound.play('ok'); }
      else { msg = '再看看幕布：现在还剩下的那道在哪边？没了的就是另一边。'; kind = 'warn'; K.Sound.play('err'); }
      renderDock();
    }
    function verify() {
      st.tries++;
      const o = one(run.scene); let ok = false;
      if (C.id === 'A1') ok = !!o && near(o.width, 8);
      if (C.id === 'A2') ok = !!o && near(o.width, 4) && near(o.center, -3);
      if (isA3) ok = run.steps.every(Boolean) && sepOK(run.scene);
      if (ok) return win();
      K.Sound.play('err'); kind = 'bad';
      if (C.id === 'A1') msg = o ? `现在影子 <b>${fmt(o.width)} 格</b>，目标 8 格。${o.width < 8 ? '还要再宽一些。' : '宽过头了。'}` : '现在没有单独一道影子。';
      if (C.id === 'A2') msg = o ? `现在中心在 <b>${fmt(o.center)}</b>，宽 ${fmt(o.width)} 格。目标是中心 −3、宽 4 格。` : '现在没有单独一道影子。';
      if (isA3) msg = !run.steps[0] ? '还没让两道影子分开到 −3 和 +3。' : !run.steps[1] ? '还差一步：遮住一盏灯，说出消失的是哪边。' : !run.steps[2] ? '还差最后一步：拿开遮片，让两道影子回来。' : '两道影子要分开在 −3 和 +3。';
      if (st.tries >= 2 && !isA3) msg += '<br>需要的话，可以点“示范一步”。';
      store.save(); renderDock();
    }
    function demo() {
      const s = K.clone(run.scene);
      if (C.id === 'A1') { const p = s.props[0]; if (p.d > 3) p.d = Math.max(3, p.d - 1); }
      if (C.id === 'A2') { const l = s.lamps[0]; if (l.x < 3) l.x = Math.min(3, l.x + 1); }
      hist.push(run.scene); const before = run.scene; stage.setScene(s, true); run.scene = s;
      msg = C.demo + '<br>' + (explainChange(before, s, true) || ''); kind = 'info'; renderDock();
    }
    function win() {
      run.solved = true; st.done = true; st.at = K.now();
      st.discovery = { before: K.clone(C.scene), after: K.clone(run.scene), text: C.done };
      store.save(); K.Sound.play('win'); K.confetti();
      const g = st.guess ? C.guess.opts.find(x => x[0] === st.guess) : null;
      const body = K.el('div', {},
        K.el('p', { html: '<b>' + C.done + '</b>' }),
        g ? K.el('p', { class: 'muted', text: `你一开始猜的是“${g[1]}”。${st.guess === C.guess.answer ? '猜对了，而且你亲手试出来了。' : '结果和猜的不一样——这正是动手试的意义。'}` }) : null,
        K.el('div', { class: 'parent-q', text: '家长可以追问：' + C.parentQ }));
      K.modal({ title: '🎉 挑战完成：' + C.title, body, actions: [{ label: '再玩一次', value: 'again' }, { label: '回到目录', value: 'menu', primary: true }] }).then(v => {
        if (v === 'again') router.go('challenge', { id: C.id }, { replace: true }); else if (v === 'menu') router.back();
      });
      renderDock();
    }
    const dock = K.el('div', { class: 'dock panel' });
    function renderDock(light) {
      K.clear(dock);
      if (!light) {
        dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '🎯' }), K.el('span', { text: C.goal })));
        dock.appendChild(lockChips(C.locks));
        dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '13.5px' }, text: C.why }));
      }
      dock.appendChild(K.sayBox(msg, kind));
      dock.appendChild(readouts(run.scene, C.id === 'A1' ? 'w' : C.id === 'A2' ? 'c' : null, C.edit));
      if (light) return;
      if (isA3) {
        dock.appendChild(K.el('ol', { class: 'steps-list' }, C.steps.map((t, i) => K.el('li', { class: run.steps[i] ? 'done' : '' }, K.el('i', { text: run.steps[i] ? '✓' : String(i + 1) }), t))));
        const row = K.el('div', { class: 'ctl-row' });
        run.scene.lamps.forEach(l => {
          if (l.id === 'R') row.appendChild(K.toggle('右灯' + (l.on ? '开着' : '关着'), l.on, on => { const s = K.clone(run.scene); s.lamps[1].on = on; hist.push(run.scene); const b = run.scene; stage.setScene(s, true); afterChange(b, s); }, { 'data-k': 'on-R' }));
          row.appendChild(K.toggle('遮' + N[l.id], !!l.covered, c => { const s = K.clone(run.scene); s.lamps.find(q => q.id === l.id).covered = c; hist.push(run.scene); const b = run.scene; stage.setScene(s, true); afterChange(b, s); }, { 'data-k': 'cover-' + l.id }));
        });
        dock.appendChild(row);
        if (run.awaitAns && !run.steps[1]) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'answer', onclick: askVanish }, '回答：哪道不见了'));
      }
      const nb = nudgeBar(stage, C.edit); if (nb) dock.appendChild(nb);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        C.id === 'A1' ? K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { run.frozen = K.clone(run.scene); stage.setFrozen(run.frozen); K.Sound.play('shot'); msg = '原来的影子定格好了，虚线框是“刚才”。'; renderDock(); } }, '📌 定格原影') : null,
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { stage.setScene(pr, true); run.scene = pr; msg = '撤销了一步。'; renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(run.scene); run.scene = K.clone(C.scene); run.steps = [false, false, false]; run.awaitAns = null; stage.setScene(run.scene, true); msg = '回到开始。' + C.goal; kind = 'info'; renderDock(); } }, '任务复位'),
        st.tries >= 2 && !isA3 ? K.el('button', { class: 'btn small', 'data-k': 'demo', onclick: demo }, '💡 示范一步') : null));
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'verify', onclick: verify }, '✓ 验证'));
    }
    renderDock();
    const node = screen('', K.topbar({ title: C.title, sub: '实验挑战 · ' + C.id, onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    // 先猜一次（可跳过）
    if (!st.guess && !st.skipGuess) setTimeout(() => {
      K.modal({ title: '先猜一猜', body: C.guess.q + '<br><span class="muted">猜错不扣分，也可以直接试。</span>', actions: C.guess.opts.map(o => ({ label: o[1], value: o[0] })).concat([{ label: '先不猜，直接试', value: 'skip', primary: true }]) })
        .then(v => { if (v === 'skip' || !v) st.skipGuess = true; else { st.guess = v; msg = `你猜“${C.guess.opts.find(o => o[0] === v)[1]}”。动手试试看！`; renderDock(); } store.save(); });
    }, 60);
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 查案子：目录 ======================= */
  function caseState(id, ver) {
    const c = store.data.cases[id] || (store.data.cases[id] = {});
    return c[ver] || (c[ver] = { step: 0, maxStep: 0, hyp: null, choice: null, bench: null, benches: {}, photos: [], reproduced: {}, reveal: false, sel: [], closed: false, helps: 0, fb: null });
  }
  router.add('cases', () => {
    const grid = K.el('div', { class: 'menu-grid' });
    D.cases.forEach(c => {
      const m = caseState(c.id, 'main');
      grid.appendChild(K.el('button', { class: 'mcard case', 'data-k': 'open-' + c.id, onclick: () => router.go('case', { id: c.id, ver: 'main' }) },
        K.el('div', { class: 'art' }, menuArt('case')),
        K.el('div', {}, K.el('h3', { text: `${c.tag}　${c.title}` }), K.el('p', { text: c.story.slice(0, 38) + '……' })),
        m.closed ? K.el('span', { class: 'chip ok state' }, '✓ 已结案') : m.step > 0 ? K.el('span', { class: 'chip info state' }, '调查中') : null));
      const r = caseState(c.id, 'retest');
      grid.appendChild(K.el('button', { class: 'mcard case' + (m.closed ? '' : ' locked'), 'data-k': 'open-' + c.id + '-retest', onclick: () => m.closed ? router.go('case', { id: c.id, ver: 'retest' }) : K.toast('先把主案结案，复验才会出现') },
        K.el('div', { class: 'art' }, menuArt('case')),
        K.el('div', {}, K.el('h3', { text: `${c.title} · 复验` }), K.el('p', { text: m.closed ? '换了一个关键条件，照抄上次的答案就不灵了。' : '主案结案后开放' })),
        r.closed ? K.el('span', { class: 'chip ok state' }, '✓ 已结案') : null));
    });
    return screen('', K.topbar({ title: '查案子', sub: '自己动手取证', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每个案子都有两种说法。先复原，再改一个条件，用记录说话。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 案件 A4 / A5 ======================= */
  const STEPS = [{ id: 'scene', label: '现场' }, { id: 'guess', label: '猜想' }, { id: 'probe', label: '取证' }, { id: 'check', label: '核对' }, { id: 'close', label: '结案' }];
  /* 每个案件的“现场记录”和判定，都由同一个 Shadow 计算器从隐藏的真实条件算出 */
  const CASES = {
    A4: {
      frames(c, v) {
        const V = c.versions[v]; const perf = { lamps: [{ id: 'C', x: 0, on: true }], props: [{ id: 'P', x: 0, d: V.truth.d, w: V.truth.w }] };
        const moved = K.clone(perf); moved.lamps[0].x = V.move;
        const o2 = one(perf), o3 = one(moved);
        return [
          { scene: c.rehearsal, cap: `彩排：影子 <b>${fmt(one(c.rehearsal).width)}</b> 格宽，中心 <b>${fmt(one(c.rehearsal).center)}</b>` },
          { scene: perf, cap: `演出：影子 <b>${fmt(o2.width)}</b> 格宽，中心 <b>${fmt(o2.center)}</b>` },
          { scene: moved, gated: true, cap: `演出中灯${V.move > 0 ? '向右' : '向左'}挪了 <b>1</b> 格，影子中心${o3.center < 0 ? '向左' : '向右'}移了 <b>${fmt(Math.abs(o3.center))}</b> 格` }
        ];
      },
      reproduced(sc) { const o = one(sc); return !!o && near(o.width, 8) && near(o.center, 0) && sc.lamps.every(l => near(l.x, 0)); },
      reproHint: '把影子复原成演出时的样子：8 格宽、在正中。',
      validCard(card, c, v) {
        const V = c.versions[v];
        if (!card.before) return { ok: false, photo: true, msg: '这张照片，两个说法都做得到。' };
        const ob = one(card.before);
        if (!ob || !near(ob.width, 8) || !near(ob.center, 0) || !card.before.lamps.every(l => near(l.x, 0)))
          return { ok: false, msg: `这张对比卡开始时${describeObs(card.before)}，和演出时（8 格、在正中、灯在中间）没对齐。` };
        if (card.changes.length !== 1) return { ok: false, msg: '这张对比卡改了不止一样东西，分不清是谁造成的。' };
        const ch = card.changes[0];
        if (ch.kind !== 'lamp-move') return { ok: false, msg: `这张对比卡改的是“${ch.text}”。记录里动的是灯。` };
        if (!near(Math.abs(ch.delta), 1)) return { ok: false, msg: '记录里灯只走了一格。' };
        if (Math.sign(ch.delta) !== Math.sign(V.move)) return { ok: false, msg: `记录里灯是${V.move > 0 ? '向右' : '向左'}挪的。` };
        return { ok: true };
      },
      wrongHyp(cards, c, v) {
        const V = c.versions[v]; const rec = one({ lamps: [{ id: 'C', x: V.move, on: true }], props: [{ id: 'P', x: 0, d: V.truth.d, w: V.truth.w }] });
        const by = {}; cards.forEach(cd => { by[cd.bench] = one(cd.after).center; });
        return `对照一下：记录里灯挪 1 格后，影子中心到了 <b>${fmt(rec.center)}</b>。你的复原台甲到了 <b>${fmt(by.near)}</b>，乙到了 <b>${fmt(by.big)}</b>。哪一个和记录一样？`;
      }
    },
    A5: {
      frames(c, v) {
        const ans = c.versions[v].answer; const truth = c.truthScenes[ans];
        const cov = K.clone(truth); cov.lamps.find(l => l.id === 'R').covered = true;
        const n1 = obsOf(truth).outlines.length, n2 = obsOf(cov).outlines.length;
        return [
          { scene: truth, cap: `现场：<b>${n1}</b> 个影子轮廓，中心 −3 和 +3，各宽 4 格` },
          { scene: cov, gated: true, cap: `记录员遮住右灯位后：剩下 <b>${n2}</b> 个轮廓${n2 === 1 ? '（中心 +3，右边那道）' : '（两道都还在）'}` }
        ];
      },
      reproduced(sc) { const ob = obsOf(sc); return !sc.lamps.some(l => l.covered) && ob.outlines.length === 2 && near(ob.outlines[0].center, -3) && near(ob.outlines[1].center, 3) && ob.outlines.every(o => near(o.width, 4)); },
      reproHint: '先把两道影子摆成现场的样子：中心 −3 和 +3，各宽 4 格。',
      validCard(card) {
        if (!card.before) return { ok: false, photo: true, msg: '这张照片，两个说法都做得到——两种复原台都能摆出一模一样的两道影子。' };
        if (!CASES.A5.reproduced(card.before)) return { ok: false, msg: `这张对比卡开始时${describeObs(card.before)}，还没摆成现场那两道影子。` };
        if (card.changes.length !== 1) return { ok: false, msg: '这张对比卡改了不止一样东西，分不清是谁造成的。' };
        const ch = card.changes[0];
        if (ch.kind !== 'cover') return { ok: false, msg: `这张对比卡改的是“${ch.text}”。记录员做的是：遮住右灯位。` };
        if (ch.id !== 'R' || !ch.covered) return { ok: false, msg: '记录员遮的是右灯位的出光口。' };
        return { ok: true };
      },
      wrongHyp(cards, c, v) {
        return c.versions[v].answer === 'lamps' ? '你复原的中央灯受这块遮片影响了吗？对照两张卡片里遮住以后还剩几道影子。' : '你复原的两盏灯里，遮住右灯后少了哪道影子？记录里两道都还在。';
      }
    }
  };

  router.add('case', p => {
    const c = D.cases.find(x => x.id === p.id), v = p.ver || 'main', R = CASES[c.id];
    const cs = caseState(c.id, v);
    const benchIds = Object.keys(c.benches);
    benchIds.forEach(b => { if (!cs.benches[b]) cs.benches[b] = K.clone(c.benches[b].scene); });
    if (!cs.bench) cs.bench = benchIds[0];
    const hist = {}; benchIds.forEach(b => hist[b] = K.History());
    let msg = '', kind = 'info', stage = null;
    const node = screen('case-screen');
    const body = K.el('div', { class: 'work' });
    const top = K.topbar({ title: `${c.title}${v === 'retest' ? ' · 复验' : ''}`, sub: c.tag + (v === 'retest' ? ' · 换了一个条件' : ''), onBack: () => router.back(), app: APP });
    let stepNav = null;
    node.append(top);
    function setStep(i) { cs.step = i; cs.maxStep = Math.max(cs.maxStep, i); store.save(); render(); }
    function frames() { return R.frames(c, v); }
    function recBox(compact) {
      const fs = frames();
      const box = K.el('div', { class: 'recbox', 'data-k': 'record' }, K.el('h3', {}, '📼 现场记录', K.el('span', { class: 'muted', style: { color: '#9fb4d8', fontWeight: 600, fontSize: '12px' }, text: '只记录了幕布上的轮廓和读数' })));
      const row = K.el('div', { class: 'frames' });
      fs.forEach((f, i) => {
        if (f.gated && !cs.reveal) { row.appendChild(K.el('div', { class: 'frame' }, K.el('div', { style: { height: '64px', borderRadius: '10px', border: '2px dashed rgba(159,180,216,.4)', display: 'grid', placeItems: 'center', fontSize: '12.5px', textAlign: 'center', padding: '4px' }, text: '🔒 还有一段记录：先在两个复原台上都复原出现场' }))); return; }
        const cv = VIEW.thumb(f.scene, { mode: 'record', w: compact ? 150 : 210, h: compact ? 67 : 94 });
        row.appendChild(K.el('div', { class: 'frame' + (f.gated && cs.justRevealed ? ' new' : '') }, cv, K.el('div', { class: 'cap', html: f.cap })));
      });
      box.appendChild(row);
      box.appendChild(K.el('div', { class: 'row', style: { marginTop: '6px' } }, K.el('button', { class: 'btn small', 'data-k': 'replay', onclick: () => replayRecord() }, '▶ 重看现场')));
      return box;
    }
    function replayRecord() {
      const fs = frames().filter(f => !f.gated || cs.reveal);
      const cv = K.el('canvas', { style: { width: '100%', borderRadius: '12px', display: 'block' } });
      const cap = K.el('p', { class: 'muted', style: { marginTop: '8px' } });
      const wrap = K.el('div', {}, cv, cap);
      K.modal({ title: '现场回放', body: wrap, actions: [{ label: '关闭', value: true, primary: true }] });
      let i = 0;
      const play = () => {
        if (i >= fs.length - 1 || !document.body.contains(cv)) return;
        const a = fs[i].scene, b = fs[i + 1].scene; cap.innerHTML = fs[i + 1].cap;
        K.animate(1300, k => { VIEW.drawScreen(cv, lerpScene(a, b, k), { mode: 'record', w: Math.min(440, innerWidth - 80) }); }, () => { i++; setTimeout(play, 700); });
      };
      setTimeout(() => { VIEW.drawScreen(cv, fs[0].scene, { mode: 'record', w: Math.min(440, innerWidth - 80) }); cap.innerHTML = fs[0].cap; setTimeout(play, 600); }, 50);
    }
    function lerpScene(a, b, k) {
      const s = K.clone(b);
      s.lamps.forEach(l => { const la = a.lamps.find(q => q.id === l.id); if (la) { l.x = la.x + (l.x - la.x) * k; if (la.covered !== l.covered) l.covered = k < .5 ? la.covered : l.covered; } });
      s.props.forEach(q => { const pa = a.props.find(z => z.id === q.id); if (pa) { q.d = pa.d + (q.d - pa.d) * k; q.w = pa.w + (q.w - pa.w) * k; q.x = pa.x + (q.x - pa.x) * k; } });
      return s;
    }
    function hypButtons(key, onPick) {
      return K.el('div', { class: 'hyps', role: 'group', 'aria-label': '选择说法' }, c.hyps.map(([id, b, t]) =>
        K.el('button', { class: 'hyp', 'aria-pressed': String(cs[key] === id), 'data-k': key + '-' + id, onclick: ev => { cs[key] = cs[key] === id ? null : id; store.save(); K.Sound.play('tap'); ev.currentTarget.parentElement.querySelectorAll('.hyp').forEach(h => h.setAttribute('aria-pressed', String(h.getAttribute('data-k') === key + '-' + cs[key]))); onPick && onPick(); } },
          K.el('span', { class: 'badge', text: b }), K.el('span', { text: t }))));
    }
    /* ---- 取证：复原台 ---- */
    function benchScene() { return cs.benches[cs.bench]; }
    function onBenchChange(before, sc) {
      cs.benches[cs.bench] = K.clone(sc);
      msg = explainChange(before, sc, true) || ''; kind = 'info';
      if (!cs.reproduced[cs.bench] && R.reproduced(sc)) {
        cs.reproduced[cs.bench] = true; msg += `<br><b>复原台${c.benches[cs.bench].short}复原出现场了。</b>`; kind = 'ok'; K.Sound.play('ok');
        if (benchIds.every(b => cs.reproduced[b]) && !cs.reveal) { cs.reveal = true; cs.justRevealed = true; msg += '<br>📼 现场记录多了一段！点“看现场记录”。'; K.toast('新的现场记录出现了'); }
        else if (!benchIds.every(b => cs.reproduced[b])) msg += ' 再去另一个复原台试试。';
      }
      store.save(); renderDock();
    }
    function takePhoto() {
      const sc = benchScene();
      const prev = [...cs.photos].reverse().find(ph => ph.bench === cs.bench);
      const before = prev ? prev.after : null;
      const df = before ? Shadow.diff(before, sc, N) : { changes: [], text: '' };
      if (before && !df.changes.length) { msg = '和上一张一模一样。先改一个条件，再记下。'; kind = 'warn'; K.Sound.play('err'); renderDock(); return; }
      const card = K.makeCard({ caseId: c.id, version: v, bench: cs.bench, before, after: sc, diff: df });
      cs.photos.push(card); K.Sound.play('shot');
      msg = before ? `记下了一张对比卡：${df.text}。${describeObs(before)} → ${describeObs(sc)}。` : `拍下了第一张：${describeObs(sc)}。改一个条件后再记一次，就能得到一张对比卡。`;
      kind = 'ok'; store.save(); renderDock();
    }
    function cardEl(cd, selectable) {
      const sel = cs.sel.includes(cd.id);
      const pic = K.el('div', { class: 'pic' });
      if (cd.before) pic.appendChild(K.el('div', { class: 'pair' }, VIEW.thumb(cd.before, { w: 84, h: 38 }), K.el('span', { class: 'arr', text: '→' }), VIEW.thumb(cd.after, { w: 84, h: 38 })));
      else pic.appendChild(VIEW.thumb(cd.after, { w: 172, h: 77 }));
      const idx = cs.photos.filter(x => x.bench === cd.bench).indexOf(cd) + 1;
      const b = K.el(selectable ? 'button' : 'div', {
        class: 'ecard' + (sel ? ' sel' : ''), 'data-card': cd.id, 'aria-pressed': selectable ? String(sel) : null,
        onclick: selectable ? ev => { const on = !cs.sel.includes(cd.id); cs.sel = on ? cs.sel.concat(cd.id) : cs.sel.filter(x => x !== cd.id); const t = ev.currentTarget; t.classList.toggle('sel', on); t.setAttribute('aria-pressed', String(on)); K.Sound.play('tap'); store.save(); } : null
      },
        K.el('span', { class: 'check', text: '✓' }),
        K.el('div', { class: 'tag' }, K.el('span', { text: `复原台${c.benches[cd.bench].short} · 第 ${idx} 张` }), K.el('span', { text: cd.before ? '对比卡' : '照片' })),
        pic,
        K.el('div', { class: 'txt', html: cd.before ? `${cd.text}<br>${describeObs(cd.before)} → <b>${describeObs(cd.after)}</b>` : describeObs(cd.after) }),
        cd.changes.length > 1 ? K.el('span', { class: 'chip warn flag', text: `改了 ${cd.changes.length} 样` }) : null);
      return b;
    }
    /* ---- 核对 ---- */
    function submit() {
      const cards = cs.photos.filter(x => cs.sel.includes(x.id));
      const say = (m, k) => { msg = m; kind = k || 'bad'; cs.fb = m; K.Sound.play(k === 'ok' ? 'ok' : 'err'); store.save(); render(); };
      if (!cs.choice) return say('先选一个你认为和记录对得上的说法。', 'warn');
      if (!cards.length) return say('从你的记录里挑出能说明问题的卡片，再提交。', 'warn');
      const checks = cards.map(cd => ({ cd, r: R.validCard(cd, c, v) }));
      if (checks.every(x => x.r.photo)) return say(checks[0].r.msg);
      const bad = checks.find(x => !x.r.ok && !x.r.photo);
      if (bad) return say(`复原台${c.benches[bad.cd.bench].short}的这张：${bad.r.msg}`);
      const good = checks.filter(x => x.r.ok);
      const missing = benchIds.filter(b => !good.some(x => x.cd.bench === b));
      if (missing.length) return say(`还缺复原台${c.benches[missing[0]].short}上的同样测试。两个说法都试过，才能比出谁对。`, 'warn');
      if (!cs.reveal) return say('先把两个复原台都复原出现场，拿到第二段记录再核对。', 'warn');
      const goodCards = benchIds.map(b => good.find(x => x.cd.bench === b).cd);
      if (cs.choice !== c.versions[v].answer) return say(R.wrongHyp(goodCards, c, v));
      cs.closed = true; cs.closedAt = K.now(); cs.keyCards = goodCards.map(x => x.id); cs.fb = null;
      K.Sound.play('win'); K.confetti(); store.save(); setStep(4);
    }
    function helpMe() {
      cs.helps++;
      const sc = benchScene();
      let m;
      if (!benchIds.every(b => cs.reproduced[b])) m = cs.helps > 1 && !cs.reproduced[cs.bench] ? demoRepro() : R.reproHint + (c.id === 'A4' ? (cs.bench === 'near' ? ' 在甲台上，只能挪小兔离灯的远近。' : ' 在乙台上，先换上大道具。') : (cs.bench === 'props' ? ' 在甲台上，把两只小兔分别往两边挪。' : ' 在乙台上，把两盏灯分别往外挪。'));
      else if (!cs.photos.some(x => x.before)) m = '先按“📷 记下”拍一张，再只改一个条件，再按一次，就得到一张对比卡。' + (c.id === 'A4' ? '记录里改的是灯的位置。' : '记录员做的是遮住右灯位。');
      else if (benchIds.some(b => !cs.photos.some(x => x.bench === b && x.before))) m = '两个复原台都要做同样的测试，才能比较。';
      else m = '去“核对”，选一个说法，再挑出两个复原台上各一张对比卡。';
      msg = m; kind = 'info'; renderDock();
    }
    function demoRepro() {
      const s = K.clone(benchScene()); const before = benchScene();
      if (c.id === 'A4') { if (cs.bench === 'near') s.props[0].d = 3; else s.props[0].w = 4; s.lamps[0].x = 0; }
      else { if (cs.bench === 'props') { s.props[0].x = -1.5; s.props[1].x = 1.5; } else { s.lamps[0].x = -3; s.lamps[1].x = 3; } s.lamps.forEach(l => l.covered = false); }
      hist[cs.bench].push(before); stage.setScene(s, true); onBenchChange(before, s);
      return '示范：我帮你把这个复原台摆回现场的样子了。接下来的拍照和对比，要你自己来。';
    }
    /* ---- 渲染 ---- */
    let dock = null;
    function renderDock() {
      if (!dock) return; K.clear(dock);
      const B = c.benches[cs.bench];
      dock.appendChild(K.el('div', { class: 'row' }, K.el('b', { text: B.label }), K.el('span', { class: 'chip lock', text: '🔒 ' + B.lock })));
      dock.appendChild(K.sayBox(msg || (cs.reproduced[cs.bench] ? '复原好了。现在拍一张，再只改一个条件，再拍一张。' : R.reproHint), kind));
      dock.appendChild(readouts(benchScene(), null, B.edit));
      const nb = nudgeBar(stage, B.edit); if (nb) dock.appendChild(nb);
      const extra = K.el('div', { class: 'ctl-row' });
      if (B.sizes) extra.appendChild(K.seg(B.sizes.map(w => [w, w === 2 ? '原道具（宽 2）' : '大道具（宽 4）']), benchScene().props[0].w, w => { const s = K.clone(benchScene()); s.props[0].w = w; hist[cs.bench].push(benchScene()); const b = benchScene(); stage.setScene(s, true); onBenchChange(b, s); }, '道具大小'));
      if (c.id === 'A5') extra.appendChild(K.toggle('遮住右灯位', !!benchScene().lamps.find(l => l.id === 'R').covered, cv => { const s = K.clone(benchScene()); s.lamps.find(l => l.id === 'R').covered = cv; hist[cs.bench].push(benchScene()); const b = benchScene(); stage.setScene(s, true); onBenchChange(b, s); }, { 'data-k': 'cover-R' }));
      if (extra.children.length) dock.appendChild(extra);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn primary small', 'data-k': 'photo', onclick: takePhoto }, '📷 记下'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist[cs.bench].size() ? null : true, onclick: () => { const pr = hist[cs.bench].pop(); if (pr) { const b = benchScene(); stage.setScene(pr, true); cs.benches[cs.bench] = pr; msg = '撤销了一步（已记下的卡片不会变）。'; store.save(); renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'bench-reset', onclick: () => { hist[cs.bench].push(benchScene()); cs.benches[cs.bench] = K.clone(B.scene); stage.setScene(cs.benches[cs.bench], true); msg = '这个复原台回到了开始的样子。'; store.save(); renderDock(); } }, '复原台复位'),
        K.el('button', { class: 'btn small', 'data-k': 'see-record', onclick: () => { cs.justRevealed = false; K.modal({ title: '现场记录', body: recBox(false), actions: [{ label: '回去取证', value: 1, primary: true }] }); } }, '📼 看现场记录'),
        K.el('button', { class: 'btn small', 'data-k': 'help', onclick: helpMe }, '💡 求助')));
      const mine = cs.photos.slice().reverse();
      dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '13px', fontWeight: 700 }, text: `我的记录（${cs.photos.length} 张，记下后不会被改动）` }));
      dock.appendChild(K.el('div', { class: 'cards', 'data-k': 'cards' }, mine.length ? mine.map(cd => cardEl(cd, false)) : K.el('div', { class: 'muted', style: { fontSize: '13px' }, text: '还没有记录。' })));
      dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(3) }, '去核对 →'));
    }
    function render() {
      if (stage) { stage.destroy(); stage = null; } dock = null;
      K.clear(body); if (stepNav) stepNav.remove();
      const done = cs.closed ? 4 : Math.min(cs.maxStep, 3) - 1;
      stepNav = K.stepper(STEPS, cs.step, cs.closed ? 4 : done, i => { if (i === 4 && !cs.closed) return; setStep(i); });
      top.after(stepNav);
      const pane = K.el('div', { class: 'scroll grow', style: { padding: '0 14px 20px' } });
      const col = K.el('div', { style: { maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' } });
      pane.appendChild(col);
      if (cs.step === 0) {
        col.append(K.el('div', { class: 'story' }, K.el('div', { class: 'who', text: c.tag + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { style: { fontSize: '16.5px', margin: 0 }, text: v === 'retest' ? c.retestStory : c.story })), recBox(false),
          K.el('button', { class: 'btn primary block', 'data-k': 'start', onclick: () => setStep(cs.maxStep > 0 && !cs.closed ? cs.maxStep : 1) }, cs.maxStep > 0 && !cs.closed ? '继续调查 →' : '开始调查 →'),
          cs.maxStep > 0 ? K.el('button', { class: 'btn ghost block', style: { color: '#fff4e3' }, 'data-k': 'restart-case', onclick: async () => { if (!await K.confirm('重开这个案子？', '这个版本的记录卡、选择和进度都会清空，另一个版本不受影响。', '重开')) return; store.data.cases[c.id][v] = undefined; delete store.data.cases[c.id][v]; store.save(); router.go('case', { id: c.id, ver: v }, { replace: true }); } }, '重开这个案子') : null);
        body.appendChild(pane);
      } else if (cs.step === 1) {
        col.append(K.el('h2', { style: { color: '#fff4e3' }, text: '你觉得哪个说法对？' }), K.el('p', { style: { color: '#e8dcff' }, text: '先选一个也可以，之后随时能改。选对了也不会直接过关——要靠你自己取证。' }), hypButtons('hyp'),
          K.el('button', { class: 'btn primary block', 'data-k': 'to-probe', onclick: () => setStep(2) }, '去复原台取证 →'));
        body.appendChild(pane);
      } else if (cs.step === 2) {
        const tabs = K.el('div', { class: 'bench-tabs', style: { padding: '0 10px 8px' } }, benchIds.map(b => K.el('button', { 'aria-pressed': String(cs.bench === b), 'data-k': 'bench-' + b, onclick: () => { cs.bench = b; msg = ''; store.save(); render(); } }, c.benches[b].label.split('：')[0], cs.reproduced[b] ? K.el('span', { class: 'dot', title: '已复原' }) : null)));
        const B = c.benches[cs.bench];
        stage = VIEW.Stage({
          scene: benchScene(), edit: B.edit, names: N, explain: true, selected: Object.keys(B.edit).find(k => k.startsWith('P')) || Object.keys(B.edit)[0], lampRail: [-3, 3],
          propRail: B.edit.P && B.edit.P.d ? { P: B.edit.P.d } : null,
          onChange: (sc, fin, info) => { if (!fin) { msg = '正在移动……'; return; } if (info.before) hist[cs.bench].push(info.before); onBenchChange(info.before || benchScene(), sc); },
          onSelect: () => renderDock()
        });
        dock = K.el('div', { class: 'dock panel' });
        const wrap = K.el('div', { class: 'work' }, K.el('div', { class: 'stage', style: { flexDirection: 'column' } }, tabs, stage.el), dock);
        body.appendChild(wrap); renderDock();
      } else if (cs.step === 3) {
        col.append(K.el('h2', { style: { color: '#fff4e3' }, text: '核对证据' }), recBox(true),
          K.el('div', { class: 'card' }, K.el('h3', { text: '1. 哪个说法和记录对得上？' }), hypButtons('choice'),
            K.el('h3', { style: { marginTop: '12px' }, text: '2. 挑出能说明问题的卡片（可多选）' }),
            K.el('div', { class: 'cards', 'data-k': 'pick-cards' }, cs.photos.length ? cs.photos.map(cd => cardEl(cd, true)) : K.el('div', { class: 'muted', text: '还没有记录，先去取证。' })),
            cs.fb ? K.sayBox(cs.fb, kind === 'ok' ? 'ok' : 'bad') : null,
            K.el('div', { class: 'row', style: { marginTop: '10px' } },
              K.el('button', { class: 'btn', 'data-k': 'back-probe', onclick: () => setStep(2) }, '← 回去取证'),
              K.el('button', { class: 'btn primary grow', 'data-k': 'submit', onclick: submit }, '提交核对'))));
        body.appendChild(pane);
      } else if (cs.step === 4) {
        body.appendChild(pane); col.appendChild(closing());
      }
      node.appendChild(body);
    }
    function closing() {
      const ans = c.versions[v].answer;
      const fs = frames(); const last = fs[fs.length - 1];
      const keys = (cs.keyCards || []).map(id => cs.photos.find(x => x.id === id)).filter(Boolean);
      const box = K.el('div', { class: 'card closing', 'data-k': 'closing' });
      box.appendChild(K.el('h2', { text: '🎉 结案！' }));
      box.appendChild(K.el('p', { html: '<b>' + c.done[ans] + '</b>' }));
      box.appendChild(K.el('h3', { text: '对照回放：现场 vs 你的两张对比卡' }));
      const recCv = VIEW.thumb(last.scene, { mode: 'record', w: 300, h: 134 });
      box.appendChild(K.el('div', {}, recCv, K.el('div', { class: 'muted', style: { fontSize: '13px' }, html: '现场：' + last.cap })));
      const side = K.el('div', { class: 'side' });
      const cvs = keys.map(cd => { const cv = K.el('canvas'); side.appendChild(K.el('div', {}, K.el('b', { text: `复原台${c.benches[cd.bench].short}` + (cd.bench === ans ? ' ✓ 对得上' : ' ✗ 对不上') }), cv, K.el('div', { class: 'muted', style: { fontSize: '12.5px' }, html: `${cd.text}<br>${describeObs(cd.before)} → <b>${describeObs(cd.after)}</b>` }))); return { cv, cd }; });
      box.appendChild(side);
      let stopAnim = null, k = 0;
      const loop = () => { if (!document.body.contains(box)) return; stopAnim = K.animate(1100, t => cvs.forEach(({ cv, cd }) => VIEW.drawScreen(cv, lerpScene(cd.before, cd.after, k % 2 ? 1 - t : t), { w: Math.max(140, Math.min(300, (innerWidth - 90) / 2)), measure: true })), () => { k++; setTimeout(loop, 700); }); };
      setTimeout(loop, 200);
      box.appendChild(K.sayBox(c.closing, 'ok', '🔎'));
      box.appendChild(K.el('div', { class: 'parent-q', text: '家长可以追问：' + c.parentQ }));
      box.appendChild(K.el('div', { class: 'row', style: { marginTop: '10px' } },
        v === 'main' ? K.el('button', { class: 'btn primary grow', 'data-k': 'to-retest', onclick: () => router.go('case', { id: c.id, ver: 'retest' }, { replace: true }) }, '开始复验 →') : null,
        K.el('button', { class: 'btn', 'data-k': 'to-cases', onclick: () => router.back() }, '回到案卷')));
      return box;
    }
    render();
    return { node, cleanup: () => { if (stage) stage.destroy(); } };
  });

  /* ======================= 我来出一题 ======================= */
  router.add('puzzle', () => {
    const P = store.data.puzzle || (store.data.puzzle = { phase: 'make', scene: K.clone(D.lab.one), target: null, solution: null, solve: null });
    const edit = { C: { x: [-3, 3] }, P: { d: [3, 9] } };
    const hist = K.History(); let msg = '', kind = 'info';
    const node = screen(''); let stage = null; const work = K.el('div', { class: 'work' }); const dock = K.el('div', { class: 'dock panel' });
    node.append(K.topbar({ title: '我来出一题', sub: '定格一个目标，交给家人还原', onBack: () => router.back(), app: APP }), work);
    function cur() { return P.phase === 'make' ? P.scene : P.solve; }
    function build() {
      if (stage) stage.destroy(); K.clear(work);
      if (P.phase === 'handoff') {
        work.appendChild(K.el('div', { class: 'scroll grow', style: { padding: '20px', display: 'grid', placeItems: 'center' } },
          K.el('div', { class: 'card', style: { maxWidth: '460px', textAlign: 'center' } },
            K.el('div', { style: { fontSize: '54px' }, text: '🤝' }), K.el('h2', { text: '题目出好了！' }),
            K.el('p', { text: '把设备交给家人。答题的人只看得到目标影子，看不到你是怎么摆的。' }),
            K.el('button', { class: 'btn primary block', 'data-k': 'start-solve', onclick: () => { P.phase = 'solve'; P.solve = K.clone(D.lab.one); msg = ''; kind = 'info'; hist.clear(); store.save(); build(); } }, '我是答题的人，开始'))));
        return;
      }
      stage = VIEW.Stage({
        scene: cur(), edit, names: N, selected: 'P', target: P.phase === 'solve' ? [P.target] : null, lampRail: [-3, 3], propRail: { P: [3, 9] },
        onChange: (sc, fin, info) => { if (!fin) return; if (info.before) hist.push(info.before); if (P.phase === 'make') P.scene = K.clone(sc); else P.solve = K.clone(sc); msg = explainChange(info.before || sc, sc, false) || ''; kind = 'info'; store.save(); renderDock(); },
        onSelect: () => renderDock()
      });
      work.append(K.el('div', { class: 'stage' }, stage.el), dock); renderDock();
    }
    function renderDock() {
      K.clear(dock);
      if (P.phase === 'make') {
        dock.appendChild(K.sayBox(msg || '出题人：挪灯和小兔，摆出一个你想让家人猜的影子，然后点“定格成题目”。', kind));
        dock.appendChild(readouts(P.scene));
        const nb = nudgeBar(stage, edit); if (nb) dock.appendChild(nb);
        dock.appendChild(K.el('div', { class: 'ctl-row' },
          K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.scene = pr; stage.setScene(pr, true); store.save(); renderDock(); } } }, '↩ 撤销'),
          K.el('button', { class: 'btn primary grow', 'data-k': 'freeze-target', onclick: () => { const o = one(P.scene); if (!o) { msg = '现在没有一道清楚的影子，换个位置再定格。'; kind = 'warn'; renderDock(); return; } P.target = { width: o.width, center: o.center }; P.solution = K.clone(P.scene); P.phase = 'handoff'; msg = ''; hist.clear(); K.Sound.play('shot'); store.save(); build(); } }, '📌 定格成题目')));
      } else {
        const o = one(P.solve);
        dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '🎯' }), K.el('span', { text: `还原目标影子：宽 ${fmt(P.target.width)} 格，中心 ${fmt(P.target.center)}` })));
        dock.appendChild(K.sayBox(msg || '答题的人：挪灯和小兔，让幕布上的影子和绿色虚线框完全重合。', kind));
        dock.appendChild(readouts(P.solve));
        const nb = nudgeBar(stage, edit); if (nb) dock.appendChild(nb);
        dock.appendChild(K.el('div', { class: 'ctl-row' },
          K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.solve = pr; stage.setScene(pr, true); store.save(); renderDock(); } } }, '↩ 撤销'),
          K.el('button', { class: 'btn small', 'data-k': 'show-solution', onclick: async () => { if (await K.confirm('看原解？', '看了就知道出题人是怎么摆的。确定要看吗？', '看原解')) { msg = `出题人的摆法：灯在 ${fmt(P.solution.lamps[0].x)}，小兔离灯 ${fmt(P.solution.props[0].d)} 格。（只要影子一样，别的摆法也算对。）`; kind = 'info'; renderDock(); } } }, '看原解'),
          K.el('button', { class: 'btn small ghost', 'data-k': 'new-round', onclick: () => { Object.assign(P, { phase: 'make', scene: K.clone(D.lab.one), target: null, solution: null, solve: null }); hist.clear(); msg = ''; store.save(); build(); } }, '再来一局')));
        dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'check-puzzle', onclick: () => {
          if (o && near(o.width, P.target.width) && near(o.center, P.target.center)) { msg = '完全重合！影子一样就算对，不一定要和出题人摆得一模一样。'; kind = 'ok'; K.Sound.play('win'); K.confetti(); }
          else { msg = o ? `现在宽 ${fmt(o.width)}、中心 ${fmt(o.center)}；目标宽 ${fmt(P.target.width)}、中心 ${fmt(P.target.center)}。${!near(o.width, P.target.width) ? '先把宽度对上：宽度只和小兔离灯多远有关。' : '宽度对了，再挪灯对准中心。'}` : '现在没有一道清楚的影子。'; kind = 'bad'; K.Sound.play('err'); }
          renderDock();
        } }, '✓ 核对'));
      }
    }
    build();
    return { node, cleanup: () => stage && stage.destroy() };
  });

  /* ======================= 我的发现（进度） ======================= */
  router.add('progress', () => {
    const list = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    list.appendChild(K.el('h2', { style: { color: '#fff4e3' }, text: '3 次挑战发现' }));
    D.challenges.forEach(c => {
      const s = store.data.ch[c.id];
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': 'prog-' + c.id },
        s && s.done ? VIEW.thumb(s.discovery.after, { w: 120, h: 54 }) : K.el('div', { style: { width: '120px', height: '54px', borderRadius: '10px', background: '#eee8f8', display: 'grid', placeItems: 'center', flex: 'none' }, text: '？' }),
        K.el('div', { class: 'grow' }, K.el('h3', { text: c.title }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: s && s.done ? c.done : '还没完成' })),
        K.el('button', { class: 'btn small', 'data-k': 'redo-' + c.id, onclick: () => router.go('challenge', { id: c.id }) }, s && s.done ? '重做' : '去试试')));
    });
    list.appendChild(K.el('h2', { style: { color: '#fff4e3', marginTop: '8px' }, text: '2 份结案记录' }));
    D.cases.forEach(c => {
      ['main', 'retest'].forEach(v => {
        const s = (store.data.cases[c.id] || {})[v]; const closed = s && s.closed;
        const key = closed && s.keyCards ? s.photos.find(x => x.id === s.keyCards[0]) : null;
        list.appendChild(K.el('div', { class: 'prog-item', 'data-k': `prog-${c.id}-${v}` },
          key ? VIEW.thumb(key.after, { w: 120, h: 54 }) : K.el('div', { style: { width: '120px', height: '54px', borderRadius: '10px', background: '#eee8f8', display: 'grid', placeItems: 'center', flex: 'none' }, text: '🔍' }),
          K.el('div', { class: 'grow' }, K.el('h3', { text: c.title + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: closed ? '已结案：' + c.done[c.versions[v].answer].split('。')[0] + '。' : (s && s.step ? '调查中' : '还没开始') })),
          K.el('button', { class: 'btn small', 'data-k': `open-${c.id}-${v}`, onclick: () => { if (v === 'retest' && !((store.data.cases[c.id] || {}).main || {}).closed) { K.toast('先把主案结案'); return; } router.go('case', { id: c.id, ver: v }); } }, closed ? '看记录' : '去调查')));
      });
    });
    return screen('', K.topbar({ title: '我的发现', sub: '点任意一项重做或看自己的实验', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });

  /* ======================= 家长页 ======================= */
  router.add('parent', () => {
    const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }),
      K.el('p', { text: '孩子先用手改出一个现象（挪灯、挪道具、遮住一盏灯），再用同一套装置找出哪个说法经得起验证。重点不是记住结论，而是学会“一次只改一样东西，再对比”。' })));
    let any = false;
    D.challenges.forEach(c => {
      const s = store.data.ch[c.id]; if (!s || !s.done) return; any = true;
      const a = one(s.discovery.before), b = one(s.discovery.after); const df = Shadow.diff(s.discovery.before, s.discovery.after, N);
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '挑战：' + c.title }),
        K.el('p', { class: 'muted', text: `孩子实际做的对照：${df.text}。${a ? describeObs(s.discovery.before) : ''} → ${describeObs(s.discovery.after)}。` }),
        K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    });
    D.cases.forEach(c => ['main', 'retest'].forEach(v => {
      const s = (store.data.cases[c.id] || {})[v]; if (!s || !s.closed) return; any = true;
      const cards = (s.keyCards || []).map(id => s.photos.find(x => x.id === id)).filter(Boolean);
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '案件：' + c.title + (v === 'retest' ? '（复验）' : '') }),
        cards.map(cd => K.el('p', { class: 'muted', text: `复原台${c.benches[cd.bench].short}：${cd.text}，${describeObs(cd.before)} → ${describeObs(cd.after)}。` })),
        K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    }));
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子完成挑战或结案后，这里会出现他实际做过的对照和一句可以追问的问题。这里不给孩子打分，也不贴能力标签。' })));
    const det = K.el('details', { class: 'card' }, K.el('summary', { style: { fontWeight: 800, cursor: 'pointer', minHeight: '44px', display: 'flex', alignItems: 'center' }, text: '展开：对应学段和内容边界' }),
      D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t)));
    col.appendChild(det);
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  /* ======================= 设置 ======================= */
  router.add('settings', () => {
    const s = store.data.settings;
    const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '560px', margin: '0 auto', width: '100%' } });
    col.appendChild(K.el('div', { class: 'card' },
      K.el('div', { class: 'ctl-row' },
        K.toggle('静音', s.muted, b => { s.muted = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-mute' }),
        K.toggle('减少动态效果', s.reduceMotion, b => { s.reduceMotion = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-motion' }))));
    col.appendChild(K.el('div', { class: 'card' },
      K.el('h3', { text: '存档' }),
      K.el('p', { class: 'muted', 'data-k': 'storage-state', text: store.available ? '进度自动保存在这台设备的这个浏览器里，不会上传，也不能跨设备同步。' : '这个浏览器现在不能存档：可以正常玩，但关掉后进度不会保留。' }),
      K.el('button', { class: 'btn ghost', 'data-k': 'wipe', onclick: async () => {
        if (!await K.confirm('清除全部存档？', '挑战、案件、出题和设置都会清空。', '继续')) return;
        if (!await K.confirm('真的要清除吗？', '清除后不能恢复。', '确定清除')) return;
        store.wipe(); K.applySettings(store.data.settings); K.toast('存档已清除'); router.reset('home');
      } }, '清除存档')));
    col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '关于' }),
      K.el('p', { class: 'muted', text: `${D.product.sub}《${D.product.title}》v${D.product.version}。单文件离线运行，无登录、无广告、无数据上传。图形和文字均为原创。` })));
    return screen('', K.topbar({ title: '设置', onBack: () => router.back() }), K.el('div', { class: 'scroll grow' }, col));
  });

  /* 全局键盘：Esc 返回 */
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !K.modalOpen && router.cur && router.cur.name !== 'home') router.back(); });
  router.reset('home');
  if (!store.available) setTimeout(() => K.toast('这个浏览器不能存档：可以玩，但本次进度不会保存'), 800);
})();
