const fs=require('fs'),path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
try{
for(let mobile of [false,true]){
if(process.argv[2]==='phone'&&!mobile||process.argv[2]==='desktop'&&mobile)continue;
const viewport=mobile?{width:390,height:844}:{width:1366,height:768},p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:true,reducedMotion:'reduce'});
p.setDefaultTimeout(12000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log(e.message)});
const cdp=await p.context().newCDPSession(p);
await p.goto(pathToFileURL(path.resolve("五课/2-二维联合分布/codex/二维联合分布-codex.html")).href);const ready=()=>p.waitForFunction(()=>window.__K?.ready);await ready();await p.evaluate(()=>__K.setQ(4));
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
for(let n of [100,1000,10000,40000]){await click('batch');assert.equal(+(await values())[0],n)}await click('hist');await click('reset');
await nav(2);await sweep();await change('main',1);
for(let [i,a,b] of [[0,'0.4661','0.2500'],[1,'0.5139','0.3524'],[2,'0.5608','0.1024']]){await click('rho-'+i);console.log(await values());await has(a,b)}
await click('center-1');await nav(3);await click('wall-1');await click('rho-2');await click('wall-2');
await nav(4);await sweep();await change('main',1);await has('0.2420','0.6','0.8');await change('main',-1.5);await has('0.1295','-0.9','0.8');await click('norm');await has('1.0000');
await nav(5);await sweep();await change('main',0);await has('独立');await click('mode-1');await sweep();
for(let [x,h] of [[0,2],[1.2,1.6],[1.6,1.2]]){await change('main',x);await has('±'+h);console.log(await values())}await click('prod');
await nav(6);await sweep();for(let x of [.8,-.5,.3]){
await change('main',0);await click('check');assert.ok(await p.locator('#panel .tip.no').isVisible());await change('main',x);await click('check');await has('正确');await click('next')}
for(let i of [0,1]){await click('ans-3');assert.ok(await p.locator('#panel .tip.no').isVisible());await click('ans-'+i);assert.ok(await p.locator('#panel .tip.ok').isVisible());if(!i)await click('next')}
assert.deepEqual((await state('s6')).done,[true,true,true]);
const before=await state('s6');
await click('quiz');
for(let answer of ["(X, Y) 落在这个区域的概率","一般不能，除非知道它们独立等额外条件","对 y 积分","让切面的面积变成 1","不相关，但不独立","0.6"]){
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