"""Shared source for art boards and both game builds. All coordinates in model space."""
from pathlib import Path
import re,base64
D=Path(__file__).resolve().parent.parent
DES=D.parent/'_design'
def read(x):return (D/x).read_text('utf8')
palette=re.findall(r'^\|(\w+)\|(#[\dA-F]{6})\|([^|]+)\|', (DES/'Art Bible.md').read_text('utf8'),re.M)
colors=dict((k,c) for k,c,_ in palette)
def rgb(n):return colors[n]
def vars_css():return ':root{'+''.join('--'+('c'+k if len(k)==1 else k)+':'+c+';' for k,c,_ in palette)+'}'
def fonts():
    lic='<!-- Fredoka 600/700 · ZCOOL KuaiLe · Noto Sans SC 800 (subsets) | SIL Open Font License 1.1\n'+'\n'.join(read(p) for p in sorted((D/'fonts').glob('*txt')))+'-->'
    css=''
    for file,f,w in [('fredoka-latin-600-normal','Fredoka',600),('fredoka-latin-700-normal','Fredoka',700),('happy','Happy',400),('noto','Han',800)]:
        data=base64.b64encode((D/'fonts'/(file+'.woff2')).read_bytes()).decode()
        css+="@font-face{font-family:%s;font-weight:%d;src:url(data:font/woff2;base64,%s) format('woff2');font-display:block}"%(f,w,data)
    return lic,css
def linear(name,*colors,rad=False):
    kind='radialGradient' if rad else 'linearGradient'
    pos='cx=".34" cy=".2" r=".85"' if rad else 'x2="0" y2="1"'
    return f'<{kind} id="{name}" {pos}>'+''.join(f'<stop offset="{j/(len(colors)-1):.3f}" stop-color="{c}"/>' for j,c in enumerate(colors))+f'</{kind}>'
def svg(v,inner,cls=''):
    return f'<svg viewBox="{v}" class="{cls}" aria-hidden="true">{inner}</svg>'
def sym(k,v,inner):return f'<symbol id="{k}" viewBox="{v}" overflow="visible">{inner}</symbol>'
def use(k,x,y,w,h):return f'<use href="#{k}" x="{x}" y="{y}" width="{w}" height="{h}"/>'
def g(t,s,more=''):return f'<g transform="{t}" {more}>{s}</g>'
def path(d,c,stroke='none',s=1,attr=''):return f'<path d="{d}" fill="{c}" stroke="{stroke}" stroke-width="{s}" stroke-linecap="round" stroke-linejoin="round" {attr}/>'
def e(x,y,w,h,c,stroke='none',s=1):return f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{c}" stroke="{stroke}" stroke-width="{s}"/>'
def rect(x,y,w,h,r,f,l='none',s=1):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{l}" stroke-width="{s}"/>'
def line(d,c,s=2):return path(d,'none',c,s)
gold='url(#gold)'; ink='#272044'; brown='#693422'; ivory='#FFFBDF';shine='#FFF';indigo='#332664'
def mirror(s):return s+g('scale(-1 1)',s)
def star():
    return path('M50 5 Q53 4 56 10L68 31 91 35Q99 36 94 44L77 62 80 87Q80 96 72 92L50 81 27 92Q18 96 20 85L23 62 6 44Q0 36 10 35L33 31 45 10Q47 5 50 5',gold,'#AC5323',4)+path('M50 10V51L12 40 36 36Z M50 51L73 60 75 85Z','#FFFAB3')+path('M51 51L28 60 25 85Z M51 51L89 40 66 36Z','#FFAD27')+line('M47 19 38 34 22 38',shine,4)
def glint(x,y,r):return g(f'translate({x} {y}) scale({r/10})',path('M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13',ivory))
def cheeks(clr='#FF8D86'):return mirror(e(28,8,7,3.7,clr)+line('M25 7l-1 2m5-2-1 2','#FFCFB1',1.4))
def eyes(m=0,side=False):
    eye=[e(0,0,6.8,9.2,'url(#eye)')+e(-1.8,-4,2.65,2.9,shine)+e(2,4,1.35,1.35,'#95C5FF'),
      line('M-6 2Q0 -9 6 2',ink,4),line('M-5 -5L5 5M-5 5L5 -5',ink,3.6),
      line('M-6 -2Q1 4 6 -3',ink,4)+line('M-5 -9L5 -11',ink,2.2),
      e(0,0,8,10,shine,ink,1.4)+e(-1,0,4,5,ink),e(0,0,9,10,ink)+use('starI',-8,-8,16,16)][m]
    return '<g class="blink">'+g('translate(18 0)',eye)+(g('translate(-18 0)',eye) if not side else '')+'</g>'
