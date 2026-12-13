const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('assert').strict
const data=JSON.parse(fs.readFileSync(path.join(__dirname,'bank.json'),'utf8')),modes=data.packs.flatMap(q=>q.modes)
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const result={chromium:browser.version(),viewport:'390x844',deviceScaleFactor:2,cpu:4,rows:[]},errors=[]
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,120))})
 const t=Date.now()
 await p.goto(pathToFileURL(path.resolve('离子工坊.html')).href)
 await p.evaluate(async()=>{
 await document.fonts.ready
 await Promise.all([...document.querySelectorAll('.world,.art')].map(e=>{let i=new Image();i.src=getComputedStyle(e).backgroundImage.slice(5,-2);return i.decode()}))
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 })
 result.homeMs=Date.now()-t
 console.log('load',result.homeMs)
 for(let id of ['model','build','symbol','alias','value','pair']){
 const m=modes.find(a=>a.id===id)
 const row=await p.evaluate(async({m,data})=>{
 const $=s=>document.querySelector(s)
 function act(k){const btn=$('[data-a="'+k+'"]');if(!btn||btn.disabled)throw Error('not available '+k);btn.click()}
 const open=()=>{act('pack:'+data.packs.findIndex(p=>p.modes.some(x=>x.id===m.id)));act('levels:'+m.id);act('go:'+m.id+':0')}
 open()
 const canvas=$('canvas')
 let renderer=''
 if(canvas){const gl=canvas.getContext('webgl'),ext=gl.getExtension('WEBGL_debug_renderer_info');renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL'}
 if(m.id==='model'&&!canvas)throw Error('no WebGL')
 let frames=[],last=0,t0,ref=0,n=0,k=0,step=0,lastHit=0,correct=0
 const q=m.levels[0]
 return await new Promise((resolve,reject)=>{
 function loop(t){
 try{
 if(!t0){t0=t;ref=t}
 if(last)frames.push(t-last)
 last=t
 if(t-ref>= (m.id==='build'?[173,181,220,555][step]:m.id==='model'?777:420)){
 ref=t
 if(step===(m.id==='build'?3:1)){
 act('next');step=0;k++
 if(k>=q.length){act('again');k=0}
 }else{
 const id=q[k]
 if(m.id==='build'){
 const [a,b]=data.substances[id].pair.map(x=>data.ions[x].value),g=(x,y)=>y?g(y,x%y):x
 if(step<2){act('num:'+step+':'+([-b,a][step]/g(a,-b)));step++;requestAnimationFrame(loop);return}
 act('submit')
 }else if(m.id==='pair'){
 act('left:'+k);const j=[...document.querySelectorAll('[data-a^="right:"]')].findIndex(b=>b.lastChild.textContent===data.elements[id].name);act('right:'+j)
 }else{
 const target=m.id==='value'?String(data.valences.find(x=>x.id===id).value).replace('-','−'):m.id==='alias'?data.aliases.find(x=>x.id===id).f:id
 const j=[...document.querySelectorAll('.option')].findIndex(b=>b.textContent.slice(1).replace('+','')===target)
 act('answer:'+j)
 }
 n++;step++;if($('.feedback.yes'))correct++
 }
 }
 if(n>=(m.id==='build'?20:m.id==='model'?7:8)&&t-ref>310&&step){
 const fps=a=>Math.round(10000*a.length/a.reduce((s,x)=>s+x,0))/10
 const sorted=[...frames].sort((a,b)=>a-b)
 resolve({id:m.id,renderer,elapsed:Math.round(t-t0),intervals:frames.length,fps:fps(frames),first:fps(frames.slice(0,100)),last:fps(frames.slice(-100)),p95:+sorted[Math.floor(sorted.length*.95)].toFixed(2),max:Math.round(sorted.at(-1)),slow:frames.filter(x=>x>50).length,n,correct});return
 }
 requestAnimationFrame(loop)
 }catch(e){reject(e)}
 } requestAnimationFrame(loop)
 })
 },{m,data})
 console.log(JSON.stringify(row));assert.equal(row.n,row.correct);result.rows.push(row)
 await p.evaluate(()=>{document.querySelector('[data-a="pause"]').click();document.querySelector('[data-a="home"]').click()})
 }
 assert.deepEqual(errors,[])
 fs.writeFileSync(process.argv[2]||'性能数据.json',JSON.stringify(result,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
