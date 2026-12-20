/* ==========================================================
   电路 3D 美术层（可整体替换）：实验板、电池盒、闸刀开关、灯座灯泡、连接片、材料缺口、接线柱、导线。
   与光影两款共用展厅环境和材质（ART3D）。位置只由电路数据决定。
   板面坐标：数据里的 x∈[0,100]、y∈[0,66] → 世界 X=(x−50)·0.2，Z=(y−33)·0.2；板面高度 y=0。
   ========================================================== */
"use strict";
const CART3D = (function () {
  const M = () => ART3D.mats();
  const toWorld = (x, y) => new THREE.Vector3((x - 50) * .2, 0, (y - 33) * .2);
  /* 各器件端子相对位置（未旋转时） */
  const TERMS = {
    battery: { '+': [0, .62, -1.75], '-': [0, .62, 1.75] },
    switch: { a: [-1.15, .5, 0], b: [1.15, .5, 0] },
    lamp: { a: [-.95, .42, .35], b: [.95, .42, .35] },
    link: { a: [-1.15, .42, 0], b: [1.15, .42, 0] },
    slot: { a: [-1.35, .42, 0], b: [1.35, .42, 0] },
    post: { p: [0, .55, 0] }
  };
  const TERM_NAMES = { '+': '正极', '-': '负极', a: '左端', b: '右端', p: '接线柱' };
  const cache = {};
  function ctex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }
  /* 实验板：深石墨色阳极氧化面板 + 点阵孔 + 黄铜角螺丝 */
  function boardTex() {
    return cache.board || (cache.board = ctex(1024, 700, (g, w, h) => {
      g.fillStyle = '#1b1d22'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; g.fillRect(Math.random() * w, Math.random() * h, 60 + Math.random() * 200, 1); }
      for (let x = 32; x < w; x += 32) for (let y = 30; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.025)'; g.beginPath(); g.arc(x + .8, y + .8, 3.6, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(239,178,96,.35)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
    }));
  }
  function board(root) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(23, .35, 15.6), [M().ink, M().ink, new THREE.MeshStandardMaterial({ map: boardTex(), roughness: .55, metalness: .3 }), M().ink, M().ink, M().ink]);
    top.position.y = -.175; top.receiveShadow = true; g.add(top);
    top.material[2].envMapIntensity = .5;
    const edge = new THREE.Mesh(new THREE.BoxGeometry(23.3, .12, 15.9), M().aluDark); edge.position.y = -.38; g.add(edge);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .06, 20), M().brass); s.position.set(sx * 11, .02, sz * 7.4); g.add(s); });
    root.add(g); return g;
  }
  /* 暗盒：盖住整块板的哑光黑盒，只露出开关和灯 */
  function darkbox(root) {
    const g = new THREE.Group();
    const felt = cache.felt || (cache.felt = ctex(512, 512, (q, w, h) => { q.fillStyle = '#16171c'; q.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const v = Math.random(); q.fillStyle = v > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.18)'; q.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } }));
    felt.wrapS = felt.wrapT = THREE.RepeatWrapping; felt.repeat.set(4, 3);
    const box = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.1, 15), new THREE.MeshStandardMaterial({ map: felt, color: 0xffffff, roughness: .95, metalness: 0, envMapIntensity: .15 }));
    box.position.y = .55; box.castShadow = true; g.add(box);
    [[0, -7.55, 22.6, .1], [0, 7.55, 22.6, .1], [-11.25, 0, .1, 15.2], [11.25, 0, .1, 15.2]].forEach(([x, z, w, d]) => { const lip = new THREE.Mesh(new THREE.BoxGeometry(w, .06, d), M().brass); lip.position.set(x, 1.12, z); g.add(lip); });   // 盒盖四边的黄铜包边
    const tag = ART3D.label('暗盒 · 看不见里面的线', { size: .7, color: '#cdbf9f' }); tag.position.set(0, 1.7, 6.6); g.add(tag);
    root.add(g); return g;
  }
  /* 接线柱（黄铜螺帽） */
  function postMesh() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .16, 24), M().ink2); base.position.y = .08; g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .32, 20), M().brass); body.position.y = .3; g.add(body);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .12, 6), M().brass); nut.position.y = .4; g.add(nut);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M().brass); cap.position.y = .46; g.add(cap);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  function plate(w, d, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .18, d), mat || M().ink); m.position.y = .09; m.castShadow = m.receiveShadow = true; return m; }
  function sticker(text, color) { return ART3D.label(text, { size: .42, color: color || '#ffcf8a', depthTest: true }); }

  /* ---------- 器件 ---------- */
  function battery(d) {
    const g = new THREE.Group();
    g.add(plate(1.9, 4.1, M().ink));
    const holder = new THREE.Mesh(new THREE.BoxGeometry(1.7, .5, 3.9), new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: .6, metalness: .2 })); holder.position.y = .4; holder.castShadow = true; g.add(holder);
    const cellM = new THREE.MeshPhysicalMaterial({ color: 0x2c4c7a, roughness: .35, metalness: .4, clearcoat: .6 }), bandM = new THREE.MeshStandardMaterial({ color: 0xd8b25a, roughness: .35, metalness: .9 });
    [-.42, .42].forEach(x => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, 3.1, 32), cellM); c.rotation.x = Math.PI / 2; c.position.set(x, .78, 0); c.castShadow = true; g.add(c);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(.345, .345, .5, 32), bandM); band.rotation.x = Math.PI / 2; band.position.set(x, .78, -1.2); g.add(band);
      const nub = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .14, 16), M().chrome); nub.rotation.x = Math.PI / 2; nub.position.set(x, .78, -1.62); g.add(nub);
    });
    const plus = sticker('+ 正极', '#ff9d8a'); plus.position.set(.95, 1.25, -1.75); g.add(plus);
    const minus = sticker('− 负极', '#9fc8ff'); minus.position.set(.95, 1.25, 1.75); g.add(minus);
    if (d.part === 'spare') { const t = sticker('备用', '#8ee6da'); t.position.set(0, 1.5, 0); g.add(t); }
    return { g, set() { } };
  }
  function knife(d) {
    const g = new THREE.Group();
    g.add(plate(3, 1.3, new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: .45, metalness: .15 })));
    const clip = new THREE.Group(); clip.position.set(1.15, .18, 0); g.add(clip);
    [-.09, .09].forEach(z => { const j = new THREE.Mesh(new THREE.BoxGeometry(.32, .5, .04), M().brass); j.position.set(0, .25, z); j.castShadow = true; clip.add(j); });
    const hinge = new THREE.Group(); hinge.position.set(-1.15, .5, 0); g.add(hinge);
    [-.1, .1].forEach(z => { const j = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, .04), M().brass); j.position.set(0, -.07, z); hinge.add(j); });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .34, 12), M().chrome); pin.rotation.x = Math.PI / 2; hinge.add(pin);
    const blade = new THREE.Group(); hinge.add(blade);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(2.45, .08, .13), M().chrome); bl.position.x = 1.2; bl.castShadow = true; blade.add(bl);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.12, .1, .62, 20), new THREE.MeshPhysicalMaterial({ color: 0x111215, roughness: .25, clearcoat: 1 })); handle.position.set(2.55, .22, 0); handle.rotation.z = -.35; blade.add(handle);
    let ang = 0, goal = 0;
    return {
      g, blade,
      set(dv) { goal = dv.closed ? 0 : .95; if (Math.abs(ang - goal) > 1 || K.reduced()) { ang = goal; blade.rotation.z = ang; } },
      tick(dt) { if (Math.abs(ang - goal) < 1e-3) return false; ang += (goal - ang) * Math.min(1, dt * 14); if (Math.abs(ang - goal) < 1e-3) ang = goal; blade.rotation.z = ang; return true; },
      init() { blade.rotation.z = ang; }
    };
  }
  function lamp(d) {
    const g = new THREE.Group();
    g.add(plate(2.4, 1.5, new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: .45, metalness: .15 })));
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.55, .62, .38, 40), new THREE.MeshPhysicalMaterial({ color: 0xeee8dc, roughness: .3, clearcoat: .5 })); base.position.y = .37; base.castShadow = true; g.add(base);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .34, 32), M().alu); sock.position.y = .72; g.add(sock);
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.305, .02, 6, 32), M().chrome); r.rotation.x = Math.PI / 2; r.position.y = .6 + i * .07; g.add(r); }
    const bulb = new THREE.Group(); bulb.position.y = .9; g.add(bulb);
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: 0, transparent: true, opacity: .26, clearcoat: 1, depthWrite: false, emissive: 0xffb060, emissiveIntensity: 0 });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(.55, 40, 28), glassM); glass.position.y = .55; glass.scale.set(1, 1.08, 1); bulb.add(glass);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.24, .3, .3, 28, 1, true), glassM); neck.position.y = .12; bulb.add(neck);
    const filM = new THREE.MeshBasicMaterial({ color: 0x5a4a3a, toneMapped: false });
    const fil = new THREE.Mesh(new THREE.TorusGeometry(.14, .018, 8, 28, Math.PI), filM); fil.position.y = .6; bulb.add(fil);
    [-.14, .14].forEach(x => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .5, 6), M().chrome); s.position.set(x, .35, 0); bulb.add(s); });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ART3D.glowTex(), color: 0xffcf8f, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); halo.scale.set(3.6, 3.6, 1); halo.position.y = .6; bulb.add(halo);
    const light = new THREE.PointLight(0xffc887, 0, 9, 1.6); light.position.y = .6; bulb.add(light);
    const spare = sticker('备用', '#8ee6da'); spare.position.set(0, 2.25, 0); g.add(spare);
    let lit = false, k = 0;
    return {
      g, bulb,
      set(dv, st) { lit = !!(st && st.lit); bulb.visible = !dv.removed; spare.visible = dv.part === 'spare'; if (K.reduced()) k = lit ? 1 : 0; },
      tick(dt, t) {
        const goal = lit ? 1 : 0; const prev = k; k += (goal - k) * Math.min(1, dt * 10); if (Math.abs(k - goal) < .002) k = goal;
        const f = k * (K.reduced() ? 1 : .96 + .04 * Math.sin(t * 9.3));
        filM.color.setRGB(.35 + 2.6 * f, .29 + 1.9 * f, .22 + .9 * f); glassM.emissiveIntensity = .9 * f; halo.material.opacity = f; halo.visible = f > .01; light.intensity = 1.6 * f;
        return Math.abs(prev - k) > 1e-4 || (lit && !K.reduced());
      }
    };
  }
  function link(d) {
    const g = new THREE.Group();
    g.add(plate(3, 1, M().ink2));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.4, .06, .42), M().brass); strip.position.y = .5; strip.castShadow = true; g.add(strip);
    const spare = sticker('备用', '#8ee6da'); spare.position.set(0, 1.2, 0); g.add(spare);
    return { g, set(dv) { spare.visible = dv.part === 'spare'; } };
  }
  const MAT3D = {
    metal: () => new THREE.Mesh(new THREE.BoxGeometry(2.1, .06, .5), M().chrome),
    copper: () => new THREE.Mesh(new THREE.BoxGeometry(2.1, .05, .5), M().copper),
    foil: () => { const geo = new THREE.PlaneGeometry(2.1, .55, 24, 6); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(i * 1.7) + Math.cos(i * 2.3)) * .02); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: .25, metalness: 1, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; return m; },
    plastic: () => new THREE.Mesh(new THREE.BoxGeometry(2.1, .08, .5), new THREE.MeshPhysicalMaterial({ color: 0x5fb3ff, roughness: .15, transparent: true, opacity: .7, clearcoat: 1 })),
    rubber: () => new THREE.Mesh(new THREE.BoxGeometry(2.1, .12, .5), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: .95 }))
  };
  function slot(d) {
    const g = new THREE.Group();
    g.add(plate(3.4, 1.2, M().ink2));
    [-1.05, 1.05].forEach(x => { const c = new THREE.Mesh(new THREE.BoxGeometry(.3, .26, .6), M().brass); c.position.set(x, .3, 0); g.add(c); });
    const gap = sticker('缺口', '#cdbf9f'); gap.position.set(0, .95, .75); g.add(gap);
    let cur = null, mesh = null;
    return { g, set(dv) { if (cur === dv.material) return; cur = dv.material; if (mesh) g.remove(mesh); mesh = null; if (cur && MAT3D[cur]) { mesh = MAT3D[cur](); mesh.position.y = .46; mesh.castShadow = true; g.add(mesh); } gap.visible = !cur; } };
  }
  function post(d) { const g = new THREE.Group(); return { g, set() { } }; }
  const MAKE = { battery, switch: knife, lamp, link, slot, post };
  function device(d, name) {
    const o = MAKE[d.type](d);
    // 每个端子一个接线柱
    o.terms = {};
    Object.entries(TERMS[d.type]).forEach(([t, p]) => {
      const pm = postMesh(); pm.userData.post = true; pm.position.set(p[0], 0, p[2]); pm.scale.setScalar(d.type === 'post' ? 1.25 : 1); o.g.add(pm);
      const prox = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); prox.position.set(p[0], p[1], p[2]); prox.userData = { term: d.id + '.' + t }; o.g.add(prox); o.terms[t] = prox;
    });
    if (name) { const tag = ART3D.label(name, { accent: d.type === 'lamp' ? '#ffcf8a' : d.type === 'switch' ? '#8ee6da' : d.type === 'battery' ? '#ff9d8a' : '#cdbf9f', size: .55 }); tag.position.set(0, d.type === 'lamp' ? 2.0 : d.type === 'battery' ? 1.9 : 1.15, d.type === 'battery' ? 0 : -.85); o.g.add(tag); o.tag = tag; }
    const pos = toWorld(d.x, d.y); o.g.position.copy(pos); o.g.rotation.y = -(d.rot || 0) * Math.PI / 180;
    return o;
  }
  /* 导线：两端竖直出线、中间拱起的护套线 */
  const WIRE_COLORS = [0xd0473f, 0x1c1d21, 0x3d78d8, 0xe0b23a, 0x3aa776, 0xe8e6e0, 0x8b5cd6];
  function wireCurve(a, b) {
    const dist = a.distanceTo(b), h = .45 + Math.min(1.6, dist * .12);
    const pts = [a.clone(), a.clone().add(new THREE.Vector3(0, h * .7, 0)), a.clone().lerp(b, .5).add(new THREE.Vector3(0, h, 0)), b.clone().add(new THREE.Vector3(0, h * .7, 0)), b.clone()];
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  }
  function wireMesh(curve, colorIdx) {
    const geo = new THREE.TubeGeometry(curve, 48, .075, 10, false);
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: WIRE_COLORS[colorIdx % WIRE_COLORS.length], roughness: .38, metalness: 0, clearcoat: .6, clearcoatRoughness: .3 }));
    m.castShadow = true; return m;
  }
  function flowTex() {
    return cache.flow || (cache.flow = (() => { const t = ctex(128, 8, (g, w, h) => { const r = g.createLinearGradient(0, 0, w, 0); r.addColorStop(0, 'rgba(255,214,150,0)'); r.addColorStop(.55, 'rgba(255,214,150,.15)'); r.addColorStop(.85, 'rgba(255,245,220,1)'); r.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })());
  }
  return { toWorld, TERMS, TERM_NAMES, board, darkbox, device, wireCurve, wireMesh, flowTex, WIRE_COLORS };
})();
