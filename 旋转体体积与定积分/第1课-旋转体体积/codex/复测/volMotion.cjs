const path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const url=pathToFileURL(path.resolve('第1课-旋转体体积/codex/旋转体体积-codex.html')).href;
(async()=>{
 const br=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 try{

 const p=await br.newPage({viewport:{width:844,height:530},offline:true,reducedMotion:'no-preference'});
 const err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(url);await p.waitForFunction(()=>window.__K?.ready);
 const click=async id=>p.locator('[data-k="'+id+'"]').click();
 await click('p-shell');
 await p.evaluate(()=>{
 const k=window.__K;
 window.framesSeen=[];
 function record(){let q=k.root.getObjectByName('selected-shell');if(q)framesSeen.push([q.uuid,q.userData.open]);if(k.page==='shell')requestAnimationFrame(record)}
 record();
 });
 for(const dest of [1,0]){
 await p.evaluate(()=>framesSeen.length=0);
 await click('flat');
 await p.waitForFunction(dest=>framesSeen.length>1&&framesSeen.at(-1)[1]===dest,dest,{timeout:20000});
 let result=await p.evaluate(()=>({ids:new Set(framesSeen.map(a=>a[0])).size,values:[...new Set(framesSeen.map(a=>a[1]))]}));
 assert.equal(result.ids,1);assert.ok(result.values.length>8);
 assert.ok(result.values.slice(1).every((v,i)=>dest?v>result.values[i]:v<result.values[i]));
 console.log('motion',dest,result.values.length,result.values.slice(0,4),result.values.at(-1));
 }
 await click('p-spin');await click('sweep');
 await p.waitForFunction(()=>document.querySelector('[data-k=angle]').value==='360'&&document.querySelector('#panel').innerText.includes('59.218'));
 assert.deepEqual(err,[]);console.log('spin 360 OK');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
