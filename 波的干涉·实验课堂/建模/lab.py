"""blender 5.3：搭建实验室，输出全景（昼/夜）、桌面与桌上陈设的烘焙。单位米，Z 向上。
   python lab.py pano|bake|look day|night"""
import bpy, os, math, sys, random; from mathutils import Vector, Matrix
A = os.environ.get('WORK', os.getcwd()); mode, tod = sys.argv[1], sys.argv[2]; random.seed(5); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
P = lambda *a: os.path.join(A, *a); R = math.radians; TABLE = .82; X0, X1, Y0, Y1, H = -2.75, 4.6, -3.6, 3.5, 3.05
def mat(n, col=(.8, .8, .8), rough=.5, metal=0, tex=None, scale=1, bump=.6, tint=None, emit=0, trans=0, calm=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if tex:
        tc = T.nodes.new('ShaderNodeTexCoord'); mp = T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; T.links.new(tc.outputs['UV'], mp.inputs[0])
        def im(k, cs):
            f = P('ph/tex', f'{tex}_{k}.jpg')
            if not os.path.exists(f): return
            n = T.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f, check_existing=True); n.image.colorspace_settings.name = cs; T.links.new(mp.outputs[0], n.inputs[0]); return n
        d = im('Diffuse', 'sRGB'); o = d.outputs[0]
        if tint: x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; T.links.new(o, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); o = x.outputs[2]
        if calm: x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[0].default_value = calm[3]; T.links.new(o, x.inputs[6]); x.inputs[7].default_value = (*calm[:3], 1); o = x.outputs[2]
        T.links.new(o, b.inputs['Base Color']); r = im('Rough', 'Non-Color'); r and T.links.new(r.outputs[0], b.inputs['Roughness']); g = im('nor_gl', 'Non-Color')
        if g: k = T.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value = bump; T.links.new(g.outputs[0], k.inputs[1]); T.links.new(k.outputs[0], b.inputs['Normal'])
    return m
def imgmat(n, f, rough=.7): m = mat(n, rough=rough); T = m.node_tree; i = T.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(P(f)); T.links.new(i.outputs[0], T.nodes['Principled BSDF'].inputs['Base Color']); return m
def box(n, lo, hi, m, bev=.004, uv=1):
    me = bpy.data.meshes.new(n); x0, y0, z0 = lo; x1, y1, z1 = hi; v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; me.from_pydata(v, [], f); u = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        a = max(range(3), key=lambda i: abs(p.normal[i]))
        for l in p.loop_indices: c = me.vertices[me.loops[l].vertex_index].co; u.data[l].uv = [(c.y, c.z), (c.x, c.z), (c.x, c.y)][a]
    o = bpy.data.objects.new(n, me); C.objects.link(o); me.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return o
def quad(n, w, h, m, M_): me = bpy.data.meshes.new(n); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], 'uv', q) for i, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; me.materials.append(m); o = bpy.data.objects.new(n, me); o.matrix_world = M_; C.objects.link(o); return o
CACHE = {}
def ph(a, loc, rot=0, scale=1, pick=None, z0=True):
    """放一件扫描模型：底面中心落在 loc"""
    if a not in CACHE:
        b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=P('ph', a, a + '.gltf')); N = [o for o in bpy.data.objects if o not in b]; bpy.context.view_layer.update(); L = [(o.data, o.matrix_world.copy(), o.name) for o in N if o.type == 'MESH']; [bpy.data.objects.remove(o) for o in N]; CACHE[a] = L
    L = [q for q in CACHE[a] if not pick or pick(q[2])]; pts = [m @ v.co for d, m, _ in L for v in d.vertices]; lo = Vector(map(min, zip(*pts))); hi = Vector(map(max, zip(*pts))); c = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)); print('SIZE', a, [round(v, 2) for v in (hi - lo) * scale]); M_ = Matrix.Translation(loc) @ Matrix.Rotation(R(rot), 4, 'Z') @ Matrix.Scale(scale, 4) @ Matrix.Translation(-c); out = []
    for d, m, n in L: o = bpy.data.objects.new(n, d); o.matrix_world = M_ @ m; C.objects.link(o); out.append(o)
    return out
