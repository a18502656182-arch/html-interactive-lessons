/* ==========================================================
   B 款：电力实验室《谁关了另一盏灯》——玩法与页面
   亮灭全部来自 Circuit；画面来自 VIEWB / ARTB；内容来自 DATA。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, lab: null, ch: {}, cases: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const root = document.getElementById('app');
  const router = K.Router(root, e => { if (['lab', 'challenge', 'case', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); } });
  const APP = { store, router }; window.__APP = APP;

  /* ---------------- 小工具 ---------------- */
  function circ(board, wiring, over) {
    const devices = K.clone(D.boards[board]);
    if (over) devices.forEach(d => { if (over[d.id]) Object.assign(d, over[d.id]); });
    const w = typeof wiring === 'string' ? D.wirings[wiring] : (wiring || []);
    return { devices, wires: w.map((x, i) => ({ id: 'w' + i, a: x[0], b: x[1] })) };
  }
  const lampsOf = c => c.devices.filter(d => d.type === 'lamp').map(d => d.id);
  const codeOf = c => Circuit.litCode(c, lampsOf(c));
  const swOf = c => c.devices.filter(d => d.type === 'switch').map(d => d.closed ? '1' : '0').join('');
  function lampText(c) {
    const r = Circuit.solve(c); const ids = lampsOf(c);
    if (ids.length === 1) return r.lit[ids[0]] ? '灯亮着' : '灯不亮';
    const on = ids.filter(i => r.lit[i]);
    return on.length === ids.length ? '两盏都亮' : on.length === 0 ? '两盏都灭' : `只有${N[on[0]]}亮`;
  }
  function explainChange(before, after, explain) {
    const df = Circuit.diff(before, after, N); if (!df.changes.length) return null;
    const rb = Circuit.solve(before), ra = Circuit.solve(after);
    const ids = lampsOf(after); const changed = ids.filter(i => rb.lit[i] !== ra.lit[i]);
    let out = changed.length ? (ids.length === 1 ? (ra.lit[ids[0]] ? '灯亮了' : '灯灭了') : (lampText(after) === '两盏都灭' ? '两盏灯都灭了' : lampText(after) === '两盏都亮' ? '两盏灯都亮了' : lampText(after))) : (ids.length === 1 ? '灯没有变化' : '两盏灯都没有变化');
    let s = `你${df.text}，${out}。`;
    if (explain) {
      const k = df.changes[0].kind;
      const why = k === 'switch' ? (changed.length > 1 ? '这个开关在两盏灯共同走的那段路上，一断开，两条路一起断。' : changed.length === 1 ? '这个开关只在这一盏灯的路上。' : '这个开关不在任何一盏灯必经的路上，或者路本来就是断的。')
        : k === 'wiring' ? '接线变了，电能走的路也就变了。亮起来的灯，一定在一整圈连通的路上。'
          : k === 'material' ? (Circuit.MATERIALS[df.changes[0].to] && Circuit.MATERIALS[df.changes[0].to].conducts ? '这件材料把缺口接通了，路连成了一圈。' : '这件材料没把缺口接通，路还是断的。')
            : k === 'part' ? '换了一个零件，路上其他东西都没动。' : '';
      if (why) s += `<br><span class="muted">看原因：${why}</span>`;
    }
    return s;
  }
  function lampReadouts(c) {
    const r = Circuit.solve(c); const box = K.el('div', { class: 'readouts' });
    lampsOf(c).forEach(i => box.appendChild(K.el('div', { class: 'readout' + (r.lit[i] ? ' hl' : ''), 'data-r': i }, K.el('b', { text: r.lit[i] ? '亮' : '灭' }), K.el('span', { text: N[i] }))));
    c.devices.filter(d => d.type === 'switch').forEach(d => box.appendChild(K.el('div', { class: 'readout', 'data-r': d.id }, K.el('b', { text: d.closed ? '合' : '断' }), K.el('span', { text: N[d.id] }))));
    return box;
  }
  function wireList(board, onRemove) {
    const c = board.circuit; if (!c.wires.length) return null;
    const box = K.el('div', { class: 'wirelist', role: 'group', 'aria-label': '已接的线（点一下拆下）' });
    c.wires.forEach((w, i) => box.appendChild(K.el('button', { 'data-wireitem': w.id, 'aria-label': '拆下 ' + board.wireLabel(w), class: board.selWire === w.id ? 'sel' : '', onclick: () => { board.removeWire(w.id); onRemove && onRemove(); } },
      K.el('i', { style: { background: ARTB.wireColors[i % ARTB.wireColors.length] } }), board.wireLabel(w), ' ✕')));
    return box;
  }
  function screen(cls, ...kids) { return K.el('section', { class: 'screen ' + (cls || '') }, ...kids); }
  function lockChips(list) { return K.el('div', { class: 'locks' }, list.map(t => K.el('span', { class: 'chip lock' }, '🔒 ' + t))); }
  const BOX = { x: 2, y: 2, w: 96, h: 62 };

  /* ======================= 首屏 ======================= */
  router.add('home', () => {
    const H = D.home; const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    let tries = 0;
    const setBadge = c => { badge.textContent = '现在：' + lampText(c); };
    const board = VIEWB.Board({ circuit: circ('double', 'series'), names: N, toggles: ['SL', 'SR'], tag: '点开关试试',
      onChange: (c, info) => { setBadge(c); tries++; if (info.kind === 'switch' && !info.closed && codeOf(c) === '00' && tries < 3) K.toast('两盏都灭了！只关一边，为什么另一边也灭？'); } });
    setBadge(board.circuit);
    const last = store.data.last;
    const lastLabel = last ? ({ lab: '自由实验台', challenge: '实验挑战', case: '案件', puzzle: '我来出一题' }[last.name] || '') : '';
    const node = screen('home',
      K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, board.el),
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-play', onclick: () => router.go('play') }, '做实验', K.el('small', { text: '自由接线 · 3 个挑战' })),
        K.el('button', { class: 'btn secondary', 'data-k': 'go-cases', onclick: () => router.go('cases') }, '查案子', K.el('small', { text: '2 个案件 · 各有复验' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次：' + lastLabel) : null,
        K.el('button', { class: 'btn small', 'data-k': 'go-puzzle', onclick: () => router.go('puzzle') }, '我来出一题'),
        K.el('button', { class: 'btn small', 'data-k': 'go-progress', onclick: () => router.go('progress') }, '我的发现'),
        K.el('button', { class: 'btn small', 'data-k': 'go-parent', onclick: () => router.go('parent') }, '家长看这里')));
    return { node, cleanup: () => board.destroy() };
  });

  /* ======================= 做实验：目录 ======================= */
  function menuArt(kind) {
    const s = K.svg('svg', { viewBox: '-12 -12 24 24', width: 76, height: 76, 'aria-hidden': 'true' });
    s.innerHTML = `<defs>${ARTB.defs()}</defs>`;
    if (kind === 'case') { s.appendChild(K.svg('circle', { cx: -2, cy: -2, r: 6.5, fill: 'none', stroke: '#ffc233', 'stroke-width': 1.6 })); s.appendChild(K.svg('line', { x1: 3, y1: 3, x2: 9, y2: 9, stroke: '#ffc233', 'stroke-width': 2.2, 'stroke-linecap': 'round' })); }
    else if (kind === 'mat') { ['metal', 'copper', 'plastic'].forEach((m, i) => s.appendChild(K.svg('rect', { x: -9, y: -8 + i * 6, width: 18, height: 4, rx: 1, fill: ARTB.matColor[m] }))); }
    else if (kind === 'two') { s.appendChild(ARTB.lamp({ x: -5, y: 0 }, true)); s.appendChild(ARTB.lamp({ x: 5.5, y: 0 }, false)); }
    else s.appendChild(ARTB.lamp({ x: 0, y: 1 }, kind !== 'off'));
    return s;
  }
  router.add('play', () => {
    const ch = store.data.ch;
    const grid = K.el('div', { class: 'menu-grid' },
      K.el('button', { class: 'mcard', 'data-k': 'open-lab', onclick: () => router.go('lab') }, K.el('div', { class: 'art' }, menuArt('two')),
        K.el('div', {}, K.el('h3', { text: '自由实验台' }), K.el('p', { text: '单灯或双灯，随便接线、换材料、拨开关。' }))),
      D.challenges.map((c, i) => K.el('button', { class: 'mcard', 'data-k': 'open-' + c.id, onclick: () => router.go('challenge', { id: c.id }) },
        K.el('div', { class: 'art' }, menuArt(['one', 'mat', 'two'][i])),
        K.el('div', {}, K.el('h3', { text: `挑战 ${i + 1}　${c.title}` }), K.el('p', { text: c.short })),
        ch[c.id] && ch[c.id].done ? K.el('span', { class: 'chip ok state' }, '✓ 已发现') : null)));
    return screen('', K.topbar({ title: '做实验', sub: '电力实验室', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '屏幕里的低压电池电路，随便接也不会有危险。真实的家用电不能这样试。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 自由实验台 ======================= */
  const PRESETS = [['series', '一条路'], ['parallel', '两条独立的路'], ['leftMaster', '左总控'], ['rightMaster', '右总控'], ['empty', '空板']];
  router.add('lab', () => {
    const L = store.data.lab || (store.data.lab = { kind: 'double', c: circ('double', 'series'), explain: true, frozen: null });
    const hist = K.History(); let msg = '接线、拨开关、换材料，看灯怎么变。拖动接线柱就能拉线，点导线可以拆下。', kind = 'info', peek = false;
    let board = null; const stageEl = K.el('div', { class: 'stage' }); const dock = K.el('div', { class: 'dock panel' });
    function mk() {
      if (board) board.destroy(); K.clear(stageEl);
      board = VIEWB.Board({ circuit: peek && L.frozen ? L.frozen : L.c, names: N, editWires: !peek, toggles: peek ? [] : L.c.devices.filter(d => d.type === 'switch').map(d => d.id), explain: L.explain, tag: peek ? '正在看：刚才' : '自由实验台',
        onChange: (c, info) => { if (info.before) hist.push(info.before); msg = explainChange(info.before || c, c, L.explain) || msg; kind = 'info'; L.c = K.clone(c); store.save(); renderDock(); },
        onSelectWire: () => renderDock(), onSelectTerm: t => { if (t) { msg = '选中了一个接线柱。再点另一个接线柱，就能接上一根线。'; kind = 'info'; renderDock(); } } });
      stageEl.appendChild(board.el);
    }
    function apply(c, why) { hist.push(L.c); const b = L.c; L.c = K.clone(c); mk(); msg = why || explainChange(b, L.c, L.explain) || msg; store.save(); renderDock(); }
    function renderDock() {
      K.clear(dock);
      dock.appendChild(K.sayBox(msg, kind));
      dock.appendChild(lampReadouts(L.c));
      if (L.frozen) dock.appendChild(K.el('div', { class: 'row' },
        K.el('span', { class: 'chip info', 'data-k': 'compare' }, `刚才：${lampText(L.frozen)} → 现在：${lampText(L.c)}`),
        K.el('button', { class: 'btn small', 'data-k': 'peek', onclick: () => { peek = !peek; mk(); renderDock(); } }, peek ? '看现在' : '看刚才'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'unfreeze', onclick: () => { L.frozen = null; peek = false; mk(); store.save(); renderDock(); } }, '清除定格')));
      if (board.selWire) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-wire', onclick: () => board.removeWire(board.selWire) }, '✂ 拆下选中的线'));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.seg([['single', '单灯'], ['double', '双灯']], L.kind, v => { if (v === L.kind) return; L.kind = v; apply(v === 'single' ? circ('single', 'singleLoop') : circ('double', 'series'), v === 'single' ? '换成单灯装置：缺口里可以换不同的材料。' : '换成双灯装置：可以一键换成几种常见接法，也可以自己接。'); }, '装置'),
        K.toggle('看原因', L.explain, b => { L.explain = b; board.setExplain(b); store.save(); renderDock(); }, { 'data-k': 'explain' })));
      if (L.kind === 'double') dock.appendChild(K.el('div', { class: 'ctl-row' }, PRESETS.map(([w, t]) => K.el('button', { class: 'btn small', 'data-k': 'preset-' + w, onclick: () => apply(circ('double', w === 'empty' ? [] : w), w === 'empty' ? '拆掉了全部接线，自己从头接吧。' : `换成了“${t}”的接法。拨拨两个开关看看。`) }, t))));
      else dock.appendChild(K.el('div', { class: 'matrow' }, [['metal'], ['copper'], ['foil'], ['plastic'], ['rubber'], [null]].map(([m]) => {
        const cur = L.c.devices.find(d => d.id === 'K').material || null;
        return K.el('button', { class: 'mat', 'aria-pressed': String(cur === m), 'data-k': 'mat-' + (m || 'none'), onclick: () => { const c = K.clone(L.c); c.devices.find(d => d.id === 'K').material = m; if (board.tryApply(c, { kind: 'material' })) { } } },
          m ? K.el('span', { class: 'sw', style: { background: ARTB.matColor[m] } }) : K.el('span', { text: '—' }), m ? Circuit.MATERIALS[m].name : '空着');
      })));
      const wl = wireList(board); if (wl && !peek) dock.appendChild(K.el('details', {}, K.el('summary', { style: { fontWeight: 800, minHeight: '40px', cursor: 'pointer' }, text: `已接 ${L.c.wires.length} 根线（键盘也能拆）` }), wl));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn small', 'data-k': 'trace', onclick: () => { const tr = Circuit.trace(L.c); board.showTrace(tr); msg = tr.complete ? '从电池正极出发，能一路走回负极：这条路是通的。' : traceMsg(tr, L.c); kind = tr.complete ? 'ok' : 'warn'; renderDock(); } }, '🔍 查一查'),
        K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { L.frozen = K.clone(L.c); K.Sound.play('shot'); msg = '定格好了“刚才”。随便改，再点“看刚才”来回比。'; store.save(); renderDock(); } }, '📌 定格“刚才”'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const p = hist.pop(); if (p) { L.c = p; mk(); msg = '撤销了一步。'; store.save(); renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => apply(L.kind === 'single' ? circ('single', 'singleLoop') : circ('double', 'series'), '复位了。') }, '复位')));
    }
    mk(); renderDock();
    const node = screen('', K.topbar({ title: '自由实验台', sub: '没有标准答案，随便试', onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, stageEl, dock));
    return { node, cleanup: () => board && board.destroy() };
  });
  function traceMsg(tr, c) {
    if (!tr.gap) return '电从正极出发，走不回负极。看看哪里还没接上。';
    const [id, t] = tr.gap.term.split('.'); const n = N[id] || id;
    if (tr.gap.kind === 'switch') return `电从电池正极出发，走到${n}这里就没路了：${n}是断开的。`;
    if (tr.gap.kind === 'slot') return '电从电池正极出发，走到缺口这里就没路了：缺口里的东西没接通。';
    if (tr.gap.kind === 'link') return '电走到连接片这里就过不去了。';
    return `电从电池正极出发，走到${n}${t === 'a' ? '左端' : t === 'b' ? '右端' : ''}就没路了：这一头还没接线。闪着红圈的地方就是缺口。`;
  }

  /* ======================= 挑战 B1–B3 ======================= */
  router.add('challenge', p => {
    const C = D.challenges.find(c => c.id === p.id);
    const st = store.data.ch[C.id] || (store.data.ch[C.id] = { done: false, guess: null, tries: 0 });
    const run = { steps: [false, false, false, false], tested: {}, groups: {}, achieved: {}, sig: null, sortedOK: false };
    let start = C.id === 'B1' ? circ('b1', 'b1') : C.id === 'B2' ? circ('single', 'singleLoop', { K: { material: null } }) : circ('double', 'series');
    let cur = K.clone(start); const hist = K.History();
    let msg = C.goal, kind = 'info', explain = C.id === 'B3';
    const stageEl = K.el('div', { class: 'stage' }); const dock = K.el('div', { class: 'dock panel' }); let board = null;
    function mk() {
      if (board) board.destroy(); K.clear(stageEl);
      board = VIEWB.Board({ circuit: cur, names: N, editWires: C.id !== 'B2', toggles: C.id === 'B2' ? [] : cur.devices.filter(d => d.type === 'switch').map(d => d.id), explain,
        onChange: (c, info) => { if (info.before) hist.push(info.before); const b = info.before || cur; cur = K.clone(c); afterChange(b, c, info); },
        onSelectWire: () => renderDock(), onSelectTerm: t => { if (t && C.id === 'B1') { msg = '选中了。再点另一个接线柱，就能接上。'; renderDock(); } } });
      stageEl.appendChild(board.el);
    }
    function afterChange(b, c, info) {
      msg = explainChange(b, c, true) || msg; kind = 'info';
      const lb = Circuit.solve(b).lit, la = Circuit.solve(c).lit;
      if (C.id === 'B1') {
        if (!run.steps[0] && la.La) { run.steps[0] = true; msg = '灯亮了！连成一圈，灯就亮。<br>下一步：只拨开关，让灯灭一次。'; kind = 'ok'; K.Sound.play('ok'); }
        else if (run.steps[0] && !run.steps[1] && lb.La && !la.La) {
          if (info.kind === 'switch') { run.steps[1] = true; msg = '开关一断，灯就灭了。最后：再拨开关，让灯重新亮。'; kind = 'ok'; K.Sound.play('ok'); }
          else { msg = '拔线也能让灯灭，但这次要用开关来控制。把线接回去。'; kind = 'warn'; }
        } else if (run.steps[1] && !run.steps[2] && !lb.La && la.La) {
          if (info.kind === 'switch') { run.steps[2] = true; msg = '灯又亮了。三步都做到了，点“验证”吧。'; kind = 'ok'; K.Sound.play('ok'); }
          else msg = '灯亮了，不过这次要用开关让它重新亮：先把开关断开，再合上。';
        }
      }
      if (C.id === 'B3') {
        const sig = Circuit.wiringSig(c);
        if (sig !== run.sig) { if (run.sig !== null && Object.keys(run.achieved).length) { msg += '<br>接法改了，刚才做到的组合要在新接法下重新做一遍。'; } run.sig = sig; run.achieved = {}; }
        const code = codeOf(c);
        if (['10', '01', '11'].includes(code) && !run.achieved[code]) {
          run.achieved[code] = true; K.Sound.play('ok');
          const got = Object.keys(run.achieved);
          const other = code === '10' ? '01' : code === '01' ? '10' : null;
          if (other && !run.achieved[other]) { msg = '这次成功了，试试把任务换给另一边。'; kind = 'ok'; }
          else if (got.length === 3) { msg = '同一种接法下，三种都做到了！点“验证”。'; kind = 'ok'; }
          else { msg = `做到了“${{ '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' }[code]}”。`; kind = 'ok'; }
        }
      }
      if (C.id === 'B2') b2Track(b, c);
      renderDock();
    }
    /* ---- B2 材料测试 ---- */
    async function insert(m) {
      if (m !== 'metal' && !run.tested.metal) { msg = '先用已知是好的金属连接片试一下，确认装置正常。'; kind = 'warn'; K.Sound.play('err'); renderDock(); return; }
      if (m !== 'metal' && !run.tested[m]) {
        const g = await K.modal({ title: '先猜一猜', body: `把<b>${Circuit.MATERIALS[m].name}</b>插进缺口，灯会亮吗？<br><span class="muted">猜错不扣分。</span>`, actions: [{ label: '会亮', value: 'on' }, { label: '不会亮', value: 'off' }, { label: '不猜，直接试', value: 'skip', primary: true }] });
        if (g === null) return;
        run.guess = run.guess || {}; run.guess[m] = g;
      }
      const c = K.clone(cur); c.devices.find(d => d.id === 'K').material = m; board.tryApply(c, { kind: 'material' });
    }
    function b2Track(b, c) {
      const m = c.devices.find(d => d.id === 'K').material; if (!m) return;
      const lit = !!Circuit.solve(c).lit.La;
      const first = !run.tested[m]; run.tested[m] = { lit };
      if (m === 'metal' && !run.steps[0]) { run.steps[0] = true; msg = '金属连接片插进去，灯亮了：装置是好的。现在一次换一件材料来测。'; kind = 'ok'; K.Sound.play('ok'); }
      else if (m !== 'metal') {
        const g = run.guess && run.guess[m];
        msg = `${Circuit.MATERIALS[m].name}插进去，灯${lit ? '<b>亮了</b>' : '<b>没亮</b>'}。` + (g && g !== 'skip' && first ? ((g === 'on') === lit ? '和你猜的一样。' : '和你猜的不一样——所以要试。') : '');
        kind = 'info';
        if (C.samples.every(s => run.tested[s])) { run.steps[1] = true; msg += '<br>四件都测过了。把它们按实际结果分到两组里。'; }
      } else if (run.sortedOK) { run.steps[3] = true; msg = C.done; kind = 'ok'; win(); }
    }
    function cycleGroup(m) {
      if (!run.tested[m]) { msg = `${Circuit.MATERIALS[m].name}还没测过，先插进缺口试一试。`; kind = 'warn'; K.Sound.play('err'); renderDock(); return; }
      const order = [undefined, 'on', 'off']; const i = order.indexOf(run.groups[m]); run.groups[m] = order[(i + 1) % 3]; K.Sound.play('tap'); renderDock();
    }
    function verify() {
      st.tries++;
      if (C.id === 'B1') {
        if (run.steps.slice(0, 3).every(Boolean) && Circuit.solve(cur).lit.La) return win();
        msg = !run.steps[0] ? '灯还没亮过。试试点“查一查”，找出路在哪里断开。' : !run.steps[1] ? '还差一步：只拨开关，让灯灭一次。' : !run.steps[2] ? '还差最后一步：再拨开关，让灯重新亮。' : '灯现在没亮，把开关合上再验证。';
      } else if (C.id === 'B2') {
        if (!C.samples.every(s => run.tested[s])) msg = '还有材料没测过：' + C.samples.filter(s => !run.tested[s]).map(s => Circuit.MATERIALS[s].name).join('、') + '。';
        else {
          const wrong = C.samples.find(s => run.groups[s] !== (run.tested[s].lit ? 'on' : 'off'));
          if (wrong) msg = run.groups[wrong] ? `${Circuit.MATERIALS[wrong].name}放错了组：刚才它插进去时，灯${run.tested[wrong].lit ? '亮了' : '没亮'}。点它可以换组。` : `${Circuit.MATERIALS[wrong].name}还没分组。`;
          else { run.sortedOK = true; run.steps[2] = true; msg = '分得对！最后一步：把金属连接片换回去。'; kind = 'ok'; K.Sound.play('ok'); renderDock(); return; }
        }
      } else if (C.id === 'B3') {
        const got = Object.keys(run.achieved);
        if (got.length === 3) return win();
        const single = run.achieved['10'] || run.achieved['01'];
        msg = (got.length ? `这种接法下已经做到：${got.map(c => ({ '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' }[c])).join('、')}。还差：${['10', '01', '11'].filter(c => !run.achieved[c]).map(c => ({ '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' }[c])).join('、')}。` : '同一种接法下，要做到只亮左灯、只亮右灯、两盏一起亮。')
          + (single ? '' : '<br>现在的接法关一边就两盏都灭，试试改接线。');
      }
      kind = 'bad'; K.Sound.play('err'); store.save(); renderDock();
    }
    function win() {
      st.done = true; st.at = K.now();
      st.discovery = { text: C.done, c: K.clone(cur), tested: C.id === 'B2' ? K.clone(run.tested) : null, achieved: C.id === 'B3' ? Object.keys(run.achieved) : null };
      store.save(); K.Sound.play('win'); K.confetti();
      K.modal({ title: '🎉 挑战完成：' + C.title, body: K.el('div', {}, K.el('p', { html: '<b>' + C.done + '</b>' }), K.el('div', { class: 'parent-q', text: '家长可以追问：' + C.parentQ })), actions: [{ label: '再玩一次', value: 'again' }, { label: '回到目录', value: 'menu', primary: true }] })
        .then(v => { if (v === 'again') router.go('challenge', { id: C.id }, { replace: true }); else if (v === 'menu') router.back(); });
      renderDock();
    }
    function renderDock() {
      K.clear(dock);
      dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '🎯' }), K.el('span', { text: C.goal })));
      dock.appendChild(lockChips(C.locks));
      dock.appendChild(K.sayBox(msg, kind));
      dock.appendChild(lampReadouts(cur));
      if (C.id === 'B1') dock.appendChild(K.el('ol', { class: 'steps-list' }, C.steps.map((t, i) => K.el('li', { class: run.steps[i] ? 'done' : '' }, K.el('i', { text: run.steps[i] ? '✓' : String(i + 1) }), t))));
      if (C.id === 'B3') dock.appendChild(K.el('ol', { class: 'steps-list' }, [['10', '只亮左灯'], ['01', '只亮右灯'], ['11', '两盏一起亮']].map(([c, t]) => K.el('li', { class: run.achieved[c] ? 'done' : '' }, K.el('i', { text: run.achieved[c] ? '✓' : '○' }), t + '（同一种接法下）'))));
      if (C.id === 'B2') {
        dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '13px', fontWeight: 700 }, text: '点一件材料，插进缺口：' }));
        const m0 = cur.devices.find(d => d.id === 'K').material;
        dock.appendChild(K.el('div', { class: 'matrow' }, ['metal'].concat(C.samples).map(m => K.el('button', { class: 'mat' + (run.tested[m] ? ' tested' : ''), 'data-res': run.tested[m] ? (run.tested[m].lit ? '测过：亮' : '测过：没亮') : '', 'aria-pressed': String(m0 === m), 'data-k': 'mat-' + m, onclick: () => insert(m) },
          K.el('span', { class: 'sw', style: { background: ARTB.matColor[m] } }), Circuit.MATERIALS[m].name + (m === 'metal' ? '（已知是好的）' : '')))));
        dock.appendChild(K.el('div', { class: 'bins' }, [['on', '这次灯亮了'], ['off', '这次灯没亮']].map(([g, t]) => K.el('div', { class: 'bin', 'data-k': 'bin-' + g }, K.el('h4', { text: (g === 'on' ? '💡 ' : '⚫ ') + t }),
          K.el('div', { class: 'chips' }, C.samples.filter(s => run.groups[s] === g).map(s => K.el('button', { class: 'chip', 'data-k': 'grp-' + s, onclick: () => cycleGroup(s) }, Circuit.MATERIALS[s].name, ' ⇄')))))));
        const un = C.samples.filter(s => !run.groups[s]);
        if (un.length) dock.appendChild(K.el('div', { class: 'row' }, K.el('span', { class: 'muted', style: { fontSize: '13px' }, text: '点一下放进左组，再点放进右组：' }), un.map(s => K.el('button', { class: 'chip' + (run.tested[s] ? '' : ' lock'), 'data-k': 'grp-' + s, 'aria-disabled': run.tested[s] ? null : 'true', onclick: () => cycleGroup(s) }, Circuit.MATERIALS[s].name + (run.tested[s] ? '' : '（先测）')))));
      }
      if (board && board.selWire) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-wire', onclick: () => board.removeWire(board.selWire) }, '✂ 拆下选中的线'));
      if (C.id !== 'B2') { const wl = wireList(board); if (wl) dock.appendChild(K.el('details', {}, K.el('summary', { style: { fontWeight: 800, minHeight: '40px', cursor: 'pointer' }, text: `已接 ${cur.wires.length} 根线（点一根拆下）` }), wl)); }
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        C.id === 'B1' ? K.el('button', { class: 'btn small', 'data-k': 'trace', onclick: () => { const tr = Circuit.trace(cur); board.showTrace(tr); msg = tr.complete ? '路是通的：从电池正极能一路走回负极。' : traceMsg(tr, cur); kind = tr.complete ? 'ok' : 'warn'; renderDock(); } }, '🔍 查一查') : null,
        C.id === 'B3' ? K.toggle('看原因', explain, b => { explain = b; board.setExplain(b); }, { 'data-k': 'explain' }) : null,
        C.id === 'B3' ? K.el('button', { class: 'btn small', 'data-k': 'empty-board', onclick: () => { hist.push(cur); const b = cur; cur = circ('double', []); mk(); afterChange(b, cur, { kind: 'wiring' }); } }, '换一块空接线板') : null,
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { const b = cur; cur = pr; mk(); afterChange(b, cur, { kind: 'undo' }); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(cur); cur = K.clone(start); Object.assign(run, { steps: [false, false, false, false], tested: {}, groups: {}, achieved: {}, sig: null, sortedOK: false }); mk(); msg = '回到开始。' + C.goal; kind = 'info'; renderDock(); } }, '任务复位')));
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'verify', onclick: verify }, '✓ 验证'));
    }
    mk(); run.sig = Circuit.wiringSig(cur); renderDock();
    const node = screen('', K.topbar({ title: C.title, sub: '实验挑战 · ' + C.id, onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, stageEl, dock));
    if (C.guess && !st.guess && !st.skipGuess) setTimeout(() => {
      K.modal({ title: '先猜一猜', body: C.guess.q + '<br><span class="muted">猜错不扣分，也可以直接试。</span>', actions: C.guess.opts.map(o => ({ label: o[1], value: o[0] })).concat([{ label: '先不猜，直接试', value: 'skip', primary: true }]) })
        .then(v => { if (v === 'skip' || !v) st.skipGuess = true; else { st.guess = v; msg = `你猜“${C.guess.opts.find(o => o[0] === v)[1]}”。动手试试看！`; renderDock(); } store.save(); });
    }, 60);
    return { node, cleanup: () => board && board.destroy() };
  });

  /* ======================= 查案子：目录 ======================= */
  function caseState(id, ver) {
    const c = store.data.cases[id] || (store.data.cases[id] = {});
    return c[ver] || (c[ver] = { step: 0, maxStep: 0, hyp: null, choice: null, side: null, cards: [], sel: [], closed: false, fb: null, helps: 0, repaired: false });
  }
  router.add('cases', () => {
    const grid = K.el('div', { class: 'menu-grid' });
    D.cases.forEach(c => {
      const m = caseState(c.id, 'main'), r = caseState(c.id, 'retest');
      grid.appendChild(K.el('button', { class: 'mcard case', 'data-k': 'open-' + c.id, onclick: () => router.go('case', { id: c.id, ver: 'main' }) },
        K.el('div', { class: 'art' }, menuArt('case')), K.el('div', {}, K.el('h3', { text: `${c.tag}　${c.title}` }), K.el('p', { text: c.story.slice(0, 36) + '……' })),
        m.closed ? K.el('span', { class: 'chip ok state' }, '✓ 已结案') : m.step > 0 ? K.el('span', { class: 'chip info state' }, '调查中') : null));
      grid.appendChild(K.el('button', { class: 'mcard case' + (m.closed ? '' : ' locked'), 'data-k': 'open-' + c.id + '-retest', onclick: () => m.closed ? router.go('case', { id: c.id, ver: 'retest' }) : K.toast('先把主案结案，复验才会出现') },
        K.el('div', { class: 'art' }, menuArt('case')), K.el('div', {}, K.el('h3', { text: `${c.title} · 复验` }), K.el('p', { text: m.closed ? '换了一个关键条件，照抄上次的答案就不灵了。' : '主案结案后开放' })),
        r.closed ? K.el('span', { class: 'chip ok state' }, '✓ 已结案') : null));
    });
    return screen('', K.topbar({ title: '查案子', sub: '自己动手取证', onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每个案子都要你亲手测试、留下记录，再用记录说话。' })), K.el('div', { class: 'scroll grow' }, grid));
  });

  const STEPS = [{ id: 'scene', label: '现场' }, { id: 'guess', label: '猜想' }, { id: 'probe', label: '取证' }, { id: 'check', label: '核对' }, { id: 'fix', label: '修好' }, { id: 'close', label: '结案' }];

  /* ======================= 案件通用外壳 ======================= */
  router.add('case', p => {
    const c = D.cases.find(x => x.id === p.id), v = p.ver || 'main', cs = caseState(c.id, v);
    const node = screen('case-screen');
    const top = K.topbar({ title: `${c.title}${v === 'retest' ? ' · 复验' : ''}`, sub: c.tag + (v === 'retest' ? ' · 换了一个条件' : ''), onBack: () => router.back(), app: APP });
    node.append(top); let nav = null; const body = K.el('div', { class: 'work' }); node.append(body);
    const ctx = { c, v, cs, body, setStep, render, say: null };
    let cleanup = null;
    function setStep(i) { cs.step = i; cs.maxStep = Math.max(cs.maxStep, i); store.save(); render(); }
    function render() {
      if (cleanup) { cleanup(); cleanup = null; }
      K.clear(body); if (nav) nav.remove();
      const done = cs.closed ? 5 : Math.min(cs.maxStep, 5) - 1;
      nav = K.stepper(STEPS, cs.step, done, i => { if (i >= 4 && !cs.solved) return; if (i === 5 && !cs.closed) return; setStep(i); });
      top.after(nav);
      cleanup = (c.id === 'B4' ? B4 : B5)(ctx) || null;
    }
    render();
    return { node, cleanup: () => cleanup && cleanup() };
  });
  function restartBtn(ctx) {
    const { c, v, cs } = ctx; if (!(cs.maxStep > 0)) return null;
    return K.el('button', { class: 'btn ghost block', style: { color: 'var(--top-ink)' }, 'data-k': 'restart-case', onclick: async () => { if (!await K.confirm('重开这个案子？', '这个版本的记录、选择和进度都会清空，另一个版本不受影响。', '重开')) return; delete store.data.cases[c.id][v]; store.save(); router.go('case', { id: c.id, ver: v }, { replace: true }); } }, '重开这个案子');
  }
  function pane() { const p = K.el('div', { class: 'scroll grow', style: { padding: '0 14px 20px' } }); const col = K.el('div', { style: { maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' } }); p.appendChild(col); return [p, col]; }
  function hypButtons(cs, key, list) {
    return K.el('div', { class: 'hyps', role: 'group' }, list.map(([id, b, t]) => K.el('button', { class: 'hyp', 'aria-pressed': String(cs[key] === id), 'data-k': key + '-' + id, onclick: ev => { cs[key] = cs[key] === id ? null : id; store.save(); K.Sound.play('tap'); ev.currentTarget.parentElement.querySelectorAll('.hyp').forEach(h => h.setAttribute('aria-pressed', String(h.getAttribute('data-k') === key + '-' + cs[key]))); } },
      K.el('span', { class: 'badge', text: b }), K.el('span', { text: t }))));
  }
  function caseCard(cs, cd, selectable, label) {
    const sel = cs.sel.includes(cd.id);
    return K.el(selectable ? 'button' : 'div', { class: 'ecard b' + (sel ? ' sel' : ''), 'data-card': cd.id, 'aria-pressed': selectable ? String(sel) : null,
      onclick: selectable ? ev => { const on = !cs.sel.includes(cd.id); cs.sel = on ? cs.sel.concat(cd.id) : cs.sel.filter(x => x !== cd.id); ev.currentTarget.classList.toggle('sel', on); ev.currentTarget.setAttribute('aria-pressed', String(on)); K.Sound.play('tap'); store.save(); } : null },
      K.el('span', { class: 'check', text: '✓' }), K.el('div', { class: 'tag' }, K.el('span', { text: label }), K.el('span', { text: '记录' })),
      K.el('div', { class: 'row2' }, K.el('span', { html: cd.text }), VIEWB.lampsChip(cd.code, cd.labels)));
  }

  /* ======================= B4 换了灯泡还不亮 ======================= */
  function B4(ctx) {
    const { c, v, cs, body, setStep } = ctx; const V = c.versions[v];
    const partName = id => c.parts.find(x => x[0] === id)[1];
    const original = () => circ('b4', 'singleLoop', { [V.faulty]: { faulty: true } });
    const withSpare = id => { const cc = original(); const d = cc.devices.find(x => x.id === id); d.part = 'spare'; d.faulty = false; return cc; };
    let msg = '', kind = 'info';
    if (cs.step === 0) {
      const [pn, col] = pane();
      col.append(K.el('div', { class: 'story' }, K.el('div', { class: 'who', text: c.tag + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { style: { fontSize: '16.5px', margin: 0 }, text: v === 'retest' ? c.retestStory : c.story })),
        K.el('div', { class: 'recbox', 'data-k': 'record' }, K.el('h3', { text: '📋 已知情况' }),
          K.el('div', { class: 'rec-row' }, K.el('span', { text: '原装置，开关合上' }), VIEWB.lampsChip(codeOf(original()), ['灯'])),
          K.el('div', { class: 'rec-row' }, K.el('span', { text: '有人只换上了备用灯泡' }), VIEWB.lampsChip(codeOf(withSpare('La')), ['灯'])),
          K.el('p', { class: 'muted', style: { color: '#9fc3d6', fontSize: '13px', margin: '6px 0 0' }, text: '备用的电池、灯泡、连接片都是好的。' })),
        K.el('button', { class: 'btn primary block', 'data-k': 'start', onclick: () => setStep(cs.maxStep > 0 && !cs.closed ? Math.min(cs.maxStep, 3) : 1) }, cs.maxStep > 0 && !cs.closed ? '继续调查 →' : '开始调查 →'), restartBtn(ctx));
      body.appendChild(pn); return;
    }
    if (cs.step === 1) {
      const [pn, col] = pane();
      col.append(K.el('h2', { style: { color: 'var(--top-ink)' }, text: '你觉得哪一样坏了？' }), K.el('p', { style: { color: '#bfe3f2' }, text: '先选一个也可以，之后能改。选对也不会直接过关——要靠测试记录。' }),
        hypButtons(cs, 'hyp', c.parts.map(([id, n], i) => [id, '甲乙丙'[i], n])), K.el('button', { class: 'btn primary block', 'data-k': 'to-probe', onclick: () => setStep(2) }, '去测试台 →'));
      body.appendChild(pn); return;
    }
    if (cs.step === 2 || cs.step === 4) {
      const fixing = cs.step === 4;
      let curC = fixing ? (cs.fixC || original()) : (cs.testC || original()); const installed = () => (curC.devices.find(d => d.part === 'spare') || {}).id || null;
      const stageEl = K.el('div', { class: 'stage' }); const dock = K.el('div', { class: 'dock panel' });
      let board = null; let sawOff = !!cs.fixSawOff;
      function mk() { if (board) board.destroy(); K.clear(stageEl); board = VIEWB.Board({ circuit: curC, names: N, toggles: fixing && cs.fixPart ? ['S'] : [], tag: fixing ? '修理台' : '测试台（零件内部看不见）', onChange: (cc, info) => { curC = K.clone(cc); if (fixing) { cs.fixC = curC; onFixToggle(info); } } }); stageEl.appendChild(board.el); }
      function swap(id) {
        const prev = installed();
        if (fixing) { curC = withSpare(id); cs.fixPart = id; cs.fixC = curC; cs.fixSawOff = false; sawOff = false; msg = `正式换上了备用${partName(id)}。现在拨一次开关复测：先断开，再合上。`; kind = 'info'; K.Sound.play('snap'); store.save(); mk(); renderDock(); return; }
        if (prev === id) { curC = original(); msg = `装回了原来的${partName(id)}。`; }
        else { curC = withSpare(id); msg = (prev ? `先把备用${partName(prev)}换回原来的，再` : '') + `只换上备用${partName(id)}：灯${Circuit.solve(curC).lit.La ? '<b>亮了</b>' : '<b>还是不亮</b>'}。要留下证据就点“📷 记下这次”。`; }
        kind = 'info'; K.Sound.play('snap'); cs.testC = curC; store.save(); mk(); renderDock();
      }
      function onFixToggle(info) {
        const lit = Circuit.solve(curC).lit.La;
        if (info.kind === 'switch' && !info.closed) { sawOff = true; cs.fixSawOff = true; msg = '断开了，灯灭。再合上看看。'; }
        else if (info.kind === 'switch' && info.closed && sawOff && lit) {
          if (cs.fixPart === V.faulty) { cs.repaired = true; msg = '合上开关，灯亮了：修好了！'; kind = 'ok'; K.Sound.play('win'); }
          else { msg = `合上开关，灯还是不亮。换上备用${partName(cs.fixPart)}没有修好，再想想记录。`; kind = 'bad'; }
        } else if (info.kind === 'switch' && info.closed && !lit) { msg = `合上开关，灯还是不亮。换上备用${partName(cs.fixPart)}没有修好。`; kind = 'bad'; }
        store.save(); renderDock();
      }
      function record() {
        const ins = installed(); const lit = !!Circuit.solve(curC).lit.La;
        const text = ins ? `只换备用${partName(ins)}` : '原装置，什么都没换';
        if (cs.cards.some(x => x.part === ins && x.lit === lit)) { msg = '这条记录已经有了。'; kind = 'warn'; renderDock(); return; }
        cs.cards.push(Object.freeze({ id: 'c' + K.uid(), caseId: c.id, version: v, part: ins, lit, text, code: lit ? '1' : '0', labels: ['灯'], at: K.now(), circuit: K.clone(curC) }));
        K.Sound.play('shot'); msg = `记下了：${text} → 灯${lit ? '亮' : '不亮'}。`; kind = 'ok'; store.save(); renderDock();
      }
      function renderDock() {
        K.clear(dock);
        if (fixing) {
          dock.appendChild(K.sayBox(msg || '把坏的零件换成备用的，然后拨一次开关复测：先断开、再合上，灯亮了才算修好。', kind));
          dock.appendChild(lampReadouts(curC));
          dock.appendChild(K.el('div', { class: 'ctl-row' }, c.parts.map(([id, n]) => K.el('button', { class: 'btn small' + (cs.fixPart === id ? ' primary' : ''), 'data-k': 'fix-' + id, onclick: () => swap(id) }, (cs.fixPart === id ? '✓ 已换上备用' : '正式换上备用') + n))));
          dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'finish-fix', disabled: cs.repaired ? null : true, onclick: () => { cs.closed = true; cs.closedAt = K.now(); K.Sound.play('win'); K.confetti(); setStep(5); } }, cs.repaired ? '结案 →' : '修好并复测后才能结案'));
          return;
        }
        const ins = installed(); const lampDone = cs.cards.some(x => x.part === 'La');
        dock.appendChild(K.sayBox(msg || (lampDone ? '每次只换上一件备用零件，看灯亮不亮，再记下来。' : '先自己重做一遍：只换上备用灯泡，看看是不是还不亮。'), kind));
        dock.appendChild(lampReadouts(curC));
        dock.appendChild(K.el('div', { class: 'ctl-row' }, c.parts.map(([id, n]) => {
          const locked = !lampDone && id !== 'La';
          return K.el('button', { class: 'btn small' + (ins === id ? ' secondary' : ''), 'data-k': 'swap-' + id, 'aria-disabled': locked ? 'true' : null, onclick: () => locked ? (msg = '先自己重做“只换灯泡”的测试。', kind = 'warn', K.Sound.play('err'), renderDock()) : swap(id) }, ins === id ? `↩ 装回原来的${n}` : `换上备用${n}`);
        })));
        dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '12.5px' }, text: '一次只换一件：换下一件之前，会自动把上一件换回原来的。两件一起换就分不清是谁的问题了。' }));
        dock.appendChild(K.el('div', { class: 'ctl-row' }, K.el('button', { class: 'btn primary small', 'data-k': 'photo', onclick: record }, '📷 记下这次'),
          K.el('button', { class: 'btn small', 'data-k': 'help', onclick: () => { cs.helps++; msg = !lampDone ? '点“换上备用灯泡”，再点“记下这次”。' : !cs.cards.some(x => x.lit) ? '还没找到一次“换了以后亮了”。试试换另外两件。' : '去核对：选出坏掉的零件，再挑出一条“换了也不亮”和一条“换了以后亮了”的记录。'; kind = 'info'; renderDock(); } }, '💡 求助')));
        dock.appendChild(K.el('div', { class: 'cards', 'data-k': 'cards' }, cs.cards.length ? cs.cards.slice().reverse().map(cd => caseCard(cs, cd, false, '测试')) : K.el('div', { class: 'muted', style: { fontSize: '13px' }, text: '还没有记录。' })));
        dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(3) }, '去核对 →'));
      }
      mk(); renderDock(); body.append(stageEl, dock);
      return () => board && board.destroy();
    }
    if (cs.step === 3) {
      const [pn, col] = pane();
      const submit = () => {
        const cards = cs.cards.filter(x => cs.sel.includes(x.id));
        const say = (m, k) => { cs.fb = m; K.Sound.play(k === 'ok' ? 'ok' : 'err'); store.save(); ctx.render(); };
        if (!cs.choice) return say('先选出你认为坏掉的那一件。');
        if (!cards.length) return say('挑出能说明问题的测试记录。');
        if (!cards.some(x => x.part && !x.lit)) return say('还缺一条“换了也不亮”的记录。');
        if (!cards.some(x => x.part && x.lit)) return say(cs.choice === 'B' && !cs.cards.some(x => x.part === 'K') && V.faulty === 'K' ? '连接片还没试过。什么操作能把这两个说法分开？' : '还缺一条“换了以后亮了”的记录。');
        const litCard = cards.find(x => x.part && x.lit);
        if (cs.choice !== V.faulty) {
          const untested = c.parts.map(x => x[0]).filter(id => !cs.cards.some(x => x.part === id));
          return say(untested.length ? `${partName(untested[0])}还没试过。什么操作能把这两个说法分开？` : `看看你的记录：只换上备用${partName(litCard.part)}，灯就亮了。坏的是哪一件？`);
        }
        if (litCard.part !== cs.choice) return say(`这张“亮了”的记录换的是${partName(litCard.part)}，你选的是${partName(cs.choice)}。`);
        cs.fb = null; cs.solved = true; cs.keyCards = cards.map(x => x.id); K.Sound.play('ok'); store.save(); setStep(4);
      };
      col.append(K.el('h2', { style: { color: 'var(--top-ink)' }, text: '核对证据' }),
        K.el('div', { class: 'card' }, K.el('h3', { text: '1. 哪一件坏了？' }), hypButtons(cs, 'choice', c.parts.map(([id, n], i) => [id, '甲乙丙'[i], n])),
          K.el('h3', { style: { marginTop: '12px' }, text: '2. 挑出能说明问题的记录（可多选）' }),
          K.el('div', { class: 'cards', 'data-k': 'pick-cards' }, cs.cards.length ? cs.cards.map(cd => caseCard(cs, cd, true, '测试')) : K.el('div', { class: 'muted', text: '还没有记录，先去测试。' })),
          cs.fb ? K.sayBox(cs.fb, 'bad') : null,
          K.el('div', { class: 'row', style: { marginTop: '10px' } }, K.el('button', { class: 'btn', 'data-k': 'back-probe', onclick: () => setStep(2) }, '← 回去测试'), K.el('button', { class: 'btn primary grow', 'data-k': 'submit', onclick: submit }, '提交核对'))));
      body.appendChild(pn); return;
    }
    if (cs.step === 5) {
      const [pn, col] = pane();
      const box = K.el('div', { class: 'card', 'data-k': 'closing' });
      const stageEl = K.el('div', { style: { height: '260px', display: 'flex', justifyContent: 'center' } });
      const oldC = original(), newC = withSpare(V.faulty);
      const board = VIEWB.Board({ circuit: oldC, names: N, reveal: true, tag: '结案回放（零件内部已经打开）' }); stageEl.appendChild(board.el);
      const cap = K.el('p', { class: 'muted', style: { fontWeight: 700 } });
      box.append(K.el('h2', { text: '🎉 结案！坏的是' + partName(V.faulty) }), K.el('p', { text: c.inside[V.faulty] }), stageEl, cap,
        K.sayBox(c.closing, 'ok', '🔎'), K.el('div', { class: 'parent-q', text: '家长可以追问：' + c.parentQ }),
        K.el('div', { class: 'row', style: { marginTop: '10px' } }, v === 'main' ? K.el('button', { class: 'btn primary grow', 'data-k': 'to-retest', onclick: () => router.go('case', { id: c.id, ver: 'retest' }, { replace: true }) }, '开始复验 →') : null, K.el('button', { class: 'btn', 'data-k': 'to-cases', onclick: () => router.back() }, '回到案卷')));
      col.append(box); body.appendChild(pn);
      let k = 0, alive = true;
      const loop = () => { if (!alive) return; const useNew = k % 2 === 1; board.set(useNew ? newC : oldC, true); cap.textContent = useNew ? `换上备用${partName(V.faulty)}：灯${Circuit.solve(newC).lit.La ? '亮了' : '不亮'}（实际计算）` : `把旧的${partName(V.faulty)}放回去：灯${Circuit.solve(oldC).lit.La ? '亮' : '又不亮了'}（实际计算）`; k++; setTimeout(loop, K.reduced() ? 2600 : 1600); };
      loop();
      return () => { alive = false; board.destroy(); };
    }
  }

  /* ======================= B5 谁关了另一盏灯 ======================= */
  function B5(ctx) {
    const { c, v, cs, body, setStep } = ctx; const V = c.versions[v];
    const LBL = ['左灯', '右灯'];
    const sideName = s => s === 'L' ? '左' : '右';
    const box0 = () => { const cc = circ('double', []); cc.hidden = D.wirings[V.wiring].map((x, i) => ({ id: 'h' + i, a: x[0], b: x[1] })); return cc; };
    const benchW = { series: 'series', parallel: 'parallel', masterL: 'leftMaster', masterR: 'rightMaster' };
    const candList = V.order.map(id => c.cands.find(x => x[0] === id));
    cs.benches = cs.benches || {};
    cs.bench = cs.bench || 'box';
    const testText = t => `从双亮开始，只断开${sideName(t)}开关`;
    function autoCard(bench, before, after, info) {
      if (info.kind !== 'switch' || info.closed) return null;
      if (swOf(before) !== '11') return { warn: '从双亮开始（两个开关都合上），每次只断开一个开关，才会记成一条测试。' };
      const t = info.id === 'SL' ? 'L' : 'R';
      const code = codeOf(after);
      if (cs.cards.some(x => x.bench === bench && x.test === t)) return { dup: true, t, code };
      const card = Object.freeze({ id: 'c' + K.uid(), caseId: c.id, version: v, bench, test: t, code, labels: LBL, text: testText(t), at: K.now(), beforeSw: swOf(before), beforeCode: codeOf(before), afterSw: swOf(after) });
      cs.cards.push(card); store.save(); return { card };
    }
    const benchLabel = b => b === 'box' ? '暗盒' : b === 'series' ? '复原台甲' : b === 'parallel' ? '复原台乙' : `复原台丙（${b === 'masterL' ? '左' : '右'}总控）`;
    if (cs.step === 0) {
      const [pn, col] = pane();
      const given = V.given; const gcode = Circuit.litCode(Object.assign(box0(), { devices: box0().devices.map(d => d.id === 'S' + given ? Object.assign(d, { closed: false }) : d) }), ['LL', 'LR']);
      col.append(K.el('div', { class: 'story' }, K.el('div', { class: 'who', text: c.tag + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { style: { fontSize: '16.5px', margin: 0 }, text: v === 'retest' ? c.retestStory : c.story })),
        K.el('div', { class: 'recbox', 'data-k': 'record' }, K.el('h3', { text: '📋 值班记录（只有这一条）' }),
          K.el('div', { class: 'rec-row' }, K.el('span', { text: '两个开关都合上' }), VIEWB.lampsChip('11', LBL)),
          K.el('div', { class: 'rec-row' }, K.el('span', { text: `只断开${sideName(given)}开关` }), VIEWB.lampsChip(gcode, LBL)),
          K.el('p', { class: 'muted', style: { color: '#9fc3d6', fontSize: '13px', margin: '6px 0 0' }, text: '另一条记录要靠你自己去暗盒上拨开关取得。' })),
        K.el('button', { class: 'btn primary block', 'data-k': 'start', onclick: () => setStep(cs.maxStep > 0 && !cs.closed ? Math.min(cs.maxStep, 3) : 1) }, cs.maxStep > 0 && !cs.closed ? '继续调查 →' : '开始调查 →'), restartBtn(ctx));
      body.appendChild(pn); return;
    }
    if (cs.step === 1) {
      const [pn, col] = pane();
      col.append(K.el('h2', { style: { color: 'var(--top-ink)' }, text: '暗盒里可能是怎么接的？' }), K.el('p', { style: { color: '#bfe3f2' }, text: '先选一个也可以，之后能改。' }), hypButtons(cs, 'hyp', candList),
        K.el('button', { class: 'btn primary block', 'data-k': 'to-probe', onclick: () => setStep(2) }, '去暗盒和复原台 →'));
      body.appendChild(pn); return;
    }
    if (cs.step === 2 || cs.step === 4) {
      const fixing = cs.step === 4;
      const stageEl = K.el('div', { class: 'stage', style: { flexDirection: 'column' } }); const dock = K.el('div', { class: 'dock panel' });
      let board = null, msg = '', kind = 'info';
      const benches = ['box', 'series', 'parallel', 'master'];
      const curBench = () => fixing ? 'fix' : cs.bench;
      function benchCircuit(b) {
        if (fixing) return cs.fixC || (() => { const cc = box0(); cc.wires = cc.hidden.map(x => ({ id: 'w' + K.uid(), a: x.a, b: x.b })); delete cc.hidden; return cc; })();
        if (b === 'box') return cs.benches.box || box0();
        if (b === 'master') { if (!cs.masterSide) return null; const k = 'master' + cs.masterSide; return cs.benches[k] || circ('double', benchW[k]); }
        return cs.benches[b] || circ('double', benchW[b]);
      }
      function mk() {
        if (board) board.destroy(); K.clear(stageEl);
        if (!fixing) stageEl.appendChild(K.el('div', { class: 'bench-tabs' }, benches.map(b => K.el('button', { 'aria-pressed': String(cs.bench === b), 'data-k': 'bench-' + b, onclick: () => { cs.bench = b; msg = ''; store.save(); mk(); renderDock(); } }, b === 'box' ? '🔒 暗盒' : b === 'master' ? '复原台丙' : b === 'series' ? '复原台甲' : '复原台乙'))));
        const cc = benchCircuit(cs.bench);
        if (!cc) { stageEl.appendChild(K.el('div', { class: 'card', style: { margin: 'auto', maxWidth: '420px' } }, K.el('h3', { text: '复原台丙：一边总控，一边分控' }), K.el('p', { text: '总控开关在哪一边？先选好，复原台才会按这种接法接线。' }), K.seg([['L', '左开关总控'], ['R', '右开关总控']], cs.masterSide, s => { cs.masterSide = s; store.save(); mk(); renderDock(); }, '总控在哪边'))); return; }
        const isBox = cs.bench === 'box' && !fixing;
        board = VIEWB.Board({ circuit: cc, names: N, toggles: ['SL', 'SR'], editWires: fixing, box: isBox ? BOX : null, reveal: fixing, explain: false, tag: fixing ? '打开暗盒，改成两盏灯各管各的' : isBox ? '暗盒：只能拨开关、看灯' : benchLabel(cs.bench === 'master' ? 'master' + cs.masterSide : cs.bench),
          onChange: (nc, info) => {
            const key = cs.bench === 'master' ? 'master' + cs.masterSide : cs.bench;
            const before = info.before;
            if (fixing) { cs.fixC = K.clone(nc); fixTrack(before, nc, info); return; }
            cs.benches[key] = K.clone(nc);
            const r = autoCard(key, before, nc, info);
            msg = info.kind === 'reset-sw' ? `两个开关都合上了，${lampText(nc)}。` : `你${info.kind === 'switch' ? (info.closed ? '合上了' : '断开了') + N[info.id] : '改了接线'}，${lampText(nc)}。`; kind = 'info';
            if (r && r.card) { msg += `<br>📋 记下一条测试：${benchLabel(key)} · ${r.card.text}。`; kind = 'ok'; K.Sound.play('shot'); }
            else if (r && r.dup) msg += '（这条测试已经记过了）';
            else if (r && r.warn) { msg += '<br>' + r.warn; kind = 'warn'; }
            store.save(); renderDock();
          } });
        stageEl.appendChild(board.el);
      }
      function fixTrack(before, nc, info) {
        const sig = Circuit.wiringSig(nc);
        if (sig !== cs.fixSig) { cs.fixSig = sig; cs.fixGot = {}; }
        const code = codeOf(nc); if (['10', '01', '11'].includes(code)) cs.fixGot[code] = true;
        msg = explainChange(before, nc, false) || ''; kind = 'info';
        if (Object.keys(cs.fixGot).length === 3) { cs.repaired = true; msg = '修好了：同一种接法下，左灯单亮、右灯单亮、两盏一起亮都做到了。'; kind = 'ok'; K.Sound.play('win'); }
        store.save(); renderDock();
      }
      function renderDock() {
        K.clear(dock);
        if (fixing) {
          cs.fixGot = cs.fixGot || {};
          dock.appendChild(K.sayBox(msg || '委托：把两盏灯改成各管各的。暗盒打开了，原来的接线都露出来了。拆线、重接，再拨开关检查。', kind));
          dock.appendChild(lampReadouts(board ? board.circuit : benchCircuit()));
          dock.appendChild(K.el('ol', { class: 'steps-list' }, [['10', '只亮左灯'], ['01', '只亮右灯'], ['11', '两盏一起亮']].map(([cd, t]) => K.el('li', { class: cs.fixGot[cd] ? 'done' : '' }, K.el('i', { text: cs.fixGot[cd] ? '✓' : '○' }), t + '（同一种接法下）'))));
          if (board && board.selWire) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-wire', onclick: () => board.removeWire(board.selWire) }, '✂ 拆下选中的线'));
          const wl = board && wireList(board); if (wl) dock.appendChild(K.el('details', {}, K.el('summary', { style: { fontWeight: 800, minHeight: '40px', cursor: 'pointer' }, text: '已接的线（点一根拆下）' }), wl));
          dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'finish-fix', disabled: cs.repaired ? null : true, onclick: () => { cs.closed = true; cs.closedAt = K.now(); K.Sound.play('win'); K.confetti(); setStep(5); } }, cs.repaired ? '结案 →' : '三种都做到后才能结案'));
          return;
        }
        const isBox = cs.bench === 'box';
        dock.appendChild(K.sayBox(msg || (isBox ? '暗盒里看不见接线。两个开关都合上（两盏都亮）后，每次只断开一个开关，系统会记下一条测试。' : '复原台的接线看得见。同样从双亮开始，只断开一个开关，对照暗盒的结果。'), kind));
        const cc = board ? board.circuit : null; if (cc) dock.appendChild(lampReadouts(cc));
        if (cs.bench === 'master' && cs.masterSide) dock.appendChild(K.seg([['L', '左开关总控'], ['R', '右开关总控']], cs.masterSide, s => { cs.masterSide = s; store.save(); mk(); renderDock(); }, '总控在哪边'));
        dock.appendChild(K.el('div', { class: 'ctl-row' },
          K.el('button', { class: 'btn small', 'data-k': 'both-on', onclick: () => { if (!board) return; const n = K.clone(board.circuit); n.devices.forEach(d => { if (d.type === 'switch') d.closed = true; }); board.tryApply(n, { kind: 'reset-sw' }); } }, '两个开关都合上'),
          K.el('button', { class: 'btn small', 'data-k': 'help', onclick: () => { cs.helps++; const boxT = ['L', 'R'].filter(t => cs.cards.some(x => x.bench === 'box' && x.test === t)); msg = boxT.length < 2 ? (boxT.length ? `还有哪种接法也会一起灭？把两个开关都合上，这次只关${sideName(boxT[0] === 'L' ? 'R' : 'L')}边。` : '先在暗盒上：两个开关都合上，再只断开左开关。') : '去复原台，把你怀疑的接法也拨一遍，看哪一种两条记录都对得上。'; kind = 'info'; renderDock(); } }, '💡 求助')));
        dock.appendChild(K.el('div', { class: 'cards', 'data-k': 'cards' }, cs.cards.length ? cs.cards.slice().reverse().map(cd => caseCard(cs, cd, false, benchLabel(cd.bench))) : K.el('div', { class: 'muted', style: { fontSize: '13px' }, text: '还没有测试记录。' })));
        dock.appendChild(K.el('button', { class: 'btn secondary block', 'data-k': 'to-check', onclick: () => setStep(3) }, '去核对 →'));
      }
      mk(); renderDock(); body.append(stageEl, dock);
      return () => board && board.destroy();
    }
    if (cs.step === 3) {
      const [pn, col] = pane();
      const get = (b, t) => { const x = cs.cards.find(cd => cd.bench === b && cd.test === t); return x ? x.code : null; };
      const cols = [['box', '暗盒']].concat([['series', '甲'], ['parallel', '乙'], ['masterL', '丙·左总控'], ['masterR', '丙·右总控']]);
      const tbl = K.el('table', { class: 'cmp', 'data-k': 'compare-table' }, K.el('tr', {}, K.el('th', { text: '测试' }), cols.map(([b, t]) => K.el('th', { text: t }))),
        ['L', 'R'].map(t => K.el('tr', {}, K.el('th', { text: `只断${sideName(t)}` }), cols.map(([b]) => { const cd = get(b, t), bx = get('box', t); return K.el('td', { class: b !== 'box' && cd && bx ? (cd === bx ? 'hit' : 'miss') : '' }, cd ? VIEWB.lampsChip(cd, ['左', '右']) : '？'); }))));
      const submit = () => {
        const cards = cs.cards.filter(x => cs.sel.includes(x.id));
        const say = m => { cs.fb = m; K.Sound.play('err'); store.save(); ctx.render(); };
        if (!cs.choice) return say('先选一种接法。');
        if (cs.choice === 'master' && !cs.side) return say('总控开关在哪一边？先选好。');
        const boxCards = cards.filter(x => x.bench === 'box');
        const hasT = t => boxCards.some(x => x.test === t);
        if (!hasT('L') || !hasT('R')) {
          if (cs.choice === 'series' || !cs.cards.some(x => x.bench === 'box' && x.test === (V.given === 'L' ? 'R' : 'L'))) return say(`还有哪种接法也会一起灭？把两个开关都合上，这次只关${sideName(V.given === 'L' ? 'R' : 'L')}边。`);
          return say('暗盒上的两条测试（只断左、只断右）都要挑进来。');
        }
        const key = cs.choice === 'master' ? 'master' + cs.side : cs.choice;
        const bc = cards.filter(x => x.bench === key);
        const truthKey = V.wiring === 'leftMaster' ? 'masterL' : 'masterR';
        if (key !== truthKey) {
          const t = ['L', 'R'].find(tt => { const bx = boxCards.find(x => x.test === tt).code; const w = circ('double', benchW[key], { SL: { closed: tt !== 'L' }, SR: { closed: tt !== 'R' } }); return codeOf(w) !== bx; });
          const bx = boxCards.find(x => x.test === t).code;
          return say(`对照第二条：暗盒只断${sideName(t)}开关时是“${bx === '00' ? '两盏都灭' : bx === '10' ? '只有左灯亮' : bx === '01' ? '只有右灯亮' : '两盏都亮'}”。去复原台把你选的接法拨一遍，看它在这一步是不是一样。`);
        }
        if (!bc.some(x => x.test === 'L') || !bc.some(x => x.test === 'R')) return say(`在复原台上把你选的接法也拨一遍，重现这两条记录，再一起提交。`);
        cs.fb = null; cs.solved = true; cs.keyCards = cards.map(x => x.id); K.Sound.play('ok'); store.save(); setStep(4);
      };
      col.append(K.el('h2', { style: { color: 'var(--top-ink)' }, text: '核对证据' }),
        K.el('div', { class: 'card' }, K.el('h3', { text: '对照表（来自你的测试记录）' }), tbl, K.el('p', { class: 'muted', style: { fontSize: '12.5px', margin: '6px 0 0' }, text: '绿色：和暗盒一样；红色：不一样；问号：还没在那里测过。' })),
        K.el('div', { class: 'card' }, K.el('h3', { text: '1. 暗盒里是哪种接法？' }), hypButtons(cs, 'choice', candList),
          K.el('div', { style: { marginTop: '8px' } }, K.el('div', { class: 'muted', style: { fontSize: '13px', fontWeight: 700 }, text: '如果选丙，总控在哪一边：' }), K.seg([['L', '左开关总控'], ['R', '右开关总控']], cs.side, s => { cs.side = s; store.save(); ctx.render(); }, '总控在哪边')),
          K.el('h3', { style: { marginTop: '12px' }, text: '2. 挑出能说明问题的记录（可多选）' }),
          K.el('div', { class: 'cards', 'data-k': 'pick-cards' }, cs.cards.length ? cs.cards.map(cd => caseCard(cs, cd, true, benchLabel(cd.bench))) : K.el('div', { class: 'muted', text: '还没有记录，先去测试。' })),
          cs.fb ? K.sayBox(cs.fb, 'bad') : null,
          K.el('div', { class: 'row', style: { marginTop: '10px' } }, K.el('button', { class: 'btn', 'data-k': 'back-probe', onclick: () => setStep(2) }, '← 回去测试'), K.el('button', { class: 'btn primary grow', 'data-k': 'submit', onclick: submit }, '提交核对'))));
      body.appendChild(pn); return;
    }
    if (cs.step === 5) {
      const [pn, col] = pane();
      const keys = (cs.keyCards || []).map(id => cs.cards.find(x => x.id === id)).filter(Boolean);
      const orig = box0(); orig.wires = orig.hidden.map((x, i) => ({ id: 'o' + i, a: x.a, b: x.b })); delete orig.hidden;
      const st1 = K.el('div', { style: { height: '230px', display: 'flex', justifyContent: 'center' } }), st2 = K.el('div', { style: { height: '230px', display: 'flex', justifyContent: 'center' } });
      const b1 = VIEWB.Board({ circuit: orig, names: N, toggles: ['SL', 'SR'], tag: '原来的暗盒（已打开，可以拨开关）' }); st1.appendChild(b1.el);
      const b2 = VIEWB.Board({ circuit: cs.fixC || orig, names: N, toggles: ['SL', 'SR'], tag: '修好以后（可以拨开关）' }); st2.appendChild(b2.el);
      col.append(K.el('div', { class: 'card', 'data-k': 'closing' }, K.el('h2', { text: `🎉 结案！暗盒是“${sideName(V.side)}开关总控、${sideName(V.side === 'L' ? 'R' : 'L')}开关分控”` }),
        K.el('p', { text: `只看“只断${sideName(V.given)}开关、两盏全灭”，甲（共用一条路）和丙都说得通；你又试了只断${sideName(V.given === 'L' ? 'R' : 'L')}开关，才排除了甲。乙在第一条记录就对不上。` }),
        keys.map(cd => K.el('div', { class: 'rec-row', style: { background: 'var(--panel2)' } }, K.el('span', { text: benchLabel(cd.bench) + ' · ' + cd.text }), VIEWB.lampsChip(cd.code, LBL))),
        st1, st2, K.sayBox(c.closing, 'ok', '🔎'), K.el('div', { class: 'parent-q', text: '家长可以追问：' + c.parentQ }),
        K.el('div', { class: 'row', style: { marginTop: '10px' } }, v === 'main' ? K.el('button', { class: 'btn primary grow', 'data-k': 'to-retest', onclick: () => router.go('case', { id: c.id, ver: 'retest' }, { replace: true }) }, '开始复验 →') : null, K.el('button', { class: 'btn', 'data-k': 'to-cases', onclick: () => router.back() }, '回到案卷'))));
      body.appendChild(pn);
      return () => { b1.destroy(); b2.destroy(); };
    }
  }

  /* ======================= 我来出一题 ======================= */
  router.add('puzzle', () => {
    const P = store.data.puzzle || (store.data.puzzle = { phase: 'make', c: circ('double', 'series'), recs: [], solve: null });
    let msg = '', kind = 'info'; let board = null; const hist = K.History();
    const node = screen(''); const work = K.el('div', { class: 'work' }); const dock = K.el('div', { class: 'dock panel' }); const stageEl = K.el('div', { class: 'stage' });
    node.append(K.topbar({ title: '我来出一题', sub: '留下两次开关记录，交给家人还原', onBack: () => router.back(), app: APP }), work);
    const swText = s => `左开关${s[0] === '1' ? '合' : '断'}、右开关${s[1] === '1' ? '合' : '断'}`;
    function evalOn(cc, sw) { const x = K.clone(cc); x.devices.find(d => d.id === 'SL').closed = sw[0] === '1'; x.devices.find(d => d.id === 'SR').closed = sw[1] === '1'; return codeOf(x); }
    function build() {
      if (board) board.destroy(); K.clear(work); K.clear(stageEl);
      if (P.phase === 'handoff') {
        work.appendChild(K.el('div', { class: 'scroll grow', style: { padding: '20px', display: 'grid', placeItems: 'center' } }, K.el('div', { class: 'card', style: { maxWidth: '460px', textAlign: 'center' } },
          K.el('div', { style: { fontSize: '54px' }, text: '🤝' }), K.el('h2', { text: '题目出好了！' }), K.el('p', { text: '把设备交给家人。答题的人只看得到两条亮灭记录，看不到你是怎么接的。任何能同时满足两条记录的接法都算对。' }),
          K.el('button', { class: 'btn primary block', 'data-k': 'start-solve', onclick: () => { P.phase = 'solve'; P.solve = circ('double', []); msg = ''; hist.clear(); store.save(); build(); } }, '我是答题的人，开始'))));
        return;
      }
      const cc = P.phase === 'make' ? P.c : P.solve;
      board = VIEWB.Board({ circuit: cc, names: N, editWires: true, toggles: ['SL', 'SR'], onChange: (nc, info) => { if (info.before) hist.push(info.before); if (P.phase === 'make') P.c = K.clone(nc); else P.solve = K.clone(nc); msg = explainChange(info.before || nc, nc, false) || ''; kind = 'info'; store.save(); renderDock(); }, onSelectWire: () => renderDock() });
      stageEl.appendChild(board.el); work.append(stageEl, dock); renderDock();
    }
    function renderDock() {
      K.clear(dock);
      if (P.phase === 'make') {
        dock.appendChild(K.sayBox(msg || '出题人：接好两盏灯（也可以用现成接法），拨开关，点“记下这一种”。记两种不同的开关状态。', kind));
        dock.appendChild(lampReadouts(P.c));
        dock.appendChild(K.el('div', { class: 'ctl-row' }, PRESETS.map(([w, t]) => K.el('button', { class: 'btn small', 'data-k': 'preset-' + w, onclick: () => { P.c = circ('double', w === 'empty' ? [] : w); P.recs = []; store.save(); build(); } }, t))));
        P.recs.forEach((r, i) => dock.appendChild(K.el('div', { class: 'rec-row', style: { background: 'var(--panel2)' } }, K.el('span', { text: `记录 ${i + 1}：${swText(r.sw)}` }), VIEWB.lampsChip(r.code, ['左灯', '右灯']))));
        if (board && board.selWire) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-wire', onclick: () => board.removeWire(board.selWire) }, '✂ 拆下选中的线'));
        dock.appendChild(K.el('div', { class: 'ctl-row' },
          K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.c = pr; store.save(); build(); } } }, '↩ 撤销'),
          K.el('button', { class: 'btn small', 'data-k': 'rec', onclick: () => { const sw = swOf(P.c); if (P.recs.some(r => r.sw === sw)) { msg = '这种开关状态已经记过了，拨成另一种再记。'; kind = 'warn'; renderDock(); return; } if (P.recs.length >= 2) P.recs.shift(); P.recs.push({ sw, code: codeOf(P.c) }); K.Sound.play('shot'); msg = '记下了。'; store.save(); renderDock(); } }, '📷 记下这一种'),
          K.el('button', { class: 'btn primary grow', 'data-k': 'freeze-target', disabled: P.recs.length === 2 ? null : true, onclick: () => { P.solution = K.clone(P.c); P.phase = 'handoff'; store.save(); build(); } }, '交给家人')));
      } else {
        dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '🎯' }), K.el('span', { text: '接出一种接法，同时满足下面两条记录' })));
        P.recs.forEach((r, i) => { const mine = evalOn(P.solve, r.sw); dock.appendChild(K.el('div', { class: 'rec-row', style: { background: mine === r.code ? '#dff6ea' : 'var(--panel2)' } }, K.el('span', { text: `${swText(r.sw)} →` }), VIEWB.lampsChip(r.code, ['左灯', '右灯']))); });
        dock.appendChild(K.sayBox(msg || '答题的人：接线、拨开关试试。准备好就点“核对”。', kind));
        if (board && board.selWire) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-wire', onclick: () => board.removeWire(board.selWire) }, '✂ 拆下选中的线'));
        dock.appendChild(K.el('div', { class: 'ctl-row' },
          K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { P.solve = pr; store.save(); build(); } } }, '↩ 撤销'),
          K.el('button', { class: 'btn small', 'data-k': 'show-solution', onclick: async () => { if (await K.confirm('看原解？', '看了就知道出题人是怎么接的。', '看原解')) { const host = K.el('div', { style: { height: '220px', display: 'flex', justifyContent: 'center' } }); const b = VIEWB.Board({ circuit: P.solution, names: N, tag: '出题人的接法' }); host.appendChild(b.el); await K.modal({ title: '出题人的接法', body: host }); b.destroy(); } } }, '看原解'),
          K.el('button', { class: 'btn small ghost', 'data-k': 'new-round', onclick: () => { Object.assign(P, { phase: 'make', c: circ('double', 'series'), recs: [], solve: null }); msg = ''; store.save(); build(); } }, '再来一局')));
        dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'check-puzzle', onclick: () => {
          const bad = P.recs.find(r => evalOn(P.solve, r.sw) !== r.code);
          if (!bad) { msg = '两条记录都对上了！接法不一定和出题人一样，只要结果一样就算对。'; kind = 'ok'; K.Sound.play('win'); K.confetti(); }
          else { const got = evalOn(P.solve, bad.sw); msg = `${swText(bad.sw)}时，你的接法是“${got === '00' ? '两盏都灭' : got === '11' ? '两盏都亮' : got === '10' ? '只有左灯亮' : '只有右灯亮'}”，记录要的是“${bad.code === '00' ? '两盏都灭' : bad.code === '11' ? '两盏都亮' : bad.code === '10' ? '只有左灯亮' : '只有右灯亮'}”。`; kind = 'bad'; K.Sound.play('err'); }
          renderDock();
        } }, '✓ 核对'));
      }
    }
    build();
    return { node, cleanup: () => board && board.destroy() };
  });

  /* ======================= 我的发现 ======================= */
  router.add('progress', () => {
    const list = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    list.appendChild(K.el('h2', { style: { color: 'var(--top-ink)' }, text: '3 次挑战发现' }));
    D.challenges.forEach((c, i) => {
      const s = store.data.ch[c.id];
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': 'prog-' + c.id }, K.el('div', { style: { width: '76px', height: '76px', borderRadius: '16px', background: '#0e2230', display: 'grid', placeItems: 'center', flex: 'none' } }, menuArt(s && s.done ? ['one', 'mat', 'two'][i] : 'off')),
        K.el('div', { class: 'grow' }, K.el('h3', { text: c.title }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: s && s.done ? c.done : '还没完成' })),
        K.el('button', { class: 'btn small', 'data-k': 'redo-' + c.id, onclick: () => router.go('challenge', { id: c.id }) }, s && s.done ? '重做' : '去试试')));
    });
    list.appendChild(K.el('h2', { style: { color: 'var(--top-ink)', marginTop: '8px' }, text: '2 份结案记录' }));
    D.cases.forEach(c => ['main', 'retest'].forEach(v => {
      const s = (store.data.cases[c.id] || {})[v]; const closed = s && s.closed;
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': `prog-${c.id}-${v}` }, K.el('div', { style: { width: '76px', height: '76px', borderRadius: '16px', background: '#1d1208', display: 'grid', placeItems: 'center', flex: 'none' } }, menuArt('case')),
        K.el('div', { class: 'grow' }, K.el('h3', { text: c.title + (v === 'retest' ? ' · 复验' : '') }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: closed ? `已结案，留下 ${s.cards.length} 条测试记录` : (s && s.step ? '调查中' : '还没开始') })),
        K.el('button', { class: 'btn small', 'data-k': `open-${c.id}-${v}`, onclick: () => { if (v === 'retest' && !((store.data.cases[c.id] || {}).main || {}).closed) { K.toast('先把主案结案'); return; } router.go('case', { id: c.id, ver: v }); } }, closed ? '看记录' : '去调查')));
    }));
    return screen('', K.topbar({ title: '我的发现', sub: '点任意一项重做或看自己的实验', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });

  /* ======================= 家长页 ======================= */
  router.add('parent', () => {
    const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }), K.el('p', { text: '孩子在屏幕里接线、换材料、拨开关，看灯怎么变；再用同一套装置一次只改一样东西，排查故障、推断暗盒里的接法。重点是“完整的一圈才亮”和“一次只换一件”。' })));
    let any = false;
    D.challenges.forEach(c => {
      const s = store.data.ch[c.id]; if (!s || !s.done) return; any = true;
      const did = c.id === 'B1' ? '孩子把灯的另一头接回电池让灯亮，再只用开关让灯灭、再亮。' : c.id === 'B2' ? '孩子实际测了：' + Object.entries(s.discovery.tested || {}).filter(([m]) => m !== 'metal').map(([m, r]) => `${Circuit.MATERIALS[m].name}${r.lit ? '亮' : '不亮'}`).join('，') + '。' : '孩子把两盏灯改成了各自经过自己开关的两条路，并做到了只亮左、只亮右、一起亮。';
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '挑战：' + c.title }), K.el('p', { class: 'muted', text: did }), K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    });
    D.cases.forEach(c => ['main', 'retest'].forEach(v => {
      const s = (store.data.cases[c.id] || {})[v]; if (!s || !s.closed) return; any = true;
      const keys = (s.keyCards || []).map(id => s.cards.find(x => x.id === id)).filter(Boolean);
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '案件：' + c.title + (v === 'retest' ? '（复验）' : '') }),
        keys.map(cd => K.el('p', { class: 'muted', text: `${cd.bench ? (cd.bench === 'box' ? '暗盒' : '复原台') + '：' : ''}${cd.text} → ${cd.labels.map((l, i) => l + (cd.code[i] === '1' ? '亮' : '灭')).join('、')}` })),
        K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    }));
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子完成挑战或结案后，这里会出现他实际做过的对照和一句可以追问的问题。这里不打分，也不贴能力标签。' })));
    col.appendChild(K.el('details', { class: 'card' }, K.el('summary', { style: { fontWeight: 800, cursor: 'pointer', minHeight: '44px', display: 'flex', alignItems: 'center' }, text: '展开：对应学段和内容边界' }), D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t))));
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  /* ======================= 设置 ======================= */
  router.add('settings', () => {
    const s = store.data.settings;
    const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '560px', margin: '0 auto', width: '100%' } });
    col.appendChild(K.el('div', { class: 'card' }, K.el('div', { class: 'ctl-row' }, K.toggle('静音', s.muted, b => { s.muted = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-mute' }), K.toggle('减少动态效果', s.reduceMotion, b => { s.reduceMotion = b; K.applySettings(s); store.save(); }, { 'data-k': 'set-motion' }))));
    col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '存档' }),
      K.el('p', { class: 'muted', 'data-k': 'storage-state', text: store.available ? '进度自动保存在这台设备的这个浏览器里，不会上传，也不能跨设备同步。' : '这个浏览器现在不能存档：可以正常玩，但关掉后进度不会保留。' }),
      K.el('button', { class: 'btn ghost', 'data-k': 'wipe', onclick: async () => { if (!await K.confirm('清除全部存档？', '挑战、案件、出题和设置都会清空。', '继续')) return; if (!await K.confirm('真的要清除吗？', '清除后不能恢复。', '确定清除')) return; store.wipe(); K.applySettings(store.data.settings); K.toast('存档已清除'); router.reset('home'); } }, '清除存档')));
    col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '关于与安全' }), K.el('p', { class: 'muted', text: `${D.product.sub}《${D.product.title}》v${D.product.version}。单文件离线运行，无登录、无广告、无数据上传。全部操作只在屏幕内完成，模拟的是低压电池电路；请不要尝试家用电路和插座。` })));
    return screen('', K.topbar({ title: '设置', onBack: () => router.back() }), K.el('div', { class: 'scroll grow' }, col));
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !K.modalOpen && router.cur && router.cur.name !== 'home') router.back(); });
  router.reset('home');
  if (!store.available) setTimeout(() => K.toast('这个浏览器不能存档：可以玩，但本次进度不会保存'), 800);
})();
