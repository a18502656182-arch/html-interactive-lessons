"""由 MakeHuman 的 CC0 数据合成一名高中生：python human.py <ara3d-data 的 assets 目录> <WORK> → human.bin / human.json 与四张贴图
只读取数据文件（npm 包 ara3d-data，CC0），不运行其中任何程序。"""
import gzip, struct, json, sys, os, numpy as np; from PIL import Image, ImageFilter
A, W = sys.argv[1:3]; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '源码', '素材')
def rd(f):
    b = open(os.path.join(A, f), 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b; n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8 + n]); o = 8 + n
    return j['meta'], {a['name']: np.frombuffer(b, np.dtype(a['type'][:-5].lower()), a['length'], o + a['offset']).copy() for a in j['arrays']}
bm, B = rd('base.pack'); P = B['positions'].reshape(-1, 3).astype('f8'); tm, T = rd('targets.pack')
def target(k, w): o, n, s = tm['targets'][k]; g = lambda a: (T[a + 'lo'][o:o + n].astype('i4') | T[a + 'hi'][o:o + n].astype('i4') << 8).astype('u2').view('i2') * s; P[T['idx'][o:o + n]] += np.stack([g('x'), g('y'), g('z')], 1) * w
target('macrodetails/asian-male-young', 1); target('macrodetails/universal-male-young-averagemuscle-averageweight', .75); target('macrodetails/universal-male-young-minmuscle-minweight', .25)
KEEP = {'root': None, 'spine03': 'root', 'spine01': 'spine03', 'neck01': 'spine01', 'head': 'neck01'}
for s in 'LR': KEEP |= {f'clavicle.{s}': 'spine01', f'upperarm01.{s}': f'clavicle.{s}', f'lowerarm01.{s}': f'upperarm01.{s}', f'wrist.{s}': f'lowerarm01.{s}', f'upperleg01.{s}': 'root', f'lowerleg01.{s}': f'upperleg01.{s}', f'foot.{s}': f'lowerleg01.{s}'}
par = {b['name']: b['parent'] for b in bm['bones']}; names = list(KEEP)
def up(b):
    while b not in KEEP: b = par[b]
    return names.index(b)
mp = np.array([up(b['name']) for b in bm['bones']]); H = {n: P[bm['joints'][n + '____head']].mean(0) for n in names}
WB = np.zeros((len(P), len(names))); np.add.at(WB, (np.repeat(np.arange(len(P)), np.diff(B['wOff'])), mp[B['wBone']]), B['wVal'])
def poly(sz, fv, fu, keep=None):
    I, U, o = [], [], 0
    for n in sz.tolist():
        f, u = fv[o:o + n], fu[o:o + n]; o += n
        if keep is not None and not keep[f].any(): continue
        for k in range(1, n - 1): I += [f[0], f[k], f[k + 1]]; U += [u[0], u[k], u[k + 1]]
    return np.array(I), np.array(U)
out = []; hide = np.zeros(len(P), bool)
def put(mat, pos, w, I, U, uv):
    N = np.zeros_like(pos); t = pos[I.reshape(-1, 3)]; fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); [np.add.at(N, I.reshape(-1, 3)[:, k], fn) for k in range(3)]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); q, inv = np.unique(np.stack([I, U], 1), axis=0, return_inverse=True); v = q[:, 0]; ww = w[v]; top = np.argsort(-ww, 1)[:, :4]; tw = np.take_along_axis(ww, top, 1); tw /= np.maximum(tw.sum(1, keepdims=True), 1e-9); out.append((mat, pos[v], N[v], uv[q[:, 1]], top, tw, inv.reshape(-1)))
