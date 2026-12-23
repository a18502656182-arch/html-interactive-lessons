const fs=require('fs'),path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
try{
for(let mobile of [false,true]){
if(process.argv[2]==='phone'&&!mobile||process.argv[2]==='desktop'&&mobile)continue;
const viewport=mobile?{width:390,height:844}:{width:1366,height:768},p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:true,reducedMotion:'reduce'});
p.setDefaultTimeout(12000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log(e.message)});
const cdp=await p.context().newCDPSession(p);
await p.goto(pathToFileURL(path.resolve("五课/1-矩阵变换/codex/矩阵变换-codex.html")).href);const ready=()=>p.waitForFunction(()=>window.__K?.ready);await ready();
const loc=id=>p.locator('[data-k="'+id+'"]'),click=async id=>{let l=typeof id==='string'?loc(id):id;await l.scrollIntoViewIfNeeded();await (mobile?l.tap():l.click())};
const state=id=>p.evaluate(id=>__K.store.get(id),id);
const nav=async i=>{await click('p-s'+i);assert.equal(await state('page'),'s'+i)};
const text=()=>p.locator('#panel').innerText(),values=()=>p.locator('#panel .kv b').allInnerTexts();
const change=(id,v)=>loc(id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));__K.refresh()},v);
async function drag(a,z){
 const send=(type,t)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:t?[{...t,id:1}]:[]});
 if(mobile)await send('touchStart',a);else{await p.mouse.move(a.x,a.y);await p.mouse.down()}
 for(let j=1;j<=3;j++){
 const t={x:a.x+(z.x-a.x)*j/3,y:a.y+(z.y-a.y)*j/3};
 if(mobile)await send('touchMove',t);else await p.mouse.move(t.x,t.y)
 }
 if(mobile)await send('touchEnd');else await p.mouse.up()
}
const sweep=async(id='main')=>{
 const l=loc(id);await l.scrollIntoViewIfNeeded();let r=await l.boundingBox(),y=r.y+r.height/2;
 await drag({x:r.x+2,y},{x:r.x+r.width-2,y});
 const [v,max]=await l.evaluate(e=>[+e.value,+e.max]);console.log('drag',id,v,max);assert.equal(v,max)
};
const has=async(...vals)=>{let t=(await text()).replace(/−/g,'-').replace(/\s/g,'');for(let v of vals)assert.ok(t.includes(String(v).replace(/\s/g,'')),v+' missing in '+t)};
console.log(viewport);
try{
await sweep();await click('cell0p');await click('play');
await nav(2);await sweep();
for(let [j,val] of [2,1,1,-1,3].entries()){await click('pre-'+j);assert.equal((await values())[0],''+val)}
await nav(3);await sweep();for(let j of [0,1,2]){await click('rank-'+j);await click('kernel');assert.deepEqual(await values(),[3-j,j,3].map(String))}
await nav(4);for(let j=0;j<3;j++){await click('pair-'+j);await click('step');await click('step');console.log('pair',j,(await text()).split('乘积')[0].slice(-90));assert.equal((await values())[0],j===2?'相同':'不同')}
await nav(5);await sweep();for(let j=0;j<3;j++){await click('eig-'+j);await click('scan');console.log('eig',j,(await text()).slice(-85));if(!j){await change('main',45);await has('45°','135°');assert.equal((await values())[1],'3');await change('main',135);assert.equal((await values())[1],'1')}}
await nav(6);
for(let seq of [[0,1],[1,0],[1,3,2]]){
 for(let i of seq)await click('block-3');assert.ok(await p.locator('#panel .tip.no').isVisible());await click('reset');
 for(let i of seq)await click('block-'+i);assert.ok(await p.locator('#panel .tip.ok').isVisible());
 if(seq.length===2)await click('next')
}
assert.equal((await state('s6')).done.filter(Boolean).length,3);
const before=await state('s6');
await click('quiz');
for(let answer of ["向量 e₂ 被搬到 (1, 2, 0)","2","过原点的一条直线","先 B 后 A","1","6"]){
 const opts=await p.locator('#ov .opt1').allInnerTexts(),i=opts.findIndex(o=>o.slice(2).trim().replace(/\s/g,'')===answer.replace(/\s/g,''));
 assert.ok(i>=0,answer+JSON.stringify(opts));await click('q'+i);assert.match(await loc('q'+i).getAttribute('class'),/ok/);await click('qnext')
}
console.log(await p.locator('#ov .q').innerText());await click('qclose');await p.reload();await ready();
assert.equal(await state('quiz'),6);assert.equal(await state('page'),'s6');assert.deepEqual(await state('s6'),before);assert.deepEqual(err,[]);console.log('OK',mobile?'Touch':'Mouse',JSON.stringify(before).slice(0,180));
}catch(e){console.log((await text()).slice(-220));throw e}
await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})