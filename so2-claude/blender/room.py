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
TX=S0+'so/tx/';OAK=M('oak',r=.32,tex=TX+'oak_veneer_01_Diffuse.jpg',nor=TX+'oak_veneer_01_nor_gl.jpg',mul=(1.5,1.42,1.3),ns=.35,sc=(1.3,1.3),coat=.35);WALL=M('wall',(.80,.77,.70),.85,nor=TX+'painted_plaster_wall_nor_gl.jpg',ns=.25,sc=(1.2,1.2));TILE=M('tile',r=.16,tex=TX+'long_white_tiles_Diffuse.jpg',nor=TX+'long_white_tiles_nor_gl.jpg',mul=(1.35,1.37,1.38),ns=.7,sc=(1.6,1.6),coat=.5);ALU=M('alu',(.78,.79,.80),.28,1);STEEL=M('steel',(.72,.73,.74),.2,1);WHT=M('wht',(.86,.86,.83),.35,coat=.3);DK=M('dk',(.03,.032,.035),.4);IRON=M('iron',(.05,.055,.06),.45,.5);CORK=M('cork',(.42,.24,.12),.85);RUB=M('rub',(.50,.13,.05),.6);SUL=M('sul',(.90,.50,.006),.5);GREYT=M('gt',(.35,.38,.40),.35)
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
LM=[M(f'lm{i}',r=.6,tex=f'{S0}cls/lab{i}.png') for i in range(12)]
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
# ---- 教室 ----
W0=3.6;BW={'board':1.25,'cab':1.02,'win':1.02,'hood':1.25}[V]
box(0,-3,-.05,8,9,.1,M('fl',r=.25,tex=TX+'terrazzo_tiles_Diffuse.jpg',mul=(1.9,2.1,2.4)),0);box(0,-3,3.05,8,9,.1,WHT,0)
LX=-2.2
def window(y0,y1,x,z0=1.0,z1=2.6,rows=1):
    pass
DAY=glass('pane',(1,1,1),1.02)
if V=='win':
    z0,z1=1.02,2.5;xs=(-1.25,.62)
    box(0,BW+.12,z0/2,8,.24,z0,TILE,0);box(0,BW+.12,2.78,8,.24,.56,WALL,0);box(-2.6,BW+.12,1.76,2.7,.24,1.48,TILE,0);box(2.25,BW+.12,1.76,3.26,.24,1.48,TILE,0)
    box(-.31,BW-.02,z0+.005,2.05,.30,.035,M('sill',(.78,.77,.74),.18,coat=.5),.006);fr=M('frame',(.88,.89,.90),.3)
    for x in xs:box(x,BW+.12,1.76,.05,.07,1.5,fr)
    box(-.315,BW+.12,z0+.045,1.9,.07,.05,fr);box(-.315,BW+.12,z1,1.9,.07,.05,fr)
    for x in(-.34,-.28):box(x,BW+.10+(.03 if x>-.3 else 0),1.76,.055,.035,1.46,fr)
    box(-.30,BW+.055,1.60,.02,.03,.12,STEEL);glb('potted_plant_02',(-.93,BW-.02,z0+.02),.6,.36);glb('potted_plant_04',(.33,BW-.03,z0+.02),.3,.62);glb('potted_plant_01',(.56+.12,BW-.05,z0+.02),.3,.28) if 0 else None
    bottle(-.52,BW-.05,z0+.022,.9,9,'clear');bottle(.10,BW-.05,z0+.022,.85,4,'clear',glass('pk',(.85,.05,.35),1.33))
    # 水池与鹅颈龙头
    tubec([(.98,BW-.25,.9),(.98,BW-.25,1.24),(.98,BW-.32,1.31),(.98,BW-.42,1.28),(.98,BW-.44,1.18)],.011,STEEL);lathe(cm([(0,0),(2.6,0),(2.4,1.4),(1.4,1.8),(1.3,4),(0,4)]),STEEL,(.98,BW-.25,.9));rod((.98,BW-.25,.97),(1.06,BW-.29,.985),.007,STEEL);lathe(cm([(0,0),(1.5,0),(1.6,.8),(0,1)]),M('bl',(.02,.16,.55),.3),(1.07,BW-.295,.985))
    plane(1.25,BW-.003,1.55,.40,.56,M('pos',r=.5,tex=S0+'cls/poster.png'))
else:
    box(0,BW+.1,.5,8,.2,1.0,TILE if V=='cab' else M('dado',(.42,.58,.66),.5),0);box(0,BW+.1,2,8,.2,2.0,WALL,0)
