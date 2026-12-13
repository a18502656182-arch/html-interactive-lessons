const {chromium}=require('playwright'),{url,packs,setup}=require('./observer.cjs'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const quick=process.argv.includes('quick'),views=process.argv.includes('views'),issues=[]
;(async()=>{
 const b=await chromium.launch()
 try{
 for(let [width,height] of [[390,844],[1366,768],[1920,1080]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:width===390})
 p.setDefaultTimeout(4500);await setup(p,issues,274)
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const at=k=>p.locator('[data-act="'+k+'"]'),a=k=>p.evaluate(k=>clickAct(k),k),act=async(...keys)=>p.evaluate(ks=>ks.forEach(clickAct),keys)
 const finish=()=>p.evaluate(()=>fast()),solve=(bad=false)=>p.evaluate(x=>solve(x),bad)
 const db=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ice.survey.v1')))
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k)
 const out=path.resolve('验收',width+'x'+height)
 if(!quick)fs.mkdirSync(out,{recursive:true})
 const shot=async(tag,delay=388)=>{
 if(quick)return
 await wait(delay)
 const errors=await p.evaluate(()=>{
 let out=[],root=document.querySelector('#dialog:not([hidden])')||document.querySelector('main')
 const rect=e=>e.getBoundingClientRect()
 for(let e of root.querySelectorAll('header,button,.wordmark,.content,.pairs,.fact,.target,.metrics,.prompt,.stats,#response,.tip,.stars,.switch,.topic,.count,.controls,.trophy,.stage')){
 if(e.closest('.logs,.manual'))continue
 let r=rect(e)
 if(r.width===0||r.height===0)continue
 if(r.left< -2||r.top< -3||r.right>innerWidth+2||r.bottom>innerHeight+2)out.push(e.className+' outside')
 if(e.matches('.prompt,.tip,.step,.log,.bin,.pairTile,.topic,.controls,.fact,.metrics,.launch,.trophy,.stats,.front,.reverse')&&(e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3))out.push(e.className+' overflow')
 }
 const detect=(s,t)=>{
 let l=root.querySelector(s),h=root.querySelector(t)
 if(!l||!h)return
 let a=rect(l),b=rect(h)
 if(a.bottom>b.top+1&&a.right>b.left+1&&a.top<b.bottom-1&&a.left<b.right-1)out.push(s+' overlaps '+t)
 }
 detect('.wordmark','.base');detect('.prompt','.pairs');detect('.target','.bins');detect('.fact','.binary');detect('header','.content');detect('.rail','#task');detect('.controls','.card');detect('.topic','.switch')
 return out
 })
 if(errors.length)issues.push([width,tag,errors])
 await p.screenshot({path:path.join(out,tag+'.jpg'),quality:90})
 }
 if(!views){
 await at('sound').tap();assert(!(await db()).sound);await a('sound')
 await a('help');await key('Escape')
 for(let i of [0,1]){
 const pack=packs[i],n=pack.items.length
 await act('pack:'+i,'cards');await key('Space');assert(await p.locator('.turned').count());await key('m')
 await key('ArrowRight');await key('ArrowLeft');await a('filter')
 assert.equal(await p.locator('.front h2').innerText(),pack.items[1].name)
 await p.reload()
 assert.equal((await db()).files[pack.id].learned.length,1)
 await act('cards','master','home');assert.equal((await db()).files[pack.id].learned.length,0)
 for(let m=0;m<3;m++){
 await a('mode:'+m);assert(await at('start:1').isDisabled())
 await a('start:0');await key('Escape');assert(await p.locator('article').isVisible());await key('Escape')
 await solve(true)
 assert(await p.locator('#response.fail').isVisible())
 await key('Enter')
 let ans=await p.evaluate(()=>expected())
 if(!m){
 await key(String(+ans[0].slice(-1)+1));await key('jkl'[+ans[1].slice(-1)])
 }else if(m===1){
 await wait(510)
 let src=await p.locator('#sample').boundingBox(),target=await at(ans[0]).boundingBox()
 const x=src.x+src.width/2,y=src.y+src.height/2,X=target.x+target.width/2,Y=target.y+target.height/2
 if(width===390){
 let c=await p.context().newCDPSession(p)
 for(let [type,points] of [['touchStart',[{x,y}]],['touchMove',[{x:X,y:Y}]],['touchEnd',[]]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 }else{
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:6});await p.mouse.up()
 }
 }else await key(ans[0]==='answer:1'?'ArrowLeft':'ArrowRight')
 assert(await p.locator('#response.success').isVisible(),'input '+width+' '+i+' '+m)
 let r=await finish()
 assert(r.includes('83%')&&r.includes('5/6'),r)
 assert.equal((await db()).files[pack.id].stars[m][0],2)
 await a('retry');assert((await finish()).includes('100%'))
 assert.equal(Object.keys((await db()).files[pack.id].mistakes).length,0)
 await a('home')
 for(let level=0;level<Math.ceil(n/6);level++){
 await act('mode:'+m,'start:'+level);assert((await finish()).includes('100%'));await a('home')
 }
 assert.equal(Object.values((await db()).files[pack.id].stars[m]).reduce((a,b)=>a+b),Math.ceil(n/6)*3)
 await act('mode:'+m,'all');assert((await finish()).includes(n+'/'+n));await a('again');await act('pause','home')
 }
 await act('mode:2','start:0');await solve(true);await act('pause','home');await p.reload();await a('errors')
 assert.equal(await p.locator('.log').count(),1)
 await a('review');await finish();await a('home')
 assert.equal(Object.keys((await db()).files[pack.id].mistakes).length,0)
 console.log(width,pack.id,'all levels, challenge, input, stars, cards, retry, save OK')
 }
 if(width===390&&!quick){
 await act('mode:2','start:0');await wait(322);await a('pause');const initial=await p.innerText('#clock');await wait(620);assert.equal(initial,await p.innerText('#clock'));await a('resume')
 await p.waitForSelector('#response.fail',{timeout:9500});assert.match(await p.innerText('#response'),/时间到/);await act('pause','home')
 }
 }
 if(!quick){
 await p.evaluate(()=>localStorage.clear());await p.reload();await p.evaluate(()=>document.fonts.ready)
 await shot('01-首页');await a('help');await shot('02-手册');await a('close')
 for(let i=0;i<2;i++){
 const label=packs[i].title+'-'
 await a('pack:'+i)
 await a('mode:0');await shot(label+'01-关卡');await a('start:0');await shot(label+'02-配对')
 await a('pair:0:0');await shot(label+'03-选择');await solve();await shot(label+'04-命中',276);await finish();await shot(label+'05-结算',610)
 await act('home','mode:1','start:0');await shot(label+'06-投放')
 await solve(true);await shot(label+'07-答错');await a('advance');await finish();await act('home','mode:2','start:0');await shot(label+'08-判断')
 await a('pause');await shot(label+'09-暂停');await act('home','cards');await shot(label+'10-速记');await a('flip');await shot(label+'11-翻面',592);await act('master','home','errors');await shot(label+'12-错题本')
 await a('review');await shot(label+'13-重练');await finish();await a('home')
 }
 console.log(width,'28 shots saved')
 }
 await p.close()
 }
 console.log('issues',JSON.stringify(issues));assert.equal(issues.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
