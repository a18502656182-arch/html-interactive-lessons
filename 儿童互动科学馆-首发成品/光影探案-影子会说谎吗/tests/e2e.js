/* 光影探案《影子会说谎吗》端到端测试：node tests/e2e.js [--shots] [--only=phone|tablet|laptop|desktop|special]
   每种尺寸：5 个案件的主案和复验全部只用界面按钮走完（复原→记下→做记录员的测试→记下→核对→结案）。
   纠错覆盖：只交照片、条件没对齐、灯挪错格数、证据不全、选错说法、未拿到第二段记录就核对、复验隔离。
   专项：拖动、键盘、禁用存档、横屏、刷新续查、出题、完整动画下走一案、零外部请求。 */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/影子会说谎吗.html');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);
const cs = (T, id, v) => T.page.evaluate(([i, x]) => window.__APP.store.data.cases[i][x], [id, v]);
const sel = async (T, id) => { const b = T.page.locator(`.dock .nudge`).first(); const s = T.page.locator(`.dock .ctl-row .seg [data-v="${id}"]`); if (await s.count()) { await s.first().click(); await T.page.waitForTimeout(60); } };
const KEYS = { x: ['left', 'right'], d: ['closer', 'farther'], y: ['lower', 'higher'] };
async function moveTo(T, id, axis, from, to) { if (Math.abs(to - from) < 1e-9) return; await sel(T, id); const n = Math.round(Math.abs(to - from) / .5); await T.k(KEYS[axis][to > from ? 1 : 0], n); }
/* 把当前复原台从起点摆到“复原到现场”的状态 */
async function reproduce(T, c, b) {
  const B = c.benches[b], from = B.scene, to = c.truth[b];
  if (B.sizes && to.props[0].w !== from.props[0].w) { await T.page.click(`.dock .ctl-row .seg [data-v="${to.props[0].w}"]`); await T.page.waitForTimeout(80); }
  for (const [id, e] of Object.entries(B.edit)) for (const ax of Object.keys(e)) {
    const o0 = from.lamps.concat(from.props).find(q => q.id === id), o1 = to.lamps.concat(to.props).find(q => q.id === id);
    await moveTo(T, id, ax, o0[ax] || 0, o1[ax] || 0);
  }
}
async function doTest(T, t, c, b) {
  if (t.kind === 'lamp-move') await moveTo(T, t.id, 'x', 0, t.delta);
  if (t.kind === 'cover') await T.k('cover-' + t.id);
  if (t.kind === 'prop-depth') { const d0 = c.truth[b].props.find(p => p.id === t.id).d; await moveTo(T, t.id, 'd', d0, t.to); }
}
async function benchTab(T, b) { await T.page.click(`.bench-tabs [data-v="${b}"]`); await T.page.waitForTimeout(250); }
async function pick(T, ids) { for (const id of ids) await T.page.click(`[data-card="${id}"]`); }
async function clearPick(T) { const ids = await T.page.$$eval('[data-k="pick-cards"] .ecard.sel', e => e.map(x => x.getAttribute('data-card'))); for (const id of ids) await T.page.click(`[data-card="${id}"]`); }
async function choose(T, c, v, id) { const cur = (await cs(T, c.id, v)).choice; if (cur !== id) await T.k('choice-' + id); }
async function unchoose(T, c, v) { const cur = (await cs(T, c.id, v)).choice; if (cur) await T.k('choice-' + cur); }
async function fb(T) { const t = await T.page.$$eval('.case-col .say', e => e.map(x => x.innerText)); return t.join(' | '); }

