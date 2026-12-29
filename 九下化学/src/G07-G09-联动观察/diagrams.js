
function diagram(canvas){
 const g=canvas.getContext('2d'),t=p,[a,b,c,d,e,f]=extra.diagram(t),A='#75ecdf',B='#ffc075',W='#effbff',D='#082940',S='#99c9df',C='#60bfff',P='#dcacff',M='#ff9079'
 g.setTransform(3,0,0,3,0,0);g.clearRect(0,0,200,152);g.lineCap=g.lineJoin='round'
 function path(x,fc,sc,w=1){let z=new Path2D(x);if(fc){g.fillStyle=fc;g.fill(z)}if(sc){g.lineWidth=w;g.strokeStyle=sc;g.stroke(z)}}
 function lines(z,s=W,w=1){path('M'+z.join(' L'),0,s,w)}
 function pen(x,y,X,Y,clr=S,w=1){lines([[x,y],[X,Y]],clr,w)}
 function gradient(x,y,X,Y,...cc){let z=g.createLinearGradient(x,y,X,Y);cc.forEach((col,i)=>z.addColorStop(i/(cc.length-1),col));return z}
 function orb(x,y,r,col=A,sx=1){
 let h=g.createRadialGradient(x-r*.33,y-r*.42,.1,x,y,max(.2,r));h.addColorStop(0,W);h.addColorStop(.34,col);h.addColorStop(1,'#113e60');oval(x,y,r*sx,r,h,col,.52)}
 function oval(x,y,w,h,color,edge,lw=1){
 g.beginPath();g.ellipse(x,y,max(w,.04),max(h,.04),0,0,TAU);if(color){g.fillStyle=color;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke()}}
 function tile(x,y,w,h,col,rad=3,edge){g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=col;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}}
 function note(x,y,s,col=W,size=13,align='center',maxW=184){g.font='600 '+size+'px Arial,Microsoft YaHei';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,maxW)}
 function arr(x,y,X,Y,col=B){
 let r=Math.atan2(Y-y,X-x);pen(x,y,X,Y,col,1.7)
 for(let a of [-.52,.52])pen(X,Y,X-6*cos(r+a),Y-6*sin(r+a),col,1.8)}
 function cube(x,y,r,col=A){
 g.save();g.translate(x,y);g.scale(r/10,r/10)
 path('M-10 -5 L2 -10 L10 -6 L-2 -1Z',W);path('M-10 -5 L-2 -1 L-2 10 L-10 6Z',col);path('M-2 -1 L10 -6 L10 5 L-2 10Z',gradient(-3,-3,7,9,col,'#3c7d96'),W,.46);g.restore()}
 function glass(x,y,w,h,u,col=C){
 let l=x-w/2,r=x+w/2,Y=y+h,q=Y-3-clamp(u)*(h-6)
 oval(x,Y+4,w*.55,5,'#00152688')
 if(u>0){tile(l+2,q,w-4,Y-q,gradient(x,q,x,Y,col+'a9',col+'4a'),2);oval(x,Y-1,w*.47,4,col+'66');oval(x,q,w*.47,4,col+'99',col)}
 tile(l,y,w,h,gradient(l,0,r,0,'#96dff04a','#fff3','#a2cef012','#ffffff05','#fff2','#b3ddff55'),2)
 oval(x,y,w/2+1,4,'#ffffff12','#daefffbf');oval(x,Y,w/2,4,0,S);pen(l,y,l,Y,W);pen(r,y,r,Y,W);pen(l+4,y+7,l+4,Y-5,'#ffffff73',2)
 for(let i=1;i<9;i++)pen(r-2,y+h*.1*i,r-(i%2?6:10),y+h*.1*i,'#eaffffc7',.8)}
 function bubbles(x,y,w,h,power=1,col=A){for(let i=0;i<round(power*16);i++){let z=(i*.371+t*(1+.13*(i%4)))%1;oval(x+sin(7*i+z*5)*w,y-z*h,1+i%3,1+i%3,'#ffffff23',col,.75)}}
 function crystals2(x,y,w,u,col=B,needle=false){for(let i=0;i<Math.ceil(clamp(u)*19);i++){
 let X=x+sin(i*3.83)*w,Y=y-2.6*floor(i/4)-1.4*cos(i*9)
 if(needle)pen(X-2,Y,X+6*sin(i),Y-9,col,1.5);else cube(X,Y,3.7,col)}}
 function gauge(x,y,r,u,col,txt,sub){
 for(let i=0;i<2;i++){g.beginPath();g.arc(x,y,r,pi*.77,pi*(.77+1.46*(i?clamp(u):1)));g.strokeStyle=i?col:'#ffffff2b';g.lineWidth=r*.157;g.stroke()}
 for(let j=0;j<13;j++){let an=pi*(.77+1.46*j/12);pen(x+(r-5)*cos(an),y+(r-5)*sin(an),x+(r-8)*cos(an),y+(r-8)*sin(an),W,.67)}
 note(x,y,txt,W,r*.44,'center',r*1.5);note(x,y+r*.89,sub,col,12)}
 function plot(fn,u,top,clr=A,base=0){
 let x=t=>21+161*t,y=z=>118-92*(z-base)/(top-base)
 for(let j=0;j<4;j++)pen(20,118-j*30,184,118-j*30,'#ffffff26')
 pen(20,18,20,118);lines(range(101,i=>[x(i*.01),y(fn(i*.01))]),clr,2.1)
 // In the 0–60 °C plot, dots mark the seven textbook temperatures.
 for(let i=0;i<=6;i++)oval(x(i/6),y(fn(i/6)),1.65,1.65,W)
 pen(x(u),28,x(u),118,W,.66);orb(x(u),y(fn(u)),4.1,clr)}
 function mass(n,z,h,ref){return [n,grams(z),z/h,ref==null?null:ref/h]}
 function pct(n,z){return [n,percent(z),z]}
 function report(head,why,...stats){return [head,why,stats]}
 for(let i=1;i<14;i++)pen(i*15,6,i*15,147,'#ddeeff0d',.52)
 for(let i=1;i<10;i++)pen(7,15*i,193,15*i,'#ddeeff0d',.52)
 const key=Number(course.slice(1))*10+k
 switch(key){
 case 110:{
 let limit=a*.36
 glass(54,25,66,99,a/23);crystals2(54,120,22,c/.4)
 note(54,140,'水 '+grams(a));note(54,11,'20 ℃',B)
 for(let i=0;i<2;i++){let h=clamp((b-2*i)*.5),x=126+i*38;tile(x-14,22,29,41,'#031e31',4,S)
 if(h)for(let m=0;m<Math.ceil(h*12);m++)cube(x-8+(m%3)*8,57-floor(m/3)*9,4,B)
 note(x,74,grams(h*2),B,12)}
 note(143,11,'分次加盐',W);arr(115,85,84,94);note(146,105,'溶解上限',S,12);note(146,127,grams(limit),A,18)
 return report('溶解容量',c>.000001?'超过上限的盐留在杯底':b>=limit?'刚好达到饱和':'还可以继续溶盐',mass('能溶上限',limit,7.2),mass('实际投入',b,7.2,limit),mass('平衡时已溶',b-c,7.2))}
 case 111:{
 plot(h=>sol(3,h*60)*.1,a/60,12);let y=118-92*b/12;pen(21,y,183,y,B,1.6);note(100,11,'10 g 水中溶解上限',A)
 for(let mass of [0,4,8,12])note(16,118-92*mass/12,mass,W,10,'right')
 note(188,18,'g',S,10)
 note(27,135,'0 ℃');note(164,135,'60 ℃');note(100,135,num(a,1)+' ℃',B)
 return report('温度与容量','橙线为已投硝酸钾质量',mass('可溶上限',.1*sol(3,a),12),mass('累计投料',b,12),mass('当前固相',c,12))}
 case 112:{
 let x=110-sol(3,a),y=37.3-sol(0,a)
 for(let i=0;i<2;i++){let X=i?146:53;glass(X,28,73,88,.75);crystals2(X,112,26,(i?y/78.4:x/78.4),i?A:B,!i);note(X,135,i?'NaCl':'KNO₃',i?A:B)}
 note(100,11,'各取 100 g 水',W);return report('相同降温幅度','晶形示意，柱长按同一标尺',mass('KNO₃ 析出',x,80),mass('NaCl 析出',y,80),['相差',grams(x-y)])}
 case 113:{
 gauge(99,72,52,(100-a)/55,B,grams(100-a),'已蒸发')
 note(100,140,'蒸发 40 g 时恰好饱和',A)
 return report('饱和临界点','固定投入 21.6 g 食盐',mass('剩余水',a,100,60),mass('可溶上限',a*.36,36,21.6),mass('新析出',b,21.6))}
 case 114:{
 for(let i=0;i<2;i++){let x=i?148:53,s=i?b:a,r=i?f:e;glass(x,26,67,88,(r-s)/r,i?C:A);crystals2(x,110,20,s/r,B,!i);note(x,134,i?'NaCl':'KNO₃')}
 note(100,10,'母液中各盐剩余比例',A)
 return report('分离与回收','柱长表示各盐的析出比例',pct('KNO₃ 析出率',a/e),pct('NaCl 析出率',b/f),['晶体合计',grams(a+b)])}
 case 115:{
 let z=19*Math.cbrt(a/2);pen(43,14,43,62,W);pen(143,14,143,62,W);cube(43,63,19);cube(143,63,z,B);arr(75,63,95,63)
 note(43,125,'原晶种',A);note(143,125,'当前晶种',B);note(43,141,'2 g');note(143,141,grams(a))
 return report('晶体尺寸对比','体积随晶种质量成比例变化',mass('蒸去水',b,100),mass('晶种',a,20,2),['质量倍数',num(a/2)+' 倍'])}

 case 120:{
 for(let i=0;i<2;i++){let x=i?147:53;glass(x,26,72,90,b/110,i?A:C);crystals2(x,112,25,(i?d:c)/15,i?A:B);note(x,135,i?'Na₂CO₃':'NaCl');note(x,11,(i?d:c)>.001?'可析晶':'未析出',i?A:B)}
 return report('两池分别判断','每池原有 30 g 溶质',['当前温度',num(a,1)+' ℃'],mass('各池余水',b,100),['纯碱曲线','读图估计'])}
 case 121:{
 let lim=a*b/100
 glass(48,27,60,87,.84*a/150);glass(154,27,60,87,.84*100/150);crystals2(48,109,21,(c-lim)/max(1,lim/4));arr(82,65,117,65);note(45,135,grams(a));note(152,135,'100 g 水',A)
 note(45,11,'本杯');note(152,11,'标准杯',A);note(100,87,'折算',S,11)
 return report('同温折算','上限按水的质量同比例变化',mass('本杯上限',lim,60),mass('百克水上限',b,60),['换算系数',num(100/a,3)+' 倍'])}
 case 122:{
 let z=min(90,floor(a/10)*10),h=min(z+10,100),r=h===z?1:(a-z)/10
 let y=107-r*66
 pen(26,107,174,41,A,2);pen(26,107,174,107,S);pen(174,107,174,41,S)
 pen(26+r*148,107,26+r*148,y,B,1.5);note(100,12,'KNO₃  ·  局部放大')
 for(let i of [0,1]){let x=i?174:26;orb(x,i?41:107,4,A);note(x,127,(i?h:z)+'℃',S,12);note(x,i?26:89,grams(sol(3,i?h:z)),A,11)}
 orb(26+148*r,y,5,B);note(100,141,num(a,1)+' ℃',B)
 return report('相邻点估读',abs(a-round(a/10)*10)<.0001?'当前为表中测量点':'当前为两点间的估计值',['左端',grams(sol(3,z))],['当前位置',grams(sol(3,a)),r],['右端',grams(sol(3,h))])}
 case 123:{
 for(let i=0;i<2;i++){let x=53+94*i;glass(x,30,69,85,.78);tile(x-37,23,74,9,'#a6bbc1',3);for(let j=0;j<6;j++)pen(x-25+j*10,52,x-25+j*10,102,'#102e49',2)
 if(i)for(let j=0;j<round((a-20)*3.4);j++)oval(x-27+j*37%55,54+((j*13+30*t)%49),2.9,3,W+'9b')
 note(x,135,num(i?a:20,1)+'℃',i?B:A)}
 note(100,11,'隔绝 CO₂ 的石灰水')
 return report('透光条纹','升温后观察条纹清晰程度',['溶质','Ca(OH)₂'],['两杯温差',num(a-20,1)+' ℃',(a-20)/60],['右杯',a>20.01?'有析出':'与左杯同温'])}
 case 124:{
 glass(67,33,72,95,.63,B);tile(28+49*a,25-16*a,78,11,S,3)
 note(66,52,'CO₂',W);bubbles(66,119,26,51,a*(v===1?1.38:.7),W)
 for(let i=0;i<3&&a>.05;i++)arr(39+i*12,38,33+13*i,14,A)
 note(148,55,'液面上方',S);note(148,77,a>.05?'分压降低':'分压较高',B);note(148,106,v===1?'温热':'冷藏')
 return report('气液界面','气泡是已经离开溶液的气体',['容器',a>.05?'开盖':'密封'],['观察重点',v===2?'液面上方':'气泡逸出'])}
 case 125:case 126:{
 let deep=key===126,flowing=deep?v!==1:!v
 let h=deep?36+a*.886:79
 tile(15,34,170,94,gradient(0,34,0,132,'#2ca8cc','#0a3556'))
 for(let i=0;i<6;i++){let x=i*28+15;pen(x,34+sin(i+t*12),x+28,34+sin(i+t*12+1),W,1.6)}
 if(deep){
   tile(35,119,55,8,'#6594ab',3)
   if(flowing)bubbles(62,117,22,78,v===2?1.72:1)
   for(let layer=0;layer<4;layer++){
     let z=(layer+.5)/4
     let pairs=round(9*extra.oxygen(t,z))
     for(let i=0;i<pairs;i++){
       let x=24+((i*37+layer*19+8*t)%78),y=44+20*layer+4*cos(i*3.41+t*6)
       orb(x,y,2.65,'#ff695a');orb(x+4,y,2.65,'#ff695a')
     }
   }
   pen(149,14,149,h,S,2);tile(144,h-10,10,18,B);pen(110,h,175,h,A,1)
   note(125,h<54?h+11:h-9,a+'%',W,12);note(100,141,'池底',S)
 }
 else{for(let i=0;i<6;i++){let z=i*pi/3+(flowing?t*21:0);pen(66,34,66+23*cos(z),34+23*sin(z),B,4)}orb(66,34,8);if(flowing){bubbles(68,72,27,35,.86);arr(108,18,108,61);arr(161,62,161,19)}note(100,141,'气水接触面',S)}
 if(!deep)for(let i=0;i<4+round([8,2,4][v]*t);i++){let x=24+(i*43+13*t)%141,y=51+(19*i+22*t)%62;orb(x,y,2.9,'#ff695a');orb(x+4,y,2.9,'#ff695a')}
 note(deep?66:146,14,deep?(flowing?'气泡上升':'气泵关闭'):v?'停机':'空气',A)
 
 return deep?report('取样水层','红色双球示意水中已溶的氧',['相对深度',a+'%',a/100],['示例溶氧',extra.rows(t)[1][1]],['温度与气压','相同']):report('气水交换','搅动促进气水接触与混合',['水温',v===2?'较低':'较高'],['氧溶解度',v===2?'较高':'较低'],['机械扰动',v?'无':'有'])}
 case 130:{
 for(let i=0;i<3;i++){let x=39+i*61;if(i===v)tile(x-30,10,60,130,'#ffba4814',7,B)
 let color='#'+col(0xcaeced).lerp(col([0x84ddf7,0x159ede,0x0048bc][i]),b).getHexString()
 glass(x,36,47,72,.77,color);for(let n=0;n<round([2,9,27][i]*b);n++)orb(x-17+(n*19+9*t)%34,59+(n*14+t*21)%44,2.3,'#64dafa')
 note(x,23,['Ⅰ','Ⅱ','Ⅲ'][i]);note(x,124,grams([.1,.5,2][i]),i===v?B:W,12)}
 return report('同条件比色','等量水中加入不同质量硫酸铜',['选中',opt()],mass('水的质量',20,22),['全溶后',ratio(a,20)])}
 case 131:case 132:case 133:{
 let u=key===131?b:key===132?a*b:49,w=key===131?a:a-u,total=u+w
 let pc=total?u/total:0
 if(key===132||key===133){let lead=key===132?a:50,base=key===132?a*b:49,maxi=key===132?a:49/b
 for(let i=0;i<2;i++){let x=i?141:47,q=i?total:lead;tile(x-28,111-79*q/maxi,56,79*q/maxi,C,3);tile(x-28,111-79*base/maxi,56,79*base/maxi,B,2)
 note(x,127,grams(q),W,12);note(x,13,key===132?i?'按配方':'总质量':i?'稀释中':'原液',A)}
 if(key===132){tile(17,30,60,83,'#236786');note(47,69,'溶液');arr(84,69,104,69)}
 else {pen(10,111-79*base/maxi,182,111-79*base/maxi,W);arr(82,65,105,65)}
 }else{
 gauge(100,61,46,pc,B,total?percent(pc):'—','溶质占比')
 tile(18,119,164,9,total?C:'#112533',3);if(pc)tile(18,119,164*pc,9,B,3)
 }
 note(100,143,'橙 · 溶质     蓝 · 水',S,12)
 if(key===131)return report('分母拆解','未溶固体不计入溶液',mass('溶质',u,total),mass('水',w,total),mass('杯底剩余',c-u,total))
 if(key===132)return report('配方拆分','盐和水的质量相加得到总量',pct('盐占比',b),pct('水占比',1-b),['检查',grams(u+w)])
 return report('稀释前后','两边橙色等高，溶质质量不变',mass('目标总量',49/b,490),mass('当前总量',a,490),mass('还需加水',max(0,49/b-a),490))}
 case 134:{
 for(let i=0;i<3;i++){let y=31+i*46;orb(31,y,15,[S,B,A][i]);note(73,y,['Zn','H₂SO₄','H₂'][i],W);note(147,y,grams([65,98,2][i]*a*b/65),[S,B,A][i],15);if(i<2)pen(18,y+23,180,y+23,'#fff3')}
 return report('反应质量关系','按同一反应进度折算',['锌消耗',grams(a*b),b],['质量比','65 ∶ 98 ∶ 2'],['原液总量','100 g'])}
 case 135:{
   const sugar=.4*a, syrupWater=.6*a, total=a+b
   note(12,13,'入罐总量',S,12,'left')
   note(188,13,grams(total)+' / 200 g',W,13,'right')
   tile(12,31,176,27,'#ffffff20')
   let x=12
   const portions=[['蔗糖',sugar,B],['糖浆中的水',syrupWater,A],['另加的水',b,C]]
   for(let [i,[name,amount,color]] of portions.entries()){
     const width=176*amount/200
     if(width>0)tile(x,31,width,27,color,0)
     x+=width
     let y=80+26*i
     tile(13,y-4,9,9,color,2)
     note(29,y,name,W,12,'left');note(187,y,grams(amount),color,13,'right')
   }
   const target=12+176*c
   pen(target,26,target,62,D,3.5);pen(target,26,target,62,W,1.6)
   return report('原料中的水','白线标出整批的目标糖量',mass('目标蔗糖',200*c,60),mass('已投蔗糖',sugar,60,200*c),['当前质量分数',total?percent(sugar/total):'—'])
 }


 case 140:{
 let shift=clamp((a-3)*4,-1,1)*16
 path('M84 126 L100 58 L116 126Z',S);tile(54,125,92,8,'#708ca3')
 pen(39,61+shift,161,61-shift,A,4)
 for(let i=-4;i<=4;i++)pen(100+i*5.4,21,100+i*5.4,i?25:28,i?S:W,1)
 pen(100,61,100-shift,18,B,2.8);orb(100,61,5)
 for(let i=0;i<2;i++){let x=i?161:39,y=60+(i?-shift:shift);lines([[x-23,y+40],[x,y],[x+23,y+40]],S)
 tile(x-25,y+39,50,4,W,2);if(i)tile(x-11,y+19,22,20,B);else crystals2(x,y+35,12,a/3.2)
 note(x,140,i?'砝码 3 g':grams(a),i?B:A)}
 note(100,10,'0',S,11)
 let error=a-3
 return report('天平平衡','指针偏向较重的一侧',mass('左盘净重',a,3.2,3),mass('右盘砝码',3,3.2),['调平用盐',abs(error)<.001?'已平衡':(error>0?'减去 ':'补加 ')+grams(abs(error))])}
 case 141:{
 let y=clamp(76-(a-47)*17,24,126)
 tile(28,15,68,120,'#dff7ff18');pen(28,12,28,135,W);pen(96,12,96,135,W)
 if(a>=44)path('M29 '+(y-9)+' Q62 '+(y+9)+' 95 '+(y-9)+' V134 H29Z','#279edcbb',A,1.4)
 for(let j=-3;j<=3;j++){let Y=76-j*17;pen(29,Y,43,Y,j?S:B);note(16,Y,j+47,j?W:B,11)}
 pen(89,76,104,76,B,2);let yy=76+(v===0?0:v===1?-30:30);oval(163,yy,17,9,W);orb(156,yy,7,C);oval(154,yy,4,4,D)
 g.setLineDash([4,3]);pen(156,yy,62,76+(v===0?0:v===1?17:-17),B,1.5);g.setLineDash([])
 note(144,v===1?112:23,opt(),A);if(a>=44)oval(62,y,3,3,D,M,1.6)
 if(a<44)note(61,106,'↓',B,22)
 return report('眼位与刻度','局部示意，读凹液面最低处',['目标','47 mL'],['实际量',num(a,1)+' mL',a/50,.94],['与目标相差',num(abs(a-47),1)+' mL'])}
 case 142:case 143:{
 let left=key===142?a:b*d,right=key===142?b:c*e
 if(key===142){crystals2(36,48,19,1-a/3);pen(11,54,61,54,W,3)}else glass(38,23,39,52,1-d,B)
 glass(162,23,39,52,1-right/(key===142?49:c))
 arr(40,82,71,103,B);arr(158,82,126,103,A)
 glass(99,68,50,65,(left+right)/57);if(key===142)crystals2(99,129,15,left/3*(1-ease(t,.38,.91)))
 note(39,10,key===142?'固体盐':'6% 原液',B);note(162,10,'加水',A)
 note(99,45,grams(left+right),W,14);note(100,145,'入杯合计',S,11)
 return key===142?report('转移路径','记录真正进入烧杯的质量',mass('已转入盐',a,3),mass('已加入水',b,49,47),['目标总量','50 g']):report('体积换算','1 mL 原液的质量为 1.04 g',['取原液',num(a)+' mL'],mass('原液质量',b,26,25),mass('原液带入盐',b*.06,1.56,1.5))}
 case 144:{
 for(let i=0;i<2;i++){let x=i?146:54;glass(x,41,64,79,.64);tile(x-21,27,42,13,S);note(x,12,i?'右瓶':'左瓶');note(x,138,i?'含盐 1.5 g':'含盐 3 g',A,12)
 let y=61+18*ease(t,.56,.8);tile(x-29,y-12,58,25,W);note(x,y,t<.8?'待贴签':(i^v)?'3%':'6%',D,14)}
 return report('核对瓶签','由投入的盐和总量核算',['左瓶实际','6%',1],['右瓶实际','3%',.5],['检查',t<.8?'未贴好':v?'颠倒':'一致'])}
 case 145:{
 gauge(52,58,38,(a+b)/50,A,grams(a+b),'目标 50 g')
 gauge(148,58,38,a/(a+b)/.06,B,percent(a/(a+b)),'目标 6%')
 for(let i=0;i<2;i++){let diff=i?a/(a+b)-.06:a+b-50;note(i?148:52,113,abs(diff)<1e-6?'达到':diff>0?'偏高':'偏低',abs(diff)<1e-6?A:M)}
 note(100,139,'质量与浓度分别核对',W)
 return report('双条件检验','两项同时符合才算配制成功',mass('盐的质量',a,4,3),mass('水的质量',b,58,47),['相差总质量',grams(abs(a+b-50))])}
 case 150:{
 let u=max(0,a*.9-b)
 glass(98,24,85,102,.68);crystals2(98,119,32,u/1.5);for(let i=0;i<round(a*5);i++)orb(71+57*(i*.619%1),119-2*(i%4),3.5,'#bc8154')
 for(let i=0;i<round(b*5);i++)orb(71+(i*21+19*t)%56,61+(i*29+7*t)%39,2.2,A)
 note(100,11,'已溶的盐',A);note(37,141,'未溶盐',B);note(161,141,'泥沙',W);arr(52,134,77,111);arr(149,134,123,119,W)
 return report('固体成分','沉在杯底的可能不只有泥沙',mass('泥沙',a*.1,5),mass('未溶盐',u,5),mass('已溶盐',b,5))}
 case 151:{
 note(100,11,'滤纸截面示意');for(let i=0;i<10;i++){if(i===7&&b)continue;tile(9+i*18,68,16,11,'#d0e9ed',2);pen(12+i*18,76,20+i*18,71,S)}
 for(let i=0;i<7;i++){let x=18+24*i,y=32+(i*7)%24+8*a;orb(x,y,6,B)}
 for(let i=0;i<12;i++){let x=26+(i%9)*18;orb(x,28+(i*11%25)+a*(53+11*sin(i)),2.9,i%2?P:A)}
 if(b)orb(143,38+ease(t,.268,.885)*84,7,B)
 note(100,139,b?'泥沙也能通过破口':'水和溶解物可通过',b?B:A)
 return report('筛分与透过','紫色和绿色小球为溶解的离子',['大颗粒',b?'可能穿过':'被截留'],['溶解的盐','随水通过'],['滤液',extra.rows(t)[1][1]])}
 case 152:{
 let lit=t<a
 if(lit)for(let i=0;i<5;i++){let x=68+i*16;path('M'+x+' 121 q-14 -6 1 -'+(26+7*sin(i+23*t))+' q15 25 -1 '+(26+7*sin(i+23*t)),gradient(0,87,0,121,'#fff990','#f39422','#6bc3ff'))}
 path('M22 57 Q100 130 178 57Z','#d4eef3',W,2);oval(100,57,78,14,W);oval(100,58,69,11,b>.01?'#56b3d8':'#fafbea')
 crystals2(100,62,54,1-b,'#e8edf0')
 if(v!==2){let offset=18*sin(min(t,.74)*17);pen(100+offset,57,160+offset,10,S,4)}
 if(v===2&&t>.35&&t<.66)bubbles(96,47,70,38,.73,B)
 else if(b>.01&&t>0)bubbles(86,43,44,31,.36,S)
 note(100,139,lit?'外部加热':b>.01?'离火后':'余热蒸干',lit?B:A)
 return report('热源与残液','用晶体出现程度判断停火时机',['热源',lit?'加热中':'已移开'],['搅拌',extra.rows(t)[1][1]],['示意余水',b<.01?'几乎没有':b>.5?'较多':'较少',b])}
 case 153:{
 gauge(100,64,49,a/4,v===2?M:A,percent(a/4),'表观产率');note(100,132,v===2?'样品含水，需复称':'分母为用掉的粗盐',W)
 return report('产率分母','用初始质量减去余样',mass('最初粗盐',5,5),mass('剩余粗盐',1,5),mass('实际用量',4,5))}
 case 154:{
 if(t<.46){
 oval(99,71,51,51,'#e9f5f6',S)
 path(t<.278?'M48 71 A51 51 0 0 1 150 71Z':'M99 20 A51 51 0 0 1 150 71 L99 71Z','#56b5cb')
 g.setLineDash([4,4]);pen(48,71,150,71,D);if(t>=.278)pen(99,20,99,122,D);g.setLineDash([]);arr(120,40,t<.278?120:78,t<.278?95:40,B)}
 else{
 lines([[17,35],[93,111],[93,131]],S,3);lines([[183,35],[107,111],[107,131]],S,3)
 for(let i of [-1,1,2,3]){let w=(v===1?91:v===2?51:64)-abs(i)*3;pen(100,109,100+w*Math.sign(i),107-w-abs(i)*3,i<0?B:C,2.6)}
 note(47,13,'一层',B);note(152,13,'三层',C);pen(151,24,125,76,W,3)}
 note(100,143,t<.46?'沿虚线对折':'棒下端靠三层侧',W,12)
 return report('滤纸装配','观察纸边、斗口和贴合处',...extra.rows(t))}
 case 160:{
 tile(14,78,172,46,gradient(0,78,0,124,C,'#185278'))
 for(let i=0;i<3;i++){let x=39+61*i;if(i===v)tile(x-28,12,56,112,'#7bf2e212',7,B)
 note(x,138,['取样','风能','养殖'][i],v===i?B:W)}
 let depthMark=sin(pi*ease(t,.218,.902)),sampleHeight=37+45*depthMark
 pen(39,24,39,sampleHeight-1,W,1.2)
 glass(39,sampleHeight,25,38,.74*ease(t,.49,.62))
 pen(100,46,100,94,W,3);for(let i=0;i<3;i++){let z=i*TAU/3+t*9;pen(100,46,100+23*cos(z),46+23*sin(z),S,3)}orb(100,46,5,B)
 for(let i=0;i<4;i++){let x=146+9*i+6*sin(i+9*t);orb(x,91+i*6,4,B,1.5)}
 oval(161,79,21,6,0,W,2)
 return report('近海资源分布','三类资源的利用方式不同',['站点',extra.rows(t)[0][1]],['资源',extra.rows(t)[1][1]])}
 case 161:{
 const limit=3/.36, x=w=>25+13*w,y=s=>111-23*s,cut=x(limit)
 note(100,12,'余水 '+grams(a),W,14)
 note(25,28,'析盐量 / g',S,11,'left')
 for(let i=0;i<=3;i++){
   pen(25,y(i),181,y(i),'#ffffff33')
   note(16,y(i),i,W,10)
 }
 pen(25,40,25,111);pen(25,111,181,111)
 lines([[25,y(3)],[cut,y(0)],[x(12),y(0)]],A,2.4)
 pen(cut,56,cut,113,B,1.4)
 note(cut,42,'临界 '+grams(limit),B,12)
 for(let w of [0,4,8,12])note(x(w),123,w,W,10)
 if(a<=12)orb(x(a),y(b),4.6,B)
 else arr(169,101,187,101,S)
 note(100,141,'余水量 / g（局部）',S,11)
 return report('浓缩与回溶',a>12?'余水超过 12 g，尚未析盐':'按 20 ℃ 的溶解度估算',mass('原有食盐',3,3),mass('析出',b,3),mass('仍在母液',3-b,3))}
 case 162:{
 let names=['化盐','过滤','净化','结晶']
 for(let i=0;i<4;i++){let x=25+i*50,skip=i===2&&v||i===3&&v===2,passed=t>=[0,.43,.69,.742][i]&&!skip;glass(x,39,35,53,.66,passed?A:S)
 if(i===0)crystals2(x,86,10,.23,B)
 if(i===1)for(let m=0;m<4;m++)pen(x-14,60+m*4,x+14,60+m*4,S,2)
 if(i===2)for(let j=0;j<6;j++)orb(x+9*cos(j),68+11*sin(j),3,P)
 if(i===3&&passed)crystals2(x,86,10,.52)
 if(skip){pen(x-17,36,x+17,94,M,2);pen(x+17,36,x-17,94,M,2)}
 note(x,109,names[i],skip?M:passed?A:S);if(i<3)arr(x+9,23,x+37,23,B)}
 note(100,137,v===2?'终点是滤液':v?'未净化就结晶':'先除泥沙，再处理溶解杂质',B,12)
 return report('工序分流','看清杂质在哪一步离开',['泥沙',extra.rows(t)[0][1]],['净化',v?'跳过':t<.69?'待处理':'已处理'],['产物',extra.rows(t)[2][1]])}
 case 163:case 164:{
 let solar=key===164,z=solar?c:14,drain=solar?z>0:v!==1
 if(solar){orb(25,17,11,B);for(let i=0;i<3;i++)arr(46+i*14,10,56+i*14,30,B)}
 else note(73,14,'蒸气进入冷凝管',A,12)
 let y=37+z*1.52
 glass(60,76,89,48,.7-a/89);glass(162,81,48,44,b/34,A)
 pen(15,37,157,y,S,4)
 if(a>.1){for(let j=0;j<4;j++){
 let x=27+j*20;arr(x,88,x,46+z*.17*j,S)
 let r=(t*4+j*.25)%1
 if(drain&&(!solar||j/4<.92*clamp(z/12)))orb(x+r*(157-x),41+(x-15+r*(157-x))/142*(y-37),2.6,C)
 else if(solar)orb(x,lerp(41+(x-15)/142*(y-37),91,r),2.8,C)}
 if(drain&&b>.01)orb(157,y+4+(29-z)*(t*6%1),3,A)}
 note(57,140,'含盐水',S);note(159,140,'收集水',A)
 return report(solar?'斜面导流':'蒸发与冷凝',solar?'坡度 '+z+'° · 示意水珠去向':v===1?'无冷凝回收':'盐留在蒸发容器内',mass('已蒸出水',a,32),mass('已收集水',b,32),['蒸出未收集',grams(max(0,a-b))])}

 default:note(100,76,'过程示意');return report('观察',current().name)
 }
}

