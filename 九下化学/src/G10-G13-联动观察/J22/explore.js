// Industrial wastewater line. Keep material transport and the nominal acid/base balance separate.
function plant22(){
 const o=setScene(4,13.44,7.23,3.119,-.133,.315)
 const dosage=dial(v===2?'加水档位':'投加量',50,150,100,'%',5)
 const feed=t=>ease(t,.022,.278),dose=t=>ease(t,.244,.672),transfer=t=>ease(t,.738,.961)
 const ratio0=t=>v===2?0:dose(t)*dosage()/100,rem=t=>1-ratio0(t),shade=v===1?0x329aa1:0x6eabba,stage=t=>t<.278?'进水':t<.682?'调节':t<.742?'混合':t<.961?'取样':'待检'
 const trend=t=>t<.245?'原水':abs(rem(t))<.001?'理论配平':(rem(t)>0)!==(v===1)?'酸过量':'碱过量'
 const water0=paint(0x125563)
 const floor0=plate(o,0,0,12.648,5.668,navy)
 box(floor0,iron,0,.296,0,12.36,.06,5.569,.031)
 for(let j=0;j<14;j++)box(floor0,steel,0,.331,(j-6.5)*.374,12.211,.019,.031)
 for(let sign of [-1,1]){
  rail(o,sign*4.26,.345,-2.61,3.582,5)
  for(let x of [2.881,4.937]){
   box(floor0,teal,sign*x,.449,-1.95,.812,.231,1.018,.047)
   cy(floor0,chrome,x*sign,.845,-1.95,.137,.649)
  }
 }
 const tank=(x,r,h,z,label,clr,volume)=>{
  let g=group(o,x,.345,z)
  for(let s of [-1,1])for(let d of [-1,1]){
   let dx=s*r*.633,dz=d*r*.633
   box(g,steel,dx,.341,dz,.208,.68,.207,.038)
   box(g,navy,dx,.081,dz,.392,.15,.383,.035)
   screw(g,dx+.132,.154,dz,.032)
  }
  cy(g,steel,0,.685,0,r+.031,.19)
  const chamber=vial(g,0,.778,0,r,h,'plain')
  let liq=waterFill(chamber,r-.068,h-.32,volume,clr,.563)
  for(let y of [.865,h+.59]){
   cy(g,teal,0,y,0,r+.078,.13)
   hoop(g,steel,0,y+.046,0,r+.075,.033)
   for(let j=0;j<14;j++){let q=TAU*j/14;cy(g,brass,(r+.027)*sin(q),y+.084,(r+.027)*cos(q),.044,.078,'y',.044,6)}
  }
  for(let j=0;j<6;j++){
   let q=TAU*(j+.5)/6,dx=(r+.025)*sin(q),dz=(r+.025)*cos(q)
   cy(g,steel,dx,h*.5+.716,dz,.032,h-.255)
  }
  panel(g,0,.676,r+.048,label,navy,r*1.732)
  return {g,liq,chamber}
 }
 let src=tank(-4.563,1.306,3.029,-.33,v===1?'碱性废水':'酸性废水',shade,t=>.917-.676*feed(t))
 cy(src.g,steel,0,3.758,0,1.365,.107)
 cy(src.g,teal,0,3.943,0,.556,.261)
 hoop(src.g,brass,0,4.061,0,.561,.034)
 const body=tank(.036,1.843,3.173,.186,'中和池',shade,t=>.106+.526*feed(t)+.103*dose(t)*dosage()/100-.438*transfer(t))
 act(t=>{
  body.liq.m.color.copy(col(shade)).lerp(col(v===0?0xc9cec0:v===1?0x9bc6cf:0x94c9d4),dose(t)*min(1,dosage()/100))
 })
 const sample=tank(4.597,1.329,2.47,-.208,'待检池',v===0?0xc9cec0:0x99c6d1,t=>transfer(t)*.789)
 let path0=[[-4.623,1.728,.896],[-4.628,1.827,1.682],[-4.256,1.923,2.025],[-3.137,1.923,2.023],[-2.837,1.727,1.672],[-2.836,1.727,.635],[-2.445,1.727,.311],[-1.676,1.727,.31]]
 pathWater(o,path0,feed,shade,.132)
 let path1=[[1.805,1.6,.24],[2.45,1.6,.241],[2.72,1.6,.69],[2.72,1.6,1.535],[3.146,1.848,1.908],[4.005,1.848,1.914],[4.538,1.6,1.544],[4.539,1.6,1.057]]
 pathWater(o,path1,transfer,0x49bfd3,.127)
 for(let [x,h,z] of [[-3.462,1.923,2.023],[3.384,1.848,1.905]]){
  const g=group(o,x,h,z)
  cy(g,teal,0,0,0,.231,.42,'x')
  for(let side of [-1,1])cy(g,brass,.226*side,0,0,.261,.068,'x')
  cy(g,steel,0,.235,0,.065,.245)
  const wheel=valve(g,0,.377,.138,.231,x<0?feed:transfer,red)
 }
 let stir=group(body.g,0,0,0)
 cy(stir,steel,0,2.855,0,.084,3.201)
 for(let y of [1.252,2.011]){
  for(let j=0;j<4;j++){let blade=group(stir,0,y,0);blade.rotation.y=pi*j*.5;box(blade,chrome,.644,0,0,1.21,.279,.104,.046).rotation.x=.49}
  cy(stir,brass,0,y,0,.152,.321)
 }
 act(t=>stir.rotation.y=TAU*8*ease(t,.131,.833))
 const cover=group(body.g,0,3.978,0)
 box(cover,chrome,0,0,0,3.954,.101,.832,.032)
 for(let x of [-1.613,1.613])for(let z of [-.257,.257])screw(cover,x,.064,z,.08)
 cy(cover,steel,0,.131,0,.599,.153)
 cy(cover,teal,0,.619,0,.427,.846)
 for(let i=0;i<22;i++){let q=i*TAU/22;box(cover,teal,.46*sin(q),.599,.46*cos(q),.053,.674,.088,.013).rotation.y=q}
 cy(cover,navy,0,1.071,0,.481,.188);hoop(cover,chrome,0,.995,0,.477,.021)
 let hopper=group(o,-2.59,0,-1.002)
 for(let x of [-.431,.431]){
  cy(hopper,steel,x,2.626,-.637,.054,4.561)
  cy(hopper,navy,x,.658,-.637,.14,.636)
  rod(hopper,chrome,[x,4.566,-.637],[x,5.123,0],.04)
 }
 cy(hopper,teal,0,4.973,0,.217,.923,'y',.746)
 cy(hopper,steel,0,5.87,0,.741,.868)
 cy(hopper,teal,0,6.332,0,.819,.109);hoop(hopper,brass,0,5.47,0,.753,.022)
 panel(hopper,0,5.896,.734,['熟石灰','稀硫酸','水'][v],navy,1.55)
 const wheel=valve(hopper,0,4.76,.444,.356,t=>dosage()/100,orange)
 const pathDose=[[-2.587,4.554,-1.002],[-2.579,4.385,-1.002],[-2.251,4.273,-1.002],[-1.445,4.274,-1.002],[-1.107,4.114,-.99],[-1.093,3.799,-.988]]
 pathWater(o,pathDose,dose,v===0?0xfaf9e5:0x6eb9d3,.114)
 let beads=seedMesh(o,64,v===0?ivory:glassMat(.66),ballG)
 act(t=>{
  let top=1.247+body.liq.a.scale.y*2.853
  beads.b.visible=dose(t)>.01&&dose(t)<.997
  if(beads.b.visible)beads.update(i=>{let u=(i*.381+t*6.931)%1;return [-1.093+.116*u*sin(i*1.75),lerp(3.799,top,u*u),-.988+.13*u*cos(i*1.75),.034+.014*sin(i+12*t)]})
 })
 const sensor=probe22(sample.g,.331,1.103,0,2.57)
 const panel0=group(o,4.749,0,-1.414)
 cy(panel0,steel,0,2.668,0,.081,4.682)
 box(panel0,ivory,0,4.512,0,2.314,1.381,.481,.118)
 displayAt(panel0,0,4.629,.253,2.003,.578,t=>transfer(t)>.98?'等待检测':'尚未取样')
 for(let i=0;i<3;i++)cy(panel0,[teal,orange,red][i],(i-1)*.261,4.133,.252,.075,.095,'z')
 tube(o,rubber,[[4.928,4.235,-.208],[4.934,4.441,-.213],[5.469,4.453,-.303],[5.637,4.44,-.847],[5.621,4.451,-1.189]],.039)
 guided(wheel,v===2?'加水档位':'投加量',dosage,'%',10)
 runPart(body.g,'混合',1.764,.217,1.332,41,-69)
 select(src.g,'原水','点按切换废水和处理方法。')
 select(sample.g,'待检池','拖动查看取样前后，水质尚待检测。',start)
 focus('桨叶与进料',[-.447,2.567,.084],.514,.051,.298)
 extra.diagram=t=>[ratio0(t),rem(t),feed(t),dose(t),transfer(t),dosage()]
 extra.rows=t=>[['流程',stage(t)],['中和剂',v===2?'未加':num(ratio0(t)*100,1)+'%'],['理论剩余',t<.246?'待混合':num(abs(rem(t))*100,1)+'%'],['酸碱量比较',trend(t)]]
 extra.note=t=>t>.76?'待检池中的水还需检测其他污染物。理论配平也不能单独说明水质达标。':v===2?'加水只能稀释这批废水。调节加水档位，比较需要中和的酸量。':v===0?'H₂SO₄ + Ca(OH)₂ = CaSO₄ + 2H₂O。投加量按理论需量计。':'以 NaOH 为例，2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O。注意避免酸过量。'
}

