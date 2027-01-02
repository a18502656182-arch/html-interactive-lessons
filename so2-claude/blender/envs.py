# 各工位的环境图（给玻璃和金属反射用）与植物贴片
exec(open('/tmp/claude-0/s/558936817104/scratchpad/eco/setup.py').read())
c=bpy.data.cameras.new('c');c.clip_start=.02;c.clip_end=3000;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;S.cycles.use_denoising=True
c.type='PANO';c.panorama_type='EQUIRECTANGULAR';S.cycles.samples=40;r.resolution_x=1024;r.resolution_y=512
P={'all':(4,-9,5),'water':(24.6,-18,1.2)}
for k,p in P.items():
    o.location=p;o.rotation_euler=(math.pi/2,0,0);r.filepath=f'{S0}eco/x/env_{k}.exr';bpy.ops.render.render(write_still=True)
if os.environ.get('ONLYENV'):sys.exit()
# 植物：单独渲染 8 个方向
for q in list(C.objects):
    if q.type in('MESH','CURVE'):q.hide_render=True
c.type='ORTHO';r.film_transparent=True;S.cycles.samples=48
gp=box(0,0,-.02,60,60,.01,M('gg',(.08,.12,.03),1));gp.visible_camera=False
B={};L=dict(zip('abc',FIR));A=[('fir'+k,m) for k,m in L.items()]+[('dead'+k,m) for k,m in zip('abc',DEAD)]+[('oak',OAK[0])]
for n,m in A:
    t=bpy.data.objects.new('t',m);C.objects.link(t);cs=[v.co for v in m.vertices];w=max(max(abs(v.x),abs(v.y)) for v in cs)*2.04;h=max(v.z for v in cs)*1.02;z0=min(v.z for v in cs);B[n]=(round(w,3),round(h,3))
    r.resolution_x=int(512*min(1,w/h)//8*8);r.resolution_y=int(512*min(1,h/w)//8*8);c.ortho_scale=max(w,h)
    for i in range(8):
        a=math.radians(-90+(i-3.5)*25.7);e=math.radians(8);d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));o.location=Vector((0,0,h/2-.0))+d*40;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();r.filepath=f'{S0}eco/x/t_{n}_{i}.exr';bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(t)
json.dump(B,open(S0+'eco/x/trees.json','w'))
