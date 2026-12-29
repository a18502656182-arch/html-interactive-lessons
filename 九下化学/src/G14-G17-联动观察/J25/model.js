// J25 · 第十单元  课题 3  四、化肥
function model(){[field25,rack25,plants25,fixed25,ash25,formula25][k]()}

// Purpose-built terrain: the milled front face exposes undulating soil horizons.
// The sky stays independent from the orbital camera and all physical objects are meshes.
function land25(w,h,y,a,b,skyMode=0){
 const o=sceneRoot;wide=w;span=h;aim=[0,y,0];az=a;alt=b
 const z=current();extra.quiz=[z.test,z.yes,z.no,z.why];extra.duration=z.duration;extra.more=z.help
 const sky=inkTex(1700,980,(g,W,H)=>{
  let shade=g.createLinearGradient(0,0,0,H),storm=skyMode===1
  let swatches=storm?['#21394e','#39577a','#9db6be','#536c62','#335456','#193740']:skyMode===2?['#688299','#c6cdcb','#f0e3c8','#8ea589','#5a7771','#183846']:['#4c94b7','#8fcedf','#ffe0ae','#89a77f','#427c73','#164d58']
  swatches.forEach((s,i)=>shade.addColorStop([0,.2,.369,.524,.722,1][i],s))
  g.fillStyle=shade;g.fillRect(0,0,W,H)
  for(let j=0;j<68;j++){
   let x=rand()*W,y=rand()*H*.305;g.save();g.translate(x,y);g.scale(1.8,.49)
   let r=rand()*96+48,grad=g.createRadialGradient(0,0,1,0,0,r)
   grad.addColorStop(0,storm?'#b9cfdb17':'#fff8dd2e');grad.addColorStop(1,'#ffffff00')
   g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r);g.restore()
  }
  for(let j=0;j<3;j++){
   g.fillStyle=storm?['#7492a0','#5c7b85','#4d7174'][j]:['#91adab','#78a39c','#63958c'][j]
   g.beginPath();g.moveTo(0,H*.68)
   for(let x=-5;x<W+11;x+=9){
    let y=H*(.315+.053*j)+24*sin(.0028*x+4*j)+22*sin(.0087*x-2*j)+13*cos(.019*x+j)+4*sin(.04*x)+3*rand()
    g.lineTo(x,y)
   }
   g.lineTo(W,H*.68);g.closePath();g.fill()
  }
  let below=g.createLinearGradient(0,421,0,H);below.addColorStop(0,'#284b4700');below.addColorStop(.31,storm?'#40615e':'#638573');below.addColorStop(1,'#163441')
  g.fillStyle=below;g.fillRect(0,414,W,H-414)
 })
 scene.background=extra.sky=sky;extra.dark=skyMode!==2
 scene.environmentIntensity=skyMode===1?.752:.818;R.toneMappingExposure=.967
 key.position.set(-7.85,10.5,4.21);key.intensity=skyMode===1?2.15:2.89
 put(o,new T.DirectionalLight(skyMode===1?0xa4cedf:0xffeca8,1.177),-3,6,-7)
 return o
}
function soilBlock25(o,x,y,z,w,h,depth,wet=false){
 let core=group(o,x,y,z)
 let palette=wet?['#5d4939','#87613f','#714629','#4f351f','#423326']:['#8e7854','#bc8751','#9e663f','#7e492c','#4c3324']
 const tex0=inkTex(1536,640,(g,W,H)=>{
  for(let j=0;j<5;j++){
   let color=palette[j],base=[1.07,.88,.596,.364,.137][j]*H
   g.beginPath();g.moveTo(0,0)
   for(let a=0;a<=W+3;a+=3)g.lineTo(a,base+15*sin(j*4+.008*a)+8*cos(.032*a)+7*rand())
   g.lineTo(W,0);g.closePath();g.fillStyle=color;g.fill()
  }
  for(let i=0;i<18700;i++){
   let x=rand()*W,y=rand()*H,rad=.47+5.4*rand()**3
   g.beginPath();g.ellipse(x,y,rad*1.67,rad,.43*sin(2*i),0,TAU)
   g.fillStyle=rand()>.55?'#f6d38122':'#2d181c38';g.fill()
  }
  for(let i=0;i<720;i++){
   let x=rand()*W,y=rand()*H;g.beginPath();g.moveTo(x,y)
   for(let j=0;j<5;j++)g.lineTo(x+=rand()*13-6,y+=rand()*9)
   g.strokeStyle='#321a1437';g.lineWidth=rand()*1.5;g.stroke()
  }
 })
 let land=mat(0xffffff,.01,.862,{map:tex0,bumpMap:tex0,bumpScale:.061})
 box(core,land,0,h*.5,0,w,h,depth,.052)
 let loam=mat(wet?0x5b412a:0x75452b,.012,.925,{bumpMap:rough,bumpScale:.043})
 box(core,loam,0,h-.011,0,w-.033,.061,depth-.041,.021)
 const form=new T.DodecahedronGeometry(1)
 seedMesh(core,round(25*w*depth),loam,form,()=>[(rand()-.5)*(w-.106),h+.037,(rand()-.5)*(depth-.077),.04+.087*rand(),.022+.048*rand(),.045+.061*rand(),rand(),rand(),rand()])
 const colors=[0xc89a61,0x856443,0x985435,0x734223,0x6e5a47]
 for(let j=0;j<5;j++){
  let m=mtl(colors[j],.875)
  seedMesh(core,round(w*h*2.85),m,form,i=>{let s=.013+.092*rand()**2
   return [(rand()-.5)*(w-.155),h*(.061+.879*rand()),depth*.5+.001,s,.646*s,.51*s,.74*sin(i),i,rand()-.5]})
 }
 return core
}
function rootFan25(o,x,y,z,size,m){
 const root=group(o,x,y,z);root.scale.set(size*(abs(x)>3.7?.675:1),size,size)
 for(let j=0;j<8;j++){
  let u=(j-3.5)*.097+.029*sin(7*j+2*x),h=.933+rand()*.762
  let path=[[0,0,0],[u*.217,-.159,.011],[u*.946,-.484,.017],[u*1.055+.038*sin(j),-.866,.021],[u*1.448,-h,.018]]
  tube(root,m,path,j%2?.015:.022,17)
  for(let p=1;p<=3;p++){
   let [a,b,c]=path[p],len=.111+rand()*.195,side=j<4?-1:1
   tube(root,m,[path[p],[a+side*len*.633,b-.071,c+.013],[a+side*len,b-.17-rand()*.14,c+.01]],.008,8)
  }
 }
 return root
}

