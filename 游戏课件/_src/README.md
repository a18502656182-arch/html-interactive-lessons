# 课堂游戏的源文件

在这个目录运行 `python build.py`。使用 Python 3.9+ 标准库与仓库里的字体子集，离线写出上一级两款成品和 `_design/design-system.html`。每份 HTML 都可单独复制。构建会校验单词和图集的键完全一致，检查未替换的模板位及外链。请直接改源文件后构建。

- `*.src.html` 保留游戏的规则、事件、设置、音频合成和 HTML 结构。
- `art/studio.py` 从 `../_design/Art Bible.md` 提取配色并生成 CSS 变量、SVG 图形、三视和表情。`world.py` 画场景与道具，`words.py` 画词图。`spec.py` 用同样的角色和样式生成标注稿。游戏截图存在时自动嵌入标注稿，否则使用构图底稿。
- `art/ui.css` 为基础组件，`common.css` 和 `motion.js` 为共用布局、动画与反馈，其余样式按游戏分开。1600 × 900 时 1rem 为 1px。≤1.48 的宽高比切换到窄屏构图。
- `fonts` 随仓库带三个字体家族和许可。已有子集足够直接构建。新增汉字时可用 FontTools 和 Brotli 运行 `python qa/subset.py <字体目录>`。该目录需包含 Google Fonts 的 Noto Sans SC 可变字重原文件（存为 noto.ttf）及 ZCOOL KuaiLe Regular（存为 kuai.ttf），标题字需同步更新脚本字表。

## 浏览器复核

独立测试依赖为 Node.js、Playwright 和 Chromium。可在本目录运行 `npm install --no-save --package-lock=false playwright@1.66.0` 和 `npx playwright install chromium`。测试依赖不进入产品。以下命令从本目录执行。

|命令|用途|
|---|---|
|`python qa/audit.py`|校验离线资源、成品与文档的本地链接、截图数量与尺寸、标注稿中嵌入的图片是否与交付 PNG 相符。|
|`node qa/regression.cjs`|从 Git 读取 b3b5318 原版并回放两作单人、PK、复练和键位。需有该提交的完整历史。仅压缩倒数与反馈延时，锁定按真实时钟验证。|
|`node qa/mappings.cjs`|临时副本在判题入口记录每个键的实际分派，另打开成品，用虚拟时钟快进 61 秒检查定时结算。|
|`node qa/teaching.cjs`|临时副本暴露内部纯函数，逐音比对谱表、加线与 MIDI，逐词比对图，走真实超时、全屏、模拟双指和语音分支。|
|`node qa/layout.cjs`|四档视口检查混合全音域、钢琴、粘贴长词、木牌、触摸命中和拼合。|
|`node qa/performance.cjs`|实际时长各答 20 题，CPU 2 倍降速，按每五题汇总 rAF 吞吐与帧间隔，覆盖 qa/perf.json。请单独运行。追加参数 piano 或 phonics 可只测该款，另写对应文件。|
|`node qa/shots.cjs 3`|按真实时间截图。参数 1、2 临时留在 qa/.work；3 是交付目录，可重复迭代覆盖。可通过 CAPTURE_ONLY 指定 piano 或 phonics。|
|`node qa/sheets.cjs 3`|生成两张彩色、两张灰度拼图，供人工比对。|
|`python build.py` 和 `node qa/spec.cjs`|截图后重建并复查离线标注稿，检查 10 块实拍图、75 张词图和 36 个组件状态。|

临时截图、旧版副本和中间文件都在忽略的 `qa/.work` 下。局内出题、粒子及截图时刻有随机差异。功能回放比较相对正误、数值及题目集合，不要求两局抽到同一个词。
