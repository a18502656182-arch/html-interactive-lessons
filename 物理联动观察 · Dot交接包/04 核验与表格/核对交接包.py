"""在未修改的原包中核对完整性。无需网络或第三方库。"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote
import csv, hashlib, json
root=Path(__file__).resolve().parents[1]
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def need(value,error):
    if not value:raise SystemExit('核对未通过　'+str(error))
def target(path):
    p=(root/unquote(path.split('#')[0])).resolve()
    need(root in p.parents and p.is_file(),path)
    return p
manifest=json.loads((root/'04 核验与表格/原包清单.json').read_text('utf8'))
for name,h in manifest.items():need(sha(target(name))==h,name)
with (root/'02 逐幕参照.csv').open(encoding='utf-8-sig',newline='')as f:rows=list(csv.DictReader(f))
seen={};links=set()
for row in rows:
    target(row['截图'])
    x=row['离线文件']
    q=target(x);key=row['课号']
    if key not in seen:seen[key]=sha(q)
    need(seen[key]==row['原件 SHA-256'],key)
    if key.startswith('J'):links.add(x)
need(len(seen)==9 and len(links)==35,'课号及幕号')
class Links(HTMLParser):
    def __init__(self):super().__init__();self.pages=set();self.scenes=set()
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        x=d.get('href') or d.get('src')
        if not x or x.startswith('#'):return
        target(x)
        if 'data-scene'in d:self.scenes.add(x)
        if 'data-course'in d:self.pages.add(x)
check=Links()
check.feed((root/'00 开始交接.html').read_text('utf8'))
need(check.scenes==links and len(check.pages)==9,'交接页链接')
print('核对通过',len(manifest),'份文件，9 课，35 个直达链接。')
