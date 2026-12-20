# 儿童互动科学馆 · 首发 4 款 3D 课件

只在本地制作，未对外发布。每款都是单个离线 HTML 文件，双击即可打开（需要支持 WebGL 的浏览器）。

| 课件 | 成品 | 内容 | 封面 | 文档 |
|---|---|---|---|---|
| 光影实验《影子变变变》 | `光影实验-影子变变变/dist/影子变变变.html` | 8 个实验挑战 + 自由实验台 + 出题 | `covers/` | `docs/` |
| 光影探案《影子会说谎吗》 | `光影探案-影子会说谎吗/dist/影子会说谎吗.html` | 5 个案件 × 主案 + 复验 + 出题 | `covers/` | `docs/` |
| 电路实验《点亮小灯泡》 | `电路实验-点亮小灯泡/dist/点亮小灯泡.html` | 8 个电路挑战 + 自由实验台 + 出题 | `covers/` | `docs/` |
| 电路探案《谁关了另一盏灯》 | `电路探案-谁关了另一盏灯/dist/谁关了另一盏灯.html` | 4 个案件 × 主案 + 复验 + 出题 | `covers/` | `docs/` |

每款 `docs/` 下有：家长使用说明、上架文案与 15 秒分镜、授权记录、测试报告（含体积、首次可交互时间、已知限制、未测环境）。三轮改进记录见 `评审记录.md`。

## 目录
```
00-原始策划/          委托方提供的规格和提示词（原样保留）
shared/               四款共用：界面框架 core、three.js、光影模型与 3D、电路模型与 3D、案件页样式
  light/              Shadow 投影模型、幕布绘制、展厅 3D 美术、3D 舞台、界面件
  circuit/            Circuit 电路模型、实验板 3D 美术、3D 舞台、界面件
<每款>/src/game.js    玩法与页面（判题、进度、存档）
<每款>/data/          关卡/案件内容数据
<每款>/tests/         端到端测试 e2e.js、结果 results.json、独立核对结果、体积与首开时间
tools/                构建、独立科学核对、测试工具、封面、文档生成
_2D初版-已弃用/        第一版 2D 作品，仅作存档
```

## 复现
```
python3 tools/build.py 光影实验-影子变变变 光影探案-影子会说谎吗 电路实验-点亮小灯泡 电路探案-谁关了另一盏灯
python3 tools/verify_light3d.py; python3 tools/verify_lightcase.py; python3 tools/verify_circuitlab.py; python3 tools/verify_circuitcase.py
cd 光影实验-影子变变变 && node tests/e2e.js --shots     # 其余三款同理
node tools/measure.js     # 体积与首次可交互
node tools/covers.js      # 封面
python3 tools/docs.py     # 文档
```
构建脚本把共享代码、three.js 和内容数据全部打进一个 HTML，并检查没有任何外部网址。

## 还没做到的
- 没有在任何真机（手机、平板、微信内置浏览器）上验证；所有测试都在无头 Chromium + 软件渲染下完成。
- 没有真实儿童试玩。
- 未部署、未发布。
