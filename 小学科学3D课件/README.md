# 小学科学 3D 课件

每个课件是一个离线单文件 HTML：3D 实验 + 自己探索 / 课堂演示 / 自由实验三种用法。

| 位置 | 内容 |
|---|---|
| `内容体系.md` | 58 个课件的目录、核心问题和制作顺序 |
| `CODEX提示词.md` | 交给 Codex 做另一版画风的提示词 |
| `CODEX提示词-写实版.md` | 交给 Codex 做写实版的提示词 |
| `写实样张/` | 写实版目标画面、渲染脚本和参数 |
| `engine/` | 共用底层：`render3d.js` 渲染与镜头，`glass.js` 玻璃/水/空气/声波着色器，`core.js` 存档与弹窗，`shell.css` 界面 |
| `lessons/声音-03-敲瓶与吹瓶/` | 第一课样板，成品在 `dist/`，截图在 `截图/`，测试情况见 `测试说明.md` |
| `lessons/声音-03-敲瓶与吹瓶-写实版/` | 第二版：明亮实验室写实画面。成品在 `dist/`，素材许可见 `素材来源.md`，测试情况见 `测试说明.md` |
| `画风方案/` | 五种未采用的画风概念图。`源码/` 里的脚本写死了制作机路径，只供参考 |
| `tools/` | `build.py` 打包，`testkit.js` 测试工具 |

## 常用命令（在本目录执行）

```bash
# 打包（只需 Python 3）
python3 tools/build.py lessons/声音-03-敲瓶与吹瓶
# 声学核对（Python 3 + Node）
python3 lessons/声音-03-敲瓶与吹瓶/tests/verify_acoustics.py
# 浏览器测试（Node + Playwright，需要 npm i playwright 并安装 Chromium）
node lessons/声音-03-敲瓶与吹瓶/tests/e2e.js phone
```

可用尺寸：`phone` `landscape` `tablet` `laptop` `desktop`。没有显卡的机器一次最多并行三个。
