"use strict";
const V3=THREE.Vector3,C=h=>new THREE.Color(h),TAU=Math.PI*2;let _s=11;const rnd=(a=0,b=1)=>a+(b-a)*((_s=_s*16807%2147483647)/2147483647);
const NOISE=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const LV=[.15,.33,.51,.69,.87],GAP=1.92,BX=i=>(i-2)*GAP;
const B={};
B.init=function(o){const host=document.getElementById('h');const E=R3D.create(host,{});B.E=E;E.renderer.physicallyCorrectLights=true;E.renderer.shadowMap.type=THREE.PCFShadowMap;E.setQuality('high');B.scene=E.scene;B.hide=[];return E;};
B.mesh=(g,m,p,parent,sh=true)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(sh){o.castShadow=o.receiveShadow=true;}(parent||B.scene).add(o);return o;};
B.std=(c,r=.5,m=0,x={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
B.box=(x,y,z,w,h,k,c,t=[0,2.5,0])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(...t);m.layers.set(1);B.scene.add(m);return m;};
B.spot=(p,t,c,i,ang=.6,pen=1,sh=0)=>{const l=new THREE.SpotLight(c,i,60,ang,pen,2);l.position.set(...p);l.target.position.set(...t);if(sh){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0006;l.shadow.normalBias=.02;l.shadow.radius=sh;}B.scene.add(l,l.target);return l;};
B.pt=(p,c,i,d=20)=>{const l=new THREE.PointLight(c,i,d,2);l.position.set(...p);B.scene.add(l);return l;};
B.shader=(o)=>new THREE.ShaderMaterial(o);
/* 瓶形：标准瓶 / 玉壶春 / 圆肩药瓶 */
B.prof={std(){const a=[];for(let i=0;i<=12;i++){const t=i/12,s=t*t*(3-2*t);a.push([.66-.36*s,3+.7*t]);}return[[0,.02],[.55,0],[.63,.04],[.66,.14],[.66,1],[.66,2],...a,[.29,4.3],[.29,4.38],[.345,4.42],[.36,4.5],[.345,4.58],[.29,4.61],[.25,4.59],[.24,4.5],[.24,3.75]];}};
B.lathe=(pts,seg=96)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
B.bottle=function(i,o={}){const g=new THREE.Group();g.position.set(BX(i),o.y||0,o.z||0);B.scene.add(g);B.hide.push(g);const pts=(o.prof||B.prof.std)();const geo=B.lathe(pts);const mb=(o.glass||GLX.glass)(B.E.env,THREE.BackSide),mf=(o.glass||GLX.glass)(B.E.env,THREE.FrontSide);const gb=new THREE.Mesh(geo,mb),gf=new THREE.Mesh(geo,mf);gb.renderOrder=1;gf.renderOrder=5;g.add(gb,gf);const mw=GLX.water(B.E.env,new V3(BX(i),o.y||0,o.z||0));const h=.14+LV[i]*2.86;mw.uniforms.uH.value=h;
  const side=new THREE.CylinderGeometry(.59,.59,1,64,20,true);side.translate(0,.5,0);const up=new THREE.RingGeometry(0,.59,64,14);up.rotateX(-Math.PI/2);up.translate(0,1,0);const ws=new THREE.Mesh(side,mw),wt=new THREE.Mesh(up,mw);ws.frustumCulled=wt.frustumCulled=false;g.add(ws,wt);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,h,24),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));sh.position.y=h/2;sh.castShadow=true;g.add(sh);return{g,mb,mf,mw,h,ws,wt};};
B.shot=function(c,inset){const E=B.E;Object.assign(E.cam.to,c);Object.assign(E.cam.cur,c);E.setInsets(inset||{l:0,r:0,t:0,b:0},true);E.step(.016);};
B.done=function(bg){B.E.captureEnv(B.hide,new V3(0,2.4,.2));};
B.glow=R3D.ctex(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w);},false);
B.halo=(p,s,c,k=1)=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:B.glow,color:C(c).multiplyScalar(k),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.position.set(...p);h.scale.set(s,s,1);B.scene.add(h);return h;};
/* 移轴/景深：按离焦点行的距离做圆盘模糊 */
B.dof=function(y0,range,amt){const E=B.E;const p=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},r:{value:new THREE.Vector2(E.canvas.width,E.canvas.height)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 r;void main(){float k=smoothstep(${range.toFixed(2)},${(range+.3).toFixed(2)},abs(vUv.y-${y0.toFixed(2)}))*${amt.toFixed(1)};vec3 c=vec3(0.);float w=0.;for(int i=0;i<40;i++){float a=float(i)*2.39996,q=sqrt(float(i)/40.);vec3 s=min(texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*q*k/r).rgb,vec3(6.));c+=s;w+=1.;}gl_FragColor=vec4(c/w,1.);}`});B.post=p;};
