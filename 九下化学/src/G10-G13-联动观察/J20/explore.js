function b20grill(){
 let o=setScene(4,10.82,6.797,2.273,-.164,.384),act0=t=>ease(t,.068,.312),react=t=>v===1?0:ease(t,.137,.674),flush=t=>v===2?0:ease(t,.681,.962)
 let clear=t=>flush(t)*(.138+.803*react(t))
 const bath=group(o,-.613,0,.14)
 plate(bath,0,0,7.194,4.223,navy)
 box(bath,steel,0,.436,0,7,.246,4.021,.079)
 for(let d of [-1,1]){
  box(bath,steel,d*3.391,.797,0,.169,.846,4.027,.069)
  box(bath,steel,0,.793,d*1.946,6.85,.847,.194,.083)
  box(bath,chrome,0,1.183,d*1.946,7.029,.124,.238,.06)
  box(bath,chrome,d*3.391,1.183,0,.238,.124,3.927,.06)
 }
 for(let j=0;j<3;j++)hoop(bath,graphite,1.862,.584,1.128,.112+j*.117,.037)
 let tray=group(bath,0,1.286,1.158)
 tray.rotation.x=-.458
 for(let d of [-1,1]){
 box(tray,steel,0,1.674+1.651*d,0,5.867,.194,.323,.066)
 box(tray,steel,d*2.87,1.671,0,.171,3.43,.334,.063)
 for(let j of [-1,1])screw(tray,2.867*j,1.674+d*1.65,.169,.074,'z')
 }
 box(tray,graphite,0,1.684,-.074,5.684,3.33,.129)
 for(let i=0;i<22;i++){
 let x=i*.254-2.665
 box(tray,i%2?iron:steel,x,1.684,.029,.204,3.186,.116,.03).rotation.y=-.427
 }
 for(let i=0;i<11;i++)box(tray,chrome,0,.232+i*.284,.112,5.538,.022,.031)
 const oil=new T.MeshPhysicalMaterial({color:0x6b3e15,roughness:.176,metalness:.118,clearcoat:1,clearcoatRoughness:.078,bumpMap:rough,bumpScale:.002,transparent:true,depthWrite:false,opacity:.839})
 const film=mat(0x8f5d21,.09,.149,{transparent:true,opacity:.211,roughnessMap:rough,depthWrite:false})
 const skin=box(tray,film,0,1.682,.141,5.537,3.113,.004)
 skin.renderOrder=3
 let greaseShape=new T.IcosahedronGeometry(1,1),pos=greaseShape.attributes.position
 for(let n=0;n<pos.count;n++){
  let x=pos.getX(n),y=pos.getY(n),z=pos.getZ(n)
  pos.setXYZ(n,x*(.792+.224*cos(x*3+3*y)+.113*sin(7*y)),y*(1+.179*sin(6*x))-.198*sin(x*4),z*.856)
 }
 greaseShape.computeVertexNormals()
 let grains=range(236,i=>[rand(),rand(),rand(),rand(),rand()])
 const rivulets=seedMesh(tray,34,oil,greaseShape)
 const specks=seedMesh(tray,264,oil,greaseShape)
 let stains=seedMesh(tray,236,oil,greaseShape),rinse=seedMesh(tray,236,glassMat(.74,0xdbc499),ballG)
 rinse.b.renderOrder=14
 act(t=>{
 oil.color.set(0x75441a).lerp(col(0xa57739),react(t))
 oil.opacity=.837-.212*react(t)-.421*clear(t);film.opacity=.333*(1-clear(t))
 rivulets.update(i=>{
  let [x,y,r,l,z]=grains[i+51],q=clear(t),s=(.026+.051*r)*(1-q)
  return [(i%21-10)*.251,.816+1.801*y-.41*flush(t),.17,s,(.169+.48*r)*(1-q),s*.338,0,0,.121*cos(9*x)]})
 specks.update(i=>{
  let f=cos(i*8.98),s=(.034+.035*f)*(1-clear(t))
  return [sin(i*7.014)*2.536,1.67+1.414*cos(i*2.69),.166,s,s*(.618+1.711*abs(f)),s*.331,0,.035,1.737*i]})
 stains.update(i=>{
 let [x,y,r,k,l]=grains[i],q=clamp(clear(t)*1.168-l*.18)
 let s=(.047+.127*r)*(1-q)*(1-react(t)*.167)
 return [5.13*(x-.5),.408+y*2.627-.29*flush(t),.161,s*(.948+.834*k),s*(.574+1.45*l),s*.149,0,.017,k*5]})
 rinse.update(i=>{
 let [x,y,r,k,l]=grains[i],f=act0(t)*(1-flush(t)),q=flush(t)
 let s=(.024+.041*l)*f*(.619+.746*react(t))
 return [4.787*(x-.5),.266+2.83*y*(1-q),.181,s,s*1.137,s*.572,0,.074,k]})
 })
 let supply=group(o,3.945,0,-.356)
 let bottle0=bottle(supply,0,0,0,.921,3.348,v===1?'清水':'清洁剂',v===1?'水对照':'含 NaOH',v===1?0x298592:0x196371,teal)
 cy(supply,steel,0,3.477,0,.142,.416)
 box(supply,ivory,-.268,3.724,0,1.479,.439,.521,.114)
 cy(supply,teal,-1.053,3.724,0,.184,.281,'x')
 box(supply,teal,-.65,3.171,0,.149,.774,.209,.067).rotation.z=.298
 box(supply,navy,.263,3.725,0,.742,.278,.543,.097)
 let faucet=group(bath,-2.871,1.094,-1.57)
 tube(faucet,chrome,[[0,0,0],[0,3.643,0],[.217,4.202,.179],[.63,4.329,.606],[2.407,4.31,1.857],[2.704,4.138,2.169],[2.737,3.848,2.198]],.109,96)
 cy(faucet,teal,2.737,3.754,2.198,.344,.244)
 cy(faucet,steel,2.737,3.635,2.198,.384,.102)
 cy(faucet,steel,0,.154,0,.245,.257)
 let tap=valve(faucet,0,1.973,.358,.343,flush,teal)
 let spray=seedMesh(o,92,glassMat(.614,0x99eaff),ballG)
 spray.b.renderOrder=15
 act(t=>{let h=flush(t),a=act0(t);spray.update(i=>{
 let [x,y,r,l,z]=grains[i],f=h>0?h:a,progress=(f*2.86+z)%1
 let w=f>.001&&f<.999?.023+.031*r:0
 let face=tray.localToWorld(V(4.83*(x-.5),.483+2.44*y,.289)),start=h>0?V(-.759,4.668,.778):V(2.872,3.724,-.356)
 let point=start.lerp(face,progress)
 return [point.x,point.y,point.z,w,w*(h>0?2.116:1),w]})})
 displayAt(bath,0,.829,2.074,3.148,.492,t=>t<.068?'灶具滤网':t<.331?'接触':t<.681?'停留':v===2?'尚未冲洗':'冲洗')
 runPart(tray,'油膜',1.603,-1.262,.326,-64,-79)
 select(tap,'水阀','点按切换冲洗条件，拖动回看前后。',()=>setOption(v===2?0:2))
 select(faucet,'冲洗喷头','拖动观察油污的残留。',start)
 select(supply,'清洁剂','切换含碱清洁剂和清水。',()=>setOption(v===1?0:1))
 focus('滤网表面',[-.743,2.552,.713],.442,-.248,.353)
 extra.diagram=t=>[act0(t),react(t),flush(t),clear(t)]
 extra.rows=t=>[['用液',v===1?'清水':'含碱清洁剂'],['反应示意',react(t)>.01?'油脂发生变化':'未显示'],['冲洗',flush(t)===0?'未冲洗':flush(t)<1?'冲洗中':'完成'],['可见油污',clear(t)>.46?'明显减少':'较多']]
 extra.note=t=>v===1?'仅用清水时，冲掉的油污较少。与含碱清洁剂组同刻比较。':t<.671?'部分炉具清洁剂含 NaOH，可与油脂发生反应。该画面仅为原理模拟。':v===2?'留意已经接触清洁剂但还未冲洗的表面。化学反应与冲洗带走残留物是两个环节。':'含 NaOH 的清洁剂能与油脂反应，使油污容易洗去。NaOH 有强腐蚀性。'
}
function b20tree(){
 let o=sceneRoot
 wide=11.246;span=7.271;aim=[0,2.437,.219];az=-.137;alt=.258
 let d=current();extra.quiz=[d.test,d.yes,d.no,d.why];extra.duration=8.4;extra.more=d.help
 const sky=inkTex(1280,800,(g,w,h)=>{
  let c=g.createLinearGradient(0,0,0,h);c.addColorStop(0,'#89c8df');c.addColorStop(.45,'#e9f4cc');c.addColorStop(1,'#aec790')
  g.fillStyle=c;g.fillRect(0,0,w,h)
  for(let i=0;i<166;i++){let x=rand()*w,y=rand()*h*.49,r=16+89*rand(),grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#fffdd978');grad.addColorStop(1,'#ffffe500');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)}
 })
 scene.background=sky;extra.sky=sky;scene.environmentIntensity=.85;R.toneMappingExposure=1
 key.position.set(-5,8.16,2.42);key.intensity=2.482
 const path=group(o)
 const grassMap=inkTex(768,768,(q,w,h)=>{
  q.fillStyle='#7b9049';q.fillRect(0,0,w,h)
  for(let i=0;i<16011;i++){q.fillStyle=i%2?'#22301f1c':'#f7edb326';q.fillRect(rand()*w,rand()*h,4+rand()*23,2+rand()*6)}
 })
 grassMap.wrapS=grassMap.wrapT=T.RepeatWrapping;grassMap.repeat.set(8,8)
 box(path,mat(0xf6f3e6,.021,.868,{map:grassMap,bumpMap:grassMap,bumpScale:.083}),0,-.292,-4,56,.53,46)
 let stone=mat(0xbda57e,.039,.887,{bumpMap:rough,bumpScale:.039})
 for(let i=0;i<22;i++){
 box(path,stone,6.83,.006,-20+2.253*i,7.78,.074,2.239,.036)
 box(path,mat(0xb7b29a,.05,.92),2.836,.045,-20+i*2.253,.271,.271,2.243,.029)
 }
 let gran=seedMesh(o,373,soil,new T.DodecahedronGeometry(1),i=>{let t=rand()*TAU,q=rand()*2.645,r=.054+.224*rand();return [-1.101+q*sin(t),-.046,q*cos(t),r,.151*r,r,i,q]})
 let green1=mat(0x64862d,.033,.76),green2=mat(0x2a5f2f,.026,.877),green3=mat(0x9db744,.02,.891)
 let bark=mat(0x67452a,.012,.857,{roughnessMap:rough,bumpMap:rough,bumpScale:.107})
 let tree=group(o,-1.271,0,0)
 const radius=(a,y)=>1.088+.274*Math.exp(-y*1.794)-.036*y+.044*sin(a*8+y*.286)+.026*cos(23*a+sin(y))+.016*sin(a*61-y*.716)
 let brush=t=>ease(t,.064,.889)
 const white=v===0?0xfffdf1:v===1?0xd7d6bd:0x6e5239
 let coat=mat(white,.016,.836,{bumpMap:rough,bumpScale:.143,side:T.DoubleSide,transparent:true,opacity:v===0?.965:v===1?.145:.092,depthWrite:false})
 function barkPanel(height,base,rise=0){
  let a=new T.CylinderGeometry(1,1,height,144,42,true),g=a.attributes.position
  for(let i=0;i<g.count;i++){
    let y=g.getY(i)+height*.5+base,angle=atan2(g.getX(i),g.getZ(i)),r=radius(angle,y)+rise
    g.setXYZ(i,r*sin(angle)+.045*sin(y),y,r*cos(angle))
  }
  a.computeVertexNormals();return a
 }
 let trunk=mesh(tree,barkPanel(6.082,0),bark)
 let clean=mesh(tree,barkPanel(2.488,.192,.023),coat)
 // CylinderGeometry stores indices by meridian. Reorder them into closed horizontal bands.
 const old=clean.geometry.index.array,newIx=[]
 for(let y=0;y<42;y++)for(let x=0;x<144;x++){
  let i=(42*x+y)*6
  for(let d=0;d<6;d++)newIx.push(old[i+d])
 }
 clean.geometry.setIndex(newIx)
 clean.renderOrder=7
 act(t=>{let delta=round(42*brush(t));clean.geometry.setDrawRange((42-delta)*144*6,delta*144*6)})
 for(let i=0;i<14;i++){
 let a=i*2.391
 let end=.875+1.377*rand()
 rod(tree,bark,[.684*sin(a),.742,.688*cos(a)],[end*sin(a),.019,end*cos(a)],.434,.081)
 }
 for(let j of [-1,1]){
 let start=[j*.223,3.398,0],node=[j*1.422,4.671,-.276],end=[j*2.466,5.519,-.837]
 rod(tree,bark,start,node,.816,.492);rod(tree,bark,node,end,.51,.197);ball(tree,bark,...node,.527)
 for(let i=0;i<4;i++)rod(tree,bark,[end[0]*.708,4.88,-.336],[j*(1.643+rand()*1.326),5.38+rand(),rand()*1.334-1.346],.131,.039)
 }
 for(let i=0;i<14;i++){
 let x=(i-7)*2.411,z=-7.933-rand()*5.271
 cy(o,bark,x,2.262,z,.19+rand()*.247,4.588,'y',.208,12)
 for(let k=0;k<3;k++){let block=mesh(o,new T.DodecahedronGeometry(1,1),[green1,green2,green3][k],x+rand(),4.584+2.127*rand(),z+1.037*rand());block.scale.set(2.56,1.733,2.352)}
 }
 for(let j=0;j<3;j++){
 let material=[green1,green2,green3][j]
 let shrubs=seedMesh(o,119,material,new T.DodecahedronGeometry(1,0),i=>[rand()*29-14,rand()*.71,-8-rand()*3.41,.395+rand()*.71,.573+.747*rand(),.679,i*.221,i,.584*i])
 let leaves=seedMesh(tree,262,material,new T.IcosahedronGeometry(1),i=>[6.712*(rand()-.514),5.477+2.124*rand(),-1.671+rand()*3,.163+.279*rand(),.26+.19*rand(),.108,1.015,i*.581,i*.614])
 let grass=seedMesh(o,587,material,new T.ConeGeometry(.056,1,3),i=>{let x=rand()*15-12,z=13*rand()-9,y=x*x+z*z>7?.186+.626*rand():.116*rand();return [x,y*.36,z,1,y,.896,(rand()-.5),i,(rand()-.5)]})
 }
 let pot=group(o,2.318,.098,.636)
 lathe(pot,steel,0,0,0,[[0,0],[.977,0],[1.215,1.921],[1.173,1.921],[.954,.06],[0,.062]]).material.side=T.DoubleSide
 for(let y of [.137,.211,1.739,1.897])hoop(pot,chrome,0,y,0,1+y*.111,.041)
 cy(pot,v===0?milk:glassMat(.615,0xa8d9dc),0,1.431,0,1.129,.221)
 let hanger=tube(pot,iron,range(33,i=>[1.259*cos(i*pi/32),1.575-1.064*sin(i*pi/32),1.213*sin(i*pi/32)]),.039)
 for(let j of [-1,1])cy(pot,brass,j*1.226,1.575,0,.143,.152,'x')
 curved(pot,1.175,1.177,.398,1.496,(g,w,h)=>{g.fillStyle='#15423e';g.fillRect(0,0,w,h);g.fillStyle='#fff8d6';g.textAlign='center';g.font='bold '+h*.69+'px Microsoft YaHei';g.fillText(opt(),w/2,h*.773,w*.92)})
 let brush0=group(tree)
 let hairs=seedMesh(brush0,117,v===0?milk:mtl(0xcaa971),cube,i=>[(i%13-6)*.071,(floor(i/13)-4)*.038,0,.068,.038,.564+rand()*.048])
 box(brush0,steel,0,0,.442,1.073,.432,.318,.049)
 for(let j of [-1,1])screw(brush0,j*.346,.156,.605,.047,'z')
 box(brush0,oak,0,0,.671,1.05,.365,.191,.036)
 let stick=cy(brush0,oak,0,0,1.633,.181,1.816,'z',.147)
 cy(brush0,teal,0,0,2.216,.169,.721,'z')
 ball(brush0,teal,0,0,2.568,.169,.169,.121)
 act(t=>{let q=brush(t),ang=.87*sin(q*7*pi),y=.252+q*2.423,r=radius(ang,y)+.252
 brush0.position.set(r*sin(ang),y,r*cos(ang));brush0.rotation.set(-.236,ang,-.071)
 })
 runPart(brush0,'涂刷',0,.03,.886,-82,-46)
 select(tree,'树皮','拖动比较白层附着的范围。',start)
 select(pot,'浆桶','切换石灰浆、澄清石灰水与水。')
 focus('刷毛与树皮',[-1.213,1.492,.648],.489,.124,.191)
 extra.diagram=t=>[brush(t),brush(t)*[1,.128,.025][v]]
 extra.rows=t=>[['刷料',opt()],['悬浮颗粒',v?'未见':'较多'],['涂刷范围',percent(brush(t))],['可见白层',brush(t)>.037&&!v?'明显':'不明显']]
 extra.note=t=>v===1?'澄清石灰水也含溶解的 Ca(OH)₂。它不含大量悬浮颗粒，刷后即时白层不明显。':v===2?'用水打湿也会让树皮颜色略变，却留不下相同的白层。':'树干涂白常使用含熟石灰等成分的石灰浆。白层能提示固体附着，不能直接说明防护效果。'
}
// @more