def mouth(m=0):
    return [line('M-8 0Q-5 5 0 1Q5 5 8 0',brown,2.4),path('M-9 0Q0 3 9 0Q8 12 0 12Q-8 12 -9 0','#7D2F44',brown,2)+e(0,8,5,3,'#FF858E'),line('M-8 4Q0 -2 8 4',ink,2.5),path('M-8 0H8Q9 14 1 13Q-6 13 -5 4Z','#F47587',brown,2),e(0,4,4,5,brown),path('M-9 0H9Q0 20 -9 0','#CE4B50',brown,2)][m]
def lamp():
    return e(0,0,17,17,'#50383C',brown,2)+e(0,-1,15,15,gold)+e(0,-1,11,11,'#82DADB',brown,2)+e(-1,-2,8,8,'#FFF8B7')+e(-4,-5,4,3,shine)+glint(11,-10,6)
def mole(m=0,view=0):
    # origin at center, 120 x 130
    side=view==1;back=view==2
    bud=path('M0 20Q3 4 16 3Q18 14 0 20Q-15 20 -17 8Q-4 4 0 20','url(#bud)','#38622F',2)+line('M0 20L9 10M-1 19L-10 12','#AADC64',1.7)
    top=g('translate(-4 0)',f'<g class="bud">{bud}</g>')
    top+=path('M-46 57C-47 1 44 1 46 57Z','url(#helmet)',brown,3)+path('M-37 40Q-30 20 -11 22L-19 31Z','#FFFAAC')+path('M-10 45L-7 19Q0 16 7 19L11 45',gold,'#F29328',1.5)
    top+=path('M-45 46Q0 38 45 46V55H-45Z','#558E8F',brown,2)
    top+=path('M-49 50Q0 41 49 50Q57 53 49 60Q0 54 -49 60Q-56 53 -49 50','url(#helmet)',brown,3)+line('M-43 52Q-20 48 20 50',ivory,2)
    if not back:top+=g('translate(%s 43)'%(37 if side else 0),lamp())
    body=e(0,117,35,27,'url(#fur)',brown,3)+path('M-29 104L-19 102L-12 115H12L18 102L29 104L30 133H-32Z','#258589',brown,2)+mirror(e(20,116,3,3,gold))
    face=e(0,76,48,36,'url(#fur)',brown,3)+mirror(path('M-38 66L-52 70L-46 78L-53 81L-44 90L-37 85','#975235',brown,2.4))
    if not back:
        face+=g('translate(%s 77)'%(18 if side else 0),e(0,12,33 if not side else 30,18,'url(#cream)')+cheeks()+eyes(m,side)+g('translate(0 16)',mouth(m) if m else rect(-6,0,12,7,2,shine,brown,1.5)+line('M0 1V6',brown,1.2)+line('M-11 -1Q0 3 11 -1',brown,2))+e(0,5,12,8,'url(#nose)',brown,1.7)+e(-3,2,4,1.9,'#FFB7A9'))
        face+=mirror(line('M33 85l11 -3M34 89l10 2','#F8BB83',1.5))
    else:face+=path('M-22 60L-5 74L0 67L9 74L25 59','#6F392E')+rect(-19,109,38,20,6,'#A16136',brown,2)
    if side:face+=e(47,84,12,8,"url(#nose)",brown,1.6)
    paw=e(0,0,13,10,'url(#fur)',brown,2.6)+line('M-6 -1V4M0 -3V3M6 -1V4','#FFC897',2)
    return g('translate(60 0)',body+face+top+g('translate(-36 113) rotate(20)',paw)+g('translate(36 113) rotate(-20)',paw))
def staffwand():
    return rect(-4,4,8,94,4,'url(#gold)',brown,2)+rect(-7,62,14,25,4,'#7541BD',ink,2)+e(0,0,21,21,'url(#cape)',ink,2)+e(0,0,17,17,'#5AE6FF','#FFF1AB',3)+use('starI',-25,-26,50,50)+glint(14,-16,7)
