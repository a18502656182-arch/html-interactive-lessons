"""Assemble the listening copies. Score the decoded 96k mono files, not intermediate WAVs."""
from voice import *
from multiprocessing import Pool
import subprocess
import asr
import parselmouth as pm
def encode(x,path):
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','96k',str(path)],input=np.asarray(x,'<f4').tobytes(),check=True)
def dist(a,b):
 d=list(range(len(b)+1))
 for i,c in enumerate(a):
  q=[i+1]
  for j,v in enumerate(b):
   q.append(min(q[-1]+1,d[j+1]+1,d[j]+int(c!=v)))
  d=q
 return d[-1]
def text(i):
 t,a,b=P[i]
 return re.sub('[，。]','',t+'唐'+a+b)
def cut(x,target,radius):
 e=env(x)
 n=len(x)
 left,right=round(n*(target-radius)),round(n*(target+radius))
 floor=uniform_filter1d(e,round(SR*.026))
 cost=(e*.75+floor*.25)/e.max()
 cost=cost[left:right]+np.linspace(-1,1,right-left)**2*.034
 return left+int(np.argmin(cost))
def segments(sid,i):
 t,a,b=P[i]
 target1,target2=[(.475,.654),(.327,.535),(.29,.512),(.455,.602),(.374,.61)][i]
 intro=speak(sid,t+'，唐，'+a+'。')
 c1=cut(intro,target1,.062);c2=cut(intro,target2,.066)
 if i==3:
  # The T onset of 唐 runs directly into 楼 in the combined rendering.
  title=speak(sid,t+'。')
  credit=speak(sid,'唐，'+a+'。')
  j=cut(credit,.267,.081)
  # Reduce the stray vowel after 涣 found in the calibration clips.
  name=trim(credit[j:])
  parts=[title,gap(.8),trim(credit[:j]),gap(.45),name[:round(.817*len(name))],gap(.8)]
 else:
  parts=[trim(intro[:c1]),gap(.8),trim(intro[c1:c2]),gap(.45),trim(intro[c2:]),gap(.8)]
 for line,p in re.findall(r'([^，。]+)([，。])',b.replace('鹅，鹅，鹅','鹅鹅鹅')):
  if line=='鹅鹅鹅':
   x=speak(sid,'鹅，鹅，鹅，曲项向天歌。')
   u=cut(x,.11,.037);v=cut(x,.221,.044);w=cut(x,.345,.046)
   parts.extend([trim(x[:u]),gap(.45),trim(x[u:v]),gap(.45),trim(x[v:w])])
  elif line=='举头望明月':
   ctx=speak(sid,'静夜思，举头望明月')
   parts.append(trim(ctx[cut(ctx,.365,.047):]))
  elif line=='白日依山尽':
   parts.append(speak(sid,input_text(line)))
  else:parts.append(speak(sid,input_text(line)+p))
  parts.append(gap(.45 if p=='，' else .8))
 parts.pop()
 for j in range(0,len(parts),2):
  parts[j]=soften(parts[j],.060 if j<6 else .045)
 return parts
def soften(x,sec):
 x=x.copy()
 n=min(len(x)//4,round(SR*sec))
 x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
 return x
def db(v):return 20*np.log10(max(1.e-8,float(v)))
def rms(x):return np.mean(x*x)**.5
def normalized(sid,i):
 parts=segments(sid,i)
 x=level(np.concatenate(parts))
 return x,parts
def compute(sid,i):
 dest=Path('scored')/('%02d-%d.mp3'%(sid,i))
 y,parts=normalized(sid,i);encode(np.r_[gap(.09),y,gap(.18)],dest)
 x,sr=sf.read(dest,dtype='float32')
 assert sr==SR and abs(len(x)-len(y)-6480)<576
 x=x[2160:2160+len(y)]
 actual=re.sub('[^a-zA-Z0-9\u3400-\u9fff]','',asr.recognize(x))
 ref=text(i)
 pitch=pm.Sound(x,SR).to_pitch(time_step=.01,pitch_floor=95,pitch_ceiling=510).selected_array['frequency']
 melody=12*np.log2(np.maximum(1,pitch)/100)
 voiced=pitch>0
 valid=voiced[:-5]&voiced[5:]&voiced[2:-3]
 delta=np.abs(melody[5:]-melody[:-5])[valid]
 delta=delta[delta<10]
 f0=pitch[voiced]
 # Signal checks, separate silences from phonated portions.
 noise=[];join=[];edges=[];pos=0;art=0
 for j,v in enumerate(parts):
  w=x[pos:pos+len(v)]
  if j%2:
   noise.append(db(rms(w[600:-600])))
  else:
   art+=len(w)
   join.extend([abs(float(w[0])),abs(float(w[-1]))])
   edges.extend([db(rms(w[:96])),db(rms(w[-96:]))])
  pos+=len(v)
 # Loud, isolated high-frequency transients.
 y1=np.diff(x)
 sp=np.abs(y1)>np.maximum(.29,11*env(y1))
 trans=int(np.count_nonzero(np.diff(np.r_[0,sp,0])>0))
 return dict(id=sid,poem=P[i][0],ref=ref,recognized=actual,errors=dist(ref,actual),n=len(ref),sec=len(x)/SR,art=art/SR,median=float(np.median(f0)),range=float(np.diff(np.percentile(melody[voiced],[5,95]))[0]),motion=float(np.mean(delta)),peak=db(np.max(np.abs(x))),clips=int((np.abs(x)>=.999).sum()),quiet=max(noise),boundary=db(max(join)),edge=max(edges),click=trans,partMs=[round(len(z)/24) for z in parts[::2]])
def grade(sid):
 f=Path('scored')/('%02d.json'%sid)
 if f.exists():return
 log=[compute(sid,i) for i in range(5)]
 f.write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf8')
 print(sid,sum(d['errors'] for d in log),flush=True)
if __name__=='__main__':
 Path('scored').mkdir(exist_ok=True)
 with Pool(int(sys.argv[1]),initializer=asr.init) as pool:
  pool.map(grade,list(range(int(sys.argv[2]),int(sys.argv[3])+1)),chunksize=1)