wall = mat('wall', (.80, .79, .74), .88); dado = mat('dado', (.30, .43, .42), .55); floor = mat('floor', tex='laminate_floor_02', scale=.55, bump=.5); white = mat('white', (.78, .79, .78), .35); wood = mat('wood', tex='wood_table', scale=.75, bump=.3, tint=(1.75, 1.8, 1.75), calm=(.36, .22, .125, .5)); steel = mat('steel', (.55, .57, .58), .32, 1); black = mat('black', (.035, .04, .042), .45); epoxy = mat('epoxy', (.10, .135, .145), .3)
# 房间
box('floor', (X0, Y0, -.1), (X1, Y1, 0), floor, 0); box('ceil', (X0, Y0, H), (X1, Y1, H + .1), white, 0)
for n, a, b in (('back', (X0, Y1, 0), (X1, Y1 + .15, H)), ('front', (X0, Y0 - .15, 0), (X1, Y0, H)), ('right', (X1, Y0, 0), (X1 + .15, Y1, H))): box(n, a, b, wall, 0)
box('d1', (X0, Y1 - .012, .1), (X1, Y1, 1.05), dado, 0); box('d2', (X1 - .012, Y0, .1), (X1, Y1, 1.05), dado, 0); box('d3', (X0, Y0, .1), (X1, Y0 + .012, 1.05), dado, 0)
for a, b in (((X0, Y1 - .03, 0), (X1, Y1, .1)), ((X1 - .03, Y0, 0), (X1, Y1, .1)), ((X0, Y0, 0), (X1, Y0 + .03, .1))): box('sk', a, b, white)
box('w0', (X0 - .22, Y0, 0), (X0, Y1, .92), wall, 0); box('w1', (X0 - .22, Y0, 2.72), (X0, Y1, H), wall, 0); ys = [-3.6, -3.1, -1.45, -1.0, .65, 1.1, 2.75, 3.5]
for i in range(0, 8, 2): box('wp', (X0 - .22, ys[i], .92), (X0, ys[i + 1], 2.72), wall, 0)
for i in (1, 3, 5):
    a, b = ys[i], ys[i + 1]; box('sill', (X0 - .22, a - .06, .89), (X0 + .1, b + .06, .925), white)
    for y in (a, (a + b) / 2 - .025, b - .05): box('fr', (X0 - .14, y, .92), (X0 - .08, y + .05, 2.72), white)
    for z in (.92, 2.05, 2.67): box('fr', (X0 - .14, a, z), (X0 - .08, b, z + .05), white)
# 主实验台
def table(name, x, y, w, d, h, top, legs):
    o = [box(name, (x - w / 2, y - d / 2, h - .04), (x + w / 2, y + d / 2, h), top, .006)]; o += [box(name + 'a', (x - w / 2 + .06, y - d / 2 + .06, h - .12), (x + w / 2 - .06, y + d / 2 - .06, h - .04), legs)]
    for sx in (-1, 1):
        for sy in (-1, 1): X, Y = x + sx * (w / 2 - .09), y + sy * (d / 2 - .09); o.append(box(name + 'l', (X - .03, Y - .03, 0), (X + .03, Y + .03, h - .04), legs))
    return o
MAIN = table('main', 0, 0, 2.1, 1.12, TABLE, wood, steel)
# 学生实验桌、方凳
for x, y in ((-1.3, 2.05), (.75, 2.05), (2.9, 2.05), (2.95, .15), (2.95, -1.75), (.7, -2.2), (-1.3, -2.2)):
    table('st', x, y, 1.45, .62, .76, epoxy, steel)
    for dx in (-.36, .36): ph('metal_stool_01', (x + dx + random.uniform(-.05, .05), y - .56 * (1 if y > 0 else -1) + random.uniform(-.05, .05), 0), random.uniform(0, 90), .72)
