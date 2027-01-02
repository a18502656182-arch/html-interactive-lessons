import bpy,bmesh,math,random,sys,os
from mathutils import Vector,Matrix,noise,Euler
S0='/tmp/claude-0/s/558936817104/scratchpad/';OUT,RX,RY,SP=sys.argv[-4],*map(int,sys.argv[-3:]);VOL=os.environ.get('VOL','1')=='1'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection;R=random.Random(5);U=R.uniform;TX=S0+'so/tx/'
# ---------- 材质：贴图按物体坐标盒式投影 ----------
def M(n,c=(.8,.8,.8),r=.5,m=0,tex=None,sc=.25,mul=None,ns=.6,rust=0,em=None,coat=0,dirt=.0):
    x=bpy.data.materials.new(n);x.use_nodes=True;t=x.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat
    g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,)*3;L.new(g.outputs['Position'],mp.inputs[0]);col=None
    def im(k,nc=0):
        i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(TX+k,check_existing=True);i.projection='BOX';i.projection_blend=.15;L.new(mp.outputs[0],i.inputs[0])
        if nc:i.image.colorspace_settings.name='Non-Color'
        return i.outputs[0]
    def mix(a,bb,f,bt='MIX'):
        q=N.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type=bt
        for s,v in((q.inputs[0],f),(q.inputs[6],a),(q.inputs[7],bb)):
            if isinstance(v,(int,float)):s.default_value=v
            elif isinstance(v,tuple):s.default_value=(*v,1)
            else:L.new(v,s)
        return q.outputs[2]
    if tex:
        col=im(tex+'_Diffuse.jpg')
        if mul:col=mix(col,mul,1.,'MULTIPLY')
        if os.path.exists(TX+tex+'_nor_gl.jpg'):q=N.new('ShaderNodeNormalMap');q.inputs[0].default_value=ns;q.space='TANGENT';bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=ns*.5;bp.inputs['Distance'].default_value=.05;L.new(im(tex+'_Diffuse.jpg'),bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    if rust or dirt:
        nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.55;nz.inputs['Detail'].default_value=9;nz.inputs['Roughness'].default_value=.68;v=N.new('ShaderNodeMapping');v.inputs['Scale'].default_value=(1.6,1.6,.35);L.new(g.outputs['Position'],v.inputs[0]);L.new(v.outputs[0],nz.inputs['Vector']);rp=N.new('ShaderNodeMapRange');k=rust or dirt;rp.inputs[1].default_value=.66-.22*k;rp.inputs[2].default_value=.74-.10*k;L.new(nz.outputs[0],rp.inputs[0]);col=mix(col or c,(.20,.075,.03) if rust else (.16,.14,.11),rp.outputs[0])if rust else mix(col or c,mix(col or c,(.35,.32,.28),1.,'MULTIPLY'),rp.outputs[0])
    if col:L.new(col,b.inputs['Base Color'])
    if em:b.inputs['Emission Color'].default_value=(*em[0],1);b.inputs['Emission Strength'].default_value=em[1]
    return x
CON=M('con',tex='concrete_wall_008',sc=.2,mul=(1.15,1.13,1.08),r=.8,dirt=.5);SLAB=M('slab',tex='concrete_floor_worn_001',sc=.16,mul=(1.25,1.22,1.15),r=.75);ROAD=M('road',tex='asphalt_02',sc=.18,r=.85,mul=(1.1,1.1,1.1));CLAD=M('clad',(.20,.42,.60),.42,.25,rust=.25);CLW=M('clw',(.80,.82,.82),.4,.2,rust=.25);STEEL=M('steel',(.62,.65,.67),.32,.9,rust=.3);GAL=M('gal',(.52,.55,.57),.38,.85);DK=M('dk',(.10,.115,.13),.5,.5,rust=.3);YEL=M('yel',(.92,.58,.03),.42,0,rust=.2);RED=M('red',(.72,.07,.04),.45,0,rust=.25);WHT=M('wht',(.86,.86,.84),.45,0,dirt=.55);GRN=M('grn',(.05,.36,.25),.42,.1,rust=.25);BLU=M('blu',(.04,.20,.46),.4,.1,rust=.2);ORG=M('org',(.90,.27,.03),.45,.1,rust=.25);BRK=M('brk',tex='red_brick',sc=.33,mul=(1.25,1.05,.95),r=.85);COAL=M('coal',(.014,.014,.016),.55);SUL=M('sul',(.93,.72,.045),.75);GYP=M('gyp',(.88,.87,.83),.9);SLUR=M('slur',(.80,.83,.82),.12,coat=1);REF=M('ref',tex='red_brick',sc=.5,mul=(1.5,.95,.7),r=.9);CAT=M('cat',(.85,.36,.06),.7,em=((1,.28,.04),1.1));WOOD=M('wood',(.34,.20,.10),.7);ACID=M('acid',(.75,.52,.10),.08,coat=1);OCH=M('och',(.52,.38,.09),.45,.1,rust=.2);OLV=M('olv',(.30,.40,.16),.45,.1,rust=.2);GLOW=M('glow',(1,.35,.06),.6,em=((1,.28,.04),9))
def glassm(n,c,a=.2):
    x=bpy.data.materials.new(n);x.use_nodes=True;t=x.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');g=t.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.03;tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(*c,1);f=t.nodes.new('ShaderNodeFresnel');mx=t.nodes.new('ShaderNodeMixShader');t.links.new(f.outputs[0],mx.inputs[0]);t.links.new(tr.outputs[0],mx.inputs[1]);t.links.new(g.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0]);return x
GLS=glassm('gls',(.86,.95,.96))
# ---------- 网格工具 ----------
def obj(vs,fs,m,sm=False,n='o'):
    me=bpy.data.meshes.new(n);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(n,me);C.objects.link(o);me.materials.append(m)
    if sm:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        for e in bm.edges:
            if len(e.link_faces)==2 and e.calc_face_angle(0)>.6:e.smooth=False
        bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
F6=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def box(x,y,z,a,b,c,m,bv=0,rz=0):  # z 为底
    o=obj([(sx*a/2,sy*b/2,h) for h in(0,c) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))],F6,m);o.location=(x,y,z);o.rotation_euler[2]=rz
    if bv:q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=2
    return o
def lat(pr,m,p,n=64,a0=0,a1=2*math.pi):  # 可只转一部分，做剖面
    full=a1-a0>6.28;k=len(pr);N=n if full else n+1;vs=[(r*math.cos(a0+(a1-a0)*i/n),r*math.sin(a0+(a1-a0)*i/n),h) for i in range(N) for r,h in pr];fs=[(i*k+j,((i+1)%N)*k+j,((i+1)%N)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)];o=obj(vs,fs,m,True);o.location=p;return o
def rod(a,b,r,m,n=12):
    a,b=Vector(a),Vector(b);d=b-a;q=d.to_track_quat('Z','Y').to_matrix();L=d.length;vs=[a+q@Vector((r*math.cos(i/n*6.2832),r*math.sin(i/n*6.2832),h)) for h in(0,L) for i in range(n)];fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))];return obj(vs,fs,m,True)
