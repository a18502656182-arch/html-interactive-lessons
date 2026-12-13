"""Import the original procedural meshes and bake with soft bounce light. Requires bpy 4.3.0."""
import bpy as b
from mathutils import Vector, Matrix
from pathlib import Path
import json,sys,math
root=Path(__file__).resolve().parents[1]
def mat(v):return Matrix([v[j:j+4] for j in (0,4,8,12)]).transposed()
for name in sys.argv[1:]:
    d=json.loads((root/'.work'/(name+'.json')).read_text())
    b.ops.wm.read_factory_settings(use_empty=True)
    s=b.context.scene
    def link(obj):s.collection.objects.link(obj);return obj
    materials={}
    for j,o in enumerate(d['objects']):
        mesh=b.data.meshes.new('mesh')
        obj=link(b.data.objects.new('part%d'%j,mesh))
        def triples(l):return list(zip(l[::3],l[1::3],l[2::3]))
        pts=triples(o['positions'])
        mesh.from_pydata(pts,[],triples(o['indices'] or list(range(len(pts)))))
        mesh.update()
        mesh.polygons.foreach_set("use_smooth",[True]*len(mesh.polygons))
        mesh.normals_split_custom_set_from_vertices(triples(o['normals']))
        obj.matrix_world=mat(o['world'])
        color=tuple(o['color'])
        if color not in materials:
            m=b.data.materials.new('color');m.use_nodes=True
            bs=m.node_tree.nodes.get('Principled BSDF')
            bs.inputs['Base Color'].default_value=(*color,1.)
            bs.inputs['Roughness'].default_value=o['rough']*.83
            materials[color]=m
        obj.data.materials.append(materials[color])
    cam=b.data.cameras.new('ortho');cam.type='ORTHO';cam.ortho_scale=d['size']
    s.camera=link(b.data.objects.new('camera',cam));s.camera.matrix_world=mat(d['cam'])@Matrix.Translation(Vector((*d['center'],0)))
    def light(loc,c,power,angle):
        l=b.data.lights.new('sun','SUN');l.energy=power;l.color=c;l.angle=angle
        obj=link(b.data.objects.new('light',l));obj.rotation_euler=Vector(loc).to_track_quat('Z','Y').to_euler()
    light((-5,9,5),(1,.907,.77),3.6,.285)
    light((3,4,-6),(.68,.88,1),2,.33)
    s.world=b.data.worlds.new('sky');s.world.use_nodes=True
    s.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.726,.858,1,1)
    s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=True;s.cycles.max_bounces=4
    s.render.resolution_x=d['w'];s.render.resolution_y=d['h'];s.render.resolution_percentage=100
    s.render.film_transparent=True;s.render.threads_mode='FIXED';s.render.threads=10
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.render.image_settings.file_format='WEBP';s.render.image_settings.color_mode='RGBA';s.render.image_settings.quality=94
    s.render.filepath=str(root/'_src'/'assets'/(name+'.webp'));b.ops.render.render(write_still=True)
