const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch()
try{
for(let [w,h] of [[390,844],[1366,768]]){
 const p=await b.newPage({viewport:{width:w,height:h},hasTouch:w===390})
 p.on('pageerror',e=>console.error(e.message.slice(0,180)))
 p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,130))})
 await p.goto(pathToFileURL(path.resolve('极境科考.html')).href)
 await p.evaluate(()=>document.fonts.ready)
 const a=async x=>p.locator('[data-act="'+x+'"]').evaluate(b=>b.click())
 const snap=async name=>{await p.waitForTimeout(362);await p.screenshot({path:'.work/'+w+name+'.png'})}
 await snap('home');await a('mode:0');await snap('route');await a('start:0');await snap('pair')
 await a('pause');await a('home');await a('pack:1')
 for(let m of [0,1,2]){
 await a('mode:'+m);await a('start:0');await snap('bio'+m);await a('pause');await a('home')
 }
 await a('cards');await snap('card');await a('flip');await p.waitForTimeout(210);await snap('answer')
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
