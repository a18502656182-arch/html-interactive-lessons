# 写实样张《敲瓶与吹瓶》：Blender Cycles 路径追踪渲染脚本（参考用）
# 用法见同目录 README.md。环境光与背景：Poly Haven「university_workshop」4k 全景（CC0）。
from mathutils import Vector
A = dict(a.split('=',1) for a in sys.argv[sys.argv.index('--')+1:])
HDR, OUT = A['hdr'], A['out']; W, H = int(A.get('w',960)), int(A.get('h',540)); SPP = int(A.get('spp',48)); ROT = float(A.get('rot',0)); EXP = float(A.get('exp',0))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
U = 0.05                      # 课件里 1 单位 = 5 厘米
LV = [.15,.33,.51,.69,.87]; GAP = 1.92*U; X = lambda i: (i-2)*GAP
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for key, v in k.items(): b.inputs[key].default_value = v
    return m, b
SQ = float(A.get('squash',0)); HIT = int(A.get('hit',4))
def squash(o):
    for v in o.data.vertices:
        z=v.co.z/U; s=math.sin(math.pi*min(max((z-.12)/3.6,0),1)); a=math.atan2(v.co.y,v.co.x); k=1+SQ*s*math.cos(2*a+.6); v.co.x*=k; v.co.y*=k
def lathe(pts, seg=128, name='o', ripple=None):
    bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in pts]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:]+bm.edges[:], angle=2*math.pi, steps=seg, axis=(0,0,1), cent=(0,0,0))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if ripple: 
        for v in bm.verts:
            if abs(v.co.z-ripple[0]) < 1e-7: d=v.co.xy.length; v.co.z += ripple[1]*math.exp(-d/ripple[3])*math.sin(ripple[2]*d)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
# ---- 瓶子轮廓（与课件一致），外壁→瓶口→内壁，闭合成有厚度的玻璃 ----
arc = [(.66-.36*(t*t*(3-2*t)), 3+.7*t) for t in [i/16 for i in range(17)]]
outer = [(0.001,0),(.55,0),(.63,.04),(.66,.14),(.66,2)] + arc + [(.29,4.3),(.29,4.38),(.345,4.42),(.36,4.5),(.345,4.58),(.29,4.61)]
T = .045
inner = [(.25,4.59),(.245,4.5)] + [(r-T*1.2,z) for r,z in reversed(arc)] + [(.66-T,2),(.66-T,.2),(.6,.13),(.001,.13)]
prof = [(r*U, z*U) for r, z in outer+inner]
glass, gb = mat('玻璃', **{'Base Color':(1,1,1,1),'Roughness':0.0,'IOR':1.52,'Transmission Weight':1.0})
water, wb = mat('水', **{'Base Color':(1,1,1,1),'Roughness':0.0,'IOR':1.333,'Transmission Weight':1.0})
nt = water.node_tree; va = nt.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value = (.22,.70,.90,1); va.inputs['Density'].default_value = float(A.get('wd',55))
nt.links.new(va.outputs[0], nt.nodes['Material Output'].inputs['Volume'])
gnt = glass.node_tree; ga = gnt.nodes.new('ShaderNodeVolumeAbsorption'); ga.inputs['Color'].default_value = (.86,.97,.95,1); ga.inputs['Density'].default_value = 1.5
gnt.links.new(ga.outputs[0], gnt.nodes['Material Output'].inputs['Volume'])
coaster, cb = mat('瓷托', **{'Base Color':(.93,.93,.92,1),'Roughness':.28})
def ripple_cap(r, z, amp, k):
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=96, radius=r)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True)
    for v in bm.verts:
        d = v.co.xy.length; v.co.z = z + amp*math.exp(-d/(r*.9))*math.sin(k*d) + .0009*max(0,(d-r*.8)/(r*.2))**2
    return bm
for i, lv in enumerate(LV):
    g = lathe(prof, name=f'瓶{i+1}'); g.data.materials.append(glass); g.location = (X(i), 0, .0035)
    g.data.cycles if hasattr(g.data,'cycles') else None
    g.visible_shadow = True
    h = (.14 + lv*2.86)*U; r_in = (.66-T+.004)*U
    wpts = [(.001*U,.135*U),(.59*U,.135*U),(r_in,.2*U),(r_in,h-.0006),(r_in-.0003,h)] + [(r_in*(1-k/28),h) for k in range(1,28)] + [(.0001,h)]
    amp = .0011 if i == HIT else .00012
    w = lathe(wpts, seg=160, name=f'水{i+1}', ripple=(h, amp, 300 if i == HIT else 140, r_in*.8)); w.data.materials.append(water); w.location = g.location
    if i == HIT and SQ: squash(g); squash(w)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=.84*U, depth=.007, location=(X(i),0,0)); c = bpy.context.object; c.data.materials.append(coaster)
    bpy.ops.object.shade_smooth()
