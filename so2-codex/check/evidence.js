await wait(2000)
await ev(()=>APP.seek(1,0))
const scenes=(process.env.STEPS||undefined)?.split(',').map(Number)||Array.from({length:12},(_,i)=>i+1)
for (const n of scenes){
 for (const [tag,x] of [['a',0],['b',.5],['c',1]]){
  await ev(([n,x])=>{APP.seek(n-1,n===12?x*7.4:x===0?.01:1e6);if(n!==12&&x)APP.setX(x)},[n,x])
  await wait(550)
  const fname=String(n).padStart(2,'0')+tag+'.jpg'
  await p.screenshot({path:path.join(out,fname),type:'jpeg',quality:94})
  console.log(fname,await ev(()=>[APP.place,APP.beat,APP.total().toFixed(2)]))
 }
}

