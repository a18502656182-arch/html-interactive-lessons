from pathlib import Path
import sherpa_onnx as so
import soundfile as sf
from scipy.signal import resample_poly
import numpy as np,re,json,sys
A=Path('sherpa-onnx-paraformer-zh-2023-09-14')
def init():
 global asr
 asr=so.OfflineRecognizer.from_paraformer(paraformer=str(A/'model.int8.onnx'),tokens=str(A/'tokens.txt'),num_threads=1)
def recognize(y):
 s=asr.create_stream()
 x=resample_poly(y,2,3).astype('float32')
 s.accept_waveform(16000,np.pad(x,(3400,5200)))
 asr.decode_stream(s)
 return s.result.text.strip()
if __name__=='__main__':
 init()
 for fn in sorted(Path('wav').glob('*.wav'))[:int(sys.argv[1])]:
  y,sr=sf.read(fn,dtype='float32')
  print(fn,recognize(y),flush=True)
