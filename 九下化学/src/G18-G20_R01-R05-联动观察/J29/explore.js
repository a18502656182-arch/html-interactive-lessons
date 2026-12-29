// The rotor blade skin is lofted from twisted, cambered profiles.
// Its spanwise taper and separate webs stay visible when orbited.
function blade29(){
 const o=setScene(4,11.61,7.41,2.449,-.207,.414)
 const lift=t=>ease(t,.045,.488),split=t=>ease(t,.377,.925),fiber=v!==2,resin=v!==1
 plate(o,0,0,10.28,4.319,navy)
 const carrier=group(o,0,3.033,-.636)
 let point=(u,s,side,d=0)=>{
  let cr=.093+1.134*(1-.991*Math.pow(u,1.58))*(.661+.415*ease(u,0,.204)),zz=cr*s,th=(.42*(1-u)+.06)*Math.sqrt(max(0,1-s*s))*(1-.27*s)
  let y=side*(th+d)+.124*sin(pi*u)*cos(s*pi*.5),phi=.56*(1-u)-.184
  return [-3.288+7.774*u,y*cos(phi)-zz*sin(phi)+.258*u*u,zz*cos(phi)+y*sin(phi)+.203*u]
 }
 for(let s of [-1,1]){
  let shell=group(carrier)
  for(let [h,m] of [[.032,mat(0xfcf6e8,.13,.355,{side:T.DoubleSide})],[0,mat(0xca9044,.24,.47,{side:T.DoubleSide})]]){
   let geo0=new T.PlaneGeometry(1,1,56,26),attr=geo0.attributes.position
   for(let j=0;j<attr.count;j++)attr.setXYZ(j,...point((attr.getX(j)+.5),attr.getY(j)*2,s,h))
   geo0.computeVertexNormals()
   mesh(shell,geo0,m)
  }
  for(let edge of [-1,1]){
   tube(shell,s===1?teal:brass,range(57,j=>point(j/56,edge,s,.014)),.032,56)
  }
  for(let u of [0,.739,.806])tube(shell,u?red:brass,range(19,j=>point(u,j/9-1,s,.051)),u?.039:.043,38)
  act(t=>shell.position.y=s*lift(t)*.879)
  select(shell,s>0?'上蒙皮':'下蒙皮','左右拖动拉开蒙皮，点按播放或暂停。',start)
 }
 for(let z of [-.312,.265]){
  let g=new T.PlaneGeometry(1,1,48,1),a=g.attributes.position
  for(let j=0;j<a.count;j++)a.setXYZ(j,...point(a.getX(j)+.5,z,a.getY(j)*2))
  g.computeVertexNormals();mesh(carrier,g,mat(0x097c75,.21,.37,{side:T.DoubleSide}))
 }
 for(let u of [.108,.296,.499,.679])tube(carrier,brass,range(17,j=>point(u,j/8-1,1,-.011)),.032,28)
 cy(carrier,milk,-3.874,0,0,.649,1.158,'x',.682)
 for(let x of [-4.495,-4.269,-3.36])cy(carrier,x< -4.4?steel:teal,x,0,0,.706,.116,'x')
 for(let j=0;j<16;j++)cy(carrier,brass,-4.569,.548*cos(j*pi/8),.548*sin(j*pi/8),.046,.094,'x',.046,6)
 cy(carrier,navy,-4.565,0,0,.432,.023,'x')
 for(let x of [-3.922,3.419]){
  cy(o,steel,x,1.335,-.631,.113,2.154);cy(o,brass,x,.364,-.631,.44,.19)
  let h=x<0?2.39:2.159
  box(o,green,x,h-.09,-.631,.689,.182,1.507,.047)
 }
 tag(carrier,'增强层',.13,-1.77,.314,-58,-81)
 let q=group(o,.274,.601,1.146)
 let matrix=glassMat(.331,0x54d2cc);matrix.metalness=.065;matrix.roughness=.267
 for(let x of [-1,1])box(q,steel,x*2.204,-.197,0,.236,.217,1.391,.034)
 for(let j of [-1,1]){
   let m=box(q,matrix,0,.13,0,5.142,.127,1.357,.049)
   act(t=>{m.position.y=.285+j*(.174+.353*split(t));m.position.z=j*.13*split(t);m.visible=resin||t<.487;m.scale.x=resin?1:1-ease(t,.331,.487)})
 }
 for(let n=0;n<16;n++){
  let f=group(q,0,.288,(n-7.5)*.078)
  for(let k0=0;k0<3;k0++){
   let pts=range(16,j=>[(j-7.5)*.333,.034*cos(k0*TAU/3+j*.946),.034*sin(k0*TAU/3+j*.946)])
   tube(f,n%4?ivory:brass,pts,.022,25)
  }
  act(t=>{f.visible=fiber||t<.487;f.scale.x=fiber?1:1-ease(t,.331,.487);f.position.y=.288+.074*sin(n*1.31)*split(t);f.position.z=(n-7.5)*(.078+.025*split(t))})
 }
 let stand=group(q,-3.815,.065,.227)
 cy(stand,teal,0,.179,0,.474,1.418,'x');cy(stand,ivory,0,.179,0,.268,1.486,'x')
 for(let j=0;j<21;j++)ring(stand,j%5?paper:brass,(j-10)*.061,.18,0,.548,.044,'x')
 cy(stand,steel,0,.179,0,.12,1.641,'x')
 for(let i of [-1,1])box(stand,navy,i*.801,.009,0,.079,.638,.691,.04)
 let pot=group(q,3.694,-.327,0);vial(pot,0,0,0,.511,.989,'plain');fluid(pot,.447,.557,0x218777,.55)
 panel(o,0,.317,2.196,'蒙皮样片',teal,2.216)
 panel(o,-3.589,.317,2.196,'玻璃纤维',navy,1.887)
 panel(o,3.929,.317,2.196,'树脂',navy,1.399)
 select(q,'蒙皮样片','点按取走一种组分，拖动查看层次。')
 select(carrier,'风机叶片','拖动展开，点按播放或暂停。',start)
 focus('纤维与基体',[.28,.95,1.131],.541,-.395,.473)
 extra.diagram=t=>[lift(t),split(t),fiber||t<.487,resin||t<.487]
 extra.rows=t=>[['样片',t<.487?'未分离':opt()],['纤维',fiber||t<.487?'保留':'移走'],['树脂',resin||t<.487?'保留':'移走']]
 extra.note=t=>t<.437?'这是采用玻璃纤维增强树脂的示例叶片。上下蒙皮之间有支撑结构。':v===0?'前方放大一块蒙皮。纤维负责增强，树脂把纤维结合成整体。':v===1?'剩下玻璃纤维，缺少把它们结合到一起的树脂。':'只剩树脂，缺少纤维的增强作用。'
}

