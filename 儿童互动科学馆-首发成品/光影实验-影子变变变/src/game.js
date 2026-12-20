/* ==========================================================
   光影实验室 · 实验篇《影子变变变》——玩法与页面
   科学计算：Shadow；3D 画面：STAGE3D / ART3D；幕布贴图：SCREENART；内容：DATA。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, lab: null, ch: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const root = document.getElementById('app');
  const router = K.Router(root, e => { if (['lab', 'challenge', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); } });
  const APP = { store, router }; window.__APP = APP;

  const U = LUI.make({ N, store, router, APP, D });
  const { obs, near, fmt, one, shOf, describe, explain, readouts, nudgeBar, viewBar, screen, lockChips } = U;
  /* ======================= 首页 ======================= */
  router.add('home', () => {
    const H = D.home; let won = false;
    const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    const setBadge = sc => { const o = one(sc), w = o ? o.width : 0; badge.innerHTML = near(w, 8) ? '两倍啦！影子 <b>8</b> 格 · 小兔没换，只是挪近了灯' : `影子宽 <b>${fmt(w)}</b> 格`; badge.classList.toggle('win', near(w, 8)); if (near(w, 8) && !won) { won = true; K.Sound.play('win'); K.announce('两倍啦'); } };
    const stage = STAGE3D.Stage({ scene: H.scene, edit: H.edit, names: N, selected: 'P', explain: true, onChange: sc => setBadge(sc) });
    setBadge(H.scene);
    const last = store.data.last, lastLabel = last ? ({ lab: '自由实验台', challenge: '挑战', puzzle: '我来出一题' }[last.name] || '') : '';
    const done = D.challenges.filter(c => (store.data.ch[c.id] || {}).done).length;
    const node = screen('home', K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, stage.el),
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-play', onclick: () => router.go('play') }, '开始挑战', K.el('small', { text: `8 个实验挑战 · 已完成 ${done}` })),
        K.el('button', { class: 'btn secondary', 'data-k': 'open-lab', onclick: () => router.go('lab') }, '自由实验台', K.el('small', { text: '一盏或两盏灯，随便试' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次：' + lastLabel) : null,
        K.el('button', { class: 'btn small', 'data-k': 'go-puzzle', onclick: () => router.go('puzzle') }, '我来出一题'),
        K.el('button', { class: 'btn small', 'data-k': 'go-progress', onclick: () => router.go('progress') }, '我的发现'),
        K.el('button', { class: 'btn small', 'data-k': 'go-parent', onclick: () => router.go('parent') }, '家长看这里')));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 挑战地图 ======================= */
  router.add('play', () => {
    const grid = K.el('div', { class: 'path' }, D.challenges.map((c, i) => {
      const d = (store.data.ch[c.id] || {}).done;
      return K.el('button', { class: 'lv' + (d ? ' done' : ''), 'data-k': 'open-' + c.id, onclick: () => router.go('challenge', { id: c.id }) },
        K.el('div', { class: 'num', text: String(i + 1) }), K.el('div', {}, K.el('h3', { text: c.title }), K.el('p', { text: c.short }), K.el('span', { class: 'skill', text: c.skill })),
        d ? K.el('span', { class: 'chip ok state' }, '✓ 已发现') : null);
    }), K.el('button', { class: 'lv lab', 'data-k': 'open-lab', onclick: () => router.go('lab') }, K.el('div', { class: 'num', text: '∞' }), K.el('div', {}, K.el('h3', { text: '自由实验台' }), K.el('p', { text: '没有标准答案：一盏或两盏灯、升降、遮光、换大道具。' }))));
    return screen('', K.topbar({ title: '实验挑战', sub: D.product.sub, onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每一关只改一样东西。先猜一猜，再动手试，最后自己点“验证”。可以按顺序玩，也可以挑感兴趣的。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 自由实验台 ======================= */
  router.add('lab', () => {
    const L = store.data.lab || (store.data.lab = { mode: 'one', big: false, scene: K.clone(D.lab.one), explain: true, frozen: null, view: 'audience' });
    const hist = K.History(); let msg = '拖动灯或小兔，或者用下面的按钮一格一格挪。灯头上的绿色箭头可以拖动升降。', kind = 'info', peek = false;
    const editOf = () => L.mode === 'one' ? D.lab.editOne : D.lab.editTwo;
    const stage = STAGE3D.Stage({ scene: L.scene, edit: editOf(), names: N, explain: L.explain, view: L.view, selected: 'P',
      onChange: (sc, fin, info) => { if (!fin) { msg = '正在移动……松手后再读数。'; renderDock(true); return; } if (info.before) hist.push(info.before); msg = explain(info.before || L.scene, sc, L.explain) || msg; kind = 'info'; L.scene = K.clone(sc); store.save(); renderDock(); },
      onSelect: () => renderDock() });
    stage.setFrozen(L.frozen); viewBar(stage, L.view, v => { L.view = v; store.save(); });
    const dock = K.el('div', { class: 'dock panel' });
    function apply(ns, why) { hist.push(L.scene); const b = L.scene; L.scene = K.clone(ns); stage.setScene(L.scene, true); msg = why || explain(b, L.scene, L.explain) || msg; store.save(); renderDock(); }
    function renderDock(light) {
      K.clear(dock); dock.appendChild(K.sayBox(msg, kind)); dock.appendChild(readouts(L.scene, editOf())); if (light) return;
      if (L.frozen) dock.appendChild(K.el('div', { class: 'row' },
        K.el('span', { class: 'chip info', 'data-k': 'compare' }, `刚才：${describe(L.frozen)} → 现在：${describe(L.scene)}`),
        K.el('button', { class: 'btn small', 'data-k': 'peek', onclick: () => { peek = !peek; stage.setPeek(peek); renderDock(); } }, peek ? '看现在' : '看刚才'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'unfreeze', onclick: () => { L.frozen = null; peek = false; stage.setPeek(false); stage.setFrozen(null); store.save(); renderDock(); } }, '清除定格')));
      const nb = nudgeBar(stage, editOf()); if (nb) dock.appendChild(nb);
      const row = K.el('div', { class: 'ctl-row' });
      L.scene.lamps.forEach(l => {
        row.appendChild(K.toggle((N[l.id] || '灯') + (l.on ? '开着' : '关着'), l.on, on => { const s = K.clone(L.scene); s.lamps.find(q => q.id === l.id).on = on; apply(s); }, { 'data-k': 'on-' + l.id }));
        row.appendChild(K.toggle('遮' + (N[l.id] || '灯'), !!l.covered, c => { const s = K.clone(L.scene); s.lamps.find(q => q.id === l.id).covered = c; apply(s); }, { 'data-k': 'cover-' + l.id }));
      });
      dock.appendChild(row);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.seg([['one', '一盏灯'], ['two', '两盏灯']], L.mode, v => { if (v === L.mode) return; L.mode = v; const s = K.clone(v === 'one' ? D.lab.one : D.lab.two); s.props[0].w = L.big ? 4 : 2; stage.setEdit(editOf()); apply(s, v === 'one' ? '换成一盏灯。' : '换成两盏灯：每盏灯都会挡出一个影子，叠在一起的地方更黑。'); }, '灯的数量'),
        K.seg([[false, '小兔'], [true, '大兔']], L.big, v => { if (v === L.big) return; L.big = v; const s = K.clone(L.scene); s.props[0].w = v ? 4 : 2; apply(s); }, '道具大小'),
        K.toggle('看原因', L.explain, b => { L.explain = b; stage.setExplain(b); store.save(); renderDock(); }, { 'data-k': 'explain' })));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { L.frozen = K.clone(L.scene); stage.setFrozen(L.frozen); K.Sound.play('shot'); msg = '定格好了“刚才”。现在随便改，幕布上的虚线会一直留着“刚才”。'; store.save(); renderDock(); } }, '定格“刚才”'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const p = hist.pop(); if (!p) return; const b = L.scene; L.scene = p; stage.setScene(p, true); msg = '撤销了一步。' + (explain(b, p, false) || ''); store.save(); renderDock(); } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { const s = K.clone(L.mode === 'one' ? D.lab.one : D.lab.two); s.props[0].w = L.big ? 4 : 2; apply(s, '复位了：回到开始的位置。'); } }, '复位')));
    }
    renderDock();
    const node = screen('', K.topbar({ title: '自由实验台', sub: '没有标准答案，随便试', onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 挑战 ======================= */
  router.add('challenge', p => {
    const C = D.challenges.find(c => c.id === p.id), idx = D.challenges.indexOf(C);
    const st = store.data.ch[C.id] || (store.data.ch[C.id] = { done: false, guess: null, tries: 0 });
    const run = { scene: K.clone(C.scene), steps: [false, false, false], awaitAns: null, frozen: null };
    const hist = K.History(); let msg = C.goal, kind = 'info';
    const hl = { width: 'w', center: 'c', height: 'y', dark: 'dark', each: 'each' }[C.check.type] || null;
    const stage = STAGE3D.Stage({ scene: run.scene, edit: C.edit, names: N, target: C.target || null, vmark: !!C.vmark, explain: true, view: C.view || 'audience', selected: Object.keys(C.edit).find(k => k.startsWith('P')) || Object.keys(C.edit)[0],
      onChange: (sc, fin, info) => { if (!fin) { msg = '正在移动……'; kind = 'info'; renderDock(true); return; } if (info.before) hist.push(info.before); after(info.before || run.scene, sc); },
      onSelect: () => renderDock() });
    viewBar(stage, C.view || 'audience');
    function after(before, sc) {
      run.scene = K.clone(sc); msg = explain(before, sc, true) || msg; kind = 'info';
      const ch = Shadow.diff(before, sc, N).changes[0], W = C.wrong;
      if (ch && W) {
        if (W.kind === 'lamp-apart' && ch.kind === 'lamp-move') { const b0 = obs(before).darkWidth || 0, a0 = obs(sc).darkWidth || 0; if (a0 < b0 - 1e-6 || (a0 === 0 && b0 === 0 && Math.abs(sc.lamps[0].x - sc.lamps[1].x) > Math.abs(before.lamps[0].x - before.lamps[1].x))) { msg += '<br>' + W.text; kind = 'warn'; } }
        else if (ch.kind === W.kind && Math.sign(ch.delta) === W.sign) { msg += '<br>' + W.text; kind = 'warn'; }
      }
      if (C.check.type === 'steps') stepsTrack(sc);
      renderDock();
    }
    const sepOK = sc => { const ob = obs(sc); return !sc.lamps.some(l => !l.on || l.covered) && ob.outlines.length === 2 && near(ob.outlines[0].center, -3) && near(ob.outlines[1].center, 3) && ob.outlines.every(o => near(o.width, 4)); };
    function stepsTrack(sc) {
      if (!run.steps[0] && sepOK(sc)) { run.steps[0] = true; msg = '两道影子分开了！左边那道在 −3，右边那道在 +3。<br>下一步：暂时遮住一盏灯，看看哪一道不见了。'; kind = 'ok'; K.Sound.play('ok'); }
      else if (run.steps[0] && !run.steps[1]) { const cov = sc.lamps.filter(l => l.covered); if (cov.length === 1 && sc.lamps.every(l => l.on)) { run.awaitAns = cov[0].id; ask(); } }
      else if (run.steps[1] && !run.steps[2] && sepOK(sc)) { run.steps[2] = true; msg = '两道影子都回来了。三步都做到了，点“验证”吧。'; kind = 'ok'; K.Sound.play('ok'); }
    }
    async function ask() {
      const v = await K.modal({ title: '哪一道影子不见了？', body: '看看幕布：刚才两道影子都在，现在哪一边空了？', actions: [{ label: '左边那道', value: 'left' }, { label: '右边那道', value: 'right' }] });
      if (!v) { msg = '想好了再点“回答：哪道不见了”。'; renderDock(); return; }
      const gone = run.awaitAns === 'R' ? 'left' : 'right';
      if (v === gone) { run.steps[1] = true; msg = `对！遮住${N[run.awaitAns]}，${gone === 'left' ? '左' : '右'}边那道影子就不见了——它是${N[run.awaitAns]}照出来的。<br>最后：拿开遮片，让两道影子回来。`; kind = 'ok'; K.Sound.play('ok'); }
      else { msg = '再看看幕布：现在还剩下的那道在哪边？没了的就是另一边。'; kind = 'warn'; K.Sound.play('err'); }
      renderDock();
    }
    function evaluate() {
      const sc = run.scene, o = one(sc), ob = obs(sc), c = C.check;
      if (c.type === 'width') return o && near(o.width, c.width) ? null : (o ? `现在影子 <b>${fmt(o.width)} 格</b>，目标 ${c.width} 格。${o.width < c.width ? '还要再宽一些。' : '还要再窄一些。'}` : '现在没有单独一道影子。');
      if (c.type === 'center') return o && near(o.width, c.width) && near(o.center, c.center) ? null : (o ? `现在中心在 <b>${fmt(o.center)}</b>，宽 ${fmt(o.width)} 格。目标是中心 ${fmt(c.center)}、宽 ${c.width} 格。` : '现在没有单独一道影子。');
      if (c.type === 'height') { const s = ob.shadows[0]; return s && near(s.cy, c.cy) ? null : `现在影子高低在 <b>${fmt(s ? s.cy : 0)}</b>，目标是 ${fmt(c.cy)}（看幕布右边的刻度）。`; }
      if (c.type === 'dark') { const lampsOk = sc.lamps.every(l => l.on && !l.covered); const dw = ob.darkWidth || 0; return lampsOk && near(dw, c.width) ? null : `现在最黑的一块 <b>${fmt(dw)} 格</b>宽，目标 ${c.width} 格。${dw < c.width ? '让两道影子叠得更多一些。' : '叠得太多了。'}`; }
      if (c.type === 'each') { const bad = sc.props.map(p => ({ p, s: shOf(sc, p.id) })).filter(x => !near(x.s.width, c.width)); return bad.length ? bad.map(x => `${N[x.p.id]}的影子现在 <b>${fmt(x.s.width)} 格</b>`).join('，') + `，都要变成 ${c.width} 格。` : null; }
      if (c.type === 'steps') return run.steps.every(Boolean) && sepOK(sc) ? null : (!run.steps[0] ? '还没让两道影子分开到 −3 和 +3。' : !run.steps[1] ? '还差一步：遮住一盏灯，说出消失的是哪边。' : !run.steps[2] ? '还差最后一步：拿开遮片，让两道影子回来。' : '两道影子要分开在 −3 和 +3。');
      if (c.type === 'lampShift') {
        if (!run.frozen) return '先点“定格刚才”，再只把灯挪 1 格。';
        const df = Shadow.diff(run.frozen, sc, N).changes;
        if (df.some(x => x.kind !== 'lamp-move')) return '这次比较里，你不只挪了灯（' + df.filter(x => x.kind !== 'lamp-move').map(x => x.text).join('，') + '），分不清是谁让影子跑的。重新定格，这次只挪灯。';
        const lm = df.find(x => x.kind === 'lamp-move'); if (!lm) return '定格以后还没挪灯。';
        if (!near(Math.abs(lm.delta), c.lamp)) return `灯这次走了 ${fmt(Math.abs(lm.delta))} 格，要正好走 1 格。`;
        const a = one(run.frozen), b = one(sc), sh = Math.abs(b.center - a.center);
        if (!near(sh, c.shadow)) return `灯走 1 格，影子跑了 <b>${fmt(sh)} 格</b>。影子跑多远，和小兔离灯多远有关——先换个位置放小兔，再定格、再只挪灯试试。`;
        return null;
      }
      return '还没达标。';
    }
    function verify() {
      st.tries++; const bad = evaluate();
      if (!bad) return win();
      msg = bad + (st.tries >= 2 && C.demo ? '<br>需要的话，可以点“示范一步”。' : ''); kind = 'bad'; K.Sound.play('err'); store.save(); renderDock();
    }
    function demo() { const m = C.demo; const before = K.clone(run.scene); if (stage.nudge(m.id, m.axis, m.dir)) { msg = m.text + '<br>' + (explain(before, run.scene, false) || ''); kind = 'info'; renderDock(); } }
    function win() {
      st.done = true; st.at = K.now(); st.discovery = { before: K.clone(C.scene), after: K.clone(run.scene), frozen: run.frozen ? K.clone(run.frozen) : null };
      store.save(); K.Sound.play('win'); K.confetti();
      const g = st.guess ? C.guess.opts.find(x => x[0] === st.guess) : null, next = D.challenges[idx + 1];
      const body = K.el('div', {}, K.el('p', { html: '<b>' + C.done + '</b>' }), C.extra ? K.el('p', { class: 'muted', text: C.extra }) : null,
        g ? K.el('p', { class: 'muted', text: `你一开始猜的是“${g[1]}”。${st.guess === C.guess.answer ? '猜对了，而且你亲手试出来了。' : '结果和猜的不一样——这正是动手试的意义。'}` }) : null,
        K.el('div', { class: 'parent-q', text: '家长可以追问：' + C.parentQ }));
      K.modal({ title: '挑战完成 · ' + C.title, body, actions: [{ label: '再玩一次', value: 'again' }].concat(next ? [{ label: '下一关', value: 'next', primary: true }] : [{ label: '回到挑战地图', value: 'menu', primary: true }]) })
        .then(v => { if (v === 'again') router.go('challenge', { id: C.id }, { replace: true }); else if (v === 'next') router.go('challenge', { id: next.id }, { replace: true }); else if (v === 'menu') router.back(); });
      renderDock();
    }
    const dock = K.el('div', { class: 'dock panel' });
    function renderDock(light) {
      K.clear(dock);
      if (!light) { dock.appendChild(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: C.goal }))); dock.appendChild(lockChips(C.locks)); dock.appendChild(K.el('div', { class: 'muted', style: { fontSize: '13.5px' }, text: C.why })); }
      dock.appendChild(K.sayBox(msg, kind)); dock.appendChild(readouts(run.scene, C.edit, hl)); if (light) return;
      if (C.check.type === 'steps') {
        dock.appendChild(K.el('ol', { class: 'steps-list' }, C.steps.map((t, i) => K.el('li', { class: run.steps[i] ? 'done' : '' }, K.el('i', { text: run.steps[i] ? '✓' : String(i + 1) }), t))));
        const row = K.el('div', { class: 'ctl-row' });
        run.scene.lamps.forEach(l => {
          if (l.id === 'R') row.appendChild(K.toggle('右灯' + (l.on ? '开着' : '关着'), l.on, on => { const s = K.clone(run.scene); s.lamps[1].on = on; hist.push(run.scene); const b = run.scene; stage.setScene(s, true); after(b, s); }, { 'data-k': 'on-R' }));
          row.appendChild(K.toggle('遮' + N[l.id], !!l.covered, c => { const s = K.clone(run.scene); s.lamps.find(q => q.id === l.id).covered = c; hist.push(run.scene); const b = run.scene; stage.setScene(s, true); after(b, s); }, { 'data-k': 'cover-' + l.id }));
        });
        dock.appendChild(row);
        if (run.awaitAns && !run.steps[1]) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'answer', onclick: ask }, '回答：哪道不见了'));
      }
      if (C.check.type === 'lampShift' && run.frozen) { const a = one(run.frozen), b = one(run.scene); dock.appendChild(K.el('span', { class: 'chip info', 'data-k': 'compare' }, `刚才：灯 ${fmt(run.frozen.lamps[0].x)}、影子中心 ${fmt(a.center)} → 现在：灯 ${fmt(run.scene.lamps[0].x)}、影子中心 ${fmt(b.center)}`)); }
      const nb = nudgeBar(stage, C.edit); if (nb) dock.appendChild(nb);
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        (C.check.type === 'lampShift' || C.id === 'c1') ? K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { run.frozen = K.clone(run.scene); stage.setFrozen(run.frozen); K.Sound.play('shot'); msg = C.check.type === 'lampShift' ? '定格好了“刚才”。现在只把灯挪 1 格，看影子跑几格。' : '原来的影子定格好了，幕布上的虚线就是“刚才”。'; renderDock(); } }, C.id === 'c1' ? '定格原影' : '定格刚才') : null,
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { stage.setScene(pr, true); run.scene = pr; msg = '撤销了一步。'; renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(run.scene); run.scene = K.clone(C.scene); run.steps = [false, false, false]; run.awaitAns = null; run.frozen = null; stage.setFrozen(null); stage.setScene(run.scene, true); msg = '回到开始。' + C.goal; kind = 'info'; renderDock(); } }, '任务复位'),
        st.tries >= 2 && C.demo ? K.el('button', { class: 'btn small', 'data-k': 'demo', onclick: demo }, '示范一步') : null));
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'verify', onclick: verify }, '✓ 验证'));
    }
    renderDock();
    const node = screen('', K.topbar({ title: `${idx + 1}. ${C.title}`, sub: '实验挑战 · ' + C.skill, onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    if (!st.guess && !st.skipGuess) setTimeout(() => {
      K.modal({ title: '先猜一猜', body: C.guess.q + '<br><span class="muted">猜错不扣分，也可以直接试。</span>', actions: C.guess.opts.map(o => ({ label: o[1], value: o[0] })).concat([{ label: '先不猜，直接试', value: 'skip', primary: true }]) })
        .then(v => { if (v === 'skip' || !v) st.skipGuess = true; else { st.guess = v; msg = `你猜“${C.guess.opts.find(o => o[0] === v)[1]}”。动手试试看！`; renderDock(); } store.save(); });
    }, 60);
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 我的发现 ======================= */
  router.add('progress', () => {
    const list = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    const n = D.challenges.filter(c => (store.data.ch[c.id] || {}).done).length;
    list.appendChild(K.el('h2', { style: { color: '#fff4e3' }, text: `${n} / ${D.challenges.length} 个发现` }));
    D.challenges.forEach((c, i) => {
      const s = store.data.ch[c.id];
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': 'prog-' + c.id },
        s && s.done ? SCREENART.thumb(s.discovery.after, { w: 120, h: 54 }) : K.el('div', { style: { width: '120px', height: '54px', borderRadius: '10px', background: '#eee8f8', display: 'grid', placeItems: 'center', flex: 'none', fontWeight: 900, color: '#9a8fb5' }, text: String(i + 1) }),
        K.el('div', { class: 'grow' }, K.el('h3', { text: c.title }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: s && s.done ? c.done : '还没完成' })),
        K.el('button', { class: 'btn small', 'data-k': 'redo-' + c.id, onclick: () => router.go('challenge', { id: c.id }) }, s && s.done ? '重做' : '去试试')));
    });
    return screen('', K.topbar({ title: '我的发现', sub: '点任意一项重做', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });

  /* ======================= 家长页 ======================= */
  router.add('parent', () => {
    const col = K.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 16px 24px', maxWidth: '760px', margin: '0 auto', width: '100%' } });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }), K.el('p', { text: '孩子在 3D 小剧场里挪灯、升降灯、挪道具、遮住一盏灯，看幕布上的影子怎么变。每一关只改一样东西，重点是学会“改一个条件，再对比”。' })));
    let any = false;
    D.challenges.forEach(c => {
      const s = store.data.ch[c.id]; if (!s || !s.done) return; any = true;
      const from = s.discovery.frozen || s.discovery.before, df = Shadow.diff(from, s.discovery.after, N);
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '挑战：' + c.title }),
        K.el('p', { class: 'muted', text: `孩子实际做的对照：${df.text || '（重新摆了一遍）'}。${describe(from)} → ${describe(s.discovery.after)}。` }),
        K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ })));
    });
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子完成挑战后，这里会出现他实际做过的对照和一句可以追问的问题。这里不打分，也不贴能力标签。' })));
    col.appendChild(K.el('details', { class: 'card' }, K.el('summary', { style: { fontWeight: 800, cursor: 'pointer', minHeight: '44px', display: 'flex', alignItems: 'center' }, text: '展开：对应学段和内容边界' }), D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t))));
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  U.addPuzzle(D.lab.one);
  U.addSettings('挑战、出题和设置都会清空。');
  U.boot();
})();
