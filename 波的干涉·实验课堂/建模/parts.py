"""器材精细建模 → parts.bin / parts.json。单位即课件单位（水槽、绳、管：1 = 1 cm；声场人物与音箱按 4 单位 = 1 m）。Z 向上建模，导出时换成 Y 向上。"""
import bpy, bmesh, math, sys, os, json, numpy as np, random; from mathutils import Vector as V, Matrix as Mx; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; PARTS = {}; cur = None; R = math.radians; random.seed(2)
def part(n): global cur; cur = n; PARTS[n] = []
def add(bm, m, bev=0, seg=2, loc=(0, 0, 0), rot=(0, 0, 0), sm=True, sub=0, ang=35):
    me = bpy.data.meshes.new(cur); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(cur, me); C.objects.link(o); o.location = loc; o.rotation_euler = [R(a) for a in rot]
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(30); b.harden_normals = False
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = sub
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    for p in me.polygons: p.use_smooth = sm
    for x in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=x.name)
    o.select_set(False)
    if sm: [setattr(e, 'use_edge_sharp', False) for e in o.data.edges]; o.data.set_sharp_from_angle(angle=R(ang))
    PARTS[cur].append((o, m)); return o
def box(m, w, d, h, bev=.08, **k): b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(w, d, h), verts=b.verts); return add(b, m, bev, k.pop('seg', 3), **k)
def cyl(m, r, h, r2=None, n=40, bev=.05, **k): b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h); return add(b, m, bev, 2, **k)
def ball(m, r, sc=(1, 1, 1), n=32, **k): b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=n, v_segments=n // 2, radius=r); bmesh.ops.scale(b, vec=sc, verts=b.verts); return add(b, m, **k)
def lathe(m, P, n=56, **k):
    b = bmesh.new(); L = [b.verts.new((x, 0, z)) for x, z in P]; [b.edges.new(L[i:i + 2]) for i in range(len(L) - 1)]; bmesh.ops.spin(b, geom=b.verts[:] + b.edges[:], axis=(0, 0, 1), cent=(0, 0, 0), dvec=(0, 0, 0), angle=2 * math.pi, steps=n); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); return add(b, m, **k)
def torus(m, r, t, n=48, **k): return lathe(m, [(r + t * math.cos(a / 12 * 2 * math.pi), t * math.sin(a / 12 * 2 * math.pi)) for a in range(13)], n, **k)
def screw(x, y, z, rot=(0, 0, 0), r=.24, m='steel'):   # 内六角螺钉
    M = Mx.Rotation(R(rot[2]), 4, 'Z') @ Mx.Rotation(R(rot[1]), 4, 'Y') @ Mx.Rotation(R(rot[0]), 4, 'X'); p = lambda d: V((x, y, z)) + M @ V((0, 0, d)); cyl(m, r, r * .7, bev=r * .16, n=20, loc=p(r * .35), rot=rot); cyl('dark', r * .5, r * .1, n=6, bev=0, loc=p(r * .71), rot=rot)
def knurl(m, r, h, n=36, **k):                          # 滚花旋钮
    b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=n * 2, radius1=r, radius2=r, depth=h)
    for v in b.verts: a = round(math.atan2(v.co.y, v.co.x) / math.pi * n); s = 1 if a % 2 else .93; v.co.x *= s; v.co.y *= s
    return add(b, m, r * .05, 2, ang=25, **k)
def tube(m, pts, r, n=14, **k):                         # 沿折线的圆管（Catmull-Rom）
    P = [V(p) for p in pts]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; Q = []
    for i in range(1, len(P) - 2):
        for j in range(8): t = j / 8; a, b_, c, d = P[i - 1:i + 3]; Q.append(.5 * ((2 * b_) + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3))
    Q.append(P[-2]); b = bmesh.new(); prev = None; u = V((0, 0, 1))
    for i, q in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); x = t.cross(u); x = (t.cross(V((0, 1, 0))) if x.length < .1 else x).normalized(); y = t.cross(x); ring = [b.verts.new(q + (x * math.cos(a) + y * math.sin(a)) * r) for a in [k_ / n * 2 * math.pi for k_ in range(n)]]
        if prev: [b.faces.new((prev[k_], prev[(k_ + 1) % n], ring[(k_ + 1) % n], ring[k_])) for k_ in range(n)]
        else: b.faces.new(ring)
        prev = ring
    b.faces.new(prev); bmesh.ops.recalc_face_normals(b, faces=b.faces); return add(b, m, **k)

