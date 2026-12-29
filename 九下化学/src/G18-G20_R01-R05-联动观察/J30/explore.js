
function rocket30(){
 let o=hangar30(10.873,9.137,3.93,.102,.148)
 let mount=group(o,-2.251,0,0),craft=group(mount,0,.393,0),body=group(craft)
 plate(mount,0,0,4.84,4.057,navy)
 cy(mount,iron,0,.338,0,1.912,.138);hoop(mount,chrome,0,.401,0,1.67,.046)
 for(let j=0;j<30;j++){let z=group(mount);z.rotation.y=j*pi/15;box(z,al,0,.431,1.794,.035,.02,j%5?.082:.194)}
 const dark=mat(0x304f71,.24,.486),f=ease
 cy(body,ivory,0,3.132,0,.586,5.713)
 cy(body,al,0,6.053,0,.591,.245,'y',.66)
 cy(body,milk,0,6.476,0,.664,.654)
 lathe(body,ivory,0,0,0,[[.665,6.746],[.656,6.95],[.599,7.192],[.486,7.389],[.331,7.552],[.186,7.678],[.031,7.739],[0,7.743]])
 for(let h of [.34,.679,2.975,3.011,4.281,5.93])cy(body,h===4.281?blue:al,0,h,0,.591,h===4.281?.269:.058)
 cy(body,blue,0,6.187,0,.675,.117)
 for(let i=0;i<6;i++){let a=group(body);a.rotation.y=.991+i*pi/3;box(a,al,0,4.267,.572,.039,3.18,.051,.01)}
 for(let i=0;i<4;i++)label(body,'中国航天'[i],0,5.76-i*.308,.601,.307,.307,'#153e79')
 emblem30(body,.04,6.587,.672,.456,'中国')
 for(let i=0;i<2;i++)cy(body,iron,(i?1:-1)*.291,.168,0,.243,.302,'y',.116)
 let boosts=group(craft)
 for(let j=0;j<4;j++){
   let q=group(boosts);q.rotation.y=j*pi/2+.702
   let g=group(q,0,0,.973)
   cy(g,milk,0,1.838,0,.356,3.164)
   cy(g,ivory,0,3.841,0,.357,.878,'y',.019)
   for(let h of [.293,.407,2.804,3.288,3.419])cy(g,h===.407||h===3.288?blue:steel,0,h,0,.364,h===.407?.114:.05)
   cy(g,iron,0,.148,0,.29,.298,'y',.144)
   for(let s of [-1,1]){box(g,al,s*.29,1.714,.19,.039,2.456,.054);rod(g,iron,[s*.124,2.074,-.214],[s*.124,2.228,-.587],.052)}
   card(g,0,2.48,.363,.486,.302,'CZ–5','#134680','#fff',.61)
 }
 let table=group(o,2.289,0,.099)
 plate(table,0,0,4.185,3.478,teal)
 panel(mount,0,.331,2.033,'长征五号 · 结构示意',navy,3.126)
 panel(table,0,.311,1.783,v===2?'太阳电池样件':'能量转化示意',teal,2.686)
 let board=group(table,0,1.621,.132);board.rotation.x=-.22
 box(board,dark,0,1.383,0,3.922,3.524,.19,.136)
 for(let s of [-1,1]){cy(table,steel,s*1.469,1.045,-.427,.104,1.625);cy(table,iron,s*1.469,.311,-.427,.224,.068)}
 let phase=t=>ease(t,.137,.902),ener=t=>ease(t,.449,.764)
 if(v<2){
  for(let s of [-1,1]){
    let model=group(board,s*.869,1.855,.131)
    box(model,s>0?blue:teal,0,0,0,1.455,1.184,.062,.044)
    card(model,0,.152,.072,1.352,.502,s>0?'液氧':(v?'煤油':'液氢'),s>0?'#244677':'#056454','#fffbef',.81)
    card(model,0,-.284,.069,1.359,.298,s>0?'氧化剂':'燃料',s>0?'#244677':'#056454','#cffafc',.722)
    let pipe0=[[0,-.59,.058],[0,-.876,.058],[-s*.869,-.88,.058],[-s*.869,-1.15,.058]]
    pipe(model,al,pipe0,.037)
    let ball0=ball(model,glow(0xffb328),0,0,0,.086),path=new T.CatmullRomCurve3(pipe0.map(a=>V(...a)))
    act(t=>{let u=ease(t,.126,.461);ball0.position.copy(path.getPoint(u));ball0.visible=t>.126&&t<.461})
  }
  card(board,0,2.827,.148,3.319,.439,v?'助推器 · 完全燃烧':'芯级 · 氢燃烧','#1b374d','#e9f7fb',.732)
  let info=card(board,0,.314,.139,3.36,.649,v?'CO₂ ＋ H₂O':'H₂O','#85421d','#ffe2aa',.746)
  let before=card(board,0,.314,.139,3.36,.649,'生成物 ？','#253956','#ffe2aa',.706)
  act(t=>{info.visible=t>=.508;before.visible=t<.508})
 }else{
   let face=panel30(board,0,1.771,.139,3.268,2.276,pv30())
   card(board,0,.155,.128,3.384,.581,'光能 → 电能','#036864','#fff4bf',.734)
   act(t=>face.rotation.y=1.22*(1-ease(t,.078,.861)))
 }
 let ring0=hoop(craft,glow(0xf79516,.7),0,0,0,v?1.493:.699,.04)
 ring0.visible=v!==2
 act(t=>{ring0.position.y=v?.876+2.175*phase(t):4.41+1.359*phase(t);craft.rotation.y=.197-.439*phase(t)})
 select(body,'芯级','点按看氢氧的角色。拖动回放。',()=>setOption(0))
 select(boosts,'助推器','点按看煤油与液氧。拖动回放。',()=>setOption(1))
 select(board,'能源台','拖动看变化，点按切换能源。')
 tag(body,'芯级',5.391,0,.494,-91,-43,()=>setOption(0));tag(boosts,'助推器',1.776,.687,.703,86,45,()=>setOption(1))
 focus(v===2?'太阳电池表面':'助推器识别',v===2?[2.289,3.174,.19]:[-2.251,2.777,.487],.431,-.284,.233)
 extra.diagram=t=>[phase(t),v,t>=.508,ener(t)]
 extra.rows=t=>[['对象',['芯级','助推器','太阳翼'][v]],['输入',['液氢','煤油','太阳光'][v]],['氧化剂',v===2?'不涉及':'液氧'],['结果',t<.508?'待观察':['生成水','CO₂ 和水','获得电能'][v]]]
 extra.note=t=>v===0?'2H₂ + O₂ → 2H₂O（点燃）。点选原子，回拖看它原来在哪个分子里。':v===1?'煤油是含碳、氢的混合物，完全燃烧会生成二氧化碳和水。与氢相比，还要考虑储存等条件。':'太阳翼依靠光伏效应。供电与运载火箭的化学推进是不同任务。样件只作跨任务比较。'
 if(!v)extra.micro=t=>{
   let u=ease(t,.297,.631),q=ease(t,.119,.414)*(1-ease(t,.49,.812))
   const init=[[-.478,1.032],[.478,1.032],[-2.73,-.25],[-2.124,-.786],[2.124,-.786],[2.73,-.25]]
   const end=[[-1.973,.273],[1.973,.273],[-2.756,-.377],[-1.19,-.377],[1.19,-.377],[2.756,-.377]]
   let atoms=init.map(([x,y],i)=>[i<2?'O':'H',lerp(x,end[i][0],u)*(1-.273*q),lerp(y,end[i][1],u),i<2?.28*q:-.08*q,1.404])
   let particles=[0,5,1,2,3,4].map(i=>atoms[i])
   let links=t<.433?[[0,2],[3,4],[5,1]]:t<.508?[]:[[0,3],[0,4],[2,5],[2,1]]
   return {title:'原子重组',wet:false,keys:['O','H'],particles,links,text:t<.433?'两个氢分子和一个氧分子。':t<.508?'原子重新组合，种类和数目不变。':'两个水分子。示意线只标明分子内的组合。'}
 }
}
function moon30(o){
 let texture=inkTex(768,768,(c,w,h)=>{
  c.fillStyle='#9e9a92';c.fillRect(0,0,w,h)
  for(let i=0;i<27000;i++){
   let x=rand()*w,y=rand()*h,s=rand()**5*5+.1
   c.fillStyle=i%2?'#48413d74':'#efede878';c.fillRect(x,y,s,s)
  }
  for(let j=0;j<91;j++){
   let x=w*rand(),y=h*rand(),d=rand()**2*17+2
   let g=c.createRadialGradient(x,y,.13,x,y,d)
   g.addColorStop(0,'#4e464159');g.addColorStop(.72,'#4e47414e');g.addColorStop(.81,'#ddd4c994');g.addColorStop(1,'#c7a89300')
   c.fillStyle=g;c.fillRect(x-d,y-d,2*d,2*d)
  }
 })
 texture.repeat.set(7,7)
 let sand=mat(0xcfcac5,.017,.96,{map:texture,bumpMap:texture,bumpScale:.169})
 let top=mesh(o,new T.PlaneGeometry(114,114),sand,0,0,0);top.castShadow=false;top.rotation.x=-pi/2
 for(let j=0;j<2;j++){
   let g=new T.PlaneGeometry(1,1,169,7),pos=g.attributes.position
   for(let i=0;i<pos.count;i++){
    let a=i%170/169*TAU,t=floor(i/170)/7,r=13+j*9+t*(7+sin(a*10)*2)
    let h=1.793+j*1.42+sin(a*5+j)*.82+cos(11*a)*.56+sin(23*a)*.347+rand()*.39
    pos.setXYZ(i,sin(a)*r,-.19+t*h,cos(a)*r)
   }
   g.computeVertexNormals();mesh(o,g,mat(j?0x807e83:0x998e87,.034,.917,{side:T.DoubleSide,bumpMap:texture,map:texture,bumpScale:.131})).castShadow=false
 }
 let rock=mat(0x8c847b,.031,.89,{bumpMap:rough,bumpScale:.091})
 seedMesh(o,380,rock,new T.IcosahedronGeometry(1,0),i=>{
  let a=rand()*TAU,r=3.799+rand()*12.03,d=rand()**4*.356+.029
  return [r*sin(a),.024,r*cos(a),d*1.43,d*.601,d,rand(),rand(),rand()]
 })
}
function rover30(){
 let o=orbit30(10.347,6.777,2.099,.758,.212,true),g=group(o,0,0,0),foil=quilt30()
 moon30(o)
 let lit0=t=>ease(t,.025,.394)*(v===0?1:v===1?.336:0),wing=t=>v?0:ease(t,.39,.705),mast=t=>v?0:ease(t,.71,.966)
 let chassis=group(g)
 box(chassis,navy,0,1.047,0,2.554,.574,2.62,.103)
 box(chassis,foil,0,1.611,0,2.637,.871,2.72,.074)
 box(chassis,ivory,0,2.044,0,2.702,.086,2.802,.044)
 for(let s of [-1,1]){
  box(chassis,steel,s*.979,1.45,1.373,.096,1.02,.114)
  cy(chassis,chrome,s*1.023,1.26,1.484,.173,.112,'z');cy(chassis,black,s*1.023,1.26,1.558,.119,.049,'z')
  for(let j=0;j<3;j++){
    let z=(j-1)*1.387,side=group(g,1.677*s,.513,z)
    cy(side,iron,0,0,0,.492,.446,'x');cy(side,al,0,0,0,.417,.454,'x')
    cy(side,graphite,.241*s,0,0,.314,.043,'x')
    cy(side,brass,.279*s,0,0,.124,.111,'x')
    for(let n=0;n<20;n++){
     let a=n*pi/10
     box(side,steel,0,.496*sin(a),.496*cos(a),.498,.055,.039).rotation.x=-a
     if(n%2===0)rod(side,al,[.274*s,.112*sin(a),.112*cos(a)],[.274*s,.338*sin(a),.338*cos(a)],.025)
    }
    rod(g,steel,[1.209*s,1.06,z*.698],[1.671*s,.513,z],.092)
    rod(g,ivory,[1.513*s,1.404,z*.338],[1.687*s,.513,z],.057)
    cy(g,iron,1.402*s,1.373,z*.338,.133,.345,'x')
    contact(g,1.676*s,.011,z,1.15,1.42)
  }
  rod(g,al,[1.479*s,1.21,1.063],[1.489*s,1.21,-1.049],.071)
 }
 box(chassis,milk,0,1.591,1.361,1.578,.503,.08,.062)
 emblem30(chassis,0,1.587,1.416,.727,'玉兔二号')
 let eye=group(chassis,0,2.198,.625)
 cy(eye,al,0,1.11,0,.115,2.168)
 for(let h of [.034,.602,1.716,2.106])cy(eye,iron,0,h,0,.164,.141)
 box(eye,foil,0,2.373,0,1.152,.616,.466,.096)
 for(let s of [-1,1]){cy(eye,steel,.348*s,2.37,.306,.21,.277,'z');cy(eye,black,.348*s,2.37,.468,.166,.104,'z');cy(eye,blue,.348*s,2.37,.532,.096,.037,'z');ring(eye,chrome,.348*s,2.37,.538,.124,.016)}
 let gps=group(eye,.39,1.448,0)
 rod(gps,chrome,[-.389,0,0],[.231,0,-.096],.065)
 let dish=lathe(gps,ivory,.279,0,0,[[.01,0],[.204,.05],[.344,.114],[.389,.183],[.367,.206],[.306,.139],[.192,.073],[0,.044]])
 dish.rotation.z=-.838
 let cell=pv30(),a=group(chassis,1.357,2.159,0),b=group(chassis,-1.357,2.159,0)
 for(let [s,q] of [[1,a],[-1,b]]){
   let f=panel30(q,s*1.123,0,0,2.226,2.581,cell);f.rotation.x=-pi/2
   cy(q,brass,0,0,0,.069,2.59,'z')
   for(let y of [-1.07,1.07])cy(q,steel,0,0,y,.108,.293,'z')
 }
 a.rotation.z=.269
 act(t=>{
   let l=lit0(t)
   b.rotation.z=-2.86+2.719*wing(t);eye.rotation.x=-1.31*(1-mast(t))
   key.intensity=.068+3.12*l;key.position.set(8,1.2+7*l,2)
   scene.environmentIntensity=.062+.767*l
   cell.emissiveIntensity=.098+.36*l
 })
 runPart(chassis,'巡视器',1.642,0,1.405,-75,73)
 select(a,'固定翼','点按切换受光条件，拖动观察唤醒。');select(b,'活动翼','点按切换受光，拖动看展翼。')
 tag(a,'固定翼',0,.942,0,69,-77,()=>setOption((v+1)%3))
 focus('相机与桅杆',[0,3.076,.467],.466,.84,.37)
 extra.near=()=>[0,2.219+1.512*max(0,cos(eye.rotation.x)),.615+1.46*sin(eye.rotation.x),.413,.775,.333]
 extra.diagram=t=>[lit0(t),wing(t),mast(t),!v&&t>=.386]
 extra.rows=t=>[['对象','玉兔二号'],['固定翼',lit0(t)<.028?'缺光':v===1?'弱光':lit0(t)>.963?'受光充分':'开始受光'],['活动翼',wing(t)>=.998?'展开':wing(t)>.01?'展开中':'收拢'],['桅杆',mast(t)>.995?'已立起':mast(t)>.01?'升起中':'未升起']]
 extra.note=t=>v===0?'光照恢复后，固定侧太阳翼先供电。达到唤醒条件后，活动侧太阳翼和桅杆依次展开。':'本设定下受光不足，未达到唤醒条件。月夜温度采集器用过同位素温差电池，那是着陆器上的设备。'
}

