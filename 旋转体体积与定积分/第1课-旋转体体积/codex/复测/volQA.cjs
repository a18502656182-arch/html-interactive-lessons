const path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const url=pathToFileURL(path.resolve('第1课-旋转体体积/codex/旋转体体积-codex.html')).href;
(async()=>{
 const br=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 try{
 for (const mobile of [false,true]) {
 if (process.argv.includes('phone')&&!mobile||process.argv.includes('pc')&&mobile)continue;
 const viewport=mobile?{width:390,height:844}:{width:1366,height:768};
 const p=await br.newPage({viewport,offline:true,hasTouch:mobile,isMobile:mobile,reducedMotion:process.argv.includes('motion')?'no-preference':'reduce'});
 p.setDefaultTimeout(4800);
 const err=[];p.on('pageerror',e=>{console.log('error',e);err.push(e.message)});
 const cdp=await p.context().newCDPSession(p);
 const ready=async()=>{await p.waitForFunction(()=>window.__K?.ready);await p.waitForTimeout(300)};
 await p.goto(url);await ready();console.log(viewport);
 const loc=id=>p.locator('[data-k="'+id+'"]'), click=async id=>{await (mobile?loc(id).tap():loc(id).click());if(process.argv.includes('motion'))await p.waitForTimeout(1040)};
 const kv=()=>p.locator('#panel .kv b').allInnerTexts();
 const read=id=>p.evaluate(id=>window.__K.store.get(id),id);
 const drag=async(a,b)=>{
 const send=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:1}]:[]});
 if(mobile)await send('touchStart',a);else{await p.mouse.move(a.x,a.y);await p.mouse.down()}
 for(let j=1;j<=3;j++){
 const q={x:a.x+(b.x-a.x)*j/3,y:a.y+(b.y-a.y)*j/3};
 if(mobile)await send('touchMove',q);else await p.mouse.move(q.x,q.y);
 }
 if(mobile)await send('touchEnd');else await p.mouse.up();
 await p.waitForTimeout(90);
 };
 const knob=async(i,t)=>{
 const [a,b]=await p.evaluate(([i,t])=>{
 const k=window.__K,water=i<0,o=k.root.getObjectByName(water?'water-handle':'radius-'+i);
 const theta=water?-.96:.095,r=water?.4*t+.03:t+.32;
 const v=o.position.clone().set(r*Math.cos(theta),water?t:i*2.5,-r*Math.sin(theta));
 const rect=document.querySelector('#gl').getBoundingClientRect();
 return [o.getWorldPosition(v.clone()),o.parent.localToWorld(v)].map(v=>{let {x,y}=k.project(v);return{x:x+rect.left,y:y+rect.top}});
 },[i,t]);await drag(a,b);
 };
 try{
 if(!process.argv.includes('skip')){
 await click('sweep');console.log('spin',await kv());
 await click('p-disc');
 const hit=await p.evaluate(()=>{const k=window.__K;let o;k.root.traverse(t=>{if(t.userData.i===0&&t.userData.R)o=t});const r=document.querySelector('#gl').getBoundingClientRect(),v=k.project(o.localToWorld(o.position.clone().set(0,.25,0)));return{x:v.x+r.left,y:v.y+r.top}});
 await (mobile?p.touchscreen.tap(hit.x,hit.y):p.mouse.click(hit.x,hit.y));assert.equal((await read('disc')).i,0);
 const diagram=p.locator('#panel canvas').first();await diagram.scrollIntoViewIfNeeded();let d=await diagram.boundingBox();
 await drag({x:d.x+d.width*.29,y:d.y+d.height*.5},{x:d.x+d.width*.81,y:d.y+d.height*.5});
 console.log('chart',await read('disc'));assert.ok((await read('disc')).i>=5);
 if(!mobile){
 const i=(await read('disc')).i;await loc('n').focus();
 for(let key of ['ArrowUp','ArrowDown']){await p.keyboard.press(key);assert.equal((await read('disc')).i,i+(key==='ArrowUp'?1:0))}
 for(let [key,val] of [['ArrowRight','wash'],['ArrowLeft','disc'],['PageDown','wash'],['PageUp','disc']]){await p.keyboard.press(key);assert.equal(await p.evaluate(()=>window.__K.page),val)}
 }
 await click('p-wash');await click('axis-1');console.log('axis',await kv());
 await click('p-shell');await diagram.scrollIntoViewIfNeeded();d=await diagram.boundingBox();await drag({x:d.x+d.width*.25,y:d.y+d.height*.5},{x:d.x+d.width*.72,y:d.y+d.height*.5});assert.ok((await read('shell')).i>7);await click('extract');let u=await loc('unroll').boundingBox();await drag({x:u.x+9,y:u.y+u.height/2},{x:u.x+u.width-4,y:u.y+u.height/2});
 console.log('unroll',await read('shell'));assert.ok((await read('shell')).open>.94);
 await click('p-method');
 for(let [j,a] of [0,2,1,1,2].entries()){
 await click('answer-'+((a+1)%3));assert.ok(await p.locator('#panel .tip.no').isVisible());
 if(j<4)assert.ok(await loc('qstep-'+(j+1)).isDisabled());
 await click('answer-'+a);assert.ok(await p.locator('#panel .tip.ok').isVisible());
 let got=await kv();console.log('method',j+1,got);assert.equal(got[0],['25.133','19.739','8.378','16.755','80.425'][j]);
 if(j<4)await click('next-problem');
 }
 await click('compare-shell');assert.equal((await kv())[0],'80.425');await click('compare-washer');assert.equal((await kv())[0],'80.425');
 }
 await click('p-cup');
 for(let [j,targets] of [[2.82,2.82,2.82,2.82,2.82],[2.3,3.1,3.6,3.05,2.6]].entries()){
 for(let [i,t] of targets.entries())await knob(i,t);
 await p.waitForTimeout(790);
 console.log('level',j+1,await kv(),(await read('cup')).r[j]);
 assert.ok(await loc('cup-next').isEnabled());assert.match(await p.locator('#panel').innerText(),/已通过/);
 await click('cup-next');
 }
 assert.ok(await loc('fraction-eighth').isVisible());await click('fraction-eighth');
 console.log('cone',await kv());assert.deepEqual((await kv()).map(parseFloat),[167.55,20.94,12.5]);
 await knob(-1,7.94);console.log('water',await kv(),(await read('cup')).h);
 assert.ok(await loc('cup-next').isEnabled());await click('cup-next');await click('cup-close');
 await click('quiz');
 for(let a of [1,1,1,2,1,3]){await click('q'+a);assert.match(await loc('q'+a).getAttribute('class'),/ok/);assert.ok(await p.locator('#ov .tip').isVisible());await click('qnext')}
 console.log('quiz',await p.locator('#ov .q').innerText());await click('qclose');
 await p.reload();await ready();
 assert.equal(await read('quiz'),6);assert.ok((await read('cup')).done.every(Boolean));assert.equal(await p.evaluate(()=>window.__K.page),'cup');
 if(!process.argv.includes('skip')){assert.ok((await read('method')).ok.every(Boolean));await click('p-method');assert.equal((await kv())[0],'80.425');await click('p-shell');assert.equal(await loc('unroll').inputValue(),'100')}
 assert.deepEqual(err,[]);console.log('reload OK');
 }catch(e){console.log(await p.locator('body').innerText().then(s=>s.slice(-540)));throw e}
 await p.close();
 }
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
