const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs'),{pathToFileURL}=require('url')
const names=['云端音乐厅','地鼠拼装队'],errors=[],checks=[]
const sizes=[[1366,768],[1024,768],[1600,900],[1920,1080]]
const all=process.argv.includes('all'),onlyShots=process.argv.includes('views')
;(async()=>{
 fs.mkdirSync('验收',{recursive:true});fs.mkdirSync('.work',{recursive:true})
 const browser=await chromium.launch()
 try{
 for(let g of [0,1]){
 const p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true,acceptDownloads:true}),client=await p.context().newCDPSession(p)
 p.setDefaultTimeout(6000);await p.context().setOffline(true)
 p.on('pageerror',e=>{errors.push(String(e));console.log(e.message,e.stack.slice(0,430))})
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,130))})
 p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url().slice(0,90))})
 await p.addInitScript(()=>{
 const native=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window)
 let id=0,time=0,batch=new Map()
 window.requestAnimationFrame=fn=>{if(fn.name!=='frame')return native(fn);batch.set(--id,fn);return id}
 window.cancelAnimationFrame=i=>i<0?batch.delete(i):cancel(i)
 window.tick=n=>{time=Math.max(performance.now(),time)+n;const a=batch;batch=new Map();for(let f of a.values())f(time)}
 window.act=a=>{let e=document.querySelector((document.querySelector('#overlay').hidden?'#app ':'#overlay ')+'[data-a="'+a+'"]');if(!e||e.disabled)throw Error('missing '+a);e.click()}
 window.key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}))
 window.solve=(i,wrong=false,single=false)=>{
 let {G}=classroomState(),m=G.m,p=G.teams[i]
 if(!p)throw Error('unknown player')
 if(document.body.classList.contains('words')){
 const targets=m===4?G.match.slice(0,2):m===3?['读对了']:m===0?[...G.id.slice(p.pos)]:[m===2?G.id:G.id[1]]
 let num=x=>'1234567890'[(G.pk&&i===1?5:0)+x]
 if(wrong&&m===4){key(num(p.deck.indexOf(G.match[2])));key(num(p.deck.indexOf(G.match[1])));return}
 for(let t of (single||wrong?targets.slice(0,1):targets)){
 const j=p.deck.findIndex((v,n)=>!p.used.includes(n)&&((v===t)!==wrong))
 if(j<0)throw Error('missing choice '+t+' '+p.deck)
 key(num(j))
 }
 }else{
 let k=m===2&&G.pk?(i?'zxcvbnmadfgjkl,./':'1234567890qwertyu'):G.pk?(i?'zxcvbnm':'1234567'):m===2?'1234567890qwertyuio':m===3&&!G.s.ear||G.s.mode===2&&![3,4].includes(m)?'1234567':'cdefgab'
 const list=m===4?G.line.slice(p.pos):[G.id]
 for(let x of (single||wrong?list.slice(0,1):list)){
 let j=m===3&&!G.s.ear?G.which:m===2?Number(x.slice(1))-(G.pk?p.offset:G.low):Number(x.slice(1))%7
 if(wrong)j=j?0:1
 key(k[j])
 }
 }
 }
 window.finishIt=()=>{
 let {G}=classroomState(),counter=0
 while(G.running&&counter++<160){
 if(G.phase==='answer'){
 if(G.m===1&&G.seq)tick(G.duration*.5)
 for(const i of (G.pk&&G.n%2?[1,0]:G.active))if(G.phase==='answer'&&!G.teams[i].pending)solve(i)
 }
 if(G.phase==='feedback')tick(Math.max(0,G.until-G.t)+20)
 else if(G.phase==='answer')tick(1400)
 else tick(2200)
 }
 if(G.running)throw Error('failed to complete mode '+G.m)
 return G.teams.map(t=>[t.hit,t.miss,t.score])
 }
 })
 const url=pathToFileURL(path.resolve(names[g]+'.html')).href
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const ac=k=>p.evaluate(k=>act(k),k),tick=n=>p.evaluate(n=>tick(n),n),finish=()=>p.evaluate(()=>finishIt()),key=k=>p.keyboard.press(k)
 const state=()=>p.evaluate(()=>{const {db,G,sheet,page}=classroomState();return {db,sheet,page,id:G?.id,n:G?.n,phase:G?.phase,errors:G?[...G.errors]:[],teams:G?.teams}})
 const answer=(i=0,bad=false,one=false)=>p.evaluate(v=>solve(...v),[i,bad,one])
 const begin=async(m,team=0,options=[])=>{
 await p.evaluate(({m,team,options})=>{act('modes');act('set:team:'+team);act('mode:'+m);if(m!==5&&document.querySelector('#overlay [data-a="set:length:0"]'))act('set:length:0');for(const o of options)act('set:'+o);act('start');tick(2300)},{m,team,options})
 assert.equal((await state()).phase,'answer')
 }
 const end=async()=>{await ac('pause');await ac('finish');await ac('home')}
 const testLayout=async tag=>{
 let bad=await p.evaluate(()=>{
 let out=[]
 const rect=a=>a.getBoundingClientRect(),over=document.querySelector('#overlay:not([hidden])')
 let sel=over||document.querySelector('#app')
 for(let e of sel.querySelectorAll('.btn,.tag,.modeCard,.pin,.slot,.console,.lane,.meter,.plate strong,.panel,.item,.ivory,.lecture,.white,.header h2,.level,.folio,.stat,.gameTitle,.brick,.modesBody,.unit,.flip,.shelf,.library,.lessonNotes,.panel footer,.barRow')){
 let r=rect(e)
 if(!r.width||e.closest('.inside,.chart'))continue
 if(r.left< -2||r.right>innerWidth+2||r.top< -2||r.bottom>innerHeight+2)out.push(e.className+' out')
 if(e.matches('.plate strong,.white,.label,.ivory,.btn,.stat')&&e.scrollWidth>e.clientWidth+4)out.push(e.className+' overflow '+e.textContent.slice(0,15))
 }
 let overlap=(l,h)=>{
 if(!sel.querySelector(l)||!sel.querySelector(h))return
 const a=rect(sel.querySelector(l)),b=rect(sel.querySelector(h))
 if(a.right>b.left+1&&a.left<b.right-1&&a.top<b.bottom-1&&a.bottom>b.top+1)out.push(l+' overlaps '+h)
 }
 overlap('#clock','#meters');overlap('#clock','.hud .flex');overlap('.console','.unit');overlap('.console','.side');overlap('.folio','.decks');overlap('.tag.label','#clock');overlap('.spelling','.side');overlap('.landing','.dock');overlap('.panel header','.panel footer')
 return [...new Set(out)]
 })
 if(bad.length)errors.push({game:g,tag,size:p.viewportSize().width,bad})
 }
 const shot=async tag=>{
 await p.waitForTimeout(380)
 await testLayout(tag)
 const {width,height}=p.viewportSize(),folder=path.join(all?'验收':'.work',names[g],width+'x'+height)
 fs.mkdirSync(folder,{recursive:true});await p.screenshot({path:path.join(folder,tag+'.jpg'),quality:all?82:90})
 }
 if(!onlyShots){
 await p.locator('[data-a=full]').click();await p.waitForFunction(()=>document.fullscreenElement!==null);await p.locator('[data-a=full]').click()
 await ac('class');await ac('newclass');await p.fill('#className','星光班');await p.fill('#roster','小宁 小林，小语\n小木');await ac('saveclass')
 await ac('draw');await ac('draw');let st=await state();assert.equal(new Set(st.db.classes[1].drawn).size,2)
 await ac('class');await p.selectOption('#who','1');await p.selectOption('[data-seat="0"]','2');await ac('close')
 await p.reload();assert.equal((await state()).db.current,1)
 for(const m of [0,1,2,3,4,5]){
 for(const t of [0,1,2,3,4]){
 await begin(m,t)
 await testLayout('m'+m+'t'+t)
 const r=await finish(),hits=r.reduce((s,x)=>s+x[0],0)
 assert(r.every(x=>!x[1]&&x[2]>0),'mode '+m+' '+t+' '+JSON.stringify(r))
 if(m!==5)assert.equal(hits,(g?m===3:m===1)&&t===1?10:5)
 assert.equal((await state()).sheet,'result')
 if(m===0&&t===0){assert.equal(r[0][2],60);assert.match(await p.innerText('.results'),/正确率 100%/)}
 await ac('home')
 }
 console.log(names[g],'mode',m,'all 5 participation modes')
 }
 await ac('settings');assert(await p.locator('[data-a="set:rush:1"]').count());await ac('close')
 await begin(5,0,['rush:1'])
 for(let i=0;i<3;i++){await answer(0,true);await tick(2000)}
 assert.equal((await state()).sheet,'result');await ac('home')
 await begin(0,0)
 await key('Escape');assert.equal((await state()).sheet,'pause');await tick(60000);assert.equal((await state()).n,0);await ac('resume')
 await ac('volume');await p.locator('#volume').evaluate(x=>{x.value=30;x.dispatchEvent(new Event('input',{bubbles:true}))});await ac('close')
 assert.equal((await state()).db.vol,30)
 await ac('reveal');await tick(3510);await ac('skip');await tick(300);await finish();assert((await state()).errors.length)
 await ac('retry');await tick(2300);await finish();assert.equal((await state()).errors.length,0);await ac('home')
 await begin(0,1)
 await answer(0,true);await answer(0)
 assert.equal((await state()).teams[0].hit,0)
 await answer(1);assert.equal((await state()).teams[1].hit,1)
 await tick(1600);await p.waitForTimeout(530)
 const pts=await p.evaluate(g=>{
 const {G}=classroomState()
 return [0,1].map(i=>{
 const sel=g?'[data-j="'+G.teams[i].deck.indexOf(G.id[0])+'"]':'[data-v="'+Number(G.id.slice(1))%7+'"]'
 const r=document.querySelector('[data-i="'+i+'"]'+sel).getBoundingClientRect()
 return {id:i+1,x:r.x+r.width/2,y:r.y+r.height*.75}
 })
 },g)
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 if(g)assert((await state()).teams.every(x=>x.pos===1))
 else assert.equal((await state()).teams.reduce((a,b)=>a+b.hit,0),2)
 await end()
 if(g){
 await ac('modes');await ac('mode:0');await ac('set:team:0');await ac('set:group:6');await p.fill('#custom','cat puP pup BAT top net');await ac('start');await tick(2400);await p.waitForTimeout(600)
 st=await state()
 await p.keyboard.down('Shift');assert(await p.locator('#secret').isVisible());await p.keyboard.up('Shift')
 const start=await p.locator('.unit').nth(st.teams[0].deck.indexOf(st.id[0])).boundingBox(),to=await p.locator('.brick').first().boundingBox()
 await p.mouse.move(start.x+start.width/2,start.y+start.height*.65);await p.mouse.down();await p.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:12});await p.mouse.up()
 assert.equal((await state()).teams[0].pos,1)
 await finish();await ac('home')
 await begin(2,1,['group:5']);await finish();await ac('home')
 await begin(3,0,['group:5','voice:1']);await ac('replay');await finish();await ac('home')
 }else{
 await begin(2,0,['range:3','clef:2']);await p.locator('.black').first().tap();assert.equal((await state()).teams[0].hit,0);await finish();await ac('home')
 await begin(3,1,['ear:1']);await finish();await ac('home')
 await begin(0,1,['mode:2']);await finish();await ac('home')
 await begin(2,1,['range:3','clef:2']);await finish();await ac('home')
 await ac('modes');await ac('mode:0');await ac('empty');await ac('pitch:028');await ac('start');await tick(2200);assert.equal((await state()).id,'028');await finish();await ac('home')
 }
 if(!g){
 for(let t=1;t<=2;t++){
 await begin(1,1,['track:'+t,'clef:2','speed:4'])
 let r=await finish()
 assert.equal(r[0][0],t===1?62:27);assert.equal(r[1][1],0);await ac('home')
 }
 await begin(0,0,['mode:1','range:3']);await finish();await ac('home')
 }
 await ac('map');await ac('chapter:0');assert(await p.locator('[data-a="level:1"]').isDisabled())
 await ac('level:0');await key('PageDown');await key('ArrowRight');await ac('nextCard');await tick(2400);await finish()
 assert.equal((await state()).db.classes[1].stars[0],3);await ac('map');await ac('chapter:0');assert(!(await p.locator('[data-a="level:1"]').isDisabled()))
 await ac('teacher');const n=g?6:5
 for(let ch=0;ch<n;ch++)for(let ix=0;ix<4;ix++){
 if((await state()).sheet==='chapter')await ac('close')
 await ac('chapter:'+ch);await ac('level:'+(ch*4+ix));await tick(2300);await finish();await ac('map')
 }
 await ac('teacher');await ac('home')
 await ac('collect');await ac('equip:7');await ac('tab:1');await ac('equip:0');await ac('home')
 assert.equal((await state()).db.classes[1].pet,0)
 await ac('stats');await p.selectOption('#reportWho','1');assert(await p.locator('.barRow').count()>0);await ac('paper')
 await p.pdf({path:'验收/'+names[g]+'-练习单.pdf',printBackground:true,preferCSSPageSize:true});await ac('close');await ac('home')
 await ac('storage')
 const [dl]=await Promise.all([p.waitForEvent('download'),ac('export')])
 const file=path.resolve('.work/test'+g+'.json');await dl.saveAs(file);const original=JSON.parse(fs.readFileSync(file))
 assert(original.classes[1].totals[0]>0)
 await ac('close');await ac('class');await ac('reset');await ac('yesreset');assert.equal((await state()).db.classes[1].totals[0],0);await ac('storage')
 await p.locator('#load').setInputFiles(file);await p.waitForSelector('[data-a=accept]');await ac('accept')
 assert.deepEqual((await state()).db,original)
 await ac('stats');await ac('review');await tick(2400);await finish();assert.equal((await state()).errors.length,0);await ac('home')
 if(g){
 const other=path.resolve('.work/test0.json')
 await ac('storage');await p.locator('#load').setInputFiles(other)
 await p.waitForSelector('[data-a=accept]');await ac('accept')
 assert.equal((await state()).db.classes.length,2)
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await ac('storage');await p.locator('#load').setInputFiles(other);await p.waitForSelector('[data-a=accept]');await ac('accept')
 const c=(await state()).db.classes[1]
 assert.equal(c.name,'星光班');assert.equal(c.names.length,4);assert.equal(c.points,0);assert.equal(c.history.length,0)
 }
 console.log(names[g],'class, levels, collection, print, JSON, teacher and input OK')
 await p.evaluate(()=>localStorage.clear());await p.reload()
 }
 for(const [width,height] of sizes.slice(0,process.argv.includes("check")?0:all?4:2)){
 await p.setViewportSize({width,height});await p.evaluate(()=>localStorage.clear());await p.reload();await p.evaluate(()=>document.fonts.ready)
 await shot('01-首页');await ac('modes');await shot('02-玩法');await ac('mode:1');await shot('03-设置');await ac('close');await ac('home')
 for(let m of [0,1,2,3,4,5]){
 for(let team of [0,1]){
 await begin(m,team)
 if(m!==5)await tick(520)
 await shot('0'+(m+4)+'-'+(team?'双人':'单人'))
 if(m===1&&!team){
 await answer();await shot('10-答对');await tick(2050);await answer(0,true);await shot('11-答错')
 await tick(2100);await finish();await shot('12-结算');await ac('home')
 }else await end()
 }}
 await begin(0,1);await answer(0,true);await shot('22-双人冷却');await end()
 if(!g){await begin(2,1,['range:3','clef:2']);await shot('23-跨八度');await end()}
 else{await begin(4,1);await answer(0);await shot('23-配对');await end()}
 await ac('map');await shot('13-地图');await ac('chapter:0');await shot('14-关卡');await ac('level:0');await p.waitForTimeout(850);await shot('15-知识卡');await ac('home')
 await ac('class');await ac('newclass');await p.fill('#className','星光社');await p.fill('#roster','小宁 小林 小语 小木 小秋 小禾');await ac('saveclass');await ac('draw');await p.waitForTimeout(995);await shot('24-抽签');await ac('class');await p.selectOption('[data-seat="0"]','1');await p.selectOption('[data-seat="1"]','2');await shot('16-班级');await p.selectOption('#classSelect','0');await ac('close');await ac('collect');await shot('17-换装');await ac('tab:1');await shot('18-图鉴');await ac('home');await ac('stats');await shot('19-学情');await ac('paper');await shot('20-打印');await ac('close');await ac('home');await ac('storage');await shot('21-存档');await ac('close')
 await begin(0,4);await tick(1200);await shot('25-四队');await key('?');await shot('26-帮助');await ac('close');await end()
 await ac('lessons');await shot('27-目录')
 for(let ch=0;ch<(g?6:5);ch++){await ac('knowledge:'+ch);for(let j=0;j<3;j++){
 if(j)await ac('nextCard')
 await testLayout('card-'+ch+'-'+j)
 }await ac('lessons')}
 await ac('home')
 console.log(names[g],width,'screens OK')
 }
 await p.close()
 }
 console.log('errors',JSON.stringify(errors));assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
