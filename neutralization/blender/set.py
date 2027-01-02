"""影棚：python set.py pano|light|look  输出到 OUT。单位：1 BU = 10 cm，Z 向上；-Y 朝观众。"""
import bpy, os, sys, json, math, random; from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); SH = json.load(open(HERE + '/../src/shapes.json')); OUT = os.environ['OUT']; TEX = os.environ.get('TEX', ''); mode = sys.argv[1]; K = .1; random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; R = math.radians
def mat(n, col=(.5, .5, .5), rough=.5, metal=0, trans=0, ior=1.45, emit=0, tex=None, scale=1, bump=.3, mul=(1, 1, 1), spec=.5):
    m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; I = b.inputs; I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior; I['Specular IOR Level'].default_value = spec
    if emit: I['Emission Color'].default_value = (*col, 1); I['Emission Strength'].default_value = emit
    if tex:
        tc = T.nodes.new('ShaderNodeTexCoord'); mp = T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; T.links.new(tc.outputs['Object'], mp.inputs[0])
        def im(k, cs):
            f = f'{TEX}/{tex}_{k}.jpg'
            if not os.path.exists(f): return
            n = T.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f, check_existing=True); n.image.colorspace_settings.name = cs; n.projection = 'BOX'; n.projection_blend = .2; T.links.new(mp.outputs[0], n.inputs[0]); return n
        d = im('Diffuse', 'sRGB'); x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; T.links.new(d.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*mul, 1); T.links.new(x.outputs[2], I['Base Color']); r = im('Rough', 'Non-Color'); r and T.links.new(r.outputs[0], I['Roughness']); g = im('nor_gl', 'Non-Color')
        if g: k = T.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value = bump; T.links.new(g.outputs[0], k.inputs[1]); T.links.new(k.outputs[0], I['Normal'])
    return m
def vol(n, col, d):      # 有色液体：表面透射 + 体吸收
    m = mat(n, (1, 1, 1), 0, 0, 1, 1.333); T = m.node_tree; v = T.nodes.new('ShaderNodeVolumeAbsorption'); v.inputs[0].default_value = (*col, 1); v.inputs[1].default_value = d; T.links.new(v.outputs[0], T.nodes['Material Output'].inputs['Volume']); return m
def lathe(n, P, m, pos=(0, 0), k=1, z=0, seg=72):
    V, F = [], []; L = len(P)
    for i in range(seg): a = i / seg * 2 * math.pi; V += [(r * math.cos(a) * K * k, r * math.sin(a) * K * k, h * K * k) for r, h in P]
    for i in range(seg):
        j = (i + 1) % seg
        for q in range(L - 1): F.append((i * L + q, j * L + q, j * L + q + 1, i * L + q + 1))
    me = bpy.data.meshes.new(n); me.from_pydata(V, [], F); me.validate(); o = bpy.data.objects.new(n, me); C.objects.link(o); o.location = (pos[0] * K, pos[1] * K, z * K); me.materials.append(m)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); [setattr(p, 'use_smooth', True) for p in me.polygons]; me.set_sharp_from_angle(angle=R(50)); return o
