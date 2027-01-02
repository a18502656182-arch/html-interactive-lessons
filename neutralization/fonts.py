"""python fonts.py —— 按源码实际用字取思源黑体子集（SIL OFL 1.1）"""
import os, glob; from fontTools import subset; from fontTools.ttLib import TTCollection
D = os.path.dirname(os.path.abspath(__file__)); ch = set(''.join(open(f, encoding='utf8').read() for f in glob.glob(D + '/src/*.*'))) | set(map(chr, range(32, 127))) | set('⁺⁻²₂₃·×−＋，。？！：“”（）‹›℃')
for w in ('Regular', 'Bold'):
    f = TTCollection(f'/usr/share/fonts/opentype/noto/NotoSansCJK-{w}.ttc').fonts[2]; o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'tnum']; o.hinting = False; s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in ch if ord(c) > 31]); s.subset(f); f.flavor = 'woff2'; p = f'{D}/src/assets/HZ-{w}.woff2'; f.save(p); print(p[-16:], os.path.getsize(p) // 1024, 'KB', len(f.getBestCmap()))
