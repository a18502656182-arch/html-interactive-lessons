# 《硫和二氧化硫》3D 互动课件

高中化学必修二第五章第一节，一课时，12 步。双击 `硫和二氧化硫.html` 即可离线打开，5 MB 左右。

主线是查明印度尼西亚伊真火山的伤害事件：蓝色火焰烧出了什么，湖水为什么是强酸。讲稿、题目、图解、化学计算和界面与 `so2-handoff/` 完全相同，可以和按同一份资料制作的其他版本直接对比画面。

## 场景

- 火山口（`scenes/vol.js`）：地形、酸湖、蓝色火焰、蒸汽、硫黄矿、冷凝管道，可以从深夜拖到白天。
- 实验台（`scenes/lab.js`、`mat.js`、`glass.js`）：八套装置。玻璃、溶液、烟雾、火焰各有自己的材质。
- 微观世界（`scenes/mic.js`）：六个圆窗和一个主场景，原子只重新组合，数目不变。

## 构建和检查

```
npm i
node build.mjs
node check/chem.mjs
PART=1 node check/shot.cjs check/play.js 1600 900
```

`PART` 取 1 到 4，分四组。机器慢时加 `Q=.22` 降低测试时的清晰度。

## 已测和没测

- 化学核对 16 项、操作检查 43 项全部通过。12 步逐张看过截图，手机竖屏看过 3 步。
- 没有测：真实显卡的流畅度、真机手机、教室触屏。火山口是最重的场景，配置较低的电脑会自动降低清晰度。

## 示意处理

- 第 6 步的 pH 放置数据来自课件，两点之间用直线连接。
- 第 5 步的 pH 按 1 体积试管溶解的 SO₂ 估算，只看趋势。
- 品红分子、红色深浅、第 10 步的分子数目、火山口的具体地形是示意。

## 来源

- 内容：仓库 `codex/g71-75-materials` 分支的 `高中化学/G01`。
- 全景（poly_haven_studio、rogland_overcast、rogland_clear_night）、贴图（rocks_ground_05、rock_face_03、wood_table_001）、模型（wicker_basket_01、namaqualand_boulder_05）：Poly Haven，CC0。
- 字体：思源黑体、霞鹜文楷，SIL OFL 1.1。三维引擎：three.js r171，MIT。
