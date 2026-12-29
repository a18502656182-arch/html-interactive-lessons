function model(){[b21indicator,b21bubbles,b21pressure,b21chain,b21conduct][k]()}
// Rubber ring clamps are open in front, so the sight line through the glass remains free.
function b21hold(g,x,y,z,r,back){
 let support=group(g,x,y,z)
 rod(support,chrome,[0,0,-r-.12],[0,0,back-z],.069)
 cy(support,teal,0,0,back-z,.154,.341)
 nut(support,.045,0,back-z,.082,brass,'x')
 for(let j of [-1,1]){
 let pts=range(16,i=>[j*(r+.048)*sin(i*.127),0,-(r+.048)*cos(i*.127)])
 tube(support,steel,pts,.052)
 tube(support,navy,pts.slice(9),.069)
 ball(support,brass,...pts.at(-1),.071)
 }
 return support
}
function b21stand(g,x,z,h){
 let post=group(g,x,0,z)
 cy(post,chrome,0,.27+h*.5,0,.074,h)
 cy(post,teal,0,.394,0,.245,.253)
 cy(post,brass,0,.546,0,.144,.152)
 cy(post,navy,0,.26+h,0,.104,.105)
 return post
}
function b21fog(g,n,colour,r,bottom,height,amount,enter=.05){
 let seeds=range(n,()=>[rand(),rand(),rand(),rand(),rand()])
 let fleck=seedMesh(g,n,mat(colour,.035,.65,{bumpMap:rough,bumpScale:.009}),new T.IcosahedronGeometry(1,1))
 act(t=>{let u=amount(t)
 fleck.update(i=>{
 let [f,a,b,s,q]=seeds[i],st=ease(u,q*.61,.42+q*.58),l=sin(i*2+3*u)
 let angle=a*TAU+u*3.7,d=sqrt(f)*r*st,h=height*(.09+b*.83)
 let size=(.033+.066*s)*st
 return [enter*(1-st)+d*cos(angle),bottom+lerp(height*.31,h,st)+.054*l,d*sin(angle),size*1.32,size*.74,size,i+u,a,s]})})
 return fleck.b
}
function b21chain(){
 const o=setScene(3,11.06,7.74,3.36,-.128,.158),x1=-3.17,x2=.22,x3=3.55
 const wet=v===1,closed=v===2
 const f=t=>closed?0:ease(t,.062,.319)
 const gas=t=>(wet?.22:1)*ease(f(t)*t,.128,.482)
 const past=t=>!closed&&!wet?ease(t,.615,.861):0
 const liquid=t=>closed?0:wet?.132*ease(t,.237,.771):ease(t,.251,.63)
 const arrived=t=>liquid(t)>.991
 const precip=t=>arrived(t)?ease(t,.612,.899):0
 const diff=t=>gas(t)-.68*past(t)
 extra.duration=9.8
 let back=-1.112
 plate(o,0,-.063,10.09,3.094,teal)
 // Round-bottom reaction vessel. The gas conduit ends above the reagents.
 let pot=group(o,x1,1.874,0)
 let r=1.376
 const shell=lathe(pot,glassMat(.114,0xe8fbff,.677),0,0,0,[...range(43,j=>{let a=j*(pi-.41)/42;return [sin(a)*r,-cos(a)*r]}),[.524,1.376],[.524,2.327],[.595,2.377],[.526,2.402],[.473,2.395]])
 shell.renderOrder=11
 hoop(pot,glassMat(.53),0,2.371,0,.55,.048).renderOrder=12
 cy(pot,rubber,0,2.377,0,.477,.481,'y',.556);cy(pot,navy,0,2.576,0,.618,.154)
 hoop(pot,brass,0,2.611,0,.614,.02)
 for(let i=0;i<2;i++){
  hoop(o,i?navy:steel,x1,.375+i*.105,0,.765-i*.165,.126)
 }
 b21stand(o,x1,back,3.74);b21hold(o,x1,3.81,0,.553,back)
 let level=group(pot,0,-1.334,0)
 let bottom=lathe(level,glassMat(.587,0x7ac9ed,.32),0,0,0,[...range(22,i=>{let a=i*.048;return [1.32*sin(a),1.32*(1-cos(a))]}),[1.11,.629],[0,.611]])
 bottom.renderOrder=7
 hoop(level,glassMat(.7),0,.627,0,1.105,.016).renderOrder=8
 act(t=>{let u=f(t);level.visible=u>.002;level.scale.set(sqrt(u),u,sqrt(u))})
 let supply=group(o,x1-.214,0,0)
 const feed=lathe(supply,glassMat(.255),0,0,0,[[.051,1.936],[.091,2.109],[.091,5.21],[.176,5.41],[.531,5.687],[.612,6.016],[.578,6.265],[.456,6.46],[.167,6.671],[.171,6.95],[.235,6.977],[.174,7.012]])
 feed.renderOrder=12
 hoop(supply,glassMat(.646),0,6.99,0,.201,.033)
 // Reinforce the seal around the two independent feed-throughs, never across the vent.
 cy(supply,brass,0,4.539,0,.146,.092)
 let load=lathe(supply,glassMat(.611,0x6ab8d4,.3),0,5.342,0,[[.063,0],[.169,.081],[.491,.354],[.551,.688],[.514,.93],[0,.93]])
 load.renderOrder=6
 act(t=>{let h=1-f(t);load.visible=h>.002;load.scale.set(sqrt(h),h,sqrt(h))})
 let gate=group(supply,0,5.108,.194)
 cy(supply,ivory,0,5.108,0,.206,.633,'z');cy(gate,brass,0,0,.197,.181,.206,'z')
 box(gate,red,0,0,.356,1.339,.199,.143,.059)
 for(let e of [-1,1])box(gate,wine,.566*e,0,.356,.189,.304,.201,.049)
 cy(gate,chrome,0,0,.442,.088,.045,'z')
 act(t=>gate.rotation.z=-pi*.5*(closed?0:ease(t,.014,.097)))
 const drip=stream(supply,[[0,5.069,0],[0,2.048,0],[.013,1.125,0],[.027,.716,0]],f,glassMat(.53,0x9cdbff),.052)
 act(t=>{drip.visible=!closed&&t>.071&&t<.317})
 const tag1=panel(o,x1,.487,1.515,'①  CO₂',navy,2.51)
 const tubeBottom=.49,tubeH=3.77
 let jars=[x2,x3].map((x,i)=>{
 let jar=vial(o,x,tubeBottom,0,.824,tubeH,'tube')
 let stopper=cy(jar,rubber,0,3.71,0,.733,.39,'y',.814)
 cy(jar,navy,0,3.881,0,.898,.132);hoop(jar,brass,0,3.913,0,.879,.021)
 b21stand(o,x,back,3.329)
 b21hold(o,x,3.268,0,.809,back)
 const stuff=fluid(jar,.764,1.894,i?0x138df2:0xb7dcef,i?.73:.326,.053,true)
 act(t=>{stuff.a.scale.y=1+(i?-1:1)*(.277*past(t)+(i?.034*liquid(t):0))
 if(!i){stuff.m.color.set(0xb7dcef).lerp(col(0x4da1ef),precip(t));stuff.m.opacity=.326+.194*precip(t)}})
 let foot=group(o,x,.31,0)
 cy(foot,steel,0,.023,0,.493,.093);hoop(foot,rubber,0,.141,0,.451,.106)
 panel(o,x,.484,1.515,i?'③  CuSO₄':'②  NaOH',navy,2.616)
 return jar
 })
 const gasPipe=[[x1+.193,3.802,0],[x1+.193,4.758,0],[x1+.273,4.938,0],[x1+.469,4.994,0],[x2-.573,4.994,0],[x2-.303,4.967,0],[x2-.209,4.732,0],[x2-.209,3.746,0]]
 const liquidPipe=[[x3-.194,1.394,0],[x3-.194,4.767,0],[x3-.308,4.965,0],[x3-.547,4.994,0],[x2+.622,4.994,0],[x2+.322,4.94,0],[x2+.239,4.739,0],[x2+.239,1.465,0]]
 const vent=[[x3+.233,3.76,0],[x3+.233,4.796,0],[x3+.293,4.935,0],[x3+.491,4.995,0],[4.931,4.995,0]]
 for(const pts of [gasPipe,liquidPipe,vent]){
  let line=tube(o,glassMat(.328,0xcdedf8,.744),pts,.114,108);line.renderOrder=14
 }
 for(let x of [x1+.193,x1-.214,x2-.209,x2+.239,x3-.194,x3+.233])cy(o,steel,x,4.469,0,.139,.104)
 let blue=mat(0x027be2,.124,.233,{emissive:0x005dc7,emissiveIntensity:.276})
 let path=new T.CatmullRomCurve3(liquidPipe.map(a=>V(...a)))
 const column=tube(o,blue,liquidPipe,.076,240)
 let drops=seedMesh(o,9,paint(0x9adfff),ballG)
 const meniscus=ball(o,blue,0,0,0,.089)
 act(t=>{let u=.089+.911*liquid(t)
  column.geometry.setDrawRange(0,Math.ceil(240*u)*60)
  meniscus.position.copy(path.getPointAt(u))
  drops.b.visible=!closed&&t>.269&&t<.782
  drops.update(i=>[...path.getPointAt(u*((i/9+1.91*t)%1)).toArray(),.083])
 })
 b21fog(jars[0],231,0x146fd9,.673,.518,1.816,precip,.238)
 b21fog(jars[0],63,0x67caff,.48,.679,1.12,precip,.238)
 const indicator=group(o,-1.351,0,.711)
 cy(indicator,steel,0,.758,0,.057,1.03);cy(indicator,brass,0,.336,0,.174,.092)
 const disp=displayAt(indicator,0,1.114,0,1.778,.443,t=>diff(t)<.01?'等压':past(t)>.889?'压差缩小':'内压降低')
 let tint=group(o,1.934,0,.68)
 cy(tint,chrome,0,.709,0,.069,.841)
 displayAt(tint,0,1.074,0,1.733,.441,t=>liquid(t)>.99?'③ → ②':liquid(t)>.01?'沿管上升':'液柱')
 runPart(jars[0],'看②管',1.61,.08,.5,-58,-75)
 select(gate,'活塞 K','点按在开阀与未开启两种条件之间切换，拖动看进程。',()=>setOption(closed?0:2))
 select(supply,'滴液漏斗','切换氢氧化钠溶液和水对照。',()=>setOption(wet?0:1))
 select(pot,'① 球瓶','换成等体积水，比较观察时间内的压差。',()=>setOption(wet?0:1))
 select(jars[1],'③ 硫酸铜','拖看蓝色液柱的前端。',start)
 select(column,'蓝色液柱','拖动回放液柱进入②的过程。',start)
 focus('②管出口',[x2+.115,1.851,.041],.396,.294,.225)
 extra.diagram=t=>[f(t),diff(t),liquid(t),precip(t),past(t),gas(t)]
 extra.rows=t=>[['滴入①',!f(t)?'未滴入':wet?'水':'NaOH 溶液'],['内压',diff(t)>.001?'低于大气压':'与外界相同'],['蓝液',arrived(t)?'③ → ②':liquid(t)>.005?'沿管上升':'未上升'],['蓝色沉淀',precip(t)>.002?'在②中':'未见']]
 extra.note=t=>closed?'K 未开，压强不变。点红色活塞切到开阀组。':wet?'水也吸收部分 CO₂。本组的压差不足以让蓝液越过高点，结果受管高和观察时间影响。':t<.279?'点漏斗换水作对照。留意②、③之间的导管，两端都在液面以下。':t<.63?'①吸收 CO₂，①②相通且压强降低。大气压把③中蓝液压入长管。':'CuSO₄ + 2NaOH = Cu(OH)₂↓ + Na₂SO₄。蓝色沉淀在②中形成。'
 extra.micro=t=>{
 let u=precip(t),particles=[]
 for(let i=0;i<2;i++){
 let row=1.19-2.39*i
 particles.push(['Na',-3.41,row,.12,.89,.12+.19*t],['Na',-2.03,row-.07,.49,.91,.13])
 particles.push(['OH',lerp(-.716,.43,u),lerp(row+.54,row+.63,u),.42,.81,.017,.86],['OH',lerp(-.716,.44,u),lerp(row-.57,row-.54,u),-.12,.81,.026,2.41])
 // Stable particle slots across the arrival of CuSO₄ in the second tube.
 particles.push(['Cu',lerp(3.19,.647,u),row,-.21,arrived(t)?1.12:0,.051],['S4',3.542,row-.676,.396,arrived(t)?.799:0,.019,t])
 }
 return {title:'②管内的粒子',wet:true,keys:['Na','Cu','OH','S4'],particles,text:u>.05?'Cu²⁺ 与 OH⁻ 按 1∶2 聚集，Na⁺、SO₄²⁻ 留在液中。':arrived(t)?'蓝液刚到达，Cu²⁺ 与 OH⁻ 开始接触。':'蓝液到达前，②中有 Na⁺ 和 OH⁻。'}
 }
}
