/* 《敲瓶与吹瓶》舞台：五只瓶、木锤、吹气铜管、音高板、声波。科学数值全部取自 AC。 */
"use strict";
const STAGE = {};
STAGE.create = function (host, cb) {
  const N = 5, GAP = 1.92, X = i => (i - 2) * GAP, YH = x => .14 + x * 2.86, V3 = THREE.Vector3;
  const GOLD = new THREE.Color(1, .60, .20), CYAN = new THREE.Color(.16, .86, .92);
  let E; E = R3D.create(host, { onFrame: frame, onLost: cb.onLost, onQuality: q => { if (S.ready) S.onQ(q); } });
  if (!E) return null;
  const S = { E, ready: false, mode: 'tap', force: .7, levels: [], target: [], edit: [], canPlay: true, show: { wave: true, air: false, pitch: true, slow: true }, marks: { tap: [], blow: [] }, N, X, YH, color: 'aqua' };
  const { scene, camera, renderer } = E; const ud = {};
  /* ---------- 贴图 ---------- */
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const glowTex = R3D.ctex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }, false);
  const shadowTex = R3D.ctex(256, 256, (g, w) => { const r = g.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.5, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }, false);
  const quartz = R3D.ctex(1024, 1024, (g, w, h) => { g.fillStyle = '#ecebe8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 200 + rnd() * 50 | 0; g.fillStyle = `rgba(${v},${v - 2},${v - 6},${.25 + rnd() * .5})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 2.2); } for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(150,150,145,${.15 + rnd() * .3})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } });
  quartz.wrapS = quartz.wrapT = THREE.RepeatWrapping; quartz.repeat.set(3, 2);
  /* ---------- 环境：实验室全景照片（Poly Haven「university_workshop」，CC0） ---------- */
  const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const ROT = window.__BGROT !== undefined ? window.__BGROT : .22;   /* 背景水平旋转（转一圈 = 1） */
  const roll = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), dx = Math.round(((ROT % 1) + 1) % 1 * w); g.drawImage(im, -dx, 0, w, h); g.drawImage(im, w - dx, 0, w, h); return c; };
  S.assets = Promise.all([loadImg(ASSETS['bg.jpg']), loadImg(ASSETS['env.png'])]).then(([bgI0, envI0]) => {
    const bgI = roll(bgI0, bgI0.width, bgI0.height), envI = roll(envI0, 512, 512);
    const bg = new THREE.Texture(bgI); bg.mapping = THREE.EquirectangularReflectionMapping; bg.encoding = THREE.sRGBEncoding; bg.needsUpdate = true; ud.bg = bg;
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.drawImage(envI, 0, 0); const d = g.getImageData(0, 0, 512, 512).data, H16 = new Uint16Array(512 * 256 * 4), h = THREE.DataUtils.toHalfFloat, one = h(1);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) { const s0 = (y * 512 + x) * 4, e = ((y + 256) * 512 + x) * 4, f = Math.pow(2, d[e] - 128) / 256, o = ((255 - y) * 512 + x) * 4; H16[o] = h(d[s0] * f); H16[o + 1] = h(d[s0 + 1] * f); H16[o + 2] = h(d[s0 + 2] * f); H16[o + 3] = one; }
    const env = new THREE.DataTexture(H16, 512, 256, THREE.RGBAFormat, THREE.HalfFloatType); env.mapping = THREE.EquirectangularReflectionMapping; env.magFilter = env.minFilter = THREE.LinearFilter; env.needsUpdate = true; ud.env = env;
  });
  /* ---------- 实验台：白色石英，清漆反光 ---------- */
  const room = new THREE.Group(); scene.add(room);
  const tableMat = new THREE.MeshPhysicalMaterial({ map: quartz, color: 0xffffff, roughness: .3, clearcoat: .7, clearcoatRoughness: .06, envMapIntensity: .9 }); E.glossy(tableMat, .55);
  const shape = new THREE.Shape(); { const w = 14, d = 9.6, r = .35; shape.moveTo(-w + r, -d); shape.lineTo(w - r, -d); shape.quadraticCurveTo(w, -d, w, -d + r); shape.lineTo(w, d - r); shape.quadraticCurveTo(w, d, w - r, d); shape.lineTo(-w + r, d); shape.quadraticCurveTo(-w, d, -w, d - r); shape.lineTo(-w, -d + r); shape.quadraticCurveTo(-w, -d, -w + r, -d); }
  const tg = new THREE.ExtrudeGeometry(shape, { depth: .5, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 6, curveSegments: 12 }); tg.rotateX(-Math.PI / 2); tg.translate(0, -.58, 5.9); { const p = tg.attributes.position, uv = tg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 9, (p.getZ(i) + p.getY(i)) / 9); }
  const table = new THREE.Mesh(tg, tableMat); table.receiveShadow = true; room.add(table);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc89a55, roughness: .24, metalness: 1 }), dark = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: .5, metalness: .4 });
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf6f5f2, roughness: .28, clearcoat: .6, clearcoatRoughness: .1 });
  const numTex = n => R3D.ctex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(52,64,80,.92)'; g.font = '600 92px "DIN Alternate","Bahnschrift","Helvetica Neue",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 68); });
  const decals = [], shadows = [];
  /* 光：全景照片负责环境光和反射，再加一盏窗边主光投出柔和阴影 */
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8cfc2, .35), key = new THREE.DirectionalLight(0xfff4e6, 2.2);
  key.position.set(-5, 12, -6); key.target.position.set(0, 0, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 8; Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
  renderer.physicallyCorrectLights = true; scene.add(hemi, key, key.target);
  /* ---------- 瓶子 ---------- */
  const prof = (pts) => pts.map(p => new THREE.Vector2(p[0], p[1])), arc = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, s = t * t * (3 - 2 * t); arc.push([.66 - (.66 - .30) * s, 3.0 + .7 * t]); }
  const outer = [[0, .02], [.55, .0], [.63, .04], [.66, .14], [.66, 1], [.66, 2], ...arc, [.29, 4.3], [.29, 4.38], [.345, 4.42], [.36, 4.5], [.345, 4.58], [.29, 4.61], [.25, 4.59], [.24, 4.5], [.24, 3.75]];
  const gOut = new THREE.LatheGeometry(prof(outer), 72);
  const gWater = (() => { const side = new THREE.CylinderGeometry(.59, .59, 1, 64, 20, true); side.translate(0, .5, 0); const up = new THREE.RingGeometry(.0, .59, 64, 14); up.rotateX(-Math.PI / 2); up.translate(0, 1, 0); return { side, up }; })();
  /* 侧面顶点按比例铺满，方便振动时弯曲 */
  const bottles = [], hideForEnv = [];
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group(); g.position.x = X(i); scene.add(g); hideForEnv.push(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.82, .86, .09, 80), porcelain); base.position.y = .045; base.receiveShadow = true; base.castShadow = true;
    const ringM = new THREE.MeshBasicMaterial({ color: 0x66e0e6 }), ring = new THREE.Mesh(new THREE.TorusGeometry(.79, .014, 10, 80), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = .092;
    const lit = new THREE.MeshBasicMaterial({ color: 0x9fdfe0 }), disc = new THREE.Mesh(new THREE.CircleGeometry(.56, 48), lit); disc.rotation.x = -Math.PI / 2; disc.position.y = .094;
    ring.visible = disc.visible = false; const b = new THREE.Group(); b.position.y = .095; g.add(base, ring, disc, b);
    const shd = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: .32, color: 0x000000 })); shd.rotation.x = -Math.PI / 2; shd.position.set(.12, .004, .08); g.add(shd); shadows.push(shd);
    const num = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), new THREE.MeshStandardMaterial({ map: numTex(i + 1), transparent: true, depthWrite: false, roughness: .6 })); num.rotation.x = -Math.PI / 2; num.position.set(0, .006, 1.42); g.add(num); decals.push(num);
    const mw = GLX.water(E.env, new V3(X(i), .095, 0));
    const wm = new THREE.Group(), ws = new THREE.Mesh(gWater.side, mw), wt = new THREE.Mesh(gWater.up, mw); wm.add(ws, wt); [ws, wt].forEach(m => { m.frustumCulled = false; });
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1, 24), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; b.add(sh);
    const mb = GLX.glass(E.env, THREE.BackSide), mf = GLX.glass(E.env, THREE.FrontSide), gb = new THREE.Mesh(gOut, mb), gf = new THREE.Mesh(gOut, mf); gb.renderOrder = 1; gf.renderOrder = 5;
    const air = GLX.air(520); air.renderOrder = 3; b.add(wm, gb, air, gf);
    const caus = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x1f8f97 })); caus.rotation.x = -Math.PI / 2; caus.position.set(.75, .012, -.55); caus.rotation.z = -.5; g.add(caus);
    const pick = new THREE.Mesh(new THREE.CylinderGeometry(.86, .86, 5, 12), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = 2.4; pick.userData.i = i; g.add(pick);
    /* 水位手柄：一圈细环 */
    const grip = new THREE.Mesh(new THREE.TorusGeometry(.75, .03, 10, 64), new THREE.MeshBasicMaterial({ color: 0xffc978 })); grip.rotation.x = Math.PI / 2; grip.visible = false; b.add(grip);
    /* 音高：竖直光柱 + 光点 */
    const puck = { tap: null, blow: null };
    bottles.push({ g, b, mw, mb, mf, air, sh, ws, wt, pick, grip, ring: ringM, lit, caus, puck, vib: { kind: null, t: 0, a: 0, ph: 0, f: 1 }, hot: 0, pour: 0 });
  }
  /* ---------- 倒水的水流 ---------- */
  const streamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uL: { value: 0 } }, vertexShader: 'varying vec2 vU;varying vec3 vN2;uniform float uT;void main(){vU=uv;vec3 p=position;float w=1.+.22*sin(p.y*9.+uT*26.)*(1.-uv.y);p.xz*=w;vN2=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 vU;varying vec3 vN2;uniform float uT,uL;void main(){float e=pow(1.-abs(vN2.z),1.5);vec3 c=mix(vec3(.25,.75,.85),vec3(.10,.45,.55),uL)*(.35+e*1.1)+vec3(.5)*smoothstep(.86,1.,sin(vU.y*24.+uT*30.)*.5+.5)*.35;gl_FragColor=vec4(c,.55+.35*e);}' });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.05, .085, 1, 16, 24, true), streamM); stream.visible = false; stream.renderOrder = 4; scene.add(stream); hideForEnv.push(stream);
  /* ---------- 木锤 ---------- */
  const mallet = new THREE.Group(); scene.add(mallet); hideForEnv.push(mallet);
  { const h = new THREE.Mesh(new THREE.CylinderGeometry(.065, .08, 3.6, 24), new THREE.MeshPhysicalMaterial({ color: 0xe2c9a4, roughness: .45, clearcoat: .3 })); h.rotation.z = Math.PI / 2; h.position.x = 1.85; h.castShadow = true;
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.32, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0x7a0806, roughness: .5, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: .55 })); hd.position.x = 3.75; hd.castShadow = true; mallet.add(h, hd); }
  const hitN = new V3(.62, .05, .78).normalize(), hand = new V3(.45, .38, .81).normalize(), qBase = new THREE.Quaternion().setFromUnitVectors(new V3(1, 0, 0), hand.clone().negate()), ax = new V3().crossVectors(hand.clone().negate(), hitN).normalize(), qS = new THREE.Quaternion();
  const mal = { i: 4, t: 9, pos: new V3(6.4, .4, 2.2), force: .7 };
  function malletPose(i, ang, lift) { const c = new V3(X(i) + hitN.x * .98, 1.95, hitN.z * .98); mallet.position.copy(c).addScaledVector(hand, 3.75).addScaledVector(hitN, lift); qS.setFromAxisAngle(ax, ang); mallet.quaternion.copy(qBase).premultiply(qS); }
  /* ---------- 吹气铜管 ---------- */
  const pipe = new THREE.Group(); scene.add(pipe); hideForEnv.push(pipe);
  { const cv = new THREE.CatmullRomCurve3([[.36, 0, .0], [.8, .1, .03], [1.5, .42, .1], [2.2, 1.3, 0], [2.5, 2.8, -.3], [2.5, 6, -.5]].map(p => new V3(...p))); const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 60, .075, 16), brass); tube.castShadow = true;
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(.10, .075, .34, 24, 1, true), brass); tip.scale.z = 1.5; tip.scale.x = .7; tip.rotation.z = Math.PI / 2 + .1; tip.position.set(.38, .0, 0); const col = new THREE.Mesh(new THREE.TorusGeometry(.105, .025, 10, 28), dark); col.rotation.y = Math.PI / 2; col.position.set(.72, .08, .02); pipe.add(tube, tip, col); }
  const NB = 150, bg = new THREE.BufferGeometry(), bp = new Float32Array(NB * 3); for (let i = 0; i < NB * 3; i++) bp[i] = Math.random(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const breathM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uO: { value: 0 }, uPx: { value: 1 }, uPh: { value: 0 }, uL: { value: 0 } }, vertexShader: 'uniform float uT,uPx,uPh;varying float vA;void main(){float k=fract(position.x+uT*1.1);float s=sin(uPh);vec3 p=vec3(.32-k*1.5,.01+(position.y-.5)*.12*(1.+k*2.)-s*.16*smoothstep(.12,.35,k)*(1.-smoothstep(.6,1.,k)),(position.z-.5)*.26);vA=sin(k*3.1416);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*.07/-m.z;}', fragmentShader: 'varying float vA;uniform float uO,uL;void main(){float a=smoothstep(.5,.05,length(gl_PointCoord-.5))*vA*uO*.8;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.5,1.,1.)*a*1.3,vec3(.05,.5,.6),uL),a);}' });
  const breath = new THREE.Points(bg, breathM); breath.frustumCulled = false; breath.renderOrder = 6; pipe.add(breath);
  const pip = { i: 2, x: 0, y: 9, on: 0, ph: 0 };
  /* ---------- 声波 ---------- */
  const field = GLX.field(210, 104, 19, 9, -1.35); field.renderOrder = 0; scene.add(field); hideForEnv.push(field);
  const shells = [], sg = new THREE.SphereGeometry(1, 48, 32); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(sg, GLX.shell()); m.visible = false; m.renderOrder = 7; scene.add(m); shells.push({ m, t: 9, amp: 0 }); hideForEnv.push(m); } let shI = 0, srcI = 0;
  /* ---------- 音高板：两条连线，交叉成 X ---------- */
  const PB = { y0: 5.35, h: 1.75, z: -.75 }, pitchY = (mode, i) => PB.y0 + AC.height(mode, AC.freq(mode, S.levels[i])) * PB.h; S.PB = PB; S.pitchY = pitchY;
  const board = new THREE.Group(); scene.add(board); hideForEnv.push(board);
  const lineM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false });
  const grid = []; for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9.6, .012), new THREE.MeshBasicMaterial({ color: 0x8892a8, transparent: true, opacity: .22, depthWrite: false })); m.position.set(0, PB.y0 + PB.h * k / 4, PB.z - .02); board.add(m); grid.push(m); }
  const SEG = 96, ribbons = {};
  ['tap', 'blow'].forEach(md => {
    const c = md === 'tap' ? GOLD : CYAN, g = new THREE.BufferGeometry(), P = new Float32Array((SEG + 1) * 6), I = []; for (let i = 0; i < SEG; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(1.7), transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.frustumCulled = false; board.add(m); ribbons[md] = { m, P, k: 0 };
    bottles.forEach((b, i) => { const q = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(.105, 24, 16), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(2) })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.set(.62, .62, 1); q.add(s, h);
      const st = new THREE.Mesh(new THREE.PlaneGeometry(.028, 1), lineM(c.clone().multiplyScalar(.8))); st.material.opacity = .5; board.add(q, st); q.position.x = X(i); b.puck[md] = { q, s, h, st, k: 0, y: PB.y0 }; });
  });
  /* 调音目标环 */
  const targets = bottles.map((b, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(.2, .022, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(X(i), 0, PB.z + .02); m.visible = false; board.add(m); return m; }); S.tune = null;
  E.mirror.hide = [table, field, board, ...shadows, ...decals, ...shells.map(s => s.m)]; board.visible = false; S.board = board; S.fx = [field, ...shells.map(s => s.m)];
  /* ---------- 明暗两套灯光 ---------- */
  const COL = { aqua: { abs: [1.0, .47, .04], tint: [.32, .58, .92] }, red: { abs: [.12, 1.5, 1.3], tint: [.75, .10, .08] } };
  S.bgI = 1.0; S.capture = function () { scene.background = ud.env; E.captureEnv(hideForEnv, new V3(0, 2.3, .2)); scene.background = ud.bg; scene.backgroundIntensity = S.bgI; };
  S.setTheme = function (L) {
    E.light = L; const add = L ? THREE.NormalBlending : THREE.AdditiveBlending;
    scene.background = null;
    hemi.intensity = .35; key.intensity = 2.2;
    shadows.forEach(m => m.material.opacity = .3); decals.forEach(m => m.material.needsUpdate = true);
    bottles.forEach(b => { [b.mw, b.mb, b.mf, b.air.material].forEach(m => m.uniforms.uL.value = L); b.air.material.blending = add; b.air.material.uniforms.uC.value.setRGB(...(L ? [.02, .42, .50] : [.35, .95, .9])); b.lit.color.set(L ? 0xffffff : 0x7cc7cb).multiplyScalar(L ? 1.1 : .8); b.ring.color.set(L ? 0x2aa7b5 : 0x66e0e6); b.caus.material.blending = add; b.caus.material.opacity = L ? .25 : .45; ['tap', 'blow'].forEach(md => { b.puck[md].h.visible = !L; b.puck[md].s.material.color.copy(md === 'tap' ? GOLD : CYAN).multiplyScalar(L ? .85 : 2); if (L && md === 'blow') b.puck[md].s.material.color.setRGB(.0, .16, .30); if (L && md === 'tap') b.puck[md].s.material.color.setRGB(.80, .17, .0); }); });
    ribbons.tap.m.material.color.setRGB(...(L ? [.80, .17, .0] : [1.7, 1.0, .34])); ribbons.blow.m.material.color.setRGB(...(L ? [.0, .16, .30] : [.27, 1.46, 1.56]));
    field.material.uniforms.uL.value = L; field.material.blending = add; field.material.uniforms.uA.value.setRGB(...(L ? [.85, .22, .0] : [1, .62, .22])); field.material.uniforms.uB.value.setRGB(...(L ? [.0, .22, .40] : [.2, .9, .95])); shells.forEach(s => { s.m.material.uniforms.uL.value = L; s.m.material.blending = add; }); breathM.uniforms.uL.value = L; breathM.blending = add; streamM.uniforms.uL.value = L; targets.forEach(t => t.material.color.set(L ? 0x222831 : 0xffffff)); grid.forEach(g => { g.material.color.set(L ? 0x3b4252 : 0x8892a8); });
    bottles.forEach(b => { b.caus.material.blending = THREE.AdditiveBlending; b.caus.material.color.set(0x8fe3ee); b.caus.material.opacity = .22; });
    tableMat.needsUpdate = true; E.look = { vig: .2, exp: .74, sat: 1.12, con: 1.07, bs: .06, bt: 1.6 }; E.applyLook(); S.capture();
  };
  S.setColor = function (i, name) { const c = COL[name]; bottles[i].mw.uniforms.uAbs.value.set(...c.abs); bottles[i].mw.uniforms.uTint.value.setRGB(...c.tint); bottles[i].colorName = name; };
  /* ---------- 操作 ---------- */
  S.setLevels = function (a, cut) { S.target = a.slice(); if (cut || !S.levels.length) S.levels = a.slice(); };
  S.setLevel = (i, x) => { S.target[i] = K.clamp(x, AC.MIN, AC.MAX); };
  S.setMode = m => { S.mode = m; };
  S.freqOf = (i, m) => AC.freq(m || S.mode, S.target[i]);
  S.play = function (i, o = {}) {
    const mode = o.mode || S.mode, f = AC.freq(mode, S.target[i]), force = o.force === undefined ? S.force : o.force, b = bottles[i], delay = o.quiet ? 0 : (mode === 'tap' ? .06 : .04);
    if (!o.mute) SND[mode](f, force, (i - 2) * .22, delay, o.dur);
    b.vib = { kind: mode, t: -delay, a: force, ph: 0, f: f / AC.SLOW }; const y = mode === 'tap' ? 2 : 4.7;
    if (mode === 'tap') { mal.i = i; mal.t = 0; mal.force = force; } else { pip.i = i; pip.on = 1.35; }
    const u = field.userData; if (!o.keep) u.Q.forEach(q => q.z *= .22); u.S[srcI].set(X(i), y, 0, E.time + delay); u.Q[srcI].set(f / AC.SLOW, mode === 'tap' ? .42 : .30, (mode === 'tap' ? .45 : .22) + force * (mode === 'tap' ? .8 : .55), mode === 'tap' ? 0 : 1); srcI = (srcI + 1) % 4;
    b.nextShell = 0; if (cb.onPlay) cb.onPlay(i, mode, f, force); return f;
  };
  S.mark = (mode, i, on = true) => { S.marks[mode][i] = on; }; S.clearMarks = m => { (m ? [m] : ['tap', 'blow']).forEach(k => S.marks[k] = []); };
  S.quiet = function () { bottles.forEach(b => { b.vib.kind = null; }); field.userData.S.forEach(s => s.w = -99); shells.forEach(s => { s.t = 9; s.m.visible = false; }); };
  /* 镜头 */
  const narrow = () => { const I = E.insets; return (E.W - I.l - I.r) / Math.max(1, E.H - I.t - I.b) < 1; };
  S.view = function (name, i = 2, cut) {
    const V = { wide: { x: narrow() ? .1 : .7, y: 2.2, z: 0, yaw: 0, pitch: .09, w: narrow() ? 10.3 : 11.3, h: 6 }, hero: { x: .5, y: 2.3, z: 0, yaw: -.08, pitch: .06, w: 10, h: 5.6 }, close: { x: X(i), y: 2.5, z: 0, yaw: .0, pitch: .12, w: 3.3, h: 5.9 }, pair: { x: 0, y: 2.7, z: 0, yaw: 0, pitch: .1, w: 9.4, h: 6.2 }, mouth: { x: X(i), y: 3.6, z: 0, yaw: .25, pitch: .28, w: 3.0, h: 3.6 }, top: { x: 0, y: 1.8, z: 0, yaw: 0, pitch: .95, w: 10.4, h: 7 } }[name]; S.viewName = name; E.shot(V, cut);
  };
  /* ---------- 指针：点瓶发声，上下拖水面，横扫连奏，空白处转镜头 ---------- */
  const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(), picks = bottles.map(b => b.pick); let D = null;
  const hit = e => { const r = E.canvas.getBoundingClientRect(); P2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(P2, camera); const h = ray.intersectObjects(picks, false)[0]; return h ? h.object.userData.i : -1; };
  E.canvas.addEventListener('pointerdown', e => { if (!e.isPrimary) return; SND.unlock(); const i = hit(e); D = { id: e.pointerId, x: e.clientX, y: e.clientY, i, last: i, mv: 0, yaw: E.cam.to.yaw, pitch: E.cam.to.pitch, lv: i >= 0 ? S.target[i] : 0, kind: i < 0 ? 'orbit' : 'wait' }; try { E.canvas.setPointerCapture(e.pointerId); } catch (x) { } });
  E.canvas.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) { if (e.pointerType === 'mouse') { const i = hit(e); E.canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; S.hover = i; } return; }
    const dx = e.clientX - D.x, dy = e.clientY - D.y; D.mv = Math.max(D.mv, Math.abs(dx) + Math.abs(dy));
    if (D.kind === 'wait' && D.mv > 9) { if (S.edit[D.i] && Math.abs(dy) > Math.abs(dx)) { D.kind = 'level'; if (cb.onLevelStart) cb.onLevelStart(D.i); } else if (S.canPlay && Math.abs(dx) >= Math.abs(dy)) { D.kind = 'sweep'; tapped(D.i); } else D.kind = 'orbit'; }
    if (D.kind === 'level') { const a = E.project(new V3(X(D.i), YH(0), 0)).y, b = E.project(new V3(X(D.i), YH(1), 0)).y; S.setLevel(D.i, D.lv + dy / (b - a)); if (cb.onLevel) cb.onLevel(D.i, S.target[D.i], false); }
    if (D.kind === 'sweep') { const i = hit(e); if (i >= 0 && i !== D.last) { D.last = i; tapped(i); } }
    if (D.kind === 'orbit') { E.cam.to.yaw = K.clamp(D.yaw - dx * .006, -1.2, 1.2); E.cam.to.pitch = K.clamp(D.pitch + dy * .005, .02, 1.25); E.cam.k = 9; }
  });
  const up = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (d.kind === 'wait' && d.i >= 0) tapped(d.i); if (d.kind === 'level' && cb.onLevel) cb.onLevel(d.i, S.target[d.i], true); };
  E.canvas.addEventListener('pointerup', up); E.canvas.addEventListener('pointercancel', () => { if (D && D.kind === 'level' && cb.onLevel) cb.onLevel(D.i, S.target[D.i], true); D = null; });
  function tapped(i) { if (cb.onTap) cb.onTap(i); }
  /* ---------- 每帧 ---------- */
  const tmp = new V3(), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  function spawnShell(x, y, kind, amp) { const s = shells[shI]; shI = (shI + 1) % shells.length; s.t = 0; s.amp = amp; s.m.position.set(x, y, 0); s.m.visible = true; s.m.material.uniforms.uC.value.copy(kind === 'tap' ? GOLD : CYAN); }
  function frame(dt, T) {
    if (!S.ready) return; const px = E.H * E.dpr / Math.tan(camera.fov * Math.PI / 360) / 2 * E.canvas.height / (E.H * E.dpr); let pouring = -1;
    bottles.forEach((b, i) => {
      const df = S.target[i] - S.levels[i]; S.levels[i] += Math.sign(df) * Math.min(Math.abs(df), dt * (D && D.kind === 'level' ? 2.6 : (S.rate || .55))); if (df > .004) pouring = i;
      const x = S.levels[i], h = YH(x), v = b.vib; v.t += dt; let gA = 0, aA = 0; const live = v.kind && v.t > 0;
      if (live) { const dec = v.kind === 'tap' ? .42 : .30, e = v.a * Math.exp(-v.t * dec) * Math.min(1, v.t * 8); v.ph += dt * 2 * Math.PI * v.f; if (e < .03) v.kind = null; if (v.kind === 'tap') gA = e; else aA = e; b.nextShell -= dt * v.f; if (b.nextShell <= 0 && e > .12 && S.show.wave) { b.nextShell = 1; spawnShell(X(i), v.kind === 'tap' ? 2 : 4.7, v.kind, e); } }
      b.hot = ease(b.hot, live ? Math.min(1, (gA + aA) * 1.2) : (S.hover === i ? .12 : S.sel === i ? .3 : 0), 9, dt); const hc = v.kind === 'blow' ? CYAN : GOLD;
      [b.mw, b.mb, b.mf].forEach(m => { m.uniforms.uAmp.value = gA * .24; m.uniforms.uPh.value = v.ph; }); b.mf.uniforms.uHot.value = b.hot * (v.kind === 'blow' ? .25 : .9); b.mf.uniforms.uHotC.value.copy(hc); b.mw.uniforms.uHot.value = gA; b.mw.uniforms.uRip.value = gA + (pouring === i ? .9 : 0); b.mw.uniforms.uH.value = h;
      if (pouring === i) b.mw.uniforms.uPh.value = T * 14;
      b.sh.scale.y = h; b.sh.position.y = h / 2; const a = b.air.material.uniforms; a.uH.value = h; a.uFrac.value = K.clamp((1 - x) * .92 + .1, 0, 1); a.uA.value = aA; a.uPh.value = v.ph; a.uPx.value = px; a.uT.value = T; a.uShow.value = ease(a.uShow.value, S.show.air ? .85 : (aA > .02 ? .95 : 0), 5, dt);
      b.grip.visible = !!S.edit[i]; b.grip.position.y = h; b.grip.scale.setScalar(1 + .02 * Math.sin(T * 4));
      ['tap', 'blow'].forEach(md => { const p = b.puck[md], on = S.show.pitch && S.marks[md][i]; p.k = ease(p.k, on ? 1 : 0, 7, dt); p.y = pitchY(md, i); p.q.visible = p.st.visible = p.k > .02; const pulse = live && v.kind === md ? 1 + .35 * Math.exp(-v.t * 1.5) : 1; p.q.position.set(X(i), p.y, PB.z + .03); p.q.scale.setScalar(p.k * pulse); const y0 = 4.95; p.st.scale.y = Math.max(.01, (p.y - y0) * p.k); p.st.position.set(X(i) + (md === 'tap' ? -.025 : .025), y0 + p.st.scale.y / 2, PB.z); });
      const t = targets[i]; t.visible = !!(S.tune && S.tune[i] && S.show.pitch); if (t.visible) { t.position.y = PB.y0 + AC.height('tap', S.tune[i]) * PB.h; t.scale.setScalar(1 + .06 * Math.sin(T * 5)); }
      b.caus.scale.set(.6 + x * .6, 1, 1);
    });
    ['tap', 'blow'].forEach(md => { const r = ribbons[md], full = S.show.pitch && [0, 1, 2, 3, 4].every(i => S.marks[md][i]); r.k = K.clamp(r.k + dt * (full ? 1.1 : -3), 0, 1); r.m.visible = r.k > .01; if (!r.m.visible) return; const ys = bottles.map((b, i) => b.puck[md].y); for (let s = 0; s <= SEG; s++) { const u = Math.min(s / SEG, r.k) * 4, j = Math.min(3, u | 0), t = u - j, a = ys[Math.max(0, j - 1)], b = ys[j], c = ys[j + 1], d = ys[Math.min(4, j + 2)]; const y = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), x = X(0) + u * GAP; r.P.set([x, y + .026, PB.z, x, y - .026, PB.z], s * 6); } r.m.geometry.attributes.position.needsUpdate = true; });
    grid.forEach(g => g.material.opacity = ease(g.material.opacity, S.show.pitch ? (E.light ? .3 : .2) : 0, 5, dt));
    /* 木锤 */
    mal.t += dt; const useTap = S.mode === 'tap'; { const t = mal.t; let ang, lift = 0; if (t < .06) ang = .55 * (1 - t / .06); else if (t < .4) ang = .5 * Math.sin((t - .06) / .34 * Math.PI / 2) * (.5 + mal.force * .6); else ang = .5 * (.5 + mal.force * .6) * (t < .9 ? 1 : Math.max(.35, 1 - (t - .9) * 1.6)); malletPose(mal.i, ang, lift); tmp.copy(mallet.position); if (!useTap) tmp.set(X(mal.i) + 7, 1.2, 5); else if (t > .75) { tmp.addScaledVector(hitN, .22); tmp.y -= .25; } else if (t > .06) tmp.addScaledVector(hitN, .1); const k = t < .07 ? 60 : 5; mal.pos.lerp(tmp, 1 - Math.exp(-k * dt)); mallet.position.copy(mal.pos); mallet.visible = useTap || mal.pos.distanceTo(tmp) > .8; }
    /* 吹气管 */
    pip.on = Math.max(0, pip.on - dt); pip.x = ease(pip.x, X(pip.i), 16, dt); pip.y = ease(pip.y, S.mode === 'blow' ? 4.80 : 10, S.mode === 'blow' ? 6 : 3, dt); pipe.position.set(pip.x, pip.y, 0); pipe.visible = pip.y < 9.6; const pv = bottles[pip.i].vib; breathM.uniforms.uT.value = T; breathM.uniforms.uPx.value = px; breathM.uniforms.uPh.value = pv.ph; breathM.uniforms.uO.value = ease(breathM.uniforms.uO.value, pv.kind === 'blow' ? Math.min(1, pv.a * Math.exp(-pv.t * .3) * 1.6) : 0, 10, dt);
    /* 声波壳 */
    shells.forEach(s => { if (!s.m.visible) return; s.t += dt; const r = .7 + s.t * 2.6; s.m.scale.setScalar(r); const o = s.amp * Math.exp(-s.t * .75) * Math.min(1, s.t * 6); s.m.material.uniforms.uO.value = o * (E.light ? .5 : .55); if (s.t > 4) s.m.visible = false; });
    field.material.uniforms.uT.value = T; field.material.uniforms.uPx.value = px; field.material.uniforms.uShow.value = ease(field.material.uniforms.uShow.value, S.show.wave ? 1 : 0, 6, dt);
    /* 倒水 */
    if (pouring >= 0) { const h = YH(S.levels[pouring]) + .1, y1 = 7.4; stream.visible = true; stream.position.set(X(pouring), (h + y1) / 2, 0); stream.scale.y = y1 - h; streamM.uniforms.uT.value = T; SND.pourOn(AC.blow(S.levels[pouring])); } else if (stream.visible) { stream.visible = false; SND.pourOff(); }
    S.pouring = pouring; if (cb.onFrame) cb.onFrame(dt, T);
  }
  S.onQ = () => { field.geometry.setDrawRange(0, Infinity); if (S.ready) S.capture(); };
  S.bottles = bottles; S.narrow = narrow;
  S.begin = function (levels, light, quality) { S.setLevels(levels, true); S.assets.then(() => { E.setQuality(quality || (Math.min(innerWidth, innerHeight) < 600 ? 'mid' : 'high'), !quality); S.setTheme(1); S.ready = true; S.view('hero', 2, true); E.start(); if (S.onReady) S.onReady(); }); };
  return S;
};
