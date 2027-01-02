/* 三维噪声存成 64³ 贴图，一次取样代替八次哈希 */
import * as T from 'three'; import { rng } from '../engine/kit.js';
const N = 64, d = new Uint8Array(N * N * N), r = rng(97); for (let i = 0; i < d.length; i++) d[i] = r() * 255; const t = new T.Data3DTexture(d, N, N, N); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
export const n3 = { value: t }; export const NOISE = `precision highp sampler3D; uniform sampler3D n3; float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); } float vn(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return texture(n3,(i+f+.5)/64.).r; }`;
