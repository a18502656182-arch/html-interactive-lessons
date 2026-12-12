const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const dir=path.join(__dirname,'.work')
fs.mkdirSync(dir,{recursive:true})
const problems=[]
async function check(b,f,width,height){
 const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:true})
 p.on('pageerror',e=>problems.push(e.stack));p.on('console',m=>{if(['warning','error'].includes(m.type()))problems.push(m.text())})
 const click=s=>p.locator(s).first().click(),snap=async name=>p.screenshot({path:path.join(dir,name+width+'.png')})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../..',f?'自然拼读/拼读打地鼠.html':'钢琴识谱/识谱小勇士.html')).href)
 if(f){
   await click('[data-m=pk]');await click('#sGroup [data-v=custom]');await click('#sPlay [data-v=word]')
   await p.fill('#sCustom','watermelon, strawberry, classroom, swimming')
 }else{
   await click('#sClef [data-v=mix]');await click('#sRange [data-v="3"]');await click('#sAns [data-v=key]')
 }
 await snap(f?'custom':'notes')
 async function checkBox(){
 const out=await p.evaluate(()=>[...document.querySelectorAll('.gem,.panel,.letters,.tile,.mode,.chip,.boardWrap,.team,.wk,.bd,#word,.cta,#teach,#tip')].flatMap(el=>{
    const r=el.getBoundingClientRect()
    return r.width&&(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2)?[[el.className,el.innerText,r.left,r.top,r.width,el.scrollWidth,el.clientWidth]]:[]
 }))
 if(out.length)problems.push([width,f,out])
 }
 await checkBox();await click('#homeGo');await p.waitForFunction(()=>__G()?.cur&&!__G().busy)
 await p.waitForTimeout(1180);await snap(f?'long':'keys')
 await checkBox()
 if(f){
  const pos=await p.evaluate(()=>{const r=document.querySelector('.tB .hole[data-v="'+__G().cur+'"] .bd').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})
  await p.touchscreen.tap(...pos)
  await p.waitForTimeout(210);await snap('bonk')
  await p.waitForTimeout(890);await snap('blend');await checkBox()
  assert.equal(await p.evaluate(()=>__G().blue),1)
 }
 await p.close()
}
;(async()=>{const b=await chromium.launch()
 try{for(const [w,h] of [[1024,768],[1600,900],[1366,768],[1920,1080]])await Promise.all([true,false].map(f=>check(b,f,w,h)))
 }finally{await b.close();console.log('custom problems',JSON.stringify(problems).slice(0,900))}
 assert.equal(problems.length,0)
})().catch(e=>{console.error(e);process.exitCode=1})
