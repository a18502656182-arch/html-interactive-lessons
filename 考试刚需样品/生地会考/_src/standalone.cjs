// Run both one-pack builds with exactly the same interaction solver.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
const {setup,packs}=require('./observer.cjs')
;(async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
 for(const pack of packs){
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 await setup(p,errors)
 await p.goto(pathToFileURL(path.resolve('.work/'+pack.id+'.html')).href)
 assert.equal(await p.locator('.switch button').count(),1)
 assert.equal(await p.locator('.switch button').innerText(),pack.title)
 for(let i=0;i<3;i++){
 const r=await p.evaluate(i=>{clickAct('mode:'+i);clickAct('all');const s=fast();clickAct('home');return s},i)
 assert(r.includes('100%')&&r.includes(pack.items.length+'/'+pack.items.length))
 }
 console.log(pack.id,'single pack, all three modes OK')
 await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
