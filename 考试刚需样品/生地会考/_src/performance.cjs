// Real rAF intervals. No synthetic clock, animation freeze or application state changes.
const {chromium}=require('playwright'),{setup,url,packs}=require('./observer.cjs'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch(),issues=[],summary={browser:b.version(),device:{width:390,height:844,dpr:2,cpu:4},startup:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,hasTouch:true})
const session=await p.context().newCDPSession(p)
await session.send('Emulation.setCPUThrottlingRate',{rate:4})
await setup(p,issues)
for(let i=0;i<3;i++){
 const t=Date.now()
 await p.goto(url)
 await p.evaluate(async()=>{
 await document.fonts.ready
 await Promise.all([...document.querySelectorAll('.pilot,.mount,.pine,.lab,.asset')].map(el=>{
 const img=new Image()
 img.src=getComputedStyle(el).backgroundImage.slice(5,-2)
 return img.decode()
 }))
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 })
 summary.startup.push(Date.now()-t)
}
console.log('startup',summary.startup)
for(const [i,P] of packs.entries()){
 for(const m of [0,1,2]){
 await p.evaluate(([i,m])=>{clickAct('pack:'+i);clickAct('mode:'+m);clickAct('all')},[i,m])
 const r=await p.evaluate(()=>new Promise((resolve,reject)=>{
 let first,prev,last=0,answer=true,times=[],actions=0
 function tick(t){
 try{
 if(!first){first=last=t}
 if(prev)times.push(t-prev)
 prev=t
 if(document.body.className==='result'){
 const rate=a=>+(1000*a.length/a.reduce((s,t)=>s+t,0)).toFixed(1),sorted=[...times].sort((a,b)=>a-b)
 resolve({actions,correct:document.querySelector('.metrics b').innerText,ms:Math.round(t-first),frames:times.length,fps:rate(times),first100:rate(times.slice(0,100)),last100:rate(times.slice(-100)),p95:+sorted[Math.floor(.95*times.length)].toFixed(2),max:Math.round(sorted.at(-1)),over50:times.filter(t=>t>50).length})
 return
 }
 if(t-first>65000)throw Error('did not finish')
 const shown=!document.querySelector('#response').hidden
 if(shown&&t-last>=385){clickAct('advance');last=t;answer=true}
 else if(!shown&&t-last>=345){solve();last=t;actions++;answer=false}
 requestAnimationFrame(tick)
 }catch(e){reject(e)}
 }
 requestAnimationFrame(tick)
 }))
 const data={pack:P.id,mode:['快速配对','分类投放','判断冲刺'][m],...r}
 console.log(JSON.stringify(data))
 summary.runs.push(data)
 assert.equal(r.actions,P.items.length);assert.equal(r.correct,'100%')
 await p.evaluate(()=>clickAct('home'))
 }
}
assert.deepEqual(issues,[])
fs.mkdirSync('验收',{recursive:true})
fs.writeFileSync('验收/性能.json',JSON.stringify(summary,null,2)+'\n')
assert(summary.runs.every(r=>r.fps>=45));assert(Math.max(...summary.startup)<3000)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
