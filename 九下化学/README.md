# 九下化学 · 三维互动课件

**接着做课件时，先查 [全册课题分配](课题分配.md)。** 已交付清单只列 37 份，下列四个专题待做。

[S03 从高炉炼铁到转炉炼钢](选题/S03.md)　[S04 氯碱工业](选题/S04.md)　[S05 古法制碱与制皂](选题/S05.md)　[S06 航天服材料与生命保障](选题/S06.md)

**G01–G20 正课 30 份、S01–S02 专题 2 份、R01–R05 复习 5 份，共 205 幕。** 本目录是一套可单独取出的离线成品和可编辑工程。交给 Claude 时从 [CLAUDE.md](CLAUDE.md) 和 [制作与验收](制作与验收.md) 开始。

![J11 · 饱和溶液与结晶第一幕的运行画面](views/J11/0-全景.jpg)

[按课号查找模型、分镜、教学数据和 205 幕实测图](课程导航.md)

## 直接看课件

下载后在浏览器本地打开 [总清单.html](总清单.html)。总清单与 [成品](成品) 放在同一级目录，单独一份成品 HTML 也能离线运行。GitHub 文件页用于查看及下载源文件。三维交互需启用 WebGL 2。

## 仅取本目录

在新目录的上一级运行以下命令。若已有完整仓库，直接进入九下化学即可。

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/a18502656182-arch/html-interactive-lessons.git chemistry-handoff
cd chemistry-handoff
git sparse-checkout set 九下化学
cd 九下化学
```

推荐 Git 检出目录。若使用归档文件，请选择支持 UTF-8 中文文件名的解压工具。若子目录名称出现乱码，请重新检出后再构建。

## 复现与检查

本次用 Node.js 24、npm、Three.js 0.171.0、esbuild 0.25.5 和 Playwright 1.62.1。建议使用同一 Node.js 主版本。首次安装开发依赖需联网。课件运行无需 Node.js、账号、AI 服务或服务器。

```sh
npm ci
npm run verify -- J11
npm run verify
```

- `npm run build -- J11 J12` 只生成指定课程，省略课号则整批构建。文件写到 dist/课号/lesson.html，不会直接写回「成品」。修改源代码时使用 build，验收通过后再另存新版本。
- `npm run verify` 重新生成并对照 [lessons.json](lessons.json) 中的 SHA-256，逐一核对原件与重建件。这个命令检验原始版本复现。修改代码后的结果需要重新验收，不能靠更新哈希代替验收。
- 浏览器测试可设置环境变量 CHROME_PATH 指向本机 Chrome 可执行文件，或运行 `npx playwright install chromium` 安装测试浏览器。使用具备 WebGL 2 的环境，单任务串行运行。

```sh
npm test -- J11
npm test
node tools/baseline.cjs
```

`npm test` 检查离线清单、逐幕渲染和已有读数断言，优先读取 dist，若没有构建件则读取成品。改代码后要先重新构建。设置环境变量 CAPTURE=1 可额外截取各幕最后一个测试点。最后一条命令需要先构建 J11–J16，专门检查基准课读数、留样还原与微观窗。测试记录写入 checks。新课需要自行补充读数、操作、视角、性能和测试设备记录。

## 目录与版本

|组别|课程|版本|可编辑工程|
|---|---|---|---|
|G01–G05|J01–J08|独立重制|[金属与材料](src/G01-G05-独立重制)|
|G06、S02|J09、J10、S02|微观 3D 精修|[溶液与电路板回收](src/G06-S02-微观3D)|
|S01|S01|微观 3D 标注修复|[侯氏制碱法](src/S01-微观标注修复)|
|G07–G09|J11–J16|**联动观察版，视觉与交互基准**|[溶液](src/G07-G09-联动观察)|
|G10–G13|J17–J22|联动观察版|[酸、碱与中和](src/G10-G13-联动观察)|
|G14–G17|J23–J27|联动观察版|[盐、化肥与探究](src/G14-G17-联动观察)|
|G18–G20、R01–R05|J28–J30、R01–R05|联动观察版|[化学与社会及复习](src/G18-G20_R01-R05-联动观察)|

- [views](views) 有 205 张逐幕全景或代表帧和 237 张基准课附图。早期微观课采用代表帧。可从 [35 幕操作说明](src/G07-G09-联动观察/课堂操作.md) 开始。src 下的逐板块核验、分镜和实测记录来自相应制作批次。历史记录中的设备及结果仅代表当批。
- [core](core) 包含共享渲染引擎、HDR 环境和三个内嵌“原课”按钮依赖的自制历史 HTML，位于 core/original。它们仅用于还原现有功能。J09、J10 用 g-build.cjs，S02 用同目录下的 build.cjs。J01 和 J02 使用 initial 脚本。J18 与 J20 构建时追加 J18/dry.json 和对应逻辑、共享第六幕断言。只统计 data.json 会少两幕。
- 已排除教材扫描件、外部配套课件、私人路径、对话记录、缓存、录屏、冗余旧稿和本机开发环境。教材事实的定位保留在分镜与结构化数据中。请由使用者私下提供后续课件指定的教材。

## 组件和素材

Three.js 的 [MIT 许可](core/THREE-LICENSE.txt) 和 [Lucide 许可](src/G07-G09-联动观察/LUCIDE-LICENSE.txt) 随相应工程保留。环境贴图为 Poly Haven 的 [University Workshop 2K HDR](https://polyhaven.com/a/university_workshop)，按 [CC0](https://polyhaven.com/license) 提供。底图来自本项目生成的实验室和工厂场景，器材架由项目模型渲染。依赖版本见 package-lock.json。第三方组件许可各自适用，不代表整套课程采用相同许可。
