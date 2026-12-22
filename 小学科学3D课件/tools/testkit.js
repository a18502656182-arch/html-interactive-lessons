/* 共用测试工具：真实 Chromium（Playwright），记录断言、控制台错误和外部请求 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

/* 无显卡的测试机用 SwiftShader 软件渲染 WebGL；真机走硬件 GPU */
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const SIZES = [[390, 844, 'phone', true], [768, 1024, 'tablet', true], [1366, 768, 'laptop', false], [1920, 1080, 'desktop', false]];

async function open(file, opt = {}) {
  const o = { viewport: { width: opt.w || 390, height: opt.h || 844 }, hasTouch: !!opt.touch, isMobile: !!opt.mobile, deviceScaleFactor: opt.dpr || 1, reducedMotion: opt.reduce ? 'reduce' : 'no-preference' };
  /* persist：用真实的磁盘配置（和普通用户一样），不用无痕窗口 */
  const dir = opt.persist ? fs.mkdtempSync(path.join(require('os').tmpdir(), 'kejian-')) : null;
  const browser = opt.browser || (dir ? null : await chromium.launch({ args: GL }));
  const ctx = dir ? await chromium.launchPersistentContext(dir, Object.assign({ args: GL }, o)) : await browser.newContext(o);
  if (opt.init) await ctx.addInitScript(opt.init);
  const page = await ctx.newPage();
  const log = { errors: [], external: [], checks: [] };
  page.on('pageerror', e => log.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) log.external.push(u); });
  await page.goto('file://' + path.resolve(file));
  await page.waitForTimeout(400);
  const T = {
    page, ctx, browser, log,
    async k(s, n = 1) { for (let i = 0; i < n; i++) { await page.click(`[data-k="${s}"]`, { timeout: 5000 }); await page.waitForTimeout(70); } },
    async modal(label) { await page.click(`.modal button:has-text("${label}")`, { timeout: 5000 }); await page.waitForTimeout(140); },
    async back() { await page.click('[data-k="back"]'); await page.waitForTimeout(120); },
    async state(fn) { return page.evaluate(fn); },
    check(name, ok, detail) { log.checks.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); if (!ok) console.log('  ✗', name, detail === undefined ? '' : detail); },
    async say() { const t = await page.$$eval('.say', els => els.map(e => e.innerText)); return t.join(' | '); },
    async shot(dir, name) { fs.mkdirSync(dir, { recursive: true }); await page.screenshot({ path: path.join(dir, name + '.png') }); },
    async close() { await ctx.close(); if (browser && !opt.browser) await browser.close(); if (dir) fs.rmSync(dir, { recursive: true, force: true }); }
  };
  return T;
}
/* 真实触摸拖动：通过 CDP 下发 touchStart / touchMove / touchEnd */
async function touchDrag(page, x1, y1, x2, y2, steps = 10) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(150);
}
async function mouseDrag(page, x1, y1, x2, y2, steps = 10) {
  await page.mouse.move(x1, y1); await page.mouse.down();
  for (let i = 1; i <= steps; i++) await page.mouse.move(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps);
  await page.mouse.up(); await page.waitForTimeout(150);
}
async function center(page, sel) { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; }
const NO_STORAGE = () => { const thrower = () => { throw new Error('storage disabled'); }; try { Object.defineProperty(window, 'localStorage', { get: thrower, configurable: true }); } catch (e) { } };
function summarize(results) {
  let pass = 0, fail = 0; const fails = [];
  results.forEach(r => r.checks.forEach(c => { if (c.ok) pass++; else { fail++; fails.push(`[${r.run}] ${c.name} ${c.detail}`); } }));
  return { pass, fail, fails };
}
module.exports = { GL, open, touchDrag, mouseDrag, center, NO_STORAGE, SIZES, summarize };
