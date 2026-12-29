function model(){switch(k){case 0:return purple3();case 1:return pumps3();case 2:return metal3();case 3:return oxide3();case 4:return piston3();case 5:return blind3()}}
const hue3=(l,c,a)=>{for(let m of [l.m,l.top.material,l.rim.material])m.color.copy(c);l.m.opacity=a}
function drip3(o,x,y,z,h,fn,color,angle=.24,size=.79){
 const g=group(o,x,y,z),pip=pipette(g,0,0,0,-.18),m=mtl(color),drop=ball(g,m,0,0,0,.07)
 cy(pip,m,0,.93,0,.078,.894)
 pip.rotation.z=angle;pip.scale.setScalar(size)
 act(t=>{
  let f=fn(t),d=(3*f)%1
  g.visible=f>0&&f<1
  pip.position.y=.165*(1-sin(pi*f))
  drop.position.y=pip.position.y*(1-d)-h*d*d;drop.scale.set(.064,.106,.064)
 })
 return g
}
function yam(o,x,y,z,r,ang,tilt){
 let g=group(o,x,y,z)
 let skin=mat(0x7e374e,.02,.78,{bumpMap:rough,bumpScale:.125})
 let flesh=mat(0x922f73,.02,.69,{bumpMap:rough,bumpScale:.047})
 g.rotation.y=ang;g.rotation.x=tilt
 let a=lathe(g,skin,0,0,0,[[0,-1.53],[.25,-1.44],[.61,-1.11],[.94,-.42],[1,.04],[.97,.158],[0,.158]])
 a.rotation.x=pi/2
 let cut=cy(g,flesh,0,0,.168,.92,.044,'z')
 let raw=inkTex(512,512,(c,w,h)=>{
  c.fillStyle='#76215a';c.fillRect(0,0,w,h)
  for(let i=0;i<14700;i++){
   let a=rand()*TAU,b=sqrt(rand())*245,x=256+b*cos(a),y=256+b*sin(a)
   c.fillStyle=rand()<.34?'#edb2cd55':'#ad469a9c'
   c.fillRect(x,y,1+rand()*4,1+rand()*4)
  }
  for(let i=0;i<46;i++){
   let a=i*2.4,l=rand()*84+42;c.beginPath()
   for(let j=0;j<80;j++){
    let u=a+.12*sin(j*.068+a)+.021*rand(),b=241-l*j/80
    c.lineTo(256+cos(u)*b,256+sin(u)*b)
   }
   c.lineWidth=1+2*rand();c.strokeStyle='#efbaae89';c.stroke()
  }
 })
 mesh(g,new T.CircleGeometry(.886,64),mat(0xffffff,.01,.76,{map:raw,bumpMap:rough,bumpScale:.015}),0,0,.194)
 ring(g,mtl(0xe4b1ae),0,0,.192,.887,.027)
 let m=seedMesh(g,90,mtl(0xdfacc6),ballG)
 let u=range(90,()=>[rand()*TAU,rand()*.811])
 m.update(i=>[sin(u[i][0])*u[i][1],cos(u[i][0])*u[i][1],.195,.013,.009,.006])
 g.scale.set(r,r*.89,r);return g
}
function purple3(){
 let o=setScene(1,11.74,6.14,2.008,-.142,.298)
 let colors=[0xde1950,0x863896,0x078b64],names=['红','紫','绿'],test=[2,0,1][v],labels=['稀盐酸','蒸馏水','NaOH 溶液','盲样 X']
 let w=group(o,-3.991,0,0)
 linen(w,0,.034,2.82,3.93,0x23525e,.124)
 let dec=vial(w,0,.206,-.667,.924,2.614)
 fluid(dec,.854,1.672,0x73257d,.87)
 panel(w,0,1.596,.282,'紫薯汁',wine,1.61)
 yam(w,-.285,.831,1.35,.726,-.281,-.319)
 yam(w,.639,.61,1.59,.457,.386,-.287)
 select(w,'紫薯切面','点按回看紫薯汁对三种已知液体的作用。',()=>seek(.475))
 let rack=plate(o,1.52,.139,7.74,2.839,green)
 let X=[-2.723,-.985,.75,2.717],done=(t,i)=>ease(t,.08+.187*i,.26+.187*i)
 for(let i=0;i<4;i++){
  let s=i===3?test:i,x=X[i],a=vial(rack,x,.312,0,.726,2.304,'plain')
  let l=fluid(a,.668,1.387,0xeaf9ff,.38)
  hoop(rack,i===3?orange:chrome,x,.341,0,.755,.048)
  let holder=drip3(rack,x,2.93,0,1.172,t=>ease(t,.032+.187*i,.209+.187*i),0x74216f,.235,.875)
  let eddies=seedMesh(a,30,glassMat(.165,colors[s]),ballG)
  eddies.b.renderOrder=7
  act(t=>{
   let f=done(t,i);hue3(l,col(0xd8f4f7).lerp(col(colors[s]),f),.28+.45*f)
   eddies.b.visible=f>.001&&f<.998
   if(eddies.b.visible)eddies.update(j=>{
    let v=j/30,u=10*v+6*f,r=.412*f*v,d=.132*sin(f*pi)
    return [r*sin(u),1.494-(1.12*v+.115)*f,r*cos(u),d,d*1.55,d]
   })
  })
  panel(rack,x,.413,1.329,labels[i],i===3?teal:navy,1.65)
  select(a,labels[i],i===3?'点按更换盲样，观察与哪杯同色。':'拖动看显色顺序，点按停在本杯显色后。',i===3?undefined:()=>seek(.26+i*.187))
 }
 runPart(rack,'比色架',1.977,-1.08,0,-25,-83)
 focus('对比杯口',[1.51,1.32,.085],.686,.024,.654)
 extra.diagram=t=>[range(4,i=>done(t,i)),test,names,colors,done(t,3)>.993]
 extra.rows=t=>[['盲样编号','甲乙丙'[v]],['X 的颜色',done(t,3)>.993?names[test]+'色':'待观察'],['已知范围内',t>.92?['草木灰水','白醋','蒸馏水'][v]:'待核对']]
 extra.note=t=>t<.61?'三杯依次为酸性、中性、碱性参照。先记住颜色。':t<.92?'候选有白醋、蒸馏水和草木灰水。根据颜色预测，再拖到末尾核对。':'这份样品呈'+['酸性','中性','碱性'][test]+'。超出这三种候选物，单靠颜色不能确认物质名称。'
}


