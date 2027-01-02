/* 入口：把讲稿、图解、计算和三个场景交给底座。正式制作时只改 load、opt 和 scenes/ */
import { boot } from './engine/engine.js'; import { load, envFrom } from './engine/pano.js'; import { loadModels } from './engine/kit.js';
import { CH, ION, READ, STATE, LENS } from './lesson/content.js'; import { FIG } from './lesson/figs.js';
import { makeLab } from './scenes/lab.js'; import { makeVol, height } from './scenes/vol.js'; import { makeMic } from './scenes/mic.js';
boot({ CH, FIG, state: STATE, home: 'vol', read: READ, lens: LENS, ion: ION,
  opt: { vol: { exp: 1, dof: .25, near: .3, far: 1500, fov: 34, el: [.03, .9], turn: 1.1, minY: .6, floor: (x, z) => height(x, z) + 1.6 }, lab: { exp: .80, dof: 0, near: 1, far: 2000, el: [.03, 1.1], turn: .8, minY: 1 }, mic: { exp: .95, bloom: .12, dof: .35, near: .5, far: 300, el: [-1.2, 1.35] } },
  make: (k, G) => k === 'lab' ? makeLab(G) : k === 'vol' ? makeVol(G) : makeMic(k.slice(4), G),
  async load(R) { const img = Object.entries(ASSET), tx = {}; await Promise.all(img.map(async ([k, v]) => { const pano = /^(c_|day|night)/.test(k), nor = /n$/.test(k) && !pano; tx[k] = await load(v, !pano && !nor, { pano, rep: !pano }) })); return { tx, mdl: await loadModels(MODELS), env: { board: envFrom(R, tx.c_board), cab: envFrom(R, tx.c_cab), win: envFrom(R, tx.c_win), hood: envFrom(R, tx.c_hood), day: envFrom(R, tx.day), night: envFrom(R, tx.night) } } } });
