const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
const b=await chromium.launch()
try{
for(let i of [0,1]){
 const p=await b.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>console.log(e.message,e.stack.slice(0,420)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
 await p.goto(pathToFileURL(path.resolve(['云端音乐厅','地鼠拼装队'][i]+'.html')).href);await p.evaluate(()=>document.fonts.ready)
 const a=k=>p.locator('[data-a="'+k+'"]').first().click({timeout:3500})
 const snap=async n=>{await p.waitForTimeout(100);await p.screenshot({path:'.work/'+i+n+'.jpg',quality:91})}
 await snap('home');await a('modes');await snap('modes')
 await a('mode:1');await snap('settings');await a('start');await p.waitForTimeout(2700);await snap('play')
 await a('pause');await a('finish');await a('home');await a('map');await snap('map')
 await a('chapter:0');await a('level:0');await snap('card')
 await a('home');await a('class');await snap('class');await a('close');await a('collect');await snap('collect')
 await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
