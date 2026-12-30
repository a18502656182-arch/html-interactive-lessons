from pathlib import Path
import base64,sys,re,json
d=Path(__file__).resolve().parent
def read(f):return (d/f).read_text('utf-8')
def data(f):return base64.b64encode(f.read_bytes()).decode('ascii')
src=';\n'.join(read(n+'.js') for n in 'chem camera studio hearth stages lessons app panels graph learn tools timeline boot'.split())
assert not re.search(r'</script',src,re.I)
if len(sys.argv)>1:
 # npm pack lxgw-wenkai-screen-webfont@1.7.0，传入解包后的 package 目录。
 from fontTools import subset
 from fontTools.ttLib import TTFont
 import io
 root=Path(sys.argv[1]);chars={ord(c) for c in src+read('shell.html')+read('style.css') if ord(c)>=32}|set(range(32,127))
 styles=[]
 for block in re.findall(r'@font-face\s*{(.*?)}',(root/'lxgwwenkaiscreen.css').read_text('utf8'),re.S):
  ranges=[(int(a,16),int(b or a,16)) for a,b in re.findall(r'U\+([0-9a-f]+)(?:-([0-9a-f]+))?',block,re.I)]
  use=[u for u in chars if any(a<=u<=b for a,b in ranges)]
  if not use:continue
  f=TTFont(root/re.search(r"url\('\./(.*?)'",block)[1]);opt=subset.Options();opt.hinting=False;sub=subset.Subsetter(opt);sub.populate(unicodes=use);sub.subset(f);stream=io.BytesIO();f.flavor='woff2';f.save(stream)
  styles.append('@font-face{font-family:WK;font-weight:400 700;src:url(data:font/woff2;base64,'+base64.b64encode(stream.getvalue()).decode()+') format("woff2");unicode-range:'+','.join('U+%x'%x for x in use)+'}')
 (d/'font.css').write_text('\n'.join(styles),'utf8')
assets={f.stem:data(f) for f in sorted((d/'素材').glob('*.webp'))}
h=read('shell.html').replace('{{css}}',read('style.css').replace('{{fonts}}',read('font.css') if (d/'font.css').exists() else '')+read('theme.css')).replace('{{libs}}','<script>'+read('three.min.js')+'</script>\n<script>const ASSET='+json.dumps(assets)+';\n'+src+'</script>')
assert not re.search(r'(src|href)=["\']https?:',h)
out=d.parent/'金属矿物与铁的冶炼.html';out.write_bytes(h.encode());print(out.name,out.stat().st_size)