# ---------- 水槽 ----------
part('tank'); W, D = 48, 30; t = 1.0; z1, z0 = 1.25, -3.9; h = z1 - z0; zc = (z1 + z0) / 2
box('enamel', W + 2 * t, t, h, .16, loc=(0, D / 2 + t / 2, zc)); [box('enamel', t, D, h, .1, loc=(s * (W / 2 + t / 2), 0, zc)) for s in (-1, 1)]; box('enamel', W + 2 * t, D + 2 * t, .5, .1, loc=(0, 0, z0 + .15)); box('enamel', W + 2 * t, t, h - 1.75, .16, loc=(0, -D / 2 - t / 2, zc - .87))
# 铝框：上沿 U 形包边、底部围边、四角立柱
for s in (-1, 1): box('alu', .42 + t, D + 2 * t + .4, .5, .11, loc=(s * (W / 2 + t / 2 + .06), 0, z1 + .02)); box('alu', .5, D + 2 * t + .5, 1.1, .12, loc=(s * (W / 2 + t + .12), 0, z0 + .5)); box('alu', W + 2 * t + .5, .5, 1.1, .12, loc=(0, s * (D / 2 + t + .12), z0 + .5))
box('alu', W + 2 * t + .4, .42 + t, .5, .11, loc=(0, D / 2 + t / 2 + .06, z1 + .02)); box('alu', W + .4, .34, .34, .08, loc=(0, -D / 2 - .5, z1 + .02))
for x in (-1, 1):
    for y in (-1, 1):
        X, Y = x * (W / 2 + t + .02), y * (D / 2 + t + .02); box('alu', 1.5, 1.5, h + .5, .28, loc=(X - x * .3, Y - y * .3, zc)); [screw(X + x * .46, Y - y * .3, z, (0, 90 * x, 0), .22) for z in (.6, -2.9)]; [screw(X - x * .3, Y + y * .46, z, (-90 * y, 0, 0), .22) for z in (.6, -2.9)]
        cyl('steel', .28, 1.4, bev=.03, n=20, loc=(X - x * 1.6, Y - y * 1.6, z0 - .5)); knurl('brass', .95, .42, loc=(X - x * 1.6, Y - y * 1.6, z0 - .62)); cyl('rubber', 1.05, .42, 1.0, bev=.1, loc=(X - x * 1.6, Y - y * 1.6, z0 - 1.29))
