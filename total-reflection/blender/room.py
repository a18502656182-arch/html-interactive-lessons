import bpy,math,random,sys,os
BG=os.environ.get('BG','')
from mathutils import Vector
S0='/tmp/claude-0/s/558936817104/scratchpad/';V=sys.argv[-4];RX,RY,SP=map(int,sys.argv[-3:]);random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
def M(n,c=(.8,.8,.8),r=.5,m=0,**k):
    x=bpy.data.materials.new(n);x.use_nodes=True;t=x.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if 'coat' in k:b.inputs['Coat Weight'].default_value=k['coat'];b.inputs['Coat Roughness'].default_value=.08
    def img(p,nc=False):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p);i.extension='REPEAT'
        if nc:i.image.colorspace_settings.name='Non-Color'
        co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(*k.get('sc',(1,1)),1);t.links.new(co.outputs['UV'],mp.inputs[0]);t.links.new(mp.outputs[0],i.inputs[0]);return i
    if 'tex' in k:
        i=img(k['tex']);o=i.outputs[0]
        if 'mul' in k:
            q=t.nodes.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=1;t.links.new(o,q.inputs[6]);q.inputs[7].default_value=(*k['mul'],1);q.clamp_result=False;o=q.outputs[2]
        t.links.new(o,b.inputs['Base Color'])
    if 'nor' in k:
        i=img(k['nor'],True);q=t.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=k.get('ns',.6);t.links.new(i.outputs[0],q.inputs[1]);t.links.new(q.outputs[0],b.inputs['Normal'])
    return x
def glass(n,c=(1,1,1),ior=1.5,r=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;t=x.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');g=t.nodes.new('ShaderNodeBsdfGlass');g.inputs[0].default_value=(*c,1);g.inputs['IOR'].default_value=ior;g.inputs['Roughness'].default_value=r;tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(*[.25+.75*q for q in c],1);lp=t.nodes.new('ShaderNodeLightPath');mx=t.nodes.new('ShaderNodeMixShader');gt=t.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=7.5;t.links.new(lp.outputs['Transmission Depth'],gt.inputs[0]);mm=t.nodes.new('ShaderNodeMath');mm.operation='MAXIMUM';t.links.new(gt.outputs[0],mm.inputs[0]);t.links.new(lp.outputs['Is Shadow Ray'],mm.inputs[1]);t.links.new(mm.outputs[0],mx.inputs[0]);t.links.new(g.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0]);return x
TX=S0+'so/tx/';OAK=M('oak',r=.32,tex=TX+'oak_veneer_01_Diffuse.jpg',nor=TX+'oak_veneer_01_nor_gl.jpg',mul=(1.18,1.02,.84),ns=.35,sc=(1.3,1.3),coat=.35);WALL=M('wall',(.80,.77,.70),.85,nor=TX+'painted_plaster_wall_nor_gl.jpg',ns=.25,sc=(1.2,1.2));TILE=M('tile',r=.16,tex=TX+'long_white_tiles_Diffuse.jpg',nor=TX+'long_white_tiles_nor_gl.jpg',mul=(1.35,1.37,1.38),ns=.7,sc=(1.6,1.6),coat=.5);ALU=M('alu',(.78,.79,.80),.28,1);STEEL=M('steel',(.72,.73,.74),.2,1);WHT=M('wht',(.86,.86,.83),.35,coat=.3);DK=M('dk',(.03,.032,.035),.4);IRON=M('iron',(.05,.055,.06),.45,.5);CORK=M('cork',(.42,.24,.12),.85);RUB=M('rub',(.50,.13,.05),.6);SUL=M('sul',(.90,.50,.006),.5);GREYT=M('gt',(.35,.38,.40),.35)
GLS=glass('gls',(.985,.995,.99));AMB=glass('amb',(.42,.13,.02));WAT=glass('wat',(.97,.99,1),1.33)
def add(o,m,p=(0,0,0),r=(0,0,0),s=None):
    o.location=p;o.rotation_euler=r
    if s:o.scale=s
    if m:o.data.materials.clear();o.data.materials.append(m)
    return o
def box(x,y,z,sx,sy,sz,m,b=.002,uv=None):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(scale=True)
    me=o.data;ul=me.uv_layers.active.data
    for p in me.polygons:
        n=p.normal;a=max(range(3),key=lambda i:abs(n[i]))
        for l in p.loop_indices:
            v=me.vertices[me.loops[l].vertex_index].co+Vector((x,y,z));ul[l].uv=((v.y,v.z) if a==0 else (v.x,v.z) if a==1 else (v.y,v.x))
    if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=3;o.data.polygons.foreach_set('use_smooth',[True]*len(me.polygons));q2=o.modifiers.new('w','WEIGHTED_NORMAL')
    return add(o,m,(x,y,z))
def plane(x,y,z,w,h,m,rx=math.pi/2,rz=0):
    bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.scale=(w,h,1);return add(o,m,(x,y,z),(rx,0,rz))
def lathe(pr,m,p=(0,0,0),n=72,closed=False):
    L=list(pr)+([pr[0]] if closed else []);P=[L[0]]
    for a,b in zip(L,L[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1])
        if d>.0012:
            for t in(.00025/d,1-.00025/d):P.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
        P.append(b)
    pr=P[:-1] if closed else P
    me=bpy.data.meshes.new('l');vs=[];fs=[];k=len(pr)
    for i in range(n):
        a=i/n*2*math.pi
        for r,h in pr:vs.append((max(r,1e-5)*math.cos(a),max(r,1e-5)*math.sin(a),h))
    for i in range(n):
        for j in range(k-1):
            a,b=i*k+j,((i+1)%n)*k+j;fs.append((a,b,b+1,a+1))
        if closed:a,b=i*k+k-1,((i+1)%n)*k+k-1;fs.append((a,b,((i+1)%n)*k,i*k))
    me.from_pydata(vs,[],fs);me.validate();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('l',me);C.objects.link(o);import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return add(o,m,p)
def rod(a,b,r,m,n=24):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,vertices=n);o=bpy.context.object;bpy.ops.object.shade_smooth();o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');o.location=(a+b)/2;o.data.materials.append(m);return o
def tubec(pts,r,m):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('c',c);C.objects.link(o);o.data.materials.append(m);return o
def glb(n,p,r=0,s=1,only=None):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{S0}v2/m/{n}/{n}.gltf');L=[o for o in bpy.data.objects if o not in b]
    e=bpy.data.objects.new('e',None);C.objects.link(e)
    for o in L:
        if only and o.type=='MESH' and not any(k in o.name for k in only):bpy.data.objects.remove(o);continue
        if o.parent is None:o.parent=e
    e.location=p;e.rotation_euler=(0,0,r);e.scale=(s,)*3;return e
