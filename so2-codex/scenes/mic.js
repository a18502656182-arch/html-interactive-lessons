import * as T from 'three'
import {smooth,lerp,clamp} from '../engine/util.js'
import * as M from '../lesson/model.js'
import {add,mesh,mat,V,C,batch,vapor,TAU} from './fx.js'
const {cos,sin,PI}=Math
const radii={S:.92,O:.74,H:.43,Fe:1.02,Cu:.94,D:.74,e:.15}
const color={S:0xffbc09,O:0xd7151d,H:0xfcffff,Fe:0x8796a2,Cu:0xd77644,D:0xe30b4d,e:0x6bfdff}
function bent(a,b,angle,r){
 const th=angle*PI/360
 return [[a,0,0,0],...[1,-1].map(d=>[b,d*r*sin(th),-r*cos(th),0])]
}
const MOL={
 SO2:bent('S','O',119.5,1.38),H2O:bent('O','H',104.5,.96),H2S:bent('S','H',92,1.16),
 SO3:[['S',0,0,0],['O',1.19,-.69,0],['O',-1.19,-.69,0],['O',0,1.38,0]],
 O2:[['O',-.58,0,0],['O',.58,0,0]],
 H2SO3:[['S',0,0,0],['O',0,1.37,0],['O',1.13,-.66,.49],['O',-1.13,-.66,.49],['H',1.94,-.28,.81],['H',-1.94,-.28,.81]],
 DYE:Array.from({length:13},(_,i)=>['D',i?cos(i*PI/3)*(i<7?1.18:2.2):0,i?sin(i*PI/3)*(i<7?1.18:2.2):0,.38*sin(i*2)])
}
MOL.H2SO4=[...MOL.H2SO3,['O',0,-.44,-1.31]]
export function makeMic(name,G){
 const S=new T.Scene(),pk=[],atoms=[]
 S.environment=G.env.room;S.environmentIntensity=.37
 S.fog=new T.FogExp2(0x07425a,name==='cat'?.010:.009)
 add(S,new T.DirectionalLight(0xfff8ed,2.42),-8,14,10)
 add(S,new T.DirectionalLight(0x93e4ff,3.7),6,6,-10)
 const bg=mesh(S,new T.SphereGeometry(152,32,24),new T.ShaderMaterial({side:T.BackSide,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){vec3 n=normalize(v);float t=clamp(.39+n.y*1.9-.7*n.x+.15*sin(n.x*21.+n.z*6.),0.,1.);gl_FragColor=vec4(mix(vec3(.002,.009,.021),vec3(.008,.087,.132),t),1.);}`}))
 const dust=vapor(S,240,42,true),dots=batch(S,180,new T.SphereGeometry(1,32,20),mat(0xffffff,.235,.08))
 function atom(k,p,scale=1,c=C(color[k])){
  const r=radii[k]*scale
  atoms.push([p.x,p.y,p.z,r,r,r,c])
 }
 function mol(k,p,i,scale=1,rot=0){
  const q=new T.Euler(.33*sin(i*1.42),.5*cos(i*1.9),rot)
  pk.push({p,k,r:1.61*scale})
  for(const [a,x,y,z] of MOL[k])atom(a,V(x,y,z).applyEuler(q).multiplyScalar(scale).add(p),scale)
 }
 function spot(i,t,r=1){
  const a=i*2.4+.07*t,b=Math.sqrt(i+.6)*1.62*r
  return V(cos(a)*b,sin(a)*b,2.7*sin(i*3.6+t*.36))
 }
 function burn(t,s){
  const k=M.flame(s.o2).k,u=s.lit*(6+10*k)
  for(let i=0;i<16;i++){
   const a=i*PI/4+t*.2,center=V(i<8?-2.65:2.65,0,1)
   const p=V(1.84*cos(a),1.38*sin(a)+.36*(i%2-.5),1.15*sin(a)-.72*(i%2-.5)).add(center)
   const target=spot(i,t,.96)
   const q=smooth(i+.04,i+.9,u),o=spot(15-i,t*1.6,1.2);o.z-=4
   const r=new T.Euler(.45*cos(i),.55*sin(i),i*1.72+t*(.24+.35*k))
   for(const [j,[e,x,y,z]] of MOL.SO2.entries()){
    const start=j===0?p:o.clone().add(V(j===1?.45:-.45,0,0))
    atom(e,start.lerp(V(x,y,z).multiplyScalar(.74).applyEuler(r).add(target),q),.74)
   }
   pk.push({k:q>=.5?'SO2':u<=(i<8?0:8)?'S8':'S',p:p.lerp(target,q),r:1.1})
   if(q<.5)pk.push({k:'O2',p:o,r:1.02})
  }
  for(let i=0;i<12;i++){
   const a=i*TAU/12,r=7.7+3.25*smooth(i+1,i,12*k)
   mol('O2',V(r*cos(a),r*sin(a),-3+sin(t+i)),t+i,.67,t*.65+i)
  }
 }
  // Every trajectory is sampled from the current extent, including the reverse direction.
 function fes(t,s){
  const n=s.metal==='Fe'?1:2
  for(let i=0;i<6;i++){
   const x=i%3*4.1-4.1,y=i<3?1.5:-3.3
   const {done,glow}=M.front(i/3-.87,s.heat)
   const a=V(x,y+3.16-1.49*done+.07*sin(t+i),.35)
   pk.push({k:'S',p:a,r:.93});atom('S',a)
   for(let j=0;j<n;j++){
    const p=V(x+(j-(n-1)/2)*1.83,y,0)
    pk.push({k:s.metal,p,r:1});atom(s.metal,p,.9)
   }
   for(let j=0;j<2;j++){
    const f=clamp(done+.59*glow),d=j?1:-1,v=t*3+i
    const p=V(x+d*(n===1?.51:.91),y+.61,.58).lerp(a.clone().add(V(.53*d,-.23,.81)),f)
    p.x+=.17*cos(v);p.y+=.18*sin(v)
    atom('e',p,1.17,C(0x67edff).multiplyScalar(4))
   }
  }
 }
 function water(t,s){
  for(let i=0;i<7;i++){
   const p=spot(i,t,1.32),rot=new T.Euler(0,.26*sin(i+t),i*2.4)
   const k=smooth(.04,.57,s.rise)*smooth(-.45,.55,sin(1.69*t+i*2.7)+s.rise*.42)
   const a=p.clone().add(V(-1.1,3.85*(1-s.rise)+1.24,0)),b=p.clone().add(V(.91,-1.18,-.32))
   const react=[...MOL.SO2,...MOL.H2O]
   react.forEach(([e,x,y,z],j)=>{
    const end=V(...MOL.H2SO3[j].slice(1)).multiplyScalar(.76).applyEuler(rot).add(p)
    atom(e,V(x,y,z).multiplyScalar(.76).applyEuler(rot).add(j<3?a:b).lerp(end,k),.76)
   })
   if(k>.5)pk.push({k:'H2SO3',p,r:1.7})
   else pk.push({k:'H2O',p:b,r:1.28},{k:'SO2',p:a,r:1.52})
   mol('H2O',spot(i+8,t*.8,1.09),i,.77,i+t*.5)
  }
 }
 function acid(t,s){
  const extent=M.oxid(s.hours)*10
  for(let i=0;i<10;i++){
   const p=spot(i,t,1.13),u=smooth(i+.06,i+.94,extent),a=i*2.4+t*.07
   const rot=new T.Euler(.33*sin(i*1.42),.5*cos(i*1.9),a)
   mol('H2SO3',p,i,.73,a)
   pk.at(-1).k=u>.5?'H2SO4':'H2SO3'
   const j=Math.floor(i/2),b=j*TAU/5+t*.11
   const start=V(cos(b)*6+(i%2-.5)*.92,sin(b)*6,1.7)
   atom('O',start.lerp(V(0,-.44,-1.31).applyEuler(rot).multiplyScalar(.73).add(p),u),.73)
   if(i%2===0&&extent<i+.1)pk.push({k:'O2',p:start,r:1})
  }
 }
 function bleach(t,s){
  const k=1-M.dye(s.dye).so2
  for(let i=0;i<2;i++){
   const a=i?1:-1,p=V(2.75*a,1.72*a+.26*sin(t+i),.3)
   for(const [e,x,y,z] of MOL.DYE){
    const v=V(x,y,z).applyEuler(new T.Euler(.47*sin(t*.6+i),.36,t*.24)).add(p)
    atom(e,v,1,C(0xd60645).lerp(C(0xd8f1ee),k))
   }
   pk.push({k:k>.5?'DYX':'DYE',p,r:2.9})
   const q=V(-a*3.1,4.21*a+.42*sin(t),0).lerp(p.clone().add(V(-1.41*a,.4*a,1.86)),k)
   mol('SO2',q,i,.83,t*.28)
  }
  for(let j=0;j<8;j++)mol('H2O',spot(10+j,t),j,.72,j+t*.45)
 }
 function mix(t,s){
  const r=M.mixS(s.mixs,s.ratio),init=M.mixS(0,s.ratio)
  const max=M.mixS(1,s.ratio).x
  for(let i=0;i<max;i++){
   const q=smooth(i+.04,i+.96,r.x)
   const p=spot(i,t,1.42),turn=i*2.4+t*.07
   const at=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,0,1),turn).add(p)
   const a=at(0,1.47,.1),b=at(0,-1.53,.35)
   atom('S',a.clone().lerp(b,q),.79)
   pk.push({k:q>.5?'S':'SO2',p:q>.5?b:a,r:1.1})
   for(const d of [-1,1]){
    const hs=at(d*1.95,-1.38,.24),water=at(d*1.66,1.47,0)
    const sulfur=hs.clone().lerp(at(1.35*d,-1.39,.26),q)
    atom('S',sulfur,.79)
    atom('O',at(d*.97,.91,.1).lerp(water,q),.79)
    for(let j=1;j<3;j++){
     const f=k=>V(...MOL[k][j].slice(1)).multiplyScalar(.79).applyAxisAngle(V(0,0,1),turn)
     atom('H',f('H2S').add(hs).lerp(f('H2O').add(water),q),.79)
    }
    pk.push({k:q>.5?'S':'H2S',p:sulfur,r:1.1})
    if(q>.5)pk.push({k:'H2O',p:water,r:1.1})
   }
  }
  for(let i=0;i<init.so2-max;i++)mol('SO2',spot(i+9,t,1.14),i,.82,i)
  for(let i=0;i<init.h2s-2*max;i++)mol('H2S',spot(i+9,t,1.14),i,.82,i)
 }

 let ash,rocks
 if(name==='cat'){
  const plane=new T.PlaneGeometry(132,128,220,210).rotateX(-PI/2)
  const a=plane.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i)
   a.setY(i,-7.52+.32*sin(x*1.3+z)*cos(z*1.9)+.29*sin(i*78.15)+.28*cos(x*z))
  }
  plane.computeVertexNormals()
  const tx=k=>{const t=G.tx[k].clone();t.repeat.set(8,8);t.needsUpdate=true;return t}
  ash=mesh(S,plane,mat(0x6f6864,.97,0,{map:tx('ash'),normalMap:tx('ashn'),side:T.DoubleSide}))
  const pebbles=batch(S,2150,new T.IcosahedronGeometry(1,0),mat(0xffffff,.9))
  rocks=S.children.at(-1)
  pebbles(([a,b,c,d,e,f])=>[(a-.5)*63,-7.39+.3*e,(b-.5)*42,.12+c*.48,.19+f*.42,.2+d*.52,C(0x524b47).multiplyScalar(.33+d),a*4,b,f])
 }
 function cat(t,s){
  ash.visible=!!s.cat;rocks.visible=!!s.cat
  const extent=M.equil(s.prog,s.cat).so3
  // Pair O atoms at the surface. At equilibrium two sites exchange roles.
  for(let j=0;j<8;j++){
   const col=j%4,row=j>>2,x=(col-1.5)*7.32,z=row?3.1:-4.1
   const exchange=s.cat&&extent>=11.5&&(j===5||j===6)
   const cycle=(sin(t*1.36)+1)/2
   const gasY=(row?-1.42:3.31)+1.61*sin(t*.65+j*2)
   const contact=exchange?1-smooth(.21,.48,Math.abs(cycle-.5)):
    s.cat?smooth(-1.15,.02,extent-j*2)*(1-smooth(1.94,2.74,extent-j*2)):0
   const y=lerp(gasY,-5.26,contact)
   const o=V(x+sin(t+j),lerp(gasY+2.84,-6.1,contact),z-1)
   for(let i=0;i<2;i++){
    const d=i?1:-1,k=2*j+i
    const q=exchange?(j===5?1:0)+(j===5?-1:1)*smooth(.31,.69,cycle):s.cat?smooth(k+.13,k+.87,extent):0
    const phi=(1-contact)*(k*2.2+t*.41)+contact*PI
    const rot=new T.Euler(.36*cos(k+t*.42),.29*sin(t*.6+k),phi)
    const p=V(x+d*(1.94+.33*cos(t+j))+.4*sin(t*.54+j),y+(1-contact)*1.34*cos(k+t),z+1.2*sin(k*.7+t*.46))
    const len=.92
    for(const [a,x1,y1,z1] of MOL.SO2)atom(a,V(x1,y1,z1).applyEuler(rot).multiplyScalar(len).add(p),len)
    const from=o.clone().add(V(d*.54,0,0)),to=V(0,1.38,0).applyEuler(rot).multiplyScalar(len).add(p)
    atom('O',from.lerp(to,q),len)
    pk.push({k:q>=.5?'SO3':'SO2',p,r:1.53})
    if(!i&&q<.5)pk.push({k:'O2',p:o,r:1.26})
   }
  }
 }
 const render={fes,water,acid,bleach,h2s:mix,cat}

 return {S,picks:()=>pk,update(dt,t,s,cam){
  atoms.length=pk.length=0;bg.position.copy(cam.position)
  S.fog.density=(name==='cat'?.010:.009)*Math.min(1,48/cam.position.length())
  dust(([a,b,c,d,e],i)=>[(a-.5)*68+sin(t*.2+i),b*42-21+sin(t*.15+i),c*38-27,d<.88?.09+d*.12:1+e*3,C(0x75dff6),d<.88?.28:.038])
  if(name==='burn')burn(t,s)
  else render[name](t,s)
  dots((_,i)=>atoms[i],atoms.length)
 }}
}

