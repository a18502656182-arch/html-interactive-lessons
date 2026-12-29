
// 第 115 页 · 对应任务一至四，部件示意，不复现飞行参数。
// 阴影只需实体轮廓。三维引擎共享的深度材质不应跨幕重新上传已释放的颜色图。
function shadow30(renderer,object,camera,lightCamera,geometry,depth){
 if(depth?.isMeshDepthMaterial)depth.map=null
}
function model(){
 [wings30,ship30,shell30,rocket30,rover30,future30][k]()
 sceneRoot.traverse(m=>{
  const a=m.material
  if(m.isMesh&&m.castShadow&&a&&!a.transparent&&!a.alphaTest&&!a.alphaHash&&!a.alphaMap)m.onBeforeShadow=shadow30
 })
}
function orbit30(w,h,y,a,b,moon=false){
 let d=current(),o=sceneRoot
 wide=w;span=h;aim=[0,y,0];az=a;alt=b
 extra.dark=true;extra.quiz=[d.test,d.yes,d.no,d.why];extra.duration=d.duration;extra.more=d.help
 scene.environmentIntensity=.816;R.toneMappingExposure=1.07;key.position.set(-6,9,5);key.intensity=3.158
 let sky=inkTex(1600,960,(c,W,H)=>{
  let g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,'#020716');g.addColorStop(.54,'#101e35');g.addColorStop(1,'#406585')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  for(let j=0;j<1550;j++){
   let x=rand()*W,z=rand()*H,r=.39+pow(rand(),8)*1.455
   c.fillStyle=['#aad3fac9','#b3d2ffd9','#fff4e285','#fffdfdf0'][j%4]
   c.beginPath();c.arc(x,z,r,0,TAU);c.fill()
   if(r>1.68){let grad=c.createRadialGradient(x,z,.1,x,z,6.5);grad.addColorStop(0,'#a8dcff91');grad.addColorStop(1,'#8ccaff00');c.fillStyle=grad;c.fillRect(x-7,z-7,14,14)}
  }
  if(moon)return
  c.save()
  const R0=2550,x0=k===0?1050:390,y0=3070
  let atmosphere=c.createRadialGradient(x0,y0,R0-3,x0,y0,R0+65)
  for(let [t,c0]of [[0,'#ffffff'],[.11,'#b7ecff'],[.21,'#45bbfd'],[.45,'#0874d776'],[1,'#00237600']])atmosphere.addColorStop(t,c0)
  c.fillStyle=atmosphere;c.fillRect(0,0,W,H)
  c.beginPath();c.arc(x0,y0,R0,0,TAU);c.clip()
  let deep=c.createRadialGradient(x0,y0,1950,x0,y0,R0)
  for(let [t,c0]of [[0,'#020f22'],[.35,'#12304d'],[.69,'#145e91'],[.91,'#3387bb'],[.99,'#68b6df'],[1,'#ccfaff']])deep.addColorStop(t,c0)
  c.fillStyle=deep;c.fillRect(0,0,W,H)
  for(let i=0;i<130;i++){
    let x=rand()*W,z=540+rand()*455,t=(x0-x)/(-R0),a=rand()*6
    c.save();c.translate(x,z);c.rotate(t);c.scale(1,.159+clamp((z-540)*.00056))
    for(let j=0;j<75;j++){
     a+=.423*rand();x=rand()*103;z=rand()*56
     c.fillStyle=['#ecf9ff26','#a3d8fa1e','#ecf8ff32','#d7f7ff30'][i%4]
     c.beginPath();c.ellipse(cos(a)*x+rand()*41,sin(a)*z+cos(a*2)*x*.5,2+rand()*25,2+rand()*7.21,a*.017,0,TAU);c.fill()
    }
    c.restore()
  }
  c.restore()
 })
 scene.background=extra.sky=sky
 return o
}
function quilt30(tone=0xe9b549){
 let t=inkTex(512,512,(c,w,h)=>{
  c.fillStyle='#f4f4f4';c.fillRect(0,0,w,h)
  for(let j=0;j<1600;j++){
    let u=rand()*w,z=rand()*h,r=rand()*18
    c.fillStyle=j%3?'#392b182c':'#fffbe5e0';c.beginPath();c.moveTo(u,z);c.lineTo(u+rand()*r*2,z-r);c.lineTo(u+3*r,z+r);c.fill()
  }
  c.strokeStyle='#271f12a3';c.lineWidth=2
  for(let j=0;j<8;j++){c.beginPath();c.moveTo(j*64,0);c.lineTo(j*64,512);c.stroke();c.beginPath();c.moveTo(0,j*64);c.lineTo(512,j*64);c.stroke()}
 })
 return mat(tone,.53,.386,{map:t,bumpMap:t,bumpScale:.05})
}
function pv30(dark=false){
 let t=inkTex(384,528,(c,w,h)=>{
  c.fillStyle='#13223a';c.fillRect(0,0,w,h)
  for(let j=0;j<11;j++)for(let i=0;i<6;i++){
   let x=i*64,y=j*48
   c.fillStyle=['#234784','#3560a8','#284491','#2d64a7','#172f62','#1b5087'][floor(rand()*6)]
   c.beginPath();c.roundRect(x+2,y+1,60,46,5);c.fill()
   c.fillStyle='#8fbaf961';for(let r=1;r<12;r++)c.fillRect(x+3,y+4*r,58,.82)
   c.fillStyle='#bad5eab8';c.fillRect(x+23,y,1.1,48);c.fillRect(x+40,y,1.1,48)
   c.fillStyle='#95bac8';c.fillRect(x,y,64,1.1);if(i%3===0)c.fillRect(x,y,1.37,48)
  }
 })
 return mat(dark?0x707788:0xefffff,.231,.46,{map:t,emissive:dark?0x020207:0x09275b,emissiveIntensity:.27})
}
function panel30(o,x,y,z,w,h,m){
 let r=group(o,x,y,z)
 box(r,iron,0,0,0,w,h,.042,.014)
 box(r,m,0,0,.007,w-.054,h-.067,.054)
 for(let s of [-1,1]){box(r,al,0,h*.49*s,.005,w,.026,.069);box(r,steel,w*.49*s,0,0,.019,h,.063);box(r,al,0,h*.333*s,-.026,w,.023,.026)}
 return r
}
function port30(o,x,y,z,r=.45,a='z'){
 let g=axis(group(o,x,y,z),a)
 cy(g,iron,0,0,0,r,.14)
 cy(g,black,0,.074,0,r*.8,.055)
 cy(g,steel,0,.119,0,r*.67,.047)
 hoop(g,chrome,0,.08,0,r*.85,r*.064)
 for(let j=0;j<12;j++)cy(g,brass,r*.9*cos(j*pi/6),.089,r*.9*sin(j*pi/6),r*.055,.056,'y',r*.048,6)
 return g
}
function emblem30(o,x,y,z,size,word){
 let a=group(o,x,y,z)
 box(a,red,-size*.55,0,0,size*.88,size*.593,.012)
 let z0=group(a,-size*.779,size*.088,.011);label(z0,'★',0,0,0,.312*size,.31*size,'#ffe875')
 for(let i=0;i<4;i++){let q=i*.725-1.089;label(z0,'★',size*.235*cos(q),size*.177*sin(q),.005,size*.095,size*.095,'#fff67d')}
 label(a,word,size*.462,.002,.007,1.01*size,size*.48,'#173963')
 return a
}
function wings30(){
 const o=orbit30(13.94,8.433,0,-.132,.196),g=group(o,0,-.17,0),wrap=quilt30(0xfaf7e5),cell=pv30(v===2)
 g.rotation.z=.171
 const u=t=>ease(t,.056,.933),opened=t=>.078+.922*u(t),ins=t=>opened(t)*[1,.5,0][v]
 let core=group(g)
 cy(core,wrap,0,-.85,0,.918,2.66);cy(core,ivory,0,1.191,0,.712,1.96)
 cy(core,steel,0,.349,0,.927,.383,'y',.717)
 for(let a of [-2.18,-1.99,-1.58,-.68,.08,.495,1.927,2.16])cy(core,a===-.68||a===1.927?blue:al,0,a,0,a>.45?.733:.94,.093)
 for(let j=0;j<12;j++){
   let q=group(core);q.rotation.y=j*pi/6
   box(q,steel,0,-1.037,.91,.044,1.69,.049,.009)
   box(q,ivory,0,-1.387,.93,.21,.574,.119,.024)
   box(q,al,0,.958,.704,.031,.906,.065,.012)
   for(let i=0;i<3;i++)box(q,iron,.012,-1.24-i*.093,.998,.158,.017,.01)
 }
 ball(core,ivory,0,2.431,0,.817,.757,.817)
 for(let d of [-1,1])port30(core,d*.744,2.422,0,.416,'x').rotation.z=-d*pi/2
 port30(core,0,2.431,.741,.415);port30(core,0,3.07,0,.458,'y');port30(core,0,-2.212,0,.55,'y').rotation.x=pi
 port30(core,0,1.416,.732,.246)
 box(core,ivory,0,-.832,.92,1.175,.457,.096,.049);emblem30(core,0,-.836,.979,.525,'天和')
 for(let s of [-1,1]){
   box(core,brass,.482*s,.845,.594,.176,.587,.114,.049)
   tube(core,iron,[[.64*s,-1.73,.65],[.899*s,-1.48,.43],[1.014*s,-.36,.329],[1.099*s,.146,.192]],.035)
   cy(core,steel,1.029*s,.057,0,.225,.771,'x');cy(core,brass,1.235*s,.057,0,.243,.093,'x')
 }
 let anchors=[]
 for(let s of [-1,1]){
  let station=group(g,s*1.337,.057,0)
  let tilt=[-.126,-pi/3,-.133][v]
  station.rotation.x=tilt
  box(station,ivory,0,0,0,.107,2.017,.201,.031);box(station,brass,.05*s,0,.026,.081,1.966,.162)
  let edge=group(station)
  box(edge,ivory,0,0,0,.115,2.012,.149,.033)
  for(let yy of [-.91,0,.91])box(edge,iron,0,yy,0,.161,.114,.208,.021)
  const length=5.072,L=length/10
  let leaves=range(10,i=>{
   let fl=group(station)
   for(let side of [-1,1])panel30(fl,s*L/2,side*.531,0,L-.007,.898,cell)
   cy(fl,brass,0,0,0,.019,1.987)
   rod(fl,al,[0,.068,-.02],[s*L,-.068,-.02],.016)
   rod(fl,al,[0,-.068,-.02],[s*L,.068,-.02],.016)
   return fl
  })
  act(t=>{
    let f=opened(t),A=Math.acos(f)
    edge.position.x=s*length*f
    for(let [i,leaf]of leaves.entries()){
      leaf.position.set(i*s*L*f,0,(i%2?1:0)*L*sin(A))
      leaf.rotation.y=(i%2?1:-1)*A*s
    }
  })
  select(station,s>0?'右侧翼面':'左侧翼面','点按改光照。拖动查看折叠和展平。')
  select(edge,s>0?'右翼端梁':'左翼端梁','拖动回看展翼过程。',start)
  anchors.push(edge)
 }
 if(v===2){key.intensity=.397;scene.environmentIntensity=.448}
 runPart(core,'天和核心舱',1.382,0,.712,111,-66)
 tag(anchors[0],'柔性太阳翼',.176,0,0,43,-89,()=>setOption((v+1)%3))
 focus('折叠与展平',[0,0,0])
 extra.near=()=>{let a=1.337+opened(p)*2.77;return [a*cos(.171),a*sin(.171)-.113,.071,.373,.34,-.115]}
 extra.diagram=t=>[opened(t),ins(t),u(t),[1,.5,0][v]]
 extra.rows=t=>[['对象','天和核心舱'],['展幅比',round(100*opened(t))+'%'],['受光投影比',round(100*ins(t))+'%'],['光照',opt()]]
 extra.note=t=>v===2?'在地影中，太阳翼没有直射阳光输入。此前储存在蓄电池中的能量可供用电设备使用。':v===1?'同样伸展，斜照时投影变小。此例法线与光线夹角为 60°。':'光能转为电能。以正对阳光且完全展开为 100%，只比较投影，不推算实际电量。'
}

