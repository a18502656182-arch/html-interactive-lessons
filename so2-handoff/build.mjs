/* node build.mjs [输出文件名] —— 打包成单个离线 HTML。先 npm i（three@0.171、esbuild） */
import { build } from 'esbuild'; import { readFileSync as r, writeFileSync as w, readdirSync } from 'fs'; import { fileURLToPath } from 'url'; import path from 'path';
const D = path.dirname(fileURLToPath(import.meta.url)) + '/', A = D + 'assets/', b = f => r(A + f).toString('base64'), out = process.argv[2] || '硫和二氧化硫.html';
const o = await build({ entryPoints: [D + 'app.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022', legalComments: 'none', charset: 'utf8', nodePaths: [process.env.NM || D + 'node_modules'] });
const as = {}, md = {}; for (const f of readdirSync(A)) if (f.endsWith('.webp')) as[f.slice(0, -5)] = 'data:image/webp;base64,' + b(f); for (const f of readdirSync(A + 'glb')) if (f.endsWith('.glb')) md[f.slice(0, -4)] = b('glb/' + f);
const font = readdirSync(A).filter(f => f.endsWith('.woff2')).map(f => `@font-face{font-family:${f.slice(0, 2)};font-weight:${/Bold/.test(f) ? '600 700' : '400'};src:url(data:font/woff2;base64,${b(f)})}`).join('');
const js = ('/* three.js r171 (MIT) https://threejs.org/license */const ASSET=' + JSON.stringify(as) + ',MODELS=' + JSON.stringify(md) + ';' + o.outputFiles[0].text).replace(/<\/script/gi, '<\\/script');
const h = r(D + 'engine/index.html', 'utf8').replace('/*CSS*/', () => r(D + 'engine/style.css', 'utf8').replace('/*FONT*/', () => font)).replace('/*JS*/', () => js); w(D + out, h); console.log(out, (h.length / 1048576).toFixed(2), 'MB');
