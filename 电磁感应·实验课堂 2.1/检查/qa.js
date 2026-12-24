const assert=require('assert');
let file=path.resolve('../电磁感应 2.1.html'),st=fs.readFileSync(file,'utf8').replace('if(state)K.go(\'lab\'+state.idx);',`window.qa={read:()=>({i:idx,t:get().t,u:S.u,total,tab,run,clockStart,now:performance.now(),r:get(),meters:sceneObj.meters.map(m=>[m.key,m.range,-m.needle.rotation.z])}),go:i=>K.go('lab'+i),seek,adjust,manual:handMove,calc};if(state)K.go('lab'+state.idx);`);
fs.writeFileSync('仪器检查.html',st);await p.goto(pathToFileURL(path.resolve('仪器检查.html')).href);await ready();
let ans=[],maxes=[],keys=['0','1','2','3','4','5'];
const read=()=>p.evaluate(()=>qa.read()),go=i=>p.evaluate(i=>qa.go(i),i),set=(k,x)=>loc(k).evaluate((n,x)=>{n.value=x;n.dispatchEvent(new Event('input'))},x);
for(let i=0;i<6;i++){
await go(i);await click('guess1');await click('predict');
let peaks=await p.evaluate(()=>{let {i,r,meters}=qa.read(),u=r.u,out=meters.map(([key,range],j)=>{let max=0,where;for(let n=0;n<=10000;n++){let val=Math.abs(qa.calc(i,n/10000,r.p,r.o,r.z)[key]);if(val>max){max=val;where=n/10000}}
qa.seek(where);let measured=Math.abs(qa.read().meters[j][2])*100;return {key,range,measured,max,where}});qa.seek(u);return out},null);
maxes.push(peaks);
if(i===4){for(let hz of [.5,4]){await set('param',hz);await set('time',0);let result=await p.evaluate(async()=>{let btn=document.querySelector('[data-k=run]');btn.click();let frames=0,last=0,turns=0;function sample(){if(!qa.read().run)return;frames++;let {u}=qa.read();turns+=(u-last+1)%1;last=u;requestAnimationFrame(sample)}sample();await new Promise(resolve=>setTimeout(resolve,3000));btn.click();let {clockStart,now,total,u}=qa.read();return {wall:now-clockStart,total,u,frames,turns:turns+(u-last+1)%1}});console.log(hz,result);fs.appendFileSync('clock.jsonl',JSON.stringify({hz,...result})+'\n')}await set('param',1);await set('time',.16)}
if(i===3){await click('switch');let {r}=await read();assert(r.work==0&&r.heat==0);await click('switch')}
if(i===5){await set('time',0);await click('run');await p.waitForFunction(()=>!qa.read().run,null,{timeout:8000});console.log('落底',await read());await set('time',.06)}
await click('skip');await click('board');let steps=[];
for(let j=0;j<4;j++){let obj=await p.evaluate(()=>({t:qa.read().t,clock:document.querySelector('.frozen .time').innerText,eq:document.querySelector('.lawEq').innerText,rows:[...document.querySelectorAll('.chalkLine')].map(a=>a.innerText.replace(/\n/g,' '))}));if(j){assert.deepEqual(obj.rows.slice(0,-1),steps[j-1].rows);assert.equal(obj.t,steps[0].t)}steps.push(obj);if(j<3)await click('reveal')}
ans.push(steps);fs.writeFileSync('board.json',JSON.stringify(ans,null,2));console.log(i,steps.map(s=>s.t),peaks)}
fs.writeFileSync('meters.json',JSON.stringify(maxes,null,2));fs.unlinkSync('仪器检查.html')