Z=.90 # 台面
def cm(pr):return[(r/100,h/100) for r,h in pr]
def tube(x,y,z,R=1.4,H=14,w=.11):
    a=[(R*math.sin(i/12*math.pi/2),R*(1-math.cos(i/12*math.pi/2))) for i in range(13)];q=R-w;i2=[(q*math.sin(i/12*math.pi/2),w+q*(1-math.cos(i/12*math.pi/2))) for i in range(12,-1,-1)];lathe(cm(a+[(R,H-.3),(R+.22,H-.05),(R+.18,H+.06),(q,H-.25)]+i2),GLS,(x,y,z))
def liq(x,y,z,R,h,m,rd=True,y0=.11):
    q=R;a=[(q*math.sin(i/12*math.pi/2),y0+q*(1-math.cos(i/12*math.pi/2))) for i in range(13)] if rd else [(0,y0),(q,y0)];lathe(cm(a+[(q,h),(q-.06,h-.06),(0,h-.08)]),m,(x,y,z))
def beaker(x,y,z,R,H,w=.16):lathe(cm([(0,0),(R-.35,0),(R,.4),(R,H-.5),(R+.28,H),(R+.18,H+.09),(R-w,H-.5),(R-w,.5),(R-.5,.24),(0,.22)]),GLS,(x,y,z),96)
LM=[M(f'lm{i}',r=.6,tex=f'{S0}phy/lab{i}.png') for i in range(10)]
def bottle(x,y,z,s=1,k=0,kind='clear',c=None,rot=0):
    pr=[(0,0),(3.1,0),(3.4,.3),(3.4,8.6),(3.1,9.6),(1.5,10.8),(1.3,11.3),(1.3,13),(1.6,13.1),(1.6,13.5),(1.05,13.5),(1.05,11.2),(2.9,9.3),(3.2,8.5),(3.2,.5),(0,.3)];g=AMB if kind=='amber' else GLS;o=lathe([(r*s/100,h*s/100) for r,h in pr],g,(x,y,z),56)
    if kind=='amber':lathe([(r*s/100,h*s/100) for r,h in((0,.35),(3.15,.55),(3.15,7.2),(0,7.2))],AMB,(x,y,z),48)
    elif kind=='clear':lathe([(r*s/100,h*s/100) for r,h in((0,.35),(3.19,.55),(3.19,6.8),(0,6.8))],c or WAT,(x,y,z),48)
    else:lathe([(r*s/100,h*s/100) for r,h in((0,.35),(3.15,.55),(3.15,5.2),(1.5,5.9),(0,6.0))],c,(x,y,z),48)
    lathe([(r*s/100,h*s/100) for r,h in((0,12),(1.0,12),(1.05,13.5),(1.9,13.7),(1.9,14.6),(1.6,15),(0,15.1))],GLS if kind!='amber' else DK,(x,y,z),40)
    a=1.15;me=bpy.data.meshes.new('q');n=20;vs=[];fs=[];uv=[]
    for i in range(n+1):
        t=-a/1+2*a*i/n
        for h in(2.2,6.6):vs.append((3.43*s/100*math.sin(t),-3.43*s/100*math.cos(t),h*s/100))
    for i in range(n):fs.append((i*2,i*2+2,i*2+3,i*2+1))
    me.from_pydata(vs,[],fs);u=me.uv_layers.new()
    for f in me.polygons:
        for l in f.loop_indices:v=me.loops[l].vertex_index;u.data[l].uv=(v//2/n,v%2)
    q=bpy.data.objects.new('q',me);C.objects.link(q);add(q,LM[k],(x,y,z),(0,0,rot))
BW=1.25;ST={'gem':-1.18,'tank':-.62,'disk':0,'rod':.64,'jet':1.26}
box(0.3,-3,-.05,9,9,.1,M('fl',r=.25,tex=TX+'terrazzo_tiles_Diffuse.jpg',mul=(1.9,2.1,2.4)),0);box(.3,-3,3.05,9,9,.1,WHT,0)
DADO=M('dado',(.40,.56,.62),.5);DAY=glass('pane',(1,1,1),1.02)
wx0,wx1=-.88,-.40;z0,z1=1.06,2.4
for x0,x1 in((-3.2,wx0),(wx1,4.2)):box((x0+x1)/2,BW+.1,.53,x1-x0,.2,1.06,DADO,0);box((x0+x1)/2,BW+.1,2.03,x1-x0,.2,1.94,WALL,0)
w=wx1-wx0;xc=(wx0+wx1)/2;box(xc,BW+.1,.53,w,.2,1.06,DADO,0);box(xc,BW+.1,2.7,w,.2,.6,WALL,0);fr=M('frame',(.88,.89,.90),.3)
box(xc,BW-.03,z0+.002,w+.10,.26,.03,M('sill',(.78,.77,.74),.18,coat=.5),.005)
for x in(wx0+.02,wx1-.02):box(x,BW+.12,1.74,.04,.06,1.34,fr)
for z in(z0+.045,z1-.02):box(xc,BW+.12,z,w-.08,.06,.04,fr)
box(xc+.02,BW+.11,1.74,.045,.05,1.28,fr);glb('potted_plant_04',(xc-.14,BW-.05,z0+.02),.3,.55)
LX=-3.0;box(LX-.1,-3,.5,.2,9,1,WALL,0);box(LX-.1,-3,2.85,.2,9,.3,WALL,0)
for y in(-7.2,-5.4,-3.6,-1.8,0):box(LX-.1,y+.75,1.85,.16,.35,1.7,WALL,0);box(LX-.1,y,1.85,.06,.04,1.7,WHT)
box(3.7,-3,1.5,.2,9,3,WALL,0);box(.3,-7.5,1.5,9,.2,3,WALL,0);lm=M('lamp',(1,1,1),.5);lb=lm.node_tree.nodes['Principled BSDF'];lb.inputs['Emission Color'].default_value=(1,.97,.92,1);lb.inputs['Emission Strength'].default_value=7
for x in(-1.5,.3,2.1):
    for y in(-4,-1.6,.3):box(x,y,2.95,.18,1.2,.05,lm,0)
# 黑板
bw,bh,bx=2.7,1.1,1.03;zc=.99+bh/2;plane(bx,BW-.012,zc,bw,bh,M('bd',r=.55,tex=S0+'phy/board.jpg'))
for z in(zc-bh/2-.012,zc+bh/2+.012):box(bx,BW-.015,z,bw+.06,.035,.03,ALU)
for x in(-bw/2,bw/2):box(bx+x,BW-.015,zc,.03,.035,bh,ALU)
box(bx,BW-.055,zc-bh/2-.03,bw,.09,.012,ALU);ck=[M(f'c{i}',c,.9) for i,c in enumerate([(.92,.92,.88),(.93,.72,.15),(.85,.35,.45),(.35,.6,.85)])]
for i,(x,q) in enumerate([(-.20,0),(-.11,1),(.33,0),(.42,2),(.50,0),(.95,3),(1.03,0),(1.55,0),(1.64,1)]):rod((x,BW-.06,zc-bh/2-.018),(x+.055+.01*(i%3),BW-.055-.006*(i%2),zc-bh/2-.018),.005,ck[q])
for x in(.72,1.32):box(x,BW-.06,zc-bh/2,.14,.05,.022,M('er',(.10,.12,.35),.9));box(x,BW-.06,zc-bh/2+.022,.14,.052,.024,OAK)
# 大三角板、圆规挂在黑板槽上
# 仪器柜
wd=M('cabw',r=.38,tex=TX+'oak_veneer_01_Diffuse.jpg',nor=TX+'oak_veneer_01_nor_gl.jpg',mul=(1.2,1.06,.9),ns=.3,coat=.2);d=.30;y=BW-d/2;X0,X1=-2.0,-.955
box((X0+X1)/2,BW-.01,1.35,X1-X0,.02,1.1,M('bk',(.74,.72,.66),.6),0)
for x in(X0,-1.48,X1):box(x,y,1.35,.022,d,1.12,wd,0)
for z in(.915,1.205,1.495,1.90):[box((p+q)/2,y+.002,z,q-p-.022,d-.006,.022,wd,0) for p,q in((X0,-1.48),(-1.48,X1))]
CD=M('card',(.60,.44,.27),.85);BX=[M('bx1',(.16,.30,.50),.6),CD,M('bx2',(.62,.60,.54),.7),M('bx3',(.20,.36,.30),.6)]
def crate(x,z,w,h,k,c,dp=.19):
    box(x,y-.01,z+h/2,w,dp,h,BX[c],.003);box(x,y-.01,z+h-.014,w+.006,dp+.006,.028,BX[c],.003);plane(x,y-.01-dp/2-.0045,z+h*.42,min(.11,w*.72),min(.11,w*.72)*.367,LM[k])
z=.927;glb('vintage_microscope',(-1.40,y-.02,z),.4,.62);crate(-1.245,z,.15,.10,0,1);crate(-1.245,z+.102,.15,.085,3,2);glb('retro_multimeter',(-1.055,y-.04,z),.15,.95)
crate(-1.86,z,.17,.13,7,0);crate(-1.66,z,.16,.10,8,1);crate(-1.66,z+.102,.14,.08,6,3)
z=1.217;glb('book_encyclopedia_set_01',(-1.335,y-.01,z),0,.58);crate(-1.02,z,.10,.11,1,3);crate(-1.86,z,.18,.15,4,2);glb('Camera_01',(-1.64,y-.03,z),.3,.9)
z=1.507;crate(-1.36,z,.20,.13,5,0);crate(-1.14,z,.17,.10,2,1);crate(-1.8,z,.22,.12,9,3)
# 长桌
DX0,DX1=-1.75,1.79;box((DX0+DX1)/2,.10,Z-.02,DX1-DX0,.82,.04,OAK,.006)
if not BG:tube(ST[V],0,Z)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S0+'cls/out.hdr');t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=4.2
def area(p,t,sx,sy,E,c):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=E;l.color=c;o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o

