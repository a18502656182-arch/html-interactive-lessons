"""Optional independent text check on user-supplied PDFs. Does not redistribute textbooks."""
import os,sys,json,re,hashlib
from pathlib import Path
import fitz
root=Path(sys.argv[1]).resolve()
os.chdir(Path(__file__).resolve().parent)
def load(n):return json.loads(Path(n+'.json').read_text('utf8'))
def clean(s):return re.sub('[^一-鿿，。！？、；：]','',s.replace(',','，'))
volumes=load('books')['volumes']
docs={};out=[]
for b,t in volumes.items():
 f=root/t['path']
 if not f.exists():f=root/('poet'+b+'.pdf')
 content=f.read_bytes()
 assert hashlib.sha1(('blob %s\0'%len(content)).encode()+content).hexdigest()==t['gitBlob'],f
 docs[b]=fitz.open(f)
for item in load('poems')['items']+load('words')['items']:
 source=item['source'];b=source['book'];n=source['pdfPage']
 page=clean(docs[b][n-1].get_text())
 sample=item.get('quote') or item['title']+item['dynasty']+item['author']+''.join(item['lines'])
 assert clean(sample) in page,(item['id'],sample,b,n)
 out.append(f"{item['id']}\t{b}\t{n}\t{item.get('title') or item['work']}\tOK")
print(len(docs),'volume checksums,',len(out),'matches')
Path('../验收/课本对照.tsv').write_text('编号\t册次\tPDF序号\t篇名\t校验\n'+'\n'.join(out)+'\n',encoding='utf-8-sig')
