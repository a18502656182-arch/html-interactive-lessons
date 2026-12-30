import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=c=>new T.Color(c)
const pi=Math.PI, TAU=pi*2, sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>x*x*(3-2*x), lerp=(a,b,t)=>a+t*(b-a)
let seed=217077
const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const noiseMap=Float32Array.from({length:65536},()=>R())
function N(x,y,z=0){
 const fx=Math.floor(x),fy=Math.floor(y),fz=Math.floor(z)
 const ix=(fx+fy*233+fz*17921)&65535, a=smooth(x-fx), b=smooth(y-fy), c=smooth(z-fz)
 const p=noiseMap
 const l=lerp(lerp(p[ix],p[ix+1&65535],a),lerp(p[ix+233&65535],p[ix+234&65535],a),b)
 if(c===0)return l
 return lerp(l,lerp(lerp(p[ix+17921&65535],p[ix+17922&65535],a),lerp(p[ix+18154&65535],p[ix+18155&65535],a),b),c)
}
function map(n,f,srgb=false){
 const buf=new Uint8ClampedArray(n*n*4)
 for(let i=0;i<n*n;i++){
  const k=4*i,x=i%n,y=Math.floor(i/n),t=f(x,y,x/n,y/n)
  if(typeof t==='number')buf[k]=buf[k+1]=buf[k+2]=t
  else {buf[k]=t[0];buf[k+1]=t[1];buf[k+2]=t[2]}
  buf[k+3]=255
 }
 const a=new T.DataTexture(new Uint8Array(buf.buffer),n,n,T.RGBAFormat)
 a.generateMipmaps=true;a.magFilter=T.LinearFilter;a.minFilter=T.LinearMipmapLinearFilter
 a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;a.needsUpdate=true
 if(srgb)a.colorSpace=T.SRGBColorSpace
 return a
}
function granite(){
 const m=map(512,(x,y)=>{
  const grit=R(),p=N(x*.057,y*.057),g=N(x*.19,y*.22),h=N(x*.42,y*.47)
  const vein=Math.abs(N(x*.018+p*.23,y*.043+g*.2)-.53)
  return 137+128*(grit-.5)+102*(h-.5)+89*(g-.5)+78*(p-.5)-60*sat(1-vein*16)+(p>.65?40:0)
 })
 m.repeat.set(3,1.6)
 return m
}
function strata(type){
 const m=map(512,(x,y,u,v)=>{
  const a=N(x*.01,y*.009),b=N(x*.05,y*.062),c=N(x*.23,y*.23)
  const t=y+.9*a+.7*b+.18*c, t2=t+(x<168+c*12&&y>218+b*72?25:0)
  const stripe=N(t2*.87,0)*44+N(t2*.2,x*.006)*43+N(t2*.041,x*.011)*29
  const sx=Math.abs(.49-N(x*.032+.17*b,y*.023+.05*c))
  const crack=1-sat(sx*65)
  const chipped=sat((.037-Math.min(u,v,1-u,1-v))*30)
  return 120+stripe+(R()-.45)*22+(a-.5)*37+(b-.5)*28+(c-.5)*22-(type===2?30:47)*crack*(.25+b)-chipped*(90*R()+25)
 })
 return m
}
function malachite(){
 const pts=[[-.3,.42,.25],[.6,.72,.03],[.44,.41,.094],[.58,.43,.01],[.34,.29,.02],[.35,.67,.117],[.44,.6,.04],[.7,.58,.075],[.18,.32,.05],[.63,.18,.05],[.38,.9,.034],[.7,.8,.085],[.78,.35,.025],[.23,.56,.04],[.56,.6,.037],[.13,.73,.06],[.53,.32,.018],[.45,.44,.01],[.77,.25,.035]]
 const m=map(1024,(x,y,u,v)=>{
  const n=N(7*u,7*v),d=N(22*u,30*v),e=N(80*u,129*v),h=N(350*u,320*v)
  u+=(n-.5)*.055+(d-.5)*.008+(e-.5)*.003
  v+=(N(5*u,6*v)-.5)*.049+(d-.5)*.007+(e-.5)*.002
  let a=9,b=8
  for(let k=0;k<pts.length;k++){
   const p=pts[k],i=u-p[0],j=v-p[1],w=Math.sqrt(i*i+j*j)-p[2]*.58
   if(w<a){b=a;a=w}else if(w<b)b=w
  }
  let depth=a-Math.pow(Math.max(0,.019-(b-a)),2)*13
  let value=depth*648+n*.4+d*.28+e*.22+h*.18
  const k=.45*N(value*.26,6)+.19*N(value,7)+.22*N(value*.09,4)+.16*N(value*1.8,4)
  let g= sat((k-.23)*1.85+.04*R()+.04*(h-.5))
  g=lerp(g,.06,sat((-a-.01)*125)*.6)
  const q=232*Math.pow(g,3.4)
  return [3+q*.63,30+g*138+q*.14,20+g*68+q*.32]
 },true)
 return m
}
function mesh(parent,geo,mat){
 const m=new T.Mesh(geo,mat);parent.add(m);return m
}
const mat=(color,roughness,metalness,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
function instance(parent,geo,material,parts){
 if(!parts.length)return
 const m=new T.InstancedMesh(geo,material,parts.length),o=new T.Object3D()
 parts.forEach(([x,y,z,s,h,d,rx,ry,rz,tint],i)=>{
  o.position.set(x,y,z);o.scale.set(s,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  m.setMatrixAt(i,o.matrix);m.setColorAt(i,tint)
 })
 parent.add(m);return m
}
function mineralBody(v,parent,grain){
 const cut=v===3
 const colors=[[0x701e10,0xd45a30,0x4a302f],[0x39343b,0xbeb5a7,0x66625d],[0x564841,0xd8c6b2,0xd0c1a3],[0x054328,0x158356,0x007250]][v].map(C)
 const [w,h,d]=[[2.47,1.61,1.59],[2.35,.91,1.49],[2.4,.85,1.56],[2.32,1.69,1.4]][v]
 const sphere=new T.SphereGeometry(1,236,144),attr=sphere.attributes.position,uv=sphere.attributes.uv
 const pos=[],c=new T.Color(),p=V(),segment=new Float32Array(attr.count*3),baseColor=[]
 const [ax,ay,az]=[R()*28,R()*28,R()*28]
 const m0=v===0?-.14:v===3?.22:-.07
 for(let i=0;i<attr.count;i++){
  p.fromBufferAttribute(attr,i)
  const x=p.x*w,y=p.y*h,z=p.z*d
  const f=(a,b=1)=>N(ax+x*a,ay+y*a*b,az+z*a)-.5
  const A=f(.98), B=f(2.26), D=f(4.32), F=f(11), G=f(21), H=f(41)
  const chip=sat((.08-Math.abs(f(1.39)+D*.23+F*.11))*18)
  const density=f(1.8,2.9)+.53*D+.37*G
  const s=1+(.36*A+.17*B+.106*D+.058*F+.036*G+.018*H-chip*.035)*(cut?.45:1)
  const X=Math.min(2.41,Math.max(-2.41,x*s))+m0*y*.4
  let Y=y*s+.85*h+x*m0
  Y=Math.max(.008,Y)
  let Z=z*s
  if(cut){
   const plane=.66-.30*X-.142*(Y-1.38),face=sat((Z-plane+.025)/.03)
   Z=Math.min(plane,Z)
   uv.setXY(i,X/5.95+.5,Y/5.95+.265)
   c.setRGB(.22+.78*face,.22+.78*face,.22+.78*face)
   c.multiplyScalar(lerp(.38+1.1*sat(A+.42+G*.35),1,face))
  }else{
   c.copy(colors[0]).lerp(colors[1],sat(.35+density*.92+H*.23))
   const edge=f(.71)+.18*A+.26*F+.1*G
   c.lerp(colors[2],sat((edge-.11)*5))
   const bands=sat((f(.57,8)+F*.5+.3*H+.12*G)*3)
   c.multiplyScalar(1.05+G*.45+H*.45-chip*.47+bands*.25)
   if(v===0)c.multiplyScalar(.76)
  }
  c.multiplyScalar(.18+.82*sat(Y/.49))
  if(v===1||v===2)c.multiplyScalar(.53+.57*sat((Math.hypot(X,Z)-.48)/1.6))
  c.toArray(segment,i*3);attr.setXYZ(i,X,Y,Z)
  pos.push([X,Y,Z])
 }
 sphere.setAttribute('color',new T.BufferAttribute(segment,3));sphere.computeVertexNormals()
 const surface=mat(0xffffff,cut?.28:v===0?.7:.82,cut?.10:v===0?.27:.07,{vertexColors:true,map:cut?malachite():grain,bumpMap:grain,bumpScale:cut?.0022:.031,envMapIntensity:cut?.47:.54})
 const stone=mesh(parent,sphere,surface)
 return {stone,pos}
}


function octa(){
 const g=new T.OctahedronGeometry(.68)
 const a=g.attributes.uv
 for(let i=0;i<a.count;i+=3){
  const d=R()*.2
  a.setXY(i,0,d);a.setXY(i+1,.5,.8+d);a.setXY(i+2,1,d)
 }
 return g
}
function box(){
 const g=new RoundedBoxGeometry(1,1,1,1,.011)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)if((i<uv.count/3||i>=uv.count*2/3)&&i<uv.count*2/3)uv.setXY(i,uv.getY(i),uv.getX(i))
 return g
}
function plate(){
 const g=new T.CylinderGeometry(.5,.46,1,6)
 return g
}
const captions=[
 [['赤铁矿','红褐色粉末是辨认赤铁矿的一条重要线索。块状标本的颜色并不完全相同。'],['片状晶簇','有些赤铁矿表面具金属光泽。矿物中的铁以化合物的形式存在。']],
 [['伴生岩石','深色晶体和浅色岩石共生。矿石中磁铁矿的质量分数需要测定。'],['八面体晶形','磁铁矿常见八面体晶体，可被磁铁吸引。其主要成分为 Fe₃O₄。']],
 [['岩石基质','黄铁矿的化学式是 FeS₂，式中不含金元素。'],['立方晶面','可见呈黄铜色、有生长条纹的立方晶体。含硫的矿物会增加炼铁除杂的难度。']],
 [['切磨面','切开可见深浅交替的绿色环带。孔雀石的主要成分是碱式碳酸铜。'],['葡萄状外表','孔雀石表面常呈葡萄状或肾状。绿色外观只能帮助初步辨认。']]
]
export function specimen(v=0,register=()=>{}){
 seed=777+v*75
 const root=new T.Group(),grain=granite(),{stone,pos}=mineralBody(v,root,grain)
 register(stone,...captions[v][0])
 const rock= v===0||v===3
 const tint=[0x593b34,0x262b33,0xeab456,0x055931][v]
 const t=v===3?grain:strata(v)
 const shine=mat(tint,[.36,.29,.3,.55][v],[.78,.75,.86,.15][v],{map:t,bumpMap:t,bumpScale:[.009,.007,.012,.009][v],envMapIntensity:v===3?.43:1})
 const samples=[],blocks=[],dust=[]
 const solid=v===0?plate():v===1?octa():v===2?box():new T.SphereGeometry(.5,16,11)
 const add=(x,y,z,s,a,b,c,k=1)=>blocks.push([x,y,z,s,s*(v===0?.19:1),s,a,b,c,C(0xffffff).multiplyScalar(k)])
 if(v===1){
  add(-.55,2.03,.05,2.92,.18,.22,-.25)
  add(.96,1.79,-.29,2.33,-.2,-.08,.32,.82)
  add(-1.38,1.36,.37,1.84,-.13,-.38,.52,.85)
  add(.71,1.38,.69,1.62,.23,.31,-.32,.9)
  add(-.58,1.38,.93,1.11,.08,.1,.4)
 }else if(v===2){
  add(-.52,2.01,-.28,2.05,.20,-.32,-.18)
  add(1.04,1.66,.07,1.43,.37,.22,.34,.95)
  add(-1.37,1.18,.35,1.26,.16,-.21,.39,.95)
  add(.06,1.21,.79,.92,.46,.63,.39)
  add(1.41,1.19,-.76,.82,.22,-.49,-.13)
  add(-.13,1.75,-1.10,1.21,-.22,-.17,-.32)
 }
 for(let i=0;i<2500;i++){
  let [x,y,z]=pos[Math.floor(R()*pos.length)]
  if(y<.16||Math.abs(x)>2.54||Math.abs(z)>1.75||y>(rock?3.4:1.95))continue
  const a=N(x*2,y*2,z*2),b=N(x*4.3,y*4.3,z*4.3),s=(.025+Math.pow(R(),3)*.19)*(.58+a)
  const w=(.22+.95*R())*(.39+.6*sat(y))
  if(v===0){
   if(a+.28*b>.64&&y>1&&i<1030) {
    const r=.04+s*1.45
    samples.push([x,y,z,r,r*(.035+.19*R()),r*1.1,x*.65+R()*.3,y+R(),z+.47*R(),C(0xffffff).multiplyScalar(w)])
   }
  }else if(v===3){
   if(z+.3*x+.142*(y-1.38)>.29||i>1170||y<.29)continue
   const r=.061+s*1.89
   samples.push([x,y,z,r,r*.92,r,R(),R(),R(),C(0xffffff).multiplyScalar(.54+1.12*w)])
  }else if(y>.46&&a+.26*b>.56&&i<1300){
   const g=(.089+.58*R()**5)*sat((y-.4)*1.51)
   samples.push([x,y,z,g,g,g,.54*x+R()*.29,.58*R(),z*.52+R()*.21,C(0xffffff).multiplyScalar(.24+.63*w)])
  }
  if(v!==3&&a>.31){
   const j=(v===0?.83:1.26)*s
   dust.push([x,y,z,j,j*(.41+.42*R()),j*1.09,4*R(),4*R(),4*R(),C(0xffffff).multiplyScalar(w)])
  }
 }
 if(v===0){
  for(const [x,y,z,angle,ht] of [[.32,2.36,.81,.63,.86],[1.42,1.9,.37,.55,.76],[-1.23,2.05,.72,.73,.57]]){
   for(let j=0;j<24;j++){
    const a=j*2.4,r=.16+.31*(j/24),s=ht*(.62+.48*R())
    add(x+r*Math.cos(a),y+.11*R(),z+.36*r*Math.sin(a),s,angle+.45*Math.sin(a),a,.63*Math.cos(a),.71+.33*R())
   }
  }
 }
 if(blocks.length){
  const giant=instance(root,solid,shine,blocks);register(giant,...captions[v][1])
 }
 const smaller=instance(root,v===2?new T.BoxGeometry(1,1,1):solid,shine,samples)
 if(smaller)register(smaller,...captions[v][1])
 if(dust.length){
  const chip=instance(root,new T.IcosahedronGeometry(.42),mat([0x8a3d25,0x82766e,0xb8a789][v],.87,.13,{map:grain,envMapIntensity:.36}),dust)
  register(chip,...captions[v][0])
 }
 contact(root)
 return root
}
function plinth(root){
 function band(r,base,h,y,col,roughness,metalness,env=.5){
  const obj=mesh(root,new T.CylinderGeometry(r,base,h,144),mat(col,roughness,metalness,{envMapIntensity:env}))
  obj.position.y=y
 }
 band(3.03,3.08,.07,-.037,0x101823,.52,.74,.14)
 band(3.08,3.08,.016,-.082,0xcca873,.33,.76)
 band(3.08,3.08,.129,-.156,0x202938,.38,.87)
 band(3.08,3.01,.054,-.246,0x1b1d21,.28,.7)
 band(2.84,2.77,.113,-.329,0x141821,.61,.46)
 const shade=map(256,(x,y,u,v)=>{
  const d=Math.hypot(2*u-1,2*v-1)
  return Math.pow(sat((1-d)*1.98),1.55)*254
 })
 const plane=mesh(root,new T.PlaneGeometry(5.89,4.59),new T.MeshBasicMaterial({color:0x030306,depthWrite:false,transparent:true,alphaMap:shade}))
 plane.rotation.x=-pi*.5;plane.position.y=.001
}
// Build one shared local-space micro-occlusion volume for the crystal aggregate.
// A fixed sampling step makes facets and inclusions occlude one another without shadow maps.
function contact(root){
 const n=128,cell=6.4/n,buf=new Uint8Array(n**3),A=V(),B=V(),D=V(),M=new T.Matrix4(),shift=V(3.2,.85,3.2)
 const materials=new Set()
 function put(a,b,c){
  const w=Math.ceil(a.distanceTo(b)*1.45),h=Math.ceil(Math.max(a.distanceTo(c),b.distanceTo(c))*1.45)
  const W=Math.max(1,w),H=Math.max(1,h)
  for(let y=0;y<=H;y++){
   const yy=y/H,t=1-yy,p=a.x*t+c.x*yy,q=a.y*t+c.y*yy,r=a.z*t+c.z*yy
   const k=Math.max(1,Math.ceil(W*t)),u=t/k,dx=(b.x-a.x)*u,dy=(b.y-a.y)*u,dz=(b.z-a.z)*u
   for(let x=0;x<=k;x++){
    const i=(p+dx*x|0)+n*((q+dy*x|0)+n*(r+dz*x|0))
    buf[i]=255
   }
  }
 }
 root.children.forEach(obj=>{
  if(!obj.geometry)return
  const g=obj.geometry,at=g.attributes.position,idx=g.index?.array
  materials.add(obj.material)
  for(let j=0;j<(obj.isInstancedMesh?obj.count:1);j++){
   if(obj.isInstancedMesh)obj.getMatrixAt(j,M);else M.identity()
   for(let i=0;i<(idx?idx.length:at.count);i+=3){
    A.fromBufferAttribute(at,idx?idx[i]:i).applyMatrix4(M).add(shift).multiplyScalar(1/cell)
    B.fromBufferAttribute(at,idx?idx[i+1]:i+1).applyMatrix4(M).add(shift).multiplyScalar(1/cell)
    D.fromBufferAttribute(at,idx?idx[i+2]:i+2).applyMatrix4(M).add(shift).multiplyScalar(1/cell)
    put(A,B,D)
   }
  }
 })
 const map3=new T.Data3DTexture(buf,n,n,n)
 map3.format=T.RedFormat;map3.type=T.UnsignedByteType;map3.magFilter=T.LinearFilter;map3.minFilter=T.LinearMipmapLinearFilter
 map3.generateMipmaps=true;map3.needsUpdate=true
 for(const m of materials){
  m.onBeforeCompile=shader=>{
   shader.uniforms.occ={value:map3}
   const varying='varying vec3 oreCoord; varying vec3 oreN;\n'
   shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     #ifdef USE_INSTANCING
        oreCoord = (instanceMatrix * vec4(transformed,1.)).xyz;
        oreN = normalize(mat3(instanceMatrix)*objectNormal);
     #else
        oreCoord = transformed;
        oreN = objectNormal;
     #endif
   `)
   shader.fragmentShader='uniform highp sampler3D occ;\n'+varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 P = (oreCoord+vec3(3.2,0.85,3.2)) / 6.4;
     vec3 N = normalize(oreN) / 128.;
     vec3 L = normalize(vec3(-.41,.78,.46)) / 128.;
     float ao = textureLod(occ,P+N*2.36,1.).r*1.85 + textureLod(occ,P+N*4.55,2.).r*2.32 + textureLod(occ,P+N*8.8,3.).r*2.71;
     vec3 p = P+N*2.48;
     float vis = textureLod(occ,p+L*2.5,1.125).r + textureLod(occ,p+L*4.85,1.4).r + textureLod(occ,p+L*7.92,2.).r + textureLod(occ,p+L*12.91,2.58).r + textureLod(occ,p+L*19.75,3.01).r + textureLod(occ,p+L*28.88,3.58).r;
     outgoingLight *= (0.09+0.91*exp(-.84*ao))*(0.32+0.68*exp(-1.39*vis))*smoothstep(-.23,.28,oreCoord.y);
     #include <opaque_fragment>
   `)
  }
 }
 root.children[0].material.addEventListener('dispose',()=>map3.dispose())
}



export {plinth,contact}
