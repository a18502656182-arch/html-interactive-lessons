import * as T from './three.module.min.js'
const PI=Math.PI,tau=PI*2,R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let scene,cam,seed=13
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const env=paint(1024,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);['#fbffff','#879eae','#111c29','#081823','#39536a'].forEach((x,i)=>g.addColorStop(i/4,x));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let [x,y,a,b,col] of [[40,115,200,64,'#fff'],[400,183,38,110,'#87f9ff'],[530,66,60,110,'#fff'],[770,130,210,44,'#ffffff'],[790,279,190,12,'#38beff'],[0,300,290,8,'#ffc778'],[200,295,100,30,'#2288ff']]){c.fillStyle=col;c.fillRect(x,y,a,b)}
})
env.mapping=T.EquirectangularReflectionMapping
const mat=(color,metalness=.44,roughness=.26,x={})=>new T.MeshStandardMaterial({color,roughness,metalness,...x})
const flat=(color,opacity=1,x={})=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,toneMapped:false,...x})
const steel=mat(0x58738b,.85),black=mat(0x071324,.64),shell=mat(0xc9dae1,.31,.22),graph=mat(0x1f3446,.8),rub=mat(0x061420,.18,.5),gold=mat(0xff6006,.27,.24),glass=mat(0x001222,.64,.12),chrome=mat(0xcbdde6,.96,.11)
const ice=flat(0x76fffa),aqua=flat(0x11dbf7),sun=flat(0xffb63f),light=flat(0xe3ffff),dark=flat(0x061622)
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...pos){return add(p,new T.Group(),...pos)}
function mesh(p,g,m,...pos){let o=add(p,new T.Mesh(g,m),...pos);o.receiveShadow=o.castShadow=!m.transparent&&!m.isMeshBasicMaterial;return o}
function ball(p,m,x=0,y=0,z=0,a=1,b=a,c=a){let o=mesh(p,new T.SphereGeometry(1,72,48),m,x,y,z);o.scale.set(a,b,c);return o}
function cyl(p,m,x,y,z,a,b,h,n=64){return mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z)}
function ring(p,m,x,y,z,r,t=.03,arc=tau){return mesh(p,new T.TorusGeometry(r,t,16,108,arc),m,x,y,z)}
function hoop(p,m,y,r,t){return ring(p,m,0,y,0,r,t).rotateX(PI/2)}
function block(p,m,x,y,z,w,h,d,r=.05){
 if(!r)return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)
 r=Math.min(r,w*.49,h*.49);let a=w/2,b=h/2,s=new T.Shape()
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
 let e=Math.min(r*.25,d*.23,.048)
 let geo=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelThickness:e,bevelSize:e,bevelSegments:4,curveSegments:14});geo.center()
 return mesh(p,geo,m,x,y,z)
}
const shine=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffff');g.addColorStop(.25,'#ffffff8a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(p,x,y,z,w,h,color=0x0bffe7,opacity=.5){let s=new T.Sprite(new T.SpriteMaterial({map:shine,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity,toneMapped:false}));add(p,s,x,y,z).scale.set(w,h,1);return s}
function setup(w,h,width,tilt=0,rot=0){
 scene=new T.Scene();scene.environment=env;scene.environmentIntensity=1.25;R.setSize(w,h)
 const b=width*h/w*.5
 cam=new T.OrthographicCamera(-width/2,width/2,b,-b,.1,120)
 cam.position.set(12*Math.sin(rot),12*Math.tan(tilt),12*Math.cos(rot));cam.lookAt(0,0,0)
 const key=add(scene,new T.DirectionalLight(0xf2fcff,2.45),-4,7,5)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{top:6,bottom:-6,left:-6,right:6,near:.1,far:35});key.shadow.normalBias=.012;key.shadow.bias=-.00015
 add(scene,new T.DirectionalLight(0x19eaff,3.25),3,3,-5)
 add(scene,new T.DirectionalLight(0x218afd,1.1),1,-3,1)
 add(scene,new T.HemisphereLight(0xeffaff,0x405d96,.48))
 return group(scene)
}
function bot(){
 const p=setup(900,900,5.1,.16);p.rotation.set(.04,-.36,-.12)
 ball(p,black,0,.08,0,1.52,1.29,1.27)
 ball(p,shell,0,.19,-.06,1.57,1.26,1.29)
 const front=group(p,0,.21,.89)
 block(front,steel,0,0,-.05,2.62,1.49,.49,.68)
 block(front,black,0,0,0,2.53,1.4,.56,.66)
 block(front,glass,0,0,.09,2.39,1.26,.53,.59)
 for(let k of [-1,1]){
  let x=.49*k
  block(front,ice,x,0,.375,.218,.55,.032,.1).rotation.z=k*-.18
  glow(front,x,0,.42,.85,1.2,0x1fffff,.39)
  for(let j=0;j<3;j++)block(front,aqua,k*(.81+.059*j),-.18,.37,.02,.074,.01,.01).rotation.z=-.35
  block(front,steel,k*.7,.471,.369,.29,.012,.01,0)
  let ear=group(p,1.38*k,.16,.02)
  ear.rotation.z=-k*PI/2
  for(let [m,y,r,h] of [[black,0,.705,.29],[chrome,.16,.63,.11],[gold,.278,.606,.16],[black,.394,.45,.12],[steel,.46,.363,.07],[ice,.51,.25,.035],[dark,.54,.17,.035]])cyl(ear,m,0,y,0,r,r,h)
  hoop(ear,ice,.36,.495,.018)
  for(let i=0;i<8;i++){let a=tau*i/8;ball(ear,rub,.526*Math.cos(a),.359,.526*Math.sin(a),.04)}
  let antenna=group(p,1.29*k,.63,-.23);antenna.rotation.z=-k*.46
  block(antenna,steel,0,.34,0,.19,.89,.22,.04)
  block(antenna,shell,0,.73,0,.26,.94,.26,.08)
  block(antenna,gold,0,1.16,0,.267,.14,.275,.035)
  block(antenna,aqua,0,.86,.145,.08,.3,.016,.025)
  let claw=group(p,k*1.48,-.9,.28);claw.rotation.z=k*.65
  ball(claw,black,0,.03,0,.306,.57,.33)
  ball(claw,shell,k*.07,.015,.02,.32,.51,.35)
  cyl(claw,steel,0,-.365,0,.282,.245,.17);hoop(claw,ice,-.37,.259,.022)
  for(let j of [-1,1])block(claw,black,j*.136,-.56,0,.126,.29,.19,.062).rotation.z=-.21*j
 }
 for(let [m,y,a,b,h] of [[steel,-.89,1,.87,.26],[gold,-1.09,.94,.84,.19],[black,-1.27,.83,.63,.2],[chrome,-1.394,.66,.55,.09],[ice,-1.475,.55,.49,.08]])cyl(p,m,0,y,0,a,b,h)
 for(let i=0;i<18;i++){let a=i*tau/18;block(p,rub,.75*Math.sin(a),-1.255,.75*Math.cos(a),.127,.107,.03,.01).rotation.y=a}
 hoop(p,ice,-1.32,.7,.022);glow(p,0,-1.55,0,2,.74,0x00ffff,.87);glow(p,0,-1.71,0,1.3,1.2)
 for(let i of [-1,0,1])block(p,graph,i*.143,1.29,.48,.065,.046,.35,.025).rotation.x=.45
 block(p,gold,0,-.65,1.024,.43,.118,.099,.04)
}