function pumps3(){
 let o=setScene(2,11.03,6.67,2.715,.113,.284)
 let base0=plate(o,0,0,10.051,3.751,navy)
 let vals=[4.5,5.5,8.5,9.5],pair=[[0,1],[2,3],[1,2]][v],names='abcd',shown=(t,i)=>ease(t,.12+i*.336,.402+i*.336)
 let xp=n=>-4.45+n*8.9/14,top=4.409
 let ruler=group(base0,0,top,-1.05)
 box(ruler,green,0,0,0,10.1,1.52,.19,.074)
 for(let s of [-1,1]){cy(base0,chrome,4.483*s,2.199,-1.055,.083,3.966);screw(ruler,s*4.77,.525,.1,.07,'z')}
 let colr=['#db4354','#cf6155','#ed813b','#e3a832','#e4c543','#bac645','#8fc554','#55ba75','#1ea883','#248aa0','#306db8','#5454ac','#6a499c','#583475','#441967']
 for(let n=0;n<15;n++){
  let x=xp(n),b=colr[n];card(ruler,x,.16,.101,.614,.463,n,b,n>3&&n<9?'#183642':'#fff',.715)
  box(ruler,ivory,x,-.2,.119,.022,.238,.018)
  if(n<14)box(ruler,ivory,x+.32,-.153,.118,.012,.113,.018)
 }
 panel(ruler,0,.693,.132,'25 ℃　·　pH',navy,2.137)
 box(ruler,brass,0,-.417,.153,9.25,.045,.057)
 for(let [i,n] of pair.entries()){
  let car=group(ruler,0,-.466,.257)
  box(car,orange,0,0,0,.197,.178,.154,.02);cy(car,orange,0,.249,0,.113,.222,'y',0)
  panel(car,0,-.176,.094,names[n],i?navy:teal,.455)
  act(t=>{car.position.x=xp(lerp(7,vals[n],shown(t,i)));car.visible=t>.119+i*.336})
 }
 for(let i=0;i<4;i++){
  let x=(i-1.5)*2.288,found=pair.indexOf(i),n=group(base0,x,.294,.467)
  cy(n,found<0?iron:brass,0,.079,0,.944,.131)
  let clr=[0xad6151,0xd68446,0x39ac94,0x1a739a][i]
  let m=new T.MeshPhysicalMaterial({color:clr,metalness:.03,roughness:.274,clearcoat:1})
  lathe(n,m,0,.146,0,[[0,.01],[.619,.01],[.73,.091],[.758,.24],[.706,1.7],[.698,1.774],[.64,1.954],[.497,2.092],[.297,2.178],[.284,2.281],[0,2.281]])
  for(let r of [.326,.396,1.854])hoop(n,milk,0,r,0,r>1?.701:.751,.017)
  cy(n,ivory,0,2.46,0,.311,.273);cy(n,chrome,0,2.72,0,.148,.283);hoop(n,brass,0,2.374,0,.314,.024)
  box(n,ivory,-.154,2.911,0,1.15,.157,.363,.073)
  cy(n,ivory,-.635,2.82,0,.097,.212)
  curved(n,.761,1.132,1.083,1.862,(c,w,h)=>{
   c.fillStyle='#f9f5e3';c.fillRect(0,0,w,h);c.fillStyle='#153743';c.textAlign='center'
   c.font='bold 136px Microsoft YaHei';c.fillText('洗 手 液',w/2,h*.315)
   c.font='bold 302px Georgia';c.fillText(names[i],w/2,h*.794)
   c.fillStyle='#cb922a';c.fillRect(0,h*.917,w,h*.031)
  })
  let led=displayAt(n,0,.263,1.209,1.89,.485,t=>found<0?'—':shown(t,found)>.999?'pH ≈ '+vals[i]:'待读',found===0?'#a7ffe6':'#ffd28e')
  select(n,'洗手液 '+names[i],'点按选择所在侧的一组，拖动比对 pH。',()=>setOption(i<2?0:1))
 }
 runPart(ruler,'pH 标尺',.14,2.95,.265,45,-55)
 focus('游标读数',[0,4.368,-.99],.76,.013,.024)
 extra.diagram=t=>[pair.map(i=>vals[i]),pair.map(i=>names[i]),shown(t,0),shown(t,1),colr]
 extra.rows=t=>[...pair.map((n,i)=>[names[n]+' 的 pH',shown(t,i)>.999?'约 '+vals[n]:'未读']),['比较',t>.808?['a 酸性较强','d 碱性较强','一酸一碱'][v]:'待比较']]
 extra.note=t=>t<.8?'pH＝7 对应 25 ℃ 中性。根据教材图上的箭头估读，数值用来比较。':['a、b 均小于 7，a 更小。','c、d 均大于 7，d 更大。','b、c 到 7 的距离相同，分居两侧。不能直接把 pH 做算术平均。'][v]
}
function metal3(){
 let o=setScene(0,10.33,7.05,2.88,-.122,.226)
 let frame=plate(o,0,0,7.59,3.65,green),bath=[['稀盐酸','HCl'],['稀硫酸','H₂SO₄'],['氯化钠溶液','NaCl']][v],sink=t=>ease(t,.011,.213)-.953*ease(t,.778,.979),attack=t=>v==2?0:ease(t,.222,.774)
 let bridge=group(frame,0,0,-.089)
 for(let s of [-1,1]){
  let x=s*1.757
  cy(frame,steel,s*3.53,3.102,-.91,.074,5.62);cy(frame,brass,s*3.53,.522,-.91,.169,.45)
  let a=vial(frame,x,.319,0,1.361,3.181)
  fluid(a,1.291,2.28,0xafdfed,.248)
  panel(frame,x,.387,1.811,s<0?'锌 · Zn':'铜 · Cu',s<0?teal:navy,2.467)
  select(a,'反应杯','点按换两杯中的同种液体。')
  let slab=group(bridge,x,0,0)
  let metal=box(slab,s<0?mat(0xa5aeba,.82,.37,{bumpMap:brush,bumpScale:.027}):cu,0,-1.58,0,1.151,2.81,.17,.05)
  for(let z of [-.128,.128])box(slab,graphite,0,-.288,z,.612,.53,.114,.034)
  screw(slab,0,-.295,.181,.094,'z')
  rod(slab,chrome,[0,-.013,0],[0,0,-.89],.076)
  card(slab,0,-.291,.204,.486,.347,s<0?'Zn':'Cu','#17414a','#fff',.74)
  cy(bridge,brass,s*3.53,0,-.812,.17,.382)
  select(slab,s<0?'锌片':'铜片','拖动看金属接触液体，点按切换液体。')
  if(s<0){
   let fizz=seedMesh(slab,114,glassMat(.565,0xd9f5ff),ballG);fizz.b.renderOrder=8
   let dots=range(114,()=>[rand(),rand(),rand()])
   act(t=>{
    let d=attack(t),scale=1-.152*d;metal.scale.x=scale
    fizz.b.visible=v!==2&&t>.192&&t<.814
    if(fizz.b.visible)fizz.update(j=>{
     let [x,h,sz]=dots[j],u=(h+t*2.71)%1,r=(.019+sz*.057)*sin(pi*u)*ease(t,.194,.263)*(1-ease(t,.744,.81))
     return [(x-.5)*1.035*scale,-2.86+u*1.554,.105+u*u*.31,r]
    })
   })
  }
 }
 box(bridge,teal,0,0,-.812,7.295,.248,.341,.038)
 displayAt(bridge,0,.103,-.531,2.356,.55,()=>bath[0])
 act(t=>bridge.position.y=5.78-1.864*sink(t))
 runPart(bridge,'金属横梁',0,-2.777,-.78,-38,-53)
 focus('锌片表面',[-1.753,1.939,.09],.419,.066,.184)
 extra.diagram=t=>[sink(t),attack(t),bath[0],t>.203&&t<.782&&v!==2]
 extra.rows=t=>[['液体',bath[0]],['锌片',t<.215?'观察中':v===2?'无明显变化':t<.8?'有气泡':'部分溶解'],['铜片',t<.215?'观察中':'无明显变化']]
 extra.note=t=>t<.205?'两片同时进入相同液体。只看铜片能判断是哪种液体吗？':v===2?'短时未见明显反应。两种稀酸都能使锌片冒泡。':(v?'Zn + H₂SO₄ = ZnSO₄ + H₂↑':'Zn + 2HCl = ZnCl₂ + H₂↑')+'。只看这两片金属还不能区分两种稀酸。'
 extra.micro=t=>{
  let r=attack(t),particles=range(5,i=>['Zn',-3.41+i*1.655,-1.55,.077,1.46])
  particles.push([r<.49?'Zn':'Z',-.145+r*1.705,-.517+1.318*r,0,1.146,.116])
  for(let s of [-1,1])particles.push([r>=.49?(s<0?'H2':'HI'):'HI',s*(2.057-1.831*ease(r,.0,.49)),.66+1.336*ease(r,.491,1),.13,v===2||r>=.49&&s>0?0:1.165,.378])
  if(v!==2)particles.push([v?'S4':'Cl',2.68,-.013,0,.9,.36])
  if(!v)particles.push(['Cl',-2.68,.062,0,.955,.36])
  return {title:'锌片局部',particles,keys:['Zn','HI','Z','H2',v?'S4':'Cl'],wet:true,text:v===2?'只示意金属表面，省去盐离子。':'一枚 Zn 变成 Zn²⁺，两个 H⁺ 生成 H₂。'}
 }
}