function thread29(){
 let o=setScene(2,10.031,6.842,2.366,-.157,.336)
 linen(o,0,.15,8.893,4.002,0x2d554e,.021)
 let wool=mat(0xc59756,.034,.835,{bumpMap:rough,bumpScale:.092}),silk=paint(0x5897cd),mats=[snow,wool,silk]
 const hot=t=>ease(t,.216,.36)*(1-ease(t,.592,.724)),burn=t=>ease(t,.303,.707),smelt=t=>ease(t,.214,.559)
 let tray=group(o,1.318,.013,.46)
 box(tray,navy,.043,2.186,-.861,2.522,3.87,.092,.091)
 for(let j of [-1,1])cy(tray,brass,.043+1.209*j,2.17,-.851,.042,3.855)
 plate(tray,0,0,4.795,2.831,navy)
 cy(tray,iron,1.528,2.254,-.616,.082,3.891)
 cy(tray,brass,1.528,.372,-.616,.297,.163)
 let clamp0=group(tray,1.528,3.778,-.616)
 cy(clamp0,teal,0,0,0,.163,.434)
 rod(clamp0,iron,[.16,0,-.049],[-1.511,.009,.714],.063)
 let holder=group(clamp0,-1.511,0,.714)
 for(let q of [-1,1]){
  box(holder,copper,.005,-.149,.101*q,.632,.331,.098,.034)
  cy(holder,brass,.006,-.15,q*.164,.091,.071,'z',.091,6)
 }
 let strand=group(holder,0,-.208,0)
 for(let j=0;j<24;j++){
   let a=TAU*j/24,r=.168*sqrt(.017+(j*7%24)/25)
   tube(strand,mats[v],range(14,i=>[r*sin(a+.921*i)+.025*cos(i+j),-i*.136-.053*sin(j),r*cos(a+.921*i)]),.036,19)
 }
 let drop=group(holder,0,-.208,0),melt=ball(drop,paint(0x30241d),0,0,0,.226,.263,.224)
 let ash=seedMesh(drop,74,v===0?mtl(0xaeaca4):coal,new T.DodecahedronGeometry(1,0)),pts=range(74,i=>[rand(),rand(),rand(),rand()])
 let furnace=group(tray,.018,.298,.113)
 lathe(furnace,milk,0,0,0,[[0,.014],[.674,.016],[.924,.229],[.981,.335],[.949,.368],[.89,.321],[.559,.131],[0,.128]])
 let f=group(furnace,0,.128,0)
 for(let j=0;j<7;j++){
  let pale=j%2,mat0=glow(pale?0x5186ff:0xff7809,.739)
  mat0.transparent=true;mat0.opacity=pale?.628:.868;mat0.depthWrite=false
  let flame=lathe(f,mat0,(j-3)*.102,.003,.113*cos(j*3),[[0,0],[.159,.104],[.174,.407],[.079,.801],[0,1.326]])
  act(t=>{flame.scale.y=(1.19-.16*Math.abs(j-3)+.075*sin(j+91*t))*(v===2?.85:1);flame.rotation.z=.095*sin(108*t-j)})
 }
 let src=put(f,new T.PointLight(0xff8c28,2.4,3.5),0,1.11,.14)
 let trayAsh=mtl(0x787578);ash.b.material=trayAsh;if(v===1)ash.b.material=coal
 act(t=>{
  let u=v===2?smelt(t):burn(t),h=hot(t)
  clamp0.position.y=3.774-.409*ease(t,.042,.265)+.419*ease(t,.622,.82)
  strand.scale.y=1-.512*u
  drop.position.y=-.208-1.77*strand.scale.y
  melt.visible=v===2&&u>.001;melt.scale.set(.232*u,.251*u,.218*u)
  ash.b.visible=v!==2&&u>.001
  if(ash.b.visible)ash.update(j=>{
   let [a,b,c,d]=pts[j],fall=v===0?ease(t,.487+.219*d,.679+.221*d):0
   let toPlate=-clamp0.position.y+.493+.071*c
   return [a*.376-.188+fall*(a-.5)*.661,lerp(-.108+b*.408,toPlate-drop.position.y,fall),.379*c-.184+fall*.436*(c-.5),u*(.036+.057*d),u*.054,u*.065,a,b,d]
  })
  f.scale.setScalar(h);src.intensity=h*2.3;f.visible=h>.015
 })
 for(let i=0;i<3;i++){
  let x=-3.451+1.517*i,a=group(o,x,.057,-1.116)
  let h=i===1?2.813:2.415
  cy(a,oak,0,h*.5,0,.212,h+.242)
  for(let y of [.103,h])cy(a,i===v?teal:navy,0,y,0,.696,.123)
  cy(a,mats[i],0,h*.5,0,.576,h-.079)
  for(let j=0;j<44;j++)hoop(a,mats[i],0,.184+(h-.346)*j/43,0,.576+.029*sin(j*.76),h*.0146)
  for(let j=0;j<8;j++)tube(a,mats[i],range(32,n=>[.627*sin(n*.529+j*1.432),.21+(h-.421)*n/31,.627*cos(n*.529+j*1.432)]),.014,42)
  let fabric=group(a,0,.329,1.878);fabric.rotation.x=.252
  for(let j=0;j<13;j++){
   let z=(j-6)*.094
   for(let q=0;q<2;q++)tube(fabric,mats[i],range(13,k0=>{let x0=(k0-6)*.094,y=.031*cos((k0+j+q)*pi);return q?[x0,y,z]:[z,y,x0]}),.041,24)
  }
  panel(a,0,.292,2.638,['棉','羊毛','涤纶'][i],i===v?teal:navy,1.281)
  select(a,['棉纤维','羊毛','涤纶'][i]+'样品','点按选取对应样品，拖动看受热变化。',()=>setOption(i))
 }
 panel(tray,0,.249,1.445,opt()+' · 纯样',teal,2.618)
 select(tray,'受热区','点按换样，拖动比较三组的变化和残留。')
 select(holder,'纤维夹','点按播放或暂停，拖动查看末端与接收皿。',start)
 focus('末端与残留',[1.343,1.754,.545],.448,-.089,.251)
 let odor=['似烧纸味','烧焦羽毛味','刺激性气味'][v],residue=['细软灰','黑色脆渣','硬珠'][v]
 extra.diagram=t=>[hot(t),v===2?smelt(t):burn(t),t>.703,residue]
 extra.rows=t=>[['样品',opt()],['遇热',t<.355?'待观察':v===2?'熔缩':'燃烧'],['气味记录',t>.413?odor:'—'],['残留物',t>.703?residue:'待观察']]
 extra.note=t=>t<.37?'三个纱筒用颜色区分，颜色不能用来鉴别成分。':t<.715?'气味来自资料记录。虚拟热源仅作示意。':v===0?'棉以纤维素为主，灰细软、易散。':v===1?'羊毛以蛋白质为主，留下的黑色残渣较脆。':'涤纶受热熔缩，留下硬珠。混纺还需其他证据。'
}