def box(n, lo, hi, m, bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.name = n; o.scale = [(b - a) * K for a, b in zip(lo, hi)]; o.location = [(a + b) / 2 * K for a, b in zip(lo, hi)]; bpy.ops.object.transform_apply(location=False); o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev * K; b.segments = 3
    return o
def tube(n, a, b, r, m): a, b = Vector(a) * K, Vector(b) * K; d = b - a; bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * K, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat('Z', 'Y').to_euler()); o = bpy.context.active_object; o.name = n; o.data.materials.append(m); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
glass = mat('glass', (1, 1, 1), 0, 0, 1, 1.5); metal = mat('metal', (.62, .64, .66), .22, 1); dark = mat('dark', (.02, .022, .025), .4); water = mat('water', (1, 1, 1), 0, 0, 1, 1.333); label = mat('label', (.82, .8, .74), .7); pink = vol('pink', (1, .10, .46), float(os.environ.get('PINK', 7))); amber = vol('amber', (1, .38, .05), 30)
# 台面：深色石材
bench = box('bench', (-160, -60, -4), (160, 62, 0), mat('bench', (.05, .05, .055), .32, tex='painted_plaster_wall', scale=.6, bump=.25, mul=(.055, .063, .076)), .25)
FAR = []; far = lambda o: (FAR.append(o), o)[1]
# 后墙、层板、灯带、瓶罐
far(box('wall', (-260, 62, -60), (260, 66, 180), mat('wall', (.10, .17, .19), .8))); wood = mat('shelf', (.16, .085, .045), .5)
for z in (1.2, 25): far(box('sh', (-120, 46, z), (120, 62, z + 2), wood, .2)); far(box('led', (-118, 47, z + 22.1), (118, 48, z + 22.6), mat('led', (1, .62, .30), emit=22)))
B = SH['bottle']['p']; F = SH['bottle']['fill']; cols = [(1, .36, .06), (.06, .45, .85), (.1, .75, .55), (1, .75, .15), (.9, .1, .25), (.85, .9, 1)]
for z in (3.2, 27):
    x = -100
    while x < 102:
        k = random.uniform(1.5, 2.6); y = random.uniform(51, 56); t = random.random(); c = random.choice(cols)
        if t < .5: far(lathe('b', B, glass if random.random() < .6 else amber, (x, y), k, z, 40)); far(lathe('f', [(0, F['z0']), (F['r'] * .985, F['z0']), (F['r'] * .985, random.uniform(1.6, 3.7)), (0, 3.7 if 0 else 2.5)], vol('v', c, random.uniform(2, 9)), (x, y), k, z, 32)); far(lathe('s', SH['stopper']['p'], glass, (x, y), k, z, 32))
        elif t < .75: far(lathe('fl', [(0, 0), (2.6, 0), (2.75, .2), (.75, 4.4), (.7, 6.2), (.85, 6.4), (.75, 6.4), (.62, 6.2), (.66, 4.4), (2.6, .25), (0, .15)], glass, (x, y), k * .9, z, 40)); far(lathe('fv', [(0, .2), (2.5, .26), (1.7, 2), (0, 2)], vol('v', c, random.uniform(1.5, 6)), (x, y), k * .9, z, 32))
        elif t < .9: far(lathe('bk', SH['beaker']['p'], glass, (x, y), k * .9, z, 40))
        x += random.uniform(7.5, 11.5)
# 近处器皿：只用于投影和焦散，相机不可见
NEAR = [lathe('beaker', SH['beaker']['p'], glass)]; lv = float(os.environ.get('LV', 2.6)); lq = SH['liquid']; NEAR.append(lathe('liq', [(0, lq['z0']), (1.5, lq['z0'] + .002), (1.72, .185), (1.86, .305), (lq['r'] + .004, .5), (lq['r'] + .004, lv), (0, lv)], pink if mode != 'light' or os.environ.get('STATE') == 'pink' else water))
for it in SH['items']: NEAR += [lathe('b', B, glass, it['pos']), lathe('bf', [(0, F['z0']), (F['r'] + .004, .5), (F['r'] + .004, F['z1']), (0, F['z1'])], water, it['pos']), lathe('bs', SH['stopper']['p'], glass, it['pos'])]; lab = lathe('lb', [(1.875, .9), (1.885, .9), (1.885, 3.3), (1.875, 3.3)], label, it['pos']); NEAR.append(lab)
ip = SH['ind']['pos']; NEAR.append(lathe('ib', [(0, 0), (1.05, 0), (1.15, .1), (1.15, 2.5), (.95, 2.8), (.5, 3.0), (.5, 3.5), (0, 3.5)], mat('br', (.16, .05, .012), .1), ip)); NEAR.append(lathe('ic', [(0, 3.4), (.62, 3.4), (.62, 4.1), (.35, 4.3), (.4, 5.4), (.2, 5.7), (0, 5.72)], dark, ip))
sp = SH['stand']['pos']; NEAR += [box('sb', (sp[0] - 2.4, sp[1] - 1.5, 0), (sp[0] + 2.4, sp[1] + 1.5, .5), dark, .15), tube('sr', (*sp, .4), (*sp, 17), .22, metal), tube('sa', (*sp, 12.4), (.35, .45, 12.4), .13, metal), tube('dr', (0, 0, 7.0), (0, 0, 13.4), .28, glass)]
# 桌上其余器材：网页按 place.json 摆同样的东西，这里只取它们的投影。GLTF=模型目录
PL = json.load(open(HERE + '/../src/place.json')); GL = os.environ.get('GLTF')
if mode == 'light' and GL:
    from mathutils import Euler
    KEEP = {'book_encyclopedia_set_01': lambda n: n[-2:] < '10', 'binder_notebook': lambda n: n == 'binder_notebook'}
    for it in PL['glb']:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{GL}/{it['m']}/{it['m']}.gltf"); new = [o for o in bpy.data.objects if o not in old]; M = Matrix.Translation((it['p'][0] * K, -it['p'][1] * K, 0)) @ Matrix.Rotation(it['r'], 4, 'Z') @ Matrix.Scale(10 * it['s'], 4)
        for o in new:
            if o.parent is None: o.matrix_world = M @ o.matrix_world
            if o.type == 'MESH':
                if it['m'] in KEEP and not KEEP[it['m']](o.name.split('.')[0]): o.hide_render = True
                NEAR.append(o)
    def put(o, p, r, z=0): o.location = (p[0] * K, -p[1] * K, z * K); o.rotation_euler = (0, 0, r); NEAR.append(o)
    m = PL['meter']; put(box('m', (-3.3, -2.1, 0), (3.3, 2.1, 2.2), dark, .3), m['p'], m['r'], 1.1); r = PL['rack']
    for z in (.3, 4.2): put(box('rk', (-6.2, -1.3, 0), (6.2, 1.3, .5), wood, .05), r['p'], r['r'], z)
    for i in range(6): x = -5 + i * 2; put(lathe('tt', [(0, 0), (.5, .15), (.72, .7), (.72, 7.6), (.64, 7.6), (.64, .7), (0, .12)], glass), (r['p'][0] + x * math.cos(r['r']), r['p'][1] - x * math.sin(r['r'])), 0, .6)
    put(lathe('ws', [(0, 0), (1.7, 0), (1.8, .2), (1.8, 5.4), (1.2, 6.4), (.8, 6.6), (.8, 7.6), (0, 7.7)], mat('pe', (.8, .85, .86), .4, 0, .4)), PL['wash']['p'], 0)
    for q in PL['flask']: put(lathe('ff', [(0, 0), (2.6, 0), (2.75, .2), (.75, 4.4), (.7, 6.2), (.62, 6.2), (.66, 4.4), (2.6, .25), (0, .15)], glass, k=q['k']), q['p'], 0)