function future30(){
 const o=orbit30(11.394,7.249,1.926,-.207,.376,v!==0),u=t=>ease(t,.027,.858),soilBrick=mat(0x9d7657,.111,.859,{bumpMap:rough,bumpScale:.172,roughnessMap:rough})
 if(v===0){
  let truss=group(o,0,.821,0);truss.rotation.z=.136
  cy(truss,quilt30(0xc7bed3),0,-.486,0,1.279,9.016,'x')
  for(let j=0;j<11;j++){let x=(j-5)*.898;ring(truss,al,x,-.486,0,1.306,.049,'x');box(truss,navy,x,.715,.176,.145,.335,1.267)}
  for(let z of [-1.044,1.044]){box(truss,chrome,0,1.169,z,9.36,.148,.164);for(let x of [-2.737,2.737])rod(truss,al,[x,.22,z*.946],[x,1.164,z],.131)}
  for(let s of [-1,1]){
    let hand=panel30(truss,s*4.82,-.21,-1.776,1.594,4.348,pv30());hand.rotation.y=-.33;hand.rotation.z=-.133
    rod(truss,brass,[s*4.133,-.186,0],[s*4.819,-.219,-1.776],.156)
  }
  let tray=group(truss,0,1.289,.145)
  box(tray,navy,0,.143,0,5.96,.317,3.382,.103)
  box(tray,al,0,.348,0,5.899,.155,3.286,.066)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    let a=group(tray,(i-1)*1.836,.457,(j-.5)*1.521)
    box(a,iron,0,0,0,1.741,.125,1.379,.089);box(a,graphite,0,.066,0,1.574,.189,1.274,.038)
    for(let s of [-1,1])for(let t of [-1,1])screw(a,s*.698,.152,t*.509,.046)
    let tile=group(a)
    box(tile,soilBrick,0,0,0,1.263,.351,.906,.056);box(tile,soilBrick,0,.197,0,.637,.127,.635,.022)
    for(let s of [-1,1])box(a,steel,.623*s,.152,0,.079,.284,.518)
    act(t=>tile.position.y=.344+1.448*(1-ease(t,.026+i*.081+j*.193,.46+i*.078+j*.231)))
  }
  panel(tray,0,.153,1.731,'模拟月壤砖 · 暴露实验',teal,4.655)
  select(truss,'试验平台','点按切到月面设想，拖动看样块入位。')
  runPart(tray,'模拟月壤砖',.64,.758,.373,89,-118)
  tag(truss,'空间站舱外',-.237,-2.46,1.193,-59,79,()=>setOption(1))
  focus('试样与夹具',[.531,3.112,.693],.464,.195,.608)
 }else{
   moon30(o)
   let site=group(o,-.924,0,.27),roof=group(site,0,0,0)
   if(v===2){scene.environmentIntensity=.342;key.intensity=.347;key.position.set(4,4,3)}
   cy(site,ivory,0,.393,0,1.641,3.957,'z');cy(site,navy,0,.422,2.006,1.512,.109,'z')
   cy(site,steel,0,.431,2.117,1.278,.154,'z');port30(site,0,.774,2.197,.576)
   for(let a=0;a<4;a++)box(site,al,0,.124+.123*a,3.005-.18*a,1.186,.152,.567,.026)
   for(let s of [-1,1]){
    box(site,graphite,1.664*s,.29,0,.854,.451,4.067,.074)
    let m=glow(v===2?0xffb23a:0x32d5bf,1.52)
    box(site,m,.901*s,.74,2.249,.091,.416,.088,.017)
    box(site,iron,s*1.907,.741,0,.338,.537,3.873,.025)
   }
   let blocks=[]
   for(let i=0;i<6;i++)for(let j=0;j<13;j++){
     let a=pi*(j+.5)/13
     let tile=box(roof,soilBrick,1.891*cos(a),.552+1.891*sin(a),(i-2.5)*.687,.425,.421,.652,.051)
     tile.rotation.z=a-pi/2
     blocks.push([tile,tile.position.clone(),i,j])
   }
   act(t=>{for(let [tile,at,i,j]of blocks){
      let f=ease(t,.026+.041*i+.049*(6-abs(j-6)),.441+.041*i+.049*(6-abs(j-6)))
      tile.position.copy(at);tile.position.y+=2.279*(1-f);tile.visible=f>.02
   }})
   let energy=group(o,2.766,.012,-.613)
   plate(energy,0,0,2.448,1.474)
   cy(energy,al,0,1.597,0,.119,2.761)
   let wing=panel30(energy,0,2.98,0,3.062,1.891,pv30(v===2));wing.rotation.x=-.804
   rod(energy,steel,[0,1.756,-.049],[.895,2.846,-.105],.062)
   let batt=group(energy,0,.658,1.018)
   box(batt,al,0,0,0,1.713,1.203,1.069,.089)
   card(batt,0,.157,.546,1.568,.414,'储能单元','#153343','#fff2ce',.764)
   for(let i=0;i<5;i++)box(batt,glow(v===2?0xe39a3b:0x3bebc8,.871),(i-2)*.281,-.222,.565,.242,.196,.041)
   tube(energy,orange,[[0,.413,1.486],[-.376,.024,2.106],[-1.215,.059,2.163],[-2.253,.273,1.876]],.048)
   runPart(roof,'砖拱设想',2.408,.454,.691,-71,-84)
   select(site,'月面设想','点按切换方案，拖动追踪拱顶的设想。')
   select(energy,'供电方案','点按比较两种供电。',()=>setOption(v===1?2:1))
   tag(energy,v===1?'光伏供电':'储能供电',v===1?2.932:.568,0,.62,46,-78,()=>setOption(v===1?2:1))
   focus('砖拱与密封舱',[-.945,1.453,1.127],.56,.383,.348)
 }
 extra.diagram=t=>[u(t),v,t>.893]
 extra.rows=t=>[['依据',v?'未来设想':'2024 年任务'],['地点',v?'月球表面':'空间站舱外'],['材料',v?'拟用月壤砖':'模拟月壤砖'],['待查',['样品耐久性','拱顶与密封','可供电时长'][v]]]
 extra.note=t=>v===0?'天舟八号将模拟月壤砖送上空间站用于暴露试验。样块和托架为示意。切换查看未来设想。':v===1?'构想用砖拱遮护独立密封舱，受光时用太阳翼供电。拼出形状后，还须检验能否在月面服役。':'设想把白天储存的能量留到月夜。能坚持多久，要看储能容量和耗电量。'
}
