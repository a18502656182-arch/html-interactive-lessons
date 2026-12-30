const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert/strict')
const errors=[],report=[],mode=process.argv[2]||'all'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 try{
 const c=await b.newContext({offline:true,reducedMotion:"reduce",viewport:{width:1600,height:900},hasTouch:true})
 const p=await c.newPage(),ev=(f,arg)=>p.evaluate(f,arg),wait=n=>p.waitForTimeout(n)
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const ready=async()=>{await p.waitForFunction(()=>window.lesson?.ready,null,{timeout:20000});await wait(130)}
 const click=async a=>{await p.locator('[data-a="'+a+'"]').first().click({timeout:4000});await ready()}
 const act=async a=>{await ev(a=>lesson.act(a,a),a);await ready()}
 const shot=async n=>{await ready();await p.screenshot({path:'screens/'+n+'.jpg',quality:93});console.log(n)}
 await p.goto(pathToFileURL(path.resolve('J05.html')).href);await ready()
 for(const id of mode==="core"?[3]:[0,1,2,3,4]){
  const prefix=String(id+1)
  await act('scene'+id)
  if(await ev(()=>lesson.state.lessons[lesson.state.id].play))await act('play')
  await shot(prefix+'-0')
  report.push(await ev(()=>{
    if(lesson.model.base){lesson.model.base.visible=false;lesson.draw()}
    let a=document.querySelector('canvas'),b=document.createElement('canvas'),w=b.width=a.width,h=b.height=a.height,g=b.getContext('2d')
    g.drawImage(a,0,0);let d=g.getImageData(0,0,w,h).data,x0=w,x1=0,y0=h,y1=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(x+y*w)*4+3]>178){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
    if(lesson.model.base){lesson.model.base.visible=true;lesson.draw()}
    return {id:lesson.state.id,w,h,x0,x1,y0,y1,area:h/innerHeight,spanX:(x1-x0+1)/w,spanY:(y1-y0+1)/h}
  }))
  await act('bright');await shot(prefix+'-bright');await act('bright')
  await act('zoomIn');await shot(prefix+'-close');await act('resetView')
  await act('clean');await p.addStyleTag({content:'body.clean header,body.clean footer,body.clean #view{visibility:hidden}'})
  await shot(prefix+'-bare');await act('clean')
    if(id===0){for(let i=1;i<=5;i++){await click('step'+i);await shot('1-'+i)}}
  if(id===1){for(let i=1;i<=3;i++){await click('step'+i);await shot('2-'+i)}await act('step0');await click('heat0');await shot('2-4');await act('heat1')}
  if(id===2){for(let i=1;i<=2;i++){await click('mark'+i);await shot('3-'+i)}await act('mark0')}
  if(id===4){for(let i=1;i<=2;i++){await click('preset'+i);await shot('5-'+i)}await act('preset0');for(let [j,g] of [[3,30],[4,0]]){await p.locator('[data-k=grade]').fill(String(g));await shot('5-'+j)}await act('preset0')}
  if(id===3){
   for(let i=1;i<=4;i++){await click('step'+i);await shot('4-'+i)}
  await click('tap1');await shot('4-slag');assert.deepEqual(await ev(()=>lesson.model.taps.map(t=>t.runner.visible)),[true,false])
  await click('tap2');await shot('4-iron');assert.deepEqual(await ev(()=>lesson.model.taps.map(t=>t.runner.visible)),[false,true])
  }
  await act('step0')
  for(let [width,height] of [[390,844],[1366,768],[1920,1080]]){
   await p.setViewportSize({width,height});await wait(180)
   await shot(prefix+'-w'+width)
   report.push(await ev(()=>({id:lesson.state.id,w:innerWidth,h:innerHeight,area:document.querySelector('canvas').clientHeight/innerHeight,overflow:[...document.querySelectorAll('button,h1,footer,article')].filter(b=>b.getBoundingClientRect().right>innerWidth+1||b.getBoundingClientRect().bottom>innerHeight+1).map(b=>b.textContent)})))
  }
  await p.setViewportSize({width:1600,height:900})
 }
 console.log(report.filter(r=>r.spanY));fs.writeFileSync('check/'+mode+'.json',JSON.stringify({chromium:b.version(),errors,report},null,2))
 assert.equal(errors.length,0);assert(report.every(r=>r.area>=.75&&(r.overflow?r.overflow.length===0:Math.max(r.spanY,r.spanX)>=.70)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
