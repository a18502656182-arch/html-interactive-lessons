// Each node keeps its parent. A new experiment after undo never overwrites the older one.
export function historyUI({read,load,hold,describe}){
 const $=s=>document.querySelector(s),key='J05-ore-v2',copy=structuredClone
 let items=[],at=0,redo=[],timer=0,playing=false,saved,partial=false,local=true
 const entry=(name,parent)=>({name,parent,snapshot:copy(read()),frames:[]})
 items=[entry('课堂起点',-1)]
 try{
  let d=JSON.parse(localStorage.getItem(key))
  if(d?.items?.[d.at]){items=d.items;at=d.at;redo=d.redo||[];load(copy(items[at].snapshot),false)}
 }catch{local=false}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({items,at,redo}));local=true}catch{local=false}
 }
 function btn(name,call,disabled=false){
  let b=document.createElement('button');b.textContent=name;b.onclick=call;b.disabled=disabled;return b
 }
 const panel=$('aside'),list=$('#list'),ops=$('#ops')
 const replay=document.createElement('button')
 replay.id='replaying';replay.hidden=true;document.body.append(replay)
 function render(){
  $('#privacy').textContent=local?'记录仅保存在本机浏览器。点任一步可继续操作，原来的路径会保留。':'本机存储不可用或已满，最新操作只保留到关闭页面。'
  ops.replaceChildren(btn('撤销',undo,at===0),btn('重做',forward,!redo.length),btn('从头重放',start,items.length<2),btn('清空',clear))
  list.replaceChildren()
  items.forEach(({name,parent},i)=>{
   let b=btn((i&&parent!==i-1?'↳ 从第 '+(parent+1)+' 步另起　':'')+(i+1)+'　'+name,()=>{goto(i);panel.hidden=true})
   b.classList.toggle('on',i===at);list.append(b)
  })
  list.children[at]?.scrollIntoView({block:'nearest'})
 }
 function record(label,frames=[]){
  if(playing)return
  let it=entry(describe()+' · '+label,at)
  // Only changing values in a continuous gesture need intermediate frames.
  for(let i=0;i<frames.length;i++){
   let {id,lessons}=frames[i],{yaw,pitch,p,cut,weight,grade,purity,t,dx,dy}=lessons[id]
   it.frames.push([yaw,pitch,p,cut,weight,grade,purity,t,dx,dy])
  }
  if(!frames.length){
   const {id,lessons}=it.snapshot,prior=items[at].snapshot.lessons[id],v=lessons[id]
   if((prior.play||prior.spin)&&items[at].snapshot.id===id&&v.v===prior.v&&(prior.reverse?v.p<=prior.p:v.t>=prior.t&&v.p>=prior.p)&&Math.abs(v.t-prior.t)+Math.abs(v.p-prior.p)+Math.abs(v.yaw-prior.yaw)>.012){
    for(let j=0;j<21;j++){
     const mix=k=>prior[k]+(v[k]-prior[k])*j/21
     it.frames.push([mix('yaw'),v.pitch,mix('p'),v.cut,v.weight,v.grade,v.purity,mix('t'),v.dx,v.dy])
    }
   }
  }
  items.push(it);at=items.length-1;redo=[];persist()
  if(!panel.hidden)render()
 }
 function goto(i,keep=false){
  if(playing)stop()
  if(!keep)redo=[]
  at=i;load(copy(items[at].snapshot),false);persist();render()
 }
 function undo(){if(at){redo.push(at);goto(items[at].parent,true)}}
 function forward(){if(redo.length)goto(redo.pop(),true)}
 function clear(){
  if(!confirm('清空本机的操作记录？当前画面将作为新起点。'))return
  saved=null;back.hidden=true;items=[entry('新的起点',-1)];at=0;redo=[];persist();render()
 }
 function start(){
  saved={state:copy(read()),at,redo};panel.hidden=true;playing=true;hold(true);replay.hidden=false;step(0,0)
 }
 function step(i,j){
  if(!playing)return
  if(document.hidden){timer=setTimeout(()=>step(i,j),180);return}
  if(i===items.length){stop();return}
  const it=items[i],f=it.frames,frame=copy(it.snapshot)
  replay.textContent='Ⅱ  停在这里　'+(i+1)+' / '+items.length+'　'+it.name
  at=i;partial=j<f.length
  if(partial){
   const v=frame.lessons[frame.id]
   ;[v.yaw,v.pitch,v.p,v.cut,v.weight,v.grade,v.purity,v.t,v.dx,v.dy]=f[j]
  }
  load(frame,!partial&&j===0)
  timer=setTimeout(()=>partial?step(i,j+Math.max(1,Math.ceil(f.length/32))):step(i+1,0),partial?42:1200)
 }
 function stop(){
  if(!playing)return
  clearTimeout(timer);playing=false;replay.hidden=true;redo=[];hold(false)
  if(partial)at=items[at].parent
  partial=false;persist()
 }
 function restore(){
  if(!saved)return
  stop();at=saved.at;redo=saved.redo;load(saved.state,false);saved=null;persist();render()
 }
 let back=btn('返回重放前',restore);back.id='restore';panel.insertBefore(back,list)
 replay.onclick=stop
 $('#history').onclick=()=>{stop();panel.hidden=!panel.hidden;back.hidden=!saved;if(!panel.hidden)render()}
 $('#close').onclick=()=>panel.hidden=true
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){panel.hidden=true;stop();$('#toolbox').hidden=true}
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key)){e.preventDefault();stop();e.key==='z'&&!e.shiftKey?undo():forward()}
 })
 for(let event of ['pointerdown','wheel','keydown'])document.addEventListener(event,e=>{if(playing&&e.target!==replay)stop()},true)
 return {record,get count(){return items.length},get playing(){return playing}}
}
