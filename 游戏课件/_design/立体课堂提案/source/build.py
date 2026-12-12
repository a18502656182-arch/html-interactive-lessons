"""Build four stand-alone art boards. No online requests or audio."""
from pathlib import Path
import base64, re, sys, math
from concepts import sets
HERE=Path(__file__).resolve().parent
OUT=HERE.parent
SRC=OUT.parents[1]/'_src'
sys.path.insert(0,str(SRC))
from build import clefs
def get(p):return (HERE/p).read_text('utf8')
def data(p):return base64.b64encode((HERE/p).read_bytes()).decode('ascii')
def font(path):
    from fontTools.ttLib import TTFont
    from fontTools.subset import Subsetter
    f=TTFont(path)
    text=''.join(get(p) for p in HERE.iterdir() if p.suffix in ('.py','.css','.js','.html'))+''.join(chr(i) for i in range(32,127))
    s=Subsetter();s.populate(text=text);s.subset(f);f.flavor='woff2';f.save(HERE/'assets/noto.woff2')
if len(sys.argv)>1:font(sys.argv[1])
icons={
'play':'<path d="M6 3L21 12 6 21Z" fill="currentColor"/>',
'pause':'<path stroke-width="5" d="M8 5V19M16 5V19"/>',
'sound':'<path d="M2 10H6L11 5V19L6 14H2Z" fill="currentColor"/><path d="M15 8Q19 12 15 16M18 5Q25 12 18 19"/>',
'expand':'<path d="M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15"/>',
'pause':'<path d="M8 5V19M16 5V19" stroke-width="5"/>',
'close':'<path d="M5 5L19 19M5 19L19 5"/>',
'arrow':'<path d="M4 12H20M13 5L20 12L13 19"/>',
'time':'<circle cx="12" cy="13.5" r="8.7"/><path d="M9 1.5H15M12 9V14L15 16"/>',
'dual':'<circle cx="8" cy="7" r="3.5"/><path d="M2 20V18Q2 13 8 13T14 18V20ZM15 4Q20 7 15 10M17 13Q22 14 22 20H18"/>',
'set':'<path d="M3 7H8M14 7H21M3 17H11M17 17H21"/><circle cx="11" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>',
'map':'<path d="M2 5L9 2L16 5L22 2V19L16 22L9 19L2 22ZM9 2V19M16 5V22"/>',
'book':'<path d="M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 21Q7 18 2 20ZM12 6V21"/>',
'tick':'<path d="M3 13L9 19L21 5" stroke-width="4"/>',
'note':'<path d="M9 17V6L20 3V14M9 9L20 6"/><ellipse cx="6" cy="18" rx="3.5" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="15" rx="3.5" ry="2.5" fill="currentColor"/>'}
def ico(key):return f'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{icons[key]}</svg>'
def art(r,c,cl=''):
    y=[[0,275,552,830,1122],[0,283,558,836,1122],[0,305,555,835,1122],[0,278,555,833,1122]][k]
    h=y[r+1]-y[r]
    return f'<i class="art {cl}" aria-hidden="true"><i style="width:{min(100,280/h*100):.3f}%;height:{min(100,h/280*100):.3f}%;background-size:500% {1122/h*100:.4f}%;background-position:{c*25}% {100*y[r]/(1122-h):.5f}%"></i></i>'
def spark(x,y,size):
    return f'<i class="spark" style="left:{x}%;top:{y}%;width:{size/16}cqw"></i>'
def glitz():
    return ''.join(spark(x,y,z) for x,y,z in [(6,37,26),(36,26,56),(79,19,26),(88,48,38),(71,89,27),(32,66,23),(10,80,31),(94,44,15),(56,14,24)])
games=['云端音乐厅','地鼠拼装队']
states=['首页','游戏进行中','答对瞬间']
def button(text,icon='play',cl='primary'):
    return f'<div class="key {cl}"><span>{ico(icon)}{text}</span></div>'
