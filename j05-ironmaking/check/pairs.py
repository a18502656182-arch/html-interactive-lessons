from PIL import Image,ImageOps
from pathlib import Path
import sys
src=Path('screens')
def pic(p,w):
 im=Image.open(p).convert('RGB')
 return im.resize((w,int(im.height*w/im.width)),Image.Resampling.LANCZOS)
def join(images,path,n):
 w=max(i.width for i in images);h=max(i.height for i in images)
 b=Image.new('RGB',(w*n,h*((len(images)+n-1)//n)),'#101c20')
 for j,i in enumerate(images):b.paste(i,(w*(j%n),h*(j//n)+(h-i.height)//2))
 b.save(path,quality=94)
for k,ref in enumerate([1,2,6,3,6],1):
 file=src/f'{k}-0.jpg'
 if not file.exists():continue
 pic(file,300).save(f'check/thumb{k}.jpg',quality=93)
 join([pic(next(Path('../codex-handoff/reference').glob(f'0{ref}*.jpg')),1200),pic(file,1200)],f'check/pair{k}.jpg',2)
 steps=[pic(p,680) for p in sorted(src.glob(f'{k}-[0-9].jpg'))]
 join(steps,f'check/steps{k}.jpg',2)
 if k==4:
  for f,r in [('2',4),('4',5)]:
   join([pic(next(Path('../codex-handoff/reference').glob(f'0{r}*.jpg')),1200),pic(src/f'4-{f}.jpg',1200)],f'check/pair4-{f}.jpg',2)

for name in ['bare','bright','close','w390','w1366','w1920']:
 items=[pic(src/f'{k}-{name}.jpg',420 if name=='w390' else 640) for k in range(1,6)]
 join(items,'check/'+name+'.jpg',5 if name=='w390' else 2)
join([pic(next(Path('..').glob('波的干涉*/效果图/02*.jpg')),940),pic(src/'4-0.jpg',940)],'check/difference.jpg',2)
join([pic(src/f'{site}-{stage}.jpg',940) for stage in ['start','middle','end','cold'] for site in ['tube','lime']],'check/sync.jpg',2)
join([pic(p,288) for p in sorted(src.glob('phone-?-?.jpg'))],'check/portrait.jpg',7)
join([pic(src/f'{k}-0.jpg',300) for k in range(1,6)],'check/thumbs.jpg',5)