# ---- 台面：白色石英台，圆角前沿 ----
top, tb = mat('台面', **{'Base Color':(.9,.9,.89,1),'Roughness':.18,'Coat Weight':.4,'Coat Roughness':.05})
tn = top.node_tree; nz = tn.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 400; cr = tn.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.86,.86,.85,1); cr.color_ramp.elements[1].color = (.93,.93,.92,1)
tn.links.new(nz.outputs[0], cr.inputs[0]); tn.links.new(cr.outputs[0], tb.inputs['Base Color'])
bpy.ops.mesh.primitive_cube_add(location=(0,.18,-.02)); t = bpy.context.object; t.scale = (1.4,.45,.02); t.data.materials.append(top)
bv = t.modifiers.new('倒角','BEVEL'); bv.width = .006; bv.segments = 6; bpy.ops.object.shade_smooth()
# ---- 编号（台面上的浅灰色印字） ----
ink, ib = mat('印字', **{'Base Color':(.35,.38,.42,1),'Roughness':.6})
for i in range(5):
    cu = bpy.data.curves.new(f'号{i}', 'FONT'); cu.body = str(i+1); cu.size = .022; cu.align_x = 'CENTER'; cu.extrude = .0002
    o = bpy.data.objects.new(f'号{i}', cu); sc.collection.objects.link(o); o.location = (X(i), -.068, .0002); o.data.materials.append(ink)
# ---- 木锤：刚敲完 ② 号 ----
wood, wdb = mat('木柄', **{'Base Color':(.62,.42,.25,1),'Roughness':.42})
rub, rb = mat('橡胶头', **{'Base Color':(.13,.008,.006,1),'Roughness':.38,'Coat Weight':.2})
hit = Vector((X(HIT)+.046, -.022, .118)); d = Vector((.86,-.36,.36)).normalized()
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.016, location=hit); m = bpy.context.object; m.data.materials.append(rub); bpy.ops.object.shade_smooth()
L = .2; bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.0042, depth=L, location=hit+d*(L/2+.008)); s = bpy.context.object
s.rotation_euler = d.to_track_quat('Z','Y').to_euler(); s.data.materials.append(wood); bpy.ops.object.shade_smooth()
# ---- 光：全景照片 + 窗边柔光（开启焦散） ----
wd = bpy.data.worlds.new('环境'); sc.world = wd; wd.use_nodes = True; wn = wd.node_tree; env = wn.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(HDR)
mp = wn.nodes.new('ShaderNodeMapping'); tc = wn.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(ROT)
wn.links.new(tc.outputs['Generated'], mp.inputs[0]); wn.links.new(mp.outputs[0], env.inputs[0]); wn.links.new(env.outputs[0], wn.nodes['Background'].inputs[0])
bpy.ops.object.light_add(type='AREA', location=(-.45,-.25,.55)); k = bpy.context.object; k.data.energy = 60; k.data.size = .35; k.rotation_euler = (math.radians(50),0,math.radians(-60))
k.data.color = (1,.97,.92)
for o in sc.objects:
    if o.name.startswith(('瓶','水')): o.cycles.is_caustics_caster = True
t.cycles.is_caustics_receiver = True; k.data.cycles.is_caustics_light = True
# ---- 相机：微俯，焦点在③号，大光圈虚化背景 ----
cam = bpy.data.cameras.new('相机'); cam.lens = float(A.get('lens',50)); cam.dof.use_dof = True; cam.dof.aperture_fstop = float(A.get('f',3.2)); co = bpy.data.objects.new('相机', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (float(A.get('cx',.13)), -1.1, .165); co.rotation_euler = (math.radians(88.2), 0, 0)
fo = bpy.data.objects.new('焦点', None); sc.collection.objects.link(fo); fo.location = (X(2), 0, .1); cam.dof.focus_object = fo
if A.get('shot') == 'close':
    cam.lens = 85; cam.dof.aperture_fstop = 2.0; co.location = (X(HIT)+.012, -.5, .25); co.rotation_euler = (math.radians(73), 0, math.radians(1)); fo.location = (X(HIT), -.03, .11); cam.lens = 70
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; r.film_transparent = False
sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 24; sc.cycles.glossy_bounces = 8; sc.cycles.volume_bounces = 4; sc.cycles.caustics_refractive = True; sc.cycles.blur_glossy = .5
sc.cycles.device = 'CPU'; r.threads_mode = 'AUTO'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = EXP
r.image_settings.file_format = 'PNG'; r.filepath = OUT; bpy.ops.render.render(write_still=True)
