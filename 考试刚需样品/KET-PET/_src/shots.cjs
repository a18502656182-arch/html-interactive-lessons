const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
const url=pathToFileURL(path.resolve('词旅飞行社.html')).href
;(async()=>{
 const b=await chromium.launch(),issues=[]
 try{
 for(let [width,height] of [[390,844],[1366,768],[1920,1080],[768,1024]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true})
 const out=(process.argv[2]==='final'?'验收':'.work')+'/'+width
 fs.mkdirSync(out,{recursive:true});p.setDefaultTimeout(3400)
 await p.context().setOffline(true)
 p.on('pageerror',e=>issues.push(e.message));p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,150))})
 p.on('request',r=>{if(!/^(file|data):/.test(r.url()))issues.push(r.url().slice(0,100))})
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const a=async(...args)=>{for(let arg of args)await p.evaluate(arg=>{const el=document.querySelector((document.querySelector('#overlay').hidden?'#app':'#overlay')+' [data-action="'+arg+'"]');if(!el)throw Error(arg);el.click()},arg)}
 const shot=async(name)=>{
 await p.waitForTimeout(process.argv[2]==='quick'?300:540)
 let bad=await p.evaluate(()=>{
 let root=document.querySelector('#overlay').hidden?document.querySelector('#app'):document.querySelector('#overlay')
 let errors=[]
 for(let e of root.querySelectorAll('button,.ticket,.slots,.prompt,.where,.logo,.vista,.numbers,.quizhead,.flightbar,.evaluation,.stage,.pop,.stop,.response')){
 let r=e.getBoundingClientRect();if(!r.width)continue
 if(r.left< -2||r.top< -2||r.right>innerWidth+2||r.bottom>innerHeight+2||e.scrollWidth>e.clientWidth+3&&e.matches('button,.slots,.prompt,.where,.evaluation'))errors.push((e.dataset.action||e.className)+' '+e.scrollWidth+'/'+e.clientWidth+' '+Math.round(r.top)+'-'+Math.round(r.bottom))
 }
 return errors})
 if(bad.length)issues.push({name,width,bad})
 await p.screenshot({path:out+'/'+name+'.jpg',quality:91})
 }
 await shot('01');await a('map');await shot('02');await a('region:0');await shot('03');await a('run:0:0');await shot('04');await a('pause','home','port','run:1:0');await shot('05');await a('pause','home','port','run:2:0');await shot('06')
 if(process.argv[2]!=='quick'){await a('pause','home','packs');await shot('07');await a('pack:1');await shot('08');await a('map');await shot('09');await a('region:0','run:2:0');await shot('10')
 await a('pause','home','packs','pack:0','map','region:1','run:0:0');await shot('20')
 await a('pause','home','map','region:2','run:2:0');await shot('21')
 await a('pause','home','map','region:3','run:1:0');await p.keyboard.down('Space');await shot('22');await p.keyboard.up('Space')
 await a('pause','home','port','tab:1');await shot('23')
 await a('close','audio');await shot('24')}
 console.log(width);await p.close()
 if(width===1366&&process.argv[2]==='quick')break
 }
 console.log(JSON.stringify(issues));if(issues.length)process.exitCode=1
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
