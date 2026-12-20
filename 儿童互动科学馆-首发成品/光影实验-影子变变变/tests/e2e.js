/* 光影实验《影子变变变》端到端测试：node tests/e2e.js [--shots]
   4 种尺寸下：首屏拖动（触摸/鼠标）、8 个挑战全部通过真实按钮完成、纠错与示范、视角切换；
   专项：键盘、灯高拖动、自由实验台、出题、进度/家长页、设置与清档、刷新续玩、禁用存档、手机横屏、零外部请求。 */
const path = require('path'), fs = require('fs');
const { open, touchDrag, mouseDrag, NO_STORAGE, SIZES, summarize } = require('../../tools/testkit.js');
const FILE = path.join(__dirname, '../dist/影子变变变.html');
const SHOTS = process.argv.includes('--shots') ? path.join(__dirname, '../screenshots') : null;
const st = T => T.state(() => window.__APP.store.data);
const sc = T => T.state(() => window.__STAGE.scene);
const proj = (T, id, part) => T.page.evaluate(([i, p]) => window.__STAGE.project(i, p), [id, part]);
const sel = async (T, id) => { const b = T.page.locator(`.dock .seg [data-v="${id}"]`); if (await b.count()) { await b.first().click(); await T.page.waitForTimeout(80); } };
async function enter(T, guess) { await T.page.waitForSelector('.modal', { timeout: 4000 }); await T.modal(guess || '先不猜'); }
async function done(T, name, next) {
  await T.k('verify');
  const m = await T.page.$('.modal'); const txt = m ? await m.innerText() : '';
  T.check(name + ' 验证通过并弹出完成', txt.includes('挑战完成'), (await T.say()).slice(0, 80));
  if (m) { if (next) await T.modal(next); else { await T.page.keyboard.press('Escape'); await T.page.waitForTimeout(150); } }
}

