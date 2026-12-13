# 词旅飞行社 · KET / PET 备考词汇

环游世界冒险主题的离线词汇样品。**备考练习，非官方。** 在仓库下载[单文件 HTML](词旅飞行社.html)，保存到本地用浏览器打开。题库、字体和美术都已打包。游戏运行时无需服务器。

| 首页 | 航线地图 | 例句补空 |
|---|---|---|
| ![风帆空港](验收/390/01.jpg) | ![航线地图](验收/390/17.jpg) | ![雾松山谷](验收/390/10.jpg) |

[家长使用说明](使用说明.md) · [验收记录](验收/测试记录.md) · [衍生清单](衍生清单.md) · [独立题库](_src/vocabulary.json) · [原始帧率数据](验收/性能数据.json)

## 内容边界

引用依据为剑桥公开的 [A2 Key 词汇表](https://www.cambridgeenglish.org/Images/506886-a2-key-2020-vocabulary-list.pdf)及 [B1 Preliminary 词汇表](https://www.cambridgeenglish.org/Images/506887-b1-preliminary-vocabulary-list.pdf)，均为 2025 年 8 月版。未在产品中嵌入官方 PDF、标志、例句、版式或试题。JSON 中包级记录版本、PDF 地址与 SHA-256，各词标明 PDF 页码、词条写法、原列词性、本题采用的词性。按词表收录范围选择，不能从中推断某个单词只属于某一级，也不能推断真题频率。

A2 包含旅行交通、校园学习、食物市集、城市地点，B1 用自然环境演示切包。每个话题 20 词。按题境自写中文释义与英文例句，空格以单个下划线标记，每题配三个指定同词性干扰项。中文释义仅给本题所用词义，例如 flight 取航班，lift 取电梯。词表有多个写法时本样品采用一个目标拼写，例如 exam 对应 examination/exam，maths 对应 maths/mathematics，cafe 对应 cafe/café。

## 美术和授权来源

| 资源 | 来源及制作方式 |
|---|---|
| bird.webp | 本项目原创飞行信使，飞行帽、铜框护目镜、围巾、背包和羽翼。由 model.js 的 bird 函数从基础几何体搭建 |
| jet.webp | jet 函数的原创飞机，机场停机坪也使用同一模型 |
| air.webp | airport 函数搭建航站楼、控制塔、跑道和风向袋 |
| school.webp | school、clock 函数制作钟楼、校舍、台阶和绿化 |
| market.webp | market 函数制作棚架、水果车、彩旗和橘子招牌 |
| city.webp | city 函数制作商业街、巴士和道路 |
| wild.webp | wild 函数制作雪峰、溪流、木屋、风机和树林 |
| 公共材质和地图 | island、tree、bush 等生成地形和绿植。所有地区均为虚构组合，不描绘国家边界，不使用真实地标照片。UI、云彩、飞行轨迹、光点与反馈全部由本项目 CSS 及内联 SVG 绘制 |
| 字体 | Noto Sans SC 的可变字体子集及 Fredoka SemiBold 600，SIL OFL 1.1。版权与许可全文在游戏头部注释。仓库中可查 [Noto SC](../../游戏课件/_src/fonts/NotoSC-OFL.txt) 和 [Fredoka](../../游戏课件/_src/fonts/Fredoka-OFL.txt) 原许可 |
| 音效与语音 | 操作、答题、点亮反馈均由 Web Audio 实时合成。英语仅调用 localService 为真的本机英文语音，未分发系统语音引擎和录音 |

所有模型由本项目源码程序化生成，没有外购模型、第三方角色、素材包或生成式图片。建模工具为 Three.js 0.172.0，渲染工具为 Blender 4.3.0 的 Python 模块与 Cycles。工具只用于开发。七张素材采用同一主光方向（左上前方，向量 -5,9,5）、暖色主光、冷色轮廓光和天光，16 采样降噪，正交镜头，透明 WebP。相机为角色和飞机单独调整构图。运行时使用 2.5D 层叠、视差和动画，不运行实时三维渲染器。

## 构建和复测

在本目录执行。只重新打包需要 Python 3.9+ 标准库，及本仓库已追踪的字体和许可文件。若新增中文，可传入本机 Noto Sans SC 可变字体 TTF 路径重做子集，需 fontTools 和 Brotli。

```sh
python _src/build.py
python _src/audit.py
python _src/audit.py A2词表.pdf B1词表.pdf
node _src/shots.cjs final
node _src/check.cjs final
node _src/perf.cjs
```

第二条检查本地数据。第三条需要 pypdf 和对应版本的两份 PDF，按官方链接下载并传入实际路径。检查 SHA-256 后逐条对页码、原词条及词性。Playwright 1.66.0 和对应 Chromium 用于最后三条命令。性能脚本应在无其他重任务时单独执行。自动化截图含随机抽题，文件编号见验收记录。

重新制作模型时，先创建 .work 临时目录，在开发环境安装 three@0.172.0 和 Playwright，在 Python 3.11 虚拟环境中安装 bpy==4.3.0 和 numpy==1.26.4。使用以下 PowerShell 命令。

```powershell
New-Item -ItemType Directory -Force .work
$env:DUMP = '1'
node _src/render.cjs
python _src/bake.py bird air school market city wild jet
python _src/build.py
```

render.cjs 仅在建模时临时启动回环服务，导出网格、法线、材质、相机矩阵到 .work。省略 DUMP 会在素材目录生成 WebGL 快速预览，最终版本使用 bake.py 的 Cycles 输出。交付的模型源文件为程序化几何源码，未另存 .blend 文件。修改内容时先备份 JSON，保留当前数据结构，注意更新干扰项、核对词性和页码，并重新打包验证。
