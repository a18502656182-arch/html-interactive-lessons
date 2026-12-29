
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
 /*LESSON_DIAGRAM*/
 default:note(100,76,'过程示意');return report('观察',current().name)
 }
}

