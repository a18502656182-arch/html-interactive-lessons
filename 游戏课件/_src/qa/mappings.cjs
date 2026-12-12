// Isolate key routing using observers at the first line of each judge in a temporary fixture.
// Complete scored games run against unmodified files in regression.cjs.
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'.work')
fs.mkdirSync(root,{recursive:true})
async function check(b,f){
 const input=path.resolve(__dirname,'../..',f?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html')
 const src=fs.readFileSync(input,'utf8')
 const judge=f?'function whack(h, x, y) {':'function answer(a, side, el) {'
 const record=f?'window.keyLog=[h.dataset.s,+h.dataset.i]; return;':'window.keyLog=[side,a];return;'
 const file=path.join(root,(f?'words':'music')+'-keys.html')
 fs.writeFileSync(file,src.replace(judge,judge+record))
 const p=await b.newPage({viewport:{width:1366,height:768},offline:true})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.stack));p.on('console',m=>{if(['error','warning'].includes(m.type()))issues.push(m.text())})
 await p.addInitScript(()=>{
   const set=window.setTimeout.bind(window)
   window.setTimeout=(fn,t,...args)=>set(fn,t<1000?t*.14:t,...args)
 })
 await p.goto(pathToFileURL(file).href)
 const click=s=>p.locator(s).first().click()
 const once=async(keys,side,offset=0)=>{
  for(const [i,key] of [...keys].entries()){
    await p.evaluate(()=>window.keyLog=null)
    await p.keyboard.press(key)
    const result=await p.evaluate(()=>window.keyLog)
    assert.deepEqual(result,[side,i+offset],key+' routed to '+String(result))
  }
 }
 for(const mode of f?['vowel','word']:['abc','num','sol','key']){
  await click('#'+(f?'sPlay':'sAns')+' [data-v='+mode+']')
  for(const pk of [false,true]){
   await click('[data-m='+(pk?'pk':'solo')+']')
   await click('#homeGo');await p.waitForFunction(()=>__G()?.cur&&!__G().busy)
   if(pk){
    await once(f?mode==='word'?'1234':'12345':'1234567','r')
    await once(f?mode==='word'?'6789':'67890':'zxcvbnm','b')
   }else if(f)await once(mode==='word'?'1234':'aeiou','')
   else await once(mode==='num'?'1234567':'cdefgab',null,mode==='key'?await p.evaluate(()=>7*Math.floor(__G().cur.d/7)):0)
   await click('#gBack');await click('#rHome')
  }
 }
 // Verify the actual time-limit branch without a one-minute delay.
 await p.clock.install()
 await p.goto(pathToFileURL(input).href)
 await click('#homeGo');await p.waitForFunction(()=>__G()?.cur&&!__G().busy)
 await p.clock.fastForward(61000)
 await p.waitForSelector('#result')
 assert.equal(await p.evaluate(()=>__G()),null)
 assert.deepEqual(issues,[])
 await p.close()
 console.log(f?'phonics':'piano','all keyboard routes and 60s end passed')
}
;(async()=>{const b=await chromium.launch()
 try{await Promise.all([check(b,true),check(b,false)])}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