area((-2.8,-.6,1.95),(0,.3,1.0),2.6,1.5,120,(1,.96,.90));area((.5,-2.0,2.3),(.3,.4,1.0),4.2,1.3,80,(1,.97,.93))
c=bpy.data.cameras.new('c');c.clip_start=.02;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;c.type='PANO';c.panorama_type='EQUIRECTANGULAR'
if BG=='hi':
    for k,a in(('longitude_min',-70),('longitude_max',70),('latitude_min',-35),('latitude_max',35)):setattr(c,k,math.radians(a))
o.location=(ST[V],-.60 if BG=='hi' else 0,Z+.14);o.rotation_euler=(math.pi/2,0,0)
R=S.render;R.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=24;S.cycles.transmission_bounces=24;S.cycles.transparent_max_bounces=16;S.cycles.caustics_refractive=S.cycles.caustics_reflective=False;S.cycles.sample_clamp_indirect=6;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03
R.resolution_x=RX;R.resolution_y=RY;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure={'win':-.55,'cab':.0}.get(V,.2);R.filepath=f'{S0}phy/{V}.png'
if BG:S.view_settings.view_transform='Raw';S.view_settings.look='None';S.view_settings.exposure=0;R.image_settings.file_format='OPEN_EXR';R.filepath=f'{S0}phy/bg_{V}_{BG}.exr'
bpy.ops.render.render(write_still=True)
