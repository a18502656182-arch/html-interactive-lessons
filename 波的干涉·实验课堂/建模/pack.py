"""把渲染结果转成课件素材：色调映射 → webp；网格合并量化 → mesh.bin / mesh.json。  WORK=<素材目录> python pack.py"""
import bpy, os, json, sys, numpy as np; from PIL import Image, ImageFilter
W = os.environ['WORK']; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '源码', '素材'); only = sys.argv[1:]
def load(f): i = bpy.data.images.load(os.path.join(W, f)); i.colorspace_settings.name = 'Non-Color'; w, h = i.size; a = np.empty(w * h * 4, 'f4'); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1, :, :3]
def tone(a, e, sat=1.0, white=None):   # 电影曲线
    x = np.maximum(a * e, 0); y = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14); l = y @ np.array([.25, .65, .10], 'f4'); y = l[..., None] + (y - l[..., None]) * sat; y = np.clip(y, 0, 1); return np.where(y < .0031308, y * 12.92, 1.055 * y ** (1 / 2.4) - .055)
def denoise(a):    # 把烘焙图当作发光平面，用 Cycles 正交相机拍一次并开启 OIDN
    S = bpy.context.scene; h, w = a.shape[:2]; [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]; i = bpy.data.images.new('n', w, h, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(np.concatenate([a[::-1], np.ones((h, w, 1), 'f4')], 2).astype('f4').ravel()); i.update()
    me = bpy.data.meshes.new('p'); me.from_pydata([(0, 0, 0), (1, 0, 0), (1, h / w, 0), (0, h / w, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[k], 'uv', q) for k, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; t = T.nodes.new('ShaderNodeTexImage'); t.image = i; t.interpolation = 'Closest'; e = T.nodes.new('ShaderNodeEmission'); T.links.new(t.outputs[0], e.inputs[0]); T.links.new(e.outputs[0], T.nodes['Material Output'].inputs[0]); me.materials.append(m); S.collection.objects.link(bpy.data.objects.new('p', me))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(1, h / w); o = bpy.data.objects.new('c', c); o.location = (.5, h / w / 2, 1); S.collection.objects.link(o); S.camera = o; S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.cycles.use_denoising = True; S.cycles.pixel_filter_type = 'BOX'; S.cycles.filter_width = .01; S.render.resolution_x, S.render.resolution_y = w, h; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'; S.view_settings.view_transform = 'Standard'; S.render.filepath = os.path.join(W, '_d.exr'); bpy.ops.render.render(write_still=True); return load('_d.exr')
def save(n, a, q=84, size=None, blur=0): i = Image.fromarray((a * 255 + .5).astype('u1')); i = i.resize(size, Image.LANCZOS) if size else i; i = i.filter(ImageFilter.GaussianBlur(blur)) if blur else i; p = os.path.join(O, n + '.webp'); i.save(p, quality=q, method=6); print(n, i.size, os.path.getsize(p) // 1024, 'KB')
want = lambda n, f: (not only or n in only) and os.path.exists(os.path.join(W, f))
if want('stadium', 'k4/stadium_4k.hdr'): a = load('k4/stadium_4k.hdr'); save('stadium', tone(a, .30 / np.exp(np.log(a.mean(-1) + 1e-4).mean()), .80), 80)
if want('track', 'ph/tex/rubberized_track_Diffuse.jpg'): save('track', np.asarray(Image.open(f'{W}/ph/tex/rubberized_track_Diffuse.jpg').convert('RGB').resize((512, 512), Image.LANCZOS), 'f4') / 255, 86)
if want('veneer', 'ph/tex/laminate_floor_02_Diffuse.jpg'): a = np.asarray(Image.open(f'{W}/ph/tex/laminate_floor_02_Diffuse.jpg').convert('RGB').crop((8, 200, 920, 318)).rotate(90, expand=True).resize((256, 1024), Image.LANCZOS), 'f4') / 255; save('veneer', np.clip((a / a.mean((0, 1))) ** 1.9 * [.56, .33, .20], 0, 1), 86)
E_ = {'pano_day': (1.55, .92, 80, 1), 'pano_night': (13.0, .95, 80, .6), 'table_day': (1.55, .92, 82, 0), 'table_night': (1.1, .95, 80, 0), 'props_day': (1.55, .95, 82, 0), 'props_night': (1.4, .95, 78, 0), 'rfloor_day': (.85, .9, 82, 0), 'rshell_day': (.95, .95, 82, 0), 'rprops_day': (.85, .95, 82, 0), 'rfloor_night': (5.5, .9, 78, 0), 'rshell_night': (7.0, .95, 78, 0), 'rprops_night': (8.0, .95, 78, 0)}
for n, (e, s, q, bl) in E_.items():
    if want(n, n + '.exr') or want(n, n + '.A.exr'):
        if 'pano' in n: a = load(n + '.exr')
        else:
            P_ = {q: load(f'{n}.{q}.exr') for q in 'LAGE' if os.path.exists(os.path.join(W, f'{n}.{q}.exr'))}; a = denoise(P_['L']) * P_['A']; a = a + denoise(P_['G']) if 'G' in P_ else a; a = a + P_['E'] if 'E' in P_ else a
        print(n, 'median', np.median(a), 'p95', np.percentile(a, 95)); save(n, tone(a, e, s), q, blur=bl, size=(1024, a.shape[0] * 1024 // a.shape[1]) if 'night' in n and 'pano' not in n else None)
# 网格
B = bytearray(open(W + '/parts.bin', 'rb').read()); J = json.load(open(W + '/parts.json')); pad = lambda: B.extend(b'\0' * (-len(B) % 4))
for n in ('table', 'props', 'rshell', 'rprops'):
    if not os.path.exists(f'{W}/{n}.npz'): continue
    z = np.load(f'{W}/{n}.npz'); p = z['pos'][:, [0, 2, 1]] * [1, 1, -1]; lo, hi = p.min(0), p.max(0); pad(); off = len(B); B += np.round((p - lo) / np.maximum(hi - lo, 1e-9) * 65535).astype('<u2').tobytes(); pad(); B += np.round(z['uv'] * 65535).astype('<u2').tobytes(); big = len(p) > 65535; B += z['idx'].astype('<u4' if big else '<u2').tobytes(); J[n] = {'lo': lo.round(5).tolist(), 'hi': hi.round(5).tolist(), 'm': [['*', len(p), len(z['idx']), off, 4 if big else 2]]}
if os.path.exists(W + '/human.bin'): pad(); h = json.load(open(W + '/human.json')); [q.__setitem__(3, q[3] + len(B)) for q in h['p']]; B += open(W + '/human.bin', 'rb').read(); J['human'] = h
open(O + '/mesh.bin', 'wb').write(B); json.dump(J, open(O + '/mesh.json', 'w'), separators=(',', ':')); print('mesh', len(B) // 1024, 'KB', [k for k in J if k in ('table', 'props', 'rshell', 'rprops')])
