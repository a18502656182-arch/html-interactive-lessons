"""python fonts.py —— 按源码用字取子集，写出 fonts.css：思源黑体 HZ、霞鹜文楷 HW（均为 SIL OFL 1.1）"""
import glob,base64,io;from fontTools.ttLib import TTFont;from fontTools import subset
t=set(''.join(open(f,encoding='utf8').read() for f in ['content.js','figs.js','engine.js','tools.js','index.html','world.js','w_town.js','w_plant.js']))|set(map(chr,range(33,127)))|set('℃μ～·（）①②③④→×≈');out=''
for fam,pk in(('HZ','noto-sans-sc'),('HW','lxgw-wenkai')):
  for w,css in((('400','400'),('700','600 700')) if fam=='HZ' else (('400','400 700'),)):
    have=set();n=0;ps=glob.glob(f'node_modules/@fontsource/{pk}/files/*-{w}-normal.woff2')
    for p in sorted(ps,key=lambda p:('latin' not in p,p)):
      f=TTFont(p);c=set(f.getBestCmap());q=[ord(x) for x in t if ord(x) in c and ord(x) not in have and ord(x)>32]
      if not q:continue
      have|=set(q);o=subset.Options();o.flavor='woff2';o.hinting=False;o.layout_features=['kern','tnum'];s=subset.Subsetter(o);s.populate(unicodes=q);s.subset(f);f.flavor='woff2';b=io.BytesIO();f.save(b);n+=len(b.getvalue());out+='@font-face{font-family:%s;font-weight:%s;src:url(data:font/woff2;base64,%s);unicode-range:%s}'%(fam,css,base64.b64encode(b.getvalue()).decode(),','.join('U+%X'%x for x in sorted(q)))
    print(fam,w,n//1024,'KB',len(have),'缺',''.join(x for x in t if ord(x)>0x2e80 and ord(x) not in have))
open('fonts.css','w').write(out)
