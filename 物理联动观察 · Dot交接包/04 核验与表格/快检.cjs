// 本脚本检测开发试跑工程。自行制作新课时，另写对应数值断言、热点路径并逐幕目检。
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),eng=path.join(root,'03 可编辑工程'),src=path.join(eng,'课题')
const capture=process.argv.includes('--stills'), kit=process.argv.includes('--kit')
const url=f=>pathToFileURL(f).href, course=JSON.parse(fs.readFileSync(path.join(src,'课题.json'),'utf8').replace(/^\uFEFF/,''))
const errors=[],result={time:new Date().toISOString()}
async function main(){
 const b=await chromium.launch({headless:true,executablePath:process.env.COURSE_CHROME||undefined,ignoreDefaultArgs:['--enable-unsafe-swiftshader','--use-angle=swiftshader'],args:['--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[])]})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}})
 p.setDefaultTimeout(8000)
 await p.addInitScript(()=>{
  const glSet=new Set(), native=HTMLCanvasElement.prototype.getContext
  window.realContexts=()=>Array.from(glSet).filter(gl=>gl.canvas.isConnected&&gl.canvas.width>100&&!gl.isContextLost())
  HTMLCanvasElement.prototype.getContext=function(k,...a){
   const gl=native.call(this,k,...a)
   if(k==='webgl2'&&gl)glSet.add(gl)
   return gl
  }
 })
 p.on('pageerror',e=>{console.error((e.stack||e.message).slice(0,380));errors.push(e.message.slice(0,200))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('联网 '+r.url().slice(0,150))})
 const settle=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
 const to=async f=>{await p.goto(f,{waitUntil:'load'});await settle()}
 const lessonUrl=url(path.join(eng,capture?'预览.html':'试跑.html'))
 await to(lessonUrl)
 await p.waitForFunction(()=>window.lesson?.state?.steps?.calls>0)
 await p.waitForTimeout(300)
 result.chrome=b.version()
 result.device=await p.evaluate(()=>{const gl=document.querySelector('#lab canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)})
 console.log(result.chrome,result.device)
 await p.screenshot({path:'工程截图.jpg',quality:93})
 if(capture){
  const dir=path.join(src,'后备图')
  fs.mkdirSync(dir,{recursive:true})
  for(const [i,s] of course.scenes.entries())for(const [v,opt] of s.opts.entries()){
    await p.evaluate(([i,v])=>window.lesson.enter(i,v),[i,v]);await settle();await p.waitForTimeout(210)
    let img=await p.evaluate(()=>{let src=document.querySelector('#lab canvas'),c=document.createElement('canvas'),f=src.width/1440;c.width=1024;c.height=641
    c.getContext('2d').drawImage(src,0,63*f,1160*f,726*f,0,0,1024,641)
    return c.toDataURL('image/jpeg',.91).split(',')[1]})
    fs.writeFileSync(path.join(dir,i+'-'+v+'.jpg'),Buffer.from(img,'base64'))
    console.log(i+1,opt)
  }
 }else{
  if(course.code==='DEMO'){
   result.points=[]
   for(const [v,speed] of [.4,.6,0].entries()){
    await p.locator('#options button').nth(v).click()
    for(let t of [0,.5,1]){
     await p.evaluate(t=>window.lesson.seek(t),t);await settle()
     let value=(2*t*speed).toFixed(2)+' m'
     for(const zone of ['#read','#facts'])assert((await p.locator(zone).innerText()).includes(value),zone+' '+value)
     result.points.push([speed,t*2,value])
    }
   }
   await p.locator('#options button').first().click()
   const r=await p.locator('#illustration').boundingBox()
   await p.mouse.move(r.x+3,r.y+50);await p.mouse.down();await p.mouse.move(r.x+r.width*.5,r.y+50,{steps:6});await p.mouse.up();await settle()
   assert(Math.abs(await p.evaluate(()=>lesson.state.p)-.5)<.015)
   await p.click('#pinA');await settle()
   await p.locator('#options button').nth(1).click();await settle()
   await p.click('#inspectAB');await settle()
   const ab=(await p.locator('.ab').innerText()).replace(/\n/g,' ')
   assert(ab.includes('0.40 m')&&ab.includes('0.60 m'),ab)
   result.ab=ab;await p.screenshot({path:'同刻对照.jpg',quality:91})
   await p.click('#exit')
   await p.click('#play');await p.waitForTimeout(220)
   let prev=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return lesson.state.p})
   await p.waitForTimeout(260)
   assert.equal(await p.evaluate(()=>lesson.state.p),prev)
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
   await p.waitForFunction(t=>lesson.state.p>t,prev)
   await p.click('#play');await settle()
   assert(!await p.evaluate(()=>lesson.state.run))
   result.pageResume=true
   for(let [width,height] of [[1366,768],[820,1024],[390,844],[1440,810]]){
    await p.setViewportSize({width,height});await settle()
    assert(await p.locator('#lab canvas').first().isVisible())
   }
   await p.addInitScript(()=>{if(location.search!=='?flat')return;const prev=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:prev.call(this,k,...args)}})
   await to(lessonUrl+'?flat')
   for(let n=0;n<3;n++){await p.locator('#options button').nth(n).click();await p.waitForFunction(()=>document.querySelector('img')?.naturalWidth>500);await settle()}
   result.flat=true
  }
  if(kit){
   await to(url(path.join(root,'00 开始交接.html')))
   await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.clipTest=t},configurable:true}))
   await p.click('#copy');assert.equal(await p.evaluate(()=>document.activeElement.id),'range')
   await p.fill('#range','测试范围');await p.fill('#source','教材资料.pdf')
   const txt=await p.inputValue('#prompt')
   assert(txt.includes('测试范围')&&txt.includes('教材资料.pdf')&&txt.includes('联动观察'))
   await p.click('#copy')
   assert.equal(await p.evaluate(()=>window.clipTest),txt)
   assert(txt.includes('交接包目录'))
   result.copyContent=true
   await p.screenshot({path:'交接页.jpg',quality:93})
   await p.setViewportSize({width:390,height:844})
   await p.selectOption('#filter','J12')
   assert.equal(await p.locator('a[data-scene]:visible').count(),7)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.setViewportSize({width:1440,height:810})
   let refs=await p.evaluate(()=>Array.from(document.querySelectorAll('a[data-course]'),a=>a.href))
   assert.equal(refs.length,9)
   assert.equal(await p.locator('a[data-scene]').count(),35)
   const scenes=await p.evaluate(()=>Array.from(document.querySelectorAll('a[data-scene]'),a=>a.href))
   result.refs=[];result.links=0
   for(let href of refs){
    await to(href)
    await p.waitForFunction(()=>window.realContexts().length>0)
    await p.waitForTimeout(260)
    const name=await p.title(),active=await p.evaluate(()=>window.realContexts().length)
    console.log(name,active)
    result.refs.push([name,active])
    for(const scene of scenes.filter(x=>x.startsWith(href+'#'))){
     await p.evaluate(x=>{location.hash=new URL(x).hash},scene)
     await p.waitForFunction(k=>window.lesson?.state.k===k&&window.lesson?.state.steps?.calls>0,Number(scene.split('=')[1])-1)
     await settle()
     result.links++
    }
   }
   assert.equal(result.links,35)
  }
 }
 assert.deepEqual(errors,[])
 console.log('通过')
 }finally{await b.close();fs.writeFileSync('试跑检查.json',JSON.stringify({...result,errors},null,2))}
}
main().catch(e=>{console.error(String(e.stack||e).slice(0,550));process.exitCode=1})

