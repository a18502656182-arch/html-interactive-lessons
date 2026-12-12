# coding: utf-8
from .studio import *
import random,math
def cloud():
    return path('M0 49Q1 25 31 31C33 -6 91 -14 105 18Q140 2 151 29Q182 18 198 49Q143 63 0 49','url(#mist)')+path('M8 46Q9 33 31 33Q54 42 75 29Q50 47 8 46','#FFFFFF8C')
def tower(x,y,z):
    tower=rect(-26,-93,52,97,6,'url(#brick)','#573C87',2)+rect(-32,-105,64,19,4,'#F69885','#5C3C8D',2)+rect(-31,-97,62,6,3,'#FFC173')
    tower+=path('M-39 -104Q-9 -135 0 -206Q13 -133 39 -104Z','url(#roof)','#553779',3)+path('M-36 -106L0 -206L-8 -116','#EC7886')+line('M0 -208V-248','#6F488C',3)+path('M1 -248Q17 -258 40 -243L24 -240 30 -232 1 -234','#FF8F61')
    tower+=''.join(rect(k,-73,9,24,5,'#FFE28A','#82528B',2) for k in [-17,4])+rect(-9,-33,18,34,9,'#5B3F85')
    return g(f'translate({x} {y}) scale({z})',tower)
def windmill():
    blades=''.join(g('rotate('+str(i*90)+')',path('M2 -9L12 -102H-13L-6 -30Z','#FFEDC2','#995333',3)+line('M0 0V-99','#AD6242',4)+''.join(line(f'M-10 {k}H10','#C38052') for k in [-82,-62,-42])) for i in range(4))
    return path('M-58 118L-39 -5H39L58 118Z','url(#cream)','#CB7246',3)+path('M-60 0L0 -71 60 0Z','#EF5C3F','#AB5132',3)+rect(-11,72,22,48,10,'#A65230')+rect(-14,35,28,26,6,'#7ACCDD',brown,3)+'<g class="mill">'+blades+'</g>'+e(0,0,13,13,gold,brown,3)
def shrub(x,y,r,light,dark):
    return g(f'translate({x} {y}) scale({r/80})',path('M-85 7Q-89 -54 -56 -43C-45 -98 12 -98 21 -66Q52 -86 61 -40Q85 -48 85 7Z',dark)+path('M-78 -21Q-78 -49 -56 -43C-45 -98 12 -98 21 -66Q53 -86 61 -40Q42 -54 34 -32Q12 -47 4 -25Q-37 -58 -44 -24Q-60 -35 -78 -21',light)+e(-27,-55,7,4,'#FFF6B45C')+e(-12,-68,4,2,'#FFF6B45C'))
def flower(x,y,size,c):
    return g(f'translate({x} {y}) scale({size})','<g class="sway">'+line('M0 0Q5 20 0 45','#30894F',4)+path('M1 38Q-27 34 -20 18Q-2 18 1 38M2 28Q6 11 21 12Q24 23 2 28','#97D84B','#32863F',1.6)+''.join(g(f'rotate({j*60})',e(0,-11,7,10,c)) for j in range(6))+e(0,0,9,9,gold,'#E57224',2)+e(-3,-3,3,2,ivory)+'</g>')