async function solveCase(T, c, v, opt = {}) {
  const P = T.page, V = c.versions[v], benches = Object.keys(c.benches), ans = V.answer, wrong = benches.find(b => b !== ans);
  const name = `${c.id}/${v}`;
  await T.k('start'); await T.k('hyp-' + wrong); await T.k('to-probe'); await P.waitForTimeout(300);
  T.check(name + ' 进入取证时第二段记录未出现', !(await cs(T, c.id, v)).reveal);
  if (opt.early) {   // 没复原完就去核对
    await T.k('to-check'); await choose(T, c, v, ans); await T.k('submit');
    T.check(name + ' 未拿到第二段记录不能结案', (await fb(T)).includes('第二段记录') && !(await cs(T, c.id, v)).closed);
    await unchoose(T, c, v); await T.k('back-probe'); await P.waitForTimeout(300);
  }
  for (const b of benches) {
    await benchTab(T, b); await reproduce(T, c, b);
    T.check(`${name} 复原台${c.benches[b].short}复原出现场`, (await cs(T, c.id, v)).reproduced[b]);
    await T.k('photo');
    if (opt.wrongMove && b === benches[0] && V.test.kind === 'lamp-move') {   // 先故意挪 2 格记一张
      await moveTo(T, V.test.id, 'x', 0, V.test.delta * 2); await T.k('photo'); await moveTo(T, V.test.id, 'x', V.test.delta * 2, 0); await T.k('photo');
    }
    await doTest(T, V.test, c, b); await T.k('photo');
    if (opt.shots && b === benches[0]) await opt.shots('取证-' + c.id + '-' + v);
  }
  const S = await cs(T, c.id, v);
  T.check(name + ' 两台都复原后出现第二段记录', S.reveal);
  const last = b => [...S.photos].reverse().find(p => p.bench === b && p.before);
  const firstPhoto = S.photos.find(p => !p.before);
  await T.k('to-check'); await P.waitForTimeout(150);
  if (opt.errors) {
    await T.k('submit'); T.check(name + ' 没选说法时提示先选', (await fb(T)).includes('先选'));
    await choose(T, c, v, ans); await pick(T, [firstPhoto.id]); await T.k('submit');
    T.check(name + ' 只交照片：两个说法都做得到', (await fb(T)).includes('两个说法都做得到'));
    await clearPick(T); await pick(T, [last(ans).id]); await T.k('submit');
    T.check(name + ' 证据不全：提示还缺另一台', (await fb(T)).includes('还缺复原台'));
    await clearPick(T);
    if (opt.wrongMove) { const S2 = await cs(T, c.id, v); const w = S2.photos.find(p => p.before && p.changes.length === 1 && Math.abs(p.changes[0].delta || 0) === 2); await pick(T, [w.id]); await T.k('submit'); T.check(name + ' 灯挪错格数：记录里灯只走了一格', (await fb(T)).includes('只走了一格')); await clearPick(T); }
    if (opt.wrongMove) { const S2 = await cs(T, c.id, v); const back = S2.photos.find(p => p.before && p.changes.length === 1 && p.changes[0].delta === -2 * V.test.delta); await pick(T, [back.id]); await T.k('submit'); T.check(name + ' 起点没对齐现场时说明哪里没对齐', (await fb(T)).includes('没对齐'), await fb(T)); await clearPick(T); }
    await choose(T, c, v, wrong); await pick(T, benches.map(b => last(b).id)); await T.k('submit');
    T.check(name + ' 选错说法：给出两台与记录的对照', (await fb(T)).includes('哪一个和记录一样') && !(await cs(T, c.id, v)).closed);
    await clearPick(T);
  }
  await choose(T, c, v, ans); await pick(T, benches.map(b => last(b).id)); await T.k('submit');
  const ok = (await cs(T, c.id, v)).closed && await P.$('[data-k="closing"]') !== null;
  T.check(name + ' 结案', ok, await fb(T));
  if (opt.shots) await opt.shots('结案-' + c.id + '-' + v);
}

