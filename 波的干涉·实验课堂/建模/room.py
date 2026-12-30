"""教室（声场实验用）：地面、墙面、陈设三张烘焙图 + 网格。  WORK=<素材目录> python room.py day|night|look"""
import sys, os; tod = sys.argv[1]; look = tod == 'look'; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lab.py'), encoding='utf8').read(); sys.argv = ['lab.py', 'none', 'day' if look else tod]; exec(src.split('# 房间')[0]); BK = src[src.index("if mode == 'bake':"):].split('    T1 = join')[0]; tod = sys.argv[2]
X0, X1, Y0, Y1, H = -8.25, 8.25, -5.2, 5.6, 3.5
floor = mat('floor', tex='terrazzo_tiles', scale=.42, bump=.25, tint=(1.35, 1.5, 1.6), calm=(.60, .64, .62, .5)); wall = mat('wallr', (.80, .79, .73), .9); green = mat('green', (.27, .44, .41), .5); white = mat('white', (.8, .81, .8), .35); frame = mat('frame', (.46, .30, .16), .45); steel = mat('steel', (.55, .57, .58), .3, 1); bbm = imgmat('bbm', 'bb.png', .75); cork = mat('cork', (.42, .27, .15), .9); red = mat('red', (.55, .03, .05), .6)
SH, PR = [], []
def Q(n, w, h, m, x, y, z, rz): o = quad(n, w, h, m, Matrix.Translation((x, y, z)) @ Matrix.Rotation(R(rz), 4, 'Z')); return o     # 朝向 -Y 的面，绕 Z 旋转
def sb(*a, **k): SH.append(box(*a, **k))
me = bpy.data.meshes.new('fl'); me.from_pydata([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name='UVMap'); [setattr(u.data[i], 'uv', (v.co.x, v.co.y)) for i, v in enumerate(me.vertices)]; me.materials.append(floor); FL = bpy.data.objects.new('fl', me); C.objects.link(FL)
W, D, cx, cy_ = X1 - X0, Y1 - Y0, 0, (Y0 + Y1) / 2
SH += [Q('far', W, H, wall, 0, Y1, H / 2, 0), Q('near', W, H, wall, 0, Y0, H / 2, 180), Q('right', D, H, wall, X1, cy_, H / 2, -90)]
SH += [Q('fd', W, .95, green, 0, Y1 - .012, .575, 0), Q('rd', D, .95, green, X1 - .012, cy_, .575, -90), Q('fs', W, .1, frame, 0, Y1 - .02, .05, 0), Q('rs', D, .1, frame, X1 - .02, cy_, .05, -90)]
# 窗墙（左）：三扇大窗
wy = [(-4.3, -1.6), (-1.05, 1.65), (2.2, 4.9)]; z0, z1 = .95, 2.95; edges = [Y0] + [v for p in wy for v in p] + [Y1]
def lw(a, b, c, d, m=wall, x=X0): o = Q('lw', b - a, d - c, m, x, (a + b) / 2, (c + d) / 2, 90); SH.append(o)
for i in range(0, 8, 2): lw(edges[i], edges[i + 1], 0, H)
for a, b in wy: lw(a, b, 0, z0); lw(a, b, z1, H)
lw(Y0, Y1, .1, .95, green, X0 + .012); lw(Y0, Y1, 0, .1, frame, X0 + .02)
sky = mat('out', (1, 1, 1), 1); T = sky.node_tree; b = T.nodes['Principled BSDF']; e = T.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(P('ph/hdri/suburban_soccer_park.hdr')); g = T.nodes.new('ShaderNodeNewGeometry'); k = T.nodes.new('ShaderNodeVectorMath'); k.operation = 'SUBTRACT'; k.inputs[1].default_value = (0, 0, 1.7); T.links.new(g.outputs['Position'], k.inputs[0]); T.links.new(k.outputs[0], e.inputs[0]); em = T.nodes.new('ShaderNodeEmission'); T.links.new(e.outputs[0], em.inputs[0]); em.inputs[1].default_value = 2.2 if tod == 'day' else .03; T.links.new(em.outputs[0], T.nodes['Material Output'].inputs[0])
for a, b in wy:
    lw(a, b, z0, z1, sky, X0 - .17); sb('sill', (X0 - .2, a - .06, z0 - .04), (X0 + .13, b + .06, z0), white); sb('jt', (X0 - .2, a, z1 - .02), (X0, b, z1), white, 0); sb('ja', (X0 - .2, a, z0), (X0, a + .02, z1), white, 0); sb('jb', (X0 - .2, b - .02, z0), (X0, b, z1), white, 0); n = 3
    for i in range(n + 1): y = a + (b - a - .06) * i / n; sb('fr', (X0 - .13, y, z0), (X0 - .06, y + .06, z1), white, .006)
    for z in (z0, z0 + 1.35, z1 - .06): sb('fr', (X0 - .13, a, z), (X0 - .06, b, z + .06), white, .006)
# 黑板、讲台、投影幕、挂钟、挂图、公告栏、门
SH.append(Q('bb', 5.0, 1.42, bbm, -.6, Y1 - .05, 1.78, 0))
for a, b in (((-3.16, Y1 - .07, 1.0), (1.96, Y1, 1.07)), ((-3.16, Y1 - .07, 2.49), (1.96, Y1, 2.56)), ((-3.16, Y1 - .07, 1.0), (-3.09, Y1, 2.56)), ((1.89, Y1 - .07, 1.0), (1.96, Y1, 2.56)), ((-3.1, Y1 - .16, .98), (1.9, Y1, 1.01))): sb('bf', a, b, frame, .008)
for f, x, w in (('p1.png', 3.0, .82), ('p2.png', 4.05, .82), ('p3.png', 5.1, .82)): SH.append(Q(f, w, w * 1.411, imgmat(f + 'r', f), x, Y1 - .03, 1.86, 0))
for y, f in ((-2.6, 'p2.png'), (-1.6, 'p3.png'), (-.6, 'p1.png')): SH.append(Q(f, .72, 1.016, imgmat(f + 's', f), X1 - .04, y, 1.8, -90))
sb('nb', (X1 - .03, -3.2, 1.12), (X1, 0, 2.5), cork, .004)
for a, b in (((X1 - .05, -3.25, 1.08), (X1, .05, 1.13)), ((X1 - .05, -3.25, 2.49), (X1, .05, 2.54)), ((X1 - .05, -3.25, 1.08), (X1, -3.2, 2.54)), ((X1 - .05, 0, 1.08), (X1, .05, 2.54))): sb('nf', a, b, frame, .006)
door = mat('door', (.40, .26, .15), .45); sb('door', (X1 - .05, 3.6, 0), (X1, 4.6, 2.15), door, .01); sb('dg', (X1 - .055, 3.95, 1.35), (X1 - .03, 4.25, 1.95), mat('dg', (.5, .6, .62), .1), 0); sb('kn', (X1 - .11, 3.68, 1.0), (X1 - .05, 3.74, 1.14), steel)
for a, b in (((X1 - .07, 3.5, 0), (X1, 3.6, 2.25)), ((X1 - .07, 4.6, 0), (X1, 4.7, 2.25)), ((X1 - .07, 3.5, 2.15), (X1, 4.7, 2.25))): sb('df', a, b, white, .008)
sb('dais', (-3.6, Y1 - 1.15, 0), (2.4, Y1, .14), mat('dais', tex='laminate_floor_02', scale=.6, bump=.4), .015)
ck = ph('wall_clock', (0, 0, 0)); [setattr(o, 'matrix_world', Matrix.Translation((-.6, Y1 - .04, 2.95)) @ Matrix.Scale(1.4, 4) @ o.matrix_world) for o in ck]; PR += ck
# 讲桌
wd = mat('wd', tex='wood_table', scale=.8, bump=.2, tint=(1.7, 1.7, 1.6)); PR += [box('pd', (1.0, Y1 - 1.0, .14), (2.1, Y1 - .45, 1.02), wd, .012), box('pt', (.95, Y1 - 1.04, 1.02), (2.15, Y1 - .41, 1.06), frame, .008)]; PR += ph('binder_notebook', (1.35, Y1 - .72, 1.06), 80, .7) + ph('potted_plant_04', (1.9, Y1 - .7, 1.06), 0, .8)
# 靠边码放的课桌椅
for i in range(5):
    y = -4.1 + i * 1.75
    for sx in (-1, 1):
        if sx > 0 and i == 4: continue
        PR += ph('SchoolDesk_01', (sx * 7.72, y, 0), 90 * sx + random.uniform(-3, 3), 1) + ph('SchoolChair_01', (sx * 7.18, y + random.uniform(-.06, .06), 0), -90 * sx + random.uniform(-9, 9), .92)
PR += ph('painted_wooden_cabinet', (5.0, Y1 - .3, 0), 0, 1) + ph('modern_wooden_cabinet', (3.45, Y1 - .3, 0), 0, 1) + ph('potted_plant_02', (3.2, Y1 - .3, .68), 0, .62) + ph('vintage_microscope', (5.0, Y1 - .3, 1.18), 200) + ph('potted_plant_01', (-7.7, 5.1, 0), 0, 1.1) + ph('potted_plant_01', (7.6, 5.1, 0), 50, 1.1) + ph('drawer_cabinet', (-4.7, Y1 - .3, 0), 0) + ph('cardboard_box_01', (-4.9, Y1 - .3, 1.0), 12, .55) + ph('standing_chalkboard_01', (-6.1, 4.75, 0), 20)
# 顶灯（烘焙时照明，俯看时不显示）
ce = box('ceil', (X0, Y0, H), (X1, Y1, H + .1), white, 0); LP = [box('lp', (x - .75, y - .1, H - .1), (x + .75, y + .1, H - .06), mat('lamp', (1, .96, .9), .5, emit=.9 if tod == 'night' else 5), .01) for x in (-5, 0, 5) for y in (-3, .2, 3.4)]
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; T = w.node_tree; bg = T.nodes['Background']
if tod == 'day':
    for a, b in wy: p = bpy.data.lights.new('win', 'AREA'); p.shape = 'RECTANGLE'; p.size = b - a; p.size_y = 2; p.energy = 330; p.color = (.86, .94, 1); o = bpy.data.objects.new('win', p); o.matrix_world = Matrix.Translation((X0 - .05, (a + b) / 2, 1.95)) @ Vector((1, 0, -.12)).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); C.objects.link(o)
    q = bpy.data.lights.new('sun', 'SUN'); q.energy = 11; q.angle = R(.8); q.color = (1, .90, .76); o = bpy.data.objects.new('sun', q); C.objects.link(o); o.rotation_euler = Vector((2.4, -.55, -1.75)).to_track_quat('-Z', 'Y').to_euler(); [setattr(o, 'visible_shadow', False) for o in SH if o.data.materials[0].name == 'out']