def proxy(f, mat):
    m, a = rd('proxies/' + f + '.pack'); r, w = a['refs'].reshape(-1, 3), a['weights'].reshape(-1, 3); sc = [abs(P[i][k] - P[j][k]) / d for k, (i, j, d) in enumerate(m['scale'])]; pos = (P[r] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * sc; W_ = (WB[r] * np.abs(w)[..., None]).sum(1); W_ /= W_.sum(1, keepdims=True); I, U = poly(a['faceSizes'], a['faceVerts'], a['faceUVs']); put(mat, pos, W_, I, U, a['uvs'].reshape(-1, 2)); hide[a['deleteVerts']] = True
proxy('outfit_male_casualsuit06', 'cloth'); proxy('shoes_shoes05', 'shoe'); proxy('hair_short04', 'hair'); proxy('eyebrows_eyebrow001', 'brow'); proxy('eyes_low-poly', 'eye')
I, U = poly(np.full(bm['faceCount'], 4), B['faceVerts'], B['faceUVs'], ~hide); put('skin', P, WB, I, U, B['uvs'].reshape(-1, 2))
y0 = min(o[1][:, 1].min() for o in out); S = 6.9 / (max(o[1][:, 1].max() for o in out) - y0); fix = lambda p: (p - [0, y0, 0]) * S; Q = np.concatenate([fix(o[1]) for o in out]); lo, hi = Q.min(0), Q.max(0); b = bytearray(); J = []
for m, p, n, uv, bi, bw, ix in out:
    J.append([m, len(p), len(ix), len(b)]); b += np.round((fix(p) - lo) / (hi - lo) * 65535).astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4); b += np.concatenate([np.round(n * 127).astype('i1'), np.zeros((len(n), 1), 'i1')], 1).tobytes(); b += np.round(np.clip(uv, 0, 1) * 65535).astype('<u2').tobytes(); b += bi.astype('u1').tobytes(); b += np.round(bw * 255).astype('u1').tobytes(); assert len(p) < 65536; b += ix.astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4)
open(W + '/human.bin', 'wb').write(b); json.dump({'lo': lo.round(4).tolist(), 'hi': hi.round(4).tolist(), 'bones': [[n, names.index(KEEP[n]) if KEEP[n] else -1, *fix(H[n]).round(4).tolist()] for n in names], 'p': J}, open(W + '/human.json', 'w')); print(len(b) // 1024, 'KB', [(j[0], j[1], j[2] // 3) for j in J])
X = lambda f: Image.open(os.path.join(A, 'textures', f)); sv = lambda i, n, z, q=84: (i.resize((z, z), Image.LANCZOS).save(os.path.join(O, n + '.webp'), quality=q, method=6), print(n, os.path.getsize(os.path.join(O, n + '.webp')) // 1024, 'KB'))
c = np.asarray(X('outfit_male_casualsuit06.jpg').convert('RGB'), 'f4') / 255; h = c.shape[0]; top = c[:int(h * .42)]; base = np.asarray(Image.fromarray((top * 255).astype('u1')).filter(ImageFilter.MedianFilter(3)), 'f4') / 255; g = base.mean(-1); sat = base.max(-1) - base.min(-1); med = np.median(g); bad = np.asarray(Image.fromarray((((sat > .05) | (g < med - .12)) * 255).astype('u1')).filter(ImageFilter.MaxFilter(15)), 'f4')[..., None] / 255; top = top * (1 - bad) + med * bad; r = np.random.default_rng(1); yy, xx = np.mgrid[:top.shape[0], :h]; knit = 1 + .035 * np.sin(xx * 1.6) * np.sin(yy * 1.6) + r.normal(0, .012, xx.shape)
top = np.clip(top.mean(-1, keepdims=True) / med * knit[..., None] * np.array([.80, .87, .93]), 0, 1); j = c[int(h * .42):]; l = j.mean(-1, keepdims=True); jeans = np.clip(l ** 1.15 * np.array([.42, .52, .78]), 0, 1); sv(Image.fromarray((np.concatenate([top, jeans]) * 255).astype('u1')), 'h_cloth', 1024); sv(X('skin_young_asian_male.jpg').convert('RGB'), 'h_skin', 1024); sv(X('outfit_shoes05.jpg').convert('RGB'), 'h_shoe', 512); sv(X('hair_short04.png').convert('RGBA'), 'h_hair', 512); sv(X('eyebrows_eyebrow001.png').convert('RGBA'), 'h_brow', 128); sv(X('eyes_darkbrown.png').convert('RGB'), 'h_eye', 128)
