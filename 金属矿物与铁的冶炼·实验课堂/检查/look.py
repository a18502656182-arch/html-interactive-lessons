from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1366,'height':768},offline=True)
 p.on('pageerror',lambda e:print(e,e.stack[:240]))
 p.on('console',lambda m:print(m.text[:220]) if m.type=='error' else None)
 p.goto(next(Path.cwd().glob('*.html')).as_uri())
 p.wait_for_timeout(1200)
 print(p.evaluate("typeof __ready"))
 for name in sys.argv[1:]:
  if name!='first':
   p.evaluate("id=>{APP.open(id);APP.q=1;APP.lockQ=true}",name)
  p.wait_for_timeout(950)
  p.screenshot(path='效果图/预览-'+name+'.jpg',quality=92)
 b.close()
