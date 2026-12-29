function model(){[survey,worksalt,refine,waterWorks,explore][k]()}
function vessel(o){
 let a=group(o),hull=group(a)
 for(let [y,r,m] of [[-.086,.966,red],[.09,1.02,navy],[.277,1.065,teal],[.363,1.1,ivory]]){
 let h=new T.Shape();h.moveTo(-1.619,-.62);h.lineTo(.65,-.68);h.quadraticCurveTo(1.5,-.57,2.04,0);h.quadraticCurveTo(1.5,.61,.65,.68);h.lineTo(-1.619,.62);h.closePath()
 let l=mesh(hull,new T.ExtrudeGeometry(h,{depth:.14,bevelSize:.025,bevelThickness:.042,bevelSegments:2}),m,0,y,0)
 l.rotation.x=-pi/2;l.scale.set(r,r,1)}
 let b=group(a,.415,.55,0)
 box(b,ivory,0,.416,0,1.271,.859,1.094,.044)
 box(b,orange,0,.902,0,1.44,.129,1.231,.055)
 for(let i of [-1,1]){
 for(let j=-1;j<=1;j++)box(b,navy,j*.376,.586,i*.551,.292,.34,.03,.024)
 box(b,navy,.64,.569,i*.214,.036,.367,.35,.016)
 for(let j=-1;j<=1;j++)ring(a,rubber,j*.941,.312,i*.785,.175,.068)
 for(let j=-1;j<=1;j++)cy(a,steel,1.494+j*.29,.727,i*(.64-.169*(j+1)),.025,.347)
 rod(a,steel,[1.19,.906,i*.637],[2.147,.906,0],.027)
 }
 cy(b,steel,0,1.496,0,.042,1.174);cy(b,ivory,0,1.346,0,.211,.253)
 cy(b,steel,0,1.777,0,.027,1.067,'z')
 for(let d of [-1,1])ball(b,d<0?red:green,0,1.777,d*.531,.077)
 let arm=group(a,-1.21,.464,.268);pipe(arm,orange,[[0,0,0],[0,1.294,0],[0,1.712,1.138]],.087)
 rod(arm,steel,[0,.816,0],[0,1.54,.749],.036);cy(arm,iron,0,1.709,1.138,.128,.139,'x')
 let bottle=group(arm,0,0,1.138),wire=cy(arm,navy,0,1.348,1.138,.022,1)
 cy(bottle,glassMat(.38,0xaff0ff),0,0,0,.157,.649)
 const sample=cy(bottle,mtl(0x177ea0),0,0,0,.139,.44)
 for(let d of [-1,1])cy(bottle,orange,0,d*.269,0,.182,.082)
 act(t=>{
   let filled=ease(t,.49,.62)
   sample.visible=filled>0
   sample.scale.y=filled
   sample.position.y=-.22*(1-filled)
 })
 act(t=>{let q=1.773*sin(pi*ease(t,.218,.902));wire.scale.y=.38+q;wire.position.y=1.726-wire.scale.y/2;bottle.position.y=1.03-q})
 return a
}