def beams(L,r,m,n=6):  # 很多细杆合成一个物体
    vs=[];fs=[]
    for a,b in L:
        a,b=Vector(a),Vector(b);d=b-a
        if d.length<1e-4:continue
        q=d.to_track_quat('Z','Y').to_matrix();k=len(vs)
        vs+=[p+q@Vector((r*math.cos(i/n*6.2832),r*math.sin(i/n*6.2832),0)) for p in(a,b) for i in range(n)];fs+=[(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i) for i in range(n)]
    return obj(vs,fs,m,True)
def pipe(pts,r,m,fl=True):
    P=[Vector(p) for p in pts];c=bpy.data.curves.new('p','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=8;s=c.splines.new('BEZIER');Q=[(P[0],None)];e=r*2.2
    for i in range(1,len(P)-1):
        u=(P[i-1]-P[i]).normalized();v=(P[i+1]-P[i]).normalized();Q+=[(P[i]+u*e,-u),(P[i]+v*e,v)]
    Q.append((P[-1],None));s.bezier_points.add(len(Q)-1)
    for i,(b,(q,d)) in enumerate(zip(s.bezier_points,Q)):
        b.co=q;b.handle_left=b.handle_right=q
        if d is not None:
            if i%2:b.handle_right=q+d*e*.56;b.handle_left=q-d*.05
            else:b.handle_left=q-d*e*.56;b.handle_right=q+d*.05
    o=bpy.data.objects.new('p',c);C.objects.link(o);c.materials.append(m)
    if fl:
        for a,b in zip(P,P[1:]):
            d=b-a;k=max(1,int(d.length/3.2))
            for i in range(1,k+1):
                q=a+d*(i/(k+1));rod(q-d.normalized()*.05,q+d.normalized()*.05,r*1.28,m,20)
    return o
def rail(P,h=1.05,m=YEL,close=False):
    L=[];P=[Vector(p) for p in P]+([Vector(P[0])] if close else [])
    for a,b in zip(P,P[1:]):
        k=max(1,round((b-a).length/1.3))
        for z in(.55,h):L.append((a+Vector((0,0,z)),b+Vector((0,0,z))))
        for i in range(k+1):q=a+(b-a)*i/k;L.append((q,q+Vector((0,0,h))))
    return beams(L,.028,m)
def ring(x,y,z,r,m=YEL,n=20,a0=0,a1=6.2832):return rail([(x+r*math.cos(a0+(a1-a0)*i/n),y+r*math.sin(a0+(a1-a0)*i/n),z) for i in range(n+1)],m=m)
def deck(x,y,z,r0,r1,a0=0,a1=6.2832):lat([(r0,z),(r1,z),(r1,z+.1),(r0,z+.1)],GAL,(x,y,0),48,a0,a1);ring(x,y,z+.1,r1-.06,a0=a0,a1=a1)
def ladder(x,y,z0,z1,ax=(1,0)):
    a=Vector((ax[0]*.22,ax[1]*.22,0));o=Vector((x,y,0));L=[(o-a+Vector((0,0,z0)),o-a+Vector((0,0,z1))),(o+a+Vector((0,0,z0)),o+a+Vector((0,0,z1)))]+[(o-a+Vector((0,0,z0+i*.3)),o+a+Vector((0,0,z0+i*.3))) for i in range(int((z1-z0)/.3))];beams(L,.025,YEL)
def stairs(a,b,w=.9):
    a,b=Vector(a),Vector(b);d=b-a;s=Vector((-d.y,d.x,0)).normalized()*w/2;n=int(abs(d.z)/.22)
    for i in range(n):q=a+d*(i+.5)/n;box(q.x,q.y,q.z,.3,w,.04,GAL,rz=math.atan2(d.y,d.x))
    beams([(a+s,b+s),(a-s,b-s)],.07,YEL);beams([(a+k*s+Vector((0,0,h)),b+k*s+Vector((0,0,h))) for k in(-1,1) for h in(.5,1)]+[(a+d*i/6+k*s,a+d*i/6+k*s+Vector((0,0,1))) for i in range(7) for k in(-1,1)],.028,YEL)
def frame(x0,x1,y0,y1,zs,m=GAL,r=.11,br=True):
    L=[]
    for x in(x0,x1):
        for y in(y0,y1):L.append(((x,y,zs[0]),(x,y,zs[-1])))
    for i,z in enumerate(zs[1:]):
        L+=[((x0,y,z),(x1,y,z)) for y in(y0,y1)]+[((x,y0,z),(x,y1,z)) for x in(x0,x1)]
        if br:
            q=zs[i]
            for y in(y0,y1):L+=[((x0,y,q),(x1,y,z)),((x1,y,q),(x0,y,z))]
    return beams(L,r,m,8)
def heap(x,y,r,h,m,n=70,seed=0,ry=1,gr=.10):
    vs=[];fs=[]
    for j in range(n):
        for i in range(n):
            u,v=(i/(n-1)*2-1)*1.25,(j/(n-1)*2-1)*1.25;d=math.hypot(u,v);z=h*max(0,1-d)**.85 if d<1 else 0;z+=(noise.fractal(Vector((u*3+seed,v*3,1)),1,2,4)*.14*h+noise.noise(Vector((u*22,v*22,seed)))*gr*h)*max(0,1.05-d);vs.append((u*r,v*r*ry,z-.06 if d>1 else z))
    for j in range(n-1):
        for i in range(n-1):k=j*n+i;fs.append((k,k+1,k+n+1,k+n))
    o=obj(vs,fs,m,False);o.location=(x,y,.13);return o
# ---------- 地形 ----------
def lake(x,y):  # >0 在湖里
    return 1-math.hypot((x-35)/15.5,(y+6)/15)+.10*noise.noise(Vector((x*.13,y*.13,3)))+.05*noise.noise(Vector((x*.4,y*.4,8)))
def gh(x,y):
    l=lake(x,y);z=-.05
    if l>-.12:z-=min(2.2,(l+.12)*7)
    s=max(0,min(1,(math.hypot((x+2)/46,(y-4)/24)-1)/.7));z+=s*(1.1*noise.fractal(Vector((x*.05,y*.05,2)),1,2,4)+.5)
    f=max(0,y-85);z+=f**1.05*.085*(1+.75*noise.fractal(Vector((x*.016,y*.016,5)),.9,2.1,6))+max(0,abs(x)-95)*.05*(1+noise.noise(Vector((x*.03,y*.03,1))))*(y>10)
    return z
def terr():
    xs=[-230+i*1.0 for i in range(461)];ys=[-45+j*.95 for j in range(400)];n=len(xs);vs=[(x,y,gh(x,y)) for y in ys for x in xs];fs=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(len(ys)-1) for i in range(n-1)]
    G=M('gr',tex='aerial_grass_rock',sc=.055,mul=(.50,.86,.44),r=.95);t=G.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];c0=b.inputs['Base Color'].links[0].from_socket;g=N.new('ShaderNodeNewGeometry')
    def im(k,s,mu):
        mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(s,)*3;L.new(g.outputs['Position'],mp.inputs[0]);i=N.new('ShaderNodeTexImage');i.image=bpy.data.images.load(TX+k+'_Diffuse.jpg',check_existing=True);i.projection='BOX';i.projection_blend=.3;L.new(mp.outputs[0],i.inputs[0]);q=N.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=1;L.new(i.outputs[0],q.inputs[6]);q.inputs[7].default_value=(*mu,1);return q.outputs[2]
    at=N.new('ShaderNodeVertexColor');at.layer_name='w';sp=N.new('ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0])
    for k,ch in((im('sparse_grass',.14,(.58,1.0,.38)),0),(im('brown_mud',.15,(1.15,1.0,.8)),1),(im('aerial_rocks_02',.03,(.85,.92,.95)),2)):
        q=N.new('ShaderNodeMix');q.data_type='RGBA';L.new(sp.outputs[ch],q.inputs[0]);L.new(c0,q.inputs[6]);L.new(k,q.inputs[7]);c0=q.outputs[2]
    L.new(c0,b.inputs['Base Color']);o=obj(vs,fs,G);me=o.data;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));ca=me.color_attributes.new('w','FLOAT_COLOR','POINT')
    for i,(x,y,z) in enumerate(vs):
        l=lake(x,y);near=max(0,min(1,(60-y)/20));mud=max(0,min(1,(l+.14)*9));z2=gh(x+1,y) if y>50 else z;rk=max(0,min(1,(abs(z2-z)-.33)*5+noise.noise(Vector((x*.05,y*.05,9)))*.5)) if y>58 else 0;ca.data[i].color=(near*.9,mud,rk,1)
