from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
r=np.random.default_rng(4);K='/usr/share/fonts/truetype/lxgw-wenkai/LXGWWenKai-Regular.ttf';B='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';N='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
# 黑板：墨绿底，擦痕，粉笔字。3.2m x 1.1m
W,H=6400,2200;n=lambda s:np.asarray(Image.fromarray((r.random((H//s+2,W//s+2))*255).astype('u1')).resize((W,H),Image.BICUBIC),'f4')/255
sm=sum(n(s)*w for s,w in((400,.5),(130,.3),(40,.2)));st=np.asarray(Image.fromarray((r.random((60,40))*255).astype('u1')).resize((W,H),Image.BICUBIC).rotate(4),'f4')/255
base=np.array([22,66,52],'f4')[None,None]*(.86+.3*sm[...,None])+np.array([150,170,160],'f4')*(.05+.10*np.clip(st*sm*2-.35,0,1))[...,None]
T=Image.new('L',(W,H),0);d=ImageDraw.Draw(T);f=lambda s:ImageFont.truetype(K,s)
P=2000
X=lambda x:int((x+1.58)*P);Y=lambda h:int(H-h*P)
d.text((X(-.20),Y(.330)),'硫和二氧化硫',font=f(150),fill=245);d.line((X(-.20),Y(.242),X(.25),Y(.240)),fill=225,width=9)
d.text((X(-.19),Y(.230)),'通风  戴护目镜  尾气用碱液吸收',font=f(72),fill=228)
def L(p,w=8):d.line([(X(a),Y(b)) for a,b in p],fill=230,width=w,joint='curve')
L([(0.400,0.325),(0.400,0.205),(0.408,0.195),(0.502,0.195),(0.510,0.205),(0.510,0.325),(0.520,0.332)]);L([(0.402,0.270),(0.508,0.270)],6);L([(0.440,0.350),(0.440,0.223)]);L([(0.468,0.350),(0.468,0.223)]);d.arc((X(.44),Y(.237),X(.468),Y(.209)),0,180,fill=230,width=8);d.text((X(.54),Y(.29)),'水',font=f(72),fill=225)
d.text((X(.80),Y(.34)),'值日 第三组',font=f(84),fill=215);d.text((X(-1.25),Y(.6)),'高一（3）班',font=f(130),fill=215)
a=np.asarray(T,'f4')/255;g=r.random((H,W)).astype('f4');g2=n(6);ch=a*np.clip(.35+.9*g2-.25*g,0,1)
img=base*(1-ch[...,None])+np.array([236,238,228],'f4')*ch[...,None];Image.fromarray(np.clip(img,0,255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)).save('board.jpg',quality=93)
# 标签
def lab(n,a,b,c):
    m=Image.new('RGB',(512,360),'#f4f0e4');d=ImageDraw.Draw(m);d.rectangle((0,0,512,46),fill=c);d.rectangle((6,6,505,353),outline=c,width=5);F=ImageFont.truetype(B,88,index=2);f=ImageFont.truetype(K,70);d.text((256,150),a,font=F,fill='#16222a',anchor='mm');d.text((256,270),b,font=f,fill='#16222a',anchor='mm');m.save(f'lab{n}.png')
for i,(a,b,c) in enumerate([('稀盐酸','HCl','#1f5fa8'),('氯化钾','KCl','#1f5fa8'),('硫酸铜','CuSO₄','#1f5fa8'),('氯化钡','BaCl₂','#b3261e'),('品红溶液','1 g/L','#a81f63'),('石蕊试液','指示剂','#5a3d99'),('酚酞溶液','指示剂','#a81f63'),('碳酸钠','Na₂CO₃','#1f5fa8'),('溴水','Br₂','#b3261e'),('蒸馏水','H₂O','#1b7a5a'),('氯化钠','NaCl','#1f5fa8'),('高锰酸钾','KMnO₄','#b3261e')]):lab(i,a,b,c)
# 安全提示海报
m=Image.new('RGB',(1000,1400),'#fbfaf5');d=ImageDraw.Draw(m);d.rectangle((0,0,1000,230),fill='#1c5aa6');d.text((500,115),'实验室守则',font=ImageFont.truetype(B,120,index=2),fill='#fff',anchor='mm')
for i,t in enumerate(('进入实验室穿实验服','不用手直接接触药品','不尝药品的味道','点燃气体前先验纯','废液倒入指定容器','离开前关好水电气')):
    y=320+i*175;d.ellipse((70,y,160,y+90),fill='#1c5aa6');d.text((115,y+43),str(i+1),font=ImageFont.truetype(B,56,index=2),fill='#fff',anchor='mm');d.text((200,y+44),t,font=ImageFont.truetype(N,70,index=2),fill='#1d2b38',anchor='lm')
m.save('poster.png')
