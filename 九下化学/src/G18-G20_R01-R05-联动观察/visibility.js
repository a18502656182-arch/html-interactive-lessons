(()=>{
// Only the embedded lesson uses these two local names.
const queue=new Map()
let serial=0, nativeId=null, shift=0, stoppedAt=document.hidden?performance.now():null
function arm(){
 if(stoppedAt!==null||document.hidden||nativeId!==null||!queue.size)return
 nativeId=window.requestAnimationFrame(t=>{
   nativeId=null
   if(document.hidden||stoppedAt!==null)return
   const frameIds=Array.from(queue.keys())
   for(const key of frameIds){
     const fn=queue.get(key)
     if(!fn)continue
     queue.delete(key)
     try{fn(t-shift)}catch(err){setTimeout(()=>{throw err})}
   }
   arm()
 })
}
function requestAnimationFrame(fn){
 const key=++serial
 queue.set(key,fn)
 arm()
 return key
}
function cancelAnimationFrame(key){
 queue.delete(key)
 if(!queue.size&&nativeId!==null){window.cancelAnimationFrame(nativeId);nativeId=null}
}
function suspend(){
 if(stoppedAt===null)stoppedAt=performance.now()
 if(nativeId!==null)window.cancelAnimationFrame(nativeId)
 nativeId=null
}
function resume(){
 if(document.hidden)return
 if(stoppedAt!==null){shift+=performance.now()-stoppedAt;stoppedAt=null}
 arm()
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
window.addEventListener('pagehide',suspend)
window.addEventListener('pageshow',resume)
/*BEGIN_LESSON*/
;
