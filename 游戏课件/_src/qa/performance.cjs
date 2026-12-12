// Real timers, real keyboard input, no gameplay hooks apart from the original read-only state accessor.
const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const b=await chromium.launch(), log={chromium:b.version(),throttle:2,errors:[],trials:[]}
 try{for(const farm of [false,true]){
 if(process.argv[2]&&process.argv[2]!== (farm?'phonics':'piano'))continue
 const p=await b.newPage({viewport:{width:1366,height:768},offline:true})
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 const c=await p.context().newCDPSession(p)
 await c.send('Emulation.setCPUThrottlingRate',{rate:log.throttle})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../..',farm?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html')).href)
 await p.click(farm?'#sTime [data-v="90"]':'#sTime [data-v=q20]')
 if(farm)await p.click('#sGroup [data-v=mix]')
 await p.click('#homeGo')
 await p.waitForFunction(()=>__G()?.cur)
 await p.evaluate(()=>{
 window.framesQA=[];let prev
 function step(t){
   if(prev&&__G()) framesQA.push([__G().n,t-prev]);prev=t
   requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
 })
 for(let i=0;i<20;i++){
   await p.waitForFunction(n=>__G()?.n===n&&!__G().busy&&![...document.querySelectorAll('.hole')].some(h=>!h.classList.contains('up')),i,{timeout:8000})
   await p.waitForTimeout(380)
   await p.keyboard.press(await p.evaluate(f=>f?__G().cur[1]:'cdefgab'[__G().cur.d%7],farm))
   assert.equal(await p.evaluate(()=>__G()?.right),i+1)
 }
 if(farm)await p.waitForTimeout(2100);else await p.waitForSelector('#result')
 const result=await p.evaluate(()=>[1,6,11,16].map(lo=>{
 let t=framesQA.filter(([q])=>q>=lo&&q<lo+5).map(r=>r[1]).sort((a,b)=>a-b)
 return {lo,frames:t.length,fps:+(1000*t.length/t.reduce((a,b)=>a+b)).toFixed(1),p95ms:+t[Math.floor(.95*t.length)].toFixed(1)}
 }))
 console.log(farm?'phonics':'piano',result); log.trials.push({game:farm?'phonics':'piano',lite:await p.evaluate(()=>document.body.classList.contains('lite')),segments:result});await p.close()
 }}finally{await b.close();fs.writeFileSync(path.join(__dirname,process.argv[2]?'perf-'+process.argv[2]+'.json':'perf.json'),JSON.stringify(log,null,2)+'\n')}
 assert.deepEqual(log.errors,[])
})().catch(e=>{console.error(e);process.exitCode=1})
