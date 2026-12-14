"""Offline TTS. Run from the directory with the extracted model folders."""
import os,sys,re,json,hashlib,time
from pathlib import Path
import numpy as np,soundfile as sf
import sherpa_onnx as so
from scipy.ndimage import uniform_filter1d
ROOT=Path(__file__).resolve().parent
K=Path('kokoro-multi-lang-v1_1')
P=json.loads((ROOT/'readings.json').read_text('utf8'))
SR=24000
fix={'处处':'触触','多少':'哆少','依山尽':'依山进','一层':'亿层','两个':'两各','一行':'亿航','门泊':'门博'}
def input_text(s):
 for a,b in fix.items():s=s.replace(a,b)
 return s
def init():
 global tts
 k=so.OfflineTtsKokoroModelConfig(model=str(K/'model.onnx'),tokens=str(K/'tokens.txt'),voices=str(K/'voices.bin'),lexicon=str(K/'lexicon-zh.txt'),data_dir=str(K/'espeak-ng-data'),lang='zh')
 tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=k,num_threads=1),max_num_sentences=1))
 assert tts.num_speakers==103 and tts.sample_rate==SR
def gap(sec):return np.zeros(round(SR*sec),np.float32)
def env(x):return np.sqrt(np.maximum(0,uniform_filter1d(x*x,round(SR*.012))))
def trim(x):
 e=env(x);ix=np.flatnonzero(e>max(e.max()*.012,.00065))
 if len(ix)<20:raise ValueError("No speech")
 x=x[max(ix[0]-120,0):ix[-1]+168].copy()
 f=np.linspace(0,1,min(len(x)//3,120));x[:len(f)]*=f;x[-len(f):]*=f[::-1]
 return x
def center(x,target,tol):
 e=env(x)
 a,b=int(len(x)*(target-tol)),int(len(x)*(target+tol))
 weights=np.linspace(-1,1,b-a)**2*.006
 return a+np.argmin(e[a:b]+weights)
def speak(sid,text,speed=.89):
 assert 3<=sid<=57
 key=hashlib.sha256((text+str(speed)).encode()).hexdigest()[:16]
 f=Path('cache')/str(sid)/(key+'.npy')
 if f.exists():return np.load(f)
 f.parent.mkdir(exist_ok=True,parents=True)
 y=trim(np.array(tts.generate(text,sid=sid,speed=speed).samples,dtype=np.float32))
 np.save(f,y);return y
def split_fragments(sid,line,punc):
 n=2 if len(line)==5 else 4
 return [speak(sid,input_text(line[:n])+'，'),gap(.155),speak(sid,input_text(line[n:])+punc)]
def interpose(x,target,tol,duration):
 ix=center(x,target,tol)
 return [trim(x[:ix]),gap(duration),trim(x[ix:])]
def synth(sid,idx,split=False):
 title,author,body=P[idx]
 data=[speak(sid,title+'。'),gap(.8)]
 intro=speak(sid,'唐，'+author+'。')
 data+=interpose(intro,1.25/(1.25+len(author)),.143,.45)+[gap(.8)]
 for line,p in re.findall(r'([^，。]+)([，。])',body.replace('鹅，鹅，鹅','鹅鹅鹅')):
  if line=='鹅鹅鹅':
   x=speak(sid,'鹅，鹅，鹅，')
   a=center(x,1/3,.11);b=center(x,2/3,.11)
   data.extend([trim(x[:a]),gap(.45),trim(x[a:b]),gap(.45),trim(x[b:])])
  elif split:data.extend(split_fragments(sid,line,p))
  else:data.append(speak(sid,input_text(line)+p))
  data.append(gap(.45 if p=='，' else .8))
 data.pop()
 return data
def level(x):
 active=x[env(x)>.006]
 rms=np.mean(active**2)**.5
 return x*min(.089/max(.0001,rms),.84/np.max(np.abs(x)))
def job(sid):
 start=time.time()
 for i in range(5):
  file=Path('wav')/('%02d-%d.wav'%(sid,i))
  if file.exists():continue
  y=level(np.concatenate(synth(sid,i)))
  sf.write(file,y,SR)
 print(sid,round(time.time()-start,2),flush=True)
if __name__=='__main__':
 import multiprocessing as mp
 Path('wav').mkdir(exist_ok=True)
 if sys.argv[1]=='test':
  init()
  for sid in (8,23):
   for i in (0,4):
    sf.write(f'ab{sid}-{i}.wav',np.concatenate(synth(sid,i,True)),SR)
    job(sid) if i==4 else None
 else:
  with mp.Pool(int(sys.argv[1]),initializer=init) as pool:pool.map(job,list(range(3,58)),chunksize=1)
