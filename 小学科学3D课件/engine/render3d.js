/* ==========================================================
   3D 渲染底座（所有课件共用）
   HDR 管线：场景 → 辉光 → ACES 色调映射；镜面台面；相机导演；画质自适应；明暗两套灯光。
   ========================================================== */
"use strict";
const R3D = {};
R3D.QUALITY = {
  high: { dpr: 2, msaa: 4, bloom: true, refl: 1, shadow: 2048, field: 1 },
  mid: { dpr: 1.5, msaa: 2, bloom: true, refl: .5, shadow: 1024, field: .6 },
  low: { dpr: 1, msaa: 0, bloom: false, refl: 0, shadow: 512, field: .35 }
};
R3D.ctex = function (w, h, fn, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb !== false) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
};
R3D.create = function (host, opt) {
  const canvas = K.el('canvas', { class: 'gl', 'aria-hidden': 'true' }); host.appendChild(canvas);
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.outputEncoding = THREE.LinearEncoding; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0x000000, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const E = { renderer, scene, camera, canvas, time: 0, W: 1, H: 1, insets: { l: 0, r: 0, t: 0, b: 0 }, q: null, qname: '', auto: true, light: 0, frames: 0 };
  /* ---- 合成 ---- */
  let composer, bloom, final;
  const Final = {
    uniforms: { tDiffuse: { value: null }, uVig: { value: 1 }, uExp: { value: 1 }, uT: { value: 0 }, uSat: { value: 1 }, uCon: { value: 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uVig,uExp,uT,uSat,uCon;
      vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*uExp;vec2 q=vUv-.5;c*=1.-uVig*smoothstep(.25,.95,length(q*vec2(1.,1.1)));c=aces(c/.6);
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uSat);c=clamp((c-.5)*uCon+.5,0.,1.);c+=(h(vUv*913.+fract(uT))-.5)/200.;gl_FragColor=vec4(c,1.);}`
  };
  function buildComposer() {
    const q = E.q, w = Math.max(2, E.W * E.dpr | 0), h = Math.max(2, E.H * E.dpr | 0);
    if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); }
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: q.msaa });
    composer = new THREE.EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(w, h);
    composer.addPass(new THREE.RenderPass(scene, camera));
    if (q.bloom) { bloom = new THREE.UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .5, .7, .9); composer.addPass(bloom); } else bloom = null;
    (E.passes || []).forEach(x => composer.addPass(x)); final = new THREE.ShaderPass(Final); composer.addPass(final); E.applyLook();
  }
  E.applyLook = function () { if (E.look && E.setLook) return E.setLook(E.look); const L = E.light; if (final) { final.uniforms.uVig.value = L ? .16 : .8; final.uniforms.uExp.value = L ? .92 : 1; } if (bloom) { bloom.strength = L ? .1 : .5; bloom.threshold = L ? 1.35 : .85; } };
  E.setLook = function (o) { if (final) { final.uniforms.uVig.value = o.vig; final.uniforms.uExp.value = o.exp; final.uniforms.uSat.value = o.sat || 1; final.uniforms.uCon.value = o.con || 1; } if (bloom) { bloom.strength = o.bs; bloom.threshold = o.bt; } };
  E.setQuality = function (name, auto) { E.qname = name; E.q = R3D.QUALITY[name]; E.auto = !!auto; E.dpr = Math.min(window.devicePixelRatio || 1, E.q.dpr); renderer.setPixelRatio(1); E.resize(true); if (opt.onQuality) opt.onQuality(name); };
  E.resize = function (force) {
    const w = host.clientWidth || 1, h = host.clientHeight || 1; if (!force && w === E.W && h === E.H) return;
    E.W = w; E.H = h; renderer.setSize(w * E.dpr | 0, h * E.dpr | 0, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; buildComposer(); mirrorSize(); frameCam();
  };
  /* ---- 台面镜面反射（y=0 平面） ---- */
  const mirror = { rt: null, cam: new THREE.PerspectiveCamera(), mat: new THREE.Matrix4(), hide: [], uniforms: { uRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflK: { value: 0 } } };
  E.mirror = mirror;
  function mirrorSize() { if (mirror.rt) mirror.rt.dispose(); mirror.rt = null; if (!E.q.refl) { mirror.uniforms.uReflK.value = 0; return; } const s = E.dpr * E.q.refl * .7; mirror.rt = new THREE.WebGLRenderTarget(Math.max(2, E.W * s | 0), Math.max(2, E.H * s | 0), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); mirror.uniforms.uRefl.value = mirror.rt.texture; mirror.uniforms.uReflK.value = 1; }
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  function renderMirror() {
    if (!mirror.rt) return; const m = mirror.cam; camera.updateMatrixWorld();
    v1.setFromMatrixPosition(camera.matrixWorld); v2.set(0, 0, -1).transformDirection(camera.matrixWorld).add(v1);
    m.position.set(v1.x, -v1.y, v1.z); m.up.set(0, -1, 0); m.lookAt(v2.x, -v2.y, v2.z); m.updateMatrixWorld(); m.projectionMatrix.copy(camera.projectionMatrix); m.projectionMatrixInverse.copy(camera.projectionMatrixInverse); m.matrixWorldInverse.copy(m.matrixWorld).invert();
    mirror.uniforms.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const vis = mirror.hide.map(o => o.visible); mirror.hide.forEach(o => o.visible = false); const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(mirror.rt); renderer.clear(); renderer.render(scene, m); renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = sh; mirror.hide.forEach((o, i) => o.visible = vis[i]);
  }
  E.glossy = function (mat, amount) {   // 让标准材质的水平面映出镜像
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, mirror.uniforms); s.uniforms.uAmt = { value: amount };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vRP;varying vec3 vWN;varying vec3 vWPos;uniform mat4 uReflM;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=modelMatrix*vec4(transformed,1.);vWPos=wq.xyz;vRP=uReflM*wq;vWN=normalize(mat3(modelMatrix)*normal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vRP;varying vec3 vWN;varying vec3 vWPos;uniform sampler2D uRefl;uniform float uReflK,uAmt;').replace('#include <output_fragment>', `
        if(uReflK>0.5&&vWN.y>.7){vec2 ru=vRP.xy/vRP.w;vec3 vv=normalize(cameraPosition-vWPos);float fr=.10+.9*pow(1.-max(vv.y,0.),4.);vec3 rc=vec3(0.);float ws=0.;
          for(int i=-2;i<=2;i++){for(int j=-1;j<=1;j++){float w=exp(-float(i*i)*.25-float(j*j)*.5);rc+=w*min(texture2D(uRefl,ru+vec2(float(j)*.0016,float(i)*.0042),1.2).rgb,vec3(4.));ws+=w;}}
          outgoingLight+=rc/ws*fr*uAmt;}
        #include <output_fragment>`);
    };
  };
  /* ---- 相机：目标点 + 偏航/俯仰/距离，弹簧跟随 ---- */
  const cam = { cur: { x: 0, y: 3, z: 0, yaw: 0, pitch: .12, w: 10, h: 8 }, to: null, k: 4 }; cam.to = Object.assign({}, cam.cur); E.cam = cam;
  E.shot = function (s, cut) { Object.assign(cam.to, s); if (cut || K.reduced()) Object.assign(cam.cur, cam.to); cam.k = s.k || 3.2; };
  function frameCam() {
    const c = cam.cur, I = E.insets, sw = Math.max(80, E.W - I.l - I.r), sh = Math.max(80, E.H - I.t - I.b), t = Math.tan(camera.fov * Math.PI / 360);
    const d = Math.max(c.h / 2 / (t * sh / E.H), c.w / 2 / (t * sw / E.H)); E.dist = d;
    camera.position.set(c.x + Math.sin(c.yaw) * Math.cos(c.pitch) * d, c.y + Math.sin(c.pitch) * d, c.z + Math.cos(c.yaw) * Math.cos(c.pitch) * d);
    camera.aspect = E.W / E.H; camera.up.set(0, 1, 0); camera.lookAt(c.x, c.y, c.z);
    camera.setViewOffset(E.W, E.H, E.W / 2 - (I.l + sw / 2), E.H / 2 - (I.t + sh / 2), E.W, E.H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  E.frameCam = frameCam;
  const ins = { l: 0, r: 0, t: 0, b: 0 }; E.setInsets = function (o, cut) { Object.assign(ins, o); if (cut) Object.assign(E.insets, ins); };
  E.project = function (v) { v1.copy(v).project(camera); return { x: (v1.x + 1) / 2 * E.W, y: (1 - v1.y) / 2 * E.H, ok: v1.z < 1 }; };
  /* ---- 环境捕捉：玻璃和水的折射、金属反射都来自真实场景 ---- */
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const cube = new THREE.CubeCamera(.1, 100, cubeRT); cube.layers.enable(1); scene.add(cube); E.env = cubeRT.texture;
  const pm = new THREE.PMREMGenerator(renderer); let pmRT = null;
  E.captureEnv = function (hide, pos) { const v = hide.map(o => o.visible); hide.forEach(o => o.visible = false); scene.environment = null; cube.position.copy(pos); cube.update(renderer, scene); const n = pm.fromCubemap(cubeRT.texture); if (pmRT) pmRT.dispose(); pmRT = n; scene.environment = n.texture; hide.forEach((o, i) => o.visible = v[i]); };
  /* ---- 主循环 ---- */
  let raf = 0, last = 0, acc = 0, cnt = 0, dead = false;
  E.step = function (dt) {
    const vdt = dt * (E.timeScale || 1); E.time += vdt; const k = 1 - Math.exp(-cam.k * dt); for (const p in cam.cur) cam.cur[p] += (cam.to[p] - cam.cur[p]) * k; for (const p in ins) E.insets[p] += (ins[p] - E.insets[p]) * (1 - Math.exp(-6 * dt));
    frameCam(); if (opt.onFrame) opt.onFrame(vdt, E.time);
  };
  const pip = { comp: null, fin: null, w: 0, h: 0 };
  function drawPip() {
    const P = E.pip; if (!P || !P.el || !P.cam) return; const r = P.el.getBoundingClientRect(); if (r.width < 20 || r.height < 20 || P.el.offsetParent === null) return;
    const w = Math.round(r.width * E.dpr), h = Math.round(r.height * E.dpr), x = Math.round(r.left * E.dpr), y = Math.round((E.H - r.bottom) * E.dpr);
    if (!pip.comp || pip.w !== w || pip.h !== h) { if (pip.comp) { pip.comp.renderTarget1.dispose(); pip.comp.renderTarget2.dispose(); } pip.comp = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: E.q.msaa })); pip.comp.setPixelRatio(1); pip.comp.setSize(w, h); pip.comp.addPass(new THREE.RenderPass(scene, P.cam)); pip.fin = new THREE.ShaderPass(Final); pip.comp.addPass(pip.fin); pip.w = w; pip.h = h; }
    P.cam.aspect = w / h; P.cam.updateProjectionMatrix(); pip.fin.uniforms.uVig.value = .1; pip.fin.uniforms.uExp.value = final ? final.uniforms.uExp.value : 1; pip.fin.uniforms.uSat.value = final ? final.uniforms.uSat.value : 1; pip.fin.uniforms.uT.value = E.time;
    const rk = mirror.uniforms.uReflK.value; mirror.uniforms.uReflK.value = 0; const hid = (P.hide || []).map(o => o.visible); (P.hide || []).forEach(o => o.visible = false);
    if (P.before) P.before(); renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true); pip.comp.render(); if (P.after) P.after();
    renderer.setScissorTest(false); renderer.setViewport(0, 0, E.W * E.dpr, E.H * E.dpr); mirror.uniforms.uReflK.value = rk; (P.hide || []).forEach((o, i) => o.visible = hid[i]);
  }
  E.draw = function () { renderMirror(); if (final) final.uniforms.uT.value = E.time; composer.render(); drawPip(); E.frames++; };
  function loop(t) {
    if (dead) return; raf = requestAnimationFrame(loop); if (document.hidden) { last = t; return; }
    const raw = (t - last) / 1000; last = t; E.resize(); E.step(Math.min(.05, Math.max(.001, raw))); E.draw();
    if (E.auto && raw < 1) { acc += raw; if (++cnt >= 45) { const avg = acc / cnt; acc = cnt = 0; if (avg > .03 && E.qname === 'high') E.setQuality('mid', true); else if (avg > .034 && E.qname === 'mid') E.setQuality('low', true); } }
  }
  E.start = () => { last = performance.now(); raf = requestAnimationFrame(loop); };
  /* 离开页面时立刻放掉显卡资源；从“后退缓存”回来则重新载入 */
  addEventListener('pagehide', () => { dead = true; cancelAnimationFrame(raf); renderer.forceContextLoss(); });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  E.destroy = () => { dead = true; cancelAnimationFrame(raf); renderer.dispose(); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead && opt.onLost) opt.onLost(); });
  return E;
};
