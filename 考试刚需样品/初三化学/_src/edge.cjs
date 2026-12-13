// Special cases that do not require replaying the screenshots.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert').strict
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}}),errors=[]
p.setDefaultTimeout(4200);await p.context().setOffline(true)
p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,120))})
await p.addInitScript(()=>{
 window.count=0
 const fn=WebGLRenderingContext.prototype.drawElements
 WebGLRenderingContext.prototype.drawElements=function(...args){count++;return fn.apply(this,args)}
 window.act=(...a)=>a.forEach(x=>document.querySelector('[data-a="'+x+'"]').click())
})
await p.goto(pathToFileURL(path.resolve('离子工坊.html')).href)
await p.evaluate(()=>act('pack:0','levels:model','go:model:0'))
await p.waitForFunction(()=>count>=4)
const client=await p.context().newCDPSession(p)
const r=await p.locator('canvas').boundingBox(),point=(off=0)=>[{x:r.x+r.width*.4+off,y:r.y+r.height*.4+off,id:2}]
await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point()})
await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(65)})
await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
const pause=async()=>{await p.waitForTimeout(120);const n=await p.evaluate(()=>count);await p.waitForTimeout(250);assert.equal(n,await p.evaluate(()=>count));return n}
await p.evaluate(()=>document.querySelector('#globe').style.display='none')
const off=await pause()
await p.evaluate(()=>document.querySelector('#globe').style.display='')
await p.waitForFunction(n=>count>n,off)
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
await pause();assert(await p.locator('dialog').isVisible())
await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));act('close')})
await p.evaluate(()=>document.querySelector('canvas').getContext('webgl').getExtension('WEBGL_lose_context').loseContext())
await p.waitForSelector('.still')
await p.evaluate(()=>act('answer:'+Array.from(document.querySelectorAll('.option')).findIndex(x=>x.textContent.slice(1)==='H2O'),'next'))
await p.waitForSelector('.still')
await p.evaluate(()=>act('pause','home','pack:1','levels:build','go:build:0'))
await p.evaluate(()=>{for(let j=0;j<6;j++)act('num:0:3','num:1:3','submit','next')})
assert.match(await p.innerText('.points'),/0%/)
await p.evaluate(()=>act('retry'))
assert(await p.locator('.build .chamber').isVisible())
await p.evaluate(()=>act('pause','home','levels:build'))
assert(await p.locator('[data-a="go:build:1"]').isDisabled())
await p.evaluate(()=>act('close','wrong','review:build'))
await p.evaluate(()=>act('num:0:1','num:1:2','submit'))
assert.match(await p.innerText('.feedback'),/电荷平衡/)
await p.reload()
await p.evaluate(()=>act('wrong'))
assert.equal(await p.locator('.errors>span').count(),5)
assert.deepEqual(errors,[]);console.log('OK touch gesture, hidden model, visibility simulation, context loss, zero stars, persistent wrong answers, retry')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
