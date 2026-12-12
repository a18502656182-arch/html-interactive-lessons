const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert').strict
const root=path.resolve(__dirname,'..'), work=path.join(root,'.work'),full=process.argv.includes('all')
const boards=fs.readdirSync(root).filter(x=>x.endsWith('.html')).sort()
fs.mkdirSync(work,{recursive:true})
;(async()=>{
 const b=await chromium.launch(),err=[]
 try{
 assert.equal(boards.length,4)
 console.log('Chromium',b.version())
 for(const [i,file] of boards.entries()){
 const p=await b.newPage({viewport:{width:1300,height:820}})
 p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))err.push('network '+r.url().slice(0,120))})
 p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,160))})
 await p.context().setOffline(true);await p.goto(pathToFileURL(path.join(root,file)).href)
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('figure').count(),6)
 assert.equal(await p.locator('.portrait').count(),15)
 await p.screenshot({path:path.join(work,i+'board.jpg'),quality:88,fullPage:true})
 const sizes=full?[[1920,1080],[1600,900],[1366,768],[1024,768],[390,844]]:[[1366,768]]
 for(const [width,height] of sizes){
 await p.setViewportSize({width,height})
 const bad=await p.evaluate(()=>{
 const issues=[],r=e=>e.getBoundingClientRect()
 if(document.body.scrollWidth>innerWidth+1)issues.push('body overflow')
 for(const f of document.querySelectorAll('.shot .frame')){
 const a=r(f)
 for(const el of f.querySelectorAll('.chip,.tile,.panel,.key,.gameTitle,.eyebrow,.hud,.unit,.tool,.staff,.tab')){
 const v=r(el)
 if(v.left<a.left-1||v.top<a.top-1||v.bottom>a.bottom+1||v.right>a.right+1)issues.push(el.className+' bounds')
 }
 const overlapping=(l,h)=>{if(f.querySelector(l)&&f.querySelector(h)){const x=r(f.querySelector(l)),y=r(f.querySelector(h));if(x.right>y.left&&x.left<y.right&&x.bottom>y.top&&x.top<y.bottom)issues.push(l+' overlaps '+h)}}
 overlapping('.console','.hud');overlapping('.tab','.time');overlapping('.staff','.answer');overlapping('.piano','.answer');overlapping('.gameTitle','.tools')
 }
 return issues
 })
 if(bad.length)err.push([file,width,bad])
 if(full)await p.screenshot({path:path.join(work,i+'-'+width+'.jpg'),quality:80})
 await p.locator('.shot').first().evaluate(t=>t.click())
 for(let n=0;n<6;n++){
 const label=await p.locator('#label').textContent();assert(label.startsWith((n+1)+' / 6'))
 const rect=await p.locator('#full').boundingBox()
 if(rect.width>width+.5||rect.height>height||rect.y<0)err.push([width,rect])
 if(width===1366)await p.locator('#full').screenshot({path:path.join(work,i+'f'+n+'.jpg'),quality:93})
 await p.keyboard.press('ArrowRight')
 }
 await p.keyboard.press('ArrowLeft');assert((await p.locator('#label').textContent()).startsWith('6 / 6'))
 await p.keyboard.press('Escape');assert.equal(await p.locator('dialog').isVisible(),false)
 }
 console.log(file,sizes.length+' sizes',fs.statSync(path.join(root,file)).size)
 await p.close()
 }
 console.log(JSON.stringify(err));assert.equal(err.length,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
