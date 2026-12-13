from pathlib import Path
import sys,base64,json,re
D=Path(__file__).parent.resolve()
A=D/'assets'
O=D.parent
def read(p):return (D/p).read_text(encoding='utf8')
def inline(p):return base64.b64encode(p.read_bytes()).decode()
bank=json.loads(read('bank.json'))
js="(()=>{'use strict';const BANK="+json.dumps(bank,ensure_ascii=False,separators=(',',':')).replace('<','\\u003C')+";\n"+read('molecule.js')+'\n'+read('app.js')+'\n})();'
css=read('style.css')
if len(sys.argv)>1:
 from fontTools.ttLib import TTFont
 from fontTools.subset import Subsetter
 f=TTFont(sys.argv[1])
 sub=Subsetter()
 sub.populate(text=css+js+'离子工坊'+''.join(chr(n) for n in range(32,127)))
 sub.subset(f);f.flavor='woff2';f.save(A/'lab.woff2')
css+='@font-face{font-family:Lab;src:url(data:font/woff2;base64,'+inline(A/'lab.woff2')+') format("woff2");font-style:normal;font-weight:100 900;font-display:swap}'
for p in sorted(A.glob('*.webp')):
 css+=('.world' if p.stem=='lab' else '.art.'+p.stem)+'{background-image:url(data:image/webp;base64,'+inline(p)+')}'
doc=f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';font-src data:;img-src data:;connect-src 'none'"><title>{bank['brand']['title']} · {bank['brand']['tagline']}</title>
<!-- Noto Sans SC subset · SIL Open Font License 1.1
{read('OFL.txt')} -->
<style>{css}</style><body><div class="world" aria-hidden="true"><i class="art vial"></i><i class="art rack"></i></div><div id="app"></div><dialog id="modal"></dialog><div role="status" id="toast" hidden></div><script>{js}</script></body></html>'''
assert len(doc.encode())<20000000 and not re.search(r'@import|fetch\\?\(|XMLHttpRequest|<script src|url\(https?',doc)
(O/(bank['brand']['title']+'.html')).write_bytes(doc.encode())
print(bank['brand']['title'],len(doc.encode()),'bytes')
