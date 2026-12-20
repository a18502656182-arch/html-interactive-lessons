/* 电路实验《点亮小灯泡》端到端测试：node tests/e2e.js [--shots] [--only=phone|tablet|laptop|desktop|special]
   每种尺寸：首页拨开关、8 个挑战全部通过界面完成（接线、拆线、拨开关、拧灯、换材料、分组）；纠错与危险接法拒绝；
   自由实验台、出题与等效解、我的发现、家长页、刷新续玩、清档。
   专项：3D 拖线（鼠标/触摸）、先点后点接线、点开关/点灯、选中导线后 Delete、键盘、禁用存档、横屏、完整动画、零外部请求。 */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/点亮小灯泡.html');
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);
const circ = T => T.state(() => window.__STAGE.circuit);
const lit = T => T.state(() => window.__STAGE.result().lit);
async function panel(T) { const d = T.page.locator('.wirepanel'); if (await d.count() && !(await d.first().evaluate(e => e.open))) { await T.page.click('.wirepanel summary'); await T.page.waitForTimeout(60); } }
async function wire(T, a, b) { await panel(T); await T.page.selectOption('[data-k="wire-from"]', a); await T.page.selectOption('[data-k="wire-to"]', b); await T.k('wire-add'); }
async function unwire(T, a, b) { const c = await circ(T); const w = c.wires.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); await panel(T); await T.k('unwire-' + w.id); }
async function enter(T, guess) { await T.page.waitForSelector('.modal', { timeout: 4000 }); await T.modal(guess || '先不猜'); }
async function done(T, name, next) {
  await T.k('verify'); const m = await T.page.$('.modal'); const txt = m ? await m.innerText() : '';
  T.check(name + ' 验证通过', txt.includes('挑战完成'), (await T.say()).slice(0, 90));
  if (m) { if (next) await T.modal(next); else { await T.page.keyboard.press('Escape'); await T.page.waitForTimeout(150); } }
}
async function fullRun(w, h, tag, touch) {
  const T = await open(FILE, { w, h, touch, reduce: true }), P = T.page;
  const shot = async n => { if (SHOTS) await T.shot(path.join(SHOTS, tag), n); };
  await P.waitForTimeout(500);
  T.check('3D 实验板创建成功', await P.$('.stage3d canvas.gl') !== null && await P.$('.nogl') === null);
  T.check('首屏提问', (await P.innerText('.hero')).includes('只关左灯'));
  await shot('01-首屏');
  await T.k('home-sl'); T.check('首屏：只关左开关，两盏一起灭', (await P.innerText('[data-k="home-badge"]')).includes('两盏一起灭'));
  await T.k('home-sl'); await shot('02-首屏拨开关');
  await T.k('go-play'); T.check('挑战地图 8 关 + 自由台', (await P.$$('.path .lv')).length === 9); await shot('03-挑战地图');
  // c1
  await T.k('open-c1'); await enter(T, '灯的另一头还没接回电池');
  T.check('c1 记录猜测', (await st(T)).ch.c1.guess === 'oneEnd');
  await wire(T, 'B.+', 'B.-'); T.check('c1 正负极直连被拒绝并说明危险', (await T.say()).includes('危险') && (await circ(T)).wires.length === 2);
  await T.k('verify'); T.check('c1 未完成时说明差哪一步', (await T.say()).includes('还差这一步'));
  await wire(T, 'La.b', 'B.-'); T.check('c1 接回负极后灯亮', (await lit(T)).La);
  await unwire(T, 'La.b', 'B.-'); T.check('c1 用拔线熄灯时提示要用开关', (await T.say()).includes('拔线也能'));
  await wire(T, 'La.b', 'B.-'); await T.k('sw-S'); await shot('04-c1-开关断开'); await T.k('sw-S');
  await done(T, 'c1', '下一关');
  // c2
  await enter(T); await wire(T, 'La.b', 'B.-'); await T.k('sw-S1'); await T.k('sw-S2'); await T.k('sw-S1');
  T.check('c2 真值表四行都试到', (await P.$$('[data-k="table"] .tr.ok')).length === 4); await shot('05-c2-真值表');
  await done(T, 'c2', '下一关');
  // c3
  await enter(T); for (const m of ['copper', 'foil', 'plastic', 'rubber']) await T.k('mat-' + m);
  T.check('c3 放橡胶片灯不亮', !(await lit(T)).La);
  for (const [m, g] of [['copper', 'on'], ['foil', 'on'], ['plastic', 'on'], ['rubber', 'off']]) await P.click(`[data-k="grp-${m}"] [data-v="${g}"]`);
  await T.k('verify'); T.check('c3 分错组时给出真实记录', (await T.say()).includes('放错组'));
  await P.click('[data-k="grp-plastic"] [data-v="off"]'); await shot('06-c3-材料分组'); await T.k('mat-metal'); await done(T, 'c3', '下一关');
  // c4
  await enter(T, '不一定，可能还有别的断处'); await T.k('sw-S'); T.check('c4 只合上开关还不亮', !(await lit(T)).La);
  await T.k('trace'); T.check('c4 查一查指出断点', (await T.say()).includes('就断了'));
  await wire(T, 'J.p', 'B.-'); await shot('07-c4-找到断点'); await done(T, 'c4', '下一关');
  // c5
  await enter(T); await wire(T, 'LL.b', 'LR.a'); await wire(T, 'LR.b', 'B.-');
  T.check('c5 两盏都亮', (await lit(T)).LL && (await lit(T)).LR);
  await T.k('lamp-LL'); T.check('c5 拧下左灯，右灯也灭', !(await lit(T)).LR); await shot('08-c5-拧下一盏');
  await T.k('lamp-LL'); await done(T, 'c5', '下一关');
  // c6：共用一条路 → 两条路
  await enter(T); await T.k('sw-SL'); T.check('c6 原接法只关左开关两盏都灭', !(await lit(T)).LR); await T.k('sw-SL');
  for (const [a, b] of [['LL.b', 'LR.b'], ['LR.a', 'SR.b'], ['SR.a', 'B.-'], ['B.+', 'SL.a']]) await unwire(T, a, b);
  for (const [a, b] of [['B.+', 'J1.p'], ['J1.p', 'SL.a'], ['J1.p', 'SR.a'], ['SR.b', 'LR.a'], ['LL.b', 'J2.p'], ['LR.b', 'J2.p'], ['J2.p', 'B.-']]) await wire(T, a, b);
  await T.k('sw-SL'); T.check('c6 只亮一边时提示换给另一边', (await T.say()).includes('换给另一边'));
  await T.k('sw-SL'); await T.k('sw-SR'); await shot('09-c6-两条路'); await done(T, 'c6', '下一关');
  // c7：两条路 → 左总控
  await enter(T, '分成两路之前'); await T.k('sw-SL'); await T.k('verify'); T.check('c7 原接法不符合时指出哪一行不对', (await T.say()).includes('目标要'));
  await T.k('sw-SL');
  for (const [a, b] of [['B.+', 'J1.p'], ['J1.p', 'SL.a'], ['SL.b', 'LL.a']]) await unwire(T, a, b);
  for (const [a, b] of [['B.+', 'SL.a'], ['SL.b', 'J1.p'], ['J1.p', 'LL.a']]) await wire(T, a, b);
  await T.k('sw-SR'); await T.k('sw-SL'); await T.k('sw-SR'); await shot('10-c7-总开关'); await done(T, 'c7', '下一关');
  // c8
  await enter(T); await wire(T, 'J1.p', 'S2.a'); await wire(T, 'S2.b', 'J2.p'); await T.k('sw-S1'); await T.k('sw-S2'); await T.k('sw-S1');
  await done(T, 'c8', '回到挑战地图');
  T.check('8 关全部完成', D8(await st(T)));
  // 自由台
  await T.k('open-lab'); await P.click('.dock .seg [data-v="parallel"]'); await P.waitForTimeout(150);
  T.check('自由台切到两灯两条路', (await circ(T)).wires.length === 8);
  await T.k('freeze'); await T.k('sw-SL'); T.check('定格后出现对比', (await P.innerText('[data-k="compare"]')).includes('刚才'));
  await T.k('peek'); T.check('看刚才显示提示', (await P.innerText('.hud3d')).includes('刚才')); await T.k('peek');
  await T.k('undo'); T.check('撤销', (await circ(T)).devices.find(d => d.id === 'SL').closed);
  await P.click('.dock .seg [data-v="single"]'); await P.selectOption('[data-k="material"]', 'rubber'); T.check('自由台换材料', !(await lit(T)).La);
  await T.k('trace'); T.check('自由台查一查', (await T.say()).includes('缺口'));
  await shot('11-自由实验台'); await T.back();
  // 出题
  await T.back(); await T.k('go-puzzle'); await T.k('record'); await T.k('sw-SL'); await T.k('record'); await T.k('freeze-target'); await T.k('start-solve');
  await T.k('check-puzzle'); T.check('出题：空板核对给出差距', (await T.say()).includes('记录里是'));
  for (const [a, b] of [['B.+', 'SL.a'], ['SL.b', 'LL.a'], ['LL.b', 'LR.b'], ['LR.a', 'SR.b'], ['SR.a', 'B.-']]) await wire(T, a, b);
  await T.k('check-puzzle'); T.check('出题：家人接出等效接法即通过', (await T.say()).includes('都对得上')); await shot('12-出题'); await T.back();
  await T.k('go-progress'); T.check('我的发现 8/8', (await P.innerText('.prog-list h2')).includes('8 / 8')); await T.back();
  await T.k('go-parent'); T.check('家长页 8 条', (await P.$$('.prog-list .card h3')).length === 8); await shot('13-家长页'); await T.back();
  await P.reload(); await P.waitForTimeout(600); T.check('刷新后存档保留', D8(await st(T))); T.check('刷新后有继续上次', await P.$('[data-k="continue"]') !== null);
  await T.k('settings'); await T.k('wipe'); await T.modal('继续'); await T.modal('确定清除'); T.check('清档', Object.keys((await st(T)).ch).length === 0);
  T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.slice(0, 3).join(' | '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.slice(0, 3).join(' | '));
  const r = { run: tag, checks: T.log.checks }; await T.close(); return r;
}
const D8 = S => Object.values(S.ch).filter(c => c.done).length === 8;

