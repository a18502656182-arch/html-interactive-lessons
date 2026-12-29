// 活动 9。每一幕独立布景，均由同一条可逆时间线驱动。
function model(){
 switch(k){
 case 0:return field27()
 case 1:return extract27()
 case 2:return buds27()
 case 3:return survey27()
 case 4:return slopes27()
 case 5:return change27()
 }
}
function open27(width,height,Y,bearing,pitch,dark=false){
 let o=sceneRoot
 wide=width;span=height;aim=[0,Y,0];az=bearing;alt=pitch
 extra.quiz=[current().test,current().yes,current().no,current().why];extra.duration=current().duration;extra.more=current().help
 let sky=inkTex(1400,900,(c,w,h)=>{
 let s=c.createLinearGradient(0,0,0,h)
 let colors=dark?['#337496','#8fb6cd','#d1dcd5','#56746a']:['#559dc0','#c1dfed','#f5edbd','#b2ca83']
 colors.forEach((clr,i)=>s.addColorStop([0,.35,.595,1][i],clr))
 c.fillStyle=s;c.fillRect(0,0,w,h)
 for(let j=0;j<116;j++){
 let x=w*rand(),y=.479*h*rand(),len=26+73*rand()
 let t=c.createRadialGradient(x,y,.01,x,y,len);t.addColorStop(0,'#ffffed40');t.addColorStop(1,'#fffff900')
 c.fillStyle=t;c.fillRect(x-len,y-len,2*len,2*len)
 }
 })
 scene.background=extra.sky=sky
 scene.environmentIntensity=.846;R.toneMappingExposure=.955;key.position.set(-7.5,10.6,3.29);key.intensity=2.655
 const level=k===0?-1.494:k===3?-1.419:-1.745
 let grain=inkTex(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#c3cfb7';ctx.fillRect(0,0,w,h)
  for(let i=0;i<27000;i++){ctx.fillStyle=i%2?'#a3976052':'#fcffdb5a';ctx.fillRect(rand()*512,rand()*512,1+rand()*2,rand()*6)}
 })
 grain.repeat.set(19,19)
 let terrain=mesh(o,new T.PlaneGeometry(138,138),mat(0xa5bea3,.021,.946,{map:grain,bumpMap:grain,bumpScale:.019}),0,level,0)
 terrain.rotation.x=-pi/2;terrain.castShadow=false
 for(let j=0;j<3;j++){
 let r=13+j*7,count=154
 let land=new T.PlaneGeometry(1,1,count,12),attr=land.attributes.position
 for(let i=0;i<attr.count;i++){
 let u=(i%(count+1))/count*TAU,f=floor(i/(count+1))/12,d=r+f*(5+cos(16*u))
 let h=1.66+j*1.48+sin(u*8+j)*.581+sin(u*13+j)*.378+sin(u*3)*.817+cos(33*u)*.064
 attr.setXYZ(i,cos(u)*d,level-.21+f*h,sin(u)*d)
 }
 land.computeVertexNormals()
 let ridge=mesh(o,land,mat([0x709b61,0x8db59c,0x9ec7bc][j],.014,.979,{side:T.DoubleSide}))
 ridge.castShadow=false
 let conif=seedMesh(o,246,mtl([0x436e42,0x789d70,0x91b8a4][j]),new T.ConeGeometry(1,1,6),i=>{
 let u=i*TAU/246,d=r-1.37+rand()*2.83,h=.378+rand()*1.361
 return [d*cos(u),level+h*.41,d*sin(u),h*.22,h,h*.235,0,u,0]
 });conif.b.castShadow=false
 }
 return o
}
function turf27(o,x,y,z,width,d,h,greenery=0x879a43,soilColor=0x75482d,cut=true){
 let a=group(o,x,y,z)
 let tex0=inkTex(1024,512,(c,w,h)=>{
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h)
 for(let j=0;j<24100;j++){
 let x=rand()*w,y=rand()*h,r=.62+pow(rand(),3)*4
 c.fillStyle=['#66390857','#00050941','#796b5b30','#c78d4a6f'][j%4]
 c.beginPath();c.ellipse(x,y,r,r*.654,rand()*pi,0,TAU);c.fill()
 }
 })
 tex0.repeat.set(1.6,1.2)
 let earthy=color=>mat(color,.045,.911,{map:tex0,bumpMap:tex0,bumpScale:.096})
 box(a,earthy(cut?0xc19360:soilColor),0,-h*.53,0,width,h*.94,d,.064)
 box(a,earthy(soilColor),0,-h*.287,0,width+.017,h*.459,d+.021,.054)
 box(a,earthy(greenery),0,-.074,0,width+.039,.153,d+.044,.039)
 let n=round(width*d*13)
 for(let [i,m]of [0xb68851,0x683d22,0xeac493].entries()){
  let pebbles=seedMesh(a,n,mtl(m),new T.IcosahedronGeometry(1,0),j=>{
   let s=.011+rand()*.038
   if(j>n*.599)return [(rand()-.5)*(width-.08),-.011,(rand()-.5)*d,s*1.25,s*.72,s,rand()*6,rand()*4,rand()*pi]
   if(j%3===1)return [(j%2?-.499:.499)*width,-.13-rand()*(h-.2),(rand()-.5)*d,s,s*.724,s*1.32,rand(),rand(),rand()]
   return [(rand()-.5)*width,-.11-rand()*(h-.18),d/2,s*1.48,s*.627,s,rand(),rand(),rand()]
  });pebbles.b.castShadow=false
 }
 if(cut)for(let i=0;i<10;i++){
  let x=(i+.36+rand()*.33)*width/10-width/2,dep=.29+rand()*.487
  let roots=mtl(0xd9b488)
  let pts=range(7,b=>[x+.044*sin(b*2+i),-b/6*h*dep,d/2+.011])
  tube(a,roots,pts,.009,14)
  for(let q of [1,3])rod(a,roots,pts[q],[pts[q][0]+.159*(q===1?1:-1),pts[q][1]-.168,d/2+.015],.012,.003)
 }
 let pad=group(a,0,-h-.114,0)
 box(pad,navy,0,.025,0,width+.176,.204,d+.171,.065)
 box(pad,brass,0,.013,0,width+.182,.042,d+.177,.009)
 contact(pad,0,-.097,0,width*1.51,d*1.68)
 return a
}
function grasses27(o,points,n,size=.3){
 let geometry=new T.ConeGeometry(1,1,3)
 geometry.translate(0,.5,0)
 for(let [j,c] of [0x86a131,0x507532,0x769632].entries()){
 let g=seedMesh(o,n,mtl(c),geometry,i=>{
  let [x,z]=points(i,j),h=(.34+rand()*.73)*size,w=.023+.021*rand()
  return [x,.002,z,w,h,w*.544,rand()*.91-.46,rand()*pi,rand()*.91-.46]
 })
 g.b.castShadow=true
 }
}
function tree27(a,x,z,h,autumn=false){
 let b=group(a,x,0,z)
 b.scale.setScalar(h)
 let bark=mat(0x6a452c,.03,.86,{bumpMap:rough,bumpScale:.09})
 rod(b,bark,[0,0,0],[.026,.824,0],.063,.016)
 for(let i=0;i<5;i++){let u=TAU*i/5
 rod(b,bark,[0,.21,0],[.142*cos(u),.003,.124*sin(u)],.039,.015)
 rod(b,bark,[0,.232+i*.07,0],[.231*cos(u),.689+i*.042,.234*sin(u)],.033,.011)}
 for(let i=0;i<3;i++){
 let t=seedMesh(b,26,mtl((autumn?[0x9a7524,0xcc8b24,0xe2b642]:[0x3d712f,0x608b2a,0x8ca932])[i]),new T.DodecahedronGeometry(1,0),j=>{
 let an=j*2.4+i*.61,f=.315*sqrt(rand()),r=.043+rand()*.083
 return [cos(an)*f,.66+(1-f/.315)*.19+rand()*.192,f*sin(an),r,r*1.163,r,.22*j,an,an]})
 t.b.castShadow=true
 }
 return b
}
function sign27(o,x,z,txt,h=.735,w=1.25,m=navy){
 let g=group(o,x,0,z)
 box(g,oak,0,h*.539,0,.066,h*1.08,.071,.013)
 panel(g,0,h,.073,txt,m,w)
 return g
}
function field27(){
 let o=open27(11.779,8.017,.31,-.205,.567)
 let patch=turf27(o,-.753,0,.03,7.176,5.169,1.306,0x97713b)
 let hedge=mtl(0x8aac53)
 grasses27(patch,()=>{let u=rand()*4
 return u<2?[(rand()-.5)*7.01,(u<1?1:-1)*(2.32+rand()*.18)]:[(u<3?1:-1)*(3.274+rand()*.223),(rand()-.5)*4.979]},371,.294)
 let bark=mat(0x855337,.04,.837,{bumpMap:rough,bumpScale:.093})
 for(let i=0;i<9;i++){
 let x=(i-4)*.759
 let furrow=ball(patch,bark,x,.021,0,.303,.096,2.392);furrow.castShadow=false
 }
 let blades=seedMesh(patch,9*9*7,hedge,new T.ConeGeometry(1,1,5),i=>{
 let k=floor(i/7),x=(k%9-4)*.759,z=(floor(k/9)-4)*.514,an=i*2.4,h=.177+rand()*.228
 return [x+cos(an)*.082,.158+h*.241,z+sin(an)*.093,.064,h,.07,-.901*sin(an),an,.799*cos(an)]
 });blades.b.castShadow=true
 for(let j=0;j<12;j++){
 let x=(j-5.5)*.626
 box(patch,oak,x,.291,-2.39,.082,.658,.071,.021)
 }
 for(let y of [.218,.487])box(patch,oak,0,y,-2.379,7.06,.082,.08,.016)
 tree27(patch,-3.139,-1.896,2.476)
 tree27(patch,-3.204,-.897,1.649)
 let coords=[[[-2.178,-1.426],[2.157,-1.458],[0,0],[-2.145,1.409],[2.186,1.417]],[[-2.863,2.071]],[[-.05,.988],[.863,.956],[1.762,.977],[.339,1.917],[1.462,1.833]]][v]
 let n=coords.length,cycle=t=>clamp((t-.037)/.794)*n,num0=t=>min(n-1,floor(cycle(t))),phase0=t=>cycle(t)-num0(t),ready=t=>min(n,floor(cycle(t)+.162))
 let planter=group(o,4.016,0,-.211)
 for(let x of [-.701,.701])for(let z of [-1.762,1.762]){
  box(planter,oak,x,-.73,z,.189,1.51,.192,.021)
  box(planter,brass,x,-1.381,z,.208,.189,.207,.027)
 }
 box(planter,oak,0,-1.17,0,1.622,.147,3.771,.033)
 contact(planter,0,-1.484,0,3.167,6.19)
 plate(planter,0,0,1.887,4.154,green)
 box(planter,oak,0,.486,0,1.647,.431,3.95,.075)
 let tray=vial(planter,0,.695,1.05,.709,.745,'plain')
 panel(planter,0,.473,2.074,'样盒',teal,1.285)
 for(let [j,[x,z]] of coords.entries()){
 let tag0=group(patch,x-.123,0,z)
 cy(tag0,steel,0,.614,0,.021,1.191)
 ball(tag0,brass,0,1.21,0,.05)
 let flag=box(tag0,orange,.243,1.031,0,.504,.334,.051,.016)
 let todo=card(tag0,.244,1.03,.032,.469,.298,(j+1)+'','#db6929','#fffed4',.789)
 let done=card(tag0,.244,1.03,.032,.469,.298,(j+1)+'','#08745a','#fffed4',.789)
 let core=cy(patch,soil,x+.127,.084,z,.169,.223)
 select(tag0,'样点 '+(j+1),'点按切换取样分布，拖动看取样先后。')
 let sample=vial(planter,j%2?.395:-.395,.698,-1.338+floor(j/2)*.649,.31,.689,'plain')
 let parcel=bed(sample,.226,.152,39,bark,.063)
 act(t=>{
  let picked=ready(t)>j
  sample.visible=true;parcel.visible=picked;parcel.scale.y=1-ease(t,.826,.933)*.987
  core.visible=picked;flag.material=picked?green:orange
  todo.visible=!picked;done.visible=picked
 })
 }
 let mix=bed(tray,.567,.156,182,bark,.088)
 act(t=>mix.scale.setScalar(ease(t,.83,.965)))
 let tool=group(patch)
 cy(tool,steel,0,.839,0,.146,1.539)
 cy(tool,glassMat(.433),0,.519,0,.206,.931)
 hoop(tool,brass,0,.118,0,.218,.036)
 for(let i=0;i<8;i++)hoop(tool,navy,0,.39+i*.132,0,.212,.012)
 cy(tool,chrome,0,1.777,0,.065,.952,'x')
 for(let d of [-1,1])cy(tool,green,d*.381,1.777,0,.09,.258,'x')
 let plug=cy(tool,bark,0,.134,0,.168,.652)
 act(t=>{
 let j=num0(t),u=phase0(t),[x,z]=coords[j],prior=coords[max(0,j-1)],go=ease(u,0,.232),rise=ease(u,.466,.82),l=ease(t,.831,.916)
 let lower=ease(u,.205,.421)*(1-rise)
 tool.position.set(lerp(prior[0],x,go)+.144,.672-1.069*lower+.52*l,lerp(prior[1],z,go))
 tool.visible=t<.897;plug.visible=u>.477
 })
 runPart(tool,'取土器',1.206,0,0,48,-59)
 select(patch,'采样地','拖动时间，点按查看另一种布点。')
 select(planter,'分点样盒','点击观察混匀后的样品。',()=>seek(.978))
 tag(planter,'等量土样',1.092,-.32,-1.18,-31,-79)
 focus('取土与混匀',[0,.812,0],.338,-.105,.31)
 extra.near=()=>p>.875?[4.02,1.047,.071,.364,-.216,.711]:[tool.position.x-.753,.779,tool.position.z+.03,.338,-.268,.312]
 extra.diagram=t=>[coords,ready(t),n,num0(t),ease(t,.823,.958)]
 extra.rows=t=>[['取样进度',ready(t)+' / '+n],['布点',opt()],['深度',n>1?'各点一致':'单点'],['代表性',v?'不足':'较好']]
 extra.note=t=>v===0?'同一区块内分散取等量土，混合后再取样。不同地块分开调查。':v===1?'田边可能受道路或沟渠影响。单个特殊位置不能代表整片田。':'都在同一角落，即使采足五份也容易偏离全田情况。'
}

