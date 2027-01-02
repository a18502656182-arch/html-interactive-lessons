exec(open('/tmp/claude-0/s/558936817104/scratchpad/eco/base.py').read());exec(open(S0+'eco/st.py').read());import json
HT={}
FL={o.name for o in C.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] and any(q in o.data.materials[0].name for q in('fir_','island','grass_m','shrub','crop','dead'))}
T_={m.name:('fir'+'abc'[i]) for i,m in enumerate(FIR)};T_.update({m.name:('dead'+'abc'[i]) for i,m in enumerate(DEAD)});T_[OAK[0].name]='oak'
for m in GRS:T_[m.name]='grass'
for m in CG:T_[m.name]='crop'
for m in SHR:T_[m.name]='shrub'
json.dump({'inst':[(T_[i[0]],*[round(v,3) for v in i[1:]]) for i in INST if i[0] in T_],'st':{k:(*STN[k],HT[k]) for k in STN}},open(S0+'eco/x/inst.json','w'))
# 去掉桌子范围内的草
for o in list(C.objects):
    if o.name in FL and any(abs(o.location.x-x)<1.1 and abs(o.location.y-y)<1.3 for x,y in STN.values()):bpy.data.objects.remove(o)
def env_light():
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(S0+'v2/hdr/kloofendal_48d_partly_cloudy_puresky.hdr');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value[2]=math.radians(120);tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],mp.inputs[0]);t.links.new(mp.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.8
    l=bpy.data.lights.new('s','SUN');l.energy=4.2;l.angle=.009;l.color=(1,.94,.85);o=bpy.data.objects.new('s',l);C.objects.link(o);o.rotation_euler=Vector((.62,.62,-.62)).to_track_quat('-Z','Y').to_euler()
env_light();r=S.render;r.engine='CYCLES';S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=24;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.view_settings.view_transform='Raw';S.view_settings.look='None';S.view_settings.exposure=0;r.image_settings.file_format='OPEN_EXR';r.image_settings.exr_codec='ZIP'