async function fullRun(w, h, tag, touch, motion) {
  const T = await open(FILE, { w, h, touch, reduce: !motion });
  const P = T.page, shot = async n => { if (SHOTS) await T.shot(path.join(SHOTS, tag), n); };
  await P.waitForTimeout(600);
  T.check('3D 画面创建成功（无降级提示）', await P.$('.stage3d canvas.gl') !== null && await P.$('.nogl') === null);
  T.check('首屏出现提问', (await P.innerText('.hero')).includes('两倍'));
  await shot('01-首屏');
  // 首屏：按住小兔往灯那边拖
  const a = await proj(T, 'P'), b = await proj(T, 'C');
  const to = { x: a.x + (b.x - a.x) * .9, y: a.y + (b.y - a.y) * .9 };
  if (touch) await touchDrag(P, a.x, a.y, to.x, to.y, 14); else await mouseDrag(P, a.x, a.y, to.x, to.y, 14);
  const d1 = (await sc(T)).props[0].d;
  T.check(`首屏${touch ? '触摸' : '鼠标'}拖动小兔靠近灯`, d1 < 6 && Math.abs(d1 * 2 - Math.round(d1 * 2)) < 1e-9, d1);
  const badge = await P.innerText('[data-k="home-badge"]');
  T.check('首屏读数随拖动变化', !/宽 4 格/.test(badge.replace(/\s/g, ' ')) , badge);
  await shot('02-首屏拖动后');

  // ---- 挑战地图 ----
  await T.k('go-play'); T.check('挑战地图有 8 关 + 自由台', (await P.$$('.path .lv')).length === 9); await shot('03-挑战地图');
  // c1：先猜、纠错、两次失败出示范、再完成
  await T.k('open-c1'); await enter(T, '往灯这边挪');
  T.check('c1 记录了猜测', (await st(T)).ch.c1.guess === 'lamp');
  await T.k('farther');
  T.check('c1 挪反方向时出现观察提示', (await T.say()).includes('再看一眼'));
  await T.k('verify'); T.check('c1 未达标时给出差距', (await T.say()).includes('目标 8 格'));
  await T.k('verify'); T.check('c1 两次失败后出现“示范一步”', await P.$('[data-k="demo"]') !== null);
  await T.k('demo'); T.check('c1 示范只挪一步', (await sc(T)).props[0].d === 6);
  await T.k('freeze'); await T.k('closer', 6); await shot('04-c1-定格对比');
  await done(T, 'c1', '下一关');
  // c2
  await enter(T); await T.k('farther', 8); await done(T, 'c2', '下一关');
  // c3
  await enter(T); await T.k('right', 6); T.check('c3 灯右移影子中心到 −3', (await P.innerText('[data-r="center"]')).includes('3')); await done(T, 'c3', '下一关');
  // c4：先在离灯 6 处试，影子只跑 1 格 → 不通过；再挪近到 3，重新定格只挪灯 1 格
  await enter(T); await T.k('verify'); T.check('c4 未定格时提示先定格', (await T.say()).includes('定格'));
  await T.k('freeze'); await sel(T, 'C'); await T.k('right', 2); await T.k('verify');
  T.check('c4 离灯 6 时灯走 1 格影子只跑 1 格，判为未达标', (await T.say()).includes('影子跑了'));
  await T.k('left', 2); await sel(T, 'P'); await T.k('closer', 6); await T.k('freeze'); await sel(T, 'C'); await T.k('right', 2);
  await shot('05-c4-灯走一格');
  await done(T, 'c4', '下一关');
  // c5：侧面视角 + 竖直刻度
  await enter(T); T.check('c5 默认侧面视角', await T.state(() => window.__STAGE.view) === 'side');
  await T.k('lower'); T.check('c5 灯降低时提示方向反了', (await T.say()).includes('往上跑'));
  await T.k('higher', 4); await shot('06-c5-侧面看光路'); await done(T, 'c5', '下一关');
  // c6：三步 + 回答哪道影子不见
  await enter(T);
  await T.k('on-R'); await sel(T, 'L'); await T.k('left', 4); await sel(T, 'R'); await T.k('right', 4);
  T.check('c6 第一步完成：两道影子分到 ±3', (await P.$$('.steps-list li.done')).length === 1);
  await shot('07-c6-一物两影');
  await T.k('cover-L'); await P.waitForSelector('.modal'); await T.modal('左边那道');
  T.check('c6 答错时提示再看', (await T.say()).includes('再看看'));
  await T.k('answer'); await T.modal('右边那道');
  T.check('c6 第二步完成：遮左灯，右边那道消失', (await P.$$('.steps-list li.done')).length === 2);
  await T.k('cover-L'); T.check('c6 第三步完成', (await P.$$('.steps-list li.done')).length === 3);
  await done(T, 'c6', '下一关');
  // c7
  await enter(T); await sel(T, 'L'); await T.k('right', 4); await sel(T, 'R'); await T.k('left', 4);
  T.check('c7 最黑一块读数为 2', (await P.innerText('[data-r="dark"]')).includes('2')); await shot('08-c7-最黑一块'); await done(T, 'c7', '下一关');
  // c8
  await enter(T); await sel(T, 'Ps'); await T.k('closer', 9); await sel(T, 'Pb'); await T.k('farther', 3); await shot('09-c8-大小不同'); await done(T, 'c8', '回到挑战地图');
  const S1 = await st(T);
  T.check('8 关全部记为完成', Object.values(S1.ch).filter(c => c.done).length === 8);
  T.check('挑战地图显示 8 个已发现', (await P.$$('.path .lv.done')).length === 8);

  // ---- 视角切换 ----
  await T.k('open-lab');
  for (const v of ['side', 'top', 'screen', 'audience']) { await P.click(`[data-view="${v}"]`); await P.waitForTimeout(250); T.check('视角切换：' + v, await T.state(() => window.__STAGE.view) === v); if (v === 'screen') T.check('看幕布时显示提示', (await P.innerText('.hud3d')).includes('正面看幕布')); }
  // ---- 自由实验台 ----
  await P.click('.dock .seg [data-v="two"]'); await P.waitForTimeout(200);
  T.check('自由台切到两盏灯', (await sc(T)).lamps.length === 2);
  await T.k('cover-L'); T.check('遮住左灯后只剩一片影子', (await sc(T)).lamps[0].covered === true && (await T.state(() => window.__STAGE.result().outlines.length)) === 1);
  await T.k('cover-L'); await T.k('freeze'); await sel(T, 'P'); await T.k('closer', 2);
  T.check('定格后出现“刚才→现在”对比', (await P.innerText('[data-k="compare"]')).includes('刚才'));
  await T.k('peek'); T.check('“看刚才”显示提示', (await P.innerText('.hud3d')).includes('刚才')); await T.k('peek');
  await shot('10-自由台两盏灯');
  await T.k('undo'); T.check('撤销回到上一步', (await sc(T)).props[0].d === 5.5);
  await T.back();
  // ---- 出题 ----
  await T.back(); await T.k('go-puzzle');
  await sel(T, 'C'); await T.k('right', 2); await T.k('higher', 1); await sel(T, 'P'); await T.k('closer', 2);
  await T.k('freeze-target'); await T.k('start-solve');
  await T.k('check-puzzle'); T.check('出题：没还原时给出差距', (await T.say()).includes('目标宽'));
  await sel(T, 'C'); await T.k('right', 2); await T.k('higher', 1); await sel(T, 'P'); await T.k('closer', 2);
  await T.k('check-puzzle'); T.check('出题：家人还原成功', (await T.say()).includes('完全重合'));
  await shot('11-出题还原');
  await T.back();
  // ---- 我的发现 / 家长页 ----
  await T.k('go-progress'); T.check('我的发现 8/8', (await P.innerText('.screen')).includes('8 / 8')); await shot('12-我的发现'); await T.back();
  await T.k('go-parent'); T.check('家长页列出 8 条对照', (await P.$$('.screen .card h3')).length === 8); await shot('13-家长页'); await T.back();
  // ---- 刷新续玩 ----
  await P.reload(); await P.waitForTimeout(700);
  T.check('刷新后存档保留', Object.values((await st(T)).ch).filter(c => c.done).length === 8);
  T.check('刷新后首页有“继续上次”', await P.$('[data-k="continue"]') !== null);
  // ---- 设置与清档 ----
  await T.k('settings'); await T.k('set-mute'); T.check('静音设置保存', (await st(T)).settings.muted === true);
  await T.k('wipe'); await T.modal('继续'); await T.modal('确定清除');
  T.check('清档后进度清空', Object.keys((await st(T)).ch).length === 0);
  T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.slice(0, 3).join(' | '));
  T.check('零外部请求', T.log.external.length === 0, T.log.external.slice(0, 3).join(' | '));
  const r = { run: tag, checks: T.log.checks }; await T.close(); return r;
}

