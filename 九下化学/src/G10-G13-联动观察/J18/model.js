function model(){[bottleMouth,densityScale,scorch,acidHeat,homeAcids,dryScene][k]()}
function bottleMouth(){
 let o=setScene(1,9.48,6.68,2.68,-.1,.233),lift=t=>v===2?0:ease(t,.09,.246)-ease(t,.793,.952),fog=t=>v?0:ease(t,.25,.45)-ease(t,.826,1)
 let tray=plate(o,0,0,7.77,3.678,teal)
 box(tray,ivory,0,.323,0,7.6,.11,3.545,.044)
 for(let s of [-1,1]){box(tray,teal,0,.388,s*1.758,7.633,.238,.097,.035);box(tray,teal,3.768*s,.388,0,.096,.236,3.558,.032)}
 // A dark observation screen behind the mouths catches the white aerosol.
 box(o,navy,0,3,-1.874,7.573,5.117,.155,.097)
 box(o,mat(0x192f37,.03,.94),0,3.04,-1.768,7.349,4.84,.075,.036)
 for(let x of [-3.629,3.629])for(let y of [.646,5.377])screw(o,x,y,-1.694,.064,'z')
 for(let i=0;i<2;i++){
   let a=group(o,i?1.77:-1.77,.391,.09),skin=glassMat(.128),clr=i?'#0a695c':'#a3321c'
   let glass0=lathe(a,skin,0,0,0,[[0,0],[1.066,0],[1.224,.037],[1.287,.165],[1.287,2.404],[1.211,2.555],[1.068,2.641],[.692,2.742],[.572,2.845],[.513,2.988],[.513,3.449],[.589,3.46],[.592,3.568],[.403,3.568],[.371,2.959]])
   glass0.renderOrder=10
   contact(a,0,.01,0,3.622,3.754)
   for(let h of [.127,2.414,3.49])hoop(a,glassMat(.47),0,h,0,h<2.5?1.26:.553,h===.127?.067:.036)
   fluid(a,1.229,1.93,0xc1e1e3,.267,.196)
   let stopper=group(a,0,3.513,0)
   cy(stopper,glassMat(.57),0,-.192,0,.346,.499,'y',.407)
   cy(stopper,glassMat(.776),0,.122,0,.479,.184)
   let top=grip(stopper,0,.282,0,.457,.192,i?green:wine)
   hoop(stopper,brass,0,.299,0,.45,.019)
   cy(stopper,ivory,0,.39,0,.32,.055)
   curved(a,1.303,1.277,1.39,3.657,(ct,W,H)=>{
     ct.fillStyle='#fff8e7';ct.fillRect(0,0,W,H)
     ct.fillStyle=clr;ct.fillRect(0,0,W,H*.195);ct.fillRect(0,H*.933,W,H*.038)
     ct.font='bold 42px Arial';ct.fillStyle='#fff';ct.textAlign='center';ct.fillText(i?'H₂SO₄   |   98 %':'HCl   |   37 % – 38 %',512,H*.139)
     ct.fillStyle='#122f3d';ct.font='bold 103px Microsoft YaHei';ct.fillText(i?'浓硫酸':'浓盐酸',512,H*.54)
     ct.font='bold 55px Arial';ct.fillStyle=clr;ct.fillText(i?'1.84 g/cm³':'1.19 g/cm³',512,H*.79)})
   act(t=>{
      stopper.position.set((i?1:-1)*1.231*ease(lift(t),.39,1),3.513+1.101*lift(t),-.05*lift(t))
      stopper.rotation.z=(i?-.31:.31)*lift(t)
   })
   if(!i){
     let mask=inkTex(128,128,(ct)=>{let b=ct.createRadialGradient(64,64,0,64,64,64);b.addColorStop(0,'#ffffffd1');b.addColorStop(.4,'#f7ffff73');b.addColorStop(1,'#ffffff00');ct.fillStyle=b;ct.fillRect(0,0,128,128)})
     let z=range(88,()=>[rand(),rand(),rand(),rand()])
     for(let j=0;j<z.length;j++){
       let [x0,s,h,l]=z[j],sp=put(a,new T.Sprite(new T.SpriteMaterial({map:mask,depthWrite:false,transparent:true,toneMapped:false})))
       sp.renderOrder=12
       act(t=>{let q=(2.82*t+s)%1,b=.279+.817*h+.224*q
         sp.position.set((x0-.5)*(.56+q*2.241)+.204*sin(q*6+t*6+x0)+.37*q,3.477+q*1.731+.17*sin(q*pi*3+l*5),.182+(l-.5)*.934*q)
         sp.material.opacity=sin(q*pi)*.265*fog(t);sp.visible=sp.material.opacity>.004;sp.scale.set(b,b*1.075,1)})
     }
     runPart(stopper,'瓶塞',.249,0,0,56,-42)
   }else select(stopper,'右侧瓶塞','拖动查看两瓶试剂开盖后的现象。',start)
   select(a,i?'浓硫酸':'浓盐酸','切换空气湿度与瓶口开闭条件。')
 }
 focus('瓶口',[-1.754,4.227,.16],.468,-.08,.258)
 extra.micro=t=>{
   let particles=[],z=ease(t,.212,.474),d=v?0:ease(t,.36,.57)
   for(let i=0;i<3;i++){
     let x=-3.31+2.965*i,q=v===2?0:ease(t-.032*i,.152,.473)
     particles.push(d>.5?['Cl',x+.444,1.357,.011,1.113,.397]:['HCl',x+.45*sin(i+q*2),-.131+q*1.312,.194,1.02,.23,-.5+.47*i])
     particles.push(['HI',x-.485,.749,.184,d>.5?1.217:0,.624])
     if(v===0)particles.push(['W',x+.126,-1.452,.097,.673,.987])
     if(!v)particles.push(['W',x+.774,.09+.711*(1-d),-.418,.711,.87,i])
   }
   return {title:'氯化氢去向',text:v===2?'密闭时，氯化氢留在瓶内。':v?'干燥空气中，逸出的氯化氢仍无色。':d>.5?'小液滴内，氯化氢电离成 H⁺ 和 Cl⁻。':'上方为湿空气，追踪氯化氢分子。',keys:['HCl','W','Cl','HI'],particles}
 }
 extra.diagram=t=>[lift(t),fog(t),ease(t,.16,.41)]
 extra.rows=t=>[['两瓶外观','无色液体'],['浓盐酸瓶口',fog(t)>.08?'有白雾':'无明显雾'],['浓硫酸瓶口','无明显雾'],['瓶塞',lift(t)>.3?'已开启':'密闭']]
 extra.note=t=>v===2?'两瓶都密闭，隔开了试剂和外界空气。':lift(t)<.28?'浓盐酸有刺激性气味，勿凑近闻。只做虚拟观察。':v?'空气干燥时白雾不明显，仍有无色氯化氢逸出。':'白雾由盐酸小液滴组成，氯化氢气体本身无色。'
}
function densityScale(){
 let o=setScene(2,9.7,6.254,2.63,.107,.218),capacity=[10,25,50][v],vol=t=>capacity*ease(t,.131,.652)
 for(let i=0;i<2;i++){
   let scale=group(o,4.412*(i-.5),0,0),rho=i?1.84:1.19
   plate(scale,0,0,3.959,3.445,i?teal:navy)
   box(scale,ivory,0,.614,0,3.829,.685,3.326,.17)
   displayAt(scale,0,.59,1.688,2.35,.551,t=>num(vol(t)*rho,2).toFixed(2)+' g')
   for(let d of [-1,1]){let b=cy(scale,d<0?teal:wine,d*1.465,.566,1.658,.147,.091,'z');label(scale,d<0?'0':'T',d*1.465,.569,1.714,.206,.203)}
   cy(scale,graphite,0,1.028,0,1.531,.133);cy(scale,chrome,0,1.142,0,1.541,.157);hoop(scale,steel,0,1.208,0,1.519,.027)
   let a=graduate(scale,0,1.223,0,.72,3.527,50,vol,0xaadfef)
   let neck=group(a,0,3.781,0)
   cy(neck,i?teal:wine,0,.063,0,.841,.128);hoop(neck,brass,0,.126,0,.779,.039)
   cy(neck,steel,0,.225,0,.28,.184);cy(neck,rubber,0,.319,0,.22,.044)
   // Dosing from a sealed contact port, with no open stock acid.
   let line=stream(a,[[0,3.782,0],[.044,3.248,0],[.011,.39,0]],t=>ease(t,.131,.652),glassMat(.43),.047)
   panel(scale,0,1.533,1.181,i?'浓硫酸':'浓盐酸',i?teal:navy,1.896)
   if(!i)runPart(scale,'净质量',.483,-.527,1.646,-72,-78)
   else select(scale,'称量台','拖动跟随等体积比较。',start)
   select(a,i?'右量器':'左量器','点按更改两边的目标体积。')
 }
 focus('读液面',[2.206,1.406+3.014*vol(p)/50,0],.471,-.165,.16)
 extra.near=()=>[2.206,1.614+3.014*vol(p)/50,0,.434,-.114,.103]
 extra.diagram=t=>[vol(t),1.19*vol(t),1.84*vol(t),capacity]
 extra.rows=t=>[['同体积',num(vol(t))+' mL'],['浓盐酸',grams(1.19*vol(t))],['浓硫酸',grams(1.84*vol(t))],['质量差',grams(.65*vol(t))]]
 extra.note=t=>t<.14?'密闭量器先去皮，再注入两种酸。':t<.652?'同体积下，比较两台电子秤的净质量。':'相同体积时，密度更大的浓硫酸质量更大。'
}
function scorch(){
 let o=setScene(3,10.41,6.898,1.007,-.112,.754),wet=t=>ease(t,.164,.269),burn=t=>ease(t,.26,.889)
 let tray=plate(o,0,0,9.411,5.051,navy)
 box(tray,mtl(0x354e59),0,.371,0,9.31,.182,4.981,.066)
 for(let j=0;j<2;j++){
   let x=4.546*(j-.5),a=group(o,x,.467,0)
   let plate0=box(a,glassMat(.468),0,.102,0,4.239,.174,4.196,.087);plate0.renderOrder=9
   for(let d of [-1,1])for(let r of [-1,1])cy(a,rubber,d*1.842,.04,r*1.826,.125,.074)
   let width=3.351,depth=v===1?1.337:3.236,h=v===1?.239:.033
   let support=group(a,0,.208,-.108)
   let surf=inkTex(640,560,(c,w,h)=>{
     c.fillStyle=['#fff9e6','#d49e55','#fff2cf'][v];c.fillRect(0,0,w,h)
     if(v===2)for(let i=0;i<10;i++)for(let k=0;k<10;k++){c.fillStyle=(i+k)%2?'#eab441':'#fff7df';c.fillRect(i*64,k*56,64,56);c.strokeStyle='#21486b';c.lineWidth=3;c.strokeRect(i*64,k*56,64,56)}
     for(let n=0;n<4280;n++){
       let x=rand()*w,y=rand()*h;c.strokeStyle=rand()<.52?'#ffffff6a':'#50281826';c.lineWidth=.41+1.36*rand();c.beginPath()
       c.moveTo(x,y);c.lineTo(x+(v===1?214:31)*rand(),y+(v===1?sin(x*.039)*9:rand()*8));c.stroke()}
     if(v===2)for(let k=0;k<243;k++){c.fillStyle='#24416944';c.fillRect(k*2.71,0,.76,h);c.fillRect(0,k*2.59,w,.76)}
   })
   let layer=box(support,v===1?mtl(0xae753f):paper,0,h/2,0,width,h,depth,.013)
   if(v===2){
     let threads=seedMesh(support,182,milk,cube,i=>[(rand()-.5)*width,.024,(i%2?1:-1)*(depth/2+.033),.016,.013,.082+.203*rand(),0,rand()*.31,0])
   }
   let form=new T.PlaneGeometry(width,depth,70,59);form.rotateX(-pi/2)
   let stain=mesh(support,form,mat(0xffffff,.016,.881,{map:surf,bumpMap:rough,bumpScale:.033,vertexColors:true,side:T.DoubleSide}),0,h+.004,0)
   let pos=form.attributes.position,cols=new T.BufferAttribute(new Float32Array(pos.count*3),3);form.setAttribute('color',cols)
   let dist=range(pos.count,i=>{let X=pos.getX(i),Z=pos.getZ(i);return Math.hypot(X*.91,Z*(v===1?1.89:1))+.054*sin(X*13+Z*5)+.047*sin(27*Z)+.061*rand()})
   let spec=range(pos.count,()=>rand()),tip=group(a,0,.24+h,-.108)
   let drop=pipette(tip,0,0,0,-.196)
   drop.rotation.z=j?-.38:.38
   cy(drop,glassMat(.799,0x83c0d3),0,.863,0,.078,.683)
   let bead=ball(tip,glassMat(.731),0,0,0,.107)
   let handle=group(a,0,0,0)
   act(t=>{
     let d=.751+.691*(1-ease(t,.04,.18))+.625*ease(t,.331,.491);drop.position.y=d;bead.position.y=d*(1-wet(t));bead.visible=t>.122&&t<.275
     let spread=.651*wet(t)+.398*burn(t)
     for(let i=0;i<pos.count;i++){
       let r=dist[i],u=ease(spread-r,-.076,.086),b=j?ease(burn(t)*1.18-r*.496,.07,.751):0,n=spec[i]
       let f=(1-.273*u)*(1-b*.97)
       cols.setXYZ(i,f+.077*b*n,f*(1-.591*b)+.027*b*n,f*(1-.833*b)+.018*b*n)
       pos.setY(i,b*(.041*n+.056*sin(5*r)**2))
     }cols.needsUpdate=pos.needsUpdate=true
   })
   panel(a,0,.221,2.053,j?'浓硫酸':'水 · 对照',j?navy:teal,2.171)
   if(j)runPart(drop,'接触点',.94,0,0,73,-46)
   else select(drop,'水滴','拖动跟随对照实验。',start)
   select(support,j?'实验样品':'对照样品','换一组材料，比较接触区。')
 }
 focus('纤维表面',[2.275,v===1?.94:.72,-.111],.397,-.14,.997)
 extra.diagram=t=>[wet(t),burn(t)]
 extra.rows=t=>[['材料',opt()],['水',wet(t)>.81?'润湿':'未接触'],['浓硫酸',burn(t)>.6?'变黑炭化':burn(t)>.07?'逐渐变褐':wet(t)>.81?'润湿':'未接触'],['范围','接触部位']]
 extra.note=t=>t<.255?'同样的材料，左侧用水作对照。仅作虚拟演示。':t<.651?'比较左右两块材料，关注接触点颜色的变化。':'浓硫酸有强腐蚀性。接触部位发生脱水、炭化，留下黑色痕迹。'
}
function acidHeat(){
 let o=setScene(0,9.422,7.15,2.88,.107,.313),bad=v===2,stirredMode=v===0
 let m=plate(o,-.74,0,5.229,4.781,navy)
 cy(m,rubber,0,.32,0,2.067,.083)
 let a=vial(m,0,.371,0,1.928,3.352,'plain'),pour=t=>ease(t,.164,.67),temperature=t=>ease(t,.21,.733)
 let water=waterFill(a,1.858,2.788,t=>bad?.754:.628+.19*pour(t),0xa4d6ea,.297)
 let probe=tempProbe(a,-1.299,.326,.238,4.58,t=>18+(bad?4:stirredMode?38:23)*temperature(t))
 let stick=stir(a,1.046,4.642,t=>stirredMode?ease(t,.068,.913):.061)
 let heat=t=>(bad?.997:v?.84:.54)*(ease(t,.178,.413)-ease(t,.642,.974)*(stirredMode?.51:bad?.136:.279))
 // Volumetric tracer field, constrained to the beaker. A warm hue represents a relative temperature rise only.
 let uniforms={energy:{value:0},travel:{value:0},phase:{value:0},mode:{value:v}}
 let thermal=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
   vertexShader:'varying vec3 here;void main(){here=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 here;
    uniform float energy, travel, phase, mode;
    void main(){
      vec3 p=here;
      float spread=mode<0.5?0.45+travel*6.2:0.75+travel*0.28;
      vec2 X=vec2((p.x-1.63)+0.212*sin(9.*phase+3.43*p.y+2.*p.z),2.17*(p.y-.39));
      float d=exp(-dot(X,X)/spread);
      float hot=clamp(energy*d+travel*(mode<.5?.232:.048),0.,1.);
      if(mode>1.5)hot=energy*exp(-21.*pow(max(0.,0.5-p.y),2.)-.45*p.x*p.x);
      vec3 color=mix(vec3(.034,.29,.81),vec3(.079,.8,.84),smoothstep(0.,.22,hot));
      color=mix(color,vec3(1.,.734,.05),smoothstep(.22,.49,hot));
      color=mix(color,vec3(.98,.12,.01),smoothstep(.49,.88,hot));
      float contour=1.-smoothstep(0.,.031,abs(fract(6.*hot)-.5));
      gl_FragColor=vec4(color+vec3(.15*contour),(.145+.415*smoothstep(.11,.83,hot)+.12*contour)*smoothstep(0.,.13,energy));
    }`})
 let grid=cy(a,thermal,0,.99,0,1.823,1,'y',1.823,96)
 grid.renderOrder=7
 act(t=>{
   uniforms.energy.value=heat(t)*1.218;uniforms.travel.value=temperature(t);uniforms.phase.value=t;grid.visible=t>.17&&!only
   grid.scale.y=2.788*(bad?.754:.628+.19*pour(t))-.054;grid.position.y=.136+.5*grid.scale.y
 })
 if(!bad){
   let turn=group(o,1.065,4.099,0),fl=group(turn,0,-2.773,0)
   let sk=lathe(fl,glassMat(.253),0,0,0,[[0,0],[.638,0],[.77,.135],[.77,1.719],[.742,1.916],[.57,2.004],[.283,2.137],[.281,2.693],[.341,2.709],[.34,2.771],[.206,2.774]])
   sk.renderOrder=12
   hoop(fl,glassMat(.58),0,2.751,0,.294,.047)
   curved(fl,.777,1.098,.919,1.899,(c,w,h)=>{c.fillStyle='#f8f1d4';c.fillRect(0,0,w,h);c.fillStyle='#a52617';c.fillRect(0,0,w,h*.207);c.font='bold 175px Microsoft YaHei';c.textAlign='center';c.fillText('浓硫酸',w/2,h*.697)})
   act(t=>turn.rotation.z=1.067+.683*ease(t,.036,.186)-.698*ease(t,.68,.877))
   stream(o,[[1.065,4.099,0],[1.017,3.711,0],[1.086,3.433,0],[1.084,1.926,0]],pour,glassMat(.698),.065)
   select(turn,'浓硫酸','拖动回看沿壁流下的细流。',start)
 }else{
   let disk0=group(a,0,2.269,0)
   cy(disk0,glassMat(.668,0x7bcaf8),0,0,0,.883,.041)
   let g=group(a,0,3.891,.231)
   ring(g,wine,0,0,0,.636,.101)
   box(g,wine,0,0,0,1.365,.133,.191,.053).rotation.z=.782
   box(g,wine,0,0,0,1.365,.133,.191,.053).rotation.z=-.782
   act(t=>disk0.visible=t>.18)
 }
 let indicator=group(o,3.023,0,0)
 plate(indicator,0,0,2.089,1.691,teal)
 box(indicator,navy,0,1.32,0,1.941,2.014,.719,.123)
 let grad=inkTex(400,626,(c,w,h)=>{
   let h1=c.createLinearGradient(0,h,0,0);h1.addColorStop(0,'#225bca');h1.addColorStop(.467,'#fbb735');h1.addColorStop(1,'#ee3f18');c.fillStyle=h1;c.fillRect(0,0,w,h)
   c.font='bold 101px Microsoft YaHei';c.textAlign='center';c.fillStyle='white';c.fillText('热',195,121);c.fillText('冷',195,588)})
 let bar=mesh(indicator,new T.PlaneGeometry(.968,1.635),new T.MeshBasicMaterial({map:grad,toneMapped:false}),0,1.364,.368)
 let ptr=box(indicator,ivory,0,1,.375,1.37,.058,.051,.018)
 act(t=>{ptr.position.y=.593+heat(t)*1.518;bar.visible=ptr.visible=!only})
 panel(indicator,0,.419,.768,'热像示意',teal,1.782)
 select(indicator,'热标尺','点按比较热点分布。')
 runPart(stick,'玻璃棒',3.63,0,0,-54,-51)
 select(a,'烧杯','点按更换传热条件，危险情形仅为示意。')
 select(probe,'温度计','温度计只提示相对趋势，拖动比较。',start)
 focus(bad?'表层热区':'传热',[bad?-.74:.16,2.035,0],.49,.214,.44)
 extra.diagram=t=>[heat(t),temperature(t),pour(t)]
 extra.rows=t=>[['初始液体',bad?'浓硫酸':'水'],['搅拌',stirredMode?'持续搅拌':'无'],['相对温度',t<.19?'初温':bad?'表面骤升':stirredMode?'整体升高':'局部偏高'],['判定',stirredMode?'规范演示':'危险，禁止']]
 extra.note=t=>bad?'严禁水入浓酸。表层少量水可能迅速沸腾，导致酸液飞溅。仅作警示。':v?'缺少搅拌时，局部热量积聚。必须缓慢加酸并不断搅拌。':'戴好护目镜，酸沿内壁缓慢入水并不断搅拌。暖色为热区示意。'
}
function homeAcids(){
 let o=setScene(1,11.028,6.113,2.121,.019,.334),open=t=>ease(t,.203,.787),names=['洁厕剂','柠檬','铅蓄电池'],acids=['盐酸','柠檬酸','硫酸'],words=['某产品标签','果肉和果汁','电解液']
 let matB=paint(0x0a6086),m=paint(0x17232b),shelf=linen(o,-.091,.051,9.947,4.222,0x285e62,-.082)
 let cleaner=group(o,-3.403,.202,0)
 lathe(cleaner,matB,0,0,0,[[0,0],[.759,0],[.881,.114],[.867,.4],[.877,1.919],[.791,2.107],[.654,2.192],[.376,2.423],[.314,2.651],[0,2.669]])
 tube(cleaner,matB,[[0,2.31,0],[.043,2.674,0],[.319,2.888,0],[.607,3.158,0]],.326)
 let nozzle=group(cleaner,.572,3.098,0);nozzle.rotation.z=-.831
 grip(nozzle,0,.189,0,.361,.409,yellow);cy(nozzle,yellow,0,.556,0,.363,.407,'y',.172)
 curved(cleaner,.884,1.233,1.419,2.896,(c,w,h)=>{
   c.fillStyle='#fff9eb';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#0e6793';c.fillRect(0,0,w,92)
   c.fillStyle='#fff';c.font='bold 52px Microsoft YaHei';c.fillText('洁 厕 剂',512,71);c.fillStyle='#18394b';c.font='bold 119px Microsoft YaHei';c.fillText('主要成分',512,h*.531)
   c.fillStyle='#ae3527';c.font='bold 96px Microsoft YaHei';c.fillText('盐酸  HCl',512,h*.835)})
 for(let j=0;j<6;j++)hoop(cleaner,matB,0,.174+j*.031,0,.867,.019)
 let fruit=group(o,-.788,.214,.432),peel=mat(0xf3b31a,.032,.617,{bumpMap:rough,bumpScale:.076}),pith=mtl(0xfff2b5)
 cy(fruit,ivory,0,.075,0,1.622,.144);hoop(fruit,brass,0,.16,0,1.574,.024)
 let intact=group(fruit,-.441,1.047,-.364)
 ball(intact,peel,0,0,0,.881,.873,1.064)
 let leaf=ball(intact,mtl(0x249234),-.51,.749,-.543,.548,.077,.246);leaf.rotation.z=.411;leaf.rotation.x=.179
 let lemon=group(fruit,.36,1.034,.837);lemon.rotation.y=-.151
 mesh(lemon,new T.SphereGeometry(.901,64,35,pi,pi),peel,0,0,0).scale.z=1.112
 cy(lemon,pith,0,0,.004,.841,.02,'z')
 let pulp=mat(0xffbc24,.042,.305,{bumpMap:rough,bumpScale:.015})
 for(let j=0;j<10;j++){
   let an=j*TAU/10
   mesh(lemon,new T.RingGeometry(.104,.749,29,1,an+.023,TAU/10-.046),pulp,0,0,.017)
 }
 let juice=seedMesh(lemon,752,mtl(0xffdc56),ballG,i=>{let a=i%10*TAU/10+.068+rand()*.474,r=.132+.546*sqrt(rand());return [r*cos(a),r*sin(a),.027,.062,.021,.016,.11,.086,a]})
 let pack=group(o,2.797,.21,-.112)
 box(pack,m,0,.183,0,3.804,.354,2.44,.127)
 box(pack,m,0,1.241,-1.069,3.647,2.172,.168,.051)
 for(let x of [-1.754,1.754])box(pack,m,x,1.38,0,.153,2.379,2.273,.043)
 for(let j=-2;j<=2;j++)box(pack,m,.687*j,1.333,0,.037,2.234,2.167,.022)
 for(let j=0;j<6;j++){
   let x=(j-2.5)*.694
   for(let i=0;i<5;i++){
     let l=x+(i-2)*.102,plateMat=i%2?iron:matB
     box(pack,i%2?iron:brick,l,1.242,.027,.071,1.753,1.812,.023)
     for(let y of [.677,1.259,1.869])box(pack,steel,l,y,.952,.072,.073,.067)
   }
   box(pack,glassMat(.24,0x75c4e4),x,1.203,.019,.648,1.872,2.079).renderOrder=9
   box(pack,steel,x,2.172,0,.539,.114,1.649,.019)
 }
 let cover=group(pack)
 box(cover,m,0,1.328,1.116,3.684,2.172,.157,.064)
 card(cover,0,1.394,1.197,3.268,1.484,'铅蓄电池','#15353d','#e9f4f0',.448)
 box(pack,m,0,2.674,0,3.942,.355,2.588,.071)
 for(let i=0;i<6;i++)grip(pack,(i-2.5)*.491,2.883,-.539,.151,.131,m)
 for(let d of [-1,1]){
   cy(pack,d===-1?red:navy,d*1.409,2.899,.577,.296,.139)
   cy(pack,steel,d*1.409,3.073,.577,.192,.241,'y',.173)
   label(pack,d===-1?'+':'−',d*1.408,2.68,1.307,.226,.223)
 }
 let plaque=card(pack,0,.456,1.208,2.991,.493,'电解液 · 含硫酸','#026456','#fffbf3',.732)
 let all=[cleaner,fruit,pack]
 for(let i=0;i<3;i++){
   let item=all[i],x=item.position.x,z=item.position.z
   let ref=panel
   act(t=>{let q=i===v?open(t):0
     item.position.z=z+.857*q
     item.rotation.y=(i===1?-.133:i===2?-.249:.951)*(1-q)
     if(i===1)lemon.rotation.x=-.776+.495*q
     if(i===2){cover.visible=q<.933;cover.position.y=-.035*q;cover.scale.y=1-.937*q;plaque.visible=q>.91&&!only}
   })
   if(i===v)runPart(item,names[i],i===1?.9:2.42,0,.11,i===0?47:-55,-67)
   else select(item,names[i],'点按查看这件物品。',()=>setOption(i))
 }
 extra.close=['标签','果肉','电解液'][v]
 extra.near=()=>[[ -3.403,1.411,.857*open(p),.47,.328,.171],[-.497,1.366,1.278,.497,-.217,.419],[2.797,1.622,.814,.587,-.097,.271]][v]
 extra.rows=t=>[['观察对象',names[v]],['查看',words[v]],['含有的酸',open(t)>.556?acids[v]:'待判断'],['证据来源','图 10-9']]
 extra.diagram=t=>[open(t),acids[v],words[v]]
 extra.note=t=>open(t)<.556?'先猜一猜，再借助标签、图示或剖面核对。':['图中这类洁厕剂含盐酸，其他产品应看标签。','切面显示果肉。由教材资料可知柠檬中含柠檬酸。','透明窗口显示铅蓄电池电解液的位置。仅观察模型，不拆实物。'][v]
}