def tools(a):
    return '<div class="tools">'+''.join('<div class="chip tool">'+ico(i)+'</div>' for i in a)+'</div>'
def score(v):
    return f'<div class="chip score">{art(3,1)}<b>{v}</b></div>'
def title(j):
    t=games[j]
    return '<div class="gameTitle" aria-label="'+t+'">'+''.join(f'<b data-t="{c}"><i>{c}</i></b>' for c in t)+'</div>'
def homepage(j):
    actors=''
    if not j:
        if k==0:actors=art(1,4,'pet soloPet')
        else:actors=art(0,0 if k!=1 else 4,'big')+art(1,4 if k!=1 else 1,'pet')
    else:
        actors=art(2,0,'big')+art(2,4,'pet')
    top=['CLOUD CONCERT','MOLE CREW'][j]
    return f'''<div class="darken"></div><div class="mast chip">{art(3,2 if not j else 4)}{['五线谱识音','自然拼读'][j]}</div>
    {tools(['sound','expand'])}{actors}<div class="landing"><div class="eyebrow">{top}</div>{title(j)}
    <div class="subtitle chip">{ico('map')}第一章　{S['place'][j]}</div>
    <div class="ctas">{button('开始冒险')}{button('双人 PK','dual','secondary')}</div>
    <div class="minor"><div class="chip">{ico('book')}知识卡</div><div class="chip">{ico('set')}教学设置</div></div></div>{glitz()}'''
def boardstaff(won):
    # Bottom line E4 on y=210. G4 is precisely the second line, A4 in the space above.
    lines=''.join(f'<path d="M20 {90+i*30}H980" stroke="currentColor" stroke-width="3"/>' for i in range(5))
    notes=''
    for n,d in enumerate((32,33,35,34)):
        x=310+187*n;y=210-(d-30)*15
        if n==0 and won:notes+='<circle class="ripple" cx="310" cy="180" r="57" fill="none" stroke-width="9"/>'
        notes+=f'<g transform="translate({x} {y})"><ellipse rx="22" ry="14.5" transform="rotate(-17)" fill="currentColor"/><path d="M{18 if d<34 else -18} 0v{-100 if d<34 else 100}" fill="none" stroke="currentColor" stroke-width="5"/></g>'
    return f'''<svg class="staff" viewBox="0 0 1000 300"><rect x="236" width="148" y="5" height="290" rx="14" class="beat" opacity=".38"/><path d="M310 8V292" stroke-width="4" class="guide"/><path d="M310 0l17 18-17 18-17-18ZM310 264l17 18-17 18-17-18Z" class="beat"/>{lines}<g transform="translate(30 -30) scale(3)"><use href="#gclef"/></g>{notes}</svg>'''
def explosion():
    p=''
    for n in range(22):
        a=n*2.4
        x=50+(-1 if n%2 else 1)*(28+21*abs(math.cos(a)))
        y=46+math.sin(a)*(18+6*(n%4))
        if n%3==0:p+=spark(round(x,1),round(y,1),[38,26,35,24][n%4])
        else:p+=f'<i class="confetti" style="left:{x:.2f}%;top:{y:.2f}%;transform:rotate({n*137}deg)"></i>'
    return '<div class="burst">'+p+'</div>'
def badge():
    if k==0:return '<div class="wing leftwing"></div><div class="wing rightwing"></div>'
    if k==1:return '<div class="rivets"></div>'
    if k==2:return '<div class="seam"></div>'
    return '<div class="speedlines"></div>'
def musicframe(w):
    companion=art(1,1 if w else 0,'mascot')
    if k!=0:companion+=art(0,4 if w else 0,'player')
    keys=''.join(f'<div class="tile tone{" hit" if w and c=="G" else ""}">{c}</div>' for c in 'CDEFGAB')
    tip='精准！ +15' if w else '跟随节拍，弹出音名'
    return f'''{companion}<div class="folio panel">{badge()}<div class="tab chip">{ico("note")}节奏演奏　·　高音谱号</div><div class="paper">{boardstaff(w)}</div></div>
    <div class="piano panel">{keys}</div><div class="answer chip">{tip}</div>{explosion() if w else ''}'''
