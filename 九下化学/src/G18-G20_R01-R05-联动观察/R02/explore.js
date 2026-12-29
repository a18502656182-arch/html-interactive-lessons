
function cooling02(){
 const o=setScene(3,10.839,6.983,2.599,.204,.334),q=t=>ease(t,.043,.887),goal=[20,30,40][v],temp=t=>50-(50-goal)*q(t),d=t=>min(70,sol(3,temp(t))),xt=t=>70-d(t)
 let cryo=group(o,-1.284,0,.262)
 plate(cryo,0,0,5.838,5.328,navy)
 cy(cryo,chrome,0,.382,0,2.598,.198)
 cy(cryo,teal,0,.556,0,2.564,.171)
 cy(cryo,graphite,0,.663,0,2.398,.058)
 for(let i=0;i<8;i++){
  let a=i*pi/4;cy(cryo,steel,2.478*cos(a),.377,2.478*sin(a),.145,.253)
  screw(cryo,2.478*cos(a),.523,2.478*sin(a),.086)
 }
 const b=cup02(cryo,0,.699,0,2.031,3.961,t=>.731-.00135*xt(t),'KNO₃')
 let needles=crystals(b,1.862,.154,t=>Math.pow(xt(t)/38.4,.59),true,snow,287)
 needles.scale.y=1.115
 let plinth=group(o,3.319,0,-.441)
 plate(plinth,0,0,2.973,3.341,teal)
 box(plinth,ivory,0,1.989,-.061,2.719,3.392,2.748,.191)
 box(plinth,navy,0,2.028,1.273,2.562,3.162,.236,.179)
 displayAt(plinth,0,2.938,1.449,2.221,.631,t=>num(temp(t),1)+' ℃','#89eefb')
 card(plinth,0,3.427,1.423,2.13,.307,'杯内温度','#193742','#f4fbff',.762)
 let wheel=group(plinth,.442,1.61,1.511)
 for(let j=0;j<6;j++){
   let arm=group(wheel);arm.rotation.z=j*pi/3
   ball(arm,al,0,.367,0,.139,.356,.056).rotation.z=-.486
 }
 act(t=>wheel.rotation.z=TAU*t*2.32)
 cy(wheel,chrome,0,0,0,.163,.113,'z')
 for(let j=0;j<6;j++)ring(plinth,steel,.442,1.61,1.596,.188+j*.118,.017)
 for(let j=0;j<7;j++)box(plinth,al,-.757,1.038+j*.17,1.434,.492,.071,.108,.018)
 panel(plinth,0,.552,1.45,'循环控温',teal,2.266)
 let u=group(cryo,0,0,0)
 for(let i=0;i<9;i++){
   let rad=2.251,y=1.02+.299*i
   // 后侧盘管，正面留出观察结晶的透明视野。
   let path=range(27,j=>[rad*sin((j/26-.5)*3.556),y,-rad*cos((j/26-.5)*3.556)])
   tube(u,i%2?steel:blue,path,.112,36)
   if(i<8){
     let side=i%2?-1:1
     tube(u,chrome,[[side*2.203,y,.448],[side*2.197,y+.148,.605],[side*2.203,y+.299,.448]],.113)
   }
 }
 for(let [i,y]of [1.022,3.414].entries()){
   tube(cryo,i?teal:blue,[[2.196,y,.452],[2.482,y,.866],[2.764,y,.583],[2.934,1.36+1.288*i,-.585],[3.336,1.36+1.288*i,-.605]],.116)
 }
 let probe=tempProbe(b,-1.137,.719,-.558,4.52,temp)
 probe.rotation.z=.108
 cy(probe,iron,0,4.481,0,.142,.165);cy(plinth,graphite,-.218,3.711,-.063,.155,.058)
 tube(cryo,graphite,[[-1.617,5.916,-.541],[-1.483,6.135,-1.29],[-.591,5.637,-2.57],[2.712,4.37,-1.814],[4.371,3.719,-.805]],.046)
 runPart(b,'母液',2.846,-.517,1.773,-97,-51)
 select(plinth,'控温器','点按切换终温，拖动控制降温。')
 tag(plinth,'终温',3.587,0,1.222,51,-87,()=>setOption((v+1)%3))
 select(needles,'晶体','拖动看析出量，点按切换终温。')
 focus('杯底晶簇',[-1.248,1.627,.467],.431,.116,.538)
 ion02(xt,38.4,true)
 extra.diagram=t=>[temp(t),d(t),xt(t),goal]
 extra.rows=t=>[['温度',num(temp(t),1)+' ℃'],['已溶',grams(d(t))],['晶体',grams(xt(t))],['溶液',grams(100+d(t))]]
 extra.note=t=>xt(t)<.001?'这杯含 70 g 硝酸钾、100 g 水。还没降到析晶温度时，70 g 都在溶液中。':'从 50 ℃ 的澄清溶液开始，水量不变。已溶的和析出的硝酸钾合计 70 g。'
}

