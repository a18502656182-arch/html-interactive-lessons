"""Local PDF reference check. python _src/audit.py path-to-A2.pdf path-to-B1.pdf"""
import re,json,hashlib,sys
from pathlib import Path
packs=json.loads(Path(__file__).with_name('vocabulary.json').read_text('utf8'))
entries={}
for i,p in enumerate(packs):
    names=set()
    if len(sys.argv)>1:
        from pypdf import PdfReader
        path=Path(sys.argv[i+1])
        assert hashlib.sha256(path.read_bytes()).hexdigest()==p['sha256'],'Different PDF edition'
        pages=[s.extract_text(extraction_mode='layout') for s in PdfReader(path).pages]
    for r in p['regions']:
        words=r['words'];index={w['word']:w for w in words}
        assert len(index)==len(words)==len({w['zh'] for w in words})
        for item in words:
            src=item['source'];w=item['word'];pos=item['pos'];options=item['distractors']
            assert w not in names and w in [j.lower() for j in src['entry'].split('/')]
            assert len(options)==3 and len({*options,w})==4
            assert all(index[j]['pos']==pos for j in options)
            assert item['example'].count('_')==1 and not re.search(r'\b'+w+r'\b',item['example'],re.I),item
            assert pos in src['listedPOS'].split() and src['list']==p['id']
            if len(sys.argv)>1:
                pattern=r'(?:^ *| {3,})'+re.escape(src['entry'])+r'\s*\('+re.escape(src['listedPOS'])+r'\)'
                assert re.search(pattern,pages[src['page']-1],re.M),src
            names.add(w)
        print(r['region'],len(index),'checked')
    entries[p['id']]=names
assert not entries['KET']&entries['PET']
print(sum(map(len,entries.values())),'entries /', 'PDF match' if len(sys.argv)>1 else 'local checks')
