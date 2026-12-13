const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{for(let [width,height] of [[390,844],[1366,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true})
 p.on('pageerror',e=>console.log(e.message,e.stack.slice(0,190)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,90))})
 await p.goto(pathToFileURL(path.resolve('离子工坊.html')).href)
 await p.evaluate(()=>document.fonts.ready)
 const ac=async(...a)=>p.evaluate(a=>{for(const code of a){let t=document.querySelector('[data-a="'+code+'"]');if(!t)throw Error(code);t.click()}},a)
 const ss=async s=>{await p.waitForTimeout(440);await p.screenshot({path:'.work/'+width+s+'.jpg',quality:91})}
 await ss('home');await ac('levels:build','go:build:0');await ss('build');await ac('num:0:1','num:1:1','submit');await ss('bad')
 await ac('pause','home','pack:0','levels:model','go:model:0');await ss('model');await ac('pause','home','levels:pair','go:pair:0','left:0','right:0');await ss('pair')
 await p.close()
}}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
