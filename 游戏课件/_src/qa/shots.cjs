// node qa/shots.cjs 1|2|3. npm i -D playwright && npx playwright install chromium
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert')
const round=+process.argv[2]||3, pack=path.resolve(__dirname,'../..'), output=round===3?path.join(pack,'_design/screenshots'):path.resolve(__dirname,'.work','r'+round)
const sizes=[[1600,900],[1024,768],[1366,768],[1920,1080]]
const errors=[],metrics=[]
fs.mkdirSync(path.join(__dirname,'.work'),{recursive:true})
async function capture(b,f,w,h){
 let dir=path.join(output,f?'phonics':'piano');fs.mkdirSync(dir,{recursive:true})
 let p=await b.newPage({viewport:{width:w,height:h},offline:true,hasTouch:true})
 p.setDefaultTimeout(6000)
 const prefix=w+'x'+h+'-', url=pathToFileURL(path.join(pack,f?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html')).href
 p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text().slice(0,200))})
 p.on('request',req=>{if(!/^file:|^data:/.test(req.url()))errors.push(req.url())})
 const click=sel=>p.locator(sel).first().click()
 const wait=ms=>p.waitForTimeout(ms)
 const snap=async name=>{
  const out=await p.evaluate(()=>{
   const list=[]
   for(let el of document.querySelectorAll('.panel,.mode,.chip,.cta,.rbtns,.res,.team,.letters,.gem,.inner,.tile,.bd,#teach,.head,#say,.ring,.ribbon,.rs,#tip,.wi,.ww,.mascot')){
    let r=el.getBoundingClientRect()
    if(!r.width)continue
    if(r.x<-.6||r.y<-.6||r.right>innerWidth+1||r.bottom>innerHeight+1||el.clientWidth&&el.scrollWidth>el.clientWidth+2&&el.matches('.chip,.mode,.gem,.inner,.panel,.rs,.tile'))list.push([el.className.baseVal||el.className,el.innerText?.slice(0,18),Math.round(r.y),Math.round(r.bottom),el.scrollWidth,el.clientWidth])
   }
   return list
  })
  if(out.length)metrics.push([f,prefix,name,out])
  await p.screenshot({path:path.join(dir,prefix+name+'.png'),timeout:8000})
 }
 const ready=async()=>{await p.waitForFunction(()=>window.__G()?.cur&&!__G().busy);await wait(f?1090:530)}
 const press=async(ok=false,side='r')=>{
   let k=await p.evaluate(({f,side,ok})=>{
    const g=__G()
    if(f){
     const w=g.cur[1]
     if(!g.pk)return ok?w:'aeiou'.split('').find(c=>c!==w)
     const ids=[...document.querySelectorAll('.lane.t'+side.toUpperCase()+' .hole')]
     return (side==='r'?'12345':'67890')[ids.findIndex(h=>(h.dataset.v===w)===ok)]
    }
    const a=(g.cur.d+(ok?0:1))%7;return (g.pk?(side==='r'?'1234567':'zxcvbnm'):'cdefgab')[a]
   },{f,side,ok})
   await p.keyboard.press(k)
 }
 await p.goto(url); await p.evaluate(()=>document.fonts.ready);await wait(340)
 await snap('home')
 await click('#homeGo');await ready();await snap('play')
 await press(true)
 if(f)await wait(235)
 else {await p.waitForSelector('.burstRing');await wait(178)}
 await snap('hit')
 await ready();await press(false);await wait(f?720:178);await snap('miss')
 await ready();await press(true);await ready();await press(true);await ready();await press(true);await wait(270)
 await click('#gBack');await wait(1260);await snap('result')
 await click('#rHome');await click('[data-m=pk]');await click('#homeGo');await ready()
 await snap('pk');await press(false)
 await wait(160);await snap('cooldown')
 await p.close()
 console.log(prefix,f?'farm':'star','done')
}
;(async()=>{
 const b=await chromium.launch({args:['--disable-background-timer-throttling']})
 try{for(const [w,h] of sizes)await Promise.all([false,true].filter(f=>!process.env.CAPTURE_ONLY||process.env.CAPTURE_ONLY===(f?'phonics':'piano')).map(f=>capture(b,f,w,h)))}
 finally{await b.close();console.log(JSON.stringify({errors,metrics}).slice(0,1800));fs.writeFileSync(path.join(__dirname,'.work','shots'+round+'.json'),JSON.stringify({errors,metrics},null,2))}
 assert.equal(errors.length,0);assert.equal(metrics.length,0)
})().catch(e=>{console.error(e);process.exitCode=1})
