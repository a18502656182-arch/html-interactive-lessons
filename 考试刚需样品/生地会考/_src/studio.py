"""Original expedition miniatures. Run with Blender's bpy 4.3 module, Python 3.11.
X right, -Y front, Z up. No imports of meshes, photographs or environment maps.
python studio.py hero peaks station ridge specimens gear
"""
import bpy, sys, math, random
from mathutils import Vector, Euler, noise
from math import cos,sin,pi,sqrt,exp
from pathlib import Path
P=Path(__file__).resolve().parent/'assets'
P.mkdir(exist_ok=True)
R=random.Random(23)
def reset():
    global scene,mats
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=12
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=3
    scene.cycles.transparent_max_bounces=2
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=94
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Blue ice')
    scene.world.color=(.29,.43,.61)
    mats={}
    R.seed(23)
def rgb(s):
    return tuple((int(s[i:i+2],16)/255)**2.2 for i in (0,2,4))
def mat(name,col,met=0,rough=.46,glow=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=(*rgb(col),1)
    sh.inputs['Metallic'].default_value=met
    sh.inputs['Roughness'].default_value=rough
    if glow:
        sh.inputs['Emission Color'].default_value=(*rgb(col),1)
        sh.inputs['Emission Strength'].default_value=glow
    mats[name]=m
    return m
def paint(obj,m):
    obj.data.materials.append(mats.get(m) or mat(m,m))
    return obj
def link(o):
    scene.collection.objects.link(o)
    return o
def mesh(pts,faces,m,smooth=True):
    geo=bpy.data.meshes.new(m)
    geo.from_pydata(pts,[],faces)
    geo.update()
    if smooth:geo.polygons.foreach_set('use_smooth',[True]*len(faces))
    return paint(link(bpy.data.objects.new(m,geo)),m)
def finish(p,r,m,rot,smooth=True,b=0):
    obj=bpy.context.object
    obj.location=p;obj.rotation_euler=rot
    for v in obj.data.vertices:v.co=tuple(x*y for x,y in zip(v.co,r))
    if smooth:
        for f in obj.data.polygons:f.use_smooth=True
    if b:
        f=obj.modifiers.new('Fillet','BEVEL');f.width=b;f.segments=4;f.harden_normals=True
        obj.modifiers.new('Weighted','WEIGHTED_NORMAL')
    return paint(obj,m)
Z=(0,0,0)
def ball(p,r,m,rot=Z,N=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=N,ring_count=N//2)
    return finish(p,r,m,rot)
def cube(p,r,m,b=.04,rot=Z):
    bpy.ops.mesh.primitive_cube_add()
    return finish(p,[x/2 for x in r],m,rot,False,b)
def rod(a,b,r,m,rad=None,N=24):
    v=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cone_add(vertices=N,radius1=r,radius2=r if rad is None else rad,depth=v.length)
    return finish((Vector(a)+Vector(b))/2,(1,1,1),m,v.to_track_quat('Z','Y').to_euler(),False,min(.018,r*.19))
def line(pts,r,m,closed=False,soft=True):
    data=bpy.data.curves.new(m,'CURVE')
    data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=3;data.resolution_u=6;data.use_fill_caps=True
    s=data.splines.new('BEZIER' if soft else 'POLY')
    if soft:
        s.bezier_points.add(len(pts)-1)
        for p,co in zip(s.bezier_points,pts):
            p.co=co[:3];p.handle_left_type=p.handle_right_type='AUTO'
            if len(co)>3:p.radius=co[3]
    else:
        s.points.add(len(pts)-1)
        for p,co in zip(s.points,pts):p.co=(*co,1)
    s.use_cyclic_u=closed
    return paint(link(bpy.data.objects.new(m,data)),m)
def loop(c,rx,rz,y,m,r):
    line([(c[0]+rx*cos(j*pi/12),y,c[1]+rz*sin(j*pi/12)) for j in range(24)],r,m,True)
def shade():
    mat('jet','162535',.37,.31);mat('rubber','1c2731',.07,.63);mat('belt','273b47',.1,.59)
    mat('steel','a1babe',.75,.25);mat('shell','ff8109',.16,.35);mat('burnt','e74b08',.11,.44)
    mat('gold','ffb01e',.34,.26);mat('stripe','f6e5bd',.13,.37);mat('glass','0b3552',.73,.135)
    mat('light','8ffff6',.16,.17,3.6);mat('hot','ffb139',.05,.18,4)
    mat('snow','ccdee2',.07,.73);mat('rock','405264',0,.8)
def render(name,w,h,span,center=(0,0,0),tilt=.08,samples=12):
    def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    def light(d,power,size,col):
        lamp=bpy.data.lights.new('Softbox','AREA')
        lamp.energy=power*span*span;lamp.shape='DISK';lamp.size=size*span;lamp.color=col
        o=link(bpy.data.objects.new('Softbox',lamp));o.location=Vector(d)*span+Vector(center);aim(o,center)
    light((-.76,-.52,1.07),48,.64,(1,.762,.49))
    light((.94,.28,.58),36,.47,(.37,.78,1))
    light((-.31,.75,.82),42,.48,(1,.47,.14))
    light((.2,-1,.12),5,.89,(.60,.81,1))
    cam=bpy.data.cameras.new('Portrait')
    cam.type='ORTHO';cam.ortho_scale=span;cam.clip_end=500
    o=link(bpy.data.objects.new('Camera',cam))
    o.location=Vector(center)+Vector((0,-cos(tilt),sin(tilt)))*span*3
    aim(o,center);scene.camera=o
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.cycles.samples=samples
    scene.render.filepath=str(P/(name+'.webp'))
    bpy.ops.render.render(write_still=True)
def rotate(items,pivot,angle):
    p=Vector(pivot)
    q=Euler((0,0,angle)).to_matrix()
    for obj in items:
        obj.location=p+q@(obj.location-p)
        obj.rotation_euler=(q@obj.rotation_euler.to_matrix()).to_euler()
def badge(x,y,z,size=1):
    for j in [-1,1]:
        line([(x-size*.16,y,z-.047*size),(x,y,z+.112*size),(x+.16*size,y,z-.047*size)] if j<0 else [(x-.089*size,y,z-.108*size),(x,y,z-.018*size),(x+.089*size,y,z-.108*size)],.026*size,'stripe',False,False)
def hero():
    reset();shade()
    # Expedition pack, external frame, rolled insulation, beacon
    cube((.1,.61,1.59),(2.51,1.13,2.38),'rubber',.37)
    cube((.21,.59,2.42),(2.47,1,1.17),'belt',.25)
    for i in [-1,1]:
        rod((i*1.1,.17,1.3),(i*1.1,.17,3.1),.065,'steel')
        cube((i*1.28,.48,1.8),(.41,.75,1.29),'burnt',.13)
        for z in [1.49,2.02]:cube((i*1.28,.47,z),(.43,.8,.113),'jet')
    rod((.93,.45,2.88),(1.25,.45,3.85),.034,'rubber')
    rod((1.25,.45,3.85),(1.27,.45,3.92),.04,'hot')
    for z,m in [(2.68,'shell'),(2.81,'gold'),(2.87,'jet')]:cube((1.18,.24,z),(.36,.62,.13),m,.04)
    # Padded rescue jacket
    ball((0,0,1.02),(1.16,.71,1.36),'shell')
    for i in [-1,1]:
        ball((1.09*i,0,1.02),(.5,.54,1.1),'shell',(0,-.34*i,0))
        for j in range(3):
            ball(((1.121+j*.055)*i,-.02,1.15-j*.21),(.5,.541,.33),'shell' if j!=1 else 'stripe',(0,-.29*i,0))
        ball((i*.49,-.23,1.78),(.68,.57,.53),'shell',(0,.36*i,0))
        # Webbing with piping, reflective threads and buckles
        for q in range(7):
            x=i*(.63+q*.045)
            line([(x*.88,.1,2.43),(x*1.2,-.54,2.07),(x*.93,-.77,1.55),(x*.86,-.74,.62),(x*.83,-.63,.08)],.036,'belt' if q in (0,6) else 'rubber')
        x=i*.7
        cube((x,-.817,1.389),(.38,.13,.42),'jet',.067,(0,i*.07,0))
        cube((x,-.897,1.389),(.25,.05,.26),'belt',.028)
        cube((x,-.931,1.42),(.22,.02,.083),'steel',.015)
        for z in [1.68,1.81]:cube((i*.73,-.82,z),(.249,.04,.058),'stripe',.016)
        line([(i*.3,-.78,.1),(i*.32,-.722,1.29),(i*.16,-.86,1.74)],.024,'burnt')
    line([(0,-.743,.0),(0,-.727,1),(0,-.81,1.75)],.045,'rubber')
    cube((0,-.862,1.23),(.116,.06,.28),'steel')
    cube((-.32,-.78,.72),(.46,.09,.35),'burnt',.06)
    badge(-.32,-.835,.71,.78)
    cube((.7,-.889,.82),(.39,.25,.6),'jet',.065)
    for j in range(4):cube((.7,-1.026,.66+j*.056),(.25,.03,.015),'belt',.006)
    cube((.7,-1.026,.987),(.21,.028,.08),'light',.012)
    for i in [-1,1]:
        line([(i*.93,-.21,2.28),(i*1.08,-.46,1.85),(i*.9,-.72,1.56)],.039,'gold')
    # Hood, thermal scarf
    ball((0,.02,2.2),(1.1,.89,.66),'burnt')
    for j in range(3):
        ball((0,-.12,1.974+.132*j),(1.02-.038*j,.804,.28),'belt' if j%2==0 else 'jet',(.075,.09*(-1)**j,0))
    objects=set(scene.objects)
    ball((0,.014,2.981),(1.109,.983,1.191),'shell')
    ball((0,-.438,2.959),(1.035,.808,1.079),'gold')
    ball((0,-.55,2.91),(.978,.81,1.007),'rubber')
    for i in [-1,1]:
        line([(i*.22,.02,4.143),(i*.374,-.56,3.997),(i*.468,-.867,3.72)],.025,'burnt')
        ball((i*.989,-.19,2.936),(.209,.46,.46),'jet')
        ball((i*1.055,-.255,2.936),(.174,.37,.38),'steel')
        ball((i*1.09,-.29,2.936),(.16,.314,.317),'belt')
        ball((i*1.14,-.375,2.935),(.135,.214,.226),'burnt')
        line([(i*1.04,-.36,2.74),(i*.921,-.78,2.337),(i*.51,-1.033,2.184)],.057,'jet')
    # Wide mirror goggles built as nested rounded wrap-around shields
    def face(x,z):return -1.436+.481*x*x+.38*z*z
    def shield(w,h,dy,m):
        pts=[];faces=[]
        for k in range(14):
            for j in range(80):
                t=j*pi/40
                x=w*k/13*math.copysign(abs(cos(t))**.709,cos(t)); z=h*k/13*math.copysign(abs(sin(t))**.803,sin(t))
                if z<0:z+=.123*exp(-x*x*14)*(k/13)**2
                pts.append((x,face(x,z)+dy,3.03+z))
                if k:
                    a=k*80+j;b=k*80+(j+1)%80
                    faces.append((a-80,a,b,b-80))
        o=mesh(pts,faces,m)
        mod=o.modifiers.new('Shell','SOLIDIFY');mod.thickness=.083
        edge=o.modifiers.new('Round','BEVEL');edge.width=.025;edge.segments=3
    shield(1.03,.599,.008,'jet');shield(.964,.533,-.046,'steel');shield(.919,.49,-.09,'glass')
    mat('sky','237694',.61,.18);mat('ice','60c5cb',.47,.21)
    # Faceted alpine reflection embedded in the curved lens
    for j in range(26):
        x=-.84+j*.063;z=.03+.126*cos(x*9)+R.uniform(-.076,.09)
        f=lambda a,b:(a,face(a,b)-.102,3.03+b)
        z*=1-abs(x)**3
        mesh([f(x,-.072),f(x+.135,-.072),f(x+.04,z+.11)],[(0,1,2)],'sky' if j%4 else 'ice',False)
    for x in [-.59,-.48,.65]:
        line([(x-.12,face(x-.12,.07)-.13,3.1),(x,face(x,.306)-.132,3.336)],.023 if x!=-.48 else .012,'light')
    for j in range(3):
        line([(-.46+j*.083,-1.25,2.519-j*.084),(0,-1.346+j*.037,2.443-j*.083),(.46-j*.083,-1.25,2.519-j*.084)],.029,'belt')
    cube((0,-.926,3.801),(.59,.204,.322),'jet',.084)
    cube((0,-1.04,3.801),(.437,.092,.189),'steel',.039)
    cube((0,-1.09,3.801),(.357,.045,.113),'light',.024)
    rotate(set(scene.objects)-objects,(0,0,3),-.36)
    render('hero',990,1190,4.31,(0,0,2.083),.026,18)

def terrain():
    reset();shade()
    mat('granite','425872',.04,.83);mat('blueRock','678097',.03,.78);mat('crest','f5fbff')
    # A continuous, fractured arête with different snow load on windward slopes
    nx,ny=310,104
    pts=[];fs=[]
    for j in range(ny):
        y=(j-ny*.5)*.082
        for i in range(nx):
            x=(i/nx-.5)*22
            peaks=[(-10,4.1),(-7.55,5.1),(-5.6,4.3),(-3.1,5.25),(-1.8,4.57),(.5,3.5),(2.07,4.88),(3.7,6.08),(4.95,4.96),(7.3,4.45),(9.9,5.32)]
            f=noise.fractal(Vector((x*.55,y*.64,1)),.91,2.14,5)
            h=max(height-abs(x-a+.28*f+.43*y)*(.96+.09*sin(a))-.88*abs(y-.38*sin(a)) for a,height in peaks)
            h+=f*.68+.225*noise.fractal(Vector((x*2.4,y*.89,4.6)),.82,2.18,4)
            pts.append((x,y,h))
            if i*j:
                k=j*nx+i
                fs.extend([(k-nx-1,k-nx,k),(k-nx-1,k,k-1)])
    o=mesh(pts,fs,'snow',False)
    for name in ('granite','blueRock','crest'):o.data.materials.append(mats[name])
    for f in o.data.polygons:
        x,y,z=f.center
        a=f.normal.z+.09*noise.noise(f.center*4)+.065*z
        f.material_index=3 if a>1.1 else 0 if a>.81 else 2 if a>.67 else 1
    render('peaks',2070,782,20,(0,0,3.02),.075,5)
def ridge():
    reset();shade()
    mat('pine','123544',0,.88)
    pts=[];fs=[];ids=[]
    def pine(x,y,z,h):
        for s in range(5):
            r=(1-s*.153)*h*.19
            k=len(pts)
            pts.append((x,y,z+h*(.5+s*.144)))
            for j in range(8):
                a=j*pi/4+.7*s
                pts.append((x+r*cos(a),y+r*sin(a),z+h*(.16*s+R.uniform(0,.092))))
                fs.append((k,k+1+j,k+1+(j+1)%8));ids.append(0 if j!=5 or s<3 else 1)
    for j in range(8):
        for i in range(132):
            x=-10.35+i*.16
            y=j*.21
            z=.45+.68*cos(x*.69)+.18*sin(x*2.1)+.7*y
            pine(x+R.random()*.11,y,z,R.uniform(.46,1.81))
    o=mesh(pts,fs,'pine',False);o.data.materials.append(mats['snow'])
    for f,n in zip(o.data.polygons,ids):f.material_index=n
    render('ridge',1700,425,20,(0,0,2.05),.066,4)
def station():
    reset();shade()
    # cantilever weather station with a telescopic antenna and snow dome
    mat('lit','ff9929',.05,.29,2.6)
    for j in range(34):
        x=R.uniform(-5.3,5.3)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
        finish((x,R.uniform(-.1,1.1),-.9),(1.93,1.9,R.uniform(.53,1.35)),'rock' if j%4 else 'snow',(0,R.uniform(-.18,.18),0),False)
    cube((0,0,.19),(9,3.62,.27),'jet')
    cube((0,0,.34),(9.1,3.72,.093),'snow')
    for i in range(8):rod((-4.2+i*1.18,-1.49,-.8),(-4.2+i*1.18,-1.49,.25),.084,'steel')
    for x,y,w,h in [(-.5,0,4.1,1.54),(2.5,.5,1.65,1.12),(-3.35,.2,1.32,.96)]:
        cube((x,y,.47+h*.5),(w,2,h),'burnt',.14)
        cube((x,y,h+.51),(w+.19,2.14,.16),'jet',.067)
        cube((x,y,h+.603),(w+.24,2.16,.093),'snow')
        for n in range(int(w/.39)):
            X=x-w*.5+.26+n*.389
            cube((X,y-1.02,h+.012),(.386,.13,.51),'rubber')
            cube((X,y-1.098,h+.016),(.284,.034,.36),'lit' if n%4 else 'glass')
        for X in [x-w*.5+.09,x+w*.5-.09]:cube((X,y-1,.47+h*.5),(.128,.15,h),'steel')
    # half geodesic dome
    rod((-.51,.18,2.04),(-.51,.18,2.29),1.16,'jet')
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3)
    dome=finish((-.51,.18,2.33),(1.116,1.116,1.153),'stripe',Z,False)
    dome.data.materials.append(mats['steel']);dome.data.materials.append(mats['glass'])
    for f in dome.data.polygons:
        if 0<f.center.z<.28:f.material_index=2
    cage=dome.copy();cage.data=dome.data.copy();link(cage)
    cage.data.materials.clear();paint(cage,'steel')
    cage.modifiers.new('Geodesic','WIREFRAME').thickness=.023
    cube((.68,-1.217,1.143),(1.051,.51,1.57),'gold',.11)
    cube((.68,-1.5,1.154),(.83,.16,1.51),'rubber')
    cube((.68,-1.596,1.546),(.53,.013,.32),'lit')
    for i in range(4):cube((.68,-1.76-.29*i,.361-.13*i),(1.45,.34,.126),'steel')
    x=-3.37
    for j in range(9):
        a=j*.333+1.55
        for i in [-1,1]:
            rod((x+i*.126,0,a),(x-i*.125,0,a+.333),.019,'steel')
            rod((x+i*.126,0,a),(x+i*.126,0,a+.333),.039,'burnt' if j%3 else 'stripe')
    rod((x,0,4.52),(x,0,5.3),.042,'jet');ball((x,0,5.33),(.104,)*3,'hot')
    for z in [3.71,4.31]:
        rod((x-.5,0,z),(x+.5,0,z),.043,'jet')
        for i in [-1,1]:rod((x+.49*i,0,z-.18),(x+.49*i,0,z+.253),.048,'stripe')
    for j in [-1,1]:line([(x,0,4.43),(x+1.55*j,0,.35)],.014,'jet')
    # Instrument dish on the auxiliary module
    rod((2.37,0,1.6),(2.37,0,2.1),.089,'steel')
    ball((2.448,0,2.34),(.82,.77,.129),'snow',(0,.72,0))
    rod((2.48,0,2.38),(2.95,0,2.962),.029,'jet')
    ball((2.95,0,2.962),(.1,.14,.1),'gold')
    for i in range(15):
        X=-4.39+i*.585
        if abs(X-.68)>.79:rod((X,-1.786,.381),(X,-1.786,.967),.021,'gold')
    for z in [.658,.956]:
        for a,b in [(-4.4,-.27),(1.46,3.82)]:rod((a,-1.8,z),(b,-1.8,z),.024,'shell')
    rotate(list(scene.objects),Z,-.18)
    render('station',1388,776,12.48,(0,0,2.214),.165,11)

if __name__=='__main__':
    for arg in sys.argv[1:]:
        if arg in ('hero','peaks','station','ridge'):
            dict(hero=hero,peaks=terrain,station=station,ridge=ridge)[arg]()
# Desktop teaching sculptures. All axes use anterior views except the lateral brain.
def specimen(name):
    reset();shade()
    red='cd4351';pink='ff8171';plum='91335a';pale='ffc896';milk='ffeac9';blue='2269a0';sea='46b4bd'
    def tube(p,q,w,col):rod(p,q,w,col)
    def oval(x,z,w,h,col,y=0,rot=0):return ball((x,y,z),(w,w*.69,h),col,(0,rot,0))
    def duct(path,r,col,y=0):return line([(x,y,z,*s) for x,z,*s in path],r,col)
    def bean(p,r,col,bend=0):
        o=ball(p,r,col,N=64)
        for v in o.data.vertices:
            x,y,z=v.co
            v.co.x=x+bend*(z*z-.47)
        return o
    if name=='bone':
        rod((0,0,-.98),(0,0,.98),.217,milk,.182)
        for i in [-1,1]:
            rod((0,0,i*.64),(0,0,i*1.076),.197,milk,.374)
            for j in [-1,1]:
                ball((j*.177,0,1.074*i),(.249,.346,.275),milk)
                ball((j*.178,0,1.177*i),(.228,.309,.184),'aadbd5')
    elif name=='muscle':
        for i in range(17):
            a=i*pi*2/17;path=[]
            for z in [-1,-.73,0,.73,1]:
                r=.107+.293*(1-z*z)**1.56
                path.append((r*cos(a),r*sin(a),z,r/.44))
            line(path,.092,red if i%2 else pink)
        oval(0,0,.38,.97,red)
        for i in [-1,1]:duct([(0,i*.78,1),(0,i*.99,.8),(.038,i*1.34,.38)],.181,milk)
    elif name=='stomach':
        duct([(-.12,1.28,.35),(-.125,.771,.386),(.038,.36,.81),(.4,-.154,1),(.07,-.57,.734),(-.56,-.503,.391),(-1.08,-.689,.309),(-1,-1.05,.27)],.57,pink)
        oval(.455,.227,.553,.754,pink,0,.24)
        duct([(-.673,-.459),(-.669,-.56),(-.648,-.69)],.06,pale,-.201)
        for i in range(3):duct([(.11+.136*i,.42),(.28+.122*i,.179),(.227+.118*i,-.156)],.019,'ed7053',-.398+.032*i)
    elif name=='liver':
        o=ball((0,0,.03),(1.31,.69,.782),'b04644',N=60)
        for v in o.data.vertices:
            x,y,z=v.co
            v.co.z=z*(.99-.35*x)+x*.239-.174*exp(-x*x*9)
        oval(-.468,-.701,.156,.3,'66a879',-.12,-.16)
        duct([(-.243,.686),(-.226,.33),(-.19,.11),(-.28,-.64)],.04,'e29b63',-.628)
    elif name=='intestine':
        # A single, continuous coiled tube ending at the patient's right side
        path=[(.28,1.19),(-.48,1.14),(-.852,.936),(-.679,.691),(.77,.718),(.995,.416),(.72,.196),(-.726,.248),(-1,.018),(-.686,-.245),(.692,-.218),(.91,-.495),(.62,-.736),(-.397,-.72),(-.75,-1.01),(-1.133,-.95)]
        duct(path,.191,pink)
    elif name in ('trachea','lungs'):
        only=name=='trachea'
        if not only:
            for i in [-1,1]:
                o=ball((i*.663,0,-.074),(.564,.589,1.057),pink,N=64)
                for v in o.data.vertices:
                    x,y,z=v.co
                    v.co.x=x*(1-.323*z)-i*.199*z
                    if z<-.83:v.co.z=-.83+(z+.83)*.521
                    if i==1 and x<0:v.co.x+=.238*exp(-((z+.424)*3.52)**2)*abs(x)*2
                line([(i*.456,-.409,-.666),(i*.708,-.56,-.467),(i*.898,-.564,-.298),(i*1.112,-.385,-.104)],.015,'c95650')
                if i<0:line([(-.21,-.34,-.028),(-.46,-.56,-.08),(-.728,-.598,-.119),(-1.042,-.482,-.159)],.013,'bc5757')
        z=-.204 if only else .38
        rod((0,0,z),(0,0,1.257),.188 if only else .137,pale)
        n=14 if only else 10
        for i in range(n):
            k=z+(i+1)*((1.205-z)/n);rod((0,0,k),(0,0,k+.053),.207 if only else .159,milk)
        for i in [-1,1]:
            dx=.65 if only else .541
            duct([(0,z+.145),(.17*i,z-.082),(i*dx,z-(.738 if i<0 else .592))],.153 if only else .088,milk,-.06)
    elif name=='heart':
        # Anterior view, apex to viewer's right, aortic arch with three branches
        o=ball((0,0,-.283),(.868,.725,.981),red,N=64)
        for v in o.data.vertices:
            x,y,z=v.co;v.co.x=x*(1+.39*z)-.385*z
        duct([(-.419,.2),(-.407,.897),(-.204,1.069),(.266,1.012),(.36,.45)],.237,red)
        for i in range(3):duct([(-.24+i*.18,.978),(-.34+i*.255,1.34)],.08,red)
        rod((-.688,0,.238),(-.688,0,1.027),.158,blue)
        oval(-.68,.191,.306,.436,plum,-.15)
        oval(.61,.26,.358,.382,pink,-.117)
        duct([(-.158,-.056),(.012,.55),(.459,.752),(.834,.771)],.187,blue,-.417)
        duct([(-.733,.054),(-.359,.123),(.07,.109),(.287,-.28),(.584,-.92,.25)],.055,pale,-.704)
        for i in range(3):
            duct([(.14+.125*i,-.116-i*.249),(-.117+.138*i,-.279-i*.23),(-.39+.18*i,-.289-i*.267,.2)],.035,'ffad66',-.724+i*.04)
    elif name in ('artery','vein'):
        c=red if name=='artery' else blue
        rod((0,0,-1.066),(0,0,.413),.437,c)
        for i in [-1,1]:
            a=(0,0,.09);b=(i*.594,0,1.14)
            rod(a,b,.323,c,.289)
            rod(b,(i*.602,0,1.155),.182 if name=='artery' else .244,'5c2842' if c==red else '17364c')
        rod((0,0,-1.065),(0,0,-1.075),.304 if c==red else .369,'702545' if c==red else '17364c')
    elif name=='kidney':
        o=bean((-.119,0,0),(.73,.615,1.162),red,.331)
        for v in o.data.vertices:
            x,y,z=v.co
            if x>0:v.co.x-=x*.46*exp(-z*z*10)
        for i,c in enumerate([red,blue]):duct([(.09,.051+.19*i),(.47,.12+.117*i),(1.005,.18+.32*i)],.112,c,.049-.192*i)
        duct([(.124,-.03,1.8),(.432,-.27),(.547,-.769),(.565,-1.18)],.126,pale,.015)
    elif name=='bladder':
        o=ball((0,0,-.057),(.864,.672,.817),pink)
        for v in o.data.vertices:
            v.co.x*=1+.258*v.co.z
        for i in [-1,1]:duct([(i*1.02,1.189),(i*.943,.375),(i*.564,-.23)],.108,pale,.165)
        duct([(0,-.596,1.92),(0,-.964),(0,-1.273)],.131,pale)
    elif name in ('cerebellum','stem'):
        # Brain from the left side, coloured target against neutral neighbouring tissue
        c='9bc3c4'
        # Rounded cerebral hemispheres and sulci following a curved lateral surface.
        ball((-.06,.33,.45),(1.279,.679,.803),c,(0,-.08,0))
        def gyrus(t):
            path=[]
            for a,b in t:
                q=max(0,1-((a+.06)/1.285)**2-((b-.45-.08*a)/.825)**2)
                path.append((a,.33-.655*sqrt(q),b))
            line(path,.137,c)
        for path in [
            [(-1.17,.17),(-1.21,.48),(-.98,.57),(-1,.784),(-.753,.92),(-.63,1.05)],
            [(-1.03,.23),(-.876,.36),(-.627,.415),(-.698,.703),(-.44,.854),(-.37,1.085)],
            [(-.035,1.17),(-.13,.915),(-.342,.725),(-.25,.48)],
            [(.294,1.136),(.147,.892),(-.013,.68),(.138,.371)],
            [(.614,1.023),(.421,.817),(.473,.49),(.343,.215)],
            [(.947,.892),(.731,.68),(.735,.409),(.571,.16)],
            [(.854,.167),(.994,.431),(1.064,.697)],
            [(-.973,.013),(-.726,.03),(-.497,.167),(-.153,.108),(.11,.083)],
            [(-.54,-.182),(-.197,-.15),(.059,-.223)]
        ]:gyrus(path)
        duct([(.142,.036,2.42),(.064,-.401,1.7),(.163,-.9),(.348,-1.226,.68)],.17,'ff8a40' if name=='stem' else c)
        for i in range(7):oval(.627+.16*sin(i*pi/6),-.117-.094*i,.33+.22*sin(i*pi/6),.104,'ff8a40' if name=='cerebellum' else c,-.17+i*.021,.196)
    elif name=='thyroid':
        rod((0,.24,-1.22),(0,.24,1.17),.341,'91bab9')
        for i in range(13):
            z=-1.16+i*.153;rod((0,.24,z),(0,.24,z+.092),.38,'c2ddda')
        for i in [-1,1]:oval(.533*i,.052,.408,.93,pink,-.094,i*.156)
        oval(0,-.23,.47,.23,pink,-.191)
    elif name=='pituitary':
        duct([(0,1.24,1.3),(-.02,.62),(.03,.093,1.4)],.162,pale)
        oval(-.191,-.242,.824,.747,pink)
        oval(.466,-.054,.474,.664,pale,.027,-.38)
    elif name in ('uterus','oviduct'):
        c=pink if name=='uterus' else '99c1c6'
        o=ball((0,0,-.044),(.604,.422,.84),c)
        for v in o.data.vertices:v.co.x*=1+.594*v.co.z
        rod((0,0,-.522),(0,0,-1.14),.246,c,.174)
        for i in [-1,1]:
            u='ff9c39' if name=='oviduct' else '91cac9'
            duct([(.46*i,.491),(.889*i,.82),(1.238*i,.771),(1.272*i,.295)],.082,u)
            for j in range(5):duct([(1.27*i,.347),((1.25+.083*(j-2))*i,.118,.379)],.046,u)
            oval(i*.937,.017,.219,.156,'ebd399')
    if name in ['bone','muscle','trachea','artery','vein','pituitary']:
        for obj in scene.objects:
            rot=Euler((-.12 if name in ['artery','vein'] else .06,.387,0)).to_matrix()
            obj.location=rot@obj.location;obj.rotation_euler=(rot@obj.rotation_euler.to_matrix()).to_euler()
    render(name,394,394,3.27,Z,.17,9)
if __name__=='__main__' and 'specimens' in sys.argv:
    for s in 'bone muscle stomach liver intestine trachea lungs heart artery vein kidney bladder cerebellum stem thyroid pituitary uterus oviduct'.split():specimen(s)

def gear(name):
    reset();shade()
    if name=='compass':
        loop((0,1.032),.276,.294,0,'steel',.068)
        cube((0,0,.997),(.44,.36,.29),'jet')
        for j,(r,m) in enumerate([(1.11,'rubber'),(1.093,'shell'),(1.07,'gold'),(.961,'steel'),(.914,'jet'),(.793,'glass')]):
            rod((0,-.064*j,0),(0,-.064*(j+1),0),r,m,N=64)
        for j in range(48):
            a=j*pi/24
            cube((.834*sin(a),-.411,.834*cos(a)),(.028,.05,.165 if j%3==0 else .069),'stripe' if j%12 else 'hot',.008,(0,a,0))
        for i in [-1,1]:
            mesh([(0,-.421,.828*i),(-.196,-.421,0),(0,-.624,0),(.196,-.421,0)],[(0,1,2),(0,2,3)],'shell' if i==1 else 'stripe',False)
        rod((0,-.58,0),(0,-.66,0),.129,'gold')
    if name=='case':
        cube((0,0,1.031),(.976,.31,.493),'rubber',.106)
        cube((0,-.15,1.055),(.618,.34,.197),'steel')
        cube((0,0,0),(2.32,1,1.786),'burnt',.18)
        cube((0,-.31,0),(2.364,.665,1.82),'shell',.124)
        cube((0,-.043,0),(2.391,.107,1.867),'rubber')
        for i in [-1,1]:
            cube((.821*i,-.36,0),(.223,.713,1.837),'gold',.053)
            cube((.661*i,0,.921),(.37,.645,.154),'jet')
            cube((.661*i,-.349,.861),(.216,.052,.167),'steel')
        cube((0,-.665,0),(1.152,.132,.891),'belt',.096)
        badge(0,-.769,0,2.74)
    if name=='radio':
        rod((-.353,0,.18),(-.353,0,1.34),.067,'rubber')
        rod((-.353,0,1.327),(-.353,0,1.45),.083,'gold')
        rod((.16,0,.41),(.16,0,.829),.19,'jet')
        rod((.16,0,.747),(.16,0,.81),.198,'gold')
        cube((0,0,-.31),(1.361,.661,2.066),'belt',.171)
        cube((0,-.173,-.26),(1.278,.571,1.894),'shell',.134)
        cube((0,-.411,.247),(1.14,.299,.666),'rubber',.119)
        cube((0,-.568,.247),(.98,.078,.491),'glass')
        for j in range(13):
            cube(((j-6)*.067,-.614,.244),(.031,.038,.06+.29*(.5+.5*sin(j*1.7))),'light',.014)
        for j in range(5):cube((0,-.471,-.527-.106*j),(.882,.096,.061),'rubber',.026)
        for i in range(3):rod(((i-1)*.321,-.47,-.261),((i-1)*.321,-.546,-.261),.118,'jet' if i else 'stripe')
    for obj in list(scene.objects):
        r=Euler((.127,.341 if name=='compass' else -.166,-.39 if name!='radio' else .328)).to_matrix()
        obj.location=r@obj.location;obj.rotation_euler=(r@obj.rotation_euler.to_matrix()).to_euler()
    render(name,468,468,3.055,Z,.105,10)
if __name__=='__main__' and 'gear' in sys.argv:
    for g in ('compass','case','radio'):gear(g)

if __name__=='__main__':
    for arg in sys.argv[1:]:
        if arg.startswith('model='):specimen(arg.split('=')[1])
