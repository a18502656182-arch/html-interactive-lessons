import bpy,numpy as np,sys,os
from PIL import Image
A=sys.argv[3];G=float(os.environ.get('G','.62'));enc=lambda y:(lambda q:np.where(q<.0031308,q*12.92,1.055*q**(1/2.4)-.055))(y/(1+y))
def sat(a):
    l=(a@np.array([.2126,.7152,.0722],'f4'))[...,None];k=np.clip((a[...,:1]-a[...,2:])/(a[...,:1]+1e-4),0,1);k=np.clip((k-.35)/.4,0,1)*(a[...,1:2]>a[...,2:]);w=1-.16*k;return (l+(a-l)*w)*(1+.10*k)
for v in sys.argv[1].split(','):
    k='env' if v=='disk_env' else 'hi';b=bpy.data.images.load(os.path.abspath(f'bg_{v}.exr' if k=='env' else f'bg_{v}_hi.exr'));b.colorspace_settings.name='Non-Color';w,h=b.size;a=np.empty(w*h*4,'f4');b.pixels.foreach_get(a);a=np.maximum(a.reshape(h,w,4)[::-1,:,:3],0)*G*np.array([.93,1,1.08]);a=sat(a);l=a@np.array([.2126,.7152,.0722]);f=f'{A}/r_{"env" if k=="env" else v}.webp';Image.fromarray((enc(a)*255+.5).astype('u1')).save(f,quality=int(sys.argv[2]),method=6);print(v,w,h,np.round(np.percentile(l,[5,50,95]),2),os.path.getsize(f)//1024)
