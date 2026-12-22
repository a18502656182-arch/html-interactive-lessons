# 写实样张

| 文件 | 内容 |
|---|---|
| `1-写实样张-带界面.png` | 成品目标画面，1920×1080 |
| `2-写实样张-纯画面.png` | 不带界面的渲染原图 |
| `3-放大慢动作特写.png` | ⑤号被敲时的特写，两个相反形变叠成的残影 |
| `4-前后对比.jpg` | 上：现有版本；下：写实样张 |
| `渲染脚本/scene.py` | 生成上面画面的 Blender 脚本 |
| `渲染脚本/ui.html` | 样张界面的排版参考 |

## 怎么重现

```bash
uv venv -p 3.13 .venv && uv pip install -p .venv/bin/python bpy==5.3.1
curl -o university_workshop_4k.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/university_workshop_4k.hdr
# 宽景（4 核 CPU 约 3.5 分钟）
.venv/bin/python -c "import sys;sys.argv=['x','--','hdr=$PWD/university_workshop_4k.hdr','out=$PWD/wide.png','w=1920','h=1080','spp=128'];exec(open('渲染脚本/scene.py').read())"
# 特写：分别用 squash=0.13 和 squash=-0.13 渲染两张，再取平均
.venv/bin/python -c "import sys;sys.argv=['x','--','hdr=$PWD/university_workshop_4k.hdr','out=$PWD/ca.png','w=900','h=900','spp=96','shot=close','squash=0.13'];exec(open('渲染脚本/scene.py').read())"
```

## 关键参数
- 单位：课件里 1 单位 = 5 厘米。瓶高约 23 厘米，相邻瓶子间距 9.6 厘米。
- 水位与原版相同（阶梯 `.15 .33 .51 .69 .87`），⑤号被敲，木槌在瓶右侧。
- 宽景相机：焦距 50 mm，光圈 f/3.2，位置 `(0.13, -1.1, 0.165)` 米，俯仰 88.2°，对焦在③号。
- 材质：玻璃 IOR 1.52，水 IOR 1.333 并带浅青色体积吸收；白色石英台面带清漆层；台面上印 1～5 编号。
- 色彩：AgX，Medium High Contrast。

素材：全景照片来自 Poly Haven，CC0 许可，可商用，不需要署名。
