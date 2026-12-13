const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),A=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'}),url=pathToFileURL(path.resolve('../诗渡.html')).href
 const report={browser:browser.version(),runs:[],errs:[],network:[]}
 try{for (const [width,height] of [[390,844],[1366,768],[1920,1080],[768,1024]]){
 const touch=width<=800,page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
 page.setDefaultTimeout(4500)
 page.on('console',m=>{if(m.type()==='error')report.errs.push(m.text().slice(-200))})
 page.on('pageerror',e=>report.errs.push(String(e)))
 page.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())})
 const act=async a=>{const b=page.locator('[data-do="'+a+'"]').first();if(touch)await b.tap();else await b.click()}
 const press=k=>page.keyboard.press(k),read=fn=>page.evaluate(fn),sample={width,height,touch}
 await page.goto(url);await read(()=>document.fonts.ready)
 A(await read(()=>document.fonts.check('700 20px Song','山水')&&document.fonts.check('60px Shu','诗渡')))
 await act('sound');await page.reload();A.equal(await read(()=>state.fx),false);await act('sound')
 await act('settings');sample.voice=await read(()=>voice()?.name||null);await act('set:read')
 if(!sample.voice)A(!await read(()=>state.read));else await act('set:read')
 await act('close');await act('shelf');await act('open:p01');await act('shelfback');await act('switch:1');await act('open:v02');await act('close')
 await act('levels');await act('level:0');await act('start');await act('listen')
 const clickAnswer=async(ok=true)=>{
  const picks=await page.evaluate(ok=>{
   const q=qnow()
   if(q.m==='order')return (ok?q.answer:[...q.answer].reverse()).map(s=>run.order.indexOf(s))
   return [run.order.findIndex(v=>(v===q.answer)===ok)]
  },ok)
  for(const idx of picks)if(touch)await act('pick:'+idx);else await press(String(idx+1))
  if(picks.length>1){if(touch)await act('confirm');else await press('Enter')}
  A.equal(await read(()=>run.done&&run.ok),ok)
 }
 await clickAnswer(false);await act('original');await act('close');await act('next')
 await act('pause');await act('quit');await page.reload();await act('start')
 A.equal(await read(()=>run.index),1);A.equal(await read(()=>miss().length),1)
 await act('pause');await act('unpause')
 for(let i=0;i<4;i++){await clickAnswer();await act('next')}
 A.equal(await read(()=>$('.stats div:nth-child(2) b').textContent),'80%');A.equal(await read(()=>$('.result .lit')&&state.best['fill-0']),2)
 A(await read(()=>run.seconds>0));await act('quit');await act('errors');await act('review');await clickAnswer();await act('next');await act('quit')
 A.equal(await read(()=>miss().length),0)
 await act('mode:order');await act('start');await act('pick:2');await act('undo');A.equal(await read(()=>run.selected.length),0)
 for(let i=0;i<5;i++){await clickAnswer(i!==0);await act('next')}
 await act('retry');await clickAnswer();await act('next');await act('quit')
 for(const m of ['pair','flower','sense']){
  if(m==='sense'){await act('tab:1');await act('glyph:0')}else await act('mode:'+m)
  await act('start');let n=await read(()=>run.ids.length)
  for(let i=0;i<n;i++){await clickAnswer();await act('next')}
  A.equal(await read(()=>$('.stats div:nth-child(2) b').textContent),'100%');await act('after');await act('pause');await act('quit')
  if(m!=='sense'){await act('start');for(let i=0;i<n;i++){await clickAnswer();await act('next')}await act('quit')}
 }
 await act('tab:0');await act('start');await act('replace:flower-2')
 await act('pause');await act('quit');await act('start')
 A.equal(await read(()=>run.level),'flower-2')
 sample.playwrightInputs='all five + review + resume + next level'
 // Independent sweep in the same file. Dispatch DOM actions for each question.
 sample.scan=await read(()=>{
  const css=document.createElement('style');css.textContent='*{animation:none!important;transition:none!important}';document.head.append(css);state.fx=false;const issues=[],get=a=>document.querySelector('[data-do="'+a+'"]'),cmd=a=>get(a).click()
  let count=0
  function checkBoxes(q){
   for(const n of document.querySelectorAll('.question,.author,.opts button,.instruction,.correctpoem,.explain,.feedback,.track,.actions')){
    const b=n.getBoundingClientRect()
    if(b.left < -1||b.right>innerWidth+1||b.bottom>innerHeight+1||n.scrollWidth>n.clientWidth+3)
      issues.push([q.id,n.className,Math.round(b.bottom),n.scrollWidth,n.clientWidth])
   }
  }
  for(const path of Object.values(paths)){
   state.mode=path.mode;state.levels[path.mode]=path.k;fresh(path.id,path.ids)
   for(const id of path.ids){
    const q=qnow()
    if(id!==q.id)throw Error('Wrong page '+id)
    checkBoxes(q)
    if(q.m==='order'){
     if(run.order.join('')===q.answer.join(''))throw Error(id)
     for(const s of q.answer)cmd('pick:'+run.order.indexOf(s))
     cmd('confirm')
    }else cmd('pick:'+run.order.indexOf(q.answer))
    if(!run.ok||!document.querySelector('.yes'))throw Error('Wrong grading '+id)
    checkBoxes(q);cmd('next');count++
   }
   if(state.best[path.id]!==3||!document.querySelector('.result'))throw Error(path.id)
  }
  return {count,levels:Object.keys(paths).length,issues}
 })
 console.log(width,sample.scan.count,'layout issues',sample.scan.issues.length,sample.scan.issues.slice(0,8))
 report.runs.push(sample);await page.close()
 }
 const noVoice=await browser.newPage();await noVoice.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{value:undefined});Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})})
 noVoice.on('pageerror',e=>report.errs.push(String(e)));await noVoice.goto(url);await noVoice.locator('[data-do=settings]').click();await noVoice.locator('[data-do="set:read"]').click();A(!await noVoice.evaluate(()=>state.read||localOK));await noVoice.locator('[data-do=close]').click();await noVoice.locator('[data-do=start]').click();await noVoice.locator('[data-do=listen]').click();A((await noVoice.locator('#alert').textContent()).includes('普通话'));report.mockNoVoiceNoStorage='pass';await noVoice.close()
 }finally{await browser.close();fs.writeFileSync('../验收/流程.json',JSON.stringify(report,null,2))}
 A(!report.errs.length&&!report.network.length&&!report.runs.some(s=>s.scan.issues.length))
})()
