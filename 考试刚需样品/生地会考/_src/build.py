"""Build using checked-in files only. Pass a local Noto Sans SC variable TTF after editing text."""
from pathlib import Path
import argparse,json,base64,re
p=Path(__file__).resolve().parent
def read(n):return (p/n).read_text('utf8')
def url(f,mime):return 'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
cli=argparse.ArgumentParser(description='Pack one or two field decks into one standalone game')
cli.add_argument('font',nargs='?',help='Noto Sans SC variable TTF for regenerating the subset')
cli.add_argument('--packs',nargs='+',default=['geo','bio'],help='one or two local JSON stems')
cli.add_argument('--out',default='极境科考.html')
cli.add_argument('--label',default='八年级 · 生地会考')
args=cli.parse_args()
names=args.packs
assert 1<=len(names)<=2 and all(re.fullmatch('[a-z0-9_-]+',name) for name in names)
packs=[json.loads(read(n+'.json')) for n in names]
imgs={x['image'] for pack in packs for x in pack['items']}|{'hero','peaks','station','ridge','case','radio','compass'}
assert len(set(pack['id'] for pack in packs))==len(packs)
for pack in packs:
    assert re.fullmatch('[a-z][a-z0-9_-]+',pack['id'])
    rows=pack['items']
    assert len(rows)==len(set(x['id'] for x in rows))==len(set(x['name'] for x in rows))
    assert len(rows)>=6 and len(rows)%6!=1 and len(pack['categories'])>=4
    assert len(set(pack['categories']))==len(pack['categories']) and pack['fields']
    if 'clue' in pack:assert 0<=pack['clue']<len(pack['fields'])
    if 'functions' in pack:assert len(pack['functions'])==len(pack['categories'])
    for x in rows:
        assert re.fullmatch('[a-z0-9_-]+',x['id']) and re.fullmatch('[a-z0-9_-]+',x['image'])
        assert all(s in pack['refs'] for s in x['basis']) and 0<=x['group']<len(pack['categories'])
        assert len(x['values'])==len(pack['fields'])
    for i,_ in enumerate(pack['fields']):assert len(set(x['values'][i] for x in rows))==len(rows)
    if pack['id']=='geo':assert [sum(x['group']==i for x in rows) for i in range(4)]==[23,5,4,2]
    if pack['id']=='bio':assert len(set(x['group'] for x in rows))==8
    # The editorial references stay in the JSON sources.
    del pack['refs']
    for row in rows:del row['basis']
assert not any(c in json.dumps(packs,ensure_ascii=False)+args.label for c in '<>')
script=read('game.js').replace('八年级 · 生地会考',args.label)
if names!=['geo','bio']:
    script=script.replace('ice.survey.v1','ice.survey.v1.'+'-'.join(names))
css=read('style.css')
tpl=read('shell.html').replace('八年级生地会考',args.label.replace(' · ',''))
if args.font:
    from fontTools.ttLib import TTFont
    from fontTools.subset import Subsetter
    from fontTools import varLib
    from fontTools.varLib.instancer import instantiateVariableFont
    f=TTFont(args.font)
    content=script+tpl+css+json.dumps(packs,ensure_ascii=False)+''.join(chr(i) for i in range(32,127))
    s=Subsetter();s.populate(text=content);s.subset(f)
    if 'fvar' in f:instantiateVariableFont(f,{'wght':(450,900)},inplace=True)
    f.flavor='woff2';f.save(p/'assets/field.woff2')
font=url(p/'assets/field.woff2','font/woff2')
art=''.join('.a-'+n+'{background-image:url('+url(p/'assets'/(n+'.webp'),'image/webp')+')}' for n in sorted(imgs))
doc=tpl.replace('/*FONT*/',font).replace('/*OFL*/',read('OFL.txt')).replace('/*CSS*/',css+art).replace('/*DATA*/',json.dumps(packs,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')).replace('/*CODE*/',script)
assert not re.search(r'@import|fetch\(|<script src|src="http|url\(http',doc)
out=p.parent/args.out
out.write_bytes(doc.encode('utf8'))
print(out.name,out.stat().st_size)
assert out.stat().st_size<=20000000
