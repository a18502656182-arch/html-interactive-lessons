"""Python 3.9+ 离线组装。每份课件用单独一份工程副本。"""
import argparse, base64, json, re, html
from pathlib import Path
root=Path(__file__).resolve().parent
base=root/'底座'
lesson=root/'课题'
def get(name,folder=base): return (folder/name).read_text(encoding='utf-8-sig')
def data(path): return base64.b64encode(path.read_bytes()).decode('ascii')
def encode(obj): return json.dumps(obj,ensure_ascii=False).replace('<','\\u003c')
parser=argparse.ArgumentParser()
parser.add_argument('--preview',action='store_true',help='只供首次采图，允许缺少后备图')
args=parser.parse_args()
course=json.loads(get('课题.json',lesson))
assert course['scenes']
stills={}
for k,d in enumerate(course['scenes']):
    assert len(d['marks'])==4 and len(d['step'])==3 and 0<=d['at']<=1 and d['opts'] and d['duration']>0
    for v,opt in enumerate(d['opts']):
        key=f'{k}-{v}'
        pic=lesson/'后备图'/(key+'.jpg')
        if not args.preview: stills[key]=data(pic)
faculty=(get('faculty.bits.js')+'\n'+get('faculty.js').split('\n',1)[1]).replace('export ','')
js='\n'.join([get('visibility.js'),get('render.js'),';const {T,RGBELoader,RoundedBoxGeometry}=PhysicsRender;',
'const createTeaching=(()=>{'+faculty+'\nreturn createTeaching})();',
'const course='+encode(course)+',book=course.scenes;',
"""function requestedScene(){const n=Number(new URLSearchParams(location.hash.slice(1)).get("scene"));return Number.isInteger(n)&&n>=1&&n<=book.length?n-1:0}
if(!document.createElement('canvas').getContext('webgl2')){""",get('g-fallback.js'),'}else{',
*[get(name+'.js') for name in ['engine','g-studio','studio','adjust','evidence']],
get('模型.js',lesson),get('观察.js',lesson),
get('diagrams.js').replace('/*LESSON_DIAGRAM*/',get('图解.js',lesson)),
get('atlas.js').replace('/*LESSON_METER*/',get('标注.js',lesson)),get('g-app.js'),'}\n})();'])
attrs={k:html.escape(course[k]) for k in ['title','grade','edition','chapter','unit']}
attrs['j']=html.escape(course['code'])
js=re.sub(r'@(grade|edition)\b',lambda m:encode(attrs[m[1]])[1:-1].replace("'","\\u0027"),js)
js='/*\n'+get('THREE-LICENSE.txt')+'\n'+get('LUCIDE-LICENSE.txt')+'\n*/\n'+js
attrs.update(css='\n'.join(get(n+'.css') for n in ['faculty','ui','maps']),wall=data(base/'shelf0.webp'),
 warm=data(base/'shelf1.webp'),env=data(base/'env.hdr'),works=data(base/'forge.png.webp'),stills=encode(stills),
 bundle=re.sub(r'</script',lambda _:r'<\/script',js,flags=re.I))
result=re.sub(r'@(\w+)',lambda m:attrs[m[1]],get('g-shell.html'))
out=root/('预览.html' if args.preview else '试跑.html')
out.write_text(result,encoding='utf-8')
print(out.name, len(course['scenes']), '幕',len(stills),'张后备图')

