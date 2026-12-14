from pathlib import Path
import json,csv,math
from statistics import mean
def clamp(x):return min(1,max(0,x))
def score(log):
 n=sum(t['n'] for t in log); assert n==137 and len(log)==5
 errors=sum(t['errors'] for t in log);acc=1-errors/n
 seconds=sum(x['sec'] for x in log);core=sum(x['art'] for x in log)
 speed=n/core; rate=n/seconds
 span=mean(x['range'] for x in log);motion=mean(x['motion'] for x in log)
 peak=max(x['peak'] for x in log);noise=max(x['quiet'] for x in log)
 cut=max(x['edge'] for x in log);boundary=max(x['boundary'] for x in log)
 spikes=sum(x['click'] for x in log);clip=sum(x['clips'] for x in log)
 # Equal-weight per poem. Duration excludes inserted zeros and packaging pads.
 pace=100*mean(clamp(1-max(2.5-r,r-3.5,0)) for r in [t['n']/t['art'] for t in log])
 contour=50*clamp(span/12)+50*clamp(motion/2)
 short=sum(v<135 for x in log for v in x['partMs'])
 risks=[]
 for name,flag in [('削波',clip),('脉冲',spikes),('底噪',noise>-65),('边界',boundary>-50 or cut>-28),('短段',short),('峰值',peak>-1)]:
  if flag:risks.append(name)
 quality=100-30*bool(clip)-min(15,5*spikes)-15*clamp((noise+65)/20)-15*clamp((cut+35)/12)-10*clamp((boundary+60)/20)-10*clamp((peak+3)/3)-5*bool(short)
 total=50*clamp(1-10*(1-acc))+.20*contour+.15*pace+.15*quality
 return dict(sid=log[0]['id'],ok=acc>=.98,acc=100*acc,errors=errors,seconds=seconds,core=core,speed=speed,rate=rate,span=span,motion=motion,contour=contour,pace=pace,quality=quality,total=total,f0=mean(x['median'] for x in log),peak=peak,noise=noise,boundary=boundary,edge=cut,spikes=spikes,clip=clip,risks='、'.join(risks) or '无')
def results():
 records=[json.loads(f.read_text('utf8')) for f in sorted(Path('scored').glob('*.json'))]
 ranked=sorted(map(score,records),key=lambda r:(-r['total'],r['errors'],-r['quality'],r['sid']))
 return records,ranked,[r for r in ranked if r['ok']]
def writecsv(name,rows,labels):
 with open(name,'w',encoding='utf-8-sig',newline='') as f:
  writer=csv.writer(f);writer.writerow(labels)
  for row in rows:writer.writerow([round(v,4) if isinstance(v,float) else v for v in row.values()])
def tables(out):
 records,rows,passed=results()
 assert sorted(r['sid'] for r in rows)==list(range(3,58))
 writecsv(out/'55人评分.csv',rows,'SID 达标 字准确率% 编辑数 含停顿秒 净时长秒 净字速 总字速 音域半音 50毫秒变化半音 抑扬分 速度分 音质分 综合分 基频Hz 峰值dBFS 停顿噪声dBFS 端点dBFS 边缘4ms峰值RMSdBFS 疑似脉冲数 削波样本数 风险提示'.split())
 writecsv(out/'275次回识.csv',[x for group in records for x in group],'SID 诗名 原文 去标点转写 编辑数 字数 秒 净秒 中位基频Hz 音域半音 50毫秒变化半音 峰值dBFS 削波样本数 停顿噪声dBFS 端点dBFS 边缘4ms峰值RMSdBFS 疑似脉冲数 各段毫秒'.split())
 lines=['# 全部声音综合排序','','以未四舍五入的综合分降序排列。通过栏按字准确率至少 98% 判断。速度单位为字/秒，音域与 50 毫秒平均变化单位为半音。风险栏是自动检测结果，可能漏检。','','|排序|SID|通过|综合|字准 %|编辑数|音域|变化|抑扬分|净速|含停顿|语速分|音质分|信号提示|','|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
 for i,r in enumerate(rows,1):
  lines.append('|'+str(i)+'|'+str(r['sid'])+'|'+('是' if r['ok'] else '淘汰')+'|'+('{total:.2f}|{acc:.2f}|{errors}|{span:.2f}|{motion:.2f}|{contour:.2f}|{speed:.2f}|{rate:.2f}|{pace:.2f}|{quality:.2f}|{risks}|'.format(**r)))
 (out/'55人评分.md').write_text('\n'.join(lines)+'\n','utf8')
 return passed
if __name__=='__main__':
 docs,rows,ok=results()
 print(len(rows),len(ok))
 for r in ok[:10]:print('{sid} {total:.2f} {acc:.2f}% {speed:.2f}/{rate:.2f} ST {span:.2f}/{motion:.2f} F0 {f0:.0f} {edge:.1f} {risks}'.format(**r))