function pick29(){
 let o=setScene(1,10.632,7.091,2.172,.074,.372)
 plate(o,0,0,9.622,4.827,green)
 let pos=[-3.098,0,3.098],turn=group(o,0,.32,-1.062)
 cy(turn,iron,0,.274,0,1.168,.504)
 cy(turn,navy,0,.591,0,1.213,.211)
 hoop(turn,brass,0,.681,0,1.178,.029)
 for(let j=0;j<18;j++){let a=TAU*j/18;box(turn,ivory,1.119*cos(a),.708,1.119*sin(a),.118,.027,.015).rotation.y=-a}
 let body=group(o),lid=group(o),bag=group(o)
 let pet=glassMat(.315,0x8cdaf2),neck=glassMat(.369,0xc9fcff)
 let wall=lathe(body,pet,0,0,0,[[0,.104],[.38,.034],[.532,.036],[.688,.144],[.702,.432],[.656,.558],[.674,.716],[.691,1.679],[.634,1.794],[.689,1.853],[.688,2.041],[.511,2.298],[.268,2.453],[.261,2.742],[.229,2.742],[.226,2.616]])
 wall.renderOrder=7
 for(let y of [.213,.344,.464,.578,1.946,2.014,2.55,2.646])hoop(body,neck,0,y,0,y>2.3?.272:.682,.039).renderOrder=8
 curved(body,.704,1.193,.979,4.323,(c,w,h)=>{
  c.fillStyle='#e5efef';c.fillRect(0,0,w,h)
  c.fillStyle='#066970';c.fillRect(0,0,w,h*.226);c.fillRect(0,h*.89,w,h*.11)
  c.textAlign='center';c.font='bold 53px Arial';c.fillText('01  PET',w/2,h*.585)
  c.font='bold 36px Microsoft YaHei';c.fillText('瓶 身',w/2,h*.817)
 })
 cy(lid,orange,0,.164,0,.328,.335)
 for(let j=0;j<26;j++)cy(lid,orange,.324*cos(j*TAU/26),.173,.324*sin(j*TAU/26),.019,.266)
 hoop(lid,brass,0,.046,0,.331,.026)
 card(lid,0,.335,0,.492,.246,'05','#ea7b15','#fffce1',.899).rotation.x=-pi/2
 let foil=mat(0x96cdc1,.22,.322,{side:T.DoubleSide,bumpMap:rough,bumpScale:.031,transparent:true,opacity:.793})
 for(let n of [-1,1]){
  let g=new T.PlaneGeometry(1.597,1.962,33,21),p0=g.attributes.position
  for(let j=0;j<p0.count;j++){let x=p0.getX(j),y=p0.getY(j);p0.setZ(j,n*.128*cos(x*pi*.611)*cos(y*pi*.48)+.036*sin(22*x+1.8*y))}
  g.computeVertexNormals();mesh(bag,g,foil,0,1.042,0)
  tube(bag,teal,[[-.422,2,0],[-.339,2.374,.073*n],[0,2.481,.087*n],[.344,2.379,.066*n],[.412,2,0]],.047)
 }
 card(bag,0,1.046,.184,1.092,.522,'04  PE-LD','#f7f4dc','#136058',.636)
 body.visible=lid.visible=v!==2;bag.visible=v===2
 for(let i=0;i<3;i++){
  let a=group(o,pos[i],.285,1.013),m=[teal,navy,blue][i]
  box(a,m,0,.073,0,2.741,.146,2.126,.048)
  for(let f of [-1,1]){
   box(a,m,f*1.298,.488,0,.111,.949,2.078,.044)
   box(a,m,0,.485,f*.996,2.622,.927,.105,.053)
   box(a,brass,0,.954,f*.996,2.666,.049,.149,.022)
   for(let j=0;j<13;j++)box(a,steel,(j-6)*.19,.765,f*1.057,.092,.172,.028,.015)
  }
  panel(a,0,.373,1.112,['01 · PET','另行分选','05 · PP'][i],m,2.196)
  select(a,['PET 箱','待分箱','PP 箱'][i],'点按更换样品和分流方案，拖动回看分拣。')
 }
 let sep=t=>v===0?ease(t,.156,.395):0,route=t=>ease(t,.394,.776),fall=t=>ease(t,.772,.968)
 act(t=>{
  let branch=route(t),down=fall(t),gap=sep(t)
  let x=v===0?-3.098*branch:0,y=1.017+.597*ease(t,.303,.48)-1.168*down,z=-1.062+2.075*branch
  body.position.set(x,y,z);bag.position.copy(body.position)
  lid.position.set(-x,y+(2.562+.714*gap)*(1-(v===0?down:0)),z)
  lid.rotation.y=TAU*gap*1.74;lid.rotation.z=v===0?-.351*sin(pi*branch):0
  let a=-.922*(1-ease(t,0,.166))
  body.rotation.y=bag.rotation.y=turn.rotation.y=a
 })
 select(turn,'分拣转盘','拖转盘回看拆分，点按播放或暂停。',start)
 select(body,'瓶身','点按更换分法，拖动查看瓶身去向。')
 select(lid,'瓶盖','聚丙烯瓶盖。点按比较整瓶投入。')
 select(bag,'薄膜','点按重新选取瓶子。')
 tag(turn,'分拣台',.739,.619,0,69,-53)
 focus('材料代码',[0,2.396,-1.063],.411,-.12,.136)
 extra.near=()=>[body.position.x||0,body.position.y+1.42,body.position.z,.453,.065,.209]
 extra.diagram=t=>[sep(t),route(t),fall(t)]
 extra.rows=t=>[['样品',v===2?'04 薄膜':'01 身 · 05 盖'],['拆分',v===2?'单一材料':v===1?'未拆':sep(t)>.94?'已分开':'待拆'],['去向',fall(t)<.978?'分拣中':v===0?'入两种料箱':'另行分选']]
 extra.note=t=>t<.416?'先看标志。本线只收 PET 和 PP 两种已分开的净料。':v===0?'瓶身进 01 箱，瓶盖进 05 箱。判断依赖当前物件的编码。':v===1?'瓶身、瓶盖还没有拆开。整件转到待分箱。':'04 属于低密度聚乙烯。本线未接收，不等于它不能再利用。'
}

