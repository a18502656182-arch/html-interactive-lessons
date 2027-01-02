/* 入口：把讲稿、图解、计算和场景交给底座。小镇和八张化验台是同一个连续的世界（scenes/lab.js + scenes/eco.js），微观在圆窗里（scenes/mic.js） */
import { boot } from './engine/engine.js'; import { load, envFrom } from './engine/pano.js'; import { loadModels } from './engine/kit.js'; import { loadEco, texArray } from './scenes/eco.js';
import { CH, ION, READ, STATE, LENS } from './lesson/content.js'; import { FIG } from './lesson/figs.js';
import { makeLab } from './scenes/lab.js'; import { makeMic } from './scenes/mic.js';
const TILE = ['concrete_wall', 'concrete_floor_worn', 'asphalt', 'red_brick', 'oak_veneer', 'farm_furrows', 'aerial_grass_rock', 'sparse_grass', 'brown_mud', 'aerial_rocks'];
boot({ CH, FIG, state: STATE, home: 'eco', read: READ, lens: LENS, ion: ION,
  opt: { eco: { exp: .88, dof: 0, auto: 1, near: 1, far: 130000, fov: 40, el: [.02, 1.1], turn: 1.0, minY: 30, floor: () => 45, shift: .045 }, mic: { exp: .95, bloom: .12, dof: .35, near: .5, far: 300, el: [-1.2, 1.35] } },
  make: (k, G) => k === 'eco' ? makeLab(G) : makeMic(k.slice(4), G),
  async load(R) { const tx = {}, [eco] = await Promise.all([loadEco(), ...Object.entries(ASSET).map(async ([k, v]) => { const pano = /^(e_|sky)/.test(k), flat = /^(lm|lt|trees)$/.test(k); tx[k] = await load(v, true, { pano, rep: !pano && !flat }) })]); const ta = texArray(R, TILE.map(k => tx['x_' + k])), E = {}; return { tx, eco, ta, mdl: await loadModels(MODELS), env: k => E[k] ||= envFrom(R, tx['e_' + k]) } } });
