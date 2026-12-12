// Playwright. Compare actual b3b5318 offline pages and the rebuild via their public controls.
const { chromium }=require('playwright'), path=require('path'), {pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict')
const legacyWarnings=new Set()
const wd=path.join(__dirname,'.work'),errors=[]
fs.mkdirSync(wd,{recursive:true})
async function run(browser,f,old){
 const name=f?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html'
 const file=old?path.join(wd,'baseline'+Number(f)+'.html'):path.join(__dirname,'../..',name)
 if(old)fs.writeFileSync(file,require('child_process').execFileSync('git',['show','b3b5318:游戏课件/'+name],{maxBuffer:4000000}))
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1024,height:768}})
 p.setDefaultTimeout(15000)
 p.setDefaultNavigationTimeout(90000)
 p.on('pageerror',e=>errors.push([old,f,e.stack]))
 p.on('console',m=>{if(old&&m.type()==='warning'&&m.text().startsWith('Invalid keyframe value for property transform: translate('))legacyWarnings.add(m.text())
    else if(m.type()==='error'||m.type()==='warning')errors.push([old,f,m.text()])})
 p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url())})
 // Accelerate countdown and cosmetic delays only. Preserve monotonic clock and both team's cooldowns.
 await p.addInitScript(()=>{
   const timer=window.setTimeout.bind(window)
   window.setTimeout=(fn,t,...a)=>timer(fn,[1200,1300,12000].includes(t)?t:t*.14,...a)
   const animate=Element.prototype.animate
   Element.prototype.animate=function(...args){let a=animate.apply(this,args);a.playbackRate=6;return a}
 })
 const click=s=>p.locator(s).first().click(),wait=ms=>p.waitForTimeout(ms), select=(id,x)=>click('#s'+id+' [data-v="'+x+'"]')
 const ready=()=>p.waitForFunction(()=>window.__G()?.cur&&!__G().busy&&[...document.querySelectorAll('.hole')].every(h=>h.classList.contains('up')))
 const start=async(s='#homeGo')=>{await click(s);await ready()}
 const state=()=>p.evaluate(()=>__G()||window.judged)
 const home=async()=>{await click('#gBack');await click('#rHome')}
 const stats=async()=>{await p.waitForSelector('#result');await wait(810);return p.locator('.rs b').allTextContents()}
 const input=async(ok=true,side='r',mode='abc')=>{
  const key=await p.evaluate(({ok,side,f,mode})=>{
    const g=__G()
    if(!f)return (g.pk?(side==='r'?'1234567':'zxcvbnm'):mode==='num'?'1234567':'cdefgab')[(g.cur.d+(ok?0:1))%7]
    const v=g.opts.length===4?g.cur:g.cur[1],sel=g.pk?'.lane.t'+side.toUpperCase()+' .hole':'.hole'
    const idx=[...document.querySelectorAll(sel)].findIndex(h=>(h.dataset.v===v)===ok)
    return g.pk?(side==='r'?'12345':'67890')[idx]:g.opts.length===4?'1234'[idx]:'aeiou'[idx]
  },{ok,side,f,mode})
  await p.keyboard.press(key)
 }
 await p.goto(pathToFileURL(file).href)
 await click('#hSound')
 if(f){await select('Group','mix');await select('Time','q15')}
 else{await select('Clef','mix');await select('Range',3);await select('Speed',0);await select('Time','q20')}
 await p.reload()
 // The accelerated final feedback can end the round before the next protocol round-trip.
 await p.evaluate(()=>addEventListener('keydown',()=>{
   if(__G()){window.judged=structuredClone(__G());window.judgedAt=performance.now()}
 }))
 const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),f?'phonicsMole.v1':'pianoQuest.v2')
 assert.equal(saved.sound,false);assert.equal(saved.time,f?'q15':'q20')
 await click('#hSound')
 const total=f?15:20
 const out={}
 await start()
 let score=0,combo=0,max=0,wrong={},right=0
 for(let i=0;i<total;i++){
   await ready()
   const before=await state(),ok=![1,4,6].includes(i)
   if(ok){combo++;score+=10+(f?1:2)*Math.min(combo,10);max=Math.max(max,combo);right++}
   else{combo=0;const k=f?before.cur:before.cur.c+before.cur.d;wrong[k]=(wrong[k]||0)+1}
   await input(ok)
   const g=await state()
   assert.deepEqual([g.n,g.combo,g.maxCombo,g.score,g.right],[i+1,combo,max,score,right])
   assert.deepEqual(f?g.wrong:Object.fromEntries(Object.entries(g.errs).map(([k,v])=>[k,v.n])),wrong)
 }
 const nums=await stats()
 out.solo=[nums[0],nums[1],nums.at(-1),await p.locator('.stars .on').count()]
 assert.deepEqual(out.solo,[String(score),Math.round(right*100/total)+'%','×'+max,2])
 assert.equal(await p.locator(f?'.ww':'.wi').count(),Object.keys(wrong).length)
 await start(f?'#rWrong':'#rWeak')
 const g=await state(),pool=f?g.W:g.P.map(a=>a.c+a.d)
 assert(Object.keys(wrong).every(w=>pool.includes(w)));assert(pool.length>=(f?4:2))
 await home()
 await click('[data-m=pk]')
 if(!f)await select('Ans','key')
 await start()
 for(let i=0;i<total;i++){
   await ready()
   const team=i%2?'r':'b',other=i%2?'b':'r'
   if(i<2){
    await input(false,other)
    const delta=await p.evaluate(s=>judged.lock[s]-judgedAt,other)
    assert(delta>(f?1000:900)&&delta<=(f?1300:1200))
    assert(await p.locator('.t'+other.toUpperCase()+'.lock').count())
    await input(true,other)
    assert.equal((await state()).n,i)
   }
   // Both contenders press in the same task to eliminate driver/network latency.
   await p.evaluate(({team,other,f})=>{
     const g=__G()
     const key=side=>f?(side==='r'?'12345':'67890')[[...document.querySelectorAll('.lane.t'+side.toUpperCase()+' .hole')].findIndex(h=>h.dataset.v===g.cur[1])]:(side==='r'?'1234567':'zxcvbnm')[g.cur.d%7]
     for(const s of [team,other])window.dispatchEvent(new KeyboardEvent('keydown',{key:key(s),bubbles:true}))
   },{team,other,f})
   const g=await state()
   assert.deepEqual([g.red,g.blue,g.n],[Math.floor((i+1)/2),Math.ceil((i+1)/2),i+1])
 }
 out.pk=await stats()
 assert.deepEqual(out.pk,[String(Math.floor(total/2)),String(Math.ceil(total/2)),String(total)])
 await start('#rAgain');assert.equal((await state()).n,0)
 await home();await click('[data-m=solo]')
 if(f){
   await select('Group','custom')
   await p.fill('#sCustom','Cat, cat! dog, sun');await click('#homeGo')
   assert(await p.isVisible('#home'))
   await p.fill('#sCustom','CAT, dog, bus, lip, top, fox, strawberry, cat')
   await start();assert.equal((await state()).W.length,6);await home()
   await select('Play','word');await start()
   assert.equal((await state()).W.length,7)
   await p.keyboard.press('Space');await input();assert.equal((await state()).score,11)
   await ready();await home();await click('[data-m=pk]');await start()
   await input(true,'b');assert.equal((await state()).blue,1)
 }else{
   for(const m of ['sol','num','key']){
     await select('Ans',m);await start()
     if(m==='key'){
       await p.locator('.bk').first().tap();assert.equal((await state()).n,0)
       const key=p.locator('.wk[data-a="'+(await state()).cur.d+'"]'),box=await key.boundingBox()
       await p.touchscreen.tap(box.x+box.width/2,box.y+box.height*.85)
     }else await input(true,'r',m)
     assert.equal((await state()).right,1)
     await ready();await home()
   }
 }
 await p.close(); console.log(old?'original':'new',name,out)
 return out
}
;(async()=>{
 const b=await chromium.launch()
 try{
 for(let f of [false,true]){
   const [a,z]=await Promise.all([run(b,f,true),run(b,f,false)])
   assert.deepEqual(a,z)
 }
 assert.deepEqual(errors,[])
 }catch(e){console.error(e);throw e}finally{console.log('baseline transform warnings',legacyWarnings.size,'other issues',errors);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