function oxide3(){
 let o=setScene(1,11.249,6.451,2.263,-.102,.311),rxn=t=>ease(t,.166,.827)*[1,0,.44][v]
 let desk0=plate(o,-.905,0,7.74,3.571,navy)
 let labels=['CuO','Fe₂O₃']
 for(let i=0;i<2;i++){
  let x=(i-.5)*3.667,c=vial(desk0,x,.331,0,1.47,3.14)
  let liquid=fluid(c,1.402,2.063,0xcce4f9,.32)
  let solids=seedMesh(c,331,i?rust:coal,new T.IcosahedronGeometry(1,0)),seeds=range(331,()=>[rand(),rand(),rand(),rand()])
  let agit=stirred(c,0,.33,0,4.187)
  let line=drip3(desk0,x-.47,3.762,.058,1.22,t=>ease(t,.016,.26),0xd9eefa,.136,.778)
  act(t=>{
   let a=rxn(t),u=ease(t,.083,.253),s=sin(pi*ease(t,.205,.792))
   liquid.a.scale.y=.811+.189*u;hue3(liquid,col(0xbddbe7).lerp(col(i?0xf6ac02:0x0378e7),a),.237+.395*a)
   agit.position.set(.591+.38*s*sin(47*t),.432+.213*u,.44*s*cos(47*t));agit.rotation.z=-.237+.124*s*sin(47*t)
   solids.b.visible=a<1
   if(a<1)solids.update(j=>{
    let [z,w,h,m]=seeds[j],an=w*TAU+s*h*6,rad=sqrt(z)*1.189,r=(.047+.125*m)*(1-ease(a,h*.778,h*.778+.215))
    return [sin(an)*rad,.21+h*.359*(1-z)+s*1.026*m,rad*cos(an),r,r*.84,r,j,an,m]
   })
  })
  panel(desk0,x,.42,1.815,labels[i],i?navy:teal,2.262)
  select(c,labels[i],'拖动观察固体和液体，点按比较用量。')
 }
 let b=bottle(o,4.132,.003,.08,1.005,3.493,v===1?'水':'稀硫酸',v===1?'对照':v===0?'足量':'不足量',v===1?0x176487:0x843929,v===1?teal:wine)
 select(b,'所加试剂','点按换水或减少酸量。')
 runPart(desk0,'反应台',1.54,.098,.24,-15,-74)
 focus('残余固体',[-.923,1.318,0],.618,.012,.409)
 extra.diagram=t=>[rxn(t),opt(),1-rxn(t)]
 extra.rows=t=>[['液体',opt()],['左杯',rxn(t)>.023?'蓝色溶液':'有黑粉'],['右杯',rxn(t)>.023?'黄色溶液':'有红棕粉'],['固体',rxn(t)>.995?'消失':'仍有']]
 extra.note=t=>t<.231?'两杯原来都有水和难溶的氧化物。示意中加快了反应。':v===1?'只加水振荡，短时分散的粉末会重新沉降。':'CuO + H₂SO₄ = CuSO₄ + H₂O。Fe₂O₃ + 3H₂SO₄ = Fe₂(SO₄)₃ + 3H₂O。'
}
function piston3(){
 let o=setScene(2,9.661,7.455,3.332,-.168,.179),frame=plate(o,0,0,8.141,3.239,green)
 let absorb=t=>ease(t,.134,.893),change=(t,j)=>absorb(t)*(j?[.82,.24,.589][v]:.24)
 for(let i=0;i<2;i++){
  let side=i?1:-1,x=side*1.939,a=vial(frame,x,.348,0,1.112,4.344,'plain')
  let liq=fluid(a,1.021,1.016,0x97deed,.386)
  cy(a,brass,0,.097,0,1.145,.157)
  for(let n=0;n<=16;n++){
   box(a,navy,-.02,1.28+n*.172,1.128,n%4===0?.446:.192,.017,.012)
   if(n%4===0)card(a,-.491,1.31+n*.172,1.028,.352,.199,n/4+'','#e3f0e7','#175256',.777)
  }
  let g=group(a)
  cy(g,steel,0,.119,0,1.052,.166)
  for(let z of [.014,.219])cy(g,rubber,0,z,0,1.074,.077)
  cy(g,al,0,1.449,0,.201,2.457);cy(g,chrome,0,2.668,0,.73,.112);cy(g,teal,0,2.779,0,.862,.152)
  hoop(a,brass,0,4.3,0,1.137,.044)
  let milky=seedMesh(a,366,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.717}),ballG)
  milky.b.renderOrder=8
  let s=range(366,j=>[sqrt(rand())*.931,rand()*TAU,rand()])
  act(t=>{
   let d=change(t,i),f=i&&v===2?absorb(t):0
   g.position.y=4.036-d*2.76
   hue3(liq,col(0x96dcea).lerp(col(0xfefdfc),f),.401+.52*f)
   milky.b.visible=f>.017
   if(milky.b.visible)milky.update(j=>[s[j][0]*sin(s[j][1]),.241+s[j][2]*.784,s[j][0]*cos(s[j][1]),.087*f])
  })
  panel(frame,x,.436,1.602,i?['NaOH 溶液','水','澄清石灰水'][v]:'水对照',i?navy:teal,2.677)
  select(a,i?'右量气筒':'左量气筒','拖动比较相同时间的活塞位置，点按更改右筒。')
  select(g,i?'右活塞':'左活塞','点按或拖动两组接触的时间。',start)
 }
 let y=group(frame,0,0,-1.263)
 cy(y,chrome,0,2.659,0,.097,4.778)
 box(y,teal,0,4.437,0,6.89,.234,.196,.025)
 for(let s of [-1,1])cy(y,chrome,s*1.939,4.436,.141,.107,.32,'z')
 panel(y,0,4.447,.29,'CO₂',navy,1.325)
 tag(y,'初始等量',4.58,.105,.204,19,-46)
 focus('活塞与液相',[0,2.787,.493],.682,.027,.064)
 extra.diagram=t=>[1-change(t,0),1-change(t,1),v===2&&t>.325,opt()]
 extra.rows=t=>[['左筒',t>.254?'下降':'起始位置'],['右筒',t>.254?v===1?'同步下降':'下降更多':'起始位置'],['液相',v===2&&t>.325?'右筒浑浊':'均澄清']]
 extra.note=t=>t<.252?'两筒气体和液体分别等量，刻度仅为相对位置。活塞可自由移动。':v===1?'同样加水时都有变化。单凭活塞下移还不能说明发生了碱与 CO₂ 的反应。':v===2?'Ca(OH)₂ + CO₂ = CaCO₃↓ + H₂O。只讨论 CO₂ 适量的阶段。':'2NaOH + CO₂ = Na₂CO₃ + H₂O。与等体积水比较，碱液吸收得更多。'
}
function blind3(){
 let o=setScene(0,10.627,7.311,2.621,-.069,.381),bench=plate(o,0,0,9.886,5.69,teal)
 let sample=[['KOH','NaCl','HCl'],['KOH','HCl','NaOH'],['NaOH','H₂SO₄','HNO₃']][v]
 let alk=n=>n===0||v===1&&n===2
 let add=(t,i)=>ease(t,.063+.085*i,.145+.085*i)
 let fronts=v===1?['① + ②','③ + ②']:['① + ②','① + ③']
 let orange0=(t,i)=>ease(t,.421,.529)*(1-(i===0&&v===0?0:ease(t,.564+i*.171,.69+i*.171)))
 box(bench,oak,0,1.023,-1.169,9.24,.311,2.766,.052)
 for(let x of [-3.943,-1.311,1.311,3.943])for(let z of [-2.05,-.278])cy(bench,steel,x,.646,z,.111,.764)
 let tone=(l,f)=>hue3(l,col(0xb8ddea).lerp(col(0xed1156),f),.294+f*.453)
 for(let n=0;n<3;n++){
  let x=(n-1)*2.981,g=vial(bench,x,1.208,-1.306,1.02,2.257,'plain'),l=fluid(g,.975,1.454)
  drip3(bench,x-.147,3.655,-1.306,1,t=>ease(t,.011+n*.085,.134+n*.085),0xcbddea,.143,.722)
  act(t=>tone(l,alk(n)?add(t,n):0))
  displayAt(bench,x,1.728,-.246,1.736,.46,t=>t>.945&&v===0?sample[n]:['①','②','③'][n])
  select(g,'盲瓶 '+'①②③'[n],'拖动对比酚酞显色，点按先看第一轮。',()=>seek(.384))
 }
 for(let n=0;n<2;n++){
  let x=(n-.5)*3.657,g=vial(bench,x,.337,1.474,1.178,1.496,'plain'),l=fluid(g,1.122,1.175)
  let add2=t=>ease(t,.53+.171*n,.695+.171*n)
  drip3(bench,x,2.571,1.522,1.453,add2,0xd6efff,n?-.298:.296,.726)
  act(t=>{tone(l,orange0(t,n));l.a.scale.y=.454*ease(t,.381,.531)+.482*add2(t);l.a.visible=t>.389})
  panel(bench,x,.382,2.794,fronts[n],navy,2.47)
  select(g,'分样杯 '+fronts[n],'点按更换候选组合，拖动检验。')
 }
 runPart(bench,'酚酞检验',2.823,-2.98,-1.06,-28,-69)
 focus('互滴结果',[0,1.16,1.043],.622,.097,.746)
 extra.near=()=>p<.366?[0,2.55,-1.272,.795,.011,.412]:[0,1.157,1.417,.622,.093,.717]
 extra.diagram=t=>[range(3,n=>[add(t,n),alk(n)]),fronts,range(2,n=>orange0(t,n)),t>.91,t>.4]
 extra.rows=t=>[['初次显红',t<.327?'待观察':v===1?'①、③':'①'],['互滴后',t<.903?'待完成':v?'都褪色':'左红右无色'],['能否全分清',t<.945?'先预测':v?'不能':'能']]
 extra.note=t=>t<.36?'上排依次用酚酞检验。下排另取显红样液，再加入标出的第二份样品。':t<.945?'假定酸足量，盐溶液稀释不足以使显色消失。观察下排是否还有红色。':['① 为 KOH，② 为 NaCl，③ 为 HCl。③ 使红色褪去，② 不能。','① 和 ③ 都显红色，加②都褪色。尚不能区分两种碱。','② 与 ③ 都能使显红的①褪色。尚不能区分两种酸。'][v]
}

