/* A 款端到端测试：node tests/e2e.js [--shots] —— 在 4 种尺寸下走完全部挑战、主案、复验，并跑专项测试 */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, center, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/影子会说谎吗.html');
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);

async function pickCards(T, pred) {
  const ids = await T.page.$$eval('[data-k="pick-cards"] .ecard', (els, src) => { const f = new Function('t', 'sel', 'return ' + src); return els.filter(e => f(e.innerText, e.classList.contains('sel'))).map(e => e.getAttribute('data-card')); }, pred);
  for (const id of ids) await T.page.click(`[data-card="${id}"]`);
  return ids.length;
}
async function clearSel(T) { const ids = await T.page.$$eval('[data-k="pick-cards"] .ecard.sel', els => els.map(e => e.getAttribute('data-card'))); for (const id of ids) await T.page.click(`[data-card="${id}"]`); }
async function selCard(T, id) { await T.page.click(`[data-card="${id}"]`); }

async function fullRun(w, h, tag, touch) {
  const T = await open(FILE, { w, h, touch });
  const shot = async n => { if (SHOTS && (tag === 'phone' || tag === 'desktop')) await T.shot(path.join(SHOTS, tag), n); };
  const P = T.page;
  // ---- 首屏：拖动小兔（手机/平板用触摸，电脑用鼠标）----
  T.check('首屏出现提问', (await P.innerText('.hero')).includes('两倍'));
  await shot('01-首屏');
  const [px, py] = await center(P, '[data-obj="prop-P"]');
  const svgBox = await P.locator('.path-svg').boundingBox(); const unit = svgBox.width / 29.6;
  if (touch) await touchDrag(P, px, py + unit * 0.3, px, py + unit * 3.3); else await mouseDrag(P, px, py + unit * 0.3, px, py + unit * 3.3);
  const badge = await P.innerText('[data-k="home-badge"]');
  T.check(`首屏${touch ? '触摸' : '鼠标'}拖动后影子变成 8 格`, /8/.test(badge), badge);
  await shot('02-首屏拖到两倍');
  // ---- A1 ----
  await T.k('go-play'); await shot('03-做实验目录'); await T.k('open-A1'); await shot('04-挑战先猜'); await T.modal('往灯这边挪');
  await T.k('freeze'); await T.k('farther', 2);
  T.check('A1 往幕布挪时出现观察提示', (await T.say()).includes('你把它挪向哪一边了'));
  await T.k('verify'); T.check('A1 未达标验证给出差距', (await T.say()).includes('目标 8 格'));
  await T.k('verify'); T.check('A1 两次失败后出现示范一步', await P.$('[data-k="demo"]') !== null);
  await T.k('demo'); T.check('A1 示范只挪一步', (await T.say()).includes('示范一步'));
  await shot('05-挑战纠错');
  await T.k('closer', 6); await T.k('verify');
  T.check('A1 达标后弹出完成', (await P.innerText('.modal')).includes('挑战完成'));
  await shot('06-挑战完成'); await T.modal('回到目录');
  T.check('A1 存档记为已发现', (await st(T)).ch.A1.done);
  // ---- A2 ----
  await T.k('open-A2'); await T.modal('先不猜'); await T.k('left', 2);
  T.check('A2 灯往左时提示', (await T.say()).includes('先看影子向哪边跑'));
  await T.k('verify'); T.check('A2 未达标', (await T.say()).includes('目标是中心 −3'));
  await T.k('right', 8); await T.k('verify'); T.check('A2 完成', (await P.innerText('.modal')).includes('挑战完成')); await T.modal('回到目录');
  // ---- A3 ----
  await T.k('open-A3'); await T.modal('两盏灯就能有 2 个');
  await T.k('verify'); T.check('A3 直接验证不通过', (await T.say()).includes('还没让两道影子分开'));
  await T.k('on-R'); await P.click('.seg [data-v="L"]'); await T.k('left', 4); await P.click('.seg [data-v="R"]'); await T.k('right', 4);
  T.check('A3 两影分离被识别', (await T.say()).includes('两道影子分开了'));
  await shot('07-挑战双灯两影');
  await T.k('cover-R'); await T.modal('右边那道');
  T.check('A3 说错消失的一边给提示', (await T.say()).includes('再看看幕布'));
  await T.k('answer'); await T.modal('左边那道'); T.check('A3 说对消失的一边', (await T.say()).includes('对！'));
  await T.k('cover-R'); await T.k('verify'); T.check('A3 完成', (await P.innerText('.modal')).includes('挑战完成')); await T.modal('回到目录');
  // ---- 自由实验台 ----
  await T.k('open-lab'); await T.k('freeze'); await T.k('closer', 4);
  T.check('自由台定格后显示刚才→现在', (await P.innerText('[data-k="compare"]')).includes('刚才 4 格 → 现在'));
  await T.k('peek'); T.check('看刚才切换', await P.$('.stagebox.peek') !== null); await T.k('peek');
  await P.click('.seg [data-v="two"]'); await P.waitForTimeout(120);
  T.check('切到两盏灯出现两道影子或层次', (await st(T)).lab.scene.lamps.length === 2);
  await shot('08-自由实验双灯');
  await T.k('undo'); T.check('撤销回到一盏灯', (await st(T)).lab.scene.lamps.length === 1);
  await P.click('.seg [data-v="path"]'); await P.waitForTimeout(150); await P.click('.seg [data-v="both"]');
  await T.k('explain'); await T.k('explain'); await T.k('reset');
  await T.back(); await T.back();
  // ---- A4 主案（含错误路径）----
  await T.k('go-cases'); await T.k('open-A4'); await shot('09-案件现场');
  await T.k('start'); await T.k('hyp-big'); await T.k('to-probe');
  await T.k('photo'); await T.k('photo'); T.check('A4 没改条件再记下会提醒', (await T.say()).includes('一模一样'));
  await T.k('closer', 6); T.check('A4 甲台复原', (await T.say()).includes('复原出现场'));
  await shot('10-案件取证');
  await T.k('bench-big'); await P.click('.seg [data-v="4"]'); await P.waitForTimeout(120);
  T.check('A4 两台复原后解锁第二段记录', (await st(T)).cases.A4.main.reveal === true);
  await T.k('photo'); await T.k('right', 4); await T.k('photo');      // 灯走了 2 格（错误量）
  await T.k('left', 4); await T.k('photo'); await T.k('right', 2); await T.k('photo'); // 正确：灯右移 1 格
  await T.k('bench-near'); await T.k('photo'); await P.click('.seg [data-v="C"]'); await T.k('right', 2); await T.k('photo');
  await shot('11-案件记录卡');
  await T.k('to-check');
  const cards = (await st(T)).cases.A4.main.photos;
  const firstPhoto = cards.find(c => !c.before), twoGrid = cards.find(c => c.changes.some(x => x.kind === 'lamp-move' && Math.abs(x.delta) === 2));
  const goodBig = cards.find(c => c.bench === 'big' && c.before && c.changes.length === 1 && c.changes[0].delta === 1 && c.before.lamps[0].x === 0);
  const goodNear = cards.find(c => c.bench === 'near' && c.before && c.changes.length === 1 && c.changes[0].delta === 1);
  await T.k('choice-near'); await selCard(T, firstPhoto.id); await T.k('submit');
  T.check('A4 只交第一张照片', (await T.say()).includes('这张照片，两个说法都做得到'));
  await clearSel(T); await selCard(T, twoGrid.id); await T.k('submit');
  T.check('A4 灯移错量', (await T.say()).includes('记录里灯只走了一格'));
  await shot('12-案件纠错');
  await clearSel(T); await selCard(T, goodBig.id); await T.k('submit');
  T.check('A4 只交一个复原台', (await T.say()).includes('还缺复原台甲'));
  await clearSel(T); await selCard(T, goodBig.id); await selCard(T, goodNear.id); await T.k('choice-big'); await T.k('submit');
  T.check('A4 证据对但选错说法', (await T.say()).includes('哪一个和记录一样'));
  T.check('A4 选错说法不能结案', !(await st(T)).cases.A4.main.closed);
  await T.k('choice-near'); await T.k('submit'); await P.waitForTimeout(600);
  T.check('A4 主案结案', (await st(T)).cases.A4.main.closed);
  await shot('13-案件结案');
  // ---- A4 复验：灯改成左移，乙成立 ----
  await T.k('to-retest'); await shot('14-复验现场'); await T.k('start'); await T.k('to-probe');
  await T.k('closer', 6); await T.k('photo'); await P.click('.seg [data-v="C"]'); await T.k('left', 2); await T.k('photo');
  await T.k('bench-big'); await P.click('.seg [data-v="4"]'); await T.k('photo'); await T.k('left', 2); await T.k('photo');
  await T.k('to-check'); await T.k('choice-near'); await pickCards(T, `t.includes('对比卡')`); await T.k('submit');
  T.check('A4 复验照抄主案答案失败', !(await st(T)).cases.A4.retest.closed);
  await T.k('choice-big'); await T.k('submit'); await P.waitForTimeout(500);
  T.check('A4 复验结案（乙）', (await st(T)).cases.A4.retest.closed);
  await shot('15-复验结案');
  T.check('A4 主案与复验证据隔离', (await st(T)).cases.A4.main.photos.every(p => p.version === 'main') && (await st(T)).cases.A4.retest.photos.every(p => p.version === 'retest'));
  await T.back();
  // ---- A5 主案与复验 ----
  async function a5(ver, wrong, right) {
    await T.k(ver === 'main' ? 'open-A5' : 'open-A5-retest'); await T.k('start'); await T.k('to-probe');
    await P.click('.seg [data-v="P1"]'); await T.k('left', 2); await P.click('.seg [data-v="P2"]'); await T.k('right', 2);
    await T.k('photo'); await T.k('cover-R'); await T.k('photo');
    await T.k('bench-lamps'); await P.click('.seg [data-v="L"]'); await T.k('left', 4); await P.click('.seg [data-v="R"]'); await T.k('right', 4);
    if (ver === 'main') await shot('16-探案二双灯');
    await T.k('photo'); await T.k('cover-R'); await T.k('photo');
    if (ver === 'main') await shot('17-探案二遮右灯');
    await T.k('to-check'); await T.k('choice-' + wrong); await pickCards(T, `t.includes('对比卡')`); await T.k('submit');
    const s1 = await T.say();
    await T.k('choice-' + right); await T.k('submit'); await P.waitForTimeout(500);
    return s1;
  }
  let s1 = await a5('main', 'props', 'lamps');
  T.check('A5 选甲提示中央灯', s1.includes('中央灯受这块遮片影响'));
  T.check('A5 主案结案（乙）', (await st(T)).cases.A5.main.closed);
  await T.back();
  s1 = await a5('retest', 'lamps', 'props');
  T.check('A5 复验结案（甲）', (await st(T)).cases.A5.retest.closed);
  await T.back(); await T.back();
  // ---- 出题 ----
  await T.k('go-puzzle'); await P.click('.seg [data-v="C"]'); await T.k('right', 2); await P.click('.seg [data-v="P"]'); await T.k('closer', 2);
  await T.k('freeze-target'); await shot('18-出题交接'); await T.k('start-solve');
  T.check('答题阶段没有残留出题人的解释', !(await T.say()).includes('你'));
  await T.k('check-puzzle'); T.check('出题：没还原时判错', (await T.say()).includes('目标宽'));
  await P.click('.seg [data-v="P"]'); await T.k('closer', 2); await P.click('.seg [data-v="C"]'); await T.k('right', 2); await T.k('check-puzzle');
  T.check('出题：按结果判对', (await T.say()).includes('完全重合'));
  await shot('19-出题还原');
  await T.k('show-solution'); await T.modal('取消'); await T.k('new-round'); await T.back();
  // ---- 进度与家长页 ----
  await T.k('go-progress'); const prog = await P.innerText('.screen'); T.check('进度页列出 3 个挑战和结案', prog.includes('让影子长大') && prog.includes('已结案')); await shot('20-我的发现'); await T.back();
  await T.k('go-parent'); const par = await P.innerText('.screen'); T.check('家长页给出实际对照和追问', par.includes('孩子实际做的对照') && par.includes('可以问')); await shot('21-家长页'); await T.back();
  // ---- 设置：静音、减少动态、清除存档二次确认 ----
  await T.k('settings'); await T.k('set-mute'); T.check('静音写入存档', (await st(T)).settings.muted === true);
  await T.k('set-motion'); T.check('减少动态生效', await P.evaluate(() => document.documentElement.classList.contains('reduce')));
  await T.k('wipe'); await T.modal('取消'); T.check('清除存档第一次取消后不清除', (await st(T)).ch.A1 && (await st(T)).ch.A1.done);
  await T.k('wipe'); await T.modal('继续'); await T.modal('确定清除'); T.check('二次确认后清除', !(await st(T)).ch.A1);
  T.check('无控制台错误', T.log.errors.length === 0, T.log.errors.join('; '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.join('; '));
  await T.close();
  return { run: `${tag} ${w}×${h}`, checks: T.log.checks };
}

async function special() {
  const out = [];
  // 1. 刷新续玩：取证到一半刷新
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true }); const P = T.page;
    await T.k('go-cases'); await T.k('open-A4'); await T.k('start'); await T.k('to-probe'); await T.k('closer', 6); await T.k('photo'); await T.k('closer', 1);
    await P.reload(); await P.waitForTimeout(500);
    T.check('刷新后首页出现“继续上次”', await P.$('[data-k="continue"]') !== null);
    await T.k('continue'); const s = await st(T);
    T.check('刷新后回到取证页且复原台状态保留', s.cases.A4.main.step === 2 && s.cases.A4.main.benches.near.props[0].d === 2.5 + 0.5 && s.cases.A4.main.photos.length === 1, JSON.stringify(s.cases.A4.main.benches.near.props[0]));
    T.check('刷新后无错误', T.log.errors.length === 0, T.log.errors.join(';'));
    await T.close(); out.push({ run: '刷新续玩', checks: T.log.checks });
  }
  // 2. 存储不可用
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true, init: NO_STORAGE }); const P = T.page;
    await P.waitForTimeout(900);
    T.check('存储不可用时提示本次不保存', (await P.innerText('body')).includes('不会保存'));
    await T.k('go-play'); await T.k('open-A1'); await T.modal('先不猜'); await T.k('closer', 6); await T.k('verify');
    T.check('存储不可用时仍能完成挑战', (await P.innerText('.modal')).includes('挑战完成')); await T.modal('回到目录');
    await T.back(); await T.k('settings'); T.check('设置页说明不能存档', (await P.innerText('[data-k="storage-state"]')).includes('不能存档'));
    T.check('存储不可用时无未捕获错误', T.log.errors.length === 0, T.log.errors.join(';'));
    await T.close(); out.push({ run: '禁用存储', checks: T.log.checks });
  }
  // 3. 纯键盘：Tab 找到小兔，方向键挪动；Tab 找到按钮回车
  {
    const T = await open(FILE, { w: 1366, h: 768 }); const P = T.page;
    async function tabTo(sel, max = 60) { for (let i = 0; i < max; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(s => document.activeElement && document.activeElement.matches(s), sel)) return true; } return false; }
    T.check('Tab 能聚焦到光路图里的小兔', await tabTo('[data-obj="prop-P"]'));
    for (let i = 0; i < 6; i++) await P.keyboard.press('ArrowDown');
    T.check('方向键把影子调到 8 格', (await P.innerText('[data-k="home-badge"]')).includes('8'));
    T.check('Tab 能到“做实验”', await tabTo('[data-k="go-play"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(200);
    T.check('Tab 能到挑战 1', await tabTo('[data-k="open-A1"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(300);
    await P.keyboard.press('Escape'); await P.waitForTimeout(150);
    T.check('Esc 关掉猜一猜弹窗', !(await P.$('.modal')));
    T.check('Tab 能聚焦挑战里的小兔', await tabTo('[data-obj="prop-P"]'));
    for (let i = 0; i < 6; i++) await P.keyboard.press('ArrowDown');
    T.check('Tab 能到验证按钮', await tabTo('[data-k="verify"]')); await P.keyboard.press('Enter'); await P.waitForTimeout(300);
    T.check('纯键盘完成挑战 1', (await P.innerText('.modal')).includes('挑战完成'));
    await P.keyboard.press('Escape'); await P.waitForTimeout(100); await P.keyboard.press('Escape'); await P.waitForTimeout(150);
    T.check('Esc 返回上一页', (await P.evaluate(() => window.__APP.router.cur.name)) === 'play');
    await T.close(); out.push({ run: '纯键盘', checks: T.log.checks });
  }
  // 4. 旋转与缩放后继续
  {
    const T = await open(FILE, { w: 390, h: 844, touch: true }); const P = T.page;
    await T.k('go-play'); await T.k('open-lab');
    await P.setViewportSize({ width: 844, height: 390 }); await P.waitForTimeout(500);
    const box = await P.locator('.stagebox').boundingBox();
    T.check('横过来后舞台仍在屏幕内', box.x >= 0 && box.x + box.width <= 844 + 1 && box.y + box.height <= 390 + 1, JSON.stringify(box));
    await P.click('.seg [data-v="C"]'); await T.k('right', 2);
    T.check('横屏后继续操作有效', (await st(T)).lab.scene.lamps[0].x === 1);
    // 触摸拖灯
    const [lx, ly] = await center(P, '[data-obj="lamp-C"]'); const u = (await P.locator('.path-svg').boundingBox()).width / 29.6;
    await touchDrag(P, lx, ly, lx + u * 1, ly);
    T.check('触摸拖动灯并吸附到半格', (await st(T)).lab.scene.lamps[0].x === 2, (await st(T)).lab.scene.lamps[0].x);
    await P.setViewportSize({ width: 390, height: 844 }); await P.waitForTimeout(400);
    const b2 = await P.locator('.stagebox').boundingBox();
    T.check('转回竖屏后舞台不超出', b2.x >= 0 && b2.x + b2.width <= 391, JSON.stringify(b2));
    T.check('旋转过程无错误', T.log.errors.length === 0, T.log.errors.join(';'));
    await T.close(); out.push({ run: '旋转与触摸拖动', checks: T.log.checks });
  }
  return out;
}

(async () => {
  const t0 = Date.now(); const results = [];
  for (const [w, h, tag, touch] of SIZES) { console.log('▶', tag, w, h); results.push(await fullRun(w, h, tag, touch)); }
  console.log('▶ 专项测试'); results.push(...await special());
  const sum = summarize(results);
  const out = { product: 'A 影子会说谎吗', date: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), ...sum, results };
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(out, null, 1));
  console.log(`通过 ${sum.pass}，失败 ${sum.fail}，用时 ${out.seconds}s`); sum.fails.forEach(f => console.log('  ✗', f));
  process.exit(sum.fail ? 1 : 0);
})();