async function fullRun(w, h, tag, touch) {
  const T = await open(FILE, { w, h, touch, reduce: true }), P = T.page;
  const shots = SHOTS ? async n => T.shot(path.join(SHOTS, tag), n) : null;
  await P.waitForTimeout(500);
  T.check('3D 画面创建成功', await P.$('.stage3d canvas.gl') !== null && await P.$('.nogl') === null);
  T.check('首屏出现提问', (await P.innerText('.hero')).includes('一模一样'));
  if (shots) await shots('01-首屏');
  await T.k('home-move'); T.check('首屏：挪近摆法灯右挪 1 格，影子跑 3 格', (await P.innerText('[data-k="home-badge"]')).replace(/\s/g, '').includes('跑了3格'));
  await P.click('.home-seg .seg [data-v="big"]'); await P.waitForTimeout(150);
  T.check('首屏：换大兔摆法只跑 1 格', (await P.innerText('[data-k="home-badge"]')).replace(/\s/g, '').includes('跑了1格'));
  if (shots) await shots('02-首屏对比');
  await T.k('go-cases'); T.check('案卷列出 5 个案件', (await P.$$('.casefile')).length === 5);
  await T.page.click('[data-k="open-K1-retest"]', { force: true }); await T.page.waitForTimeout(100); T.check('主案未结时复验锁住', (await P.$('.case-screen')) === null);
  if (shots) await shots('03-案卷');
  let first = true;
  for (const c of DATA.cases) {
    if (!first) { await P.waitForTimeout(100); }
    await T.k('open-' + c.id); if (first && shots) await shots('04-现场');
    await solveCase(T, c, 'main', { errors: first || c.id === 'K3', wrongMove: first, early: first, shots: first ? shots : null });
    await T.k('to-retest');
    T.check(c.id + ' 复验是独立的新调查', (await cs(T, c.id, 'retest')).photos.length === 0 && (await P.innerText('.story')).includes('复验'));
    await solveCase(T, c, 'retest', { errors: c.id === 'K2' });
    T.check(c.id + ' 主案记录不受复验影响', (await cs(T, c.id, 'main')).closed);
    if (DATA.cases[DATA.cases.length - 1] !== c) { await T.k('next-case'); await T.back(); } else await T.k('to-cases');
    first = false;
  }
  const S = await st(T);
  T.check('10 个版本全部结案', DATA.cases.every(c => S.cases[c.id].main.closed && S.cases[c.id].retest.closed));
  await T.back(); await T.k('go-progress'); T.check('结案记录 10/10', (await P.innerText('.prog-list h2')).includes('10 / 10')); if (shots) await shots('05-结案记录'); await T.back();
  await T.k('go-parent'); T.check('家长页列出 10 份结案', (await P.$$('.prog-list .card h3')).length === 10); if (shots) await shots('06-家长页'); await T.back();
  // 重开一个案子只清这个版本
  await T.k('go-cases'); await T.k('open-K2'); await P.click('[data-step="scene"]'); await P.waitForTimeout(150); await T.k('restart-case'); await T.modal('重开');
  const S2 = await st(T); T.check('重开主案只清主案，复验保留', !S2.cases.K2.main.closed && S2.cases.K2.main.photos.length === 0 && S2.cases.K2.retest.closed);
  T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.slice(0, 3).join(' | '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.slice(0, 3).join(' | '));
  const r = { run: tag, checks: T.log.checks }; await T.close(); return r;
}

