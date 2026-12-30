"""墙上的挂图与黑板板书贴图：python posters.py <素材目录> <霞鹜文楷 ttf>"""
from PIL import Image, ImageDraw, ImageFont; import math, sys
F = lambda n, s: ImageFont.truetype(f'/usr/share/fonts/opentype/noto/NotoSansCJK-{n}.ttc', s, index=2)
def poster(fn, title, draw, bg, ink):
    m = Image.new('RGB', (900, 1270), bg); d = ImageDraw.Draw(m); d.text((60, 56), title, font=F('Bold', 84), fill=ink); d.line((60, 176, 840, 176), fill=ink, width=5); draw(d); m.save(fn)
def waves(d):
    for k, (c, l) in enumerate([('#2368d6', 150), ('#e2761b', 220), ('#0b8f83', 320)]):
        y0 = 370 + k * 290; d.line((70, y0, 830, y0), fill='#8aa', width=3); d.line([(70 + x, y0 - 88 * math.sin(x / l * 2 * math.pi)) for x in range(761)], fill=c, width=11)
def rings(d):
    for cx, c in ((330, '#2368d6'), (570, '#e2761b')):
        for r in range(50, 640, 62): d.arc((cx - r, 1050 - r, cx + r, 1050 + r), 180, 360, fill=c, width=7)
    for a in (-52, -25, 0, 25, 52): d.line((450, 1050, 450 + 800 * math.sin(math.radians(a)), 1050 - 800 * math.cos(math.radians(a))), fill='#d9304c', width=8)
    d.rectangle((0, 1056, 900, 1270), fill='#f7f3e8'); d.text((60, 1100), '加强　减弱　相互间隔', font=F('Regular', 54), fill='#1b3a44')
def spec(d):
    import colorsys
    for x in range(780):
        h = x / 780 * .78; r = tuple(int(255 * v) for v in colorsys.hsv_to_rgb(h, .85, .95)); d.line((60 + x, 330, 60 + x, 560), fill=r)
    for i, t in enumerate(('无线电波', '红外线', '可见光', '紫外线', 'X 射线')): d.text((80, 640 + i * 112), t, font=F('Regular', 62), fill='#e8f2f4'); d.line((420, 685 + i * 112, 830, 685 + i * 112), fill='#7fb7c4', width=3 + (4 - i) * 3)
O = sys.argv[1]; poster(O + '/p1.png', '横波与波长', waves, '#eef4f2', '#12313b'); poster(O + '/p2.png', '波的干涉', rings, '#f7f3e8', '#1b3a44'); poster(O + '/p3.png', '电磁波谱', spec, '#12313b', '#f2f7f7')
"""黑板"""
import random; random.seed(3); m = Image.new('RGB', (3200, 1000), '#1d3f36'); d = ImageDraw.Draw(m)
for _ in range(900): x, y = random.random() * 3200, random.random() * 1000; l = random.random() * 380; c = random.randint(0, 9); d.line((x, y, x + l, y + l * .12), fill=(29 + c, 63 + c, 54 + c), width=random.randint(4, 40))
from PIL import ImageFilter; m = m.filter(ImageFilter.GaussianBlur(14)); d = ImageDraw.Draw(m); T = lambda x, y, s, z, c='#e9ece2': d.text((x, y), s, font=ImageFont.truetype(sys.argv[2], z), fill=c)
T(120, 70, '机械波', 190); T(130, 330, '一、波的叠加', 110, '#a9dcf5'); T(190, 480, 'y = y₁ + y₂', 118); T(130, 660, '二、波的干涉', 110, '#a9dcf5'); T(190, 810, 'Δr = nλ', 118, '#ffe27a')
for cx, c in ((2050, '#a9dcf5'), (2450, '#ffb98a')):
    for r in range(70, 640, 80): d.arc((cx - r, 860 - r, cx + r, 860 + r), 185, 355, fill=c, width=6)
m.save(O + '/bb.png')
