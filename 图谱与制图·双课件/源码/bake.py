"""Optional rebake of vertex attributes from the supplied HuBMAP GLB."""
import json,struct,numpy as np
from scipy.spatial import cKDTree
from pathlib import Path
p=Path('资料/心动周期')
blob=(p/'heart.glb').read_bytes()
n=struct.unpack_from('<I',blob,12)[0]
g=json.loads(blob[20:n+20])
def read(idx):
 a=g['accessors'][idx]; b=g['bufferViews'][a['bufferView']]
 return np.frombuffer(blob,'<f4' if a['componentType']==5126 else '<u4',a['count']*(3 if a['type']=='VEC3' else 1),28+n+b['byteOffset']+a.get('byteOffset',0)).reshape(-1,3)
parts={}
for m in g['meshes']:
 t=m['primitives'][0]; a=t['attributes']; parts[m['name']]=read(a['POSITION']),read(a['NORMAL']),read(t['indices'])
allP=np.vstack([v[0] for v in parts.values()])
tree=cKDTree(allP); cor=cKDTree(parts['cor'][0]); av=cKDTree(np.vstack([parts[k][0] for k in ['ra','la']]))
out={}; buf=bytearray()
for k,(P,N,T) in parts.items():
 # Soft local occlusion by nearby tissue in the normal hemisphere
 count=len(P); ao=np.ones(count)
 for r,w in [(.17,.21),(.47,.28),(1.22,.3)]:
  d=tree.query(P+N*r)[0]
  ao-=np.clip(1-d/r,0,1)**1.6*w
 fat=cor.query(P)[0]
 if k in ['lv','rv']:fat=np.minimum(fat,av.query(P)[0]*1.1+.06)
 elif k in ['ra','la']:fat+=.08
 else:fat[:]=1
 out[k]=[len(buf),count,T.size]
 buf.extend(np.rint(P*2000).astype('<i2').tobytes())
 buf.extend(np.rint(N*127).astype('i1').tobytes())
 buf.extend(np.rint(np.stack([ao,fat.clip(0,1),np.zeros(count)],axis=1)*255).astype('u1').tobytes())
 buf.extend(T.astype('<u2').tobytes())
 print(k,np.round(P.min(0),1),np.round(P.max(0),1))
Path('mesh.bin').write_bytes(buf)
Path('mesh.json').write_text(json.dumps(out))

