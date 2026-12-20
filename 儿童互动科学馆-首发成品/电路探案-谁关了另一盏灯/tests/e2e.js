/* 电路探案《谁关了另一盏灯》端到端测试：node tests/e2e.js [--shots] [--only=phone|tablet|laptop|desktop|special]
   每种尺寸：4 个案件的主案和复验全部只用界面完成。
   swap：一次只换一件、自动还原、核对、正式换件并拨开关检查、结案回放。
   darkbox：暗盒单步测试、复原台对照（含总控选边）、核对、按委托改接线修好（B5）。
   纠错：未选说法、单条记录两种接法都能解释、未选总控边、复原台没重现、换错件、没试过的部件。 */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/谁关了另一盏灯.html');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);
const cs = (T, id, v) => T.page.evaluate(([i, x]) => window.__APP.store.data.cases[i][x], [id, v]);
const circ = T => T.state(() => window.__STAGE.circuit);
async function fb(T) { return (await T.page.$$eval('.case-col .say', e => e.map(x => x.innerText))).join(' | '); }
async function choose(T, c, v, id) { const cur = (await cs(T, c.id, v)).choice; if (cur !== id) await T.k('choice-' + id); }
async function pickAll(T, ids) { for (const id of ids) await T.page.click(`[data-rec="${id}"]`); }
async function clearPick(T) { const ids = await T.page.$$eval('[data-k="pick-recs"] .recrow.sel', e => e.map(x => x.getAttribute('data-rec'))); for (const id of ids) await T.page.click(`[data-rec="${id}"]`); }
async function panel(T) { const d = T.page.locator('.wirepanel'); if (await d.count() && !(await d.first().evaluate(e => e.open))) { await T.page.click('.wirepanel summary'); await T.page.waitForTimeout(60); } }
async function wire(T, a, b) { await panel(T); await T.page.selectOption('[data-k="wire-from"]', a); await T.page.selectOption('[data-k="wire-to"]', b); await T.k('wire-add'); }
async function unwire(T, a, b) { const c = await circ(T); const w = c.wires.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); await panel(T); await T.k('unwire-' + w.id); }
const actKey = a => (a[0] === 'open' ? 'sw-' : 'lamp-') + a[1];
const REPAIR = {
  left: { rm: [['B.+', 'SL.a'], ['SL.b', 'J1.p'], ['J1.p', 'LL.a']], add: [['B.+', 'J1.p'], ['J1.p', 'SL.a'], ['SL.b', 'LL.a']] },
  right: { rm: [['B.+', 'SR.a'], ['SR.b', 'J1.p'], ['J1.p', 'LR.a']], add: [['B.+', 'J1.p'], ['J1.p', 'SR.a'], ['SR.b', 'LR.a']] }
};

