# 离子工坊 · 初三化学刷题样品

单个 [离子工坊.html](离子工坊.html) 即整个游戏。保存原文件后本地打开。**优先体验「化合价与化学式 → 离子拼装 → 01」和「常见元素 → 分子观测 → 01」。**

[怎么玩](使用说明.md) · [测试和美术评审](验收记录.md) · [性能数据](性能数据.json) · [原始题库](_src/bank.json) · [衍生清单](衍生清单.md) · [素材记录](素材记录.md)

| 首页 | 离子拼装 | 实时分子 |
|---|---|---|
| ![首页](截图/390x844/01-首页.jpg) | ![硫酸铵](截图/390x844/29-铵根.jpg) | ![氨](截图/390x844/27-NH3.jpg) |

![横屏组装](截图/1366x768/07-成功.jpg)

## 复现

在本目录下运行。常规打包和校验只需 Python 3.9+，不下载素材。输出文件名来自 bank.json 的 brand.title。

```sh
python _src/build.py
python _src/audit.py
```

以下命令需要 Node.js、Playwright 和 Chromium，按顺序运行可避免与帧率测量争用资源。用 `npm install --no-save playwright@1.66.0 three@0.171.0` 和 `npx playwright install chromium` 准备开发环境。运行成品无需这些依赖。

```sh
node _src/verify.cjs all
node _src/edge.cjs
node _src/perf.cjs
```

- 完整流程脚本刷新 4 组截图。快速预览脚本 `node _src/peek.cjs` 将画面写入 .work。edge.cjs 单独检查不可见、上下文丢失、复练和零星关卡。perf.cjs 用真实时间，运行约 1 分钟。
- 重做立体素材可运行 `node _src/render.cjs`。脚本用 Playwright 的本地路由提供开发用模块，对虚拟域的请求直接由本机文件响应。渲染完成再运行打包脚本。只渲染单个模型时可在命令后加 bot、dock 等名称。已提交渲染结果，常规打包无需重渲染。
- 扩展中文文本后用 `python _src/build.py 本机的NotoSansSC可变字体.ttf` 重新取子集，需 fontTools 和 Brotli。当前字形已经随工程提供。
- `bank.json` 是打包器直接读取的题库，`data.py` 仅记录本次样品的初始数据和空间坐标如何生成。编辑 JSON 后请勿运行 data.py 覆盖编辑。`audit.py` 的独立参考表针对本样品，换知识点时也须更新校验基准。

## 内容架构

brand 定义标题、学科、存档标识。packs 中每个内容包列出 modes，levels 保存题目 ID 顺序，seconds 为单题限时。elements 是符号与名称，ions 保存价数、原子团边界、符号与名称，valences 提供判断语境，substances 以规范化学式为键。中性化学式内部使用 ASCII 数据，界面按语义分别生成下标、右上电荷和正上方化合价。

- pair 和 symbol 使用元素符号 ID。每批配对最多四项，复练超过四项时自动分批。
- build 只允许有正负两种离子的现有化合物，pair 引用两个数据项。通过最大公约数求最简比。相同代数和不能替代最简比检查。模型与晶体结构不能互推。
- value 使用带语境的 ID。alias 的选项从已录入的真实化学式去重抽取。model 只列有 model 数据的分子，sites 存储三维坐标，bonds 三个数依次为两个原子索引和键级。
- 现成机制和题型范围内可以替换 JSON。新产品要换 brand.store，避免沿用原样品的记录，还应更新字体子集、单产品断言和说明。新元素的三维颜色、超出 1–3 的下标、可变化学反应都需要另写规则。
