function explore(){
 let o=seascape(15.937,9.126,2.174,.31,.306,v===2);coastline(o)
 let slope=dial('坡度',0,21,v===1?0:14,'°'),sun=v===2?.374:1,ev=t=>sun*ease(t,0,.817)*26
 extra.onDial=()=>{
   if(v!==2)v=slope()===0?1:0
   $$('#options button').forEach((button,index)=>{
     button.classList.toggle('on',index===v)
     if(index===2)button.textContent=v===2&&!slope()?'阴天平盖':'阴天斜盖'
   })
 }
 extra.option=()=>v===2&&!slope()?'阴天平盖':current().opts[v]
 let captured=t=>sun*ease(t,.221,.997)*26*.92*clamp(slope()/12)
 let topY=x=>2.939+(2.34-x)*Math.tan(slope()*pi/180)
 let pier=group(o)
 for(let i=-8;i<=8;i++){box(pier,oak,.92*i,.134,0,.907,.237,7.89,.017);for(let z of [-3.42,3.42])cy(pier,iron,.92*i,.253,z,.046,.044)}
 for(let j of [-1,1]){for(let i=-3;i<=3;i++){cy(pier,oak,i*2.43,.117,j*3.841,.141,1.151);hoop(pier,steel,i*2.43,.611,j*3.841,.144,.038)}}
 rail(pier,-.777,.276,-3.26,12.11,13)
 let s=group(pier,-1.12,0,0);plate(s,0,0,7.237,4.89,graphite,.259)
 box(s,black,0,.678,0,6.983,.301,4.383,.083)
 for(let d of [-1,1]){box(s,navy,0,1.03,d*2.185,6.969,.471,.137)
 box(s,navy,d*3.416,1.03,0,.175,.496,4.377)}
 let brine=box(s,mat(0x176c80,.14,.287,{roughnessMap:rough}),0,.91,0,6.656,.279,4.199)
 act(t=>brine.position.y=.948-.139*ev(t)/26)
 let frame=group(o,2.34,2.939,0)
 let sheet=box(frame,glassMat(.213,0xa2d7df),-3.588,0,0,7.476,.061,4.498)
 for(let z of [-2.17,2.17]){
 box(frame,teal,-3.579,.038,z,7.397,.116,.139,.019)
 for(let j=0;j<10;j++)screw(frame,-j*.773,.102,z,.037)
 let wall=new T.PlaneGeometry(6.924,1,1,1),pos=wall.attributes.position
 let surf=mesh(o,wall,glassMat(.125),0,0,z);surf.frustumCulled=false
 act(t=>{let left=2.34-6.924;pos.setXYZ(0,left,topY(left),0);pos.setXYZ(1,2.34,topY(2.34),0);pos.setXYZ(2,left,1.247,0);pos.setXYZ(3,2.34,1.247,0);pos.needsUpdate=true;wall.computeVertexNormals()})
 for(let x of [-4.584,2.34]){let pole=cy(o,steel,x,1,z,.073,1);act(t=>{pole.scale.y=topY(x)-1.118;pole.position.y=1.118+pole.scale.y/2});cy(o,brass,x,1.162,z,.122,.267)}}
 for(let x of [-4.584,2.34]){let pane=box(o,glassMat(.128),x,1,0,.038,1,4.347)
 act(t=>{pane.scale.y=topY(x)-1.194;pane.position.y=1.194+pane.scale.y/2})}
 act(t=>{frame.rotation.z=-slope()*pi/180;frame.scale.x=1/cos(slope()*pi/180)})
 let cap=box(frame,teal,-7.03,.058,0,.174,.169,4.506,.033)
 let wheel=valve(frame,-6.681,0,2.336,.476,t=>slope()/21,orange)
 guided(sheet,'坡度',slope,'°',3);guided(wheel,'坡度',slope,'°',3)
 let drops=seedMesh(o,117,glassMat(.735,0x8decff),ballG);drops.b.renderOrder=17
 act(t=>drops.update(i=>{let q=(i*.616+t*1.824)%1,z=1.963*sin(2*i),x=-4.25+5.472*((i*.37)%1)
 let drains=(i*.618034)%1 < .92*clamp(slope()/12)
 if(drains)x+=(2.361-x)*q*q
 let y=topY(x)-.062
 if(!drains)y=lerp(y,1.01,ease(q,.693,1))
 let r=(.041+.057*q)*ease(t,.134,.284)*(i>sun*117?0:1)
 return [x,y,z,r,r*.937,r]}))
 let vap=seedMesh(o,218,mat(0xb9efff,.119,.374,{opacity:.309,transparent:true,depthWrite:false}),ballG)
 act(t=>vap.update(i=>{let x=-4.219+6.113*(i*.771%1),q=(i*.617+t*2.43)%1;return[x+.081*sin(q*6),1.07+q*(topY(x)-1.19),1.912*cos(i*4.283),i<sun*218?.036*sin(q*pi):0]}))
 let gutter=group(o,2.355,2.724,0)
 box(gutter,teal,0,0,0,.534,.105,4.419);for(let d of [-1,1])box(gutter,teal,d*.24,.091,0,.084,.237,4.39)
 pipe(o,chrome,[[2.346,2.721,.057],[3.186,2.711,.057],[4.421,2.617,.057],[4.421,2.347,.057]],.118)
 let cup=vial(o,4.421,.291,.047,1.176,1.941,'plain')
 waterFill(cup,1.111,1.536,t=>captured(t)/24,0x52bcdb,.554)
 let drip=seedMesh(cup,5,glassMat(.747),ballG)
 act(t=>drip.update(i=>[0,2.014-(1.851-captured(t)/24*1.536)*((t*7+i/5)%1),0,t>.228&&t<.992&&slope()>0?.056:0]))
 panel(o,-1.152,.838,2.265,'黑色吸热盘',teal,2.616)
 displayAt(o,4.353,.514,1.32,2.414,.472,t=>'收集 '+grams(captured(t)))
 let solar=group(o,-6.49,.276,-1.233);cy(solar,steel,0,1.612,0,.081,3.262)
 let disk0=group(solar,0,3.394,0);cy(disk0,orange,0,0,0,.794,.124,'z');cy(disk0,v===2?iron:glow(0xf99708,.616),0,0,.136,.674,.189,'z')
 for(let j=0;j<12;j++){let ray=group(disk0);ray.rotation.z=j*TAU/12;cy(ray,orange,0,1.006,0,.065,.296)}
 panel(solar,0,2.021,.091,v===2?'弱光':'日照',navy,1.573)
 let village=group(o,-.54,0,-8.51);box(village,soil,0,-.119,0,15,.676,3.873,.16)
 for(let i=0;i<4;i++)building(village,i*3.664-5.327,.222,0,2.877,.948+.401*rand(),1.624,ivory,i%2?teal:brick)
 turbine(o,-9,-.016,-9).scale.setScalar(.762)
 select(disk0,'日照','切换光照与盖板条件。');select(cup,'收集杯','比较不同装置。');runPart(gutter,'集水槽',.117,0,1.685,59,-43);runPart(s,'蒸发',1.1,-.998,1.387,-51,-39)
 focus('汇流',[1.963,2.556,.461],.434,.371,.26)
 extra.diagram=t=>[ev(t),captured(t),slope()];extra.rows=t=>[['蒸出水',grams(ev(t))],['收集水',grams(captured(t))],['回滴或滞留',grams(ev(t)-captured(t))],['未收集总量',grams(100-captured(t))]]
 extra.note=t=>'示例海水共 100 g。淡蓝点标出不可见的水蒸气路径。'+(slope()===0?'盖板水平，凝露落回盘中。':'盖板倾斜，部分凝露沿斜面进入集水槽。')
}