def scene(farm):
    rnd=random.Random(347);r=rnd.randint
    sky=linear('air',*(['#27B9EA','#7EEBFA','#FFFAAB','#D6EE8C'] if farm else ['#171C69','#684FBE','#FD9896','#FFC68B']))+linear('mist','#FFFEDE','#FFFDF766')+linear('brick','#FFC175','#AE6295','#564594')+linear('roof','#4744AE','#8F50B1')+linear('lawn',*(['#DDF761','#A2D942','#53B654','#229768'] if farm else ['#9972CD','#5859A4','#203066','#18163A']))+linear('airlight','#FFF5CCAD','#FFF9CE00')
    layers=[f'<defs>{sky}</defs>'+rect(0,0,1600,900,0,'url(#air)')]
    cx,cy=(129,129) if farm else (267,216)
    rays=''.join(g(f'rotate({i*20})',path('M-8 -75L-16 -122Q-2 -140 12 -120L7 -75Z','#FFF493')) for i in range(18))
    if farm:
        light=g(f'translate({cx} {cy})','<g class="rays">'+rays+'</g>'+e(0,0,83,83,gold,'#FFFDE3',6)+e(-30,-44,20,9,'#FFFEDF99')+g('scale(1.6)',eyes(1)+cheeks()+g('translate(0 9)',mouth(1))))
    else:
        light=''.join(e(cx,cy,j,j,'#FFEFB912') for j in [210,170,144])+e(cx,cy,114,114,'#FFF4BF')+e(cx+45,cy-30,94,94,'#AC83D6')+''.join(g(f'translate({r(5,1590)} {r(5,442)})',glint(0,0,r(2,9)) if i%7==0 else e(0,0,1.7,1.7,'#FFF7DDBB'),f'class="spark s{i%3}"') for i in range(88))
    light+=''.join(path(f'M{cx+9*i} {cy} L{cx+320+i*240} 760H{cx+80+i*240}Z','url(#airlight)',attr='opacity=".32"') for i in range(4))
    layers.append(light)
    layers.append(''.join(g(f'translate({x} {y}) scale({sc})',cloud(),f'opacity="{.86 if farm else .36}" class="drift{j%2}"') for j,(x,y,sc) in enumerate([(-40,218,.9),(271,89,1.1),(708,320,1.45),(1240,80,.95),(1436,175,1.14),(188,334,1.7),(920,144,.65)])))
    layers.append(path('M0 450L92 345 145 397 348 242 526 400 641 286 902 430 1072 321 1350 435 1482 298 1600 390V900H0Z','#7BD8B7' if farm else '#906BC0')+path('M0 483Q101 328 229 404Q483 276 662 437Q907 351 1159 472Q1408 291 1600 383V900H0Z','#57BC8B' if farm else '#7855A6'))
    mid=''
    if farm:
        mid+=g('translate(1404 310) scale(1.25)',windmill())+g('translate(306 378) scale(.67)',windmill())
        mid+=rect(88,372,116,81,4,'#F79752',brown,2)+path('M59 377L110 321H191L227 377Z','#D04835','#984131',4)+rect(120,395,44,51,8,brown)
    else:
        mid+=''.join(tower(*v) for v in [(135,507,1.27),(197,500,.89),(71,518,.68),(531,449,.61),(1410,447,1.1),(1488,453,1.38),(1542,500,.89),(1330,488,.71)])
        mid+=''.join(path(f'M{x-80} {y} Q{x} {y-23} {x+67} {y}L{x} {y+90}Z','#5D468E')+tower(x,y,.44) for x,y in [(1110,315),(624,350)])
    mid+=''.join(shrub(x,r(476,538),r(63,130),*(['#B1DB43','#419F5D'] if farm else ['#5E589F','#413D85'])) for x in range(-10,1690,93))
    mid+=path('M0 495Q300 424 814 504T1600 480V900H0Z','url(#lawn)')
    if farm:
        fence=rect(-20,-16,1650,25,6,'url(#cream)','#B56C32',2)+rect(-20,25,1650,17,5,'url(#cream)','#B56C32',2)
        for x in range(0,1650,83):fence+=g(f'translate({x} 0) rotate({r(-7,7)})',path('M-17 65V-33L0 -49L17 -33V65Z','url(#cream)','#BD7846',2)+line('M-13 -26V44','#FFF6D9',4)+e(0,0,4,4,'#A35D37'))
        mid+=g('translate(0 460)',fence)+path('M0 509Q477 471 800 518T1600 497V900H0Z','url(#lawn)')
        mid+=''.join(e(r(0,1600),r(551,890),r(4,23),r(1,5),'#FBFCAE55' if i%2 else '#256B4D30') for i in range(99))
    else:
        mid+=path('M0 600Q560 444 970 562T1600 544V900H0Z','#414287')+path('M0 540Q550 725 1600 545V900H0Z','#293571')
        for x in range(0,1670,38):
            mid+=g(f'translate({x} {r(686,736)}) scale({r(5,14)/10})',path('M-42 0L-24 -48H-34L-18 -84H-24L0 -163L25 -84H16L33 -48H22L42 0Z','#262965'))
    layers.append(mid)
    fg=''
    for x in range(-35,1686,83):
        fg+=shrub(x,946,r(79,142),*(['#77C343','#27834B'] if farm else ['#444584','#1C1952']))
        if farm:fg+=flower(x,r(841,900),r(6,15)/10,rnd.choice(['#FFFAD6','#FF8490','#FFCA56']))
        else:fg+=g(f'translate({x} 904) rotate({r(-35,35)}) scale({r(4,12)/10})',path('M-21 0L-25 -47L-4 -110L19 -66L15 0','url(#teal)',indigo,3)+path('M-4 -110L3 -54L-15 -4L13 0L17 -63Z','#604DAD'))
    for x in [24,1570]:
        fg+=shrub(x,775,105,*(['#92D544','#4CA545'] if farm else ['#474789','#27295E']))
        for y in [694,747,813]:fg+=flower(x+r(-20,21),y,.95,'#FFF8BC' if farm else '#B668F4')
    if not farm:fg+=''.join(g(f'translate({r(5,1590)} {r(484,869)})',glint(0,0,r(3,11)),f'class="fly s{i%3}"') for i in range(26))
    layers.append(fg)
    return '<svg id="scene" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">'+''.join(f'<g data-depth="{k}">{s}</g>' for k,s in enumerate(layers))+'</svg>'
