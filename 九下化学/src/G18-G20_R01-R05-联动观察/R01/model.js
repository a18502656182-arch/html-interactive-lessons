// 单元复习。第一至第三幕分别给出称量、查表、由多组证据推断的操作。
function model(){[wire01,solder01,activity01,forge01,ore01,rust01][k]()}
function wire01(){
 let o=setScene(2,10.34,6.886,2.251,-.157,.349)
 let vol=dial('体积',10,40,20,' cm³',10),rho=[9,2.7,10.5][v],sigma=[99,61,100][v],colors=[cu,al,metal(0xfcfaf2,.211,.93)],selected=colors[v]
 extra.inherit=true
 let mass=t=>t<.49?0:num(rho*vol(),1),weigh=t=>t<.15?'归零':t<.488?'放入':grams(mass(t))
 let rack=group(o,0,.008,-1.088)
 plate(rack,0,0,8.834,2.47,navy)
 for(let j of [-1,1])for(let z of [-.863,.863]){
  cy(rack,steel,4.02*j,.957,z,.089,1.445)
  for(let y of [.327,1.544])cy(rack,brass,4.02*j,y,z,.166,.125)
 }
 box(rack,oak,0,1.682,0,8.792,.272,2.425,.057)
 box(rack,navy,0,1.512,.946,8.838,.116,.299,.039)
 for(let j of [0,1,2]){
  let g=group(rack,(j-1)*2.802,1.822,0)
  cy(g,iron,0,1.156,0,.551,2.306)
  for(let y of [.134,2.19]){
   cy(g,j===v?teal:navy,0,y,0,1.189,.231)
   hoop(g,brass,0,y,0,1.186,.024)
   for(let a of range(6,i=>i*pi/3))cy(g,chrome,.958*sin(a),y+.116,.958*cos(a),.064,.034,'y',.063,6)
  }
  cy(g,brass,0,2.348,0,.518,.104)
  cy(g,rubber,0,2.404,0,.34,.014)
  hoop(g,chrome,0,2.416,0,.364,.022)
  cy(g,colors[j],0,1.153,0,1,1.824)
  for(let n=0;n<18;n++)hoop(g,colors[j],0,.303+n*.101,0,1,.053)
  let strip=group(g)
  tube(strip,colors[j],[[.973,.934,.344],[.981,.88,.704],[.857,.72,1.126],[.812,.329,1.164],[.819,-.043,1.297]],.05)
  for(let s of [-1,1])rod(g,brass,[s*.585,2.291,.957],[s*.585,1.732,1.112],.026)
  panel(g,0,1.678,1.118,['铜 Cu','铝 Al','银 Ag'][j],j===v?teal:navy,1.537)
  select(g,['铜线盘','铝线盘','银线盘'][j],'点按取这种线芯，拖动重看称量。',()=>j===v?start():setOption(j))
 }
 let bench=group(o,0,0,1.738)
 plate(bench,0,0,4.604,2.901,teal)
 box(bench,ivory,0,.589,0,4.515,.654,2.852,.127)
 box(bench,navy,0,.591,1.381,4.384,.527,.172,.067)
 displayAt(bench,-.188,.598,1.479,2.186,.462,t=>grams(mass(t)),'#a2ffe5')
 for(let x of [1.289,1.76])cy(bench,x>1.4?orange:teal,x,.586,1.479,.136,.116,'z')
 cy(bench,iron,0,.993,0,1.136,.189)
 cy(bench,steel,0,1.129,0,1.371,.183)
 hoop(bench,chrome,0,1.219,0,1.329,.027)
 select(bench,'电子秤','拖动秤盘放入或移走线圈，点按播放。',start)
 let sample=group(bench),turns=[]
 for(let i=0;i<20;i++){
  let a=hoop(sample,selected,0,.049+.096*(i%10),0,i<10?.805:.904,.049)
  turns.push(a)
 }
 act(t=>{sample.position.set((v-1)*1.58*(1-ease(t,.012,.366)),1.22+(1-ease(t,.091,.491))*1.735,0);turns.forEach((coil,i)=>coil.visible=i<vol()*.5)})
 select(sample,'待测线圈','点按更换线芯，拖动放下线圈。')
 focus('线圈与秤盘',[0,1.599,1.791],.563,-.161,.304)
 extra.diagram=t=>[vol(),rho,sigma,mass(t),weigh(t)]
 extra.rows=t=>[['线芯',opt()],['体积',vol()+' cm³'],['称量',weigh(t)],['相对导电性',String(sigma)]]
 extra.note=t=>t<.482?'称取裸线芯。后排是存线盘，前排秤盘上没有线轴。':rho+' g/cm³ × '+vol()+' cm³ ＝ '+grams(mass(t))+'。保持体积再换线芯。'
}
function solder01(){
 let o=setScene(0,10.292,6.81,2.015,-.049,.371)
 let target=[200,250,100][v],temp=t=>round(20+(target-20)*ease(t,.055,.81)),pts=[183,232,327],names=['焊锡','锡','铅'],phase0=(i,t)=>temp(t)>pts[i]?'液态':temp(t)===pts[i]?'熔点':'固态'
 let bench=group(o),hot=glow(0xe64818,.13)
 plate(bench,0,0,9.409,3.404,navy)
 box(bench,ivory,0,.819,0,9.196,1.128,3.313,.113)
 box(bench,iron,0,1.311,0,9.289,.222,3.354,.054)
 box(bench,teal,0,.788,1.637,9.125,.912,.128,.052)
 for(let x of [-4.202,4.202]){
  cy(bench,steel,x,1.983,-1.361,.081,3.411)
  for(let y of [1.479,3.502])cy(bench,brass,x,y,-1.361,.151,.171)
  cy(bench,iron,x,.819,1.734,.204,.169,'z')
  cy(bench,chrome,x,.819,1.843,.113,.118,'z')
 }
 box(bench,navy,0,3.499,-1.394,8.959,.771,.586,.118)
 displayAt(bench,0,3.509,-1.087,2.318,.598,t=>temp(t)+' ℃','#ffc776')
 for(let j=0;j<3;j++){
  let a=group(bench,(j-1)*2.947,1.417,.059)
  cy(a,navy,0,.141,0,1.233,.291)
  cy(a,iron,0,.299,0,1.034,.168)
  for(let h of [.404,.559,.714])hoop(a,hot,0,h,0,.91,.084)
  for(let s of [-1,1])cy(a,steel,1.094*s,.601,0,.072,.659)
  lathe(a,ivory,0,.773,0,[[0,0],[.989,0],[1.191,.102],[1.253,.311],[1.149,.323],[1.06,.191],[.96,.122],[0,.122]])
  hoop(a,brass,0,1.106,0,1.21,.035)
  let block=group(a,0,.895,0),m=metal([0xd6d4d2,0xeff0f2,0x727984][j],.264,.84)
  box(block,m,0,.434,0,1.107,.869,.968,.075)
  for(let n of [-.3,0,.3])box(block,iron,n,.873,0,.028,.015,.664,.006)
  let drop=group(a,0,.895,0)
  lathe(drop,chrome,0,0,0,[[0,0],[.847,0],[.911,.02],[.923,.093],[.853,.204],[.697,.292],[.495,.346],[.268,.381],[0,.398]])
  let probe=group(a,.716,0,-.721)
  cy(probe,steel,0,2.113,-.173,.061,.476,'z')
  cy(probe,brass,0,1.874,0,.115,.477)
  cy(probe,iron,0,1.242,0,.047,.955)
  cy(probe,chrome,0,.801,0,.061,.195)
  act(t=>{let s=ease(temp(t),pts[j],pts[j]+7);block.scale.set(1+s*.34,1-s*.98,1+s*.266);block.visible=s<.986;drop.scale.set(.41+.59*s,s+.001,.41+.59*s);drop.visible=s>.01})
  panel(a,0,-.774,1.719,names[j]+' · '+pts[j]+' ℃',navy,2.289)
  displayAt(a,0,-.313,1.719,1.578,.328,t=>phase0(j,t),'#ecffed')
  select(a,names[j]+'样盘','拖动比对三种相态，点按更改终温。')
 }
 let lamp=put(o,new T.PointLight(0xff7121,0,4.41),0,1.979,.811)
 act(t=>{let f=(temp(t)-20)/230;hot.color.set(0x31323b).lerp(col(0xff6a10),f);hot.emissiveIntensity=f*1.191;lamp.intensity=f*1.33})
 select(bench,'恒温台','拖动改变当前温度，点按暂停。',start)
 focus('焊锡与锡',[-1.411,2.511,.191],.573,-.058,.43)
 extra.diagram=t=>[temp(t),phase0(0,t),phase0(1,t),phase0(2,t),target]
 extra.rows=t=>[['温度',temp(t)+' ℃'],...names.map((m,i)=>[m,phase0(i,t)])]
 extra.note=t=>temp(t)===232?'纯锡正处于熔点，可能固液共存。':temp(t)<183?'同时升温。加热线圈的橙色只表示加热程度。':temp(t)>232?'焊锡和锡已超过各自的熔点，铅仍为固态。':temp(t)>183?'这份焊锡先熔化。再比较锡、铅的熔点。':'熔点处可能固液共存，仅凭温度不能判断熔化程度。'
}