function extract27(){
 let o=setScene(1,10.422,7.248,1.902,-.115,.514)
 let ph=[5,7,8][v],swatches=['#b52142','#cb4833','#d77539','#e89c3b','#e6c53f','#b0bd50','#79ac51','#30a473','#219782','#207da3','#335cb5','#544794','#613580','#502a64']
 linen(o,0,0,8.637,5.259,0x1e5963,.012)
 let color=[0x975129,0x724434,0x705a39][v]
 let earth=mat(color,.032,.864,{bumpMap:rough,bumpScale:.099})
 let x=-1.42,y=.225
 let a=vial(o,x,y,0,1.372,3.051)
 let in0=t=>ease(t,.01,.167),stir0=t=>ease(t,.155,.432),settle=t=>ease(t,.427,.703),mark0=t=>ease(t,.892,.942)
 let slurry=fluid(a,1.28,2.167,0xdbc8a1,.525,.084)
 let soil0=bed(a,1.191,.131,286,earth,.127)
 let dust=seedMesh(a,274,earth,new T.DodecahedronGeometry(1,0)),params=range(274,j=>[rand(),rand(),rand(),rand()])
 let tool=group(o,x,y,0)
 let stick=stirred(tool,0,0,0,4.347),droplet=ball(tool,glassMat(.618,0xd4d2ac),0,-.026,0,.096,.142,.096)
 act(t=>{
  let full=in0(t),u=stir0(t),s=settle(t),mix0=sin(u*pi),q=ease(t,.741,.891),away=ease(t,.913,.998)
  let murky=clamp(ease(u,0,.28)*(1-s))
  slurry.a.scale.y=.06+.94*full
  slurry.m.color.copy(col(0xe5f4ff)).lerp(col(color),.121+.749*murky)
  slurry.m.opacity=.286+.405*murky
  dust.update(i=>{
   let [an,r,f,w]=params[i],angle=TAU*(an+u*(1.57+.48*w)),d=1.162*sqrt(r),h=(.196+f*1.836)
   return [d*cos(angle),.193+h*clamp((1.31*ease(u,0,.7)+w*.18)*(1-s)),d*sin(angle),(.013+.043*w)*full]
  })
  soil0.scale.y=1-.636*murky
  tool.position.set(x+cos(u*14)*.585+q*3.391+.471*away,.583+ease(t,.399,.598)*1.679+2.081*sin(q*pi)-1.628*q+1.562*away,.555*sin(u*14)*(1-q)+.887*q)
  tool.rotation.z=lerp(-.262+.131*sin(u*14),-.284,q)
  droplet.visible=t>.613&&t<.912
 })
 let jar=vial(o,-3.551,.211,-.953,.811,1.884,'plain')
 let soilJar=bed(jar,.676,.177,351,earth,.103)
 soilJar.scale.y=2.384
 cy(jar,oak,0,1.941,0,.856,.181);hoop(jar,brass,0,1.934,0,.854,.029)
 panel(jar,0,.786,.841,opt(),teal,1.602)
 let pour=group(o,-2.222,3.914,-.31)
 let cup=vial(pour,-.699,-1.641,0,.651,1.662)
 let water=fluid(cup,.601,1.274)
 act(t=>{let u=in0(t);pour.rotation.z=-.266-.771*u;pour.visible=t<.212;water.a.scale.y=1-.859*u})
 stream(o,[[-2.16,3.995,-.25],[-2.077,3.733,-.24],[-1.941,2.798,-.201],[-1.931,1.316,-.18]],in0)
 let board=group(o,2.548,.219,.527)
 box(board,ivory,0,.149,0,4.617,.287,2.677,.092)
 let strip=box(board,mtl(0xfde3a7),0,.346,.334,2.044,.056,.496,.011)
 let stain=ball(board,mtl(swatches[ph-1]),0,.392,.334,.219,.022,.217)
 act(t=>stain.scale.set(.23,.026,.223).multiplyScalar(mark0(t)))
 let scale=group(board,0,.309,-.512)
 scale.rotation.x=-.902
 box(scale,milk,0,.741,0,4.449,1.477,.111,.041)
 card(scale,0,1.226,.058,3.955,.394,'pH　标准比色卡','#174156','#fff8ed',.769)
 for(let i=0;i<14;i++){
 let X=(i-6.5)*.286
 box(scale,mtl(swatches[i]),X,.735,.068,.274,.495,.033)
 card(scale,X,.273,.058,.279,.313,i+1,'#f8f2eb','#103641',.824)
 }
 let marker=group(scale,(ph-7.5)*.286,.738,.131)
 for(let i of [-1,1])box(marker,navy,.148*i,0,0,.029,.674,.045)
 for(let i of [-1,1])box(marker,navy,0,.321*i,0,.331,.029,.045)
 act(t=>marker.visible=t>.964)
 card(board,0,.304,1.037,3.57,.448,'浸出液　·　干试纸','#1a4553','#fff',.722).rotation.x=-pi/2
 select(board,'标准色卡','点击更换样品，比较色斑和刻度。')
 select(jar,'土样罐','点击选择另一份干土样。')
 select(tool,'玻璃棒','拖动观察取上层液和点样。',start)
 runPart(a,'混合土样',.438,0,0,-71,-37)
 tag(a,'取上层液',2.156,.48,0,83,-44)
 focus('取液与比色',[x,1.558,0],.474,.184,.254)
 extra.near=()=>p>.737?[2.548,.869,.341,.433,-.015,.739]:[x,1.558,0,.474,.184,.254]
 extra.diagram=t=>[in0(t),stir0(t),settle(t),mark0(t),ph,swatches[ph-1]]
 extra.rows=t=>[['干土','10 g'],['蒸馏水',round(in0(t)*50)+' g'],['状态',t>.735?'取上层液':t>.433?'静置':t>.157?'搅拌':'加水'],['试纸估读',t>.964?'pH ≈ '+ph:'待比色']]
 extra.note=t=>t>.964?'本组模拟浸出液呈'+['酸性','中性','碱性'][v]+'。比较不同样品时应采用相同测定方法。':t>.46?'避免带入深色颗粒。用玻璃棒取上层液，点在干试纸上。':'本例采用干土和蒸馏水质量比 1∶5。充分搅拌，使土样与水接触。'
}
// 曲面叶片由主脉、弧形叶缘和折面法线构成，随生长展开。
function leaf27(o,material,len,width,curve,vein=true){
 let grid=new T.PlaneGeometry(1,1,6,12),p=grid.attributes.position
 for(let i=0;i<p.count;i++){
 let x=2*p.getX(i),u=p.getY(i)+.5,r=pow(max(0,sin(pi*u)),width<.08?.436:.701)
 p.setXYZ(i,x*width*r*(.92+.083*cos(5*pi*u)),len*(u-.073*x*x*r),curve*u*u+width*r*.254*(abs(x)-.5))
 }
 grid.computeVertexNormals()
 let m=mesh(o,grid,material);material.side=T.DoubleSide
 if(vein)tube(o,mtl(0xa1bc55),range(6,i=>[0,i/5*len,curve*(i/5)**2-.119*width*sin(pi*i/5)]),.0099,10)
 return m
}
function sprout27(o,x,y,z,kind,yr,scale0=1){
 let root=group(o,x,y,z),leafColor=mtl(kind?0x74a930:0x438837),stalk=mtl(kind?0xa4c548:0x95c75e)
 root.rotation.y=yr;root.scale.setScalar(scale0)
 tube(root,stalk,[[0,0,0],[.023,.42,.058],[-.044,.741,.035],[0,1,0]],.025,12)
 for(let i=0;i<(kind?7:6);i++){
 let pivot=group(root,0,kind?.023:.248+i*.137,0)
 pivot.rotation.order='YXZ';pivot.rotation.y=i*2.39
 pivot.rotation.x=kind?.014+.257*(i%3):.316+(6-i)*.12
 leaf27(pivot,leafColor,kind?.741+.071*i:.526-.024*i,kind?.052:.181,kind?.41-.076*i:.168,true)
 }
 return root
}
function buds27(){
 let o=setScene(0,11.535,7.332,2.043,-.129,.316)
 let idx=dial('观察 pH',5,9,7),kind=v===1,shade=v===2
 extra.inherit=true
 let lengths=[[[0,3,8,15,23,31],[0,4,11,23,34,47],[0,6,16,29,44,59],[0,4,12,24,36,51],[0,2,6,12,22,29]],[[0,4,11,22,32,43],[0,6,17,29,43,58],[0,5,15,26,42,56],[0,3,8,17,29,39],[0,2,6,11,18,25]]][kind?1:0]
 if(shade)lengths[2]=[0,6,19,37,56,73]
 let day=t=>min(5,round(t*5)),reads=t=>lengths.map(z=>z[day(t)]),pick=t=>reads(t)[idx()-5]
 let tray=group(o)
 plate(tray,0,0,10.248,3.513,teal)
 box(tray,paper,0,.313,0,10.012,.105,3.27,.043)
 box(tray,oak,0,1.682,-1.467,9.93,.224,.152,.049)
 for(let s of [-1,1])cy(tray,steel,s*4.888,1.17,-1.399,.047,1.8)
 for(let i=0;i<5;i++){
  let x=1.932*(i-2)
  let g=vial(o,x,.371,0,.878,1.985,'plain')
  let soln=fluid(g,.817,.818,0xc6e9f5,.37)
  let mat0=mtl(kind?0xe2b959:0x487522),stem=mtl(shade&&i===2?0xf0e686:0x91b947),cot=mtl(shade&&i===2?0xb7b949:kind?0x73aa32:0x41934b)
  // 溶液上方的支撑网避免把种子穿入杯底。
  hoop(g,navy,0,.969,0,.797,.023)
  for(let z=-4;z<=4;z++)for(let j=0;j<2;j++)cy(g,steel,j?z*.169:0,.962,j?0:z*.169,.009,2*sqrt(.792**2-(z*.169)**2),j?'z':'x',.009,6)
  for(let j=0;j<8;j++){
   let angle=j*TAU/7+.46,d=j===7?0:.553,a=group(g,cos(angle)*d,1.039,sin(angle)*d);a.rotation.y=j*2.97
   let seed=ball(a,mat0,0,.009,0,.109,.085,kind?.213:.14)
   let body=group(a)
   let top=group(a)
   let h0=.037*(1+(j-3.5)*.041)
   tube(body,stem,[[0,0,0],[.052,.362,.021],[-.066,.757,.061],[.01,1,0]],.024,16)
   let roots=group(a)
   tube(roots,ivory,[[0,0,0],[-.068,-.237,.019],[.046,-.461,0],[.079,-.681,.071]],.018,15)
   for(let sp of [-1,1]){
    let p=group(top);p.rotation.y=sp>0?.17:3.36;p.rotation.x=kind?.29:1.01
    leaf27(p,cot,kind?.551:.332,kind?.047:.119,kind?.103:.096,false)
    ball(body,stem,sp*.076,.73,0,.069,.101,.061)
    rod(roots,ivory,[0,-.31,.024],[sp*.104,-.613,-.062],.009,.004)
   }
   act(t=>{
    let len=lengths[i][day(t)],e=clamp(len/14),d=clamp(len/30)
    body.scale.set(e,h0*len,e);top.position.y=h0*len;top.scale.setScalar(d);roots.scale.setScalar(e)
   })
  }
  let g0=group(o,x,.494,1.451),label=box(g0,navy,0,.024,0,1.559,.431,.198,.039)
  card(g0,0,.026,.102,1.451,.367,'pH '+(i+5),'#163a44','#fffcde',.805)
  let marker=box(g0,orange,0,-.188,.054,1.402,.068,.178,.021)
  act(t=>{marker.visible=idx()===i+5;label.material=marker.visible?orange:navy})
  select(g0,'pH '+(i+5),'点按比较这一组的各日平均芽长。',()=>idx.set(i+5))
  select(g,'培养杯 '+(i+1),'拖动观察五天的记录。',start)
 }
 if(shade){
  for(let s of [-1,1])cy(o,steel,s*.885,2.943,-.882,.039,5.112)
  let awning=box(o,graphite,0,5.418,0,2.12,.084,1.933,.046);panel(o,0,5.451,.915,'遮光',navy,1.281)
  select(awning,'遮光板','点按移走遮光板，恢复同样光照。',()=>setOption(0))
 }
 let ruler=group(o)
 box(ruler,ivory,0,2.068,0,.307,3.52,.076,.014)
 for(let i=0;i<=38;i++)box(ruler,navy,0,.394+.089*i,.041,i%5===0?.217:.106,.019,.012)
 act(t=>ruler.position.set(1.932*(idx()-7)+.79,.96,-.384))
 guided(ruler,'观察标尺',idx,'')
 tag(ruler,'选中组',2.699,0,0,44,-43)
 select(tray,'培养架','左右拖动，按日复核记录。',start)
 focus('芽和根',[0,2.39,0],.566,.078,.13)
 extra.near=()=>[(idx()-7)*1.932,1.59+.019*pick(p),0,.544,.17,.158]
 extra.diagram=t=>[reads(t),idx()-5,day(t),pick(t),lengths,shade]
 extra.rows=t=>[['日期','第 '+day(t)+' 天'],['选中','pH '+idx()],['平均芽长',pick(t)+' mm'],['光照',shade?'中组遮光':'相同']]
 extra.note=t=>shade?'模拟记录中遮光组伸长、叶色变浅。光照同时改变，不能只用 pH 解释。':'每组 8 粒，图示为按日记录的模拟均值。拖动标尺选组，不能把最长的一株当作平均值。'
}

