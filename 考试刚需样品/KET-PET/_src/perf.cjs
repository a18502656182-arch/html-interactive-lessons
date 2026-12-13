const {chromium}=require('playwright'),{create,url,errors}=require('./driver.cjs'),assert=require('assert').strict,fs=require('fs')
;(async()=>{
 const b=await chromium.launch()
 try{
 const metrics={chromium:b.version(),cpu:4,viewport:[390,844],scale:1,loads:[],rows:[]}
 for(let mode=0;mode<3;mode++){
 const {p,steps}=await create(b,390,844)
 const client=await p.context().newCDPSession(p)
 await client.send('Emulation.setCPUThrottlingRate',{rate:4})
 const t=Date.now();await p.goto(url)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 metrics.loads.push(Date.now()-t)
 await steps('port','tab:1','run:'+mode+':1')
 await p.waitForTimeout(320)
 let row=await p.evaluate(async m=>{
 let interval=[],end=false,prev
 function frame(t){if(end)return;if(prev)interval.push(t-prev);prev=t;requestAnimationFrame(frame)}
 const delay=n=>new Promise(r=>setTimeout(r,n))
 requestAnimationFrame(frame)
 for(let i=0;i<20;i++){
 await delay(395)
 const {keys}=solution()
 for(const k of keys){pressKey(k);if(m===1)await delay(67)}
 await delay(573)
 clickStep('next')
 }
 await delay(410)
 end=true
 const fps=a=>Math.round(1e4*a.length/a.reduce((a,b)=>a+b,0))/10
 return {mode:m,score:document.querySelector('.numbers').children[1].firstChild.textContent,frames:interval.length,durationMs:Math.round(interval.reduce((a,b)=>a+b,0)),avgFPS:fps(interval),first100:fps(interval.slice(0,100)),last100:fps(interval.slice(-100)),over50ms:interval.filter(x=>x>50).length,maxMs:Math.round(Math.max(...interval)),p95Ms:+interval.sort((a,b)=>a-b)[Math.floor(interval.length*.95)].toFixed(1)}
 },mode)
 console.log(metrics.loads[mode],row);metrics.rows.push(row);assert.equal(row.score,'20/20')
 await p.close()
 }
 assert.equal(errors.length,0)
 fs.mkdirSync('验收',{recursive:true})
 fs.writeFileSync('验收/性能数据.json',JSON.stringify(metrics,null,2)+'\n')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
