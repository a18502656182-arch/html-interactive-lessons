const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('assert').strict
;(async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
 const p=await browser.newPage()
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,100))})
 await p.goto(pathToFileURL(path.resolve('教师使用说明.html')).href)
 await p.evaluate(()=>Promise.all([...document.images].map(el=>{el.loading='eager';return el.decode()})))
 for(const width of [1366,1024,390]){
 await p.setViewportSize({width,height:768})
 await p.locator('nav a').last().click()
 const [count,bad]=await p.evaluate(()=>[document.images.length,document.body.scrollWidth>innerWidth||[...document.images].some(i=>!i.naturalWidth)])
 assert.equal(count,28);assert(!bad);console.log(width,count,'pictures OK')
 }
 assert(!errors.length,JSON.stringify(errors))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