def chest():
    base=rect(9,43,142,69,10,'url(#helmet)',brown,5)+rect(18,51,124,50,7,'#A64438',brown,3)
    base+=line('M24 75H137',brown,3)+''.join(rect(x,47,16,62,5,gold,brown,2) for x in [26,118])+use('starI',58,50,44,44)
    lid=path('M6 55V30Q6 6 31 6H129Q154 6 154 30V55Z','#D7523B',brown,5)+''.join(rect(x,9,15,45,6,gold,brown,2) for x in [22,123])+rect(2,43,156,14,4,gold,brown,3)
    return svg('-10 -12 180 135',f'<g class="lid">{lid}</g>'+e(80,52,63,11,ivory)+base+glint(24,45,13)+glint(134,32,11),'chest')
def extra(farm):
    coin=e(32,32,29,29,gold,brown,3)+e(32,32,21,21,'#FA9313','#FFF58E',3)+use('starI',14,13,35,35)
    carrot=g('translate(24 38) rotate(38)',path('M0 -5Q-21 -19 -15 -29Q-8 -32 -4 -18Q-6 -37 2 -37Q9 -38 6 -21Q19 -33 18 -22L9 -10','url(#bud)','#285D32',3)+path('M-15 -6Q-8 -17 14 -9Q21 -3 3 29Q0 34 -3 29Q-13 11 -15 -6','url(#helmet)',brown,2.8)+line('M-10 2H-3M10 8H4M-5 17H0','#CF5F1B',3))
    note=path('M18 38V12L51 5V39H45V18L24 23V46Z',gold,indigo,2)+e(14,45,10,8,gold,indigo,2)+e(42,38,10,8,gold,indigo,2)
    s=defs()+sym('coin','0 0 64 64',coin)+sym('carrot','0 0 64 64',carrot)+sym('noteI','0 0 60 60',note)
    if farm:
        s+=sym('moleS','0 0 120 130',mole())+sym('holeBack','0 0 200 70',e(100,42,91,24,'#477B2F')+e(100,33,96,29,'#DD8437',brown,3)+e(100,33,83,21,'#522724',brown,4))
        s+=sym('holeFront','0 0 200 70',path('M4 32Q100 80 196 32Q196 61 100 64Q7 61 4 32','url(#helmet)',brown,2)+line('M33 48Q71 60 121 56','#FFE1A1',3)+mirrorgrass())
        s+=sym('hammerS','0 0 120 120',g('rotate(-38 60 60)',rect(50,38,20,78,8,gold,brown,4)+rect(9,12,102,53,13,'#F45F55',brown,4)+rect(31,10,58,56,8,'url(#helmet)',brown,4)+use('starI',38,16,44,44)))
        pts=[(100+math.cos(i*math.pi/12)*(96 if i%2 else 65),80+math.sin(i*math.pi/12)*(74 if i%2 else 43)) for i in range(24)]
        s+=sym('powS','0 0 200 160',path('M'+' '.join('%.1f %.1f'%xy for xy in pts)+'Z',gold,'#AD331E',5)+'<text x="100" y="105" text-anchor="middle" font-family="Happy" font-size="72" stroke="#822817" stroke-width="10" paint-order="stroke" fill="#FFF">砰!</text>')
    else:s+=sym('heroS','-7 0 235 250',hero(5))
    return '<svg class="defs" width="0" height="0" aria-hidden="true"><defs>'+s+'</defs></svg>'
def mirrorgrass():
    return ''.join(g(f'translate({x} 59) scale({v} 1)',path('M0 0L-15 -14L2 -10L8 -26L14 -10L25 -12L19 0','url(#bud)','#40752B',2)) for x,v in [(15,1),(185,-1)])
