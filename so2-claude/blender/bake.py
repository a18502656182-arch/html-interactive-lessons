exec(open('/tmp/claude-0/s/558936817104/scratchpad/eco/setup.py').read());import numpy as np,time
RES=int(os.environ.get('RES','4096'));SPL=int(os.environ.get('SPL','96'));SPV=int(os.environ.get('SPV','128'));SPT=int(os.environ.get('SPT','64'))
SKIP={'drp','rain','v','water','crop','DRP'}
dg=bpy.context.evaluated_depsgraph_get();LL=[];VV=[];plants=[];ter=None;olds=[]
for o in list(C.objects):
    if o.type not in('MESH','CURVE'):continue
    d=o.evaluated_get(dg);me=d.to_mesh();mn=me.materials[0].name.split('.')[0] if me.materials and me.materials[0] else '?'
    if o.name in FL:
        if 'grass' in mn or 'crop' in mn or 'shrub' in mn:o.hide_render=True
        continue
    if mn in SKIP:bpy.data.objects.remove(o);continue
    if mn=='gr':ter=o;continue
    n=bpy.data.meshes.new_from_object(d,depsgraph=dg);
    LIM=next((v for k,v in {'namaqualand':260,'street_lamp':1500,'concrete_road':900,'portable_gen':3500,'marble':16000}.items() if mn.startswith(k)),0)
    if LIM and len(n.polygons)>LIM:
        z=bpy.data.objects.new('z',n);C.objects.link(z);zz=z.modifiers.new('d','DECIMATE');zz.ratio=LIM/len(n.polygons);n=bpy.data.meshes.new_from_object(z.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(z)
    n.transform(o.matrix_world);P=n.polygons;a=sum(p.area for p in P)/max(1,len(P))
    q=bpy.data.objects.new('e',n);q['m']=mn;(VV if a<.018 or mn in('cl','horse') or mn[:2]=='cl' and mn[2:].isdigit() or 'statue' in mn else LL).append(q);olds.append(o)
for o in olds:bpy.data.objects.remove(o)
for q in LL+VV:C.objects.link(q)
for m in bpy.data.materials:
    if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes:
        b=m.node_tree.nodes['Principled BSDF'];b.inputs['Metallic'].default_value=0
        for l in list(b.inputs['Metallic'].links)+list(b.inputs['Normal'].links):m.node_tree.links.remove(l)
def sel(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
def join(L,n):
    sel(L);bpy.ops.object.join();o=bpy.context.object;o.name=n;return o
BL=join(LL,'BL');BV=join(VV,'BV')
def img(o,k,res):
    for m in o.data.materials:
        t=m.node_tree;x=t.nodes.new('ShaderNodeTexImage');x.image=k;t.nodes.active=x
        for q in t.nodes:q.select=q==x
def bake(o,target,sp,im=None):
    t=time.time();S.cycles.samples=sp;S.cycles.use_denoising=False;sel([o]);b=r.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False;b.margin=6;b.target=target;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target=target,margin=6);print('##',o.name,target,round(time.time()-t))
BL.data.materials.update()
for u in list(BL.data.uv_layers):BL.data.uv_layers.remove(u)
BL.data.uv_layers.new(name='lm');BL.data.uv_layers.active=BL.data.uv_layers['lm'];BL.data.uv_layers['lm'].active_render=True
sel([BL]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=0,area_weight=.5);bpy.ops.uv.select_all(action='SELECT');t=time.time();bpy.ops.uv.pack_islands(margin=.0007,rotate=True,shape_method='AABB');print('## pack',time.time()-t);bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(BL.data.loops)*2,'f4');BL.data.uv_layers['lm'].data.foreach_get('uv',uv);print('## tris',len(BL.data.polygons),len(BV.data.polygons),'uv',uv.min(),uv.max())
# 地形：近处贴图烘焙，远处顶点烘焙
wm=ter.data.materials[0];bpy.data.objects.remove(ter)
def tmesh(n,xs,ys,skip):
    k=len(xs);vs=[(x,y,gh(x,y)) for y in ys for x in xs];fs=[(j*k+i,j*k+i+1,(j+1)*k+i+1,(j+1)*k+i) for j in range(len(ys)-1) for i in range(k-1) if not skip(xs[i],ys[j],xs[i+1],ys[j+1])];o=obj(vs,fs,wm,n=n);me=o.data;me.polygons.foreach_set('use_smooth',[True]*len(fs));ca=me.color_attributes.new('w','FLOAT_COLOR','POINT')
    for i,(x,y,z) in enumerate(vs):
        l=lake(x,y);near=max(0,min(1,(60-y)/20));mud=max(0,min(1,(l+.14)*9));z2=gh(x+1,y) if y>50 else z;rk=max(0,min(1,(abs(z2-z)-.33)*5+noise.noise(Vector((x*.05,y*.05,9)))*.5)) if y>58 else 0;ca.data[i].color=(near*.9,mud,rk,1)
    return o
T1=tmesh('T1',[-75+i for i in range(151)],[-50+i for i in range(151)],lambda *a:False)
T2=tmesh('T2',[-270+i*3.5 for i in range(155)],[-50+j*3.5 for j in range(112)],lambda a,b,c,d:a>-74 and c<74 and b>-50.1 and d<99)
me=T1.data;u=me.uv_layers.new(name='lm')
for l in me.loops:c=me.vertices[l.vertex_index].co;u.data[l.index].uv=((c.x+75)/150,(c.y+50)/150)
def save(im,f):im.filepath_raw=S0+'eco/x/'+f;im.file_format='OPEN_EXR';im.save()
def dump(o,tag,uvn=None,coln=None):
    me=o.data;me.calc_loop_triangles();n=len(me.loops);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(n,'i4');me.loops.foreach_get('vertex_index',vi);nr=np.empty(n*3,'f4');me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);tl=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tl);tm=np.empty(len(me.loop_triangles),'i4');me.loop_triangles.foreach_get('material_index',tm);D={'pos':co[vi],'nor':nr,'tri':tl.reshape(-1,3),'mat':tm}
    if uvn:q=np.empty(n*2,'f4');me.uv_layers[uvn].data.foreach_get('uv',q);D['uv']=q.reshape(-1,2)
    for k in(coln or []):
        a=me.color_attributes[k];q=np.empty(len(a.data)*4,'f4');a.data.foreach_get('color',q);q=q.reshape(-1,4);D[k]=q if a.domain=='CORNER' else q[vi]
    np.savez(S0+f'eco/x/{tag}.npz',**D);return [m.name for m in me.materials]
N={}
def vb(o,tag,sp,extra=()):
    a=o.data.color_attributes.new('bk','FLOAT_COLOR','CORNER');o.data.color_attributes.active_color=a;bake(o,'VERTEX_COLORS',sp);N[tag]=dump(o,tag,None,['bk',*extra])
which=os.environ.get('DO','VTL')
if 'V' in which:vb(BV,'BV',SPV);vb(T2,'T2',SPV,('w',));
if 'T' in which:
    im=bpy.data.images.new('t',4096 if RES>2048 else 1024,4096 if RES>2048 else 1024,float_buffer=True);img(T1,im,0);bake(T1,'IMAGE_TEXTURES',SPT);save(im,'lt.exr');N['T1']=dump(T1,'T1','lm',['w'])
if 'L' in which:
    im=bpy.data.images.new('l',RES,RES,float_buffer=True);img(BL,im,0);bake(BL,'IMAGE_TEXTURES',SPL);save(im,'ll.exr');N['BL']=dump(BL,'BL','lm')
json.dump(N,open(S0+f'eco/x/mats_{which}.json','w'));print('## done')