async function special() {
  const out = [];
  // 键盘 + 灯高拖动（笔记本尺寸，鼠标）
  { const T = await open(FILE, { w: 1366, h: 768, reduce: true }); const P = T.page; await P.waitForTimeout(500);
    await T.k('open-lab'); await P.focus('.stage3d'); await P.keyboard.press('ArrowDown');
    T.check('键盘：方向键让选中的小兔靠近灯', (await sc(T)).props[0].d === 5.5);
    await P.keyboard.press(' '); await P.keyboard.press('ArrowRight'); await P.keyboard.press('ArrowUp');
    const s = await sc(T); T.check('键盘：空格切换到灯，左右/上下移动', s.lamps[0].x === .5 && s.lamps[0].y === .5, JSON.stringify(s.lamps[0]));
    let tab = 0; for (let i = 0; i < 40 && tab === 0; i++) { await P.keyboard.press('Tab'); if (await P.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-k') === 'undo')) tab = i + 1; }
    T.check('键盘：Tab 能走到操作按钮', tab > 0);
    const hnd = await proj(T, 'C', 'handle'); await mouseDrag(P, hnd.x, hnd.y, hnd.x, hnd.y - 70, 12);
    const y = (await sc(T)).lamps[0].y; T.check('鼠标拖动灯头把手升高灯', y > .5 && y <= 1.5, y);
    const p0 = await proj(T, 'P'); await mouseDrag(P, p0.x + 260, p0.y + 160, p0.x + 380, p0.y + 160, 8);
    T.check('拖动空白处只转视角，不移动物体', (await sc(T)).props[0].d === 5.5);
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'keyboard+mouse', checks: T.log.checks }); await T.close(); }
  // 禁用存档
  { const T = await open(FILE, { w: 390, h: 844, touch: true, init: NO_STORAGE, reduce: true }); const P = T.page; await P.waitForTimeout(1200);
    T.check('禁用存档时首页正常', (await P.innerText('.hero')).includes('两倍'));
    await T.k('go-play'); await T.k('open-c1'); await enter(T); await T.k('closer', 6); await done(T, 'c1(无存档)', null);
    await T.k('settings'); T.check('设置页说明不能存档', (await P.innerText('[data-k="storage-state"]')).includes('不能存档'));
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'no-storage', checks: T.log.checks }); await T.close(); }
  // 手机横屏
  { const T = await open(FILE, { w: 844, h: 390, touch: true, reduce: true }); const P = T.page; await P.waitForTimeout(600);
    const a = await proj(T, 'P'), b = await proj(T, 'C');
    await touchDrag(P, a.x, a.y, a.x + (b.x - a.x) * .9, a.y + (b.y - a.y) * .9, 12);
    T.check('横屏：触摸拖动小兔', (await sc(T)).props[0].d < 6);
    await T.k('go-play'); await T.k('open-c1'); await enter(T);
    const sb = await P.locator('.stage3d').boundingBox(), db = await P.locator('.dock').boundingBox();
    T.check('横屏：舞台和操作区左右并排、都在屏内', sb && db && db.x >= sb.x + sb.width - 2 && sb.x + sb.width <= 844 && db.x + db.width <= 845, JSON.stringify([sb, db]));
    await T.k('closer', 6); await done(T, 'c1(横屏)', null);
    if (SHOTS) await T.shot(path.join(SHOTS, 'phone-landscape'), '01-横屏挑战');
    T.check('没有页面错误', T.log.errors.length === 0, T.log.errors.join(' | '));
    out.push({ run: 'phone-landscape', checks: T.log.checks }); await T.close(); }
  return out;
}

