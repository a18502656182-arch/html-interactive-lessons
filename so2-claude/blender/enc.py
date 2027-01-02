import bpy,numpy as np,sys,os
from PIL import Image
A='../wt4/so2-claude/assets/';G={'board':1,'cab':1,'win':1,'hood':1}
enc=lambda y:(lambda q:np.where(q<.0031308,q*12.92,1.055*q**(1/2.4)-.055))(y/(1+y))
for v in sys.argv[1].split(','):
    for k,q in(('hi',int(sys.argv[2])),('env',88)):
        b=bpy.data.images.load(os.path.abspath(f'bg_{v}_{k}.exr'));b.colorspace_settings.name='Non-Color';w,h=b.size;a=np.empty(w*h*4,'f4');b.pixels.foreach_get(a);a=np.maximum(a.reshape(h,w,4)[::-1,:,:3],0);a=a*np.array([.93,1.0,1.08]);l=a@np.array([.2126,.7152,.0722]);print(v,k,w,h,'pct',np.round(np.percentile(l,[5,50,90,98]),2));f=A+f'c_{v}'+('_hi' if k=='hi' else '')+'.webp';Image.fromarray((enc(a)*255+.5).astype('u1')).save(f,quality=q,method=6);print(os.path.getsize(f)//1024)
