/* ==========================================================
   3D 舞台组件
   - 灯、纸偶的位置严格来自场景数据；幕布贴图由 SCREENART 按光影模型计算。
   - 拖动：按住灯左右拖；按住纸偶前后（或左右）拖；灯头上方的 ↕ 拖高低。松手吸附到半格。
   - 点按替代：外部调用 nudge(id, axis, dir)；键盘：画面获得焦点后方向键移动选中物体，空格切换选中。
   - 视角：audience 观众席 / side 侧面看光路 / top 俯视 / screen 看幕布；空白处拖动可旋转，双指或滚轮缩放。
   ========================================================== */
"use strict";
const STAGE3D = (function () {
  const H = ART3D.H, D = 12;
  const VIEWS = {
    audience: { pos: [12, 12.5, 16], tgt: [0, 5.8, -6.4] },
    side: { pos: [22, 13, -4.5], tgt: [0, 5.6, -6] },
    top: { pos: [0, 31, -5.6], tgt: [0, 0, -6] },
    screen: { pos: [0, 6.8, 20], tgt: [0, 6.8, -12] }
  };
  let renderer = null, glFail = false, envTex = null;
  function getRenderer() {
    if (renderer || glFail) return renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ART3D.PHONE ? 1.75 : 2));
      renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    } catch (e) { glFail = true; renderer = null; }
    return renderer;
  }

  function Stage(cfg) {
    const S = { scene: K.clone(cfg.scene), edit: cfg.edit || {}, names: cfg.names || {}, explain: !!cfg.explain, frozen: null, peek: false, target: cfg.target || null, vmark: !!cfg.vmark, selected: cfg.selected || null, view: cfg.view || 'audience' };
    const root = K.el('div', { class: 'stage3d', tabindex: '0', role: 'application', 'aria-label': cfg.label || '3D 光影舞台。方向键移动选中的物体，空格切换选中的物体。' });
    const R = getRenderer();
    if (!R) { root.appendChild(K.el('div', { class: 'nogl', text: '这个浏览器打不开 3D 画面。请换用新版 Chrome、Edge、Safari 或 QQ 浏览器打开。' })); return dummy(root); }
    const canvas = R.domElement; canvas.classList.add('gl'); root.appendChild(canvas);
    const hud = K.el('div', { class: 'hud3d' }); root.appendChild(hud);
    const scene3 = new THREE.Scene(); scene3.background = new THREE.Color(0x090a0e); scene3.fog = new THREE.FogExp2(0x090a0e, .011);
    if (!envTex) { const pm = new THREE.PMREMGenerator(R); envTex = pm.fromScene(ART3D.envScene(), .04).texture; pm.dispose(); }
    scene3.environment = envTex;
    const cam = new THREE.PerspectiveCamera(42, 1, .1, 200);
    scene3.add(new THREE.HemisphereLight(0x8e9ac0, 0x14110d, .28));
    const rim = new THREE.DirectionalLight(0xa9bcff, .35); rim.position.set(-14, 18, -20); scene3.add(rim);
    ART3D.theatre(scene3);
    // 幕布：模型计算的贴图
    const texCv = document.createElement('canvas'); const TW = ART3D.PHONE ? 1280 : 1700; const texture = new THREE.CanvasTexture(texCv); texture.encoding = THREE.sRGBEncoding; texture.anisotropy = R.capabilities.getMaxAnisotropy();
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(29, 13), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, fog: false }));
    screenMesh.position.set(0, H, -12); scene3.add(screenMesh);
    const dyn = new THREE.Group(); scene3.add(dyn);        // 光锥、影子柱
    const rails = new THREE.Group(); scene3.add(rails);
    const lamps = {}, props = {};
    const sel = ART3D.ring(); scene3.add(sel);

    function ensureObjects(sc) {
      sc.lamps.forEach(l => { if (!lamps[l.id]) { lamps[l.id] = ART3D.lamp(S.names[l.id]); lamps[l.id].proxy.userData.id = l.id; lamps[l.id].hProxy.userData = { id: l.id, height: true }; scene3.add(lamps[l.id].g); } });
      Object.keys(lamps).forEach(id => { if (!sc.lamps.find(l => l.id === id)) { scene3.remove(lamps[id].g); delete lamps[id]; } });
      sc.props.forEach(p => { const key = p.id + (p.w > 2.5 ? 'B' : 'S'); if (!props[p.id] || props[p.id].key !== key) { if (props[p.id]) scene3.remove(props[p.id].o.g); const o = ART3D.puppet(p.w > 2.5, p.id === 'P' && p.w > 2.5 && S.names.Pb ? S.names.Pb : S.names[p.id]); o.proxy.userData.id = p.id; scene3.add(o.g); props[p.id] = { o, key }; } });
      Object.keys(props).forEach(id => { if (!sc.props.find(p => p.id === id)) { scene3.remove(props[id].o.g); delete props[id]; } });
    }
    function buildRails() {
      while (rails.children.length) rails.remove(rails.children[0]);
      S.scene.props.forEach(p => { const e = S.edit[p.id]; const r = e && e.d ? e.d : [p.d, p.d]; if (e && e.d) rails.add(ART3D.propRail(p.x, r)); });
    }
    /* 光锥与影子柱 */
    /* 体积光：光锥每个面按“离灯越远越淡、斜着看更浓、棱边柔化”着色，叠加混合 */
    const beamMat = apex => new THREE.ShaderMaterial({
      uniforms: { apex: { value: apex }, color: { value: new THREE.Color(0xffd3a0) }, k: { value: .2 } },
      vertexShader: 'attribute float edge;varying float vE;varying vec3 vW;varying vec3 vN;void main(){vE=edge;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform vec3 apex;uniform vec3 color;uniform float k;varying float vE;varying vec3 vW;varying vec3 vN;void main(){float t=clamp(distance(vW,apex)/17.,0.,1.);vec3 v=normalize(cameraPosition-vW);float gz=1.-abs(dot(normalize(vN),v));float e=min(vE,1.-vE);float a=k*pow(1.-t,1.7)*(.3+.7*gz)*smoothstep(0.,.22,e);gl_FragColor=vec4(color*a,1.);}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false
    });
    /* 光里的浮尘：落在影子里的尘埃不亮——直接看得见“影子是一段没有光的空间” */
    const DUST_N = ART3D.PHONE ? 420 : 700, DUST = [];
    { let sd = 99; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < DUST_N; i++) DUST.push([Math.cbrt(.02 + .98 * r()), r() * 2 - 1, r() * 2 - 1, r()]); }
    const dustMat = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, size: { value: 60 }, color: { value: new THREE.Color(0xffe2bf) } },
      vertexShader: 'uniform float time;uniform float size;attribute float seed;attribute float lit;varying float vA;void main(){vec3 p=position+vec3(sin(time*.21+seed*17.)*.14,sin(time*.17+seed*11.)*.1,cos(time*.19+seed*7.)*.14);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=size*(.5+fract(seed*91.)*.9)/(-mv.z);vA=lit*(.5+.5*sin(time*(.5+fract(seed*37.))+seed*40.));}',
      fragmentShader: 'uniform vec3 color;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.25,0.,dot(c,c))*vA;gl_FragColor=vec4(color*a,1.);}',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false
    });
    function dust(sc, l) {
      const ap = new THREE.Vector3(l.x, H + (l.y || 0), -.75), pos = [], seed = [], lit = [];
      const sh = Shadow.compute(sc).shadows.filter(q => q.lampId === l.id).map(q => ({ q, p: sc.props.find(pp => pp.id === q.propId) }));
      DUST.forEach(([t, u, v, sd]) => {
        const X = u * 14.3, Y = H + v * 6.3, depth = t * 11.25;
        const x = ap.x + t * (X - ap.x), y = ap.y + t * (Y - ap.y), z = ap.z + t * (-11.9 - ap.z);
        let L = (.75 - t * .35) * (1 - Math.pow(t, 6));
        sh.forEach(({ q, p }) => { if (-z > p.d && SCREENART.inside((X - q.center) / q.scale, -((Y - H) - q.cy) / q.scale)) L = 0; });
        pos.push(x, y, z); seed.push(sd); lit.push(L);
      });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1)); geo.setAttribute('lit', new THREE.Float32BufferAttribute(lit, 1));
      const pts = new THREE.Points(geo, dustMat); pts.frustumCulled = false; return pts;
    }
    const colMat = new THREE.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide });
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, toneMapped: false });
    function tube(a, b, r) { const v = new THREE.Vector3().subVectors(b, a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 8, 1, true), rayMat); m.position.copy(a).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return m; }
    function buildDyn(sc) {
      while (dyn.children.length) { const c = dyn.children.pop(); if (c.geometry) c.geometry.dispose(); }
      const act = Shadow.activeLamps(sc);
      act.forEach(l => {
        const a = new THREE.Vector3(l.x, H + (l.y || 0), -.75);
        const cs = [[-14.5, H - 6.5], [14.5, H - 6.5], [14.5, H + 6.5], [-14.5, H + 6.5]].map(([x, y]) => new THREE.Vector3(x, y, -11.98));
        const pos = [], edge = [];
        for (let i = 0; i < 4; i++) { const b = cs[i], c = cs[(i + 1) % 4]; pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); edge.push(.5, 0, 1); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 1)); geo.computeVertexNormals();
        const bm = new THREE.Mesh(geo, beamMat(a)); bm.renderOrder = 5; dyn.add(bm);
        dyn.add(dust(sc, l));
      });
      if (!S.explain) return;
      const out = SCREENART.outline();
      Shadow.compute(sc).shadows.forEach(sh => {
        const l = sc.lamps.find(q => q.id === sh.lampId), p = sc.props.find(q => q.id === sh.propId);
        const n = out.length, pos = [];
        const P = i => new THREE.Vector3(p.x + out[i][0] * p.w, H + out[i][1] * p.w, -p.d - .05);
        const Q = i => new THREE.Vector3(sh.center + out[i][0] * sh.scale, H + sh.cy + out[i][1] * sh.scale, -11.97);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = P(i), b = P(j), c = Q(j), d = Q(i); pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dyn.add(new THREE.Mesh(geo, colMat));
        // 擦过左右边缘的两条光线：灯 → 道具边 → 幕布上的影子边
        const lampP = new THREE.Vector3(l.x, H + (l.y || 0), -.6);
        [[p.x - p.w / 2, sh.left], [p.x + p.w / 2, sh.right]].forEach(([ex, sx]) => {
          const e = new THREE.Vector3(ex, H, -p.d), s2 = new THREE.Vector3(sx, H + sh.cy, -11.96);
          dyn.add(tube(lampP, e, .03)); dyn.add(tube(e, s2, .02));
          const dot = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 10), rayMat); dot.position.copy(e); dyn.add(dot);
        });
      });
    }
    function sync() {
      const sc = S.peek && S.frozen ? S.frozen : S.scene;
      ensureObjects(sc);
      sc.lamps.forEach(l => lamps[l.id].set(l, { height: !!(S.edit[l.id] && S.edit[l.id].y) && !S.peek }));
      sc.props.forEach(p => props[p.id].o.set(p));
      buildDyn(sc);
      const res = SCREENART.draw(texCv, sc, { w: TW, h: Math.round(TW * 13 / 29), measure: true, explain: S.explain, names: S.names, target: S.target, frozen: S.peek ? null : S.frozen, vmark: S.vmark });
      texture.needsUpdate = true;
      // 选中光环
      const id = S.selected, l = sc.lamps.find(q => q.id === id), p = sc.props.find(q => q.id === id);
      sel.visible = !!(l || p) && !!S.edit[id] && !S.peek;
      if (l) sel.position.set(l.x, .16, 0); if (p) sel.position.set(p.x, .16, -p.d);
      root.classList.toggle('peek', !!S.peek);
      showObjects(S.view !== 'screen');
      dirty = true; return res;
    }
    function showObjects(b) { [dyn, rails].forEach(o => o.visible = b); Object.values(lamps).forEach(o => o.g.visible = b); Object.values(props).forEach(o => o.o.g.visible = b); if (!b) sel.visible = false; hud.textContent = b ? (S.peek ? '正在看：刚才' : '') : '正面看幕布（灯和道具暂时隐藏）'; dirty = true; }
    /* ---- 相机 ---- */
    const camS = { pos: new THREE.Vector3(...VIEWS[S.view].pos), tgt: new THREE.Vector3(...VIEWS[S.view].tgt), orbit: { th: 0, ph: 0, zoom: 1 } };
    const camGoal = { pos: camS.pos.clone(), tgt: camS.tgt.clone() };
    function setView(v) { S.view = v; showObjects(v !== 'screen'); camGoal.pos.set(...VIEWS[v].pos); camGoal.tgt.set(...VIEWS[v].tgt); camS.orbit = { th: 0, ph: 0, zoom: 1 }; dirty = true; }
    function placeCamera(dt) {
      const k = K.reduced() ? 1 : 1 - Math.pow(.002, dt);
      camS.pos.lerp(camGoal.pos, k); camS.tgt.lerp(camGoal.tgt, k);
      const off = new THREE.Vector3().subVectors(camS.pos, camS.tgt);
      const sph = new THREE.Spherical().setFromVector3(off);
      sph.theta += camS.orbit.th; sph.phi = K.clamp(sph.phi + camS.orbit.ph, .08, 1.52);
      const aspect = cam.aspect; const fit = aspect < 1.15 ? Math.min(1.7, 1.0 / aspect) : aspect > 1.7 ? Math.max(.7, 1.7 / aspect) : 1;
      if (S.view === 'screen') { const t = Math.tan(cam.fov * Math.PI / 360); sph.radius = Math.max(7.2 / t, 15.2 / (t * aspect)) * camS.orbit.zoom; } else sph.radius *= camS.orbit.zoom * fit;
      const lift = S.view === 'audience' && aspect < 1 ? (1 - aspect) * 5 : 0;      // 竖屏：镜头抬高一点，少拍空地面
      const tg = camS.tgt.clone(); tg.y += lift;
      cam.position.copy(tg).add(new THREE.Vector3().setFromSpherical(sph));
      cam.lookAt(tg);
    }
    /* ---- 渲染循环 ---- */
    let dirty = true, raf = 0, last = performance.now(), alive = true;
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (root.offsetParent === null) return;
      const moving = camS.pos.distanceTo(camGoal.pos) > .01 || camS.tgt.distanceTo(camGoal.tgt) > .01;
      if (!dirty && !moving && !drag && K.reduced()) return;
      placeCamera(dt);
      const pulse = .85 + .15 * Math.sin(t / 380);
      Object.entries(lamps).forEach(([id, o]) => { const p = o.g.position, hy = o.g.children.length; const dz = cam.position.z - p.z, dx = cam.position.x - p.x; const facing = Math.max(0, -dz / Math.hypot(dx, dz, cam.position.y - H)); o.setGlow(K.reduced() ? 1 : pulse, facing); });
      sel.material.opacity = K.reduced() ? .85 : .55 + .35 * Math.sin(t / 260);
      dustMat.uniforms.time.value = K.reduced() ? 0 : t / 1000; dustMat.uniforms.size.value = 22 * R.getPixelRatio() * (canvas.clientHeight / 700 + .5);
      if (canvas.parentElement !== root) root.insertBefore(canvas, root.firstChild);
      R.render(scene3, cam); dirty = false;
    }
    function fit() {
      const host = root.parentElement; if (!host) return;
      const cs = getComputedStyle(host);
      const aw = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let ah = host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      [...host.children].forEach(ch => { if (ch !== root && getComputedStyle(ch).position !== 'absolute') ah -= ch.offsetHeight + (parseFloat(cs.rowGap) || 0); });
      const w = Math.max(200, aw), h = Math.max(180, Math.min(ah, w * 1.25));
      root.style.width = w + 'px'; root.style.height = h + 'px';
      R.setSize(w, h, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
    }
    const ro = new ResizeObserver(fit);
    setTimeout(() => { if (root.parentElement) ro.observe(root.parentElement); fit(); }, 0);

    /* ---- 拾取与拖动 ---- */
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function cast(ev) {
      const r = canvas.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ndc, cam);
    }
    function pick() {
      if (S.view === 'screen') return null;
      const list = [];
      Object.values(lamps).forEach(o => { list.push(o.proxy); if (o.handle.visible) list.push(o.hProxy); });
      Object.values(props).forEach(o => list.push(o.o.proxy));
      const hits = ray.intersectObjects(list, false).filter(h => S.edit[h.object.userData.id]);
      if (!hits.length) return null;
      const hh = hits.find(h => h.object.userData.height); return (hh || hits[0]).object.userData;
    }
    const find = id => S.scene.lamps.find(l => l.id === id) || S.scene.props.find(p => p.id === id);
    const isLamp = id => !!S.scene.lamps.find(l => l.id === id);
    let drag = null, pinch = null; const ptrs = new Map();
    canvas.addEventListener('pointerdown', ev => {
      ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: camS.orbit.zoom }; drag = null; return; }
      cast(ev); const hit = S.peek ? null : pick();
      canvas.setPointerCapture(ev.pointerId); ev.preventDefault(); root.focus({ preventScroll: true });
      if (hit) {
        const o = find(hit.id); select(hit.id);
        drag = { id: hit.id, height: !!hit.height, before: K.clone(S.scene), moved: false, pid: ev.pointerId };
        const n = hit.height ? new THREE.Vector3(cam.position.x - o.x, 0, cam.position.z - 0).normalize() : new THREE.Vector3(0, 1, 0);
        drag.plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, new THREE.Vector3(o.x, isLamp(hit.id) ? H + (o.y || 0) : H, isLamp(hit.id) ? 0 : -o.d));
        const p = new THREE.Vector3(); if (ray.ray.intersectPlane(drag.plane, p)) drag.off = { x: o.x - p.x, z: (isLamp(hit.id) ? 0 : -o.d) - p.z, y: (o.y || 0) - (p.y - H) }; else drag.off = { x: 0, z: 0, y: 0 };
      } else drag = { orbit: true, x: ev.clientX, y: ev.clientY, pid: ev.pointerId };
    });
    canvas.addEventListener('pointermove', ev => {
      if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); camS.orbit.zoom = K.clamp(pinch.z * pinch.d / d, .5, 1.8); dirty = true; return; }
      if (!drag || ev.pointerId !== drag.pid) return;
      if (drag.orbit) { camS.orbit.th -= (ev.clientX - drag.x) * .006; camS.orbit.ph -= (ev.clientY - drag.y) * .005; camS.orbit.th = K.clamp(camS.orbit.th, -1.3, 1.3); drag.x = ev.clientX; drag.y = ev.clientY; dirty = true; return; }
      cast(ev); const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(drag.plane, p)) return;
      const o = find(drag.id), e = S.edit[drag.id] || {};
      if (drag.height && e.y) { const ny = K.clamp(p.y - H + drag.off.y, e.y[0], e.y[1]); if (Math.abs(ny - (o.y || 0)) > 1e-6) { o.y = ny; drag.moved = true; } }
      else {
        if (e.x) { const nx = K.clamp(p.x + drag.off.x, e.x[0], e.x[1]); if (Math.abs(nx - o.x) > 1e-6) { o.x = nx; drag.moved = true; } }
        if (e.d && !isLamp(drag.id)) { const nd = K.clamp(-(p.z + drag.off.z), e.d[0], e.d[1]); if (Math.abs(nd - o.d) > 1e-6) { o.d = nd; drag.moved = true; } }
      }
      if (drag.moved) { sync(); cfg.onChange && cfg.onChange(S.scene, false, { id: drag.id }); }
    });
    const up = ev => {
      ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null;
      if (!drag || ev.pointerId !== drag.pid) return;
      const d0 = drag; drag = null; if (d0.orbit) return;
      const o = find(d0.id), e = S.edit[d0.id] || {}, st = e.step || .5;
      if (e.x) o.x = K.clamp(K.snap(o.x, st), e.x[0], e.x[1]);
      if (e.d && !isLamp(d0.id)) o.d = K.clamp(K.snap(o.d, st), e.d[0], e.d[1]);
      if (e.y) o.y = K.clamp(K.snap(o.y || 0, st), e.y[0], e.y[1]);
      sync();
      if (d0.moved) { K.Sound.play('snap'); cfg.onChange && cfg.onChange(S.scene, true, { id: d0.id, before: d0.before }); }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', ev => { ev.preventDefault(); camS.orbit.zoom = K.clamp(camS.orbit.zoom * (1 + ev.deltaY * .001), .5, 1.8); dirty = true; }, { passive: false });
    root.addEventListener('keydown', ev => {
      const ids = Object.keys(S.edit); if (!ids.length) return;
      if (ev.key === ' ') { ev.preventDefault(); const i = ids.indexOf(S.selected); select(ids[(i + 1) % ids.length]); K.announce('选中了' + (S.names[S.selected] || S.selected)); return; }
      const id = S.selected && S.edit[S.selected] ? S.selected : ids[0]; const e = S.edit[id];
      const map = isLamp(id) ? { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] } : { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['d', 1], ArrowDown: ['d', -1] };
      const m = map[ev.key]; if (!m || !e[m[0]]) return; ev.preventDefault(); nudge(id, m[0], m[1]);
    });
    function select(id) { if (S.selected === id) return; S.selected = id; sync(); cfg.onSelect && cfg.onSelect(id); }
    function nudge(id, axis, dir) {
      const o = find(id), e = S.edit[id] || {}; if (!o || !e[axis]) { K.Sound.play('err'); return false; }
      const before = K.clone(S.scene), st = e.step || .5, key = axis === 'x' ? 'x' : axis === 'd' ? 'd' : 'y';
      const cur = o[key] || 0, nv = K.clamp(K.snap(cur + dir * st, st), e[axis][0], e[axis][1]);
      if (Math.abs(nv - cur) < 1e-9) { K.Sound.play('err'); K.announce('到头了'); return false; }
      o[key] = nv; K.Sound.play('tick'); sync(); cfg.onChange && cfg.onChange(S.scene, true, { id, before }); return true;
    }
    /* 测试和截图用：把物体中心投影成屏幕坐标 */
    function project(id, part) {
      const o = find(id); if (!o) return null; const r = canvas.getBoundingClientRect();
      const v = isLamp(id) ? new THREE.Vector3(o.x, part === 'handle' ? H + (o.y || 0) + 1.25 : H + (o.y || 0) - .2, 0) : new THREE.Vector3(o.x, H, -o.d);
      placeCamera(1); v.project(cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }
    buildRails(); sync(); raf = requestAnimationFrame(frame);
    const api = {
      el: root, get scene() { return S.scene; }, get selected() { return S.selected; },
      setScene(sc, silent) { S.scene = K.clone(sc); sync(); if (!silent && cfg.onChange) cfg.onChange(S.scene, true, {}); },
      setExplain(b) { S.explain = b; sync(); }, setFrozen(sc) { S.frozen = sc ? K.clone(sc) : null; sync(); }, setPeek(b) { S.peek = b; sync(); },
      setTarget(t) { S.target = t; sync(); }, setEdit(e) { S.edit = e; buildRails(); sync(); }, setView, get view() { return S.view; },
      select, nudge, project, result() { return Shadow.compute(S.scene); },
      destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); scene3.traverse(o => { if (o.geometry) o.geometry.dispose(); }); texture.dispose(); }
    };
    window.__STAGE = api;
    return api;
  }
  function dummy(root) { const noop = () => { }; return { el: root, scene: null, setScene: noop, setExplain: noop, setFrozen: noop, setPeek: noop, setTarget: noop, setEdit: noop, setView: noop, select: noop, nudge: () => false, project: () => null, result: () => null, destroy: noop }; }
  return { Stage, VIEWS };
})();
