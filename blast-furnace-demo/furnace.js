import * as T from 'three'
const pi=Math.PI,tau=2*pi,V=(...p)=>new T.Vector3(...p),C=x=>new T.Color(x)
export function create({root,hit}){
 let seed=96413
 const r=()=>((seed=seed*16807%2147483647)/2147483647),S=Math.sin,K=Math.cos,cl=x=>Math.min(1,Math.max(x,0))
 const views=[
  {name:'高炉全景',target:[0,4.95,0],height:11.42,yaw:.055,pitch:.065,pins:[['炉顶加料',-.9,9.23,.32,1],['还原带',1.58,6.1,.15,3],['热风口',-2.14,2.26,.35,2],['出铁口',2.24,1.08,.5,4]]},
  {name:'炉顶装料',target:[0,8.41,0],height:4.59,yaw:-.28,pitch:.31,pins:[['装料斗',-.87,9.5,.24],['炉顶煤气',1.75,8.59,-.66],['料层',.77,7.3,.14,3]]},
  {name:'鼓风与燃烧',target:[0,2.65,0],height:4.65,yaw:-.13,pitch:.085,pins:[['预热空气',-2.18,2.23,.28],['焦炭燃烧',.73,2.37,.35],['生成 CO',-.45,3.68,.35,3]]},
  {name:'矿石还原',target:[0,5.65,0],height:5.3,yaw:.16,pitch:.075,pins:[['炉料下移',-.12,7.08,.39,1],['CO 上升',1.03,5.53,.35],['熔融下滴',-.81,3.68,.45,4]]},
  {name:'渣铁分层',target:[.18,1.18,.45],height:6.44,yaw:-.095,pitch:.28,pins:[['出渣口',-2.19,1.58,.38],['炉渣',-.72,1.67,.04],['生铁',.51,1.05,.05],['铁水包',3.39,.58,1.21]]}
 ]
 const add=(obj,x=0,y=0,z=0)=>{obj.position.set(x,y,z);root.add(obj);return obj}
 const mesh=(g,m,...p)=>add(new T.Mesh(g,m),...p)
 const hot={value:0},fires=[],pots={};
 const phase={value:0}, tick=[],cover=[]
 function texture(n,paint){let c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 const heatmap=texture(256,(ctx,n)=>{
  ctx.fillStyle='#888';ctx.fillRect(0,0,n,n)
  for(let i=4;i<=256;i*=2){
   let temp=document.createElement('canvas');temp.width=temp.height=i
   let q=temp.getContext('2d'),d=q.createImageData(i,i)
   for(let j=0;j<d.data.length;j+=4)d.data.set([r()*255,r()*255,r()*255,255],j)
   q.putImageData(d,0,0);ctx.globalAlpha=i===4?1:.82/Math.pow(i,.37);ctx.drawImage(temp,0,0,n,n)
  }
 })
 const steel=texture(512,(q,n)=>{
  let d=q.createImageData(n,n)
  for(let i=0;i<d.data.length;i+=4){let v=128+r()*112;d.data.set([v,v,v,255],i)}
  q.putImageData(d,0,0)
  for(let i=0;i<3000;i++){q.fillStyle=r()<.28?'#874c2531':'#19192418';q.fillRect(r()*n,r()*n,1+r()*4,r()**4*180+2)}
  for(let j=0;j<4;j++)for(let i=0;i<85;i++){q.fillStyle='#20191b06';q.fillRect(r()*n,128*j,r()*7+1,r()**3*38)}
 })
 for(let c of [steel,heatmap])c.anisotropy=4
 const mat=(c,m=.64,g=.49,more)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:g*.93,map:steel,roughnessMap:steel,envMapIntensity:1.15,...more})
 const black=mat(0x212938),brass=mat(0x92421e,.57),ring=mat(0x536375),armor=mat(0x2f3843),edge=mat(0x9aabaf,.79,.43),dark=mat(0x303849),rail=mat(0xc76916,.31,.49),brick=mat(0xab775b,.12,.87),gold=mat(0xfdba52,.44),amber=mat(0x633019),coal=mat(0x292735,.24,.77)
 // Oxide layers, ash streaks and highlights share plant coordinates.
 for(let m of [armor,edge,dark,ring,brass,brick,amber,gold,rail,black]){
  m.onBeforeCompile=f=>{
   f.uniforms.fNoise={value:heatmap};f.uniforms.uB=hot
   f.vertexShader='varying vec3 fWorld;\n'+f.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 f4=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      f4=instanceMatrix*f4;
    #endif
    fWorld=(modelMatrix*f4).xyz;`)
   f.fragmentShader='uniform sampler2D fNoise;uniform float uB;varying vec3 fWorld;\n'+f.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uvF=fWorld.xy+fWorld.z*vec2(.62,.133);
    vec3 soil=texture2D(fNoise,uvF*.59).rgb;
    vec3 fleck=texture2D(fNoise,uvF*3.93).rgb;
    vec3 streak=texture2D(fNoise,uvF*vec2(1.84,.176)).rgb;
    float grit=clamp(soil.r*.94+.38*fleck.b+.29*streak.r,.03,1.04);
    float soot=smoothstep(.55,.92,.55*streak.b+.45*soil.g+.23*fleck.r);
    float rust=smoothstep(.68,.98,.48*streak.g+.59*soil.b+.24*fleck.b);
    float fresnel=pow(clamp(1.-max(0.,dot(normal,normalize(vViewPosition))),0.,1.)+1e-5,3.);
    float ao=.69+.31*smoothstep(-1.6,0.,fWorld.z);
    ao*=1.-.48*smoothstep(1.65,1.99,mod(fWorld.y,2.))*(1.-smoothstep(.21,.67,fWorld.z));
    ao*=.41+.59*smoothstep(.03,.8,fWorld.y);
    outgoingLight*=ao*(.39+.72*grit)*(1.-.62*soot);
    outgoingLight+=vec3(.141,.046,.012)*rust*.55;
    outgoingLight+=vec3(.066,.087,.115)*fresnel*grit*ao;
    float ember=clamp(1.-abs(fWorld.y-2.24)/1.92,0.,1.);
    outgoingLight+=uB*vec3(.213,.041,.008)*ember*ember*clamp(1.5-abs(fWorld.x)*.53,0.,1.);
    #include <opaque_fragment>`)
  }
 }
 const solid=(c)=>new T.MeshBasicMaterial({color:c}),white=solid(0xffe7b2),red=solid(0xff5b07)
 const queue=new Map(),up=V(0,1,0),obj=new T.Object3D()
 function piece(g,m,x,y,z,w=1,h=1,d=1,b=null){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,0,0)
  if(b instanceof T.Vector3)obj.quaternion.setFromUnitVectors(up,b)
  else if(b)obj.rotation.set(...b)
  obj.updateMatrix();if(!queue.has(m))queue.set(m,new Map())
  let a=queue.get(m);if(!a.has(g))a.set(g,[]);a.get(g).push(obj.matrix.clone())
 }
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16),rivet=new T.CylinderGeometry(1,1,1,6),box=(m,...a)=>piece(cube,m,...a)
 function rod(m,a,b,w,n=16){
  const dir=V(...b).sub(V(...a)),len=dir.length()
  const v=V(...a).lerp(V(...b),.5)
  piece(n===6?rivet:cylinder,m,...v,w,len,w,dir.normalize())
 }
 function unit(m,x,y,z,w,h,d=w){piece(cylinder,m,x,y,z,w,h,d)}
 function tube(m,pts,w){let curve=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(curve,pts.length*6,w,16);return mesh(g,m)}
 function glow(x,y,z,w,h,co,opacity=.8){
  let spr=add(new T.Sprite(new T.SpriteMaterial({map:fog,color:co,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false})),x,y,z)
  spr.scale.set(w,h,1);spr.renderOrder=4;spr.userData.o=opacity;fires.push(spr);return spr
 }
 const fog=texture(128,(q,n)=>{let g=q.createRadialGradient(64,64,0,64,64,64);for(let [p,a] of [[0,1],[.17,.61],[.47,.195],[.78,.04],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');q.fillStyle=g;q.fillRect(0,0,n,n)})
 const shadow=(x,z,w,d,y=.025)=>{let a=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fog,color:0x040813,transparent:true,depthWrite:false,opacity:.99}),x,y,z);a.rotation.x=-pi/2;return a}
 shadow(0,0,17,8);shadow(0,0,13,7);shadow(3.4,1.21,6,3)
 // A single angular coordinate opens each concentric layer without scaling its wall thickness.
 const profile=[[1.53,.68],[1.53,2.2],[2.05,3.76],[2.05,4.05],[1.17,7.9],[1.17,8.25]]
 function radius(y){for(let i=1;i<profile.length;i++){let [a,b]=profile[i-1],[c,d]=profile[i];if(y<=d)return a+(c-a)*cl((y-b)/(d-b))}return 1.17}
 function shell(path,m,cap=true){
  let n=96,g=new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),n,0,tau),size=g.index.count/n
  let main=mesh(g,m)
  if(cap)cover.push(q=>{const f=Math.round(q*24);main.geometry.setDrawRange(f*size,(n-2*f)*size)})
  return main
 }
 function trim(w,h,y,m,cut=true,delta=.04){
   let l=w-delta,p=[[l,y-h/2],[w,y-h/2],[w,y+h/2],[l,y+h/2],[l,y-h/2]]
   return shell(p,m,cut)
 }
 let frame=shell([...profile.map(([a,b])=>[a+.365,b]),...profile.slice().reverse(),[1.895,.68]],armor)
 hit(frame,'高炉外壳','钢制外壳包覆耐火炉衬，内部由上向下分为不同工作区域。',0)
 for(let y of [.79,.94,1.88,2.03,2.55,3.1,3.7,4.11,4.87,5.6,6.4,7.2,7.85,8.19]){
  const w=radius(y)+.42
  trim(w,.091,y,black,true,.1);trim(w+.022,.035,y+.036,ring,true,.069)
 }
 // Service ribs and fasteners follow the width of the section.
 const stiffeners=new T.InstancedMesh(cube,ring,48*7),bolts=new T.InstancedMesh(rivet,edge,48*12)
 root.add(stiffeners,bolts)
 for(let j=0;j<48;j++){
  const a=pi+tau*(j%2===0?1:-1)*(.5+Math.floor(j/2))/48
  const xx=S(a),zz=K(a)
  for(let [i,y] of [.803,1.89,2.55,3.1,3.68,4.1,4.87,5.6,6.41,7.2,7.85,8.16].entries()){
   let f=radius(y)+.437
   obj.position.set(f*xx,y-.016,f*zz);obj.quaternion.setFromUnitVectors(up,V(xx,0,zz));obj.scale.set(.031,.061,.031)
   obj.updateMatrix();bolts.setMatrixAt(j*12+i,obj.matrix)
  }
  for(let [i,[yA,yB]] of [[1.01,1.84],[2.08,2.51],[2.6,3.65],[4.16,4.82],[4.92,5.56],[5.66,6.34],[6.45,7.8]].entries()){
   let f=radius((yA+yB)*.5)+.367
   obj.position.set(f*xx,(yA+yB)*.5,f*zz);obj.rotation.set(Math.atan((radius(yB)-radius(yA))/(yB-yA)),a,0,'YXZ');obj.scale.set(.024,yB-yA,.036)
   obj.updateMatrix();stiffeners.setMatrixAt(j*7+i,obj.matrix)
  }
 }
 obj.rotation.set(0,0,0,'XYZ')
 cover.push(q=>{let p=48-2*Math.round(12*q);bolts.count=p*12;stiffeners.count=p*7})
 for(let a of [-1,1]){
  let grp=add(new T.Group());cover.push(q=>{grp.rotation.y=a*(q-1)*pi/2;grp.visible=q>0})
  let k=0,byMat=new Map()
  for(let y=.735;y<8.3;y+=.106){
   let width=radius(y),m=(k%10===0?gold:brick)
   for(let z=0;z<3;z++){
    let w=[.135,.125,.104][z],x=[.066,.202,.323][z],M=z===2?edge:z===1?m:(y<4.2?amber:brass)
    if(!byMat.has(M))byMat.set(M,[])
    obj.rotation.set(0,0,-a*Math.atan((radius(y+.035)-radius(y-.035))/.07))
    obj.position.set(a*(width+x),y,.014);obj.scale.set(w,.098,.044);obj.updateMatrix()
    byMat.get(M).push(obj.matrix.clone())
   }k++
  }
  for(let [m,ms] of byMat){let o=new T.InstancedMesh(cube,m,ms.length);ms.forEach((v,i)=>{o.setMatrixAt(i,v);o.setColorAt(i,C(0xffffff).multiplyScalar(.35+.45*r()))});grp.add(o)}
  hit(grp,'耐火炉衬','耐火材料隔热并保护炉壳。观察下部炽热的燃烧区。',2)
 }
 const plinth=mesh(new T.CylinderGeometry(1.93,2.13,.56,64),dark,0,.39,0)
 for(let [w,h,y,m] of [[2.29,.16,.105,black],[2.16,.071,.21,ring],[1.99,.06,.47,edge],[2.09,.076,.63,ring],[2,.025,.66,rail]])trim(w,h,y,m,false,.13)
 for(let i=0;i<40;i++){let a=tau*i/40;box(armor,2.09*S(a),.339,2.09*K(a),.076,.37,.24,[.18,a,0]);rod(edge,[2.135*S(a),.18,2.135*K(a)],[2.135*S(a),.25,2.135*K(a)],.039,6)}
 for(let a of [-1,1]){
  // braced access towers, gantries, yellow stair rails
  let x=a*3.42
  for(let z of [-1.96,-.56]){
   for(let X of [x-.47,x+.47]){
    box(armor,X,4.12,z,.13,8.25,.11)
    for(let dz of [-.075,.075])box(ring,X,4.12,z+dz,.205,8.25,.03)
    box(black,X,.125,z,.49,.25,.49)
    box(edge,X,.27,z,.4,.066,.4)
    for(let y of [.6,2.95,5.28,7.57])box(dark,X,y,z,.195,.29,.23)
   }
   for(let j=0;j<4;j++){
    let A=j%2===1?-.5:.5
    box(armor,x,j*2+.12,z,1.15,.115,.158)
    rod(ring,[x+A,j*2+.15,z],[x-A,j*2+2,z],.064,6)
    rod(black,[x-A,j*2+.15,z],[x+A,j*2+2,z],.04,6)
   }
  }
  for(let i=0;i<4;i++){
   let y=2.04+2*i,from=radius(y)+.24,to=4.18
   box(black,a*(from+to)/2,y,-1,to-from,.18,2.22)
   box(ring,a*(from+to)/2,y+.085,-1,to-from,.048,2.29)
   for(let h of [.33,.56]){box(rail,a*(from+to)/2,y+h,.114,to-from,.031,.038);box(rail,to*a,y+h,-1,.03,.033,2.23)}
   for(let j=0;j<=6;j++){let u=j/6;box(rail,a*(from+(to-from)*u),y+.31,.11,.025,.54,.035)}
   for(let j=0;j<=4;j++)box(rail,a*to,y+.31,.11-j*.55,.025,.54,.035)
   for(let j=0;j<11;j++)box(brass,a*(from+.1+j*(to-from-.13)/10),y,.128,.072,.15,.036,[0,0,.44*a])
   box(white,a*3.56,y-.1,.01,.4,.04,.18)
   glow(a*3.56,y-.112,.16,.94,.33,0xffa449,.52)
  }

  let X=a*3.72
  for(let d of [-.14,.14])rod(edge,[X+d,.28,.23],[X+d,8.6,.23],.019,6)
  for(let j=0;j<56;j++)rod(ring,[X-.14,.31+.15*j,.23],[X+.14,.31+.15*j,.23],.015,6)
  for(let h of [2.03,4.03,6.03]){
    let xx=radius(h-.58)+.36
    rod(dark,[a*xx,h-.58,-.089],[a*(xx+.8),h-.078,-.084],.049,6)
    unit(black,a*4.108,h+.62,.111,.079,.052)
    unit(red,a*4.108,h+.708,.111,.046,.104)
    glow(a*4.108,h+.72,.163,.492,.492,0xff6212,.78)
  }
  for(let j=0;j<3;j++) {
   let xs=(a*(2.68+j*.145))
   unit(j===1?brass:armor,xs,5.07,-.25,.065,6.02)
   for(let y of [2.81,4.45,6.25,7.67])unit(edge,xs,y,-.25,.079,.11)
  }
  // Small service lines hug the tower and carry cooling water away from the shell.
  for(let [j,y]of [3.4,4.96,6.89].entries()){
    let w=radius(y)+.313
    for(let k of [0,1]){
     let Y=y+k*.157,xx=2.68+j*.145
     tube(k===1?armor:brass,[[a*xx,Y-.24,-.25],[a*(xx-.035),Y-.07,-.23],[a*(xx-.129),Y,-.19],[a*w,Y,-.19]],.048)
     rod(edge,[a*w,Y,-.19],[a*(w+.094),Y,-.19],.068);unit(brass,a*xx,Y-.24,-.25,.091,.076)
    }
  }
  let gas=tube(armor,[[a*1.04,7.95,-.62],[a*1.65,8.64,-.62],[a*2.15,9.09,-.62],[a*2.74,9.08,-.62],[a*3.39,8.46,-1.52],[a*3.56,7.77,-2.31],[a*3.65,.38,-2.33]],.258)
  hit(gas,'炉顶煤气','炉顶气体含 CO 等成分，需密闭收集并处理，可回收利用。',1)
  for(let [xx,y] of [[1.52,8.49],[1.62,8.59],[1.85,8.85],[1.91,8.91]])rod(xx===1.85?edge:dark,[a*xx,y,-.62],[a*(xx+.055),y+.055,-.62],.305)
  let blast=tube(brass,[[a*4.95,.12,-2.6],[a*4.88,2.69,-2.6],[a*4.66,3,-2.54],[a*4.48,3.14,-2.14],[a*4.48,3.14,-.28],[a*4.43,2.63,.14],[a*4.09,2.30,.18],[a*2.29,2.27,.18],[a*1.69,2.27,.18]],.181)
  hit(blast,'热风管','热空气从高炉下部送入，氧气与焦炭中的碳反应放热。',2)
  for(let d of [1.8,1.98,2.11,2.35,2.53,3.41,3.55,4.04])rod(d===1.98||d===2.35?gold:dark,[d*a,2.27,.18],[(d+.069)*a,2.27,.18],d<2.4?.295:.234)
  for(let y of [.33,.64,1.17,2.33,2.44])unit(edge,a*4.94,y,-2.6,.22,.083)
  unit(dark,a*4.95,.095,-2.6,.345,.15)
  unit(armor,a*4.95,.197,-2.6,.298,.083)
  shadow(a*4.95,-2.6,2.81,1.92)
  for(let j=0;j<10;j++){
    let phase2=tau*j/10
    for(let pos of [2.12,2.34])rod(edge,[a*pos,2.27+.254*K(phase2),.18+.254*S(phase2)],[a*(pos+.132),2.27+.254*K(phase2),.18+.254*S(phase2)],.027,6)
  }
  rod(black,[a*1.89,2.28,.18],[a*1.36,2.28,.18],.205)
  rod(red,[a*1.41,2.28,.18],[a*1.345,2.28,.18],.204)
 }

 // charging bell
 trim(1.62,.128,8.26,ring,false,.69)
 trim(1.59,.047,8.35,edge,false,.11)
 let hopper=shell([[.72,8.26],[.72,8.69],[1.23,9.42],[1.23,9.63],[1.14,9.63],[1.14,9.42],[.61,8.69],[.61,8.26]],armor,false)
 hit(hopper,'上料斗','铁矿石、焦炭和石灰石从炉顶加入，炉料逐渐下移。',1)
 for(let [w,h,y,m] of [[.85,.09,8.48,black],[.87,.06,8.68,edge],[1.028,.05,9.062,brass],[1.289,.09,9.39,black],[1.293,.055,9.61,edge]])trim(w,h,y,m,false,.13)
 for(let j=0;j<18;j++){
  let a=j*tau/18
  rod(ring,[S(a)*.731,8.69,K(a)*.731],[S(a)*1.238,9.42,K(a)*1.238],.032,6)
  rod(black,[S(a)*1.47,8.276,K(a)*1.47],[S(a)*1.47,8.394,K(a)*1.47],.041,6)
 }
 for(let j=0;j<6;j++){let a=tau*j/6
  rod(dark,[S(a)*1.29,8.3,K(a)*1.29],[S(a)*1.215,9.38,K(a)*1.215],.045,6)
 }
 // incandescent faces; layered heat textures with temporal advection
 function heat(kind,start=[0,0,0]){
  return new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{uB:hot,u:{value:heatmap},t:phase,origin:{value:V(...start)}},
   vertexShader:'varying vec3 P;varying vec3 N;void main(){N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 P;varying vec3 N;uniform sampler2D u; uniform float t,uB; uniform vec3 origin;
   void main(){
    vec3 p=P-origin;vec2 q=vec2(p.x,p.y+p.z*.53);
    float a=texture2D(u,q*vec2(.33,.9)+vec2(t*.053,t*.026)).r;
    float f=texture2D(u,vec2(p.x*.47,p.z*.52+p.y*1.88)+vec2(-t*.081,a*.21)).b;
    float k=texture2D(u,vec2(p.x,(p.y+p.z)*3.26)*.77+vec2(-t*.22+f*.18,t*.16)).g;
    float n=clamp((a+f+k-1.15)*1.42,0.,1.);
    vec3 c;
    ${kind===0?`c=mix(vec3(.79,.05,.001),vec3(2.5,.63,.028),clamp(n,0.,1.));
      c+=vec3(1.,.35,.13)*smoothstep(.62,.78,k);c*=.56+.48*clamp((1.6-abs(p.x))*2.,0.,1.);c+=vec3(.8,.28,.05)*pow(abs(N.y)/(length(N)+1e-5)+1e-5,4.);`:
       kind===1?`c=mix(vec3(.031,.012,.003),vec3(.59,.161,.012),clamp(n,0.,1.)); c+=vec3(.58,.16,.01)*smoothstep(.58,.72,a);`:
       kind===2?`float fire=clamp((6.1-p.y)*.26,0.,1.)*uB;
       c=mix(vec3(.007,.006,.006),vec3(.96,.039,.006),fire*fire)+vec3(1.08,.19,.012)*n*fire*fire*fire;
       c+=uB*vec3(.24,.21,.016)*smoothstep(2.3,3.7,4.5-p.y+n);`:
       `float m=pow(abs(N.z)/(length(N)+1e-5)+1e-5,1.2);
       c=vec3(1.06,.24,.004)+vec3(.43,.44,.068)*n+vec3(.66,.33,.18)*m;
       c*=.52+.6*abs(N.z)/(length(N)+1e-5);`}
    gl_FragColor=vec4(pow(max(c,1e-5),vec3(1.35))*${kind===0?'2.1':kind===3?'2.6':kind===1?'1.5':'1.'},1.);
   }`
  })
 }
 const lava=heat(0),dross=heat(1),blaze=heat(2),pour=heat(3)
 function face(path,m,z){
  let points=[]
  for(let [w,y]of path)points.push(new T.Vector2(w,y))
  for(let [w,y]of path.slice().reverse())points.push(new T.Vector2(-w,y))
  return mesh(new T.ShapeGeometry(new T.Shape(points)),m,0,0,z)
 }
 const lower=face([[1.53,.66],[1.53,1.397]],lava,0),upper=face([[1.53,1.398],[1.53,1.85]],dross,0)
 hit(lower,'熔融生铁','生铁密度比炉渣大，沉在炉缸底部，由较低的出口流出。',4)
 hit(upper,'炉渣','石灰石参与造渣。炉渣密度较小，浮在生铁上方。',4)
 const seam=mesh(new T.PlaneGeometry(3.055,.028),white,0,1.396,.005)
 const bed=face([[1.53,1.85],...profile.slice(1)],blaze,-.18)
 hit(bed,'高炉料柱','热气体向上穿过下降的固体料层。',3)
 let front=new T.CylinderGeometry(1.53,1.53,.04,48,1,false,pi/2,pi);const frontDisc=mesh(front,dross,0,1.858,0)
 // Bands of irregular rock descend, radiate progressively and melt at the base.
 const rock=new T.IcosahedronGeometry(1,2)
 const ran=rock.attributes.position
 for(let i=0;i<ran.count;i++){
  let x=ran.getX(i),y=ran.getY(i),z=ran.getZ(i),w=1+.17*S(x*31+y*22+z*35)+.14*K(x*13-y*27-z*2)
  ran.setXYZ(i,x*w,y*w,z*w)
 }
 rock.computeVertexNormals()
 const ore=mat(0xffffff,.17,.75,{bumpMap:heatmap,bumpScale:.05,flatShading:true,envMapIntensity:.32})
 ore.onBeforeCompile=f=>{
  f.uniforms.uT=phase;f.uniforms.uB=hot;f.uniforms.mHeat={value:heatmap}
  f.vertexShader='varying vec3 flameP;\n'+f.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nflameP=(instanceMatrix*vec4(position,1.)).xyz;')
  f.fragmentShader='uniform float uT,uB;uniform sampler2D mHeat;varying vec3 flameP;\n'+f.fragmentShader.replace('#include <opaque_fragment>',`
   float h=clamp((6.5-flameP.y)*.235,0.,1.2)*uB; float flicker=.83+.11*sin(46.*flameP.x+flameP.y*11.+uT*6.)+.09*cos(flameP.y*21.+uT*3.);
   vec2 ray=flameP.xy+flameP.z*vec2(.6,.4);
   float noise=texture2D(mHeat,ray*3.).r;
   float grain=texture2D(mHeat,ray*14.).g;
   float fleck=texture2D(mHeat,ray*.8).b;
   float shade=1.-abs(normal.z);
   float temp=h*h*flicker*(.41+shade*1.28)*(.15+noise+.66*grain);
   float depth=flameP.y>8.5?.91:.26+.9*smoothstep(.02,.18,flameP.z);
   outgoingLight*=mix(1.01,.7,h)*(.18+.56*noise+.9*grain)*depth*(.38+fleck);
   outgoingLight+=.06*smoothstep(.63,.68,noise)*max(normal.z,0.);
   outgoingLight+=vec3(1.74,.18,.01)*max(temp,0.)*max(temp,0.)+vec3(.43,.39,.049)*pow(max(temp-.17,1e-5),3.);
   #include <opaque_fragment>`)
 }
 const loose=[],colors=[0xa8422c,0x7a331f,0xae5235,0x732e1e,0xa3432c],cokes=[0x242831,0x1c2227,0x2d3540,0x272e35],lime=[0xaa8e6c,0xc4c0a9,0xb1916c]
 const pick=a=>C(a[Math.floor(r()*a.length)]).multiplyScalar(.63+r()*.72)
 for(let i=0;i<42;i++)for(let j=0;j<23;j++){
  let x=(j+r()*.91)/23*2-1,f=(i+r()*.54)/42,w=.097+.049*r(),a=i%7
  loose.push({x,f,w,g:r(),b:r(),c:r(),col:pick(a<3?cokes:a===3&&r()<.54?lime:colors)})
 }
 const pile=new T.InstancedMesh(rock,ore,loose.length);root.add(pile);pile.frustumCulled=false
 hit(pile,'矿石与焦炭','赤铁矿、焦炭和石灰石随炉料下行。上升的 CO 使氧化铁还原为铁。',3)
 loose.forEach(({col},i)=>pile.setColorAt(i,col))
 function charge(t){
  let fT=t*.024
  loose.forEach(({x,f,w,g,b,c},i)=>{
    let u=(f+1-fT%1)%1,y=2.05+6.08*u+.187*Math.abs(x)-.06*S(3*x-u*5)
    let rr=radius(y),l=cl((y-2.1)*2)*cl((8.264-y)*7)
    obj.position.set(x*(rr-.032),y,.136*c-.023)
    obj.rotation.set(c*2*pi,g*4,b*1.5)
    obj.scale.set(rr*.074*l,w*.9*l,w*(.71+g*.75)*l)
    obj.updateMatrix();pile.setMatrixAt(i,obj.matrix)
  })
  pile.instanceMatrix.needsUpdate=true
 }
 let top=new T.InstancedMesh(rock,ore,295);root.add(top)
 const crown=[]
 for(let i=0;i<top.count;i++){
  let a=i*2.39996,d=1.067*Math.sqrt(i/top.count),l=.073+r()*.069
  obj.position.set(d*S(a),9.949-.45*d+r()*.145,d*K(a));obj.rotation.set(r()*4,r()*4,r()*4);obj.scale.set(l+.037,l,l);obj.updateMatrix();top.setMatrixAt(i,obj.matrix)
  crown.push([a,d,l,obj.position.y,obj.rotation.x,obj.rotation.y,obj.rotation.z]);top.setColorAt(i,pick(i%13>10?lime:i%7>3?cokes:colors))
 }
 tick.push(t=>{
   for(let i=0;i<crown.length;i++){
    let [a,d,l,y,u,v,w]=crown[i],tau1=t*.86+.16*d+.038*S(a),drift=.5-.5*K(tau1),L=d*(1.-.083*drift)
    obj.position.set(L*S(a),y-drift*(.13-.052*d)+.007*S(a+t*5),L*K(a))
    obj.rotation.set(u+.25*drift,v+.14*drift,w-.11*drift)
    obj.scale.set(l+.037,l,l);obj.updateMatrix();top.setMatrixAt(i,obj.matrix)
   }
   top.instanceMatrix.needsUpdate=true
  })
  hit(top,'铁矿石、焦炭、石灰石','铁矿石提供铁元素，焦炭供热并参与生成 CO，石灰石帮助造渣。',1)

 const taps=[];let ironOn=true
 // tap channels and refractory lined ladles
 for(let a of [-1,1]){
  let high=a<0,y=high?1.64:1.04,b=high?2.99:3.44,X=a*b
  let x0=high?-2.61:2.65,co=high?dross:pour
  let m=tube(black,[[a*1.37,y,.035],[a*1.92,y,.32],[x0,y-.071,.73]],.155)
  hit(m,high?'出渣口':'出铁口',high?'熔融炉渣由较高位置排出。':'熔融生铁经较低的出口引入铁水包。',4)
  for(let u=0;u<3;u++)rod([ring,amber,edge][u],[x0-.39*a+u*.131*a,y-.026-u*.015,.516+u*.078],[x0-.39*a+(u*.131+.064)*a,y-.032-u*.015,.553+u*.078],.196)
  let runner=tube(co,[[a*1.38,y,.154],[a*2.08,y+.085,.609],[x0,y+.033,.85],[X*.963,y*.836,1.095],[X,.58,1.2]],high?.073:.106)
  taps.push({runner,high}); hit(runner,high?'熔融炉渣':'铁水流出',high?'石灰石有助于将矿石中的杂质转变成炉渣。':'高炉产品是含碳等元素的生铁，不能当作纯铁。',4)
  let pot=shell([[.01,.09],[.56,.09],[.67,.836],[.556,.836],[.449,.17],[.01,.17]],dark,false)
  pot.position.set(X,0,1.2)
  for(let [d,h,H,m]of [[.595,.057,.15,edge],[.664,.049,.398,black],[.675,.080,.65,brass],[.705,.071,.813,ring]]){
   const rim=trim(d,h,H,m,false,.1)
   rim.position.set(X,0,1.2)
  }
  const pool=mesh(new T.CylinderGeometry(.55,.48,.51,36),high?dross:lava,X,.475,1.2);pots[high?'slag':'iron']={pool}
  for(let u of [-1,1]){
   rod(black,[X+u*.565,.59,1.2],[X+u*.833,.59,1.2],.123)
   rod(ring,[X+u*.79,.59,1.2],[X+u*.93,.59,1.2],.087)
   for(let j=0;j<3;j++){let b1=u*(.39+j*.785);box(armor,X+.62*S(b1),.458,1.2+.62*K(b1),.065,.65,.069,[-.13,b1,0])}
  }
  const g=glow(X,.81,1.3,2.3,1.74,high?0xfa7614:0xff780a,high?.44:.94)
  pots[high?'slag':'iron'].g=g;fires.splice(fires.indexOf(g),1)
  shadow(X,1.2,3.6,2.65)
 }
 let fireLight=add(new T.PointLight(0xff620e,8,6.7,1.55),0,2.49,.51)
 let ironLight=add(new T.PointLight(0xff6405,1.71,3,1.5),3.36,1.11,1.56)
 for(let i of [-1,1]){
  let g=glow(i*1.039,2.32,.46,2.82,2.69,0xff7210,.47)
  tick.push(t=>g.material.opacity=.42+.08*S(t*6+2*i))
 }
 glow(0,1.01,.39,6.61,1.40,0xff6d08,.6);glow(0,2.87,.26,5.9,4.86,0xff3308,.24)
 // Turbulent jets, falling droplets and parabolic sparks.
 // Flaming jets push inwards from the tuyeres as the air preheats.
 const flames=mesh(new T.PlaneGeometry(3.14,2.01),new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{uB:hot,t:phase,u:{value:heatmap}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D u;uniform float t,uB;varying vec2 q;
  void main(){
   float x=abs(q.x-.5)*2., y=q.y;
   vec2 p=vec2(q.x*2.2,q.y*.93);
   vec2 noise=texture2D(u,p+vec2(0.,-t*.84)).rg-.5;
   vec2 off=vec2(noise.x*.23*y,noise.y*.29*y);
   float plume=texture2D(u,p*1.71+off-vec2(0.,t*1.18)).r;
   float cinder=texture2D(u,p*3.01+off*1.63-vec2(0.,t*1.74)).g;
   float core=exp(-6.*pow(abs(x-.81+y*.54)+1e-5,2.));
   float lobe=smoothstep(.14,.39,x)*smoothstep(0.,.16,1.-x);
   float t1=exp(-pow(abs(y-.174-0.23*(1.-x))+1e-5,1.25)*8.);
   float fire=(.43*plume+.71*cinder+noise.x*.59)*core*lobe*t1;
   fire+=.61*exp(-pow(abs(y-.19)*17.+1e-5,1.5))*smoothstep(.48,.97,x);
   float w=clamp(fire*3.,0.,1.);
   vec3 pal=mix(vec3(.96,.033,.002),vec3(1.04,.78,.14),smoothstep(.12,.71,fire));
   gl_FragColor=vec4(pal*1.5,w*.9*uB*smoothstep(0.,.061,y));
  }`
 }),0,2.88,.31)
 flames.renderOrder=2
 const particles=[]
 for(let i=0;i<510;i++)particles.push([r(),r(),r(),r(),r()])
 const geom=new T.OctahedronGeometry(1,0),sparks=new T.InstancedMesh(geom,solid(0xffffff),particles.length)
 sparks.frustumCulled=false;sparks.material.transparent=true;sparks.material.blending=T.AdditiveBlending;sparks.material.depthWrite=false;sparks.renderOrder=3;root.add(sparks)
 particles.forEach(([a,b,c],i)=>sparks.setColorAt(i,pick(i<300?[0xffea9f,0xffac1c,0xffffa1,0xffe35e]:[0xff920f,0xffd038,0xffcd89])))
 function animate(t){
  particles.forEach(([a,b,c,d,e],i)=>{
    let q=(b+t*(.55+.91*c))%1,side=i%2===0?-1:1,scale=.01+.015*e,
        x,y,z,L=.035,G=0
    if(i<182){
     x=side*(1.43-q*(.65+a*.62))
     y=2.29+(b-.5)*.21+q*q*(a*1.46+.11)+(c-.5)*q
     z=.355+d*.151
     G=side*1.41*(1-q*.84);L+=.044*d
    }else if(i<336){
     x=3.43+S(a*tau)*q*c*.92;y=.697+(d*1.95+.72)*q*(1-q)-q*.07;z=1.2+K(a*tau)*q*c*.92;G=.44*K(a*tau);L=.01+.015*b
    }else if(i<428){
     x=(a-.5)*2.82;y=3.72-q*q*1.87;z=.29+.126*c;scale*=.84;L+=.017
    }else{
     x=(a-.5)*2.94+.27*S(q*4+tau*d);y=2.42+q*4.39;z=.37+.23*c;L=.047;scale*=.52
    }
    if(i>=182&&i<336){scale*=flow.iron;L*=flow.iron}else{scale*=hot.value;L*=hot.value}
      scale*=S(q*pi)
    obj.position.set(x,y,z);obj.scale.set(scale,L*S(q*pi),scale);obj.rotation.set(0,0,G);obj.updateMatrix()
    sparks.setMatrixAt(i,obj.matrix)
  });sparks.instanceMatrix.needsUpdate=true
 }
 // Flight paths appear only in the optional explanatory layer.
 const arrows=add(new T.Group()),paths=[]
 const aqua=solid(0x8de6ff),ivory=solid(0xffe18e)
 function path(pts,mat,n,speed){
  const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
  let line=new T.Mesh(new T.TubeGeometry(c,49,.012,6),new T.MeshBasicMaterial({color:mat.color,transparent:true,opacity:.64,depthWrite:false}));arrows.add(line)
  for(let i=0;i<n;i++){let arrow=new T.Mesh(new T.ConeGeometry(.081,.207,12),mat);arrows.add(arrow);paths.push(t=>{let p=(t*speed+i/n)%1;arrow.position.copy(c.getPoint(p));arrow.quaternion.setFromUnitVectors(up,c.getTangent(p))})}
 }
 for(let a of [-1,1]){
  path([[a*3.39,2.31,.59],[a*1.56,2.31,.57],[a*.79,2.58,.54],[a*1.04,3.69,.46],[a*1.11,4.25,.48],[a*.75,6.55,.4],[a*.664,7.97,.39]],aqua,4,.17)
 }
 path([[0,8.05,.39],[0,5.11,.37],[0,3.58,.37]],ivory,3,.089)
 hit(arrows,'炉料与炉气','浅蓝色表示鼓入的空气和上升的炉气，金色表示下降的炉料。',3)
 for(let [m,map] of queue)for(let [g,matrices] of map){
  let o=new T.InstancedMesh(g,m,matrices.length);root.add(o)
  matrices.forEach((a,j)=>o.setMatrixAt(j,a))
 }
 const flow={iron:0,slag:0};let cut=-1
 const N0={};
 return {views,taps,radius,flow,hot,pots,heatmap,rock,ore,lava,dross,pile,arrows,
 update(t,s){
  const q=cl(s.cut);if(Math.abs(cut-q)>.0005){cut=q;cover.forEach(f=>f(q))}
  hot.value=s.heat;flow.iron=s.fi;flow.slag=s.fs;phase.value=t
  const a=Math.max(.001,s.iron),b=Math.max(.001,s.slag)
  lower.scale.y=a;lower.position.y=.66*(1-a);upper.scale.y=b;const y0=.66+.737*a;upper.position.y=y0-1.398*b
  lower.visible=s.iron>.01;upper.visible=frontDisc.visible=s.slag>.01;frontDisc.position.y=y0+.452*b+.008;seam.position.y=y0;seam.visible=s.iron>.02&&s.slag>.02
  pile.visible=bed.visible=s.load>.01
  arrows.visible=s.flow;if(arrows.visible)paths.forEach(f=>f(t))
  taps.forEach(({runner,high})=>{const k=high?s.fs:s.fi,n=runner.geometry.index.count;runner.visible=k>.01;runner.geometry.setDrawRange(0,Math.ceil(n/6*cl(k*1.6))*6)})
  for(const [k,p]of Object.entries(pots)){const l=k==='iron'?s.pi:s.ps;p.pool.scale.y=Math.max(.01,l);p.pool.position.y=.22+.255*l;p.pool.visible=l>.01;p.g.material.opacity=(k==='iron'?.62:.3)*l*(1+S(t*10)*.07)}
  fireLight.intensity=(7.77+S(t*7.2)*1.11+K(t*12.3)*.55)*s.heat*4;ironLight.intensity=(6+.8*S(t*8.2))*Math.max(s.fi,s.pi*.6)
  for(const f of fires)f.material.opacity=f.userData.o
  tick.forEach(f=>f(t))
  for(const f of fires)if(Math.abs(f.position.x)<2)f.material.opacity*=(f.position.y<1.5?Math.max(s.iron,s.slag)*.7:s.heat)
  charge(t*s.run);animate(t)
 }}
}
