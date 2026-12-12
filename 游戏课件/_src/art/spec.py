# coding: utf-8
from .studio import *
from .words import images
from html import escape
states=['','pressed','disabled','selected']
def draw():
    lic,font=fonts()
    a=lic+'<!doctype html><meta charset="utf-8"><title>星泉与麦芽 · 设计标注</title><style>'+font+vars_css()+read('art/ui.css')+"""
    html{font-size:min(.0625vw,1px)}body{font-size:22rem;background:#eae7fd;padding:45rem 60rem;max-width:1600rem;margin:auto}
    h1{font-size:52rem}h2{font-size:34rem;margin-top:58rem}
    section{display:grid;grid-template-columns:repeat(6,1fr);gap:14rem}
    article{display:grid;gap:6rem;place-items:center;text-align:center;border-radius:20rem;background:#fffaf1;padding:16rem 8rem;min-height:115rem}
    article svg{width:165rem;height:184rem}article i{display:block;height:75rem;width:90%;border-radius:16rem;border:1px solid #0001}
    small{font-size:18rem;font-weight:600}.sil svg{filter:brightness(0)}
    .set{grid-template-columns:repeat(5,1fr);align-items:center}.set article{background:#c5bfe2}
    .plate{width:100%;border-radius:26rem}figure{margin:12rem 0}
    .set .panel{font-size:22rem}p{line-height:1.8}
    .set .specstar{width:96rem;height:96rem}
    .set .round svg{width:57%;height:57%}
    .set .ring{width:84rem;height:84rem;font-size:30rem}
    .ring svg{position:absolute;inset:0;width:100%;height:100%}
    .set .badge svg{width:45rem;height:45rem}
    .set .pressed:is(.cta,.round,.soft,.chip){box-shadow:0 1rem var(--edge),inset 0 2rem #FFFFFF88}
    .cards{grid-template-columns:repeat(15,minmax(0,1fr));gap:8rem}
    .cards article{font-size:23rem;min-width:0;padding:10rem 4rem}
    .cards svg{width:78rem;height:78rem}
    .cards em{font-style:normal;color:var(--vowel)}
    .plate{font-size:26rem}
    </style>"""+'<svg style="position:absolute;width:0;height:0"><defs>'+defs()+'</defs></svg><h1>星泉与麦芽　/　美术标注稿</h1><p>01　颜色　　02　角色轮廓与表情　　03　组件状态　　04　词图　　05　界面尺寸<br>图纸基准 1600 × 900。标题、谱距分别按 660 × 192 和 1000 × 340 矢量坐标标注。各项用游戏源文件的同名变量。尺寸单位为 px，弧度标 R，投影下移标 Z。</p><section>'
    for k,c,t in palette:a+=f'<article><i style="background:var(--{"c"+k if len(k)==1 else ""}{k})"></i>{k}　{c}<small>{t}</small></article>'
    a+='</section>'
    for f,n,v in [(hero,'弦弦　/　1.75 头身','-7 0 235 250'),(spirit,'小夜团　/　1.2 头身','-41 -32 82 58'),(mole,'芽栗　/　1.6 头身','0 0 120 146')]:
        a+='<h2>'+n+'</h2><section>'
        for j,t in enumerate(['正面','右侧','背面','正面剪影','侧向剪影','背面剪影','待机','开心','被击中','嘲笑','惊讶','胜利']):
            a+='<article class="'+('sil' if 3<=j<6 else '')+'">'+svg(v,f(j-6 if j>=6 else 0,j%3 if j<6 else 0))+t+'</article>'
        a+='</section>'
    a+='<h2>组件状态　/　圆角 · 内距 · 底影</h2><section class="set">'+''.join('<center>'+t+'</center>' for t in ['组件','常态','按下','禁用','选中'])
    for cls,t,num in [('cta','开始游戏','36 · 12/32 · 7'),('soft','再来一局','24 · 10/20 · 4'),('round','＋','50% · 0 · 4'),('chip','短元音','14 · 7/12 · 3'),('panel','设置面板','34 · 24/26 · 9'),('badge','120','30 · 6/18 · 4'),('ring','60','50% · 0 · 4'),('ribbon','挑战完成','12 · 8/24 · 4'),('specstar','','★ · 0 · 4')]:
        a+='<center>'+cls+'<br>'+num+'</center>'
        if cls=='round':
            t=re.search('id="hFull"[^>]*>(.*?)</button>',read('piano.src.html'))[1]
        elif cls=='ring':
            t='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="#FFD23A" stroke-width="4"/></svg>'+t
        elif cls=='badge':
            t=svg('0 0 100 100',star())+t
        for st in states:
            a+='<article>'+(svg('0 0 100 100',star(),cls+' '+st) if not t else '<button class="'+cls+' '+('on' if st=='selected' and cls=='chip' else st)+'">'+t+'</button>')+'</article>'
    a+='</section>'
    a+='<h2>词图　/　短元音 a e i o u</h2><section class="cards">'
    pics=images()
    for row in re.findall("words: '([^']+)'",read("phonics.src.html")):
        for w in row.split():
            a+='<article>'+pics[w]+'<b>'+w[0]+'<em>'+w[1]+'</em>'+w[2]+'</b></article>'
    a+='</section>'
    for game,title in [('piano','识谱小勇士'),('phonics','拼读打地鼠')]:
        a+='<h2>'+title+'　/　关键界面</h2>'
        for k,n in [('home','首页'),('play','游戏中'),('hit','答对瞬间'),('pk','双人抢答'),('result','结算')]:
            # 1600 x 900 blueprints. Final proof uses actual game capture under the same leaders.
            pf=DES/'screenshots'/game/('1600x900-'+k+'.png')
            if k=='home': notes=[(320,160,'标题 126 · 外线 26 · 厚度 13'),(880,410,'设置 R34 · 内距 24/26 · 纸 #FFF4D7'),(1210,666 if game=='phonics' else 737,'主按钮 R36 · 字 36 · 底影 7')]
            elif k=='result': notes=[(800,132,'彩带 R12 · 内距 8/24 · 底影 4'),(700,460,'分值 46 · #29214F · 分列等宽'),(840,674 if game=='phonics' else 710,'次按钮 R24 · 上下 10 · 底影 4')]
            else:notes=[(800,65,'计时器 84 · R50% · 弧宽 4'),(800,382 if game=='piano' else 242,('谱距 30 · 半间 15 · #29214F' if game=='piano' else '砖 110 × 124 · R22 · 字 94')),(1090,738 if game=='piano' else 511,('按键间距 12 · 底影 8 · 字 64' if game=='piano' else '牌 R16 · 间距 12 · 影 6'))]
            if k=='hit':
                notes[1]=(800,598,'揭晓 R30 · 间距 14 · 影 5') if game=='piano' else (800,253,'元音 #C22548 · 字 94 · 影 7')
                notes[0]=(1280,412,'金环 280 · 580 ms · #FDC025') if game=='piano' else (202,503,'爆点 207 · 拖影 X -17 Y -13')
            if k=='pk':notes[2]=(1190,680,'蓝签字 28 · 间距 20 · #2364CA') if game=='piano' else (1180,481,'蓝签字 30 · 间距 25 · #2364CA')
            content=rect(0,0,1600,900,0,'#343368')
            if pf.exists():content+='<image width="1600" height="900" href="data:image/png;base64,'+base64.b64encode(pf.read_bytes()).decode()+'"/>'
            else:
                home=k=='home';content+=rect(760 if home else 220,60 if home else 165,780 if home else 1160,790 if home else 410,34,'#FFF4D7')
                content+=g('translate(90 210) scale(2)' if home else 'translate(70 320)',hero() if game=='piano' else g('scale(1.6)',mole()))
                if not home:content+=''.join(rect(160+184*i,660,166,140,19,colors[k1]) for i,k1 in enumerate('CDEFGAB'))
            a+='<figure><h3>'+n+'</h3>'
            for j,(x,y,t) in enumerate(notes):
                yy=144+j*300
                content+=path(f'M{x} {y}H{1608+j*18}V{yy}H1685','none','#261C56',7)+line(f'M{x} {y}H{1608+j*18}V{yy}H1685','#FFF6CD',3)+e(x,y,10,10,'#FEC833',ink,4)+f'<text x="1700" y="{yy+8}" fill="#28214A" font-size="28">{escape(t)}</text>'
            a+=svg('0 0 2250 900',content,'plate')+'</figure>'
    (DES/'design-system.html').write_bytes(a.encode('utf8'))
if __name__=='__main__':draw()