def wordsframe(w):
    tiles=f'<div class="tile letter">c</div><div class="tile letter vowel {"fill" if w else "gap"}">{"a" if w else ""}</div><div class="tile letter">t</div>'
    units=''
    for n,c in enumerate('ei aou'.replace(' ','')):
        units+=f'<div class="unit {"chosen" if w and c=="a" else ""}"><div class="hole"></div>{art(2,([4,1,1,4,1] if w else [0,3,2,0,4])[n])}<div class="tile plate">{c}<em>{n+1}</em></div></div>'
    return f'''<div class="console panel">{badge()}<div class="tab chip">{ico("sound")}听单词　·　补元音</div>
    <div class="picture tile">{art(3,0)}</div><div class="letters">{tiles}</div><div class="listen key primary"><span>{ico("sound")}重听</span></div></div>
    <div class="crew">{units}</div>{'<div class="answer chip">拼对了！ +10</div>'+explosion() if w else ''}'''
def screen(j,s):
    v=(240 if not s==2 else (250 if j else 255))
    hud=f'<div class="hud">{score(v)}<div class="chip time">{ico("time")}01:26</div>{tools(["sound","pause","expand"])}</div>'
    scene=homepage(j) if not s else hud+(wordsframe(s==2) if j else musicframe(s==2))
    return f'<div class="frame {"words" if j else "music"} {["home","task","win"][s]}"><div class="scene">{scene}</div></div>'
def lead(i,txt,extra=''):
    return f'<div class="lead"><span>{i:02}</span><h2>{txt}</h2><small>{extra}</small></div>'
def shots():
    rows=''
    for s in range(3):
        pair=''
        for j in range(2):
            name=games[j]+' · '+states[s]
            pair+=f'<figure><button class="shot" data-name="{name}" aria-label="放大{name}">{screen(j,s)}</button><figcaption>{name}<span>{ico("expand")} 放大</span></figcaption></figure>'
        rows+='<div class="pair">'+pair+'</div>'
    return rows
def cast():
    names=['正面','开心','惊讶','坚定','胜利']
    return ''.join(f'<div class="row"><div class="bio"><small>{["指挥主角","音符精灵","地鼠伙伴"][r]}</small><h3>{n}</h3><p>{S["traits"][r]}</p></div>'+''.join(f'<div class="portrait">{art(r,i)}<b>{t}</b></div>' for i,t in enumerate(names))+'</div>' for r,n in enumerate(S["chars"]))
def controls():
    items=[('主按钮',button('开始冒险')),('选项','<div class="chip option">'+ico('tick')+'高音谱号</div>'),('题目面板','<div class="panel sample"><div class="paper">c<strong>a</strong>t</div></div>'),('分数徽章',score(240))]
    return ''.join(f'<div><div class="samplebox"><div>{el}</div></div><small>{name}</small></div>' for name,el in items)
