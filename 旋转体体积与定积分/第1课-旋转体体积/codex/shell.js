/* 圆筒展开。s 是中面弧长，k 是曲率。中心曲线的导数为 (cos ks, 0, sin ks)，长度恒为 1。 */
(() => {
 const {TAU,V3,store,clamp,lerp,seg,slider,p,tip,kv,h2,btn,int,fx}=K;
 const {mat,num,pct,group,drop,point,graph,line,bar,animate}=Lab;
 const U=144;
 function bandGeometry(q){
   const {x,d,h}=q,b=Math.min(.024,d*.15,h*.14),J=8;
   const ring=[[-d/2+b,0],[d/2-b,0],[d/2,b],[d/2,h-b],[d/2-b,h],[-d/2+b,h],[-d/2,h-b],[-d/2,b]];
   const g=new THREE.BufferGeometry(),I=[];
   const pos=new THREE.BufferAttribute(new Float32Array(((U+1)*J*2+2*J)*3),3);
   const nor=new THREE.BufferAttribute(new Float32Array(pos.array.length),3);
   g.setAttribute('position',pos);g.setAttribute('normal',nor);
   for(let i=0;i<U;i++)for(let j=0;j<J;j++){
     const a=(i*J+j)*2,c=a+2*J;I.push(a,a+1,c,c,a+1,c+1);
   }
   const sides=I.length,offset=(U+1)*J*2;
   for(let j=1;j<J-1;j++)I.push(offset,offset+j+1,offset+j,offset+J,offset+J+j,offset+J+j+1);
   g.setIndex(I);g.addGroup(0,sides,0);g.addGroup(sides,I.length-sides,1);
   function coords(t,s,delta=0,y=0){
     const a=(1-t)*s/x;
     const sinc=Math.abs(a)<1e-5?1-a*a/6:Math.sin(a)/a;
     const vers=Math.abs(a)<1e-5?a/2-a*a*a/24:(1-Math.cos(a))/a;
     return new V3(s*sinc+delta*Math.sin(a),y,s*vers-x*(1-t)-delta*Math.cos(a));
   }
   function bend(t){
     for(let i=0;i<=U;i++){
       const s=x*TAU*(i/U-.5),a=(1-t)*s/x,sa=Math.sin(a),ca=Math.cos(a);
       const p=coords(t,s);
       for(let j=0;j<J;j++){
         const A=ring[j],B=ring[(j+1)%J],dr=B[0]-A[0],dh=B[1]-A[1],len=Math.hypot(dr,dh);
         for(let f=0;f<2;f++){
           const [r,y]=f?B:A,n=(i*J+j)*2+f;
           pos.setXYZ(n,p.x+r*sa,y,p.z-r*ca);
           nor.setXYZ(n,sa*dh/len,-dr/len,-ca*dh/len);
         }
         if(i===0||i===U){
           const end=i===0?-1:1,index=offset+(i===0?0:J)+j;
           pos.setXYZ(index,p.x+A[0]*sa,A[1],p.z-A[0]*ca);
           nor.setXYZ(index,end*ca,0,end*sa);
         }
       }
     }
     g.setDrawRange(0,t>0?I.length:sides);
     pos.needsUpdate=nor.needsUpdate=true;g.computeBoundingSphere();
   }
   return {g,bend,coords};
 }
 let S,unit,stage,base,rings,hot,strip,all,amount,truth,peak,angleBar,u,lift,stamp,release=null;
 function settle(){if(release)release();release=null}
 const save=()=>store.set('shell',S),shape=()=>Vol.SH[S.id];
 function part(s,n,i){
   const q=Vol.cut(s,n,i),y=s.g(q.x);return {...q,y,h:s.f(q.x)-y};
 }
 // M.washer 沿局部 x 轴生成；立起来后高度方向为 y。
 function closed(q,parent,chosen=false,segments=84){
   const o=Lab.sliced(parent,q.x0,q.x1,q.h,chosen,segments);
   o.rotation.z=Math.PI/2;o.position.y=q.y;return o;
 }
 Lab.shellPiece=closed;Lab.shellSample=part;
 function build(){
   release=null;const s=shape();
   all=Array.from({length:S.n},(_,i)=>part(s,S.n,i));
   amount=Vol.sumShell(s,S.n);truth=Vol.shell(s);
   drop(base);base=group(stage);
   unit=3.7/s.b;base.scale.setScalar(unit);
   peak=S.id==='sin'?1:S.id==='ring'?1:2;
   base.position.y=S.id==='ring'?-.72:-1.61;
   K.floor.position.y=base.position.y+unit*Math.min(...all.map(q=>q.y))-.02;
   M.axis([0,Math.min(...all.map(q=>q.y)),0],[0,peak+.27,0],mat.gold,base,.029/unit);
   rings=all.map((q,i)=>{
     if(S.i===i){
       strip=bandGeometry(q);
       hot=M.mesh(strip.g,[mat.rim,mat.red],base);hot.name='selected-shell';
       hot.userData.i=i;return hot;
     }
     const o=closed(q,base,false,S.n>32?56:88);o.userData.i=i;return o;
   });
   stamp=-1;position();
 }
 function position(){
   const q=all[S.i];
   if(stamp!==u){strip.bend(u);stamp=u}
   hot.position.y=lerp(q.y,peak+.83/unit,lift);
   hot.rotation.y=.26*u;
   const span=q.x*TAU;
   hot.userData.midLength=span;hot.userData.radius=q.x;
   hot.userData.open=u;hot.userData.thickness=q.d;
   K.touch();
 }
 const world=(t,b=0,y=0)=>{
   const q=all[S.i];return hot.localToWorld(strip.coords(u,q.x*TAU*t,b*q.d,y*q.h));
 };
 function view(snap=false,keep=false){
   const q=all[S.i],maxW=Math.max(4.55,Math.PI*q.x*unit*Math.min(u*1.65,1)+.53);
   const height=S.id==='ring'?3.97:3.78;
   K.view({th:keep?K.goal.th:.48,ph:keep?K.goal.ph:1.03,tg:[0,S.id==='ring'?.14:-.36,0],r:height,w:maxW},snap);
 }
 function showLabels(){
   K.labels([
     {side:'l',txt:()=>u>.99?'长 <b>2πx</b><em>'+num(TAU*all[S.i].x)+'</em>':'圆周长 <b>2πx</b><em>'+num(TAU*all[S.i].x)+'</em>',p:()=>world(u>.99?-.33:-.24,0,1)},
     {side:'r',txt:()=>'高 <b>'+ (S.id==='ring'?'f−g':'f(x)')+'</b><em>'+num(all[S.i].h)+'</em>',p:()=>world(u>.99?.5:.29,.42,.5)},
     {side:'r',txt:()=>'厚 <b>Δx</b><em>'+num(all[S.i].d)+'</em>',p:()=>world(u>.99?.38:.46,0,1),on:()=>u>.93||lift>.9}
   ]);
 }
 function setOpen(v){
   settle();S.open=u=v;S.lifted=true;lift=1;position();view(false,true);K.refresh();save();
   if(K.$('[data-k=flat]'))K.$('[data-k=flat]').textContent=v>.5?'卷起来':'摊平';
 }
 function motion(a,b){
   settle();const start=u,y=lift;S.open=a;S.lifted=!!b;save();
   animate(.84,t=>{
     const openT=b?K.ss(0,.42*(1-y)||.01,t):K.ss(start>0?.54:0,1,t);
     const unfold=b?K.ss(.42*(1-y),1,t):K.ss(0,start>0?.54:1,t);
     lift=lerp(y,b,openT);u=lerp(start,a,unfold);
     position();angleBar.set(u*100);view(false,true);
   },()=>{u=a;lift=b;position();K.build()});
 }
 function choose(i){
   i=clamp(i,0,S.n-1);if(i===S.i)return;
   settle();const old=hot,oldQ=all[S.i],oldLift=lift,oldU=u,oldStrip=strip;
   const q=all[i];dropSingle(rings[i]);S.i=i;S.open=0;S.lifted=true;save();
   strip=bandGeometry(q);hot=M.mesh(strip.g,[mat.rim,mat.red],base);
   hot.userData.i=i;hot.name='selected-shell';rings[i]=hot;
   release=()=>{oldStrip.bend(0);old.rotation.y=0;old.position.y=oldQ.y;old.name='';K.touch()};old.material=[mat.por,mat.por];
   u=0;lift=0;stamp=-1;position();view(false,true);
   // 拖二维图时保持画布与指针的绑定。只同步当前圆筒的操作状态。
   angleBar.set(0);K.$('[data-k=flat]').textContent='摊平';
   K.$('[data-k=extract]').textContent='放回去';K.refresh();
   animate(.78,t=>{
     if(oldU)oldStrip.bend(oldU*(1-K.ss(0,.45,t)));
     old.rotation.y=oldU*.26*(1-K.ss(0,.45,t));
     old.position.y=lerp(peak+.83/unit,oldQ.y,1-oldLift+oldLift*K.ss(oldU?.45:0,.86,t));
     lift=K.ss(oldU?.48:.15,1,t);position();
   },settle);
 }
 function dropSingle(o){o.geometry.dispose();o.removeFromParent()}
 function reset(){
   u=S.open;lift=+S.lifted;build();view();K.build();save();
 }
 function change(id){
   if(id===S.id)return;
   K.stop();S.id=id;S.lifted=true;S.open=0;reset();
   lift=0;animate(.72,t=>{lift=t;position()});
 }
 function chart(){
   return graph(shape(),{H:98,axis:'y',select:x=>choose(Math.floor((x-shape().a)/(shape().b-shape().a)*S.n)),paint(c,{X,Y}){
     const q=all[S.i];
     c.fillStyle='rgba(201,63,40,.76)';c.fillRect(X(q.x0),Y(q.y+q.h),X(q.x1)-X(q.x0),Y(q.y)-Y(q.y+q.h));
     line(c,X(q.x),Y(q.y),X(q.x),Y(q.y+q.h),Lab.red,1.8);
     Lab.ball(c,X(q.x),Y(q.y+q.h));
   }});
 }
 Lab.pages.shell={
   t:'套成圆筒',
   init(){
     S={id:'sin',i:5,n:12,lifted:true,open:0,...store.get('shell')};stage=group();base=null;
     u=S.open;lift=+S.lifted;build();showLabels();view(true);
   },
   pick:()=>seg([['sin','sin x'],['sqrt','√x'],['ring','圆']],S.id,change,'shell'),
   tools:()=>[angleBar=slider({id:'unroll',label:'剪开摊平',min:0,max:100,step:1,value:u*100,c:Lab.red,fmt:x=>Math.round(x)+'%',on:x=>{
     K.stop();setOpen(x/100);
     // 拖动时保留当前 range，避免滑块丢失指针捕获。
     const action=K.$('[data-k=extract]');if(action)action.textContent='放回去';
   }}),btn(S.open>.5?'卷起来':'摊平',()=>motion(S.open>.5?0:1,1),'pri','flat')],
   play:()=>motion(S.open>.5?0:1,1),
   tap(e){const o=K.pick(e,rings)[0]?.object;if(!o)return;if(o===hot)motion(0,S.lifted?0:1);else choose(o.userData.i)},
   step:dir=>choose((S.i+dir+S.n)%S.n),
   panel(){
     const ring=S.id==='ring',sin=S.id==='sin';
     return [h2('04','套成圆筒'),p('沿平行于 y 轴的方向切。点圆筒或图中竖条，抽出一层，再拖动下方滑块。'),
       chart(),slider({id:'count',label:'筒数 n',min:4,max:60,step:1,value:S.n,c:Lab.red,on:x=>{
         K.stop();S.i=Math.floor((S.i+.5)*x/S.n);S.n=x;u=S.open;lift=+S.lifted;build();view(false,true);save();K.refresh()
       }}),
       btn(S.lifted?'放回去':'抽出来',()=>motion(0,S.lifted?0:1),'','extract'),
       fx('ΔV ≈ 2πx · '+(ring?'(f − g)':'f(x)')+' · Δx'),
       kv([['圆筒体积之和',()=>num(amount),'hl'],['真实体积',()=>num(truth)],['相对误差',()=>pct(amount,truth)]]),
       fx('V = '+int(ring?'2':'0',sin?'π':'4','2πx '+(ring?'h(x)':sin?'sin x':'√x')+' dx = '+(ring?'6π²':sin?'2π²':'128π/5')),'s'),
       tip(ring?'圆的上下边界决定高度 h(x) = 2√(1−(x−3)²)。':'中面长度始终为 2πx。长 × 高 × 厚，得到这一层的体积。','no')];
   }
 };
})();
