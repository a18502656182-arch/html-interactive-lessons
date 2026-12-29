// R05　消费品复习。饮品包装复用同一组独立建模的样品，保持部件身份。
function model(){[read5,milk5,layers5,van5,return5,air5][k]()}
function brand5(c,W,H,j){
 let palette=['#22617b','#17725a','#99461c'],label=['纯牛奶','红茶饮料','苹果汁'][j],clr=palette[j]
 c.fillStyle=['#f9f4dc','#fff5ce','#fff2c5'][j];c.fillRect(0,0,W,H)
 c.fillStyle=clr;c.fillRect(0,0,W,.31*H);c.fillRect(0,H*.81,W,H*.19)
 c.strokeStyle='#ffffff';c.lineWidth=4;c.beginPath();c.moveTo(0,H*.256);c.lineTo(W,H*.256);c.stroke()
 c.textAlign='center';c.fillStyle='#fffde6';c.font='bold '+H*.141+'px Microsoft YaHei';c.fillText(label,W*.5,H*.206,W*.793)
 c.save();c.translate(W*.5,H*.475);c.scale(H*.0016,H*.0016)
 if(j===0){
  c.fillStyle='#216589';c.beginPath();c.moveTo(0,-92);c.bezierCurveTo(-12,-64,-93,17,-50,58);c.bezierCurveTo(7,132,125,55,0,-92);c.fill()
  c.fillStyle='#d2f6ff';c.beginPath();c.ellipse(-21,24,8,25,.19,0,TAU);c.fill()
 }else if(j===1){
  for(let s of [-1,1]){
   c.fillStyle=s<0?'#47772e':'#7db04b';c.beginPath();c.moveTo(0,52);c.bezierCurveTo(4*s,-72,93*s,-36,109*s,-80);c.bezierCurveTo(106*s,-4,87*s,80,0,52);c.fill()
   c.beginPath();c.moveTo(0,56);c.quadraticCurveTo(26*s,-8,72*s,-38);c.lineWidth=4;c.stroke()
  }
 }else{
  c.fillStyle='#bb3020';c.beginPath();c.moveTo(0,-46);c.bezierCurveTo(-152,-111,-58,106,0,72);c.bezierCurveTo(58,106,152,-111,0,-46);c.fill()
  c.fillStyle='#456a28';c.beginPath();c.ellipse(24,-66,35,17,-.61,0,TAU);c.fill()
 }
 c.restore()
 c.fillStyle=clr;c.font='bold '+H*.066+'px Microsoft YaHei';c.fillText('蛋白质 / 每 100 mL',W*.5,H*.713,W*.928)
 c.fillStyle='#fff';c.font='bold '+H*.106+'px Arial';c.fillText(['3.2 g','0 g','0.2 g'][j],W*.5,H*.942,W*.728)
}
function carton5(o){
 let a=group(o)
 box(a,ivory,0,1.313,0,1.832,2.62,1.461,.045)
 for(let j of [-1,1]){
  let end=new T.Shape();end.moveTo(-.736,0);end.lineTo(.736,0);end.lineTo(0,.612);end.closePath()
  let slab=extrude(a,ivory,end,.053,.891*j,2.617,0,.011)
  slab.rotation.y=pi/2;slab.position.z=0
  box(a,ivory,0,2.931,j*.356,1.862,.075,.959,.022).rotation.x=j*.699
  box(a,blue,j*.916,1.289,0,.041,2.59,1.471)
  for(let i=0;i<15;i++)box(a,navy,j*.942,.375,.447-.064*i,.014,.328,.015+rand()*.024)
 }
 box(a,blue,0,3.323,0,1.882,.259,.073,.024)
 box(a,ivory,0,3.366,0,1.887,.035,.076)
 let c=cvs(976,1360);brand5(c.getContext("2d"),976,1360,0);decal(a,c,0,1.31,.738,1.804,2.596)
 let seal=group(a,.447,2.949,.416);seal.rotation.x=.849;cy(seal,ivory,0,.04,0,.228,.085);grip(seal,0,.144,0,.192,.149,blue)
 contact(a,0,.008,0,2.87,2.106)
 return a
}
function tea5(o){
 let a=group(o),tint=mat(0x874110,.13,.203)
 let body=lathe(a,tint,0,0,0,[[0,.066],[.513,.008],[.727,.068],[.776,.209],[.743,.677],[.719,.723],[.719,2.49],[.797,2.67],[.762,2.784],[.714,2.921],[.318,3.251],[.309,3.478],[0,3.478]])
 for(let i=0;i<4;i++)hoop(a,tint,0,.22+i*.125,0,.759,.034)
 for(let i=0;i<3;i++)hoop(a,tint,0,2.658+.088*i,0,.782-.015*i,.041)
 curved(a,.73,1.637,1.887,2.097,(c,w,h)=>brand5(c,w,h,1),-.064)
 let cap=grip(a,0,3.567,0,.378,.316,teal)
 hoop(a,ivory,0,3.357,0,.366,.037)
 contact(a,0,.008,0,2.614,2.714)
 return {a,cap,body}
}
function juice5(o){
 let a=group(o)
 lathe(a,al,0,0,0,[[0,.061],[.61,0],[.743,.023],[.877,.223],[.877,2.614],[.781,2.764],[.787,2.838],[0,2.839]])
 for(let y of [.052,2.831])hoop(a,chrome,0,y,0,.76,.043)
 curved(a,.887,1.411,2.366,2.378,(c,w,h)=>brand5(c,w,h,2),-.071)
 let lid=group(a,0,2.859,0)
 cy(lid,al,0,0,0,.748,.026)
 hoop(lid,iron,0,.017,0,.649,.012)
 ball(lid,steel,0,.03,.287,.241,.015,.253)
 hoop(lid,chrome,0,.061,-.131,.167,.04).scale.z=1.633
 screw(lid,0,.038,.038,.055)
 contact(a,0,.008,0,2.806,2.832)
 return {a,lid}
}
function read5(){
 let o=setScene(1,9.659,5.934,2.401,-.113,.218)
 let vol=dial('比较体积',100,300,200,' mL',50)
 extra.inherit=true
 let stand=group(o,0,0,0)
 plate(stand,0,0,8.871,2.789,teal)
 box(stand,iron,0,.304,-1.03,8.039,.133,.193)
 let vals=[3.2,0,.2],amount=i=>num(vals[i]*vol()/100,1)
 let ready=t=>t>.593
 for(let j=0;j<3;j++){
  let unit=group(stand,(j-1)*2.727,.286,0)
  cy(unit,j===v?orange:navy,0,.148,0,1.157,.265)
  hoop(unit,brass,0,.269,0,1.124,.027)
  let item=group(unit,0,.291,0)
  if(j===0)carton5(item)
  if(j===1)tea5(item)
  if(j===2)juice5(item)
  let name=['牛奶盒','红茶瓶','果汁罐'][j]
  select(unit,name,'点按选择饮品，拖动扫描，按同一体积比较。',()=>setOption(j))
  box(unit,navy,0,.096,1.261,1.998,.251,.389,.036)
  displayAt(unit,0,.168,1.446,2.219,.593,t=>ready(t)?amount(j)+' g':vol()+' mL',j===v?'#f9d97a':'#c8f1e3')
  act(t=>item.rotation.y=-.19+(j===v?.62:.235)*(1-ease(t,.01,.357)))
 }
 let frame=group(stand,0,0,-1.06)
 for(let s of [-1,1]){
  cy(frame,steel,4.129*s,2.425,0,.053,4.149)
  ball(frame,brass,s*4.129,4.441,0,.093)
 }
 cy(frame,steel,0,4.438,0,.043,8.242,'x')
 let sensor=group(frame,0,4.448,0)
 box(sensor,navy,0,0,.11,1.175,.287,.511,.073)
 box(sensor,brass,0,0,.841,.138,.142,1.532)
 box(sensor,teal,0,0,1.691,.646,.323,.351,.048)
 let beam=box(sensor,glow(0x00b7a1,.566),0,0,2.045,1.658,.031,.057)
 act(t=>{let f=ease(t,.074,.4);sensor.position.x=lerp(-3.937,(v-1)*2.727,f);beam.visible=f>.991&&t<.681;beam.position.y=-.371-2.971*ease(t,.379,.655)})
 select(sensor,'扫码头','拖动扫描所选饮品，点按播放或暂停。',start)
 extra.diagram=t=>[vol(),...vals.map((_,i)=>amount(i)),ready(t)]
 extra.rows=t=>[['样品',['牛奶','红茶饮料','苹果汁'][v]],['每 100 mL',vals[v]+' g'],['比较体积',vol()+' mL'],['蛋白质',ready(t)?amount(v)+' g':'待换算']]
 extra.note=t=>ready(t)?'样例读数。'+vals[v]+' g × '+vol()+' ÷ 100 = '+amount(v)+' g。三个底座都按相同体积显示蛋白质质量。':'三种包装高度不同。先找每 100 mL 一栏，比较体积可单独调节。'
 focus('标签核对',[(v-1)*2.727,2.008,.19],.53,-.113,.111)
}
function milk5(){
 let o=setScene(0,10.378,6.174,2.304,-.113,.286)
 let jar=group(o,-3.462,.005,-.352)
 let skin=mat(0xf2eee3,.143,.473,{roughnessMap:rough})
 cy(jar,skin,0,1.743,0,1.199,3.455)
 for(let y of [.071,3.452])hoop(jar,chrome,0,y,0,1.194,.047)
 cy(jar,teal,0,3.534,0,1.257,.25)
 for(let n=0;n<76;n++)cy(jar,green,1.242*cos(n*TAU/76),3.57,1.242*sin(n*TAU/76),.02,.169)
 curved(jar,1.212,1.829,2.621,3.886,(c,w,h)=>{
  c.fillStyle='#13455a';c.fillRect(0,0,w,h)
  c.fillStyle='#fbebc6';c.textAlign='center';c.font='bold '+h*.241+'px Microsoft YaHei';c.fillText('奶 粉',w*.5,h*.378)
  c.fillStyle='#ffffff';c.font='bold '+h*.097+'px Microsoft YaHei';c.fillText('蛋白质 · 每 100 g',w*.5,h*.612)
  c.fillStyle='#ffe4a1';c.font='bold '+h*.141+'px Microsoft YaHei';c.fillText('≥ 16.5 g',w*.5,h*.855)
 },-.154)
 contact(jar,0,.014,0,4.4,4.31)
 select(jar,'奶粉样品','点按换样，拖动打开测量结果。')
 let instrument=group(o,1.337,.018,0)
 plate(instrument,0,0,6.435,3.38,navy)
 box(instrument,ivory,0,.647,0,6.317,.78,3.35,.167)
 box(instrument,teal,0,.56,1.645,6.207,.42,.099,.037)
 let sample=group(instrument,-1.415,1.231,.023)
 cy(sample,steel,0,-.111,0,1.291,.203)
 lathe(sample,ivory,0,0,0,[[0,.016],[.899,.016],[1.158,.366],[1.192,.477],[1.099,.502],[.913,.166],[0,.147]])
 cy(sample,milk,0,.223,0,.917,.168)
 bed(sample,.897,.308,225,mtl(0xf3daa9),.09)
 box(instrument,navy,-1.411,2.479,-1.315,2.745,2.901,.126,.055)
 for(let s of [-1,1])cy(instrument,brass,-1.404+s*1.318,2.381,-.703,.058,2.832)
 let cursor=group(instrument,-1.409,3.661,0)
 box(cursor,teal,0,0,-.306,2.827,.299,1.563,.092)
 cy(cursor,al,0,-.39,.108,.573,.642)
 cy(cursor,graphite,0,-.65,.108,.5,.154)
 cy(cursor,glow(0x1aee9b,.56),0,-.739,.108,.361,.021)
 act(t=>cursor.position.y=3.722-.886*ease(t,.034,.297)*(1-ease(t,.413,.617)))
 displayAt(instrument,-1.361,.602,1.765,2.619,.498,t=>t>.305?'氮 '+N+' g':'样品 100 g')
 let station=group(instrument,1.523,1.089,.087)
 let N=v===1?2.4:3.5,percent0=16,protein=num(N*100/percent0,3)
 box(station,navy,0,1.466,0,2.811,3.075,2.633,.136)
 for(let n=0;n<11;n++)box(station,iron,0,3.007,n*.162-.889,2.021,.031,.056)
 card(station,0,2.544,1.324,2.522,.453,'蛋白质中氮占比','#f9f5e8','#245157',.699)
 card(station,0,1.983,1.324,2.522,.66,'16%','#f2d599','#18545f',.787)
 displayAt(station,0,1.151,1.345,2.577,.731,t=>t<.671?'…':v===2?'待查':protein+' g')
 let colors=[0xd33e2c,0xeab958,0x419661].map(c=>paint(c))
 let lamps=colors.map((m,i)=>ball(station,m,(i-1)*.614,.438,1.32,.136,.136,.093))
 act(t=>lamps.forEach((l,i)=>l.material.emissive.setHex(t>.816&&i===[2,0,1][v]?0x88752b:0x000000)))
 panel(instrument,1.505,.594,1.754,'推算台 · 示意',navy,2.54)
 select(instrument,'估算台','拖动查看测定和反推，点按换样。')
 extra.diagram=t=>[N,protein,t>.305,t>.671,t>.816]
 let result=t=>t<=.671?'待读':v===2?'待查来源':protein+' g'
 extra.rows=t=>[['总氮',t>.305?N+' g':'待测'],['蛋白质估计',result(t)],['题设下限','16.5 g'],['判读',t>.816?['达到','未达到','无法确定'][v]:'待比较']]
 extra.note=t=>t<.412?'检测舱只代表读取题设总氮，未演示检测方法。蛋白质中的氮平均占 16%。':v===2?'氮的来源未明，不能确认总氮都来自蛋白质。此时仅凭总氮不能判断是否达到题设下限。':'按题设近似，每 100 g 中蛋白质质量为 '+N+' g ÷ 16% = '+protein+' g。'
 focus('取样舱',[-.111,2.222,.182],.436,-.171,.367)
}


