/* ==========================================================
   电力实验室 · 实验篇《点亮小灯泡》——玩法与页面
   科学计算：Circuit；3D：CSTAGE / CART3D；界面件：CUI；内容：DATA。
   ========================================================== */
"use strict";
(function () {
  const D = DATA, N = D.names, MATN = D.materials;
  const DEF = { v: D.product.v, settings: { muted: false, reduceMotion: false }, lab: null, ch: {}, puzzle: null, last: null };
  const store = K.makeStore(D.product.storeKey, DEF);
  K.applySettings(store.data.settings);
  const router = K.Router(document.getElementById('app'), e => { if (['lab', 'challenge', 'puzzle'].includes(e.name)) { store.data.last = e; store.save(); } });
  const APP = { store, router }; window.__APP = APP;
  const U = CUI.make({ N, store, router, APP, D });
  const { screen, lockChips, describeLit, litCode, swCode, explain, apply, traceMsg, wiringPanel, switchBar, lampChips, viewBar } = U;
  const sig = c => Circuit.wiringSig(c);

  /* ======================= 首页 ======================= */
  router.add('home', () => {
    const H = D.home; let c = K.clone(H.circuit), tries = 0;
    const badge = K.el('div', { class: 'badge-live', 'data-k': 'home-badge' });
    const setBadge = (a) => { const r = Circuit.solve(c); const l = c.devices.find(d => d.id === 'SL').closed, rr = c.devices.find(d => d.id === 'SR').closed;
      badge.innerHTML = (!l || !rr) && !r.lit.LL && !r.lit.LR ? `${!l ? '只关了左开关' : '只关了右开关'}，<b>两盏一起灭了</b>——它们在同一条路上` : `左灯<b>${r.lit.LL ? '亮' : '灭'}</b> · 右灯<b>${r.lit.LR ? '亮' : '灭'}</b>`; };
    const stage = CSTAGE.Stage({ circuit: c, names: N, explain: true, wiring: false, onAction: a => { if (a.type !== 'toggle') return; const r = apply(c, a); if (!r.ok) return; c = r.c; stage.setCircuit(c); tries++; K.Sound.play('tick'); setBadge(a); } });
    setBadge();
    const last = store.data.last, done = D.challenges.filter(x => (store.data.ch[x.id] || {}).done).length;
    const node = screen('home', K.topbar({ title: D.product.title, sub: D.product.sub, app: APP }),
      K.el('div', { class: 'hero' }, K.el('div', { class: 'q', text: H.question }), K.el('div', { class: 'tip', text: H.tip }), badge),
      K.el('div', { class: 'stage' }, stage.el),
      K.el('div', { class: 'home-seg' }, K.el('button', { class: 'btn small', 'data-k': 'home-sl', onclick: () => stage.el && (c = apply(c, { type: 'toggle', id: 'SL' }).c, stage.setCircuit(c), K.Sound.play('tick'), setBadge()) }, '拨左开关'), K.el('button', { class: 'btn small', 'data-k': 'home-sr', onclick: () => (c = apply(c, { type: 'toggle', id: 'SR' }).c, stage.setCircuit(c), K.Sound.play('tick'), setBadge()) }, '拨右开关')),
      K.el('div', { class: 'entry' },
        K.el('button', { class: 'btn primary', 'data-k': 'go-play', onclick: () => router.go('play') }, '开始挑战', K.el('small', { text: `8 个电路挑战 · 已完成 ${done}` })),
        K.el('button', { class: 'btn secondary', 'data-k': 'open-lab', onclick: () => router.go('lab') }, '自由实验台', K.el('small', { text: '自己接线、拨开关、换材料' }))),
      K.el('div', { class: 'links' },
        last ? K.el('button', { class: 'btn small', 'data-k': 'continue', onclick: () => router.go(last.name, last.params) }, '▶ 继续上次') : null,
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
        d ? K.el('span', { class: 'chip ok state' }, '已发现') : null);
    }), K.el('button', { class: 'lv lab', 'data-k': 'open-lab', onclick: () => router.go('lab') }, K.el('div', { class: 'num', text: '∞' }), K.el('div', {}, K.el('h3', { text: '自由实验台' }), K.el('p', { text: '没有标准答案：几种现成接法，也可以在空板上自己接。' }))));
    return screen('', K.topbar({ title: '电路挑战', sub: D.product.sub, onBack: () => router.back(), app: APP }),
      K.el('div', { class: 'menu-head' }, K.el('p', { text: '每一关先猜一猜，再动手接线、拨开关，最后自己点“验证”。可以按顺序玩，也可以挑感兴趣的。' })),
      K.el('div', { class: 'scroll grow' }, grid));
  });

  /* ======================= 自由实验台 ======================= */
  router.add('lab', () => {
    const L = store.data.lab || (store.data.lab = { preset: 'single', c: K.clone(D.lab.presets[0].c), explain: true, frozen: null });
    const hist = K.History(); let msg = '在 3D 板上按住一个接线柱，拖到另一个接线柱就能接线；点闸刀开关能拨动；点灯泡能拧下或装回。', kind = 'info', peek = false;
    const stage = CSTAGE.Stage({ circuit: L.c, names: N, explain: L.explain, onAction: act });
    viewBar(stage);
    const dock = K.el('div', { class: 'dock panel' });
    function act(a) {
      if (a.type === 'selectWire') { renderDock(); return; }
      if (peek) { peek = false; stage.setWiring(true); }
      const r = apply(L.c, a); if (!r.ok) { if (r.msg) { msg = r.msg; kind = 'warn'; K.Sound.play('err'); renderDock(); } return; }
      hist.push(L.c); const b = L.c; L.c = r.c; stage.setCircuit(L.c); msg = explain(b, L.c) || msg; kind = 'info'; K.Sound.play(a.type === 'toggle' ? 'tick' : 'snap'); store.save(); renderDock();
    }
    function renderDock() {
      K.clear(dock); const c = L.c;
      dock.appendChild(K.sayBox(msg, kind)); dock.appendChild(lampChips(c));
      dock.appendChild(K.el('div', { class: 'ctl-row' }, K.seg(D.lab.presets.map(p => [p.id, p.name]), L.preset, id => { const p = D.lab.presets.find(x => x.id === id); hist.push(L.c); L.preset = id; L.c = K.clone(p.c); L.frozen = null; stage.setCircuit(L.c); msg = '换成了“' + p.name + '”。'; store.save(); renderDock(); }, '接法')));
      if (L.frozen) dock.appendChild(K.el('div', { class: 'row' }, K.el('span', { class: 'chip info', 'data-k': 'compare' }, `刚才：${describeLit(L.frozen)} → 现在：${describeLit(c)}`),
        K.el('button', { class: 'btn small', 'data-k': 'peek', onclick: () => { peek = !peek; stage.setCircuit(peek ? L.frozen : L.c); stage.setWiring(!peek); stage.el.querySelector('.hud3d').textContent = peek ? '正在看：刚才' : ''; renderDock(); } }, peek ? '看现在' : '看刚才'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'unfreeze', onclick: () => { L.frozen = null; peek = false; stage.setCircuit(L.c); stage.setWiring(true); store.save(); renderDock(); } }, '清除定格')));
      dock.appendChild(switchBar(c, act));
      const row = K.el('div', { class: 'ctl-row' });
      U.lampsOf(c).forEach(l => row.appendChild(K.toggle(`${N[l.id]}${l.removed ? '已拧下' : '装着'}`, !l.removed, () => act({ type: 'lamp', id: l.id }), { 'data-k': 'lamp-' + l.id })));
      const slot = c.devices.find(d => d.type === 'slot');
      if (slot) row.appendChild(K.el('select', { class: 'sel', 'data-k': 'material', 'aria-label': '缺口里放什么', onchange: ev => act({ type: 'material', id: slot.id, material: ev.target.value || null }) }, K.el('option', { value: '', text: '缺口：空着', selected: !slot.material ? true : null }), Object.entries(MATN).map(([k, v]) => K.el('option', { value: k, text: '缺口：' + v, selected: slot.material === k ? true : null }))));
      dock.appendChild(row);
      if (stage.selectedWire !== null && stage.selectedWire !== undefined) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-sel', onclick: () => act({ type: 'remove', id: stage.selectedWire }) }, '拆掉选中的线'));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.toggle('看原因', L.explain, b => { L.explain = b; stage.setExplain(b); store.save(); }, { 'data-k': 'explain' }),
        K.el('button', { class: 'btn small', 'data-k': 'trace', onclick: () => { msg = '查一查：' + traceMsg(L.c); kind = 'info'; renderDock(); } }, '查一查'),
        K.el('button', { class: 'btn small', 'data-k': 'freeze', onclick: () => { L.frozen = K.clone(L.c); K.Sound.play('shot'); msg = '定格好了“刚才”。现在随便改，随时能点“看刚才”对比。'; store.save(); renderDock(); } }, '定格“刚才”'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const p = hist.pop(); if (!p) return; L.c = p; stage.setCircuit(p); msg = '撤销了一步。'; store.save(); renderDock(); } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(L.c); L.c = K.clone(D.lab.presets.find(x => x.id === L.preset).c); stage.setCircuit(L.c); msg = '复位了。'; store.save(); renderDock(); } }, '复位')));
      dock.appendChild(wiringPanel(c, act));
    }
    renderDock();
    const node = screen('', K.topbar({ title: '自由实验台', sub: '没有标准答案，随便试', onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 挑战 ======================= */
  router.add('challenge', p => {
    const C = D.challenges.find(c => c.id === p.id), idx = D.challenges.indexOf(C), ck = C.check;
    const st = store.data.ch[C.id] || (store.data.ch[C.id] = { done: false, guess: null, tries: 0 });
    const run = { c: K.clone(C.c), steps: [false, false, false], seen: {}, states: {}, sig: sig(C.c), tested: {}, group: {} };
    const hist = K.History(); let msg = C.goal, kind = 'info', helps = 0;
    const stage = CSTAGE.Stage({ circuit: run.c, names: N, explain: true, onAction: act });
    viewBar(stage);
    const dock = K.el('div', { class: 'dock panel' });
    function observe(before, a) {
      const c = run.c, r = Circuit.solve(c);
      if (ck.type === 'table' || ck.type === 'states') {
        if (sig(c) !== run.sig) { const had = Object.keys(run.seen).length + Object.keys(run.states).length; run.sig = sig(c); run.seen = {}; run.states = {}; if (had) msg += '<br><span class="muted">改了接线，刚才各种拨法的记录清空了——要在同一种接法下做到。</span>'; }
        if (ck.type === 'table') run.seen[swCode(c, ck.switches)] = litCode(c, ck.lamps);
        else { const code = litCode(c, ck.lamps); run.states[code] = true; const n = ck.need.filter(x => run.states[x]).length;
          if (code === '10' || code === '01') { msg += `<br><b>这次成功了。</b>${run.states['10'] && run.states['01'] ? '' : '试试把任务换给另一边。'}`; kind = 'ok'; } }
      }
      if (ck.type === 'cycle') {
        const lit = r.lit[ck.lamp], viaSwitch = a.type === 'toggle' && a.id === ck.switch;
        if (!run.steps[0] && lit) { run.steps[0] = true; msg += '<br><b>灯亮了！</b>下一步：只拨开关，让它灭。'; kind = 'ok'; K.Sound.play('ok'); }
        else if (run.steps[0] && !run.steps[1] && !lit) { if (viaSwitch) { run.steps[1] = true; msg += '<br><b>用开关关掉了。</b>再拨一次开关，让它重新亮。'; kind = 'ok'; K.Sound.play('ok'); } else { msg += '<br>拔线也能让灯灭，不过这一步要用开关来做。先把线接回去。'; kind = 'warn'; } }
        else if (run.steps[1] && !run.steps[2] && lit && viaSwitch) { run.steps[2] = true; msg += '<br><b>又亮了！</b>三步都做到了，点“验证”吧。'; kind = 'ok'; K.Sound.play('ok'); }
      }
      if (ck.type === 'series') {
        const [a1, a2] = ck.lamps, rm = c.devices.find(d => d.id === ck.remove);
        if (!run.steps[0] && r.lit[a1] && r.lit[a2]) { run.steps[0] = true; msg += '<br><b>两盏都亮了！</b>现在拧下左灯看看。'; kind = 'ok'; K.Sound.play('ok'); }
        else if (run.steps[0] && !run.steps[1] && a.type === 'lamp' && a.id === ck.remove && rm.removed) {
          if (!r.lit[a2]) { run.steps[1] = true; msg += '<br><b>右灯也灭了。</b>一条路断了，两盏都没电。最后把左灯装回去。'; kind = 'ok'; K.Sound.play('ok'); }
          else { msg += '<br>右灯还亮着——说明两盏灯各走各的路。这一题要把它们接在同一条路上。'; kind = 'warn'; run.steps[0] = false; }
        } else if (run.steps[1] && !run.steps[2] && !rm.removed && r.lit[a1] && r.lit[a2]) { run.steps[2] = true; msg += '<br><b>又一起亮了。</b>点“验证”吧。'; kind = 'ok'; K.Sound.play('ok'); }
      }
    }
    function act(a) {
      if (a.type === 'selectWire') { renderDock(); return; }
      if (ck.type === 'materials' && a.type !== 'material' && a.type !== 'toggle') { msg = '这一题只换缺口里的材料，线已经接好了。'; kind = 'warn'; K.Sound.play('err'); renderDock(); return; }
      const r = apply(run.c, a); if (!r.ok) { if (r.msg) { msg = r.msg; kind = 'warn'; K.Sound.play('err'); renderDock(); } return; }
      hist.push(run.c); const b = run.c; run.c = r.c; stage.setCircuit(run.c);
      msg = explain(b, run.c) || ''; kind = 'info'; K.Sound.play(a.type === 'toggle' ? 'tick' : 'snap');
      if (ck.type === 'materials' && a.type === 'material' && a.material) { const lit = Circuit.solve(run.c).lit.La; run.tested[a.material] = lit; msg += `<br>记下了：放<b>${MATN[a.material]}</b>时，灯<b>${lit ? '亮了' : '没亮'}</b>。`; }
      observe(b, a); renderDock();
    }
    function evaluate() {
      const c = run.c, r = Circuit.solve(c);
      if (ck.type === 'cycle' || ck.type === 'series') { const i = run.steps.indexOf(false); return i < 0 ? null : '还差这一步：' + C.steps[i] + '。'; }
      if (ck.type === 'lit') return ck.lamps.every(l => r.lit[l]) ? null : '灯还没亮。' + (traceMsg(c) ? '查一查：' + traceMsg(c) : '');
      if (ck.type === 'states') { const miss = ck.need.filter(x => !run.states[x]); const nm = { '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' }; return miss.length ? `在现在这种接法下，还没做到：${miss.map(x => nm[x]).join('、')}。` : null; }
      if (ck.type === 'table') {
        const ls = ck.lamps, sw = ck.switches, word = (code) => ls.map((l, i) => N[l] + (code[i] === '1' ? '亮' : '灭')).join('、'), sws = (code) => sw.map((s, i) => N[s] + (code[i] === '1' ? '合' : '断')).join('、');
        const bad = Object.entries(run.seen).find(([k, v]) => ck.table[k] !== v);
        if (bad) return `拨成“${sws(bad[0])}”时，现在是“${word(bad[1])}”，目标要“${word(ck.table[bad[0]])}”。改改接线再试。`;
        const miss = Object.keys(ck.table).filter(k => run.seen[k] === undefined);
        return miss.length ? `在现在这种接法下，还有 ${miss.length} 种拨法没试：${miss.map(sws).join('；')}。` : null;
      }
      if (ck.type === 'materials') {
        const untested = ck.samples.filter(m => run.tested[m] === undefined);
        if (untested.length) return `还有没测的：${untested.map(m => MATN[m]).join('、')}。没试过的不能直接分组。`;
        const ungrouped = ck.samples.filter(m => !run.group[m]); if (ungrouped.length) return `还没分组：${ungrouped.map(m => MATN[m]).join('、')}。`;
        const wrong = ck.samples.find(m => (run.group[m] === 'on') !== run.tested[m]);
        return wrong ? `${MATN[wrong]}放错组了：刚才的真实记录是灯<b>${run.tested[wrong] ? '亮了' : '没亮'}</b>。` : null;
      }
      return '还没达标。';
    }
    function verify() {
      st.tries++; const bad = evaluate();
      if (!bad) return win();
      msg = bad + (st.tries >= 2 ? '<br>需要的话，可以点“求助”。' : ''); kind = 'bad'; K.Sound.play('err'); store.save(); renderDock();
    }
    function win() {
      st.done = true; st.at = K.now(); st.discovery = { before: K.clone(C.c), after: K.clone(run.c), seen: K.clone(run.seen), tested: K.clone(run.tested) }; store.save(); K.Sound.play('win'); K.confetti();
      const g = st.guess ? C.guess.opts.find(x => x[0] === st.guess) : null, next = D.challenges[idx + 1];
      const body = K.el('div', {}, K.el('p', { html: '<b>' + C.done + '</b>' }),
        g ? K.el('p', { class: 'muted', text: `你一开始猜的是“${g[1]}”。${st.guess === C.guess.answer ? '猜对了，而且你亲手试出来了。' : '结果和猜的不一样——这正是动手试的意义。'}` }) : null,
        K.el('div', { class: 'parent-q', text: '家长可以追问：' + C.parentQ }));
      K.modal({ title: '挑战完成 · ' + C.title, body, actions: [{ label: '再玩一次', value: 'again' }].concat(next ? [{ label: '下一关', value: 'next', primary: true }] : [{ label: '回到挑战地图', value: 'menu', primary: true }]) })
        .then(v => { if (v === 'again') router.go('challenge', { id: C.id }, { replace: true }); else if (v === 'next') router.go('challenge', { id: next.id }, { replace: true }); else if (v === 'menu') router.back(); });
    }
    function renderDock() {
      K.clear(dock); const c = run.c;
      dock.append(K.el('div', { class: 'goal' }, K.el('span', { class: 'gi', text: '' }), K.el('span', { text: C.goal })), lockChips(C.locks), K.el('div', { class: 'muted', style: { fontSize: '13.5px' }, text: C.why }));
      dock.appendChild(K.sayBox(msg, kind)); dock.appendChild(lampChips(c));
      if (C.steps) dock.appendChild(K.el('ol', { class: 'steps-list' }, C.steps.map((t, i) => K.el('li', { class: run.steps[i] ? 'done' : '' }, K.el('i', { text: run.steps[i] ? '✓' : String(i + 1) }), t))));
      if (ck.type === 'table') { const sws = Object.keys(ck.table); dock.appendChild(K.el('div', { class: 'truth', 'data-k': 'table' }, K.el('div', { class: 'tr th' }, K.el('span', { text: ck.switches.map(s => N[s]).join(' / ') }), K.el('span', { text: '现在的结果' }), K.el('span', { text: '目标' })),
        sws.map(k => { const v = run.seen[k]; const word = code => code === undefined ? '还没试' : ck.lamps.map((l, i) => (ck.lamps.length > 1 ? N[l] : '灯') + (code[i] === '1' ? '亮' : '灭')).join(' '); return K.el('div', { class: 'tr' + (v === undefined ? '' : v === ck.table[k] ? ' ok' : ' bad') }, K.el('span', { text: k.split('').map(b => b === '1' ? '合' : '断').join(' / ') }), K.el('span', { text: word(v) }), K.el('span', { text: word(ck.table[k]) })); }))); }
      if (ck.type === 'states') { const nm = { '10': '只亮左灯', '01': '只亮右灯', '11': '两盏一起亮' }; dock.appendChild(K.el('div', { class: 'ctl-row' }, ck.need.map(x => K.el('span', { class: 'chip ' + (run.states[x] ? 'ok' : 'lock'), 'data-k': 'state-' + x }, (run.states[x] ? '✓ ' : '') + nm[x])))); }
      if (ck.type === 'materials') {
        const slot = c.devices.find(d => d.type === 'slot');
        dock.appendChild(K.el('div', { class: 'ctl-row' }, ['metal'].concat(ck.samples).map(m => K.el('button', { class: 'btn small' + (slot.material === m ? ' primary' : ''), 'data-k': 'mat-' + m, onclick: () => act({ type: 'material', id: slot.id, material: m }) }, MATN[m]))));
        dock.appendChild(K.el('div', { class: 'groups' }, ck.samples.map(m => K.el('div', { class: 'grp-row', 'data-k': 'grp-' + m }, K.el('span', { class: 'grp-name', text: MATN[m] + (run.tested[m] === undefined ? '（还没测）' : '') }),
          run.tested[m] === undefined ? K.el('span', { class: 'muted', text: '先放进缺口测一测' }) : K.seg([['on', '这次灯亮了'], ['off', '这次灯没亮']], run.group[m] || '', v => { run.group[m] = v; renderDock(); }, MATN[m] + '分组')))));
      } else {
        dock.appendChild(switchBar(c, act));
        if (ck.type === 'series') dock.appendChild(K.el('div', { class: 'ctl-row' }, U.lampsOf(c).map(l => K.toggle(`${N[l.id]}${l.removed ? '已拧下' : '装着'}`, !l.removed, () => act({ type: 'lamp', id: l.id }), { 'data-k': 'lamp-' + l.id }))));
      }
      if (stage.selectedWire !== null && stage.selectedWire !== undefined) dock.appendChild(K.el('button', { class: 'btn small', 'data-k': 'remove-sel', onclick: () => act({ type: 'remove', id: stage.selectedWire }) }, '拆掉选中的线'));
      dock.appendChild(K.el('div', { class: 'ctl-row' },
        K.el('button', { class: 'btn small', 'data-k': 'trace', onclick: () => { msg = '查一查：' + traceMsg(run.c); kind = 'info'; renderDock(); } }, '查一查'),
        K.el('button', { class: 'btn small', 'data-k': 'help', onclick: () => { helps++; msg = C.hint; kind = 'info'; renderDock(); } }, '求助'),
        K.el('button', { class: 'btn small', 'data-k': 'undo', disabled: hist.size() ? null : true, onclick: () => { const pr = hist.pop(); if (pr) { run.c = pr; stage.setCircuit(pr); msg = '撤销了一步。'; if (sig(pr) !== run.sig) { run.sig = sig(pr); run.seen = {}; run.states = {}; } renderDock(); } } }, '↩ 撤销'),
        K.el('button', { class: 'btn small ghost', 'data-k': 'reset', onclick: () => { hist.push(run.c); Object.assign(run, { c: K.clone(C.c), steps: [false, false, false], seen: {}, states: {}, sig: sig(C.c), tested: {}, group: {} }); stage.setCircuit(run.c); msg = '回到开始。' + C.goal; kind = 'info'; renderDock(); } }, '任务复位')));
      if (ck.type !== 'materials') dock.appendChild(wiringPanel(c, act));
      dock.appendChild(K.el('button', { class: 'btn primary block', 'data-k': 'verify', onclick: verify }, '✓ 验证'));
    }
    renderDock();
    const node = screen('', K.topbar({ title: `${idx + 1}. ${C.title}`, sub: '电路挑战 · ' + C.skill, onBack: () => router.back(), app: APP }), K.el('div', { class: 'work' }, K.el('div', { class: 'stage' }, stage.el), dock));
    if (!st.guess && !st.skipGuess) setTimeout(() => {
      K.modal({ title: '先猜一猜', body: C.guess.q + '<br><span class="muted">猜错不扣分，也可以直接试。</span>', actions: C.guess.opts.map(o => ({ label: o[1], value: o[0] })).concat([{ label: '先不猜，直接试', value: 'skip', primary: true }]) })
        .then(v => { if (v === 'skip' || !v) st.skipGuess = true; else { st.guess = v; msg = `你猜“${C.guess.opts.find(o => o[0] === v)[1]}”。动手试试看！`; renderDock(); } store.save(); });
    }, 60);
    return { node, cleanup: () => stage.destroy() };
  });

  /* ======================= 我的发现 / 家长页 ======================= */
  router.add('progress', () => {
    const list = K.el('div', { class: 'prog-list' }), n = D.challenges.filter(c => (store.data.ch[c.id] || {}).done).length;
    list.appendChild(K.el('h2', { text: `${n} / ${D.challenges.length} 个发现` }));
    D.challenges.forEach((c, i) => { const s = store.data.ch[c.id];
      list.appendChild(K.el('div', { class: 'prog-item', 'data-k': 'prog-' + c.id }, K.el('div', { class: 'ph' + (s && s.done ? ' on' : ''), text: String(i + 1) }),
        K.el('div', { class: 'grow' }, K.el('h3', { text: c.title }), K.el('p', { class: 'muted', style: { fontSize: '13.5px', margin: 0 }, text: s && s.done ? c.done : '还没完成' })),
        K.el('button', { class: 'btn small', 'data-k': 'redo-' + c.id, onclick: () => router.go('challenge', { id: c.id }) }, s && s.done ? '重做' : '去试试'))); });
    return screen('', K.topbar({ title: '我的发现', sub: '点任意一项重做', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, list));
  });
  router.add('parent', () => {
    const col = K.el('div', { class: 'prog-list' });
    col.appendChild(K.el('div', { class: 'card' }, K.el('h2', { text: '这个作品在练什么' }), K.el('p', { text: '孩子在 3D 实验板上亲手接线、拨开关、换材料，看灯亮不亮。每一关先猜，再动手，最后自己点验证。系统只按真实的接线和开关状态判断，拖错不会自动通关。' })));
    let any = false;
    D.challenges.forEach(c => { const s = store.data.ch[c.id]; if (!s || !s.done) return; any = true;
      const seen = s.discovery.seen || {}, tested = s.discovery.tested || {};
      const extra = Object.keys(tested).length ? '测过的材料：' + Object.entries(tested).map(([m, l]) => `${MATN[m]}${l ? '亮' : '不亮'}`).join('、') + '。' : Object.keys(seen).length ? `试过 ${Object.keys(seen).length} 种开关拨法。` : '';
      col.appendChild(K.el('div', { class: 'card' }, K.el('h3', { text: '挑战：' + c.title }), K.el('p', { class: 'muted', text: `最后的结果：${describeLit(s.discovery.after)}。${extra}` }), K.el('div', { class: 'parent-q', text: '可以问：' + c.parentQ }))); });
    if (!any) col.appendChild(K.el('div', { class: 'card' }, K.el('p', { text: '孩子完成挑战后，这里会出现他实际做过的事和一句可以追问的问题。这里不打分，也不贴能力标签。' })));
    col.appendChild(K.el('details', { class: 'card' }, K.el('summary', { text: '展开：对应学段和内容边界' }), D.parent.levels.map(([h, t]) => K.el('p', {}, K.el('b', { text: h + '：' }), t))));
    return screen('', K.topbar({ title: '家长看这里', sub: '一分钟看懂孩子做了什么', onBack: () => router.back(), app: APP }), K.el('div', { class: 'scroll grow' }, col));
  });

  U.addPuzzle(D.lab.presets.find(p => p.id === 'empty').c, D.puzzlePresets);
  U.addSettings('挑战、出题和设置都会清空。');
  U.boot();
})();
