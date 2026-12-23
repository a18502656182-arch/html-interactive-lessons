/* 各页共享底座材质、坐标图与保存方式。 */
const Lab=(()=>{
 const {V3,el,lerp,clamp,TAU}=K, pages={};
 const mat={por:M.porcelain(),red:M.cut('#bc321c'),rim:M.glaze('#bd311c'),blue:M.glaze(),gold:M.gold(),ink:M.ink(),cream:M.porcelain('#fff7e9'),wood:M.wood(),water:M.water(),glass:M.sheet('#e5e5d9',.25)};
 for(const [k,m] of Object.entries(mat))if(!m.transparent)m.side=THREE.FrontSide;
 const group=(parent=K.root)=>{const g=new THREE.Group();parent.add(g);return g};
 const drop=g=>{if(g){K.disposeAll(g);g.removeFromParent()}};
 const num=(v,p=3)=>v.toFixed(p), pct=(a,b)=>{let e=100*(a/b-1);return (Math.abs(e)<.005?'0.00':(e<0?'−':'+')+num(Math.abs(e),2))+' %'};
 const dot=(parent,p,r,m)=>{let o=M.mesh(new THREE.SphereGeometry(r,24,16),m,parent);o.position.copy(p);return o};
 const bar=(parent,p,q,r,m)=>M.mesh(M.rod(p.toArray(),q.toArray(),r),m,parent);
 const point=(g,...a)=>g.localToWorld(new V3(...a));
 const ink='#1c2326',red='#c93f28',gold='#9a6b10',blue='#2352a0';
 function line(c,x,y,x2,y2,color=ink,t=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=t;c.stroke()
 }
 function ball(c,x,y,color=red,r=4){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle='white';c.lineWidth=1.3;c.stroke()
 }
 function graph(s,{H=153,axis='x',k=0,paint,select}={}){
   let map;
   const fig=K.chart(H,(c,w,h)=>{
     const y0=Math.min(s===Vol.SH.ring?-1:0,k),y1=Math.max(s===Vol.SH.sin||s===Vol.SH.ring?1:2,k);
     const X=x=>24+x*(w-51)/s.b,Y=y=>h-24-(y-y0)/(y1-y0)*(h-45);
     map={X,Y,tx:x=>(x-24)*s.b/(w-51),ty:y=>y0+(h-24-y)*(y1-y0)/(h-45)};
     c.beginPath();Vol.poly(s).forEach(([x,y])=>c.lineTo(X(x),Y(y)));c.closePath();
     c.fillStyle='rgba(201,63,40,.15)';c.fill();c.lineWidth=1.65;c.strokeStyle=red;c.stroke();
     line(c,X(0)-6,Y(0),w-9,Y(0),ink);line(c,X(0),h-15,X(0),8,ink);
     if(axis==='y')line(c,X(0),h-15,X(0),8,gold,2);
     else line(c,X(0)-5,Y(k),w-9,Y(k),gold,2);
     c.fillStyle=ink;c.textAlign='right';c.fillText('0',X(0)-5,Y(0)+5);c.fillText('y',X(0)-5,14);
     c.fillText('x',w-5,Y(0)-6);c.fillText(s===Vol.SH.sin?'π':'4',X(s.b)+4,Y(0)+15);
     if(k!==0){c.fillStyle=gold;c.textAlign='left';c.fillText('y = '+(k<0?'−1':k),X(.08),Y(k)+(k===-1?15:-6))}
     if(paint)paint(c,map,w,h);
   });
   if(select){
     const act=e=>{if(!map)return;const b=fig.getBoundingClientRect();select(clamp(map.tx(e.clientX-b.left),s.a,s.b),map.ty(e.clientY-b.top))};
     fig.style.cursor='crosshair';fig.onpointerdown=e=>{fig.setPointerCapture(e.pointerId);act(e)};
     fig.onpointermove=e=>{if(fig.hasPointerCapture(e.pointerId))act(e)};
   }
   return fig;
 }
 // 白瓷外皮和实心朱红截面共用同一条母线。保留剖面两侧各自的朝向。
 function lathe(parent,poly,opt,wall=mat.por,cut=mat.red){
   const {wall:g,caps}=M.revolve(poly,opt);
   return {body:M.mesh(g,wall,parent),caps:caps?M.mesh(caps,cut,parent):null}
 }
 function sliced(parent,r,R,h,hot=false,N=84){
   const g=M.washer(r,R,h,N),o=M.mesh(g,hot?[mat.red,mat.rim]:mat.por,parent);
   if(hot){const step=g.index.count/(r?8:5);g.addGroup(0,step,0);g.addGroup(step,step*3,1);g.addGroup(4*step,step,0);if(r)g.addGroup(5*step,3*step,1)}
   return o;
 }
 // 每次只保留当前页最近一次命令，避免连续点选时动画相互覆盖。
 function animate(d,fn,end){K.stop();K.tween(d,fn,end);K.touch()}
 function enter(g){if(K.reduced())return;K.tween(.54,t=>{g.scale.setScalar(.84+.16*t);g.rotation.y=(1-t)*-.23})}
 function swap(g,build){
   animate(.56,t=>{g.scale.setScalar(1-.34*Math.sin(Math.PI*t));g.rotation.y=-.28*Math.sin(Math.PI*t);if(t>=.5&&build){build();build=null}})
 }
 return {pages,mat,group,drop,num,pct,dot,bar,point,graph,ink,red,blue,gold,line,ball,lathe,sliced,animate,enter,swap}
})();
