const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(),dir=path.join(__dirname,'.work')
 fs.mkdirSync(dir,{recursive:true})
 try{
 const p=await b.newPage({viewport:{width:1200,height:800},offline:true})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.stack))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))issues.push(m.text())})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../../_design/design-system.html')).href)
 await p.evaluate(()=>document.fonts.ready)
 for(const [name,selector,index] of [['components','.set',0],['cards','.cards',0],['character','section',1],['notes','.plate',2]])await p.locator(selector).nth(index).screenshot({path:path.join(dir,name+'.png')})
 assert.equal(await p.locator('.plate image').count(),10)
 assert.equal(await p.locator('.cards svg').count(),75)
 assert.equal(await p.locator('.set article').count(),36)
 assert.deepEqual(issues,[])
 console.log('design',await p.evaluate(()=>[document.body.scrollWidth,innerWidth]),issues)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
