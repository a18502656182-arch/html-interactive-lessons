/* 材质与几何库：全部是受灯光、阴影、环境反光影响的真实材质。不要用自发光或手写光照代替。 */
const M = (() => {
  const { V3, TAU } = K, G2 = K.renderer.capabilities.isWebGL2;
  const NS = (() => { const n = 32, d = new Uint8Array(n * n * n); let s = 20231; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 2147483647 * 255; } const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
  const N3 = G2 ? 'precision highp sampler3D;uniform sampler3D uNs;float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return texture(uNs,(i+f+.5)/32.).r;}\n' : 'float n3(vec3 x){return .5;}\n';
  /* 给标准材质加一段“表面纹理”GLSL：可用 P(物体坐标) 和 n3(噪声)，可改 diffuseColor.rgb 和 rough_ */
  function skin(m, key, code) { m.onBeforeCompile = s => { s.uniforms.uNs = { value: NS }; s.vertexShader = 'varying vec3 vP_;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP_=position;'); s.fragmentShader = 'varying vec3 vP_;float rough_;\n' + N3 + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 P=vP_;rough_=0.;' + code + '}').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rough_,.04,1.);'); }; m.customProgramCacheKey = () => key; return m; }
  const lin = c => new THREE.Color(c).convertSRGBToLinear(), two = THREE.DoubleSide, std = o => new THREE.MeshStandardMaterial(o), phy = o => new THREE.MeshPhysicalMaterial(o);
  const mats = {
    /* 白瓷：釉面反光，胎体微微不匀 */
    porcelain: (c = '#ede5d5') => skin(phy({ color: lin(c), roughness: .24, clearcoat: 1, clearcoatRoughness: .13, envMapIntensity: .62, side: two }), 'por', 'float a=n3(P*.9)*.6+n3(P*2.3)*.4;diffuseColor.rgb*=.965+.06*a;rough_=.05*a;'),
    /* 色釉：同上，任意颜色 */
    glaze: (c = '#2352a0') => skin(phy({ color: lin(c), roughness: .22, clearcoat: 1, clearcoatRoughness: .13, envMapIntensity: .8, side: two }), 'glz', 'float a=n3(P*1.4)*.6+n3(P*3.7)*.4;diffuseColor.rgb*=.86+.26*a;'),
    /* 切面：哑光粗胎，颜色鲜明，专门表示“切开的地方” */
    cut: (c = '#b52f1a') => skin(std({ color: lin(c), roughness: .82, envMapIntensity: .42, side: two }), 'cut', 'float a=n3(P*26.)*.5+n3(P*61.)*.5;diffuseColor.rgb*=.88+.22*a;'),
    gold: (c = '#c79a45') => std({ color: lin(c), metalness: 1, roughness: .3, envMapIntensity: 1.05 }),
    steel: (c = '#b9bdc0') => skin(std({ color: lin(c), metalness: 1, roughness: .34, envMapIntensity: 1, side: two }), 'stl', 'float a=n3(vec3(P.x*3.,P.y*46.,P.z*3.));diffuseColor.rgb*=.9+.16*a;rough_=.1*a;'),
    /* 铜线、铜杆 */
    copper: () => std({ color: lin('#c9703f'), metalness: 1, roughness: .32, envMapIntensity: 1.05 }),
    /* 脏器、皮肤、骨：湿润但不塑料，比 glaze 省一半算力，器官模型都用它 */
    tissue: (c = '#b5503c', r = .44) => skin(std({ color: lin(c), roughness: r, envMapIntensity: .6 }), 'tis', 'float a=n3(P*3.1)*.55+n3(P*9.7)*.45;diffuseColor.rgb*=.84+.3*a;rough_=.12*(a-.5);'),
    ink: (c = '#1c2326') => std({ color: lin(c), roughness: .5, envMapIntensity: .5 }),
    wood: () => skin(std({ color: '#fff', roughness: .58, envMapIntensity: .5, side: two }), 'wod', 'float r=length(P.xz*vec2(1.,.62)+vec2(n3(P*.5)*.7,1.3));float g=.5+.5*sin(r*9.+n3(P*vec3(1.6,.5,1.6))*4.);g=g*g*.6+n3(P*vec3(22.,1.5,22.))*.4;diffuseColor.rgb=mix(vec3(.44,.26,.125),vec3(.20,.10,.045),g);'),
    /* 有色透明片：表示平面区域、辅助面 */
    sheet: (c = '#c93f28', o = .42) => phy({ color: lin(c), roughness: .16, clearcoat: .8, transparent: true, opacity: o, side: two, depthWrite: false, envMapIntensity: .7 }),
    water: () => phy({ color: lin('#5fa3bf'), roughness: .04, clearcoat: 1, transparent: true, opacity: .62, side: two, envMapIntensity: 1.1 }),
    line: (c = '#1c2326', o = 1) => new THREE.LineBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false })
  };
  const mesh = (g, m, par = K.root, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast && !(m.transparent); o.receiveShadow = !m.transparent; par.add(o); return o; };
  /* ---------- 几何 ---------- */
  /* 旋转体：poly=[[x,y]…] 闭合平面区域；axis 'x' 表示绕 y=at，'y' 表示绕 x=at；ang 为转角。返回 {wall 外表面, caps 两个截面} */
  function revolve(poly, { axis = 'x', at = 0, ang = TAU, from = 0, seg = 128 } = {}) {
    const n = poly.length, m = Math.max(2, Math.ceil(seg * Math.abs(ang) / TAU)), P = [], N = [], I = [], area = poly.reduce((s, a, i) => { const b = poly[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sg = area > 0 ? 1 : -1;
    const at3 = (x, y, c, s) => axis === 'x' ? [x, at + (y - at) * c, (y - at) * s] : [at + (x - at) * c, y, -(x - at) * s], dir = (x, y, c, s) => axis === 'x' ? [x, y * c, y * s] : [x * c, y, -x * s];
    const en = poly.map((a, i) => { const b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg]; }), mixN = (p, q) => { if (p[0] * q[0] + p[1] * q[1] < .85) return p; const x = p[0] + q[0], y = p[1] + q[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], onA = axis === 'x' ? Math.abs(a[1] - at) + Math.abs(b[1] - at) : Math.abs(a[0] - at) + Math.abs(b[0] - at); if (onA < 1e-9 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-9) continue; const na = mixN(en[i], en[(i + n - 1) % n]), nb = mixN(en[i], en[(i + 1) % n]), o = P.length / 3; for (let j = 0; j <= m; j++) { const t = from + ang * j / m, c = Math.cos(t), s = Math.sin(t); P.push(...at3(a[0], a[1], c, s), ...at3(b[0], b[1], c, s)); N.push(...dir(na[0], na[1], c, s), ...dir(nb[0], nb[1], c, s)); if (j < m) I.push(o + j * 2, o + j * 2 + 1, o + j * 2 + 2, o + j * 2 + 1, o + j * 2 + 3, o + j * 2 + 2); } }
    const wall = new THREE.BufferGeometry(); wall.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); wall.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); wall.setIndex(I); let caps = null;
    if (Math.abs(ang) < TAU - 1e-4) { const T = tri(poly), Q = [], R = [], J = []; [from, from + ang].forEach((t, k) => { const c = Math.cos(t), s = Math.sin(t), o = Q.length / 3, z = (k ? 1 : -1) * Math.sign(ang), nn = axis === 'x' ? [0, -s * z, c * z] : [-s * z, 0, -c * z]; poly.forEach(p => { Q.push(...at3(p[0], p[1], c, s)); R.push(...nn); }); T.forEach(f => J.push(o + f[0], o + f[1], o + f[2])); }); caps = new THREE.BufferGeometry(); caps.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); caps.setAttribute('normal', new THREE.Float32BufferAttribute(R, 3)); caps.setIndex(J); }
    [wall, caps].forEach(orient); return { wall, caps };
  }
  /* 三角面朝向和法线对不上时翻过来，否则会发灰 */
  function orient(g) { if (!g) return; const p = g.attributes.position, n = g.attributes.normal, I = g.index.array, a = new V3(), b = new V3(), c = new V3(), m = new V3(); for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]).sub(a); c.fromBufferAttribute(p, I[i + 2]).sub(a); b.cross(c); if (b.lengthSq() < 1e-14) continue; m.fromBufferAttribute(n, I[i]).add(c.fromBufferAttribute(n, I[i + 1])); if (b.dot(m) < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } }
  const tri = poly => THREE.ShapeUtils.triangulateShape(poly.map(p => new THREE.Vector2(p[0], p[1])), []);
  /* 平面薄片：poly 沿 z 加一点厚度 */
  function plate(poly, h = .04) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1]))), { depth: h, bevelEnabled: false }); g.translate(0, 0, -h / 2); return g; }
  /* 圆环片：内半径 r、外半径 R、厚 h，轴沿 x，左端在原点；棱边带小倒角才有高光 */
  function washer(r, R, h, seg = 96) { const b = Math.min(.03, h * .18, (R - r) * .2), q = [[0, r + (r ? b : 0)], [0, R - b], [b, R], [h - b, R], [h, R - b], [h, r + (r ? b : 0)]]; if (r) q.push([h - b, r], [b, r]); return revolve(q, { axis: 'x', seg }).wall; }
  const tube = (pts, r = .035, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new V3(...p)), closed, 'catmullrom', 0), Math.max(2, Math.min(600, pts.length * 2)), r, 8, closed);
  const rod = (a, b, r = .035) => { const A = new V3(...a), d = new V3(...b).sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 14); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); const c = A.addScaledVector(d, .5); g.translate(c.x, c.y, c.z); return g; };
  /* 坐标轴：细杆 + 箭头 + 刻度 */
  function axis(a, b, mat, par = K.root, r = .028) { const g = new THREE.Group(), d = new V3(...b).sub(new V3(...a)).normalize(); mesh(rod(a, b, r), mat, g); const c = mesh(new THREE.ConeGeometry(r * 4, r * 13, 18), mat, g); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), d); c.position.set(...b).addScaledVector(d, r * 6); par.add(g); return g; }
  return { ...mats, skin, mesh, revolve, plate, washer, tube, rod, axis, tri, lin };
})();