function pet5(o,m,rib){
 let a=group(o)
 lathe(a,m,0,0,0,[[0,.08],[.356,.023],[.58,.028],[.688,.161],[.678,.547],[.647,.877],[.64,1.29],[.663,1.537],[.691,1.956],[.649,2.146],[.576,2.281],[.248,2.633],[.23,2.882],[.198,2.885],[.194,2.542]],48)
 for(let y of [.283,.456,1.718,1.913,2.038])hoop(a,rib,0,y,0,.681,.021)
 for(let y of [2.652,2.784,2.85])hoop(a,rib,0,y,0,y===2.652?.295:.233,.027)
 return a
}
function layers5(){
 let o=setScene(1,10.35,6.251,2.274,-.133,.278)
 plate(o,0,.02,9.426,3.556,teal)
 let holder=group(o,-3.193,.276,0)
 cy(holder,navy,0,.174,0,1.339,.328)
 hoop(holder,chrome,0,.31,0,1.277,.024)
 let goods=group(holder,0,.341,0)
 if(v===0)carton5(goods)
 if(v===1)tea5(goods)
 if(v===2)juice5(goods)
 act(t=>goods.rotation.y=-.27+.72*ease(t,.048,.379))
 select(holder,'包装','拖动包装查看构件，点按更换样品。')
 let stand=group(o,1.414,.296,0)
 box(stand,navy,0,.194,0,5.818,.392,2.711,.112)
 box(stand,steel,0,.412,0,5.793,.053,2.367,.021)
 for(let z of [-.347,.347])box(stand,iron,0,.449,z,5.431,.036,.135,.014)
 let open=t=>ease(t,.231,.807),labels=[['纸板','铝箔','聚合物'],['瓶身 PET','瓶盖 PP'],['铝合金','内涂层']][v]
 for(let j=0;j<labels.length;j++){
  let dx=j-(labels.length-1)*.5,g=group(stand),q=group(g)
  let end=dx*(v===0?1.916:2.872)
  box(g,graphite,0,.491,0,1.619,.135,1.553,.045)
  if(v===0){
   let fac=[mat(0xe4b970,.024,.758,{roughnessMap:rough}),metal(0xf0f2ff,.36,.96),glassMat(.482,0x36d5de)][j]
   box(q,fac,0,2.01,0,1.618,2.877,[.169,.044,.064][j],.014)
   let lines=[0xe5c67f,0xf6f7ff,0xbfffff]
   for(let s of [-1,1])box(q,mtl(lines[j]),.797*s,2.01,0,.042,2.875,[.196,.069,.067][j])
   if(j===0)for(let n=0;n<5;n++)box(q,mtl(0xc89d5b),0,3.036-.569*n,.091,1.61,.017,.013)
   if(j===1)for(let n=0;n<4;n++)box(q,al,0,2.866-.429*n,.021,1.596,.019,.01)
   if(j===2)for(let n=0;n<3;n++)box(q,glassMat(.48,0xbefff8),.587-.428*n,2.01,.04,.093,2.816,.011)
   q.rotation.y=-.361
  }else if(v===1){
   if(j===0)pet5(group(q,0,.563,0),glassMat(.406,0x52cbde),glassMat(.671,0xa6e9fa))
   else{
    let arm=group(q,0,1.645,0)
    grip(arm,0,0,0,.842,.677,teal)
    hoop(arm,teal,0,-.347,0,.816,.044)
    cy(arm,green,0,-.346,0,.747,.031)
    for(let s of [-1,1])hoop(arm,teal,0,-.364,0,.712-.061*s,.028)
    act(t=>{arm.rotation.x=-1.146*open(t);arm.rotation.y=TAU*open(t)})
    cy(q,steel,0,.725,0,.056,.328);ball(q,brass,0,.899,0,.103)
   }
   panel(q,0,2.299+(j?-.656:0),j?.43:.663,j?'05':'01',navy,.984)
  }else{
   let m=j?glassMat(.608,0xe0b044):al
   lathe(q,m,0,.562,0,[[0,.046],[.62,0],[.711,.024],[.858,.171],[.856,2.319],[.768,2.508],[.758,2.595],[.742,2.595],[.742,2.463],[.827,2.289],[.824,.199],[.732,.056],[0,.056]])
   for(let y of [.621,3.135])hoop(q,j?brass:chrome,0,y,0,y>1?.754:.721,.036)
   if(j===0){
    let disk=group(q,0,3.181,0)
    cy(disk,al,0,0,0,.752,.063);hoop(disk,chrome,0,.028,0,.741,.04)
    hoop(disk,steel,0,.061,-.066,.162,.046).scale.z=1.518
    act(t=>{disk.position.y=3.191+.438*open(t);disk.rotation.x=.62*open(t)})
   }
  }
  let sign=group(stand,end,.194,1.38)
  panel(sign,0,0,.019,labels[j],teal,v===0?1.739:2.088)
  act(t=>{let d=open(t);g.position.x=end*d;g.position.z=(1-d)*dx*.389;q.position.y=v===1&&j===1?1.923*(1-d):.425*d*sin(pi*d)*(1+dx*.33);sign.visible=d>.635})
 }
 select(stand,'分离件','拖动观察分离过程。点按查看下一组。')
 extra.diagram=t=>[open(t),labels,t>.61]
 extra.rows=t=>[['样品',opt()],['材料',t>.61?labels.join('、'):'待分离'],['类别',t>.61?labels.length+' 类':'待查'],['构件示意','非等比例']]
 extra.note=t=>t<.541?'左侧展示包装外形，右侧按类别取出所选部件，材料厚度已放大。':[
 '盒体按材料类别分开，纸板支撑，铝箔阻光，聚合物防潮。实际层序和厚度未按比例绘制。',
 '这里只比较空瓶身和放大的瓶盖，标识分别为 01 和 05。还须按当地要求投放。',
 '罐壁含金属和很薄的内涂层，右侧将涂层单独放大。示意拆层，不要自行切罐。'][v]
 focus('构件放大',[1.451,2.329,.02],.605,-.23,.302)
}
function van5(){
 let o=setScene(4,12.844,7.591,2.578,-.168,.317)
 plate(o,0,.03,11.706,4.627,navy)
 box(o,mtl(0x63717b),2.945,.308,.507,5.549,.076,3.079,.078)
 for(let z of [-.915,1.929])for(let n=0;n<6;n++)box(o,ivory,.659+n*.891,.362,z,.474,.025,.05)
 let source=group(o,-3.968,.306,-.412)
 box(source,teal,0,.081,0,3.842,.172,3.046,.053)
 if(v===0){
  let tower=group(source,-.738,.171,-.479)
  lathe(tower,mtl(0xbeb8a6),0,0,0,[[1.01,0],[1.001,.445],[.78,1.111],[.62,1.99],[.638,2.497],[.716,2.994],[.646,3.004],[.56,2.557],[.54,1.938],[.611,1.447]])
  for(let j=0;j<18;j++)rod(tower,steel,[.801*sin(TAU*j/18),.02,.801*cos(TAU*j/18)],[.969*sin(TAU*(j+1)/18),.415,.969*cos(TAU*(j+1)/18)],.037)
  hoop(tower,steel,0,3.002,0,.692,.034);cy(tower,graphite,0,1.562,0,.569,.08)
  for(let j=0;j<2;j++){
   let stack=group(source,.349+j*.957,.157,-.887+j*.1),H=j?3.817:4.476
   cy(stack,snow,0,H/2,0,.352,H,'y',.217)
   for(let i=0;i<3;i++)cy(stack,red,0,H-.194-i*.777,0,.24+.029*i,.367,'y',.227+.029*i)
   cy(stack,graphite,0,H+.002,0,.197,.022);hoop(stack,steel,0,H+.01,0,.208,.023)
  }
  box(source,brick,.759,.853,.213,1.743,1.427,1.715,.062)
  box(source,steel,.767,1.609,.216,1.958,.121,1.839,.032)
  for(let j=0;j<6;j++)for(let r=0;r<2;r++)box(source,glassMat(.858,0x426171),.046+j*.284,.773+.396*r,1.075,.193,.273,.044)
  for(let j=0;j<46;j++)ball(source,coal,-1.22+rand()*.913,.235+rand()*.253,.397+rand()*.643,.129+rand()*.089,.145,.184)
 }else if(v===1){
  let tree=group(source,.11,.16,-.573)
  cy(tree,al,0,1.612,0,.247,3.113,'y',.128)
  box(tree,ivory,0,3.161,-.136,.53,.446,1.079,.146)
  let hub=group(tree,0,3.172,.464)
  for(let n=0;n<3;n++){
   let hub1=group(hub);hub1.rotation.z=n*TAU/3
   let blade=new T.Shape()
   blade.moveTo(-.075,.082);blade.lineTo(-.144,.545);blade.lineTo(-.034,1.981);blade.lineTo(.022,2.081);blade.lineTo(.075,1.971);blade.lineTo(.142,.599);blade.lineTo(.069,.081);blade.closePath()
   extrude(hub1,ivory,blade,.068,0,0,0,.026)
   box(hub1,red,.012,1.84,.063,.159,.172,.051,.021)
  }
  ball(hub,al,0,0,.134,.231,.238,.369)
  act(t=>hub.rotation.z=t*16+.36)
  for(let j=0;j<5;j++){
   let X=-1.46+.716*j,Z=.59+.426*(j%2),H=.67+rand()*.46
   cy(source,oak,X,.406,Z,.048,.498)
   cy(source,j%2?teal:green,X,.546+H*.26,Z,.283,H*.665,'y',.047)
   cy(source,j%2?green:teal,X,.564+H*.528,Z,.213,H*.624,'y',.013)
  }
 }else{
  for(let j=0;j<2;j++){
   let a=group(source,-.807+j*1.62,0,-.21)
   for(let s of [-1,1])rod(a,steel,[s*.557,.15,0],[s*.151,3.758,0],.066)
   for(let r=0;r<6;r++){
    let R=.561-r*.066
    for(let s of [-1,1])rod(a,iron,[-R*s,.15+r*.59,0],[(R-.065)*s,.742+r*.59,0],.029)
   }
   for(let n=0;n<2;n++){box(a,steel,0,3.064+n*.594,0,1.499,.095,.137)
    for(let s of [-1,1]){cy(a,teal,.632*s,3.2+n*.594,0,.094,.245);for(let z of [0,.064,.122])cy(a,teal,.632*s,3.14+n*.594+z,0,.134,.032)}
   }
  }
  box(source,navy,0,1.37,.616,1.883,1.923,.352,.163)
  card(source,0,1.37,.802,1.656,1.728,'？','#193944','#ffda91',.857)
 }
 panel(source,0,.362,1.508,['燃煤电厂','风力发电','电源待查'][v],navy,2.997)
 select(source,'发电端','点击更换电源，拖动追溯上游。')
 let station=group(o,-.888,.311,.16)
 box(station,navy,0,.111,0,1.272,.219,1.213,.064)
 box(station,ivory,0,1.535,0,.996,2.797,.814,.133)
 box(station,teal,0,2.831,0,1.029,.307,.837,.089)
 box(station,green,0,2.323,.407,.861,.686,.054,.049)
 card(station,0,2.318,.439,.823,.496,'充电','#126658','#f9f8d8',.702)
 for(let i=0;i<7;i++)box(station,graphite,0,.568+i*.1,.409,.568,.038,.019)
 let ev=group(o,2.936,.36,.455)
 box(ev,graphite,0,.623,0,4.829,.375,1.891,.165)
 for(let x of [-1.57,1.554])for(let s of [-1,1]){
  let y=.526,z=s*.929
  cy(ev,rubber,x,y,z,.526,.358,'z')
  cy(ev,steel,x,y,s*1.114,.351,.047,'z')
  cy(ev,navy,x,y,s*1.151,.226,.031,'z')
  for(let i=0;i<6;i++)cy(ev,al,x+.139*cos(i*pi/3),y+.139*sin(i*pi/3),s*1.179,.034,.031,'z')
 }
 let cab=group(ev,-1.652,0,0),van=group(ev,.989,0,0)
 box(cab,teal,0,1.236,0,1.798,.931,2.016,.199)
 box(cab,teal,.182,1.988,0,1.437,1.516,1.994,.206)
 box(cab,glassMat(.79,0x487399),-.599,2.117,0,.081,.869,1.665,.037).rotation.z=-.233
 box(cab,navy,-.514,2.077,0,.136,.95,1.838,.08).rotation.z=-.233
 box(cab,teal,.152,2.703,0,1.516,.154,2.028,.09)
 for(let s of [-1,1]){
  box(cab,navy,.176,2.104,1.013*s,1.141,.834,.074,.081)
  box(cab,glassMat(.613,0x4b7c93),.174,2.105,1.056*s,1.024,.728,.043,.061)
  box(cab,al,.068,2.157,1.082*s,.021,.556,.013,.006).rotation.z=-.46
  box(cab,steel,.155,2.216,1.083*s,.017,.403,.013,.005).rotation.z=-.46
  box(cab,al,.519,1.512,s*1.029,.254,.062,.048,.023)
  box(cab,ivory,-.874,1.334,s*.684,.095,.219,.423,.056)
  box(cab,graphite,-.417,1.986,s*1.171,.165,.309,.195,.076)
  cy(cab,steel,-.423,1.877,s*1.084,.024,.23,'z')
 }
 box(cab,navy,-.898,.997,0,.081,.274,.941,.053)
 box(van,ivory,0,2.08,0,3.078,2.542,2.039,.127)
 for(let i=0;i<9;i++)box(van,al,0,3.344,.856-.213*i,2.659,.043,.04)
 for(let i=0;i<2;i++)box(van,teal,0,1.046+i*.239,0,3.091,.089,2.071)
 for(let x of [-1.452,1.452])box(van,chrome,x,2.09,1.023,.062,2.376,.042)
 card(van,0,2.711,1.028,2.737,.638,'纯电配送','#f6f2e2','#01635e',.771)
 box(van,navy,0,1.916,1.041,2.145,.687,.091,.065)
 box(van,navy,1.114,1.916,1.041,.177,.344,.079,.037)
 let level=t=>round(ease(t,.293,.94)*8)
 for(let i=0;i<8;i++){
  let bar=box(van,glow(0x35cf83,.379),-.889+i*.253,1.916,1.098,.19,.48,.039,.017)
  act(t=>bar.visible=i<level(t))
 }
 let feeder=[[-2.572,.654,1.18],[-2.221,.506,1.428],[-1.935,.468,1.472],[-1.627,.785,1.21],[-1.543,1.423,.761],[-1.404,1.777,.565]]
 let cable=[[-.418,1.823,.538],[-.256,1.479,.778],[-.257,.62,1.149],[-.069,.493,1.543],[.248,.824,1.78],[.561,1.622,1.63]]
 for(let path of [feeder,cable]){
  tube(o,rubber,path,.084)
  let fleck=flow(o,path,glow(0xf9c94a,.886),5,.094,1.326)
  act(t=>fleck.visible=t>(path===feeder?.157:.27)&&t<.945)
 }
 for(let s of [-1,1]){
   let A=1.481+s*.025
   cy(station,navy,.497*s,A,.372,.185,.167,'x')
   cy(station,orange,.574*s,A,.372,.123,.102,'x')
 }

 cy(ev,navy,-2.361,1.258,1.027,.166,.182,'z')
 cy(ev,orange,-2.361,1.258,1.167,.082,.159,'z')
 contact(ev,0,.011,0,6.754,3.186)
 select(ev,'配送车','拖动查看充电，点按换供电记录。')
 select(station,'充电桩','点击播放或暂停，拖动回看电量。',start)
 extra.diagram=t=>[level(t),t>.159,t>.32,t>.844]
 extra.rows=t=>[['电源',['煤','风','待查'][v]],['接入',t>.159?'已连接':'待核对'],['充电示意',level(t)+' 格'],['是否可再生',['否','是','资料不足'][v]]]
 extra.note=t=>['此处只示意燃煤发电中碳的充分燃烧。电动车上没有汽油燃烧，不代表上游没有排放。','该组给定电源为风电。用电量相同，也要区分不同的电力来源。','只知道从电网接入。不能仅凭车辆在充电判断电源是否可再生。'][v]
 if(v===0)extra.micro=t=>{
  let a=ease(t,.088,.483),b=ease(t,.433,.791)
  let L=lerp(-2.83,-1.193,a)+1.193*b,R=lerp(1.893,.748,a)
  return {title:'碳充分燃烧',keys:['C','O'],wet:false,particles:[['C',L,0,0,2.235,0],['O',lerp(R,-1.391,b),lerp(.671,0,b)+1.298*sin(pi*b),.739*sin(pi*b),2.129,0],['O',lerp(R,1.391,b),lerp(-.671,0,b)-.706*sin(pi*b),0,2.129,0]],links:t<.458?[[1,2]]:t>.71?[[0,1],[0,2]]:[],text:'仅追踪煤中碳充分燃烧的一个示例。路线示意，不表示具体反应机理。'}
 }
 else focus('充电接头',[-.112,1.639,1.172],.458,-.318,.244)
}

