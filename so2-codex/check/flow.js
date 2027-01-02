await wait(1600)
await ev(()=>{APP.seek(1,0);APP.seek(0,0)})
await p.locator('#au').click()
const shown=new Set()
for(let i=0;i<108;i++){
 const [n,t,playing]=await ev(()=>{APP.warp(2.55);return [APP.ch,APP.total(),APP.playing]})
 if(!shown.has(n)){console.log('连播',n+1,t.toFixed(1));shown.add(n)}
 if(!playing)break
 await wait(46)
}
if(shown.size!==12||await ev(()=>APP.ch!==11||APP.playing))throw Error('未完整连播')
for(const n of [1,6,8,9,0]){
 await ev(n=>{APP.seek(n,1e6);APP.setX(.68);APP.view.tx=1.03;APP.view.ty=.59;APP.view.tz=.86},n)
 await shot('angle'+n,740)
 await ev(()=>{APP.view.tx=APP.view.ty=0;APP.view.tz=1})
 await wait(640)
}
await ev(()=>{APP.seek(2,1e6);APP.setX(.3);document.querySelector('#pp').click()})
await wait(300)
const before=await ev(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});return [ST.time,ST.o2,APP.playing]})
await wait(440)
const after=await ev(()=>{delete document.hidden;return [ST.time,ST.o2,APP.playing]})
await wait(470)
const visible=await ev(()=>[ST.time,ST.o2,APP.playing])
console.log('模拟 document.hidden',before,after,visible)
if(before[0]!==after[0]||visible[0]<=after[0]||before[1]!==after[1]||visible[2]!==after[2]) throw Error('前后台异常')

