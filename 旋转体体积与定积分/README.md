# 旋转体体积与定积分 · 02 切成圆片

当前版本仅含第 02 页和一道随堂练习。[下载离线 HTML](第1课-旋转体体积/codex/旋转体体积-codex.html) 后用支持 WebGL 的浏览器打开。GitHub 文件页可用 Download raw file 保存原文件。

![切成圆片大屏截图](检查/结果/旋转体体积-codex/大屏-1.png)

## 试一试

1. 选中朱红圆片，观察半径、厚度与右侧取样矩形之间的关系。也可以在二维图上拖动选片。
2. 保持 √x 和右端取样，把片数从 8 调到 100，观察近似体积从 28.274 变为 25.384，逐渐靠近 8π。
3. 改用中点取样，比较不同片数的误差。合拢或拉开只改变展示间距。

## 构建与检查

在本目录执行以下命令。打包只需要 Node.js，浏览器自动检查另需 Playwright 和 Chromium。

```sh
node build.cjs 第1课-旋转体体积/codex
npm ci --prefix 检查
cd 检查
npx playwright install chromium
cd ..
node 检查/check.cjs 第1课-旋转体体积/codex/旋转体体积-codex.html main
```

已有 Chrome 时也可设置 CHROME_PATH 指向可执行文件，跳过 Chromium 下载。检查命令会更新报告和截图。

[课程源码](第1课-旋转体体积/codex/disc.js) · [体积核心](第1课-旋转体体积/资料/体积核心.js) · [五种尺寸截图](检查/结果/旋转体体积-codex/) · [主画面检查报告](检查/结果/旋转体体积-codex/报告.json) · [Three.js 许可](底座/THREE-LICENSE.txt)

截图来自浏览器模拟视口。教学示意，尚未经过高校数学教师审稿。