function activity01(){
 let o=setScene(0,10.633,7.001,2.582,-.094,.218)
 let acid=v!==2,silver=v!==1,gas=t=>acid?ease(t,.191,.517):0,deposit=t=>silver?ease(t,.223,.792):0
 let rank=t=>acid&&t>.321?silver&&t>.513?'X ＞ Y ＞ Z':'X ＞ Y':silver&&t>.513?'Y ＞ Z':'等待证据'
 for(let j of [0,1]){
  let g=group(o,(j-.5)*4.677,0,0),a=j?teal:blue,visible=j?silver:acid
  plate(g,0,0,4.303,2.348,a)
  box(g,navy,0,2.598,-.963,3.906,4.598,.11,.066)
  for(let d of [-1,1]){
   cy(g,steel,d*1.976,2.596,-.533,.065,4.673)
   cy(g,brass,d*1.976,.369,-.533,.132,.193)
   cy(g,brass,d*1.976,4.849,-.533,.11,.359)
   box(g,a,d*1.975,3.735,-.178,.186,.138,1.302,.055)
  }
  box(g,a,0,3.731,-.553,4.047,.138,.362,.044)
  box(g,a,0,4.892,-.595,4.202,.464,.497,.064)
  panel(g,0,4.925,-.297,j?'AgNO₃ 溶液':'稀 H₂SO₄',a,2.451)
  select(g,j?'银盐样品架':'稀酸样品架','拖动重放，点按改变证据。')
  for(let n of [0,1]){
   let idx=j*2+n,name=['X','Y','Y','Z'][idx],x=(n-.5)*1.876
   let tube0=vial(g,x,.419,.203,.687,3.895,'tube')
   cy(g,iron,x,.364,.203,.522,.174)
   hoop(tube0,brass,0,3.314,0,.701,.055)
   for(let h of [-1,1])rod(tube0,steel,[h*.685,3.314,0],[h*.729,3.314,-.692],.046)
   let liq=fluid(tube0,.643,2.511,0x80d5ef,.229,.046,true)
   let sample=group(tube0,0,0,.06)
   box(sample,[iron,copper,copper,al][idx],0,1.004,0,.594,2.007,.163,.044)
   for(let h of [-.145,.145])box(sample,brass,h,1.922,.099,.051,.076,.021,.012)
   act(t=>{sample.position.y=.244+1.781*(1-ease(t,0,.274));sample.rotation.z=.043-.137*ease(t,.191,.311);liq.a.scale.y=1+.026*ease(t,0,.213)})
   if(idx===0){
    let seeds=range(67,i=>[rand()*.654-.237,rand(),rand()*.029+.031,rand()*.254+.095])
    let fizz=seedMesh(tube0,67,glassMat(.618),new T.SphereGeometry(1,9,8))
    fizz.b.renderOrder=9;fizz.b.castShadow=false
    act(t=>fizz.update(i=>{let [x,u,r,z]=seeds[i],h=(t*3.934+u)%1,sz=r*gas(t)*(.734+h*.261);return [x+.077*sin(21*h+u),.443+2.149*h,z,sz]}))
   }
   if(idx===2){
    for(let z=0;z<2;z++){
     let n0=111,a=range(n0,()=>[rand()*.675-.338,.06+rand()*1.691,rand()*1.89-.945,rand()*.086+.072,rand()*.071])
     let dendrites=seedMesh(sample,n0,z?al:chrome,new T.OctahedronGeometry(1))
     act(t=>dendrites.update(i=>{let [x,y,rot,h,b]=a[i],s=deposit(t);return [x,y,.095+s*b,s*.043,s*h,.094*s,b,4*y,rot]}))
    }
   }
   panel(g,x,.42,1.194,name,a,1.142)
   select(tube0,['X 与酸','Y 与酸','Y 与银盐','Z 与银盐'][idx],'点按改变可见证据，拖动观察金属表面。')
  }
  if(!visible){
   let gate=group(g,0,0,1.057)
   box(gate,navy,0,2.539,0,4.056,4.666,.193,.114)
   for(let b of [-1,1])box(gate,brass,b*1.921,2.539,.091,.067,4.377,.052,.021)
   for(let i=0;i<10;i++)box(gate,iron,0,.531+.401*i,.09,3.799,.031,.035,.012)
   panel(gate,0,2.63,.148,'遮去此组',a,2.801)
   select(gate,'遮板','点按同时观察两组。',()=>setOption(0))
  }
 }
 focus(silver?'析出银的金属片':'气泡与金属片',[silver?2.324:-2.324,2.038,.287],.462,-.092,.205)
 extra.diagram=t=>[acid,silver,gas(t),deposit(t),rank(t)]
 extra.rows=t=>[['稀硫酸',!acid?'已遮挡':t<=.321?'观察中':'X 放气'],['硝酸银',!silver?'已遮挡':t<.513?'观察中':'Y 析银'],['可推得',rank(t)]]
 extra.note=t=>t<.574?'同一代号代表同一种金属。先看现象，再判断谁能置换谁。':!acid?'仅知 Y 能置换银，Z 不能。X 的位置尚未确定。':!silver?'仅知 X 能置换出氢，Y 不能。Z 的位置尚未确定。':'Y 不能置换出氢，却能置换银。把两组证据用 Y 连接。'
}

