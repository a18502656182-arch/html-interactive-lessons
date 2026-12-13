"""Offline build from checked-in art and subset fonts. --fonts rebuilds WOFF2 from upstream."""
import json,base64,sys,os,re,subprocess,hashlib
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
read=lambda f:Path(f).read_text(encoding="utf8")
def url(path,kind='image/webp'):
 payload=read(path).replace('\n','\r\n').encode() if kind=='image/svg+xml' else Path(path).read_bytes()
 return 'data:'+kind+';base64,'+base64.b64encode(payload).decode()
def compact(data):return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
subprocess.run(['node','check.cjs'],check=True)
raw={n:read(n+ext) for n,ext in [('index','.html'),('style','.css'),('engine','.js'),('game','.js')]}
bank=compact({n:json.loads(read(n+'.json')) for n in ['poems','words']})
assets=compact({p.stem:url(p) for p in sorted(Path('assets').glob('*.webp')) if p.stem!='land'})
fonts=licenses=''
for family,name,origin,sha in [
 ('Shu','mashanzheng','MaShanZheng-Regular.ttf','6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb'),
 ('Song','notoserifsc','NotoSerifSC%5Bwght%5D.ttf','050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9')]:
 src=Path('assets/'+name+'.ttf');dst=src.with_suffix('.woff2')
 need='诗渡之其而以于乃则为' if family=='Shu' else ''.join(raw.values())+bank+'一二三四五六七八九十0123456789'
 chars=set(re.findall('[一-鿿]',need))
 if '--fonts' in sys.argv or not dst.exists():
  from fontTools import subset
  if not src.exists():subprocess.run(['curl','-fLsS','--retry','3','https://raw.githubusercontent.com/google/fonts/main/ofl/'+name+'/'+origin,'-o',str(src)],check=True)
  if hashlib.sha256(src.read_bytes()).hexdigest()!=sha:raise ValueError('Upstream font changed, check OFL/source')
  f=subset.load_font(str(src),subset.Options())
  if chars-set(map(chr,f.getBestCmap())):raise ValueError(chars-set(map(chr,f.getBestCmap())))
  opts=subset.Options();opts.layout_features=[]
  tool=subset.Subsetter(options=opts);tool.populate(text=''.join(sorted(set(need))));tool.subset(f)
  f.flavor='woff2';f.save(str(dst))
  dst.with_suffix('.txt').write_text(''.join(sorted(chars)),encoding='utf8')
 if chars-set(read(dst.with_suffix('.txt'))):raise SystemExit('Missing characters. Run python build.py --fonts')
 fonts+="@font-face{font-family:"+family+";font-weight:100 900;src:url("+url(dst,'font/woff2')+") format('woff2');font-display:swap}\n"
 licenses+=name+'\n'+read('assets/'+name+'-OFL.txt')+'\n'
html=raw['index']
for k,v in {**raw,'bank':bank,'fonts':fonts,'licenses':licenses,'assets':assets,'land':url('assets/land.webp'),'grain':url('paper.svg','image/svg+xml')}.items():
 if k!='index':html=html.replace('{{'+k+'}}',v)
assert len(html.encode())<20_000_000
Path('../诗渡.html').write_bytes(html.encode())
print('HTML',len(html.encode()),'bytes')
