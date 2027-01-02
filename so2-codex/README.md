# 硫和二氧化硫 · 高中化学 3D 互动课件

双击 [硫和二氧化硫.html](硫和二氧化硫.html)，用支持 WebGL 2 的现代浏览器离线打开。只需这一个文件。点击底部“连播”可从当前步骤连续播放，默认在动手处停下。拖动时间轴或点击章节可以跳转。按住粉色按钮或拖动滑杆改变条件。拖动三维画面旋转，滚轮缩放，双击复位。手机上点“记录本”查看题目。

[36 张课堂截图](验收/截图索引.html) · [制作自测记录](验收报告.md)

## 工程

从交接分支 `claude/so2-handoff` 的 `d33ba7e` 复制。保留原始 `lesson/`、`engine/`、规格、构建器、参考图和素材。改动集中在三个场景与共用绘制函数，入口调整了实验台景深。原化学脚本与四组操作检查均保留。没有声音、导出功能或额外课堂入口。

- `scenes/lab.js` 绘制通风橱与八组装置，按当前实验切换。最多三件器皿用物理透射，其他使用环境反射、边缘高光和透明层。
- `scenes/mic.js` 用实例化球体表达七种微观过程，按原模型的反应进度重排原子。
- `scenes/vol.js` 生成连续地形、天空、湖、采硫点与反应路径。
- `scenes/fx.js` 提供几何体、实例化粒子、烟雾和火焰。动画由原引擎的单一循环驱动，隐藏时停止推进。

## 构建与复查

在本目录用 Node.js 24 执行下列 PowerShell 命令。测试机用 Playwright 1.57 与 Chromium，Windows 设置 GPU=1 时调用 Chromium 的 D3D11 路径，省略时沿用交接脚本的 SwiftShader。构建只需要本地素材和已安装依赖。

```powershell
npm install
npx playwright install chromium
node build.mjs
node check/chem.mjs
node check/molecules.mjs
$env:GPU='1'
foreach ($n in 1..4) {
  $env:PART=$n
  node check/shot.cjs check/play.js 1600 900
}
node check/shot.cjs check/phone.js 390 844
node check/shot.cjs check/metrics.js 1600 900
$env:Q='.6'
node check/shot.cjs check/flow.js 1366 768
$env:Q='1'
$env:OUT='check/out/验收'
node check/shot.cjs check/evidence.js 1600 900 | Tee-Object -FilePath check/out/evidence.txt
node check/gallery.mjs
```

## 素材与依据

沿用交接包记录的来源。全景、岩石纹理和实物扫描来自 [Poly Haven](https://polyhaven.com/)（CC0），字体为思源黑体、霞鹜文楷（SIL OFL 1.1），[three.js r171](https://github.com/mrdoob/three.js/blob/r171/LICENSE) 使用 MIT 许可。交接包未附每张全景的原始链接。本版没有新增网上下载的素材。玻璃器皿、火焰、粉末、液面、分子、仪表及其余程序纹理由代码生成。

教学内容沿用交接稿。火山的构图与色彩参考仓库 `codex/g71-75-materials` 中 G01 的《04 参考课件 · 深圳 · 火山伤害事件调查》图 13、14、15，仅看图，未把实拍图片嵌入课件。