# 左侧采光窗（各朝向共用，在画面左外）
box(LX-.1,-3,.5,.2,9,1,WALL,0);box(LX-.1,-3,2.85,.2,9,.3,WALL,0)
for y in(-7.2,-5.4,-3.6,-1.8,0):box(LX-.1,y+.75,1.85,.16,.35,1.7,WALL,0);box(LX-.1,y,1.85,.06,.04,1.7,WHT)
if V!='win':box(LX-.1,BW-.1,1.85,.2,.6,1.7,WALL,0)
box(2.9,-3,1.5,.2,9,3,WALL,0);box(0,-7.5,1.5,8,.2,3,WALL,0)
for x in(-.9,.9):
    for y in(-4,-1.6,.3):o=box(x,y,2.95,.18,1.2,.05,M('lamp',(1,1,1),.5),0);b=o.data.materials[0].node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.97,.92,1);b.inputs['Emission Strength'].default_value=7
if V in('board','hood'):
    bw,bh=3.2,1.1;zc=.99+bh/2;bm=M('bd',r=.55,tex=S0+'cls/board.jpg');plane(.02,BW-.012,zc,bw,bh,bm)
    for z in(zc-bh/2-.012,zc+bh/2+.012):box(.02,BW-.015,z,bw+.06,.035,.03,ALU)
    for x in(-bw/2,bw/2):box(.02+x,BW-.015,zc,.03,.035,bh,ALU)
    box(.02,BW-.055,zc-bh/2-.03,bw,.09,.012,ALU);ck=[M('c1',(.92,.92,.88),.9),M('c2',(.93,.72,.15),.9),M('c3',(.85,.35,.45),.9),M('c4',(.35,.6,.85),.9)]
    for i,(x,q) in enumerate([(-.52,0),(-.43,1),(-.36,0),(-.30,2),(.42,0),(.50,3),(.56,0)]):rod((x,BW-.06,zc-bh/2-.018),(x+.055+.01*(i%3),BW-.055-.006*(i%2),zc-bh/2-.018),.005,ck[q])
    box(.24,BW-.06,zc-bh/2+.0,.14,.05,.022,M('er1',(.10,.12,.35),.9));box(.24,BW-.06,zc-bh/2+.022,.14,.052,.024,OAK)
if V=='cab':
    wd=M('cabw',r=.38,tex=TX+'oak_veneer_01_Diffuse.jpg',nor=TX+'oak_veneer_01_nor_gl.jpg',mul=(1.25,1.15,1.02),ns=.3,coat=.2);d=.30;y=BW-d/2;x0,x1=-1.35,1.25
    box(0-.05,BW-.01,1.35,x1-x0,.02,1.1,M('bk',(.80,.77,.70),.6),0)
    for x in(x0,-.50,.38,x1):box(x,y,1.35,.022,d,1.12,wd,0)
    for z in(.915,1.205,1.495,1.90):[box((p+q)/2,y+.002,z,q-p-.022,d-.006,.022,wd,0) for p,q in((x0,-.50),(-.50,.38),(.38,x1))]
    cu=glass('cu',(.05,.35,.95),1.33);pk=glass('pk',(.90,.06,.38),1.33);pu=glass('pu',(.30,.08,.65),1.33);ye=glass('ye',(.95,.62,.05),1.33);gr=glass('gr',(.2,.75,.3),1.33);pw=M('pw',(.9,.9,.88),.9);pb=M('pb',(.05,.22,.72),.8);pg=M('pg',(.16,.5,.26),.85)
    K=[('clear',None),('powder',pw),('clear',cu),('powder',pw),('clear',pk),('clear',pu),('amber',None),('powder',pw),('amber',None),('clear',None),('powder',pw),('amber',None)]
    for zi,z in enumerate((.927,1.217,1.507)):
        x=x0+.075;i=zi*5
        while x<x1-.05:
            if min(abs(x+.50),abs(x-.38))<.05:x+=.04;continue
            k=i%12
            if zi==1 and -.12<x<.20:x=.21;continue
            if zi==0 and -.45<x<-.22:x=-.21;continue
            s=random.choice((1.0,1.12,1.25,1.0));bottle(x,y-.04+random.uniform(-.015,.02),z,s,k,*K[k],rot=random.uniform(-.25,.25));x+=.075*s+random.uniform(.008,.022);i+=1
    glb('vintage_microscope',(-.34,y-.02,.927),.5,.66)
    for x,c,h in((-.06,cu,5),(.10,ye,4)):
        lathe(cm([(0,0),(4.4,0),(4.7,.4),(1.5,8),(1.4,11),(1.7,11.2),(1.25,11.2),(1.25,8),(4.4,.6),(0,.25)]),GLS,(x,y-.03,1.217),64);lathe(cm([(0,.27),(4.38,.62),(4.38-h*.42,.62+h),(0,.62+h)]),c,(x,y-.03,1.217),56)
