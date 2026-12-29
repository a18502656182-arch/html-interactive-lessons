// 从同一状态导出所有动画，不从上一帧累积物理量。
const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export function coordinateDrag(link,id,{axis='y',scale=1.96,field='p',min=0,max=1,release,click}={}){
 const dispatch=(action,val)=>action(field==='p'?'seek':'value',val)
 link(id,{axis,click,move({dx,dy,start,action}){
  dispatch(action,limit(start[field]+scale*(axis==='x'?dx:dy),min,max))
 },end({cancel,start,action,info}){
  if(cancel)return dispatch(action,start[field])
  release?.(info.obj,start,action)
 }})
}
// path 是同一物质沿装置的空间路径。模型移动和镜头跟随共用轨迹。
export function conveyor({animate,observe},name,path,carriers,time=s=>s.p){
 const point=(s,i)=>path.getPointAt(limit(time(s,i)))
 animate.push(s=>carriers.forEach((obj,i)=>obj.position.copy(point(s,i))))
 observe(name,()=>carriers.map(o=>o.position.toArray()))
 return s=>carriers[0].parent.localToWorld(point(s,0))
}
export function separate({animate,observe},name,layers,deltas,amount=s=>s.value){
 const rest=layers.map(o=>o.position.clone())
 animate.push(s=>layers.forEach((o,i)=>o.position.copy(rest[i]).addScaledVector(deltas[i],amount(s))))
 observe(name,()=>layers.map(o=>o.position.toArray()))
}
export function materialFront({animate,observe},name,mesh,uniform,progress=s=>s.p){
 if(!mesh.material.uniforms?.[uniform])throw Error('材料着色器缺少变量 '+uniform)
 const u=mesh.material.uniforms[uniform]
 animate.push(s=>u.value=limit(progress(s)))
 observe(name,()=>u.value)
}
// 量值映射到立柱高度，底端保持不动。若表示体积应改用立方根缩放。
export function measure({animate,observe},name,obj,value,maximum){
 const bottom=obj.position.y-obj.scale.y/2,height=obj.scale.y
 animate.push(s=>{const n=value(s);if(!(n>=0&&n<=maximum))throw Error('数值越界 '+name)
  obj.scale.y=height*n/maximum;obj.position.y=bottom+obj.scale.y/2
 })
 observe(name,()=>obj.scale.y*maximum/height)
}
// 可在 microDraw 中返回首个粒子作为默认追踪对象。
export function transfer({ball,p},records){
 const drawn=records.map(({id,element,from,to,start=0,end=1})=>{
  const t=limit((p-start)/(end-start)),u=t*t*(3-2*t)
  return ball(id,element,...from.map((q,j)=>q+(to[j]-q)*u))
 })
 return drawn[0]
}
