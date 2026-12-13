# 极境科考

八年级生地会考知识点复习样品。下载 [极境科考.html](极境科考.html) 原始文件即可使用，不需要源码目录、服务器、账户或网络。手机请先阅读[使用说明](使用说明.md)。

| 基地 | 省级行政区 | 人体八大系统 |
|:---:|:---:|:---:|
| ![基地](验收/390x844/01-首页.jpg) | ![地理配对](验收/390x844/地理-02-配对.jpg) | ![生物投放](验收/390x844/生物-06-投放.jpg) |

- [使用说明](使用说明.md) · [内容依据和素材记录](内容与美术.md) · [可衍生的主题和成本](衍生清单.md)
- [功能、三轮审美、限制和性能](验收/验收报告.md) · [性能原始记录](验收/性能.json)
- [竖屏截图](验收/390x844) · [1366 × 768](验收/1366x768) · [1920 × 1080](验收/1920x1080)

## 源码与离线构建

以下命令在本目录运行。常规构建用 Python 3.9 以上标准库，仓库内已包含渲染图和字体子集。发布只需双科版一个 HTML 文件。

```sh
python _src/build.py
```

### 如何换题库

`_src/geo.json` 与 `_src/bio.json` 是两个独立内容包。关卡、配对、错题本和卡片共用 `_src/game.js`。HTML 中的内容数据是打包时写入的快照，修改 JSON 后须重新打包。示例命令在本机开发目录生成独立学科的验证文件。不需要修改玩法代码。

```sh
python -c "from pathlib import Path; Path('.work').mkdir(exist_ok=True)"
python _src/build.py --packs geo --out .work/geo.html --label "八年级 · 地理会考"
python _src/build.py --packs bio --out .work/bio.html --label "八年级 · 生物会考"
node _src/standalone.cjs
```

1. 复制任一 JSON，换用新的小写英数字文件名及包 id。包 id 和每题 id 决定进度归属，同一内容包改版宜保持稳定。`title` 是科目，`topic` 是专题，`entity` 是名称列标题，`fields` 是右列配对考点。`icon` 可用 peak、pulse、book、bolt 等已定义线性图标。
2. `items` 每项有唯一 `name`、`id`、`values`、`group` 和 `image`。`values` 的顺序与 `fields` 一致，同一列应唯一且与其他行互斥。采用同义名称时请放入同一条目。系统会为判断题抽取别行的值作为干扰信息，作者须核对干扰信息确实不能成立。
3. `sort` 是分类题标题，`group` 从 0 开始索引 `categories`。至少四类。可通过 `clue` 指定用该列的值作分类线索，未设置时使用名称。`functions` 可选，顺序对应类别。`note` 用于卡背补充。`basis` 索引 `refs`，正文出处仅保留在源文件。
4. `image` 引用 assets 中无后缀的 WebP 名称。可先复用 compass、radio、case。增加新图、新汉字或新符号后，需重新生成子集。先安装 fontTools 和 Brotli，再执行 `python _src/build.py "本地的NotoSansSC可变字体.ttf" --packs 新包名 --label "新标题"`。该命令会更新项目共用的 field.woff2，交付双科版时用两个包重新生成子集。
5. 每六行一关，末关至少两行，避免出现单项配对。只接受项目作者核验过的短文本 JSON，不提供运行时导入陌生题库。新的内容包需要重新检查断行、配对唯一性和课标。原版的关卡名适用于前六关，后续按序编号。

### 重渲染与测试

重渲染仅用于继续制作模型，建议独立 Python 3.11 开发环境。已渲染的 WebP 可以直接重新打包。自动测试使用 Node.js、Playwright 1.66.0 与 Chromium。正式游戏运行时无需它们。

```sh
python -m pip install bpy==4.3.0 "numpy<2"
python _src/studio.py hero peaks station ridge gear specimens
python _src/build.py
python _src/audit.py
node _src/verify.cjs
node _src/contact.cjs
node _src/performance.cjs
```

- studio.py 也可单独指定 `model=heart`，参数列表见脚本末尾。所有对象由数学几何、材质和灯光参数生成，没有被遗漏的模型下载步骤。
- verify.cjs 默认执行全流程及三套截图。追加 quick 只跑快速功能测试，views 只刷新三套画面。observer.cjs 根据题库和可见文字判题，不读取游戏状态。preview.cjs 供开发阶段抽查首页和主要场景，使用前先创建 .work。
- performance.cjs 需单独运行，自动启用 CPU 四倍降速。测试使用真实时间，不要和大量渲染或截图任务同时运行。验收输出中的答题速度是自动化脚本速度，不代表真实学生的成绩。
