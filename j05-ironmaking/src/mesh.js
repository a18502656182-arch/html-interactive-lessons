import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export {T}
export const tau=2*Math.PI,V=(...x)=>new T.Vector3(...x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=(x,a=0,b=1)=>{let t=cl((x-a)/(b-a));return t*t*(3-2*t)}
let n=1547
export const rand=()=>((n=n*16807%2147483647)/2147483647)
export function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
export const mat=(color,metalness=.6,roughness=.32,data={})=>new T.MeshStandardMaterial({color,metalness,roughness,...data})
export function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
export const box=(p,m,x,y,z,w,h,d,r=.025)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
export const cyl=(p,m,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,80),m,x,y,z)
export function tube(p,m,pts,r=.04,curve=true){const a=pts.map(t=>V(...t)),c=curve&&a.length>2?new T.CatmullRomCurve3(a):new T.LineCurve3(a[0],a[1]);return mesh(p,new T.TubeGeometry(c,Math.max(1,10*(a.length-1)),r,12),m)}
export function tex(draw,w=256,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new T.CanvasTexture(c)}
export function halo(p,x,y,z,r,color,opacity=.65,flat=false){
 let map=tex(q=>{let g=q.createRadialGradient(128,128,0,128,128,128);for(let [t,a] of [[0,1],[.3,flat?.97:.48],[.72,flat?.58:.06],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');q.fillStyle=g;q.fillRect(0,0,256,256)})
 const props={map,color,transparent:true,depthWrite:false,opacity,blending:flat?T.NormalBlending:T.AdditiveBlending}
 let b=flat?mesh(p,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(props)):new T.Sprite(new T.SpriteMaterial(props))
 if(!flat)p.add(b);else b.rotation.x=-Math.PI/2;b.scale.set(r,r,1);b.position.set(x,y,z);return b
}
export function noise(){let t=tex((q,w,h)=>{let a=q.createImageData(w,h);for(let i=0;i<a.data.length;i+=4){let k=rand()*180+70;a.data.set([k,k,k,255],i)}q.putImageData(a,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,5);return t}
export function pack(g,geo,m,list){
 let o=new T.InstancedMesh(geo,m,list.length),temp=new T.Object3D();g.add(o);o.frustumCulled=false
 const set=(i,[x,y,z,a,b=a,c=a,rx=0,ry=0,rz=0,col])=>{temp.scale.set(a,b,c);temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.updateMatrix();o.setMatrixAt(i,temp.matrix);if(col!==undefined)o.setColorAt(i,new T.Color(col))}
 list.forEach((el,i)=>set(i,el));o.set=set;return o
}