# 放水阀与软管
lathe('brass', [(0, 0), (.55, 0), (.55, .5), (.36, .6), (.36, 1.5), (.48, 1.6), (.36, 1.7), (.48, 1.85), (.3, 2.05), (0, 2.05)], loc=(W / 2 + t + .3, 9, -2.6), rot=(0, 90, 0)); box('red', .3, 1.7, .3, .1, loc=(W / 2 + t + 1.1, 9, -1.75)); cyl('brass', .2, .8, loc=(W / 2 + t + 1.1, 9, -2.1)); tube('hose', [(W / 2 + 2.4, 9, -2.6), (W / 2 + 4.5, 8.8, -3.3), (W / 2 + 6.5, 7, -4.9), (W / 2 + 7.5, 2, -4.98), (W / 2 + 10, -3, -4.98), (W / 2 + 15, -4, -4.98), (W / 2 + 18, 1, -4.98)], .42)
part('scale'); box('steel', W - 1, .16, 1.75, .06, loc=(0, -D / 2 - t - .02, -1.5))
# ---------- 起振器 ----------
part('motor'); box('dark', 5.4, 2.8, 2.5, .3, seg=4); box('alu', 5.0, .12, 2.1, .05, loc=(0, -1.44, 0)); [box('dark', .16, 2.5, .34, .05, loc=(-1.9 + i * .54, 0, 1.36)) for i in range(8)]; [screw(x, -1.5, z, (90, 0, 0), .15) for x in (-2.25, 2.25) for z in (-.8, .8)]
knurl('rubber', .46, .5, 20, loc=(1.55, -1.72, -.2), rot=(90, 0, 0)); box('white', .07, .05, .3, 0, loc=(1.55, -1.99, .02)); ball('led', .13, loc=(-1.9, -1.5, -.62)); torus('steel', .16, .04, 20, loc=(-1.9, -1.5, -.62), rot=(90, 0, 0)); lathe('brass', [(0, 0), (.62, 0), (.62, .3), (.42, .4), (.42, .8), (0, .8)], loc=(0, 1.35, .1), rot=(-90, 0, 0))
box('steel', 1.7, 2.2, .3, .08, loc=(0, .3, -1.4)); box('steel', 1.7, .3, 2.6, .08, loc=(0, -.62, -2.6)); cyl('steel', .2, 1.7, loc=(0, -.2, -3.2), rot=(90, 0, 0), n=20); knurl('dark', .5, .5, 20, loc=(0, -1.2, -3.2), rot=(90, 0, 0)); tube('cable', [(2.5, .4, -.6), (3.6, .2, -1.3), (5, -1.2, -5), (8, -2.6, -8.15), (14, -2, -8.2), (22, -5, -8.2), (32, -4, -8.2)], .17, 10)
part('ball'); ball('blue', .5, n=40); lathe('steel', [(0, .38), (.3, .4), (.3, .75), (.2, .85), (.2, .9), (0, .9)]); 
part('rod'); cyl('steel', .115, 4, n=20, bev=.01, loc=(0, 0, 2)); part('collar'); knurl('brass', .34, .55, 18); cyl('steel', .24, .8, n=24)
part('coil'); lathe('blue', [(0, 0), (.95, 0), (1.02, .08), (1.02, .5), (.9, .56), (.9, .7), (1.02, .76), (1.02, .96), (.9, 1.02), (.9, 1.16), (1.02, 1.22), (1.02, 1.8), (.9, 1.95), (0, 1.95)]); lathe('steel', [(0, -.3), (.5, -.3), (.62, -.2), (.62, 0), (0, 0)]); lathe('alu', [(0, 1.95), (.74, 1.95), (.74, 2.12), (.66, 2.2), (0, 2.2)]); [screw(.48 * math.cos(a), .48 * math.sin(a), 2.2, r=.1) for a in (0, 2.09, 4.19)]; tube('cable', [(.9, 0, 1.6), (1.5, 0, 1.8), (1.9, 0, 2.8), (1.6, .2, 4.2), (1.2, .4, 5.4)], .1, 8)
part('beam'); box('alu', 1, .85, .34, .1, seg=3); part('beamend'); cyl('alu', .62, .34, bev=.06, n=36); screw(0, 0, .17, r=.24); part('blade'); box('brass', .95, 1, .1, .03)
part('bladenut'); [screw(x, 0, 0, r=.17) for x in (-.28, .28)]
# ---------- 浮标 ----------
part('buoyring'); lathe('paint', [(.52, -.3), (.78, -.36), (1.0, -.22), (1.08, .02), (1.0, .2), (.94, .22), (.94, .27), (.86, .33), (.52, .34)]); part('buoy'); lathe('white', [(0, -.42), (.45, -.4), (.62, -.25), (.62, .3), (.5, .42), (.3, .5), (.2, .8), (.14, .95), (0, .95)]); cyl('steel', .06, 2.7, n=16, bev=.01, loc=(0, 0, 2.15)); ball('brass', .13, loc=(0, 0, 3.55), n=20); torus('steel', .95, .05, loc=(0, 0, .245)); [cyl('steel', .055, .12, n=12, loc=(0, 0, z)) for z in (2.0, 3.2)]
# ---------- 绳架 ----------
part('stand'); b = box('dark', 5.2, 6.4, 1.0, .34, loc=(0, 0, -9.1), seg=4); box('dark', 2.4, 2.4, .6, .3, loc=(0, 0, -8.4)); [cyl('rubber', .45, .3, loc=(x, y, -9.62)) for x in (-2, 2) for y in (-2.6, 2.6)]; cyl('steel', .34, 14.4, n=36, bev=.06, loc=(0, 0, -1.6)); [screw(x, y, -8.62, r=.26) for x in (-1.9, 1.9) for y in (-2.4, 2.4)]; lathe('steel', [(0, 5.55), (.34, 5.55), (.3, 5.75), (0, 5.85)])
part('head'); box('paint', 1.9, 1.9, 2.1, .26, seg=4); box('dark', 1.92, 1.3, .16, .03, loc=(0, 0, .5)); box('dark', 1.92, 1.3, .16, .03, loc=(0, 0, .1)); knurl('dark', .5, .7, 20, loc=(0, -1.25, 0), rot=(90, 0, 0)); [screw(x, -.95, z, (90, 0, 0), .13) for x in (-.68, .68) for z in (-.78, .78)]; torus('brass', .4, .12, 32, loc=(0, 0, 0), rot=(0, 90, 0)); lathe('steel', [(0, 0), (.36, 0), (.36, .5), (.26, .66), (.26, 1.35), (.42, 1.45), (.42, 1.7), (0, 1.7)], loc=(0, 0, 0), rot=(0, 90, 0))
part('panel'); [box('alu', 49.4, 1.0, .8, .14, loc=(0, -.05, z)) for z in (8.75, -7.95)]; [box('alu', .8, 1.0, 17.5, .14, loc=(s * 24.35, -.05, .4)) for s in (-1, 1)]; [screw(s * 24.35, -.56, z, (90, 0, 0), .22) for s in (-1, 1) for z in (8.75, -7.95)]; box('enamel', 48.6, .3, 16.8, .04, loc=(0, .3, .4)); [box('dark', .9, 5.4, .7, .2, loc=(x, 0, -9.3)) for x in (-15, 15)]; [box('alu', .7, .8, 1.6, .1, loc=(x, .1, -8.7)) for x in (-15, 15)]
part('bead'); ball('white', .34, n=20)
# ---------- 音箱（4 单位 = 1 m，整体放大以便看清） ----------
part('speaker'); box('veneer', 2.3, 1.9, 3.5, .1, loc=(0, 0, 5.4), seg=4); box('dark', 2.12, .1, 3.32, .04, loc=(0, -.95, 5.4)); torus('steel', .9, .05, 64, loc=(0, -1.0, 4.88), rot=(90, 0, 0)); [screw(.98 * math.cos(a) * .99, -1.0, 4.88 + .98 * math.sin(a) * .99, (90, 0, 0), .05) for a in [i * math.pi / 3 + .5 for i in range(6)]]; lathe('rubber', [(.86, .0), (.82, .06), (.76, .08), (.7, .05), (.68, 0)], 64, loc=(0, -1.0, 4.88), rot=(90, 0, 0)); lathe('steel', [(.36, 0), (.33, .05), (.3, .0)], 40, loc=(0, -.99, 6.33), rot=(90, 0, 0)); torus('dark', .46, .04, 48, loc=(0, -1.0, 6.33), rot=(90, 0, 0)); ball('silk', .27, (1, .55, 1), loc=(0, -.99, 6.33), n=28); [cyl('dark', .15, .1, loc=(x, -.99, 3.86), rot=(90, 0, 0), bev=.02) for x in (-.62, .62)]; ball('led', .035, loc=(.86, -1.01, 3.8)); box('alu', .6, .03, .1, .01, loc=(-.6, -1.01, 3.8))
part('cone'); lathe('paper', [(.7, 0), (.5, -.16), (.3, -.3), (.24, -.33)], 64, rot=(90, 0, 0)); [torus('paper', r, .012, 56, loc=(0, z, 0), rot=(90, 0, 0)) for r, z in ((.58, .1), (.45, .2))]; ball('silk', .26, (1, .5, 1), loc=(0, .24, 0), n=28)
part('spstand'); cyl('steel', .13, 3.2, n=28, loc=(0, 0, 2.1)); cyl('dark', .22, .5, n=28, loc=(0, 0, 1.9)); box('dark', 1.7, 1.5, .12, .04, loc=(0, 0, 3.6)); knurl('dark', .15, .2, 14, loc=(.28, 0, 1.95), rot=(0, 90, 0)); [tube('dark', [(0, 0, .95), (.75 * math.cos(a), .75 * math.sin(a), .5), (1.6 * math.cos(a), 1.6 * math.sin(a), .07)], .085, 12) for a in (R(-90), R(30), R(150))]; [ball('rubber', .13, loc=(1.6 * math.cos(a), 1.6 * math.sin(a), .1), n=16) for a in (R(-90), R(30), R(150))]; tube('cable', [(.2, .9, 4), (.5, 1.4, 3), (.4, 1.3, 1), (.6, 1.8, .06), (1, 4, .05)], .045, 8)
# ---------- 管道装置 ----------
part('noise'); box('dark', 3.6, 3.8, 4.8, .34, seg=4); box('alu', 3.1, .1, 1.2, .05, loc=(0, -1.92, 1.4)); [box('dark', 3.3, .16, .18, .04, loc=(0, -1.9, -1.7 + i * .42)) for i in range(5)]; lathe('steel', [(0, 0), (1.62, 0), (1.62, .45), (1.45, .55), (1.45, .9), (0, .9)], loc=(1.75, 0, 0), rot=(0, 90, 0)); [screw(2.2, 1.25 * math.cos(a), 1.25 * math.sin(a), (0, 90, 0), .14) for a in [i * math.pi / 3 for i in range(6)]]; [cyl('rubber', .4, .4, loc=(x, y, -2.5)) for x in (-1.3, 1.3) for y in (-1.4, 1.4)]; [cyl('steel', .3, 7.4, n=28, loc=(x, 0, -6.2)) for x in (0,)]; box('dark', 4.6, 5, .7, .28, loc=(0, 0, -9.75), seg=4); tube('cable', [(-1.8, 0, -1), (-3, .3, -2), (-3.4, 1, -6), (-3, 2.4, -9.9), (0, 4, -9.95), (8, 4.4, -9.95)], .17, 10)
part('flange'); lathe('brass', [(1.36, -.5), (1.72, -.5), (1.78, -.42), (1.78, -.16), (1.56, -.1), (1.56, .1), (1.78, .16), (1.78, .42), (1.72, .5), (1.36, .5)], 60, rot=(0, 90, 0)); [screw(.42, 1.6 * math.cos(a), 1.6 * math.sin(a), (0, 90, 0), .1) for a in [i * math.pi / 3 for i in range(6)]]
part('clamp'); torus('dark', 1.56, .2, 48, rot=(0, 90, 0)); box('steel', .9, .9, 1.3, .14, loc=(0, 0, -2.1)); knurl('dark', .42, .6, 18, loc=(0, -.85, -2.1), rot=(90, 0, 0)); cyl('steel', .3, 7.2, n=30, loc=(0, 0, -6.2)); box('dark', 4, 4.6, .7, .28, loc=(0, 0, -9.75), seg=4); [screw(x, y, -9.4, r=.2) for x in (-1.4, 1.4) for y in (-1.7, 1.7)]
part('slm'); box('slmb', 3.5, 1.9, 6.2, .42, loc=(0, 0, -1.9), seg=5); box('dark', 3.0, .1, 2.5, .1, loc=(0, -.95, -.55)); [cyl('dark', .3, .2, loc=(x, -.98, z), rot=(90, 0, 0), bev=.05, n=28) for x in (-.9, 0, .9) for z in (-2.6, -3.5)]; cyl('orange', .3, .22, loc=(0, -.99, -4.3), rot=(90, 0, 0), bev=.05, n=28); lathe('steel', [(0, 1.1), (.85, 1.2), (.62, 1.75), (.5, 2.0), (.5, 2.5), (0, 2.5)], loc=(0, 0, 0)); [box('rubber', .16, 1.5, 3.2, .06, loc=(s * 1.78, 0, -2.6)) for s in (-1, 1)]; cyl('steel', .3, 4.9, n=28, loc=(0, 0, -7.2)); box('dark', 4.4, 4.6, .7, .28, loc=(0, 0, -9.75), seg=4); tube('steel', [(0, 0, 2.4), (-.02, 0, 3.0), (-.9, 0, 3.55), (-1.75, 0, 3.0), (-1.9, 0, 1.6), (-2.0, 0, .0)], .22, 14); 
b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=4, radius=.95); [setattr(v, 'co', v.co * (1 + random.uniform(-.035, .02))) for v in b.verts]; add(b, 'foam', loc=(-2.35, 0, 0))
part('mic'); lathe('dark', [(0, 4.6), (.36, 4.6), (.42, 4.5), (.42, 3.1), (.34, 2.95), (0, 2.95)]); lathe('steel', [(.34, 2.98), (.56, 2.85), (.6, 2.7), (.6, 2.6), (.5, 2.55)]); ball('mesh', .56, loc=(0, 0, 2.38), n=36); torus('steel', .57, .05, 40, loc=(0, 0, 2.42)); [torus('mesh', .56 * math.cos(a), .022, 40, loc=(0, 0, 2.38 + .56 * math.sin(a))) for a in [R(x) for x in range(-75, 80, 15)]]; box('steel', .3, .9, .3, .06, loc=(0, .7, 3.7)); cyl('steel', .22, 14, n=24, loc=(0, 1.35, -3)); box('dark', 2.8, 3, .6, .22, loc=(0, 1.35, -9.8), seg=4)
part('chip'); box('dark', 6.6, 4.2, 1.3, .22, seg=4); box('alu', 6.2, 3.8, .1, .05, loc=(0, 0, .66)); [cyl('brass', .26, .5, n=24, loc=(-2.2 + i * .9, -2.2, 0), rot=(90, 0, 0)) for i in range(4)]; box('lcd', 3.0, .06, .7, .03, loc=(1.6, -2.11, .05)); [ball('led', .09, loc=(x, 1.2, .72), n=14) for x in (2.6, 2.9)]; [screw(x, y, .7, r=.14) for x in (-2.9, 2.9) for y in (-1.65, 1.65)]; cyl('steel', .25, 17.2, n=24, loc=(0, 1, -9.2)); box('dark', 4, 4, .7, .25, loc=(0, 1, -17.35), seg=4)
part('antis'); box('dark', 3.4, 3.4, 3.6, .3, seg=4); box('orange', 3.42, .1, .3, .04, loc=(0, -1.68, 1.3)); lathe('steel', [(0, 0), (1.62, 0), (1.62, .3), (1.4, .4), (1.4, .7), (0, .7)], loc=(0, 0, 1.7)); [cyl('rubber', .38, .4, loc=(x, y, -1.95)) for x in (-1.2, 1.2) for y in (-1.2, 1.2)]
part('grip'); box('brass', 6, 1.1, .7, .26, seg=4); [cyl('brass', .3, 1.0, loc=(s * 2.2, 0, -.7), n=24) for s in (-1, 1)]; [torus('brass', 1.5, .18, 40, loc=(s * 2.2, 0, -1.9), rot=(0, 90, 0)) for s in (-1, 1)]; box('rubber', 4, 1.2, .5, .22, loc=(0, 0, .12), seg=4)
part('ferrule'); lathe('brass', [(1.36, -.7), (1.62, -.7), (1.7, -.6), (1.7, .6), (1.62, .7), (1.36, .7)], 56)
# ---------- 挡板 ----------
part('wall'); box('alu', 1, .6, 4.9, .07, loc=(0, 0, -.75)); part('wallend'); box('dark', .5, .95, 5.1, .12, loc=(0, 0, -.72)); screw(0, 0, 1.83, r=.2)