terr()
W=bpy.data.materials.new('water');W.use_nodes=True;t=W.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.022,.085,.082,1);b.inputs['Roughness'].default_value=.05;b.inputs['Specular IOR Level'].default_value=.7;nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.7;nz.inputs['Detail'].default_value=5;g=t.nodes.new('ShaderNodeNewGeometry');t.links.new(g.outputs['Position'],nz.inputs['Vector']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.32;bp.inputs['Distance'].default_value=.12;t.links.new(nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
obj([(12,-32,-.62),(62,-32,-.62),(62,18,-.62),(12,18,-.62)],[(0,1,2,3)],W)
# 厂区地坪、路
box(-11,4,-.9,64,31,1.0,SLAB,.05);box(-12,-9.2,-.88,66,4.6,1.02,ROAD);beams([((-44+i*3,-9.2,.145),(-42.5+i*3,-9.2,.145)) for i in range(21)],.05,WHT)
for y in(-6.75,-11.65):box(-12,y,.05,66,.28,.22,CON,.03)
# ---------- 煤场、输煤栈桥 ----------
heap(-35,0,6.2,4.2,COAL,120,1,gr=.16);heap(-29.5,-3.3,3.0,1.9,COAL,80,4,gr=.16)
for i in range(150):
    a,d=U(0,6.3),U(.75,1.25);o=box(-35+math.cos(a)*6.2*d,math.sin(a)*6.2*d,.12,s:=U(.12,.4),s*.8,s*.7,COAL,rz=U(0,3))
A,B=Vector((-31,3.5,1.0)),Vector((-20,8,15.6));d=(B-A);s=Vector((-d.y,d.x,0)).normalized()
def gal(w,h,a=A,b=B):
    L=[];n=14
    for k in(-1,1):
        for z in(0,h):L.append((a+s*w*k+Vector((0,0,z)),b+s*w*k+Vector((0,0,z))))
        for i in range(n):p=a+(b-a)*i/n+s*w*k;q=a+(b-a)*(i+1)/n+s*w*k;L+=[(p,p+Vector((0,0,h))),(p+Vector((0,0,h if i%2 else 0)),q+Vector((0,0,0 if i%2 else h)))]
    return beams(L,.07,BLU)
gal(1.0,1.5)
q=Vector((0,0,.35));v=[A+s*.75+q,A-s*.75+q,B-s*.75+q,B+s*.75+q];obj(v,[(0,1,2,3)],DK);vs=[]
for i in range(420):
    p=A+d*U(0,.99)+s*U(-.5,.5)+Vector((0,0,.42));a=U(.10,.24);box(p.x,p.y,p.z,a,a*.8,a*.8,COAL,rz=U(0,3))
for f in(.35,.68):
    p=A+d*f
    for k in(-1,1):rod((p.x+s.x*k*1.6,p.y+s.y*k*1.6,0),(p.x+s.x*k,p.y+s.y*k,p.z),.16,BLU)
box(-31.6,3.2,0,3,3,2.6,CLAD,.05);box(-31.6,3.2,2.6,3.3,3.3,.18,DK)
# ---------- 锅炉房（正面剖开） ----------
bx,by,bw,bd,bh=-16.5,6.5,11,9,16
box(bx,by+bd/2,0,bw,.25,bh,CLAD);box(bx-bw/2,by,0,.25,bd,bh,CLAD);box(bx+bw/2,by,0,.25,bd,bh,CLAD);box(bx,by,bh,bw+.7,bd+.7,.35,DK,.05)
beams([((bx-bw/2-.15,by-bd/2+i*.45,.2),(bx-bw/2-.15,by-bd/2+i*.45,bh)) for i in range(20)]+[((bx+bw/2+.15,by-bd/2+i*.45,.2),(bx+bw/2+.15,by-bd/2+i*.45,bh)) for i in range(20)],.06,CLAD)
frame(bx-bw/2,bx+bw/2,by-bd/2,by+bd/2,[0,4,8,12,16],GAL,.16,False)
for x in(-16.5+k*2.75 for k in(-2,2)):rod((x,by-bd/2,0),(x,by-bd/2,bh),.13,GAL)
for z in(4,12):box(bx-4.4,by,z,2.1,bd-.6,.12,GAL);box(bx+4.4,by,z,2.1,bd-.6,.12,GAL);rail([(bx-5.3,by-4.2,z+.12),(bx-3.4,by-4.2,z+.12)]);rail([(bx+3.4,by-4.2,z+.12),(bx+5.3,by-4.2,z+.12)])
fx,fy=bx,by-.3
box(fx,fy+3.0,.4,6.4,.5,12.6,REF);box(fx-3.1,fy,.4,.5,6.2,12.6,REF);box(fx+3.1,fy,.4,.5,6.2,12.6,REF);box(fx,fy,.1,6.9,6.4,.5,REF);box(fx,fy,13,6.9,6.4,.4,STEEL)
beams([((fx-2.75+i*.26,fy+2.68,.8),(fx-2.75+i*.26,fy+2.68,12.9)) for i in range(22)]+[((fx+k*2.78,fy-2.9+i*.27,.8),(fx+k*2.78,fy-2.9+i*.27,12.9)) for i in range(21) for k in(-1,1)],.085,STEEL)
for i in range(240):
    a=U(.14,.42);box(fx+U(-2.6,2.6),fy+U(-2.9,2.4),.58+U(0,.45),a,a,a*.8,R.choice([COAL,GLOW,GLOW,REF]),rz=U(0,3))
lat([(0,0),(.95,0),(.95,7.5),(0,7.5)],STEEL,(0,0,0)).matrix_world=Matrix.Translation((fx-3.75,by,14.6))@Matrix.Rotation(math.pi/2,4,'Y')
for k in range(6):box(bx-3.6+k*1.45,by-bd/2+.0,13.6,.06,.06,2.4,GAL)
# 汽包上的蒸汽管与屋顶设备
for x in(-19.5,-16.5,-13.5):lat([(0,0),(.55,0),(.55,1.0),(.8,1.1),(.8,1.35),(0,1.7)],GAL,(x,8,16.35),24)
rail([(bx-5.7,by-4.7,16.35),(bx+5.7,by-4.7,16.35),(bx+5.7,by+4.7,16.35),(bx-5.7,by+4.7,16.35)],close=True);stairs((-9.9,1.2,0),(-9.9,8,8));
# ---------- 脱硫塔（剖开看喷淋） ----------
tx,ty,tr=-2.2,6.5,3.1;a0,a1=math.radians(-28),math.radians(208)
lat([(tr,1),(tr,13.5),(1.5,16),(1.5,17.2),(1.38,17.2),(1.38,16),(tr-.16,13.4),(tr-.16,1),(tr,1)],GRN,(tx,ty,0),72,a0,a1);lat([(0,.2),(tr+.5,.2),(tr+.5,1),(0,1)],CON,(tx,ty,0));lat([(tr+.02,1),(tr+.02,4.4),(tr-.12,4.4),(tr-.12,1)],GLS,(tx,ty,0),72);lat([(0,1),(tr-.17,1),(tr-.17,3.7),(0,3.7)],SLUR,(tx,ty,0),72)
lat([(1.38,13.6),(tr+.08,13.5),(tr+.08,13.7),(1.5,16.05)],GRN,(tx,ty,0),72)
for z in(5.2,9.1,12.9):lat([(tr+.02,z),(tr+.14,z),(tr+.14,z+.16),(tr+.02,z+.16)],YEL,(tx,ty,0),72)
DRP=M('drp',(.80,.93,.98),.1,coat=1);dv=[]
for z in(8.2,9.9,11.6):
    beams([((tx-2.8,ty+k*.9-.2,z),(tx+2.8,ty+k*.9-.2,z)) for k in(-2,-1,0,1,2)]+[((tx-2.9,ty-2.2,z),(tx-2.9,ty+2.2,z))],.085,ORG)
    for k in(-2,-1,0,1):
        for i in range(6):
            x,y=tx-2.3+i*.92,ty+k*.9-.2
            if math.hypot(x-tx,y-ty)>2.7:continue
            rod((x,y,z-.25),(x,y,z),.07,ORG,8)
            for j in range(16):
                a,c=U(0,6.3),U(.1,.5);dv.append(((x,y,z-.25),(x+math.cos(a)*c,y+math.sin(a)*c,z-U(.7,1.45))))
beams(dv,.013,DRP,4)
me=bpy.data.meshes.new('ico');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1);bm.to_mesh(me);bm.free();me.materials.append(DRP)
for i in range(1400):
    a,r=U(0,6.3),2.7*math.sqrt(U(0,1));o=bpy.data.objects.new('d',me);C.objects.link(o);o.location=(tx+r*math.cos(a),ty+r*math.sin(a),U(3.8,11));k=U(.025,.06);o.scale=(k,k,k*1.5)
for z in(7.2,12.9):deck(tx,ty,z,tr+.1,tr+1.15,a0,a1)
ladder(tx+2.4,ty-3.3,.1,7.2);
# 进气烟道、净气烟道、烟囱
def duct(P,w,h,m):
    for a,b in zip(P,P[1:]):
        a,b=Vector(a),Vector(b);d=b-a;L=d.length;o=obj([(x,y*w/2,z*h/2) for x in(-.0,L) for y,z in((-1,-1),(1,-1),(1,1),(-1,1))],F6,m);o.matrix_world=Matrix.Translation(a)@d.to_track_quat('X','Z').to_matrix().to_4x4()
        for i in range(int(L/1.1)+1):
            o=box(0,0,0,.1,w+.22,h+.22,m);o.matrix_world=Matrix.Translation(a+d.normalized()*min(L,i*1.1))@d.to_track_quat('X','Z').to_matrix().to_4x4()@Matrix.Translation((0,0,-(h+.22)/2))
duct([(-11.2,8,10.6),(-8.3,8,10.6),(-8.3,8,6.2),(-5.1,7.4,6.2)],1.9,1.9,STEEL);frame(-9.6,-7,6.6,9.4,[0,2.6,5.1],GAL,.1)
pipe([(tx,ty,17.1),(tx,ty,18.6),(5.5,12.5,18.6),(5.5,14,18.6)],1.0,GRN);frame(1.2,3.2,9.6,11.6,[0,4,8,12,16,17.5],GAL,.1)
def stack(x,y,h,r0,r1,bands):
    n=14
    for i in range(n):
        u,v=i/n,(i+1)/n;lat([(r0+(r1-r0)*u,h*u),(r0+(r1-r0)*v,h*v)]+([(r1-.18,h),(r1-.18,h-3)] if i==n-1 else []),bands(i),(x,y,0),56)
stack(6,16,28,1.9,1.25,lambda i:RED if i>8 and i%2 else WHT);lat([(0,0),(3,0),(3,.9),(0,.9)],CON,(6,16,0))
for z in(12,20,25.8):deck(6,16,z,1.3+.6*(1-z/28),2.7)
ladder(6,13.95,.9,25.8)
# 石灰石浆液罐、石膏
for x,y,m in((-7.6,-.6,WHT),(-4.3,-.6,WHT)):
    lat([(0,.1),(1.35,.1),(1.35,3.6),(.3,4.4),(0,4.4)],m,(x,y,0));ring(x,y,3.7,1.3,n=14);ladder(x-1.0,y-1.15,.1,4);rod((x,y,4.4),(x,y,5.1),.3,ORG,20)
box(-5.95,-.6,4.42,3.0,.8,.08,GAL);pipe([(-3.6,-.2,1.0),(-2.6,-.2,1.0),(-2.6,3.0,1.0),(-2.6,3.5,1.6)],.2,BLU);pipe([(tx-3,ty-1.4,1.8),(tx-4.1,ty-2.2,1.8),(tx-4.1,ty-2.2,10),(tx-2.9,ty-1.3,10)],.19,BLU);pipe([(tx-3,ty-1,2.2),(tx-4.6,ty-1.6,2.2),(tx-4.6,ty-1.6,11.6),(tx-2.9,ty-.9,11.6)],.19,BLU)
heap(.6,-2.6,2.4,1.9,GYP,90,7,gr=.05);rod((.3,.5,0),(.3,.5,3.0),.12,YEL);o=box(.5,-.6,2.9,1.1,3.6,.18,DK);o.rotation_euler[0]=.10;box(.3,1.4,0,1.8,1.6,3.3,CLW,.05)
# ---------- 硫黄堆、焚硫炉、转化器、吸收塔、酸罐 ----------
heap(10.0,-4.4,2.0,1.65,SUL,110,9,gr=.10)
for i in range(70):
    a=U(0,6.3);d=U(.9,1.25);k=U(.06,.2);box(10+2.0*d*math.cos(a),-4.4+2.0*d*math.sin(a),.12,k,k,k*.8,SUL,rz=U(0,3))
mx,my=6.0,-3.5
box(mx,my+.93,.55,2.7,.07,2.2,STEEL);box(mx-1.33,my,.55,.07,1.9,2.2,STEEL);box(mx+1.33,my,.55,.07,1.9,2.2,STEEL);box(mx,my,.48,2.74,1.94,.09,STEEL)
for a in(-1.25,1.25):
    for b in(-.85,.85):box(mx+a,my+b,.1,.14,.14,.4,DK)
for z,t in((2.72,.10),(.48,.10)):[box(mx,my+b,z,2.86,.10,t,ORG) for b in(-.98,.98)];[box(mx+a,my,z,.10,2.0,t,ORG) for a in(-1.38,1.38)]
for z in(.85,1.15):pipe([(mx-1.25,my+.6,z),(mx+1.1,my+.6,z),(mx+1.1,my+.1,z),(mx-1.1,my+.1,z),(mx-1.1,my-.4,z),(mx+1.25,my-.4,z)],.06,RED,False)
pipe([(mx-1.3,my+.6,1.15),(mx-1.75,my+.6,1.15),(mx-1.75,my+.6,3.45),(mx-1.75,-4.6,3.45)],.07,RED)
def incl(a,b,w,h,m):
    a,b=Vector(a),Vector(b);d=b-a;o=obj([(x,y*w/2,z) for x in(0,d.length) for y,z in((-1,0),(1,0),(1,h),(-1,h))],F6,m);o.matrix_world=Matrix.Translation(a)@d.to_track_quat('X','Z').to_matrix().to_4x4();return o
incl((9.0,-4.3,.45),(6.7,-3.6,3.15),.62,.08,DK);[incl((9.0+q[0],-4.3+q[1],.5),(6.7+q[0],-3.6+q[1],3.2),.05,.26,ORG) for q in((.09,.3),(-.09,-.3))];[rod((x,y,0),(x,y,z),.07,ORG) for x,y,z in((7.75,-3.65,1.85),(7.75,-4.2,1.85))]
pipe([(mx-1.2,my-.2,.75),(4.1,my-.2,.75),(4.1,1.6,.75),(4.1,1.6,3.3),(4.1,2.2,3.3),(5.1,2.2,3.3)],.12,YEL);lat([(0,0),(.3,0),(.36,.1),(.36,.4),(.3,.5),(0,.5)],BLU,(4.1,-.6,.5),24)
def drum(x,y,z,r,L,m,ax='Y'):
    o=lat([(0,-.5),(r*.6,-.38),(r*.9,-.18),(r,0),(r,L),(r*.9,L+.18),(r*.6,L+.38),(0,L+.5)],m,(0,0,0),48);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.pi/2,4,ax)
    return o
