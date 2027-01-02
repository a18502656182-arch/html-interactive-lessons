import * as T from 'three'
import {backdrop,rng,pipe} from '../engine/kit.js'
import {smooth,clamp,lerp} from '../engine/util.js'
import {add,mesh,group,mat,ball,ring,cyl,batch,vapor,C,V,fire,TAU} from './fx.js'
const {sin,cos,exp,abs,hypot}=Math
const height=(x,z)=>{
 const r=hypot((x-24)*.89,z+60),a=Math.atan2(z+60,x-24)
 const ridge=sin(a*7)*4+cos(a*10)*2+sin(a*31)*1.8
 const shore=r-50-ridge
 const crater=smooth(54,94,r)*(1-smooth(143,180,r))
 const notch=smooth(-.7,1,sin(a))
 const wall=crater*(1-notch)*(18+ridge*.88+6*sin(13*a)+3*cos(36*a)+2*sin(85*a))
 const close=1-smooth(9,25,hypot(x,z))
 const rubble=sin(x*.44+z*.62)*.47+.33*sin(z*1.2-x*.76)+.19*cos(z*2.36+x*1.84)+.12*sin(x*5+z*3)
 const vent=exp(-(((x+4)/8)**2+(z/3.8)**2))
 return lerp(-5,0,smooth(-6,4,shore))+wall+close*vent*(1.41+.74*sin(x*1.5))+
 (1-.72*close)*(rubble+(.4+1.71*crater)*sin(x*.24)*cos(z*.29))+1.15*close*exp(-((x+12)**2+(z+6)**2)*.045)
}
export function makeVol(G){
 const S=new T.Scene(),rd=rng(538)
 S.environment=G.env.day
 const sun=add(S,new T.DirectionalLight(0xfff1cf),-48,52,-24)
 const ambient=add(S,new T.HemisphereLight(0xfff8ec,0xa97b4b))
 S.fog=new T.FogExp2(0xb8c7cd,.00325)
 // Blend the two panoramas in linear space, retaining the high resolution front sector.
 const sky=backdrop(S,G.tx.day,G.tx.day_hi,6,{R:900,y:-60})
 sky.ground.visible=false
 const skyMat=sky.dome.material
 Object.assign(skyMat.uniforms,{night:{value:G.tx.night},nightHi:{value:G.tx.night_hi},daylight:{value:0}})
 skyMat.fragmentShader='uniform sampler2D night,nightHi;uniform float daylight;'+skyMat.fragmentShader
  .replace('eq(d);','eq(d+vec3(0.,.21*length(d),0.));').replace('return mix(a,','vec3 nn=mix(dec(textureLod(night,u,0.).rgb),dec(textureLod(nightHi,clamp(h,0.,1.),0.).rgb),e.x*e.y);return mix(nn*vec3(.026,.042,.079),mix(a,')
  .replace('e.x*e.y)*gain;', 'e.x*e.y)*gain,daylight);')
 const rockTex=(key,s)=>{const a=G.tx[key].clone();a.repeat.set(s,s);a.needsUpdate=true;return a}
 // Nonuniform spacing puts the finest part of the heightfield at the viewer's feet.
 const N=288,geo=new T.PlaneGeometry(2,2,N,N).rotateX(-Math.PI/2),pos=geo.attributes.position,uv=geo.attributes.uv
 const colors=[]
 const space=v=>v*47+184*v**3
 for(let i=0;i<pos.count;i++){
  const x=space(pos.getX(i)),z=space(pos.getZ(i)),h=height(x,z)
  pos.setXYZ(i,x,h,z);uv.setXY(i,x/8,(z-h*.62)/8)
  const bed=exp(-(((x+3)/11)**2+(z/5.1)**2))
  const c=C(0xc4b6a7).lerp(C(0xeeab19),bed*(.37+.62*rd())).multiplyScalar(.66+rd()*.44+.18*cos(x*.82+z)+.2*sin(z*.67))
  colors.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const stars=vapor(S,1400,28,true)
 const terrain=mesh(S,geo,mat(0xffffff,.94,0,{map:G.tx.rock,normalMap:G.tx.rockn,vertexColors:true,side:T.DoubleSide}))
 const water=mat(0x007e65,.32,.03,{normalMap:rockTex('ashn',38),normalScale:new T.Vector2(.46,.46),envMapIntensity:.016})
 const lake=mesh(S,new T.CircleGeometry(69,144).rotateX(-Math.PI/2),water,24,-2,-60)
 // Anchor scans by measured bounding boxes so coordinate origins in the GLBs are immaterial.
 function scan(k,x,y,z,w,rot=0,sy=1,sz=1,tint){
  const g=G.mdl(k,{r:rot,tint,shadow:false})
  const box=new T.Box3().setFromObject(g),c=box.getCenter(V()),size=box.getSize(V())
  const s=w/size.x;g.scale.set(s,sy*s,sz*s)
  return add(S,g,x-c.x*s,y-box.min.y*sy*s,z-c.z*sz*s)
 }
 for(let i=0;i<8;i++){
  const a=3.05+i*.5,x=24+75*cos(a),z=-60+67*sin(a)
  scan(i%2?'namaqualand_cliff_02':'rock_face_01',x,-6,z,41+14*rd(),a,.65,.79,0xd7c8b3)
 }
 for(const [x,z,w] of [[-16,-4,12],[-8,-2,9],[-4,1,5],[1,-1,6],[15,2,8],[19,-7,13],[-22,10,16]]){
  scan('namaqualand_boulder_05',x,height(x,z)-w*.19,z,w,rd()*6,.83,1,0xa7a29c)
 }
 const rubble=batch(S,2600,new T.IcosahedronGeometry(1,0),mat(0xffffff,.89,0,{flatShading:true}))
 rubble(([a,b,c,d,e,f])=>{
  const x=(a-.5)*60,z=b*39-22,r=.045+.5*c**4
  return [x,height(x,z)+.06,z,r,r*(.47+.35*d),r*.91,C(d<.14?0x9b772a:0x50443a).multiplyScalar(.68+.72*e),e,f*TAU,c]
 })
 const sulfur=batch(S,560,new T.DodecahedronGeometry(1,0),mat(0xffffff,.64,.04,{flatShading:true,map:G.tx.ash,bumpMap:G.tx.ash,bumpScale:.047}))
 sulfur(([a,b,c,d,e,f],i)=>{
  const primary=i<390,x=primary?7+7.7*(a-.5):-7+5*(a-.5),z=primary?2+(b-.5)*4.6:-4+3*b
  const h=primary?Math.max(0,2.75-hypot(x-7,(z-2)*1.37)):Math.max(0,1.48-hypot(x+7,z+4))
  const r=.13+c*.58
  return [x,height(x,z)+d*h,z,r,r*.82,r*.91,C(0xffcf04).multiplyScalar(1.54+1.82*f),e,TAU*f,c]
 })
 scan('wicker_basket_01',11,height(11,5)-.19,5,4.6,.32)
 const clay=mat(0x984727,.87,0,{bumpMap:G.tx.ash,bumpScale:.064})
 const pipeStart=V(-17,6.2,-9),tip=V(-7.6,2.9,-3.75)
 const duct=group(S,...tip.toArray())
 duct.quaternion.setFromUnitVectors(V(0,1,0),pipeStart.clone().sub(tip).normalize())
 const l=pipeStart.distanceTo(tip)
 for(let i=0;i<4;i++){
  const y=i*l/4
  mesh(duct,new T.CylinderGeometry(.62,.64,l/4,42,1,true),clay,0,y+l/8,0)
  ring(duct,0,y+.13,0,.64,.116,clay)
 }
 cyl(duct,0,.03,0,.57,.15,mat(0x351409,.97))
 const melt=mat(0xff8002,.24,.06,{emissive:0x551500})
 const droplet=ball(S,0,0,0,.13,melt,.29)
 const depth=height(tip.x,tip.z)
 for(let i=0;i<13;i++){
  const x=tip.x+(rd()-.5)*.85,z=tip.z+.43*rd()
  add(S,pipe([[x,2.73,z],[x+.08,2.47,z+.22],[x+.06,2.24-rd()*.73,z+.29]],.069+rd()*.069,melt,9))
 }
 add(S,pipe([[-7.5,depth+.4,-3.5],[-6.5,1.34,-2.9],[-5.9,1.02,-2.7]],.33,melt,20))
 // Fissure follows the displaced surface, the blue spill lights the rock faces.
 const jets=Array.from({length:43},(_,i)=>{
  const x=-11+15.5*i/42,z=sin(x*1.42)*.66+rd()*2.9-.5
  return {fn:fire(S,x,height(x,z)-.15,z,rd()*54),w:2.5+rd()*3.1,h:1.03+5.15*rd()}
 })
 const blue=[-8,-3,1.7].map(x=>add(S,new T.PointLight(0x234eff,25,14,1.77),x,3.4,1.7))
 const haze=vapor(S,295),fume=vapor(S,185,6,true)
 const routes=[[-3,2.4,0],[2,9,-10],[16,.6,-34],[26,.6,-48],[16,12,-30]].map(p=>V(...p))
 const sections=[[0,1],[1,2],[2,3],[1,4],[4,3]].map(([i,j],n)=>{
  const a=routes[i],b=routes[j],mid=a.clone().lerp(b,.51);mid.y+=n===2?.38:1.85
  return new T.QuadraticBezierCurve3(a,mid,b)
 })
 const trail=vapor(S,320,251,true)
 const beads=batch(S,150,new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial())
 function path(t,u){
  const pts=[]
  sections.forEach((curve,i)=>{
   const q=clamp(i<3?u-i:2*(u-3)-(i-3))
   if(!q)return
   for(let j=0;j<30;j++){
    const v=((j/30+t*.15)%1)*q,p=curve.getPoint(v),r=.074+.085*(1+sin(20*v-t*4))
    pts.push([...p.toArray(),r,r,r,C(i<3?0xffab08:0x3ed5ff).multiplyScalar(2.8)])
   }
  })
  beads((_,i)=>pts[i],pts.length)
  trail((_,i)=>{const [x,y,z,r,,,c]=pts[i];return [x,y,z,r*4,c,.38]},pts.length)
 }
 return {S,exp:s=>1.15,update(dt,t,s,cam){
  const d=smooth(0,.98,s.sky),dark=1-d
  sun.intensity=.003+3.05*d;ambient.intensity=.003+.44*d;S.environmentIntensity=.002+.32*d
  sun.color.set(0xff915c).lerp(C(0xfff3d6),d)
  skyMat.uniforms.daylight.value=d;sky.U.gain.value=.52
  S.fog.color.set(0x080c1c).lerp(C(0x929d9a),d)
  water.normalMap.offset.set(t*.021,t*.008)
  blue.forEach((b,i)=>b.intensity=(74+11*sin(t*6+i))*dark**2)
  jets.forEach(({fn,w,h})=>fn(t,cam,w,h,(.25+.13*sin(w*3.8))*dark**3+.001,[.28,.36,1]))
  droplet.position.set(tip.x,2.52-(2.52-depth)*((t*.96)%1)**2,tip.z+.25)
  melt.emissiveIntensity=d*.69+.016
  haze(([a,b,c,e,f],i)=>{
   const u=(a+t*.055)%1,near=i<164
   const x=near?-10+9*b+u*8+1.7*sin(u*7+c*4):24+53*cos(b*TAU)+u*11
   const z=near?-4+c*4-u*6:-60+41*sin(b*TAU)
   const y=near?1.2+u*(12+6*b):-1.78+u*(5+15*e)
   const cloud=C(0xf3f2ee).multiplyScalar(d*.91).add(C(0x3456ff).multiplyScalar(near?.88*dark*(1-u)**3:0))
   return [x,y,z,near?1.1+u*3.1:4+6*c,cloud,(near?.22:.28)*sin(u*Math.PI)*(.38+.62*e)]
  })
  fume(([a,b,c,e])=>{const u=(a+t*.16)%1,x=-11+b*16+u*2,z=-1.2+c*3
   return [x,height(x,z)+u*(3+e*5),z,1.1+u*3,C(0x204bff),dark**2*.13*(1-u)]})
  stars(([a,b,c])=>[440*cos(a*TAU),12+b*193,440*sin(a*TAU),.77+.59*c,C(0xdfeaff),dark**5*(.6+.4*sin(t*.81+a*433))],d<.85?1400:0)
  path(t,s.path)
 }}
}
