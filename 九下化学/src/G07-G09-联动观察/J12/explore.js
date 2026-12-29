function explore(){
 let o=sceneRoot;wide=14.86;span=8.38;az=-.069;alt=.092;aim=[0,3.283,0];extra.dark=true;extra.duration=8.7
 extra.quiz=[current().test,current().yes,current().no,current().why]
 let backdrop=inkTex(1540,918,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,200,h)
 ;['#8bd8cf','#247f89','#134a5c','#032337'].forEach((a,i)=>g.addColorStop([0,.32,.62,1][i],a));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<43;i++){let x=rand()*w,d=rand()*124+15;c.fillStyle='rgba(197,255,221,'+(.012+.046*rand())+')';c.beginPath();c.moveTo(x,0);c.lineTo(x+d,0);c.lineTo(x-d-340,h);c.lineTo(x-458,h);c.fill()}})
 scene.background=backdrop;extra.sky=backdrop;scene.environmentIntensity=.559;key.intensity=2.952;key.position.set(3,9,5)
 R.toneMappingExposure=.874
 let power=[1,0,1.724][v],depth=dial('取样相对深度',10,95,65,'%',5)
 let caustic=inkTex(768,768,(c,w,h)=>{
 c.fillStyle='#339aa5';c.fillRect(0,0,w,h)
 for(let i=0;i<860;i++){let x=rand()*w,y=rand()*h;c.strokeStyle=i%2?'#c0f3e57a':'#fffffb61';c.lineWidth=rand()*3+.4;c.beginPath();c.ellipse(x,y,rand()*76+11,rand()*17+7,rand()*.36,0,TAU);c.stroke()}})
 let roof=mesh(o,new T.PlaneGeometry(53,39,48,46),mat(0xb2f7ef,.08,.344,{map:caustic,side:T.DoubleSide,transparent:true,opacity:.713}),0,7.28,0)
 roof.rotation.x=pi/2;let pos=roof.geometry.attributes.position
 act(t=>{for(let i=0;i<pos.count;i++)pos.setZ(i,.135*sin(pos.getX(i)*1.72+pos.getY(i)*.924+t*16)+.09*cos(pos.getY(i)*3.114+t*31));pos.needsUpdate=true;roof.geometry.computeVertexNormals()})
 box(o,mat(0x576855,.02,.97,{map:caustic,bumpMap:rough,bumpScale:.228}),0,-.198,-1,51,.413,28)
 for(let i=0;i<2;i++){let stones=seedMesh(o,316,mat(i?0x516551:0x77705a,.05,.816,{bumpMap:rough,bumpScale:.129}),new T.IcosahedronGeometry(1,1));stones.update(n=>{let x=rand()*23-11,z=rand()*11-8,r=.053+rand()*(z<-2||abs(x)>5?.86:.137);return[x,.023,z,r*1.32,r*.731,r,rand(),n,rand()]})}
 for(let c=0;c<3;c++){let grass=seedMesh(o,158,mtl([0x1e6355,0x327e49,0x6b9b58][c]),new T.SphereGeometry(1,6,7))
 let seeds=range(158,i=>[i<114?rand()*30-15:(i%2?-1:1)*(5.78+rand()*2.44),i<114?-5-rand()*6:rand()*5-2,.43+rand()*(i<114?2.238:1.154),rand()])
 act(t=>grass.update(i=>{let [x,z,r,s]=seeds[i];return [x,r*.817,z,.041+.138*s,r,.047,.34*sin(i),s*2.4,.339*sin(i*34+7*t)+.13*power]}))}
 let rays=seedMesh(o,416,mat(0xc4f9ec,.06,.36,{transparent:true,opacity:.286,depthWrite:false}),ballG)
 act(t=>rays.update(i=>[(i*7.3%19)-10+1.34*t,.176+(i*.681+1.4*t)%6.819,-4.71+i*.739%9,.012+.017*sin(i)**2]))
 let disc=group(o,-2.319,.28,.18);cy(disc,black,0,0,0,1.294,.397);cy(disc,iron,0,.219,0,1.213,.131)
 for(let j=0;j<4;j++){hoop(disc,brass,0,.296,0,.221+j*.291,.028);for(let i=0;i<15;i++)cy(disc,rubber,(.339+j*.257)*sin(i*.419),.282,(.339+j*.257)*cos(i*.419),.041,.024)}
 tube(o,navy,[[-3.519,.384,.18],[-4.651,.24,.116],[-5.12,.544,-2.541],[-5.744,2.234,-3.548],[-5.788,8,-4.164]],.132)
 let cloud=seedMesh(disc,251,glassMat(.643,0x9cdaf2),ballG)
 act(t=>cloud.update(i=>{let f=(i*.6143+2.36*t)%1,r=(.042+.089*((i*.124)%1))*(1+.199*f);return[sin(i*5)*(.845+.322*f)+.226*sin(i+9*t),.333+6.61*f,.873*cos(i)-.295*sin(f*14),i>143*power||!power||f>t*2.359?0:r]}))
 let arrows=group(o)
 for(let i=0;i<9;i++){let a=group(arrows);cy(a,glow(0x9af6e5,.2),0,0,0,.096,.24,'y',.002,8)
 act(t=>{let b=i*TAU/9+t*power*4;a.visible=!!power&&!only&&labels;a.position.set(.569-2.681*cos(b),3.56+2.589*sin(b),-.664);a.rotation.z=-b})}
 let golden=mat(0xed942d,.183,.358),pale=mat(0x8cbba6,.36,.29)
 for(let i=0;i<10;i++){
 let a=group(o),m=i%3?golden:pale,d=i%2?1:-1
 ball(a,m,0,0,0,.764,.327,.181);ball(a,ivory,.163,-.137,0,.539,.194,.154)
 let tail=group(a,-.615);for(let sign of [-1,1]){
 ball(tail,m,-.229,sign*.127,0,.31,.106,.027).rotation.z=-sign*.62
 ball(a,black,.458,.086,sign*.139,.066);ball(a,paper,.483,.104,sign*.183,.027)
 ball(a,m,.064,-.098,sign*.168,.234,.06,.072).rotation.z=.42
 for(let h=0;h<4;h++)ball(a,mtl(i%3?0xa75120:0x307779),-.329+h*.159,.129,sign*.139,.037,.144,.023).rotation.z=.322}
 ball(a,m,-.153,.298,0,.299,.111,.032);a.scale.setScalar(i===0?1.39:.531+rand()*.413)
 act(t=>{a.position.set(1.134+4.46*sin(i*2.68+t*1.19),1.412+i*4.113%4.44+.241*sin(t*5+i),i===0?1.865:-1.71-.755*cos(i));a.rotation.y=cos(i*2.68+t*1.19)>0?.154:pi-.154;tail.rotation.y=.518*sin(t*56+i)})}
 let probe=group(o,4.697,0,.913)
 cy(probe,orange,0,.488,0,.307,1.436);for(let r of [-.195,.033,.959,1.19])cy(probe,navy,0,r,0,.317,.086)
 cy(probe,steel,0,-.422,0,.219,.378);cy(probe,blue,0,-.636,0,.17,.052)
 let cable=cy(o,rubber,4.697,0,.913,.048,1)
 act(t=>{probe.position.y=7.253-depth()*.066;cable.scale.y=8.64-probe.position.y;cable.position.y=probe.position.y+1.234+cable.scale.y*.5})
 guided(probe,'取样深度',depth,'%',10)
 probe.userData.hot.vertical=true
 probe.userData.hot.hint='上下拖动探头，比较不同深度的水。'
 extra.inherit=true
 runPart(disc,'曝气盘',.32,.341,.283,-77,-52);select(cloud.b,'气泡','点按切换曝气量。');tag(probe,'取样',-.56,.077,0,38,-73,()=>setOption((v+1)%3))
 focus('气泡群',[-2.32,2.94,.12],.485,.156,.149)
 extra.oxygen=(t,z)=>.716-.504*z+(.142+.36*z)*(1-Math.exp(-power*t*1.719))
 let oxygen=t=>extra.oxygen(t,depth()*.01)
 extra.diagram=t=>[depth(),oxygen(t)];extra.rows=t=>[['探头位置',depth()<37?'表层':depth()<69?'中层':'近底层'],['示例溶氧',oxygen(t)<.381?'较少':oxygen(t)<.594?'中等':'较多'],['氧溶解度','条件不变'],['曝气量',opt()]]
 if(power)extra.bubble={x:-2.54,radius:1.92}
 extra.micro=t=>{
   const particles=[]
   if(power){
     // Keep the identities of the crossing molecules stable when scrubbing.
     for(let i=0;i<8;i++){
       const angle=i*2.4, radius=.49+.72*(i%4)/3
       const cross=i<round(power*4)?ease(t,.041*i,.54+i*.049):0
       const x=lerp(-2.54+radius*cos(angle),.18+(i%3)*1.49,cross)
       const y=lerp(radius*sin(angle),1.48-1.37*floor(i/3),cross)
       particles.push(['O2',x,y,.54*cos(i),.58,.58,angle])
     }
   }
   // The pool already contains dissolved oxygen before the pump starts.
   const initial=round(oxygen(0)*5)
   for(let i=0;i<4;i++){
     const x=power?3.8-i*.79:-3.34+i*2.35
     particles.push(['O2',x,-1.6+(i*1.07)%3.57,.32,i<initial?.59:0,.79,i])
   }
   for(let i=0;i<20;i++){
     const x=power?-.23+i%5*1.06:-3.78+i%5*1.84
     particles.push(['W',x+.23*sin(i+7*t),-1.9+1.21*floor(i/5)+.21*cos(i),-.72+.46*sin(i),.498,.69,i])
   }
   return {title:power?'气泡边界':'水中取样',keys:['O2','W'],particles,
     text:power?'蓝色球面是气泡边界。追踪一对红球，观察它进入水中。':'气泵关闭，水中仍有溶解的氧分子。'}
 }
}
