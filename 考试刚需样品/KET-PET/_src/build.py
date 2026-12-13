"""Build with Python 3.9+, standard library. Pass a local Noto Sans SC variable TTF to refresh the subset."""
import base64,sys,re,json,hashlib
from pathlib import Path
D=Path(__file__).resolve().parent
F=D.parents[2]/'游戏课件'/'_src'/'fonts'
read=lambda p:p.read_text('utf8')
assets=D/'assets'
def uri(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
code=read(D/'game.js')
css=read(D/'style.css')
data=read(D/'vocabulary.json')
packs=json.loads(data)
for p in packs:
    for r in p['regions']:
        assert len(r['words'])>=6
        for w in r['words']:
            assert re.fullmatch('[a-z]+',w['word']) and w['example'].count('_')==1 and w['source']['list']==p['id']
if len(sys.argv)>1:
    from fontTools.ttLib import TTFont
    from fontTools.subset import Subsetter
    f=TTFont(sys.argv[1])
    sub=Subsetter()
    sub.populate(text=code+css+data+'词旅飞行社'+''.join(chr(j) for j in range(32,128)))
    sub.subset(f)
    f.flavor='woff2';f.save(assets/'cn.woff2')
css=''.join('@font-face{font-family:'+font+';font-weight:100 1000;src:url('+uri(f,'font/woff2')+') format("woff2")} ' for font,f in [('CN',assets/'cn.woff2'),('EN',F/'fredoka-latin-600-normal.woff2')])+css
art={p.stem:uri(p,'image/webp') for p in sorted(assets.glob('*.webp'))}
license='Noto Sans SC & Fredoka SemiBold • SIL Open Font License 1.1\n'+read(F/'Fredoka-OFL.txt')+'\n'+read(F/'NotoSC-OFL.txt')
doc=f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';img-src data:;font-src data:;connect-src 'none'"><title>词旅飞行社 · KET / PET 备考练习，非官方</title><!-- {license} --><style>{css}</style></head><body><div id="sky"></div><main id="app"></main><div id="overlay" hidden></div><div id="toast" role="status" hidden></div><script>(()=>{{'use strict'
const packs={json.dumps(packs,ensure_ascii=False,separators=(',',':')).replace('<',chr(92)+'u003c')},assets={json.dumps(art)};
{code}
}})()</script></body></html>'''
assert len(doc.encode())<20000000
out=D.parent/'词旅飞行社.html'
out.write_bytes(doc.encode());print(out.name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