bz,br=2.95,1.75;AX=lambda x:Matrix.Translation((x,2.2,bz))@Matrix.Rotation(math.pi/2,4,'Y');q0,q1=math.radians(-38),math.radians(212)
def axl(pr,m,x,a0=0,a1=2*math.pi):o=lat(pr,m,(0,0,0),72,a0,a1);o.matrix_world=AX(x);return o
axl([(br,0),(br,6.0),(br-.07,6.0),(br-.07,0),(br,0)],ORG,5,q0,q1);axl([(br-.07,.05),(br-.07,5.95),(br-.30,5.95),(br-.30,.05),(br-.07,.05)],REF,5,q0,q1)
for x in(5,10.88):axl([(0,0),(br+.06,0),(br+.06,.14),(0,.14)],STEEL,x)
for x in(6.5,8,9.5):axl([(br,0),(br+.1,0),(br+.1,.16),(br,.16)],STEEL,x,q0,q1)
for a in(q0,q1):rod((5,2.2+(br-.12)*math.sin(a),bz-(br-.12)*math.cos(a)),(11,2.2+(br-.12)*math.sin(a),bz-(br-.12)*math.cos(a)),.13,STEEL)
for x in(6.2,9.8):box(x,2.2,0,.5,2.6,1.45,CON)
o=lat([(.16,0),(.42,0),(.34,.5),(.2,.6)],STEEL,(0,0,0),32);o.matrix_world=AX(5.1)
# 鼓风机
o=lat([(0,0),(.85,0),(.85,.62),(0,.62)],BLU,(0,0,0),48);o.matrix_world=Matrix.Translation((2.75,2.55,1.35))@Matrix.Rotation(math.pi/2,4,'X');o=lat([(.60,0),(.68,0),(.68,.1),(.60,.1)],STEEL,(0,0,0),40);o.matrix_world=Matrix.Translation((2.75,1.95,1.35))@Matrix.Rotation(math.pi/2,4,'X')
o=lat([(0,0),(.58,0),(.58,.02),(0,.02)],DK,(0,0,0),40);o.matrix_world=Matrix.Translation((2.75,1.93,1.35))@Matrix.Rotation(math.pi/2,4,'X')
pipe([(3.1,2.25,1.9),(3.1,2.25,2.5),(5.05,2.25,2.5)],.27,BLU);box(2.75,2.2,.1,1.5,1.1,.42,CON);box(2.75,3.2,.5,.7,.9,.8,DK,.05)
cx,cy,cr=14.2,5.2,2.15
lat([(cr,1.6),(cr,10.6),(cr*.75,11.5),(.5,12),(.5,12.5),(.4,12.5),(.4,11.9),(cr*.7,11.3),(cr-.14,10.5),(cr-.14,1.6),(cr,1.6)],STEEL,(cx,cy,0),64,a0,a1);lat([(0,1.3),(cr+.1,1.3),(cr+.1,1.6),(0,1.6)],STEEL,(cx,cy,0))
for i in range(6):a=i*1.047;rod((cx+1.7*math.cos(a),cy+1.7*math.sin(a),0),(cx+1.7*math.cos(a),cy+1.7*math.sin(a),1.4),.16,STEEL)
lat([(cr*.75,11.5),(cr+.03,10.6),(cr+.03,10.45)],STEEL,(cx,cy,0),64)
for z in(2.6,4.7,6.8,8.9):
    lat([(0,z),(cr-.15,z),(cr-.15,z+.14),(0,z+.14)],DK,(cx,cy,0));lat([(0,z+.14),(cr-.16,z+.14),(cr-.16,z+.78),(0,z+.78)],CAT,(cx,cy,0))
    for i in range(150):a,r=U(3.6,5.9),cr-.17-abs(R.gauss(0,.25));box(cx+r*math.cos(a),cy+r*math.sin(a),z+.76,.13,.13,.13,CAT,rz=U(0,3))
