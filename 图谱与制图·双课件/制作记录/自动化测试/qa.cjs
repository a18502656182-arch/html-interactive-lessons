const {launch,url,out}=require('./shot.cjs'),fs=require('fs'),path=require('path'),assert=require('assert'),{fileURLToPath,pathToFileURL}=require('url')
const root=path.join(out,'源码','资料'),H=require(path.join(root,'心动周期/循环模型.js')),ref=require(path.join(root,'心动周期/六种情况参考值.json')),DB=require(path.join(root,'三视图反推/零件数据.json')),Vox=require(path.join(root,'三视图反推/积木投影.js'))
let errors=[],req=[]
function watch(p){p.on('pageerror',e=>{console.error(e);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>{if(/^(http|ws)/.test(r.url()))req.push(r.url())})}
async function run(){
let br=await launch();console.log('Chrome',br.version())
try{
for(let n of process.env.BLOCK?[]:[0,1]){
let p=await br.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true});watch(p)
let click=x=>p.evaluate(id=>document.getElementById(id).click(),x),text=x=>p.locator('#'+x).innerText(),set=(x,y)=>p.evaluate(([x,y])=>{let o=document.getElementById(x);o.value=y;o.dispatchEvent(new Event(o.tagName==='SELECT'?'change':'input'))},[x,y])
let next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
await p.goto(url(n));await next()
for(let i=0;i<(n?6:5);i++){await click('page'+i);await next();assert((await text('panel')).length>10)}
await p.reload();assert(await p.locator('#page'+(n?5:4)).evaluate(a=>a.classList.contains('on')))
await click('big');await click('pure');await next();assert(await p.locator('#return').isVisible());await click('return');await click('big');await click('page0')
await p.keyboard.press('ArrowRight');await next();assert(await p.locator('#page1').evaluate(a=>a.classList.contains('on')));await p.keyboard.press('ArrowLeft')
await click('quiz')
for(let x of (n?[1,1,1,1,1,1]:[1,2,1,1,1,2])){await click('qa'+x);assert((await text('why')).includes('答对了'));await click('qn')}
assert((await text('content')).includes('6 / 6'));await click('back')
console.log('passed common',n)
if(!n){
 for(let i=0;i<7;i++){await click('ph'+i);await next();console.log(i,await text('valve'),await text('phaseLen'));assert((await text('valve')).includes(['半月瓣关','半月瓣开','半月瓣开','半月瓣关','房室瓣开','房室瓣半开','房室瓣开'][i]))}
 await click('mode0');await next();await click('mode2');await next();await click('mode1');await next()
 let box=await p.locator('#split').boundingBox();await p.mouse.move(box.x+12,box.y+30);await p.mouse.down();await p.mouse.move(box.x+113,box.y+31,{steps:3});await p.mouse.up();assert(+await p.locator('#split').getAttribute('aria-valuenow')>53)
 await click('page1');for(let i=0;i<2;i++){await click('side'+i);for(let j=0;j<4;j++){await click('jump'+j);await next();assert((await text('whyValve')).length>3)}}
 await click('page2');for(let [idx,arr] of [[0,[['svr',200]]],[1,[['con',45],['pre',155],['svr',60]]],[2,[['pre',140],['svr',150]]]]){
 await click('task'+idx);for(let [id,val] of arr)await set(id,val);await next();console.log(await text('work'),await text('task'));assert((await text('task')).includes('已达成'))}
 await click('record');await click('reset');await click('page3')
 for(let i=0;i<3;i++){await click('case'+i);await click('sound');await p.waitForTimeout(500);assert.equal(await text('sound'),'停止听诊');await click('sound')}
 await click('page4')
 for(let [i,k] of Object.keys(H.PRESET).entries()){
 await click('case'+i);await next()
 let b=H.solve(H.PRESET[k].p),r=ref[k],t=await text('data')
 for(let [name,x] of Object.entries({'搏出量mL':b.FSV,'射血分数':b.EF,'心输出量':b.CO,'左室收缩压':b.LVSP,'左房平均压':b.LAPmean,'舒张末容积':b.EDV,'收缩压':b.SBP,'舒张压':b.DBP,'每搏功J':b.SW})){assert(Math.abs(x-r[name])<=(name==='射血分数'?.00051:name==='心输出量'||name==='每搏功J'?.0051:.051),k+name+x)}
 for(let x of [b.FSV.toFixed(1),(b.EF*100).toFixed(1)+'%',b.CO.toFixed(2),b.LVSP.toFixed(1),b.LAPmean.toFixed(1),b.EDV.toFixed(1)])assert(t.includes(x),k+x)
 console.log('presets passed',k)
 }
 await click('five');await click('close');await click('custom');await next()
}else{
 for(let i=0;i<3;i++)await click('proj');await click('foldBtn');await next()
 await click('page1');await click('fire');for(let i=0;i<3;i++){await click('beam'+i);await next();await click('compare'+i);await next()}
 await click('page2')
 for(let [i,answers] of [[0,[1,1]],[1,[1,1,0,1]],[2,[1,1,1]],[3,[0,1,1,1,0,1]]]){
 await click('part'+i);let st=Object.values(DB.parts)[i].steps
 for(let [j,a] of answers.entries()){await click('op'+((a+1)%3));assert((await text('panel')).includes(st[j].pct+'%'));await click('op'+a);await next();assert((await text('panel')).includes(st[j+1].pct+'%'));if(j<answers.length-1)await click('cont')}
 console.log('part',i,'100%')}
 await click('page3')
 for(let i=0;i<4;i++){await click('part'+i);for(let j=0;j<Object.values(DB.parts)[i].face.list.length;j++)await set('face',j);await next()}
 await click('page4');for(let i of [1,2,3,0]){await click('reveal');await click('option'+i);await next();assert((await text('panel')).includes('答对了'))}
 await click('page5')
 console.log('multi, faces passed')
 }
 await p.close()
}
let tmp=path.resolve(__dirname,'results','probe.html'),s=fs.readFileSync(fileURLToPath(url(1)),'utf8')
fs.writeFileSync(tmp,s.replace('new ResizeObserver(resize)',`window.where=()=>blocks.map(o=>{let pt=xy(o.localToWorld(v(0,sheets?.99:0,0))),box=canvas.getBoundingClientRect();return [o.userData.i,pt[0]+box.x,pt[1]+box.y]});new ResizeObserver(resize)`))
let p=await br.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:768}});watch(p);await p.goto(pathToFileURL(tmp).href);await p.locator('#page5').click()
for(let i=0;i<5;i++){
 await p.locator('#lv'+i).click()
 let g=Vox.LV[i].g,ids=Array.from(g.keys()).filter(j=>!g[j]).sort((a,b)=>Math.floor(b/3)%3-Math.floor(a/3)%3)

 for(let id of ids){if((i===3&&id===12)||(i===4&&id===9))await p.locator("#cam3").click();
 await p.waitForTimeout(70)
 let pt=await p.evaluate(id=>window.where().find(x=>x[0]===id),id)
 if(!pt)continue
 await p.mouse.click(pt[1],pt[2])
 }
 let passed=await p.locator('#nextLv').count()
 console.log('3D clicks',i,passed)
 if(!passed)process.exitCode=1
 if(!passed)console.log(await p.evaluate(()=>JSON.parse(localStorage.getItem('codex.views.real.v1')).grid),g)
}
console.log('errors',errors,'requests',req)
assert.equal(errors.length + req.length,0)
}finally{await br.close()}}
run().catch(e=>{console.error(e);process.exitCode=1})
