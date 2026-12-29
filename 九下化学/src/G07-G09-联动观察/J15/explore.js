function explore(){
 let o=setScene(0,12.389,7.41,2.351,.118,.453)
 let radius=v===1?2.751:2.20,x0=-3.022
 let base0=group(o,2.348,0,0);plate(base0,.417,0,5.083,3.867,navy)
 cy(base0,chrome,1.898,2.743,0,.08,4.912);grip(base0,1.898,3.738,0,.183,.478,teal)
 let fork=group(base0,0,2.386,0)
 lathe(fork,glassMat(.268),0,0,0,[[.081,-1.35],[.124,-1.35],[.124,0],[1.323,2.154],[1.297,2.154],[.051,.04]]).renderOrder=8
 hoop(fork,glassMat(.578),0,2.154,0,1.319,.044)
 cy(fork,steel,1.448,1.374,0,.053,.939,'x');hoop(fork,iron,0,1.374,0,.984,.057)
 let cup=vial(base0,-.758,.296,0,.949,1.466,'plain')
 linen(o,x0,0,5.394,5.39,0x105053,.038)
 let ring0=hoop(o,brass,x0,.206,0,2.106,.014)
 for(let i=0;i<16;i++){let a=group(o,x0,.207,0);a.rotation.y=i*pi/8;box(a,brass,2.263,0,0,i%4?.111:.253,.017,.026)}
 let seed=group(o,x0,.266,0),fold1=t=>ease(t,.018,.278),fold2=t=>ease(t,.286,.468),pop=t=>ease(t,.466,.646),lift=t=>ease(t,.669,.876),sink=t=>ease(t,.865,.979)
 act(t=>{seed.position.set(lerp(x0,2.348,lift(t))-.516*sin(fold2(t)*pi),.252+2.179*lift(t)+2.54*sin(pi*lift(t))+1.068*pop(t)*(1-lift(t))+(v===2?.213:0)*sink(t),0);seed.rotation.y=-.568*pop(t)+1.91*lift(t)})
 for(let n=0;n<4;n++){
 let a=new T.PlaneGeometry(1,1,42,9),pos=a.attributes.position,layer=n===0,front=n<2?1:-1,left=n%2?-1:1
 let mat0=mat(layer?0xfbe9c3:0xe3f4f6,.013,.91,{side:T.DoubleSide,bumpMap:rough,bumpScale:.007})
 let paper0=mesh(seed,a,mat0,0,0,0);paper0.frustumCulled=false
 let line=new T.BufferGeometry(),edge=new T.BufferAttribute(new Float32Array(43*3),3);line.setAttribute('position',edge)
 let arc=new T.Line(line,new T.LineBasicMaterial({color:layer?0xb16521:0x126ca0}));arc.frustumCulled=false;seed.add(arc)
 act(t=>{
 let u=fold1(t)*pi,d=fold2(t)*pi,b=pop(t),r0=radius+(v===2?-.084*sink(t):0)
 for(let i=0;i<pos.count;i++){
 let col0=i%43,h=floor(i/43),theta=col0*pi/84,R=r0*(h+.004)/9.004
 let x=R*left*cos(theta),z=R*front*sin(theta),y=.009*n
 if(front<0){y-=z*sin(u);z*=cos(u)}
 if(left<0){let tx=x*cos(d)+y*sin(d);y=y*cos(d)-x*sin(d)+.051*fold2(t);x=tx}
 let phi=2*theta,rr=R*.5+.007*n
 let q=lerp(x,rr*cos(phi),b),e=lerp(y,R*.8660254+.009*n,b),f=lerp(z,(layer?-1:1)*rr*sin(phi),b)
 pos.setXYZ(i,q,e,f);if(h===9)edge.setXYZ(col0,q,e+.011,f)}
 edge.needsUpdate=true;pos.needsUpdate=true;a.computeVertexNormals();a.computeBoundingSphere()
 mat0.color.set(layer?0xffedcb:0xe4f5f5).lerp(col(0xaad5df),v===2?0:ease(t,.91,1)*.614)})}
 let stick=stirred(fork,.412,.916,.153,2.915)
 stick.rotation.z=-.477
 act(t=>{
   stick.visible=t>.927
   let reach=ease(t,.927,.987)
   stick.position.y=.916+(v===2?.213:0)+1.87*(1-reach)
 })
 if(v!==2){
   stream(o,[[.445,5.351,.1],[1.602,5.203,.18],[2.344,3.569,.228]],t=>ease(t,.886,.95))
   let b=group(o,.441,5.338,.1)
   pipe(b,ivory,[[0,0,0],[-.381,.164,0],[-.971,.138,0],[-.971,-.373,0]],.058)
   cy(b,teal,-.971,-.461,0,.232,.225)
   cy(b,ivory,-.971,-1.117,0,.42,1.138)
   cy(b,ivory,-.971,-.556,0,.419,.14,'y',.241)
   hoop(b,teal,-.971,-1.586,0,.419,.014)
   panel(b,-.971,-1.053,.424,'蒸馏水',teal,.78)
   act(t=>{
     let reach=ease(t,.793,.886)*(1-ease(t,.95,1))
     b.position.set(.441-.45*(1-reach),1.687+3.651*reach,.1-2.35*(1-reach))
   })
 }
 let folded=group(o,x0,.234,.024)
 for(let j=0;j<2;j++){let a=group(folded);a.rotation.y=j*pi/2
 for(let i=-8;i<=8;i++)box(a,ivory,.236*i,.014,0,.113,.011,.019)}
 let ref=group(o,x0,.294,0)
 panel(ref,-1.246,.275,.929,'单层',navy,1.276);panel(ref,1.137,.275,.929,'三层',teal,1.276)
 for(let i=0;i<4;i++){let leaf=mesh(ref,new T.CircleGeometry(1.389,32,0,pi/2),i?paper:ivory,(i===0?-1.869:.006)+i*.19,.154+.047*i,0);leaf.rotation.x=-pi/2;leaf.rotation.z=-pi*.25}
 act(t=>{ref.visible=t>.805;folded.visible=t<.82})
 runPart(seed,'折纸',.354,0,0,-66,-62);select(fork,'漏斗','比较滤纸尺寸和润湿情况。');runPart(base0,'贴壁',4.261,.611,0,81,-42)
 focus('折痕',[x0,1.927,.021],.514,-.311,.702)
 extra.near=()=>p>.756?[2.33,3.949,.029,.453,.211,.713]:[x0,1.384,.027,.558,-.311,.673]
 extra.diagram=t=>[v];extra.rows=t=>[['动作',t<.278?'第一次对折':t<.467?'第二次对折':t<.65?'撑开':t<.894?'装入':'检查'],['厚度',t<.279?'一到两层':t<.499?'四层':'一层对三层'],['检查',t<.89?'尚未装好':v===0?'符合要求':v===1?'纸边高于斗口':'有空隙']]
}
