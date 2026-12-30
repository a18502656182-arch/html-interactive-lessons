"""对最终单文件做 file:// 离线 Chromium 检查。只复用一页。"""
from playwright.sync_api import sync_playwright
from pathlib import Path
from hashlib import sha256
import tempfile,sys,json
root=Path(__file__).resolve().parents[1]; html=next(root.glob('*.html'));out=root/'效果图'
errors=[];results=[];http=[]
def log(group,detail):
 print(group,detail,flush=True);results.append([group,detail])
def ev(expr):return p.evaluate(expr)
def act(stmt):return ev('()=>{'+stmt+'}')
def shot(name):
 p.wait_for_timeout(420);p.screenshot(path=out/(name+'.jpg'),quality=92,timeout=65000)
def go(i):act(f"$('#nav').children[{i}].click();TABS.go('board')")
def size(w,h):
 p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(470)
def click(sel):p.locator(sel).first.click(timeout=55000)
def layout():
 return ev("""()=>({width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,nav:document.querySelector('#nav').children.length,pane:[APP.pane.el.clientWidth,APP.pane.el.clientHeight],board:$('#boardTab').clientWidth,contextLost:GFX.R.getContext().isContextLost()})""")
def ready():
 p.goto(html.as_uri());p.wait_for_function("window.__ready===1");p.wait_for_timeout(720)
def suite():
 ready()
 assert ev("APP.pane.sk==='ore'&&!document.getElementById('cover')")
 for i,name in enumerate(['矿物','氧转移','高炉','渣铁分层','生铁产量','反推品位','空白工作台']):
  go(i)
  p.wait_for_timeout(360)
  r=act("""let a=APP.pane,l=a.les,orig=clone(a.S),t=a.t;
  for(let j=0;j<3;j++){BOARD.cur(j);if(a.t!==l.keys()[j][1]||a.view!==l.board[j].go.view)throw Error('板书定位 '+l.id)}
  let d=l.params(a.S).find(d=>!d.bool&&!d.sel&&!d.get);
  if(d){a.set({[d.k]:d.b});if(a.S[d.k]!==d.b)throw Error(d.n)}
  a.set(orig);a.t=t;a.go('全景');a.cam.tick(2,1.7);BOARD.cur(0,true);APP.focus=null;a.readout();BOARD.live(true);
  const m=a.m(),q=l.read(m),bad=q.some(([n,v],j)=>$('.ro',a.el).children[j].querySelector('b').textContent!==String(v));
  if(bad||!isFinite(m[l.plot[1]])||!isFinite(m[l.plot[3]])||$('#chalk').textContent.includes('undefined'))throw Error('数据');
  for(let k of ['predict','act','explain','bank']){TASK.k=k;TASK.build()}
  TASK.k='predict';TASK.build();return q""")
  log(name,r);shot(str(i+1).zfill(2)+' '+name)
  if i==3:
   act("APP.pane.go('出铁口');APP.pane.cam.tick(2,2)");shot('04a 出铁口')
  if i==2:
   act("APP.setDark(true)");p.wait_for_timeout(1050);shot('03a 暗室');act("APP.setDark(false)")
 act("APP.preset(APP.pane,APP.pane.les.presets[0]);APP.focus=null")
 shot('07a 连线工作台')
 go(3);act("APP.pane.go('全景');APP.pane.cam.tick(2,2);APP.split();APP.panes[1].set({rate:0})");shot('08 双窗')
 assert ev("APP.panes[0].m().out>0&&APP.panes[1].m().out===0")
 act("APP.panes[1].set({slag:12});CMP.live()");assert ev("$('#cmp').textContent.includes('多个条件')")
 act("APP.locks.add('stock');APP.panes[0].set({stock:65})");assert ev("APP.panes[1].S.stock===65");log('双屏单项、多项与联锁',True)
 act("APP.tri()");shot('09 三态')
 assert ev("APP.panes.map(p=>p.t).join()==='0,6,12'")
 act("APP.bring(APP.panes[1]);GRAPH.zoom()");assert ev('APP.pane.t===6');shot('10 仪表放大')
 act("MODAL.close();REC.add();APP.pane.set({rate:9});TABS.go('rec');$('#recs .rec').click()")
 assert ev('APP.pane.S.rate===5&&APP.pane.t===6')
 log('三态带回、仪表、记录复原',ev('APP.pane.m()'))
 act("TABS.go('board');$('#bc').click();$('#bn').click();$('#bn').click();$('#bk').click()");assert ev('APP.p().cur===0')
 act("APP.pickLabel(APP.pane,'fe');$('#bf').click()");assert ev("APP.p().cur===2 && getComputedStyle($('#chalk .st')).visibility==='hidden'")
 act("$('#bf').click();$('#ba').click();APP.pane.go('全景');APP.pane.cam.tick(2,1.6);APP.pane.t=5")
 for w,h in [(1366,768),(1920,1080),(390,844)]:
  size(w,h);r=layout();log('布局',r);assert not r['contextLost'] and r['nav']==7 and r['overflow']==0 and min(r['pane'])>180 and r['board']>=300
  shot('11 '+str(w))
  if w==390:
   go(0);shot('11a 手机首屏')
   p.locator('#nav button:nth-child(6)').tap();p.wait_for_timeout(450)
   assert ev("APP.pane.sk==='assay'")
   go(6);shot('11b 手机搭建')
 size(1366,768)
 act("APP.open('tap');MOVIE.show();$('.mv .seg button:last-child').click();$('.mv .pri').click()")
 p.wait_for_function("MOVIE.t>=3",timeout=50000);act("$('#mp').click()");assert ev('MOVIE.pause');shot('13 竖版演示')
 act("$('#mh').click()");assert ev("!MOVIE.on && APP.pane.sk==='tap'")
 log('课内演示暂停与接管',True)
