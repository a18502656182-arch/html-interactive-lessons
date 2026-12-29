function b21indicator(){
 let o=setScene(1,9.32,7.91,3.227,-.143,.194),a=group(o),h=3.95
 let u=t=>v===2?0:ease(t,.213,.779),q=t=>v===2?0:ease(t,.067,.233)
 let color=v===0?0x9752b4:0xdef3fb
 plate(a,0,0,8.144,2.826,teal)
 box(a,oak,0,.484,0,7.976,.331,2.377,.055)
 for(let d of [-1,1]){
 let x=d*3.729
 box(a,oak,x,1.896,0,.339,3.054,1.873,.066)
 box(a,brass,x,3.272,0,.418,.113,1.914,.032)
 for(let y of [.795,3.126])nut(a,x,y,.931,.086,brass,'z')
 cy(a,chrome,0,2.817,d*.89,.064,7.759,'x')
 }
 let tint=[v===0?0x2539f0:0xfe1a72,v===0?0x2539f0:0xfe1a72,color]
 let colname=v===0?'蓝色':'红色',cname=t=>u(t)<.028?'无色':colname,blank=t=>u(t)<.028||v!==0?'无色':'紫色'
 for(let i=0;i<3;i++){
 let x=(i-1)*2.397
 let jar=vial(a,x,.625,0,.826,h,'tube')
 hoop(a,brass,x,2.819,0,.881,.048);hoop(a,navy,x,.749,0,.581,.091)
 for(let side of [-1,1])cy(a,brass,x+side*.867,2.817,0,.051,1.805,'z')
 let fill=fluid(jar,.782,2.142,0xc4e7f3,.32,.037,true)
 let pip=pipette(o,x,4.929,0)
 let dropper=cy(pip,glassMat(.613,color),0,.952,0,.065,.91)
 let drop=ball(pip,glassMat(.769,color),0,0,0,.076)
 let plume=seedMesh(jar,42,mat(tint[i],.035,.366,{transparent:true,opacity:.191,depthWrite:false}),ballG)
 plume.b.renderOrder=7
 act(t=>{
 let r=u(t),f=q(t)
 pip.position.y=4.958+.355*(1-ease(t,0,.088)+ease(t,.402,.739));pip.visible=v!==2
 drop.visible=f>0&&f<1;drop.position.y=-2.219*f;drop.scale.set(.086,.143-.063*f,.086)
 dropper.scale.y=1-.342*r
 for(let m of [fill.m,fill.top.material,fill.rim.material]){
  m.color.set(0xcdeaf5).lerp(col(tint[i]),r);m.opacity=.267+r*(v===1&&i===2?.005:.438)
 }
 plume.update(j=>{let b=j/42,q=clamp(r*1.64-b*.77),l=q*12+j*3.71
 let radius=sin(q*pi)*(.083+.066*(j%4))*(v===1&&i===2?0:1)*(1-ease(r,.64,.968))
 return [.43*q*cos(l),2.094-1.621*q,.411*q*sin(l),radius,radius*1.446,radius]})
 })
 panel(a,x,.52,1.282,['NaOH 溶液','澄清石灰水','蒸馏水'][i],i===2?navy:teal,2.236)
 if(i===1)runPart(jar,'滴加指示剂',1.541,.043,.656,61,-79)
 else select(jar,i?'水对照':'碱液','比较同种指示剂在不同溶液中的颜色。',start)
 select(pip,'滴管','切换指示剂种类。')
 }
 focus('颜色对照',[.012,1.868,0],.503,.019,.085)
 extra.diagram=t=>[u(t),q(t),cname(t),blank(t)]
 extra.rows=t=>[['NaOH',cname(t)],['石灰水',cname(t)],['蒸馏水',blank(t)],['滴加',opt()]]
 extra.note=t=>v===2?'三管溶液起初都无色。仅凭外观能分出哪管是水吗？':u(t)<.128?'每管用单独滴管。先留水管作参照，比较同种指示剂的颜色。':v===0?'紫色石蕊遇这两种碱液变蓝，水管仍为紫色。':'无色酚酞在两种碱液中变红。遇水无色，遇酸也可能无色。'
}
function b21bubbles(){
 let o=setScene(2,10.81,6.72,2.725,.122,.262),isGas=v!==2,water=v===1
 let g=t=>isGas?ease(t,.066,.758):0
 let fog=t=>water?0:ease(g(t),.051,.811)
 let source=group(o,0,0,-1.235)
 pedestal(source,0,0,1.146,'气源')
 lathe(source,teal,0,.273,0,[[0,0],[.719,0],[.921,.179],[.921,3.029],[.863,3.228],[.684,3.406],[.299,3.563],[.244,3.81],[0,3.81]])
 for(let y of [.572,.701,3.066,3.168])hoop(source,steel,0,y,0,.922,.029)
 curved(source,.928,2.029,.768,1.762,(g,W,H)=>{g.fillStyle='#fffce5';g.fillRect(0,0,W,H);g.textAlign='center';g.fillStyle='#12353b';g.font='bold 271px Arial';g.fillText('CO₂',512,H*.75)})
 cy(source,brass,0,4.326,0,.205,.752);cy(source,brass,0,4.602,0,.114,1.17,'x')
 let wheel=valve(source,0,4.174,.54,.329,t=>ease(g(t),0,.16)-ease(g(t),.817,.987),red)
 let gauge=group(source,0,5.018,0)
 cy(gauge,steel,0,0,0,.454,.263,'z');cy(gauge,ivory,0,0,.137,.389,.028,'z')
 for(let i=-6;i<=6;i++){let ang=i*.356;box(gauge,navy,sin(ang)*.324,cos(ang)*.324,.163,.018,.068,.014).rotation.z=-ang}
 let pointer=box(gauge,wine,0,0,.174,.039,.531,.027);act(t=>pointer.rotation.z=1.932-2.772*(ease(g(t),0,.067)-ease(g(t),.912,.999)))
 for(let j of [-1,1]){
  let x=j*3.133,a=pedestal(o,x,0,1.853,j<0?(water?'等量水':'澄清石灰水'):'NaOH 溶液',j<0)
  let glass=vial(a,0,.329,0,1.57,3.383,'plain'),fill=fluid(glass,1.509,2.518,0xbbe3f1,.306)
  let line=[[j*.481,4.592,-1.235],[j*1.442,4.591,-1.238],[x-j*.36,4.368,-.382],[x,4.169,-.216],[x,.926,-.216]]
  let conduit=tube(o,glassMat(.421),line,.097,92);conduit.renderOrder=14
  cy(o,navy,j*.711,4.594,-1.236,.156,.284,'x')
  let bubbles=seedMesh(glass,39,glassMat(.518,0xf1f8ff),ballG)
  bubbles.b.renderOrder=9
  let seeds=range(39,i=>[rand(),rand(),rand()])
  act(t=>bubbles.update(i=>{let [b,r,q]=seeds[i],u=(g(t)*3+b)%1,st=ease(g(t),0,.174)*(1-ease(g(t),.828,.994))
   let rad=st*(.031+.123*r)*(.763+.61*u)
   return [.62*u*sin(i+9*u),.563+2.039*u,-.216+u*.582*cos(i*7+6*u),rad,rad*.93,rad]}))
  if(j<0){
    act(t=>{fill.m.color.set(0xbbe3f1).lerp(col(0xfffdee),fog(t));fill.m.opacity=.306+.521*fog(t);fill.top.material.opacity=.26+.454*fog(t)})
    let white=mat(0xfffefa,.008,.681,{transparent:true,opacity:0,depthWrite:false,emissive:0xfffcef,emissiveIntensity:.323})
    let milkFill=cy(glass,white,0,1.374,0,1.478,2.476)
    milkFill.renderOrder=6
    act(t=>white.opacity=.983*fog(t))
    let flakes=b21fog(glass,396,0xfef7ee,1.432,.253,2.34,fog,0)
    flakes.material.emissive.set(0xfafaff);flakes.material.emissiveIntensity=.437
    runPart(glass,'左杯',1.436,0,.581,-58,-63)
  }else select(glass,'NaOH 溶液','看没有明显浑浊的一杯，切换水对照。',()=>setOption(water?0:1))
 }
 select(wheel,'气阀','点按开、关气源，拖动看通气过程。',()=>setOption(isGas?2:0))
 select(source,'二氧化碳','切换等量水与石灰水。',()=>setOption(water?0:1))
 focus('气液界面',[-3.099,1.86,-.122],.468,.329,.187)
 extra.diagram=t=>[g(t),fog(t)]
 extra.rows=t=>[['左杯',water?'水': '石灰水'],['左杯现象',fog(t)>.025?'白色浑浊':'澄清'],['NaOH 杯','澄清'],['通入 CO₂',g(t)===0?'未通入':g(t)<1?'进行中':'少量']]
 extra.note=t=>!isGas?'关闭气阀，两杯均澄清。与相同进度的通气组比较。':water?'溶于水的 CO₂ 也看不出明显浑浊。仅凭透明程度难以判断右杯是否反应。':g(t)<.24?'两杯都通入少量 CO₂。气泡来自气源，先找白色浑浊发生的位置。':'Ca(OH)₂ + CO₂ = CaCO₃↓ + H₂O。右杯生成的 Na₂CO₃ 可溶，继续找其他证据。'
 extra.micro=t=>{
 let particles=[],q=ease(g(t),.031,.486)
 for(let j of [-1,1]){
  let x=2.13*j,skip=j<0&&water,h=skip?0:q
  let gasSpecies=[h<.57?'G':'C3',x,lerp(1.157,.085,h),-.224,.941*ease(g(t),0,.018),.076,.16]
  if(skip){for(let i=-1;i<2;i++)particles.push(['W',x+i*1.034,-1.034,.458,.697,.197,i]);particles.push(gasSpecies);continue}
  particles.push([h<.57?'OH':'W',x-.875,lerp(-.245,1.461,h),.511,.857,.21,.648])
  particles.push(['OH',x+.786,-.128,.34,h<.57?.788:0,.21,2.362],gasSpecies)
  if(j<0)particles.push(['Ca',x+.197,-1.52+.774*h,.281,1.041,.131])
  else for(let n of [-1,1])particles.push(['Na',x+n*1.009,-1.496+.231*sin(t*6+n),.021,.914,.197])
 }
 return {title:'左杯与右杯',keys:['G','OH','Ca','Na','C3','W'],wet:true,particles,text:water?'左侧仅示意水中的部分分子。右侧为碱液。':q<.57?'左有 Ca²⁺，右有 Na⁺。两杯都有 OH⁻。':'左侧 Ca²⁺ 与 CO₃²⁻ 聚集。右侧离子仍分散。'}
 }
}
function b21pressure(){
 let o=setScene(0,10.59,7.066,2.743,-.084,.181),speed=dial('接触程度',25,100,100,'%',5)
 extra.inherit=true
 let m=t=>ease(t,.098,.752)*speed()/100,wet=t=>.216*m(t),left=t=>(v===0?1:v===1?.216:.012)*m(t)
 let desc=u=>u<.027?'变化很小':u<.327?'略鼓起':'明显鼓起'
 for(let j of [-1,1]){
 let u=j<0?left:wet,base=group(o,j*2.453,0,0)
 let plate0=plate(base,0,0,4.187,3.875,navy)
 box(base,ivory,0,.55,0,4.019,.513,3.707,.153)
 cy(base,teal,0,.866,0,1.771,.116)
 let body=group(base,0,.939,0)
 let glass=lathe(body,glassMat(.115,0xe1f8ff,.596),0,0,0,[[0,0],[1.331,0],[1.545,.093],[1.622,.295],[1.622,3.089],[1.565,3.318],[1.329,3.487],[.64,3.915],[.557,4.122],[.557,4.532],[.644,4.589],[.546,4.656]])
 glass.renderOrder=11
 for(let y of [.195,.249,3.075,3.145])hoop(body,glassMat(.489),0,y,0,1.596,.031).renderOrder=12
 let fill=fluid(body,1.573,.727,0x7abedb,.413,.114)
 let disk=cy(body,milk,0,.213,0,.085,1.258,'x')
 act(t=>{disk.rotation.order='YXZ';disk.rotation.y=51*m(t);fill.top.rotation.z=.018*sin(12*pi*t)*sin(pi*m(t))})
 let elastic=new T.MeshPhysicalMaterial({color:0xe84b31,roughness:.285,clearcoat:.727,metalness:.121,side:T.DoubleSide})
 let latex=lathe(body,elastic,0,4.625,0,[[.602,-.261],[.62,-.067],[.585,.024],[.451,.024],[.446,-.029],[.382,-.356],[.222,-.584],[.175,-.859],[.184,-1.16]])
 hoop(body,wine,0,4.341,0,.594,.073)
 let geo=new T.LatheGeometry(range(49,i=>new T.Vector2(.217*sin(i*pi/48),-i*.033)),70)
 let bag=mesh(body,geo,elastic,0,3.623,0)
 const pos=geo.attributes.position
 act(t=>{let f=u(t)
 for(let i=0;i<pos.count;i++){
 let h=i%49/48,a=TAU*floor(i/49)/70
 let rad=(.186*(1-h)+(.146+f*1.008)*pow(sin(h*pi),.619))*(1+.185*(1-f)*cos(5*a-3*h))
 pos.setXYZ(i,rad*sin(a)+.071*sin(4*h)*(1-f),-h*(1.205+1.284*f),rad*cos(a)*(.596+.404*f))
 }pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()})
 curved(body,1.638,.661,.389,1.847,(q,w,h)=>{q.fillStyle='#123641';q.fillRect(0,0,w,h);q.fillStyle='#fffbea';q.textAlign='center';q.font='bold '+h*.692+'px Microsoft YaHei';q.fillText(j>0||v===1?'等量水':'NaOH 溶液',512,h*.77)})
 panel(base,-.811,.529,1.867,j<0&&v===2?'空气':'CO₂',navy,1.384)
 let knob=group(base,.796,.534,1.967)
 cy(knob,teal,0,0,0,.281,.226,'z');box(knob,milk,0,.135,.118,.054,.194,.028)
 act(t=>knob.rotation.z=2.711-4.613*speed()/100)
 for(let i=-5;i<=5;i++)box(base,navy,.796+.339*sin(.419*i),.531+.298*cos(.419*i),1.862,.022,.068,.038).rotation.z=-.419*i
 guided(knob,'接触程度',speed,'%',25)
 if(j<0)runPart(body,'左瓶气球',2.544,0,.606,-81,-44)
 else select(body,'水对照','右边始终用水和 CO₂。点按切换左瓶条件。')
 }
 focus('气球口',[0,4.589,0],.624,.065,.308)
 extra.diagram=t=>[left(t),wet(t),m(t),desc(left(t)),desc(wet(t))]
 extra.rows=t=>[['左瓶',opt()],['右瓶','水 + CO₂'],['左侧气球',desc(left(t))],['右侧气球',desc(wet(t))]]
 extra.note=t=>v===1?'两瓶都改用等量水，变化接近。水也能溶解 CO₂，并与其发生反应。':v===2?'左侧换空气，短时内气球几乎不变。两瓶气体不同，不能用它单独比较两种液体。':t<.234?'两瓶起始条件相同，内气球的开口与外界相通。观察两个瓶内气球的变化。':'相同条件下，碱液组鼓起得更明显。这支持 CO₂ 与 NaOH 发生了反应。'
}
function b21conduct(){
 let o=setScene(1,11.077,6.367,2.162,.178,.347),on=t=>t>=.232&&t<.883,lit=t=>v!==2&&on(t),angle=t=>.568*(1-ease(t,.032,.232)+ease(t,.883,.991))
 let source=group(o,-3.282,0,-.86)
 plate(source,0,0,3.284,2.816,teal)
 box(source,ivory,0,1.701,0,3.071,2.858,2.671,.219)
 box(source,navy,0,1.748,1.327,2.91,2.612,.075,.1)
 displayAt(source,0,2.494,1.439,2.35,.586,t=>on(t)?'检测中':'待测')
 for(let j=-6;j<=6;j++)box(source,graphite,j*.186,3.137,0,.059,.031,1.54,.011)
 let bath=group(o,2.521,0,-.111)
 pedestal(bath,0,0,2.049,opt(),true)
 let cup=vial(bath,0,.317,0,1.824,3.372,'plain'),solution=fluid(cup,1.731,2.048,0x8ed6ee,.306)
 solution.top.material.opacity=.123
 for(let d of [-1,1]){
 let x=d*.913
 cy(bath,graphite,x,2.686,0,.109,3.013)
 cy(bath,brass,x,4.159,0,.174,.326)
 cy(bath,d<0?red:navy,x,4.35,0,.131,.197)
 for(let j=0;j<4;j++)hoop(bath,chrome,x,4.039+j*.054,0,.178,.012)
 let a=d*.871;cy(source,brass,a,1.099,1.526,.177,.31,'z')
 cy(source,d<0?red:rubber,a,1.099,1.727,.147,.18,'z')
 card(source,a,1.644,1.395,.431,.351,d<0?'+':'−',d<0?'#ae382f':'#173846','#fffcf3',.919)
 }
 box(bath,ivory,0,3.826,0,3.942,.216,.779,.066)
 let switchG=group(o,-2.97,0,2.043)
 plate(switchG,0,0,3.677,1.516,navy)
 for(let d of [-1,1]){
  cy(switchG,brass,d*1.01,.592,0,.167,.661)
  for(let z of [-1,1])box(switchG,copper,d*1.01,.841,.116*z,.213,.413,.066,.021)
 }
 let knife=group(switchG,-1.01,.898,0)
 cy(knife,chrome,0,0,0,.089,.416,'z')
 box(knife,copper,1.01,0,0,2.134,.161,.137,.039)
 box(knife,wine,2.342,.023,0,.824,.227,.261,.057)
 act(t=>knife.rotation.z=angle(t))
 runPart(switchG,'刀开关',.967,.906,.077,-44,-64)
 let bulb=group(o,-.523,0,-.649)
 cy(bulb,teal,0,.203,0,.82,.398)
 cy(bulb,ivory,0,.508,0,.569,.283)
 cy(bulb,steel,0,.916,0,.34,.614)
 for(let j=0;j<6;j++)hoop(bulb,brass,0,.698+.078*j,0,.349,.028)
 lathe(bulb,glassMat(.181,0xfffdee,.445),0,1.185,0,[[.324,0],[.331,.277],[.657,.685],[.767,1.063],[.711,1.429],[.551,1.661],[.321,1.806],[0,1.901]])
 let light=put(bulb,new T.PointLight(0xffc233,0,3.331),0,2.26,0)
 let gl=new T.MeshBasicMaterial({color:0xffcf35,transparent:true,opacity:.174,depthWrite:false}),fil=glow(0xffb92f,2.6)
 let aura=ball(bulb,gl,0,2.298,0,.703,.734,.703);gl.opacity=.432;gl.color.set(0xffc02f);aura.renderOrder=5
 for(let d of [-1,1])rod(bulb,steel,[d*.072,1.122,0],[d*.352,2.297,0],.022)
 tube(bulb,fil,range(55,i=>[(i/54-.5)*.692,2.297+.067*sin(i*1.27),.061*cos(i*1.27)]),.032,108)
 act(t=>{let y=lit(t);light.intensity=y?7.69:0;fil.color.set(y?0xffe876:0x7b5639);aura.visible=y;fil.emissiveIntensity=y?3.669:0})
 for(let [m,line] of [[cordR,[[-4.153,1.099,.981],[-4.422,.826,1.311],[-4.119,.482,1.467],[-3.98,.572,2.043]]],[cordR,[[-1.967,.631,2.043],[-1.238,.139,1.147],[-.994,.216,-.633]]],[cordR,[[-.092,.249,-.652],[.531,1.273,-1.578],[.718,4.254,-1.097],[1.401,4.8,-.371],[1.608,4.42,-.111]]],[cordB,[[-2.411,1.099,.966],[-1.519,.653,.856],[-.131,.234,1.728],[1.684,.219,2.415],[4.582,.283,1.654],[4.936,3.233,.16],[3.974,4.718,-.321],[3.434,4.42,-.111]]]])tube(o,m,line,.065,91)
 select(cup,'待测液','点按更换待测液，比较同一开关状态。')
 select(bulb,'指示灯','拖动开关进程，观察灯丝。',start)
 select(source,'电源','点按演示开关的闭合和断开。',start)
 focus('电极与液层',[2.447,2.265,-.13],.492,.28,.124)
 extra.diagram=t=>[on(t),lit(t),angle(t)]
 extra.rows=t=>[['待测',opt()],['开关',on(t)?'闭合':'断开'],['灯泡',lit(t)?'发光':'未亮'],['检测',!on(t)?'未通电':lit(t)?'导电':'低于阈值']]
 extra.note=t=>!on(t)?'开关断开时，灯泡不亮不能说明这杯液体是否导电。':v===2?'蒸馏水导电极弱，低于本装置的显示阈值。不能用灯不亮证明绝对没有离子。':'两种碱液均有能移动的离子，且都含 OH⁻。仅凭导电不能判定溶液一定呈碱性。'
 extra.micro=t=>{
 let particles=[],move=ease(t,.233,.879)
 for(let j=0;j<4;j++){
 let x=(j%2-.5)*4.222,y=floor(j/2)*2.175-1.082
 if(v===2){for(let d of [-1,1])particles.push(['W',x+d*.833,y+.393*d,.41*sin(j),.94,.516,j]);continue}
 particles.push([v?'Ca':'Na',x-.861+1.546*move,y+.647,.277,.981,.387],['OH',x+.853-1.68*move,y-.308,-.167,.93,.221,.821])
 if(v===1)particles.push(['OH',x-.492-1.422*move,y-.481,.213,.758,.198,2.441])
 }
 return {title:'电极之间',keys:['OH',v?'Ca':'Na','W'],wet:true,particles,text:v===2?'只画出部分水分子，未画出极少量的离子。':on(t)?'左正右负。OH⁻ 向左，金属离子向右定向移动。':'断路时，溶液中的离子仍在运动。'}
 }
}
// @more
