// 第十单元  ·  课题 2  /  三　中和反应
function model(){[indicator22,curve22,meeting22,silica22,plant22,soil22][k]()}

// Reuse the same fixed row of atom IDs in both the three-dimensional cell and the microscope.
// Rows 0 and 2 retain the original oxygen through the OH⁻ → H₂O transition.
function ions22(t){
 const mix=ease(t,.16,.96),pairs=[],steps=[.44,.69],scale=.92
 for(let j=0;j<2;j++){
  let direction=j?-1:1,u=ease(t,.18+j*.19,steps[j]),q=ease(t,steps[j],.98),close=t>=steps[j],x=lerp(-1.32,-.28,u)+q*direction*.975,
  y=direction*(.89+.18*cos(5*t+j))+.18+.11*sin(t*8+j),z=direction*(.25+.34*sin(t*6)),a=.23*direction+.45*q
  pairs.push([close?'W':'OH',x,y,z,scale,0,a,0])
  pairs.push(['HI',lerp(1.42,x+scale*(.438*cos(a)+.34*sin(a)),u),y-(.34*cos(a)-.438*sin(a))*scale*u+.33*(1-u)*sin(8*t+j),lerp(-z,z,u),close?0:.82,0,a,0])
 }
 let spectator=(side)=>{let two=side<0?v===1:v===2,kind=side<0?(two?'Ca':'Na'):(two?'S4':'Cl')
  for(let j=0;j<2;j++){
   let x=side*((two?3.12:3.24-j*.28)-mix*.27+.28*sin(t*6+j)),y=(two?0:(j?-1:1)*1.02)+.3*cos(j+side+t*6),
   z=(j?1:-1)*.43+.34*sin(t*5+side)
   pairs.push([kind,x,y,z,two&&j?0:kind==='S4'?.84:1.05,.2,j+side+t*.41,.54])
  }
 }
 spectator(-1);spectator(1)
 return pairs
}
const salt22=['NaCl','CaCl₂','Na₂SO₄'],formula22=['NaOH + HCl = NaCl + H₂O','Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O','2NaOH + H₂SO₄ = Na₂SO₄ + 2H₂O']
function microIons22(t){
 const q=ions22(t)
 for(let i of [0,2]){
  const [id1,x,y,z,size,drift,angle]=q[i],kRot=i=>new T.Euler(.23+.24*sin(1.8*i),.3*sin(i*3+1),angle)
  if(id1==='W'){
   if(track===i+1){q[i+1]=q[i];q[i]=['OH',0,0,0,0]}
   continue
  }
  // Follow the oxygen centre when the microscope swaps OH⁻ for H₂O.
  const bend=Math.atan2(-.34,-.438)-Math.atan2(-.29,.49)
  const e=kRot(i);e.z+=bend
  const offset=V(-.13,.06,0).multiplyScalar(size).applyEuler(e)
  q[i]=['OH',x-offset.x,y-offset.y,z-offset.z,size,0,angle+bend,0]
  const u=ease(t,i?.37:.18,i?.69:.44)
  const dest=V(.438,-.34,0).multiplyScalar(size).applyEuler(kRot(i))
  q[i+1][1]=lerp(1.42,x+dest.x,u)
  q[i+1][2]=lerp(y+.33*sin(8*t+i*.5),y+dest.y,u)
  q[i+1][3]=lerp(-z,z+dest.z,u)
 }
 return q
}
function meeting22(){
 let o=setScene(4,10.53,6.03,2.64,-.123,.224)
 const cell=group(o,0,2.87,0),glass=glassMat(.067,0x94cced,.21)
 const field=mat(0x122e42,.11,.367,{bumpMap:rough,bumpScale:.009}),line=glow(0x39a9d5,.53)
 const chamber=plate(o,0,0,9.32,3.96,navy)
 box(chamber,field,0,.379,0,9.23,.19,3.91,.077)
 for(let x of [-4.52,4.52])for(let z of [-1.69,1.69]){
  cy(o,steel,x,2.75,z,.049,4.74)
  for(let y of [.49,5.06]){cy(o,teal,x,y,z,.161,.35);hoop(o,brass,x,y+.05,z,.157,.013)}
  screw(o,x,5.23,z,.085)
 }
 for(let y of [.455,5.08]){
  for(let z of [-1.69,1.69]){
   box(o,steel,0,y,z,9.12,.11,.091,.021);box(o,line,0,y-.065,z,9,.02,.036)
  }
  for(let x of [-4.52,4.52])box(o,chrome,x,y,0,.093,.093,3.36,.022)
 }
 for(let x of [-4.5,4.5])box(o,glass,x,2.76,0,.035,4.46,3.3)
 box(o,glass,0,2.76,1.67,8.96,4.53,.025)
 const rear=inkTex(1024,512,(g,w,h)=>{
  let b=g.createRadialGradient(561,250,1,561,250,601);b.addColorStop(0,'#155477');b.addColorStop(1,'#071a2c')
  g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle='#9fffff47'
  for(let i=0;i<400;i++){let x=rand()*w,y=rand()*h,r=rand()*1.46;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  g.strokeStyle='#a5d9f720';g.lineWidth=1.35
  for(let i=0;i<23;i++){g.beginPath();g.moveTo(i*46,0);g.lineTo(i*46,h);g.stroke();g.beginPath();g.moveTo(0,i*46);g.lineTo(w,i*46);g.stroke()}
 })
 box(o,mat(0xffffff,.11,.44,{map:rear,emissive:0x91cbea,emissiveMap:rear,emissiveIntensity:.44}),0,2.76,-1.735,8.98,4.63,.07,.027)
 for(let i=0;i<8;i++){
  let z=(i-3.5)*.41;box(o,i%2?steel:line,0,.481,z,8.86,.013,.014)
 }
 const baffle=group(o,0,.51,0)
 box(baffle,glassMat(.12,0x84bcce,.33),0,2.22,0,.054,4.44,3.29)
 box(baffle,brass,0,2.22,1.64,.05,4.46,.046)
 act(t=>{let a=1-ease(t,.01,.245);baffle.visible=a>.004;baffle.scale.y=max(a,.001)})
 panel(o,-3.27,.378,1.959,v===1?'Ca(OH)₂':'NaOH',teal,2.09)
 panel(o,3.27,.378,1.959,v===2?'H₂SO₄':'HCl',teal,2.09)
 displayAt(o,0,.374,1.968,3.87,.472,t=>'H₂O   ×   '+((t>=.44?1:0)+(t>=.69?1:0))+'     /     '+(t<.69?'···':salt22[v]))
 let stone=c=>new T.MeshPhysicalMaterial({color:c,metalness:.145,roughness:.188,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.21})
 const c={W:stone(0xec2e24),HI:stone(0xf4faff),Na:stone(0xa776f8),Ca:stone(0xb6ef5c),Cl:stone(0x26bf77),S:stone(0xfac616)}
 const el0=(o,col,x,y,z,r)=>ball(o,c[col],x,y,z,r)
 const bodies=ions22(0).map(([id1],i)=>{
  let h=group(cell),tail=null
  if(id1==='OH'){
   el0(h,'W',0,0,0,.414)
   for(let j of [-1,1]){
    let atom=group(h);if(j===1)tail=atom
    let pos=[.483*j,-.378,0];rod(atom,ivory,[0,0,0],pos,.112)
    el0(atom,'HI',...pos,.261)
   }
   select(h,'含氧微粒','拖动看氧原子怎样从氢氧根进入水分子。',start)
  }else if(id1==='S4'){
   el0(h,'S',0,0,0,.31)
   for(let j=0;j<4;j++){
    let r=j*TAU/3,loc=j<3?[.604*cos(r),.604*sin(r),-.21]:[0,0,.642]
    rod(h,ivory,[0,0,0],loc,.085);el0(h,'W',...loc,.269)
   }
  }else el0(h,id1,0,0,0,id1==='HI'?.29:id1==='Ca'?.52:id1==='Cl'?.465:.423)
  if(i>=4){
   const symbol={Na:'Na⁺',Ca:'Ca²⁺',Cl:'Cl⁻',S4:'SO₄²⁻'}[id1]
   select(h,symbol,'旁观离子仍分散在水中。点按更换酸或碱。')
  }
  return {h,tail}
 })
 const lights=[0,1].map(i=>{let a=group(cell);ring(a,glow(0x72f8ed,1.9),0,0,0,.84,.022);return a})
 act(t=>{
  const parts=ions22(t)
  parts.forEach(([id1,x,y,z,s,dr,ang],i)=>{
   const {h,tail}=bodies[i];h.position.set(1.088*x,1.116*y-.068,1.22*z);h.visible=s>0
   h.rotation.set(i>=4?.42*cos(i+4*t):0,i>=4?.453*sin(i+4*t):0,ang);h.scale.setScalar(1.13*s)
   if(tail)tail.visible=id1==='W'
  })
  lights.forEach((l,j)=>{let f=(t-[.44,.69][j])/.185;l.visible=f>=0&&f<=1;l.position.copy(bodies[j*2].h.position);l.scale.setScalar(.1+1.17*clamp(f))})
 })
 runPart(cell,'粒子追踪',-2.28,-.044,1.875,32,59)
 select(baffle,'分隔板','拖动混合两侧的微粒。',start)
 focus('看成键',[.078,3.93,.31],.435,-.077,.104)
 const mid=t=>Number(t>=.44)+Number(t>=.69)
 extra.diagram=t=>[mid(t),v===1?1:2,v===2?1:2,t]
 extra.rows=t=>[['H⁺ / OH⁻',(2-mid(t))+' / '+(2-mid(t))],['新生成 H₂O',mid(t)+' 个'],[v===1?'Ca²⁺':'Na⁺',v===1?'1 个':'2 个'],[v===2?'SO₄²⁻':'Cl⁻',v===2?'1 个':'2 个']]
 extra.micro=t=>({title:'反应粒子',keys:[v===1?'Ca':'Na',v===2?'S4':'Cl','OH','HI','W'],particles:microIons22(t),wet:false,text:mid(t)===2?'只画新生成的水，省略原有溶剂水。':'简写 H⁺，省略水合结构及原有溶剂水。'})
 extra.note=t=>t<.18?'每侧总电荷都为零。留意一价和二价离子的个数。':t<.69?'H⁺ + OH⁻ → H₂O。追踪同一个氧原子，看看它连接几个氢。':formula22[v]+'。盐的离子仍分散在溶液中。'
}

function silica22(){
 const o=setScene(0,12.08,6.33,2.77,.066,.187),wet=v===1,heat=v===2
 const peak=t=>ease(t,.246,.458)*(1-ease(t,.552,.99))
 const change=t=>wet?1:heat?0:ease(t,.333,.575)
 const mix=t=>ease(t,.182,.357),delta=t=>.848*peak(t)
 const crystalBlue=col(0x0944d2),crystalRed=col(0xe1354a)
 const batch=(o,h,conv)=>{
  let m=new T.MeshPhysicalMaterial({color:0x0944d2,roughness:.238,metalness:.097,clearcoat:1,clearcoatRoughness:.16})
  let g=group(o,0,h,0)
  for(let k=0;k<3;k++){
   let r=[.25,.335,.352][k],n=[5,7,8][k]
   for(let i=0;i<n;i++){let angle=i*TAU/n+.42*k;ball(g,m,r*sin(angle),.215*k,r*cos(angle),.113+.019*rand(),.118+.015*rand(),.126)}
   ball(g,m,0,.207*k-.027,0,.149)
  }
  act(t=>m.color.copy(crystalBlue).lerp(crystalRed,conv(t)))
 }
 const bar=(o,h,level)=>{
  let b=group(o,0,h,0)
  seedMesh(b,14,snow,new T.CylinderGeometry(.093,.104,.123,10),i=>{let a=i*TAU/7+.44*floor(i/7);return [.279*sin(a),.124*floor(i/7),.279*cos(a),1,1,1,a*.12,.94,rand()]})
  act(t=>{let f=level(t);b.scale.setScalar(max(f,.0001));b.visible=f>.01})
 }
 const rack=group(o,-3.537,0,.128)
 plate(rack,0,0,3.664,2.077,teal)
 for(let hand of [-1,1]){
  let x=1.691*hand
  cy(rack,brass,x,1.61,0,.058,2.673);cy(rack,teal,x,2.796,0,.123,.226);nut(rack,x,2.93,0,.111)
  cy(rack,oak,0,2.784,.644*hand,.074,3.578,'x')
  for(let h of [.49,2.774])cy(rack,oak,x,h,0,.084,1.421,'z')
 }
 for(let r=0;r<2;r++){
  let x=(r-.5)*1.788,t=vial(rack,x,.444,0,.551,3.845,'tube')
  for(let h of [.412,2.783])hoop(rack,h<1?rubber:brass,x,h,0,h<1?.363:.575,h<1?.135:.035)
  cy(t,navy,0,3.805,0,.509,.266,'y',.541);cy(t,teal,0,3.992,0,.603,.13);hoop(t,brass,0,4.013,0,.603,.016)
  batch(t,.31,()=>Number(!r&&wet))
  if(r){let liq=fluid(t,.518,1.916,0x9bd9df,.246,.04,true);liq.rim.material.color.setHex(0x4c969f)}
  else bar(t,.936,()=>1)
  panel(rack,x,.583,1.007,r?'乙  无水醋酸':'甲  NaOH',navy,1.731)
  select(t,r?'乙管':'甲管',r?'无水醋酸中放入蓝色硅胶。点按切换实验。':'仅有固体 NaOH 和硅胶。点按切换受潮对照。',()=>setOption(r?(v+1)%3:wet?0:1))
 }
 const box0=group(o,.616,0,0)
 plate(box0,0,0,3.685,3.425,navy)
 let c=group(box0,0,.292,0),chamber=lathe(c,glassMat(.082,0xdbedf9,.57),0,0,0,[[0,0],[1.401,0],[1.486,.048],[1.5,.179],[1.5,2.68],[1.484,2.792],[1.376,2.916],[1.225,3.029],[1.164,3.2],[1.164,3.538],[1.215,3.538],[1.21,3.684],[1.125,3.684]])
 chamber.renderOrder=9
 hoop(c,glassMat(.6),0,.072,0,1.44,.07);hoop(c,glassMat(.573),0,3.626,0,1.177,.063)
 cy(c,rubber,0,3.648,0,1.104,.36,'y',1.171);cy(c,teal,0,3.869,0,1.265,.126);hoop(c,brass,0,3.902,0,1.258,.019)
 const b=vial(c,-.318,.467,0,.597,4.363,'tube')
 cy(b,navy,0,4.34,0,.548,.28,'y',.578);cy(b,teal,0,4.514,0,.638,.138);hoop(b,brass,0,4.542,0,.635,.018)
 batch(b,.364,change)
 if(!heat){
  bar(b,1.02,t=>1-ease(t,.272,.621))
  let dose=vial(b,0,2.57,0,.316,1.48,'plain')
  cy(dose,steel,0,0,0,.128,.154);cy(dose,chrome,0,1.594,0,.037,.31)
  waterFill(dose,.29,1.203,t=>1-mix(t),0x85c6dc,.46)
  let fluid0=fluid(b,.573,2.097,0x8ed0d9,.239,.058,true)
  act(t=>{fluid0.a.visible=mix(t)>.12;fluid0.a.scale.y=max(.001,mix(t))})
  stream(b,[[0,2.489,0],[0,2.1,0],[0,1.16,0]],mix,glassMat(.53,0x649dbd),.068)
 }
 const heater=group(c)
 for(let y=.19;y<.598;y+=.136)hoop(heater,glow(0xea5236,1.125),0,y,0,1.56,.052)
 act(t=>heater.visible=heat&&peak(t)>.156)
 panel(box0,0,.425,1.724,heat?'丙   仅加热外瓶':'丙   两种原料',teal,2.735)
 const colX=4.24
 const u=group(o,colX,0,0)
 plate(u,0,0,2.77,1.86,teal)
 box(u,ivory,0,2.773,-.221,2.121,4.814,.092,.088)
 for(let d of [-1,1])box(u,navy,d*1.086,2.771,-.235,.093,4.861,.16,.028)
 const y0=2.822,r=.588,waterColor=mat(0x079ac6,.11,.19,{emissive:0x194c7c,emissiveIntensity:.31})
 for(let i=-14;i<=14;i++){
  let y=y0+i*.138,len=i%5?.218:.537
  box(u,i?navy:red,0,y,-.168,len,.018,.012)
  for(let d of [-1,1])box(u,i?navy:red,.817*d,y,-.162,i%5?.077:.22,.016,.009)
 }
 let bend=[[-r,1.409,0],[-r,1.095,0],[-.527,.804,0],[-.34,.677,0],[0,.661,0],[.34,.677,0],[.527,.804,0],[r,1.095,0],[r,1.409,0]]
 tube(u,waterColor,bend,.102,72)
 const outer=glassMat(.349,0xbbeafa,.766)
 tube(u,outer,bend,.14,72).renderOrder=17
 for(let d of [-1,1]){
  let x=r*d
  let tube0=lathe(u,outer,x,0,0,[[.14,1.404],[.14,5.296],[.125,5.296]]);tube0.renderOrder=17
  let w=cy(u,waterColor,x,0,0,.102,1),men=hoop(u,waterColor,x,y0,0,.091,.013)
  act(t=>{let top=y0+d*delta(t);w.scale.y=top-1.394;w.position.y=(top+1.394)*.5;men.position.y=top})
  for(let y of [1.614,4.362]){hoop(u,brass,x,y,0,.147,.023);cy(u,steel,x,y,-.12,.05,.137,'z')}
  if(d===1)hoop(u,glassMat(.622),x,5.295,0,.142,.025)
 }
 let left=.616+.617,right=colX-r,route=[[left,3.514,0],[left,4.861,0],[left,5.32,0],[left+.089,5.51,0],[left+.317,5.587,0],[right-.314,5.587,0],[right-.085,5.515,0],[right,5.296,0]]
 tube(o,outer,route,.139,74).renderOrder=17
 for(let x of [left,right])hoop(o,teal,x,x===left?4.238:5.285,0,.153,.042)
 panel(u,0,.382,.911,'U 形管   /   水',navy,2.239)
 box(u,red,0,y0,-.16,2.05,.023,.011)
 runPart(box0,'丙管',1.806,-.27,.29,-83,-49)
 select(u,'U 形管','拖动观察液面差，再回看恢复相平的时刻。',start)
 focus('硅胶与水柱',[2.474,2.217,0],.585,.056,.12)
 extra.diagram=t=>[delta(t)/.848,Number(wet),change(t),Number(heat),mix(t)]
 extra.rows=t=>[['甲 / 乙',wet?'红 / 蓝':'蓝 / 蓝'],['丙硅胶',change(t)>.99?'红色':change(t)>.01?'变色中':'蓝色'],['U 形管',peak(t)>.005?'左低右高':'相平'],['丙条件',heat?'外瓶受热':wet?'碱已受潮':'干燥原料']]
 extra.note=t=>heat?'丙只加热外瓶，硅胶保持蓝色。管内液面差反映压强差。':wet?'甲、丙的硅胶起初就变红。此时无法排除原料带水。':t<.25?'先确认两组单独原料没有使硅胶变红。':t<.75?'反应放热，使外瓶中空气受热。看硅胶和水柱各自发生了什么。':'液面恢复相平，丙的硅胶仍红。结合两组对照，支持有水生成。'
}

// 25 °C ideal dilute strong acid / strong base. Free concentrations include water autoionization.
function ph22(ml,mode=0){
 const residual=.010*((mode===2?-1:1)*(5-ml*(mode===1?2:1)))/(5+ml)
 const dominant=(abs(residual)+Math.sqrt(residual*residual+4e-14))/2
 return residual>=0?14+Math.log10(dominant):-Math.log10(dominant)
}
function vessel22(o,x,y,z,r,mlh,cap){
 const h=.168+(cap+1.05)*mlh,cup=vial(o,x,y,z,r,h,'plain')
 curved(cup,r*1.009,.138+(cap+1)*mlh*.5,mlh*(cap+1),1.126,(g,w,h)=>{
  g.font='bold 209px Arial';g.textBaseline='middle';g.strokeStyle='#f4f7ea';g.fillStyle='#132b40';g.lineWidth=26
  for(let i=1;i<=cap;i++){
   let y=h-i*h/(cap+1),big=i%5===0,dx=big?442:224
   g.fillRect(24,y,dx,big?19:13)
   if(big){g.strokeText(String(i),513,y);g.fillText(String(i),513,y)}
  }
  g.font='bold 158px Arial';g.fillText('mL',503,h-1.075*h/(cap+1))
 },-.865)
 const sp=group(cup);sp.rotation.y=-1.632
 tube(sp,glassMat(.55),[[-.231,h,r-.048],[0,h+.037,r+.214],[.23,h,r-.048]],.033)
 return cup
}
function dye22(li,f){
 let clear=col(0xb6dfeb),fuchsia=col(0xf10f6e)
 for(let m of [li.m,li.rim.material,li.top.material])m.color.copy(clear).lerp(fuchsia,f)
 li.m.opacity=.268+.35*f;li.rim.material.opacity=.354+.369*f;li.top.material.opacity=.164+.37*f
}
function bead22(o,x,y,z,get,h,r=.091){
 const water=glassMat(.764,0x7bbbe0,.29)
 const d=ball(o,water,x,y,z,r,r*1.55,r);d.renderOrder=18
 const ring0=hoop(o,glassMat(.65),x,y,z,.215,.015)
 ring0.renderOrder=18
 act(t=>{
  let k=get(t),q=k%1;d.visible=k>0&&q<.89&&q>.015;d.scale.set(r,r*(1.51+.2*sin(q*pi)),r)
  d.position.y=lerp(y,h(t),(q/.89)**2)
  ring0.visible=q>.715&&k>0;ring0.position.y=h(t);ring0.scale.setScalar(.164+clamp((q-.715)/.285)*1.59)
 })
}
function indicator22(){
 const o=setScene(1,10.58,6.95,3.067,-.21,.268)
 const ml=t=>t<.65?5*clamp((t-.204)/.446):5+ease(t,.742,.988)
 const ph=t=>v===1?14+Math.log10(.05/(5+ml(t))):ph22(ml(t))
 let progress=t=>v===2?0:ease(t,.048,.138)*ease(ph(t),8.23,9.92)
 const h=t=>.138+(5+ml(t))*.235
 const cup=vessel22(o,-.22,.132,0,1.73,.235,12),li=waterFill(cup,1.676,2.82,t=>(5+ml(t))/12,0xb5dfed,.32)
 cy(o,ivory,-.22,.068,0,2.071,.127);hoop(o,teal,-.22,.067,0,2.072,.028)
 act(t=>dye22(li,progress(t)))
 let stirrer=stir(cup,1.38,4.499,t=>ease(t,.078,.991))
 let cap=pipette(cup,.19,3.692,-.269,.058),mark=pipette(cup,-.521,3.69,.131)
 let head=group(o,-2.562,0,-.882)
 cy(head,teal,0,.114,0,.525,.219);cy(head,chrome,0,2.5,0,.077,4.76);cy(head,brass,0,4.865,0,.119,.088)
 let bar=group(head,0,4.491,0)
 rod(bar,chrome,[0,0,0],[2.51,0,.613],.061)
 cy(bar,navy,0,0,0,.172,.491);grip(bar,-.204,0,0,.115,.278,teal).rotation.z=1.571
 hoop(bar,brass,2.531,0,.613,.122,.037)
 let indicatorBottle=bottle(o,-3.916,0,-.239,.835,3.058,'酚酞','指示剂',0x622e18,navy)
 let acidBottle=bottle(o,3.255,0,-.423,1.023,3.943,v===1?'蒸馏水':'稀盐酸',v===1?'H₂O':'HCl',v===1?0x124b6a:0x163c42,teal)
 let tip=group(o,-2.914,0,1.645)
 cy(tip,ivory,0,.148,0,.655,.283);cy(tip,navy,0,.286,0,.583,.022);hoop(tip,teal,0,.289,0,.601,.027)
 cy(tip,steel,.319,.958,-.124,.033,1.318)
 rod(tip,steel,[.319,1.605,-.124],[.098,1.605,0],.029)
 hoop(tip,teal,0,1.605,0,.118,.03)
 cy(tip,navy,.319,.38,-.124,.079,.17)
 act(t=>{let a=ease(t,.142,.313),arc=sin(pi*a)
  mark.visible=v!==2;mark.position.set(-.521-2.173*ease(a,0,.48),3.69+.257*arc-3.303*ease(a,.49,1),.131+1.514*ease(a,0,.48));mark.rotation.z=.072*arc
 })
 if(v!==2)bead22(cup,-.521,3.69,.131,t=>3*ease(t,.007,.132),h)
 bead22(cup,.19,3.692,-.269,t=>ml(t)*4,h,.106)
 const plumes=range(9,i=>{
  let mat0=mat(0xffd9e4,.015,.63,{transparent:true,opacity:.2,depthWrite:false})
  let a=ball(cup,mat0,0,0,0,.17,.225,.165);a.renderOrder=8;return a
 })
 act(t=>plumes.forEach((a,i)=>{
  let z=(ml(t)*4+i*.085)%1,r=.115+.59*z,theta=19*t+4*z
  a.position.set(.19+r*sin(theta),h(t)-.153-.725*z,-.269+r*cos(theta))
  a.scale.set(.071+z*.115,.117+.155*z,.107+.11*z)
  a.material.opacity=.36*(1-z)*progress(t)
  a.visible=ml(t)>.04&&ml(t)<5&&v===0
 }))
 const tag0=group(o,3.239,0,1.124);plate(tag0,0,0,2.639,1.119,teal)
 box(tag0,ivory,0,.672,0,2.478,.833,.718,.083)
 displayAt(tag0,0,.696,.377,2.295,.477,t=>ml(t).toFixed(2)+' mL')
 card(tag0,0,1.086,0,2.258,.615,'累计滴入量','#f8f3dc','#083d47').rotation.x=-pi/2
 runPart(cup,'杯中颜色',1.077,.367,1.303,73,43)
 select(cap,v===1?'水滴管':'盐酸滴管','左右拖动，回看每一段滴加过程。',start)
 select(stirrer,'玻璃棒','拖动搅拌并检查整杯颜色。',start)
 select(indicatorBottle,'酚酞','点按比较加酚酞与不加酚酞。',()=>setOption(v===2?0:2))
 select(acidBottle,'滴加液','点按比较稀盐酸与蒸馏水。',()=>setOption(v===1?0:1))
 focus('看落滴',[-.112,2.469,-.084],.519,-.145,.282)
 extra.diagram=t=>[ml(t),progress(t),ph(t),h(t)]
 extra.rows=t=>[['原碱液','5.00 mL'],[v===1?'已加水':'已加稀盐酸',ml(t).toFixed(2)+' mL'],['杯中颜色',progress(t)>.54?'红色':progress(t)>.055?'浅红色':'无色'],['酸碱性',ph(t)>7.0001?'碱性':ph(t)<6.9999?'酸性':'中性']]
 extra.note=t=>v===2?'没有酚酞时，颜色不随反应明显变化。可用 pH 检查酸碱性。':t<.204?'向 5 mL 稀 NaOH 溶液中滴入几滴酚酞。':v===1?'只加相同体积的水，溶液仍呈碱性。':ml(t)<5?'滴入稀盐酸并不断搅拌。留意液滴周围的局部变化。':ml(t)===5?'等浓度的两液等体积时恰好中和。先留样，再继续滴。':'稀盐酸过量仍无色。酚酞褪色不能证明 pH 恰为 7。'
}
function probe22(o,x,y,z,h){
 let q=group(o,x,y,z)
 cy(q,ivory,0,h*.569,0,.135,h*.832)
 cy(q,glassMat(.506),0,h*.127,0,.112,h*.183)
 ball(q,glassMat(.67,0x92d9fc),0,.105,0,.124,.129,.12);cy(q,steel,0,h*.116,0,.036,h*.19)
 for(let p of [.173,.829,.868])hoop(q,teal,0,h*p,0,.14,.022)
 cy(q,navy,0,h*.97,0,.173,.361);cy(q,brass,0,h+.148,0,.097,.1)
 return q
}
function curve22(){
 const o=setScene(0,10.236,7.183,3.041,.133,.204),eq=v===1?2.5:5,ml=t=>round(t*10000)/1000,ph=t=>ph22(ml(t),v)
 const presets=[-.05,0,.05].map(q=>eq+q)
 const actPoint=controls(['少一滴','恰好中和','多一滴'],i=>seek(presets[i]/10))
 act(t=>actPoint(presets.findIndex(x=>abs(ml(t)-x)<.0005)))
 const foot=plate(o,-.51,0,5.815,4.078,navy)
 box(foot,ivory,0,.456,0,5.631,.455,3.951,.111)
 cy(foot,graphite,.482,.729,.215,1.651,.094);hoop(foot,chrome,.482,.75,.215,1.638,.021)
 displayAt(foot,-.372,.448,1.98,2.981,.389,t=>'滴入  '+ml(t).toFixed(3)+' mL')
 const target=vessel22(o,-.028,.78,.215,1.444,.146,16)
 const liquid=waterFill(target,1.397,2.336,t=>(5+ml(t))/16,0x96d1e7,.387)
 let bar=group(target,0,.236,0)
 cy(bar,ivory,0,0,0,.074,1.206,'x')
 for(let side of [-1,1])ball(bar,ivory,.603*side,0,0,.074)
 act(t=>bar.rotation.y=-t*37)
 const source=group(o,-.496,0,.158)
 const pump=group(source,0,3.748,0)
 let top=2.393,clr=glassMat(.33),r=.382
 lathe(pump,clr,0,0,0,[[.056,0],[.067,.23],[.104,.31],[r,.424],[r,top+.076],[r+.086,top+.093],[r+.092,top+.169],[r-.024,top+.171]]).renderOrder=11
 const fill=waterFill(pump,r-.02,1.961,t=>1-ml(t)/10,0x52bdd2,.58,.433)
 cy(pump,glassMat(.522,0x78c2d4),0,.335,0,.087,.188,'y',.342)
 cy(pump,steel,0,.115,0,.054,.191)
 hoop(pump,teal,0,.253,0,.094,.021)
 const piston=group(pump)
 cy(piston,navy,0,.04,0,.354,.106);hoop(piston,brass,0,.05,0,.352,.014)
 let shaft=cy(pump,steel,0,2.495,0,.121,1)
 act(t=>{let y=.43+1.961*(1-ml(t)/10);piston.position.y=y;shaft.position.y=(y+2.717)*.5;shaft.scale.y=2.717-y})
 for(let i=0;i<=20;i++){
  let y=.433+i*.098
  box(pump,navy,-.212,y,.328,i%2?.054:.148,.013,.012)
 }
 cy(pump,teal,0,2.661,0,.288,.22);cy(pump,steel,0,2.806,0,.276,.087)
 const post=group(o,-2.798,0,.158)
 cy(post,chrome,0,3.531,0,.095,5.672);cy(post,teal,0,.878,0,.204,.47)
 for(let h of [4.19,6.244]){
  cy(post,teal,0,h,0,.173,.379)
  cy(post,steel,1.011,h,0,.07,2.017,'x')
  cy(post,brass,-.228,h,0,.099,.318,'x')
  hoop(source,brass,0,h,0,.394,.036)
 }
 let dial0=valve(foot,2.23,.467,2.136,.213,t=>t,teal)
 panel(post,0,2.341,.094,v===2?'NaOH':'HCl',teal,1.44)
 bead22(source,0,3.75,0,t=>20*ml(t),t=>.91+(ml(t)+5)*.146,.074)
 const tip=probe22(target,.724,.364,-.277,3.101)
 let panel0=group(o,3.328,0,0)
 plate(panel0,0,0,2.693,2.497,teal)
 for(let x of [-.82,.82]){cy(panel0,chrome,x,1.155,0,.073,1.747);cy(panel0,navy,x,.515,0,.179,.457)}
 box(panel0,navy,0,2.749,0,2.649,2.273,1.442,.19)
 box(panel0,ivory,0,2.738,.703,2.503,2.137,.117,.074)
 displayAt(panel0,0,3.118,.779,2.305,.878,t=>'pH  '+ph(t).toFixed(2),'#9effd9')
 for(let i=0;i<15;i++){
  let x=(i-7)*.148
  box(panel0,paint([0xc71c28,0xde2a1e,0xe05b16,0xec9809,0xf4c520,0xd7c339,0xa4c81f,0x22965c,0x008177,0x128090,0x1781ad,0x255da0,0x433889,0x4a297b,0x642976][i]),x,2.362,.781,.143,.283,.023,.007)
 }
 const cursor=group(panel0,0,2.123,.823)
 cy(cursor,navy,0,0,0,.102,.165,'y',.001,3);act(t=>cursor.position.x=(ph(t)-7)*.148)
 card(panel0,0,1.918,.777,1.627,.282,'25 ℃   /   模拟','#fff5db','#1c3740',.77)
 tube(o,rubber,[[.696,4.446,-.062],[.69,4.82,-.061],[1.077,5.029,-.082],[1.919,4.72,-.397],[2.785,4.361,-.281],[3.226,4.241,-.152],[3.226,3.853,-.152]],.053)
 cy(panel0,chrome,-.102,3.895,-.152,.146,.132)
 runPart(pump,'活塞',1.167,.11,.205,76,-38)
 runPart(target,'电极',.615,.724,-.277,61,-46)
 select(panel0,'pH 读数','按当前浓度与滴入量计算。点按切换实验。')
 select(dial0,'给液','切换滴加方向或盐酸浓度。')
 focus('电极与读数',[2.142,2.542,.157],.493,.191,.163)
 extra.diagram=t=>[ml(t),ph(t),eq,v,t]
 extra.rows=t=>[['杯内初液',v===2?'盐酸 5 mL':'碱液 5 mL'],['已滴入',ml(t).toFixed(3)+' mL'],['理想 pH',ph(t).toFixed(2)],['酸碱性',ml(t)===eq?'中性':ph(t)>7?'碱性':'酸性']]
 extra.note=t=>abs(ml(t)-eq)<.0001?'中和点 pH 7.00。增减一滴，检查突跃。':abs(ml(t)-eq)<.051?'一滴约 0.05 mL。比较中和点两侧。':v===1?'盐酸浓度加倍，观察突跃位置。':'25 ℃，两液均为 0.010 mol/L。'
}
