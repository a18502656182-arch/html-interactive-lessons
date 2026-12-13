const {chromium}=require('playwright'),{create,url,errors,packs}=require('./driver.cjs'),assert=require('assert').strict
;(async()=>{
 const b=await chromium.launch()
 try{
 for(const [w,h] of [[390,844],[1366,768],[1920,1080],[768,1024]]){
 const {p,steps,shot}=await create(b,w,h)
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const tap=k=>p.locator('[data-action="'+k+'"]:visible').first().tap()
 const solve=(wrong=false)=>p.evaluate(e=>solve(e),wrong)
 const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wordflight.1')))
 const complete=async(wrong=0)=>{
 let result=await p.evaluate(wrong=>{
 let n=0
 while(document.querySelector('.quiz')&&n<24){solve(n++<wrong);clickStep('next')}
 let report=document.querySelector('.numbers')
 if(!report)throw Error('result missing')
 return [n,...[...report.querySelectorAll('strong')].map(e=>e.textContent)]
 },wrong)
 assert.equal(result[1],Math.round((result[0]-wrong)/result[0]*100)+'%')
 assert.equal(result[2],(result[0]-wrong)+'/'+result[0])
 return result[0]
 }
 await tap('audio');await tap('mute');await tap('close');assert.equal((await data()).sound,false)
 await tap('audio');await tap('mute');await tap('close')
 await tap('port');await tap('run:0:0');await p.keyboard.press('Escape')
 assert(await p.locator('.pause').isVisible());await shot('11');await p.keyboard.press('Escape')
 const answer=await p.evaluate(()=>solution().keys[0])
 await tap('pick:'+(+answer%4));assert(await p.locator('#reply.no').isVisible());await shot('12')
 await p.keyboard.press('Enter');await solve();await shot('13');await steps('next')
 await p.evaluate(()=>{for(let j=0;j<5;j++){solve();clickStep('next')}})
 assert.equal(await p.locator('.numbers strong').first().innerText(),'86%')
 assert.equal(await p.locator('.stars .lit').count(),2)
 await shot('14');await p.reload();await tap('errors');await shot('15');assert.equal(await p.locator('.item').count(),1)
 await tap('review');await complete();assert.deepEqual((await data()).mistakes,{})
 await steps('home','port','run:1:0');await p.waitForTimeout(330)
 const hold=p.locator('[data-action=hold]'),r=await hold.boundingBox()
 await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down()
 const target=await p.locator('.slots strong').innerText();await p.mouse.up()
 assert(await p.locator('.slots strong').isHidden())
 await tap('letter:X');await tap('del')
 for(const c of target.toUpperCase())await tap('letter:'+c)
 await tap('send');assert(await p.locator('#reply.yes').isVisible());await shot('19');await steps('next')
 await p.evaluate(()=>{for(let j=0;j<6;j++){solve();clickStep('next')}})
 await steps('port','run:2:0');assert.equal(await complete(),6)
 await shot('16');await tap('light');assert(await p.locator('.pin.lit').isVisible());await shot('17')
 await steps('home','packs','pack:1','port','tab:1','run:0:1')
 assert.equal(await complete(9),20);assert.equal(await p.locator('.award .lit').count(),0)
 await steps('home','packs','pack:0')
 assert.equal(await p.locator('.boarding .lit').count(),3)
 await p.reload();assert.equal((await data()).pack,0)
 let bad=await p.evaluate(()=>{
 let fail=[]
 for(let k=0;k<2;k++){
 clickStep('packs');clickStep('pack:'+k)
 for(let i=0;i<(k?1:4);i++){
 clickStep('map');clickStep('region:'+i)
 for(let m=0;m<3;m++){
 clickStep('tab:1');clickStep('run:'+m+':1')
 for(let j=0;j<20;j++){
 const check=(s)=>{
 for(let e of document.querySelectorAll(s)){
 let r=e.getBoundingClientRect()
 if(r.width&&(r.top< -1||r.left< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2))fail.push([e.className,e.textContent.slice(0,30),e.scrollWidth,e.clientWidth])
 }}
 check('.prompt,.options button,.quiz,.quizhead,.earTools,.kb .letter')
 solve();check('.response,.evaluation,.prompt,.slots,.quiz,.meaning');clickStep('next')
 }
 clickStep('port')
 }
 clickStep('close');clickStep('home')
 }
 }
 return fail
 })
 if(bad.length)errors.push([w,bad.length,bad.slice(0,3)])
 for(let k=0;k<2;k++){
 await steps('packs','pack:'+k)
 for(let i=0;i<packs[k].regions.length;i++){
 await steps('map','region:'+i)
 for(let m=0;m<3;m++){
 await steps('run:'+m+':0');assert.equal(await complete(),[7,7,6][m])
 if(m<2)await steps('port')
 }
 await steps('home')
 }
 await steps('map');assert.equal(await p.locator('.pin.lit').count(),packs[k].regions.length)
 if(!k)await shot('18')
 await steps('home')
 }
 console.log(w,'all 15 stages + 300 practice questions, progress and error review OK');await p.close()
 }
 for(let mode of ['local','fail']){
 let {p,steps}=await create(b,390,844,mode)
 await p.goto(url);await steps('port','run:1:0')
 assert.equal(await p.evaluate(()=>spoken.length),1)
 assert.equal(await p.locator('[data-action=hold]').count(),+(mode==='fail'))
 await p.evaluate(()=>solve());await p.close()
 }
 console.log('issues',JSON.stringify(errors));assert.equal(errors.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
