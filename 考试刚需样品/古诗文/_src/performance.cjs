const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),os=require('os'),A=require('node:assert/strict')
;(async()=>{
 const cpuOnly=process.argv.includes('--cpu-only')
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',args:cpuOnly?['--disable-gpu']:[]})
 try{
 const w=390,h=844,errs=[],page=await browser.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1})
 page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())})
 const cdp=await page.context().newCDPSession(page)
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 await page.goto(pathToFileURL(path.resolve('../诗渡.html')).href)
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 await page.waitForTimeout(450)
 const first=await page.evaluate(()=>({paint:performance.getEntriesByType('paint').map(p=>[p.name,p.startTime]),ready:performance.getEntriesByType('navigation')[0].loadEventEnd}))
 const results=await page.evaluate(async()=>{
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),fire=v=>document.querySelector('[data-do="'+v+'"]').click()
 let times=[],out=[],measuring=false
 function frame(t){if(measuring)times.push(t);requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
 for(const m of ['fill','order','pair','flower','sense']){
  if(m==='sense')fire('tab:1');else fire('mode:'+m)
  await wait(250);times=[];measuring=true;await wait(60);fire('start')
  const count=run.ids.length
  for(let i=0;i<count;i++){
   await wait(480)
   const q=qnow()
   if(m==='order'){
    for(const a of q.answer){fire('pick:'+run.order.indexOf(a));await wait(180)}
    fire('confirm')
   }else fire('pick:'+run.order.indexOf(q.answer))
   await wait(580);fire('next')
  }
  await wait(630);measuring=false
  const dt=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
  out.push({mode:m,count,frames:dt.length,sampleMs:+(times.at(-1)-times[0]).toFixed(1),fps:+(1000*dt.length/(times.at(-1)-times[0])).toFixed(2),p95ms:+dt[Math.floor(.95*dt.length)].toFixed(1),maxMs:+dt.at(-1).toFixed(1),over50:dt.filter(t=>t>50.1).length})
  fire('quit')
 }
 return out
 })
 const data={cpuOnly,browser:browser.version(),cpu:os.cpus()[0].model,os:os.release(),width:w,height:h,rate:4,first,results,errs}
 console.log(JSON.stringify(data));fs.writeFileSync(cpuOnly?'../验收/性能-禁用GPU.json':'../验收/性能.json',JSON.stringify(data,null,2))
 A(!errs.length&&results.every(x=>x.fps>45)&&first.ready<3000&&first.paint.some(x=>x[0]==='first-contentful-paint'&&x[1]<3000))
 }finally{await browser.close()}
})()
