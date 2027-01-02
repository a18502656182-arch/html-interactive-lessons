await wait(1900)
await ev(()=>APP.seek(1,0))
for(let i=0;i<12;i++){
 await ev(i=>{APP.seek(i,1e6);if(i<11)APP.setX(.5)},i)
 await shot('mobile'+(i+1),430)
 if(i===2){
 const b=await p.locator('#knob').boundingBox()
 await p.touchscreen.tap(b.x+b.width*.88,b.y+b.height*.5)
 console.log("触屏调氧",await ev(()=>ST.o2))
 await p.locator('.lens.show button').tap({timeout:4000});await wait(490)
 console.log('放大',await p.locator('.lens>div').first().boundingBox())
 await p.locator('.lens.show button').tap()
 }
}
await p.locator('#nt').tap()
await wait(600)
await shot('mobile-quiz')
await p.locator('#ex .o:nth-of-type(3)').tap({timeout:4000})
console.log('自测',await p.locator('#ex .nx').textContent())