function survey27(){
 const o=open27(10.24,7.58,.294,.033,.714),plot=turf27(o,0,0,0,8.21,5.718,1.231,0x78964c)
 let [A,B,PH,light,moist]=[[7,3,5,'弱','湿润'],[3,8,7,'强','较干'],[7,5,7,'中等','湿润']][v]
 let seedA=[[-1.89,-1.08],[-.63,.37],[1.524,-.328],[-1.728,.752],[.504,-.912],[-.296,-1.192],[2.06,1.19]]
 let seedB=[[-1.468,-.107],[.744,.835],[2.038,-1.31],[-1.042,1.169],[.135,-.152],[1.328,1.343],[-1.012,-1.276],[1.01,-.134]]
 if(v===0||v===2)tree27(plot,-3.497,-1.735,2.871)
 if(v===0)tree27(plot,3.433,-1.868,2.695)
 if(v===2)tree27(plot,3.49,-1.873,1.953,true)
 grasses27(plot,()=>{let x=8*(rand()-.5),z=5.592*(rand()-.5);if(abs(z)<2.139&&abs(x)<2.91)x=(x>0?1:-1)*(2.814+rand());return[x,z]},576,.286)
 let sq=group(plot)
 for(let i of [-1,1]){
 for(let j of [-1,1]){cy(sq,oak,2.436*i,.286,1.782*j,.068,.602);cy(sq,orange,i*2.436,.592,j*1.782,.077,.067)}
 cy(sq,milk,2.436*i,.295,0,.032,3.562,'z')
 cy(sq,milk,0,.295,1.782*i,.032,4.872,'x')
 }
 for(let i=0;i<5;i++)sprout27(plot,i<3?-3.16:3.21,.017,(i%3-1)*1.314,i%2,i*.889,.492)
 let count=(t,i)=>min(i?B:A,floor(.0001+(i?B:A)*clamp((t-(i?.484:.127))/(i?.327:.319))))
 for(let g of [0,1]){
  let pts=g?seedB:seedA
  for(let i=0;i<(g?B:A);i++){
   let [x,z]=pts[i],plant=sprout27(plot,x,.001,z,g,i*.617,.569+rand()*.232)
   select(plant,(g?'草本乙':'草本甲')+' · '+(i+1),'以根部在框内为准。点击换一块样地。')
   let ring0=hoop(plot,g?orange:teal,x,.065,z,g?.302:.319,.041)
   let flag=card(plot,x,.109,z+.299,.306,.303,i+1,g?'#aa530b':'#016252','#fff',.896)
   flag.rotation.x=-.682
   act(t=>ring0.visible=flag.visible=count(t,g)>i)
  }
 }
 let sign=sign27(plot,.002,-2.299,opt(),1.095,1.832,green)
 select(sign,'样地','切换样方位置。')
 runPart(sq,'样方框',.318,-2.447,.22,-63,-57)
 select(plot,'调查区','左右拖动，分别统计甲种、乙种。',start)
 focus('根部落点',[-1.11,.34,.11],.438,-.191,1.058)
 extra.diagram=t=>[seedA.slice(0,A),seedB.slice(0,B),count(t,0),count(t,1),PH]
 extra.rows=t=>[['阔叶甲',count(t,0)+' 株'],['细叶乙',count(t,1)+' 株'],['光照与水分',light+' · '+moist],['浸出液 pH',t>.822?'约 '+PH:'待核对']]
 extra.note=t=>t>.824?'本组为模拟样方。把林缘和坡脚留样比较，甲种数量相同时，土壤 pH 是否相同？':'按基部位置计数，圆环标出已记录植株。框外的同种植物不能计入。'
}
function slopes27(){
 let o=open27(12.47,8.242,.49,-.073,.401),ph=[v===1?7:5,v===2?6:8]
 for(let i of [0,1]){
  let x=5.662*(i-.5),b=turf27(o,x,0,0,5.361,4.727,1.555,i?0xc19653:0x839447,i?0x986f3a:0x943c24)
  let extra0=v===i+1
  let rock=mtl(i?0x8a755d:0x7a7d67)
  let boulders=seedMesh(b,32,rock,new T.DodecahedronGeometry(1,0),j=>[(rand()-.5)*5.18,-1.198+rand()*.207,2.306,.128+.27*rand(),.146+rand()*.142,.101,rand(),rand(),.544*rand()])
  boulders.b.castShadow=true
  let rows=group(b)
  for(let n=0;n<4;n++){
   let z=1.732-n*1.034,h=.151+.163*n
   let base=box(rows,mtl(i?0xa27846:0x885535),0,h/2,z,5.274,h,.986,.052)
   box(rows,mtl(i?0xacad42:0x589336),0,h,z,5.269,.079,.981,.029)
   if(!i){
    let g=group(b,0,h+.041,z)
    for(let j=0;j<6;j++){
     if(j===3||j===4&&n===0)continue
     let tx=-2.063+.788*j
     let tuft=group(g,tx,0,0)
     ball(tuft,mtl(0x386720),0,.232,0,.321,.321,.341)
     for(let d=0;d<7;d++)ball(tuft,mtl([0x526f27,0x589138,0x94ac3c][d%3]),.254*sin(2.41*d),.384+sin(d*i+d*.5)*.091,.241*cos(d*2.41),.236,.182,.229)
    }
   }else{
    let plants=seedMesh(rows,86,mtl(n%2?0xcba138:0xdbb74a),new T.ConeGeometry(.038,1,4),j=>{
    let X=rand()*4.951-2.476
    return [X,h+.291,rand()*.648+z-.324,.926,abs(X)<.414?.04:.34+.28*rand(),1,rand()*.21,0,-.231]})
    plants.b.castShadow=true
   }
  }
  if(!i)tree27(b,-2.181,-1.923,2.394)
  let hut=group(b,i?1.401:1.829,.719,-1.362)
  box(hut,milk,0,.432,0,1.284,.884,.921,.039)
  box(hut,navy,0,.292,.472,.336,.603,.043)
  for(let j of [-1,1]){
   box(hut,i?brick:navy,0,.996,j*.319,1.547,.087,.749,.024).rotation.x=j*.471
   box(hut,teal,j*.414,.511,.466,.234,.283,.034)
  }
  let meter=group(b,.161,0,.886)
  cy(meter,steel,0,.333,0,.037,1.647)
  box(meter,navy,0,1.574,0,1.454,1.017,.329,.092)
  let test=t=>ease(t,i?.487:.171,i?.782:.444)
  displayAt(meter,0,1.612,.173,1.333,.675,t=>t>(i?.778:.427)?'pH '+ph[i]:'…',i?'#fed586':'#b3ffea')
  // 标牌显示样品记录，编号与实验读数相连。
  panel(b,0,-.426,2.437,(i?'北方':'南方')+(extra0?' · 换样':' · 原样'),i?navy:teal,2.715)
  act(t=>{meter.position.y=1.088*(1-test(t))+.311;meter.visible=t>(i?.464:.104)})
  let cloud=group(b,0,3.087,-.395)
  for(let j=0;j<7;j++)ball(cloud,ivory,(j-3)*.327,.061+.232*sin(j*.64),cos(j)*.252,.584,.329+.06*cos(j),.374)
  let rainfall=seedMesh(cloud,i?12:69,glassMat(.635,0x56cbf3),ballG)
  act(t=>{
   rainfall.update(j=>[sin(j*5.48)*1.563,-.385-1.766*((j*.19+2.614*t)%1),cos(j*7)*1.698,.018,.079,.021,.101])
   rainfall.b.visible=t<.411
  })
  select(meter,'样点记录','同一测定方法的模拟读数。拖动回看记录。',start)
  select(cloud,'气候线索','降水只是可能影响土壤的因素之一。',start)
  select(b,i?'北方土样':'南方土样','点按切换当地的另一个测点。',()=>setOption(extra0?0:i+1))
  if(!i)tag(b,'南样点',.619,-.493,1.713,-87,21)
 }
 focus('土层与测点',[v===2?2.832:-2.832,.387,1.061],.496,.081,.263)
 extra.diagram=t=>[ph[0],ph[1],t>.427,t>.778]
 extra.rows=t=>[['南样',t>.427?'pH '+ph[0]:'未读'],['北样',t>.778?'pH '+ph[1]:'未读'],['记录',v===0?'原样对照':v===1?'南方换点':'北方换点']]
 extra.note=t=>t<.758?'取两地样品，按相同的浸提、测定方法对照。地貌和读数为示意。':'局部样点可以偏离区域的一般趋势。调查还须查母质、降水与人为活动。'
}
function change27(){
 let o=setScene(1,10.659,7.488,2.32,-.076,.3)
 let final=[6,5,8][v],start0=t=>ease(t,.119,.347),wait0=t=>ease(t,.354,.742),retest=t=>ease(t,.764,.949)
 let material=mat(0xb55b3c,.074,.76,{bumpMap:rough,bumpScale:.053})
 for(let i of [0,1]){
  let x=(i-.5)*4.478,b=group(o,x,0,0)
  cy(b,navy,0,.115,0,1.626,.194)
  contact(b,0,.015,0,4.266,4.076)
  lathe(b,material,0,.139,0,[[0,.011],[.967,.035],[1.103,.145],[1.447,1.725],[1.544,1.773],[1.558,2.113],[1.42,2.121],[1.394,1.921],[1.032,.172],[0,.148]])
  for(let [y,r]of [[.472,1.144],[1.947,1.559],[2.204,1.569]])hoop(b,y<1?brick:milk,0,y,0,r,.034)
  cy(b,soil,0,1.987,0,1.376,.135)
  bed(b,1.277,2.021,158,soil,.081)
  let plant=sprout27(b,-.465,2.148,.186,0,i*.15+.31,1.306)
  let g=group(b,.681,.179,-.451)
  cy(g,steel,0,3.074,0,.062,2.731)
  box(g,teal,0,4.436,0,1.603,.871,.381,.116)
  displayAt(g,0,4.437,.201,1.511,.674,t=>t<.36?'pH 5':retest(t)>.94?'pH '+(i?final:5):'待复测')
  act(t=>g.position.y=.179+.587*wait0(t)*(1-retest(t)))
  panel(b,0,1.129,1.346,i?'试验盆':'对照盆',i?teal:navy,1.876)
  select(g,'土样记录','标牌是浸出液记录，点击对照处理前后。',()=>seek(p>.813?.01:1))
  select(b,i?'试验盆':'对照盆','拖动看试验步骤，点击更换试验方案。')
  if(i){
   let scoop=group(b,.344,3.645,.796)
   let spoon=ball(scoop,steel,0,0,0,.392,.09,.264)
   box(scoop,steel,.86,.04,0,1.242,.061,.128,.033)
   box(scoop,oak,1.611,.036,0,.883,.101,.193,.048)
   let powder0=bed(scoop,.234,.107,v===2?50:15,snow,.072)
   let visible=t=>v===1?0:start0(t)
   falling(b,.352,3.627,.799,1.435,visible,snow,v===2?.585:.319)
   let dust=seedMesh(b,v===2?76:27,snow,new T.DodecahedronGeometry(1),j=>[.17+.741*sin(j*7.36)*sqrt(rand()),2.134,.58+.43*cos(j*4.147),.047])
   act(t=>{
    let am=start0(t)
    dust.b.visible=v!==1&&t>.164&&t<.432
    scoop.visible=v!==1&&t<.435
    scoop.rotation.z=am*1.098
    powder0.scale.setScalar(1-am)
   })
   select(scoop,'改良材料','只表示相对差别，未标定实际用量。',start)
  }
 }
 let badge=sign27(o,0,1.722,'目标 6～7',.622,1.945)
 runPart(badge,'目标范围',.681,0,0,0,-75)
 focus('试验盆',[2.194,2.53,0],.516,-.25,.488)
 extra.near=()=>p>.712?[2.273,3.39,-.102,.573,-.115,.314]:[2.208,2.61,0,.484,-.27,.483]
 extra.diagram=t=>[start0(t),wait0(t),retest(t),final]
 extra.rows=t=>[['起点','pH 5'],['对照盆',retest(t)>.94?'pH 5':'待复测'],['试验盆',retest(t)>.94?'pH '+final:'待复测'],['判断',retest(t)>.94?['达到目标','仍偏低','超过目标'][v]:'等复测']]
 extra.note=t=>t<.935?'课堂模拟。只改变试验盆的处理，等待后对两份土样用相同方法复测。':['本轮进入题设范围，仍要连续观察，不能据此推算真实用量。','未处理的两盆读数相同，为方案评价提供基线。','试验盆超过目标。pH 更高并不等于更适宜。'][v]
}