def hero(m=0,view=0):
    back=view==2;side=view==1
    cape='var(--cape,#4346BC)'
    tails=path('M-16 143Q-58 206 -98 171Q-89 198 -72 198L-89 207Q-36 230 8 174',cape,ink,4)+line('M-84 188Q-59 209 -28 175','#7FEAFF',4)
    shoes=mirror(g('translate(25 219) rotate(-9)',rect(-16,-17,32,32,12,indigo,ink,4)+rect(-18,-21,36,11,5,gold,ink,3)+e(5,8,21,11,'url(#cape)',ink,3)+line('M-8 13H17','#9CAFFF',2)))
    ears=mirror(path('M25 68Q66 11 79 12Q90 59 61 91',cape,ink,4)+path('M40 63L73 24Q76 53 60 71',gold,brown,2.5)+path('M50 62L68 37 62 65','#EF8D6D'))
    robe=path('M-28 142L-50 205Q0 229 50 205L28 142Z',cape,ink,4)+path('M-38 190Q0 210 38 190L45 201Q0 227 -45 201Z',gold,brown,2)
    hood=e(0,104,79,71,cape,ink,4)+path('M-74 93Q-64 48 -18 42Q-55 58 -52 77Z','#FFFFFF44')+path('M-71 123Q0 177 75 117Q3 234 -71 123','#20134766')
    if not back:
        face=path('M-59 0Q-57 -49 0 -46Q48 -50 58 -11L66 -8L61 0L66 4Q53 33 1 33Q-54 33 -65 6L-61 0L-66 -6Z','url(#cream)',brown,3)
        face+=path('M-48 -14Q-34 -48 2 -41Q32 -44 52 -20L39 -17L35 -25Q20 -12 6 -16L12 -26Q-19 -7 -28 -22Z','url(#fox)')
        face+=g('translate(1 0) scale(1.32)',cheeks()+eyes(m,side)+path('M-5 3Q0 0 5 3Q0 10 -5 3',ink)+g('translate(0 10)',mouth(m)))
        hood+=g('translate(%s 113) scale(%s 1)'%((25 if side else 4),(.84 if side else 1)),face)
        hood+=path('M-67 92Q-38 43 0 72Q41 44 70 95Q34 62 0 91Q-36 62 -67 92',gold,brown,2.5)
    else:hood+=use('starI',-29,73,58,58)
    crown=path('M-28 30L-10 39L0 12L10 39L28 30L22 58L0 65L-22 58Z',gold,brown,2.8)+path('M0 33L10 48L0 61L-10 48Z','#4CE7EA',indigo,2)+glint(-3,44,4)+mirror(e(27,30,4,4,ivory,brown,1.8))+e(0,12,5,5,gold,brown,2)
    scarf=path('M-43 146Q-5 160 43 146Q61 169 14 171L-8 186L-19 168Q-47 169 -43 146','url(#teal)',ink,3)+line('M-34 152Q-9 164 24 155',ivory,3)+use('starI',-10,149,26,26)
    hands=mirror(e(45,172,17,16,'url(#cream)',ink,3)+path('M32 166L47 164L43 182Z',gold,brown,1.5))
    if side:
        ears=g('translate(-18 0) scale(.53 1)',ears); hood+=e(69,116,9,6,ink);crown=g('translate(29 0) scale(.75 1)',crown)
    if back:tails=g('scale(-1 1)',tails)
    return g('translate(98 0)',shoes+robe+f'<g class="tails">{tails}</g>'+ears+hood+crown+scarf+g('translate(95 94) rotate(27)',f'<g class="wand">{staffwand()}</g>')+hands+e(56,170,12,12,ivory,ink,3))
def spirit(m=0,view=0):
    wing=path('M18 -3Q44 -25 33 -6Q41 -4 30 2Q34 8 18 8','url(#teal)',indigo,1.6)
    foot=e(0,0,5.5,3.4,'#553081',indigo,1.1)
    a=mirror(f'<g class="wing">{wing}</g>')+g('translate(-10 16)',f'<g class="foot">{foot}</g>')+g('translate(11 15)',f'<g class="foot alt">{foot}</g>')
    a+=e(0,0,22,15,'url(#wispG)',indigo,1.9).replace('<ellipse','<ellipse class="headNote" transform="rotate(-15)"')+path('M-15 -7Q-13 -12 -3 -12L-7 -10Z','#EDCFFF')
    a+=path('M-10 -14L-12 -23 -5 -19 0 -27 4 -19 10 -23 9 -15Z',gold,indigo,1.4)
    if view!=2:a+=g('translate(%d -1) scale(.44)'%(9 if view==1 else 0),eyes(m,view==1)+g('translate(0 10)',mouth(m)))+mirror(e(14,3,3,1.5,'#FC91C4'))
    if view==1:a=g("scale(.72 1)",a)+g("translate(-9 0) scale(-.9 1)",wing)
    return a
def defs():
    s=linear('gold','#FFFFCA','#FFE061','#FFAC19','#F1821E','#FFD154')+linear('teal','#ACFFFA','#45DDDC','#1594BA')+linear('bud','#DEFF72','#69B536')+linear('helmet','#FFF9A4','#FFCD2C','#F79019')+linear('eye','#462C48','#140F2B','#633751')+linear('fur','#CF8150','#964F35','#63342E',rad=True)+linear('nose','#FE8675','#A7353D')+linear('cream','#FFFEED','#FFEBC3','#FAC482')+linear('fox','#FCBF56','#F0813F')+linear('cape','#6779FF','#2F309B')+linear('wispG','#FCB6FF','#A167F1',rgb('wisp'),rad=True)
    return s+sym('starI','0 0 100 100',star())
