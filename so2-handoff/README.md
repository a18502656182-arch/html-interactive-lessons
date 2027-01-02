# 《硫和二氧化硫》制作包

高中化学必修二第五章第一节，一课时。主线是查明伊真火山的伤害事件：谁伤了矿工，又把湖水变成强酸。

内容取自仓库 `codex/g71-75-materials` 分支的 `高中化学/G01 · C2-5.1-1 硫和二氧化硫`：主线和 pH 放置数据来自深圳课件与教学设计，知识点和例题来自步步高课件与讲义，试管实验参考金牌学案。

## 文件

| 位置 | 内容 | 能不能改 |
|---|---|---|
| `lesson/` | 讲稿、题目、图解、化学计算 | 不改 |
| `engine/` | 进度条、记录本、标注、圆窗、教师工具、镜头、后期 | 不改 |
| `scenes/` | 三维场景，现在是灰盒 | 全部重做 |
| `app.js` | 入口，曝光、景深、素材读取 | 可以改 |
| `assets/` | 全景、贴图、模型、字体 | 可以加 |
| `check/` | 化学核对、操作检查、截图 | 可以加，不要删 |
| `reference/` | 两节已定稿课件的画面，和本课灰盒 | 只看 |
| `SPEC.md` | 画面规格 | 不改 |
| `PROMPT.md` | 给 Codex 的提示词 | 不改 |

## 构建和检查

```
npm i
node build.mjs
node check/chem.mjs
npm i -D playwright
npx playwright install chromium
```

操作检查分四组，`PART` 取 1、2、3、4。Mac、Linux：`PART=1 node check/shot.cjs check/play.js 1600 900`。Windows PowerShell：`$env:PART=1; node check/shot.cjs check/play.js 1600 900`。

自己写截图脚本也用 `check/shot.cjs`，脚本里可以用 `shot('名字')`、`ev(函数)`、`p`（playwright 页面）。跳到任意时刻用 `APP.seek(第几步-1, 秒)`；跳到动手段用 `APP.seek(i, 1e6); APP.setX(0～1)`。图片在 `check/out/`。

改了文字以后才需要重跑 `python fonts.py`（要装 fonttools 和两种字体），一般用不到。

## 现有素材

- 全景：`room` 房间、`day` 白天、`night` 夜空，`_hi` 是正前方 ±62° × ±38° 的高清部分。按 x/(1+x) 压缩，用 `engine/pano.js` 的 `DEC` 还原；`engine/kit.js` 的 `backdrop` 已经处理好。
- 贴图：`ash` 火山灰碎石、`rock` 岩壁，`n` 结尾是法线。
- 模型：`mountainside`、`rock_face_01`、`namaqualand_cliff_02`、`boulder_01`、`namaqualand_boulder_05` 岩石，`wicker_basket_01` 竹筐，`old_gas_mask` 防毒面具，`fishermans_hat` 帽子。都是实物扫描，G.mdl 的默认单位是 1 cm。

玻璃器皿、溶液、分子的成熟写法可以看 `claude/neutralization-lesson` 分支的 `neutralization/src/lab.js` 和 `micro.js`。

素材来源：Poly Haven（CC0）；思源黑体、霞鹜文楷（SIL OFL 1.1）；three.js（MIT）。

## 已核对

灰盒版本的化学核对和四组操作检查全部通过。没有测：真实显卡的流畅度、真机手机、教室触屏。

## 已知的示意处理

- 第 6 步 pH 放置数据来自课件；两点之间是直线连接。
- 第 5 步 pH 按 1 体积试管溶解的 SO₂ 估算，只看趋势。
- 品红分子、第 8 步红色深浅、第 10 步分子数目是示意。
