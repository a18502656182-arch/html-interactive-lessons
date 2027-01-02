import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {at,box,pipe,backdrop,plate,lcd,rng} from '../engine/kit.js'
import {DEC} from '../engine/pano.js'
import {smooth,lerp,clamp} from '../engine/util.js'
import * as M from '../lesson/model.js'
import {add,mat,mesh,group,ring,lathe,cyl,ball,shade,fire,batch,vapor,C,V,TAU} from './fx.js'

export function makeLab(G){
 const {sin,cos}=Math
 const S=new T.Scene(),sky=backdrop(S,G.tx.room,G.tx.room_hi,128,{R:850,y:-84})
 S.environment=G.env.room
 const key=add(S,new T.DirectionalLight(0xfff4df,2.6),-30,55,25)
 const rim=add(S,new T.DirectionalLight(0xc1e7ff,1.6),20,20,-45)
 const pin=add(S,new T.PointLight(0x365bff,0,18,1.7),0,11,0)
 const steel=mat(0xbcc1c3,.22,.83),white=mat(0xf0eee4,.29),rubber=mat(0x20232a,.5),brass=mat(0xb87737,.34,.78)
 const round=(g,x,y,z,w,h,d,m,r=.12)=>mesh(g,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
 const wire=(g,pts,r,m=steel)=>add(g,pipe(pts,r,m,Math.min(44,pts.length*5)))
 const coat=mat(0xb1d9df,.08,.4,{transparent:true,opacity:.34,depthWrite:false,envMapIntensity:2})
 const glassLight={value:0},gain={value:1}
 // Fresnel edge, strip reflections and a separate warm/cool pair of softboxes
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{room:{value:G.tx.room},blue:glassLight,gain},
 vertexShader:`varying vec3 w,n;void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:DEC+`varying vec3 w,n;uniform sampler2D room;uniform float blue,gain;
 void main(){vec3 N=normalize(n),D=normalize(w-cameraPosition),r=reflect(D,N);
 float f=pow(1.-abs(dot(N,D)),3.);
 vec3 env=dec(textureLod(room,eq(r),1.2).rgb);
 float a=atan(r.x,r.z);
 float l=(exp(-abs(a+1.28)*18.)*.53+exp(-abs(a+1.48)*66.)+.62*exp(-abs(a-1.94)*30.))*(1.-smoothstep(.21,.62,abs(r.y)));
 float b=exp(-abs(r.y-.67)*52.)*.9;
 float glow=blue*exp(-abs(w.y-10.8)*.32);
 vec3 c=(min(env,vec3(1.3))*.21+vec3(.025,.055,.06)+vec3(.85,.97,1.)*(l+b)*2.7)*gain
 +vec3(.035,.064,.62)*glow*(f+.11+l*.4);
 gl_FragColor=vec4(c,clamp(.052+f*.93+.81*(l+b)+.015*min(length(env),2.)+glow*.045,.03,.86));}`})
 const refract=new T.MeshPhysicalMaterial({transparent:true,opacity:.26,depthWrite:false,transmission:1,thickness:.22,ior:1.48,roughness:.045,color:0xf7ffff,envMapIntensity:.85})
 function vessel(g,pts,p,real=true){
  const a=lathe(g,pts,glass,p,80);a.renderOrder=6
  if(real){const b=new T.Mesh(a.geometry,refract);b.position.copy(a.position);g.add(b)}
  return a
 }
 function jar(g,h){
  vessel(g,[[0,0],[3.6,0],[3.91,.08],[4,.31],[4,h-2.55],[3.96,h-2.29],[3.81,h-2.1],[3.02,h-1.7],[2.94,h-1.5],[2.94,h-.45],[3.23,h-.38],[3.26,h-.09],[3.19,h],[2.73,h],[2.7,h-.11],[2.7,h-1.56],[2.88,h-1.88],[3.78,h-2.34],[3.78,.56],[3.5,.37],[0,.37]])
  for(const [y,r,t] of [[.22,3.86,.12],[.42,3.73,.08],[h-.32,3.19,.065],[h-.07,3.14,.08],[h-.06,2.77,.046],[h-1.57,2.94,.03]])ring(g,0,y,0,r,t,coat).renderOrder=7
 }
 function water(g,x,y,z,r,h,col=0x81c7db,opacity=.26){
  const m=mat(col,.12,.18,{transparent:true,opacity,depthWrite:false,envMapIntensity:1.32})
  const body=lathe(g,[[0,0],[r,0],[r,h],[r-.08,h-.09],[r-.2,h-.12],[0,h-.12]],m,[x,y,z])
  body.renderOrder=1;ring(g,x,y+h-.03,z,r-.045,.044,coat).renderOrder=5
  return body
 }
 const rd=rng(12),tex=G.label(512,512,(c,w,h)=>{const d=c.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){
  let q=rd()*33+52+(rd()>.987?48:0);d.data.set([q,q+4,q+7,255],i)}c.putImageData(d,0,0)})
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(7,3)
 const top=mat(0xb6bdc0,.36,.18,{map:tex,bumpMap:tex,bumpScale:.075})
 round(S,0,-1.52,-5,90,3,42,top,.27);round(S,0,.16,15.5,90,.35,.94,top)
 const panel=mat(0x88b1b6,.17,.55,{transparent:true,opacity:.083,depthWrite:false})
 add(S,box(90,62,.22,panel,0,31,-26))
 for(const x of [-45,45]){
  add(S,box(.24,62,42,panel,x,31,-5))
  for(const z of [-26,16])round(S,x,31,z,.85,62,.85,steel)
 }
 for(const y of [.45,61])round(S,0,y,-25.8,90,.9,1,mat(0x485356,.4,.73))
 round(S,0,61,-6,70,1.4,4,white);round(S,0,60,-6,68,.72,3,new T.MeshBasicMaterial({color:C(0xffffff).multiplyScalar(4)}))
 function bottle(x,z,s,label){
  const g=group(S,x,0,z);g.scale.setScalar(s);shade(g,0,0,0,10,9)
  const amber=mat(0x4b200d,.17,.18)
  lathe(g,[[0,0],[2.8,0],[3,.3],[3,8],[2.9,8.5],[2.4,9],[1.23,9.6],[1.2,11],[0,11]],amber)
  cyl(g,0,10,0,1.43,1.65,rubber)
  for(let i=0;i<6;i++)ring(g,0,10.3+i*.23,0,1.43,.036,rubber)
  cyl(g,0,2,0,3.02,4.9,white)
  const tag=plate(G,4.4,3.9,256,216,c=>{c.fillStyle='#ece9d9';c.fillRect(0,0,256,216);c.fillStyle='#343238';c.font='bold 60px HZ';c.textAlign='center';c.fillText(label,128,116);c.fillRect(12,140,232,3);c.font='26px HZ';c.fillText('AR   ·   250 mL',128,180);c.fillStyle='#94401f';c.fillRect(0,6,256,22)})
  add(g,tag,0,4.5,3.05)
 }
 bottle(-34,-19,1.29,'NaOH');bottle(-26,-19,1.09,'NaCl');bottle(-31,-11,.9,'BaCl₂')
 const sideItems=group(S,11,0,0),rack=group(S,12.5,0,0)
 const milk=mat(0xd6d9d2,.36,.04)
 lathe(sideItems,[[0,0],[3,0],[3.2,.5],[3.2,11],[3,12],[1.5,13],[1.5,14],[0,14]],milk,[24,0,-18])
 cyl(sideItems,24,13,-18,1.64,1.3,mat(0x125572));wire(sideItems,[[24,14,-18],[24,18,-18],[23,19,-18],[19,19,-18],[18,18,-18]],.22,milk)
 shade(sideItems,24,0,-18,12,10);shade(rack,12,0,-21,23,10);shade(rack,12,0,-20,18,7,.75)
 const wood=mat(0x804621,.55)
 for(const y of [.4,7])round(rack,12,y,-21,13,.65,5,wood)
 for(const x of [6,18])round(rack,x,3.7,-21,.66,7,5,wood)
 for(let i=0;i<5;i++){const x=7.4+i*2.3;cyl(rack,x,.6,-21,.84,11+i%2,coat);ring(rack,x,11.6+i%2,-21,.86,.08,coat)}
 for(const x of [29,35]){ball(S,x,1.5,-8,3.2,coat,1.35,2.4);ring(S,x,1.9,-8,2.87,.29,rubber).scale.y=.78}
 wire(S,[[26,2,-8],[25,.4,-14],[36,.4,-14],[38,2,-8]],.2,rubber)
 const sets={},actions={}
 function set(k){return sets[k]=group(S)}
 const burn=set('burn')
 jar(burn,15);water(burn,0,.38,0,3.76,1.25);shade(burn,0,0,0,12,10)
 const spoon=group(burn)
 lathe(spoon,[[0,8.79],[.47,8.83],[1.1,9.04],[1.42,9.39],[1.44,9.61],[1.34,9.62],[1.29,9.46],[.93,9.14],[0,8.91]],steel)
 ring(spoon,0,9.6,0,1.4,.065,steel)
 wire(spoon,[[-1.23,9.38,0],[-1.64,9.9,0],[-1.66,16,0],[-2.24,22,0],[-6,25,0]],.127)
 cyl(spoon,-1.66,10,0,.16,.65,steel)
 const pool=ball(spoon,0,9.46,0,1.29,mat(0xe98a07,.15,.12),.16)
 const dust=batch(spoon,380,new T.IcosahedronGeometry(1,0),mat(0xffffff,.67))
 const flames=[fire(spoon,0,9.58,0),fire(spoon,-.52,9.56,.26,5),fire(spoon,.56,9.57,-.23,11)]
 const mist=vapor(burn,125),halo=vapor(spoon,6,22,true)
 actions.burn=(t,s,cam)=>{
  const f=M.flame(s.o2),k=smooth(.25,.82,s.lit),melt=smooth(.03,.55,s.lit)
  spoon.position.y=.17*(1-smooth(.1,1,s.lit))
  dust(([a,b,c,d,e])=>{const r=Math.sqrt(a)*1.2
   return [r*Math.cos(b*TAU),9.56+c*.54*(1-a),r*Math.sin(b*TAU),.06+d*.125,.11,.14,C(0xffcf18).multiplyScalar(.65+e*.55),b,d,a]},Math.round(380*(1-melt)))
  pool.material.emissive.setRGB(.75,.17,.002).multiplyScalar(melt)
  const b=k*f.bright*(1+.09*Math.sin(t*11))
  flames.forEach((fn,i)=>fn(t,cam,i?2.25:3.8,f.h*(i?.73:1.1),b*(i?.67:1),f.col))
  pin.position.set(0,10.6+spoon.position.y,0);pin.color.setRGB(...f.col).multiply(C(0x6b9aff));pin.intensity=b*24;glassLight.value=b
  const blue=C(0x2753ff)
  halo(([a],i)=>[0,10+i*.32,0,3+a,blue,b*.047])
  mist(([a,c,d,e])=>{const u=(a+t*.085)%1,r=2.4*Math.sqrt(c),v=d*TAU+u*2
   return [r*Math.sin(v),2.1+u*10.95,r*Math.cos(v),1.6+e,C(0xa4afc5).multiplyScalar(.25).add(blue.clone().multiplyScalar(b*u*u*.85)),k*.105*Math.sin(u*Math.PI)]})
 }
  // Graduation marks printed on the curved front wall
 function marks(g,x,y,r,h,n){
  const t=G.label(192,512,c=>{
   c.fillStyle='#f6f6ed';c.font='bold 23px HZ';c.textAlign='right'
   for(let i=1;i<=n;i++){const v=492-i*454/n;c.fillRect(110,v,i%2?37:70,4);if(i%2===0)c.fillText(i*20,96,v+7)}
   c.fillText('mL',95,34)
  })
  const a=mesh(g,new T.CylinderGeometry(r,r,h,28,1,true,-.91,.65),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.86,depthWrite:false}),x,y+h/2,0)
  a.renderOrder=9
 }
 function beaker(g,x,r=3.6,h=8.8){
  shade(g,x,0,0,3.2*r,r*2.9)
  const v=vessel(g,[[0,0],[r-.3,0],[r,.23],[r,h-.3],[r+.15,h-.1],[r+.16,h],[r-.02,h],[r-.14,h-.3],[r-.14,.5],[r-.35,.29],[0,.29]],[x,0,0])
  ring(g,x,h,0,r+.08,.092,coat).renderOrder=7
  // Rolled rim and small pouring lip on the right.
  wire(g,[[x+r-.03,h,-.67],[x+r+.62,h-.05,-.27],[x+r+.66,h-.05,.28],[x+r-.03,h,.67]],.076,coat).renderOrder=8
  ring(g,x,.25,0,r-.1,.084,coat).renderOrder=7
  marks(g,x,.4,r+.02,h-.8,12)
  return v
 }
 function tube(g,x,y,h,r=1.4,real=false){
  const a=group(g,x,y,0),arc=Array.from({length:11},(_,i)=>[r*sin(i*Math.PI/20),r*(1-cos(i*Math.PI/20))])
  vessel(a,[...arc,[r,h-.21],[r+.13,h-.07],[r+.1,h],[r-.04,h],[r-.12,h-.18],...arc.map(([u,v])=>[u*.91,v*.91+r*.09]).reverse()],undefined,real)
  ring(a,0,h,0,r+.04,.074,coat).renderOrder=8
  return a
 }
 function fluid(g,x,y,r,h){
  const a=group(g,x,y,0)
  const un={ca:{value:C(0xed0048)},cb:{value:C(0xffffff)},k:{value:0},dir:{value:1},hi:{value:h},sel:{value:0}}
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:un,
   vertexShader:`varying vec3 n,w;varying float ht;void main(){n=normalMatrix*normal;w=(modelViewMatrix*vec4(position,1.)).xyz;ht=position.y;gl_Position=projectionMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 n,w;varying float ht;uniform float k,dir,hi,sel;uniform vec3 ca,cb;
   void main(){float d=abs(dot(normalize(n),normalize(w)));float v=ht/hi;
    float p=dir>0.?v:1.-v;float q=smoothstep(p*.59,p*.59+.41,k);
    vec3 c=mix(ca,cb,q);float clear=smoothstep(.57,.9,min(c.r,min(c.g,c.b)));
    c=mix(c,vec3(.42,.59,.61),clear);
    float men=smoothstep(.96,1.,v);vec3 l=c*(.25+.45*d+.23*v+.24*sel)+c*men*.45+.12*pow(1.-d,3.);
    gl_FragColor=vec4(l,mix(.97,.39,clear)+.15*men);}`})
  const arc=Array.from({length:9},(_,i)=>[r*sin(i*Math.PI/16),r*(1-cos(i*Math.PI/16))])
  lathe(a,[...arc,[r,h],[r-.1,h-.1],[0,h-.13]],m).renderOrder=1
  ring(a,0,h-.03,0,r-.05,.037,coat).renderOrder=5
  return (from,to,k,rev=false,sel=false)=>{un.ca.value.set(from);un.cb.value.set(to);un.k.value=k;un.dir.value=rev?-1:1;un.sel.value=+sel}
 }
 function stand(g,x,y,dx,z=-2.7){
  const a=x+dx
  round(g,a,.25,z,4,.5,5.3,rubber);shade(g,a,0,z,7,9)
  cyl(g,a,.4,z,.19,y+2,steel);cyl(g,a,y-.45,z,.46,.9,rubber)
  wire(g,[[a,y,z],[x,y,z],[x,y,g===sets.age?-1.22:-1.47]],.15,steel)
  ring(g,x,y,0,g===sets.age?1.2:1.46,.12,brass)
 }
 function bubbles(g,x,y,h,n=25){
  const fn=batch(g,n,new T.SphereGeometry(1,10,8),mat(0xbce9f3,.09,.32,{transparent:true,opacity:.58,depthWrite:false}),Math.round(53+x))
  return (t,on)=>fn(([a,b,c,d])=>{const u=(t*.59+a)%1,r=(.073+.109*c)*(1-.36*u)
   return [x+(.11+u*.46)*sin(b*16+u*10),y+h*u,(b-.5)*u,r,r*1.16,r]},on?n:0)
 }
 function hose(g,x,bottom,top,dx){
  const a=wire(g,[[x,bottom,0],[x,top,0],[x+dx*.35,top+.8,-.5],[x+dx,top+.95,-2],[x+dx,top-2,-12]],.18,coat)
  a.renderOrder=4
  wire(g,[[x+dx,top-2,-12],[x+dx,1,-22],[x+dx+.4,.3,-24]],.18,mat(0x40515a,.5))
  cyl(g,x+dx+.4,.1,-24,.51,.71,brass)
  ring(g,x,bottom,0,.17,.04,steel)
 }
 const sulph=set('sulfur')
 const grain=new T.IcosahedronGeometry(1,0)
 const crystals=batch(sulph,120,new T.OctahedronGeometry(1,0),new T.MeshPhysicalMaterial({roughness:.27,clearcoat:.5,flatShading:true,transparent:true,opacity:.92}))
 shade(sulph,0,0,12,8,5)
 crystals(([a,b,c,d,e,f],i)=>{const r=(i<35?2:4)*Math.sqrt(a),size=i<35?.43+.51*c:.06+.16*c
  return [r*sin(b*TAU),size*.76,r*.54*cos(b*TAU)+12,size,size*(1.1+e),size*.89,C(0xffda17).multiplyScalar(.6+d*.8),f-.4,e,a-.5]})
 const cups=M.SOLV.map((_,i)=>{
  const x=14*i-14
  beaker(sulph,x)
  const w=water(sulph,x,.3,0,3.44,5.8),rod=group(sulph,x,.55,0)
  cyl(rod,0,0,0,.155,14,coat).renderOrder=4;ball(rod,0,14,0,.16,coat)
  const fn=batch(sulph,550,grain,mat(0xffffff,.68),62+i)
  return (t,s)=>{
   const u=s.dis,q=M.solid(i,u),a=u*22+i*.64+.08*sin(t),spin=sin(Math.PI*u)
   w.material.color.set(0x9fc7d5).lerp(C(0xffd314),1-q);w.material.opacity=.29+.29*(1-q)
   rod.position.set(x+1.3*cos(a),.6,1.3*sin(a));rod.rotation.set(.13*sin(a),0,-.14*cos(a))
   fn(([b,c,d,e,f])=>{const v=b*TAU+a*(1+c*.25),r=Math.sqrt(d)*3.16
    const h=lerp(c<.23?5.94:.5+.29*e,.51+5.31*((c+u*1.8)%1),spin)
    return [x+r*cos(v),h,r*sin(v),.063+.076*f,.09,.12,C(0xffd412).multiplyScalar(.72+.48*e),b,c,d]},Math.round(550*q))
  }
 })
 actions.sulfur=(t,s)=>cups.forEach(fn=>fn(t,s))

 const fes=set('fes')
 shade(fes,0,0,0,27,12)
 for(const x of [-7,7])for(const z of [-2.4,2.4]){cyl(fes,x,0,z,.46,2.51,steel);cyl(fes,x,0,z,.59,.41,rubber)}
 round(fes,0,2.69,0,18,.62,7,white,.22);shade(fes,0,3.01,0,20,4)
 const mix=batch(fes,2800,grain,mat(0xffffff,.84))
 const stick=group(fes,-7,3.5,0);stick.rotation.z=.66
 cyl(stick,0,.78,0,.205,17,coat);const tip=mat(0x721202,.31);cyl(stick,0,0,0,.21,.82,tip);ball(stick,0,0,0,.21,tip)
 const smoke=vapor(fes,55),spark=vapor(fes,48,7,true)
 actions.fes=(t,s)=>{
  const h=s.heat,hot=smooth(.02,.105,h),lift=1.6*(1-hot)+14*smooth(.13,.29,h)
  stick.position.set(-7-.65*lift,3.64+lift,0);tip.emissive.setRGB(3,.24,.01)
  let peak=0,xx=-7
  const fronts=Array.from({length:161},(_,i)=>{const a=M.front(i/80-1,h);if(a.glow>peak){peak=a.glow;xx=(i/80-1)*7}return a})
  mix(([a,b,c,d,e,f])=>{
   const x=a*14-7,z=(b-.5)*2.36,{glow,done}=fronts[Math.round(a*160)]
   const w=Math.max(.05,1-z*z*.64),r=.096+.133*d+done*.08*e
   const col=C(f<.29?0xffc526:s.metal==='Fe'?0x77766e:0xc76129).lerp(C(0x181819),done).multiplyScalar(.45+c*.85)
   col.add(C(0xff5908).multiplyScalar(glow*(.45+e*6)))
   return [x,3.07+w*(.47*c+done*.29*d),z,r,r*(.58+.78*done),r,col,d,f,c]
  })
  stick.position.y+=.07*sin(t*2)*(1-hot);pin.position.set(xx,4.2,0);pin.color.set(0xff4211);pin.intensity=peak*11
  spark(([a,b,c])=>{const v=(a+t*1.5)%1;return [xx+(c-.6)*v*4,3.62+v*(3*b+1),c-.5,.069,C(0xff6812).multiplyScalar(7),peak*(1-v)]})
  smoke(([a,b,c])=>{const u=(a+t*.36)%1;return [xx-u*1.7+b-.5,3.7+u*6,c-.5,.32+u*1.57,C(0xc6c7c8),peak*.18*(1-u)]})
 }
 const rise=set('rise')
 beaker(rise,0,6.5,7.5)
 water(rise,0,.3,0,6.32,5,0x61b6cd,.29)
 const inverted=tube(rise,0,18,15,1.35,true);inverted.rotation.x=Math.PI
 stand(rise,0,11,-8.4)
 const column=group(rise,0,3.2,0)
 water(column,0,0,0,1.2,10.12,0x319cc8,.68)
 const level=ring(rise,0,0,0,1.18,.067,mat(0x90eaff,.15,.22));level.renderOrder=5
 const small=bubbles(rise,0,3.6,1.58)
 const card=group(rise,13,1.57,4.58)
 const strip=mat(0xf5ca2e)
 round(card,0,0,0,9,3.7,.2,white)
 const colors=[0xc62821,0xd64b24,0xe97726,0xf7ac2b,0xf0ce38,0xb4be2f,0x5ca844,0x138a60]
 colors.forEach((c,i)=>round(card,-3.64+1.04*i,.58,.12,.96,1.3,.04,mat(c),.01))
 round(card,0,-.9,.15,6,.75,.1,strip)
 card.rotation.x=-.63
 round(rise,13,.24,5.95,8,.48,.61,rubber)
 round(rise,13,.62,4.05,5.2,1.24,.94,rubber)
 shade(rise,13,0,5,13,6)
 const stain=ball(card,0,-.9,.225,1.34,mat(0xdd1812,.61),.36,.021)
 actions.rise=(t,s)=>{
  const y=13.5*M.rise(s.rise)
  column.scale.y=y/10;level.position.y=y+3.2
  strip.color.set(0xffc632).lerp(C(0xd44810),smooth(.71,.98,s.rise))
  stain.scale.x=2.8*smooth(.52,.97,s.rise)+.001
  small(t,s.rise>.02&&s.rise<.9)
 }
 const age=set('age')
 beaker(age,-8,4,9);water(age,-8,.3,0,3.83,5.8)
 cyl(age,-8,2,0,.37,10,rubber);cyl(age,-8,9,0,.52,3.6,mat(0x21638b))
 wire(age,[[-8,12.6,0],[-7.4,14,-1],[-3,12,-4],[-2.6,7.5,-5]],.13,rubber)
 shade(age,0,0,-5,12,8)
 round(age,0,3.9,-5.7,7.7,7.8,3.4,mat(0xa7b5b8,.49,.23),.48)
 round(age,0,4.65,-4,6.94,3.69,.44,rubber)
 const meter=lcd(6.47,3.17);add(age,meter.m,0,4.65,-3.74)
 for(let i=0;i<3;i++)round(age,i*1.9-1.9,1.6,-3.95,1.4,.78,.42,i===2?mat(0x23847d):rubber)
 const clock=group(age,0,9.5,-5.7);ball(clock,0,0,0,2.06,rubber,2.06,.55);ball(clock,0,0,.31,1.85,mat(0xbac1b4,.64),1.85,.36)
 for(let i=0;i<12;i++){const a=group(clock);a.rotation.z=i*TAU/12;round(a,0,1.52,.59,.084,.27,.08,rubber)}
 const hand=group(clock);round(hand,0,.69,.72,.116,1.52,.09,rubber);ball(clock,0,0,.76,.15,brass)
 const ax=[9,14].map(x=>{tube(age,x,2,10,1.1,true);shade(age,x,0,0,6);stand(age,x,8.3,x===9?-2.8:2.8)
  return fluid(age,x,2.17,.96,4.53)})
 const ppt=batch(age,510,grain,mat(0xffffff,.8))
 actions.age=(t,s)=>{
  const h=s.hours,k=M.oxid(h)
  meter.draw(M.agePH(h).toFixed(2),'pH     '+h.toFixed(1)+' h');hand.rotation.z=-h*TAU/12
  ax[0](0xe8f5ff,0xffffff,0);ax[1](0xf2fbff,0xc4c9ca,smooth(0,.55,k)*(1-.75*smooth(.6,1,k)))
  ppt(([a,b,c,d])=>{const r=.78*Math.sqrt(a),u=lerp(3.1*b+.26+.09*sin(t+c*9),b*.63,smooth(.48,.99,k))
   return [14+r*cos(c*TAU),2.24+r*r*.65+u,r*sin(c*TAU),.052+.12*d]},Math.round(510*k))
 }
 const five=set('five')
 shade(five,0,0,0,43,11)
 round(five,0,.81,0,35,1.58,6,wood)
 for(const x of [-17,17])round(five,x,6,0,1.12,12,5.64,wood)
 round(five,0,10.5,-2.1,34,1.02,1.2,wood)
 const row=M.FIVE.map((v,i)=>{
  const x=i*7-14
  tube(five,x,2,14);ring(five,x,1.93,0,.82,.33,rubber)
  ring(five,x,10.52,0,1.55,.18,brass)
  hose(five,x,3.48,17.55,2.45)
  const b=bubbles(five,x,3.54,3.48),w=fluid(five,x,2.2,1.25,5.1)
  const hi=ring(five,x,15.95,0,1.46,.093,mat(0xffcb35,.21,.4,{emissive:0xad5905}))
  return (t,s)=>{hi.visible=i===s.sel;b(t,s.gas>0&&s.gas<1);w(v.c0,v.c1,M.tubeK(i,s.gas),false,hi.visible)}
 })
 actions.five=(t,s)=>row.forEach(fn=>fn(t,s))

 const bleach=set('bleach')
 const hat=G.mdl('fishermans_hat',{tint:0xffd680}),bb=new T.Box3().setFromObject(hat)
 hat.scale.setScalar(12/(bb.max.x-bb.min.x))
 add(bleach,hat,18.5,-bb.min.y*hat.scale.x,-6);shade(bleach,18.5,0,-6,16,12)
 const nozzle=group(bleach,8,0,0);cyl(nozzle,0,14,0,.14,3,coat,.53);ball(nozzle,0,18,0,.56,rubber,1.41)
 const drop=ball(bleach,8,14,0,.13,mat(0xc4cf6d,.14),.22)
 const lamps=[-8,8].map((x,i)=>{
  tube(bleach,x,5,14,1.4,true);stand(bleach,x,13.28,i?3.3:-3.3)
  const w=fluid(bleach,x,5.19,1.25,5.75)
  if(!i)hose(bleach,x,6.48,20.5,-3)
  const b=bubbles(bleach,x,6.5,4.29)
  shade(bleach,x,0,0,7)
  lathe(bleach,[[0,0],[2.1,0],[2.37,.32],[2.46,1.41],[2.32,2.12],[1.76,2.53],[.78,2.88],[.73,3.4]],glass,[x,0,0]).renderOrder=6
  water(bleach,x,.16,0,2.17,1.83)
  cyl(bleach,x,3,0,.74,.52,brass);cyl(bleach,x,3.48,0,.28,.38,rubber)
  const light=fire(bleach,x,3.78,0,i)
  return (t,s,cam,d)=>{
   light(t,cam,1.71,1.91,1.65*d.hot,[.55,.54,.94])
   b(t,!i&&s.dye>0&&s.dye<.45)
   if(!i&&s.dye>.5)w(0xf4f7f9,0xe02054,d.so2,true)
   else w(0xe02054,0xf4f7f9,1-d.cl,!!i)
  }
 })
 actions.bleach=(t,s,cam)=>{
  const d=M.dye(s.dye);lamps.forEach(fn=>fn(t,s,cam,d))
  nozzle.position.y=smooth(.4,.54,s.dye)*17;drop.visible=s.dye>0&&s.dye<.42;drop.position.y=14-3*((t*1.6)%1)**2
 }
 const gas=set('h2s')
 const lower=group(gas,0,.2,0),upper=group(gas,0,26,0)
 upper.rotation.x=Math.PI;jar(lower,12.6);jar(upper,12.6);shade(gas,0,0,0,12)
 cyl(gas,0,0,0,4.25,.2,rubber)
 const sheet=group(gas)
 round(sheet,0,13.1,0,11,.57,9,coat)
 round(sheet,0,13.1,4.49,11,.45,.075,mat(0x73a3ae,.15,.38))
 round(sheet,-5.2,13.1,0,.71,.64,8.95,rubber)
 for(const x of [-5.8,5.8]){
  cyl(gas,x,0,-5.25,.21,23,steel);cyl(gas,x,0,-5.25,1.76,.45,rubber)
  wire(gas,[[x,21,-5.25],[x,21,0],[.69*x,21,0]],.21,steel)
 }
 ring(gas,0,21,0,4.03,.115,steel)
 const yellow=batch(gas,2500,grain,mat(0xffde4d,.65))
 const dew=batch(gas,250,new T.SphereGeometry(1,10,8),mat(0xc5e1e0,.11,.51))
 const fog=vapor(gas,230)
 actions.h2s=(t,s)=>{
  const u=s.mixs,k=M.mixS(u,s.ratio).s/12
  sheet.position.x=-21*smooth(0,.24,u);sheet.position.y=12*smooth(.19,.34,u);sheet.visible=u<.34
  upper.position.y=26-.6*smooth(.17,.25,u)
  const layer=(size,count,fn)=>fn(([a,b,c,d,e],i)=>{
   const r=3.74,v=a*TAU,side=i%2?1:-1,y=13+side*(3.31+8.54*b)+Math.min(0,upper.position.y-26)*(side>0?1:0)
   return [r*cos(v),y,r*sin(v),size*(.24+e),size*(.65+c),size*(.41+d)]
  },Math.round(k*count))
  layer(.105,2500,yellow);layer(.144,250,dew)
  fog(([a,b,c,d])=>{const v=TAU*a+t*.25,r=b*2.1
   return [r*cos(v),13+(c-.5)*(3+18*smooth(.08,.67,u)),r*sin(v),1.21+d,C(0xffdf6c),k*(.23-.17*smooth(.6,1,u))]})
 }

 return {S,exp:s=>s.set==='burn'?.97:1.15,update(dt,t,s,cam){
  const dark=s.set==='burn'
  gain.value=dark?.62:1.18;sky.U.gain.value=dark?.011:.044
  S.environmentIntensity=dark?.13:.66;key.intensity=dark?.21:1.44;rim.intensity=dark?.27:.91
  pin.intensity=glassLight.value=0
  for(const k in sets)sets[k].visible=k===s.set
  actions[s.set]?.(t,s,cam)
 }}
}