function stockCage(cage){
 const net=new T.CylinderGeometry(1.69,1.48,1.32,44,8,true)
 const twine=new T.MeshBasicMaterial({color:0x103c47,wireframe:true,transparent:true,opacity:.48})
 const netting=mesh(cage,net,twine,0,-.62,0)
 netting.renderOrder=-2
 hoop(cage,navy,0,-1.28,0,1.48,.024)
 for(let n=0;n<10;n++){
   const fish=group(cage),skin=n%3?gold:steel
   ball(fish,skin,0,0,0,.242,.084,.079)
   const tail=group(fish,-.203,0,0)
   for(let side of [-1,1]){
     ball(tail,skin,-.064,side*.043,0,.11,.04,.014).rotation.z=-side*.49
     ball(fish,black,.143,.027,side*.058,.018)
     ball(fish,skin,-.013,-.024,side*.087,.079,.014,.042).rotation.y=.53*side
   }
   act(t=>{
     let theta=n*2.4+t*(2.37+.19*(n%3)),radius=.55+.206*(n%4)
     fish.position.set(radius*sin(theta),-.48-.091*(n%5)+.062*sin(n+12*t),radius*cos(theta))
     fish.rotation.y=theta
     tail.rotation.y=.52*sin(46*t+n)
   })
 }
}
function survey(){
 let o=seascape(17.51,9.795,1.81,-.267,.233)
 const surface=o.children.find(child=>child.geometry?.type==='PlaneGeometry')
 surface.material.transparent=true
 surface.material.opacity=.45
 surface.renderOrder=2
 box(o,mat(0x126679,.04,1),0,-2.02,0,99,.18,95)
 coastline(o);let farm=group(o,4.67,0,1.219)
 for(let j=0;j<2;j++){
 let cage=group(farm,j*.477,0,-j*3.821)
 stockCage(cage)
 for(let r of [1.694,1.857])hoop(cage,teal,0,.057,0,r,.086)
 hoop(cage,steel,0,.585,0,1.744,.026)
 for(let i=0;i<30;i++){
 let d=TAU*i/30,x=1.744*sin(d),z=1.744*cos(d);cy(cage,steel,x,.274,z,.02,.612)
 if(!(i%3))ball(cage,orange,x,.091,z,.204,.178,.194)}
 act(t=>cage.position.y=.047*sin(21*t+j))}
 for(let i=0;i<5;i++){
 let f=turbine(o,-5.06+i*3.843,-.221,-4.71-i*2.13,v===1?1.9:.66);f.rotation.y=-.317
 f.scale.setScalar(1.173-i*.096);select(f,'海上风电','记录风能的优势与限制。',()=>setOption(1))}
 let beacon=group(o,-5.291,.114,1.326)
 cy(beacon,teal,0,.028,0,.623,.423);hoop(beacon,orange,0,.208,0,.608,.036);cy(beacon,steel,0,.875,0,.051,1.325);box(beacon,navy,0,1.239,0,.864,.586,.369,.047);ball(beacon,glow(0xf4980e),0,1.686,0,.134)
 panel(beacon,0,.731,.28,'采样站',teal,1.176)
 act(t=>beacon.position.y=.066*cos(14*t))
 select(beacon,'采样站','点按切换到海水取样。',()=>setOption(0))
 let ship=vessel(o);act(t=>{ship.position.set(-3.654+t*4.81,-.17+.055*sin(t*26),1.274);ship.rotation.z=.036*sin(15*t);ship.rotation.x=.082*cos(11*t)})
 let wake=seedMesh(ship,155,ivory,ballG);act(t=>wake.update(i=>{let h=(i*.177+t*2)%1;return [-.443-3.27*h,.013+.059*sin(i+t*31),(i%2?1:-1)*(.778+.45*h+.102*sin(i)),.122*(1-h),.044*(1-h),.066*(1-h)]}))
 select(ship,'水样采集','点按记录海水，拖动回看采样器。',()=>setOption(0));select(farm,'近海网箱','观察近海养殖。',()=>setOption(2))
 tag(ship,'取样器',1.64,-1.171,1.38,-56,-63);tag(farm,'网箱',.45,0,0,44,-61)
 focus(['取样器','看叶轮','看网箱'][v],[[-2.141,.94,1.964],[-5.06,3.996,-4.71],[4.739,.289,.47]][v],[.458,.67,.479][v],-.343,v===2?.621:.216)
 extra.near=()=>{
   if(v===0)return [-4.864+p*4.81,.51,2.68,.315,-.343,.289]
   if(v===1)return [-5.06,3.996,-4.71,.67,-.343,.216]
   return [4.67,-.21,1.219,.308,-.343,.78]
 }
 extra.note=()=>[
   '观察取样器下水、进水和提起。海水中的溶解物可用于制盐。选择风机或网箱，比较另外两类资源。',
   '叶片绕轮毂转动。这里利用的是海面上方的风能，风速变化会影响发电。',
   '看网箱内活动的鱼群。网衣限制鱼群的活动范围，海水仍可流通。观察海水养殖利用了哪类资源。'
 ][v]
 extra.diagram=t=>[v];extra.rows=t=>[['站点',['海水取样','风电场','养殖网箱'][v]],['资源',['水与溶解物','风能','生物资源'][v]],['记录',['NaCl 等','可再生 · 有波动','关注养殖密度'][v]],['任务',t>.9?'存入对照簿':'观察中']]
}
function worksalt(){
 let o=seascape(18.67,10.28,.624,.305,.55,v===2)
 coastline(o)
 box(o,mtl(0x9a896f),0,-.12,1,15.28,.71,10.11,.119)
 for(let j=0;j<2;j++){
 let stones=seedMesh(o,354,mtl(j?0x6c7775:0x989589),new T.IcosahedronGeometry(1,0));stones.update(i=>{let d=rand()*.179+.15,x=i<215?(rand()-.5)*15.45:(i%2?1:-1)*(7.58+rand()*.25),z=i<215?(i%2?6.01:-4.04)+(rand()-.5)*.37:rand()*10-4;return [x,-.024+rand()*.039,z,d*1.34,d,d,rand(),i,rand()]})}
 box(o,mtl(0x565c60),0,.267,3.76,14.89,.055,.821)
 for(let j=-11;j<=11;j++)box(o,paper,j*.617,.295,3.753,.349,.016,.046)
 let left=t=>v===2?stages(t,[100,49,11,3,16]):100-(v?89:98)*ease(t,0,.779),cr=t=>max(0,3-.36*left(t))
 let stock=basin(o,-5.28,.396,-.147,3.789,6.68,0x107b91,t=>1-.36*t,t=>0)
 for(let j=0;j<3;j++)basin(o,-.643,.396,-2.46+j*2.353,4.677,2.139,0x2d9da1+j*0x0c0702,t=>left(t)*.01,t=>0)
 let pond=basin(o,4.496,.396,.839,4.964,4.661,0xc17f67,t=>.91-.6*ease(t,.33,.888),t=>cr(t)/2.28)
 basin(o,4.496,.396,-2.51,4.964,1.693,0xa17b82,t=>.2+.8*ease(t,.78,1),t=>0)
 let intake=group(o,-7.362,.257,-.05)
 pipe(intake,steel,[[-1.4,-.52,0],[-1.4,.823,0],[.845,.824,0],[.845,.162,0]],.123)
 cy(intake,teal,0,.867,0,.325,.768,'x');for(let i=0;i<8;i++)cy(intake,steel,(i-4)*.077,.867,0,.346,.023,'x')
 valve(intake,0,.841,.415,.251,t=>ease(t,0,.246),orange)
 let gate=group(o,-3.214,.539,-.301);for(let x of [-.273,.273])cy(gate,chrome,x,.413,0,.068,.91)
 let sluice=box(gate,teal,0,.38,0,.546,.579,.129);act(t=>sluice.position.y=.357+.4*sin(pi*t))
 ring(gate,orange,0,.937,0,.251,.049)
 for(let j=0;j<2;j++){
 let x=-3.206+5.086*j;let pts=[[x-.72,.547,0],[x-.72,.964,0],[x+.727,.964,0],[x+.727,.584,0]]
 pipe(o,steel,pts,.117);flow(o,pts,mtl(0x90fbff),9,.143,1.682)}
 building(o,-6.062,.241,4.437,2.11,1.229,1.53);building(o,-3.736,.241,4.437,1.952,.91,1.42,ivory,brick)
 for(let i=0;i<3;i++){let pile=cy(o,snow,1.43+i*1.937,.73,5.11,.816,1,'y',.16,19);let roughSalt=seedMesh(o,217,snow,cube),data=range(217,n=>[rand()*.837,rand()*TAU,.06+rand()*.122])
 act(t=>{pile.visible=roughSalt.b.visible=cr(t)>.026&&t>.741;pile.scale.y=.044+cr(t)*.576*ease(t,.741,.88);pile.position.y=.231+pile.scale.y/2
 roughSalt.update(n=>{let [r,a,d]=data[n];return [pile.position.x+r*sin(a),.231+pile.scale.y*min(1,(.855-r)/.66),5.11+r*cos(a),d,d,d,n,a,r]})})}
 let van=truck(o,0,.296,3.79);act(t=>van.position.x=5.85-7.674*ease(t,.766,1))
 for(let i=0;i<3;i++)turbine(o,-10+6*i,-.298,-9-i,.721).scale.setScalar(.699)
 if(v===2){let rain=seedMesh(o,572,glassMat(.74,0x9adcfb),ballG);act(t=>rain.update(i=>[(i*6.521%14)-7,.37+(i*.478-t*35+35)%5,(i*5.21%8)-3.1,t>.746?.014:0,t>.746?.161:0,t>.746?.014:0]))}
 runPart(pond,'结晶池',.376,0,0,47,-66);select(gate,'闸门','选择天气。');runPart(stock,'储水池',.531,-.326,0,-49,-53)
 focus('盐田',[4.249,.352,1.354],.526,.336,.683)
 solutionMicro('Na',t=>1-cr(t)/3,'母液与晶体')
 extra.diagram=t=>[left(t),cr(t)];extra.rows=t=>[['余水',grams(left(t))],['溶解 NaCl',grams(3-cr(t))],['析盐',grams(cr(t))],['状态',left(t)>3/.36?'未饱和':'饱和']]
}
function refine(){
 let o=setScene(4,15.047,8.118,2.55,.31,.318)
 plate(o,0,-.63,12.73,5.361)
 let tops=[],names=['化盐','过滤','净化','结晶']
 for(let i=0;i<4;i++){
 let a=group(o,-4.578+i*3.061,.312,-.876);tops.push(a)
 let cut=i===2&&v>0||i===3&&v===2,m=cut?iron:[teal,blue,teal,orange][i]
 for(let dx of [-1,1])for(let dz of [-1,1])cy(a,steel,.69*dx,.503,.69*dz,.095,.987)
 cy(a,steel,0,.976,0,.517,.509,'y',1.139)
 cy(a,glassMat(.142),0,2.46,0,1.131,2.542)
 for(let y of [1.267,3.722]){cy(a,m,0,y,0,1.19,.189);hoop(a,chrome,0,y,0,1.173,.056)
 for(let j=0;j<12;j++)cy(a,brass,1.122*sin(j*pi/6),y+.101,1.122*cos(j*pi/6),.054,.094,'y',.054,6)}
 ball(a,steel,0,3.814,0,1.116,.359,1.126)
 cy(a,m,0,4.217,0,.381,.31);grip(a,0,4.587,0,.266,.515,steel)
 let q=t=>cut?0:ease(t,.014+i*.161,.35+i*.164)
 waterFill(a,1.086,2.069,t=>q(t)*(i===3?1-.914*ease(t,.634,.931):1),i===0?0xad7741:0x6dcfdd,.481,1.36)
 panel(a,0,3.141,1.135,(i+1)+'  '+names[i]+(cut?' · 旁路':''),m,2.286)
 if(i===0){let spin=group(a);cy(spin,steel,0,2.825,0,.063,2.721)
 for(let j=0;j<3;j++)box(spin,brass,0,1.687+j*.587,0,1.748,.245,.11,.017).rotation.y=j*pi/3
 act(t=>spin.rotation.y=t*21);crystals(a,.774,1.389,t=>1-q(t)*.898,false,ivory)}
 if(i===1){for(let n=0;n<3;n++)cy(a,iron,0,1.716+n*.384,0,1.114,.092);crystals(a,.857,2.508,t=>q(t)*.599,false,soil)}
 if(i===2){for(let j=-1;j<=1;j++)cy(a,cut?iron:ivory,j*.526,2.441,0,.226,1.982)}
 if(i===3){crystals(a,.867,1.387,t=>v===2?0:ease(t,.636,.867),false,v?ivory:snow)}
 if(i<3){let pts=[[.761,3.936,0],[.761,4.544,0],[2.26,4.544,0],[2.26,3.92,0]];pipe(a,chrome,pts,.118)
 let flow0=flow(a,pts,orange,5,.145,1.79);act(t=>flow0.visible=q(t)>.38&&(i===0||v!==2)&&(i!==1||!v))}
 }
 if(v===1){pipe(o,orange,[[-1.514,3.51,-1.979],[-1.514,5.629,-1.979],[4.6,5.629,-1.979],[4.6,3.51,-1.979]],.127)}
 for(let a of tops){let sign=a.children.find(c=>c.geometry?.type==="PlaneGeometry");if(sign)sign.position.y=3.141} 
 let belt0=belt(o,1.237,1.181,1.302,8.737,1.263,navy)
 pipe(o,steel,[[4.569,1.342,-.83],[4.569,1.546,.863],[4.569,1.364,1.242]],.21)
 let bin=box(o,graphite,-4.491,.589,1.286,2.056,.499,.961,.039)
 pipe(o,steel,[[-1.504,1.376,-.877],[-1.504,1.067,.323],[-3.85,1.287,1.179]],.099)
 
 let residue=group(o,-4.386,.824,1.339)
 crystals(residue,.476,0,t=>ease(t,.304,.596),false,soil,77)
 panel(o,-4.446,.821,1.832,'滤渣',navy,1.483);select(bin,'滤渣','点按追踪被截留的泥沙。',()=>home(1))
 let bag=group(o,0,1.223,1.291);box(bag,ivory,0,.412,0,1.322,.754,.899,.18)
 box(bag,v?orange:teal,0,.412,0,.973,.768,.92,.094);card(bag,0,.417,.466,.872,.336,v?'待净化':'待检',v?'#af6512':'#14535a','#fff',.71)
 act(t=>{bag.visible=t>.737&&v!==2;bag.position.x=4.54-6.142*ease(t,.741,1);bag.scale.setScalar(max(.001,ease(t,.737,.818)))})
 rail(o,-4.573,.312,1.887,2.892,4)
 select(tops[2],'净化罐','切换精制路线。');runPart(belt0,'出料',0,1.73,0,51,39);runPart(tops[0],'化盐',2.631,-.436,.41,-57,-35)
 focus('过滤层',[-1.382,2.742,-.839],.532,-.12,.22)
 extra.micro=t=>{let f=ease(t,.219,.465),u=v?0:ease(t,.456,.71);return {title:'去除杂质',text:'泥沙进入滤渣，示例净化单元另行分离镁盐。',wet:true,keys:['Na','Cl','Sand','Mg'],particles:['Na','Cl','Na','Cl','Na','Cl','Mg','Cl','Cl','Sand','Sand'].map((s,i)=>[s,i<6?(i%3-1)*1.391-.997: i<9?2.22+1.522*u+.278*cos(i*4):-3.232+.067*i-1.291*f,i<6?(i<3?-.598:1.366)+.216*sin(5*t+i):i<9?(i-7)*1.352:1.2*(i-9)-2.296*f,.51*sin(i),.89,.318])}}
 extra.diagram=t=>[v];extra.rows=t=>[['滤渣',t>.43?'泥沙':'待过滤'],['溶解杂质',t>.69&&!v?'已专门处理':'仍需处理'],['产物',v===2?'滤液':t<.742?'加工中':v?'含杂质的盐':'精盐待检']]
}
function waterWorks(){
 let o=setScene(1,13.427,7.886,2.763,-.119,.271)
 let fraction=t=>ease(t,.034,.894)*(v===2?.42:1),cond=t=>v===1?0:ease(t,.219,1)*(v===2?.42:1)
 let a=group(o,-3.557,0,0)
 plate(a,0,0,4.19,3.936);cy(a,iron,0,.616,0,1.744,.628);grip(a,0,.57,1.709,.182,.325,teal).rotation.x=pi/2
 for(let j=0;j<4;j++)hoop(a,glow(0xea5c14,v===2?.12:.698),0,.953,0,.562+j*.295,.061)
 let vat=vial(a,0,1.019,0,1.631,3.068,'plain')
 waterFill(vat,1.554,2.131,t=>1-.3299*fraction(t),0x47a6c4,.57)
 let bubbles=seedMesh(vat,113,glassMat(.74),ballG)
 act(t=>bubbles.update(i=>[1.263*sin(i*7),.156+2.065*((i*.756+fraction(t)*7.642)%1)*(1-.3299*fraction(t)),.62*cos(i*43),.071*ease(t,.02,.13)]))
 cy(a,steel,0,4.136,0,1.711,.182);cy(a,brass,0,4.311,0,.372,.223)
 let line=[[-3.557,4.376,0],[-3.557,5.737,0],[-2.508,5.737,0],[-1.14,5.269,0],[3.501,3.752,0],[4.181,3.529,0],[4.181,2.236,0]]
 pipe(o,glassMat(.632),line,.137)
 let coil=group(o,1.181,4.507,0);coil.rotation.z=-.316
 cy(coil,glassMat(.254,0x7dcefc),0,0,0,.571,4.753,'x')
 for(let d of [-1,1]){cy(coil,v===1?iron:teal,d*2.338,0,0,.637,.179,'x');cy(coil,chrome,d*2.032,-d*.706,0,.115,.527)}
 let pts=range(220,i=>[i/219*4.399-2.199,.388*cos(i*.32),.388*sin(i*.32)])
 tube(coil,v===1?steel:aqua,pts,.071)
 if(v!==1)flow(coil,pts.slice().reverse(),ivory,31,.084,1.48)
 let cool=group(o,.327,0,-2.221)
 box(cool,teal,0,.416,0,3.228,.817,1.372,.094);box(cool,aqua,0,.827,0,3.126,.051,1.294)
 let valve0=valve(cool,1.143,.489,.775,.224,t=>v===1?0:t,red)
 panel(cool,-.491,.431,.731,'循环冷却水',navy,1.884)
 select(valve0,'冷却泵','比较开关冷却系统。')
 pathWater(o,[[1.447,.784,-2.219],[2.768,1.084,-2.223],[2.803,2.961,0]],t=>v===1?0:t,0x42a9ca,.077)
 pathWater(o,[[-.426,6.082,0],[-.764,6.096,-1.047],[-1.174,3.33,-2.19],[-.892,.821,-2.224]],t=>v===1?0:t,0xeca863,.077)
 let track=seedMesh(o,61,ivory,ballG),route=new T.CatmullRomCurve3(line.map(q=>V(...q)))
 act(t=>track.update(i=>{let h=(i/61+t*2.569)%1,r=h<.4?.064:v===1?.031:.088;return [...route.getPoint(h).toArray(),r*ease(t,.05,.189)*(v===2?.68:1)]}))
 let rack=group(o,.731,0,-.816);plate(rack,0,0,1.53,1.498)
 cy(rack,iron,0,2.729,0,.07,4.983);cy(rack,chrome,0,4.641,.393,.069,.826,'z');ring(rack,brass,0,4.644,.815,.611,.06).rotation.y=pi/2
 let out=vial(o,4.17,0,0,1.389,2.668,'plain')
 waterFill(out,1.325,1.054,cond,0x84d9ee,.396)
 if(v!==1){let drops=seedMesh(out,7,glassMat(.79,0x5caedd),ballG);act(t=>drops.update(i=>[0,2.24-(2.08-cond(t)*1.054)*((t*5.244+i/7)%1),0,t>.217?.079:0]))}
 else vapor(out,2.163,.584,t=>ease(t,.169,.398))
 panel(o,-3.554,.451,1.922,'浓盐水',navy,1.956)
 runPart(coil,'冷凝管',.476);select(a,'热源','切换加热和冷凝条件。');runPart(out,'收集杯',1.312,.536,.728,52,-44)
 focus('冷凝管',[1.268,4.445,0],.493,-.014,.223)
 extra.diagram=t=>[32*fraction(t),32*min(fraction(t),cond(t))];extra.rows=t=>[['模拟海水','100 g'],['盐留在左侧','3 g'],['蒸出水',grams(32*fraction(t))],['收集到水',grams(32*min(fraction(t),cond(t)))]]
}
function coastline(o,pond=false){
 for(let c of o.children.slice())if(c.geometry?.type==='DodecahedronGeometry'){c.visible=false}
 let water=o.children.find(c=>c.geometry?.type==='PlaneGeometry'&&c.geometry.parameters.width===100)
 water.material.metalness=.055;water.material.color.set(pond?0x146861:0x076782);water.material.envMapIntensity=.486;water.material.roughness=.364
 let geo0=new T.PlaneGeometry(92,15,360,86);geo0.rotateX(-pi/2)
 let pos=geo0.attributes.position,tone=[],trees=[],stones=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),noise=sin(x*.625+z)*.208+sin(.23*x-z*.371)*.41+.087*cos(x*3+2*z)+.067*rand()
 let base0=.936+.422*cos(.446*x+1.71)+.52*sin(x*.245+z*.14)+noise
 let y=(4.95*base0+1.12)*ease(7.5-z,0,8.2)-1.13+noise*.39
 pos.setY(i,y)
 let t=col(y<.166?0xbab196:y<.55?0x5a7945:0x285a46).lerp(col(0x84a6aa),clamp((8-z)*.049+.112*noise)).multiplyScalar(.765+rand()*.227)
 tone.push(t.r,t.g,t.b)
 if(y>.12&&z>0&&rand()<.093)trees.push([x,y,z,.126+rand()*.341])
 else if(y<.1&&y>-.417&&rand()<.37)stones.push([x,y,z,.124+rand()*.351])
 }
 geo0.setAttribute('color',new T.Float32BufferAttribute(tone,3));geo0.computeVertexNormals()
 let isle=group(o,0,0,pond?-15:-22)
 mesh(isle,geo0,mat(0xffffff,0,.94,{vertexColors:true,side:T.DoubleSide}),0,0,0)
 for(let [data,m,r] of [[trees,0x265740,1.96],[stones,0x787974,.71]]){
 let b=seedMesh(isle,data.length,mtl(m,.92),new T.IcosahedronGeometry(1,0));b.update(i=>{let [x,y,z,s]=data[i];return[x,y+s*.29,z,s,s*r,s,.217*sin(i),i,i*.0021%1-.5]})}
 let streak=seedMesh(o,472,mat(0xc6f9ed,.014,.36,{transparent:true,opacity:.312,depthWrite:false}),ballG)
 act(t=>streak.update(i=>{let x=19.7*sin(i*11.431)+t*.176,z=-4.06+8.44*cos(i*3.365),y=-.155+.056*sin(x*2+z*2.16+2*sin(z*.79+x*1.12+7*t)-19*t)+.046*cos(z*4.7+24*t+x*2.5+1.7*cos(x*2.22-z*.19));return[x,y,z,.185*(.5+.5*sin(i+t*13)),.008,.024,0,.335,0]}))
}
