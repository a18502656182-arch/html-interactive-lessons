const fs=require('fs'),path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
try{
for(let mobile of [false,true]){
if(process.argv[2]==='phone'&&!mobile||process.argv[2]==='desktop'&&mobile)continue;
const viewport=mobile?{width:390,height:844}:{width:1366,height:768},p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:true,reducedMotion:'reduce'});
p.setDefaultTimeout(12000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log(e.message)});
const cdp=await p.context().newCDPSession(p);
await p.goto(pathToFileURL(path.resolve("五课/3-电磁感应/codex/电磁感应-codex.html")).href);const ready=()=>p.waitForFunction(()=>window.__K?.ready);await ready();await p.evaluate(()=>__K.setQ(4));
const loc=id=>p.locator('[data-k="'+id+'"]'),click=async id=>{let l=typeof id==='string'?loc(id):id;await (mobile?l.tap():l.click())};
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
async function moveObj(name,a,z){
await p.waitForTimeout(520);const [u,v]=await p.evaluate(([name,a,z])=>{let o=__K.root.getObjectByName(name),r=document.querySelector('#gl').getBoundingClientRect();return [a,z].map(t=>{let q=__K.project(o.localToWorld(o.position.clone().set(...t)));return{x:q.x+r.left,y:q.y+r.top}})},[name,a,z]);await drag(u,v)
}
await moveObj('magnet',[.4,0,0],[3,0,0]);assert.ok((await state('s1')).x>-.035);
await sweep('pos');
for(let [x,f,e] of [[0,.0002985,0],[25,.0001753,3.01],[40,.00006273,1.30],[60,.00001896,.29]]){
for(let j of [-1,1]){await change('pos',x*j);let row=await values();console.log(x*j,row.slice(0,2));assert.ok(Math.abs(parseFloat(row[0])-f)<1e-8);assert.equal(parseFloat(row[1]),e*j||0)}}
await click('flip');await click('run');await nav(2);await sweep();
for(let [x,v] of [[0,.01],[60,.005],[90,0],[120,-.005],[180,-.01]]){await change('main',x);assert.equal(parseFloat((await values())[0]),v)}
await nav(3);
for(let [j,a] of ['N','S','S','N'].entries()){
 await click(a==='S'?'N':'S');assert.ok(await p.locator('#panel .tip.no').isVisible());await click(a);await has(a==='N'?'逆时针':'顺时针',j%2?'向右':'向左');if(j<3)await click('next')
}
await nav(4);await moveObj('rod',[0,.18,.54],[1,.18,.54]);assert.ok((await state('s4')).v>2);await sweep();
for(let [v,...want] of [[1,.2,.4,.08,.08,.08],[2,.4,.8,.16,.32,.32],[4,.8,1.6,.32,1.28,1.28]]){await change('main',v);assert.deepEqual((await values()).map(parseFloat),want)}
await nav(5);await moveObj('rotor',[0,1.42,.3],[0,.32,.3]);assert.notEqual((await state('s5')).a,39);
await sweep();for(let [n,e,r] of [[1,2.83],[5,14.14,10],[10,28.27,19.99]]){
await change('main',n);let row=(await values()).map(parseFloat);console.log(row);assert.equal(row[2],e);if(r)assert.equal(row[3],r)}
await click('run');await p.waitForTimeout(380);await click('run');
await nav(6);await click('guess-0');await click('drop');await loc('judge-1').waitFor({timeout:18000});console.log(await values());await has('0.45','12.5','20.7','0.080','0.048','10.18');
for(let i=0;i<3;i++){await click('judge-1');assert.ok(await p.locator('#panel .tip.no').isVisible());await click('judge-0')}
assert.equal((await state('s6')).done,3);
const before=await state('s6');
await click('quiz');
for(let answer of ["不偏转","0","S 极","4","最大","等于重力"]){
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