function denom02(){
 let o=setScene(1,11.731,7.127,2.729,.136,.325),stage=group(o,-2.464,0,.261)
 let q=t=>ease(t,.026,.722),denom=[131.6,170,100][v]
 let w=stand02(stage,-.483,.154,1.789,t=>'母液 131.6 g')
 let b=cup02(w,0,.995,0,1.589,3.264,t=>.699,'20 ℃')
 let tray=group(stage,2.257,0,1.293)
 plate(tray,0,0,2.528,2.546,navy)
 cy(tray,chrome,0,.382,0,1.14,.184)
 lathe(tray,ivory,0,.452,0,[[0,.012],[.717,.012],[.928,.123],[1.177,.413],[1.093,.432],[.913,.248],[.661,.126],[0,.11]])
 hoop(tray,chrome,0,.872,0,1.117,.039)
 let solids=crystals(tray,.968,.569,t=>1,true,snow,171);solids.scale.y=.848
 panel(tray,0,.335,1.286,'晶体 38.4 g',navy,2.448)
 let device=group(o,2.94,.01,-.438)
 plate(device,0,0,4.13,3.95,teal)
 box(device,ivory,0,.672,0,3.992,.823,3.738,.169)
 displayAt(device,0,.701,1.89,3.566,.549,t=>t<.795?'分母 ？':'分母 '+grams(denom),v?'#ffa78f':'#9effcd')
 cy(device,steel,0,1.119,0,1.81,.145)
 let sorter=group(device,0,1.227,0)
 // 质量模型。厚度与各部分质量成比例。水、已溶、固体三件独立。
 let data=[[100,'水',blue],[31.6,'已溶',teal],[38.4,'晶体',v===1?red:brass]]
 for(let [i,[mass,title,col]]of data.entries()){
    let h=.0217*mass,g=group(sorter),inStack=!i||i===1&&v!==2||i===2&&v===1
    let bottom=i===0?0:i===1?2.17:2.85572
    box(g,col,0,h/2,0,2.965,h,2.059,.072)
    let clr=i===0?'#244d80':i===1?'#06635e':v===1?'#963634':'#75573d'
    card(g,0,h/2,1.038,2.811,.497,title+' '+grams(mass),clr,'#ffffff',.71)
    for(let x of [-1.411,1.411])box(g,al,x,h*.5,.815,.06,h*.82,.12,.015)
    act(t=>{
       let f=ease(t,.093+.139*(2-i),.61+.105*(2-i))
       g.position.set(inStack?0:-3.594*f,bottom+.34*i*(1-f)+(inStack?0:.46*f),inStack?0:-.51*f)
       g.rotation.y=inStack?0:-.422*f
       g.visible=inStack||f<.932
    })
    select(g,title+'质量块','点按把这件作为判断线索。',()=>setOption([2,0,1][i]))
 }
 for(let s of [-1,1]){
   cy(device,chrome,s*1.684,3.025,-.815,.081,4.053)
   cy(device,brass,s*1.684,5.099,-.815,.138,.121)
 }
 tag(device,'分母',1.377,1.47,.964,51,-88,()=>setOption((v+1)%3))
 runPart(b,'母液',2.628,-.507,1.286,-48,-72)
 select(tray,'晶体','点按检验把晶体也算入的结果。',()=>setOption(1))
 select(device,'分母台','点按比较分母，拖动看质量块取舍。')
 focus('参与计算的质量块',[2.923,1.247+.01085*denom,.418],v===1?.651:v===2?.493:.563,.162,.17)
 extra.diagram=t=>[q(t),denom,31.6/denom,v]
 extra.rows=t=>[['分子',grams(31.6)],['试选分母',grams(denom)],['试算结果',t<.795?'待算':percent(31.6/denom)],['正确占比',t<.795?'待验':'24.01%']]
 extra.note=t=>v===1?'170 g 包括了 38.4 g 晶体，分母偏大，试算值偏小。固体不属于母液。':v===2?'100 g 只算了溶剂，漏掉已溶的 31.6 g。分母太小，试算值偏大。':'20 ℃ 时理想分离，不计损失。母液质量为 100 g ＋ 31.6 g，分子只用其中的硝酸钾质量。'
}