ph('chemistry_set', (.75, 2.08, .76), 180); ph('bunsen_burner', (-1.65, 2.1, .76), 20); ph('vintage_microscope', (-1.05, 2.12, .76), 160); ph('classic_laptop', (2.8, 2.1, .76), 185, .62); ph('retro_multimeter', (3.35, 2.1, .76), 170); ph('vintage_radio_transceiver', (2.95, .15, .76), -90, .7); ph('vintage_microscope', (2.8, -1.7, .76), -70); ph('cardboard_box_01', (3.2, -2.0, .76), 15, .5)
# 后墙：柜、书架、挂图、钟
ph('steel_frame_shelves_01', (-1.95, 3.2, 0), 0, .1); ph('drawer_cabinet', (-.7, 3.2, 0), 0); ph('wooden_display_shelves_01', (.55, 3.28, 0), 90); ph('steel_frame_shelves_01', (3.75, 3.2, 0), 0, .1); ph('modern_wooden_cabinet', (2.1, 3.2, 0), 0)
ph('book_encyclopedia_set_01', (-1.95, 3.18, 1.17), 0, .95); ph('potted_plant_02', (2.75, 3.15, .68), 0, .62); ph('chemistry_set', (1.75, 3.2, .68), 0, .9); ph('binder_notebook', (-.7, 3.15, 1.0), 10, .8); ph('cardboard_box_01', (3.75, 3.2, 1.2), 5, .55); ph('potted_plant_01', (-2.3, 2.6, 0), 0, 1.0); ph('potted_plant_01', (4.15, -3.1, 0), 90, .95); ph('potted_plant_04', (X0 + .02, .1, .925), 0, .9); ph('potted_plant_04', (X0 + .02, -.5, .925), 60, .75)
def poster(f, x, z, w, side='b', y=0): m = imgmat(f, f); h = w * 1270 / 900; M_ = Matrix.Translation((x, Y1 - .02, z)) if side == 'b' else Matrix.Translation((X1 - .02, y, z)) @ Matrix.Rotation(R(-90), 4, 'Z'); quad(f, w, h, m, M_)
poster('p2.png', .62, 2.18, .66); poster('p1.png', 1.55, 1.98, .66); poster('p3.png', 2.35, 1.98, .66); ck = ph('wall_clock', (0, 0, 0)); [setattr(o, 'matrix_world', Matrix.Translation((-.45, Y1 - .04, 2.35)) @ Matrix.Scale(1.15, 4) @ o.matrix_world) for o in ck]
poster('p1.png', 0, 1.9, .75, 'r', 1.6); poster('p3.png', 0, 1.9, .75, 'r', .6); box('door', (X1 - .05, -1.5, 0), (X1, -.55, 2.1), mat('door', (.36, .24, .15), .5)); box('knob', (X1 - .11, -1.42, 1.0), (X1 - .05, -1.36, 1.12), steel)
bb = imgmat('bb', 'bb.png', .8); quad('bb', 3.6, 1.12, bb, Matrix.Translation((.9, Y0 + .03, 1.6)) @ Matrix.Rotation(R(180), 4, 'Z')); fr = mat('bbf', (.45, .30, .17), .5)
for a, b in (((-.95, Y0, 2.16), (2.75, Y0 + .05, 2.21)), ((-.95, Y0, .99), (2.75, Y0 + .10, 1.04))): box('bf', a, b, fr)
ph('standing_chalkboard_01', (3.7, -2.9, 0), 220)
# 灯
panels = [box('lp', (x - .6, y - .08, H - .09), (x + .6, y + .08, H - .05), mat('lamp', (1, .97, .92), .5, emit=0 if tod == 'night' else 4.5), .01) for x in (-.9, 1.2, 3.3) for y in (-1.8, .2, 2.2)]
PEND = ph('modern_ceiling_lamp_01', (0, .05, H - .952), 0, 1.0)
# 桌上陈设（运行时为真实网格）
PROPS = ph('vintage_microscope', (-.74, .24, TABLE), 35) + ph('binder_notebook', (-.70, -.27, TABLE), 96, .62) + ph('retro_multimeter', (.70, .20, TABLE), -28) + ph('potted_plant_04', (.90, .43, TABLE), 40, .8) + ph('clipboard', (.72, -.28, TABLE), 172)
pen = lambda n, x, y, r, z=0: ph('stationery_supplies', (x, y, TABLE + z), r, .95, lambda k: k.endswith(n))
PROPS += pen('pencilcup', -.36, .47, 30) + pen('eraser', -.50, .20, 25) + pen('pen_blue', -.53, -.20, 78) + pen('pencil_used', .50, .40, -20)
for n, l, a, t in (('pencil_new_a', .194, 20, 76), ('pencil_new_b', .17, 150, 74), ('pen_red', .141, 265, 72), ('pencil_old', .094, 205, 66)):      # 插在笔筒里
    o = ph('stationery_supplies', (0, 0, 0), 0, .95, lambda k: k.endswith(n)); q = Matrix.Translation((-.36, .47, TABLE + .008 + l * .47 * math.sin(R(t)))) @ Matrix.Rotation(R(a), 4, 'Z') @ Matrix.Rotation(R(-t), 4, 'Y') @ Matrix.Translation((.006, 0, 0)); [setattr(k, 'matrix_world', q @ k.matrix_world) for k in o]; PROPS += o
