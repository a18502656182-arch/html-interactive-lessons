# 给 Codex 的提示词

下面整段复制给 Codex。

---

请在仓库 `a18502656182-arch/html-interactive-lessons` 里做一节高中化学 3D 互动课件《硫和二氧化硫》。

**先切换分支（我没法手动选分支，由你来做）：**

```
git fetch origin claude/so2-handoff
git checkout -B codex/so2-lesson origin/claude/so2-handoff
```

执行后应该能看到 `so2-handoff` 文件夹。看不到就停下来告诉我，不要自己新建内容代替。

**按顺序读：**

1. `so2-handoff/README.md`：怎么构建、怎么检查
2. `so2-handoff/SPEC.md`：每个场景要做成什么样
3. `so2-handoff/lesson/content.js`：12 步的讲稿、镜头、标注
4. `so2-handoff/lesson/model.js`：画面要用的数值
5. `so2-handoff/scenes/`：现在的灰盒，位置和大小以它为准
6. `so2-handoff/reference/`：两节已定稿课件的画面，质感以它们为准

**要做的事：**

1. 把 `so2-handoff` 整个复制成 `so2-codex`，只在 `so2-codex` 里改。
2. 先构建并打开灰盒，确认 12 步都能走通。
3. 重做 `scenes/lab.js`、`scenes/vol.js`、`scenes/mic.js`，可以拆成更多文件，可以改 `app.js` 里的曝光和景深，可以增加贴图和模型。
4. 顺序：先把第 3 步“硫的燃烧”做到最终质量，截图和 `reference/` 对比，满意了再做其余步骤。
5. 全部做完后按 `SPEC.md` 第 7 节逐条验收。

**不能改的：**

- `lesson/` 里的文字、题目、图解、数值、镜头，`engine/` 里的界面和操作。我要拿另一份同样内容的课件来对比，内容必须一样。发现错误写进报告，不要直接改。
- 不要加声音、视频导出、自由搭建，也不要加“演示模式、自由模式”这类多个入口。
- 不要用 `so2-claude` 文件夹或 `claude/so2-lesson` 分支里的内容，看到也不要参考。

**画面标准：**

- 像实拍。不能是简单几何体加纯色材质，不能是纯白或纯色背景。
- 玻璃、液体、火焰、粉末、岩石、蒸汽都要单独处理，不能用同一种材质糊弄。
- 网上素材只用可商用的免费素材（如 Poly Haven，CC0），在 README 写明来源，不要编造来源。

**检查时：**

- 每改完一个场景都要真的打开截图看，不能只看代码就说完成。
- 没测过的项目直接写“没测”，不要写成通过。

**完成后：**

1. 成品输出为 `so2-codex/硫和二氧化硫.html`，双击能离线打开。
2. 提交并推送到 `codex/so2-lesson`，不要合并到 main，不要新建合并请求。
3. 回复我：成品位置、12 步各一张截图、检查结果、哪些没做到或没测。