else: bg.inputs[0].default_value = (.1, .19, .38, 1); bg.inputs[1].default_value = .2
S.render.engine = 'CYCLES'; cy = S.cycles; cy.use_denoising = True; cy.sample_clamp_indirect = 8; cy.max_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; S.view_settings.view_transform = 'Standard'
if look:
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera = cam; ce.visible_camera = False; [setattr(o, 'visible_camera', False) for o in LP]; [setattr(o, 'visible_camera', False) for o in SH if o.name.startswith('near')]
    S.view_settings.view_transform = 'AgX'; cam.data.lens = 38; cam.location = (0, -13.5, 7.2); cam.rotation_euler = (Vector((0, .3, .5)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.render.resolution_x, S.render.resolution_y = 960, 540; cy.samples = 24; S.render.filepath = P('look_room.png'); bpy.ops.render.render(write_still=True); sys.exit()
mode = 'bake'; exec(BK); F1, S1, P1 = join([FL], 'fJ'), join(SH, 'sJ'), join(PR, 'pJ', 15); [setattr(o, 'visible_shadow', False) for o in []]
sz = 2048 if tod == 'day' else 1024; P1.data.calc_loop_triangles(); print('room props', len(P1.data.loop_triangles)); F1.data.uv_layers.new(name='bake'); bu = F1.data.uv_layers['bake'].data; [setattr(bu[l], 'uv', ((F1.data.vertices[F1.data.loops[l].vertex_index].co.x - X0) / W, (F1.data.vertices[F1.data.loops[l].vertex_index].co.y - Y0) / D)) for l in range(4)]
BK2 = BK.replace("bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project", "n != 'rfloor' and bpy.ops.mesh.select_all(action='SELECT') and bpy.ops.uv.smart_project").replace("o.data.uv_layers.new(name='bake');", "n != 'rfloor' and o.data.uv_layers.new(name='bake');"); exec(BK2)
part_ = os.environ.get('ONLY')
if not part_: bake(F1, 'rfloor', sz, sz * 2 // 3, 1); bake(S1, 'rshell', sz, sz, 1, 30, 'LAE')
bake(P1, 'rprops', sz, sz, 1, 66, 'LAG')
if tod == 'day':
    for o, n in ((S1, 'rshell'), (P1, 'rprops'))[1 if part_ else 0:]:
        me = o.data; me.calc_loop_triangles(); u = me.uv_layers['bake'].data; co = np.array([v.co for v in me.vertices]); I, D_ = [], {}
        for t in me.loop_triangles:
            for l in t.loops: v = me.loops[l].vertex_index; q = (v, round(u[l].uv[0] * 8191), round(u[l].uv[1] * 8191)); D_.setdefault(q, len(D_)); I.append(D_[q])
        K = np.array(list(D_.keys())); np.savez(P(n + '.npz'), pos=co[K[:, 0]], uv=K[:, 1:] / 8191, idx=np.array(I)); print(n, 'verts', len(K), 'tris', len(I) // 3)