def operations():
 ready();act("APP.low=true;APP.q=.72;APP.lockQ=true")
 click('#nav button:nth-child(4)');p.wait_for_timeout(570)
 click('#bDark');click('#bDark');click('.views [data-v="正视"]')
 click('.laybtn');click('.pop .sw');click('.pop .sw');click('.laybtn')
 click('#tp');p.wait_for_timeout(440);click('#tp')
 box=p.locator('#p_stock').bounding_box();a=box['x'];y=box['y']+box['height']/2
 p.mouse.move(a+box['width']*.7,y);p.mouse.down();p.mouse.move(a+box['width']*.34,y,steps=8);p.mouse.up();p.wait_for_timeout(230)
 log('操作记录',ev("Timeline.db.rows.map(r=>[r.text,r.trail.length])"))
 assert ev("Timeline.db.rows.some(o=>o.trail.length>0)")
 before=ev('Timeline.db.rows.length')
 branch=ev("Timeline.db.rows.findLastIndex(r=>r.text.includes('切换到「渣铁分层」'))")
 assert branch>=0
 prev=ev('Timeline.db.rows.at(-1).part')
 act(f'Timeline.go({branch})');click('#p_rate + button');p.wait_for_timeout(150)
 assert ev(f'Timeline.db.rows.at(-1).parent==={branch}&&Timeline.db.rows.at(-1).part==={prev+1}')
 count=ev('Timeline.db.rows.length');assert count==before+1
 act("Timeline.undo();Timeline.redo()");assert ev("APP.pane.S.rate===6")
 act("TABS.go('hist')");shot('12 操作回看')
 act("Timeline.play()");p.wait_for_function('!Timeline.playing',timeout=35000)
 assert ev("APP.pane.S.rate===6&&Timeline.db.rows.length")==count
 p.reload();p.wait_for_function("window.__ready===1");act("Timeline.go(Timeline.db.rows.length-1)");assert ev("APP.pane.S.rate===6")
 log('时间线分段、撤销、重做、重放、刷新',count)
 act("APP.open('line');APP.preset(APP.pane,APP.pane.les.presets[1]);TABS.go('board')")
 for k in range(6):act(f"$$('.kitrow')[0].children[{k}].click()")
 assert ev('APP.pane.S.items.length')==6
 def wire(i,j):act(f"let p=APP.pane;Work.choose(p,{i});$('.kitrow:nth-of-type(3) button').click();Work.choose(p,{j})")
 for i in range(1,5):wire(i,5)
 wire(5,6);act("APP.setT(12);TASK.k='act';TABS.go('task');TASK.build();$('#tbody .pri').click()")
 assert ev("APP.pane.m().out>500&&!!$('#tbody .good')")
 wire(5,6);assert ev('APP.pane.m().out===0');wire(5,6)
 act("Work.choose(APP.pane,1);$$('.kitrow')[1].children[2].click()")
 log('空白手搭、断开重接、换磁铁矿',ev('APP.pane.m()'))
 assert abs(ev('APP.pane.m().fe')-800*168/232)<.00001
 act("PRINT.dry=true;PRINT.run(1)");assert ev("$('#print').textContent.includes('教师逐步讲稿')")
 act("PRINT.run(0)");assert not ev("$('#print').querySelector('.an')!==null")
 assert ev('ARC.me.line.act.v!==undefined')
 with tempfile.TemporaryDirectory() as tmp:
  act("EDIT.show('ore');EDIT.d.ov.ore.name='矿物标本测试';EDIT.d.ov.ore.S={kind:1}")
  with p.expect_download(timeout=15000) as dl:act("EDIT.export_()")
  file=Path(tmp)/'copy.html';dl.value.save_as(file);p.goto(file.as_uri());p.wait_for_function('window.__ready===1')
  assert ev("$('#nav').textContent.includes('矿物标本测试')&&APP.pane.S.kind===1")
  log('打印和教师副本另存重开',True)
 ready();assert ev("!!ARC.me.line.act")
 log('学习档案跨次恢复',ev('ARC.me.line.act.v'))
 click('#nav button:nth-child(4)');p.wait_for_timeout(560)
 panel=p.locator('.lb').filter(has_text='炉渣').first.bounding_box()
 u=panel['x']+panel['width']/2;v=panel['y']+panel['height']/2
 p.mouse.move(u,v);p.mouse.down();p.mouse.move(u,v-9,steps=5);p.mouse.up();p.wait_for_timeout(180)
 assert ev('APP.pane.S.slag!==19')
 log('直接拖动炉渣',ev('APP.pane.S.slag'))
 click('#bPen');c=p.locator('#inkB').bounding_box();x=c['x']+50;y=c['y']+70
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+65,y+14,steps=3);p.mouse.up()
 assert ev('INK.S.board.length>0');click('#iu');assert ev('INK.S.board.length===0');click('#iq')
 log('板书写入与撤销',True)
 act("APP.open('yield');$('#gBase').click();APP.pane.set({purity:60});$('#gSweep').click()")
 assert ev("APP.pane.base.purity===80 && APP.pane.m().fe===420 && APP.pane.sweep")
 log('基准条件与自变量切换',True)
 act("APP.open('atom');APP.pane.playing=true;Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
 t=ev('APP.pane.t');p.wait_for_timeout(300);assert ev('APP.raf===0 && APP.pane.t')==t
 act("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('visibilitychange'))")
 p.wait_for_function(f"APP.pane.t>{t}");log('模拟隐藏后停帧和恢复',True)
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 try:
  p=b.new_page(viewport={'width':1366,'height':768},offline=True,has_touch=True)
  p.on('pageerror',lambda e:errors.append(e.stack[:350]))
  p.on('console',lambda e:errors.append(e.text[:250]) if e.type=='error' else None)
  p.on('request',lambda r:http.append(r.url) if r.url.startswith('http') else None)
  if 'ops' not in sys.argv:suite()
  if 'shots' not in sys.argv:operations()
  assert not errors and not http,(errors,http)
  if len(sys.argv)==1:(root/'检查/浏览器结果.json').write_text(json.dumps(dict(sha256=sha256(html.read_bytes()).hexdigest(),browser=b.version,errors=errors,http=http,results=results),ensure_ascii=False,indent=2),'utf8')
 finally:
  print('errors',errors[:3],flush=True)
  b.close()
