// Thin glass tube, rubber coupler and traceable moving gas. Reuse only the
// chemical evidence effects in the separate processed-food investigation.
function gasTrail23(parent,radius,low,H,fn,amount=44,offset=0){
 let seeds=range(amount,()=>[rand(),rand(),rand(),rand()])
 let h=seedMesh(parent,amount,glassMat(.471,0xf2fcff,.97),ballG)
 h.b.renderOrder=9
 act(t=>{
   let power=clamp(fn(t))
   h.b.visible=power>.003
   if(!h.b.visible)return
   h.update(i=>{
     let [a,b,c,m]=seeds[i],f=(a+t*(4.27+b*3.7))%1,q=.73*b+.13
     let r=radius*(.051+.103*m)*(.688+.38*f)*clamp(power*2-c)
     return [offset+radius*q*sin(c*6.28+.238*sin(f*7)),low+H*f,radius*q*cos(c*6.28+.21*sin(f*8)),r]
   })
 })
}
function lime23(container,r,h,get,init=.027){
 let li=fluid(container,r,h,0xbddeea,.292,init,true)
 // A dark laboratory card makes fine white precipitate perceptible against the room.
 let shade=group(container,0,0,-r*1.36)
 box(shade,navy,0,(h+.794)/2,0,r*2.53,h+.794,.087,.034)
 for(let side of [-1,1]){
   cy(shade,brass,side*r*1.184,(h+.794)*.5,.016,.046,h+.792)
   screw(shade,side*r*1.136,h+.667,.038,.044,'z')
 }
 let milkFilm=mesh(li.a,li.liquid.geometry,new T.MeshStandardMaterial({color:0xfffffa,roughness:.962,metalness:0,transparent:true,opacity:0,depthWrite:false}))
 milkFilm.scale.set(.981,.994,.981);milkFilm.renderOrder=6
 act(t=>{let u=get(t);milkFilm.material.opacity=.977*ease(u,.013,.871);milkFilm.visible=u>.016})
 let seed=range(329,()=>[rand(),rand(),rand(),rand()]),m=mat(0xfffcf1,.028,.832,{transparent:true,opacity:.699,depthWrite:false})
 let mist=seedMesh(container,seed.length,m,new T.DodecahedronGeometry(1))
 mist.b.renderOrder=8
 let pale=col(0xc0e0ef),clouded=col(0xfffef6)
 act(t=>{
   let q=get(t)
   li.m.color.copy(pale).lerp(clouded,q);li.m.opacity=.194+.582*q
   li.top.material.color.copy(li.m.color)
   mist.b.visible=q>.012
   if(mist.b.visible)mist.update(i=>{
     let [a,b,c,d]=seed[i],u=ease(q,a*.661,.31+a*.687)
     let y=r*.203+(h-r*.321)*b,rr=r*sqrt(c)*.87*min(1,sqrt(2*y/r-(min(y/r,1))**2))
     let f=d*TAU+t*3.433,s=(.022+.059*c)*u
     return [rr*sin(f),init+y-.069*sin(4*f),rr*cos(f),s,s*1.211,s]})
 })
}
function glassLine23(o,pts,fn,r=.117){
 let path=new T.CatmullRomCurve3(pts.map(a=>V(...a))),m=tube(o,glassMat(.361,0xe3f8fa,.847),pts,r,108)
 m.renderOrder=10
 tube(o,glassMat(.218),pts,r*.697,99).renderOrder=10
 let trace=seedMesh(o,7,glow(0xf0a329,.354),ballG)
 act(t=>{
   let f=fn(t)
   trace.b.visible=f>.001&&f<.999&&!only
   if(trace.b.visible)trace.update(i=>{let s=(f-i*.072)/.565,q=path.getPointAt(clamp(s));return [q.x,q.y,q.z,s>0&&s<1?r*.485:0]})
 })
 return m
}
function acidGas23(){
 let o=setScene(2,10.841,7.834,3.282,-.146,.212)
 let names=['碳酸钠','碳酸氢钠','碳酸钙','氯化钠'],fm=['Na₂CO₃','NaHCO₃','CaCO₃','NaCl']
 let leak=dial('接头移开',0,1,0,' cm')
 extra.inherit=true
 let pour=t=>ease(t,.05,.174),lock=t=>ease(t,.191,.347)
 let gas=t=>v===3?0:ease(t,.138,.68),reaction=t=>v===3?0:ease(t,.108,.215)*(1-ease(t,.583,.86))
 let route=t=>leak()||v===3?0:ease(t,.348,.799),cloud=t=>leak()||v===3?0:ease(t,.516,.864)
 let carrier=plate(o,-2.546,.017,4.646,3.026,navy)
 box(carrier,graphite,0,.327,0,4.348,.121,2.836,.06)
 let rod0=group(o,-4.038,0,-.404)
 cy(rod0,brass,0,.491,0,.295,.334);cy(rod0,chrome,0,3.49,0,.102,6.013)
 for(let y of [3.628,6.499])hoop(rod0,iron,0,y,0,.103,.039)
 let clamp0=group(rod0,0,3.651,0)
 cy(clamp0,iron,0,0,0,.183,.911,'z')
 cy(clamp0,brass,0,0,.538,.232,.162,'z')
 grip(clamp0,0,0,.665,.186,.168,navy).rotation.x=pi/2
 cy(clamp0,chrome,.521,0,.386,.096,1.076,'x')
 let tubeA=vial(o,-2.071,.404,0,.889,4.833,'tube'),tubeB=vial(o,2.417,.303,0,.998,4.222,'tube')
 let ring=group(o,-2.071,3.657,.006)
 for(let side of [-1,1]){
   let pts=range(29,i=>[-1.091+1.761*i/28,0,side*.952*sqrt(max(0,1-((i/28-.592)*1.602)**2))])
   tube(ring,steel,pts,.117)
   tube(ring,teal,pts.slice(14),.128)
 }
 cy(ring,brass,-1.097,0,0,.106,.544,'z')
 let base0=plate(o,2.452,0,3.591,3.043,teal)
 cy(base0,rubber,0,.373,0,.866,.153)
 for(let d of [-1,1]){
   cy(base0,brass,d*1.306,1.874,-.221,.076,3.207)
   cy(base0,navy,d*1.306,.486,-.221,.151,.318)
   cy(base0,steel,d*1.126,3.344,-.219,.088,.403,'x')
 }
 hoop(base0,teal,-.028,3.34,0,1.084,.081)
 let cell=fluid(tubeA,.841,1.623,0xbcdde6,.366,.044,true)
 let salt=seedMesh(tubeA,v===2?11:157,v===2?paper:snow,v===2?new T.DodecahedronGeometry(1):cube)
 let initial=range(v===2?11:157,i=>[rand(),rand(),rand(),rand()])
 act(t=>{
   cell.a.scale.y=max(.01,pour(t));cell.a.visible=pour(t)>.039
   salt.update(i=>{
     let [a,b,q,l]=initial[i],r=sqrt(q)*.527
     let rem=v===3?1-ease(t,.147,.581):1-.804*gas(t)
     let rad=(v===2?.191:.052)*(1+.72*l)*rem
     return [r*cos(a*TAU),.157+b*(v===2?.497:.376)*rem+.21*q,r*sin(a*TAU),rad,rad*(v===2?1.117:.79),rad,a,b*8,q*6]})
 })
 let tool=group(o,-2.071,5.562,0)
 let pear=pipette(tool,0,0,0,-.279);pear.rotation.z=-.324
 let line=cy(pear,glassMat(.658,0x8dd0e7),0,.791,0,.067,.659)
 act(t=>{
   tool.visible=t<.23;tool.position.x=-2.071+1.953*ease(t,.17,.23)
   tool.position.y=5.582+1.54*ease(t,.17,.23);line.scale.y=max(.01,1-pour(t))
 })
 stream(o,[[-2.07,5.595,0],[-2.073,4.167,0],[-2.03,2.343,0],[-2.06,1.151,0]],pour,glassMat(.412,0xabdbf9),.05)
 let stopper=group(o)
 cy(stopper,rubber,0,-.068,0,.726,.602,'y',.894)
 cy(stopper,black,0,.264,0,.954,.133);hoop(stopper,brass,0,.317,0,.865,.046)
 let leftTube=[[-2.071,4.804,0],[-2.071,6.209,0],[-2.012,6.427,0],[-1.914,6.513,0],[-1.682,6.571,0],[-.211,6.571,0]]
 let rightTube=[[.201,6.571,0],[2.018,6.571,0],[2.289,6.525,0],[2.409,6.379,0],[2.417,6.125,0],[2.417,1.002,0]]
 let outlet=t=>!leak()&&v!==3?ease(t,.393,.812):0
 let from=glassLine23(stopper,leftTube.map(([x,y,z])=>[x+2.071,y-5.247,z]),t=>v===3?0:ease(t,.332,.671),.119)
 let to=glassLine23(o,rightTube,outlet,.122)
 let bridge=group(o,.004,6.571,0)
 cy(bridge,teal,0,0,0,.178,.882,'x')
 for(let s of [-1,1]){cy(bridge,brass,.336*s,0,0,.187,.067,'x');cy(bridge,rubber,.311*s,0,0,.191,.043,'x')}
 act(t=>{
   let u=lock(t)
   stopper.position.set(-2.071-1.043*(1-u),5.247+.422*(1-u),-.938*(1-u))
   bridge.position.x=.004-.781*leak()-.669*(1-u);bridge.visible=u>.966
 })
 gasTrail23(tubeA,.746,.486,1.171,reaction,53)
 lime23(tubeB,.948,2.029,cloud)
 gasTrail23(tubeB,.814,.762,1.213,t=>leak()||v===3?0:ease(t,.491,.586)*(1-ease(t,.734,.934)),31)
 let sample=group(o,-2.486,.524,1.451)
 panel(sample,0,0,.096,fm[v]+'   0.5 g',navy,3.192)
 panel(o,2.416,.544,1.478,'石灰水',teal,2.815)
 let badge=group(o,4.631,.136,-.646)
 let acid=bottle(badge,0,0,0,.596,2.654,'稀盐酸','HCl',0x895438,wine)
 let base1=cy(o,graphite,4.631,.075,-.646,.675,.149)
 runPart(stopper,'橡胶塞',.193,0,0,-64,-55)
 select(tubeA,'样品','点按换样，拖动追踪反应进度。')
 select(sample,'取样','换样并保持其他条件。')
 select(tubeB,'检验管','拖动观察通气后石灰水的变化。',start)
 select(acid,'稀盐酸','拖动观察加酸和反应。',start)
 guided(bridge,'接头',leak)
 select(to,'导气管','点按检查气路连接。',()=>{halt();leak.set(1-leak())})
 focus('检验管',[2.411,1.615,.051],.381,-.171,.266)
 extra.micro=t=>{
   if(v===3){
     let u=ease(t,.089,.579)
     return {title:'氯化钠对照',text:'离子在水中分散，没有 CO₂ 生成。',wet:t>.128,keys:['Na','Cl','HI'],
       particles:range(12,i=>{
         let j=i%4,d=floor(i/4)
         if(d===2)return [j%2?'Cl':'HI',(j-1.5)*1.689,1.513,.11,u,.416]
         return [(j+d)%2?'Cl':'Na',(j-1.5)*(1+1.129*u),-.72+(d-.5)*(.932+.716*u),.25*i%1,.939,.539*u]
       })}
   }
   let acid=v===1?1:2,unit=v===1?'HC3':'C3',a=ease(t,.143,.437),r=ease(t,.364,.708),arr=[]
   for(let j=0;j<2;j++){
     let x=(j-.5)*4.341,b=t>.331+j*.061
     arr.push([b?'G':unit,x+.262*sin(t*17+j),-.524+2.138*r,.255*j,b?.909:.971,.236,-.06+.17*sin(t*6)])
     for(let n=0;n<acid;n++)arr.push([n?'HI':b?'W':'HI',x+(n-.5*(acid-1))*(1.933-1.158*a),b&&!n?-.567:(1.544-1.449*a),-.127,n&&b?0:b?.834:1.132,.128])
   }
   return {title:'样品中的碳',keys:[unit,'HI','G','W'],wet:t>.121,particles:arr,text:t<.326?'追踪碳，注意靠近的 H⁺ 数目。':'CO₂ 从溶液中逸出，省略旁观离子。'}
 }
 extra.diagram=t=>[gas(t),cloud(t),lock(t),route(t),leak(),pour(t)]
 extra.rows=t=>[['样品',fm[v]],['反应管',gas(t)>.015?'有气泡':'无明显气泡'],['气路',lock(t)<.953?'尚未接好':leak()?'有间隙':'接通'],['石灰水',cloud(t)>.036?'变浑浊':'仍澄清']]
 let eq=['Na₂CO₃ + 2HCl = 2NaCl + H₂O + CO₂↑','NaHCO₃ + HCl = NaCl + H₂O + CO₂↑','CaCO₃ + 2HCl = CaCl₂ + H₂O + CO₂↑','氯化钠与稀盐酸混合，没有明显气泡。']
 extra.note=t=>t<.352?'取 0.5 g 样品，加入 2 mL 稀盐酸，随即塞紧。':leak()?'接头有空隙，气体未按预定路线到达检验管。':t<.751||v===3?eq[v]:'CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O。石灰水出现白色浑浊。'
 extra.more=eq[v]+'。橙点用于标记气流路径。接头有间隙时按导气中断示意。观察通入适量气体的阶段，不推算反应程度或气体体积。'
}
// Physical cross section of a cracker. The crack faces, pits, mold dimples,
// scalloped sides and upper crust are geometry, with no image warping.
function crumbGeometry(parent,sign,pores,fieldLevel,brown){
 const w=4.696,depth=2.376,unit=group(parent),n=134
 const crust=mat(0xffffff,.018,.716,{vertexColors:true,roughnessMap:rough,bumpMap:rough,bumpScale:.038,side:T.DoubleSide})
 const inside=mat(0xffffff,.016,.864,{vertexColors:true,roughnessMap:rough,bumpMap:rough,bumpScale:.058,side:T.DoubleSide})
 // Shared fracture edges recombine when both halves return to the start.
 function crack(x){return .034*sin(13*x)+.018*sin(24*x+2)+.015*sin(37*x-.55)+.006*sin(92*x)}
 function shape(x,v){
   let d=abs(x)*2/w
   let h=.96+.027*sin(4*x+v*2.732)+.019*sin(x*9.171+4*v)+.038*sin(2.723*x-1.63*v)
   h-=.186*pow(d,13)+.162*pow(v,14)
   let X=x*(1-.024*pow(d,4)*(.5+.5*cos(18*pi*v))-.038*pow(d,11)*pow(v,10))
   let Z=lerp(crack(x)*sign,-depth+.09*(.53+.47*cos(13*pi*x/w))+.117*pow(d,9),v)
   return [X,h,Z]
 }
 function region(g,mat0,tint){
    let colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    g.setAttribute('color',colors)
    let obj=mesh(unit,g,mat0)
    obj.frustumCulled=false
    return [g.attributes.position,colors]
 }
 const G=new T.PlaneGeometry(w,1,n,54)
 const [P,U]=region(G,inside)
 // A field of nonuniform, non-circular air cells. Their depressions open into
 // the break and grow independently instead of stretching a painted texture.
 const voids=[]
 for(let j=0;j<795;j++){
   let x=(rand()-.5)*(w-.17),y=.092+.764*rand(),s=rand()
   let rx=j<55?.108+.162*s:.028+.083*s
   let ry=rx*(.41+.474*rand()),ang=(rand()-.5)*.852
   if(y-ry<.079||y+ry>.896||abs(x)+rx>w*.495)continue
   if(voids.some(([a,b,w,h])=>((a-x)/(rx+w))**2+((b-y)/(ry+h))**2<.991))continue
   voids.push([x,y,rx,ry,.65*rx+.15*rand(),cos(ang),sin(ang)])
   if(voids.length>123)break
 }
 let T0=col(0xecd1a1),T1=col(0xffdd92)
 let chart=range(P.count,i=>{
   let x=P.getX(i),v=P.getY(i)+.5,[X,h,Z]=shape(x,0),D=10,l=0
   for(let [px,py,rx,ry,w,a,b]of voids){
     let dx=x-px,dy=v-py
     let rr=(((dx*a+dy*b)/rx)**2+((dy*a-dx*b)/ry)**2)
     if(rr<D){D=rr;l=w}
   }
   let noise=.019*sin(x*48.122+v*48.29)+.012*cos(x*18+v*21)+.016*(rand()-.5)
   return [X,v*h,Z+noise,sqrt(D)*(.979+.068*sin(11*x+34*v)+.081*rand()),l,.61+.42*rand(),ease(abs(v-.5),.36,.499)]
 })
 let last=NaN
 function recolor(s,hot){
   let stamp=round(s*105)+round(hot*51)*1000
   if(stamp===last)return
   last=stamp
   let grow=.12+.892*s
   for(let i=0;i<P.count;i++){
     let [x,y,z,d,r,f,e]=chart[i],a=clamp(d/grow),b=sqrt(max(0,1-a*a))
     let cut=b*r*(.239+.918*s)
     P.setXYZ(i,x,y,z-cut)
     let dark=(1-.865*clamp(b*1.072)*(.758+.249*s))*(1-.326*hot*e)*f
     let edge=1+.146*ease(d/grow,.769,.954)*(1-ease(d/grow,1,1.119))
     U.setXYZ(i,dark*edge,dark*(.793-.12*hot-.12*b)*edge,dark*(.435-.131*hot-.127*b)*edge)
   }
   P.needsUpdate=U.needsUpdate=true;G.computeVertexNormals()
 }
 // Upper crust with a regular pattern of docking marks which is deliberately
 // different from the irregular leavening cells visible inside.
 const top=new T.PlaneGeometry(w,depth,n,67)
 let [B,C]=region(top,crust)
 for(let i=0;i<B.count;i++){
   let x=B.getX(i),v=.5-B.getY(i)/depth,[X,h,Z]=shape(x,v)
   let dmin=99
   for(let u=0;u<6;u++)for(let k=0;k<3;k++){
    let d=(x-(u-2.5)*.722)**2+(v*depth-(k+.5)*.761)**2
    dmin=min(dmin,d)
   }
   let pit=Math.exp(-dmin*122),sine=sin(x*6.41+v*9.23)*cos(x*9.463-1.783*v)
   let hill=.025*sine+.016*cos(v*27+2*x)*sin(v*35-14*x)
   let border=clamp(pow(abs(x)*2/w,16)+pow(v,16))
   B.setXYZ(i,X,h+hill+.021*(rand()-.5)-.249*pit,Z)
   let f=(.89+.19*rand()+.056*sine)*(1-.892*pit)*(1-.34*border)
   C.setXYZ(i,f,f*(.841-.243*border-.339*pit),f*(.582-.244*border-.231*pit))
 }
 top.computeVertexNormals()
 for(let d of [-1,1,0]){
   let pane=new T.PlaneGeometry(1,1,d?67:n,9),[L,O]=region(pane,crust)
   for(let i=0;i<L.count;i++){
      let v=L.getX(i)+.5,h=L.getY(i)+.5
      let [x,y,z]=shape(d?d*w*.5:(v-.5)*w,d?v:1)
      L.setXYZ(i,x,y*h,z)
      let f=(.634+.392*rand())*(1-.224*sin(15*h)**2)
      O.setXYZ(i,f,f*.687,f*.448)
   }
   pane.computeVertexNormals()
 }
 const bottom=new T.PlaneGeometry(w,depth,n,24)
 let [D,F]=region(bottom,crust)
 for(let i=0;i<D.count;i++){
   let [x,h,z]=shape(D.getX(i),.5-D.getY(i)/depth)
   D.setXYZ(i,x,0,z);F.setXYZ(i,.58,.41,.27)
 }
 bottom.computeVertexNormals()
 let crumbs=seedMesh(unit,292,mtl(0xdbaf68),new T.DodecahedronGeometry(1),i=>{
   let x=(rand()-.5)*w,[X,y,z]=shape(x,0),s=.008+.026*rand();return [X,rand()<.5?.024:y-.052,z+.015,s,s*.822,s*.73,rand()*2,rand()*4,x]})
 crumbs.b.castShadow=true
 let bake1=col(0xf6dbab),bake2=col(0xdd7a22)
 act(t=>{
   let r=fieldLevel(t),hot=brown(t)
   recolor(r,hot)
   crust.color.copy(bake1).lerp(bake2,hot)
   unit.scale.y=.452+.649*r+.045*hot
   let f=ease(t,.386,.81)
   
   let theta=sign*(pi/2-1.396*f)
   unit.rotation.y=theta
   unit.position.set(-sign*(cos(theta)*w*.5+.296*f),.393,1.561*f-.171)
 })
 return unit
}
function biscuit23(){
 const o=setScene(1,11.86,6.585,1.423,-.074,.478)
 let pan=plate(o,0,.095,11.032,6.381,graphite)
 box(pan,iron,0,.299,0,10.896,.093,6.281,.043)
 let cloth=inkTex(950,570,(c,w,h)=>{
   c.fillStyle='#c49968';c.fillRect(0,0,w,h)
   for(let j=0;j<4906;j++){let a=rand()*w,b=rand()*h;c.fillStyle=j%2?'#55351a20':'#fffddb1b';c.fillRect(a,b,rand()*6,.9)}
   for(let j=0;j<90;j++){
     let x=rand()*w,y=rand()*h,r=12+rand()*52,b=c.createRadialGradient(x,y,1,x,y,r)
     b.addColorStop(0,'#77522928');b.addColorStop(1,'#8c704000')
     c.fillStyle=b;c.fillRect(x-r,y-r,r*2,r*2)
   }
 })
 box(pan,mat(0xfffcf7,.015,.78,{map:cloth,bumpMap:cloth,bumpScale:.007}),0,.366,0,10.766,.032,6.092,.013)
 for(let d of [-1,1]){
   box(pan,iron,0,.434,d*3.056,10.996,.218,.141,.064)
   box(pan,iron,d*5.416,.434,0,.145,.218,6.058,.062)
   tube(pan,steel,[[d*5.421,.395,-1.092],[d*5.815,.429,-.969],[d*5.832,.453,0],[d*5.824,.456,.968],[d*5.409,.423,1.016]],.093)
 }
 let gas=t=>v===0?ease(t,.073,.497):v===1?ease(t,.23,.703):0
 let fields=t=>v===2?.224*ease(t,.254,.754):.064+.924*gas(t)
 let baked=t=>ease(t,.327,.925)
 let pieA=crumbGeometry(o,1,true,fields,baked),pieB=crumbGeometry(o,-1,true,fields,baked)
 let spill=seedMesh(pan,208,mtl(0xc67a31),new T.DodecahedronGeometry(1)),points=range(208,i=>[rand(),rand(),rand(),rand()])
 act(t=>spill.update(i=>{
   let [x,s,a,l]=points[i],u=ease(t,.399+a*.371,.648+a*.305),r=(.019+.069*s*s)*u
   let X=(i%2?1:-1)*(x*4.916)*u,Z=1.586+l*1.318
   return [X,.386+r*.341+abs(sin(8*u))*(1-u)*.521,Z,r,r*.55,r*.77,x*9*u,s,i*.931]
 }))
 let rear=group(o,-3.787,.399,-1.978)
 for(let i=0;i<4;i++){
   let biscuit=group(rear,.064*sin(4*i),.147+i*.28,.081*cos(7*i));biscuit.rotation.y=.141*i
   box(biscuit,mtl(0xd18f36),0,0,0,1.88,.306,1.604,.147)
   for(let j=0;j<4;j++)for(let m=0;m<3;m++)ball(biscuit,soil,(j-1.5)*.423,.153,(m-1)*.426,.039,.016,.039)
 }
 let bowl=group(o,3.897,.396,-1.912)
 lathe(bowl,ivory,0,0,0,[[0,0],[.632,0],[.873,.221],[1.042,.782],[.954,.801],[.736,.345],[0,.156]])
 hoop(bowl,teal,0,.732,0,1.026,.036);hoop(bowl,teal,0,.548,0,.971,.018)
 let flour=bed(bowl,.737,.433,244,snow,.102)
 let grain=cy(bowl,snow,0,.423,0,.808,.253)
 if(v===2)grain.visible=flour.visible=false
 let spoon=group(bowl,-.044,.596,0)
 ball(spoon,steel,0,0,0,.298,.062,.248)
 rod(spoon,[oak,steel,oak][v],[.128,.014,0],[1.113,.629,-.312],.079,.108)
 panel(bowl,0,.327,.967,v===2?'空白组':'小苏打',teal,1.622)
  // The two routes are separate recipes. A cut lemon stands for an acidic
 // ingredient. The thermometer in the second treatment marks heat only.
 if(v===0){
   let bench=group(o,0,0,-4.34)
   box(bench,oak,0,.204,0,4.724,.394,2.139,.096)
   contact(bench,0,.015,0,6.13,3.1)
   let lemon=group(o,-1.249,1.316,-4.337)
   lemon.rotation.set(-.31,.126,-.191)
   let rind=mat(0xfebf10,.018,.628,{bumpMap:rough,bumpScale:.077})
   mesh(lemon,new T.SphereGeometry(.901,56,29,pi,pi),rind,0,0,0).scale.z=.905
   cy(lemon,ivory,0,0,.012,.868,.032,'z')
   let juice=mtl(0xf2b826)
   for(let j=0;j<10;j++)mesh(lemon,new T.RingGeometry(.094,.76,22,1,j*TAU/10+.022,TAU/10-.044),juice,0,0,.034)
   let cells=seedMesh(lemon,574,mtl(0xfde26f),ballG,i=>{
     let a=i%10*TAU/10+.062+rand()*.472,r=.132+.566*sqrt(rand())
     return [r*cos(a),r*sin(a),.052,.062,.017,.012,.02,.047,a]
   })
   let cup=vial(o,.969,.414,-4.361,.743,1.937,'plain')
   fluid(cup,.693,1.104,0x91cce4,.412)
   hoop(cup,teal,0,1.753,0,.75,.027)
   select(lemon,'酸性配料','柠檬含柠檬酸，示意酸性配料。点按换受热组。',()=>setOption(1))
   select(cup,'水','拖动回看遇水后生成气体的过程。',start)
 }else{
   let gauge=group(o,-.377,0,-3.774);contact(gauge,0,.014,0,3.074,2.022)
   box(gauge,graphite,0,.108,0,2.119,.229,.984,.079)
   cy(gauge,steel,0,1.136,0,1.003,.367,'z')
   ring(gauge,chrome,0,1.136,.216,.946,.044)
   cy(gauge,ivory,0,1.136,.207,.914,.052,'z')
   for(let j=0;j<21;j++){
     let x=(j-10)*.201
     box(gauge,j>14?wine:navy,.798*sin(x),1.136+.798*cos(x),.247,.033,j%5===0?.194:.094,.029).rotation.z=-x
   }
   let hand=group(gauge,0,1.136,.331)
   rod(hand,red,[0,-.118,0],[0,.742,0],.056,.024)
   cy(hand,steel,0,0,.032,.102,.048,'z')
   label(gauge,'受 热',0,.803,.264,.957,.269,'#083e51')
   act(t=>hand.rotation.z=1.874-3.542*ease(t,.035,.631))
   select(gauge,'加热状态','拖动观察试样受热，指针为趋势示意。',start)
 }

 let name=v===0?'酸料遇水':v===1?'加热分解':'不加小苏打'
 runPart(pieA,'剖开',.608,0,.02,-41,-76)
 select(pieB,'气孔','拖动观察断面变化。',start)
 select(pan,'烤盘','点按切换配料和产气条件。')
 select(bowl,'配料','点按比较两种产气途径和空白。')
 select(rear,'成品','点按直接查看烘焙后的断面。',()=>seek(1))
 focus('剖面',[-2.519,1.147,1.471],.382,.192,.147)
 extra.near=()=>{
   let f=ease(p,.386,.81),q=pi/2-1.396*f
   return [-(cos(q)*2.347+.297*f),.726+.244*fields(p),1.514*f-.172,.489-.113*f,.174,.182+.541*(1-f)]
 }
 extra.diagram=t=>[gas(t),fields(t),baked(t),ease(t,.386,.81)]
 extra.rows=t=>[['配料条件',name],['小苏打',v===2?'未加入':gas(t)<.045?'未反应':gas(t)>.96?'已反应':'反应中'],['由此生成 CO₂',gas(t)>.07?'有':'未见'],['剖面',t<.448?'尚未剖开':v===2?'孔小而少':'可见较大气孔']]
 if(v!==2)extra.micro=t=>{
    let u=gas(t),r=ease(u,.332,.739),go=u>.469,particles=[]
    for(let j=0;j<2;j++){
      let s=j?1:-1,x=s*1.834
      particles.push([go?'G':'HC3',x+.412*r*s,-.509+1.873*r,.357*sin(t*8+j),go?.809:.876,.295,.39*s])
      particles.push([go?(v?'C3':'W'):v===0?'HI':'HC3',x-.32*s,go?-.627:1.111-r,.07,go?.814:v===0?1.421:.762,.57,.38])
      if(v===1)particles.push(['W',x+.992*s,-1.53,.25,go?.733:0,.366,.247])
    }
    return {title:v===0?'酸性配料':'受热分解',wet:false,keys:v===0?['HC3','HI','G','W']:['HC3','C3','G','W'],particles,
     text:v===0?(go?'CO₂ 留在面坯气泡中，另有水生成。':'HCO₃⁻ 与酸性配料提供的 H⁺ 接近。'):(go?'碳分别进入 CO₂ 和碳酸根，省略 Na⁺。':'每两份 HCO₃⁻ 受热分解，省略 Na⁺。')}
 }
 extra.note=t=>v===2?'不加小苏打仍可能有少量孔隙，来自原有空气或水蒸气。':t<.72?v===0?'HCO₃⁻ + H⁺ → CO₂↑ + H₂O。此组酸料足量，先遇水反应。':'2NaHCO₃ 受热生成 Na₂CO₃、H₂O 和 CO₂。':'切面中的孔隙来自气泡。规则的表面压孔来自模具，注意区分。'
 extra.more='配套课件第 20—22、30—31 张。柠檬代表含有机酸的配料，温度表只示意受热趋势。两条路径分开观察。上方规则压孔与剖面不规则气孔成因不同。示意模型放大了面坯厚度和孔隙，不代表配方或实际出气量。'
}
function crumbTest23(){
 let o=setScene(3,13.697,7.46,2.487,-.126,.269)
 let crush=t=>ease(t,.012,.205),mix=t=>ease(t,.142,.283),arrive=t=>ease(t,.279,.373),filter=t=>ease(t,.341,.527),take=t=>ease(t,.519,.64)
 let supplied=t=>ease(t,.596,.707),gas=t=>v===2?0:ease(t,.643,.855),test=t=>v===2?0:ease(t,.754,.932)
 let bench=group(o,0,0,-.051)
 let source=group(bench,-4.981,.197,.314)
 linen(bench,-4.838,.207,3.545,4.287,0x28675e,.07)
 let dish=porcelain23(source,0,.002,0,1.536,1.342,navy)
 let pestle=group(dish,0,.456,0)
 lathe(pestle,ivory,0,0,0,[[0,0],[.29,.047],[.433,.211],[.496,.469],[.458,.643],[.237,1.114],[.23,2.692],[.201,2.782],[.132,2.823],[0,2.864]])
 for(let i=0;i<2;i++)hoop(pestle,teal,0,2.491+.071*i,0,.234,.017)
 let crumbs=seedMesh(dish,176,mtl(0xc68238),new T.DodecahedronGeometry(1)),src=range(176,()=>[rand(),rand(),rand(),rand()])
 let dough=group(dish)
 for(let j=0;j<4;j++){
   let cube=group(dough)
   box(cube,mat(0xe0ac52,.015,.819,{bumpMap:rough,bumpScale:.027}),0,0,0,.99,.207,1.153,.095)
   for(let i=0;i<4;i++)ball(cube,soil,(i%2-.5)*.4,.102,(floor(i/2)-.5)*.571,.039,.017,.039)
   let u=TAU*j/4+.37
   act(t=>{let q=crush(t);cube.position.set(.694*cos(u),.982+.029*j-.28*q,.621*sin(u));cube.rotation.set(.006+j*.211,.247*j,.276*j);cube.scale.setScalar(1-q);cube.visible=q<.99})
 }
 let liquid=cy(dish,glassMat(.541,0xd9ab6b,.236),0,.897,0,1.219,.429);liquid.renderOrder=7
 act(t=>{
   let m=crush(t),u=mix(t),q=arrive(t),d=12.633*m+6*u
   pestle.rotation.z=.426+.231*sin(13*m);pestle.position.set(.264*sin(d),.356+.166*sin(18*m)**2+.534*q,.21*cos(d))
   crumbs.update(i=>{let [a,k,s,b]=src[i],r=1.004*sqrt(a),ang=k*TAU+u*4,radius=(.045+.117*s)*m*(1-.563*q)
     return [r*cos(ang),.613+.396*b+.252*u-.136*q,r*sin(ang),radius,radius*.614,radius,s,ang,k]})
   liquid.visible=u>.023;liquid.scale.y=u*(1-.414*q);liquid.position.y=.722+.191*liquid.scale.y
 })
 panel(source,0,.414,1.352,'水浸样品',teal,2.635)
 runPart(pestle,'研杵',1.479,-.06,0,-58,-57)
 select(dish,'饼干样品','点按更换受热假设。')
 let station=group(bench,-1.124,0,-.079)
 plate(station,0,0,3.525,3.015,navy)
 let cup=vial(station,0,.293,0,1.039,1.796,'plain')
 waterFill(cup,.965,1.118,t=>filter(t)-.307*take(t),0xbed9e7,.396)
 let funnel=fineFilter(station,0,2.867,0,.966)
 let solid=seedMesh(funnel,153,mtl(0xb47b39),new T.DodecahedronGeometry(1)),ss=range(153,()=>[rand(),rand(),rand(),rand()])
 let slurry=cy(funnel,glassMat(.487,0xd6ad61),0,1.214,0,.264,.619,'y',1.041)
 let color0=col(0xefe2b6),color1=col(0xbd7b34)
 act(t=>{
   let a=arrive(t),u=filter(t)
   slurry.visible=a>.015&&u<.969
   slurry.scale.y=.89*a*(1-u)
   solid.update(i=>{
     let [r,b,h,l]=ss[i],z=.682*sqrt(r),s=(.045+.079*h)*a
     return [z*sin(b*TAU),1.197+.17*l-.279*u+.272*(r-.48),z*cos(b*TAU),s,s*.834,s,l,b,r]})
 })
 cy(station,steel,1.831,2.397,0,.071,4.409)
 cy(station,brass,1.832,.254,0,.227,.221)
 box(station,navy,1.63,.318,0,.719,.173,.512,.065)
 grip(station,1.83,4.246,0,.183,.262,teal)
 stream(station,[[0,1.727,0],[0,1.477,0],[0,.728,0]],filter,glassMat(.387),.039)
 panel(station,0,.366,1.437,'过滤取滤液',teal,2.887)
 select(funnel,'滤纸','拖动观察残渣和滤液。',start)
 select(cup,'滤液','点按对照不同受热条件。')
 let dosing=group(bench,0,0,0),dropper=pipette(dosing,0,0,0,-.277)
 let tint=cy(dropper,glassMat(.844,0xd4a257),0,.763,0,.064,.57)
 act(t=>{
   let q=ease(t,.235,.314),z=ease(t,.304,.377)
   dosing.visible=t>.209&&t<.399
   dosing.position.set(-4.56+3.483*q,1.106+3.689*q+1.38*sin(q*pi),.666-.766*q)
   dosing.rotation.z=.126+.489*(1-q)
   tint.scale.y=max(.01,1-z)
 })
 stream(station,[[0,4.823,0],[0,4.653,0],[0,4.128,0]],t=>ease(t,.316,.38),glassMat(.721,0xc49752),.063)
 let pair=group(bench,3.756,0,.198)
 plate(pair,0,0,5.261,3.89,teal)
 for(let x of [-2.321,2.321]){
   cy(pair,steel,x,1.691,-.126,.076,2.824)
   cy(pair,brass,x,.376,-.126,.183,.222)
   grip(pair,x,3.109,-.126,.142,.144,navy)
 }
 cy(pair,steel,0,2.914,-.782,.069,4.731,'x')
 for(let x of [-2.317,2.317])cy(pair,steel,x,2.914,-.436,.069,.756,'z')
 for(let x of [-1.242,1.242]){
   cy(pair,rubber,x,.363,0,.672,.153)
   hoop(pair,navy,x,2.924,0,.856,.066)
   box(pair,steel,x,2.921,-.839,.228,.118,.309,.026)
 }
 let reaction=vial(pair,-1.242,.36,0,.786,3.491,'tube'),lime=vial(pair,1.242,.36,0,.788,3.491,'tube')
 let testLiquid=fluid(reaction,.746,1.616,0xb0e0ea,.424,.041,true)
 act(t=>{let q=take(t)*.796+.204*supplied(t);testLiquid.a.visible=q>.002;testLiquid.a.scale.y=max(.01,q)})
 for(let i=0;i<2;i++){
   let x=-1.242+2.484*i
   panel(pair,x,.449,1.709,i?'石灰水':'滤液加酸',navy,2.247)
 }
 // A miniature sealed proving cell receives a filtrate aliquot through one
 // inlet. The HCl ampoule is a separate port, clear of the gas outlet.
 cy(reaction,rubber,0,3.451,0,.665,.339,'y',.744)
 cy(reaction,navy,0,3.694,0,.815,.161)
 let reagent=group(reaction,-.378,3.681,.073)
 cy(reagent,glassMat(.401),0,.681,0,.238,1.311)
 let acid=cy(reagent,glassMat(.59,0xa7d7de),0,.611,0,.199,1.036)
 let piston=group(reagent);cy(piston,navy,0,0,0,.198,.079);cy(piston,steel,0,.329,0,.051,.634)
 cy(piston,red,0,.627,0,.301,.063)
 act(t=>{acid.scale.y=max(.007,1-.734*supplied(t));acid.position.y=.024+.518*acid.scale.y;piston.position.y=1.132-.767*supplied(t)})
 let HCl=card(reagent,0,.587,.296,.573,.283,'HCl','#8d3126','#ffffff',.795)
 let pipe=glassLine23(pair,[[-1.061,3.586,0],[-1.061,4.961,0],[-.936,5.143,0],[-.669,5.243,0],[.922,5.243,0],[1.107,5.177,0],[1.242,4.977,0],[1.242,.998,0]],t=>v===2?0:ease(t,.67,.916),.092)
 lime23(lime,.738,1.839,test)
 gasTrail23(reaction,.634,.347,1.174,t=>v===2?0:ease(t,.629,.728)*(1-ease(t,.809,.979)),39)
 gasTrail23(lime,.646,.656,1.158,t=>v===2?0:ease(t,.741,.861)*(1-ease(t,.926,.992)),27)
 // A flexible sampling line connects the filtrate cup to the proving cell.
 let line=glassLine23(bench,[[-1.226,.944,-.456],[-1.268,1.969,-.785],[-.986,2.426,-1.472],[.687,2.517,-1.48],[1.448,3.708,-1.049],[1.789,4.237,-.711],[2.256,4.268,-.129],[2.341,4.159,.044],[2.401,3.473,.034]],take,.072)
 let aspirator=group(bench,.321,2.493,-1.506)
 cy(aspirator,brass,0,0,0,.144,.724,'x')
 ball(aspirator,teal,0,0,0,.291,.244,.241)
 act(t=>aspirator.scale.y=1-.191*sin(take(t)*TAU))
 select(line,'滤液取样','拖动跟踪滤液进入检验管。',start)
 select(aspirator,'取样阀','拖动跟随取样。',start)
 select(reaction,'滤液加酸','点按更换样品。')
 select(reagent,'酸液','拖动回看加酸。',start)
 select(lime,'石灰水','拖动回放气体检验。',start)
 select(pipe,'气路','拖动观察气体运动。',start)
 extra.close='分步取证'
 extra.near=()=>p<.25?[-4.911,1.243,.182,.447,.196,.72]:p<.568?[-1.164,2.728,-.084,.648,.157,.355]:[3.782,1.822,.164,.449,-.118,.175]
 extra.diagram=t=>[crush(t),arrive(t),filter(t),take(t),gas(t),test(t)]
 extra.rows=t=>[['样品前提',opt()],['滤液加酸',supplied(t)<.57?'待加酸':v===2?'无明显气泡':'有气泡'],['石灰水',test(t)>.06?'变浑浊':'澄清'],['Na₂CO₃',t<.818?'待判断':v===0?'支持存在':v===1?'无法确定':'未检出']]
 extra.note=t=>t<.25?'取相同质量样品，研碎后加水搅拌。':t<.566?'用滤纸除去难溶残渣，取滤液。':t<.771?'给滤液加入稀盐酸，检查导出气体能否使石灰水变浑浊。':['按题设完全分解，排除其他干扰后，现象支持含有 Na₂CO₃。','残留的 NaHCO₃ 也能产生 CO₂。不能只凭气体检验确定 Na₂CO₃。','空白样品同样处理，没有出现对照组的现象。'][v]
 extra.more='依据配套课件第 30—31 张。水浸后过滤，洗涤残渣，合并滤液并取样。三站位置固定，连接线示意转移部分滤液。橙点标识取样或导气的流动方向。课堂模型省略洗涤和换容器动作。'
}