function ship30(){
 const o=orbit30(13.241,8.13,0,-.246,.233),main=group(o),g0=group(main),g1=group(main),g2=group(main)
 const wrap=quilt30(0xd1d3cf),foil=quilt30(0xd2a350),abl=mat(0x522e22,.15,.61,{bumpMap:rough,bumpScale:.083}),cell=pv30()
 let e=t=>ease(t,.062,.762),dx=t=>e(t)*1.43,parts=[g0,g1,g2],name=['返回舱','轨道舱','推进舱']
 main.rotation.z=-.118
 for(let q of parts)q.rotation.z=pi/2
 // 左侧圆筒形轨道舱
 cy(g1,wrap,0,0,0,.826,1.981)
 for(let s of [-1,1]){cy(g1,al,0,s*1.037,0,.834,.163,'y',.638);port30(g1,0,s*1.143,0,.565,'y').rotation.x=s===1?0:pi}
 for(let i=0;i<16;i++){let q=group(g1);q.rotation.y=i*pi/8;box(q,al,0,0,.823,.042,1.86,.043);box(q,ivory,0,.771,.815,.21,.302,.066,.012)}
 for(let y of [-.945,-.741,.599,.899])hoop(g1,al,0,y,0,.823,.047)
 port30(g1,.043,-.107,.821,.429)
 for(let s of [-1,1]){box(g1,navy,s*.81,.352,0,.151,.357,.531,.064);cy(g1,steel,s*1.038,.352,0,.055,.49,'x');cy(g1,blue,s*1.238,.352,0,.106,.18,'x')}
 // 钟形返回舱与深色底部防热结构
 lathe(g0,wrap,0,0,0,[[0,-1.092],[.844,-1.092],[1.021,-1.013],[1.091,-.813],[1.022,-.34],[.818,.747],[.778,.839],[.564,.965],[0,.965]])
 port30(g0,0,1.016,0,.55,'y')
 for(let y of [-.879,-.807,.769])hoop(g0,chrome,0,y,0,y<0?1.084:.795,.041)
 for(let i=0;i<8;i++){let q=group(g0);q.rotation.y=i*pi/4;rod(q,al,[0,-.817,1.078],[0,.745,.808],.022)}
 let hatch=group(g0,.005,.119,.964);hatch.rotation.x=-.188
 cy(hatch,steel,0,0,0,.373,.123,'z')
 cy(hatch,black,0,0,.07,.27,.046,'z')
 cy(hatch,blue,0,0,.112,.213,.056,'z')
 ring(hatch,chrome,0,0,.128,.251,.023)
 let bottom=group(g0);lathe(bottom,abl,0,0,0,[[0,-1.205],[.395,-1.2],[.993,-1.147],[1.075,-1.034],[1.099,-.915],[.934,-.914],[.911,-1.036],[0,-1.068]])
 for(let j=0;j<9;j++)hoop(bottom,j%2?graphite:abl,0,-1.207+.05*j/9,0,.102*j+.03,.013)
 for(let j=0;j<24;j++){let q=j*pi/12;cy(g0,steel,1.068*cos(q),-.966,1.068*sin(q),.034,.13)}
 // 推进舱，翼面与对称连接件
 cy(g2,foil,0,0,0,1.036,1.783)
 cy(g2,al,0,-1.102,0,1.231,.462,'y',1.025)
 for(let y of [-1.335,-.89,.695,.881])hoop(g2,steel,0,y,0,y<-1?1.231:1.037,.059)
 for(let j=0;j<16;j++){let q=group(g2);q.rotation.y=j*pi/8;box(q,ivory,0,-.01,1.026,.274,1.382,.053,.023);for(let y of [-.58,.539])box(q,al,0,y,1.058,.196,.052,.025)}
 port30(g2,0,.964,0,.873,'y')
 for(let i=0;i<4;i++){let a=i*pi/2;cy(g2,iron,.556*cos(a),-1.557,.556*sin(a),.264,.481,'y',.11);hoop(g2,brass,.556*cos(a),-1.8,.556*sin(a),.263,.026)}
 for(let s of [-1,1]){
  cy(g2,steel,s*1.286,.039,0,.168,.69,'x')
  for(let n=0;n<3;n++)panel30(g2,s*(1.989+n*.757),.039,0,.745,1.348,cell)
 }
 let highlighted=parts[v]
 for(let n of [0,1,2]){
   let c=parts[n],Y=[0,0,-.23][n],r=[1.24,.97,1.206][n]
   if(n===v)for(let y of [-.676,.603])hoop(c,glow(0xffad22,.67),0,Y+y,0,r,.026)
   select(c,name[n],n===v?'拖动拆分，观察部件之间的连接。':'点选这个舱段，拖动拆看三舱。',()=>setOption(n))
   if(n!==v)tag(c,name[n],0,0,r,n===1?-53:57,n===2?76:-85,()=>setOption(n))
 }
 let off=t=>1.42*ease(t,.593,.96)*(v===0?.33:0)
 act(t=>{g1.position.x=-2.339-dx(t);g2.position.x=2.206+dx(t);bottom.position.y=-off(t)})
 let title=['防热大底','舱门与对接','能源部件'][v];focus(title,[0,0,0])
 extra.near=()=>{let x=[.825+off(p),-2.339-dx(p),2.206+dx(p)][v];return [x*cos(.118),-x*sin(.118),0,.429,v===0?.913:-.432,v===2?.47:.118]}
 extra.diagram=t=>[e(t),v,off(t),name[v]]
 extra.rows=t=>[['选中',name[v]],['主要作用',['载人返回','生活与实验','动力与能源'][v]],['识别线索',title],['结构示意',e(t)<.05?'连接':e(t)<.99?'展开中':'分舱观察']]
 extra.note=t=>v===0?'深色部分为防热大底示意。防热材料可在受热时消耗自身，带走热量。这里拉开结构以便观察。':v===1?'轨道舱为在轨生活和实验提供空间。对接机构位于前端。':'推进舱装有动力、电源等设备。观察两侧用于供电的太阳翼。图中位置只表示部件关系。'
}
function payload30(g){
 let f=quilt30()
 cy(g,steel,0,.408,0,.754,.41,'y',.516);cy(g,brass,0,.63,0,.646,.066)
 box(g,f,0,1.44,0,1.08,1.639,1.049,.089)
 for(let s of [-1,1]){
  let a=panel30(g,s*.616,1.41,0,.834,1.409,pv30());a.rotation.y=s*1.286
  cy(g,chrome,s*.533,2.208,.267,.044,.44)
 }
 cy(g,ivory,0,2.368,0,.423,.273)
 cy(g,navy,0,2.696,0,.337,.433)
 hoop(g,brass,0,2.892,0,.34,.049)
 cy(g,black,0,2.903,0,.277,.035)
 port30(g,0,1.379,.516,.287)
}
// 机库只需要一层深色地台，不再创建被遮住的实验室台面。
function hangar30(w,h,y,a,b){
 let o=sceneRoot,d=current()
 wide=w;span=h;aim=[0,y,0];az=a;alt=b
 scene.background=works;scene.backgroundRotation.y=-.84;scene.backgroundBlurriness=.088
 scene.backgroundIntensity=.96;scene.environmentIntensity=.82;R.toneMappingExposure=.91
 key.position.set(-5.4,9.3,3.5);key.intensity=2.68
 box(o,mat(0x20282f,.08,.78,{bumpMap:rough,bumpScale:.004}),0,-.153,5,42,.32,26,.05)
 extra.dark=true;extra.quiz=[d.test,d.yes,d.no,d.why];extra.duration=d.duration;extra.more=d.help
 return o
}
function shell30(){
 let o=hangar30(11.592,7.85,2.61,-.093,.404)
 let base0=group(o,-2.829,0,0),film=quilt30(0xdab37c),sample=group(o,2.356,2.589,.119)
 plate(base0,0,0,4.207,3.486)
 payload30(base0)
 let u=t=>ease(t,.038,.551),e=t=>ease(t,.284,.924)
 let pts=[[1.168,.282],[1.189,.413],[1.186,2.885],[1.142,3.41],[1.031,3.856],[.877,4.275],[.595,4.73],[.307,5.025],[.131,5.141],[.005,5.184]]
 for(let s of [-1,1]){
   let g=group(base0)
   for(let i=0;i<2;i++){
    let geo0=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(i?max(.002,r-.069):r,y)),48,s>0?-.266:pi-.266,pi)
    mesh(g,geo0,i?film:mat(0xf0f4ff,.16,.375,{side:T.DoubleSide}))
   }
   film.side=T.DoubleSide
   for(let h of [.39,.508,2.811,2.898]){
    let band=mesh(g,new T.CylinderGeometry(1.205,1.205,.054,48,1,true,s>0?-.266:pi-.266,pi),h===.508||h===2.898?blue:al,0,h,0)
   }
   for(let t of [-.266,pi-.266])for(let i=1;i<pts.length;i++){
    let pt=a=>[a[0]*sin(t),a[1],a[0]*cos(t)]
    rod(g,brass,pt(pts[i-1]),pt(pts[i]),.037)
   }
   act(t=>{g.position.x=s*u(t)*.789;g.rotation.z=-s*u(t)*.087})
   select(g,'整流罩','拖动打开剖面，点按换芯层。')
 }
 panel(base0,0,.29,1.757,'整流罩与载荷',navy,2.5)
 tag(base0,'载荷',1.991,0,.289,68,-83,()=>seek(1))
 plate(o,2.37,0,4.818,3.399,teal)
 panel(o,2.37,.322,1.707,['蜂窝夹层','实心夹层','缺少芯层'][v],teal,2.534)
 let tplate=group(sample),bplate=group(sample),core=group(sample)
 for(let [i,part]of [tplate,bplate].entries()){
   box(part,al,0,0,0,3.686,.139,2.5,.049)
   box(part,i?navy:milk,0,.075,0,3.676,.041,2.498,.013)
   for(let j of [-1,1])for(let r of [-1,1])screw(part,1.669*j,.082,1.085*r,.059)
 }
 if(v===0){
   const form=new T.CylinderGeometry(.231,.231,.918,6,1,true)
   let m=metal(0xffc049,.41,.658);m.side=T.DoubleSide
   for(let j=0;j<7;j++)for(let i=0;i<9-j%2;i++){
     let x=.4001*(i-4+.5*(j%2)),z=(j-3)*.3465
     mesh(core,form,m,x,0,z)
     for(let h of [-.431,.432])mesh(core,new T.CylinderGeometry(.232,.232,.049,6,1,true),yellow,x,h,z)
   }
 }else if(v===1){box(core,brass,0,0,0,3.642,.92,2.484,.044)}
 for(let s of [-1,1])for(let d of [-1,1]){cy(o,steel,2.356+s*1.566,.674,d*.915,.107,.774);cy(o,iron,2.356+s*1.566,1.056,d*.915,.152,.077)}
 const form=t=>.555+1.056*e(t)
 act(t=>{tplate.position.y=form(t);bplate.position.y=-form(t);sample.position.y=1.193+form(t);sample.rotation.y=-.133*e(t)})
 runPart(sample,'样块',.13,.719,1.037,76,-45)
 select(tplate,'外面板','点按切换夹层，拖动看分层顺序。')
 focus('芯层截面',[2.36,2.69,0])
 extra.near=()=>[2.36,1.193+form(p),.57,.402,.268,.286]
 extra.diagram=t=>[e(t),u(t),v]
 extra.rows=t=>[['芯部',opt()],['面板','2 张'],['内部',['有孔格与壁','材料填满','无中间支撑'][v]],['芯材用量',['比实心少','三组最多','没有芯材'][v]]]
 extra.note=t=>v===2?'两张面板之间没有支撑或连接。省下材料，也失去了芯层传力。':v===1?'假设芯部材料相同，填实需要更多材料。承载能力还要结合试验判断。':'左边是整流罩剖面，右边放大夹层。薄壁形成相连的孔格，在两张面板间提供支撑。'
}
