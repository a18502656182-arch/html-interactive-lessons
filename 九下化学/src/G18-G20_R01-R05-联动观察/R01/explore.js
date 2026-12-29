// 高炉为纵剖。共用剖面函数约束炉料宽度、耐火砖与钢壳。
function forge01(){
 let o=setScene(4,14.61,9.726,3.999,-.114,.227)
 let air=t=>ease(t,.193,.357),reduction=t=>ease(t,.341,.731),out=t=>ease(t,.683,.935)
 let g=group(o),L=group(o),R=group(o,4.311,0,-.569)
 let coal0=mat(0x373239,.196,.58,{bumpMap:rough,bumpScale:.058}),ore=mat(0xa03c20,.115,.669,{bumpMap:rough,bumpScale:.076}),stone=mtl(0xbfb99b)
 plate(g,0,0,5.116,3.426,iron)
 cy(g,navy,0,.416,0,1.798,.287)
 cy(g,brass,0,.612,0,1.722,.111)
 let wall=paint(0x214b58),liner=mtl(0x913e21),inner=mat(0x401b15,.1,.682,{bumpMap:rough,bumpScale:.037}),edge=metal(0xd9c3a3,.364,.72)
 function section(m,pts,z=0){
  let shape=new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),56,pi/2,pi)
  m.side=T.DoubleSide
  return mesh(g,shape,m,0,0,z)
 }
 let profile=[[1.218,.656],[1.218,2.134],[1.714,3.417],[1.714,3.973],[.926,6.549],[.926,6.865]]
 function radius(y){return 1.218+.496*clamp((y-2.134)/1.283)-.788*clamp((y-3.973)/2.576)}
 section(inner,profile)
 for(let [offset,depth,m] of [[.004,.233,liner],[.24,.113,wall]]){
  section(m,[...[...profile].map(([r,y])=>[r+offset+depth,y]),...profile.slice().reverse().map(([r,y])=>[r+offset,y])])
  for(let j=1;j<profile.length;j++){
   let [r,y]=profile[j-1],[b,h]=profile[j]
   for(let s of [-1,1]){
    let plate0=box(g,m,s*((r+b+depth)/2+offset),(h+y)/2,0,depth,Math.hypot(h-y,b-r)+.026,.123,.014)
    plate0.rotation.z=-s*Math.atan2(b-r,h-y)
   }
  }
 }
 for(let j=0;j<20;j++){
  let y=.833+.304*j,r=radius(y)
  for(let s of [-1,1])box(g,inner,s*(r+.111),y,.058,.236,.021,.041)
  if(j%2===0){
   section(edge,[[r+.345,y-.061],[r+.41,y-.061],[r+.41,y+.062],[r+.344,y+.062]])
   for(let s of [-1,1])cy(g,brass,s*(r+.308),y,.091,.067,.089,'z',.067,6)
  }
 }
 for(let s of [-1,1]){
  let x=s*2.176
  cy(g,iron,x,3.181,-.626,.087,5.899)
  for(let y of [.47,2.516,5.984])cy(g,brass,x,y,-.626,.164,.191)
  rod(g,steel,[x,.467,-.62],[s*1.645,2.101,-.62],.055)
  rod(g,steel,[x,4.512,-.62],[s*1.296,5.96,-.62],.074)
  box(g,iron,s*1.933,5.967,-.756,.966,.174,1.089,.036)
 }
 // 炉顶可见料斗、排气总管和左侧的斜轨料车。
 cy(g,navy,0,6.917,0,1.351,.239)
 hoop(g,brass,0,7.024,0,1.319,.053)
 lathe(g,iron,0,7.023,0,[[.612,0],[.612,.217],[1.061,.636],[1.089,.823],[.983,.823],[.982,.691],[.51,.231],[.51,.042]])
 hoop(g,brass,0,7.83,0,1.063,.041)
 for(let i=0;i<3;i++)seedMesh(g,39,[ore,stone,coal0][i],new T.DodecahedronGeometry(1),()=>{let a=rand()*TAU,q=sqrt(rand())*.849;return [q*sin(a),7.673+rand()*.121+.29*(1-q),q*cos(a),.155,.125,.177,rand()*6,rand()*6]})
 pipe(g,iron,[[.728,6.93,-.528],[.728,7.818,-.528],[2.836,7.818,-.528],[2.836,5.961,-.528],[2.836,5.961,-2.918]],.196)
 for(let x of [1.195,2.284])cy(g,brass,x,7.818,-.528,.256,.093,'x')
 for(let y of [6.369,7.272])cy(g,brass,2.836,y,-.528,.264,.115)
 plate(L,-4.917,-.651,2.998,2.174,teal)
 let foot=V(-5.794,.774,-.478),top=V(-1.116,7.795,-.478),tilt=Math.atan2(top.y-foot.y,top.x-foot.x)
 for(let z of [-1.039,.078]){
  let a=[foot.x,foot.y,z],b=[top.x,top.y,z]
  box(L,navy,foot.x,.536,z,.267,.548,.139,.044)
  cy(L,brass,foot.x,foot.y,z,.116,.176,'z',.116,6)
  rod(L,steel,a,b,.099)
  rod(L,iron,[foot.x+.273,foot.y-.234,z],[top.x+.279,top.y-.233,z],.065)
  for(let j=0;j<10;j++){let c=foot.clone().lerp(top,j/10);rod(L,iron,[c.x,c.y,z],[c.x+.748,c.y+.467,z],.05)}
  for(let f of [.062,.309,.608]){
   let c=foot.clone().lerp(top,f)
   cy(L,navy,c.x+.228,c.y/2,z,.078,c.y)
   cy(L,iron,c.x+.228,.208,z,.167,.401)
  }
 }
 for(let j=0;j<13;j++){let q=foot.clone().lerp(top,j/13);cy(L,iron,q.x,q.y,-.473,.06,1.266,'z')}
 let truck=group(L),bucket=group(truck,0,.172,0)
 box(bucket,teal,0,.468,0,1.297,.848,1.126,.077)
 box(bucket,brass,0,.868,0,1.387,.104,1.175,.027)
 for(let j of [-1,1])disk(truck,j*.389,0,.581,.166)
 let cargo=seedMesh(bucket,35,ore,new T.DodecahedronGeometry(1),()=>[(rand()-.5)*1.073,.943+rand()*.146,(rand()-.5)*.982,.132,.112,.121,rand()*6,rand()*6])
 act(t=>{let u=(.501+t*1.389)%1;truck.position.lerpVectors(foot,top,.101+.76*(.5-.5*cos(u*TAU)));truck.rotation.z=tilt;bucket.rotation.z=-tilt-1.327*ease(cos((u-.5)*TAU),.782,1);cargo.b.visible=u<.499||u>.952})
 select(L,'炉料斜轨','拖料车跟踪炉料，点按返回矿石还原。',()=>setOption(0))
 // 料层在管内下移，各组矿石随温区改变颜色。
 let coke=mat(0x271e1d,.14,.747)
 for(let j=0;j<15;j++){
  let n=j%3===0?9:14,m=j%3===0?stone:j%3===1?coke:ore
  m=m.clone();m.emissive.set(0xe44818)
  act(t=>{let y=2.57+((j*.271+.871-.82*t+3.194)%4.065);m.emissiveIntensity=(1-ease(y,2.678,4.311))*(j%3===1?.317:.897)*(.272+.708*air(t))})
  let cells=range(n*3,i=>[(i%n+.499+rand()*.355-.191)/n*2-1,rand()*.089-.035,-floor(i/n)*.289-rand()*.102,(rand()*.053+.13)*(14/n),rand()*6])
  let fill=seedMesh(g,n*3,m,new T.DodecahedronGeometry(1))
  act(t=>fill.update(i=>{let [u,dy,z,h,a]=cells[i],y=2.57+((j*.271+.871-.82*t+3.194)%4.065)+dy;return [u*(radius(y)-.061),y,z,h,h*.901,h*1.04,a,a*2+u,u]}))
 }
 let ironHot=glow(0xff7013,1.384),slagHot=glow(0xdb3d19,.432)
 for(let [y,h,m] of [[.678,.774,ironHot],[1.463,.386,slagHot]]){
  section(m,[[0,y],[1.212,y],[1.212,y+h],[0,y+h]])
  box(g,m,0,y+h/2,0,2.421,h,.079,.014)
 }
 let amber=glow(0xffba31,1.246),flare=put(g,new T.PointLight(0xff6118,0,4.287),0,2.393,.478)
 act(t=>{flare.intensity=2.551*air(t)*(1+.141*sin(37*t))})
 let sparks=range(78,i=>[rand(),rand(),rand()*6,.034+rand()*.027]),flames=seedMesh(g,sparks.length,amber,new T.OctahedronGeometry(1))
 act(t=>flames.update(i=>{let [a,b,c,h]=sparks[i],y=(a+2.22*t)%1,w=h*air(t)*(1-.79*y);return [(b-.5)*(2.185-.59*y)+.062*cos(c+y*7),1.837+2.117*y,.143+.075*sin(13*y+c),w,3.735*w,w,0,0,.303*cos(11*y+c)]}))
 select(g,'高炉剖面','拖动追踪炉内变化，点按切换观察区域。')

 // 热风炉与炉缸相连，横管露出一段剖口供追踪。
 plate(R,0,0,2.866,2.716,iron)
 cy(R,brick,0,2.663,0,1.132,4.734)
 ball(R,brick,0,4.982,0,1.138,.917,1.134)
 for(let j=0;j<9;j++){
  let y=.491+j*.557
  cy(R,j%2?iron:navy,0,y,0,1.17,.139)
  hoop(R,brass,0,y+.071,0,1.153,.017)
 }
 for(let a of range(8,i=>i*pi/4))cy(R,iron,1.131*cos(a),2.733,1.131*sin(a),.047,4.719)
 pipe(R,iron,[[.674,4.473,0],[1.644,4.473,0],[1.644,.747,0],[1.644,.747,.91]],.152)
 for(let y of [1.041,3.858])cy(R,brass,1.644,y,0,.195,.155)
 pipe(R,copper,[[0,3.976,.862],[0,3.976,1.889],[0,2.141,1.889],[-2.509,2.141,1.889],[-2.509,2.141,.534],[-3.254,2.141,.534]],.181)
 for(let x of [-.284,-1.932])cy(R,brass,x,2.141,1.889,.257,.087,'x')
 let line0=group(R)
 for(let i=0;i<5;i++)cy(line0,amber,0,0,0,.109,.242,'x',0)
 act(t=>line0.children.forEach((m,i)=>{m.position.set(-.211-1.642*((t*3+i/5)%1),2.141,2.078);m.scale.setScalar(air(t))}))
 panel(R,0,3.214,2.156,'热风炉',navy,1.897)
 select(R,'热风炉','拖动看热风入口，点按跟踪热风。',()=>setOption(1))
 for(let side of [-1,1]){
  let x=side*3.327,z=1.539,y=side<0?1.68:1.062
  let route=group(g),liquid=side<0?slagHot:ironHot
  let a=[side*1.231,y,.064],b=[side*2.122,y-.041,.699],c=[side*3.134,y-.201,z]
  let trench=pipe(route,iron,[a,b,c],.152)
  for(let q of [a,b])ball(route,brass,...q,.175)
  let stream=group(route)
  tube(stream,liquid,[a,b,c,[x,y-.314,z],[x,.416,z]],.083)
  let ladle=group(route,x,0,z)
  lathe(ladle,navy,0,0,0,[[0,.024],[.518,.024],[.676,.639],[.6,.639],[.452,.091],[0,.091]])
  hoop(ladle,brass,0,.623,0,.651,.036)
  let pool=cy(ladle,liquid,0,.171,0,.544,.076)
  for(let d of [-1,1])cy(ladle,iron,d*.654,.512,0,.109,.24,'x')
  act(t=>{pool.visible=out(t)>.04;pool.position.y=.165+.36*out(t);pool.scale.setScalar(.81+.24*out(t));stream.visible=out(t)>.04})
  select(ladle,side<0?'渣罐':'铁水罐','点按看分层排出，拖动跟随液流。',()=>setOption(2))
 }
 focus(v===1?'热风出口':'炉缸剖面',v===1?[2.474,2.437,.182]:[.051,1.513,.526],v===1?.44:.563,-.112,.214)
 let zone=t=>t<.211?'炉顶加料':t<.412?'形成 CO':t<.7?'高温还原':'渣铁分层'
 extra.diagram=t=>[air(t),reduction(t),out(t),zone(t)]
 extra.rows=t=>[['追踪',zone(t)],['还原剂',t<.351?'待形成':'CO'],['氧的去向',t<.511?'观察中':'进入 CO₂'],['出铁口','位于下层']]
 extra.note=t=>v===1?'热空气中的氧气与焦炭反应供热。生成的 CO₂ 与碳在高温下生成 CO。':v===2?'炉渣在上层，铁水在下层。左侧上口排渣，右侧下口出铁。':'高温下 Fe₂O₃ + 3CO → 2Fe + 3CO₂。连续生产，这里逐步追踪氧的去向。'
 if(v===0)extra.micro=t=>{
  let particles=[],u=ease(t,.301,.513),w=ease(t,.513,.718)
  for(let y of [-.71,.71])particles.push([t<.51?'Fe3':'Fe',-2.431-.209*w,y*(1-.357*w),.086,.947,0])
  for(let j of [-1,0,1]){
   let y=j*1.574,z=.341*j
   if(t<.51)particles.push(['Ox',-1.796+u*1.015,y*.872,z,.887,0])
   particles.push([t<.51?'CO':'G',t<.51?2.167-u*1.797:.37+w*1.954,y,z,.971,0,0])
  }
  return {title:'还原反应总变化',keys:['Fe3','Ox','CO','Fe','G'],particles,text:'氧化铁晶格中的氧转到一氧化碳，生成二氧化碳。'}
 }
}


