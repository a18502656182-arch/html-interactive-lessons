const {launch,url}=require('./shot.cjs')
const assert=require('node:assert')
;(async()=>{
let br=await launch(),err=[]
try{
for(let i of [0,1]){
 let p=await br.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true,reducedMotion:'no-preference'})
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())})
 await p.goto(url(i));await p.waitForTimeout(420)
 if(!i){let a=await p.locator('#timer').innerText();await p.waitForTimeout(560);assert(a!==await p.locator('#timer').innerText());await p.keyboard.press('Space')}
 let c=await p.context().newCDPSession(p),box=await p.locator('#view').boundingBox()
 async function touch(type,...points){await c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map(([x,y],id)=>({x,y:y+box.y,id}))});await p.waitForTimeout(62)}
 const screen=()=>p.locator('#view canvas').first().screenshot()
 let before=await screen()
 await touch('Start',[130,140]);await touch('Move',[107,135]);await touch('Move',[80,121]);await touch('End')
 await p.waitForTimeout(230);let after=await screen()
 console.log('rotate',i,before.length,after.length);assert(!before.equals(after))
 await touch('Start',[110,148],[265,148]);await touch('Move',[88,148],[280,148]);await touch('Move',[56,148],[328,148]);await touch('End')
 await p.waitForTimeout(240);let zoom=await screen()
 console.log('pinch',i,zoom.length);assert(!after.equals(zoom))
 await p.locator('#cam0').tap();await p.waitForTimeout(1100)
 if(i){
 await p.locator('#foldBtn').tap();await p.waitForTimeout(1800);assert(await p.locator('#fold').inputValue()==='100')
 await p.touchscreen.tap(192,box.y+143);await p.waitForTimeout(310);console.log('point tap',await p.locator('#proj').innerText())
 await p.locator('#page5').tap();await p.waitForTimeout(500)
 await p.locator('#cam2').tap();await p.waitForTimeout(1280)
 box=await p.locator('#view').boundingBox();await p.touchscreen.tap(192,box.y+140)
 assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('codex.views.real.v1')).grid.includes(0)))
 console.log('block',await p.evaluate(()=>JSON.parse(localStorage.getItem('codex.views.real.v1')).grid))
 }else{
 await touch('Start',[195,148]);await touch('Move',[245,148]);await touch('Move',[305,148]);await touch('End')
 assert(+await p.locator('#split').getAttribute('aria-valuenow')>60)
 console.log('drag',await p.locator('#split').getAttribute('aria-valuenow'))
 await p.locator('#ph1').tap();await p.waitForTimeout(380);assert((await p.locator('#phaseName').innerText()).includes('快速射血'))
 }
 await p.close()
}
console.log('errors',err)
assert.equal(err.length,0)
}finally{await br.close()}
})()