deck(cx,cy,10.4,cr+.05,cr+1,a0,a1);ladder(cx-2.5,cy-1.6,.1,10.4,(.6,.8))
for x,y,r,h,m in((19,6.6,1.35,11,CLW),(22.0,9.0,1.15,9,CLW)):
    lat([(0,.3),(r,.3),(r,h),(r*.7,h+.7),(.35,h+.95),(.35,h+1.5),(0,h+1.5)],m,(x,y,0));[lat([(r,z),(r+.1,z),(r+.1,z+.2),(r,z+.2)],STEEL,(x,y,0)) for z in(2.5,5,7.5)];deck(x,y,h-1.2,r+.05,r+.9)
pipe([(10.95,2.2,2.95),(11.6,2.2,2.95),(11.6,2.2,12.9),(cx,cy,12.9),(cx,cy,12.4)],.34,STEEL);pipe([(cx+1.9,cy+.6,2.1),(17,6.2,2.1),(17,6.2,9.5),(17.8,6.4,9.5)],.34,STEEL);pipe([(19,6.6,12.4),(19,6.6,13.4),(22,9,13.4),(22,9,10.4)],.28,STEEL)
for x,y in((13.0,-2.0),(17.0,-2.3)):
    lat([(0,.1),(1.75,.1),(1.75,3.3),(0,3.95)],WHT,(x,y,0));lat([(1.77,1.2),(1.77,1.75)],YEL,(x,y,0));ring(x,y,3.3,1.68,n=16);ladder(x-.2,y-1.85,.1,3.4)