async function solveSwap(T, c, v, opt) {
  const P = T.page, V = c.versions[v], name = `${c.id}/${v}`;
  await T.k('start'); await T.k('hyp-La'); await T.k('to-probe'); await P.waitForTimeout(250);
  await T.k('swap-' + c.given);
  if (opt.errors) {
    await T.k('to-check'); await T.k('submit'); T.check(name + ' 没选部件时提示先选', (await fb(T)).includes('先选'));
    await choose(T, c, v, 'B'); await pickAll(T, (await cs(T, c.id, v)).recs.map(r => r.id)); await T.k('submit');
    T.check(name + ' 只换过灯泡就下结论：提示还有部件没试过', (await fb(T)).includes('还没试过'), await fb(T));
    await clearPick(T); await T.k('back-probe'); await P.waitForTimeout(250);
  }
  for (const pt of c.parts) if (pt !== c.given) await T.k('swap-' + pt);
  const S = await cs(T, c.id, v);
  T.check(name + ' 每次只换一件，三条记录各换一件', S.recs.length === 3 && new Set(S.recs.map(r => r.part)).size === 3);
  T.check(name + ' 只有换坏件那次灯亮', S.recs.every(r => r.lit === (r.part === V.faulty)));
  if (opt.shots) await opt.shots('换件-' + v);
  await T.k('to-check');
  const on = S.recs.find(r => r.lit), off = S.recs.find(r => !r.lit);
  if (opt.errors) { const wrong = c.parts.find(x => x !== V.faulty); await choose(T, c, v, wrong); await pickAll(T, [on.id, off.id]); await T.k('submit'); T.check(name + ' 选错部件：用记录指出问题在哪', (await fb(T)).includes('说明问题在'), await fb(T)); await clearPick(T); }
  await choose(T, c, v, V.faulty); await pickAll(T, [on.id, off.id]); await T.k('submit');
  T.check(name + ' 核对通过，进入修好', (await cs(T, c.id, v)).step === 4);
  await T.k('sw-S'); T.check(name + ' 没换件前拨开关不算修好', !(await cs(T, c.id, v)).fixed);
  await T.k('install'); await T.k('sw-S'); await T.k('sw-S');
  T.check(name + ' 换上备用件并拨开关检查：修好', (await cs(T, c.id, v)).fixed);
  await T.k('close-case'); T.check(name + ' 结案', (await cs(T, c.id, v)).closed && await P.$('[data-k="closing"]') !== null);
  await T.k('replay'); await P.waitForTimeout(400); T.check(name + ' 结案回放真的复现（旧件放回去灯灭）', (await P.innerText('[data-k="replay-cap"]')).length > 0);
  if (opt.shots) await opt.shots('结案-' + c.id + '-' + v);
}
async function solveBox(T, c, v, opt) {
  const P = T.page, V = c.versions[v], name = `${c.id}/${v}`;
  await T.k('start'); await T.k('hyp-' + V.order[0]); await T.k('to-probe'); await P.waitForTimeout(250);
  for (const a of c.acts) { await T.k(actKey(a)); await T.k('box-reset'); }
  const S = await cs(T, c.id, v);
  T.check(name + ' 暗盒上每个单步测试各记一条', S.recs.length === c.acts.length);
  if (opt.shots) await opt.shots('暗盒-' + v);
  if (opt.errors) {   // 只交一条“一起灭/与现场同类”的记录
    await T.k('to-bench'); await T.k('to-check'); await T.k('submit'); T.check(name + ' 没选接法时提示先选', (await fb(T)).includes('先选'));
    const first = S.recs[0]; const alt = c.candidates.find(x => x.id !== V.truth && !x.sides);
    await choose(T, c, v, V.truth); if (c.candidates.find(x => x.id === V.truth).sides) { await T.k('submit'); T.check(name + ' 总控接法没选边时提示', (await fb(T)).includes('总开关在哪边')); await P.click(`.case-col .seg [data-v="${V.side}"]`); await P.waitForTimeout(80); }
    await pickAll(T, [first.id]); await T.k('submit');
    T.check(name + ' 单条记录还有别的接法能解释：给出提示', (await fb(T)).includes('也做得出来'), await fb(T));
    await clearPick(T); await pickAll(T, S.recs.map(r => r.id)); await T.k('submit');
    T.check(name + ' 复原台上还没重现：提示去复原台', (await fb(T)).includes('复原台'), await fb(T));
    await clearPick(T); await P.click('[data-step="s3"]'); await P.waitForTimeout(250);
  } else { await T.k('to-bench'); await P.waitForTimeout(250); }
  await P.click(`.bench-tabs [data-v="${V.truth}"]`); await P.waitForTimeout(250);
  if (V.side) { await P.click(`.dock .ctl-row .seg [data-v="${V.side}"]`); await P.waitForTimeout(150); }
  for (const a of c.acts) { await T.k(actKey(a)); await T.k('bench-reset'); }
  if (opt.shots) await opt.shots('复原台-' + v);
  await T.k('to-check');
  await choose(T, c, v, V.truth); if (V.side) { await P.click(`.case-col .seg [data-v="${V.side}"]`); await P.waitForTimeout(80); }
  await pickAll(T, S.recs.map(r => r.id)); await T.k('submit');
  if (c.repair) {
    T.check(name + ' 核对通过，进入按委托修好', (await cs(T, c.id, v)).step === 5, await fb(T));
    T.check(name + ' 修好前不能结案', await P.$('[data-k="close-case"][disabled]') !== null);
    const R = REPAIR[V.side]; for (const [a, b] of R.rm) await unwire(T, a, b); for (const [a, b] of R.add) await wire(T, a, b);
    await T.k('sw-SL'); await T.k('sw-SL'); await T.k('sw-SR');
    if (opt.shots) await opt.shots('修好-' + v);
    await T.k('close-case');
  }
  T.check(name + ' 结案', (await cs(T, c.id, v)).closed && await P.$('[data-k="closing"]') !== null, await fb(T));
  if (opt.shots) await opt.shots('结案-' + c.id + '-' + v);
}
async function fullRun(w, h, tag, touch) {
  const T = await open(FILE, { w, h, touch, reduce: true }), P = T.page;
  const shots = SHOTS ? async n => T.shot(path.join(SHOTS, tag), n) : null;
  await P.waitForTimeout(500);
  T.check('3D 暗盒创建成功', await P.$('.stage3d canvas.gl') !== null && await P.$('.nogl') === null);
  T.check('首屏提问', (await P.innerText('.hero')).includes('一起灭'));
  await T.k('home-sl'); T.check('首屏：只断开左开关两盏全灭', (await P.innerText('[data-k="home-badge"]')).replace(/\s/g, '').includes('左灯灭、右灯灭'));
  await T.k('home-reset'); await T.k('home-sr'); T.check('首屏：只断开右开关左灯还亮', (await P.innerText('[data-k="home-badge"]')).replace(/\s/g, '').includes('左灯亮'));
  if (shots) await shots('01-首屏');
  await T.k('go-cases'); T.check('案卷 4 个案件', (await P.$$('.casefile')).length === 4); if (shots) await shots('02-案卷');
  for (const c of DATA.cases) {
    await T.k('open-' + c.id); if (shots && c.id === 'K2') await shots('03-现场');
    const run = c.type === 'swap' ? solveSwap : solveBox;
    await run(T, c, 'main', { errors: c.id === 'K1' || c.id === 'K2', shots: c.id === 'K2' || c.id === 'K1' ? shots : null });
    await T.k('to-retest'); T.check(c.id + ' 复验是独立的新调查', (await cs(T, c.id, 'retest')).recs.length === 0);
    await run(T, c, 'retest', { errors: c.id === 'K3', shots: null });
    T.check(c.id + ' 主案记录不受复验影响', (await cs(T, c.id, 'main')).closed);
    if (DATA.cases[DATA.cases.length - 1] !== c) { await T.k('next-case'); await T.back(); } else await T.k('to-cases');
  }
  const S = await st(T); T.check('8 个版本全部结案', DATA.cases.every(c => S.cases[c.id].main.closed && S.cases[c.id].retest.closed));
  await T.back(); await T.k('go-progress'); T.check('结案记录 8/8', (await P.innerText('.prog-list h2')).includes('8 / 8')); if (shots) await shots('04-结案记录'); await T.back();
  await T.k('go-parent'); T.check('家长页 8 份结案', (await P.$$('.prog-list .card h3')).length === 8); if (shots) await shots('05-家长页'); await T.back();
  T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.slice(0, 3).join(' | '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.slice(0, 3).join(' | '));
  const r = { run: tag, checks: T.log.checks }; await T.close(); return r;
}
async function special() {
  const out = [];
  { // 鼠标点 3D 暗盒上的开关、刷新续查、键盘
    const T = await open(FILE, { w: 1366, h: 768, reduce: true }), P = T.page; await P.waitForTimeout(500);
    await T.k('go-cases'); await T.k('open-K2'); await T.k('start'); await T.k('to-probe'); await P.waitForTimeout(400);
    const s = await P.evaluate(() => window.__STAGE.projectDev('SL', .7)); await P.mouse.click(s.x, s.y); await P.waitForTimeout(200);
    T.check('点 3D 暗盒上的左开关做测试并自动记下', (await cs(T, 'K2', 'main')).recs.length === 1);
    await T.k('sw-SR'); T.check('一次改两处时不记、提示先恢复', (await cs(T, 'K2', 'main')).recs.length === 1 && (await T.say()).includes('不止一处'));
    await P.reload(); await P.waitForTimeout(700); await T.k('continue'); await P.waitForTimeout(500);
    T.check('刷新续查：回到暗盒测试，记录还在', (await cs(T, 'K2', 'main')).recs.length === 1 && await P.$('[data-k="box-reset"]') !== null);
    let tab = 0; for (let i = 0; i < 40 && !tab; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-k') === 'box-reset')) tab = 1; }
    T.check('键盘 Tab 能走到“恢复起点”', tab === 1); await P.keyboard.press('Enter'); await P.waitForTimeout(100);
    T.check('键盘 Enter 恢复起点', (await circ(T)).devices.filter(d => d.type === 'switch').every(d => d.closed));
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'mouse+reload+keyboard', checks: T.log.checks }); await T.close();
  }
  { // 手机触摸点灯（K4 拧灯）+ 横屏 + 禁用存档
    const T = await open(FILE, { w: 844, h: 390, touch: true, init: NO_STORAGE, reduce: true }), P = T.page; await P.waitForTimeout(700);
    await T.k('go-cases'); await T.k('open-K4'); await T.k('start'); await T.k('to-probe'); await P.waitForTimeout(400);
    const l = await P.evaluate(() => window.__STAGE.projectDev('LL', 1.4)); await touchDrag(P, l.x, l.y, l.x, l.y, 1);
    T.check('横屏触摸点 3D 灯泡拧下并记下', (await cs(T, 'K4', 'main')).recs.length === 1);
    const sb = await P.locator('.stage3d').boundingBox(), db = await P.locator('.dock').boundingBox();
    T.check('横屏：舞台和操作区并排', db.x >= sb.x + sb.width - 2);
    if (SHOTS) await T.shot(path.join(SHOTS, 'phone-landscape'), '01-横屏暗盒');
    await T.back(); await T.back(); await T.k('settings'); T.check('禁用存档时说明', (await P.innerText('[data-k="storage-state"]')).includes('不能存档'));
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'landscape+touch+no-storage', checks: T.log.checks }); await T.close();
  }
  { // 出题
    const T = await open(FILE, { w: 390, h: 844, touch: true, reduce: true }), P = T.page; await P.waitForTimeout(500);
    await T.k('go-puzzle'); await T.k('record'); await T.k('sw-SL'); await T.k('record'); await T.k('freeze-target'); await T.k('start-solve');
    for (const [a, b] of [['B.+', 'SL.a'], ['SL.b', 'J1.p'], ['J1.p', 'LL.a'], ['J1.p', 'SR.a'], ['SR.b', 'LR.a'], ['LL.b', 'J2.p'], ['LR.b', 'J2.p'], ['J2.p', 'B.-']]) await wire(T, a, b);
    await T.k('check-puzzle'); T.check('出题：家人接出符合两条记录的接法即通过', (await T.say()).includes('都对得上'));
    out.push({ run: 'puzzle', checks: T.log.checks }); await T.close();
  }
  { // 完整动画下走一案
    const T = await open(FILE, { w: 768, h: 1024, touch: true }), P = T.page; await P.waitForTimeout(800);
    await T.k('go-cases'); await T.k('open-K3'); await solveBox(T, DATA.cases[2], 'main', {});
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