# ---------- 顶点环境光遮蔽并导出 ----------
bin_ = bytearray(); meta = {}; deps = lambda: bpy.context.evaluated_depsgraph_get(); from mathutils.bvhtree import BVHTree
dirs = [];  n_ = 40
for i in range(n_): z = 1 - (i + .5) / n_; a = i * 2.39996; r = math.sqrt(1 - z * z); dirs.append(V((r * math.cos(a), r * math.sin(a), z)))
tot = 0
for name, L in PARTS.items():
    allv, allf = [], []; geo = {}
    for o, m in L:
        me = o.data; mw = o.matrix_basis.copy(); me.calc_loop_triangles(); base = len(allv); allv += [mw @ v.co for v in me.vertices]; allf += [tuple(base + i for i in t.vertices) for t in me.loop_triangles]; nm = mw.to_3x3().inverted().transposed(); cn = me.corner_normals; g = geo.setdefault(m, ([], [], {}, [], []))
        for t in me.loop_triangles:
            ct = mw @ ((me.vertices[t.vertices[0]].co + me.vertices[t.vertices[1]].co + me.vertices[t.vertices[2]].co) / 3)
            for l in t.loops:
                v = me.loops[l].vertex_index; N = (nm @ cn[l].vector).normalized(); k = (base + v, round(N.x * 60), round(N.y * 60), round(N.z * 60))
                if k not in g[2]: g[2][k] = len(g[0]); g[0].append(mw @ me.vertices[v].co); g[1].append(N); g[4].append([V((0, 0, 0)), 0])
                g[3].append(g[2][k]); q4 = g[4][g[2][k]]; q4[0] += ct * t.area; q4[1] += t.area
    bvh = BVHTree.FromPolygons(allv, allf); ext = max((max(v[i] for v in allv) - min(v[i] for v in allv)) for i in range(3)); far = min(3.0, ext * .3); lo = [min(v[i] for v in allv) for i in range(3)]; hi = [max(v[i] for v in allv) for i in range(3)]; lo = [lo[0], lo[2], -hi[1]]; hi_ = [hi[0], hi[2], -min(v[1] for v in allv)]; ms = []
    for m, (P, N, _, I, CT) in geo.items():
        ao = []; cache = {}
        for p, n, ct in zip(P, N, CT):
            pull = ct[0] / max(ct[1], 1e-9) - p; pull -= n * pull.dot(n); p = p + pull * min(.35, .7 / max(pull.length, 1e-6))
            q = Mx.Identity(3); u = n.orthogonal().normalized(); w = n.cross(u); hit = 0
            for d in dirs:
                s = (u * d.x + w * d.y + n * d.z); h = bvh.ray_cast(p + n * .012 + s * .006, s, far)
                if h[0] is not None and h[1].dot(s) < 0: hit += (1 - h[3] / far) * d.z * 2
            ao.append(max(0, 1 - hit / n_))
        P = np.array([(p.x, p.z, -p.y) for p in P]); N = np.array([(n.x, n.z, -n.y) for n in N]); l, h = np.array(lo), np.array(hi_); q = np.clip(np.round((P - l) / np.maximum(h - l, 1e-6) * 65535), 0, 65535).astype('<u2'); nn = np.round(N * 127).astype('i1'); a = np.round(np.array(ao) * 255).astype('u1'); I = np.array(I); it = '<u2' if len(P) < 65536 else '<u4'
        while len(bin_) % 4: bin_.append(0)
        ms.append([m, len(P), len(I), len(bin_), 2 if it == '<u2' else 4]); bin_ += q.tobytes(); 
        while len(bin_) % 4: bin_.append(0)
        bin_ += np.concatenate([nn, a.view('i1')[:, None]], 1).tobytes(); bin_ += I.astype(it).tobytes(); tot += len(I) // 3
    meta[name] = {'lo': [round(float(x), 4) for x in lo], 'hi': [round(float(x), 4) for x in hi_], 'm': ms}
