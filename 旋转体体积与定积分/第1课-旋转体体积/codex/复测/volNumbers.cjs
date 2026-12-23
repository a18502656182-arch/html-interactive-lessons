const path=require('path'),pw=require(path.resolve('检查/node_modules/playwright')),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const url=pathToFileURL(path.resolve('第1课-旋转体体积/codex/旋转体体积-codex.html')).href;
(async()=>{
 const br=await pw.chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
 try{

 const p=await br.newPage({viewport:{width:1366,height:768},offline:true,reducedMotion:'reduce'});
 p.on('pageerror',e=>{throw e});p.on('console',c=>{if(c.type()==='log')console.log(c.text())});
 await p.goto(url);await p.waitForFunction(()=>window.__K?.ready);
 await p.evaluate(()=>{
 const k=window.__K;
 const find=id=>document.querySelector('[data-k="'+id+'"]');
 const tap=id=>find(id).click();
 const range=(id,x)=>{let input=find(id);input.value=x;input.dispatchEvent(new Event('input',{bubbles:true}));k.refresh()};
 const read=()=>[...document.querySelectorAll('#panel .kv b')].map(o=>o.innerText.trim());
 function expect(label,want,i=0){
 const actual=read()[i];console.log(label+'  '+actual);
 if(actual!==want)throw Error('expected '+want+' got '+actual);
 }
 for(let [id,x,y] of [['sqrt','8π ≈ 25.133','128π/5 ≈ 80.425'],['sin','π²/2 ≈ 4.935','2π² ≈ 19.739'],['leaf','8π/3 ≈ 8.378','64π/15 ≈ 13.404'],['ring',null,'6π² ≈ 59.218']]){
 tap('area-'+id);
 if(x){tap('axis-x');range('angle',360);expect(id+' x',x,2)}
 else if(!find('axis-x').disabled)throw Error('axis-x');
 tap('axis-y');range('angle',360);expect(id+' y',y,2);
 if(id==='leaf')tap('axis-x');
 }
 tap('p-disc');tap('shape-sqrt');tap('sample-r');
 for(let [n,v] of [[4,'31.416'],[8,'28.274'],[20,'26.389'],[50,'25.635'],[100,'25.384']]){
 range('n',n);expect('disc '+n,v);expect('true','25.133',1);
 tap('sample-m');expect('mid','25.133');tap('sample-l');if(+read()[0]>=25.133)throw Error('left');tap('sample-r')
 }
 tap('shape-sin');expect('sin','4.935',1);
 tap('p-wash');tap('wrong');
 for(let i=0;i<4;i++){
 tap('axis-'+i);expect('wash '+i,i%2?'16π/3 ≈ 16.755':'8π/3 ≈ 8.378');
 if(!document.querySelector('#panel').innerText.includes('8π/15 ≈ 1.676'))throw Error('incorrect comparison');
 }
 tap('p-shell');
 for(let [n,v] of [[4,'20.256'],[8,'19.867'],[20,'19.760'],[50,'19.742'] /* 文档 19.743，独立复算 19.74245614579234 */]){
 range('count',n);expect('shell '+n,v);expect('true','19.739',1)
 }
 range('count',12);
 for(let [name,v] of [['sin','19.739'],['sqrt','80.425'],['ring','59.218']]){
 tap('shell-'+name);expect('shell '+name,v,1);
 let id,max=0,last=-1;
 for(let x=0;x<=100;x++){
 range('unroll',x);
 const mesh=k.root.getObjectByName('selected-shell'),g=mesh.geometry,po=g.attributes.position;
 id??=g.uuid;if(id!==g.uuid||Math.abs(mesh.userData.open-x/100)>1e-8)throw Error('mesh');
 let len=0,prev,first;
 for(let j=0;j<=144;j++){
 const a=mesh.position.clone().fromBufferAttribute(po,j*16),b=a.clone().fromBufferAttribute(po,j*16+1);
 const mid=a.lerp(b,.5);if(prev)len+=mid.distanceTo(prev);else first=mid;
 prev=mid;
 }
 const span=prev.distanceTo(first);
 if(span<last-1e-5)throw Error('non-monotonic');last=span;
 max=Math.max(max,Math.abs(len/(2*Math.PI*mesh.userData.radius)-1));
 }
 console.log(name+' mesh max relative error '+(100*max)+'%');if(max>.00008)throw Error('arc');
 }
 });
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
