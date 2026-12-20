/* 宣传封面：先用真实浏览器把成品操作到指定状态，截下 3D 画面（实际游戏画面），再排成 1080×1440（3∶4）封面。
   node tools/covers.js  → 每款 covers/ 下生成 cover-1.png（实验/钩子）、cover-2.png（玩法/探案），以及所用原始截图 raw-*.png */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { GL } = require('./testkit.js');
const ROOT = path.join(__dirname, '..');
const P = (prod, f) => 'file://' + path.join(ROOT, prod, 'dist', f);
const skipGuess = async p => { const b = p.locator('.modal button', { hasText: '先不猜' }); if (await b.count()) { await b.click(); await p.waitForTimeout(200); } };
const click = async (p, sel, n = 1) => { for (let i = 0; i < n; i++) { await p.click(sel); await p.waitForTimeout(60); } };
const seg = (p, v) => click(p, `.dock .ctl-row .seg [data-v="${v}"]`);
async function wire(p, a, b) { if (!(await p.locator('.wirepanel').first().evaluate(e => e.open))) await p.click('.wirepanel summary'); await p.selectOption('[data-k="wire-from"]', a); await p.selectOption('[data-k="wire-to"]', b); await p.click('[data-k="wire-add"]'); await p.waitForTimeout(60); }
const SHOTS = {
  '光影实验-影子变变变': { file: '影子变变变.html', shots: {
    a: async p => { await click(p, '[data-k=go-play]'); await click(p, '[data-k=open-c1]'); await p.waitForTimeout(300); await skipGuess(p); await click(p, '[data-k=freeze]'); await click(p, '[data-k=closer]', 6); },
    b: async p => { await click(p, '[data-k=open-lab]'); await p.waitForTimeout(300); await click(p, '.dock .seg [data-v=two]'); await click(p, '[data-view=side]'); await p.waitForTimeout(1500); } } },
  '光影探案-影子会说谎吗': { file: '影子会说谎吗.html', shots: {
    a: async p => { await click(p, '[data-k=go-cases]'); await click(p, '[data-k=open-K1]'); await click(p, '[data-k=start]'); await click(p, '[data-k=to-probe]'); await p.waitForTimeout(400); await click(p, '[data-k=closer]', 6); await seg(p, 'C'); await click(p, '[data-k=right]', 2); },
    b: async p => { await click(p, '[data-k=go-cases]'); await click(p, '[data-k=open-K1]'); await click(p, '[data-k=start]'); await click(p, '[data-k=to-probe]'); await p.waitForTimeout(300); await click(p, '.bench-tabs [data-v=big]'); await p.waitForTimeout(400); await seg(p, '4'); await click(p, '[data-k=right]', 2); },
    c: async p => { await click(p, '[data-k=go-cases]'); await click(p, '[data-k=open-K5]'); await click(p, '[data-k=start]'); await click(p, '[data-k=to-probe]'); await p.waitForTimeout(400); await seg(p, 'L'); await click(p, '[data-k=right]', 4); await seg(p, 'R'); await click(p, '[data-k=left]', 4); } } },
  '电路实验-点亮小灯泡': { file: '点亮小灯泡.html', shots: {
    a: async p => { await click(p, '[data-k=open-lab]'); await p.waitForTimeout(300); await click(p, '.dock .seg [data-v=parallel]'); await click(p, '[data-k=sw-SL]'); },
    b: async p => { await click(p, '[data-k=go-play]'); await click(p, '[data-k=open-c3]'); await p.waitForTimeout(300); await skipGuess(p); await click(p, '[data-k=mat-foil]'); await click(p, '[data-view=low]'); await p.waitForTimeout(1500); } } },
  '电路探案-谁关了另一盏灯': { file: '谁关了另一盏灯.html', shots: {
    a: async p => { await click(p, '[data-k=go-cases]'); await click(p, '[data-k=open-K2]'); await click(p, '[data-k=start]'); await click(p, '[data-k=to-probe]'); await p.waitForTimeout(400); await click(p, '[data-k=sw-SL]'); },
    b: async p => { await click(p, '[data-k=go-cases]'); await click(p, '[data-k=open-K2]'); await click(p, '[data-k=start]'); await click(p, '[data-k=to-probe]'); await p.waitForTimeout(300); await click(p, '[data-k=sw-SR]'); await click(p, '[data-k=box-reset]'); await click(p, '[data-k=to-bench]'); await p.waitForTimeout(300); await click(p, '.bench-tabs [data-v=master]'); await p.waitForTimeout(300); await seg(p, 'left'); await click(p, '[data-k=sw-SR]'); } } }
};
const COVERS = {
  '光影实验-影子变变变': [
    { tag: '光影实验室 · 实验篇', title: '影子变变变', hook: '同一只小兔，<br>怎么把影子变大一倍？', img: ['a'], cap: '虚线是“刚才”的影子：小兔只挪近了灯', chips: ['真 3D 小剧场，手指拖动就能做实验', '8 个实验挑战 + 自由实验台', '亲子出题 · 单文件离线'] },
    { tag: '光影实验室 · 实验篇', title: '影子变变变', hook: '从侧面看光路：<br>影子就是一段没有光的空间', img: ['b'], cap: '两盏灯、一只小兔：光里的浮尘，落在影子里就不亮了', chips: ['4 个视角随时切换', '灯能左右挪、上下升降、遮光', '无登录 · 无广告 · 不上传'] }],
  '光影探案-影子会说谎吗': [
    { tag: '光影实验室 · 探案篇', title: '影子会说谎吗', hook: '两张影子一模一样，<br>挪一下灯就破案了', img: ['a', 'b'], cap: '复原台甲（小兔挪近）vs 复原台乙（换成大兔）：同样 8 格宽，灯走一格，影子一个跑 3 格、一个跑 1 格', chips: ['5 个案件，每案都有复验', '亲手复原、亲手取证，乱点不能过关', '单文件离线 · 无广告'] },
    { tag: '光影实验室 · 探案篇', title: '影子会说谎吗', hook: '轮廓一样，<br>影子里面却不一样', img: ['c'], cap: '两盏灯叠出的影子：中间那 2 格最黑', chips: ['现场记录只给轮廓，证据要自己拍', '错的证据会告诉你哪里没对齐', '结案后家长页给一句追问'] }],
  '电路实验-点亮小灯泡': [
    { tag: '电力实验室 · 实验篇', title: '点亮小灯泡', hook: '给孩子两盏灯，<br>能做到想关哪盏就关哪盏吗？', img: ['a'], cap: '两条路各有开关：关掉左开关，右灯照样亮', chips: ['3D 实验板，拖一拖就能接线', '8 个电路挑战 + 自由实验台', '低压模拟，不碰真电'] },
    { tag: '电力实验室 · 实验篇', title: '点亮小灯泡', hook: '铝箔能接通吗？<br>放进缺口试试', img: ['b'], cap: '一次只换一件材料，亮不亮都记下来', chips: ['“查一查”帮你找断点', '电流光点沿整圈流动', '单文件离线 · 无广告'] }],
  '电路探案-谁关了另一盏灯': [
    { tag: '电力实验室 · 探案篇', title: '谁关了另一盏灯', hook: '同时熄灭的两盏灯，<br>真的接在同一条路上吗？', img: ['a'], cap: '暗盒看不见里面的线：只关左开关，两盏全灭', chips: ['4 个案件，每案都有复验', '暗盒测试 + 复原台对照', '修好了才能结案'] },
    { tag: '电力实验室 · 探案篇', title: '谁关了另一盏灯', hook: '再关另一边试一次，<br>答案就分开了', img: ['b'], cap: '复原台：左开关是总开关——只关右开关，左灯还亮', chips: ['一次只改一处，结果自动记下', '换件排查：一次只换一件', '单文件离线 · 无广告'] }]
};
function coverHTML(c, imgs) {
  const pics = imgs.map(f => `<img src="file://${f}">`).join('');
  return `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}body{width:1080px;height:1440px;font-family:"WenQuanYi Zen Hei","PingFang SC",sans-serif;color:#ece8e0;
  background:radial-gradient(120% 70% at 50% -10%,#232738 0%,#0e0f15 55%,#07080b 100%);padding:64px 60px;display:flex;flex-direction:column;gap:30px;overflow:hidden}
  .tag{font-size:30px;letter-spacing:6px;color:#efb260}.tag b{color:#ece8e0;font-weight:400;letter-spacing:2px}
  h1{font-size:${Math.min(78, Math.floor(940 / Math.max(...c.hook.split('<br>').map(x => x.length))))}px;line-height:1.25;font-weight:700;letter-spacing:2px;color:#fff}
  .pics{display:flex;gap:18px;flex:1;min-height:0}.pics img{flex:1;min-width:0;height:100%;object-fit:cover;border-radius:28px;box-shadow:0 0 0 2px rgba(255,255,255,.08),0 30px 70px rgba(0,0,0,.6)}
  .cap{font-size:26px;color:#b9bdc9;line-height:1.5}.cap i{font-style:normal;color:#8ee6da;border:1px solid rgba(95,212,196,.4);border-radius:8px;padding:1px 10px;margin-right:10px;font-size:22px}
  .chips{display:flex;flex-direction:column;gap:12px}.chip{font-size:30px;display:flex;gap:16px;align-items:center}.chip:before{content:"";width:14px;height:14px;border-radius:50%;background:#efb260;box-shadow:0 0 14px #efb260;flex:none}
  .foot{display:flex;justify-content:space-between;align-items:flex-end}.name{font-size:46px;font-weight:700;color:#ffd59a}.name small{display:block;font-size:24px;color:#8c91a0;font-weight:400;letter-spacing:4px;margin-top:6px}
  .series{font-size:24px;color:#6f7486;text-align:right;line-height:1.5}</style>
  <div class="tag">儿童互动科学馆 · <b>${c.tag}</b></div><h1>${c.hook}</h1><div class="pics">${pics}</div>
  <div class="cap"><i>实际游戏画面</i>${c.cap}</div><div class="chips">${c.chips.map(t => `<div class="chip">${t}</div>`).join('')}</div>
  <div class="foot"><div class="name">《${c.title}》<small>3D 互动科学课件</small></div><div class="series">适合小学中高年级<br>家长陪玩更好</div></div>`;
}
(async () => {
  const b = await chromium.launch({ args: GL });
  for (const [prod, cfg] of Object.entries(SHOTS)) {
    const out = path.join(ROOT, prod, 'covers'); fs.mkdirSync(out, { recursive: true });
    const raw = {};
    for (const [k, fn] of Object.entries(cfg.shots)) {
      const ctx = await b.newContext({ viewport: { width: 1366, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
      const p = await ctx.newPage(); await p.goto(P(prod, cfg.file)); await p.waitForTimeout(900);
      await fn(p); await p.waitForTimeout(700);
      await p.evaluate(() => { document.querySelectorAll('.viewbar,.hud3d').forEach(e => e.style.display = 'none'); });
      raw[k] = path.join(out, `raw-${k}.png`); await p.locator('.stage3d').first().screenshot({ path: raw[k] });
      await ctx.close();
    }
    for (const [i, c] of COVERS[prod].entries()) {
      const ctx = await b.newContext({ viewport: { width: 1080, height: 1440 } }); const p = await ctx.newPage();
      const html = path.join(out, `cover-${i + 1}.html`); fs.writeFileSync(html, coverHTML(c, c.img.map(k => raw[k])));
      await p.goto('file://' + html); await p.waitForTimeout(300); await p.screenshot({ path: path.join(out, `cover-${i + 1}.png`) }); fs.unlinkSync(html);
      await ctx.close();
    }
    console.log('✓', prod);
  }
  await b.close();
})();
