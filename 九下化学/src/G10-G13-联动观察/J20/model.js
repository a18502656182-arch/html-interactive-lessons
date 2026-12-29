function model(){[b20dews,b20heat,b20lime,b20grill,b20tree,dryScene][k]()}
function b20flake(o,x,y,z,r,angle=0){
 let g=group(o,x,y,z),shape=new T.Shape()
 for(let i=0;i<14;i++){let u=TAU*i/14,d=r*(.874+rand()*.17);let a=[d*cos(u),d*sin(u)*.816];if(i)shape.lineTo(...a);else shape.moveTo(...a)}
 shape.closePath()
 let plate0=extrude(g,snow,shape,r*.273,0,0,0,.041)
 plate0.rotation.x=pi*.5
 for(let i=0;i<7;i++){
 let theta=i*2.389,dist=.48*r*rand()
 let s=ball(g,powder,sin(theta)*dist,r*.138,cos(theta)*dist,r*(.083+.11*rand()),r*.012,r*.132)
 s.rotation.y=theta
 }
 g.rotation.y=angle
 return g
}
function b20salt(kind,portion,gas=false){
 extra.micro=t=>{
 let n=kind==='Ca'?3:2,particles=[],u=portion(t)
 for(let j=0;j<6;j++){
  let y=floor(j/3),x=j%3-1
  let f=ease(u,(j%3)*.12+(1-y)*.392,(j%3)*.12+(1-y)*.392+.354)
  for(let r=0;r<n;r++){
   let key0=r?'OH':kind,theta=j*2.391+r*4.937
   let x0=x*1.814+(r===0?-.489:.442),x1=x*2.865+(r===0?-.824:.774)+.157*sin(theta+4.31*t)
   let y0=(y-.5)*(n===3?1.964:1.334)+(n===3&&r?(r-1.5)*.932:0)-(gas?.689:0)
   let y1=(y-.5)*2.252+(n===3&&r?(r-1.5)*1.017:0)+.215*cos(theta+t*5.161)-(gas?.427:0)
   particles.push([key0,lerp(x0,x1,f),lerp(y0,y1,f),lerp(.046*sin(theta),.785*sin(theta+3*t),f),r?.777:.91,.149*f,r===2?.349:2.931,.83*f])
  }
 }
 if(gas&&v===0)for(let i=0;i<5;i++){
 let h=ease(t,.041+.081*i,.382+.145*i)*u
 particles.push(['W',(i-2)*1.737+.279*sin(i+6*t),1.699+.192*cos(6*t+i)-1.068*h,.321+h*.578,.641,.191,i*.82])
 }
 return {title:gas?'气相与固体表面':n===3?'溶解与剩余':'观察溶解',keys:gas?[kind,'OH','W']:[kind,'OH'],particles,wet:!gas&&t>.033,text:gas?(v?'干燥对照中，白片表面没有明显液膜。':u>.06?'水来自周围空气。部分离子进入表面的液膜。':'观察悬在白色固体上方的水分子。'):n===3?(u>.72?'溶解的 Ca²⁺ 与 OH⁻ 数量比为 1∶2。':'放大局部。溶解部分与未溶部分要区分。'):'水中分散的 Na⁺ 与 OH⁻ 数量比为 1∶1。'}
 }
}
function b20dews(){
 let o=setScene(1,10.379,6.767,1.617,-.183,.493)
 let humid=[1,0,0][v],u=t=>humid*ease(t,.061,.988),q=t=>ease(u(t),.31,.988)
 const g=group(o,-.699,0,.176)
 let board=plate(g,0,0,6.603,5.279,teal)
 box(board,mat(0x102d35,.024,.792,{bumpMap:rough,bumpScale:.013}),0,.341,0,6.19,.114,4.969,.05)
 for(let j of [-1,1])for(let d of [-1,1])screw(board,j*2.931,.402,d*2.322,.091)
 let watch=group(g,0,.384,0)
 for(let r of [1.334,1.386,2.144])hoop(watch,steel,0,.029,0,r,.02)
 let rim=lathe(watch,glassMat(.086,0xc2ebff,.676),0,.027,0,[[0,0],[.838,.016],[1.21,.046],[1.823,.18],[2.251,.415],[2.432,.586],[2.435,.628],[2.397,.648],[2.264,.496],[1.787,.249],[1.111,.118],[.617,.082],[0,.078]])
 rim.renderOrder=9
 hoop(watch,glassMat(.695),0,.667,0,2.42,.039).renderOrder=10
 let glaze=glassMat(.197,0x6bb8dc,.531);glaze.roughness=.081;glaze.clearcoat=1
 let lake=ball(watch,glaze,0,.191,0,1,.111,1)
 lake.renderOrder=8
 act(t=>{let a=q(t);lake.scale.set(a*1.815,.126*a,1.406*a);lake.visible=a>.015})
 for(let [x,z,r,angle] of [[-.773,.392,.808,.346],[.778,.469,.814,-.354],[-.134,-.834,.797,-.128]]){
  let chip=group(watch,x,.159,z)
  let flake=b20flake(chip,0,.131,0,r,angle)
  let skin=ball(flake,glassMat(.12,0x94d7ea,.478),0,.081,0,r*1.023,.142,r*.837);skin.renderOrder=11
  let pool=ball(chip,glaze,0,.031,0,r,.101,r);pool.renderOrder=7
  let seeds=range(24,i=>[rand(),rand(),rand()]),bead=seedMesh(flake,24,glaze,ballG)
  bead.b.renderOrder=14
  act(t=>{
    let a=u(t),s=1-q(t)*.764
    flake.scale.set(s,s*.956,s);flake.position.y=.101*s
    skin.scale.set(r*(1.011-.1*s),.034+.107*a,r*.778);skin.visible=a>.126
    pool.scale.set(r*a*1.61,.159*a,r*a*1.41);pool.visible=a>.036
    bead.update(i=>{let [d,y,b]=seeds[i],l=TAU*y,rr=sqrt(d)*r*.763,size=(.027+.069*b)*ease(a,b*.121,b*.22+.531)
     return [rr*cos(l),.113+size*.27,rr*sin(l)*.795,size,size*.873,size]})
  })
 }
 // The closed specimen has a transparent desiccator with a sealed lid.
 if(v===2){
  let cover=lathe(watch,glassMat(.112),0,0,0,[[2.501,.146],[2.568,.255],[2.586,1.41],[2.456,1.602],[1.932,1.979],[.507,2.114],[0,2.13]])
  cover.renderOrder=16
  hoop(watch,rubber,0,.126,0,2.532,.097)
  cy(watch,steel,0,2.183,0,.353,.087);grip(watch,0,2.349,0,.237,.276,teal)
 }
 const meter=group(o,2.971,0,-1.284)
 cy(meter,navy,0,.178,0,1.285,.314)
 hoop(meter,brass,0,.218,0,1.289,.023)
 cy(meter,chrome,0,1.221,0,.114,1.942)
 const face=group(meter,0,2.683,0)
 face.rotation.set(-.126,-.142,0)
 cy(face,teal,0,0,0,1.373,.571,'z');ring(face,brass,0,0,.316,1.308,.075)
 cy(face,ivory,0,0,.316,1.244,.068,'z')
 for(let i=-12;i<=12;i++){
 let a=i*.151
 box(face,i>4?blue:navy,sin(a)*1.039,cos(a)*1.039,.36,i%3?.028:.054,i%3?.096:.214,.022).rotation.z=-a
 }
 let arrow=group(face,0,0,.43);arrow.rotation.z=v===0?-1.096:1.226
 rod(arrow,wine,[0,-.274,0],[0,.964,0],.071,.011)
 cy(face,brass,0,0,.466,.143,.074,'z')
 card(face,0,-.542,.382,1.586,.427,v===0?'潮湿':v===1?'干燥':'内腔干燥','#fbf1d8','#153b42',.75)
 let cover=ball(face,glassMat(.088),0,0,.397,1.221,1.221,.116);cover.renderOrder=16
 const tongs=group(o,3.061,.254,1.206)
 tongs.rotation.y=1.343
 linen(o,3.132,1.215,1.874,3.855,0x463831,.104)
 for(let i of [-1,1]){
 let pts=[[-1.787,0,.036*i],[-1.254,.061,.169*i],[-.569,.181,.196*i],[1.446,.326,.069*i],[1.687,.343,.027*i]]
 for(let j=1;j<pts.length;j++)rod(tongs,steel,pts[j-1],pts[j],j===1?.043:.096,j===1?.095:.076)
 for(let k=0;k<8;k++)box(tongs,chrome,.486+k*.095,.321,.116*i,.044,.089,.143,.017)
 }
 displayAt(g,0,.541,2.686,2.947,.541,t=>v===2?'密封  NaOH':'NaOH  白色片状')
 runPart(watch,'表面皿',.483,-.799,.588,-92,-79)
 select(meter,'湿度表','切换空气环境，比较相同时刻。')
 select(tongs,'镊子','用镊子夹取，不能用手接触。拖动看样品变化。',start)
 focus('表面水膜',[-.817,.737,.29],.409,-.37,.464)
 b20salt('Na',t=>.802*u(t),true)
 extra.diagram=t=>[u(t),q(t)]
 extra.rows=t=>[['环境',opt()],['样品','NaOH'],['表面',u(t)>.161?'有液膜':u(t)>.018?'小水珠':'干燥'],['白片',q(t)>.04?'逐渐变小':'基本不变']]
 extra.note=t=>v?'控制空气中的水分，比较白片边缘。模型只观察短时间内的吸水现象。':u(t)<.189?'苛性钠、火碱、烧碱都是 NaOH。观察白片边缘的水珠。':'固体吸收空气中水分，表面潮湿并逐渐溶解，叫作潮解。短时示意忽略 CO₂。'
}
function b20heat(){
 let o=setScene(3,10.137,7.501,2.926,-.178,.224)
 let sample=v!==2,water=t=>ease(t,.058,.359)*(v===1?1:.656),solute=t=>sample?ease(t,.121,.617):0
 let tp=t=>20+solute(t)*(v===1?8:14)*(1-.373*ease(t,.648,1))
 let t0=t=>water(t)>.222?'20 ℃':'待测',t1=t=>water(t)>.222?num(tp(t),1)+' ℃':'待测'
 const pl=plate(o,0,0,8.471,3.384,teal)
 box(pl,ivory,0,.593,0,8.346,.693,3.197,.159)
 for(let j of [-1,1]){
 let x=j*2.242
 let test=vial(o,x,.972,0,1.032,4.352,'tube')
 hoop(o,navy,x,1.116,0,.719,.101)
 for(let y of [.943,1.00])hoop(o,steel,x,y,0,1.123,.051)
 let arm=group(o,x,0,-1.204)
 cy(arm,chrome,0,3.362,0,.083,5.081)
 for(let y of [1.076,4.469,5.762]){
 cy(arm,teal,0,y,0,.152,.319);nut(arm,0,y,.121,.067,brass,'z')
 }
 for(let d of [-1,1]){
 let pts=range(16,i=>[x+d*1.098*sin(.137*i),4.469,-1.098*cos(.137*i)])
 tube(o,steel,pts,.064);tube(o,green,pts.slice(9),.077)
 }
 let probe=tempProbe(test,.326,.487,.022,5.214,t=>j<0?tp(t):20)
 for(let n=0;n<=4;n++)card(probe,-.087,5.214*(.13+.082*n),.011,.216,.16,String(n*10),'#fffcef','#222d3b',.844)
 rod(o,chrome,[x,5.766,-1.204],[x+.326,5.766,0],.059)
 cy(o,brass,x+.326,5.766,0,.176,.206)
 let stuff=fluid(test,.967,3.571,0x92cde9,.37,.057,true)
 act(t=>{let w=water(t)
 stuff.a.scale.y=max(.001,w);stuff.a.visible=w>.011
 })
 if(j<0&&sample){
 for(let n=0;n<3;n++){
 let s=b20flake(test,-.179+n*.139,.266+n*.124,.12*cos(n*2.222),.477,n)
 act(t=>{let f=1-solute(t);s.position.y=.142+(.178+n*.102)*f;s.scale.setScalar(f);s.visible=f>.03})
 }}
 const line=[[-.09*j,5.83,-1.227],[x*.634,5.833,-1.241],[x-.429,5.913,-.624],[x-.427,5.652,-.067]]
 tube(o,steel,line,.076,51)
 cy(o,teal,x-.427,5.666,-.067,.119,.213)
 let fill=cy(test,glassMat(.59,0xb7eaff),-.426,3.224,-.068,.077,1)
 act(t=>{let top=.061+water(t)*3.571
 fill.visible=t>.062&&t<.36;fill.scale.y=4.612-top;fill.position.y=(4.612+top)/2})
 panel(pl,x,.739,1.591,j<0&&sample?'NaOH':'空白水样',navy,2.629)
 displayAt(pl,x,.346,1.729,2.631,.431,j<0?t1:t0)
 if(j<0)runPart(test,'样品管',1.733,-.268,.486,-66,-83)
 else select(test,'水样','只改变左管的样品，比较两支温度计。')
 select(probe,'温度计','拖动查看温度的升降。',start)
 }
 let water0=group(o,0,0,-1.219)
 cy(water0,chrome,0,3.251,0,.098,4.724)
 cy(water0,ivory,0,5.768,0,.383,.33)
 let dial0=valve(water0,0,5.739,.437,.485,water,teal)
 select(dial0,'加水阀','切换加水量或去掉左管碱片。')
 cy(water0,brass,0,6.012,0,.339,.202)
 let bottle0=lathe(water0,glassMat(.236),0,6.075,0,[[.239,0],[.727,.198],[.747,.671],[.719,.731],[.233,.821],[0,.821]])
 let vol=fluid(water0,.68,.516,0x44b5dc,.617,6.235)
 act(t=>{vol.a.scale.y=max(.027,1-water(t))})
 hoop(water0,steel,0,6.79,0,.736,.037)
 focus('样品与探头',[-2.222,2.181,.061],.387,.276,.231)
 if(sample)b20salt('Na',solute)
 extra.diagram=t=>[water(t),solute(t),tp(t),t1(t),t0(t)]
 extra.rows=t=>[['样品管',t1(t)],['空白管',t0(t)],['温差示意',water(t)>.222?num(tp(t)-20,1)+' ℃':'待测'],['固体',sample?solute(t)<.99?'仍有白片':'已溶解':'未放入']]
 extra.note=t=>!sample?'两管均只加相同的水。用空白管排除加水本身造成的变化。':t<.31?'试管预先放入碱片。水浸没探头后，留意左边温度变化。':t<.656?'NaOH 易溶于水，溶解时放出热量。数值为模拟温度，水量改变时温升也会改变。':'与空白管比较，样品温度升高后因散热回落，不能只看最终温度。'
}
function b20lime(){
 let o=setScene(2,10.342,6.86,2.578,.169,.289),trace=v===1
 let w=t=>ease(t,.016,.279),stirred0=t=>ease(t,.229,v===2?.994:.616),settle=t=>v===2?0:ease(t,.618,.971)
 let dissolve=t=>ease(t,.044,.512)*(trace?1:.271)
 let suspension=t=>ease(t,.116,.408)*(1-dissolve(t))*(1-settle(t)),cloud=t=>suspension(t)>.055
 let state=t=>w(t)<.07?'尚未加足':cloud(t)?'浑浊':dissolve(t)>.94?'澄清':'上层澄清'
 let main=group(o,-.381,0,0)
 let shape=vial(main,0,.238,0,1.944,3.967,'plain')
 cy(main,navy,0,.108,0,2.139,.209)
 hoop(main,brass,0,.169,0,2.135,.017)
 let li=fluid(shape,1.865,2.816,0xb4deef,.32)
 const opaque=mat(0xfffdf3,.013,.721,{transparent:true,depthWrite:false,opacity:0,emissive:0xfffcf9,emissiveIntensity:.298})
 let milkBody=cy(shape,opaque,0,1.497,0,1.837,2.73)
 milkBody.renderOrder=6
 let seeds=range(388,i=>[rand(),rand(),rand(),rand(),rand()])
 let grains=seedMesh(shape,388,snow,new T.DodecahedronGeometry(1,0))
 act(t=>{
 let milkiness=clamp(suspension(t)*1.334)
 opaque.opacity=.917*milkiness;milkBody.scale.y=w(t);milkBody.position.y=.137+1.369*w(t)
 li.a.visible=w(t)>.001;li.a.scale.y=max(w(t),.001)
 for(let m of [li.m,li.top.material]){m.color.set(0xc4e2ef).lerp(col(0xfffef3),milkiness);m.opacity=.256+.614*milkiness}
 grains.update(i=>{
 let [f,r,a,b,c]=seeds[i],theta=a*TAU+stirred0(t)*18.422
 let lift=ease(t,.138,.474)*(1-ease(settle(t),f*.481,.57+f*.43))
 let dist=sqrt(r)*(trace?.844:1)*(1.17+.471*lift+.396*settle(t))
 let y=.192+(1-r)*.376*b*(trace?.54:1)*(1-.669*settle(t))+(1.979*f+.212*sin(7*stirred0(t)+a))*lift
 let s=(.034+.066*c)*(trace?.564:1)*max(.0001,1-ease(dissolve(t),f*.611,.389+.611*f))
 return [dist*cos(theta),y,dist*sin(theta),s,s*.787,s,a,theta,f]})
 })
 let pivot=group(shape,0,.317,0),rod0=stirred(pivot,.831,0,0,4.774);rod0.rotation.z=-.134
 act(t=>pivot.rotation.y=.151+TAU*4.059*stirred0(t))
 let source=bottle(o,3.539,0,-.618,1.059,3.891,'熟石灰','Ca(OH)₂',0x37686e,navy)
 let spoon=spatula(o,3.51,.519,1.331,()=>1,1.701)
 spoon.rotation.y=pi
 linen(o,3.114,1.597,3.029,1.622,0x285368,.074)
 let reservoir=graduate(o,-3.79,0,-.51,.569,4.984,50,t=>30*(1-w(t)))
 let line=[[-3.79,.794,-.493],[-3.017,.751,-1.076],[-2.773,3.92,-1.092],[-2.448,4.893,-.663],[-1.721,4.537,.05]]
 tube(o,glassMat(.394),line,.096,64)
 let pump=group(o,-2.911,.756,-.944)
 cy(pump,navy,0,0,0,.336,.356,'z');cy(pump,steel,0,0,.182,.254,.062,'z')
 let vane=group(pump,0,0,.216)
 for(let i=0;i<3;i++){let spoke=group(vane);spoke.rotation.z=TAU*i/3;cy(spoke,teal,0,.127,0,.058,.047,'z')}
 cy(vane,brass,0,0,.012,.067,.042,'z')
 box(pump,teal,0,-.485,0,.404,.527,.378,.031)
 act(t=>vane.rotation.z=-w(t)*3*TAU)
 cy(o,brass,-1.721,4.5,.046,.108,.193)
 let faucet=cy(o,glassMat(.567,0xa2e4ff),-1.721,2.397,.051,.089,1)
 act(t=>{let top=.356+2.816*w(t);faucet.scale.y=4.418-top;faucet.position.y=(top+4.418)/2;faucet.visible=t>.018&&t<.281})
 curved(shape,1.953,2.071,2.611,.91,(g,W,H)=>{
 g.fillStyle='#253845';g.font='bold 195px Arial';g.textBaseline='middle'
 for(let i=1;i<=12;i++){
 let Y=H*.913-i*H*.068;g.fillRect(44,Y,i%4?144:317,13)
 if(i%4===0)g.fillText(i*2.5,426,Y)}
 g.fillText('mL',335,H*.949)
 },-.6)
 runPart(rod0,'玻璃棒',4.047,.141,0,71,-48)
 select(shape,'悬浮物','拖动回看粉末分散和沉降。',start)
 select(source,'熟石灰','切换样品用量与搅拌条件。')
 select(reservoir,'30 mL 水','拖动控制加水和静置。',start)
 focus('杯底与上层',[-.282,1.742,.181],.489,.351,.183)
 b20salt('Ca',dissolve)
 extra.diagram=t=>[w(t),suspension(t),dissolve(t),settle(t),state(t)]
 extra.rows=t=>[['加水',num(w(t)*30,1)+' mL'],['烧杯',state(t)],['未溶固体',dissolve(t)>.995?'未见':'仍有'],['操作',w(t)<1?'加水':v===2||t<.618?'搅拌':'静置']]
 extra.note=t=>t<.312?'白色粉末是熟石灰，也叫消石灰。向烧杯中加 30 mL 水。':trace?'微量样品可全部溶解，得到澄清石灰水。微溶不等于完全不溶。':settle(t)>.821?'上层澄清液是石灰水。底部仍有未溶的 Ca(OH)₂。':'含较多未溶熟石灰颗粒的浑浊体系叫石灰乳或石灰浆。'
}
// @more
