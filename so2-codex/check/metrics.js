await wait(1800)
const result=await ev(async()=>{
 const gl=document.querySelector('#gl').getContext('webgl2')
 let triangles=0,draws=0
 for (const key of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
  const f=gl[key].bind(gl)
  gl[key]=(...a)=>{
   if(a[0]===gl.TRIANGLES)triangles+=a[key.includes('Elements')?1:2]*(key.endsWith('Instanced')?a.at(-1):1)/3
   draws++
   return f(...a)
  }
 }
 const frame=()=>new Promise(r=>requestAnimationFrame(r)),out=[]
 for(let i=0;i<12;i++){
  APP.seek(i,1e6);if(i<11)APP.setX(i===3?.5:1)
  for(let n=0;n<8;n++)await frame()
  let t=await frame(),max=0,ms=[],calls=0
  for(let n=0;n<20;n++){
   triangles=draws=0;const end=await frame()
   ms.push(end-t);t=end;max=Math.max(max,triangles);calls=Math.max(calls,draws)
  }
  ms.sort((a,b)=>a-b)
  out.push({step:i+1,max,calls,p50:+ms[10].toFixed(1),p95:+ms[18].toFixed(1)})
 }
 return out
})
console.table(result)
fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify(result,null,2))
console.log('HTTP resources',await ev(()=>performance.getEntriesByType('resource').filter(e=>/^http/.test(e.name)).length))

