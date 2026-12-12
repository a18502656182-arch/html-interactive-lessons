# coding: utf-8
"""python build.py  |  standard library only, packaged OFL fonts. No network."""
from art.world import *
from art.words import images
from art.spec import draw
import json

def clefs():
    # 10 units / space. Original outlines; top line at y=40, G at 70, F at 50.
    gc=path("M-3.5 36.2C-11.8 31 -7.6 19.6 1.2 19.6C13.5 19.6 14.6 40.8 .2 40.8C-9.5 40.8 -15.6 34.2 -15.6 25.8C-15.6 15.2 -4.4 8.4 .9 2.2C6.1 -3.7 6.7 -10.9 4.7 -13.1C1.2 -12.3 -2.8 -5.3 -2.2 1.8L5.5 46.6C6.7 54.2 2.6 58.3 -3.1 58.3C-10.8 58.3 -12.4 47.6 -6.6 46.1C-1.1 44.7 1.2 52.7 -4 54.3C-5.7 54.9 -7.1 54.4 -8.1 53.6C-6.2 58.2 5.9 58.7 4.1 46.6L-3.9 1.8C-5 -6.3 -3.5 -14.8 2.5 -19.7C3.4 -20.4 4 -20.4 4.7 -19.5C9.3 -13.4 10.2 -4.2 6.6 3.1C2.9 10.5 -5.6 15.2 -10.3 22.3C-17 32.7 -6.8 39.3 .1 39.3C9.8 39.3 11 24.7 1.6 24.6C-5.5 24.5 -8 31.5 -3.1 35.4Z",ink)+line('M-3 1.8L4.8 46.6',ink,1.35)
    fc=path('M1.5 37C14 30 20.8 19.8 20.4 10.1C20.2 4.1 17.4 .9 12.4 1C7.8 1.2 4.7 4.1 4.1 7.4C9.2 3.4 14.3 9.5 10.4 13.4C7.2 16.5 1.7 14 2.1 8.6C2.6 2.9 7.3 -.8 13.4 -.8C20.3 -.8 26.7 3.3 26.6 12.1C26.5 23.9 14.3 33.5 1.9 38.1Z',ink)+e(31,5,1.95,1.95,ink)+e(31,15,1.95,1.95,ink)
    return '<svg class="defs"><defs><g id="gclef" transform="translate(23 40)">'+gc+'</g><g id="fclef" transform="translate(1 40)">'+fc+'</g></defs></svg>'
def poster(farm):
    title='拼读打地鼠' if farm else '识谱小勇士'
    ribbon='Phonics · CVC 短元音' if farm else '五线谱识音大冒险'
    logo=linear('typeTop','#FFFEEE','#FFFBD1','#FFD345','#FFB421')+linear('typeB','#FEFFFF','#E8FFFA','#71F9E7')
    for j,t in enumerate(title):
        x=j*122+86;y=[139,132,127,132,139][j]
        letter=''
        for dy,col,sw,fill in [(13,'#592449' if farm else '#231849',26,'#261743'),(7,'#A64025' if farm else '#5149BB',20,'#8F431E'),(0,'#FFF7D1',13,'#FFF7D1'),(0,'#8A3620' if farm else '#252053',7,'url(#typeB)' if j<2 and not farm else 'url(#typeTop)')]:
            letter+=f'<text x="{x}" y="{y+dy}" text-anchor="middle" fill="{fill}" stroke="{col}" stroke-width="{sw}" paint-order="stroke" stroke-linejoin="round">{t}</text>'
        logo+=g(f'rotate({[-7,-2,1,4,7][j]} {x} {y})',letter)
    logo+=glint(119,42,16)+glint(550,128,11)
    art=e(342,458,245,29,'#18093E43')
    if farm:
        art+=use('holeBack',88,354,510,151)+g('translate(148 4) scale(3.25)',g('',mole(1),'class="bob"'))+use('holeFront',88,354,510,151)
        art+=g('translate(24 210) rotate(-19 85 85)',use('hammerS',0,0,176,176))+g('translate(502 164) rotate(18 78 78)',use('carrot',0,0,158,158),'class="floating alt"')
    else:
        art+=g('translate(73 23) rotate(-8 220 200) scale(1.8)',g('',hero(1),'class="bob"'))
        art+=g('translate(535 337) scale(3.03)',spirit(3),'class="floating"')
        art+=g('translate(45 140) rotate(-20)',use('noteI',0,0,88,88),'class="floating alt"')
        art+=g('translate(544 92) rotate(15)',use('noteI',0,0,70,70),'class="floating"')
    art+=''.join(glint(x,y,r) for x,y,r in [(117,224,23),(600,98,17),(538,410,20),(119,96,14),(434,35,12)])
    return svg('0 0 660 192',logo,'logo')+f'<div class="ribbon">{ribbon}</div>'+svg('0 0 680 508',art,'mascot')

def build(farm):
    lic,font=fonts()
    n='phonics' if farm else 'piano'
    s=read(n+'.src.html')
    def sub(k,t):
        nonlocal s
        s=s.replace('<!--__'+k+'__-->',t).replace('/*__'+k+'__*/',t)
    sub('LICENSE',lic)
    sub('STYLE',font+vars_css()+read('art/ui.css')+read('art/common.css')+read('art/'+n+'.css'))
    sub('SCENE',extra(farm)+scene(farm)+('' if farm else clefs()))
    sub('POSTER',poster(farm))
    sub('solo',svg('0 0 120 130',mole()) if farm else svg('-7 0 235 250',hero()))
    sub('pk',svg('0 0 100 80',g('rotate(-20 30 40)',use('starI',0,0,68,68))+g('rotate(15 80 50)',use('starI',39,14,60,60))))
    sub('MOTION',read('art/motion.js').replace('/*CHEST*/',chest() if not farm else ''))
    if farm:
        pics=images()
        assert set(' '.join(re.findall("words: '([^']+)'",s)).split())==set(pics)
        sub('HITMOLE',mole(2))
        sub('TEASEMOLE',mole(3))
        sub('PICTURES',json.dumps(pics,ensure_ascii=False,separators=(',',':')))
    else:
        sub('SPIRIT',spirit())
        sub('HITSPIRIT',spirit(2))
        sub('TAUNT',spirit(3))
        sub('HEROES',''.join('<svg id="hero'+c+'" viewBox="-7 0 235 250" '+('hidden' if c else '')+'>'+hero()+'</svg>' for c in ('','B')))
        sub('RAINBOW',json.dumps([rgb(x) for x in 'CDEFGAB']))
    assert not re.search(r'(?:<!--|/\*)__\w+__',s)
    assert not re.search(r'<(?:script|link|img|audio|video|iframe)\b[^>]*?(?:src|href)\s*=',s,re.I)
    assert not re.search(r'url\(\s*["\']?(?:https?:|//)',s,re.I)
    out=D.parent/('自然拼读/拼读打地鼠.html' if farm else '钢琴识谱/识谱小勇士.html')
    out.write_bytes(s.encode('utf8'))
    print(out.name, out.stat().st_size)
if __name__=='__main__':
    for f in [False, True]:build(f)
    draw()