# 灯光：左后大柔光窗（冷）、右后窄条（暖）、顶部弱补光
def area(n, loc, to, sx, sy, e, col): L = bpy.data.lights.new(n, 'AREA'); L.shape = 'RECTANGLE'; L.size = sx * K; L.size_y = sy * K; L.energy = e; L.color = col; o = bpy.data.objects.new(n, L); C.objects.link(o); o.location = Vector(loc) * K; o.rotation_euler = (Vector(to) * K - o.location).to_track_quat('-Z', 'Y').to_euler(); return o
key = area('key', (-34, 46, 40), (0, 0, 2), 26, 34, 1500, (.86, .94, 1)); rim = area('rim', (46, 34, 26), (0, 0, 3), 5, 30, 420, (1, .80, .58)); top = area('top', (0, -30, 70), (0, 0, 0), 60, 60, 330, (.8, .9, 1)); hard = area('hard', (-17, 30, 24), (0, 0, 1.5), 3.2, 3.2, 300, (1, .95, .88)); hard.visible_camera = False; key.visible_camera = mode == 'pano'; rim.visible_camera = mode == 'pano'; top.visible_camera = False
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .035, .05, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
S.render.engine = 'CYCLES'; cy = S.cycles; cy.use_denoising = True; cy.max_bounces = 20; cy.transmission_bounces = 16; cy.caustics_refractive = True; cy.caustics_reflective = mode == 'light'; cy.blur_glossy = .3; cy.sample_clamp_indirect = 30 if mode == 'light' else 10; S.view_settings.view_transform = 'Standard'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); C.objects.link(cam); S.camera = cam
def go(f, w, h, n, fmt='OPEN_EXR'): S.render.resolution_x, S.render.resolution_y, cy.samples = w, h, n; S.render.image_settings.file_format = fmt; S.render.filepath = f'{OUT}/{f}'; bpy.ops.render.render(write_still=True)
N = int(os.environ.get('N', 64))
if mode == 'pano':
    for o in NEAR: o.hide_render = True
    cam.data.type = 'PANO'; cam.data.panorama_type = 'EQUIRECTANGULAR'; cam.location = (0, 0, .35); cam.rotation_euler = (R(90), 0, 0); W = int(os.environ.get('W', 4096)); go('pano', W, W // 2, N)
if mode == 'light':      # 台面正投影，范围见 place.json：含器材投影与焦散
    for o in NEAR: o.visible_camera = False
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = PL['light']['w'] * K; cam.location = (PL['light']['cx'] * K, -PL['light']['cz'] * K, 9); cam.data.clip_end = 20; cy.sample_clamp_indirect = 0; go('light_' + os.environ['STATE'], int(os.environ.get('W', 2048)), int(os.environ.get('W', 2048)) * 1396 // 2048, N)
if mode == 'look':
    S.view_settings.view_transform = 'AgX'; cam.data.lens = 60; cam.location = (.35, -2.6, .85); cam.rotation_euler = (Vector((.02, 0, .42)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 2.6; cam.data.dof.aperture_fstop = 1.2; go('look.png', 1120, 630, N, 'PNG')
