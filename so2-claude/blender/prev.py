import bpy,numpy as np,sys
from PIL import Image
def ld(f):
    b=bpy.data.images.load(f);b.colorspace_settings.name='Non-Color';w,h=b.size;a=np.empty(w*h*4,'f4');b.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1]
if __name__=='__main__':
    L=sys.argv[2:];W=Image.new('RGB',(2048,1024))
    for i,f in enumerate(L):a=ld('/tmp/claude-0/s/558936817104/scratchpad/eco/x/'+f)[...,:3];a=a/(1+a);Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1')).save('/tmp/q.png') if 0 else W.paste(Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1')).resize((512,256 if a.shape[1]>a.shape[0] else 512)),(i%4*512,i//4*256))
    W.save(sys.argv[1])