(async () => {
  const t0 = Date.now(), results = [];
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  /* 软件渲染很慢：平板尺寸保留完整动画（浮尘、呼吸光），其余尺寸用“减少动态效果”只在变化时重绘；逻辑完全相同 */
  for (const [w, h, tag, touch] of SIZES) { if (only && only !== tag && only !== 'sizes') continue; console.log('▶', tag, w + '×' + h); const t1 = Date.now(); results.push(await fullRun(w, h, tag, touch, tag === 'tablet')); console.log('  ', ((Date.now() - t1) / 1000).toFixed(0) + ' 秒', results[results.length - 1].checks.filter(c => !c.ok).length + ' 项失败'); }
  if (!only || only === 'special') { console.log('▶ 专项'); results.push(...await special()); }
  const s = summarize(results);
  console.log(`\n通过 ${s.pass} / ${s.pass + s.fail}（${((Date.now() - t0) / 1000).toFixed(0)} 秒）`); s.fails.forEach(f => console.log('  ✗', f));
  fs.writeFileSync(path.join(__dirname, only ? `results-${only}.json` : 'results.json'), JSON.stringify({ date: new Date().toISOString(), renderer: 'Chromium + SwiftShader（软件 WebGL）', ...s, results }, null, 1));
  process.exit(s.fail ? 1 : 0);
})();
