/* ==========================================================
   电路 3D 舞台组件
   - 状态只来自电路数据；亮灭由 Circuit.solve 计算。舞台自己不改数据，只把孩子的动作报给页面：
     onAction({type:'connect',a,b}) / {type:'toggle',id} / {type:'lamp',id} / {type:'selectWire',id} / {type:'remove',id}
   - 接线：按住一个接线柱拖到另一个接线柱；或先点一个、再点另一个（点按替代）。点导线选中，Delete 键或面板按钮拆掉。
   - 点闸刀开关拨动；空白处拖动旋转视角，双指或滚轮缩放。
   - “看原因”：沿整圈导通路径流动的光点（从正极出发、回到负极，不在灯泡处消失）。
   ========================================================== */
"use strict";
const CSTAGE = (function () {
  const VIEWS = { bench: { pos: [0, 15.5, 15], tgt: [0, 0, 1.2] }, top: { pos: [0, 27, .8], tgt: [0, 0, 0] }, low: { pos: [-15, 6.5, 11], tgt: [0, .8, 0] } };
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
    const S = { c: K.clone(cfg.circuit), names: cfg.names || {}, explain: !!cfg.explain, dark: !!cfg.darkbox, view: cfg.view || 'bench', pending: null, selWire: null, wiring: cfg.wiring !== false };
    const root = K.el('div', { class: 'stage3d', tabindex: '0', role: 'application', 'aria-label': cfg.label || '3D 电路实验板。点闸刀开关可以拨动；按住接线柱拖到另一个接线柱可以接线。' });
    const R = getRenderer();
    if (!R) { root.appendChild(K.el('div', { class: 'nogl', text: '这个浏览器打不开 3D 画面。请换用新版 Chrome、Edge、Safari 或 QQ 浏览器打开。' })); return dummy(root); }
    const canvas = R.domElement; canvas.classList.add('gl'); root.appendChild(canvas);
    const hud = K.el('div', { class: 'hud3d' }); root.appendChild(hud);
    const scene3 = new THREE.Scene(); scene3.background = new THREE.Color(0x090a0e); scene3.fog = new THREE.FogExp2(0x090a0e, .011);
    if (!envTex) { const pm = new THREE.PMREMGenerator(R); envTex = pm.fromScene(ART3D.envScene(), .04).texture; pm.dispose(); }
    scene3.environment = envTex;
    scene3.add(new THREE.HemisphereLight(0x8e9ac0, 0x14110d, .3));
    const key = new THREE.SpotLight(0xffe2c0, 1.05, 60, .58, .75, 1.1); key.position.set(5, 20, 9); key.target.position.set(0, 0, 0); scene3.add(key, key.target);
    key.castShadow = true; key.shadow.mapSize.set(ART3D.PHONE ? 1024 : 2048, ART3D.PHONE ? 1024 : 2048); key.shadow.bias = -.0012; key.shadow.normalBias = .06; key.shadow.camera.near = 5; key.shadow.camera.far = 40; key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0xa9bcff, .3); rim.position.set(-14, 12, -14); scene3.add(rim);
    ART3D.theatre(scene3, { screen: false, lampRail: false, plinthZ: 0, top: -.55 });
    CART3D.board(scene3);
    const lift = new THREE.Group(); scene3.add(lift);               // 器件层（暗盒时整体抬到盒盖上）
    if (S.dark) { CART3D.darkbox(scene3); lift.position.y = 1.12; }
    const wiresG = new THREE.Group(), flowsG = new THREE.Group(), fx = new THREE.Group(); lift.add(wiresG, flowsG, fx);
    const devs = {};
    const visibleDev = d => !S.dark || d.type === 'switch' || d.type === 'lamp';
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.42, .05, 10, 40), new THREE.MeshBasicMaterial({ color: 0x6fe3d3, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.visible = false; fx.add(ring);
    const flowTex = CART3D.flowTex().clone(); flowTex.needsUpdate = true;
    let res = null, dirty = true;
    function termPos(term) { const [id, t] = term.split('.'); const o = devs[id]; if (!o || !o.terms[t]) return null; const v = new THREE.Vector3(); o.terms[t].getWorldPosition(v); return lift.worldToLocal(v); }
    function ensureDevices() {
      S.c.devices.forEach(d => {
        const key = d.type + (d.part || '') + (d.rot || 0) + d.x + ',' + d.y;
        if (devs[d.id] && devs[d.id].key === key) return;
        if (devs[d.id]) lift.remove(devs[d.id].g);
        const o = CART3D.device(d, S.names[d.id]); o.key = key; o.g.visible = visibleDev(d);
        if (S.dark) o.g.children.forEach(ch => { if (ch.userData.post) ch.visible = false; });
        if (d.type === 'switch') { const prox = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, 1.4), new THREE.MeshBasicMaterial({ visible: false })); prox.position.y = .6; prox.userData = { dev: d.id, kind: 'switch' }; o.g.add(prox); o.proxy = prox; if (o.init) o.init(); }
        if (d.type === 'lamp') { const prox = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 2.2, 12), new THREE.MeshBasicMaterial({ visible: false })); prox.position.y = 1.2; prox.userData = { dev: d.id, kind: 'lamp' }; o.g.add(prox); o.proxy = prox; }
        devs[d.id] = o; lift.add(o.g);
      });
      Object.keys(devs).forEach(id => { if (!S.c.devices.find(d => d.id === id)) { lift.remove(devs[id].g); delete devs[id]; } });
    }
    function clearGroup(g) { while (g.children.length) { const c = g.children.pop(); if (c.geometry) c.geometry.dispose(); if (c.material && c.material !== flowMat) c.material.dispose(); } }
    const flowMat = new THREE.MeshBasicMaterial({ map: flowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: 0xd9b27a });
    function sync() {
      ensureDevices();
      res = Circuit.solve(S.c);
      S.c.devices.forEach(d => devs[d.id].set(d, { lit: res.lit[d.id] }));
      clearGroup(wiresG);
      if (!S.dark) (S.c.wires || []).forEach((w, i) => {
        const a = termPos(w.a), b = termPos(w.b); if (!a || !b) return;
        const m = CART3D.wireMesh(CART3D.wireCurve(a, b), w.color !== undefined ? w.color : i); m.userData = { wire: w.id }; if (S.selWire === w.id) { m.material.emissive = new THREE.Color(0x6fe3d3); m.material.emissiveIntensity = .55; } wiresG.add(m);
      });
      buildFlows();
      if (S.pending) { const p = termPos(S.pending); ring.visible = !!p; if (p) ring.position.copy(p).add(new THREE.Vector3(0, .05, 0)); } else ring.visible = false;
      hud.textContent = S.pending ? '再点另一个接线柱，就能接上一根线' : '';
      dirty = true; return res;
    }
    /* 导通路径：从正极出发做广度优先，给每条导通边定方向，光点沿方向流动 */
    function buildFlows() {
      clearGroup(flowsG);
      if (!S.explain || S.dark || !res || !res.source) return;
      const bat = S.c.devices.find(d => d.type === 'battery'); if (!bat) return;
      const edges = [];
      (S.c.wires || []).forEach(w => { if (res.active.has('w:' + w.id)) edges.push({ u: w.a, v: w.b, wire: w }); });
      S.c.devices.forEach(d => { if (res.active.has('d:' + d.id)) edges.push({ u: d.id + '.a', v: d.id + '.b', dev: d }); });
      const adj = {}; edges.forEach((e, i) => { (adj[e.u] = adj[e.u] || []).push([e.v, i]); (adj[e.v] = adj[e.v] || []).push([e.u, i]); });
      const dist = { [bat.id + '.+']: 0 }, q = [bat.id + '.+'];
      while (q.length) { const u = q.shift(); if (u === bat.id + '.-') continue; (adj[u] || []).forEach(([v]) => { if (dist[v] === undefined) { dist[v] = dist[u] + 1; q.push(v); } }); }
      edges.forEach(e => {
        let a = e.u, b = e.v; if ((dist[a] ?? 99) > (dist[b] ?? 99)) [a, b] = [b, a];
        const pa = termPos(a), pb = termPos(b); if (!pa || !pb) return;
        const curve = e.wire ? CART3D.wireCurve(pa, pb) : new THREE.CatmullRomCurve3([pa, pa.clone().lerp(pb, .5).add(new THREE.Vector3(0, e.dev.type === 'lamp' ? 1.6 : .55, 0)), pb]);
        const geo = new THREE.TubeGeometry(curve, 40, e.wire ? .1 : .085, 8, false);
        const len = curve.getLength(); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / 1.4);
        flowsG.add(new THREE.Mesh(geo, flowMat));
      });
    }
    /* ---- 相机 ---- */
    const cam = new THREE.PerspectiveCamera(40, 1, .1, 200);
    const camS = { pos: new THREE.Vector3(...VIEWS[S.view].pos), tgt: new THREE.Vector3(...VIEWS[S.view].tgt), orbit: { th: 0, ph: 0, zoom: 1 } };
    const camGoal = { pos: camS.pos.clone(), tgt: camS.tgt.clone() };
    function setView(v) { S.view = v; camGoal.pos.set(...VIEWS[v].pos); camGoal.tgt.set(...VIEWS[v].tgt); camS.orbit = { th: 0, ph: 0, zoom: 1 }; dirty = true; }
    function placeCamera(dt) {
      const k = K.reduced() ? 1 : 1 - Math.pow(.002, dt);
      camS.pos.lerp(camGoal.pos, k); camS.tgt.lerp(camGoal.tgt, k);
      const sph = new THREE.Spherical().setFromVector3(new THREE.Vector3().subVectors(camS.pos, camS.tgt));
      sph.theta += camS.orbit.th; sph.phi = K.clamp(sph.phi + camS.orbit.ph, .05, 1.45);
      const aspect = cam.aspect, fit = aspect < 1.3 ? Math.min(1.9, 1.5 / aspect) : aspect > 1.9 ? Math.max(.8, 1.9 / aspect) : 1;
      if (aspect < 1.3 && S.view === 'bench') sph.phi = Math.min(sph.phi, .5);   // 窄屏：更俯视，板子占满画面
      sph.radius *= camS.orbit.zoom * fit;
      cam.position.copy(camS.tgt).add(new THREE.Vector3().setFromSpherical(sph)); cam.lookAt(camS.tgt);
    }
    /* ---- 渲染 ---- */
    let raf = 0, last = performance.now(), alive = true;
    function frame(t) {
      if (!alive) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (root.offsetParent === null) return;
      let anim = camS.pos.distanceTo(camGoal.pos) > .01 || camS.tgt.distanceTo(camGoal.tgt) > .01 || !!drag;
      Object.values(devs).forEach(o => { if (o.tick && o.tick(dt, t / 1000)) anim = true; });
      if (flowsG.children.length && !K.reduced()) { flowTex.offset.x -= dt * 1.1; anim = true; }
      if (S.pending && !K.reduced()) { ring.scale.setScalar(1 + .12 * Math.sin(t / 180)); anim = true; }
      if (!dirty && !anim) return;
      placeCamera(dt);
      if (canvas.parentElement !== root) root.insertBefore(canvas, root.firstChild);
      R.render(scene3, cam); dirty = false;
    }
    function fit() {
      const host = root.parentElement; if (!host) return;
      const cs = getComputedStyle(host);
      const aw = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let ah = host.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      [...host.children].forEach(ch => { if (ch !== root && getComputedStyle(ch).position !== 'absolute') ah -= ch.offsetHeight + (parseFloat(cs.rowGap) || 0); });
      const w = Math.max(200, aw), h = Math.max(180, Math.min(ah, w * (cfg.maxAspect || .95)));
      root.style.width = w + 'px'; root.style.height = h + 'px';
      R.setSize(w, h, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
    }
    const ro = new ResizeObserver(fit);
    setTimeout(() => { if (root.parentElement) ro.observe(root.parentElement); fit(); }, 0);
    /* ---- 拾取与交互 ---- */
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function cast(ev) { const r = canvas.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam); }
    function pick() {
      const list = [];
      Object.entries(devs).forEach(([id, o]) => { if (!o.g.visible) return; if (S.wiring && !S.dark) Object.values(o.terms).forEach(p => list.push(p)); if (o.proxy) list.push(o.proxy); });
      wiresG.children.forEach(m => list.push(m));
      const hits = ray.intersectObjects(list, false); if (!hits.length) return null;
      const t = hits.find(h => h.object.userData.term); if (t && t.distance - hits[0].distance < 1.2) return t.object.userData;
      return hits[0].object.userData;
    }
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.6);
    let drag = null, preview = null, pinch = null; const ptrs = new Map();
    function setPreview(a, b) { if (preview) { lift.remove(preview); preview.geometry.dispose(); } preview = null; if (!a || !b) return; preview = new THREE.Mesh(new THREE.TubeGeometry(CART3D.wireCurve(a, b), 24, .07, 8, false), new THREE.MeshBasicMaterial({ color: 0x6fe3d3, transparent: true, opacity: .75, toneMapped: false })); lift.add(preview); dirty = true; }
    canvas.addEventListener('pointerdown', ev => {
      ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: camS.orbit.zoom }; drag = null; setPreview(); return; }
      cast(ev); const hit = pick(); canvas.setPointerCapture(ev.pointerId); ev.preventDefault(); root.focus({ preventScroll: true });
      drag = { pid: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, hit, moved: false };
    });
    canvas.addEventListener('pointermove', ev => {
      if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; camS.orbit.zoom = K.clamp(pinch.z * pinch.d / Math.hypot(a.x - b.x, a.y - b.y), .55, 1.7); dirty = true; return; }
      if (!drag || ev.pointerId !== drag.pid) return;
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 6) drag.moved = true;
      if (drag.hit && drag.hit.term) { cast(ev); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, p)) setPreview(termPos(drag.hit.term), lift.worldToLocal(p)); return; }
      if (drag.moved) { camS.orbit.th -= (ev.clientX - drag.x) * .006; camS.orbit.ph -= (ev.clientY - drag.y) * .005; camS.orbit.th = K.clamp(camS.orbit.th, -1.2, 1.2); dirty = true; }
      drag.x = ev.clientX; drag.y = ev.clientY;
    });
    const up = ev => {
      ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null;
      if (!drag || ev.pointerId !== drag.pid) return;
      const d0 = drag; drag = null; setPreview();
      const h = d0.hit;
      if (h && h.term) {
        if (d0.moved) { cast(ev); const t = pick(); if (t && t.term && t.term !== h.term) act({ type: 'connect', a: h.term, b: t.term }); else { K.Sound.play('err'); hud.textContent = '要松手在另一个接线柱上才能接上'; } return; }
        if (S.pending && S.pending !== h.term) { const a = S.pending; S.pending = null; sync(); act({ type: 'connect', a, b: h.term }); return; }
        S.pending = S.pending === h.term ? null : h.term; S.selWire = null; K.Sound.play('tap'); sync(); cfg.onPending && cfg.onPending(S.pending); return;
      }
      if (d0.moved) return;
      if (h && h.kind === 'switch') return act({ type: 'toggle', id: h.dev });
      if (h && h.kind === 'lamp') return act({ type: 'lamp', id: h.dev });
      if (h && h.wire !== undefined) { S.selWire = S.selWire === h.wire ? null : h.wire; S.pending = null; sync(); return act({ type: 'selectWire', id: S.selWire }); }
      if (S.pending || S.selWire !== null) { S.pending = null; S.selWire = null; sync(); act({ type: 'selectWire', id: null }); }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', ev => { ev.preventDefault(); camS.orbit.zoom = K.clamp(camS.orbit.zoom * (1 + ev.deltaY * .001), .55, 1.7); dirty = true; }, { passive: false });
    root.addEventListener('keydown', ev => {
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && S.selWire !== null) { ev.preventDefault(); act({ type: 'remove', id: S.selWire }); }
      if (ev.key === 'Escape' && (S.pending || S.selWire !== null)) { ev.stopPropagation(); S.pending = null; S.selWire = null; sync(); }
    });
    function act(a) { cfg.onAction && cfg.onAction(a); }
    function project(term) {
      const p = termPos(term); if (!p) return null; const v = lift.localToWorld(p.clone()); const r = canvas.getBoundingClientRect();
      placeCamera(1); v.project(cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }
    function projectDev(id, dy) {
      const o = devs[id]; if (!o) return null; const v = new THREE.Vector3(); o.g.getWorldPosition(v); v.y += dy === undefined ? .6 : dy; const r = canvas.getBoundingClientRect();
      placeCamera(1); v.project(cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }
    function projectWire(id) {
      const w = (S.c.wires || []).find(x => x.id === id); if (!w) return null; const a = termPos(w.a), b = termPos(w.b); if (!a || !b) return null;
      const v = lift.localToWorld(CART3D.wireCurve(a, b).getPoint(.5)); const r = canvas.getBoundingClientRect();
      placeCamera(1); v.project(cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }
    sync(); raf = requestAnimationFrame(frame);
    const api = {
      el: root, get circuit() { return S.c; }, get pending() { return S.pending; }, get selectedWire() { return S.selWire; }, get view() { return S.view; },
      setCircuit(c) { S.c = K.clone(c); if (S.selWire !== null && !(S.c.wires || []).find(w => w.id === S.selWire)) S.selWire = null; return sync(); },
      setExplain(b) { S.explain = b; sync(); }, setView, setWiring(b) { S.wiring = b; S.pending = null; sync(); },
      clearSel() { S.pending = null; S.selWire = null; sync(); }, selectWire(id) { S.selWire = id; sync(); },
      project, projectDev, projectWire, result: () => Circuit.solve(S.c),
      destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); scene3.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    };
    window.__STAGE = api;
    return api;
  }
  function dummy(root) { const noop = () => { }; return { el: root, circuit: null, setCircuit: noop, setExplain: noop, setView: noop, setWiring: noop, clearSel: noop, selectWire: noop, project: () => null, projectDev: () => null, result: () => null, destroy: noop }; }
  return { Stage, VIEWS };
})();