# ---- 讲台 ----
if V=='hood':
    EP=M('ep',(.60,.64,.66),.22,coat=.3);PN=M('pn',(.50,.58,.64),.42);box(0,.06,Z-.02,1.36,.66,.04,EP,.006);yb=.37
    for i,(z0,z1) in enumerate(((.908,1.035),(1.041,1.262),(1.268,1.95))):box(0,yb,(z0+z1)/2,1.26,.012,z1-z0,PN,.002)
    box(0,yb+.014,1.45,1.28,.01,1.1,DK,0)
    for x in(-.42,.42):
        for z in(.925,1.018,1.058,1.245,1.285):lathe(cm([(0,0),(.55,0),(.5,.28),(0,.34)]),STEEL,(x,yb-.006,z),20).rotation_euler=(math.pi/2,0,0)
    for x in(-.66,.66):
        for y in(-.25,.36):box(x,y,1.45,.05,.05,1.14,WHT,.004)
        plane(x,.05,1.45,.60,1.10,DAY,math.pi/2,math.pi/2);box(x,.055,.925,.044,.555,.046,WHT,0)
    box(0,.05,2.03,1.37,.66,.04,WHT,0);lm=M('hl',(1,1,1),.5);lb=lm.node_tree.nodes['Principled BSDF'];lb.inputs['Emission Color'].default_value=(1,.98,.95,1);lb.inputs['Emission Strength'].default_value=9;box(0,.0,1.985,.9,.10,.03,lm,.004);box(0,-.29,1.93,1.37,.03,.16,WHT,.004)
    ye=M('yel',(.90,.62,.03),.35);gn=M('grn',(.03,.38,.16),.35)
    for x,q in((-.31,ye),(.36,gn)):
        rod((x,yb-.01,1.185),(x,yb-.075,1.185),.011,STEEL);rod((x,yb-.07,1.19),(x,yb-.07,1.145),.0075,STEEL);rod((x,yb-.045,1.19),(x,yb-.045,1.215),.007,STEEL);box(x,yb-.045,1.222,.05,.014,.012,q,.003)
    box(.22,yb-.012,1.20,.12,.014,.085,WHT,.004)
    for x in(.195,.245):box(x,yb-.02,1.20,.006,.003,.018,DK,0)
    sg=M('sg',r=.5,tex=S0+'cls/sign.png');plane(-.06,yb-.0085,1.205,.20,.055,sg)
else:box(0,.06,Z-.02,2.4,.66,.04,OAK,.006)
def plate(x,y,z,w,h,t,rx=1.15):pass
if V=='board' and not BG:
    wd=M('rk',r=.4,tex=TX+'oak_veneer_01_Diffuse.jpg',mul=(.85,.62,.45),coat=.2);box(0,0,Z+.010,.342,.050,.02,wd,0)
    for yy in(.0205,-.0205):box(0,yy,Z+.106,.34,.006,.013,wd,.001)
    for x in(-.166,.166):box(x,0,Z+.066,.010,.048,.093,wd,0)
    for i,(x,c) in enumerate(zip((-.14,-.07,0,.07,.14),((.42,.06,.60),(1,.12,.45),(1,.34,.60),(.95,.10,.10),(1,.62,.10)))):tube(x,0,Z+.02);liq(x,0,Z+.02,1.285,5.2,glass(f'q{i}',c,1.18))
    bottle(-.255,.06,Z,1.05,8,'amber',rot=.3);bottle(.30,.10,Z,1.0,1,'clear',rot=-.3);glb('binder_notebook',(.36,-.02,Z),.5,.8) if 0 else None
if V=='cab' and not BG:
    for x,c in((-.14,(.98,.99,1)),(0,(.98,.99,1)),(.14,(.98,.88,.30))):
        beaker(x,0,Z,3.6,8.8);liq(x,0,Z,3.43,6.2,glass(f'b{x}',c,1.2),False,.25)
        if x<.1:
            for i in range(150):
                a=random.random()*6.28;r=3.1*math.sqrt(random.random());bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.0006,.0014),location=(x+r*math.cos(a)/100,r*math.sin(a)/100,Z+(.0622 if i%2 else .0042+random.random()*.004)));bpy.context.object.data.materials.append(SUL)
    lathe(cm([(0,0),(3.9,0),(4.5,.5),(4.4,.6),(3.8,.18),(0,.18)]),WHT,(0,-.12,Z))
    for i in range(46):
        a=random.random()*6.28;r=2.2*random.random()**.7;bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.003,.0085),location=(r*math.cos(a)/100,-.12+r*math.sin(a)/100,Z+.004+(2.2-r)*.006*random.random()));o=bpy.context.object;o.rotation_euler=(random.random()*6,)*3;o.scale=(1,.7,1.2);o.data.materials.append(SUL)