# 天光
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; T = w.node_tree; bg = T.nodes['Background']
if tod == 'day':
    e = T.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(P('ph/hdri/suburban_soccer_park.hdr')); T.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 5.0; q = bpy.data.lights.new('sun', 'SUN'); q.energy = 15; q.angle = R(.8); q.color = (1, .91, .78); o = bpy.data.objects.new('sun', q); C.objects.link(o); d = Vector((2.65, -.75, -1.62)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    for i in (1, 3, 5): p = bpy.data.lights.new('portal', 'AREA'); p.shape = 'RECTANGLE'; p.size = ys[i + 1] - ys[i]; p.size_y = 1.8; p.energy = 1; p.cycles.is_portal = True; o = bpy.data.objects.new('portal', p); o.matrix_world = Matrix.Translation((X0 - .23, (ys[i] + ys[i + 1]) / 2, 1.82)) @ Vector((1, 0, 0)).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); C.objects.link(o)
else:
    bg.inputs[0].default_value = (.10, .19, .38, 1); bg.inputs[1].default_value = .22; p = bpy.data.lights.new('spot', 'SPOT'); p.energy = 95; p.spot_size = R(78); p.spot_blend = .75; p.shadow_soft_size = .07; p.color = (1, .86, .66); o = bpy.data.objects.new('spot', p); o.location = (0, .05, 2.05); C.objects.link(o)