// Double-sided arched leaves use physical depth, taper, a pale ridge and vertex pigmentation.
function leafGeo25(blades,shape=0){
 const pos=[],uv=[],idx=[],color=[]
 for(let [len,breadth,angle,spread,up,dist,curvature,shade,offset=0] of blades){
  let pivot=pos.length/3,div=shape===1?7:4,steps=13
  for(let i=0;i<=steps;i++)for(let j=0;j<=div;j++){
   let u=i/steps,r=j/div*2-1,w=breadth*(shape===1?pow(sin(pi*u),.72)*(1.3-.42*u):(.37+.73*sin(pi*pow(u,.71)))*(1-.83*u**5))
   let forward=dist+len*spread*pow(u,1.25)+.055*len*sin(pi*1.72*u)
   let py=offset+len*(up*u+curvature*sin(pi*u))+.24*w*abs(r)+.06*w*r*sin(7*u+angle)
   let side=w*r+.032*len*sin(5*u+angle)*u
   pos.push(forward*cos(angle)-side*sin(angle),py,forward*sin(angle)+side*cos(angle))
   uv.push(j/div,u)
   const f=shade*(.59+.411*sqrt(u))*(abs(r)<.1?1.24:.96)*(1+.071*sin(8*u))
   color.push(f,1.037*f,f*.94)
   let n=pivot+i*(div+1)+j
   if(i<steps&&j<div)idx.push(n,n+1,n+div+2,n,n+div+2,n+div+1)
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
function blades25(n,len=1){
 return range(n,i=>[len*(.73+.319*rand()),len*(.027+.022*rand()),i*2.399+.583*rand(),.178+.573*(1-i/n),.322+.774*(i/n),.012,.214+.293*rand(),.735+.261*rand()])
}
function riceStrip25(o,spots,scale=1){
 const leaf=mat(0x78b63d,.012,.661,{vertexColors:true,side:T.DoubleSide})
 const mat2=mat(0xb6d95d,.017,.591,{vertexColors:true,side:T.DoubleSide})
 for(let i=0;i<3;i++){
  let rows=spots.filter((s,j)=>j%3===i)
  const crop=seedMesh(o,rows.length,i===1?mat2:leaf,leafGeo25(blades25(15)),j=>{let [x,y,z,q]=rows[j],s=q*scale;return [x,y,z,s,s,s,.031*sin(j),i+j*2.804,.013]})
  crop.b.castShadow=true
 }
}
function tracer25(o,size=.087,pigment=0xffbe27){
 let h=group(o)
 ball(h,glow(pigment,.918),0,0,0,size)
 ball(h,new T.MeshBasicMaterial({color:pigment,transparent:true,opacity:.171,depthWrite:false}),0,0,0,size*1.65).renderOrder=17
 return h
}
function farmEngine25(o,get){
 const g=group(o),cab=paint(0xd34325),dark=paint(0x314049),glass=glassMat(.315,0x4c8391,.195),tyre=mat(0x20262a,.035,.778,{bumpMap:rough,bumpScale:.015})
 box(g,black,0,.571,0,2.326,.224,1.097,.056)
 box(g,cab,.636,.988,0,1.315,.776,1.027,.132)
 box(g,iron,.603,.75,0,1.672,.382,1.045,.044)
 box(g,dark,1.326,.969,0,.108,.548,.874,.049)
 for(let i=0;i<7;i++)box(g,steel,1.385,.777+i*.062,0,.027,.013,.744)
 box(g,graphite,1.413,.494,0,.227,.211,1.209,.046)
 for(let d of [-1,1]){
  cy(g,glow(0xffedc4,.79),1.401,1.258,d*.339,.074,.069,'x')
  for(let j=0;j<2;j++){
   const r=j?.407:.601,x=j?.884:-.643,z=d*.645
   let a=group(g,x,r,z)
   cy(a,tyre,0,0,0,r*.92,.347,'z')
   ring(a,tyre,0,0,0,r*.766,r*.228)
   const tread=new T.BoxGeometry(.079,.082,.325)
   seedMesh(a,22,tyre,tread,i=>{let q=TAU*i/22;return [.956*r*sin(q),.956*r*cos(q),0,1,1,1,0,(i%2?.223:-.223),-q]})
   cy(a,orange,0,0,d*.177,.54*r,.039,'z')
   ring(a,steel,0,0,d*.205,.475*r,.021)
   cy(a,iron,0,0,d*.21,.22*r,.08,'z')
   for(let q=0;q<6;q++)cy(a,al,.153*cos(q*pi/3),.153*sin(q*pi/3),d*.216,.022,.059,'z',.022,6)
   act(t=>a.rotation.z=-get(t)/r)
  }
  box(g,cab,-.648,1.298,d*.607,1.29,.096,.566,.035)
  for(let i=0;i<2;i++)box(g,dark,-.015,.707+i*.203,d*.566,.524,.069,.247,.019)
  rod(g,steel,[.13,1.875,d*.507],[.258,1.924,d*.748],.016)
  box(g,navy,.276,1.921,d*.752,.084,.161,.086,.017)
 }
 let room=group(g,-.396,1.227,0)
 box(room,glass,0,.491,0,1.063,.988,1.065,.025)
 for(let x of [-1,1])for(let z of [-1,1])cy(room,dark,x*.528,.512,z*.53,.042,1.083)
 box(room,cab,0,1.047,0,1.314,.124,1.31,.049)
 box(room,black,-.116,.183,0,.53,.122,.64,.052)
 box(room,black,-.338,.396,0,.098,.533,.579,.038)
 rod(room,graphite,[.392,.023,0],[.261,.41,0],.032)
 hoop(room,black,.261,.413,0,.189,.024).rotation.z=.27
 cy(room,navy,-.318,1.181,.318,.107,.136);ball(room,orange,-.318,1.299,.318,.091,.141,.091)
 cy(g,graphite,.338,1.713,-.341,.062,1.167);cy(g,steel,.338,2.29,-.341,.087,.098)
 const feed=group(g,-1.642,0,0)
 rod(feed,steel,[0,.626,0],[.827,.598,0],.056)
 cy(feed,teal,0,1.097,0,.185,.787,'y',.624)
 cy(feed,ivory,0,1.54,0,.624,.18)
 hoop(feed,chrome,0,1.63,0,.636,.023)
 let fill=bed(feed,.565,1.601,83,snow,.077)
 act(t=>{fill.scale.y=max(.03,1-ease(t,.02,.431));fill.visible=t<.433})
 const tray=group(feed,0,.619,0)
 cy(tray,iron,0,0,0,.447,.066)
 for(let i=0;i<3;i++){let arm=group(tray);arm.rotation.y=TAU*i/3;box(arm,steel,0,.063,.257,.03,.075,.343)}
 act(t=>{g.position.x=get(t);tray.rotation.y=clamp(t,0,.41)*64})
 return g
}
function water25(o,x,y,z,w,d,h,color=0x278e9c){
 const a=group(o,x,y,z),w1=new T.PlaneGeometry(w,d,44,56);w1.rotateX(-pi*.5)
 let side=mat(color,.153,.239,{transparent:true,opacity:.556,depthWrite:false,side:T.DoubleSide})
 box(a,side,0,-h*.5,0,w,h,d)
 const top=mesh(a,w1,mat(color,.244,.152,{transparent:true,opacity:.728,roughnessMap:rough,side:T.DoubleSide}))
 top.castShadow=false;top.renderOrder=6
 let p0=w1.attributes.position
 act(t=>{for(let i=0;i<p0.count;i++){
  let a=p0.getX(i),b=p0.getZ(i)
  p0.setY(i,.028*sin(5*a+12*t+3.5*b+.972*sin(2*b+3*a+t))+.013*cos(b*7-a*12+t*19))
 }p0.needsUpdate=true;w1.computeVertexNormals()})
 return a
}
function rain25(o,x,y,z,width,h,d,get,count=142){
 const m=mat(0xc4efff,.041,.467,{transparent:true,opacity:.615,depthWrite:false})
 let drops=seedMesh(o,count,m,cube)
 const seeds=range(count,i=>[rand(),rand(),rand()])
 act(t=>{let f=get(t);drops.b.visible=f>.001
  if(drops.b.visible)drops.update(i=>{let [a,b,c]=seeds[i],u=(b+t*6.39)%1
   return [x+width*(a-.5)+u*.158,y+(1-u)*h,z+d*(c-.5),.012,.145*f,.013,0,0,.114]})})
}
function field25(){
 const o=land25(14.76,8.236,2.621,-.165,.321,v===2?1:0)
 const width=9.644,height=2.647,depth=5.062
 const soil0=soilBlock25(o,-1.576,0,0,width,height,depth,v===2)
 const edge=water25(o,4.843,1.694,0,3.186,depth,1.578)
 let bed0=group(o)
 box(bed0,mtl(0x816743,.81),4.84,.075,0,3.183,.149,5.041,.049)
 let stones=mtl(0x9a8f71,.783)
 seedMesh(bed0,125,stones,new T.DodecahedronGeometry(1,1),i=>[4.888+(rand()-.5)*2.938,.135+rand()*.101,(rand()-.5)*4.903,.076+rand()*.14,.07+.072*rand(),.116+.16*rand(),i,rand(),rand()])
 seedMesh(bed0,32,mtl(0xb4a484,.884),new T.DodecahedronGeometry(1,1),i=>[3.325+.075*sin(i),1.663+.063*cos(36*i),2.367-.153*i,.146+.084*sin(i),.086+.04*cos(i),.115+.038*cos(i*7),i,i*.512,.03])
 let canalPlants=[]
 for(let i=0;i<21;i++)canalPlants.push([5.958+.327*rand(),1.627,2.224-4.53*i/21,.397+.42*rand()])
 riceStrip25(o,canalPlants,.9)
 const rootMat=mtl(0xe8c38b,.572),spots=[]
 for(let i=0;i<9;i++){
  let x=-5.809+1.015*i
  rootFan25(soil0,x+1.576,height,depth*.5+.024,.911+.27*rand(),rootMat)
  for(let z of [2.284,1.593,-1.683,-2.248])spots.push([x,height+.014,z,.81+.34*rand()])
 }
 riceStrip25(o,spots,1.029)
 // Two shallow furrows let the drive wheels touch the soil. The tilled bands end above the canal.
 for(let z of [-.809,.479])box(soil0,mtl(0x523321,.913),0,height+.043,z,width-.297,.036,.341,.017)
 for(let d of [-1,1]){
  let n=group(o,3.012,height,-1.891+d*.246)
  for(let i=0;i<4;i++)cy(n,oak,0,.32,.36*i,.037,.705)
  for(let y of [.21,.513])cy(n,oak,0,y,.539,.031,1.42,'z')
 }
 let route=t=>-4.17+5.374*ease(t,.025,.443)
 const vehicle=farmEngine25(o,route)
 vehicle.position.y=height+.053;vehicle.position.z=-.178
 const count=v===1?24:12,uptake=[8,9,4][v],offsite=[1,7,6][v]
 const soilWet=t=>ease(t,.295,.582)
 const takeAway=t=>ease(t,.384,.846)
 if(v===2)rain25(o,-1.013,height,-.33,10.43,3.962,4.851,t=>ease(t,.22,.368)*(1-ease(t,.694,.923)),228)
 let wrap=group(o),paths=[]
 for(let j=0;j<count;j++){
  let i=(j*7)%count,f=i/(count-1),start=.043+.325*f,land=start+.102
  let aim=round(clamp((route(start)+4.208)/1.015,0,8))
  let dest=-5.809+1.015*aim
  const stream=j<offsite,plant=!stream&&j<offsite+uptake
  let targetX=stream?3.631+rand()*1.829:dest+(rand()-.5)*.68
  let targetY=stream?.635+rand()*.921:plant?height+.256+.47*rand():.575+1.08*rand()
  let close=max(land+.31,.636+.302*(j+.23)/count)
  const path={start,land,close,stream,plant},bead=tracer25(wrap,.083)
  paths.push(path)
  let dx=route(start)-1.642,dz=-.178,arc=.13+.18*rand(),through=-.32+rand()*.631
  act(t=>{
   bead.visible=t>=start
   if(!bead.visible)return
   let u=clamp((t-start)/(land-start)),mix=ease(t,land,land+.066),q=ease(t,land+.072,close)
   let x=lerp(dx,dest+through,u),y=height+.642*(1-u*u)+arc*sin(pi*u),z=lerp(dz,2.251,u)
   y-=.679*mix;z+=.432*mix
   if(stream){
    let part=ease(q,.7,1)
    x=lerp(x,3.283,clamp(q/.718));x=lerp(x,targetX,part)
    y+=.266*sin(pi*q);y=lerp(y,targetY,part)
    z=lerp(z,2.036,part)
   }else if(plant){
    x=lerp(x,dest+.071*sin(i),q);y=lerp(y,targetY,q*q);z=lerp(z,2.342,ease(q,.659,1))
   }else{x=lerp(x,targetX,q);y=lerp(y,targetY,q)}
   bead.position.set(x,y,z)
  })
 }
 for(let i=0;i<offsite;i++){
  let r=hoop(edge,glassMat(.56,0xf4feff),-.83+i*.22,.046,.12+(i%3)*.55,.265,.014)
  act(t=>{let u=ease(t,.588+.037*i,.843+.02*i);r.visible=u>0&&u<1;r.scale.setScalar(1.42*u)})
 }
 let left=group(o)
 for(let i=0;i<6;i++){
  let x=-5.49+i*1.292,y=height-.059
  const pole=group(left,x,y,-2.368)
  cy(pole,oak,0,.268,0,.037,.62)
  if(i<5)for(let h of [.266,.492])cy(pole,oak,.637,h,0,.034,1.284,'x')
 }
 const tally=t=>{
  let loaded=0,stored=0,grown=0,washed=0
  for(let q of paths){
   if(t<q.land)loaded++
   else if(t<q.close)stored++
   else if(q.stream)washed++
   else if(q.plant)grown++
   else stored++
  }
  return [count,grown,stored,washed,loaded,soilWet(t)]
 }
 runPart(vehicle,'施肥机',1.23,-1.483,.169,-53,-64)
 select(soil0,'根区','点按改变施肥条件，拖动追踪土中的示踪氮。')
 select(edge,'田边沟渠','切换雨量和施肥量，对照随水输出的氮。')
 select(wrap,'氮示踪点','一个金色标记代表一份氮，拖动回看去向。',start)
 focus('根系与沟渠',[1.938,1.986,1.979],.49,.027,.189)
 extra.diagram=tally
 extra.rows=t=>{let [n,a,b,c,d]=tally(t);return [['待入土',d+' 份'],['田间暂留',b+' 份'],['作物吸收',a+' 份'],['随水输出',c+' 份']]}
 extra.note=t=>t<.286?'每个金点代表等份氮。给定 '+count+' 份，未到地面的暂列为待入土。':t<.661?'跟踪根区的示踪氮。图中份数为课堂假设，不代表实测利用率。':v===1?'施入量加倍，吸收量没有加倍。多余的氮可能滞留或流失。':v===2?'条件组模拟施后强雨。比较同样投入下随水输出的氮。':'这里仅追踪吸收、暂留与随水输出。实际还存在挥发等路径。'
}

// Woven sacks use cylindrical UVs and a varying, creased cross-section.
// The class is inferred from the chemistry on the printed face, never from colour or crystal shape.
const catalog25=[
 [['尿素','CO(NH₂)₂','N'],['氯化铵','NH₄Cl','N'],['硝酸钠','NaNO₃','N']],
 [['磷酸钙','Ca₃(PO₄)₂','P'],['氯化钾','KCl','K'],['硫酸钾','K₂SO₄','K']],
 [['磷酸二氢铵','NH₄H₂PO₄','NP'],['硝酸钾','KNO₃','NK'],['三元复合肥','N · P · K','NPK']]
]
function woven25(o,record,index){
 let bag=group(o),W=1200,H=1080,color=['#1d7161','#355988','#a64a23'][index]
 let wrap=inkTex(W,H,(g,w,h)=>{
  g.fillStyle='#f8f0da';g.fillRect(0,0,w,h)
  const stroke=(y,h0,c)=>{g.fillStyle=c;g.fillRect(0,y,w,h0)}
  stroke(0,177,color);stroke(911,169,color);stroke(214,9,color);stroke(866,9,color)
  for(let j=0;j<98;j++){
   let x=j*13;g.fillStyle='#ffedbc94';g.fillRect(x,74,7,3);g.fillRect(x,963,7,3)
  }
  const txt=(s,x,y,k,c,lim)=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+k+'px Arial,Microsoft YaHei';g.fillText(s,x,y,lim)}
  txt('肥料样品   '+['甲','乙','丙'][index],600,306,53,color,355)
  txt(record[0],600,452,92,'#273d36',374)
  g.fillStyle=color;g.fillRect(417,564,366,136)
  txt(record[1],600,634,81,'#fbf4dc',335)
  txt(record[2]==='NPK'?'标明的养分元素':'主要化学成分',600,785,41,'#2a4139',324)
  for(let x of [201,999]){
   txt('农业资料',x,327,44,color,177);txt(record[0],x,479,53,'#203e34',201)
   for(let j=0;j<45;j++){g.fillStyle='#3c443e';g.fillRect(x-77+j*3.5,589,1.6+(j%2),91+sin(j)*4)}
   txt('10  03  '+(index+1),x,719,29,color,167)
  }
  for(let j=0;j<w;j+=4){g.fillStyle='#785a2c1c';g.fillRect(j,0,1,h);g.fillStyle='#ffffff26';g.fillRect(j+2,0,1,h)}
  for(let j=0;j<h;j+=4){g.fillStyle='#49381e23';g.fillRect(0,j,w,1)}
 })
 let body=mat(0xffffff,.019,.873,{map:wrap,bumpMap:rough,bumpScale:.009,side:T.DoubleSide})
 let pos=[],idx=[],uv=[],div=74,rows=38
 function point(q,u){
  const a=TAU*(q-.5),s=sin(a),c=cos(a),wave=sin(u*pi),corner=pow(abs(s),1.184)
  let crease=(.057+.043*corner)*(1-sin(u*pi)**2)*sin(u*45+1.21*cos(4*a)+.671*index)+.029*sin(a*7+6*u+index)
  let r=1.093+.177*wave+crease,depth=.58+.244*wave+.576*crease
  let x=r*Math.sign(s)*pow(abs(s),.967),z=depth*Math.sign(c)*pow(abs(c),.578)
  let y=.074+3.591*u+.089*sin(a*3+index)*u**5+.136*corner*u**7
  return [x,y,z]
 }
 for(let j=0;j<=rows;j++)for(let i=0;i<=div;i++){
  pos.push(...point(i/div,j/rows));uv.push(i/div,j/rows)
  let r=j*(div+1)+i
  if(j<rows&&i<div)idx.push(r,r+1,r+div+2,r,r+div+2,r+div+1)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(idx);shape.computeVertexNormals()
 mesh(bag,shape,body)
 let seam=mtl(0xe9d2ae,.869)
 tube(bag,seam,range(51,i=>point(i/51,1)),.047,98,true)
 for(let side of [.25,.75])tube(bag,seam,range(24,j=>point(side,j/23)),.026,54)
 ball(bag,seam,0,.079,0,1.061,.104,.544)
 const grains=group(bag,0,3.563,0),color0=record[2]==='P'?0xbfb295:record[2]==='NPK'?0xd2c4b3:0xf4efe6
 let salts=mat(color0,.044,.594,{bumpMap:rough,bumpScale:.016})
 ball(grains,salts,0,-.047,0,1.067,.276,.587)
 seedMesh(grains,188,salts,new T.DodecahedronGeometry(1),i=>{let r=sqrt(rand()),a=i*2.399
  let m=.034+.051*rand();return [r*cos(a)*1.019,.19*(1-r*r)+rand()*.093,r*.556*sin(a),m,m*.873,m,i,rand(),rand()]})
 return bag
}
function rack25(){
 const o=setScene(1,11.116,6.635,2.411,-.077,.248)
 const index=t=>t<.492?0:t<.832?1:2,amt=(i,t)=>i===0?1-ease(t,.326,.656):i===1?ease(t,.326,.656)-ease(t,.683,.976):ease(t,.682,.976)
 let showing=t=>catalog25[v][index(t)],cls=s=>s.length>=2?'复合肥':({N:'氮肥',P:'磷肥',K:'钾肥'})[s]
 const frame=plate(o,0,0,10.244,4.779,teal)
 box(frame,oak,0,.33,0,10.152,.109,4.672,.044)
 for(let i=0;i<3;i++){
  let x=(i-1)*3.257,b=group(o,x,0,0),record=catalog25[v][i]
  for(let d of [-1,1]){
   box(b,graphite,d*1.076,.391,0,.22,.112,4.231,.039)
   cy(b,steel,d*1.076,.503,0,.085,4.124,'z')
   for(let z of [-1.889,1.889]){box(b,teal,d*1.076,.474,z,.304,.194,.228,.029);screw(b,d*1.076,.571,z,.073)}
  }
  let shuttle=group(b)
  box(shuttle,steel,0,.606,0,2.766,.122,2.135,.046)
  box(shuttle,navy,0,.691,0,2.688,.101,2.021,.035)
  for(let s of [-1,1])cy(shuttle,brass,s*1.07,.575,0,.132,1.413,'z')
  let sack=woven25(shuttle,record,i)
  sack.position.y=.745;sack.rotation.y=-.08-(i-1)*.122
  let bright=glow(0xa7ca2c,.432)
  let hand=group(shuttle,0,.659,1.061)
  box(hand,brass,0,0,.137,.842,.072,.12,.032)
  for(let s of [-1,1])cy(hand,brass,s*.416,0,.07,.034,.153,'z')
  panel(b,0,.368,2.434,['甲','乙','丙'][i]+'   '+record[0],navy,2.466)
  for(let s of [-1,1])cy(b,bright,s*1.372,.367,2.429,.081,.073,'z')
  act(t=>{
   let q=amt(i,t)
   shuttle.position.z=-1.032+2.066*q
   bright.color.setHex(index(t)===i?0xf4bd45:0x4a756e);bright.emissiveIntensity=index(t)===i?1.07:0
  })
  select(sack,'样品'+['甲','乙','丙'][i],'点按调出这袋样品，拖动换样。',()=>seek([.32,.65,1][i]))
  select(hand,'抽盘拉手','点按调出，拖动轮换样品。',()=>seek([.32,.65,1][i]))
 }
 runPart(frame,'换样轨道',.362,.051,1.473,99,59)
 const switcher=group(o,-4.356,.34,2.345)
 cy(switcher,orange,0,.059,.116,.109,.089,'z')
 select(switcher,'样品组','点按更换整组肥料。')
 extra.close='读袋标'
 extra.near=()=>[(index(p)-1)*3.257,2.803,1.118,.428,-.074,.119]
 extra.diagram=t=>[...showing(t),index(t),cls(showing(t)[2])]
 extra.rows=t=>{let [name,formula,keys]=showing(t);return [['样品',name],[keys==='NPK'?'袋标养分':'化学式',formula],['N、P、K 中',keys.split('').join('、')],['分类',cls(keys)]]}
 extra.note=t=>{let q=showing(t)
  return q[2]==='NPK'?'这是包装所列的三种养分元素，不能把它们连写成一种物质的化学式。':q[0]==='磷酸钙'?'尽管还含有钙，在 N、P、K 三种元素中只含 P。':q[2].length>1?'一种化合物也可以同时提供两种主要养分。':'袋标给出主要成分。只数 N、P、K 三种元素中出现了几种。'}
}

function ricePot25(o,x,crop,shortage,motion,wind){
 let g=group(o,x,0,0),soilColor=mtl(0x62452d,.986)
 const pot=lathe(g,crop?teal:navy,0,0,0,[[0,0],[1.013,0],[1.081,.125],[1.245,1.312],[1.309,1.361],[1.311,1.503],[1.266,1.558],[1.193,1.536],[1.183,1.416]])
 hoop(g,brass,0,1.423,0,1.317,.023);hoop(g,steel,0,.126,0,1.071,.026)
 cy(g,soilColor,0,1.397,0,1.192,.073)
 seedMesh(g,168,soilColor,new T.DodecahedronGeometry(1),i=>{let u=sqrt(rand())*1.143;return [u*cos(i*2.4),1.439+.063*rand(),u*sin(i*2.4),.068,.042,.059,0,i,0]})
 panel(g,0,.722,1.237,crop?'处理组 · '+opt():'对照 · 均衡',navy,2.234)
 let base=group(g,0,1.427,0)
 let foliage=mat(0x63a331,.02,.715,{vertexColors:true,side:T.DoubleSide}),culm=mtl(0x9eb342,.667),kernel=mtl(0xe4b958,.516)
 let ears=[],lines=[],stems=[]
 const plants=8
 for(let i=0;i<plants;i++){
  let u=i*2.399,s=.163+.534*sqrt(i/plants),tiller=group(base,s*cos(u),0,s*sin(u))
  tiller.rotation.z=-.069*cos(u);tiller.rotation.x=.147*sin(u)
  let height=2.676+.604*rand(),grain=group(tiller,0,height,0),flag=group(tiller)
  stems.push(tiller);ears.push(grain)
  cy(tiller,culm,0,height*.5,0,.026,height,'y',.017,9)
  for(let j=1;j<4;j++)cy(tiller,culm,0,j*height*.242,0,.036,.058,'y',.029,9)
  let la=range(7,j=>[1.293+.51*rand(),.066+.028*rand(),u+pi*j+.461*sin(j),.653-.062*j,.116+.674*(j/7),.01,.347+.218*rand(),.77+.239*rand(),.277+j*height*.117])
  mesh(flag,leafGeo25(la),foliage)
  grain.rotation.y=u*.79
  const point=a=>[a*.695,.785*sin(a*pi*.915)-.157*a,.111*sin(a*pi)]
  tube(grain,culm,range(10,j=>point(j/9)),.016,27)
  for(let j=0;j<9;j++){
   let t=(j+2)/11,[a,b,c]=point(t)
   let x=a+.086+.086*rand(),y=b-.232-.112*rand(),z=c+(j%2?1:-1)*.166*rand()
   rod(grain,culm,[a,b,c],[x,y,z],.008)
   for(let h=0;h<3;h++){let u=.399+h*.281
    lines.push([i,lerp(a,x,u),lerp(b,y,u),lerp(c,z,u),.043,.094,.034,.19*rand(),0,.238+.253*rand()])}
  }
 }
 // Per-panicle instancing keeps the kernels attached to a tilting stem.
 for(let i=0;i<plants;i++){
  const seeds=lines.filter(a=>a[0]===i)
  seedMesh(ears[i],seeds.length,kernel,new T.SphereGeometry(1,7,5),j=>seeds[j].slice(1))
 }
 act(t=>{
  const growing=ease(t,.018,.7),stress=crop?ease(t,.093,.568):0
  const bend=wind(t)*(crop&&shortage===2?.763:.173),still=crop&&shortage===2?.452*ease(t,.842,.994)*motion():0
  const lean=bend+still
  base.rotation.z=-lean
  base.scale.set(.774+.226*growing,(.227+.773*growing)*(1-(shortage===0?.213:shortage===1?.31:.086)*stress),.883+.117*growing)
  foliage.color.copy(col(0x6cad34)).lerp(col([0xe3c74d,0x388651,0x9db240][shortage]),stress)
  culm.color.copy(col(0x8ea840)).lerp(col(shortage===0?0xc0b453:0x8caa39),stress)
  kernel.color.copy(col(0x9bbe4c)).lerp(col(0xe6b555),ease(t,.608,.87))
  for(let i=0;i<plants;i++){
   let factor=crop&&shortage===1&&i>3?.299:1
   stems[i].scale.setScalar(i>=3?.25+.75*ease(t,.148,.453)*factor:1)
   ears[i].visible=t>.491&&!(crop&&shortage===1&&i>3)
   ears[i].scale.setScalar(max(.001,ease(t,.49,.701)))
   stems[i].rotation.z=-.064*cos(i*2.399)-wind(t)*.035*sin(t*32+i)
  }
 })
 return g
}
function plants25(){
 const o=setScene(0,12.988,7.811,2.711,.028,.216,.269,0)
 const dial0=dial('模拟风力',0,100,80,'%',10);extra.inherit=true
 const power=()=>dial0()/100,gust=t=>power()*ease(t,.675,.808)*(1-ease(t,.858,.981))
 const left=ricePot25(o,-1.768,0,v,power,gust),right=ricePot25(o,2.371,1,v,power,gust)
 const fan=group(o,-5.203,0,-.322)
 plate(fan,0,0,1.811,2.983,teal)
 box(fan,ivory,0,.545,0,1.551,.598,2.75,.076)
 const knob=valve(fan,0,.569,1.494,.217,t=>power(),teal)
 displayAt(fan,0,1.069,1.318,1.52,.357,t=>'风力 '+round(gust(t)*100)+'%')
 for(let z of [-.84,.84])cy(fan,steel,0,1.999,z,.051,2.638)
 let cage=group(fan,0,3.344,0);cage.rotation.y=1.118
 let rotor=group(cage)
 ring(cage,teal,0,0,0,1.433,.066)
 cy(cage,steel,0,0,-.246,.441,.244,'z')
 for(let s of [-1,1]){
  for(let j=1;j<9;j++)ring(cage,steel,0,0,s*.216,.172*j,.014)
  for(let j=0;j<14;j++){
   let q=TAU*j/14
   rod(cage,steel,[0,0,s*.216],[1.421*cos(q),1.421*sin(q),s*.165],.011)
   if(s===1)cy(cage,teal,1.397*cos(q),1.397*sin(q),0,.019,.399,'z')
  }
 }
 for(let i=0;i<5;i++){
  let blade=group(rotor);blade.rotation.z=TAU*i/5
  ball(blade,teal,.026,.761,0,.311,.561,.067).rotation.y=.379
 }
 cy(rotor,brass,0,0,0,.32,.43,'z')
 act(t=>rotor.rotation.z=-TAU*7*power()*ease(t,.67,.984))
 guided(knob,'模拟风力',dial0,'%',10)
 select(cage,'风扇','改变吹风强度，比较同一阵风下两盆姿态。',()=>{halt();dial0.set(power()>=.99?0:dial0()+20)})
 select(right,'处理组','点按改变一种养分的供给，拖动观察生长。')
 runPart(left,'均衡组',1.405,.056,.929,-46,-63)
 const symptom=t=>t<.216?'同批苗':v===0?'叶色较浅':v===1?'植株较矮':t<.699||!power()?'待风力对照':power()>=.5?'倾斜较明显':'轻微倾斜'
 focus('叶片与穗',[2.786,3.632,.113],.608,-.136,.068)
 extra.diagram=t=>[ease(t,.025,.7),v,gust(t),ease(t,.091,.57),power(),symptom(t)]
 extra.rows=t=>[['对照','养分均衡'],['处理',opt()],['风力示意',round(100*gust(t))+'%'],['处理组',symptom(t)]]
 extra.note=t=>t<.219?'同批苗、同一阵风，只改变右盆一种养分的供应。':v===0?'氮参与叶绿素和蛋白质的组成，比较茎叶的长势与颜色。':v===1?'磷能促进作物生长。此处只比较长势，不能据此测出土壤含磷量。':'钾有助于增强抗倒伏能力。调节模型风力，比较两盆在风后的茎秆。'
}
