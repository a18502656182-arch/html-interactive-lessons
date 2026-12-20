/* 体积与首次可交互时间：从打开文件到首页 3D 画面画出第一帧、首页按钮可点击。
   测量环境：本机无头 Chromium + SwiftShader 软件渲染（没有显卡），数字只代表这台机器，真机需另测。每款测 3 次取中位数。 */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { GL } = require('./testkit.js');
const ROOT = path.join(__dirname, '..');
const PRODS = { '光影实验-影子变变变': '影子变变变.html', '光影探案-影子会说谎吗': '影子会说谎吗.html', '电路实验-点亮小灯泡': '点亮小灯泡.html', '电路探案-谁关了另一盏灯': '谁关了另一盏灯.html' };
(async () => {
  const b = await chromium.launch({ args: GL });
  for (const [prod, f] of Object.entries(PRODS)) {
    const file = path.join(ROOT, prod, 'dist', f), times = [];
    for (let i = 0; i < 3; i++) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
      await p.goto('file://' + file);
      await p.waitForFunction(() => { const c = document.querySelector('.stage3d canvas.gl'); return c && c.width > 0 && document.querySelector('.entry .btn.primary'); }, null, { timeout: 30000 });
      const t = await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now())))));
      times.push(Math.round(t)); await ctx.close();
    }
    times.sort((a, b) => a - b);
    const out = { bytes: fs.statSync(file).size, ttiMs: times[1], runs: times, env: '无头 Chromium + SwiftShader 软件 WebGL，390×844，本机' };
    fs.writeFileSync(path.join(ROOT, prod, 'tests', 'perf.json'), JSON.stringify(out, null, 1));
    console.log(prod, (out.bytes / 1024).toFixed(1) + ' KB', out.ttiMs + ' ms');
  }
  await b.close();
})();
