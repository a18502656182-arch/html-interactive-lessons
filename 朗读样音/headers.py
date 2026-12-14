from voice import init,speak,P
from multiprocessing import Pool
import sys
def job(sid):
 for t,a,b in P:
  speak(sid,t+'，唐，'+a+'。')
 for t in ('静夜思，举头望明月','白日依山进','鹅，鹅，鹅，曲项向天歌。'):
  speak(sid,t)
 print('header',sid,flush=True)
if __name__=='__main__':
 with Pool(int(sys.argv[1]),initializer=init) as pool:pool.map(job,list(range(3,58)),chunksize=1)
