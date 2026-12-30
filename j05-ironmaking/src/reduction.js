import * as T from 'three'
const PI=Math.PI,TAU=2*PI,{sin,cos,sqrt,max,min,pow,abs}=Math
const V=(...a)=>new T.Vector3(...a)
const step=(p,a,b)=>{let t=max(0,min(1,(p-a)/(b-a)));return t*t*(3-2*t)}
const vert=`varying vec3 N,P,U;void main(){N=normalize(normalMatrix*normal);U=position;vec4 mv=modelViewMatrix*vec4(position,1.);P=mv.xyz;gl_Position=projectionMatrix*mv;}`
const clearFS=`
varying vec3 N,P,U; uniform sampler2D bg; uniform float alphaK,cloud,kind,tm;
float band(float x,float c,float w){return 1.-smoothstep(w,w+max(0.004,fwidth(x)),abs(x-c));}
void main(){
vec3 n=normalize(N),v=normalize(-P);float d=abs(dot(v,n));float edge=pow(1.-d,2.);
vec3 r=reflect(-v,n); float b=r.y;float a=atan(r.x,r.z)+.006*sin(13.*b+U.y*8.)+.004*cos(18.*r.y+U.x*7.);
float s=(.91*band(a,-1.04,.057)+.88*band(a,-.94,.009)+.88*band(a,-1.38,.021)+.32*band(a,-1.21,.21))*(.2+.8*band(b,.09,.56));
s+=.47*band(a,1.49,.15)+.88*band(a,1.93,.014)+.91*band(a,-2.25,.01)+.64*band(a,.30,.006)*band(b,.38,.21);
s+=(.12+.88*abs(n.y))*(.60*band(b,.70,.04)+.73*band(b,.76,.01)+.55*band(b,-.58,.018)+.44*band(b,.18,.008)*band(a,0.,.75));
s+=.94*band(d,.295,.019)+.93*band(d,.104,.012)+.34*band(d,.50,.009);
float dk=.95*band(a,-1.60,.14)+band(a,1.70,.06)+(.03+.97*abs(n.y))*band(b,.35,.012)+(.20+.58*abs(n.y))*band(b,-.48,.041)+band(d,.405,.024);
vec3 ref=texture2D(bg,vec2(.5+.48*sin(a*.86+.48),.45+.40*sin(b*1.98))).rgb;
vec3 col=mix(vec3(.22,.38,.54),ref,.57);float A=.095+.82*edge+.12*(1.-d);
col=mix(col,vec3(.025,.066,.106),clamp(dk*.98+.64*edge,0.,1.));A+=.51*dk;
if(kind>.5){
 float y=U.y; float swirl=.10*sin(8.*y+tm*2.3+U.x*14.)+.12*sin(7.*U.x+sin(U.z*6.+4.4*y+tm)*2.+2.*tm)+.06*cos(17.*y+4.*U.z+tm);
 float dense=smoothstep(.01,1.,cloud*1.24+.14*(.87-y)+swirl*sin(cloud*3.14));
 float plume=.13*exp(-6.*abs(U.x+.26+.14*cos(y*6.-3.*tm)+.042*sin(y*13.+tm*2.7)))*sin(3.12*cloud);dense=clamp(dense+plume,0.,1.);
 col=mix(vec3(.22,.49,.67),vec3(.969,.979,.976)*(.84+.16*d+.038*sin(4.*U.x+2.)+.052*cos(U.x*4.+1.4*U.z)),dense);
 col=mix(col,vec3(.06,.16,.23),.34*edge);
 if(n.y>.7)col=mix(col,vec3(.8,.91,.98),.64);
 s*=.43;A=.24+.20*edge+dense*.69+.1*float(n.y>.75);
}
col=mix(col,vec3(.98,1.,1.),clamp(s,0.,1.)); A+=.69*s;
if(!gl_FrontFacing){A*=.31;col*=vec3(.74,.87,.97);}
gl_FragColor=vec4(col,clamp(alphaK*A,0.,1.));}`
export function create({root,hit,tex}){
 let seed=18561;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const add=(p,g,x=0,y=0,z=0)=>{g.position.set(x,y,z);p.add(g);return g}
 const group=(p,...a)=>add(p,new T.Group(),...a),mesh=(p,g,m,...a)=>add(p,new T.Mesh(g,m),...a)
 const cyl=(p,x,y,z,r,h,m,n=48)=>mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 const tor=(p,x,y,z,r,w,m)=>{let a=mesh(p,new T.TorusGeometry(r,w,10,72),m,x,y,z);a.rotation.x=PI/2;return a}
 const lathe=(p,x,y,z,pts,m,n=72)=>mesh(p,new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z)
 const plate=(p,x,y,z,w,h,d,m,r=.04)=>{
  const s=new T.Shape();let l=w/2-r,k=d/2-r;s.moveTo(-l,-k);s.lineTo(l,-k);s.lineTo(l,k);s.lineTo(-l,k);s.closePath();
  let o=mesh(p,new T.ExtrudeGeometry(s,{depth:h-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3}),m,x,y-h/2+r,z);o.rotation.x=-PI/2;return o
 }
 const rod=(p,a,b,r,m,seg=24)=>{let va=V(...a),vb=V(...b),o=cyl(p,...va.clone().lerp(vb,.5).toArray(),r,va.distanceTo(vb),m,seg);o.quaternion.setFromUnitVectors(V(0,1,0),vb.sub(va).normalize());return o}
 const canvas=(w,h,fn)=>{let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const decal=(p,x,y,z,w,h,map)=>{let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);o.renderOrder=12;return o}
 const grad=canvas(128,128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);for(let [a,b] of [[0,1],[.28,.71],[.7,.19],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')');q.fillStyle=g;q.fillRect(0,0,128,128)})
 const floor=(p,x,z,w,d,a)=>{let o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:grad,color:0x10151c,opacity:a,transparent:true,depthWrite:false}),x,.001,z);o.rotation.x=-PI/2;o.renderOrder=-5}
 const contact=canvas(192,192,q=>{let g=q.createRadialGradient(96,96,0,96,96,96);for(let [a,b] of [[0,1],[.56,.91],[.66,.68],[.76,.24],[1,0]])g.addColorStop(a,'rgba(240,245,255,'+b+')');q.fillStyle=g;q.fillRect(0,0,192,192)})
 const press=(p,x,z,w,d,a)=>{let o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:contact,color:0x0b1116,opacity:a,transparent:true,depthWrite:false}),x,.002,z);o.rotation.x=-PI/2;o.renderOrder=-4}
 const brush=canvas(256,512,(q,w,h)=>{q.fillStyle='#ddd';q.fillRect(0,0,w,h);for(let i=0;i<2000;i++){let k=185+rand()*67;q.fillStyle='rgba('+k+','+k+','+k+',0.44)';q.fillRect(rand()*w-100,rand()*h,60+rand()*300,1)}})
 const metal=(color,r=.28,m=.88)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,map:brush,envMapIntensity:1.35})
 const chrome=metal(0xf4fbff,.18),steel=metal(0x9cafc1),navy=metal(0x1e3243,.43,.39),brass=metal(0xf6b95e,.26),copper=metal(0xb57835,.38)
 const matte=(color,r=.66,m=.15)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m})
 const ebony=matte(0x1c2024),red=matte(0xb6281a,.34,.35),blue=matte(0x103752,.35,.39)
 const glass=(alpha=1,kind=0)=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:clearFS,uniforms:{bg:{value:tex('lab')},alphaK:{value:alpha},cloud:{value:0},kind:{value:kind},tm:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false})
 const crystal=glass(.82),liquid=glass(1.06,1),rim=glass(1.12),small=glass(1.17)
 const app=group(root)
 const slabmat=metal(0x76889d,.45,.53)
 const ctrmat=matte(0x243241,.4,.31)
 for(let [p,w,d] of [[app,10.68,2.748]]){
  plate(p,0,-.111,0,w,.194,d,ctrmat,.056)
  plate(p,0,-.042,0,w+.015,.083,d+.019,slabmat,.035)
  for(let s of [-1,1])for(let t of [-1,1]){cyl(p,s*(w/2-.19),.002,t*(d/2-.154),.054,.009,steel,12);plate(p,s*(w/2-.19),.007,t*(d/2-.154),.059,.009,.012,navy,.003)}
  let sh=mesh(p,new T.PlaneGeometry(1.52*w,1.8*d),new T.MeshBasicMaterial({color:0x0d1521,map:contact,transparent:true,opacity:.71,depthWrite:false}),0,-.222,0)
  sh.rotation.x=-PI/2;sh.renderOrder=-10
 }
 const tubeY=3.58,bx=-1.53,jx=1.90
 const base=group(app)
 for(let x of [-3.02,-.04]){
  const g=group(base,x,0,-.12)
  press(g,0,.069,1.67,2.882,.62);floor(g,0,.05,1.85,2.61,.78);floor(g,.17,-.04,2.31,3.1,.28)
  plate(g,0,.127,.03,.91,.165,1.69,navy,.065);plate(g,0,.191,.03,.82,.085,1.55,blue,.04)
  for(let i of [-1,1])for(let j of [-1,1])cyl(g,i*.284,.041,j*.59,.12,.08,ebony)
  const z=-.548
  cyl(g,0,2.37,z,.061,4.314,chrome)
  for(let [r,y,h,m] of [[.137,.273,.151,steel],[.146,.25,.065,chrome],[.111,.364,.053,ebony],[.074,4.522,.066,steel],[.119,tubeY,.37,navy],[.123,tubeY+.187,.042,chrome],[.124,tubeY-.187,.042,chrome]])cyl(g,0,y,z,r,h,m)
  rod(g,[0,tubeY,z],[0,tubeY,-.29],.081,chrome);rod(g,[-.205,tubeY,z],[.21,tubeY,z],.048,chrome)
  rod(g,[-.24,tubeY,z],[-.16,tubeY,z],.10,ebony);rod(g,[.14,tubeY,z],[.193,tubeY,z],.081,chrome,6)
  let bracket=group(g,0,tubeY,.12);bracket.rotation.z=PI/2
  lathe(bracket,0,0,0,[[.452,-.073],[.472,-.078],[.491,-.066],[.491,.066],[.472,.078],[.452,.073],[.452,-.073]],steel)
  for(let d of [-1,1])tor(bracket,0,.075*d,0,.468,.017,chrome)
  plate(g,0,tubeY-.5,.12,.158,.112,.206,steel,.026)
  rod(g,[0,tubeY-.495,-.02],[0,tubeY-.495,.288],.037,chrome)
  rod(g,[0,tubeY-.495,.236],[0,tubeY-.495,.29],.052,navy,6)
  for(let d of [-1,1]){
   rod(g,[d*.267,.219,.662],[d*.267,.251,.662],.048,steel,6)
   plate(g,d*.267,.255,.662,.044,.013,.013,navy,.004)
  }
  tor(g,0,4.492,z,.071,.008,navy)
  hit(g,'铁架台与夹具','两处夹具支承水平的硬质玻璃管。夹具避开高温反应区。',1)
 }
 const tube=group(app,bx,tubeY,0);tube.rotation.z=-PI/2
 const barrel=lathe(tube,0,0,0,[[.446,-2.149],[.45,-2.14],[.45,2.14],[.446,2.149]],crystal,96);barrel.renderOrder=6
 for(let d of [-1,1]){
  let collar=group(tube);if(d<0)collar.rotation.z=PI
  tor(collar,0,2.14,0,.436,.022,rim).renderOrder=7
  lathe(collar,0,0,0,[[0,1.945],[.398,1.945],[.419,1.96],[.442,2.20],[.449,2.213],[.449,2.265],[.432,2.276],[.099,2.276]],ebony)
  tor(collar,0,2.25,0,.445,.014,navy);tor(collar,0,2.28,0,.105,.018,steel)
  tor(collar,0,1.964,0,.419,.013,rim)
 }
 hit(barrel,'硬质玻璃管','红棕色氧化铁在高温下与 CO 反应，部分装置可能遮挡粉末，可旋转观察。',1)
 const mark=canvas(172,516,q=>{q.translate(0,516);q.rotate(-PI/2);
  q.fillStyle='#eaf7fc';q.textAlign='center';q.shadowColor='#24333a';q.shadowBlur=2
  q.font='bold 52px Arial';q.fillText('硬质玻璃',258,75)
  q.font='29px Arial';q.fillText('HARD GLASS',258,121)
  q.fillRect(89,16,338,4)
 })
 const markTube=mesh(tube,new T.CylinderGeometry(.455,.455,.594,49,1,true,-.564,.395),new T.MeshBasicMaterial({map:mark,transparent:true,depthWrite:false,opacity:.86}),0,.96,0)
 markTube.renderOrder=9
 const circuit=[],initialGas=new T.Color(0x6cdaef),reactedGas=new T.Color(0xffca69)
 function duct(pts,n,mat,ttl,text,a,r=.095){
  let curve=new T.CatmullRomCurve3(pts.map(x=>V(...x)),false,'centripetal')
  let o=mesh(app,new T.TubeGeometry(curve,64,r,28,false),small);o.renderOrder=3
  let f=mesh(app,new T.TubeGeometry(curve,64,r*.665,20,false),glass(.41));f.renderOrder=2
  hit(o,ttl,text,a)
  let balls=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:mat,transparent:true,opacity:.91,depthWrite:false}),n)
  app.add(balls);balls.renderOrder=2
  circuit.push({balls,curve,n,len:curve.getLength()})
 }
 duct([[-4.53,2.93,0],[-4.53,3.28,0],[-4.49,3.463,0],[-4.37,3.556,0],[-4.2,3.58,0],[-3.62,3.58,0],[-3.26,3.58,0]],6,0x36d3ff,'CO 入口','加热前先排尽空气。停止加热后继续通 CO 至冷却。',1)
 duct([[.18,3.58,0],[.85,3.58,0],[1.315,3.58,0],[1.48,3.548,0],[1.601,3.437,0],[1.638,3.285,0],[1.638,2.75,0],[1.638,.53,0]],12,0xf3ae3c,'长导管','长管末端在液面下，使反应后的气体进入澄清石灰水。',2)
 duct([[2.155,2.235,0],[2.155,3.33,0],[2.204,3.517,0],[2.319,3.627,0],[2.46,3.67,0],[3.8,3.67,0],[3.972,3.631,0],[4.08,3.516,0],[4.11,3.33,0],[4.11,2.964,0]],11,0x77d3e8,'短导管','短管下端在液面上方，把剩余气体导入密闭收集袋。',3)

 const arrows=new T.InstancedMesh(new T.ConeGeometry(.061,.16,20).rotateZ(-PI/2),new T.MeshBasicMaterial({color:0x5ceaff,transparent:true,opacity:.89,depthWrite:false}),6)
 app.add(arrows);arrows.frustumCulled=false;arrows.renderOrder=3
 const tails=new T.InstancedMesh(new T.CylinderGeometry(.015,.015,.219,12).rotateZ(-PI/2),new T.MeshBasicMaterial({color:0x5ceaff,transparent:true,opacity:.82,depthWrite:false}),6)
 app.add(tails);tails.frustumCulled=false;tails.renderOrder=3
  const supply=group(app,-4.53)
 floor(supply,0,0,1.88,1.86,.77);press(supply,0,0,1.49,1.46,.85)
 lathe(supply,0,0,0,[[.421,.02],[.455,.071],[.45,2.05],[.447,2.117],[.421,2.221],[.37,2.31],[.285,2.404],[.175,2.462],[.13,2.49]],blue)
 tor(supply,0,.117,0,.444,.03,navy);cyl(supply,0,2.535,0,.163,.182,brass,6)
 cyl(supply,0,2.761,0,.107,.334,brass);cyl(supply,0,2.917,0,.147,.183,chrome,6)
 rod(supply,[-.345,2.726,0],[.251,2.726,0],.109,brass);rod(supply,[.06,2.726,0],[.06,2.726,.294],.099,brass)
 rod(supply,[-.315,2.726,0],[-.42,2.726,0],.182,red,12)
 rod(supply,[.06,2.726,.15],[.06,2.726,.303],.219,chrome,48)
 decal(supply,.06,2.726,.304,.399,.399,canvas(256,256,q=>{q.translate(128,128);q.fillStyle='#faf8f4';q.beginPath();q.arc(0,0,127,0,TAU);q.fill();q.rotate(-2.2);for(let i=0;i<37;i++){q.fillStyle=i<26?'#26394c':'#c8301f';q.fillRect(-2,-111,5,i%3?14:29);q.rotate(.12)}q.rotate(-2.58);q.fillStyle='#253349';q.fillRect(-4,-92,8,114);q.beginPath();q.arc(0,0,12,0,TAU);q.fill()}))
 tor(supply,0,.144,0,.448,.012,steel);tor(supply,0,2.018,0,.449,.015,steel)
 const label=canvas(512,584,q=>{q.fillStyle='#f4f5f1';q.fillRect(0,0,512,584);q.fillStyle='#f5b644';q.fillRect(0,0,512,92);q.fillStyle='#172434';q.textAlign='center';q.font='bold 58px Microsoft YaHei';q.fillText('有毒气体',256,67);q.font='bold 225px Arial';q.fillText('CO',256,318);q.font='bold 66px Microsoft YaHei';q.fillText('一氧化碳',256,414);q.fillRect(40,454,432,3);for(let i=0;i<86;i++){q.fillRect(42+5*i,480,1+rand()*4,63)}})
 mesh(supply,new T.CylinderGeometry(.46,.46,.866,56,1,true,-.84,1.68),new T.MeshBasicMaterial({map:label}),0,1.4,0)
 hit(supply,'一氧化碳气源','CO 有毒且可燃。仅作虚拟观察，不可自行实验。',0)
 const stove=group(app,bx)
 floor(stove,0,0,2.84,2.38,.71);press(stove,0,0,2.14,2.14,.76)
 lathe(stove,0,0,0,[[.51,.02],[.619,.027],[.673,.103],[.69,.20],[.693,.692],[.684,.752],[.661,.816],[.59,.88],[.40,.984],[.31,1.011],[.177,1.03],[.161,1.089]],brass)
 for(let [r,y,w,m] of [[.657,.101,.045,copper],[.677,.169,.028,chrome],[.684,.755,.024,copper],[.666,.816,.031,brass],[.231,1.029,.026,chrome],[.162,1.08,.022,copper]])tor(stove,0,y,0,r,w,m)
 cyl(stove,0,1.635,0,.116,1.2,chrome)
 cyl(stove,0,1.145,0,.153,.136,brass,6);cyl(stove,0,1.593,0,.184,.288,copper)
 rod(stove,[.062,1.506,0],[.567,1.506,0],.064,brass);cyl(stove,.57,1.542,0,.086,.27,chrome,6);cyl(stove,.57,1.716,0,.13,.144,red,16)
 rod(stove,[-.12,1.633,0],[-.405,1.633,0],.082,brass);rod(stove,[-.413,1.633,0],[-.465,1.633,0],.138,navy,12)
 cyl(stove,0,2.007,0,.201,.425,steel)
 for(let i=0;i<12;i++){let a=i*TAU/12;rod(stove,[.188*sin(a),2.046,.188*cos(a)],[.206*sin(a),2.046,.206*cos(a)],.037,ebony,12)}
 lathe(stove,0,0,0,[[.183,2.14],[.261,2.315],[.264,2.342],[.213,2.344],[.154,2.201]],steel)
 tor(stove,0,2.345,0,.24,.024,chrome)
 hit(stove,'酒精喷灯','供给高温。加热前先排尽空气，停止加热后仍需通 CO 直到冷却。',1)
 cyl(stove,0,2.319,0,.199,.018,ebony)
 for(let i=0;i<12;i++){
  let a=TAU*i/12;tor(stove,.151*cos(a),2.33,.151*sin(a),.023,.008,steel)
 }
 const flame=group(stove,0,2.33)
 const flameMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:vert,fragmentShader:`
 varying vec3 U;uniform float t;
 void main(){
 float y=U.y;float a=sin(16.*y-14.*t)+.42*sin(27.*y-20.*t+U.x*13.);
 float w=.022*y*a+.012*sin(11.*y-6.*t)+.006*sin(7.*y+13.*t);
 float x=U.x+w;float r=abs(x)/(.178+.045*sin(4.4*y)+.012*a);
 float cone=1.-smoothstep(.66,.80,r+.96*y);
 float edge=exp(-10.*abs(r-.68+.96*y));
 float sheet=exp(-6.*abs(r-.86+.59*y));
 float body=(1.-smoothstep(.00,1.2,r+.4*y))*(1.-smoothstep(.49,1.0,y+.027*a));
 vec3 c=vec3(.008,.17,.66)*body+vec3(.01,.28,.82)*sheet+vec3(.01,.13,.42)*cone+vec3(.16,.49,.92)*edge;
 float flameY=y+.055*a;
 c+=vec3(1.0,.54,.09)*smoothstep(.34,.68,flameY)*(body*.8+sheet*.94);
 float alpha=1.-smoothstep(.75,.99,y+.043*a);
 gl_FragColor=vec4(c*vec3(1.1,1.1,1.55),alpha*min(.91,2.7*max(c.r,c.b)));}
 `})
 for(let i=0;i<2;i++){let f=mesh(flame,new T.PlaneGeometry(1,1.12).translate(0,.56,0),flameMat);f.rotation.y=PI*i/2;f.renderOrder=3}
 const halo=(p,x,y,z,color,w,h,o)=>{let sp=add(p,new T.Sprite(new T.SpriteMaterial({map:grad,color,opacity:o,depthWrite:false,transparent:true,blending:T.AdditiveBlending})),x,y,z);sp.scale.set(w,h,1);sp.renderOrder=9;return sp}
 halo(flame,0,.243,0,0x1273ff,1.13,1.5,.46);const hot=halo(flame,0,.815,.23,0xff6814,2.23,1.14,.57)
 const light=add(flame,new T.PointLight(0xff7128,1.42,2.83,1.68),0,.835,.21)
 function dustTexture(color){
  let m=matte(color,.885,.045),u=canvas(512,512,(q,w,h)=>{let a=q.createImageData(w,h);for(let i=0;i<a.data.length;i+=4){let v=120+135*pow(rand(),.6);a.data[i]=a.data[i+1]=a.data[i+2]=v;a.data[i+3]=255}q.putImageData(a,0,0)})
  u.wrapS=u.wrapT=T.RepeatWrapping;u.repeat.set(1.2,.54);m.map=u;m.bumpMap=u;m.bumpScale=.0025;return m
 }
 const rusty=dustTexture(0x9e3515),ash=dustTexture(0x25252a)
 const heatUniform={value:0}
 function gradient(m){
  m.onBeforeCompile=shader=>{shader.uniforms.rxn=heatUniform
   shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   vec4 gpt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   gpt=instanceMatrix*gpt;
   #endif
   wp=(modelMatrix*gpt).xyz;`)
   shader.fragmentShader='uniform float rxn;varying vec3 wp;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float f=length(vec2(wp.x+1.53,wp.z*1.9))+.06*sin(wp.x*17.+wp.y*47.)+.022*sin(wp.z*49.);
    float a=1.-smoothstep(-.12,.02,f-rxn*1.31+.17);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.023,.028)*diffuseColor.r,a);
    diffuseColor.rgb+=vec3(1.,.083,.005)*exp(-37.*abs(f-rxn*1.31+.17))*.18;`)
  }
  return m
 }
 const oxide=gradient(rusty.clone())
 let pileGeom=new T.PlaneGeometry(2.1,.55,134,39);pileGeom.rotateX(-PI/2)
 const radius=(x,z)=>max(0,1-x*x/1.055-z*z/.073)
 const py=(x,z)=>{let a=radius(x,z);return 3.158+.179*pow(a,.68)+z*z*.67+.012*sin(x*19+z*17)*a+.011*cos(x*22-z*24)*a}
 let att=pileGeom.attributes.position
 for(let i=0;i<att.count;i++){let x=att.getX(i),z=att.getZ(i)*sqrt(max(0,1-x*x/1.104));att.setXYZ(i,x,py(x,z)+.014*rand(),z)}
 pileGeom.computeVertexNormals();let powder=mesh(app,pileGeom,oxide,bx,0,0)
 hit(powder,'氧化铁粉末','红棕色逐渐变黑，还需结合其他证据判断生成物。',1)
 function grains(parent,num,m,fn){
  let inst=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),m,num),a=new T.Object3D()
  const put=(i,x,y,z,r,h=r,rot=0)=>{a.position.set(x,y,z);a.scale.set(r,h,r);a.rotation.set(.02*i,i*.71,rot);a.updateMatrix();inst.setMatrixAt(i,a.matrix)}
  for(let i=0;i<num;i++)fn(i,put)
  parent.add(inst);inst.frustumCulled=false
  return {inst,put}
 }
 grains(app,1320,gradient(matte(0x942d13,.95)),(i,put)=>{let f=TAU*rand(),r=sqrt(rand()),x=1.021*r*cos(f),z=.251*r*sin(f);put(i,bx+x,py(x,z)+.014,z,.008+.019*rand())})

 const jar=group(app,jx)
 floor(jar,0,0,3,2.79,.63);press(jar,0,.008,2.50,2.52,.61)
 const body=lathe(jar,0,0,0,[[.02,.075],[.56,.037],[.73,.024],[.8,.029],[.854,.068],[.878,.141],[.884,.263],[.885,2.116],[.873,2.262],[.822,2.354],[.731,2.438],[.612,2.504],[.532,2.556],[.51,2.618],[.51,2.796],[.54,2.818],[.56,2.85],[.545,2.88],[.46,2.889]],crystal,96);body.renderOrder=7
 for(let [r,y,w] of [[.748,.036,.03],[.84,.089,.033],[.806,.175,.027],[.535,2.85,.037],[.525,2.8,.018],[.507,2.603,.024]])tor(jar,0,y,0,r,w,rim).renderOrder=8
 lathe(jar,0,0,0,[[0,2.605],[.434,2.605],[.475,2.89],[.503,2.901],[.515,2.978],[.496,2.996],[0,2.996]],ebony)
 for(let x of [-.262,.255])tor(jar,x,2.999,0,.102,.021,steel)
 const pool=lathe(jar,0,0,0,[[0,.155],[.741,.157],[.797,.191],[.833,.232],[.845,.31],[.845,1.707],[.831,1.685],[.764,1.664],[.18,1.665],[0,1.66]],liquid,96)
 pool.renderOrder=4
 tor(jar,0,1.68,0,.816,.017,crystal).renderOrder=5
 const scale=canvas(256,768,q=>{
  q.fillStyle='#f5fcff';q.shadowColor='#152536';q.shadowBlur=2;q.font='bold 29px Arial';q.fillText('玻璃',35,656)
  for(let i=0;i<=25;i++){q.fillRect(34,586-i*21,i%5?38:83,i%5?3:5)}
  q.fillRect(35,681,164,4);q.font='21px Arial';q.fillText('BOROSILICATE',35,721)
 })
 mesh(jar,new T.CylinderGeometry(.89,.89,1.89,28,1,true,.347,.64),new T.MeshBasicMaterial({map:scale,transparent:true,depthWrite:false,opacity:.85}),0,1.187,0).renderOrder=10
 hit(pool,'澄清石灰水','生成的 CO₂ 使澄清石灰水变浑浊，石灰水不能除去 CO。',2)
 hit(body,'石灰水检验','澄清石灰水变浑浊，对应碳酸钙沉淀的生成。',2)
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:vert.replace('modelViewMatrix*vec4','modelViewMatrix*instanceMatrix*vec4'),
  fragmentShader:`varying vec3 N,P;uniform float ca;
  void main(){vec3 n=normalize(N);float d=max(0.,dot(n,normalize(-P)));float rim=pow(1.-d,1.33);float spec=pow(max(0.,dot(n,normalize(vec3(-.25,.65,.82)))),27.)+pow(max(0.,dot(n,normalize(vec3(.47,-.65,.65)))),12.);
  vec3 c=mix(vec3(.024,.066,.091),vec3(.77,.94,1.),smoothstep(-.55,.8,-n.y));gl_FragColor=vec4(mix(c,vec3(1.),min(1.,2.*spec+rim*.42)),min(1.,.14+1.61*rim+1.63*spec)*ca);}`,uniforms:{ca:{value:1}}
 }),75)
 jar.add(bubbles);bubbles.renderOrder=5;bubbles.frustumCulled=false
 const bag=group(app,4.11)
 const edge=matte(0x437086,.43,.41),foil=metal(0x8ba4b5,.461,.66)
 const bagBody=group(bag,0,.18,0)
 let faces=[]
 for(let d of [-1,1]){
  let g=new T.PlaneGeometry(1.612,2.255,52,64)
  let a=g.attributes.position,data=[]
  for(let i=0;i<a.count;i++){
   let x=a.getX(i),y=a.getY(i),u=x/.806,v=y/1.1275
   let r=max(0,(1-u*u)*(1-v*v))
   let k=pow(r,.52),wrinkle=(.026*sin(22*x+8*sin(2*y)+5*y)*sin(10*y-6*x)+.041*cos(8.*x-6*y+sin(y*9+x*3))+.007*sin(38*y+12*x))*pow(1-k,.83)
   let z=pow(k,.78)*(.484+wrinkle)+.012
   let tx=x-.028*u*sin(y*3.1)+.007*u*sin(y*12),ty=y+.016*sin(d*x*7.1)+.021*sin(d*x*3.3)
   data.push([tx,ty,wrinkle,z])
   a.setXYZ(i,d*tx,ty,z*d)
  }
  g.computeVertexNormals()
  const face=mesh(bagBody,g,foil,0,1.175,0)
  faces.push([g,data,d])
 }
 for(let d of [-1,1]){
  let p=Array.from({length:41},(_,i)=>{let y=(i/40-.5)*2.255;return V(d*.806-.028*d*sin(y*3.1)+.007*d*sin(y*12),1.175+y,.0)})
  mesh(bagBody,new T.TubeGeometry(new T.CatmullRomCurve3(p),40,.022,8),edge)
  p=Array.from({length:41},(_,i)=>{let x=(i/40-.5)*1.615,y=d*1.1275,u=x/.806;return V(x-.028*u*sin(y*3.1)+.007*u*sin(y*12),1.175+y+.016*sin(x*7.1)+.021*sin(x*3.3),0)})
  mesh(bagBody,new T.TubeGeometry(new T.CatmullRomCurve3(p),40,.023,8),edge)
 }
 const tag=decal(bagBody,0,1.18,.516,1.031,.538,canvas(512,264,q=>{q.fillStyle='#edf4f9';q.fillRect(0,0,512,264);q.fillStyle='#edaa32';q.fillRect(0,0,512,63);q.fillStyle='#142f45';q.textAlign='center';q.font='bold 42px Microsoft YaHei';q.fillText('含 CO 尾气',256,48);q.font='bold 65px Microsoft YaHei';q.fillText('密闭收集',256,159);q.font='38px Arial';q.fillText('尾气袋',256,224)}))
 for(let [r,y,h,m] of [[.171,2.496,.178,blue],[.117,2.66,.252,chrome],[.169,2.776,.161,brass],[.117,2.912,.225,brass],[.144,3.007,.075,chrome]])cyl(bag,0,y,0,r,h,m)
 rod(bag,[0,2.766,0],[.249,2.766,0],.078,brass);rod(bag,[.24,2.766,0],[.327,2.766,0],.116,red,12)
 floor(bag,0,0,2.47,1.21,.49)
 const arm=group(bag)
 plate(arm,0,.073,-.09,1.47,.126,1.26,navy,.042);plate(arm,0,.134,-.09,1.37,.072,1.17,steel,.03)
 press(arm,0,-.09,2.53,2.42,.78)
 cyl(arm,.525,1.534,-.55,.045,2.898,chrome)
 cyl(arm,.525,.221,-.55,.099,.14,navy);tor(arm,.525,.271,-.55,.084,.014,chrome)
 cyl(arm,.525,2.514,-.55,.111,.247,navy);tor(arm,.525,2.634,-.55,.105,.016,chrome)
 rod(arm,[.525,2.514,-.55],[0,2.514,0],.052,steel)
 tor(arm,0,2.514,0,.17,.026,chrome)
 hit(bag,'尾气收集袋','未反应的 CO 不能用石灰水除去，密闭收集后须交专业人员处理。',3)
 let matrix=new T.Matrix4(),prev=-1
 function updateLab({p,t,flow,heat:on}){
  let heat=+on*step(p,.2,.215)*(1-step(p,.741,.75))
  flame.visible=heat>.01;flame.scale.y=.01+heat;flameMat.uniforms.t.value=t;hot.material.opacity=.57+.038*cos(t*16);light.intensity=heat*(1.29+.21*sin(t*12))
  heatUniform.value=+on*step(p,.227,.704)
  let cloud=+on*step(p,.31,.735);liquid.uniforms.cloud.value=cloud;liquid.uniforms.tm.value=t
  let active=p>.003&&p<.976
  bubbles.visible=active
  bubbles.material.uniforms.ca.value=1-.47*cloud
  let tm=t*.65+p*3
  for(let i=0;i<75;i++){
   let f=(i*.613+tm*(.78+.37*(i%9)/8))%1,r=.015+.047*pow((i%11)/10,2)
   let x=-.261+(.041+.181*f)*sin(12.2*i+f*2.2+tm),z=(.05+.12*f)*cos(3.05*i-3*f+tm)
   matrix.makeScale(r,r*.84,r);matrix.setPosition(x,.496+f*1.137,z)
   bubbles.setMatrixAt(i,matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  arrows.visible=tails.visible=flow&&active
  if(arrows.visible){
   for(let i=0;i<6;i++){
    let f=(i/6+tm*.489)%1,x=-3.233+3.358*f
    let amp=.15+.85*step(f,0,.08)*(1-step(f,.92,1))
    matrix.makeScale(amp,amp,amp);matrix.setPosition(x,3.61,.042);arrows.setMatrixAt(i,matrix)
    matrix.setPosition(x-.153*amp,3.61,.042);tails.setMatrixAt(i,matrix)
   }
   arrows.instanceMatrix.needsUpdate=tails.instanceMatrix.needsUpdate=true
  }
  circuit[1].balls.material.color.copy(initialGas).lerp(reactedGas,+on*step(p,.241,.342)*(1-step(p,.751,.902)))
  for(let {curve,len,n,balls}of circuit){
   balls.visible=flow&&active
   if(!balls.visible)continue
   for(let i=0;i<n;i++){
    let f=(i/n+tm*1.7/len)%1
    matrix.makeScale(.037,.037,.037);matrix.setPosition(curve.getPointAt(f));balls.setMatrixAt(i,matrix)
   }
   balls.instanceMatrix.needsUpdate=true
  }
  if(prev!==p){
   prev=p;let fill=.13+.86*p
   for(let [g,data,d] of faces){let a=g.attributes.position;for(let i=0;i<a.count;i++){
    let [x,y,wr,z]=data[i];a.setXYZ(i,x*d,y,d*z*fill+wr*(1-fill))
   }a.needsUpdate=true;g.computeVertexNormals()}
   tag.position.z=.014+.51*fill

  }
 }

 const views=[
  {name:'装置全景',target:[-.015,2.69,0],height:8.37,yaw:-.105,pitch:.221,pins:[['通入 CO',-4.53,3.54,0,1],['硬质玻璃管',-1.51,4.04,0,1],['石灰水',1.99,1.46,.81,2],['尾气收集',4.11,3.05,0,3]]},
  {name:'反应管',target:[-1.53,3.205,0],height:2.65,yaw:-.211,pitch:.196,pins:[['氧化铁粉末',-1.765,3.363,.105,1],['酒精喷灯',-1.532,2.235,0,1]]},
  {name:'石灰水检验',target:[1.897,1.73,0],height:4.421,yaw:.198,pitch:.139,pins:[['长管进气',1.633,.538,.058,2],['短管出气',2.15,2.236,.041,3]]},
  {name:'尾气收集',target:[3.281,1.959,0],height:4.52,yaw:.284,pitch:.201,pins:[['剩余气体',2.806,3.656,0,3],['密闭收集袋',4.128,2.185,.218,3]]},
 ]
 return {views,heatUniform,liquid,flame,update:updateLab}
}
