// Real-time benchmark. No clock overrides. Includes question rebuilds and answer feedback.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const names=['云端音乐厅','地鼠拼装队']
;(async()=>{
 const browser=await chromium.launch(),rows=[]
 try{
 for(let g of [0,1]){
 const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1})
 const client=await p.context().newCDPSession(p)
 await client.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.context().setOffline(true)
 p.on('pageerror',e=>{throw e})
 const url=pathToFileURL(path.resolve(names[g]+'.html')).href,t=Date.now()
 await p.goto(url)
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('#scene,.homeHero .face')].map(a=>{let img=new Image();img.src=getComputedStyle(a).backgroundImage.slice(5,-2);return img.decode()}));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 const load=Date.now()-t
 console.log(names[g],load)
 for(let m of(process.argv.includes('quick')?(g?[0,1]:[1,0]):[0,1,2,3,4,5])){
 const click=a=>p.locator('[data-a="'+a+'"]').first().evaluate(t=>t.click())
 await click('modes');await click('mode:'+m)
 if(!g&&m===1)await click('set:speed:3')
 if(m!==5)await click('set:length:3')
 await click('start')
 await p.waitForFunction(()=>classroomState().G.phase==='answer')
 const result=await p.evaluate(async({g,m,long})=>new Promise(resolve=>{
 let a=[],prev=0,first=0,last=-1,n=0
 const key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))
 function tick(t){
 const {G}=classroomState()
 if(!first)first=t
 if(prev)a.push(t-prev);prev=t
 if(G.phase==='answer'&&G.round!==last&&G.t-G.begin>(g&&m===3?2300:!g&&m===1?410:620)){
 last=G.round;n++
 const p=G.teams[0]
 if(g){
 let targets=m===4?G.match.slice(0,2):m===3?['读对了']:m===0?[...G.id]:[m===2?G.id:G.id[1]]
 targets.forEach(v=>key(String(1+p.deck.findIndex((x,j)=>x===v&&!p.used.includes(j)))))
 }else{
 if(m===2)key('1234567890qwertyuio'[Number(G.id.slice(1))-G.low])
 else if(m===3)key(String(G.which+1))
 else (m===4?G.line:[G.id]).forEach(x=>key('cdefgab'[Number(x.slice(1))%7]))
 }
 }
 if((long&&!G.running)||(!long&&t-first>=8000)){
 const fps=b=>+(1000*b.length/b.reduce((a,b)=>a+b,0)).toFixed(1)
 resolve({ms:Math.round(t-first),frames:a.length,fps:fps(a),first:fps(a.slice(0,100)),last:fps(a.slice(-100)),slow:a.filter(x=>x>50).length,max:Math.round(Math.max(...a)),questions:n,hits:G.teams[0].hit});return
 }
 requestAnimationFrame(tick)
 } requestAnimationFrame(tick)
 }),{g,m,long:!g&&m===1})
 console.log(g,m,JSON.stringify(result))
 if(!result.hits||result.questions!==result.hits)throw Error('benchmark did not register every answer')
 rows.push({game:names[g],mode:m,load,...result})
 if(await p.evaluate(()=>classroomState().G.running)){await click('pause');await click('finish')}
 await click('home')
 }
 await p.close()
 }
 fs.writeFileSync(process.argv.includes('quick')?'.work/quick.json':'验收/性能数据.json',JSON.stringify({chromium:browser.version(),size:[1366,768],cpu:4,rows},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
