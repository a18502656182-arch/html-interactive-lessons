/* 入口：把讲稿、图解、计算和场景交给底座。小镇是唯一的主场景（scenes/town.js 管能操作的设备，scenes/eco.js 管整体环境）；试管实验（scenes/lab.js）和微观（scenes/mic.js）在圆窗里 */
import { boot } from './engine/engine.js'; import { load, envFrom } from './engine/pano.js'; import { loadModels } from './engine/kit.js'; import { loadEco, texArray } from './scenes/eco.js';
import { CH, ION, READ, STATE, LENS } from './lesson/content.js'; import { FIG } from './lesson/figs.js';
import { makeTown } from './scenes/town.js'; import { makeLab } from './scenes/lab.js'; import { makeMic } from './scenes/mic.js';
const TILE = ['concrete_wall', 'concrete_floor_worn', 'asphalt', 'red_brick', 'oak_veneer', 'farm_furrows', 'aerial_grass_rock', 'sparse_grass', 'brown_mud', 'aerial_rocks'];
let LAB; const labOf = (k, G) => { const l = LAB ||= makeLab(G); return { get S() { return l.S }, update(dt, t, st, cam) { l.use(k); l.update(dt, t, st, cam) }, before: (R, cam, n) => l.before(R, cam, n) } };
boot({ CH, FIG, state: STATE, home: 'eco', read: READ, lens: LENS, ion: ION,
  opt: { eco: { exp: .88, dof: 0, auto: 1, near: 1, far: 130000, fov: 40, el: [.02, 1.1], turn: 1.0, minY: 30, floor: () => 45, shift: .045 }, mic: { exp: .95, bloom: .12, dof: .35, near: .5, far: 300, el: [-1.2, 1.35] } },
  make: (k, G) => k === 'eco' ? makeTown(G) : k.startsWith('lab:') ? labOf(k.slice(4), G) : makeMic(k.slice(4), G),
  async load(R) { const tx = {}, [eco] = await Promise.all([loadEco(), ...Object.entries(ASSET).map(async ([k, v]) => { const pano = /^(e_|sky)/.test(k), flat = /^(lm|lt|trees)$/.test(k); tx[k] = await load(v, true, { pano, rep: !pano && !flat }) })]); const ta = texArray(R, TILE.map(k => tx['x_' + k])), E = {}; return { tx, eco, ta, mdl: await loadModels(MODELS), env: k => E[k] ||= envFrom(R, tx['e_' + k]) } } });