open(sys.argv[1] + '/parts.bin', 'wb').write(bin_); json.dump(meta, open(sys.argv[1] + '/parts.json', 'w'), separators=(',', ':')); print('tris', tot, 'KB', len(bin_) // 1024, {k: sum(m[2] for m in v['m']) // 3 for k, v in meta.items()})
if len(sys.argv) > 2:  # 预览
    pal = dict(enamel=(.8, .83, .83), alu=(.75, .77, .78), steel=(.6, .62, .64), brass=(.72, .5, .2), dark=(.05, .065, .07), rubber=(.02, .022, .025), blue=(.02, .14, .62), orange=(.75, .2, .02), red=(.68, .03, .07), white=(.85, .85, .84), paint=(.68, .03, .07), veneer=(.32, .16, .07), paper=(.06, .06, .065), silk=(.04, .04, .045), jacket=(.02, .1, .32), jacketw=(.85, .85, .85), pants=(.03, .05, .1), skin=(.72, .42, .28), hair=(.02, .015, .012), bag=(.55, .16, .05), bagd=(.05, .05, .055), shoe=(.75, .75, .75), foam=(.03, .03, .032), mesh=(.25, .26, .27), led=(.1, 1, .3), hose=(.6, .75, .75), cable=(.03, .03, .03), slmb=(.7, .72, .7), lcd=(.3, .6, .5)); mt = {}
    for n, L in PARTS.items():
        for o, m in L:
            if m not in mt: q = bpy.data.materials.new(m); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*pal.get(m, (.5, .5, .5)), 1); b.inputs['Metallic'].default_value = float(m in ('alu', 'steel', 'brass', 'mesh')); b.inputs['Roughness'].default_value = .3; mt[m] = q
            o.data.materials.append(mt[m])
    off = {'tank': (0, 0, 0), 'scale': (0, 0, 0), 'motor': (0, -17.3, 3), 'coil': (-12, -4, 4), 'buoy': (6, 2, 0), 'buoyring': (6, 2, 0), 'speaker': (-44, 0, -5), 'spstand': (-44, 0, -5), 'cone': (-44, -1.0, -.12), 'slm': (36, 0, 5), 'noise': (45, 0, 5), 'mic': (30, 0, 5), 'clamp': (53, 0, 5), 'head': (-28, 0, 2), 'chip': (40, -10, 8), 'stand': (-28, 0, 4.6)}
    for n, L in PARTS.items():
        for o, m in L:
            if n in off: o.location = V(o.location) + V(off[n])
            else: o.hide_render = True
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; T = w.node_tree; e = T.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.abspath(sys.argv[1] + '/ph/hdri/suburban_football_field.hdr')); T.links.new(e.outputs[0], T.nodes['Background'].inputs[0]); T.nodes['Background'].inputs[1].default_value = .7; b = bpy.data.meshes.new('g'); b.from_pydata([(-300, -300, -5.4), (300, -300, -5.4), (300, 300, -5.4), (-300, 300, -5.4)], [], [(0, 1, 2, 3)]); C.objects.link(bpy.data.objects.new('g', b)); c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); C.objects.link(c); S.camera = c; S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True
    for i, (p, t, f) in enumerate([((22, -58, 34), (2, -3, -2), 40), ((-36, -34, 9), (-36, 0, -.5), 45), ((42, -46, 14), (42, 0, 0), 48)]): c.location = p; c.data.lens = f; c.rotation_euler = (V(t) - V(p)).to_track_quat('-Z', 'Y').to_euler(); S.render.resolution_x, S.render.resolution_y = 900, 506; S.render.filepath = os.path.abspath(f'{sys.argv[1]}/pv{i}.png'); bpy.ops.render.render(write_still=True)
