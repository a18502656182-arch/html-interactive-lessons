"""Blender 4.5 --background --python 建模/hall.py -- /path/to/hall.png"""
import bpy as b,math as m,random,sys
from mathutils import Vector
random.seed(575)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=5;s.cycles.max_bounces=3;s.cycles.use_denoising=True
s.render.resolution_x=3072;s.render.resolution_y=1536;s.render.resolution_percentage=100
s.world=b.data.worlds.new('winter');s.world.color=(.13,.17,.25)
def material(name,rgb,e=0):
 a=b.data.materials.new(name);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=.45
 if e:p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=e
 return a
steel=material('steel',(.08,.107,.145));wall=material('wall',(.17,.205,.235));red=material('oxide',(.27,.096,.036));yellow=material('crane',(.64,.25,.026));dark=material('truss',(.031,.041,.062));light=material('skylight',(.46,.71,1),4);fire=material('fire',(1,.21,.02),20);lamp=material('lamp',(1,.74,.43),14)
def ob(p,d,mat,rot=(0,0,0),pipe=False):
 if pipe:b.ops.mesh.primitive_cylinder_add(vertices=24,radius=1,depth=2,location=p,rotation=rot)
 else:b.ops.mesh.primitive_cube_add(size=2,location=p,rotation=rot)
 o=b.context.object;o.scale=Vector(d)/2;o.data.materials.append(mat);return o
def line(a,c,w,mat):
 a=Vector(a);c=Vector(c);v=c-a;ob((a+c)/2,(w,w,v.length),mat,v.to_track_quat('Z','Y').to_euler())
ob((0,0,-.3),(60,95,.55),steel);ob((0,0,19),(60,95,.5),wall)
for sign in [-1,1]:
 ob((20*sign,0,9),(1,71,20),wall);ob((0,35*sign,9),(41,1,20),steel)
 for y in range(-32,33,5):
  x=sign*18
  ob((x,y,9),(.7,.9,19),dark);ob((x,y-.5,9),(1,.1,19),steel)
  for z in [9,14]:
   ob((sign*19,y+2.5,z),(.15,4.65,2.5),light)
   for i in range(6):ob((sign*18.88,y+.4+.85*i,z),(.1,.09,2.6),dark)
   ob((sign*18.87,y+2.5,z),(.1,4.8,.12),dark)
  for z in (7,12,16):ob((x-sign*.5,y,z),(.57,5.1,.4),red)
  for z in [6,6.25,6.5]:ob((sign*15,y,z),(.18,.18,5),steel,(m.pi/2,0,0),True)
  ob((sign*15,y,5.4),(3,5.02,.22),dark)
  for z in (6.3,6.8):ob((sign*13.55,y,z),(.075,5,.09),yellow)
  for i in range(5):ob((sign*13.55,y+i-2,6.1),(.07,.07,1.5),yellow)
  ob((sign*14,y,4.95),(.25,2,.13),lamp)
  line((x,y,7),(x,y+5,12),.23,steel);line((x,y,12),(x,y+5,7),.23,steel)
  if sign<0:
   for z in [16,18]:ob((0,y,z),(37,.3,.3),dark)
   for i in range(18):line((2*i-18,y,16),(2*i-16,y,18),.16,steel)
 for z in range(4,14,2):
  ob((0,sign*32,z),(40,.76,.8),red if z==6 else steel,(0,m.pi/2,0),True)
  for x in range(-18,19,4):ob((x,sign*32,z),(.25,1,1),dark,(0,m.pi/2,0),True)
 for x in range(-17,18,4):
  ob((x,sign*29,9),(.51,.7,19),dark);ob((x,sign*29,8),(.85,.87,.85),lamp)
  for j in range(4):
   ob((x+j*.55,sign*26,4),(.42,.42,8),steel if j<3 else red,pipe=True)
  ob((x,sign*23,2),(2.75,4,4),dark);ob((x,sign*20.96,2),(2.4,.15,.38),fire)
 for y in (-13,13):
  ob((0,y,13.5),(36,.98,2),yellow)
  for z in [12.5,14.5]:ob((0,y,z),(36,1.4,.18),steel)
  for x in range(-17,18,2):ob((x,y,13.5),(.13,1.09,2),red)
  ob((6,y,12),(3,2,2),dark)
  for x in [5.8,6.2]:ob((x,y,8.4),(.07,.07,6),dark)
 for y in [-18,-7,8,18]:
  b.ops.object.light_add(type='POINT',location=(11*sign,y,7));o=b.context.object;o.data.energy=1400;o.data.color=(.55,.74,1)
 b.ops.object.light_add(type='POINT',location=(0,18*sign,3));o=b.context.object;o.data.energy=5000;o.data.color=(1,.18,.025)
b.ops.object.camera_add(location=(0,0,4.4),rotation=(m.pi/2,0,0))
s.camera=b.context.object;s.camera.data.type='PANO';s.camera.data.panorama_type='EQUIRECTANGULAR';s.view_settings.exposure=.3
s.render.filepath=sys.argv[-1];b.ops.render.render(write_still=True)