pipe([(18.3,5.5,1.2),(18.3,.3,1.2),(17,.3,1.2),(17,-.6,1.2)],.16,YEL);pipe([(15.3,-2.1,.8),(14.7,-2.1,.8)],.14,YEL)
# 管廊
for x in range(-12,13,4):
    for y in(-4.2,-5.4):rod((x,y,0),(x,y,4.3),.09,GAL)
    rod((x,-4.2,4.0),(x,-5.4,4.0),.08,GAL);rod((x,-4.2,3.3),(x,-5.4,3.3),.07,GAL)
for i,(m,r,z) in enumerate(((BLU,.15,4.2),(STEEL,.18,4.25),(YEL,.11,4.15),(RED,.12,3.45),(GRN,.15,3.5))):
    y=-4.4-[0,.42,.8,.2,.65][i];pipe([(-13.5,y+4,z),(-13.5,y,z),(12.6,y,z),(12.6,y+3.1,z)] if m is not GRN else [(-13.5,y+4,z),(-13.5,y,z),(13.4,y,z),(13.4,-5.6,z),(19.9,-5.6,z)],r,m)
# ---------- 烟气检测站 ----------
for x in(13.95,20.05):
    for y in(-6.75,-5.2):rod((x,y,.1),(x,y,3.95),.055,STEEL)
o=obj([(-3.3,-1.1,-.06),(3.3,-1.1,-.06),(3.3,1.1,.22),(-3.3,1.1,.22),(-3.3,-1.1,.0),(3.3,-1.1,.0),(3.3,1.1,.28),(-3.3,1.1,.28)],F6,CLW);o.location=(17,-5.95,3.95)
box(17,-6.4,.78,6.1,.72,.07,STEEL);box(17,-5.55,2.0,6.1,.72,.07,STEEL);beams([((13.95,y,z),(20.05,y,z)) for y,z in((-6.75,.8),(-6.05,.8),(-5.9,2.02),(-5.2,2.02),(-6.75,3.9),(-5.2,3.9))],.035,STEEL)
pipe([(22.2,17.7,4.9),(24.6,17.7,4.9),(24.6,-6.1,4.9),(20.45,-6.1,4.9),(20.45,-6.1,1.92),(14.3,-6.1,1.92)],.13,OCH);[rod((24.6,y,-2.2),(24.6,y,4.9),.08,GAL) for y in(-5.5,1,7.5,14)]
# ---------- 硫回收塔 ----------
hx,hy,hr=20.2,1.8,1.25
lat([(hr,1.5),(hr,7.0),(hr*.7,7.7),(.3,8.0),(.3,8.5),(.22,8.5),(.22,7.9),(hr*.62,7.55),(hr-.09,6.95),(hr-.09,1.5),(hr,1.5)],BLU,(hx,hy,0),64,a0,a1);lat([(hr*.7,7.7),(hr+.02,7.0),(hr+.02,6.85)],BLU,(hx,hy,0),64);lat([(hr+.02,1.5),(hr+.02,1.62),(.35,.75),(.3,.75),(hr-.05,1.5)],STEEL,(hx,hy,0),64)
for i in range(4):a=.78+i*1.571;rod((hx+1.15*math.cos(a),hy+1.15*math.sin(a),.1),(hx+1.15*math.cos(a),hy+1.15*math.sin(a),1.6),.08,STEEL)
for z in(3.2,5.0):lat([(hr+.01,z),(hr+.09,z),(hr+.09,z+.12),(hr+.01,z+.12)],YEL,(hx,hy,0),64)
pipe([(11.95,1.7,5.8),(18.98,1.7,5.8)],.22,OCH);[rod((x,1.7,0),(x,1.7,5.8),.08,GAL) for x in(13.2,16.6)];pipe([(21.42,1.8,5.8),(23.7,1.8,5.8),(23.7,13,5.8),(19.5,15.6,5.8)],.22,OLV);rod((23.7,6,-2),(23.7,6,5.8),.08,GAL)
deck(hx,hy,6.7,hr+.05,hr+.8,a0,a1)
box(20.2,-.75,.42,1.7,1.0,.07,STEEL);[box(20.2+a,-.75,.42,.06,1.0,.5,STEEL) for a in(-.83,.83)];[box(20.2,-.75+b,.42,1.7,.06,.5,STEEL) for b in(-.48,.48)];heap(20.2,-.75,.72,.5,SUL,50,3,ry=.6,gr=.06).location.z=.72;[rod((20.2+a,-.75+b-.06,.27),(20.2+a,-.75+b+.06,.27),.17,DK,20) for a in(-.6,.6) for b in(-.52,.52)]
incl((20.2,1.5,.82),(20.2,-.3,1.25-.35),.5,.05,STEEL)
# ---------- 没有脱硫的老锅炉房与砖烟囱 ----------
box(15.5,18,0,7.5,6,5,BRK);o=obj([(-4.1,-3.4,0),(4.1,-3.4,0),(4.1,3.4,0),(-4.1,3.4,0),(-4.1,0,2.3),(4.1,0,2.3)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],DK);o.location=(15.5,18,5)
for x in(13,15.5,18):box(x,14.97,1.5,1.2,.1,2.2,GLOW if x>17 else DK);box(x,14.93,1.38,1.5,.2,.12,CON)
stack(22.2,19,20,1.45,.95,lambda i:BRK);lat([(1.0,19.6),(1.25,19.6),(1.25,20.2),(.8,20.2)],BRK,(22.2,19,0))
# ---------- 漂白晾晒场 ----------
def cloth(x,y,w,h,c,sd):
    n,k=36,20;vs=[];fs=[]
    for j in range(k+1):
        for i in range(n+1):u,v=i/n,j/k;vs.append(((u-.5)*w,.16*math.sin(u*11+sd)*(.25+v)+.06*math.sin(u*23+v*4+sd)+.25*v*v*math.sin(sd*2+u*3),-v*h+.05*math.sin(u*9.4*w)**2*(1-v)*-1))
    for j in range(k):
        for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
    m=M(f'cl{sd}',c,.85);m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.3;o=obj(vs,fs,m);o.data.polygons.foreach_set('use_smooth',[True]*len(fs));o.location=(x,y,2.95)
PK=[(.80,.04,.16),(.84,.16,.27),(.87,.36,.42),(.89,.60,.61),(.90,.83,.81),(.92,.92,.90)]
CX=[-22.6,-20.0,-17.4,-13.4,-10.8,-8.2]
for i,x in enumerate(CX):cloth(x,-16.2,2.35,2.25,(.9,.88,.86),i)
for a,b in((-24.0,-16.0),(-14.8,-6.8)):
    beams([((a,-16.2,2.97),(b,-16.2,2.97))],.02,DK);[rod((x,-16.2,gh(x,-16.2)-.1),(x,-16.2,3.15),.07,WOOD) for x in(a,b)];box((a+b)/2,-15.6,gh((a+b)/2,-15.6)+.12,7.6,.34,.10,DK)