function ore01(){
 let o=setScene(4,12.492,8.287,2.953,-.118,.236)
 let load=dial('原矿',500,1500,1000,' t',500),rich=v===1?.6:.8,yield0=v===2?.9:1
 extra.inherit=true
 let calc=()=>[load(),load()*rich,load()*rich*.7*yield0,load()*rich*.7*yield0/.96]
 let stage=t=>t<.284?0:t<.581?1:t<.887?2:3,labels=['赤铁矿石','氧化铁','计入的铁','生铁'],g=group(o),dirt=mtl(0x8f4c30),steel0=metal(0x464c55,.443,.68)
 let show=(i,t)=>stage(t)>=i?num(calc()[i],1)+' t':'—'
 plate(g,0,0,11.684,3.263,iron)
 for(let s of [-1,1]){
  cy(g,navy,s*5.554,2.921,-.837,.089,5.345)
  cy(g,brass,s*5.554,.464,-.837,.154,.209)
 }
 box(g,teal,0,5.464,-.541,11.595,.266,1.148,.048)
 for(let x of [-2.792,0,2.792]){
  cy(g,iron,x,2.686,-.912,.071,5.371)
  for(let y of [1.041,4.861])cy(g,brass,x,y,-.912,.133,.167)
 }
 for(let i of [0,1,2,3]){
  let a=group(g,(i-1.5)*2.792,.284,0),m=[dirt,rust,al,steel0][i],y0=[0,.054,.336,.634][i],y1=[.042,.284,.581,.887][i],fill=t=>i===0?1:ease(t,y0,y1)
  box(a,navy,0,.521,.091,2.659,1.112,2.522,.127)
  displayAt(a,0,.361,1.373,2.178,.471,t=>show(i,t),'#91ffdd')
  panel(a,0,.862,1.383,labels[i],teal,2.107)
  cy(a,steel,0,1.146,0,1.16,.137)
  cy(a,iron,0,1.26,0,1.083,.142)
  let casing=glassMat(.105,0xcef1ff,.554)
  let wall=mesh(a,new T.CylinderGeometry(1.056,1.056,2.932,56,1,true),casing,0,2.795,0)
  wall.renderOrder=9;wall.castShadow=false
  for(let x of [-1.053,1.053])cy(a,chrome,x,2.79,.036,.038,3.047)
  for(let j=0;j<11;j++){
   let w=j%5===0?.338:.147
   box(a,j%5===0?brass:ivory,-.643,1.419+j*.254,.849,w,.025,.036)
  }
  for(let h of [1.339,4.259])hoop(a,brass,0,h,0,1.063,.063)
  cy(a,teal,0,4.446,0,.331,.28,'y',1.043)
  cy(a,chrome,0,4.756,0,1.175,.371)
  cy(a,navy,0,4.975,0,1.216,.128)
  for(let h of [4.641,4.871])hoop(a,iron,0,h,0,1.182,.025)
  panel(a,0,4.757,1.201,['基准',percent(rich)+' 氧化铁',v===2?'回收 90%':'× 112 / 160','含铁 96%'][i],navy,2.168)
  let heap=group(a,0,1.312,0)
  cy(heap,m,0,.5,0,.883,1)
  let seeds=range(257,j=>{let b=j*2.4,f=j<192?.877:sqrt(rand())*.824;return [f*cos(b),j<192?rand():1+.031*rand(),f*sin(b),.096+rand()*.053,b]})
  let stones=seedMesh(a,seeds.length,m,new T.DodecahedronGeometry(1)),falling=seedMesh(a,27,m,new T.DodecahedronGeometry(1))
  act(t=>{
   let amount=fill(t)*calc()[i]/1500*2.619
   heap.visible=stones.b.visible=amount>.015;heap.scale.y=amount
   if(amount>.015)stones.update(j=>{let [x,y,z,r,b]=seeds[j];return [x,1.331+amount*y,z,r,min(r,amount+.003),r,b,b*.72,b-.71]})
   falling.b.visible=fill(t)>.012&&fill(t)<.975
   if(falling.b.visible)falling.update(j=>{let f=(t*8+.618*j)%1;return [.254*sin(j*2),4.261-f*f*(2.881-amount),.263*cos(j*2),.097,.123,.108,f*6,j]})
  })
  select(a,labels[i]+'仓','拖动核对各步质量，点按切换题设。')
 }
 let idx=t=>stage(t)
 focus('铁与生铁',[2.744,2.633,.25],.584,-.117,.209)
 extra.diagram=t=>[...calc(),stage(t),yield0]
 extra.rows=t=>labels.map((s,i)=>[s,show(i,t)])
 extra.note=t=>['四个料仓表示同一批矿石的计算步骤，按质量示意高度。','先乘氧化铁的质量分数 '+percent(rich)+'。剩下的杂质不计入氧化铁。','氧化铁中铁的质量分数为 112/160。'+(v===2?'本条件再乘 90% 回收率。':'按理论量计算。'),'生铁含铁 96%。用 '+show(2,t)+' 除以 96% 得生铁总质量，按需保留一位小数。'][idx(t)]
}


