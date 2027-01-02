# 烘焙结果 → 网格数据、贴图。用法：conv.py mesh|img
import sys,json,os,numpy as np
from PIL import Image
S='/tmp/claude-0/s/558936817104/scratchpad/';X=S+'eco/'+os.environ.get('XD','x')+'/';O=S+'eco/out/';os.makedirs(O,exist_ok=True);sys.path.insert(0,S+'eco')
enc=lambda y:(lambda q:np.where(q<.0031308,q*12.92,1.055*np.maximum(q,1e-9)**(1/2.4)-.055))(np.maximum(y,0)/(1+np.maximum(y,0)));u8=lambda a:(np.clip(a,0,1)*255+.5).astype('u1')
def bil(e,sg,r=3):
    v=np.zeros_like(e);w=np.zeros(e.shape[:2]+(1,),'f4')
    for y in range(-r,r+1):
        for x in range(-r,r+1):
            q=np.roll(e,(y,x),(0,1));k=np.exp(-(x*x+y*y)/(2*2.0**2))*np.exp(-((q-e)**2).sum(-1,keepdims=True)/(2*sg*sg));v+=q*k;w+=k
    return v/w
if 'mesh' in sys.argv:
    import glob;mats={};[mats.update(json.load(open(f))) for f in sorted(glob.glob(X+'mats_?.json')+glob.glob(X+'mats_TL.json'))];names=[];meta={}
    for t in('BL','BV','T1','T2'):
        d=np.load(X+t+'.npz');p=d['pos'];P=np.stack([p[:,0],p[:,2],-p[:,1]],1);n=d['nor'];N=np.stack([n[:,0],n[:,2],-n[:,1]],1);tri=d['tri'];lo=P.min(0);hi=P.max(0)
        mi=np.zeros(len(P),'i4');m2=[]
        for m in mats[t]:
            m=m.split('.')[0]
            if m not in names:names.append(m)
            m2.append(names.index(m))
        mi[tri.reshape(-1)]=np.repeat(np.array(m2)[d['mat']],3)
        q=np.round((P-lo)/(hi-lo)*65535).astype('u2');A=np.concatenate([q,mi[:,None].astype('u2')],1);B=np.round(np.clip(N,-1,1)*127).astype('i1');B=np.concatenate([B,np.zeros((len(B),1),'i1')],1)
        parts=[A.astype('u2').view('u1').reshape(len(A),-1),B.view('u1').reshape(len(B),-1)]
        if 'uv' in d:parts.append(np.round(np.clip(d['uv'],0,1)*65535).astype('u2').view('u1').reshape(len(A),-1))
        if 'bk' in d:
            _,iv=np.unique(np.concatenate([parts[0],parts[1]],1),axis=0,return_inverse=True);iv=iv.reshape(-1);ct=np.bincount(iv);bk=np.stack([np.bincount(iv,d['bk'][:,j])/ct for j in range(3)],1)[iv]
            parts.append(np.concatenate([u8(enc(bk)),np.full((len(A),1),255,'u1')],1))
        if 'w' in d:parts.append(u8(d['w']))
        V=np.concatenate(parts,1);vw,inv=np.unique(V,axis=0,return_inverse=True);I=inv.reshape(-1)[tri].astype('u4');ok=(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2]);I=I[ok];vw.tofile(O+t+'.v');I.tofile(O+t+'.i');meta[t]={'n':len(vw),'t':len(I),'s':vw.shape[1],'lo':[float(round(v,5)) for v in lo],'hi':[float(round(v,5)) for v in hi],'f':[k for k in('uv','bk','w') if k in d]};print(t,len(V),'→',len(vw),len(I))
    meta['mats']=names;json.dump(meta,open(O+'meta.json','w'));print(names)
if 'img' in sys.argv:
    from prev import ld
    def sv(a,f,q,**k):Image.fromarray(a).save(O+f+'.webp',quality=q,method=6,**k);print(f,a.shape,os.path.getsize(O+f+'.webp')//1024)
    for f,k,q in(('ll','lm',80),('lt','lt',78)):
        a=ld(X+f+'.exr')[...,:3]
        sv(u8(bil(enc(a).astype('f4'),float(os.environ.get('SG','.06')))),k,q)
    for k in 'water all'.split():a=ld(X+f'env_{k}.exr')[...,:3];sv(u8(enc(a)),'e_'+k,82)
    T=json.load(open(X+'trees.json'));W=np.zeros((2624,4096,4),'u1');y=0;at={}
    for n in('fira','firb','firc','deada','deadb','deadc','oak'):
        w,h=T[n];H=384 if n!='oak' else 300;w_=int(min(4096/8,H*w/h)//4*4);at[n]=[y/2624,H/2624,w_/4096,w,h]
        for i in range(8):
            a=ld(X+f't_{n}_{i}.exr');al=a[...,3:];c=enc(a[...,:3]/np.maximum(al,1e-3));im=np.concatenate([c,al],-1);sz=(w_,H)
            pm=np.concatenate([c*al,al],-1).astype('f4');ch=[np.asarray(Image.fromarray(pm[...,j]).resize(sz,Image.LANCZOS)) for j in range(4)];A=np.clip(ch[3],0,1);rgb=np.stack([ch[j]/np.maximum(A,.02) for j in range(3)],-1)
            # 往外补色，免得边缘发黑
            mean=(rgb*A[...,None]).sum((0,1))/A.sum();rgb=np.where(A[...,None]>.05,rgb,mean);W[y:y+H,i*w_:(i+1)*w_]=np.concatenate([u8(rgb),u8(A[...,None])],-1)
        y+=H
    print('trees h',y);sv(W,'trees',78);json.dump(at,open(O+'trees.json','w'))
    for f,sc in(('concrete_wall_008',1),('concrete_floor_worn_001',1),('asphalt_02',1),('red_brick',1),('oak_veneer_01',1),('farm_furrows',1),('aerial_grass_rock',1),('sparse_grass',1),('brown_mud',1),('aerial_rocks_02',1)):
        im=Image.open(S+f'so/tx/{f}_Diffuse.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS);im.save(O+'x_'+f.split('_0')[0]+'.webp',quality=70,method=6)
    print(sum(os.path.getsize(O+f) for f in os.listdir(O) if f.startswith('x_'))//1024,'KB tex')