async function special() {
  const out = [];
  { // 拖动 + 键盘 + 刷新续查（笔记本，鼠标）
    const T = await open(FILE, { w: 1366, h: 768, reduce: true }), P = T.page; await P.waitForTimeout(500);
    const c = DATA.cases[0];
    await T.k('go-cases'); await T.k('open-K1'); await T.k('start'); await T.k('to-probe'); await P.waitForTimeout(400);
    const a = await P.evaluate(() => window.__STAGE.project('P')), b = await P.evaluate(() => window.__STAGE.project('C'));
    await mouseDrag(P, a.x, a.y, a.x + (b.x - a.x) * .95, a.y + (b.y - a.y) * .95, 14);
    const d = (await P.evaluate(() => window.__STAGE.scene)).props[0].d;
    T.check('鼠标拖动复原台上的小兔', d < 6, d);
    await P.focus('.stage3d'); for (let i = 0; i < 12; i++) await P.keyboard.press('ArrowDown');
    T.check('键盘方向键把小兔挪到最近（离灯 3）', (await P.evaluate(() => window.__STAGE.scene)).props[0].d === 3);
    T.check('复原台甲复原后自动标记', (await cs(T, 'K1', 'main')).reproduced.near);
    await T.k('photo'); await P.focus('.stage3d'); await P.keyboard.press('ArrowUp');
    T.check('记下的卡片不随后来的操作改变', (await cs(T, 'K1', 'main')).photos[0].after.props[0].d === 3 && (await P.evaluate(() => window.__STAGE.scene)).props[0].d === 3.5);
    await P.keyboard.press('ArrowDown');
    await P.reload(); await P.waitForTimeout(700);
    T.check('刷新后首页出现“继续上次”', await P.$('[data-k="continue"]') !== null);
    await T.k('continue'); await P.waitForTimeout(500);
    T.check('刷新续查：回到取证，复原台状态保留', (await P.evaluate(() => window.__STAGE && window.__STAGE.scene.props[0].d)) === 3);
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'drag+keyboard+reload', checks: T.log.checks }); await T.close();
  }
  { // 手机触摸拖动 + 横屏 + 禁用存档
    const T = await open(FILE, { w: 844, h: 390, touch: true, init: NO_STORAGE, reduce: true }), P = T.page; await P.waitForTimeout(800);
    await T.k('go-cases'); await T.k('open-K3'); await T.k('start'); await T.k('to-probe'); await P.waitForTimeout(400);
    const a = await P.evaluate(() => window.__STAGE.project('C'));
    await touchDrag(P, a.x, a.y, a.x + 60, a.y, 12);
    T.check('横屏触摸拖动灯', (await P.evaluate(() => window.__STAGE.scene)).lamps[0].x > 0);
    const sb = await P.locator('.stage3d').boundingBox(), db = await P.locator('.dock').boundingBox();
    T.check('横屏：舞台和操作区并排', db.x >= sb.x + sb.width - 2);
    await T.back(); await T.back(); await T.k('settings');
    T.check('禁用存档时可玩并说明', (await P.innerText('[data-k="storage-state"]')).includes('不能存档'));
    if (SHOTS) await T.shot(path.join(SHOTS, 'phone-landscape'), '01-横屏取证');
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'landscape+no-storage', checks: T.log.checks }); await T.close();
  }
  { // 出题：家人还原（等效解按结果判）
    const T = await open(FILE, { w: 390, h: 844, touch: true, reduce: true }), P = T.page; await P.waitForTimeout(500);
    await T.k('go-puzzle'); await sel(T, 'C'); await T.k('right', 2); await sel(T, 'P'); await T.k('closer', 4);
    await T.k('freeze-target'); await T.k('start-solve');
    await sel(T, 'C'); await T.k('right', 2); await sel(T, 'P'); await T.k('closer', 4); await T.k('check-puzzle');
    T.check('出题：家人还原成功', (await P.$$eval('.say', e => e.map(x => x.innerText).join())).includes('完全重合'));
    out.push({ run: 'puzzle', checks: T.log.checks }); await T.close();
  }
  { // 完整动画（浮尘、呼吸光）下走一案
    const T = await open(FILE, { w: 768, h: 1024, touch: true }), P = T.page; await P.waitForTimeout(800);
    await T.k('go-cases'); await T.k('open-K1'); await solveCase(T, DATA.cases[0], 'main', {});
    T.check('完整动画下没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'tablet-full-motion', checks: T.log.checks }); await T.close();
  }
  return out;
}

(async () => {
  const t0 = Date.now(), results = [], only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  for (const [w, h, tag, touch] of SIZES) { if (only && only !== tag) continue; console.log('▶', tag); const t1 = Date.now(); results.push(await fullRun(w, h, tag, touch)); console.log('  ', ((Date.now() - t1) / 1000).toFixed(0) + ' 秒', results[results.length - 1].checks.filter(c => !c.ok).length + ' 项失败'); }
  if (!only || only === 'special') { console.log('▶ 专项'); results.push(...await special()); }
  const s = summarize(results);
  console.log(`\n通过 ${s.pass} / ${s.pass + s.fail}（${((Date.now() - t0) / 1000).toFixed(0)} 秒）`); s.fails.forEach(f => console.log('  ✗', f));
  fs.writeFileSync(path.join(__dirname, only ? `results-${only}.json` : 'results.json'), JSON.stringify({ date: new Date().toISOString(), renderer: 'Chromium + SwiftShader（软件 WebGL）', ...s, results }, null, 1));
  process.exit(s.fail ? 1 : 0);
})();
