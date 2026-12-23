# 双课件源码

在本目录执行下面这一条命令即可重新生成上一级目录的两个 HTML 文件。已有同名产物会被更新。使用 Node.js 18 或更新版本，实测 Node.js 24.19.0。无需 npm install 或联网。

```powershell
node build.cjs
```

- `build.cjs` 读取两份内容文档的题目、讲解和步骤，嵌入资料、样式、三维引擎及交互逻辑。
- `base.js` 和 `events.js` 包含舞台、相机、触控、导航、自测、存档和重绘调度。`style.css` 定义布局。
- `heart.js` 调用随附循环模型，驱动组织、瓣叶、微粒、波形、心音与挑战。默认 0.2 倍速便于观察。电信号和心音使用教学合成。
- `views.js` 直接使用给定网格、轴线参数、图线、面分组、步骤及积木投影算法。铸铁、加工面和木纹用着色器实现。光照与接触阴影使用程序近似。
- `three.js` 是含 RoundedBoxGeometry 的 Three.js r171 本地生产依赖，许可见 `THREE-LICENSE.txt`。代码和许可会写入两个单文件。
- 原始资料放在 `资料/`。心脏的浏览器运行数据在 `mesh.bin` 与 `mesh.json`。已随源码提供，无需重新计算。若替换了相同结构的原始 GLB，可在安装 NumPy 与 SciPy 的 Python 环境中先执行 `python bake.py`，再运行打包命令。bake.py 将顶点量化，估算局部遮蔽、冠状血管邻近度等材质属性。
- 单文件使用 WebGL 2。双击 HTML 即可使用。简单的文件预览器可能不运行脚本，请用完整浏览器打开。心音由浏览器的 Web Audio 在点按听诊开关后合成。
- 进度保存在当前浏览器对当前文件开放的 localStorage。存储键为 `codex.heart.real.v1` 和 `codex.views.real.v1`。移动文件、换浏览器、无痕窗口或禁用本机存储时，进度可能不会保留。
