# 物理联动观察课件 · Dot 交接

这个分支只放制作标准、样课和可编辑工程。完整交接包按目录存放，没有 ZIP，也不需要 Git LFS。新任务只需提供**制作范围**和**教材位置**。

[打开可复制的 Git 提示词](<00 发给Dot（Git版）.txt>)　·　[执行说明](<物理联动观察 · Dot交接包/01 Dot执行说明.md>)　·　[逐幕验收](<物理联动观察 · Dot交接包/02 物理分镜与验收.md>)　·　[逐幕索引](<物理联动观察 · Dot交接包/02 逐幕参照.csv>)

## 给 Dot

在上方 Git 提示词中只改头两行。也可在本地双击“00 生成任务（Git版）.html”，填写两项后复制。原交接目录里的表单为本地文件交接设计，使用 Git 时优先选根目录的 Git 版。

## 获取交接材料

使用有权读取仓库的账户。GitHub 文件页可读文档，运行离线 HTML 请先取回所有文件，保留子目录。已有同名目录时请换一个新目录名。

```sh
git clone --depth 1 --single-branch --branch codex/dot-physics https://github.com/a18502656182-arch/html-interactive-lessons.git dot-physics
cd dot-physics
```

进入“物理联动观察 · Dot交接包”，先看执行说明和分镜标准。用浏览器打开“00 开始交接.html”查看原课和逐幕实机图。可在分支根目录运行下列命令检查原件是否齐全。

```sh
python "物理联动观察 · Dot交接包/04 核验与表格/核对交接包.py"
```

| 资料 | 用法 |
|---|---|
| G07–G09 联动观察版 J11–J16，6 课 35 幕 | 唯一视觉及互动主样，核对器材质感、局部镜头、操作联动、读数和 A/B 对照 |
| 物理专项 3 课 | 补充观察电动机结构和传感器动作 |
| 96 张实机图 | 按幕号寻找首屏、特写及操作证据 |
| 可编辑工程及验收表 | 小车示例仅供验证工程。按教材重新确定课时、分镜和物理模型 |

## 教材另取

只按本次指定的教材版本和范围操作。若资料位于同一仓库其他分支，请另取到并列目录，避免切换分支使样课消失。下面的命令只适用于明确指定 [G71–G75 高中物理资料](https://github.com/a18502656182-arch/html-interactive-lessons/tree/codex/g71-75-materials) 的任务。在交接目录的上一级执行。

```sh
git clone --depth 1 --single-branch --branch codex/g71-75-materials https://github.com/a18502656182-arch/html-interactive-lessons.git physics-materials
```

保留上述资料原件，在新的独立目录制作课件。交付时写明教材出处和范围、实际对照的样课、浏览器和渲染设备、尚未验证的内容以及成品入口。
