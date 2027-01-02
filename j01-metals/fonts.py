"""取霞鹜文楷（SIL OFL 1.1）里用到的字，输出 as/wk.css"""
import glob,base64,io;from fontTools.ttLib import TTFont;from fontTools import subset
t=set(''.join(open(f,encoding='utf8').read() for f in ['story.js','ui.js','index.html'])+'0123456789.%℃μ～·（）');out='';have=set();n=0
for w,ps in(('400',sorted(glob.glob('node_modules/@fontsource/lxgw-wenkai/files/*-400-*.woff2'))),):
  for p in ps:
    f=TTFont(p);c=set(f.getBestCmap());q=[ord(x) for x in t if ord(x) in c and ord(x) not in have and ord(x)>32]
    if not q:continue
    have|=set(q);o=subset.Options();o.flavor='woff2';o.hinting=False;o.layout_features=[];s=subset.Subsetter(o);s.populate(unicodes=q);s.subset(f);f.flavor='woff2';b=io.BytesIO();f.save(b);n+=len(b.getvalue());out+='@font-face{font-family:WK;src:url(data:font/woff2;base64,%s);unicode-range:%s}'%(base64.b64encode(b.getvalue()).decode(),','.join('U+%X'%x for x in sorted(q)))
open('wk.css','w').write(out);print(n//1024,'KB',len(have),'缺',''.join(x for x in t if ord(x)>0x2e80 and ord(x) not in have))
