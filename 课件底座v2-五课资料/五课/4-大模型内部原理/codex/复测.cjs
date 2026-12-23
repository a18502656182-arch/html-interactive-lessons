const fs=require('fs'),path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('assert/strict'),{pathToFileURL}=require('url');
(async()=>{
const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
try{
for(let mobile of [false,true]){
if(process.argv[2]==='phone'&&!mobile||process.argv[2]==='desktop'&&mobile)continue;
const viewport=mobile?{width:390,height:844}:{width:1366,height:768},p=await b.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:true,reducedMotion:'reduce'});
p.setDefaultTimeout(12000);const err=[];p.on('pageerror',e=>{err.push(e.message);console.log(e.message)});
const cdp=await p.context().newCDPSession(p);
await p.goto(pathToFileURL(path.resolve("五课/4-大模型内部原理/codex/大模型内部原理-codex.html")).href);const ready=()=>p.waitForFunction(()=>window.__K?.ready);await ready();await p.evaluate(()=>__K.setQ(4));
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
await click('step');await click('step');await has('112','156960');await loc('sentence').fill('小猫不饿，它想');await click('sentenceGo');await click('step');await click('step');await has('小猫');
await nav(2);
for(let [j,vals] of [['小熊 0.51 松鼠 0.49 小马 0.49 兔子 0.48 猴子 0.48'],['英国 0.72 德国 0.69 中国 0.66 意大利 0.64 日本 0.62'],['牛奶 0.87 茶 0.84 出来 0.38'],['帽子 0.51 本子 0.46 气球 0.45 杯子 0.43']].entries()){await click('quick-'+j);await has(...vals)}
await has('49','51','松果 → 莫斯科','蜂蜜 → 手里');await loc('compare').selectOption('法国');
await nav(3);await sweep();for(let [k,v] of [['dog','小明 · #6 0.98'],['panda','小红 · #1 0.98'],['who','小明 · #11 1.00'],['ming','小明 · #11 1.00'],['hong','小明 · #6 0.98'],['patch','鱼']]){await click(k);await has(v);console.log(k,await values())}
await nav(4);
for(let [i,a] of [['吃100%','竹子28%','竹子92%','骨头100%'],['是100%','黄色21%','黄色38%','蓝色100%'],['一杯100%','，15%','水48%','水52%'],['想100%','想60%','睡觉97%','睡觉100%'],['想100%','吃37%','吃100%','吃100%']].entries()){await click('ex-'+i);await has(...a.map((v,j)=>'第'+j+'层'+v))}
await click('next');await click('prev');
await nav(5);await sweep();await has('水35.9%','牛奶26.6%','茶22.4%','15.1%');await change('main',.5);await has('水68.8%','牛奶20.8%','茶10.4%');await change('main',1);await has('水51.5%','牛奶28.3%','茶20.0%');await click('draw');await click('hundred');assert.equal((await state('s5')).counts.reduce((a,b)=>a+b,0),100);
await nav(6);await has('伦敦70.2%');await click('one');await click('moon');await has('绿色35.5%');await click('all');
await click('gran');
for(let [j,s] of ['小红养了熊猫，小明养了小狗，小红的宠物爱吃','小猫不饿，它想','奶奶的首都是'].entries()){
 await click('level-'+j);await click('judge');await has('再试试');await loc('edit').fill(s);await click('judge');await has('通过')
}
for(let [x,w] of [['小红','伦敦'],['海边','开罗'],['睡觉','伦敦']]){await loc('edit').fill(x+'的首都是');await click('judge');await has(w);console.log(x,await values())}
assert.deepEqual((await state('s6')).done,[true,true,true]);
const before=await state('s6');
await click('quiz');
for(let answer of ["词表里每个词的概率","训练时它们常出现在相似的位置，向量被练得相近","决定从前面每个词那里取多少信息","冷门的词更容易被选中","它按句子的样子接了一个像样的词，并不知道真假","把前面所有词（在长度上限以内）重新看一遍再猜"]){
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