pipe([(-25.2,-12.2,.5),(-25.2,-16.75,.5),(-16.2,-16.75,.5)],.09,OCH);[rod((-23.6+i*.75,-16.75,.5),(-23.6+i*.75,-16.6,.72),.035,STEEL) for i in range(10)]
pipe([(-15.6,-16.9,.9),(-15.6,-16.9,.5),(-7.0,-16.75,.5)],.07,BLU);[rod((-14.4+i*.75,-16.75,.5),(-14.4+i*.75,-16.6,.72),.035,STEEL) for i in range(10)];lat([(0,.1),(.42,.1),(.42,1.2),(.2,1.35),(0,1.35)],WHT,(-15.6,-17.2,gh(-15.6,-17.2)))
# ---------- 导入模型 ----------
def load(n):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{S0}v2/m/{n}/{n}.gltf');L=[o for o in bpy.data.objects if o not in b];r=[]
    for o in L:
        if o.type=='MESH':o.data.transform(o.matrix_world);r.append(o.data)
        C.objects.unlink(o) if o.name in C.objects else None
    for o in L:bpy.data.objects.remove(o)
    return r
def put(me,x,y,z=None,s=1,r=0,tilt=0):
    for d in(me if isinstance(me,list) else [me]):
        o=bpy.data.objects.new('i',d);C.objects.link(o);o.location=(x,y,gh(x,y) if z is None else z);o.scale=(s,)*3;o.rotation_euler=(tilt,tilt*.5,r)
def center(me):
    xs=[v.co.x for v in me.vertices];ys=[v.co.y for v in me.vertices];zx=(min(xs)+max(xs))/2;zy=(min(ys)+max(ys))/2;me.transform(Matrix.Translation((-zx,-zy,0)));return me
FIR=[center(m) for m in load('fir_sapling_medium')];OAK=load('island_tree_02');SHR=[center(m) for m in load('shrub_03')];GRS=[center(m) for m in load('grass_medium_02')];ROK=load('namaqualand_boulders_01')
DEAD=[];DEADM=M('dead',(.40,.34,.28),.9)
for m in FIR:
    d=m.copy();bm=bmesh.new();bm.from_mesh(d);ix=[i for i,q in enumerate(d.materials) if 'twig' in q.name][0];bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==ix],context='FACES');bm.to_mesh(d);bm.free()
    for i in range(len(d.materials)):
        d.materials[i]=DEADM
    DEAD.append(d)
def onsite(x,y):return -45<x<23.5 and -12.5<y<23
def tree(x,y,dead,s):put(R.choice(DEAD if dead else FIR),x,y,s=s,r=U(0,6.3),tilt=U(-.06,.06) if dead else 0)
n=0
while n<420:
    x,y=U(-110,110),U(24,95)
    if onsite(x,y) or lake(x,y)>-.15:continue
    near=x>20 and y<36;n+=1
    if R.random()<.3 and not near:put(OAK,x,y,s=U(2,3),r=U(0,6.3))
    else:tree(x,y,near,U(1.0,1.9))
for x,y in((26,10.5),(30,12),(34.5,11.5),(39,12.6),(44,11),(48,9),(51.5,5),(29,15.5),(37,16),(42.5,16),(47,14.5),(25,14),(33,18),(51,12)):tree(x+U(-.6,.6),y+U(-.6,.6),True,U(1.3,2.0))
for x,y,s in((-40,-16,2.3),(-31,-19,1.8),(-44,-8,2.6),(-47,4,2.7),(-45,14,2.6)):put(OAK,x,y,s=s,r=U(0,6))
for i in range(9000):
    x,y=U(-42,26),U(-27,-11.9)
    l=lake(x,y)
    if l>-.10 or (-5<x<16 and y>-25 and y<-13.6) or (-25.5<x<-6 and -17.6<y<-15.2):continue
    put(R.choice(GRS),x,y,s=U(1.2,2.6),r=U(0,6.3))
for i in range(260):
    x,y=U(-42,24),U(-26,-12)
    if lake(x,y)<-.14 and not -25<x<16:put(R.choice(SHR),x,y,s=U(1.5,3.2),r=U(0,6.3))
for i in range(60):
    a=U(0,6.3);x,y=35+16.6*math.cos(a)*U(.97,1.08),-6+16*math.sin(a)*U(.97,1.08)
    if x<23.8 and y>-12:continue
    put(ROK,x,y,z=gh(x,y)-.1,s=U(.7,2.0),r=U(0,6.3))
# 撒过石灰的菜地
FLD=M('fld',tex='farm_furrows',sc=.22,mul=(.85,.72,.6),r=.95);vs=[];n=40
for j in range(22):
    for i in range(n+1):x,y=-4.5+i*.5,-24.5+j*.5;vs.append((x,y,gh(x,y)+.06+.13*(.5+.5*math.cos(y*6.2832/1.05))))
obj(vs,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(21) for i in range(n)],FLD,False).data.polygons.foreach_set('use_smooth',[True]*(21*n));CR=M('crop',(.13,.42,.05),.5)
CG=[m.copy() for m in GRS]
for m in CG:m.materials.clear();m.materials.append(CR)
t=FLD.node_tree;N=t.nodes;bb=N['Principled BSDF'];src=bb.inputs['Base Color'].links[0].from_socket;ge=N.new('ShaderNodeNewGeometry');sx=N.new('ShaderNodeSeparateXYZ');t.links.new(ge.outputs['Position'],sx.inputs[0]);nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;nz.inputs['Detail'].default_value=10;nz.inputs['Roughness'].default_value=.75;t.links.new(ge.outputs['Position'],nz.inputs['Vector'])
mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=4.5;mr.inputs[2].default_value=7.5;t.links.new(sx.outputs[0],mr.inputs[0]);m2=N.new('ShaderNodeMapRange');m2.inputs[1].default_value=.43;m2.inputs[2].default_value=.60;t.links.new(nz.outputs[0],m2.inputs[0]);mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';t.links.new(mr.outputs[0],mu.inputs[0]);t.links.new(m2.outputs[0],mu.inputs[1]);q=N.new('ShaderNodeMix');q.data_type='RGBA';t.links.new(mu.outputs[0],q.inputs[0]);t.links.new(src,q.inputs[6]);q.inputs[7].default_value=(.86,.85,.80,1);t.links.new(q.outputs[2],bb.inputs['Base Color'])
for q in range(11):
    for k in range(46):
        x,y=-4.3+k*.43,-24.15+q*1.05
        if y>-14:continue
        put(R.choice(CG[2:]),x+U(-.06,.06),y,z=gh(x,y)+.16,s=U(2.0,2.7),r=U(0,6));put(R.choice(CG[2:]),x,y,z=gh(x,y)+.16,s=U(1.3,2.0),r=U(0,6))
