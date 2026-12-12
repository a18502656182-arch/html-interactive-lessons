"""Run inside this checkout with Python 3.9+. Standard library except when subsetting a new font."""
from pathlib import Path
import base64,re,json,sys
D=Path(__file__).resolve().parent
O=D.parent
SRC=O.parent/'_src'
REF=O.parent/'_design'/'立体课堂提案'/'source'/'assets'
sys.path.insert(0,str(SRC))
from build import clefs
def read(f):return (D/f).read_text('utf8')
def uri(f,kind='image/webp'):return 'url(data:'+kind+';base64,'+base64.b64encode((D/f).read_bytes()).decode()+')'
if len(sys.argv)>1:
    from fontTools.ttLib import TTFont
    from fontTools.subset import Subsetter
    f=TTFont(sys.argv[1])
    src=''.join(read(p) for p in D.iterdir() if p.suffix in ['.js','.py','.css'])+''.join(chr(i) for i in range(32,128))+'ɑɒæɛɪʌðθʃʒŋɹɡəːɜʊɔɚɝ'
    s=Subsetter();s.populate(text=src);s.subset(f);f.flavor='woff2';f.save(D/'assets/lesson.woff2')
words=[s.split() for s in re.findall(r"words: '([^']+)'",read(SRC/'phonics.src.html'))]
assert len(set(sum(words,[])))==75
sound=read(SRC/'piano.src.html')
sound=sound[sound.index('let ac ='):sound.index('const sZap')].replace('!S.sound','!db.vol').replace('a.destination','master').replace('NB = ac.createBuffer','master=ac.createGain();master.connect(ac.destination);master.gain.value=db.vol/100; NB = ac.createBuffer')
fonts=''.join('@font-face{font-family:'+k+';font-weight:100 1000;src:'+uri(f,'font/woff2')+' format("woff2")}' for k,f in [('N','assets/lesson.woff2'),('F',SRC/'fonts/fredoka-latin-700-normal.woff2')])
license='Noto Sans SC + Fredoka 700 · SIL OFL 1.1\n'+'\n'.join(read(SRC/'fonts'/f) for f in ['NotoSC-OFL.txt','Fredoka-OFL.txt'])
for i,title in enumerate(['云端音乐厅','地鼠拼装队']):
    game=['music','words'][i]
    images={'#scene':REF/('scene21.webp' if i else 'scene30.webp'),'.face':REF/f'cast{3-i}.webp','.island':f'assets/map{i}.webp','.skin':f'assets/unlock{i}.webp'}
    if i:images.update({'.pic.'+v:f'assets/{v}.webp' for v in 'aeiou'})
    css=fonts+read('core.css')+read(game+'.css')+read('paper.css')
    css+=''.join(sel+'{background-image:'+uri(p)+'}' for sel,p in images.items())
    js="(()=>{'use strict';const music="+str(i==0).lower()+",title='"+title+"',groups="+json.dumps(words if i else [])+";\n"+sound+'\n'
    js+='\n'.join(read(f+'.js') for f in ['basic','core','classroom','play']+(['staff'] if i==0 else [])+[game,'learn'])+'\nboot()})();'
    doc=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';img-src data:;font-src data:;connect-src 'none'"><title>{title} · 立体课堂</title><!-- {license} --><style>{css}</style></head>
<body class="{game}">{clefs() if i==0 else ''}<div id="scene"></div><div id="app"></div><section id="overlay" hidden></section><div id="toast" role="status"></div><input id="load" type="file" accept=".json,application/json" hidden><article id="print"></article><script>{js}</script></body></html>'''
    assert len(doc.encode())<20000000 and not re.search(r'https?://|@import|fetch\(|XMLHttpRequest|audio/mpeg',re.sub('<!--.*?-->','',doc,flags=re.S))
    (O/(title+'.html')).write_bytes(doc.encode());print(title,len(doc.encode()))
