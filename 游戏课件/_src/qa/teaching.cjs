// Independent geometry checks, live timeouts and two concurrent touch contacts.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
const log=[]
async function inspect(b,f){
 const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true,offline:true})
 p.on('pageerror',e=>log.push(e.stack))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))log.push(m.text())})
 const fs=require('fs')
 const src=path.resolve(__dirname,'../..',f?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html')
 const dest=path.join(__dirname,'.work','lesson'+Number(f)+'.html')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 // Scope bridge in a disposable copy, no changes to game functions.
 fs.writeFileSync(dest,fs.readFileSync(src,'utf8').replace('window.__G =', 'Object.assign(window,{'+(f?'GROUPS,PIC,isCVC':'staffBase,spriteSVG,yOf,miniStaff,midi')+'});window.__G ='))
 const file=pathToFileURL(dest).href
 if(f)await p.addInitScript(()=>{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'en-US',localService:false}],cancel(){}}})})
 await p.goto(file)
 const click=s=>p.locator(s).first().click()
 await click('#hFull');await p.waitForFunction(()=>document.fullscreenElement!==null)
 await click('#hFull')
 if(f){
   const groups=await p.evaluate(()=>Object.values(GROUPS).map(x=>x.words.split(' ').filter(w=>isCVC(w)&&PIC[w]?.includes('cardPic'))))
   assert.equal(new Set(groups.flat()).size,75)
   groups.forEach((g,i)=>{assert.equal(g.length,15);assert(g.every(w=>w[1]==='aeiou'[i]))})
   assert.equal(await p.locator('#sVoice .on').getAttribute('data-v'),'teacher')
   await click('#sGroup [data-v=mix]')
 }else{
   await click('#sClef [data-v=mix]');await click('#sRange [data-v="3"]')
   assert.equal(await p.locator('#customBox .on').count(),32)
   await click('#customBox [data-d="26"]');assert.equal(await p.locator('#customBox .on').count(),31)
   await click('#sRange [data-v="3"]');await click('#sSpeed [data-v="4.5"]')
   const checks=await p.evaluate(()=>{
     const bad=[]
     for(const [c,base,first,last] of [['treble',30,26,42],['bass',18,16,30]]){
       for(let d=first;d<=last;d++){
        const lines=[]
        for(let k=base-2;k>=d;k-=2)lines.push(k)
        for(let k=base+10;k<=d;k+=2)lines.push(k)
        const tmp=document.createElementNS('http://www.w3.org/2000/svg','svg')
        tmp.innerHTML=staffBase(c)
        if([...tmp.querySelectorAll('line')].slice(0,5).some((x,i)=>+x.getAttribute('y1')!==232-i*30))bad.push('staff')
        tmp.innerHTML=spriteSVG(c,d)
        const head=tmp.querySelector('ellipse.headNote')
        const y=232-(d-base)*15
        if(yOf(c,d)!==y||!head||+head.getAttribute('cy')!==0||+head.getAttribute('cx')!==0||head.getAttribute('fill')!=='url(#wispG)')bad.push([c,d,'head'])
        const main=[...tmp.querySelectorAll(':scope>line')]
        if(main.length!==lines.length||main.some((l,i)=>+l.getAttribute('y1')+y!==232-(lines[i]-base)*15))bad.push([c,d,'ledger'])
        tmp.innerHTML=miniStaff(c,d,'red')
        const mini=[...tmp.querySelectorAll('line')].slice(5)
        if(mini.length!==lines.length||mini.some((l,i)=>+l.getAttribute('y1')!==150-(lines[i]-base)*10)||+tmp.querySelector('ellipse').getAttribute('cy')!==150-(d-base)*10)bad.push([c,d,'mini'])
        if(midi(d)!==60+(Math.floor(d/7)-4)*12+[0,2,4,5,7,9,11][d%7])bad.push('pitch')
       }
     }
     return bad
   })
   assert.deepEqual(checks,[])
 }
 await click('[data-m=pk]');await click('#homeGo')
 const ready=()=>p.waitForFunction(()=>__G()?.cur&&!__G().busy&&[...document.querySelectorAll('.hole')].every(h=>h.classList.contains('up')))
 await ready()
 if(!f)for(let i=0;i<8;i++){
   await p.waitForTimeout(390)
   const err=await p.evaluate(()=>{
     const pt=new DOMPoint(0,0).matrixTransform(document.querySelector('#mon .headNote').getScreenCTM())
     const g=__G(),y=232-(g.cur.d-(g.cur.c==='bass'?18:30))*15
     return Math.abs(pt.y-new DOMPoint(0,y).matrixTransform(document.querySelector('#staff').getScreenCTM()).y)
   })
   assert(err<.01)
 }
 await p.waitForFunction(()=>__G().n===1,null,{timeout:14000})
 assert.equal(await p.evaluate(()=>Object.values(__G().wrong||__G().errs).length),1)
 await ready();await p.waitForTimeout(500)
 const pts=await p.evaluate(f=>['R','B'].map((s,id)=>{
   const g=__G(),el=document.querySelector('.t'+s+' '+(f?'.hole[data-v="'+g.cur[1]+'"] .bd':'.gem[data-a="'+g.cur.d%7+'"]')),r=el.getBoundingClientRect()
   return {x:r.x+r.width/2,y:r.y+r.height/2,id}
 }),f)
 const client=await p.context().newCDPSession(p)
 for(const type of ['touchStart','touchEnd'])await client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?pts:[]})
 const g=await p.evaluate(()=>__G())
 assert.equal(g.red+g.blue,1);assert.equal(g.n,2)
 await click('#gBack')
 if(f){
   await p.addInitScript(()=>{
     window.spoken=[]
     Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{name:'test',lang:'en-US',localService:true}],cancel(){},speak:u=>spoken.push(u.text)}})
     window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}
   })
   await p.reload();await click('#sVoice [data-v=tts]');await click('#homeGo');await ready();await p.keyboard.press('Space');await click('#say')
   assert(await p.evaluate(()=>spoken.length>=3&&spoken.every(w=>w===__G().cur)))
 }
 console.log(f?'75 cards, local and remote voice stubs':'32 main and mini staves, moving head and pitch','timeout and double touch passed')
 await p.close()
}
;(async()=>{const b=await chromium.launch();try{await Promise.all([inspect(b,false),inspect(b,true)]);assert.deepEqual(log,[])}finally{await b.close();console.log('console',log)}})().catch(e=>{console.error(e);process.exitCode=1})