function soil22(){
 const o=setScene(1,12.131,7.237,2.741,.084,.256)
 const init=4.5,final=[6.3,8.1,4.5][v],ready=t=>t>=.852,prep=t=>ease(t,.238,.471),test=t=>ease(t,.678,.859),disp=t=>ready(t)?final:t<.25?init:null
 const rich=mat(0x805238,.013,.914,{bumpMap:rough,bumpScale:.037}),loam=mat(0x5d3622,.02,.945,{bumpMap:rough,bumpScale:.064}),drain=mat(0xb08662,.035,.771,{bumpMap:rough,bumpScale:.066})
 const moss=mtl(0x858438,.78),root=mtl(0xe8bf81,.58),fine=mtl(0xe5d2a6,.74),stem=mtl(0x5a9637,.633),earth=[drain,rich,loam]
 const leafSkin=inkTex(192,432,(g,w,h)=>{
  let c=g.createLinearGradient(0,0,w,0)
  for(let [n,color] of [[0,'#99b73d'],[.33,'#568e35'],[.49,'#426f27'],[.51,'#529333'],[.78,'#7bb944'],[1,'#90aa38']])c.addColorStop(n,color)
  g.fillStyle=c;g.fillRect(0,0,w,h)
  for(let i=0;i<2400;i++){g.fillStyle=rand()>.4?'#ecfe9637':'#2538113d';g.fillRect(rand()*w,rand()*h,1+rand()*4,1+rand()*3)}
  for(let axis of [-1,1])for(let i=0;i<14;i++){
   g.strokeStyle='#d6de896e';g.lineWidth=1.74;g.beginPath();g.moveTo(96,h-i*31);g.quadraticCurveTo(96+axis*47,h-i*31-23,96+axis*(95-19*rand()),h-i*31-54);g.stroke()
  }
  g.beginPath();g.moveTo(96,h);g.lineTo(96,0);g.strokeStyle='#d8df86';g.lineWidth=4;g.stroke()
 })
 const skins=[0xd3e9ab,0x9cc08a,0xffffff,0xc4fbad].map(c=>mat(c,.023,.63,{map:leafSkin,bumpMap:leafSkin,bumpScale:.016,side:T.DoubleSide}))
 function leaf(o,a,h,bias,l,w,layer){
  let pivot=group(o,0,h,0);pivot.rotation.y=a
  let span=.266+.11*rand(),raise=.147+.153*rand()
  tube(pivot,stem,[[0,0,0],[span*.5,raise*.46,.016],[span,raise,0]],.024,11)
  let root0=group(pivot,span,raise,0)
  let geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
  for(let i=0;i<=14;i++)for(let j=0;j<=6;j++){
   let u=i/14,v1=(j-3)/3,x=u*l,bend=pow(sin(u*pi),.72)*w*(1-.365*u)
   let z=bend*v1+.044*sin(pi*u*1.24),y=u*bias+.269*l*sin(pi*u)-.146*u*u+.152*abs(v1)*sin(u*pi)+.044*v1*cos(u*9)+.032*sin(5*u+layer)*v1
   pos.push(x,y,z);uv.push(j/6,u)
   let n=i*7+j
   if(i<14&&j<6)idx.push(n,n+1,n+8,n,n+8,n+7)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
  mesh(root0,geo,skins[layer%4])
  root0.rotation.x=(rand()-.5)*.55
 }
 function garden(xx,index){
  const g=group(o,xx,0,0)
  plate(g,0,0,4.682,3.886,teal)
  box(g,oak,0,1.585,-1.692,4.4,2.648,.136,.029)
  for(let s of [-1,1]){
   box(g,oak,s*2.146,1.579,0,.138,2.619,3.457,.031)
   box(g,teal,s*2.175,1.583,1.802,.199,2.656,.176,.044)
   for(let h of [.497,1.584,2.642])screw(g,s*2.174,h,1.891,.065,'z')
  }
  for(let s of [-1,1])box(g,teal,0,2.884,s*1.756,4.611,.103,.174,.03)
  box(g,glassMat(.058,0xbae4db,.38),0,1.605,1.774,4.192,2.517,.036)
  const bands=[[.316,.435],[.75,.89],[1.632,1.125]]
  for(let i=0;i<3;i++){
   let [base,height]=bands[i]
   box(g,earth[i],0,base+.5*height,-.018,4.136,height,3.23,.026)
   seedMesh(g,i===2?475:228,[drain,moss,rich][i],new T.DodecahedronGeometry(1),n=>{
    let x=(rand()-.5)*4.081,y=base+height*rand(),r=.017+rand()*(i===0?.104:i===1?.041:.053)
    return [x,y,1.603+rand()*.022,r,.67*r,.81*r,rand(),rand(),rand()]
   })
  }
  seedMesh(g,510,rich,new T.DodecahedronGeometry(1),i=>[(rand()-.5)*4.08,2.772+rand()*.059,(rand()-.5)*3.166,.023+.081*rand(),.04+.049*rand(),.063+.05*rand(),i,rand(),rand()])
  for(let i=0;i<10;i++){
   let x=(i%2?1:-1)*(.061+.187*floor(i/2)),end=.491+rand()*.537
   let path=[[0,2.717,1.65],[x*.236,2.443,1.646],[x*.837,2.104,1.66],[x*1.267,1.67,1.658],[x*1.203+.084*sin(i),1.31,1.641],[x*1.66,end,1.644]]
   tube(g,root,path,.032+.013*rand(),28)
   for(let j=1;j<=4;j++){
    let [X,Y,Z]=path[j],w=(i%2?1:-1)*(.287+rand()*.431),height=.31+rand()*.367
    tube(g,fine,[[X,Y,Z],[X+w*.4,Y-.146,Z+.012],[X+w*.887,Y-height*.422,Z-.007],[X+w,Y-height,Z]],.012+.014*rand(),14)
    tube(g,fine,[[X+w*.4,Y-.146,Z+.011],[X+w*.548,Y-.184,Z+.022],[X+w*.511,Y-.419,Z+.014]],.009,12)
   }
  }
  // The exposed root plane lies just inside the transparent face.
  const crop=group(g,0,2.841,.222)
  tube(crop,root,[[0,.085,0],[0,-.153,.514],[0,-.163,.893],[0,-.133,1.428]],.071,24)
  tube(crop,stem,[[0,-.021,0],[.043,.927,.024],[-.053,1.796,.003],[0,2.683,0]],.061,36)
  for(let i=0;i<12;i++){
   let f=i/12,q=i*2.421+.382+.304*index
   leaf(crop,q,.274+f*2.355,.118+.804*f,1.476-.831*f,.472-.168*f,i)
  }
  for(let x of [-1.987,1.995])box(g,brass,x,2.911,0,.038,.033,3.507)
  panel(g,0,.379,1.956,index?'处理组':'同批对照',navy,2.141)
  return g
 }
 const a=garden(-3.039,0),b=garden(3.039,1)
 const sample=group(o,0,0,1.379)
 plate(sample,0,0,1.331,1.385,navy)
 const glass=vial(sample,0,.315,0,.528,1.851,'plain')
 waterFill(glass,.496,1.257,t=>.188+.733*test(t),0xe1b674,.427)
 bed(glass,.361,.179,69,rich,.041)
 const electrode=probe22(sample,0,.595,0,2.321)
 const box0=group(sample,0,3.332,0)
 box(box0,teal,0,0,0,1.398,1.001,.581,.094)
 displayAt(box0,0,.119,.319,1.316,.532,t=>disp(t)==null?'等待复测':'pH '+disp(t).toFixed(1),'#a0f9dd')
 card(box0,0,-.278,.298,1.223,.241,'处理组 · 浸提液','#10655d','#f8fff3',.71)
 let tool
 if(v===2){
  tool=pipette(o,4.487,4.64,-.387,.01);tool.rotation.z=-.296
  stream(o,[[4.487,4.64,-.387],[4.487,4.031,-.387],[4.487,2.849,-.387]],prep)
 }else{
  tool=spatula(o,4.525,4.379,-.493,prep,1.904)
  tool.rotation.y=1.294
  falling(o,4.525,4.345,-.467,1.491,prep,snow,.461)
  const grains=seedMesh(o,129,powder,new T.DodecahedronGeometry(1))
  const seeds=range(129,i=>[rand(),rand(),rand(),rand()])
  act(t=>grains.update(i=>{let [a,z,r,delay]=seeds[i],scale=(.043+.035*r)*ease(t,.27+.1*delay,.465+.06*delay)*(1-.725*ease(t,.578,.856))
   if(!v&&i>52)scale=0
   return [4.476+.48*(a-.5),2.836+.09*rand22(i),-.387+.83*(z-.5),scale,scale*.92,scale,delay,i,r]}))
 }
 let mount=group(o,5.114,0,-2.403)
 cy(mount,navy,0,.133,0,.38,.246);cy(mount,chrome,0,2.513,0,.044,4.675)
 cy(mount,teal,0,4.656,0,.113,.24)
 if(v===2){
  rod(mount,chrome,[0,4.641,0],[-.443,5.129,2.016],.041)
  hoop(mount,teal,-.479,5.129,2.016,.106,.022)
 }else{
  let grip0=group(mount)
  const pos=V(1.617,0,0).applyEuler(new T.Euler(0,1.294,0)).add(V(4.525,4.379,-.493)).sub(mount.position)
  rod(grip0,chrome,[0,4.653,0],pos.toArray(),.048)
  ring(grip0,teal,pos.x,pos.y,pos.z,.152,.019)
  act(t=>{grip0.rotation.x=0
   let q=V(1.617,0,0).applyEuler(tool.rotation).add(tool.position).sub(mount.position)
   grip0.children[0].position.copy(V(0,4.653,0).add(q).multiplyScalar(.5))
   let r=q.clone().sub(V(0,4.653,0))
   grip0.children[0].scale.y=r.length()/pos.distanceTo(V(0,4.653,0))
   grip0.children[0].quaternion.setFromUnitVectors(V(0,1,0),r.normalize())
   grip0.children[1].position.copy(q)
   grip0.children[1].quaternion.setFromUnitVectors(V(0,0,1),V(1,0,0).applyEuler(tool.rotation))
  })
 }
 select(tool,'加料器','比较熟石灰用量或换成只加水。')
 select(a,'未处理对照','同批取样，点按切换右侧处理方式。')
 runPart(b,'观察根区',1.637,-.162,1.679,68,-53)
 select(sample,'浸提液','按相同取样和浸提条件制备。点按回看复测。',start)
 focus('根区与取样',[2.36,1.797,1.458],.469,.059,.139)
 extra.diagram=t=>[disp(t),init,final,prep(t),test(t),v]
 extra.rows=t=>[['同批对照','pH 4.5'],['处理后',ready(t)?'pH '+final.toFixed(1):'待复测'],['本题目标','6.0～7.0'],['模拟结果',!ready(t)?'待比较':final>7?'高于目标':final<6?'低于目标':'在目标内']]
 extra.note=t=>t<.258?'同批酸性土样的初始 pH 为 4.5。作物目标范围仅按本题设定。':t<.852?'示意时间已压缩。待样品平衡后，用相同方法复测浸提液。':v===1?'过量处理组超出目标范围。真实用量还取决于土壤缓冲能力。':v===2?'只加水的模拟组仍偏酸。保持取样和浸提条件相同。':'本组模拟读数进入目标区间，不能单凭 pH 判断产量。'
}
function rand22(i){return .5+.5*sin(i*3.714+1.24)}
