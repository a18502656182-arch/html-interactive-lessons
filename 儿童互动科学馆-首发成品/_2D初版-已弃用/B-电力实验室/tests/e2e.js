/* B 款端到端测试：node tests/e2e.js [--shots] */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, center, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/谁关了另一盏灯.html');
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);
const lit = T => T.state(() => [...document.querySelectorAll('svg .lamp')].map(l => l.classList.contains('lit') ? 1 : 0).join(''));

async function fullRun(w, h, tag, touch) {
  const T = await open(FILE, { w, h, touch }); const P = T.page;
  const shot = async n => { if (SHOTS && (tag === 'phone' || tag === 'desktop')) await T.shot(path.join(SHOTS, tag), n); };
  const sw = async id => { await P.click(`svg [data-dev="${id}"]`); await P.waitForTimeout(110); };
  const term = async t => { await P.click(`[data-term="${t}"]`); await P.waitForTimeout(80); };
  // ---- 首屏：只关左开关，两盏都灭 ----
  T.check('首屏提问', (await P.innerText('.hero')).includes('只关左灯'));
  await shot('01-首屏'); await sw('SL');
  T.check('首屏关左开关后两盏都灭', (await lit(T)) === '00'); await shot('02-首屏两盏都灭');
  await sw('SL'); await sw('SR'); T.check('拨回左开关再关右开关也两盏都灭', (await lit(T)) === '00'); await sw('SR');
  // ---- B1 ----
  await T.k('go-play'); await shot('03-做实验目录'); await T.k('open-B1'); await shot('04-挑战先猜'); await T.modal('灯的另一头还没接回电池');
  await T.k('verify'); T.check('B1 未亮时验证不通过', (await T.say()).includes('灯还没亮过'));
  await T.k('trace'); T.check('B1 查一查找到缺口', (await T.say()).includes('还没接线')); await shot('05-挑战查一查');
  // 用拖线（手机触摸、电脑鼠标）把灯右端接回负极
  const [x1, y1] = await center(P, '[data-term="La.b"]'), [x2, y2] = await center(P, '[data-term="B.-"]');
  if (touch) await touchDrag(P, x1, y1, x2, y2); else await mouseDrag(P, x1, y1, x2, y2);
  T.check(`B1 ${touch ? '触摸' : '鼠标'}拖线接通后灯亮`, (await lit(T)) === '1');
  // 拔线让灯灭不算开关实验
  await P.click('details summary'); await P.click('[data-wireitem][aria-label*="灯右端"]'); await P.waitForTimeout(150);
  T.check('B1 拔线熄灯不算数', (await T.say()).includes('这次要用开关来控制'));
  await term('La.b'); await term('B.-'); await sw('S'); await sw('S'); await T.k('verify');
  T.check('B1 完成', (await P.innerText('.modal')).includes('挑战完成')); await shot('06-挑战完成'); await T.modal('回到目录');
  // ---- B2 ----
  await T.k('open-B2'); await T.k('mat-copper'); T.check('B2 先要用金属片确认', (await T.say()).includes('先用已知是好的金属连接片'));
  await T.k('mat-metal'); await P.click('[data-k="grp-copper"]', { force: true }); await P.waitForTimeout(100); T.check('B2 没测过的不能分组', (await T.say()).includes('还没测过'));
  for (const [m, e] of [['copper', '1'], ['foil', '1'], ['plastic', '0'], ['rubber', '0']]) { await T.k('mat-' + m); await T.modal(m === 'plastic' ? '会亮' : '不猜，直接试'); T.check(`B2 ${m} 实测${e === '1' ? '亮' : '不亮'}`, (await lit(T)) === e); if (m === 'plastic') T.check('B2 猜错时说明要动手试', (await T.say()).includes('和你猜的不一样')); }
  await T.k('grp-copper'); await T.k('grp-foil'); await T.k('grp-plastic'); await T.k('grp-plastic'); await T.k('grp-rubber');
  await shot('07-挑战材料分组'); await T.k('verify');
  T.check('B2 放错组时给出真实记录', (await T.say()).includes('干燥橡胶片放错了组'));
  await T.k('grp-rubber'); await T.k('verify'); T.check('B2 分对后要换回金属片', (await T.say()).includes('把金属连接片换回去'));
  await T.k('mat-metal'); await P.waitForTimeout(300); T.check('B2 完成', (await P.innerText('.modal')).includes('挑战完成')); await T.modal('回到目录');
  // ---- B3 ----
  await T.k('open-B3'); await T.modal('能，改改接线就行');
  await sw('SL'); T.check('B3 原接法关左两盏都灭', (await lit(T)) === '00'); await sw('SL');
  await T.k('verify'); T.check('B3 原接法验证不通过', (await T.say()).includes('试试改接线'));
  await T.k('empty-board');
  for (const [a, c] of [['B.+', 'J1.p'], ['J1.p', 'SL.a'], ['J1.p', 'SR.a'], ['SL.b', 'LL.a'], ['SR.b', 'LR.a'], ['LL.b', 'J2.p'], ['LR.b', 'J2.p'], ['J2.p', 'B.-']]) { await term(a); await term(c); }
  await sw('SL'); T.check('B3 改接后只亮右灯', (await lit(T)) === '01'); T.check('B3 只成功一边时提示换另一边', (await T.say()).includes('换给另一边'));
  await shot('08-挑战两路');
  await sw('SL'); await sw('SR'); await sw('SR'); await T.k('verify'); T.check('B3 完成', (await P.innerText('.modal')).includes('挑战完成')); await T.modal('回到目录');
  // ---- 自由实验台：非法接线被拦下 ----
  await T.k('open-lab'); await T.k('preset-empty');
  await term('B.+'); await term('J1.p'); await term('J1.p'); await term('B.-');
  T.check('短路接法被拒绝并退回', (await P.innerText('.toast')).includes('危险') && (await st(T)).lab.c.wires.length === 1);
  await T.k('preset-series'); await term('LL.a'); await term('LL.b');
  T.check('同一器件两端相连被拒绝', (await st(T)).lab.c.wires.length === 5);
  await term('SL.b'); await term('LR.b');
  T.check('绕过灯泡被拒绝', (await P.innerText('.toast')).includes('绕过灯') && (await st(T)).lab.c.wires.length === 5);
  await T.k('preset-leftMaster'); await T.k('freeze'); await sw('SR'); T.check('定格后显示刚才→现在', (await P.innerText('[data-k="compare"]')).includes('刚才：两盏都亮'));
  await T.k('peek'); await T.k('peek'); await shot('09-自由实验'); await T.k('undo'); await P.click('.seg [data-v="single"]'); await T.k('mat-plastic');
  T.check('自由台换塑料片灯灭', (await lit(T)) === '0'); await T.k('mat-foil'); T.check('换铝箔灯亮', (await lit(T)) === '1');
  await T.back(); await T.back();
  // ---- B4 主案 ----
  await T.k('go-cases'); await T.k('open-B4'); await shot('10-案件现场'); await T.k('start'); await T.k('hyp-B'); await T.k('to-probe');
  await P.click('[data-k="swap-B"]', { force: true }); T.check('B4 必须先重做只换灯泡', (await T.say()).includes('先自己重做'));
  await T.k('swap-La'); await T.k('photo'); await T.k('swap-B'); T.check('B4 换下一件前自动还原', (await T.say()).includes('先把备用灯泡换回原来的')); await T.k('photo');
  await shot('11-案件取证');
  await T.k('to-check'); await T.k('choice-B');
  for (const id of await P.$$eval('[data-k="pick-cards"] .ecard', e => e.map(x => x.getAttribute('data-card')))) await P.click(`[data-card="${id}"]`);
  await T.k('submit'); T.check('B4 只换灯泡就认定电池时提示连接片', (await T.say()).includes('连接片还没试过')); await shot('12-案件纠错');
  await T.k('back-probe'); await T.k('swap-K'); await T.k('photo'); await T.k('to-check');
  await T.k('choice-K'); for (const id of await P.$$eval('[data-k="pick-cards"] .ecard:not(.sel)', e => e.map(x => x.getAttribute('data-card')))) await P.click(`[data-card="${id}"]`);
  await T.k('submit'); T.check('B4 证据成立后进入修好', (await st(T)).cases.B4.main.step === 4);
  T.check('B4 没修好不能结案', await P.$('[data-k="finish-fix"][disabled]') !== null);
  await T.k('fix-K'); await sw('S'); await sw('S'); await shot('13-案件修好'); await T.k('finish-fix'); await P.waitForTimeout(600);
  T.check('B4 主案结案', (await st(T)).cases.B4.main.closed); await shot('14-案件结案');
  // ---- B4 复验（电池坏）----
  await T.k('to-retest'); await T.k('start'); await T.k('to-probe'); await T.k('swap-La'); await T.k('photo'); await T.k('swap-K'); await T.k('photo'); await T.k('swap-B'); await T.k('photo');
  await T.k('to-check'); await T.k('choice-K'); for (const id of await P.$$eval('[data-k="pick-cards"] .ecard', e => e.map(x => x.getAttribute('data-card')))) await P.click(`[data-card="${id}"]`);
  await T.k('submit'); T.check('B4 复验照抄主案答案失败', (await st(T)).cases.B4.retest.step === 3);
  await T.k('choice-B'); await T.k('submit'); await T.k('fix-B'); await sw('S'); await sw('S'); await T.k('finish-fix'); await P.waitForTimeout(400);
  T.check('B4 复验结案（电池）', (await st(T)).cases.B4.retest.closed);
  await T.back();
  // ---- B5 主案与复验 ----
  async function b5(ver, side, other) {
    await T.k(ver === 'main' ? 'open-B5' : 'open-B5-retest'); if (ver === 'main') await shot('15-暗盒现场');
    await T.k('start'); await T.k('to-probe');
    await sw('S' + side); await sw('S' + side);
    if (ver === 'main') await shot('16-暗盒测试');
    // 先只交一条暗盒测试，选甲
    await T.k('to-check'); await T.k('choice-series');
    for (const id of await P.$$eval('[data-k="pick-cards"] .ecard', e => e.map(x => x.getAttribute('data-card')))) await P.click(`[data-card="${id}"]`);
    await T.k('submit'); const hint = await T.say();
    await T.k('back-probe'); await sw('S' + other); await sw('S' + other);
    await T.k('bench-master'); await P.click(`.seg [data-v="${side}"]`); await P.waitForTimeout(120);
    await sw('SL'); await sw('SL'); await sw('SR'); await sw('SR');
    await T.k('to-check'); if (ver === 'main') await shot('17-暗盒对照表');
    for (const id of await P.$$eval('[data-k="pick-cards"] .ecard:not(.sel)', e => e.map(x => x.getAttribute('data-card')))) await P.click(`[data-card="${id}"]`);
    await T.k('submit'); const wrong = await T.say();
    await T.k('choice-master'); await T.k('submit'); const noSide = await T.say();
    await P.click(`.card .seg [data-v="${side}"]`); await P.waitForTimeout(150); await T.k('submit');
    T.check(`B5 ${ver} 进入修好`, (await st(T)).cases.B5[ver].step === 4);
    await P.click('details summary'); const n = { L: '左', R: '右' };
    for (const lab of [`${n[side]}开关右端 — 分线柱`, `分线柱 — ${n[side]}灯左端`, `电池正极 — ${n[side]}开关左端`]) { await P.click(`[data-wireitem][aria-label="拆下 ${lab}"]`); await P.waitForTimeout(100); if (!(await P.$('details[open]'))) await P.click('details summary'); }
    for (const [a, c] of [['B.+', 'J1.p'], ['J1.p', `S${side}.a`], [`S${side}.b`, `L${side}.a`]]) { await term(a); await term(c); }
    await sw('SL'); await sw('SL'); await sw('SR'); await sw('SR'); if (ver === 'main') await shot('18-暗盒修好');
    await T.k('finish-fix'); await P.waitForTimeout(500);
    if (ver === 'main') await shot('19-暗盒结案'); else await shot('20-暗盒复验结案');
    return { hint, wrong, noSide };
  }
  const m = await b5('main', 'L', 'R');
  T.check('B5 只凭一起灭选甲时提示关另一边', m.hint.includes('还有哪种接法也会一起灭') && m.hint.includes('只关右边'));
  T.check('B5 两条记录后选甲给出对照', m.wrong.includes('对照第二条'));
  T.check('B5 选丙未选总控边时提示', m.noSide.includes('总控开关在哪一边'));
  T.check('B5 主案结案', (await st(T)).cases.B5.main.closed);
  await T.k('to-retest'); await T.back();
  const r = await b5('retest', 'R', 'L');
  T.check('B5 复验提示换边（只关左边）', r.hint.includes('只关左边'));
  T.check('B5 复验结案（右总控）', (await st(T)).cases.B5.retest.closed);
  await T.back(); await T.back();
  // ---- 出题 ----
  await T.k('go-puzzle'); await T.k('preset-leftMaster'); await T.k('rec'); await T.k('rec'); T.check('出题：同一开关状态不能记两次', (await T.say()).includes('已经记过'));
  await sw('SL'); await T.k('rec'); await T.k('freeze-target'); await shot('21-出题交接'); await T.k('start-solve');
  await T.k('check-puzzle'); T.check('出题：空板判错', (await T.say()).includes('记录要的是'));
  for (const [a, c] of [['B.+', 'SL.a'], ['SL.b', 'LL.a'], ['LL.b', 'LR.b'], ['LR.a', 'SR.b'], ['SR.a', 'B.-']]) { await term(a); await term(c); }
  await T.k('check-puzzle'); T.check('出题：另一种接法（共路）也满足两条记录就算对', (await T.say()).includes('两条记录都对上了'));
  await shot('22-出题还原'); await T.k('undo'); await T.k('new-round'); await T.back();
  // ---- 进度、家长、设置 ----
  await T.k('go-progress'); T.check('进度页', (await P.innerText('.screen')).includes('已结案')); await shot('23-我的发现'); await T.back();
  await T.k('go-parent'); T.check('家长页', (await P.innerText('.screen')).includes('可以问')); await shot('24-家长页'); await T.back();
  await T.k('settings'); await T.k('set-mute'); T.check('静音写入存档', (await st(T)).settings.muted);
  await T.k('wipe'); await T.modal('继续'); await T.modal('取消'); T.check('二次确认取消后不清除', !!(await st(T)).ch.B1);
  await T.k('wipe'); await T.modal('继续'); await T.modal('确定清除'); T.check('清除存档', !(await st(T)).ch.B1);
  T.check('无控制台错误', T.log.errors.length === 0, T.log.errors.join('; '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.join('; '));
  await T.close();
  return { run: `${tag} ${w}×${h}`, checks: T.log.checks };
}

async function special() {
  const out = [];
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true }); const P = T.page;
    await T.k('go-cases'); await T.k('open-B5'); await T.k('start'); await T.k('to-probe'); await P.click('svg [data-dev="SL"]'); await P.waitForTimeout(150);
    await P.reload(); await P.waitForTimeout(500); await T.k('continue');
    const s = await st(T); T.check('刷新后回到暗盒取证，测试记录保留', s.cases.B5.main.step === 2 && s.cases.B5.main.cards.length === 1);
    T.check('刷新后无错误', T.log.errors.length === 0, T.log.errors.join(';')); await T.close(); out.push({ run: '刷新续玩', checks: T.log.checks });
  }
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true, init: NO_STORAGE }); const P = T.page; await P.waitForTimeout(900);
    T.check('存储不可用时提示', (await P.innerText('body')).includes('不会保存'));
    await T.k('go-play'); await T.k('open-B1'); await T.modal('先不猜'); await P.click('[data-term="La.b"]'); await P.click('[data-term="B.-"]'); await P.waitForTimeout(100);
    T.check('存储不可用仍能接线点亮', (await lit(T)) === '1');
    T.check('存储不可用无未捕获错误', T.log.errors.length === 0, T.log.errors.join(';')); await T.close(); out.push({ run: '禁用存储', checks: T.log.checks });
  }
  {
    const T = await open(FILE, { w: 1366, h: 768 }); const P = T.page;
    async function tabTo(sel, max = 80) { for (let i = 0; i < max; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) return true; } return false; }
    T.check('Tab 能聚焦首屏左开关', await tabTo('[data-dev="SL"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(120);
    T.check('回车拨动开关', (await lit(T)) === '00'); await P.keyboard.press('Enter'); await P.waitForTimeout(120);
    T.check('Tab 到做实验', await tabTo('[data-k="go-play"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(150);
    T.check('Tab 到挑战 1', await tabTo('[data-k="open-B1"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(250); await P.keyboard.press('Escape'); await P.waitForTimeout(120);
    T.check('Tab 到灯右端接线柱', await tabTo('[data-term="La.b"]')); await P.keyboard.press('Enter');
    T.check('Tab 到电池负极', await tabTo('[data-term="B.-"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(150);
    T.check('纯键盘接线点亮灯', (await lit(T)) === '1');
    T.check('Tab 到开关', await tabTo('[data-dev="S"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(120); await P.keyboard.press('Enter'); await P.waitForTimeout(120);
    T.check('Tab 到验证', await tabTo('[data-k="verify"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(250);
    T.check('纯键盘完成挑战 1', (await P.innerText('.modal')).includes('挑战完成'));
    await T.close(); out.push({ run: '纯键盘', checks: T.log.checks });
  }
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true }); const P = T.page;
    await T.k('go-play'); await T.k('open-lab'); await P.setViewportSize({ width: 844, height: 390 }); await P.waitForTimeout(500);
    const b = await P.locator('.boardbox').boundingBox(); T.check('横屏接线板在屏幕内', b.x >= 0 && b.x + b.width <= 845 && b.y + b.height <= 391, JSON.stringify(b));
    await P.click('svg [data-dev="SL"]'); await P.waitForTimeout(120); T.check('横屏后拨开关有效', (await lit(T)) === '00');
    await P.setViewportSize({ width: 390, height: 844 }); await P.waitForTimeout(400);
    T.check('旋转无错误', T.log.errors.length === 0, T.log.errors.join(';')); await T.close(); out.push({ run: '旋转', checks: T.log.checks });
  }
  {
    // 复验候选顺序与主案不同（防按序号蒙）
    const T = await open(FILE, { w: 390, h: 844, touch: true }); const P = T.page;
    const ord = await P.evaluate(() => DATA.cases[1].versions.main.order.join() !== DATA.cases[1].versions.retest.order.join());
    T.check('B5 复验候选排列与主案不同', ord); await T.close(); out.push({ run: '防蒙', checks: T.log.checks });
  }
  return out;
}

(async () => {
  const t0 = Date.now(); const results = [];
  for (const [w, h, tag, touch] of SIZES) { console.log('▶', tag, w, h); results.push(await fullRun(w, h, tag, touch)); }
  console.log('▶ 专项测试'); results.push(...await special());
  const sum = summarize(results);
  const out = { product: 'B 谁关了另一盏灯', date: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), ...sum, results };
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(out, null, 1));
  console.log(`通过 ${sum.pass}，失败 ${sum.fail}，用时 ${out.seconds}s`); sum.fails.forEach(f => console.log('  ✗', f));
  process.exit(sum.fail ? 1 : 0);
})();