async function special() {
  const out = [];
  { // 鼠标拖线、先点后点、点开关、点灯、选线 Delete、键盘 Tab
    const T = await open(FILE, { w: 1366, h: 768, reduce: true }), P = T.page; await P.waitForTimeout(500);
    await T.k('go-play'); await T.k('open-c1'); await enter(T);
    const a = await P.evaluate(() => window.__STAGE.project('La.b')), b = await P.evaluate(() => window.__STAGE.project('B.-'));
    await mouseDrag(P, a.x, a.y, b.x, b.y, 14); T.check('鼠标从灯的接线柱拖到电池负极接上线', (await lit(T)).La);
    const s = await P.evaluate(() => window.__STAGE.projectDev('S', .6)); await P.mouse.click(s.x, s.y); await P.waitForTimeout(150);
    T.check('点 3D 闸刀开关能拨动', !(await circ(T)).devices.find(d => d.id === 'S').closed);
    await P.mouse.click(s.x, s.y); await P.waitForTimeout(150);
    const wv = (await circ(T)).wires.find(x => x.a === 'La.b' || x.b === 'La.b'); const wp = await P.evaluate(id => window.__STAGE.projectWire(id), wv.id);
    await P.mouse.click(wp.x, wp.y); await P.waitForTimeout(150); T.check('点导线能选中', (await P.evaluate(() => window.__STAGE.selectedWire)) === wv.id);
    await P.keyboard.press('Delete'); await P.waitForTimeout(150); T.check('Delete 键拆掉选中的线', !(await circ(T)).wires.find(x => x.id === wv.id));
    const a2 = await P.evaluate(() => window.__STAGE.project('La.b')), b2 = await P.evaluate(() => window.__STAGE.project('B.-'));
    await P.mouse.click(a2.x, a2.y); await P.waitForTimeout(100); T.check('先点一个接线柱：提示再点另一个', (await P.innerText('.hud3d')).includes('再点另一个'));
    await P.mouse.click(b2.x, b2.y); await P.waitForTimeout(150); T.check('再点另一个接线柱接上线', (await lit(T)).La);
    let tab = 0; for (let i = 0; i < 50 && !tab; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-k') === 'sw-S')) tab = i + 1; }
    T.check('键盘 Tab 能走到开关按钮', tab > 0); await P.keyboard.press('Enter'); await P.waitForTimeout(100);
    T.check('键盘 Enter 拨开关', !(await circ(T)).devices.find(d => d.id === 'S').closed);
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'mouse+keyboard', checks: T.log.checks }); await T.close();
  }
  { // 手机触摸：拖线、点灯拧下
    const T = await open(FILE, { w: 390, h: 844, touch: true, reduce: true }), P = T.page; await P.waitForTimeout(500);
    await T.k('go-play'); await T.k('open-c5'); await enter(T);
    await P.evaluate(() => document.querySelector('.stage3d').scrollIntoView());
    const a = await P.evaluate(() => window.__STAGE.project('LL.b')), b = await P.evaluate(() => window.__STAGE.project('LR.a'));
    await touchDrag(P, a.x, a.y, b.x, b.y, 14); T.check('触摸拖线接上', (await circ(T)).wires.length === 3);
    const c = await P.evaluate(() => window.__STAGE.project('LR.b')), d = await P.evaluate(() => window.__STAGE.project('B.-'));
    await touchDrag(P, c.x, c.y, d.x, d.y, 14); T.check('触摸接好后两盏亮', (await lit(T)).LL && (await lit(T)).LR);
    const l = await P.evaluate(() => window.__STAGE.projectDev('LL', 1.4)); await touchDrag(P, l.x, l.y, l.x, l.y, 1);
    T.check('点 3D 灯泡把它拧下', (await circ(T)).devices.find(x => x.id === 'LL').removed);
    if (SHOTS) await T.shot(path.join(SHOTS, 'phone'), '14-触摸拧灯');
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'touch', checks: T.log.checks }); await T.close();
  }
  { // 横屏 + 禁用存档
    const T = await open(FILE, { w: 844, h: 390, touch: true, init: NO_STORAGE, reduce: true }), P = T.page; await P.waitForTimeout(700);
    await T.k('go-play'); await T.k('open-c1'); await enter(T);
    const sb = await P.locator('.stage3d').boundingBox(), db = await P.locator('.dock').boundingBox();
    T.check('横屏：舞台和操作区并排', db.x >= sb.x + sb.width - 2);
    await wire(T, 'La.b', 'B.-'); await T.k('sw-S'); await T.k('sw-S'); await done(T, 'c1(横屏无存档)', null);
    await T.k('settings'); T.check('禁用存档时说明', (await P.innerText('[data-k="storage-state"]')).includes('不能存档'));
    if (SHOTS) await T.shot(path.join(SHOTS, 'phone-landscape'), '01-横屏');
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'landscape+no-storage', checks: T.log.checks }); await T.close();
  }
  { // 完整动画（流动光点、灯丝闪烁）下走一关
    const T = await open(FILE, { w: 768, h: 1024, touch: true }), P = T.page; await P.waitForTimeout(800);
    await T.k('go-play'); await T.k('open-c2'); await enter(T); await wire(T, 'La.b', 'B.-'); await T.k('sw-S1'); await T.k('sw-S2'); await T.k('sw-S1');
    await done(T, 'c2(完整动画)', null);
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
