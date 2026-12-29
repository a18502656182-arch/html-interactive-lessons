function model(){[j24first,j24two,j24egg,j24metal,j24table,j24pairs][k]()}
function j24cloud(parent,r,h,produce,settle,clr=0xfffefa,rounded=true,level=()=>1){
 // A descending plume, with individual flocs visible at its boundary and on the floor.
 const base=rounded?.057:.139
 let seed=range(667,i=>[rand(),rand(),rand(),rand(),rand(),rand()])
 let film=mat(clr,.019,.659,{transparent:true,opacity:.057,depthWrite:false,emissive:clr,emissiveIntensity:.24})
 let body=mat(clr,.032,.652,{transparent:true,opacity:.217,depthWrite:false,emissive:clr,emissiveIntensity:.28})
 let solid=mat(clr,.014,.777,{bumpMap:rough,bumpScale:.015,emissive:clr,emissiveIntensity:.256})
 let mist=new T.IcosahedronGeometry(1,1),vapor=seedMesh(parent,178,film,mist),cloud=seedMesh(parent,274,body,mist),flocs=seedMesh(parent,667,solid,new T.IcosahedronGeometry(1,0))
 vapor.b.renderOrder=8;cloud.b.renderOrder=9
 let memo=''
 act(t=>{
  let amount=produce(t),down=settle(t),top=level(t)*h,cache=[t,amount,down,top].join('/')
  if(memo===cache)return
  memo=cache
  vapor.b.visible=cloud.b.visible=flocs.b.visible=amount>.001
  if(amount<=.001)return
  let pos=(i,pass)=>{
    let [a,b,c,d,e,f]=seed[i],s=ease(amount,.35*b,.415+.585*b)
    let fall=ease(down,.23*e,.738+.259*e)
    let theta=a*TAU+s*2.318+fall*.271
    let rad=sqrt(c)*r*(pass===2?.931:pass===1?.831:.761)*(.108+.889*s)
    let x=rad*sin(theta)+.068*sin(t*19+i)*(1-down),z=rad*cos(theta)
    let floorY=rounded?r-sqrt(max(0,r*r-rad*rad)):.024
    let bed=floorY+.056+.264*(1-c)*f,depth=lerp(top-.089,lerp(.31*(rounded?r:0)+floorY+.14,top-.17,d),s)
    let y=base+lerp(depth,bed,fall)
    let scale=sqrt(s)*(.57+.43*f)*sqrt(amount)
    let radius=pass===2?(.011+.029*e)*scale*(1+.367*fall):pass===1?(.042+.085*f)*scale*(1-.314*fall):(.206+.199*d)*scale*(1-.611*fall)
    radius=min(radius,max(.007,r+.046-sqrt(x*x+z*z)))
    let vheight=max(.01,min(radius*(pass===2?.64:1.23),top+base-y+.023,y-base-floorY+.083))
    return [x,y,z,radius*(pass===2?1.361:1.044),vheight,radius*(pass===2?.869:.878),pass===2?a*2.42:.048,theta,pass===2?e*3:.058]
  }
  vapor.update(i=>pos(i,0));cloud.update(i=>pos(i,1));flocs.update(i=>pos(i,2))
 })
}
function j24tubeRack(o,x,z,w,centers,r,h,timber=false){
 let rack=group(o,x,0,z),mat0=timber?oak:teal,back=.347
 plate(rack,0,0,w,2.926,navy)
 box(rack,mat0,0,.453,0,w-.206,.376,2.68,.093)
 box(rack,brass,0,.62,0,w-.252,.044,2.618,.014)
 for(let s of [-1,1]){
  let px=s*(w*.5-.362)
  box(rack,mat0,px,2.201,-.016,.386,3.551,1.967,.084)
  box(rack,steel,px,3.944,0,.415,.078,1.989,.027)
  for(let y of [.99,3.676])screw(rack,px,y,.981,.096,'z')
  cy(rack,steel,0,3.527,s*(r+.059),.053,w-.622,'x')
 }
 return centers.map((x,i)=>{
  let tube0=vial(rack,x,.668,0,r,h,'tube')
  let collar=hoop(rack,rubber,x,.78,0,r*.572,.091)
  cy(rack,brass,x,.667,0,r*.714,.081)
  hoop(rack,brass,x,3.527,0,r+.058,.049)
  for(let s of [-1,1])cy(rack,steel,x+s*(r+.061),3.531,0,.036,2*r+.171,'z')
  return tube0
 })
}
function j24drop(o,x,y,z,to,f,col0=0x97dbf3){
 const g=pipette(o,x,y,z),load=cy(g,glassMat(.627,col0),0,.993,0,.077,1.197)
 const ball=mesh(g,ballG,glassMat(.789,col0),0,0,0)
 load.renderOrder=12;ball.renderOrder=15
 act(t=>{
  const u=f(t)
  load.scale.y=1-.647*u;load.position.y=.474+.594*load.scale.y
  let q=(u*3)%1
  ball.visible=u>0&&u<.999
  ball.position.y=-(y-to)*q*q
  ball.scale.set(.091,.112+.052*sin(pi*q),.091)
  g.position.y=y+.261*(1-ease(t,0,.093)+ease(t,.557,.81))
 })
 return g
}
function j24ions(mode,t,q,fall=0){
 // One fixed slot per ion. Both spectator ions remain charged after the precipitate forms.
 let modes={
  chalk:[['Ca','OH','OH'],['C3','Na','Na'],['Ca','C3','OH','Na'],'Ca²⁺ 与 CO₃²⁻ 聚集，Na⁺ 和 OH⁻ 留在液中。'],
  saline:[['Ca','OH','OH'],['Cl','Na'],['Ca','Cl','OH','Na'],'混合后仍有四种游离的离子。'],
  plain:[['Ca','OH','OH'],['W','W'],['Ca','W','OH'],'加水使原溶液变稀，没有新的难溶物。'],
  hydroxide:[['OH','OH','Na','Na'],['Cu','S4'],['OH','Cu','Na','S4'],'Cu²⁺ 与 OH⁻ 按 1∶2 聚集，硫酸根仍分散。'],
  sulfate:[['Ba','Cl','Cl'],['S4','Cu'],['Ba','S4','Cl','Cu'],'Ba²⁺ 与 SO₄²⁻ 聚集，液相仍含有 Cu²⁺。'],
  blue:[['W','W'],['Cu','S4'],['W','Cu','S4'],'水中有分散的 Cu²⁺ 和 SO₄²⁻，没有沉淀。']
 }
 let [L,R,keys,text]=modes[mode],particles=[],can=['chalk','hydroxide','sulfate'].includes(mode)
 let h=ease(q,.01,.911),joined=can?h:0
 for(let j of [-1,1])for(let side of [-1,1]){
   let seq=side<0?L:R
   for(let i=0;i<seq.length;i++){
    let key=seq[i],capture=i===0||side<0&&i===1&&mode==='hydroxide'
    let x0=side*(1.631+(i%2)*1.624),y0=j*(i<2?.74:1.782)
    if(seq.length===2)y0=j*(i===0?.826:1.529)
    if(seq.length===3&&i===1)y0=j*.845
    let x1=side*(i%2===0?2.44:3.658),y1=j*(i<2?1.343:.478)
    let z=.71*cos(i*4.141+j*2.967+side*3.492)
    if(capture&&can){
      x1=side*.467;y1=j*.595-.608*fall
      if(mode==='hydroxide'){
       x1=side<0?(i?.951:-.831):.041;y1=j*.608-.471*fall
      }
      z=lerp(z,j*.227+side*.057,joined)
    }else if(!can){
      x1=side*(i%2===0?1.367:3.39);y1=j*(i<2?1.62:.527)
    }
    let size=['S4','C3'].includes(key)?.741:key==='W'?.707:key==='OH'?.721:.896
    let phase=i+.52*side+1.398*j,haze=.161*(capture&&can?1-joined:.974)
    particles.push([key,lerp(x0,x1,h)+haze*cos(5.4*t+phase),lerp(y0,y1,h)+haze*sin(5.7*t+phase),z,size,.24*(1-joined),phase])
   }
 }
 return {title:mode==='hydroxide'?'左管 · 蓝色':mode==='sulfate'||mode==='blue'?'右管 · 粒子':'液滴与石灰水',particles,keys,wet:true,text:h<.092?'两侧为接触前的局部，固有的水分子淡显。':text}
}
function j24first(){
 const o=setScene(2,10.5,8.191,3.308,-.151,.198)
 const drops=t=>ease(t,.093,.556),delivered=t=>floor(3*drops(t)+1e-7),amount=t=>v?0:ease(t,.272,.665),fall=t=>ease(t,.712,.995)
 const work=group(o,-.087,0,.211)
 plate(work,0,0,4.312,3.537,teal)
 box(work,ivory,0,.535,0,4.107,.563,3.346,.159)
 // Backlit dark-field viewing shield, with a sliding high-contrast band.
 let back=group(work,0,.818,-1.094)
 box(back,graphite,0,2.117,0,3.311,4.284,.163,.122)
 box(back,mat(0x122d39,.033,.674),0,2.124,.102,2.971,3.977,.069,.032)
 for(let d of [-1,1]){
  cy(back,chrome,1.61*d,2.207,.137,.067,4.538)
  cy(back,brass,1.61*d,4.468,.137,.117,.167)
  cy(back,brass,1.61*d,.227,.137,.176,.435)
  box(back,glow(0xbddcf6,.869),d*1.338,2.116,.139,.077,3.771,.038)
  for(let i=0;i<16;i++)box(back,steel,d*(i%5?1.107:1.028),.577+i*.211,.146,i%5?.145:.279,.019,.026)
 }
 let cup=vial(work,0,.843,.152,1.118,4.363,'tube'),li=fluid(cup,1.054,2.691,0x99d4e7,.239,.068,true)
 hoop(work,navy,0,1.072,.151,.752,.126)
 cy(work,steel,0,.837,.151,.916,.094)
 let support=group(work,0,4.691,.161)
 for(let d of [-1,1]){
  let branch=range(15,i=>[d*1.188*sin(.131*i),0,-1.188*cos(.131*i)])
  tube(support,steel,branch,.046)
  tube(support,green,branch.slice(9),.063)
  ball(support,brass,...branch.at(-1),.069)
 }
 let flask=bottle(o,3.514,0,-.47,.961,3.658,['碳酸钠','氯化钠','蒸馏水'][v],['Na₂CO₃','NaCl','H₂O'][v],v===1?0x30526c:v===2?0x22778d:0x784021,teal)
 let lime=bottle(o,-3.568,0,-.435,.956,3.762,'澄清石灰水','Ca(OH)₂',0x205a5e,navy)
 linen(o,3.424,1.076,2.109,1.317,0x18464e,.206)
 let pip=j24drop(work,0,5.523,.151,3.604,drops)
 let height=t=>1+.062*drops(t)
 act(t=>{li.a.scale.y=height(t);li.m.color.set(0xacdbeb).lerp(col(0xfef9f2),amount(t)*(1-fall(t)))})
 j24cloud(cup,1.001,2.567,amount,fall,0xfffdf7,true,height)
 let led=displayAt(work,0,.543,1.695,3.012,.519,t=>'滴入  '+delivered(t)+' 滴')
 for(let d of [-1,1])screw(work,d*1.762,.552,1.668,.091,'z')
 runPart(cup,'初生位置',2.679,-.082,.611,-122,-64)
 select(back,'比浊背板','拖动查看白色微粒形成和沉降。',start)
 select(pip,'滴管','点按更换滴加液，拖动追踪单滴入水。')
 select(flask,'滴加液','点按换成氯化钠溶液或水，比较相同时刻。')
 select(lime,'石灰水','各组保持相同的澄清石灰水。',start)
 focus('液滴接触',[0,3.036,.31],.378,.086,.144)
 extra.micro=t=>j24ions(['chalk','saline','plain'][v],t,ease(t,.272,.656),fall(t))
 extra.diagram=t=>[drops(t),amount(t),fall(t),delivered(t)]
 extra.rows=t=>[['滴入',opt()],['原液','澄清石灰水'],['现象',amount(t)<.01?'澄清':fall(t)>.84?'白色沉积':'白色浑浊'],['固相',amount(t)>.01?'CaCO₃':'未见新固体']]
 extra.note=t=>v===1?'换成 NaCl 溶液，Na⁺ 仍在，浑浊却不再出现。比较阴离子发生了什么变化。':v===2?'滴加水仅使石灰水稀释。留作对照，再换成碳酸钠溶液。':t<.229?'先记录两种澄清溶液的外观。拖到液滴刚接触液面的时刻。':t<.631?'先找白色浑浊从哪里出现。选一粒 Ca²⁺，看看它最后和谁聚在一起。':'Na₂CO₃ + Ca(OH)₂ = CaCO₃↓ + 2NaOH。沉淀逐渐下沉，Na⁺ 与 OH⁻ 留在液相。'
}
function j24two(){
 const o=setScene(1,9.952,8.124,3.151,.126,.221)
 const jars=j24tubeRack(o,0,.154,6.684,[-1.486,1.486],1.078,4.256,true)
 let portion=t=>ease(t,.071,.547),u=t=>ease(t,.254,.671),rest=t=>ease(t,.718,.973)
 let dt=group(o,0,0,-1.544)
 box(dt,oak,0,2.514,0,6.341,4.556,.34,.127)
 box(dt,mat(0x132f3c,.024,.691),0,2.588,.218,6.063,4.166,.149,.032)
 for(let i=0;i<2;i++){
  let x=(i-.5)*2.972,picked=i===(v===0?0:1)
  let cup=jars[i],fill=fluid(cup,1.002,2.478,0xaddfed,.273,.049,true)
  let droplet=j24drop(o,x,5.276,.155,3.189,portion,0x017ef1)
  const frame=group(o,x,.533,1.491)
  panel(frame,0,0,0,i===0?'NaOH 溶液':v===2?'蒸馏水':'BaCl₂ 溶液',picked?teal:navy,2.657)
  if(picked){
   box(frame,brass,0,-.228,.018,2.393,.047,.081)
   for(let j of [-1,1])box(frame,orange,j*1.33,.041,0,.045,.335,.12)
  }
  let drip=cy(droplet,mat(0x1376cf,.011,.287),0,.894,0,.056,.793)
  act(t=>{
   fill.a.scale.y=1+.081*portion(t)
   const color=i?0x2599dc:0x95d5f1
   fill.m.color.set(0xb7dfed).lerp(col(color),u(t));fill.m.opacity=.281+(i?.307:.137)*u(t)
   fill.top.material.color.copy(fill.m.color);fill.top.material.opacity=.184+.137*u(t)
   drip.scale.y=1-.74*portion(t)
  })
  if(i===0||v!==2)j24cloud(cup,.937,2.383,u,rest,i?0xfffdf4:0x208bd6,true,t=>1+.074*portion(t))
  select(cup,i?'右管':'左管',i?'点按追踪右管的硫酸根。':'点按追踪左管的铜离子。',()=>setOption(i))
  select(droplet,'硫酸铜','拖动看滴液和沉淀出现的先后。',start)
  select(frame,'管架铭牌','点按查看这支管的粒子。',()=>setOption(i))
 }
 let selector=group(o,0,4.229,-.048)
 cy(selector,brass,0,0,-.619,.131,1.28,'z')
 cy(selector,brass,0,0,0,.398,.244,'z')
 let wheel=valve(selector,0,0,.266,.339,t=>portion(t),wine)
 runPart(wheel,'同步滴加',0,0,.039,54,-59)
 let sample=bottle(o,-4.078,0,-.371,.614,2.731,'硫酸铜','CuSO₄',0x19497f,teal)
 select(sample,'CuSO₄','点按切换观察对象。')
 focus('看沉淀',[v===0?-1.486:1.486,1.997,.138],.386,v===0?-.184:.184,.168)
 extra.micro=t=>j24ions(['hydroxide','sulfate','blue'][v],t,u(t),rest(t))
 extra.diagram=t=>[portion(t),u(t),rest(t)]
 extra.rows=t=>[['左管',u(t)>.017?'蓝色沉淀':'澄清'],['右管',u(t)<.017?'澄清':v===2?'蓝色澄清':'白色沉淀'],['追踪',v===0?'左管':'右管'],['固相',u(t)<.017?'未见':v===2?'右管无沉淀':v?'BaSO₄':'Cu(OH)₂']]
 extra.note=t=>t<.196?'两支滴管分别滴入少量 CuSO₄ 溶液。区分溶液颜色与沉淀颜色。':v===2?'右管换成水，只出现浅蓝色溶液。蓝色液体和蓝色沉淀能怎样区分？':v===1?'BaCl₂ + CuSO₄ = BaSO₄↓ + CuCl₂。右管沉淀白色，Cu²⁺ 留在液中。':'2NaOH + CuSO₄ = Cu(OH)₂↓ + Na₂SO₄。左管的蓝色沉淀含有铜元素。'
}
function j24eggShell(parent,x,y,z,broken=false){
 const shell=group(parent,x,y,z)
 const tones=inkTex(1024,1024,(g,w,h)=>{
  let shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#bd7347');shade.addColorStop(.49,'#da9b65');shade.addColorStop(1,'#f0ba8a')
  g.fillStyle=shade;g.fillRect(0,0,w,h)
  for(let i=0;i<14000;i++){
   let a=rand()*w,b=rand()*h,r=rand()
   g.fillStyle=r>.87?'#9b493241':'#f8e4bc36'
   g.beginPath();g.ellipse(a,b,1+2*r,1.1+r,0,0,TAU);g.fill()
  }
 })
 let pigment=mat(0xfff7ec,.015,.591,{map:tones,bumpMap:rough,bumpScale:.018,side:T.DoubleSide})
 let sections=broken?32:64
 let egg=lathe(shell,pigment,0,0,0,range(sections+1,i=>{let a=pi*i/64;return [.937*sin(a)*(1+.143*cos(a)),-1.191*cos(a)]}),112)
 if(broken){
  let pos=egg.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   let a=atan2(x,z)
   pos.setY(i,y+(.129*cos(26*a)+.067*sin(11*a)+.096*cos(7*a))*ease(y,-.381,0))
  }
  egg.geometry.computeVertexNormals()
  let inner=mesh(shell,egg.geometry,mat(0xfff6de,.026,.709,{side:T.BackSide}))
  inner.scale.set(.964,.986,.964)
 }
 return shell
}
function j24egg(){
 let o=setScene(1,10.128,7.728,2.982,-.133,.219)
 extra.duration=10.69
 const left=group(o,-.281,0,.121)
 let pad=cy(left,green,0,.078,0,2.198,.146)
 for(let y of [.049,.116])hoop(left,brass,0,y,0,2.189,.018)
 let cup=vial(left,0,.169,0,2.003,5.713,'plain')
 let cabinet=group(left,0,0,-2.091)
 let rule=group(cabinet,-.078,.329,-.102)
 box(rule,navy,0,2.683,0,2.821,5.361,.188,.082)
 box(rule,mat(0x193e4a,.071,.553),0,2.683,.092,2.618,5.161,.04)
 for(let i=0;i<23;i++)for(let j of [-1,1]){
   let major=i%5===1
   box(rule,major?ivory:steel,j*(major?1.044:1.143),.391+i*.208,.119,major?.426:.239,major?.028:.013,.023)
 }
 for(let x of [-1,1]){cy(rule,steel,x*1.452,2.681,0,.047,5.991);cy(rule,brass,x*1.453,5.701,0,.079,.089)}
 const acid=v!==1,attach=v===0
 const sinking=t=>ease(t,0,.237)
 const release=t=>ease(t,.671,.817)
 const gas=t=>acid?ease(t,.043,.493):0
 const lift=t=>attach?ease(t,.404,.731)-ease(t,.773,.996):0
 const eggY=t=>4.667-3.276*sinking(t)+2.302*lift(t)
 const wet=t=>.952+.048*ease(sinking(t),0,.497)-.024*lift(t)
 const level=t=>.133+4.478*wet(t)
 const cover=t=>attach?gas(t)*(1-.918*release(t)):0
 let water=fluid(cup,1.931,4.478,0xb4deeb,.247,.135)
 let egg=j24eggShell(cup,0,4.615,0)
 const attached=seedMesh(egg,168,glassMat(.59,0xf2fbff,.841),ballG)
 attached.b.renderOrder=12
 const seeds=range(168,i=>[rand(),rand(),rand(),rand()])
 let rising=seedMesh(cup,112,glassMat(.599,0xf9ffff,.84),ballG)
 rising.b.renderOrder=11
 act(t=>{
   let y=eggY(t),u=cover(t)
   egg.position.y=y;egg.rotation.z=.132*sin(t*9)-.063;egg.rotation.y=.698*t
   egg.scale.setScalar(1-.023*gas(t))
   water.a.scale.y=wet(t)
   attached.update(i=>{
     let [r,b,m,n]=seeds[i],a=b*TAU,phi=.197+r*2.66
     let size=(.031+.111*n)*ease(u,m*.411,.584+m*.414)
     let radius=.937*sin(phi)*(1+.143*cos(phi))+.683*size
     let y0=-1.191*cos(phi)
     return [radius*sin(a),y0,radius*cos(a),y+y0>level(t)?0:size]})
   rising.update(i=>{
     let [f,a,z,h]=seeds[i],phase=(f+3.353*t)%1,theta=a*TAU
     let r=1.036+.254*h+.198*phase+.067*cos(7*phase+i)
     let start=max(.227,y-.449+.741*z),top=level(t)-.027
     let s=(.028+.094*h)*sin(pi*phase)*gas(t)*(v===2?1:.326+.652*sin(pi*release(t)))
     return [r*cos(theta),lerp(start,top,phase),r*sin(theta),min(s,max(0,top-start))]})
 })
 let stock=bottle(o,3.471,0,-.764,.979,3.936,v===1?'蒸馏水':'稀盐酸',v===1?'H₂O':'HCl',v===1?0x185568:0x70371f,v===1?teal:wine)
 let sample=group(o,-3.768,.181,.13)
 linen(o,-3.584,.239,2.489,3.774,0x145759,.247)
 let dish=lathe(sample,milk,0,0,0,[[0,0],[.787,0],[1.112,.287],[1.141,.372],[1.088,.39],[.891,.252],[0,.105]])
 hoop(sample,teal,0,.36,0,1.127,.027)
 let plain=j24eggShell(sample,.029,.819,.044)
 plain.rotation.z=-1.145;plain.rotation.y=.169;plain.scale.setScalar(.761)
 let frag=j24eggShell(o,3.139,.611,1.012,true)
 frag.rotation.z=-.371;frag.scale.setScalar(.526)
 contact(o,3.226,.009,1.105,1.524,1.481)
 let guide=group(o,-.282,0,2.279)
 panel(guide,0,.211,0,v===1?'清水对照':v===2?'气泡随即脱离':'蛋壳  CaCO₃',navy,2.685)
 runPart(egg,'蛋壳表面',.184,.703,.373,-143,-86)
 select(cup,'液体','拖动跟踪附着气泡与高度变化。',start)
 select(stock,'杯中液体','点按在稀盐酸和水之间切换。',()=>setOption(v===1?0:1))
 select(sample,'对照鸡蛋','换成水，观察下沉后能否自行浮起。',()=>setOption(v===1?0:1))
 select(frag,'蛋壳','切换为气泡立即脱离的假设条件。',()=>setOption(v===2?0:2))
 focus('看附着',[0,2.403,0],.438,.146,.122)
 extra.near=()=>[-.279,eggY(p)+.164,.327,.375,.021,.084]
 let direction=t=>t<.023?'入液':t<.232?'下沉':!attach?'在杯底':t<.408?'停在杯底':t<.706?'上浮':t<.792?'接近液面':t<.993?'再下沉':'回到杯底'
 extra.diagram=t=>[eggY(t),level(t),cover(t),gas(t),direction(t)]
 extra.rows=t=>[['液体',acid?'稀盐酸':'水'],['气泡',gas(t)>.022?'有 CO₂':'未见'],['附着',cover(t)>.426?'较多':cover(t)>.01?'少量':'无'],['鸡蛋',direction(t)]]
 extra.note=t=>v===1?'清水组没有持续产生气泡，鸡蛋沉在杯底。':v===2?'假设生成的气泡随即脱离。即使发生了反应，鸡蛋也未必上浮。':t<.439?'CaCO₃ + 2HCl = CaCl₂ + CO₂↑ + H₂O。蛋壳表面逐渐附着气泡。':t<.743?'气泡附着增大整体排开液体的体积，浮力增大，鸡蛋上升。':'靠近液面时气泡脱离，浮力减小，鸡蛋再次下沉。动画只取教材所述的一次循环。'
}
function j24metal(){
 let o=setScene(3,10.538,7.857,3.129,.15,.217)
 let salt=['CuSO₄','AgNO₃','FeSO₄'][v],wire=v?'铜丝':'铁丝',kind=v?'Cu':'Fe'
 let rig=group(o,-.141,0,-.272)
 let dip=t=>ease(t,.033,.246)-ease(t,.681,.956)
 let coat=t=>v===2?0:ease(t,.193,.677)
 let shift=t=>4.399-2.151*dip(t)
 const stage=plate(rig,0,0,5.994,3.922,navy)
 box(stage,teal,0,.401,0,5.822,.273,3.787,.084)
 cy(rig,chrome,0,.605,0,1.781,.149)
 let cup=vial(rig,0,.686,0,1.597,3.187,'plain')
 let li=fluid(cup,1.518,2.18,v===0?0x148ce5:v===1?0xafe7fd:0x9fc694,.404)
 let railX=2.446
 let winch=group(rig,railX,0,-.113)
 for(let z of [-1,1]){
  cy(winch,chrome,0,3.443,z*.259,.065,5.928)
  cy(winch,brass,0,.731,z*.259,.151,.372)
 }
 cy(winch,iron,0,3.446,0,.062,5.947)
 let helix=range(301,i=>[.09*cos(.494*i),.821+i*.0177,.09*sin(.494*i)])
 tube(winch,brass,helix,.019,331)
 box(winch,teal,0,6.376,0,.536,.298,.911,.074)
 let crank=valve(winch,0,6.441,.574,.343,dip,orange)
 const hanger=group(rig)
 box(hanger,steel,1.218,1.957,-.037,2.816,.223,.376,.054)
 
 box(hanger,navy,railX,1.963,-.106,.478,.563,.963,.052)
 for(let i of [-1,1])screw(hanger,railX,1.942+i*.131,.386,.061,'z')
 cy(hanger,brass,0,1.967,0,.231,.371)
 cy(hanger,navy,0,1.676,0,.186,.307)
 for(let j of [-1,1])box(hanger,steel,j*.137,1.421,0,.061,.241,.223,.017)
 // A single continuous wire, straight shank joined tangentially to a four-turn coil.
 const surf=group(hanger,0,-.078,0)
 let coords=range(169,i=>{let a=i/168*TAU*4.071;return [.63*sin(a),.744-i/168*1.49,.63*cos(a)]})
 let points=[[0,1.599,0],[0,1.06,0],[-.397,.904,.173],[-.392,.829,.505],...coords]
 let metalMat=v?metal(0xd97945,.279,.868):metal(0xa0abb1,.39,.917)
 let line=tube(surf,metalMat,points,.087,247)
 let deposit=group(surf)
 if(v===0){
  let crust=tube(deposit,metal(0xbe4719,.482,.773),coords,.094,255)
  let seeds=range(529,i=>[rand(),rand(),rand(),rand()])
  let layer=seedMesh(deposit,529,metal(0xb7471d,.446,.774),new T.IcosahedronGeometry(1,0))
  layer.b.castShadow=true
  act(t=>{
   let u=coat(t)
   crust.geometry.setDrawRange((255-round(255*u))*60,round(255*u)*60)
   layer.update(i=>{let [m,r,d,z]=seeds[i],p=coords[floor(m*168)],w=(.032+.039*z)*ease(u,(1-m)*.81,.187+(1-m)*.81)
     return [p[0]+.084*sin(r*TAU),p[1]+.07*cos(d*6.317),p[2]+.084*cos(r*TAU),w,w*.918,w*1.16,r,i,m]})
  })
 }
 if(v===1){
  // All runs, pinnae and lateral needles share a faceted cross-section; new growth follows the tip of each stem.
  const seeds=[],tree=[]
  const store=(limb,start,dir,r,wake,bias)=>{
   let f=dir.length(),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()))
   seeds.push([limb,start,dir,f,r,wake,rot,bias])
  }
  for(let i=0;i<44;i++){
   let pos=V(...coords[floor(168*rand())]),heading=atan2(pos.x,pos.z)
   let ang=new T.Euler((rand()-.5)*.53,heading,(rand()-.5)*.24),l=.289+.524*rand()
   let main=V(0,.037,l).applyEuler(ang)
   tree.push([rand()*.362,.607+rand()*.378,0])
   store(i,pos,main,.057,0,1)
   for(let n=0;n<7;n++)for(let side of [-1,1]){
     let k=.087+n*.117,l0=(.097+rand()*.164)*(1.068-.242*k)
     let off=V(l0*side,.081*sin(n*3.44+i),l0).applyEuler(ang)
     let root=pos.clone().addScaledVector(main,k)
     store(i,root,off,.031,k,.7+rand()*.26)
     if(n%2===0){
      let spur=V(.564*l0*side,.039*cos(9.84*i+n),-.011).applyEuler(ang)
      store(i,root.clone().addScaledVector(off,.515),spur,.017,k+(1-k)*.533,.962)
     }
   }
  }
  let limbs=seedMesh(deposit,seeds.length,mat(0xf9ffff,.647,.371,{emissive:0xe8effd,emissiveIntensity:.285}),new T.CylinderGeometry(.245,1,1,9))
  limbs.b.castShadow=true
  seeds.forEach(([,,,,,,,z],i)=>limbs.b.setColorAt(i,new T.Color(z*.924,z*.966,z)))
  act(t=>{
   let u=coat(t);limbs.b.visible=u>.006
   if(!limbs.b.visible)return
   for(let a of tree)a[2]=ease(u,a[0],a[1])
   limbs.update(i=>{
    let [m,P,d,h,r,w,a]=seeds[i],l=w?ease(tree[m][2],w,w+(1-w)*.739):tree[m][2],b=r*sqrt(l)
    return [P.x+d.x*l*.5,P.y+d.y*l*.5,P.z+d.z*l*.5,b,h*l,b,a.x,a.y,a.z]
   })
  })
 }
 act(t=>{
  hanger.position.y=shift(t)
  li.m.color.set(v===0?0x1687d4:v===1?0xccedf5:0x94c797).lerp(col(v?0x158bdf:0x89bd84),coat(t))
  li.top.material.color.copy(li.m.color);li.m.opacity=v===1?.248+.263*coat(t):.591-.086*coat(t)
  li.a.scale.y=1+.036*dip(t)
 })
 panel(rig,0,.475,1.969,salt+'  溶液',teal,2.774)
 let stock=bottle(o,4.024,0,-.322,.81,3.286,['硫酸铜','硝酸银','硫酸亚铁'][v],salt,0x6e3d23,teal)
 let ref=group(o,-4.047,0,.004)
 pedestal(ref,0,0,.978,'原'+wire)
 cy(ref,steel,0,.402,0,.762,.147)
 let twin=tube(ref,metalMat,coords,.087,209);twin.position.y=1.263
 rod(ref,metalMat,[0,2.012,.631],[0,2.343,.165],.086)
 select(ref,'未反应金属丝','点按切换金属与盐溶液组合。')
 select(stock,'盐溶液','更换盐溶液与金属丝。')
 select(cup,'液相','拖动比较溶液颜色。',start)
 select(crank,'升降轮','拖动控制金属丝的浸入与提起。',start)
 runPart(surf,'金属丝',.202,-.482,.489,-89,-51)
 focus('看金属表面',[-.137,3.191,-.271],.393,-.21,.328)
 extra.near=()=>[-.141,shift(p)-.079,-.272,.408,-.229,.287]
 extra.diagram=t=>[dip(t),coat(t),wire,salt]
 extra.rows=t=>[['金属',wire],['盐溶液',salt],['表面',coat(t)>.042?v?'银白色枝晶':'红色铜层':'未见新固体'],['判断',t<.38?'继续观察':v===2?'不置换':'置换反应']]
 extra.note=t=>v===2?'Cu 排在 Fe 后面，通常不能从 FeSO₄ 溶液中置换出 Fe。':v===1?'Cu + 2AgNO₃ = Cu(NO₃)₂ + 2Ag。铜丝表面析出银，溶液逐渐显蓝色。':'Fe + CuSO₄ = FeSO₄ + Cu。铁单质参加，铜单质生成，这是置换反应。'
 extra.micro=t=>{
  let u=coat(t),particles=[],silver=v===1,reverse=v===2
  for(let i=0;i<3;i++){
   let x=(i-1)*2.971,y=1.293
   particles.push([reverse?'Cu0':u<.483?silver?'Cu0':'Fe':silver?'Cu':'Fe2',x+.138*u,y-1.384*u,-.162,.997,.228*u])
   for(let j=0;j<(silver?2:1);j++){
    let add=silver?(j-.5)*.943:0
    particles.push([reverse?'Fe2':u<.483?silver?'Ag':'Cu':silver?'Ag0':'Cu0',x+add-.214+.158*u,-.29+1.592*u,.263,.969,.182*(1-u),i])
    particles.push([silver?'N3':'S4',x+add*1.236,-1.461+.191*sin(i+4*t),-.182,.687,.211,.4*i+j])
   }
  }
  return {title:'金属与液相',keys:reverse?['Cu0','Fe2','S4']:silver?['Cu0','Ag','N3','Cu','Ag0']:['Fe','Cu','S4','Fe2','Cu0'],particles,wet:true,text:reverse?'铜原子留在金属丝中，Fe²⁺ 仍在溶液里。':u<.473?'上排为金属表面。向前拖，追踪原子的去向。':silver?'一个 Cu 转为 Cu²⁺，两个 Ag⁺ 转为银原子。':'一个 Fe 转为 Fe²⁺，一个 Cu²⁺ 转为铜原子。'}
 }
}
// @more
