// 进度 p 是 0~1 的无量纲数。给定同一进度和条件，所有视图取同一个物理状态。
function stateAt(t){
 const time=2*t, speed=[.4,.6,0][v], x=time*speed
 return {time,speed,x,world:-3.6+6*x}
}
function model(){
 const o=setScene(4,11.1,5.7,1.42,-.13,.32)
 const rail=plate(o,0,0,10.34,2.76,navy)
 box(rail,al,0,.39,0,10.13,.23,2.53,.053)
 for(let side of [-1,1]){
   box(rail,chrome,0,.55,side*.61,9.94,.09,.17,.024)
   box(rail,teal,side*4.83,.75,0,.25,.51,1.95,.055)
   box(rail,rubber,side*4.66,.84,0,.09,.22,1.47,.022)
 }
 // 正面白尺和指针采用相同的米制比例
 box(rail,milk,0,.405,1.325,8.01,.59,.08,.019)
 for(let i=0;i<=60;i++){
   let x=-3.6+.12*i,h=i%5===0?.234:.108
   box(rail,i%5?iron:navy,x,.68-h/2,1.37,.018,h,.019)
   if(i%5===0)card(rail,x,.301,1.372,.54,.279,(i/50).toFixed(1),'#f3eee0','#0d3443',.8)
 }
 card(rail,4.37,.406,1.36,.56,.38,'m','#123944','#fff',.76)
 select(rail,'轨道','点轨道切换速度，保持同一时刻。')
 const car=group(o,0,.915,0),wheels=[]
 box(car,teal,0,.224,0,1.893,.436,1.16,.086)
 box(car,brass,0,.49,0,1.72,.112,1.06,.04)
 box(car,teal,0,.663,0,1.25,.265,.92,.05)
 for(let s of [-1,1]){
   cy(car,steel,s*.57,0,0,.078,1.51,'z')
   for(let e of [-1,1]){
     let w=group(car,s*.57,0,e*.61);wheels.push(w)
     cy(w,rubber,0,0,0,.32,.185,'z')
     cy(w,chrome,0,0,e*.092,.23,.036,'z')
     cy(w,brass,0,0,e*.118,.094,.03,'z')
     cy(w,navy,0,.154,e*.113,.044,.018,'z')
   }
 }
 box(car,steel,0,.31,.993,.097,.076,.89,.014)
 box(car,red,0,.104,1.426,.086,.468,.064,.011)
 cy(car,red,0,-.202,1.426,.003,.162,'y',.092,24)
 card(car,0,.666,.464,1.04,.23,'→  +x','#06655e','#ffffff',.82)
 runPart(car,'小车',.61,0,0,-85,-28)
 const timer=group(o,0,0,-1.1)
 for(let s of [-1,1])cy(timer,steel,1.53*s,1.68,0,.043,2.36)
 box(timer,navy,0,2.65,0,3.66,.91,.23,.09)
 displayAt(timer,0,2.65,.142,3.41,.69,t=>{let m=stateAt(t);return m.time.toFixed(2)+' s    '+m.x.toFixed(2)+' m'})
 for(let i=0;i<=4;i++){
   const m=stateAt(i/4),f=group(o,m.world,.505,-.953)
   cy(f,brass,0,.311,0,.023,.616)
   cy(f,orange,0,.681,0,.099,.054,'z')
   act(t=>{f.visible=t>=i/4&&(v!==2||i===0)})
 }
 act(t=>{const m=stateAt(t);car.position.x=m.world;wheels.forEach(w=>w.rotation.z=-6*m.x/.32)})
 extra.close='指针与刻度'
 extra.near=()=>[stateAt(p).world,.84,1.29,.32,.00,.067]
 extra.diagram=t=>{const m=stateAt(t);return [m.time,m.x,m.speed]}
 extra.rows=t=>{const {time,x,speed}=stateAt(t);return [['模型时间',time.toFixed(2)+' s'],['位置 x',x.toFixed(2)+' m'],['速度 v',speed.toFixed(1)+' m/s']]}
 extra.note=t=>v===2?'静止时各次标记重合，位置保持为零。':('每 0.5 s 标记一次，相邻标记相距 '+(stateAt(t).speed*.5).toFixed(2)+' m。')
}