for i in range(700):x,y=U(6,15.3),U(-24.4,-14.1);k=U(.008,.028);box(x,y,gh(x,y)+.17,k*2,k*2,k,GYP,rz=U(0,3))
# 被腐蚀的大理石马
box(20.5,-15.2,gh(20.5,-15.2)-.3,2.6,1.9,1.5,CON,.06);box(20.5,-15.2,gh(20.5,-15.2)+1.2,2.9,2.2,.22,CON,.05);H=load('horse_statue_01');MB=M('marble',(.80,.79,.74),.7,dirt=1.15)
for m in H:m.materials.clear();m.materials.append(MB);center(m)
put(H,20.5,-15.2,z=gh(20.5,-15.2)+1.42,s=14,r=.5)
L_=load('street_lamp_01')
for x in(-36,-24,-12,1.5):put(L_,x,-12.3,z=0,s=1.25)
BA=load('Barrel_01')
for i in range(7):put(BA,-20.5+.75*(i%4)+.1*U(-1,1),-4.6+.7*(i//4),z=.12,s=1,r=U(0,6))
put(load('portable_generator'),-10.5,-2.8,z=.12,s=1.3);[put(load('concrete_road_barrier'),-27+k*2.1,-6.2,z=.1,s=1) for k in range(1)]
# ---------- 烟、云、火：体积 ----------
def vol(loc,sc,dens,col,ns,seed,em=None,thr=.5,grad=None,ab=None,det=6):
    o=box(0,0,-1,2,2,2,None or DK);o.data.transform(Matrix.Translation((0,0,-1)));o.data.materials.clear();m=bpy.data.materials.new('v');m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;N.clear();out=N.new('ShaderNodeOutputMaterial');p=N.new('ShaderNodeVolumePrincipled');L.new(p.outputs[0],out.inputs['Volume']);p.inputs['Color'].default_value=(*col,1);p.inputs['Anisotropy'].default_value=.3;o.data.materials.append(m);o.location=loc;o.scale=sc
    tc=N.new('ShaderNodeTexCoord');ge=N.new('ShaderNodeNewGeometry');ln=N.new('ShaderNodeVectorMath');ln.operation='LENGTH';L.new(tc.outputs['Object'],ln.inputs[0]);nz=N.new('ShaderNodeTexNoise');nz.noise_dimensions='4D';nz.inputs['W'].default_value=seed;nz.inputs['Scale'].default_value=ns;nz.inputs['Detail'].default_value=det;nz.inputs['Roughness'].default_value=.6;L.new(ge.outputs['Position'],nz.inputs['Vector'])
    def ma(op,a,b):
        q=N.new('ShaderNodeMath');q.operation=op
        for s,v in zip(q.inputs,(a,b)):
            if isinstance(v,(int,float)):s.default_value=v
            else:L.new(v,s)
        return q.outputs[0]
    shape=ma('SUBTRACT',1,ln.outputs['Value']);f=ma('ADD',shape,ma('MULTIPLY',ma('SUBTRACT',nz.outputs[0],.5),2.3));f=ma('MULTIPLY',ma('MAXIMUM',ma('SUBTRACT',f,thr),0),4);f=ma('MINIMUM',f,1);f=ma('MULTIPLY',f,ma('GREATER_THAN',shape,0.02));L.new(ma('MULTIPLY',f,dens),p.inputs['Density'])
    if em:p.inputs['Emission Color'].default_value=(*em[0],1);L.new(ma('MULTIPLY',f,em[1]),p.inputs['Emission Strength'])
    return o
if VOL:
    vol((37,3,25.5),(17,10,5.0),1.5,(.52,.52,.56),.17,1,thr=.26);vol((25.5,13.5,25.2),(5.5,7,3.2),1.1,(.55,.51,.38),.3,4,thr=.2)
    vol((22.6,18.5,22.3),(1.7,1.9,3.0),2.2,(.55,.49,.33),.7,9,thr=.05)
    vol((6.5,16,30.2),(1.9,1.9,3.0),2.0,(.97,.98,1),.65,5,thr=.05);vol((10,16.5,33.8),(4.6,2.6,2.4),1.1,(.97,.98,1),.45,6,thr=.18)
    vol((fx,fy-.2,4.2),(2.6,2.5,4.9),.25,(.3,.1,.05),.75,11,em=((1,.24,.02),4.2),thr=.34);vol((fx,fy-.2,2.2),(2.5,2.4,2.1),.15,(.3,.1,.05),.9,13,em=((1,.38,.05),8),thr=.3)
    for x in(-19.5,-16.5,-13.5):vol((x+.4,8,18.8),(.8,.8,1.1),1.8,(1,1,1),1.1,x,thr=.25)
# 雨
RN=bpy.data.materials.new('rain');RN.use_nodes=True;t=RN.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.85,.92,1,1);b.inputs['Alpha'].default_value=.27;b.inputs['Roughness'].default_value=.2;L=[]
for i in range(2000):
    x,y,z=U(22,51),U(-12,10),U(-.3,21);l=U(.5,1.3);L.append(((x,y,z),(x-.10*l,y,z+l)))
beams(L,.0075,RN,4)
RP=[]
for i in range(45):
    x,y=U(22,50),U(-19,7)
    if lake(x,y)>.12:
        r=U(.15,.55);[RP.append(((x+r*math.cos(a*.449),y+r*math.sin(a*.449),-.61),(x+r*math.cos(a*.449+.449),y+r*math.sin(a*.449+.449),-.61))) for a in range(14)]
beams(RP,.006,RN,4)
# ---------- 光、镜头 ----------
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S0+'v2/hdr/kloofendal_48d_partly_cloudy_puresky.hdr');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value[2]=math.radians(float(os.environ.get('ROT','120')));tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=float(os.environ.get('SKY','.8'));w.cycles.volume_step_size=1
l=bpy.data.lights.new('s','SUN');l.energy=4.2;l.angle=.009;l.color=(1,.94,.85);o=bpy.data.objects.new('s',l);C.objects.link(o);o.rotation_euler=Vector((.62,.62,-.62)).to_track_quat('-Z','Y').to_euler()
for p,e_,c_ in(((fx,fy-2.0,5),230,(1,.45,.12)),((tx,ty-2,12.6),260,(.9,1,1)),((cx,cy-1.6,7.6),120,(1,.6,.3))):
    l=bpy.data.lights.new('p','POINT');l.energy=e_;l.color=c_;l.shadow_soft_size=.6;o=bpy.data.objects.new('p',l);C.objects.link(o);o.location=p
c=bpy.data.cameras.new('c');c.lens=float(os.environ.get('LENS','25.5'));c.clip_end=2000;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;P=eval(os.environ.get('CAM','(20,-51,21.5)'));T_=eval(os.environ.get('TGT','(4.5,3,10.3)'));o.location=P;o.rotation_euler=(Vector(T_)-Vector(P)).to_track_quat('-Z','Y').to_euler()
r=S.render;r.engine='CYCLES';S.cycles.samples=SP;S.cycles.use_denoising=True;S.cycles.max_bounces=8;S.cycles.transparent_max_bounces=24;S.cycles.volume_bounces=2;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.cycles.sample_clamp_indirect=5;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.volume_step_rate=float(os.environ.get('VS','2'))
r.resolution_x=RX;r.resolution_y=RY;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=float(os.environ.get('EXP','.28'));r.filepath=S0+'eco/'+OUT
if os.environ.get('SAVE'):r.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
