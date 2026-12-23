const fs=require('fs'),path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
try{
for(let mobile of [false,true]){
if(process.argv[2]==='phone'&&!mobile||process.argv[2]==='desktop'&&mobile)continue;
const viewport=mobile?{width:390,height:844}:{width:1366,height:768},p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:true,reducedMotion:'reduce'});
p.setDefaultTimeout(12000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log(e.message)});
const cdp=await p.context().newCDPSession(p);
await p.goto(pathToFileURL(path.resolve("五课/5-断层影像解剖/codex/断层影像解剖-codex.html")).href);const ready=()=>p.waitForFunction(()=>window.__K?.ready);await ready();await p.evaluate(()=>__K.setQ(4));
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
async function hit(n,wrong=false){
await p.waitForTimeout(300);
let xy=await p.evaluate(([n,wrong])=>{
const o=__K.root.getObjectByName('axial'),r=document.querySelector('#gl').getBoundingClientRect(),k=Ax.k(o.position.y);
const a=wrong?[-2.17,Ax.y(k),2.04]:Ax.blobs(k,n)[0].p;
if(wrong&&Ax.hit(a,n))a[0]=2.38;
const {x,y}=__K.project(o.parent.localToWorld(o.position.clone().set(...a)));return[x+r.left,y+r.top]
},[n,wrong]);
if(mobile)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy)
}
await sweep();for(let [i,k,name] of [[0,160,'T2'],[1,130,'T5'],[2,112,'T6'],[3,106,'T6'],[4,64,'T9'],[5,22,'T12'],[6,4,'L1']]){await click('pl'+i);await has(k,name)}
await click('mode-1');await click('mode-2');
await nav(2);await hit('主动脉');await has('主动脉');console.log('HU',await values());
for(let [i,a,b] of [[0,-160,240],[1,-1350,150],[2,-500,1300]]){await click('window-'+i);await has(a+' 至 '+b)}
await sweep('wl');await sweep('ww');
await nav(3);await click('turn');
for(let i of [0,1,2]){await click('plane-'+i);await p.waitForTimeout(450);
 const v=await p.evaluate(i=>{let s=__K.root.getObjectByName(['axial','coronal','sagittal'][i]),at=(x,y)=>__K.project(s.localToWorld(s.position.clone().set(x,y,0))),c=at(0,0);return [at(1,0).x-c.x,at(0,1).y-c.y]},i);
 assert.ok(v[0]>0&&v[1]<0,v.toString());await sweep()}
await nav(4);await sweep();await change('main',106);await hit('主动脉');assert.equal((await state('s4')).n,'主动脉');await click('mask');await click('mask');
await nav(5);await sweep();await click('play');await p.waitForTimeout(380);await click('play');
for(let [a,b,n] of [[2,76,1],[91,129,2],[130,150,1],[151,190,0]]){
const results=await p.evaluate(([a,b])=>{let l=document.querySelector('[data-k=main]'),out=[];for(let k=a;k<=b;k++){l.value=k;l.dispatchEvent(new Event('input',{bubbles:true}));__K.refresh();out.push(parseInt(document.querySelectorAll('#panel .kv b')[1].innerText))}return out},[a,b]);assert.ok(results.every(x=>x===n),a+'-'+b+JSON.stringify(results));console.log(a,b,n)}
await nav(6);
for(let [i,n] of ['肝','脾','食管','主动脉','上腔静脉','肺动脉','气管','右肾'].entries()){
await hit(n,true);await hit(n,true);assert.ok(await p.locator('#panel .tip.no').isVisible(),'hint: '+n);
await hit(n);assert.ok((await state('s6')).done[i],n);console.log('hit',n);
if(i<7)await click('next')}
assert.equal((await state('s6')).done.length,8);
const before=await state('s6');
await click('quiz');
for(let answer of ["右边","CT 值大于 240 的","肺窗","主动脉弓以下","左心房","窗太宽，肝里的差别被压得太小"]){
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