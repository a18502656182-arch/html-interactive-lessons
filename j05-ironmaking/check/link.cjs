const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert/strict')
const checks=[],samples=[],layout=[],errors=[]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',hasTouch:true,viewport:{width:1600,height:900}})
 const ev=(f,arg)=>p.evaluate(f,arg),wait=async()=>{await p.waitForFunction(()=>lesson.ready);await p.waitForTimeout(125)}
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(45000)
 const click=async a=>{await p.locator(a.startsWith('#')?a:'[data-a="'+a+'"]').last().click();await wait()}
 const seek=async n=>{await p.locator('[data-k=p]').fill(String(n));await wait()}
 const shot=async n=>p.screenshot({path:'screens/'+n+'.jpg',quality:92})
 const test=(a,n)=>{assert(a,n);checks.push(n);console.log(n)}
 const state=()=>ev(()=>({...lesson.state.lessons[lesson.state.id]}))
 const sample=async n=>{
  const r=await ev(()=>{
   const m=lesson.model,ui=document.querySelector('#micro'),s=lesson.state.lessons[1]
   return {v:s.v,p:s.p,heat:s.heat,fire:m.flame.visible,powder:m.heatUniform.value,cloud:m.liquid.uniforms.cloud.value,site:ui.dataset.site,micro:+ui.dataset.extent,caption:document.querySelector('#phase').textContent}
  })
  samples.push(r)
  assert.equal(r.micro,r.site==='lime'?r.cloud:r.powder)
  if(!r.heat)assert(!r.fire&&!r.powder&&!r.cloud)
  if(n)await shot(n)
  return r
 }
 await p.goto(pathToFileURL(path.resolve('J05.html')).href);await wait()
 await click('scene1')
 for(const [v,kind] of [[1,'tube'],[2,'lime']]){
  await click('step'+v);await click('heat1')
  for(const [n,value] of [['start',.1],['middle',.5],['end',1],['cold',.5]]){
   if(n==='cold')await click('heat0')
   await seek(value)
   const r=await sample(kind+'-'+n)
   test(r.site===kind&&(n==='middle'?r.micro>0&&r.micro<1&&r.fire:n==='end'?r.micro===1&&!r.fire:r.micro===0&&!r.fire),kind+' '+n)
  }
  for(let n of [0,.24,.61,.83,1]){await seek(n);await sample()}
  await click('heat1');await seek(.29);let r=await sample()
  test(r.powder>0&&!r.cloud,'先还原后浑浊 '+kind)
 }
 await seek(.42);await click('speed');await click('play');const a=await state()
 await click('#zoomLens')
 const z=await state()
 test(z.swap&&z.play&&z.speed===2&&z.p>a.p,'正放加速，主次交换不中断')
 await sample();await click('reverse');const backP=(await state()).p;await p.waitForTimeout(420);await click('play')
 const r=await state()
 test(!r.play&&r.reverse&&r.p<backP,'倒放并暂停');await sample()
 await p.waitForTimeout(220);assert.equal((await state()).p,r.p)
 await click('#swap');await click('step1');await seek(.49);await click('#zoomLens');await shot('large')
 const before=await state(),rating=await sample()
 await click('#track')
 const tracker=await state()
 test(await ev(()=>lesson.state.id===2&&document.querySelector('.audit').textContent.includes('3 × 2'))&&Math.abs(tracker.p-(.17+.67*rating.powder))<1e-6,'追踪继承氧转移位置并显示配平')
 await click('oxygen3');await click('mark2');await shot('tracked');await click('backLab')
 assert.deepEqual(await state(),before);checks.push('返回恢复原有实验、倒放、速度和大小')
 await click('heat0');await click('#track')
 test((await state()).p===.17,'常温进入独立原子幕从反应前开始')
 await click('backLab');await click('#tools');await click('reset')
 await p.setViewportSize({width:960,height:540})
 await click('scene3');await click('play')
 for(let v=0;v<5;v++){
  await click('step'+v)
  test(await p.locator('#micro').isVisible()===[2,3].includes(v),'高炉微观窗 '+v)
  if(v===2||v===3){
   const t=await state();await click('#zoomLens');await p.waitForTimeout(170)
   assert.equal((await state()).t,t.t);await click('#swap')
   await click('play')
   await p.waitForFunction(t=>lesson.state.lessons[3].t>t,t.t)
   await ev(()=>lesson.act('play'));await wait()
   assert((await state()).t>t.t)
  }
 }
 await p.setViewportSize({width:1600,height:900});await click('step2')
 await ev(()=>{lesson.state.lessons[3].t=7.6;lesson.draw()});await shot('carbon')
 test((await p.locator('#reaction').textContent()).includes('2CO'),'高温生成两份 CO')
 for(const [width,height] of [[1366,768],[390,844],[360,720]]){
  console.log(width);await p.setViewportSize({width,height})
  for(let id=0;id<5;id++){
   await ev(id=>{lesson.act('scene'+id);lesson.act('reset');if(id===3)lesson.act('play')},id)
   for(let i=0;i<[6,4,3,5,3][id];i++){
    const cmd=(id===2?'mark':id===4?'preset':'step')+i
    await ev(a=>lesson.act(a),cmd);await wait()
    const status=await ev(()=>{
     const $=s=>document.querySelector(s),rect=s=>$(s).getBoundingClientRect()
     const a=rect('article'),m=rect('main'),cv=$('#world'),m1=rect('#micro')
     const [t,,b,l]=cv.style.clipPath.slice(6,-1).split(' ').map(parseFloat)
     const gap=innerWidth<innerHeight?m.top+t-a.bottom:l-a.right
     const lens=$('#micro').hidden?null:{gap:innerWidth<innerHeight?m1.top-(m.bottom-b):l-m1.right,particles:rect('#particles').height}
     const over=[...document.querySelectorAll('article button,#pins button,footer,header button,#micro,#view,#action,#note')].filter(n=>{
      const r=n.getBoundingClientRect()
      return r.left< -1||r.top< -1||r.right>innerWidth+1||r.bottom>innerHeight+1
     }).map(n=>n.textContent)
     return {gap,lens,over}
    })
    layout.push({width,id,i,...status})
    if(width===390)await shot('phone-'+id+'-'+i)
   }
   if(id===1&&width===390){
    await click('step1');await p.locator('#zoomLens').tap();await wait();await shot('phone-large')
    await p.locator('#track').tap();await wait();await p.locator('[data-a=backLab]').tap();await wait()
    test((await state()).swap,'竖屏触摸放大、追踪、返回');await click('#swap')
   }
  }
 }
 const bad=layout.filter(r=>!Number.isFinite(r.gap)||r.gap<0||r.over.length||r.lens&&(r.lens.gap<0||r.lens.particles<45))
 console.log(bad);test(!bad.length,'逐步检查解说与模型边界、微观窗和控件');assert.deepEqual(errors,[])
 }finally{fs.writeFileSync('check/link.json',JSON.stringify({checks,samples,layout,errors},null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