// 由注入量反求倾角，倾斜量筒与烧杯时液面始终保持水平。
// 用平行于 z 轴的圆弦做截面，按体积守恒求倾倒段的杯口临界斜率。
function tilted02(holder,r,H,get,getTilt){
 const n=56,bottom=.135,steps=range(n+1,i=>[r*(2*i/n-1),r*sqrt(max(0,1-(2*i/n-1)**2))])
 const sum=steps.reduce((v,p)=>v+p[1],0)
 let geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((n+1)*12),3),faces=[]
 geo.setAttribute('position',pos)
 for(let j=0;j<n;j++)for(let s=0;s<4;s++){
   let x=4*j+s,y=4*j+(s+1)%4
   faces.push(x,x+4,y,y,x+4,y+4)
 }
 geo.setIndex(faces)
 let m=glassMat(.396,0x9ed9ec)
 m.side=T.DoubleSide
 let water=mesh(holder,geo,m,0,bottom,0);water.renderOrder=6;water.frustumCulled=false
 let ringGeo=new T.BufferGeometry(),rim=new T.BufferAttribute(new Float32Array((n+1)*6),3)
 ringGeo.setAttribute('position',rim)
 let g0=new T.LineLoop(ringGeo,new T.LineBasicMaterial({color:0xb6e8fc,transparent:true,opacity:.874}));holder.add(g0);g0.position.y=bottom;g0.renderOrder=9;g0.frustumCulled=false
 act(t=>{
   let h=get(t),f=getTilt(t),slope=0
   if(abs(f)>.0001){
     if(h>=H*.5)slope=(H-h)/r
     else{
       let lo=0,hi=192
       for(let j=0;j<28;j++){
         let mid=(lo+hi)/2,a=0
         for(let [x,z]of steps)a+=z*max(0,H-(x+r)*mid)
         if(a>sum*h)lo=mid;else hi=mid
       }
       slope=(lo+hi)*.5
     }
   }
   holder.rotation.z=Math.atan(slope)*f;slope=Math.tan(holder.rotation.z)
   water.visible=g0.visible=h>.0006
   for(let i=0;i<=n;i++){
     let [x,z]=steps[i],y=max(0,min(h,H-abs(slope)*r)-slope*x),j=i*4
     pos.setXYZ(j,x,0,z);pos.setXYZ(j+1,x,y,z);pos.setXYZ(j+2,x,y,-z);pos.setXYZ(j+3,x,0,-z)
     rim.setXYZ(i,x,y,z);rim.setXYZ(2*n+1-i,x,y,-z)
   }
   pos.needsUpdate=rim.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
 })
}
function make02(){
 const o=setScene(0,11.383,6.938,2.927,-.112,.267)
 let b0=v===2?2.7:3,water0=v===1?49:47,pour=t=>ease(t,.194,.483),leak=t=>v===3?5*ease(t,.704,.876):0
 let w=t=>water0*pour(t)-.94*leak(t),s=t=>b0-.06*leak(t),f=t=>s(t)+w(t),mix=t=>ease(t,.225,.643)
 let scale=stand02(o,.011,.293,1.778,t=>'杯内 '+grams(f(t)))
 let cup=cup02(scale,0,.998,0,1.563,3.014,null,'NaCl')
 let tilt=t=>v===3?ease(t,.644,.703)*(1-ease(t,.877,.98)):0
 tilted02(cup,1.505,2.876,t=>.041*(w(t)+.369*s(t)*mix(t)),t=>-tilt(t))
 let powder0=crystals(cup,.873,.149,t=>1-mix(t),false,snow,167)
 let swiz=group(scale,0,0,0)
 let rod0=stirred(swiz,-.527,0,0,4.089);rod0.rotation.z=.179
 act(t=>{swiz.position.y=1.232+3.273*(1-ease(t,.393,.459)+ease(t,.607,.667));swiz.rotation.y=14.4*ease(t,.456,.606);swiz.visible=t>.397&&t<.658})
 let weigh=group(o,-3.638,0,-.16)
 plate(weigh,0,0,2.659,2.936,navy)
 box(weigh,milk,0,.814,0,2.55,1.038,2.74,.156)
 cy(weigh,steel,0,1.414,0,1.146,.179)
 cy(weigh,graphite,0,1.56,0,1.068,.127)
 let pan=group(weigh,0,1.6,0)
 lathe(pan,ivory,0,0,0,[[0,0],[.677,0],[1.084,.279],[1.132,.41],[1.062,.45],[.984,.377],[.617,.102],[0,.091]])
 hoop(pan,al,0,.423,0,1.086,.032)
 crystals(pan,.847,.134,t=>1,false,snow,111)
 displayAt(weigh,0,.932,1.415,2.229,.574,t=>'称取 '+grams(b0),'#adffff')
 panel(weigh,0,.369,1.426,'称量时的读数',navy,2.353)
 let salt=bottle(weigh,-.095,.005,-1.941,.907,3.931,'氯化钠','NaCl',0x724a2a,navy)
 let water=group(o,3.388,.01,-.186)
 plate(water,0,0,2.611,2.973,teal)
 let support=group(water,0,.61,0)
 cy(support,navy,0,-.192,0,1.043,.236,'y',1.041,6)
 cy(support,steel,0,-.049,0,.856,.114)
 let grad=vial(support,0,0,0,.624,4.128,'plain')
 let stage=t=>ease(t,.045,.193)*(1-ease(t,.484,.63))
 tilted02(support,.592,3.984,t=>3.617*water0/50*(1-pour(t)),stage)
 tube(grad,glassMat(.511),[[-.557,4.121,.077],[-.776,4.127,.041],[-.581,4.118,-.091]],.04)
 let lines0=group(grad)
 for(let i=1;i<=50;i++){
   let y=.135+i*.07234
   box(lines0,navy,-.119,y,.628,i%5?.174:.376,i%5?.015:.022,.025)
   if(i%10===0)label(lines0,i+'',.254,y,.625,.232,.172,'#143052')
 }
 hoop(grad,brass,0,.133+.07234*water0,0,.647,.019)
 panel(water,0,.422,1.462,'量取 '+water0+' mL',teal,2.412)
 act(t=>{
   let a=stage(t),z=support.rotation.z,b=cos(z),d=sin(z)
   support.position.set(lerp(3.388-.733,.881,a)+.733*b+4.128*d-3.388,lerp(.61+4.128,4.547,a)+.733*d-4.128*b+.327*sin(a*pi),-.187*a)
 })
 let jet=group(o,.881,4.549,-.36)
 cy(jet,glassMat(.657,0xa9d8fc),0,-.499,0,.078,.998)
 let droplets=range(8,i=>ball(jet,glassMat(.431),0,0,0,.084,.034,.084))
 act(t=>{
  jet.visible=pour(t)>.0001&&pour(t)<.9999
  jet.scale.y=max(.4,3.428-.041*(w(t)+.369*s(t)*mix(t)))
  droplets.forEach((d,i)=>d.position.y=-((t*10.7+i/8)%1))
 })
 if(v===3){
   let dish=group(o,2.902,0,1.972)
   let small=vial(dish,0,.017,0,.688,.85,'plain')
   waterFill(small,.631,.477,t=>leak(t)/5)
   act(t=>{
     let a=tilt(t),z=cup.rotation.z
     cup.position.set(a*(2.297-1.563*cos(z)+3.014*sin(z)),.998+a*(3.664-1.563*sin(z)-3.014*cos(z)-.998),.437*a)
   })
   stream(o,[[2.302,3.664,.737],[2.486,3.446,.973],[2.769,2.856,1.536],[2.932,.375,1.961]],t=>leak(t)/5,glassMat(.598,0xa4e2ff),.058)
   panel(dish,0,.311,.636,'洒出',navy,1.151)
   select(dish,'洒出液','拖动回看洒出前后。',start)
 }
 runPart(cup,'烧杯',2.46,.919,.676,61,-87)
 select(weigh,'称盐','点按比较少加盐。',()=>setOption(v===2?0:2))
 tag(weigh,'称盐',1.994,0,.244,-38,-76,()=>setOption(v===2?0:2))
 select(water,'量水','点按比较多加水。',()=>setOption(v===1?0:1))
 select(grad,'量筒','拖动加入水，点按比较多加水。',()=>setOption(v===1?0:1))
 focus(v===3?'接住洒出的溶液':'金环标记原液面',v===3?[2.782,.834,1.937]:[3.395,4.137,.025],v===3?.367:.213,-.013,v===3?.275:.026)
 if(v!==3)extra.near=()=>{let a=support.rotation.z,h=.135+.07234*water0
  return [3.394+support.position.x-h*sin(a),support.position.y+h*cos(a),support.position.z-.142,.215+.065*stage(p),-.013,.026]}
 extra.diagram=t=>[w(t),s(t),f(t),t<.643?0:s(t)/f(t),leak(t),v]
 extra.rows=t=>[['杯中盐 '+grams(s(t)),'杯中水 '+grams(w(t))],['杯内总量',grams(f(t))],['质量分数',t<.643?'待混匀':ratio(s(t),w(t))]]
 extra.note=t=>t<.643?'称盐入杯，再量水、加水和搅拌。':['按水的密度 1 g/mL 估算，配比正确。','盐量不变，水多了，质量分数偏低。','水量不变，盐少了，质量分数偏低。','混匀后洒出，盐和水同比例减少。'][v]
}
