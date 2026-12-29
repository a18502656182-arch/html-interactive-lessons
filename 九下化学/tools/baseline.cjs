const hash=require('crypto')
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..'),dir=path.join(root,'src','G07-G09-联动观察')
const output=path.join(root,'checks')
fs.mkdirSync(output,{recursive:true})
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:process.platform==='win32'?['--enable-gpu','--use-angle=d3d11']:['--enable-gpu']})
 try {
 const p=await browser.newPage({viewport:{width:1440,height:810},offline:true})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const ev=(f,arg)=>p.evaluate(f,arg),wait=ms=>p.waitForTimeout(ms),go=async file=>{
 await p.goto(pathToFileURL(file).href)
 await p.waitForFunction(()=>window.lesson?.state?.steps?.calls>0)
 }
 let log=[],tape=[],flush=()=>fs.writeFileSync(path.join(output,'数值复核.json'),JSON.stringify({log,tape,errors},null,1)), tick=()=>ev(()=>new Promise(r=>requestAnimationFrame(()=>r())))
 let click=async s=>{await ev(s=>document.querySelector(s).click(),s);await tick()}
 let j,load=async n=>{j='J'+n;let file=path.join(root,'dist',j,'lesson.html')
 await go(file)
 log.push({j,sha:hash.createHash('sha256').update(fs.readFileSync(file)).digest('hex')});flush()}
 let enter=async(i,c,t=1,slides=[])=>{await ev(([i,c,t,slides])=>{lesson.enter(i,c,t);[...document.querySelectorAll('#extra input')].forEach((a,k)=>{if(slides[k]!=null){a.value=slides[k];a.dispatchEvent(new Event('input'))}})},[i,c,t,slides]);await tick()}
 let read=()=>ev(()=>document.querySelector('#read').innerText.replace(/\s/g,''))
 let test=async(...items)=>{
 let r=await read(),vars=await ev(()=>{let {k,v,p,choice}=lesson.state;return {k,v,p,choice}});tape.push({j,...vars,r,items})
 for(let x of items)A(r.includes(x),j+' '+JSON.stringify(vars)+' actual '+r+' missing '+x);flush()}
 let checkRecord=async()=>{let q=await read();await click('#save');await click('#tab0');await click('#list');await click('article button');A.equal(await read(),q);log.at(-1).record=true}
 let microCheck=async()=>{
 let data=JSON.parse(fs.readFileSync(path.join(dir,j,'data.json')))
 let shots=log.at(-1).pictures=[]
 for(let [i,d] of data.entries()){await enter(i,0,d.at)
 if(await ev(()=>lesson.state.scope)){
 await click('#large')
 let b=p.locator('#scope');let a=await b.boundingBox();A(a.width>860&&a.height>430)
 let file=j+'-'+i+'-微观.jpg';await p.screenshot({path:path.join(output,file),quality:86})
 shots.push(file)
 await click('#large')}}
 flush()}
 await load(11)
 await enter(0,0,.6);await test('投入4g','平衡余盐0.4g')
 for(let i=0;i<3;i++){await enter(1,i,.72);await test(['60℃','40℃','20℃'][i],['固相0g','固相2.61g','固相5.84g'][i])}
 await enter(4,0,1,[20,0]);await test('58.4/0g','31.6/10g','64.89%')
 await enter(4,1);await click('#extra button:nth-of-type(3)');await test('3.4/32.76g','6.6/2.24g','93.61%');await checkRecord()
 await enter(4,1,1,[20,0]);await test('尚无晶体')
 await enter(4,0,1,[0,95]);await test('0℃/5g')
 await enter(5,0,1,[25]);await test('晶种11g','已溶盐27g','净变化9g')
 await enter(5,1);await test('晶种2g','净变化0g')
 await enter(5,2);await test('晶种0.5g','净变化-1.5g')
 await microCheck();await load(12)
 await enter(0,0,1,[40,34]);await test('食盐析出5.84g','碳酸钠未析出')
 await enter(0,0,1,[40,49]);await test('碳酸钠可能析晶')
 await enter(0,1,1,[5,0]);await test('食盐未析出','碳酸钠可能析晶');await checkRecord()
 for(let n of [25,75,100,150]){await enter(1,0,1,[n]);await test('平衡溶解量'+(n*34/100)+'g','溶解度34g')}
 for(let [i,a] of [[35.7,27.6,29.4,13.3],[35.8,31,33.3,20.9],[36,34,37.2,31.6],[36.3,37,41.4,45.8],[36.6,40,45.8,63.9],[37,42.6,50.4,85.5],[37.3,45.5,55.2,110],[37.8,48.3,60.2,138],[38.4,51.1,65.6,169],[39,54,71.3,202],[39.8,56.7,77.3,246]].entries()){
 await enter(2,0,i/10);await test(...['NaCl','KCl','NH₄Cl','KNO₃'].map((q,x)=>q+a[x]+'g'))}
 await enter(2,0,.25);await test('KNO₃38.7g');await enter(2,0,.85);await test('KCl52.55g')
 await enter(6,1,1,[85]);await test('近底层','较少')
 await enter(6,2,1,[85]);await test('近底层','较多')
 await microCheck();await load(13)
 await enter(1,3);await test('未溶4g','26.47%')
 for(let n of [100,150,250,500]){await enter(2,0,1,[n]);await test('氯化钠'+(n*16/100)+'g','水'+n*84/100+'g')}
 await checkRecord();await enter(3,0);await test('245g','195g');await enter(4,0);await test('19.6%','0.4g')
 for(let i=0;i<3;i++){await enter(5,i,1,[50+25*i]);await test('达标','蔗糖'+(20+10*i)+'g')}
 await microCheck();await load(14)
 await enter(0,0);await test('水6%')
 await enter(1,1);await test('46mL','6.12%');await enter(1,2);await test('48mL','5.88%')
 await enter(3,0);await test('24.04mL','混匀后3%');await checkRecord()
 await enter(5,0,1,[.3,0]);await test('两项达标','总量50g')
 await enter(5,1,1,[0,5]);await test('两项达标','总量50g')
 await enter(5,0,1,[.6,4.7]);await test('总量55g','浓度对·总量错');await checkRecord()
 await microCheck()
 await load(15)
 await enter(0,0);await test('投料4g','已溶NaCl3.6g','固体0.4g')
 await enter(1,1);await test('浑浊');await enter(1,2);await test('澄清')
 for(let i=0;i<3;i++){await enter(3,i);await test(['85%','77.5%','95%'][i])}
 await checkRecord()
 for(let i=0;i<3;i++){await enter(4,i);await test('一层对三层',['符合要求','纸边高于斗口','有空隙'][i])}
 await microCheck();await load(16)
 await enter(1,0,1);await test('2.28g');await enter(1,2,.75);await test('1.92g')
 await enter(1,2);await test('析盐0g');await checkRecord()
 await enter(3,0);await test('收集到水32g')
 await enter(3,1);await test('收集到水0g')
 await enter(4,0,1,[15]);await test('收集水23.92g')
 await enter(4,1);await test('收集水0g','回滴或滞留26g')
 await enter(4,2,1,[15]);await test('蒸出水9.72g','收集水8.95g')
 await microCheck()
 console.log('OK checks',tape.length,'large screens',log.flatMap(r=>r.pictures).length)
 A.deepEqual(errors,[])
 } finally { await browser.close() }
}
run().catch(e=>{console.error(e);process.exitCode=1})