function rust01(){
 let o=setScene(1,12.199,8.032,2.408,-.081,.194),g=group(o,-2.947,.014,.077)
 plate(g,0,0,5.479,2.366,teal)
 box(g,navy,0,2.666,-.952,5.215,4.716,.117,.092)
 for(let s of [-1,1]){
  cy(g,steel,s*2.537,2.573,-.296,.071,4.832)
  cy(g,brass,s*2.537,.431,-.296,.171,.289)
  cy(g,brass,s*2.537,4.915,-.296,.12,.234)
 }
 box(g,teal,0,4.938,-.373,5.447,.247,.991,.045)
 box(g,steel,0,3.664,-.427,5.211,.111,.233,.02)
 let active=i=>i===0||i===v,degree=(i,t)=>active(i)?ease(t,[.212,.417,.496][i],[.851,.947,.973][i])*[1,.747,.713][i]:0
 let names=['水和空气',v===1?'去油层':'油隔绝',v===2?'有湿气':'干燥空气']
 for(let i of [0,1,2]){
  let x=(i-1)*1.686,b=vial(g,x,.497,.191,.67,3.904,'tube')
  cy(g,iron,x,.39,.191,.489,.238)
  hoop(b,steel,0,3.167,0,.694,.046)
  for(let s of [-1,1])rod(b,iron,[s*.679,3.167,.033],[s*.684,3.167,-.823],.04)
  if(i<2){
   let liq=fluid(b,.633,i?2.593:1.287,0x83cdee,.279,.045,true)
   if(i===1&&v!==1){
    let oil=fluid(b,.631,.321,0xffac16,.809,2.636)
    oil.m.metalness=.018;oil.m.envMapIntensity=.113;oil.m.roughness=.367;oil.top.material.opacity=.633
    cy(b,mat(0xe29616,.029,.437,{transparent:true,opacity:.661,depthWrite:false}),0,2.785,0,.612,.244).renderOrder=6
   }
  }else{
   cy(b,rubber,0,3.884,0,.563,.476,'y',.725)
   hoop(b,brass,0,4.041,0,.691,.031)
   cy(b,ivory,0,2.663,0,.592,.189)
   seedMesh(b,73,v===2?mtl(0x968276):snow,new T.DodecahedronGeometry(1),()=>{let a=rand()*TAU,q=sqrt(rand())*.497;return [q*sin(a),2.799+rand()*.297,q*cos(a),.101,.104,.118,a,rand()*6]})
  }
  let nail=group(b,-.161,.199,.164)
  nail.rotation.z=-.159
  cy(nail,steel,0,1.159,0,.146,1.771)
  cy(nail,steel,0,.137,0,.004,.289,'y',.146)
  cy(nail,steel,0,2.079,0,.284,.121)
  cy(nail,chrome,0,2.142,0,.236,.017)
  for(let j of [0,1]){
   let patches=group(nail),m=j?mtl(0xd45d1c):rust
   let dots=range(157,()=>{let a=rand()*TAU,y=.293+rand()*1.728;return [a,y,.024+rand()*.069,.071+.496*rand()+.148*Math.abs(1.137-y)]})
   let marks=seedMesh(patches,dots.length,m,new T.DodecahedronGeometry(1))
   act(t=>{let d=degree(i,t);marks.b.visible=d>.051;if(d>.051)marks.update(j=>{let [a,y,r,p]=dots[j],q=r*clamp((d-p)*3.542);return [.139*sin(a),y,.139*cos(a),q,q*1.357,q,a,a*y]})})
  }
  panel(g,x,.371,1.202,names[i],navy,1.559)
  select(b,['甲管','乙管','丙管'][i],'拖动观察锈斑，点按改变对照。')
 }
 // 车架两侧分别制作叉腿，漆膜开裂位置出现锈点。
 let bike=group(o,2.793,0,-.347),enamel=paint(0x0c8b73)
 bike.rotation.y=-.183
 const rear=[-1.539,1.173,0],front=[1.539,1.173,0],hub=[-.396,1.063,0],seat=[-.839,2.658,0],fork=[1.013,2.691,0],neck=[1.116,2.291,0]
 for(let axle of [rear,front]){
  let wheel=group(bike,...axle)
  ring(wheel,rubber,0,0,0,1.087,.091)
  ring(wheel,mtl(0xe1d8b9),0,0,.034,1.027,.031)
  ring(wheel,al,0,0,0,.978,.049)
  cy(wheel,chrome,0,0,0,.156,.326,'z')
  for(let s of [-1,1]){
   cy(wheel,iron,0,0,.183*s,.079,.129,'z',.079,6)
   for(let n=0;n<12;n++){
    let d=(n/6+s/24)*pi
    rod(wheel,chrome,[.148*sin(d-.437),.148*cos(d-.437),s*.091],[.973*sin(d),.973*cos(d),0],.012)
   }
   rod(bike,enamel,[axle[0],axle[1],.173*s],axle===front?neck:seat,.052)
   if(axle===rear)rod(bike,enamel,[...axle.slice(0,2),.165*s],hub,.049)
  }
  let fender=range(24,j=>[1.229*cos(.397+j*.109),1.229*sin(.397+j*.109),0])
  tube(wheel,steel,fender,.045)
  select(wheel,axle===rear?'后轮':'前轮','点按更换对照，拖动看漆层破损处。')
 }
 for(let [a,b,r] of [[hub,seat,.092],[hub,neck,.115],[seat,fork,.088],[neck,fork,.128],[seat,[-.918,2.981,0],.062],[fork,[.896,3.29,0],.072]]){
  rod(bike,a===fork||a===seat&&b!==fork?chrome:enamel,a,b,r)
  ball(bike,enamel,...a,r*1.054)
 }
 ball(bike,mtl(0x5b3126),-.863,3.008,0,.494,.124,.246)
 rod(bike,chrome,[.896,3.29,0],[1.137,3.349,0],.072)
 tube(bike,chrome,[[.86,3.433,-.667],[1.213,3.364,-.39],[1.137,3.349,0],[1.213,3.364,.39],[.86,3.433,.667]],.041)
 for(let s of [-1,1])rod(bike,rubber,[.82,3.433,s*.683],[1.039,3.397,s*.557],.079)
 let crank=group(bike,...hub)
 cy(crank,iron,0,0,.173,.266,.099,'z')
 ring(crank,chrome,0,0,.217,.275,.034)
 ring(bike,iron,rear[0],rear[1],.218,.179,.03)
 for(let s of [-1,1]){
  rod(bike,iron,[rear[0],rear[1]+s*.191,.227],[hub[0],hub[1]+s*.279,.227],.03)
  rod(crank,chrome,[0,0,s*.244],[.282*s,-.403*s,s*.242],.053)
  box(crank,rubber,.282*s,-.403*s,.386*s,.214,.093,.318,.034)
  box(crank,orange,.282*s,-.403*s,.551*s,.152,.055,.017,.011)
 }
 rod(bike,steel,[-.866,1.087,-.068],[-1.124,.026,-.783],.045)
 ball(bike,rubber,-1.124,.051,-.783,.11,.054,.075)
 let chip=group(bike,.277,2.679,.061)
 ball(chip,iron,0,0,.021,.236,.069,.033)
 let stains=group(chip)
 seedMesh(stains,71,rust,new T.DodecahedronGeometry(1),()=>{let x=rand()*.449-.224,r=rand()*.035+.017;return [x,(1-x*x*14)*(.107*rand()-.053),.057,r,r*.812,r,rand(),rand()]})
 act(t=>stains.scale.setScalar(.001+ease(t,.618,.938)))
 select(bike,'车架破漆处','拖动看破漆处，点按选择条件。')
 let status=(i,t)=>degree(i,t)>.182?'有锈斑':t<.312?'观察中':'未见锈斑'
 focus('液面与铁钉',[-2.949,2.151,.337],.526,-.082,.167)
 extra.diagram=t=>[degree(0,t),degree(1,t),degree(2,t),ease(t,.618,.938)]
 extra.rows=t=>names.map((s,i)=>[s,status(i,t)])
 extra.note=t=>t>.826?'右侧车架破漆处接触湿空气。补漆可重新隔开水和氧气。':v===0?'比较甲、乙考察氧气。比较甲、丙考察水。':v===1?'去掉乙管油层，空气中的氧可逐渐进入水中。':'假设干燥剂失效，丙管内的湿空气仍能接触铁钉。'
}

