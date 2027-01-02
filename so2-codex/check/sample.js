await wait(1900)
await ev(()=>APP.seek(1,0))
for(const v of (process.env.SAMPLES||'3:0,3:1').split(',')){
 const [n,x]=v.split(':').map(Number)
 await ev(([n,x])=>{APP.seek(n-1,x<0?-x-1:1e6); if(x>=0&&n!==12)APP.setX(x)},[n,x])
 await ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 await shot('s'+v.replace(':','-'),230)
 console.log('截取',v,await ev(()=>[APP.place,ST.set,APP.beat]))
}
