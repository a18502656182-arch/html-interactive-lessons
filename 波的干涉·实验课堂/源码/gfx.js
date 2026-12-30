/* 渲染核心：一张画布、多个视窗（剪裁渲染），三维场景共用材质、环境光与水面着色器 */
const T3 = THREE, V3 = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z), $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const COL = { s1: '#2368d6', s2: '#e2761b', sum: '#0b8f83', strong: '#d9304c', weak: '#d9304c', ink: '#0f2a33' };
T3.ColorManagement.legacyMode = false; T3.ColorManagement.enabled = true;
const GFX = (() => {
  const canvas = $('#gl'), R = new T3.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.autoClear = false; R.setScissorTest(true);
  const uDark = { value: 0 };
  /* 环境：几块发光板围成的“实验室”，给金属、玻璃提供真实反射 */
  const env = (() => { const s = new T3.Scene(), add = (c, i, w, h, p, l = V3()) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(i), side: 2 })); m.position.copy(p); m.lookAt(l); s.add(m) };
    s.add(new T3.Mesh(new T3.SphereGeometry(50, 24, 16), new T3.MeshBasicMaterial({ color: 0x7f949b, side: 1 }))); add('#ffffff', 5, 16, 11, V3(-14, 17, -8)); add('#e8f4ff', 4, 8, 14, V3(22, 9, 4)); add('#ffffff', 2.5, 30, 4, V3(0, 12, 24)); add('#33464c', 1, 80, 80, V3(0, -12, 0), V3(0, 0, .01));
    const p = new T3.PMREMGenerator(R), t = p.fromScene(s, .02).texture; p.dispose(); return t })();

  const WAVES = `
#define MS 6
uniform int nS; uniform vec4 sP[MS]; uniform vec4 sQ[MS]; uniform float uT; uniform float jt[32]; uniform sampler2D hTex; uniform float useTex; uniform vec2 half_; 
const float TAU=6.28318530718;
float jitf(float c){ if(c<0.) return 0.; float u=c/2.5,i=floor(u),q=smoothstep(.82,1.,u-i); int a=int(mod(i,32.)),b=int(mod(i+1.,32.)); return mix(jt[a],jt[b],q); }
struct Wv{ float h; vec2 g; float lap; float amp; };
Wv waves(vec2 p){ Wv o; o.h=0.; o.g=vec2(0.); o.lap=0.; o.amp=0.;
  if(useTex>.5){ vec2 uv=(p+half_)/(2.*half_); vec2 e=vec2(.24)/(2.*half_); vec4 c=texture2D(hTex,uv); o.h=c.r; o.lap=c.g; o.amp=c.b;
    o.g=vec2(texture2D(hTex,uv+vec2(e.x,0.)).r-texture2D(hTex,uv-vec2(e.x,0.)).r,texture2D(hTex,uv+vec2(0.,e.y)).r-texture2D(hTex,uv-vec2(0.,e.y)).r)/.48; return o; }
  vec2 ph=vec2(0.);
  for(int i=0;i<MS;i++){ if(i>=nS) break; vec4 s=sP[i],q=sQ[i]; vec2 d=p-s.xy; float r=sqrt(dot(d,d)+.01),tau=uT-r*s.w/q.x,T=TAU/q.x; if(tau<=0.||s.z==0.) continue;
    float a=s.z*smoothstep(0.,.5*T,tau)*(q.w>.5?sqrt(4./(r+4.)):1.),th=q.x*tau+q.y+(q.z>.5?jitf(tau/T):0.),S=sin(th),C=cos(th);
    o.h+=a*S; o.g+=-a*s.w*C*d/r; o.lap+=-a*s.w*s.w*S; ph+=a*vec2(C,S); }
  o.amp=length(ph); return o; }`;
  const ENVF = `
uniform float dark;
vec3 sky(vec3 d){ float y=clamp(d.y,0.,1.); vec3 L=mix(vec3(.30,.40,.43),vec3(.42,.54,.58),y); vec2 q=d.xz/max(d.y,.05);
  vec2 w=abs(q-vec2(-.55,-.75))-vec2(.62,.42); float pane=1.-smoothstep(-.03,.05,max(w.x,w.y)); vec2 m=abs(fract((q-vec2(-.55,-.75))/vec2(.62,.42)*.5*vec2(3.,2.)+.5*vec2(1.,0.))-.5); pane*=smoothstep(.0,.05,.5-max(m.x,m.y)+.0);
  vec2 w2=abs(q-vec2(1.6,.2))-vec2(.16,1.1); float p2=1.-smoothstep(-.02,.06,max(w2.x,w2.y));
  L+=vec3(3.2,3.4,3.5)*pane+vec3(1.6,1.8,2.)*p2;
  vec3 D=mix(vec3(.012,.022,.03),vec3(.02,.04,.055),y); float lamp=smoothstep(.22,.1,length(q-vec2(-.2,-.35))); D+=vec3(2.6,2.5,2.1)*lamp; return mix(L,D,dark); }`;
  const FLOOR = `
uniform float D,curvN,grid,cut,wet; uniform vec2 half2; uniform vec4 shd[8];
vec3 floorCol(vec2 q,float px){ vec3 base=mix(vec3(.60,.70,.70),vec3(.30,.40,.43),dark);
  if(grid>.5){ vec2 g2=abs(fract(q/2.+.5)-.5)*2.,g10=abs(fract(q/10.+.5)-.5)*10.; float a=1.-smoothstep(.03,.05+px,min(g2.x,g2.y)),b=1.-smoothstep(.05,.08+px,min(g10.x,g10.y)); base*=1.-.13*a-.2*b; }
  float sh=1.; for(int i=0;i<8;i++){ if(shd[i].z<=0.) continue; float d=length((q-shd[i].xy)*vec2(1.,1.)); sh*=1.-shd[i].w*(1.-smoothstep(shd[i].z*.5,shd[i].z*1.5,d)); }
  if(wet<.5||q.y>cut) return base*sh*mix(1.05,.5,dark);
  vec2 p=q+vec2(.12,.10)*D; Wv w=waves(p); float c=clamp(-w.lap*curvN,-1.6,.93); 
  vec3 I=vec3(1./(1.02-c*.90),1./(1.02-c*.94),1./(1.02-c*.98)); I=min(I,vec3(4.2)); I=pow(I,vec3(mix(1.,1.35,dark)));
  return base*sh*mix(.30+.62*pow(I,vec3(1.18)),.08+.95*I,dark); }`;
  const LAY = `
uniform float Lc,Ls,Lh,coh,dph; uniform float lineW;
vec3 heat(float a){ return a<.5?mix(vec3(.04,.12,.25),vec3(.02,.50,.52),a*2.):mix(vec3(.02,.50,.52),vec3(1.,.80,.22),(a-.5)*2.); }
vec3 layers(vec3 c,vec2 p,Wv w,float px,float am){ 
  if(Lh>.01) c=mix(c,heat(clamp(w.amp/am,0.,1.)),Lh*.78);
  if(useTex<.5){
  if(Lc>.01) for(int i=0;i<2;i++){ if(i>=nS) break; vec4 s=sP[i],q=sQ[i]; float r=length(p-s.xy),tau=uT-r*s.w/q.x; if(tau<=0.) continue; float cy=(q.x*tau+q.y+(q.z>.5?jitf(tau*q.x/TAU):0.))/TAU,lam=TAU/s.w; 
      float dc=abs(fract(cy-.25+.5)-.5)*lam,dt=abs(fract(cy-.75+.5)-.5)*lam; float W=.085*lineW; c=mix(c,vec3(.05,.27,.78),Lc*(1.-smoothstep(W,W+px*1.4,dc))*.92); c=mix(c,vec3(.02,.05,.07),Lc*(1.-smoothstep(W*.75,W*.75+px*1.4,dt))*.8); }
  if(Ls>.01&&coh>.5&&nS>=2){ vec2 a=p-sP[0].xy,b=p-sP[1].xy; float r1=length(a),r2=length(b),k=sP[0].w/TAU; if(uT-max(r1,r2)*sP[0].w/sQ[0].x>0.){ float q=(r1-r2)*k+dph/TAU,g=max(length(a/r1-b/r2)*k,.004); float ds=abs(q-floor(q+.5))/g,dw=abs(fract(q)-.5)/g; float ok=smoothstep(.006,.02,g),W=.15*lineW;
      c=mix(c,vec3(.86,.03,.12),Ls*ok*(1.-smoothstep(W,W+px*1.5,ds))); float dash=smoothstep(.42,.5,abs(fract((r1+r2)*.36)-.5)*2.*.5+.25*0.+.25); c=mix(c,vec3(.86,.03,.12),Ls*ok*step(.5,fract((r1+r2)*.42))*(1.-smoothstep(W*.8,W*.8+px*1.5,dw))); } } }
  return c; }`;
  const TAIL = `
#include <tonemapping_fragment>
#include <encodings_fragment>
`;
  const waterMat = u => new T3.ShaderMaterial({ uniforms: u, vertexShader: WAVES + `uniform float vis,cut; varying vec3 vW; varying float vK; void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; Wv w=waves(p.xz); p.y+=w.h*vis; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: WAVES + ENVF + FLOOR + LAY + `uniform float vis,ampMax; varying vec3 vW;
void main(){ if(vW.z>cut) discard; vec2 p=vW.xz; Wv w=waves(p); float px=length(fwidth(p))*.7; vec3 V=normalize(vW-cameraPosition),N=normalize(vec3(-w.g.x*vis,1.,-w.g.y*vis)); float far=smoothstep(.12,.5,px); N=normalize(mix(N,vec3(0,1,0),far*.6));
  vec3 Rf=refract(V,N,.752); vec3 o=vec3(p.x,vW.y,p.y); float tf=(-D-o.y)/min(Rf.y,-.05); vec2 lim=half2; vec2 hit=o.xz+Rf.xz*tf; vec2 tw=(sign(Rf.xz)*lim-o.xz)/(sign(Rf.xz)*max(abs(Rf.xz),vec2(1e-4))); float t=min(tf,min(tw.x,tw.y)); vec3 h=o+Rf*t;
  vec3 c=floorCol(clamp(h.xz,-lim,lim),px); if(t<tf-.001) c*=.80+.14*(h.y+D)/D;
  vec3 ab=mix(vec3(.215,.046,.034),vec3(.17,.05,.036),dark); c*=exp(-ab*(t+1.2)*1.25); c+=mix(vec3(.0,.022,.028),vec3(0.,.012,.016),dark);
  c+=mix(vec3(.10,.17,.17),vec3(.03,.06,.065),dark)*w.h/max(ampMax,.1);
  c=layers(c,p,w,px,ampMax);
  vec3 Rl=reflect(V,N); Rl.y=abs(Rl.y); float F=.02+.98*pow(1.-max(dot(-V,N),0.),5.); c=mix(c,sky(Rl),clamp(F*(1.-.45*Lh),0.,.85));
  vec3 H=normalize(normalize(vec3(-.45,.85,-.42))-V); c+=mix(vec3(1.),vec3(.9,.85,.7),dark)*pow(max(dot(N,H),0.),420.)*.9;
  gl_FragColor=vec4(c,1.); ${TAIL} }` });
  const floorMat = u => new T3.ShaderMaterial({ uniforms: u, vertexShader: `varying vec3 vW; void main(){ vec4 p=modelMatrix*vec4(position,1.); vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`, fragmentShader: WAVES + ENVF + FLOOR + `varying vec3 vW; void main(){ gl_FragColor=vec4(floorCol(vW.xz,length(fwidth(vW.xz))),1.); ${TAIL} }` });
  const faceMat = u => new T3.ShaderMaterial({ uniforms: u, transparent: true, side: 2, vertexShader: WAVES + `uniform float vis,D,cut; varying vec2 vU; varying vec3 vW; void main(){ vec3 p=vec3(position.x,0.,cut); Wv w=waves(p.xz); p.y=mix(-D,w.h*vis,position.y); vU=vec2(position.x,position.y); vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform float dark; varying vec2 vU; varying vec3 vW; void main(){ vec3 c=mix(vec3(.05,.42,.48),vec3(.45,.80,.82),pow(vU.y,2.2)); c=mix(c,c*.35,dark*.6); float e=1.-smoothstep(.0,fwidth(vU.y)*2.2,1.-vU.y); c=mix(c,vec3(1.),e*.9); gl_FragColor=vec4(c,mix(.62,.9,e)); ${TAIL} }` });
  /* 声场地面：同一套波动函数，画成压强的明暗 */
  const groundMat = u => new T3.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: `varying vec3 vW; void main(){ vec4 p=modelMatrix*vec4(position,1.); vW=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`, fragmentShader: WAVES + ENVF + LAY + `uniform float ampMax,Lp,gs,track; varying vec3 vW;
void main(){ vec2 p=vW.xz; float px=length(fwidth(p))*.7; vec3 c=mix(vec3(.36,.43,.43),vec3(.085,.12,.13),dark); 
  if(track>.5){ c=mix(vec3(.63,.25,.18),vec3(.20,.075,.055),dark); float l=abs(fract(p.y/3.2+.5)-.5)*3.2; c=mix(c,vec3(.93),(1.-smoothstep(.05,.05+px,l))*step(abs(p.y),8.1)*.85); c=mix(mix(vec3(.24,.42,.24),vec3(.07,.13,.08),dark),c,step(abs(p.y),8.)); }
  else { vec2 g=abs(fract(p/gs+.5)-.5)*gs; float a=1.-smoothstep(.03,.03+px,min(g.x,g.y)); c*=1.-.16*a; float n=fract(sin(dot(floor(p/gs+.5),vec2(12.9,78.2)))*43758.5); c*=.97+.05*n; }
  Wv w=waves(p); float e=clamp(w.h/ampMax,-1.,1.); vec3 hi=mix(vec3(.02,.33,.72),vec3(.20,.62,1.),dark),lo=mix(vec3(.96,.98,1.),vec3(.01,.02,.03),dark); vec3 pc=e>0.?mix(c,hi,e*.85):mix(c,lo,-e*.75); c=mix(c,pc,Lp);
  c=layers(c,p,w,px,ampMax); vec2 b=1.-smoothstep(half_-vec2(3.),half_-vec2(.2),abs(p)); gl_FragColor=vec4(c,b.x*b.y); ${TAIL} }` });
  const tex0 = new T3.DataTexture(new Uint8Array(4), 1, 1); tex0.needsUpdate = true;
  const waveU = (W, H) => ({ nS: { value: 0 }, sP: { value: [...Array(6)].map(() => new T3.Vector4()) }, sQ: { value: [...Array(6)].map(() => new T3.Vector4(1, 0, 0, 0)) }, uT: { value: 0 }, jt: { value: PH.JIT }, hTex: { value: tex0 }, useTex: { value: 0 }, half_: { value: new T3.Vector2(W / 2, H / 2) }, half2: { value: new T3.Vector2(W / 2, H / 2) }, dark: uDark, D: { value: 3.2 }, curvN: { value: 1 }, grid: { value: 1 }, cut: { value: 999 }, wet: { value: 1 }, shd: { value: [...Array(8)].map(() => new T3.Vector4()) }, Lc: { value: 0 }, Ls: { value: 0 }, Lh: { value: 0 }, Lp: { value: 1 }, coh: { value: 0 }, dph: { value: 0 }, lineW: { value: 1 }, vis: { value: .5 }, ampMax: { value: 1 }, gs: { value: 4 }, track: { value: 0 } });
  const setSources = (u, S, t) => { u.nS.value = Math.min(6, S.length); let c = 0, a = 0; S.slice(0, 6).forEach((s, i) => { u.sP.value[i].set(s.x, s.z, s.A, s.k); u.sQ.value[i].set(s.w, s.ph, s.jit ? 1 : 0, s.dec ? 1 : 0); c += s.A * s.k * s.k; a += s.A }); u.uT.value = t; u.curvN.value = .82 / Math.max(c, .05); u.ampMax.value = Math.max(a, .05); u.coh.value = PH.coherent(S) ? 1 : 0; u.dph.value = S.length > 1 ? S[1].ph - S[0].ph : 0 };

  /* 材质与几何小工具 */
  const std = (color, o = {}) => new T3.MeshStandardMaterial({ color, roughness: .5, metalness: 0, envMap: env, envMapIntensity: .55, ...o });
  const M = { enamel: std('#e6eeee', { roughness: .24, envMapIntensity: .6 }), steel: std('#c3ced2', { metalness: 1, roughness: .3, envMapIntensity: 1.35 }), dark: std('#3b545e', { roughness: .45 }), blue: std(COL.s1, { roughness: .34 }), orange: std(COL.s2, { roughness: .34 }), red: std(COL.strong, { roughness: .4 }), green: std(COL.sum, { roughness: .4 }), white: std('#ffffff', { roughness: .4 }), brass: std('#c79a45', { metalness: 1, roughness: .3 }), rubber: std('#1b2529', { roughness: .8 }), glass: new T3.MeshPhysicalMaterial({ color: '#dff4f6', roughness: .06, metalness: 0, transparent: true, opacity: .2, envMap: env, envMapIntensity: 1.5, depthWrite: false, side: 2 }), wood: std('#b98a5a', { roughness: .62 }) };
  const mesh = (g, m, x = 0, y = 0, z = 0, o = {}) => { const e = new T3.Mesh(g, m); e.position.set(x, y, z); e.castShadow = o.cast ?? true; e.receiveShadow = o.recv ?? true; if (o.r) e.rotation.set(...o.r); return e };
  const box = (w, h, d, r = .15) => { const s = new T3.Shape(), a = w / 2 - r, b = d / 2 - r, R = Math.min(r, w / 2 - .001, d / 2 - .001); const x = w / 2 - R, y = d / 2 - R; s.absarc(x, y, R, 0, Math.PI / 2); s.absarc(-x, y, R, Math.PI / 2, Math.PI); s.absarc(-x, -y, R, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, R, 1.5 * Math.PI, 2 * Math.PI); const bv = Math.min(R * .5, h * .2), g = new T3.ExtrudeGeometry(s, { depth: h - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + bv, 0); return g };
  const cyl = (r, h, r2 = r, n = 32) => new T3.CylinderGeometry(r, r2, h, n);
  const stageBase = (y = -4.2) => { const s = new T3.Scene(), bg = new T3.Color(); const g = new T3.Mesh(new T3.PlaneGeometry(600, 600), std('#8fa5ac', { roughness: .92, envMapIntensity: .2 })); g.rotation.x = -Math.PI / 2; g.position.y = y; g.receiveShadow = true; s.add(g); const sun = new T3.DirectionalLight('#fff3e2', 2.6); sun.position.set(-22, 42, -14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 34, bottom: -34, near: 5, far: 110 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 5; const hemi = new T3.HemisphereLight('#dff0f5', '#6f868c', .34); s.add(sun, hemi); s.fog = new T3.Fog('#a9bdc3', 80, 230); s.background = bg;
    s.userData.tone = d => { bg.set('#bccdd2').lerp(new T3.Color('#081115'), d); s.fog.color.copy(bg); g.material.color.set('#8fa5ac').lerp(new T3.Color('#142227'), d); sun.intensity = 2.6 - 1.9 * d; hemi.intensity = .75 - .5 * d; g.material.envMapIntensity = .3 - .25 * d }; return s };
  /* 条带：把 n 个三维点连成有宽度的折线（朝向给定法线），用于剖面曲线与卷尺 */
  class Strip { constructor(n, color, w = .12, o = {}) { this.n = n; this.w = w; const g = this.g = new T3.BufferGeometry(); this.a = new Float32Array(n * 6); g.setAttribute('position', new T3.BufferAttribute(this.a, 3).setUsage(35048)); const ix = []; for (let i = 0; i < n - 1; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); g.setIndex(ix); this.m = new T3.Mesh(g, new T3.MeshBasicMaterial({ color, side: 2, transparent: true, opacity: o.op ?? 1, toneMapped: false, depthTest: o.top ? false : true })); this.m.frustumCulled = false; this.m.renderOrder = o.top ? 20 : 3 }
    set(f, nx = 0, ny = 0, nz = 1) { const { n, a, w } = this; let p = [], o = [0, 0, 0], q = [0, 0, 0]; for (let i = 0; i < n; i++) p.push(f(i / (n - 1), i)); for (let i = 0; i < n; i++) { o = p[Math.max(0, i - 1)]; q = p[Math.min(n - 1, i + 1)]; let dx = q[0] - o[0], dy = q[1] - o[1], dz = q[2] - o[2], X = dy * nz - dz * ny, Y = dz * nx - dx * nz, Z = dx * ny - dy * nx, l = Math.hypot(X, Y, Z) || 1; X *= w / l; Y *= w / l; Z *= w / l; const e = p[i], j = i * 6; a[j] = e[0] + X; a[j + 1] = e[1] + Y; a[j + 2] = e[2] + Z; a[j + 3] = e[0] - X; a[j + 4] = e[1] - Y; a[j + 5] = e[2] - Z } this.g.attributes.position.needsUpdate = true } }
  /* 箭头 */
  const arrow = (mat, r = .12) => { const g = new T3.Group(), a = mesh(cyl(r, 1), mat, 0, .5), b = mesh(new T3.ConeGeometry(r * 2.6, r * 5.5, 20), mat); g.add(a, b); g.set = v => { const L = Math.abs(v); g.visible = L > .12; if (!g.visible) return; const h = Math.min(r * 5.5, L * .6); a.scale.y = L - h; a.position.y = (L - h) / 2; b.scale.y = h / (r * 5.5); b.position.y = L - h / 2; g.rotation.z = v < 0 ? Math.PI : 0 }; return g };
  /* 视角 */
  class Cam { constructor(v) { this.c = new T3.PerspectiveCamera(32, 1.6, .5, 400); this.th = this.ph = this.r = 0; this.tg = V3(); this.go(v, true) }
    go(v, now) { this.to = { th: v[0], ph: v[1], r: v[2], x: v[3] || 0, y: v[4] || 0, z: v[5] || 0 }; if (now) { Object.assign(this, { th: v[0], ph: v[1], r: v[2] }); this.tg.set(v[3] || 0, v[4] || 0, v[5] || 0) } }
    drag(dx, dy) { this.to.th -= dx * .006; this.to.ph = PH.clamp(this.to.ph - dy * .005, .02, 1.45) } zoom(k) { this.to.r = PH.clamp(this.to.r * k, 14, 170) } pan(dx, dy) { const s = this.r * .0011, c = Math.cos(this.th), n = Math.sin(this.th); this.to.x = PH.clamp(this.to.x - (dx * c - 0) * s - dy * n * s, -24, 24); this.to.z = PH.clamp(this.to.z + dx * n * s - dy * c * s, -18, 18) }
    tick(dt, asp) { const k = 1 - Math.exp(-dt * 7), o = this.to; this.th += (o.th - this.th) * k; this.ph += (o.ph - this.ph) * k; this.r += (o.r - this.r) * k; this.tg.lerp(V3(o.x, o.y, o.z), k); const fit = Math.max(1, 1.75 / asp), r = this.r * fit, c = this.c; c.aspect = asp; c.position.set(this.tg.x + r * Math.sin(this.ph) * Math.sin(this.th), this.tg.y + r * Math.cos(this.ph), this.tg.z + r * Math.sin(this.ph) * Math.cos(this.th)); c.lookAt(this.tg); c.updateProjectionMatrix(); c.updateMatrixWorld() } }
  /* 文字贴图牌 */
  const plate = (txt, w, h, o = {}) => { const c = document.createElement('canvas'), k = 64; c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = o.fg || '#0f2a33'; x.font = `700 ${h * k * (o.s || .6)}px KS,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, c.width / 2, c.height * .53); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshStandardMaterial({ map: t, roughness: .6, envMap: env, envMapIntensity: .5, transparent: !!o.alpha })) };
  return { R, canvas, uDark, env, waterMat, floorMat, faceMat, groundMat, waveU, setSources, std, M, mesh, box, cyl, stageBase, Strip, arrow, Cam, plate };
})();