function plant29(){
 let o=setScene(4,12.126,7.55,2.121,-.198,.303)
 const intake=[80,80,100][v],waste=[12,24,15][v],grain=intake-waste
 let in0=t=>ease(t,0,.282),sort=t=>ease(t,.278,.568),out=t=>ease(t,.568,.912)
 let count=t=>[round(in0(t)*intake),round(sort(t)*waste),round(out(t)*grain)]
 plate(o,0,0,11.051,4.194,navy)
 let belt0=belt(o,-2.823,1.237,.036,4.77,1.711,green)
 let hopper=group(o,-4.224,1.269,-.081)
 for(let f of [-1,1]){
  cy(hopper,steel,.788*f,.634,-.733,.059,3.214)
  box(hopper,orange,.789*f,1.148,.644,.088,1.408,.151,.021)
  box(hopper,steel,f*.678,1.377,-.06,.086,1.631,1.532).rotation.z=-.387*f
  box(hopper,f>0?glassMat(.194):teal,0,1.377,f*.717-.032,1.816,1.5,.096)
  box(hopper,orange,0,2.128,f*.717-.032,1.863,.095,.125)
 }
 let chips=new T.DodecahedronGeometry(1,0),seed=range(155,i=>[rand(),rand(),rand(),rand()])
 let bin=seedMesh(hopper,155,aqua,chips)
 act(t=>bin.update(j=>{let [a,b,c,d]=seed[j],u=1-in0(t);return [(a-.5)*(1.05+.52*b*u),.685+1.061*b*u,(c-.5)*1.149,.147*(.34+.66*d)*u,.082*u,.139*u,a,b,d]}))
 let crusher=group(o,-.603,.269,.043)
 box(crusher,teal,0,1.298,-.719,2.276,2.588,.52,.107)
 for(let x of [-.56,.56]){
  let wheel=group(crusher,x,1.701,.064)
  cy(wheel,iron,0,0,0,.423,1.461,'z')
  for(let j=0;j<12;j++){let part=group(wheel);part.rotation.z=TAU*j/12;box(part,steel,0,.424,0,.156,.155,1.468,.02)}
  disk(wheel,0,0,.771,.333)
  act(t=>wheel.rotation.z=Math.sign(x)*sort(t)*TAU*1.725)
 }
 box(crusher,glassMat(.136),0,1.698,.936,2.369,1.475,.094)
 for(let x of [-1.109,1.109])box(crusher,orange,x,1.293,.901,.168,2.564,.239,.03)
 box(crusher,orange,0,2.539,.888,2.411,.146,.244,.034)
 let board=group(o,2.887,.283,-.697)
 box(board,teal,0,1.067,0,4.378,2.103,1.351,.13)
 for(let j=0;j<12;j++)box(board,iron,.369+j*.117,.607,.679,.052,.666,.068)
 box(board,blue,-.193,1.535,.802,2.497,.593,.664,.093)
 let barrel=group(board,-.436,1.521,1.089)
 cy(barrel,steel,0,0,0,.55,3.18,'x')
 for(let j=0;j<9;j++)ring(barrel,j%2?brass:iron,-1.47+j*.353,0,0,.567,.051,'x')
 cy(barrel,orange,1.683,0,0,.493,.293,'x',.234)
 pipe(barrel,chrome,[[1.79,0,0],[2.168,0,0],[2.168,-.298,.149]],.16)
 lathe(board,blue,-1.173,1.984,.061,[[.392,0],[.877,.917],[.802,.917],[.343,.017]])
 hoop(board,chrome,-1.173,2.907,.061,.889,.046)
 let bad=group(o,-.646,.292,1.334),good=group(o,4.512,.293,.983)
 for(let [a,m] of [[bad,orange],[good,teal]]){
  cy(a,m,0,.291,0,.522,.563,'y',.694);hoop(a,brass,0,.571,0,.684,.053)
  let parts=seedMesh(a,111,m===orange?graphite:aqua,chips)
  act(t=>parts.update(j=>{
   let [dx,r,q,u]=seed[j],T0=(m===orange?sort(t)*waste/24:out(t)*grain/85)
   return [.557*sqrt(r)*cos(31*dx),.587+.323*T0*u*(1-r),.557*sqrt(r)*sin(31*dx),.095*T0,.082*T0,.079*T0,q,u,r]
  }))
 }
 let cable=group(o)
 pipe(cable,steel,[[-.714,2.748,-.69],[-.714,3.742,-.69],[1.714,3.742,-.69],[1.714,3.312,-.69]],.142)
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)cy(cable,brass,[-.714,1.714][j],3.483-i*.173,-.69,.177,.081)
 let transfer=(pts,clock,m,n,w)=>{
  let c=new T.CatmullRomCurve3(pts.map(v0=>V(...v0))),set=seedMesh(o,n,m,chips)
  act(t=>{let a=clock(t);set.b.visible=a>.002&&a<.999;if(set.b.visible)set.update(j=>{
   let [b,r,q,h]=seed[j],u=(b+a*1.717)%1,x=c.getPoint(u),s=w*(.588+.412*h)*min(1,a*17,(1-a)*17)
   return [x.x+s*(q-.55),x.y+s*r,x.z+w*(h-.5)*2.452,s,.62*s,s*.924,u*h*TAU,q,r]
  })})
 }
 transfer([[-4.181,1.945,.002],[-4.112,1.464,.036],[-2.881,1.377,.03],[-1.534,1.422,.016],[-.593,1.947,.028]],t=>ease(t,.021,.463),aqua,43,.142)
 transfer([[-4.235,1.959,.002],[-3.911,1.346,.025],[-2.821,1.34,.084],[-1.635,1.412,.005]],t=>ease(t,.021,.43),orange,v===1?19:9,.121)
 transfer([[-.641,1.587,.889],[-.641,1.257,1.274],[-.641,.886,1.361]],sort,graphite,v===1?21:12,.086)
 transfer([[4.609,1.478,.584],[4.566,1.227,.706],[4.526,.924,.854]],out,aqua,20,.071)
 panel(o,-3.163,.934,.919,'收集 · 进料',teal,2.592)
 panel(o,-.63,.519,1.988,'分出物',navy,1.776)
 panel(o,4.45,.535,1.661,'再生料',teal,1.699)
 displayAt(o,-.615,2.788,1.118,2.08,.517,t=>count(t)[1]+' kg')
 displayAt(o,3.1,2.739,.247,1.856,.608,t=>count(t)[2]+' kg','#a3ffe3')
 rail(o,1.723,.284,-1.754,6.892,9)
 select(hopper,'收集斗','点按更换来料，拖动看排料。')
 select(belt0,'传送带','拖动追踪本批物料，点按播放或暂停。',start)
 select(crusher,'分选和破碎','点按比较不同的混杂程度，拖动看分出的物料。')
 select(board,'造粒机','点按改变收集情况，拖动核对造粒数量。')
 select(good,'再生料桶','点按查看终点记录。',()=>seek(1))
 focus('造粒与接料',[3.758,1.478,.838],.388,.232,.288)
 extra.diagram=t=>[...count(t),intake,waste,grain]
 extra.rows=t=>[['进入本线',count(t)[0]+' kg'],['未收集',100-intake+' kg'],['分出物',count(t)[1]+' kg'],['再生料',count(t)[2]+' kg']]
 extra.note=t=>t<.287?'起始废弃物 100 kg。先区分尚未入线的部分和最终未收集的部分。':t<.59?'除去不适合本线的物料。分出物还可另行处理。':t<.915?'分选后的合适净料再加工。读数按干物质质量计算。':(100-intake)+' + '+waste+' + '+grain+' = 100 kg。未收集、分出物与再生料分开核算，均为教学设定。'
}