S.render.engine = 'CYCLES'; cy = S.cycles; cy.use_denoising = True; cy.sample_clamp_indirect = 8; cy.max_bounces = 7; cy.caustics_reflective = cy.caustics_refractive = False; S.view_settings.view_transform = 'Standard'; S.render.threads_mode = 'AUTO'
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera = cam
def go(f, w, h, n, fmt='OPEN_EXR'): S.render.resolution_x, S.render.resolution_y, cy.samples = w, h, n; S.render.image_settings.file_format = fmt; S.render.filepath = P(f); bpy.ops.render.render(write_still=True)
if mode == 'look1':
    S.view_settings.view_transform = 'AgX'; cam.data.lens = 40; cam.location = (-.1, -.75, 1.35); cam.rotation_euler = (Vector((-.3, .4, .86)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); go('look1.png', 800, 450, 16, 'PNG')
if mode == 'look':
    S.view_settings.view_transform = 'AgX'; cam.data.lens = 24; cam.location = (.25, -1.45, 1.75); cam.rotation_euler = (Vector((0, .35, .8)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); go(f'look_{tod}.png', 900, 506, 32, 'PNG'); cam.location = (-.9, -3.1, 1.75); cam.data.lens = 20; cam.rotation_euler = (Vector((.8, 2, 1.0)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); go(f'look2_{tod}.png', 900, 506, 32, 'PNG')
if mode == 'pano':
    for o in MAIN + PROPS: o.visible_camera = False
    cam.data.type = 'PANO'; cam.data.panorama_type = 'EQUIRECTANGULAR'; cam.location = (0, 0, TABLE + .35); cam.rotation_euler = (R(90), 0, 0); go(f'pano_{tod}', int(os.environ.get('W', 4096)), int(os.environ.get('W', 4096)) // 2, int(os.environ.get('N', 96)))
if mode == 'bake':
    import numpy as np, json; N = int(os.environ.get('N', 96)); cy.use_denoising = False
    def join(L, n, cap=0):
        bpy.ops.object.select_all(action='DESELECT'); new = []
        for o in L: k = o.copy(); k.data = o.data.copy(); C.objects.link(k); new.append(k); k.select_set(True)
        bpy.context.view_layer.objects.active = new[0]
        for k in new:
            if k.data.uv_layers: k.data.uv_layers[0].name = 'UVMap'; [k.data.uv_layers.remove(u) for u in list(k.data.uv_layers)[1:]]
        for k in new: bpy.context.view_layer.objects.active = k; [bpy.ops.object.modifier_apply(modifier=m.name) for m in list(k.modifiers)]
        for k in new:      # 每件减面到 cap 以内
            t = sum(len(p.vertices) - 2 for p in k.data.polygons); c = cap * (3 if 'plant' in k.name else 1) if cap > 100 else cap * t ** .5     # cap<100：按 √面数 收缩
            if cap and t > c: m = k.modifiers.new('d', 'DECIMATE'); m.ratio = c / t; bpy.context.view_layer.objects.active = k; bpy.ops.object.modifier_apply(modifier='d')
        bpy.context.view_layer.objects.active = new[0]; bpy.ops.object.join(); o = bpy.context.active_object; o.name = n; bpy.ops.object.transform_apply(); [setattr(q, 'hide_render', True) for q in L]; return o
    def bake(o, n, w, h, dec=1, ang=66, passes='LA', fix=None):
        if dec < 1: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = dec; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')
        o.data.uv_layers.new(name='bake'); o.data.uv_layers.active = o.data.uv_layers['bake']; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=R(ang), island_margin=.0025); bpy.ops.object.mode_set(mode='OBJECT'); fix and fix(o); im = bpy.data.images.new(n, w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
        for s in o.material_slots:
            T = s.material.node_tree
            for q in [q for q in T.nodes if q.type == 'TEX_IMAGE' and not q.inputs[0].links]: u = T.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; T.links.new(u.outputs[0], q.inputs[0])
            for q in [q for q in T.nodes if q.type == 'TEX_COORD']:
                u = T.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'
                for l in list(q.outputs['UV'].links): T.links.new(u.outputs[0], l.to_socket)
            i = T.nodes.new('ShaderNodeTexImage'); i.image = im; T.nodes.active = i
        b = S.render.bake; b.margin = 8      # L 光照（不含颜色） A 固有色 G 高光 E 自发光；在 pack.py 里分别降噪后合成
        for q in passes:
            cy.samples = N if q in 'LG' else 4; b.use_pass_direct = b.use_pass_indirect = q in 'LG'; b.use_pass_color = q in 'AG'; bpy.ops.object.bake(type={'L': 'DIFFUSE', 'A': 'DIFFUSE', 'G': 'GLOSSY', 'E': 'EMIT'}[q], use_clear=True); im.filepath_raw = P(f'{n}_{tod}.{q}.exr'); im.file_format = 'OPEN_EXR'; im.save()
        return o
    T1 = join(MAIN, 'tableJ'); P1 = join(PROPS, 'propsJ', 5000)
    P1.data.calc_loop_triangles(); print('props tris', len(P1.data.loop_triangles)); 
    def flat(o):      # 台面独占贴图下方 80%，其余面收进上方
        u = o.data.uv_layers['bake'].data
        for p in o.data.polygons:
            top = p.normal.z > .95 and p.center.z > TABLE - .004
            for l in p.loop_indices: c = o.data.vertices[o.data.loops[l].vertex_index].co; u[l].uv = ((c.x + 1.05) / 2.1, (c.y + .56) / 1.12 * .8) if top else (u[l].uv[0], .81 + .19 * u[l].uv[1])
    bake(T1, 'table', *((3072, 2048) if tod == 'day' else (1536, 1024)), 1, 40, 'LA', flat); bake(P1, 'props', *((2048, 2048) if tod == 'day' else (1024, 1024)), 1, 66, 'LAG')
    if tod == 'day':
        for o, n in ((T1, 'table'), (P1, 'props')):
            me = o.data; me.calc_loop_triangles(); u = me.uv_layers['bake'].data; co = np.array([v.co for v in me.vertices]); V, I, D = [], [], {}
            for t in me.loop_triangles:
                for l in t.loops:
                    v = me.loops[l].vertex_index; q = (v, round(u[l].uv[0] * 8191), round(u[l].uv[1] * 8191)); D.setdefault(q, len(D)); I.append(D[q])
            K = np.array(list(D.keys())); np.savez(P(n + '.npz'), pos=co[K[:, 0]], uv=K[:, 1:] / 8191, idx=np.array(I)); print(n, 'verts', len(K), 'tris', len(I) // 3)