if V=='win' and not BG:
    lathe(cm([(0,0),(6,0),(6.5,.55),(6.5,7),(7.05,7.3),(7.1,7.5),(6.9,7.6),(6.26,7.1),(6.26,.6),(5.9,.3),(0,.28)]),GLS,(0,0,Z),110);liq(0,0,Z,6.24,5.3,WAT,False,.3)
    R=1.35;q=1.24;pr=[(R*math.sin(i/12*math.pi/2),15-R*(1-math.cos(i/12*math.pi/2))) for i in range(13)]+[(R,.3),(R+.2,0),(q,.25)]+[(q*math.sin(i/12*math.pi/2),14.89-q*(1-math.cos(i/12*math.pi/2))) for i in range(12,-1,-1)];lathe(cm(pr),GLS,(0,0,Z+.03));lathe(cm([(0,5.2-3),(1.23,5.2-3),(1.23,11.6),(0,11.55)]),WAT,(0,0,Z+.03),56)
    box(-.115,.04,Z+.006,.10,.065,.012,IRON,.002);rod((-.115,.04,Z+.01),(-.115,.04,Z+.27),.0042,STEEL);rod((-.13,.04,Z+.145),(-.018,0,Z+.145),.0032,STEEL);box(-.115,.04,Z+.145,.018,.018,.02,IRON);lathe(cm([(1.37,-.6),(1.72,-.6),(1.72,.6),(1.37,.6)]),IRON,(0,0,Z+.145),48,True);bottle(.24,.10,Z,1.05,9,'clear',rot=-.25)
# ---- 光 ----
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S0+'cls/out.hdr');mp=t.nodes.new('ShaderNodeMapping');co=t.nodes.new('ShaderNodeTexCoord');mp.inputs['Rotation'].default_value=(0,0,{'win':float(__import__('os').environ.get('ROT','0'))}.get(V,.6));t.links.new(co.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value={'win':4.5}.get(V,1.0)
def area(p,t,sx,sy,E,c):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=E;l.color=c;o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
area((-2.0,-.6,1.95),(0,.3,1.0),2.4,1.4,62,(1,.96,.90));area((.3,-1.9,2.2),(0,.3,1.0),2.6,1.2,40,(1,.97,.93))
if V=='win':area((-.3,BW+.05,1.8),(0,0,.9),1.8,1.3,26,(.95,.98,1))
if V=='hood':area((0,-.02,1.93),(0,.05,.9),.9,.35,9,(1,.98,.95))
c=bpy.data.cameras.new('c');c.clip_start=.02;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o
if BG:
    c.type='PANO';c.panorama_type='EQUIRECTANGULAR'
    if BG=='hi':
        for k,a in(('longitude_min',-70),('longitude_max',70),('latitude_min',-35),('latitude_max',35)):setattr(c,k,math.radians(a))
    o.location=(0,-.46 if BG=='hi' else 0,Z+.12);o.rotation_euler=(math.pi/2,0,0)
else:
    c.sensor_fit='VERTICAL';c.angle_y=math.radians(30);d,el,az={'board':(.47,.10,0),'cab':(.47,.15,.05),'win':(.48,.11,.05),'hood':(.47,.1,0)}[V];tg=Vector((0,0,Z+{'cab':.055}.get(V,.088)));o.location=tg+Vector((d*math.cos(el)*math.sin(az),-d*math.cos(el)*math.cos(az),d*math.sin(el)));o.rotation_euler=(tg-o.location).to_track_quat('-Z','Y').to_euler()
R=S.render;R.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=24;S.cycles.transmission_bounces=24;S.cycles.transparent_max_bounces=16;S.cycles.caustics_refractive=S.cycles.caustics_reflective=False;S.cycles.sample_clamp_indirect=6;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03
R.resolution_x=RX;R.resolution_y=RY;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure={'win':-.55,'cab':.0}.get(V,.2);R.filepath=f'{S0}cls/{V}.png'
if BG:S.view_settings.view_transform='Raw';S.view_settings.look='None';S.view_settings.exposure=0;R.image_settings.file_format='OPEN_EXR';R.filepath=f'{S0}cls/bg_{V}_{BG}.exr'
bpy.ops.render.render(write_still=True)