function return5(){
 let o=setScene(4,12.469,7.251,1.878,-.233,.456)
 let mass=v===1?15:20
 let transport=group(o,-2.861,0,.483)
 plate(transport,0,0,5.522,2.731,teal)
 belt(transport,0,.905,0,5.573,1.95,green)
 for(let s of [-1,1]){box(transport,al,-.286,1.156,s*1.014,4.763,.076,.079)
  for(let j=0;j<5;j++)cy(transport,iron,-2.605+j*1.141,1,s*1.014,.031,.389)}
 let gate=group(transport,2.439,0,0)
 for(let s of [-1,1]){
  box(gate,navy,0,1.579,s*1.014,.273,2.599,.174,.053)
  box(gate,orange,0,2.691,s*1.014,.288,.384,.186,.041)
  for(let y of [1.125,1.896,2.521])cy(gate,al,0,y,1.117*s,.064,.069,'z')
 }
 box(gate,navy,0,2.941,0,.632,.348,2.315,.068)
 for(let j=0;j<6;j++)box(gate,al,.331,2.932,-.726+j*.292,.029,.165,.091)
 let door=group(gate,.228,1.072,0)
 cy(door,chrome,0,0,0,.092,.395)
 box(door,orange,.421,0,0,.843,.232,.081,.017)
 let brackets=group(transport,-.748,0,-1.047)
 for(let x of [-1.321,1.321])cy(brackets,steel,x,2.078,0,.049,3.527)
 box(brackets,teal,0,3.332,0,3.791,1.083,.289,.073)
 card(brackets,0,3.331,.149,3.719,.791,'10 × '+mass+' g','#04645a','#fff8d7',.737)
 panel(transport,-.388,.611,1.167,'只计空瓶身',navy,2.289)
 select(transport,'分拣机','拖动跟踪瓶身，点按切换用料与分拣情况。')
 let rec=i=>v===2?i%2===0:i<8, speed=11.594
 let initX=i=>-1.267-floor(i/2)*.957
 let terminalX=i=>v===2?4.912-floor(i/2)*.953:i<8?4.851-floor(i/2)*1.143:4.558-(i%2)*1.426
 let terminalZ=i=>v===2?(rec(i)?-1.464:1.589):rec(i)?-1.464+(i%2?.522:-.522):1.589
 let x5=(i,t)=>min(terminalX(i),initX(i)+max(0,t-.067)*speed)
 let passed=(i,t)=>x5(i,t)>=terminalX(i)
 let count=(t,r)=>range(10,i=>Number(passed(i,t)&&rec(i)===r)).reduce((a,b)=>a+b,0)
 let pending=t=>10-count(t,true)-count(t,false)
 for(let j=0;j<2;j++){
  let section=group(o,3.009,0,j?1.589:-1.464),clr=j?orange:teal
  plate(section,0,0,5.281,2.796,navy)
  box(section,clr,0,.464,0,5.23,.367,2.753,.068)
  box(section,steel,0,.663,0,5.138,.044,2.616)
  for(let s of [-1,1]){
    box(section,clr,0,.842,1.313*s,5.228,.31,.097,.039)
    box(section,clr,2.561*s,.842,0,.108,.31,2.713,.033)
  }
  for(let x of [-1.814,1.814])cy(section,steel,x,j?.424:1.694,-1.367,.048,j?.742:3.227)
  let board=group(section,0,j?.565:3.094,j?1.425:-1.354)
  box(board,navy,0,0,0,4.837,.807,.172,.069)
  panel(board,-1.168,0,.098,j?'未收集':'回收箱',j?navy:teal,2.043)
  displayAt(board,1.04,0,.137,2.264,.633,t=>count(t,!j)*mass+' g',j?'#ffd799':'#9cffe3')
  select(section,j?'未收集区':'回收箱','点按改变设计或收集情况，拖动跟踪瓶数。')
 }
 let body=glassMat(.498,0x77cee1),rib=glassMat(.691,0x8cd7de)
 for(let i=0;i<10;i++){
  let b=pet5(o,body,rib)
  let endZ=terminalZ(i)
  b.scale.setScalar(.523)
  let shadow=group(o)
  contact(shadow,0,.002,0,1.207,1.163)
  act(t=>{
   let x=x5(i,t),lane=(i%2?.436:-.436)
   let d=ease(x,-.18,1.322),z=lerp(.483+lane,endZ,d),lift=sin(pi*d)
   b.position.set(x,.932+.387*lift-.237*ease(d,.564,1),z)
   shadow.position.set(x,x<0?.924:.69,z)
   b.rotation.x=(rec(i)?1:-1)*.12*lift
   shadow.visible=d<.167||d>.864
  })
  select(b,'空瓶身 '+(i+1),'拖动跟踪这只瓶身，点按换方案。')
 }
 act(t=>{door.rotation.y=v===2?0:1.036-2.072*ease(t,.448,.49)})
 extra.diagram=t=>[mass,count(t,true),count(t,false),pending(t),range(10,i=>passed(i,t)?rec(i)?1:2:0)]
 extra.rows=t=>[['原总量',mass*10+' g'],['已收集',count(t,true)*mass+' g'],['未收集',count(t,false)*mass+' g'],['待分',pending(t)*mass+' g']]
 extra.note=t=>pending(t)?'每个瓶身 '+mass+' g，10 个共 '+mass*10+' g。三处质量要合计，未计瓶盖和标签。':
  ['收集了 8 个，收集质量 160 g。换用轻量瓶身，再看用料。','同样收集 8 个，原总量由 200 g 降到 150 g。源头减量 50 g。','每个仍为 20 g，少收集 3 个，收集质量少了 60 g。收集后还需要加工。'][v]
 focus('分拣门',[1.608,1.417,.181],.636,-.544,.657)
}
function air5(){
 let o=setScene(0,11.755,7.239,2.382,-.153,.216)
 let records=[[51,56,34,16,15,6,6,5,6,9,16,28],[4,4,3,3,3,3,2,3,3,3,3,3]],month=t=>round(t*11)
 plate(o,0,.051,10.761,3.618,navy)
 let station=group(o,-3.442,.282,-.145)
 let warm=mtl(0xe3ded0)
 box(station,warm,0,.276,0,3.287,.533,2.878,.084)
 for(let x of [-1.167,1.167])for(let s of [-1,1])box(station,graphite,x,.653,s*.885,.149,.397,.161)
 box(station,ivory,0,1.582,0,2.701,1.784,2.258,.057)
 box(station,steel,0,2.479,0,2.878,.077,2.374,.041)
 for(let s of [-1,1]){
  for(let i=0;i<11;i++)box(station,al,s*1.338,.89+i*.122,0,.124,.056,1.928,.014).rotation.z=-s*.52
  for(let z of [-.96,.96])cy(station,steel,1.301*s,1.821,z,.043,1.753)
 }
 box(station,navy,-.459,1.574,1.133,1.557,1.455,.074,.057)
 card(station,-.459,1.738,1.178,1.483,.991,'SO₂','#163543','#fff6d7',.771)
 for(let i=0;i<8;i++)box(station,steel,.79,1.073+.143*i,1.158,.757,.077,.092,.012)
 for(let i=0;i<4;i++)ball(station,i===0?teal:chrome,-.85+.26*i,1.052,1.196,.059)
 let mast=group(station,-.68,2.502,-.26)
 cy(mast,steel,0,1.049,0,.064,2.127)
 cy(mast,graphite,0,.12,0,.169,.238)
 for(let j=0;j<9;j++)cy(mast,ivory,0,.437+.095*j,0,.349,.049,'y',.286)
 cy(mast,navy,0,2,0,.159,.429)
 let cups=group(mast,0,2.184,0)
 for(let i=0;i<3;i++){
  let a=group(cups);a.rotation.y=TAU*i/3
  cy(a,al,.339,0,0,.031,.686,'x')
  ball(a,navy,.729,0,0,.228,.228,.135)
  cy(a,graphite,.729,0,.07,.214,.096,'z')
  ring(a,chrome,.729,0,.118,.199,.023)
 }
 act(t=>cups.rotation.y=38*t)
 let snorkel=group(station,.646,2.51,.388)
 cy(snorkel,steel,0,.541,0,.089,1.182)
 cy(snorkel,navy,0,.056,0,.223,.138)
 cy(snorkel,ivory,0,1.184,0,.243,.612)
 cy(snorkel,al,0,1.561,0,.432,.161,'y',.181)
 for(let i=0;i<4;i++)hoop(snorkel,graphite,0,1.115+.088*i,0,.254,.017)
 panel(station,0,.308,1.49,'监测站 · 示意',navy,2.632)
 select(station,'监测站','拖动从一月至十二月查看，点按切换年份。')
 let board=group(o,1.767,.281,.153)
 box(board,navy,0,.437,0,6.282,.865,2.632,.123)
 box(board,steel,0,.883,0,6.207,.069,2.533,.029)
 box(board,navy,0,2.738,-.728,5.806,3.885,.18,.144)
 card(board,0,4.313,-.628,5.224,.64,'SO₂ 浓度　/　μg·m⁻³','#193844','#dfefea',.706)
 box(board,navy,0,2.407,-.059,.571,3.178,1.243,.033)
 for(let n=0;n<=6;n++){
  let y=.995+n*.477
  box(board,steel,0,y,-.616,4.897,.022,.022)
  card(board,0,y,.573,.531,.312,String(n*10),'#183944','#fffae5',.819)
 }
 for(let j=0;j<2;j++){
  let visible=v!==2-j
  let column=group(board,j?1.51:-1.51,0,0),m=j?teal:orange
  box(column,graphite,0,.927,0,1.699,.141,1.378,.049)
  let bar=box(column,m,0,1,.065,1.49,1,1.049,.042)
  let cap=box(column,j?al:brass,0,1,.065,1.514,.043,1.074,.028)
  let marker=group(column)
  displayAt(marker,0,.316,.695,1.736,.559,t=>'≈'+records[j][month(t)],j?'#89ffe4':'#ffdd99')
  act(t=>{let h=records[j][month(t)]*.0477;bar.position.y=.999+h*.5;bar.scale.y=h;cap.position.y=.999+h;marker.position.y=.999+h;bar.visible=cap.visible=marker.visible=visible})
  panel(column,0,.412,1.352,j?'2022':'2012',j?teal:navy,1.629)
 }
 displayAt(board,0,.413,1.352,1.225,.508,t=>(month(t)+1)+' 月','#fff6c2')
 select(board,'显示柱','拖动对齐两年同月，点按只看一条记录。')
 extra.diagram=t=>[month(t),records[0][month(t)],records[1][month(t)],records[0],records[1]]
 extra.rows=t=>[['月份',month(t)+1+' 月'],['2012',v===2?'隐藏':'约 '+records[0][month(t)]],['2022',v===1?'隐藏':'约 '+records[1][month(t)]],['单位','μg/m³']]
 extra.note=t=>v===0?'据教材折线估读。相同月份的两年数据可比较，下降原因还要查证。监测站为模型。':v===1?'2012 年初较高，年中较低，年末又升高。请选择两年同月作对照。':'2022 年每月估读在 2 至 4 μg/m³ 左右。变化幅度小，不能读成完全不变。'
 focus('同月读数',[1.743,2.745,.129],.749,-.03,.049)
}
