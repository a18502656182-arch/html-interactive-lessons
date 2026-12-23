const {launch,url,out}=require('./shot.cjs'),fs=require('fs'),path=require('path')
let log=[],issues=[]
;(async()=>{
let br=await launch()
try{
for(let n of [0,1]){
let p=await br.newPage({offline:true,hasTouch:true,reducedMotion:'reduce'})
p.on('pageerror',e=>issues.push(e.message));p.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
p.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url().slice(0,30))})
await p.goto(url(n))
let click=id=>p.evaluate(id=>document.getElementById(id).click(),id),wait=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
for(let [width,height] of [[390,844],[844,390],[768,1024],[1366,768],[1920,1080]]){
await p.setViewportSize({width,height});await wait()
for(let i=0;i<(n?6:5);i++){
 await click('page'+i);if(n&&i===4)await click('reveal')
 if(!n&&i===2){await click('task0');await p.evaluate(()=>{let el=document.querySelector('#svr');el.value=180;el.dispatchEvent(new Event('input'))})}
 if(!n&&i===4)await click('case4')
 await wait()
 let a=await p.evaluate(()=>{
 let q=document.querySelector('#panel'),b=document.querySelector('#view'),bad=[]
 for(let e of document.querySelectorAll('header button,main button,select,nav button')){
 if(!e.offsetWidth)continue
 let r=e.getBoundingClientRect()
 if(e.scrollWidth>e.clientWidth+1||r.left<-.5||r.right>innerWidth+.5)bad.push([e.id,e.clientWidth,e.scrollWidth,Math.round(r.x)])
 }
 return [document.body.scrollWidth-innerWidth,q.scrollWidth-q.clientWidth,b.offsetWidth,b.offsetHeight,q.scrollHeight-q.clientHeight,bad]
 })
 log.push([width,n,i,...a]);if(a[0]>0||a[1]>0||a.at(-1).length)issues.push([n,i,width,a])
 if(width===1920||width===390&&[0,n?5:1].includes(i)){
 let name=await p.locator('#panel h2').innerText()
 let file=path.join(__dirname,'results',(n?'制图':'心动')+'-'+(width===390?'手机-':'')+'0'+(i+1)+'-'+name+'.png')
 await p.screenshot({path:file})
 }
 if(width===1920&&n&&i===0){await click('foldBtn');await wait();await p.screenshot({path:path.join(__dirname,'results','制图-01B-立起图纸.png')});await click('foldBtn')}
}
console.log(n,width)
}
await p.close()
}
console.log(JSON.stringify(issues));console.log(log.filter(a=>a[0]>=1300&&a.at(-2)>0))
fs.writeFileSync(path.join(__dirname,'results','layout.json'),JSON.stringify({log,issues},null,1))
if(issues.length)process.exitCode=1
}finally{await br.close()}
})()
