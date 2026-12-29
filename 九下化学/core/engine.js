import * as T from 'three'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),pi=Math.PI,TAU=2*pi,rad=pi/180,{abs,cos,sin,atan2,floor,sqrt,min,max,round,pow}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(x,y,k)=>x+(y-x)*k,V=(...a)=>new T.Vector3(...a)
let randSeed=54321,rand=()=>((randSeed=Math.imul(randSeed,1664525)+1013904223>>>0)/4294967296)
const cvs=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let host=$('#lab'),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.3,110),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
host.appendChild(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.85
const hdr=new RGBELoader().parse(Uint8Array.from(atob($('#env').textContent),c=>c.charCodeAt(0)).buffer)
let env=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,T.HalfFloatType)
env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.LinearSRGBColorSpace;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true
scene.background=scene.environment=env;scene.environmentIntensity=.65;scene.backgroundIntensity=.96;scene.backgroundBlurriness=.052;scene.backgroundRotation.y=-.71;scene.environmentRotation.y=-1.1
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a)
let key=put(scene,new T.DirectionalLight(0xffe0b5,2.93),-6,10,1.4)
key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:33});key.shadow.normalBias=.009;key.shadow.bias=-.0002
put(scene,new T.DirectionalLight(0xd5edff,1.32),3,4,-6)
function tex(a,color=true){let t=new T.CanvasTexture(a);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function noise(brushed=false){
let a=cvs(512,512),g=a.getContext('2d'),im=g.createImageData(512,512)
for(let y=0;y<512;y++){let u=rand();for(let x=0;x<512;x++){let i=(y*512+x)*4,v=brushed?95+112*u+40*rand():125+130*rand();im.data.set([v,v,v,255],i)}}
g.putImageData(im,0,0)
for(let i=0;i<280;i++){g.strokeStyle=rand()<.5?'#0000003f':'#ffffff38';g.lineWidth=rand();g.beginPath();let x=rand()*512,y=rand()*512;g.moveTo(x,y);g.lineTo(x+rand()*33,y+(rand()-.5)*18);g.stroke()}
let t=tex(a,false);t.repeat.set(1.5,1.5);return t}
let rough=noise(),brush=noise(true)
function mat(c,m=.1,r=.45,e={}){return new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...e})}
let metal=(c,r=.31,m=.93)=>mat(c,m,r,{roughnessMap:brush,bumpMap:brush,bumpScale:.00039})
const steel=metal(0xd0d4d6,.34),chrome=metal(0xedf1ff,.2),iron=metal(0x737986,.5),gold=metal(0xe9ad50,.34),brass=metal(0xf0c16a,.265),cu=metal(0xe17d45,.36),cud=metal(0xb3592d,.42)
const paint=c=>new T.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.49,roughnessMap:rough,bumpMap:rough,bumpScale:.00076,clearcoat:.48,clearcoatRoughness:.245})
let north=paint(0xb21e14),south=paint(0x0a3e94),coil=new T.MeshPhysicalMaterial({color:0xdd6025,metalness:.87,roughness:.25,clearcoat:.58,clearcoatRoughness:.19}),base=paint(0x182127),black=mat(0x101419,.25,.48,{roughnessMap:rough}),ebony=mat(0x211712,.19,.37),rubber=mat(0x131319,.05,.52),graphite=mat(0x343238,.2,.64,{roughnessMap:rough,bumpMap:rough,bumpScale:.003}),tape=mat(0x151c23,.1,.46,{bumpMap:brush,bumpScale:.002}),cordR=mat(0xba150d,.03,.36),cordB=mat(0x12181f,.02,.39),ivory=mat(0xfff6da,.03,.39),yellow=mat(0xffaa16,.36,.31)
let cube=new T.BoxGeometry(),ballG=new T.SphereGeometry(1,24,14),geo=new Map()
function mesh(p,g,m,...a){let o=put(p,new T.Mesh(g,m),...a);o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=!m.isMeshBasicMaterial;return o}
function box(p,m,x,y,z,w,h,d,r=0){if(r){let k=[w,h,d,r].join();if(!geo.has(k))geo.set(k,new RoundedBoxGeometry(w,h,d,3,r));return mesh(p,geo.get(k),m,x,y,z)}
let a=mesh(p,cube,m,x,y,z);a.scale.set(w,h,d);return a}
function ball(p,m,x,y,z,r,h=r,d=r){let a=mesh(p,ballG,m,x,y,z);a.scale.set(r,h,d);return a}
function axis(o,a){if(a==='z')o.rotation.x=pi/2;if(a==='x')o.rotation.z=-pi/2;return o}
function cy(p,m,x,y,z,r,l,a='y',r2=r,n=48){let k=[r,r2,l,n].join();if(!geo.has(k))geo.set(k,new T.CylinderGeometry(r2,r,l,n));return axis(mesh(p,geo.get(k),m,x,y,z),a)}
function ring(p,m,x,y,z,r,t,a='z'){let k=['o',r,t].join();if(!geo.has(k))geo.set(k,new T.TorusGeometry(r,t,9,60));let o=mesh(p,geo.get(k),m,x,y,z);if(a==='y')o.rotation.x=pi/2;if(a==='x')o.rotation.y=pi/2;return o}
function rod(p,m,a,b,r,r2=r){let v=V(...b).sub(V(...a)),o=cy(p,m,...a.map((n,i)=>(n+b[i])*.5),r,v.length(),'y',r2,16);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function tube(p,m,points,r,n=48,closed=false){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(u=>V(...u)),closed),n,r,10,closed),m)}
function extrude(p,m,s,d,x,y,z,b=.014){return mesh(p,new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:28}),m,x,y,z-d/2+b)}
function decal(p,c,x,y,z,w,h,horiz=false){let mp=tex(c);mp.wrapS=mp.wrapT=T.ClampToEdgeWrapping;let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:mp,transparent:true,depthWrite:false,toneMapped:false}),x,y,z);if(horiz)o.rotation.x=-pi/2;return o}
function label(p,str,x,y,z,w,h,col='#fff9e6',horiz=false){let c=cvs(768,Math.ceil(h/w*768)),g=c.getContext('2d');g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='700 '+floor(c.height*.89)+'px Arial,Microsoft YaHei';g.fillText(str,384,c.height*.538,739);return decal(p,c,x,y,z,w,h,horiz)}
let ao=cvAO()
function cvAO(){let c=cvs(128,128),g=c.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#180e07c7');a.addColorStop(.54,'#10090063');a.addColorStop(1,'#2b130000');g.fillStyle=a;g.fillRect(0,0,128,128);return new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false})}
function contact(p,x,y,z,w,h){mesh(p,new T.PlaneGeometry(w,h),ao,x,y,z).rotation.x=-pi/2}
function screw(p,x,y,z,r=.095,dir='y',m=steel){let a=axis(group(p,x,y,z),dir);cy(a,iron,0,.01,0,r*1.27,.024);ring(a,chrome,0,.02,0,r*1.12,r*.08,'y');cy(a,m,0,.036,0,r,.04,'y',r*.94);cy(a,m,0,.064,0,r*.94,.021,'y',r*.8)
let sl=box(a,black,0,.076,0,r*1.54,.007,.028);sl.rotation.y=rand()*pi
if(r>.09){box(a,black,0,.076,0,.028,.008,r*1.39).rotation.y=sl.rotation.y}return a}
function nut(p,x,y,z,r,m=steel,dir='y'){let a=axis(group(p,x,y,z),dir);cy(a,iron,0,.014,0,r*1.19,.037);cy(a,m,0,.095,0,r,.134,'y',r,6);cy(a,m,0,.17,0,r,.028,'y',r*.81,6);cy(a,black,0,.187,0,r*.57,.014);cy(a,steel,0,.199,0,r*.43,.037)}
function grip(p,x,y,z,r,h,m){let a=group(p,x,y,z);cy(a,m,0,0,0,r,h);for(let i=0;i<36;i++){let u=i*TAU/36;cy(a,m,r*sin(u),0,r*cos(u),.012,h*.83,'y',.012,6)}
for(let j of [-1,1])cy(a,m,0,j*h/2,0,r*.973,.026,'y',r*.964);return a}
function wood(){let c=cvs(1024,512),g=c.getContext('2d');g.fillStyle='#774529';g.fillRect(0,0,1024,512)
for(let j=0;j<6600;j++){let y=rand()*512;g.lineWidth=rand()*1.27;g.strokeStyle=rand()<.5?'#1a080229':'#edb56924';g.beginPath();let x=rand()*1524-500;g.moveTo(x,y);g.bezierCurveTo(x+130,y+6*sin(y*.086),x+360,y+8*cos(y*.086),x+550,y+3);g.stroke()}
let t=tex(c);return mat(0xffffff,.08,.395,{map:t,bumpMap:t,bumpScale:.004})}
const oak=wood()