def body():
    colors=''.join(f'<div><i style="background:{color}"></i><b>{name}</b><code>{color}</code></div>' for color,name in zip(S['palette'],['暗部','主色','高光','题面','厚度','点缀']))
    return f'''<header><div class="bar"><a href="#top">立体课堂 <span>/</span> 视觉提案　0{k+1}</a><nav><a href="#play">关键画面</a><a href="#world">美术设定</a><a href="#cast">角色</a><a href="#ui">组件</a><a href="#cost">评估</a></nav></div></header>
<main><div class="hero"><div class="intro"><div class="latin">{S["en"]}</div><h1>{S["title"]}</h1><h3>{S["type"]}</h3><p>{S["world"]}</p><div class="tags">{''.join('<b>'+w+'</b>' for w in S['tags'].split())}</div></div>
<div class="parade">{art(0,0)}{art(2,4)}{art(1,1)}</div></div>
<section id="play">{lead(1,'关键画面','点击任一画面可放大查看，使用左右键切换')} {shots()}</section>
<section id="world">{lead(2,'色彩与材质')}<div class="palette">{colors}</div><div class="columns"><article><h3>材质与触感</h3><p>{S["mat"]}</p></article><article><h3>镜头与光线</h3><p>{S["light"]}</p></article></div></section>
<section id="cast">{lead(3,'角色与表情','正面基准与四种表情')}{cast()}<div class="rewards">{''.join(art(3,i) for i in range(5))}</div></section>
<section id="ui">{lead(4,'界面组件','从关键画面提取的同款组件')}<div class="samples">{controls()}</div></section>
<section id="cost">{lead(5,'制作评估','以下为完整版的规划估算，尚未进行游戏性能验收')}<div class="metrics">{''.join(f'<div><small>{key}</small><b>{val}</b></div>' for key,val in zip(['识谱单文件','拼读单文件','低配机风险','两款美术工作量'],[S["sizes"][0]+' MB',S["sizes"][1]+' MB',S["risk"],S["days"]+' 人日']))}</div>
<div class="columns"><article><h3>优势</h3><p>{S["pros"]}</p><h3>取舍</h3><p>{S["cons"]}</p></article><article><h3>性能处理</h3><p>{S["mit"]}</p><h3>制作重点</h3><p>{S["cost"]}</p></article></div>
<p class="fine">按单套风格独立制作两款游戏估算，包含章节场景、角色与装扮、75 张词图、动效及美术验收，不含程序开发。以 WebP 图集复用、单场景按需解码、系统语音为前提，体积含内嵌编码开销。20 MB、3 秒启动和四倍 CPU 降速时 45 帧的目标需选定风格后实测。</p></section>
<footer>立体课堂　/　第一阶段 · 静态美术定帧　　<span>0{k+1}　{S["en"]}</span><a href="#top">回到顶部 ↑</a></footer></main>
<dialog aria-label="画面预览"><div id="full"></div><div class="legend"><button id="prev" aria-label="上一张">{ico('arrow')}</button><span id="label"></span><button id="next" aria-label="下一张">{ico('arrow')}</button><button id="close" aria-label="关闭">{ico('close')}</button></div></dialog>'''
def build():
    colors=';'.join('--'+a+':'+b for a,b in zip(['ink','main','accent','cream','brown','hot'],S['palette']))
    css=':root{'+colors+'}'
    for family,p,weight in [('N','assets/noto.woff2','100 1000'),('F',SRC/'fonts/fredoka-latin-700-normal.woff2','700 1000')]:
        css+='@font-face{font-family:'+family+';font-weight:'+weight+';src:url(data:font/woff2;base64,'+data(p)+') format("woff2")}'
    css+=get('book.css')+re.sub(r'(\d*\.?\d+)u\b',lambda m:str(float(m[1])/16)+'cqw',get('frame.css'))
    for selector,file in [('.art>i',f'cast{k}'),('.music .scene',f'scene{k}0'),('.words .scene',f'scene{k}1')]:
        css+=selector+'{background-image:url(data:image/webp;base64,'+data('assets/'+file+'.webp')+')}'
    license='Noto Sans SC · Fredoka · SIL OFL 1.1\n'+'\n'.join(get(SRC/'fonts'/p) for p in ['NotoSC-OFL.txt','Fredoka-OFL.txt'])
    doc=f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:"><title>0{k+1} {S["title"]} · 立体课堂美术提案</title><!-- {license} --><style>{css}</style><body id="top" class="s{k}">{clefs()}{body()}<script>{get('book.js')}</script></body></html>'''
    assert len(doc.encode())<20_000_000
    dest=OUT/f'0{k+1}-{S["title"]}.html'
    dest.write_bytes(doc.encode('utf8'));print(dest.name,dest.stat().st_size)
if __name__=='__main__':
    for k,S in enumerate(sets):build()
