import * as T from 'three'
import {at,blob,rng,NOISE} from '../engine/kit.js'
export const V=(...a)=>new T.Vector3(...a), C=c=>new T.Color(c), TAU=2*Math.PI
export const mat=(color,roughness=.45,metalness=0,opt={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opt})
export function add(g,m,...pos){g.add(m);return pos.length?at(m,...pos):m}
export const group=(g,...p)=>add(g,new T.Group(),...p)
export const mesh=(g,geo,m,...p)=>add(g,new T.Mesh(geo,m),...p)
export const lathe=(g,pts,m,p=[0,0,0],n=64)=>mesh(g,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),n),m,...p)
export const ring=(g,x,y,z,r,t,m)=>{const a=mesh(g,new T.TorusGeometry(r,t,10,64),m,x,y,z);a.rotation.x=Math.PI/2;return a}
export const cyl=(g,x,y,z,r,h,m,r2=r)=>mesh(g,new T.CylinderGeometry(r2,r,h,40),m,x,y+h/2,z)
export const ball=(g,x,y,z,r,m,b=r,c=r)=>{const o=mesh(g,new T.SphereGeometry(1,28,16),m,x,y,z);o.scale.set(r,b,c);return o}
export function shade(g,x,y,z,w,d=w,a=.9){const o=add(g,blob(w,d,a),x,y+.015,z);o.renderOrder=-5;return o}
export function batch(g,n,geo,m,seed=14){
 const o=add(g,new T.InstancedMesh(geo,m,n)),tmp=new T.Object3D(),rd=rng(seed)
 o.frustumCulled=false
 const data=Array.from({length:n},()=>Array.from({length:8},rd))
 return (fn,count=n)=>{
  o.count=count
  for(let i=0;i<count;i++){
   const [x,y,z,s,b=s,c=s,col,rx=0,ry=0,rz=0]=fn(data[i],i)
   tmp.position.set(x,y,z);tmp.scale.set(s,b,c);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
   o.setMatrixAt(i,tmp.matrix);if(col)o.setColorAt(i,col)
  }
  o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
 }
}
// Soft particles in one draw. A fixed seed controls the curled edges of every puff.
export function vapor(g,n,seed=15,light=false){
 const geom=new T.BufferGeometry(), rd=rng(seed)
 const attr=(k,w)=>{const a=new T.BufferAttribute(new Float32Array(n*w),w);geom.setAttribute(k,a);return a}
 const p=attr('position',3),c=attr('tone',4),r=attr('rad',1),arr=Array.from({length:n},()=>Array.from({length:6},rd))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending,
 uniforms:{res:{value:1}},vertexShader:`attribute vec4 tone;attribute float rad;varying vec4 col;uniform float res;
 void main(){col=tone;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(rad*res*projectionMatrix[1][1]/max(.1,-v.z),1.,480.);}`,
 fragmentShader:`varying vec4 col;void main(){vec2 q=gl_PointCoord*2.-1.;float f=max(0.,1.-dot(q,q));gl_FragColor=vec4(col.rgb,col.a*f*f*f);}`})
 const o=add(g,new T.Points(geom,m));o.renderOrder=2;o.frustumCulled=false
 o.onBeforeRender=R=>m.uniforms.res.value=R.getRenderTarget()?.height||R.domElement.height
 return (fn,num=n)=>{o.visible=num>0;geom.setDrawRange(0,num)
 for(let i=0;i<num;i++){const [x,y,z,size,color,a]=fn(arr[i],i);p.setXYZ(i,x,y,z);r.setX(i,size);c.setXYZW(i,color.r,color.g,color.b,a)}
 for(const a of [p,c,r])a.needsUpdate=true}
}
// View-aligned turbulent flame sheets. Lower folds form a thin hot blue reaction zone.
export function fire(g,x,y,z,seed=0){
 const u={time:{value:0},power:{value:1},tint:{value:V()}}
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec2 v;uniform float time,power;uniform vec3 tint;
 void main(){
 float h=clamp(v.y,0.,.9999);float x=(v.x-.5)*2.;vec3 p=vec3(x*3.,h*3.-time*2.4,time*.89);
 float f=vn(p)*.57+vn(p*2.41)*.29+vn(p*5.1)*.14;
 float d=x+(f-.5)*(.24+1.28*h)+.14*h*sin(4.*h+time*4.);
 float w=.57*pow(max(.001,1.-h),.78)+.09*sin(h*6.5);
 float mask=1.-smoothstep(w*.42,w+.12,abs(d));
 float co=clamp((f-.33)*2.8+.52-h*1.12,0.,1.);
 float fold=exp(-abs(abs(d)-w*.73)*21.)*co;
 float base=exp(-h*10.)*mask;
 float a=(mask*co*co+fold*.52+base*.67)*smoothstep(.0,.055,h)*(1.-smoothstep(.76,1.,h));
 vec3 c=tint*tint*vec3(1.04,.74,2.8)*a+vec3(.02,.45,1.)*(fold*.28+base*.48)*smoothstep(.0,.04,h);
 gl_FragColor=vec4(c*power,1.);}`})
 m.forceSinglePass=true
 const o=mesh(g,new T.PlaneGeometry(1,1).translate(0,.5,0),m,x,y,z);o.renderOrder=3
 return (t,cam,w,h,b,col)=>{o.visible=b>.001;u.time.value=t+seed;u.power.value=b;u.tint.value.set(...col)
 o.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z);o.scale.set(w,h*(1+.065*Math.sin(seed+t*8)),1)}
}
