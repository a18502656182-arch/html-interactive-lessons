/* ==========================================================
   3D 美术层（可整体替换）：展厅环境、聚光灯、金属剪影、光学导轨、标签。
   画风：夜间光学展厅——深色哑光环境、拉丝金属、暖色 3000K 光、克制的青色交互提示。
   只负责“长什么样”，位置由舞台组件按光影模型摆放。
   世界坐标：x 向右，y 向上，灯平面 z=0，幕布在 z=−12；道具中心高 H。
   ========================================================== */
"use strict";
const ART3D = (function () {
  const H = 6.8;
  const PHONE = Math.min(window.innerWidth, window.innerHeight) < 600;
  let seed = 20261220; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function ctex(w, h, fn, srgb) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (srgb !== false) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const TEX = {}, MAT = {};
  /* ---------- 材质 ---------- */
  function brushed() {   // 拉丝金属的粗糙度贴图（横向细纹）
    return TEX.brushed || (TEX.brushed = (() => { const t = ctex(512, 512, (g, w, h) => {
      g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const y = rnd() * h, v = 110 + rnd() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v},${.25 + rnd() * .35})`; g.fillRect(rnd() * w - 80, y, 80 + rnd() * 380, 1); }
    }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })());
  }
  function mats() {
    if (MAT.ink) return MAT;
    MAT.ink = new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: .52, metalness: .35 });
    MAT.ink2 = new THREE.MeshStandardMaterial({ color: 0x23252d, roughness: .62, metalness: .2 });
    MAT.alu = new THREE.MeshStandardMaterial({ color: 0xb4b9c4, roughness: .3, metalness: 1, roughnessMap: brushed() });
    MAT.aluDark = new THREE.MeshStandardMaterial({ color: 0x5d626e, roughness: .38, metalness: 1, roughnessMap: brushed() });
    MAT.chrome = new THREE.MeshStandardMaterial({ color: 0xe3e6ec, roughness: .12, metalness: 1 });
    MAT.brass = new THREE.MeshPhysicalMaterial({ color: 0xc9a066, roughness: .3, metalness: 1, roughnessMap: brushed(), clearcoat: .35, clearcoatRoughness: .25 });
    MAT.copper = new THREE.MeshPhysicalMaterial({ color: 0xc98466, roughness: .3, metalness: 1, roughnessMap: brushed(), clearcoat: .35, clearcoatRoughness: .25 });
    MAT.acrylic = new THREE.MeshPhysicalMaterial({ color: 0xe6f2ff, roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, depthWrite: false });
    MAT.lensOn = new THREE.MeshBasicMaterial({ color: 0xfff3df, toneMapped: false });
    MAT.lensOff = new THREE.MeshStandardMaterial({ color: 0x1d2028, roughness: .08, metalness: .6 });
    MAT.teal = new THREE.MeshBasicMaterial({ color: 0x6fe3d3, toneMapped: false });
    return MAT;
  }
  /* ---------- 贴图 ---------- */
  function floorTex() {   // 深色水磨石：细小骨料 + 轻微明暗
    return TEX.floor || (TEX.floor = (() => { const t = ctex(1024, 1024, (g, w, h) => {
      g.fillStyle = '#1a1b20'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const r = g.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 200 + rnd() * 260); r.addColorStop(0, 'rgba(255,255,255,.025)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
      for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v > .92 ? 'rgba(210,195,170,.28)' : v > .6 ? 'rgba(120,120,130,.18)' : 'rgba(0,0,0,.25)'; const s = .6 + rnd() * 2.2; g.fillRect(rnd() * w, rnd() * h, s, s); }
    }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t; })());
  }
  function glowTex() {
    return TEX.glow || (TEX.glow = ctex(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.12, 'rgba(255,240,215,.85)'); r.addColorStop(.35, 'rgba(255,205,150,.22)'); r.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));
  }
  function streakTex() {
    return TEX.streak || (TEX.streak = ctex(512, 32, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,200,150,0)'); r.addColorStop(.5, 'rgba(255,235,210,1)'); r.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = r; const v = g.createLinearGradient(0, 0, 0, h); g.fillRect(0, h / 2 - 2, w, 4); g.globalAlpha = .35; g.fillRect(0, h / 2 - 6, w, 12); }));
  }
  function ringTex() {
    return TEX.ring || (TEX.ring = ctex(256, 256, g => { const r = g.createRadialGradient(128, 128, 70, 128, 128, 128); r.addColorStop(0, 'rgba(111,227,211,0)'); r.addColorStop(.55, 'rgba(111,227,211,.55)'); r.addColorStop(.62, 'rgba(111,227,211,.9)'); r.addColorStop(.7, 'rgba(111,227,211,.3)'); r.addColorStop(1, 'rgba(111,227,211,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));
  }
  /* 刻度贴图：沿长度方向，每 0.5 一小格，整数一中格；用于灯轨（横）和道具轨（纵） */
  function scaleTex(from, to, ppu) {
    const key = 'scale' + from + '_' + to; if (TEX[key]) return TEX[key];
    const n = to - from, w = Math.round(n * ppu), h = 64;
    return (TEX[key] = ctex(w, h, (g) => {
      g.clearRect(0, 0, w, h);
      for (let v = from; v <= to + 1e-9; v += .5) {
        const x = (v - from) * ppu, whole = Math.abs(v - Math.round(v)) < 1e-6;
        g.fillStyle = whole ? 'rgba(236,228,212,.95)' : 'rgba(236,228,212,.55)';
        g.fillRect(Math.round(x) - (whole ? 1.5 : 1), 0, whole ? 3 : 2, whole ? 30 : 16);
      }
      g.fillStyle = 'rgba(236,228,212,.28)'; g.fillRect(0, 0, w, 2);
    }));
  }
  /* ---------- 标签（悬浮小牌） ---------- */
  function label(text, opt) {
    opt = opt || {};
    const c = document.createElement('canvas'), g = c.getContext('2d'), fs = 46, pad = opt.plain ? 10 : 26, dot = opt.accent ? 26 : 0;
    const font = `${opt.weight || 600} ${fs}px "PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif`;
    g.font = font; const tw = Math.ceil(g.measureText(text).width); const w = tw + pad * 2 + dot, h = 80; c.width = w; c.height = h;
    g.font = font; g.textBaseline = 'middle';
    if (!opt.plain) {
      const r = 26; g.beginPath(); g.moveTo(r + 3, 6); g.arcTo(w - 3, 6, w - 3, h - 6, r); g.arcTo(w - 3, h - 6, 3, h - 6, r); g.arcTo(3, h - 6, 3, 6, r); g.arcTo(3, 6, w - 3, 6, r); g.closePath();
      g.fillStyle = 'rgba(13,14,20,.74)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke();
      if (opt.accent) { g.fillStyle = opt.accent; g.beginPath(); g.arc(pad + 8, h / 2, 7, 0, 7); g.fill(); }
    } else { g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 8; }
    g.fillStyle = opt.color || '#ece6da'; g.fillText(text, pad + dot, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: opt.depthTest !== undefined ? opt.depthTest : false, transparent: true, toneMapped: false }));
    const k = (opt.size || .62) * (PHONE ? 1.25 : 1); s.scale.set(k * w / h, k, 1); s.renderOrder = 30; return s;
  }
  function relabel(sprite, text, opt) { const n = label(text, opt); sprite.material.map.dispose(); sprite.material.dispose(); sprite.material = n.material; sprite.scale.copy(n.scale); }

  /* ---------- 环境贴图场景（PMREM 用）：暗房 + 几块柔光板，给金属提供反射 ---------- */
  function envScene() {
    const s = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.BoxGeometry(60, 30, 60), new THREE.MeshBasicMaterial({ color: 0x0b0c10, side: THREE.BackSide })); s.add(room);
    const panel = (w, h, col, k, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); if (rot) m.rotation.set(...rot); s.add(m); };
    panel(26, 8, 0xffe2c0, 3.2, [0, 14.5, -4], [Math.PI / 2, 0, 0]);     // 顶部暖色柔光
    panel(30, 12, 0xfff3e0, 1.6, [0, 6, -29], null);                       // 幕布方向的亮面
    panel(6, 20, 0x9fb8ff, .55, [-29, 8, 4], [0, Math.PI / 2, 0]);         // 侧面冷色补光条
    panel(6, 20, 0xffd2a8, .45, [29, 8, -6], [0, -Math.PI / 2, 0]);
    panel(60, 3, 0x3a3326, .6, [0, -14.5, 0], [Math.PI / 2, 0, 0]);        // 地面反弹
    return s;
  }

  /* ---------- 展厅：地面、展台、背景墙、幕布框、灯轨 ---------- */
  function theatre(root, opt) {
    opt = Object.assign({ screen: true, lampRail: true, plinthZ: -6, top: 0 }, opt || {});
    const M = mats(), g = new THREE.Group(); root.add(g);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: floorTex(), color: 0xffffff, roughness: .42, metalness: 0, envMapIntensity: .35 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, opt.top - .3, -6); floor.receiveShadow = true; g.add(floor);
    // 圆形展台（顶面就是 y=0），边缘一圈黄铜收边
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(15, 15.15, .3, 128), new THREE.MeshStandardMaterial({ color: 0x101115, roughness: .42, metalness: .2, envMapIntensity: .3 }));
    plinth.position.set(0, opt.top - .15, opt.plinthZ); plinth.receiveShadow = true; g.add(plinth);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(15.02, .035, 8, 200), M.brass); lip.rotation.x = Math.PI / 2; lip.position.set(0, opt.top, opt.plinthZ); g.add(lip);
    // 背景墙：竖向木格栅 + 底部暖色灯带
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(90, 34), new THREE.MeshStandardMaterial({ color: 0x0c0d11, roughness: 1 })); backing.position.set(0, 14, -16.2); g.add(backing);
    const slatGeo = new THREE.BoxGeometry(.34, 30, .28), slatMat = new THREE.MeshStandardMaterial({ color: 0x1b1a1f, roughness: .7, metalness: .05 });
    const count = 120, slats = new THREE.InstancedMesh(slatGeo, slatMat, count), m4 = new THREE.Matrix4();
    for (let i = 0; i < count; i++) { m4.makeTranslation(-36 + i * .6, 14.7, -16); slats.setMatrixAt(i, m4); }
    slats.receiveShadow = true; g.add(slats);
    const cove = new THREE.Mesh(new THREE.BoxGeometry(80, .06, .06), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc98f).multiplyScalar(1.4), toneMapped: false })); cove.position.set(0, -.05, -15.75); g.add(cove);
    const washT = ctex(16, 256, (q, w, h) => { const r = q.createLinearGradient(0, h, 0, 0); r.addColorStop(0, 'rgba(255,190,120,.55)'); r.addColorStop(.25, 'rgba(255,170,100,.16)'); r.addColorStop(1, 'rgba(255,160,90,0)'); q.fillStyle = r; q.fillRect(0, 0, w, h); });
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(80, 9), new THREE.MeshBasicMaterial({ map: washT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); wash.position.set(0, 4.2, -15.82); g.add(wash);
    if (opt.screen) {
    // 幕布：细铝边框 + 背板 + 两根立柱
    const W = 29, Hh = 13, t = .2;
    const back = new THREE.Mesh(new THREE.BoxGeometry(W + .2, Hh + .2, .12), M.ink); back.position.set(0, H, -12.13); back.castShadow = true; g.add(back);
    [[0, H + Hh / 2 + t / 2, W + 2 * t, t], [0, H - Hh / 2 - t / 2, W + 2 * t, t]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .34), M.alu); m.position.set(x, y, -12.06); g.add(m); });
    [-1, 1].forEach(sx => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(t, Hh, .34), M.alu); side.position.set(sx * (W / 2 + t / 2), H, -12.06); g.add(side);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, H - Hh / 2, 24), M.aluDark); post.position.set(sx * (W / 2 + t / 2), (H - Hh / 2) / 2, -12.12); post.castShadow = true; g.add(post);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(.5, .1, 2.6), M.ink); foot.position.set(sx * (W / 2 + t / 2), .05, -12.1); foot.castShadow = foot.receiveShadow = true; g.add(foot);
    });
    }
    if (opt.lampRail) {
    // 灯轨：横向铝型材 + 刻度
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10, .18, .72), M.alu); rail.position.set(0, .09, 0); rail.castShadow = rail.receiveShadow = true; g.add(rail);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(10, .02, .16), M.ink); groove.position.set(0, .181, .12); g.add(groove);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(9, .26), new THREE.MeshBasicMaterial({ map: scaleTex(-4.5, 4.5, 120), transparent: true, depthWrite: false, toneMapped: false }));
    sc.rotation.x = -Math.PI / 2; sc.position.set(0, .186, -.2); g.add(sc);
    for (let x = -4; x <= 4; x += 2) { const l = label(x === 0 ? '0' : (x < 0 ? '−' + (-x) : String(x)), { plain: true, size: .42, color: '#d9d0bd', depthTest: true }); l.position.set(x, .42, .6); g.add(l); }
    }
    return g;
  }
  /* ---------- 道具轨（沿深度方向，刻度 = 离灯几格） ---------- */
  function propRail(x, range) {
    const M = mats(), g = new THREE.Group();
    const a = range[0] - .6, b = range[1] + .6, len = b - a;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.62, .16, len), M.alu); rail.position.set(x, .08, -(a + b) / 2); rail.castShadow = rail.receiveShadow = true; g.add(rail);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(.14, .02, len), M.ink); groove.position.set(x, .161, -(a + b) / 2); g.add(groove);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(len, .22), new THREE.MeshBasicMaterial({ map: scaleTex(a, b, 120), transparent: true, depthWrite: false, toneMapped: false }));
    st.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); st.position.set(x + .18, .165, -(a + b) / 2); g.add(st);
    for (let d = Math.ceil(range[0]); d <= range[1]; d++) { const l = label(String(d), { plain: true, size: .4, color: d % 3 === 0 ? '#f1e6cf' : '#a8a196', depthTest: true }); l.position.set(x + .72, .3, -d); g.add(l); }
    return g;
  }
  /* ---------- 聚光灯 ---------- */
  function lamp(name) {
    const M = mats(), g = new THREE.Group();
    const cast = m => { m.castShadow = true; m.receiveShadow = true; return m; };
    const carriage = cast(new THREE.Mesh(new THREE.BoxGeometry(1.25, .34, 1.0), M.ink)); carriage.position.y = .35; g.add(carriage);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .26, 20), M.brass); knob.rotation.z = Math.PI / 2; knob.position.set(.72, .35, .1); g.add(knob);
    const pointer = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 3), M.brass); pointer.rotation.x = Math.PI / 2; pointer.position.set(0, .2, -.6); g.add(pointer);
    const column = cast(new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, 1, 20), M.alu)); g.add(column);
    const head = new THREE.Group(); g.add(head);
    const collar = cast(new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .22, 20), M.ink)); collar.position.y = -.72; head.add(collar);
    const yokeB = new THREE.Mesh(new THREE.BoxGeometry(1.36, .07, .26), M.aluDark); yokeB.position.y = -.6; head.add(yokeB);
    [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.BoxGeometry(.07, .7, .26), M.aluDark); p.position.set(s * .65, -.28, 0); head.add(p); const k = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .08, 20), M.brass); k.rotation.z = Math.PI / 2; k.position.set(s * .72, 0, 0); head.add(k); });
    // 灯身：旋转体（后盖 → 散热段 → 前沿）
    const prof = [[0, .78], [.26, .78], [.38, .72], [.45, .6], [.46, .1], [.47, -.3], [.52, -.42], [.55, -.6], [.52, -.66], [.47, -.64]].map(([r, y]) => new THREE.Vector2(r, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), M.ink); body.rotation.x = Math.PI / 2; head.add(body);
    const band = new THREE.Mesh(new THREE.TorusGeometry(.462, .018, 8, 64), M.brass); band.position.z = .2; head.add(band);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(.5, .045, 12, 72), M.chrome); bezel.position.z = -.64; head.add(bezel);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.47, 64), M.lensOn); lens.position.z = -.62; lens.rotation.y = Math.PI; head.add(lens);
    const glowA = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffe6c8, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); glowA.scale.set(2.2, 2.2, 1); glowA.position.z = -.8; head.add(glowA);
    const glowB = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffb877, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .35, toneMapped: false })); glowB.scale.set(7, 7, 1); glowB.position.z = -.8; head.add(glowB);
    const streak = new THREE.Sprite(new THREE.SpriteMaterial({ map: streakTex(), color: 0xffd9b0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .4, toneMapped: false })); streak.scale.set(8, .32, 1); streak.position.z = -.8; head.add(streak);
    // 遮光片：哑光黑挡板 + 黄铜合页
    const flag = new THREE.Group(); flag.position.z = -.82; head.add(flag);
    flag.add(cast(new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, .05), M.ink)));
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.1, 12), M.brass); hinge.rotation.z = Math.PI / 2; hinge.position.y = .66; flag.add(hinge);
    // 真实光源：带软阴影的聚光，照亮地面和展台（幕布上的影子另由模型精确绘制）
    const spot = new THREE.SpotLight(0xffd7aa, 1.9, 48, .98, .4, 1.2); spot.position.z = -.7; head.add(spot);
    const aim = new THREE.Object3D(); aim.position.set(0, 0, -12); head.add(aim); spot.target = aim;
    spot.castShadow = true; spot.shadow.mapSize.set(PHONE ? 512 : 1024, PHONE ? 512 : 1024); spot.shadow.bias = -.0005; spot.shadow.normalBias = .03; spot.shadow.camera.near = .6; spot.shadow.camera.far = 30; spot.shadow.radius = 3;
    const tag = label(name || '灯', { accent: '#ffcf8a' }); g.add(tag);
    // 高低把手
    const handle = new THREE.Group(); g.add(handle);
    [1, -1].forEach(s => { const c = new THREE.Mesh(new THREE.ConeGeometry(.17, .3, 24), M.teal); c.position.y = s * .3; if (s < 0) c.rotation.z = Math.PI; handle.add(c); });
    const hr = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 8, 32), M.teal); hr.rotation.x = Math.PI / 2; handle.add(hr);
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(2, 2.2, 2), new THREE.MeshBasicMaterial({ visible: false }));
    const hProxy = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(proxy); handle.add(hProxy);
    let on = true;
    return {
      g, proxy, hProxy, handle, spot,
      set(l, opt) {
        const y = H + (l.y || 0);
        g.position.set(l.x, 0, 0);
        const top = y - .82; column.scale.y = top - .52; column.position.y = (top - .52) / 2 + .52; head.position.y = y;
        on = l.on && !l.covered;
        lens.material = l.on ? M.lensOn : M.lensOff; [glowA, glowB, streak].forEach(s => s.visible = on); spot.intensity = on ? 1.9 : 0; flag.visible = !!l.covered;
        tag.position.set(0, .95, .95);
        handle.visible = !!(opt && opt.height); handle.position.set(0, y + 1.2, 0);
        proxy.position.set(0, y - .4, 0);
      },
      /* k：呼吸系数；facing：镜头正对灯口的程度（0..1），从背后看时光晕收小 */
      setGlow(k, facing) { const f = .3 + .7 * facing; glowA.material.opacity = k * (.55 + .45 * f); glowB.material.opacity = .3 * k * f; streak.material.opacity = .45 * k * f; }
    };
  }
  /* ---------- 剪影外轮廓（与幕布模型同一套 PARTS），用于挤出金属片 ---------- */
  let contour = null;
  function puppetContour() {
    if (contour) return contour;
    const n = 540, pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, dx = Math.sin(a), dy = -Math.cos(a);     // 从正上方顺时针（y 向下坐标系）
      let r = 0; for (let t = 0; t <= 1.1; t += .003) if (SCREENART.inside(dx * t, dy * t)) r = t;
      let lo = r, hi = r + .003; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (SCREENART.inside(dx * m, dy * m)) lo = m; else hi = m; }
      pts.push(new THREE.Vector2(dx * lo, -dy * lo));                       // 转为 y 向上
    }
    // 去掉几乎共线的点，保留尖角
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const p = out[out.length - 1], q = pts[i], r = pts[(i + 1) % pts.length]; const cr = Math.abs((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); if (cr > 2e-6 || p.distanceTo(q) > .03) out.push(q); }
    return (contour = out.reverse());
  }
  const GEO = {};
  function puppetGeo() {
    if (GEO.p) return GEO.p;
    const shape = new THREE.Shape(puppetContour());
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .008, bevelSegments: 3, curveSegments: 6, steps: 1 });
    geo.translate(0, 0, -.025); geo.computeVertexNormals();
    return (GEO.p = geo);
  }
  /* ---------- 金属剪影小兔 ---------- */
  function puppet(big, name) {
    const M = mats(), g = new THREE.Group(), card = new THREE.Group(); g.add(card);
    const plate = new THREE.Mesh(puppetGeo(), big ? M.copper : M.brass); plate.castShadow = true; plate.receiveShadow = true; card.add(plate);
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .09, 16), M.chrome); rivet.rotation.x = Math.PI / 2; rivet.position.set(0, -.62, 0); card.add(rivet);
    // 透明亚克力立杆（透光，所以幕布上没有它的影子）
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 16), M.acrylic); g.add(stand);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(.95, .3, .95), M.ink); carriage.position.y = .31; carriage.castShadow = carriage.receiveShadow = true; g.add(carriage);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, .12, 24), M.aluDark); cap.position.y = .52; g.add(cap);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .22, 20), M.brass); knob.rotation.z = Math.PI / 2; knob.position.set(.56, .31, 0); g.add(knob);
    const pointer = new THREE.Mesh(new THREE.BoxGeometry(.04, .02, .7), M.brass); pointer.position.set(.32, .175, 0); g.add(pointer);
    const tag = label(name || '小兔', { accent: big ? '#e0a084' : '#d8b57c' }); g.add(tag);
    const dist = label('离灯 6', { size: .5, color: '#d6cfc2' }); g.add(dist);
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1.6), new THREE.MeshBasicMaterial({ visible: false })); g.add(proxy);
    let lastD = null;
    return {
      g, proxy,
      set(p) {
        g.position.set(p.x, 0, -p.d);
        card.scale.set(p.w, p.w, 1.6); card.position.y = H;
        const bottom = H - .85 * p.w; stand.scale.y = Math.max(.1, bottom - .55); stand.position.y = (bottom - .55) / 2 + .55;
        tag.position.set(0, H + .9 * p.w + .45, 0);
        if (lastD !== p.d) { lastD = p.d; relabel(dist, '离灯 ' + K.fmt(p.d), { size: .5, color: '#d6cfc2' }); }
        dist.position.set(-p.w / 2 - 1.1, .5, 0);
        proxy.scale.set(Math.max(1.8, p.w + .6), p.w * 1.9 + 1, 1); proxy.position.set(0, H - p.w * .05, 0);
      }
    };
  }
  /* ---------- 选中光环 ---------- */
  function ring() {
    const g = new THREE.Group();
    const line = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.08, 96), new THREE.MeshBasicMaterial({ color: 0x6fe3d3, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    const soft = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    [line, soft].forEach(m => { m.rotation.x = -Math.PI / 2; g.add(m); }); g.position.y = .2;
    g.material = soft.material;                // 舞台用它做呼吸动画
    return g;
  }
  return { H, PHONE, theatre, propRail, lamp, puppet, label, relabel, ring, glowTex, envScene, mats };
})();
