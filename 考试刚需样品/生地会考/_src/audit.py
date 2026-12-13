"""Static release checks, independent of the game script. No network."""
from pathlib import Path
import json,re,base64,sys
d=Path(__file__).resolve().parent
doc=(d.parent/'极境科考.html').read_text('utf8')
data=json.loads(doc.split('const packs=',1)[1].split(';\n',1)[0])
assert len(data)==2
for unit in data:
    src=json.loads((d/(unit['id']+'.json')).read_text('utf8'))
    assert all(row['basis'] and set(row['basis'])<=set(src['refs']) for row in src['items'])
    del src['refs']
    for row in src['items']:
        del row['basis']
    assert src==unit
geo,bio=data
assert len(geo['items'])==34 and len(bio['items'])==18
assert [x['name'] for x in geo['items'] if '或' in x['values'][0]]==['陕西省','甘肃省','四川省','贵州省','云南省']
for x in geo['items']:
    assert x['name'].endswith(['省','自治区','市','特别行政区'][x['group']])
    assert x['image'] in ('radio','compass','case')
imgs=set()
for n,b in re.findall(r'\.a-([a-z]+)\{background-image:url\(data:image/webp;base64,([^)]*)\)',doc):
    f=base64.b64decode(b)
    assert f==(d/'assets'/(n+'.webp')).read_bytes() and f[8:12]==b'WEBP' and b'ALPH' in f
    imgs.add(n)
assert len(imgs)==25 and all(x['image'] in imgs for x in bio['items'])
assert len(doc.encode())<20_000_000
assert not re.search(r'https?://|<script src|fetch\(|XMLHttpRequest|@import',re.sub(r'<!--.*?-->','',doc,flags=re.S))
print('OK: 34 regions, 18 biological entries, 25 RGBA assets, two source-equivalent decks, no external addresses in runtime.')