function lab(){
 const p=setup(2100,1300,18)
 cam=new T.PerspectiveCamera(58,21/13,.02,70);cam.position.set(0,1.25,7);cam.lookAt(0,1.42,-6)
 const sky=paint(2050,1500,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 for(let [k,v] of [[0,'#020713'],[.27,'#092043'],[.48,'#115b88'],[.65,'#83dff9'],[1,'#051426']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<3000;j++){c.fillStyle='rgba(212,254,255,'+rand()*.78+')';c.fillRect(rand()*w,rand()*h,rand()*3,1.5)}
 c.save();c.translate(1150,3420);c.rotate(-.15)
 g=c.createRadialGradient(0,0,2100,0,0,3000)
 for(let [k,v] of [[0,'#031022'],[.38,'#062e52'],[.54,'#0e71a3'],[.609,'#40d9ff'],[.62,'#ebffff'],[.635,'#3fdfffaa'],[.7,'#39b6fd40'],[1,'#2eb3ff00']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(-1500,-3100,3000,1600)
 for(let j=0;j<1350;j++){let t=rand()-.5,r=2666-rand()*400;c.fillStyle='rgba(185,230,255,'+rand()*.115+')';c.beginPath();c.ellipse(Math.sin(t)*r,-Math.cos(t)*r,rand()*75,rand()*5,t,0,tau);c.fill()}
 c.restore()
 })
 mesh(p,new T.PlaneGeometry(56,41),flat(0xffffff,1,{map:sky}),0,1,-22)
 for(let k of [-1,1]){
 const mix=mat(0x0b213c,.77,.37)
 for(let i=0;i<5;i++){
 let z=3-i*3.45
 block(p,mix,k*8,1,z,.42,14,3.33,0)
 block(p,steel,k*7.58,-.87,z,.68,2.8,3.24,.09)
 for(let j=0;j<7;j++)block(p,i%3?graph:steel,k*7.3,j*.246+.34,z,.48,.17,3.11,0)
 block(p,ice,k*7.15,2.3,z,.16,.071,3.24,0)
 block(p,aqua,k*7.1,-.79,z,.2,.055,3.34,0)
 for(let [m,x,y,w,h,ang] of [[graph,6.98,2.25,.65,7,0],[steel,6,5.4,1.15,4,-.79],[mix,2.73,6.68,5.22,1,0]]){
 let bar=block(p,m,k*x,y,z,w,h,.62,.06);bar.rotation.z=k*ang
 }
 block(p,light,k*5.48,4.74,z,.19,2.09,.69,.01).rotation.z=-k*.79
 block(p,graph,0,7.37,z,16,1,3.5,0)
 block(p,light,k*2.8,6.13,z,.18,.085,3.24,0)
 block(p,black,k*6,-.4,z,3,.32,3.5,.08)
 block(p,ice,k*4.47,-.4,z,.07,.046,3.49,0)
 }
 for(let i=0;i<5;i++){
 let x=k*(4.4+i*.44),z=-1.8-.11*i
 cyl(p,graph,x,.92,z,.185,.185,2.4);cyl(p,i===2?sun:aqua,x,.91,z,.191,.191,1.7)
 for(let y of [.08,1.75,2.07])cyl(p,chrome,x,y,z,.232,.232,.085)
 }
 let o=group(p,k*4.39,1.1,-2.53);o.rotation.y=-k*.4
 block(o,steel,0,0,0,2.4,1.9,.17,.11);block(o,dark,0,0,.11,2.31,1.8,.06,.06)
 for(let n=0;n<22;n++)block(o,n%7?mat(0x00aedf):ice,-.92+n*.087,-.56,.18,.052,rand()*.5,.026,0)
 ring(o,aqua,.45,.3,.18,.34,.016);ring(o,ice,.45,.3,.18,.26,.035,4)
 for(let n=0;n<6;n++)block(o,n%4?aqua:sun,-.6,.6-n*.111,.18,.23+rand()*.57,.032,.022,0)
 }
 for(let z of [-6,-9,-12]){
 let g=group(p,0,1,z)
 ring(g,graph,0,0,0,5.63,.36);ring(g,steel,0,0,.23,5.18,.123);ring(g,aqua,0,0,.35,5.25,.042)
 for(let i=0;i<28;i++){let a=i*tau/28;block(g,i%4?black:chrome,5.6*Math.cos(a),5.6*Math.sin(a),.34,.46,.96,.4,.072).rotation.z=a}
 }
 for(let i=-4;i<=4;i++){block(p,black,2*i,-1.99,-5,1.97,.36,23,0);block(p,aqua,2*i-1,-1.824,-5,.014,.03,23,0)}
 for(let k of [-1,1]){block(p,steel,5.31*k,-1.39,-6,2.12,3.34,1.23,.21);block(p,aqua,4.25*k,-.55,-5.31,.09,1.85,.07,0);glow(p,k*6,2,0,4,7,0x00caff,.4)}
 const t=group(p,0,-1.68,0)
 cyl(t,graph,0,0,0,5.115,5.4,.23);hoop(t,ice,.13,4.93,.035);hoop(t,steel,.112,3.9,.091)
 glow(p,2.3,1,-3,6,1.7,0x68eaff,.47)
}
function dock(){
 let p=setup(1152,470,8.8,.3)
 for(let [m,y,r,d] of [[rub,-.46,3.2,.33],[steel,-.316,3.55,.22],[aqua,-.12,3.42,.14],[graph,.014,3.55,.22],[chrome,.16,3.32,.1],[glass,.209,3.25,.057]])cyl(p,m,0,y,0,r,r,d,96)
 for(let [m,r,t] of [[ice,2.94,.031],[graph,2.7,.063],[steel,2.49,.019],[aqua,2.35,.015],[steel,1.887,.012]])hoop(p,m,.24,r,t)
 for(let i=0;i<80;i++){
 let a=i*tau/80,g=group(p);g.rotation.y=a
 block(g,i%5?steel:ice,0,.242,2.69,.047,.037,i%5?.15:.318,0)
 if(i%5===2){block(g,black,0,-.16,3.48,.54,.43,.24,.065);block(g,i%10===2?sun:steel,0,-.1,3.62,.33,.068,.05,.01)}
 }
 glow(p,0,.29,0,6,1.45,0x00deff,.28)
}
function vial(){
 const p=setup(590,590,4.3,.23,-.4);p.rotation.z=-.24
 const clear=mat(0x86e3fb,.1,.12,{opacity:.31,transparent:true,depthWrite:false,side:T.DoubleSide})
 let pts=[[.015,-1.47],[1,-1.47],[1.25,-1.4],[1.3,-1.27],[1.26,-1.09],[.491,.45],[.44,.6],[.44,1.46]]
 const lathe=(a,m)=>mesh(p,new T.LatheGeometry(a.map(x=>new T.Vector2(...x)),72),m)
 lathe(pts,clear);lathe([[0,-1.43],[.98,-1.43],[1.185,-1.37],[1.227,-1.25],[1.171,-1.07],[.714,-.14],[0,-.14]],mat(0x00baa9,.2,.14,{emissive:0x008787}))
 hoop(p,light,-.136,.71,.026);hoop(p,shell,-1.37,1.24,.042)
 for(let [y,m,h,r] of [[1.35,steel,.33,.54],[1.53,gold,.175,.475],[1.585,shell,.094,.47],[1.24,ice,.055,.565]])cyl(p,m,0,y,0,r,r,h)
 for(let i=0;i<4;i++)block(p,light,0,-1+i*.26,1.23-i*.128,.38-i%2*.19,.044,.036,0)
 for(let i=0;i<11;i++)ball(p,ice,rand()*.95-.49,-.97+rand()*1.24,.7,rand()*.09+.021)
}


function tile(p,neg,x=0,y=0,z=0){
 let g=group(p,x,y,z),m=neg?gold:mat(0x00aaa9,.38,.23),l=neg?sun:ice
 block(g,graph,0,0,0,1.62,1.62,1.52,.264)
 block(g,m,0,0,.1,1.68,1.68,1.016,.24)
 block(g,l,0,0,.572,1.65,1.65,.085,.245)
 block(g,steel,0,0,.672,1.73,1.73,.14,.21)
 block(g,m,0,0,.77,1.63,1.63,.1,.245)
 block(g,black,0,0,.832,1.43,1.43,.076,.19)
 block(g,l,0,.72,.884,.46,.045,.01,.012)
 for(let k of [-1,1])for(let i=-1;i<=1;i++)block(g,black,.85*k,-.3+.16*i,.11,.057,.072,.52,.016)
 return g
}
function icon(name){
 let p=setup(472,472,4.2,.33,-.49)
 if(name==='clock'){
  p.rotation.z=-.32
  for(let [m,r,z,h] of [[graph,1.442,0,.63],[gold,1.4,.31,.09],[shell,1.32,.41,.16],[glass,1.203,.516,.08]])cyl(p,m,0,-.18,z,r,r,h).rotateX(PI/2)
  for(let j=0;j<12;j++){let a=j*tau/12;block(p,j%3===0?sun:ice,1*Math.sin(a),-.18+Math.cos(a),.6,.075,.195,.05,.018).rotation.z=-a}
  block(p,light,0,.188,.65,.12,.766,.05,.04);block(p,sun,.248,-.352,.65,.66,.146,.05,.041).rotation.z=-.6
  ball(p,gold,0,-.18,.7,.177);cyl(p,steel,0,1.36,0,.21,.21,.22);cyl(p,gold,0,1.57,0,.352,.352,.23)
 }else if(name==='atom'){
  for(let i=0;i<3;i++){let g=group(p);g.rotation.set(.2,PI*.36,i*PI/3,'ZXY');ring(g,i===1?ice:shell,0,0,0,1.65,.059);ball(g,i===0?ice:gold,0,1.65,0,.212)}
  ball(p,mat(0x02bfd3,.45,.13),0,0,0,.78)
 }else if(name==='tile'||name==='neg'){
  cam.position.set(name==='neg'?2:-2,2.5,12);cam.lookAt(0,0,0);cam.zoom=1.775;cam.updateProjectionMatrix()
  tile(p,name==='neg')
 }else{
  p.rotation.z=-.13
  for(let k of [-1,1]){
  let g=tile(p,k===1,k*.816,k*.64,0);g.scale.setScalar(.89)
  block(g,light,0,0,.94,.81,.18,.071,.041)
  if(k===-1||name==='pair')block(g,light,0,0,.94,.18,.81,.071,.041)
  if(name==='pair'){g.rotation.y=.21;g.rotation.z=k*.39;g.scale.z=.25}
  }
 }
}
function rack(){
 const p=setup(840,660,6,.25,.42)
 for(let i=0;i<4;i++){
  let g=group(p,i-1.5,-.38,0)
  let m=mat(i===1?0xed6621:0x00abc9,.32,.16,{emissive:i===1?0x992211:0x006788})
  cyl(g,mat(0x89bada,.6,.16,{transparent:true,opacity:.32,depthWrite:false}),0,.3,0,.386,.386,2.37)
  let h=1.06+rand()*.96
  cyl(g,m,0,h/2-.87,0,.37,.37,h)
  for(let k=0;k<4;k++)block(g,light,0,.41-k*.19,.388,.12+k%2*.076,.024,.01,0)
  for(let [m,y,r,h] of [[chrome,1.44,.415,.24],[shell,1.61,.445,.13],[steel,-.74,.396,.47],[black,1.74,.346,.15],[ice,1.86,.285,.081]])cyl(g,m,0,y,0,r,r,h)
 }
 block(p,graph,0,-1.51,0,4.74,.67,1.63,.14);block(p,steel,0,-1.21,0,4.76,.19,1.62,.085)
 block(p,black,0,-1.54,.862,3.95,.24,.025,.05)
 for(let i=0;i<6;i++)block(p,i===5?sun:aqua,-1.63+i*.29,-1.54,.9,.19,.08,.04,0)
}
export function run(name){
 seed=143
 if(name==='bot')bot();else if(name==='lab')lab();else if(name==='dock')dock();else if(name==='rack')rack();else if(name==='vial')vial();else icon(name)
 R.render(scene,cam)
 return R.domElement.toDataURL('image/webp',.946)
}
