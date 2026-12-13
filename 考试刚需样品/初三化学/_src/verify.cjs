const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
const bank=JSON.parse(fs.readFileSync(path.join(__dirname,'bank.json'),'utf8')),url=pathToFileURL(path.resolve('离子工坊.html')).href
const all=process.argv.includes('all'),out=all?'截图':'.work/shots',errors=[]
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 for(let [width,height] of [[390,844],[1366,768],[1920,1080],...all?[[768,1024]]:[]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<=768,deviceScaleFactor:width===390?2:1,hasTouch:true})
 p.setDefaultTimeout(4800)
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,120))})
 p.on('request',r=>{if(!/^file:|^data:/.test(r.url()))errors.push(r.url().slice(0,100))})
 await p.addInitScript(b=>{
 window.draws=0
 const fn=WebGLRenderingContext.prototype.drawElements
 WebGLRenderingContext.prototype.drawElements=function(...args){draws++;return fn.apply(this,args)}
 window.act=(...args)=>{for(let a of args){let el=document.querySelector('[data-a="'+a+'"]');if(!el||el.disabled)throw Error('missing '+a);el.click()}}
 window.b=b
 window.db=()=>JSON.parse(localStorage.getItem('ion-lab.chem.v1'))
 window.solve=(id,k,bad=false)=>{
 if(id==='build'){
 let [x,y]=b.substances[k].pair.map(j=>Math.abs(b.ions[j].value)),g=(a,c)=>c?g(c,a%c):a
 let u=y/g(x,y),v=x/g(x,y)
 act('num:0:'+(bad?(u===1?2:1):u),'num:1:'+v,'submit')
 }else if(id==='pair'){
 let a=[...document.querySelectorAll('[data-a^="left:"]')].findIndex(t=>t.lastChild.textContent===k)
 let c=[...document.querySelectorAll('[data-a^="right:"]')].findIndex(t=>t.lastChild.textContent===b.elements[k].name)
 act('left:'+a,'right:'+(bad?(c+1)%4:c))
 }else{
 let target=id==='alias'?b.aliases.find(q=>q.id===k).f:id==='value'?String(b.valences.find(q=>q.id===k).value).replace('-','−'):k
 let n=[...document.querySelectorAll('.option')].findIndex(t=>t.textContent.slice(1).replace('+','')===target)
 if(n<0)throw Error('missing choice '+target)
 act('answer:'+(bad?(n+1)%4:n))
 }
 if(!document.querySelector('.feedback.'+(bad?'no':'yes')))throw Error('verdict '+k)
 }
 window.check=()=>{
 let issues=[]
 const scope=document.querySelector('dialog[open]')||document.querySelector('#app')
 for(let el of scope.querySelectorAll('header,button,.chamber,.display,.feedback,.balance,.meta,.val,.points,footer,.report,.legend,.brandTitle,.hero,.brick>div,.missionTitle,main h2,.model canvas,.levelList,.options,.watch,.score,.ear,.controls,.medal,.guide,.pair,.meta p')){
 let r=el.getBoundingClientRect()
 if(!r.width||el.closest('.history'))continue
 if(r.x< -2||r.right>innerWidth+2||r.y< -2||r.bottom>innerHeight+2)issues.push(el.className+' out '+[r.left,r.right,r.top,r.bottom].map(Math.round))
 if(el.matches('.feedback,.display,.val,.points,.balance,button,main h2,.meta')&&el.scrollWidth>el.clientWidth+4)issues.push(el.className+' overflow '+el.innerText.slice(0,24))
 }
 for(let [a,c] of [['.hero h1','.robot .bot'],['.track','.watch'],['.options','.feedback'],['.chamber','.controls'],['.meta','.arrow'],['.points','.actions'],['.report','.medal'],['.missionTitle','.tools'],['.balance','.feedback']]){
 const x=scope.querySelector(a)?.getBoundingClientRect(),y=scope.querySelector(c)?.getBoundingClientRect()
 if(x?.width&&y?.width&&x.left<y.right-6&&x.right>y.left+6&&x.top<y.bottom-6&&x.bottom>y.top+6)issues.push(a+' covers '+c)
 }
 return issues}
 },bank)
 const load=async()=>{await p.goto(url);await p.evaluate(()=>document.fonts.ready)}
 await load()
 const ac=(...a)=>p.evaluate(a=>act(...a),a),key=k=>p.keyboard.press(k)
 const snap=async(tag,ms=460)=>{
 await p.waitForTimeout(ms)
 const bad=await p.evaluate(()=>check())
 if(bad.length)errors.push([width,tag,bad])
 const dir=path.join(out,width+'x'+height);fs.mkdirSync(dir,{recursive:true})
 await p.screenshot({path:path.join(dir,tag+'.jpg'),quality:88})
 }
 const state=()=>p.evaluate(()=>db())
 const solve=(m,id,bad=false)=>p.evaluate(x=>solve(...x),[m,id,bad])
 const finish=async()=>{await p.waitForSelector('.report');assert(await p.locator('.summary .stars').count()===1)}
 await snap('01-首页')
 await p.locator('[data-a=sound]').tap();assert(!(await state()).sound)
 await ac('sound','help');await snap('02-手册')
 await key('Escape');await ac('levels:build');await snap('03-选关')
 assert(await p.locator('[data-a="go:build:1"]').isDisabled())
 await ac('go:build:0')
 assert(await p.locator('[data-a=submit]').isDisabled())
 await snap('04-拼装')
 await p.locator('[data-a="num:0:1"]').tap();await p.locator('[data-a="num:1:2"]').tap()
 await snap('05-下标')
 await p.locator('[data-a=submit]').tap();await snap('06-拼合',298);await snap('07-成功')
 assert.equal(await p.innerText('#preview'),'Ca(OH)2')
 await key('Enter');await key('2');await key('2');await key('Enter')
 assert.match(await p.innerText('.feedback'),/最简比/);await snap('08-未约分')
 await ac('next');await solve('build','MgCl2',true);await snap('09-未配平')
 for(const f of ['CaO','NaOH','CaCl2']){await ac('next');await solve('build',f)}
 await ac('next');await finish();await snap('10-结算')
 assert.equal((await state()).stars['build-0'],1);assert.equal((await state()).wrong.length,2)
 assert.match(await p.innerText('.points'),/67%/);await ac('home')
 await p.reload();await ac('wrong');await snap('11-错题')
 await ac('review:build');await solve('build','NaCl');await ac('next');await solve('build','MgCl2');await ac('next')
 await finish();assert.equal((await state()).wrong.length,0);await ac('home','levels:build','go:build:1')
 await solve('build','Na2CO3');await snap('12-碳酸根')
 await ac('next');await solve('build','KNO3');await ac('next');await solve('build','Na2SO4');await snap('13-硫酸根')
 await key('Escape');await snap('14-暂停');await ac('home','levels:value','go:value:0')
 await snap('15-化合价')
 await ac('pause','home','levels:alias','go:alias:0');await snap('16-俗名速判')
 if(all&&width===390){await p.waitForSelector('.feedback.no',{timeout:9500});assert.match(await p.innerText('.feedback'),/时间到/);await snap('17-超时')}
 await ac('pause','home','pack:0');await snap('18-常见元素')
 await ac('levels:pair','go:pair:0');await key('1');await snap('19-配对')
 const ix=await p.evaluate(()=>[...document.querySelectorAll('[data-a^="right:"]')].findIndex(t=>t.lastChild.textContent==='氢'))
 await key('qwer'[ix]);await snap('20-连接');await ac('next')
 for(let k of ['O','C','N']){await solve('pair',k);await ac('next')}
 await finish();await ac('home','levels:symbol','go:symbol:0');await snap('21-符号')
 await ac('pause','home','levels:model','go:model:0');await p.waitForSelector('canvas')
 await snap('22-水');const r=await p.locator('canvas').boundingBox()
 await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+20,r.y+25,{steps:9});await p.mouse.up();await key('ArrowRight')
 await ac('pause');let prev=await p.evaluate(()=>draws);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>draws),prev);await ac('close')
 await p.waitForFunction(n=>draws>n,prev)
 await solve('model','H2O');await ac('next')
 for(const [i,k] of ['CO2','O2','H2','CH4','NH3'].entries()){
 await solve('model',k);await snap((23+i)+'-'+k);await ac('next')
 }
 await finish();await snap('28-三星');let last=await p.evaluate(()=>draws);await p.waitForTimeout(110);assert.equal(last,await p.evaluate(()=>draws))
 await ac('home')
 const summary=await p.evaluate(()=>{
 let stages=0,count=0,tests=[]
 for(let [i,p] of b.packs.entries())for(let m of p.modes)for(let [j,qs] of m.levels.entries()){
 act('pack:'+i,'levels:'+m.id,'go:'+m.id+':'+j)
 for(const q of qs){solve(m.id,q);let issues=check();if(issues.length)tests.push([m.id,q,issues]);act('next');count++}
 if(db().stars[m.id+'-'+j]!==3||!document.querySelector('.report'))throw Error('completion '+m.id+j)
 act('home');stages++
 }
 return {stages,count,tests}
 })
 if(summary.tests.length)errors.push([width,'flow',summary.tests.slice(0,3)])
 console.log(width,summary.stages,summary.count,'answers, persisted')
 await p.reload();assert.equal(Object.values((await state()).stars).reduce((a,b)=>a+b),63)
 await ac('levels:build','go:build:2','num:0:2','num:1:1');await snap('29-铵根');await ac('submit','next');await solve('build','Al2O3');await snap('30-氧化铝')
 await p.addInitScript(()=>{let fn=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...a){return n.startsWith('webgl')?null:fn.call(this,n,...a)}})
 await p.reload();await ac('pack:0','levels:model','go:model:0')
 await p.waitForSelector('.still');await snap('31-静态降级')
 for(let f of ['H2O','CO2','O2','H2','CH4','NH3']){await solve('model',f);await ac('next')}
 await finish();await p.close()
 }
 console.log('errors',JSON.stringify(errors).slice(0,2000));assert.equal(errors.length,0)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
