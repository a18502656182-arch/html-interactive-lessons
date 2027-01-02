# 宣传短片 · 中和反应及应用

横屏 4:3，1920×1440，30 帧，约 28 秒。画面全部由 `../neutralization/中和反应及应用.html` 逐帧渲染，不改动课件。成片不入库。

```
npm i                          # 字幕字体：思源黑体（SIL OFL 1.1）
export NODE_PATH=$(npm root -g)  # 需已装 playwright、ffmpeg
node record.cjs a,b,c,d,e,f,g,h,i       # 正式渲染；末尾加 .25 为低清预演。可按镜头分几路同时跑
node captions.cjs              # 字幕图
bash cut.sh 配乐文件           # 合成；不给配乐则输出无声版。SS=起点秒数
```

- `shots.cjs`：镜头表，含每镜时长、镜头运动、操作和字幕。
- `record.cjs`：接管页面时钟，每帧固定推进 1/30 秒再截图，渲染慢也不会掉帧。
- 录制时隐藏了部分界面元素；应用场景按倍速推进，字幕已注明示意。

配乐：《Dreamer》，Kevin MacLeod（incompetech.com），[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。从 0.8 秒处截取、加淡出并调整响度（`SS=0.8`）。许可要求署名，发布时须注明。
