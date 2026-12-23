(()=>{
const {V3,TAU,C,clamp,lerp,store,seg,h2,tip,p,fx,btn,kv,two,slider,el,sec,chart,L}=K;
const pages={},O=[0,0,0],V=a=>new V3(...a),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),fmt=(x,n=2)=>(Math.abs(x)<.5*10**-n?0:x).toFixed(n),short=(x,n=2)=>+fmt(x,n)+'',pct=x=>fmt(100*x,1)+'%',ramp=t=>'#'+F.ramp(clamp(t,0,1)).getHexString();
const group=(par=K.root)=>{let g=new THREE.Group();par.add(g);return g};
const label=(side,t,pos,c=C.txt,pri=0)=>({side,...(typeof t==='function'?{txt:t}:{t}),p:()=>{let v=pos();return v.isVector3?v:V(v)},c,pri});
const view=(w,r,tg=O,th=.45,ph=1.12,cut=true)=>K.view({th,ph,w,r,tg},cut);
const choose=(id,items,v,on)=>seg(items.map((t,i)=>[i,t]),v,on,id);
const range=(id,label,min,max,step,value,on,fmt=x=>short(x),c=C.c1)=>slider({id,label,min,max,step,value,on,fmt,c});
const live=(f,cls='tip')=>el('div',{class:cls},L(f));
const motion=(fn,end,d=.72)=>{K.stop();K.tween(d,t=>{fn(t);K.wake();K.refresh()},end);K.wake()};
const barPlot=(h,draw)=>chart(h,(g,w,h)=>{g.lineWidth=1.5;g.strokeStyle=C.line;g.fillStyle=C.mid;g.textBaseline='middle';draw(g,w,h)});
function stroke(g,pts,c=C.c1,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(a=>g.lineTo(...a));g.stroke()}
function spot(g,x,y,c=C.c1,r=4){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
let S,save,ui;
function page(n,t,defaults,make){
 const id='s'+n;
 pages[id]={t,init(){S={...structuredClone(defaults),...store.get(id)};save=()=>store.set(id,S);save();ui=make()},
 panel:()=>[h2('0'+n,t),...ui.panel()],tools:()=>ui.tools?.()||[],pick:()=>ui.pick?.(),
 frame:dt=>ui.frame?.(dt),down:e=>ui.down?.(e),move:e=>ui.move?.(e),up:e=>ui.up?.(e),tap:e=>ui.tap?.(e),play:()=>ui.play?.(),leave:()=>ui.leave?.()};
}
const {PRE,I,col,ap,det,mul}=Mx,pre=Object.keys(PRE),colors=[C.c2,C.c3,C.c4],vec=v=>'('+v.map(x=>short(x)).join(', '),str=v=>vec(v)+')';
const uv=(A,v)=>Mx.S(ap(A,v));
const mix=(A,B,t)=>A.map((r,i)=>r.map((x,j)=>lerp(x,B[i][j],t)));
function transform(g,A){
 const [x,y,z]=I.map(v=>V(uv(A,v)));
 g.matrixAutoUpdate=false;g.matrix.makeBasis(x,z,y.negate());g.matrixWorldNeedsUpdate=true;K.wake()
}
const mat=(get,B)=>live(()=>'<table style="margin:auto;text-align:center;border-inline:1px solid '+C.mid+'">'+get().map((row,i)=>'<tr>'+row.map((v,j)=>'<td style="padding:1px 6px;color:'+colors[j]+';background:'+(B&&v!==B()[i][j]?C.a('c1',.22):'transparent')+'">'+short(v)+'</td>').join('')+'</tr>').join('')+'</table>','fx s');
const edges=[];for(let i=0;i<3;i++)for(let a of [0,1])for(let b of [0,1]){
 let v=[0,0,0];v[(i+1)%3]=a;v[(i+2)%3]=b;const u=v.slice();u[i]=1;edges.push({p:[Mx.S(v),Mx.S(u)]})
}
function cube(par,c=C.c1,mode='body'){
 const g=group(par),ghost=mode==='ghost',target=mode==='target';
 if(!ghost)F.mesh(new THREE.BoxGeometry(1,1,1),F.glass(c,{op:target?.07:.29,rim:.5}),g).position.set(.5,.5,-.5);
 const wire=edges.map(q=>({...q,c}));
 if(mode==='mark'||target)for(const path of [[[.22,.2],[.22,.82],[.79,.82]],[[.22,.54],[.62,.54]]])wire.push({p:path.map(([x,z])=>[x,z,.012]),c});
 F.lines(wire,{w:ghost?1.25:target?2:2.65,k:ghost?.64:target?.96:1.48,op:ghost?.52:1,par:g,dash:target?.12:0});
 if(!ghost&&!target)F.lines(seq(9,i=>({p:[[0,(i+1)/10,0],[1,(i+1)/10,0],[1,(i+1)/10,-1]],c})),{par:g,w:1,k:.7,op:.37});
 return g
}
function basis(par){
 let arrows=colors.map(c=>F.arrow(O,[1,0,0],c,{r:.021,k:1.18,par}));
 return A=>arrows.forEach((o,i)=>o.to(O,uv(A,I[i])))
}
function preset(on){return choose('pre',['拉伸','剪切','转 90°','镜像','综合'],S.j,on)}

page(1,'搬动空间',{j:1,A:PRE.剪切,v:[1,1,1],t:1},()=>{
 const base=group(),body=cube(base),arr=basis(base),net=group(base);
 cube(base,C.mid,'ghost');
 const lines=[],dots=[];
 for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++)for(let k=0;k<3;k++){
  const q=t=>{let v=[i,j];v.splice(k,0,t);return v};
  lines.push({p:[q(-1),q(2)].map(Mx.S),c:C.c1});
  if(!k)for(let a=-1;a<=2;a++)dots.push(q(a))
 }
 F.lines(lines,{w:1,k:.75,op:.18,par:net,deco:1});
 F.lines(lines.map(x=>({...x,c:C.mid})),{w:1,k:.55,op:.08,par:base,deco:1});
 F.points(dots.length,i=>({p:Mx.S(dots[i]),s:1,c:C.c1,a:.84}),{size:.042,par:net,deco:1});
 const spot=F.ball(O,.046,C.c1,base),ray=F.lines([],{par:base,k:1.1,w:1.6});
 let A,control;
 const world=v=>base.localToWorld(V(uv(A,v)));
 function show(B=S.A){
  A=Mx.lerp(B,S.t);transform(body,A);transform(net,A);arr(A);
  spot.position.set(...uv(A,S.v));ray.set([{p:[O,uv(A,S.v)],c:C.c1}]);
  const center=V(uv(A,[.5,.5,.5])),scale=3.6/Math.max(1,...edges.flatMap(e=>e.p.map(([x,z,my])=>V(uv(A,[x,-my,z])).distanceTo(center))));
  base.scale.setScalar(scale);base.position.copy(center).multiplyScalar(-scale);
  K.floor.position.y=-4.7;K.refresh();K.wake()
 }
 show();view(4.36,3.34,O,.57,1.13);
 K.labels(I.map((v,i)=>label(i===2?'l':'r',()=>['e₁','e₂','e₃'][i]+' → '+str(col(S.A,i)),()=>world(v),colors[i],i===1?1:0)));
 function change(j,B){let a=S.A;S.A=B;S.j=j;save();K.build();motion(t=>show(mix(a,B,t)))}
 const play=()=>motion(t=>{S.t=t;control.set(t);show()},save,1);
 function edit(){return el('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'5px'}},S.A.flat().map((v,i)=>{
 let r=Math.floor(i/3),c=i%3;
 const button=d=>{let b=btn(d>0?'+':'−',()=>{let a=structuredClone(S.A);a[r][c]=clamp(v+d*.5,-2,2);change(-1,a)},'','cell'+i+(d>0?'p':'m'));Object.assign(b.style,{width:'26px',minWidth:'0',padding:'0',flex:'none'});return b};
 return el('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',color:colors[c]}},button(-1),el('b',{text:''+v}),button(1))
 }))}
 return {play,pick:()=>preset(j=>change(j,PRE[pre[j]])),tap:e=>{
 const r=K.$('#gl').getBoundingClientRect();let d=25;
 for(let v of dots){let a=K.project(world(v)),h=Math.hypot(a.x-e.clientX+r.left,a.y-e.clientY+r.top);if(h<d){S.v=v;d=h}}show();save()
 },tools:()=>[control=range('main','搬动进度',0,1,.01,S.t,v=>{K.stop();S.t=v;show();save()},pct),btn('播放',play,'pri','play')],
 panel:()=>[p('矩阵的三列分别给出 <b class="k2">e₁</b>、<b class="k3">e₂</b>、<b class="k4">e₃</b> 的终点。修改一列，观察相应的箭头。'),edit(),sec('点选网格交点'),kv([['原坐标 v',()=>str(S.v)],['终点 Av',()=>str(ap(S.A,S.v)),'hl']]),p('Av = v₁·第1列 + v₂·第2列 + v₃·第3列'),tip('矩阵规定起点和终点，中间过程仅供观察。原点不动，直线与平行关系得以保留，压缩时也可能退化为点或重合。')]}
});
page(2,'行列式',{j:1,A:PRE.剪切},()=>{
 const base=group(),pos=cube(base),neg=cube(base,C.c3),arr=basis(base);cube(base,C.mid,'ghost');
 const d=()=>det(S.A),at=x=>det([[x,...S.A[0].slice(1)],...S.A.slice(1)]);
 function show(A=S.A){
  pos.visible=det(A)>=0;neg.visible=!pos.visible;
  transform(pos,A);transform(neg,A);arr(A);
  const sc=3.73/Math.max(1.32,...edges.flatMap(q=>q.p.map(([x,z,y])=>Mx.len(ap(A,[x-.5,-y-.5,z-.5])))));
  base.scale.setScalar(sc);base.position.copy(V(uv(A,[.5,.5,.5]))).multiplyScalar(-sc);K.floor.position.y=-3.2;
 }
 show();view(4,2.82,O,.51,1.17);
 K.labels([label('l',()=>d()<0?'翻面了，det < 0':d()?'保持方向':'压成一片',()=>base.localToWorld(V(uv(S.A,[0,0,1])))),label('r',()=>'体积 '+short(Math.abs(d())),()=>base.localToWorld(V(uv(S.A,[1,1,.5]))),C.c1)]);
 const plot=()=>barPlot(124,(g,w,h)=>{
 const X=x=>w/2+x*(w-32)/4,Y=y=>h/2-y*(h-28)/2/Math.max(1,Math.abs(at(2)),Math.abs(at(-2)));
 stroke(g,[[5,Y(0)],[w-5,Y(0)]],C.line);stroke(g,[[X(0),5],[X(0),h-5]],C.line);g.fillText('a',w-12,Y(0)+11);g.fillText('det',X(0)+6,9);
 stroke(g,[[X(-2),Y(at(-2))],[X(2),Y(at(2))]]);spot(g,X(S.A[0][0]),Y(d()),C.c2,5)
 });
 return {pick:()=>preset(j=>{let a=S.A;S.j=j;S.A=structuredClone(PRE[pre[j]]);save();K.build();motion(t=>show(mix(a,S.A,t)))}),
 tools:()=>[range('main','左上角 a',-2,2,.01,S.A[0][0],x=>{K.stop();S.A[0][0]=x;S.j=-1;K.$('#pick .seg').set(-1);show();save();K.refresh()})],
 panel:()=>[p('单位立方体变成平行六面体。绝对值给出体积，符号告诉你有没有翻面。'),mat(()=>S.A),plot(),kv([['det A',()=>short(d())],['体积',()=>short(Math.abs(d())),'hl'],['方向',()=>d()>0?'右手系':d()<0?'左手系':'退化']]),fx('det(AB) = det A · det B'),tip('先放大 b 倍，再放大 a 倍，体积一共放大 ab 倍。')]}
});
page(3,'秩与压扁',{j:1,t:.68},()=>{
 const g=group(),cloud=group(g),target=()=>Mx.RANK[3-S.j],result=()=>Mx.rref(target());
 F.points(10500,(i,r)=>{let a=r()*TAU,z=r()*2-1,u=Math.sqrt(1-z*z),l=Math.cbrt(r());return {p:[u*l*Math.cos(a),z*l,u*l*Math.sin(a)],c:ramp(.2+.38*(z+1)),a:.62,s:.5+r()}},{size:.046,par:cloud});
 const lines=F.lines([],{w:1.8,op:.86,k:1.3}),kernel=group(),points=F.points(150,i=>({p:O,c:C.c3}),{size:.095,par:kernel});
 F.ball(O,.08,C.c2);let arrow,control;
 function setup(){
 const b=result().kernel.map(v=>V(Mx.S(v)).normalize()),v=b[0]||V(O),w=b[1]||V(O);
 const pt=(a,d)=>v.clone().multiplyScalar(a).addScaledVector(w,d);
 let ls=[];if(b.length===1)ls=[{p:[pt(-3.6,0),pt(3.6,0)],c:C.c3}];
 if(b.length===2)for(let x=-2;x<=2;x+=.5)ls.push({p:[pt(-2,x),pt(2,x)],c:C.c3},{p:[pt(x,-2),pt(x,2)],c:C.c3});
 lines.set(ls);arrow=pt(b.length===1?3.6:2,0);
 points.set((i,r)=>({p:pt((r()-.5)*(b.length===1?7:4),4*r()-2),c:C.c3,a:.85}));kernel.visible=false;
 }
 function show(A=target()){
 transform(cloud,Mx.lerp(A,S.t));g.scale.setScalar(3/(1+S.t*([.85,2,2.68][S.j])));
 }
 setup();show();view(4.2,3.45,O,.31,1.26);K.floor.position.y=-3.1;
 K.labels([label('r',()=>S.j?'核 · '+(S.j===1?'直线':'平面'):'核 · 原点',()=>arrow,C.c3),label('l','原点',()=>O,C.c2,1)]);
 const play=()=>{if(!S.j)return K.toast('只有原点');K.stop();kernel.visible=true;motion(t=>{kernel.scale.setScalar(1-t);kernel.visible=t<1},null,1)};
 return {play,pick:()=>choose('rank',['秩 3','秩 2','秩 1'],S.j,j=>{let a=target();S.j=j;save();setup();K.build();motion(t=>show(mix(a,target(),t)))}),
 tools:()=>[control=range('main','压下去',0,1,.01,S.t,x=>{K.stop();kernel.visible=false;S.t=x;show();save()},pct),btn('看核里的点',play,'pri','kernel')],
 panel:()=>[p('光球被压到哪里？看变换结束后还剩几个独立方向。'),mat(target),kv([['目标矩阵的秩',()=>result().rank,'hl'],['核的维数',()=>result().kernel.length],['两者之和',()=>result().rank+result().kernel.length]]),sec('核的基'),fx(result().kernel.map(str).join('、')||'只有原点，无基向量','s'),tip(S.j===1?'秩为 2，det A = 0。矩阵不可逆，Ax = 0 有非零解。这些解都在核里。':'秩与核的维数之和等于矩阵的列数。')]}
});
page(4,'先后次序',{j:0,n:0},()=>{
 const keys=Object.keys(Mx.PAIR),pair=()=>Mx.PAIR[keys[S.j]];
 const mats=()=>{let {A,B}=pair();return [[I,B,mul(A,B)],[I,A,mul(B,A)]]};
 const halves=[C.c1,C.c3].map((c,i)=>{
 let a=group(),b=group(a);a.position.x=i?2.35:-2.35;a.scale.setScalar(1.74);
 let g=cube(b,c,'mark');return {a,b,g}
 });
 const state=()=>mats().map(q=>q[S.n]);
 function show(arr=state()){arr.forEach((A,i)=>{
 let {b,g}=halves[i];transform(g,A);b.position.copy(V(uv(A,[.5,.5,.5]))).negate()
 })}
 function go(n,j=S.j){let a=state();S.j=j;S.n=n;save();K.build();let b=state();motion(t=>show(a.map((x,i)=>mix(x,b[i],t))))}
 show();view(5,2.65,O,.34,1.18);K.floor.position.y=-1.36;
 K.labels(halves.map(({a,b,g},i)=>label(i?'r':'l',i?'BA · 先 A':'AB · 先 B',()=>g.localToWorld(new V3(.5,1,-.5)),i?C.c3:C.c1)));
 const AB=()=>mats()[0][2],BA=()=>mats()[1][2],play=()=>go((S.n+1)%3);
 return {play,pick:()=>choose('pair',keys,S.j,j=>go(0,j)),tools:()=>[btn(['第一步','第二步','重新开始'][S.n],play,'pri','step')],
 panel:()=>[p('A　'+pair().a+'<br>B　'+pair().b),tip(['从相同的单位立方体出发。看清 F 标记的位置。','左边先做 B，右边先做 A。','左边再做 A，右边再做 B。'][S.n]),two(el('div',{},sec('AB'),mat(AB,BA)),el('div',{},sec('BA'),mat(BA,AB))),kv([['乘积是否相同',()=>Mx.same(AB(),BA())?'相同':'不同','hl'],['det(AB) / det(BA)',()=>det(AB())+' / '+det(BA())]]),tip('ABv = A(Bv)。沿坐标轴的两次拉伸可交换，但一般情况下顺序会改变结果。')]}
});
page(5,'特征向量',{j:0,t:69,auto:false},()=>{
 const eig=()=>Object.values(Mx.EIG)[S.j],A=()=>eig().A;
 const probe=(t=S.t)=>[Math.cos(t*TAU/360),Math.sin(t*TAU/360),0],v=()=>probe(),dest=()=>ap(A(),v()),angle=()=>Mx.angle(v(),dest());
 const scale=()=>3.5/Math.max(...eig().list.map(q=>q[0]),S.j===1?1.7:1.04);
 const ring=group(),rays=F.lines([],{w:1.2,k:.76,op:.68,par:ring}),found=F.lines([],{w:2,k:1.3});
 const source=F.arrow(O,[1,0,0],C.c2,{r:.045,k:1.18}),out=F.arrow(O,[1,0,0],C.c1,{r:.067,k:1.65});
 const glow=F.ball(O,.102,C.c3),loop=seq(100,i=>probe(i*3.6));
 const xy=()=>eig().list.filter(q=>!q[1][2]).map(([l,u])=>[(Math.atan2(u[1],u[0])*360/TAU+180)%180,l]);
 function show(B=A(),sc=scale()){
 ring.scale.setScalar(sc);
 const tips=u=>V(uv(B,u)).multiplyScalar(sc);
 const a=V(Mx.S(v())).multiplyScalar(sc),b=tips(v());
 source.to(O,a);out.to(O,b);glow.position.copy(b);glow.visible=angle()<.5;source.visible=!glow.visible;
 const stroke=[{p:loop.map(Mx.S),closed:true,c:C.c2},{p:loop.map(x=>uv(B,x)),closed:true,c:C.c1}];
 for(let i=0;i<36;i++){
 let x=probe(10*i);for(let [t,c] of [[Mx.S(x),C.c2],[uv(B,x),C.c1]]){
 let [u,y,z]=t;stroke.push({p:[O,t],c},{p:[[u*.9+z*.035,0,z*.9-u*.035],t,[u*.9-z*.035,0,z*.9+u*.035]],c})}}
 rays.set(stroke);found.set(S.auto?xy().filter(([d])=>d<=S.t).map(([d])=>({p:[-1,1].map(m=>V(Mx.S(probe(d))).multiplyScalar(m*3.7)),c:C.c3})):[]);
 }
 let ctl;show();view(3.96,3.02,O,.49,.74);K.floor.position.y=-.8;
 K.labels([label('l','探针 v',()=>V(Mx.S(v())).multiplyScalar(scale()),C.c2),label('r',()=>angle()<.5?'对齐 · λ ≈ '+short(Mx.len(dest())):'去向 Av',()=>glow.position,C.c1)]);
 const play=()=>{S.auto=true;motion(t=>{S.t=180*t;ctl.set(S.t);show()},save,1)};
 return {play,pick:()=>choose('eig',['对称','剪切','旋转 30°'],S.j,j=>{let a=A(),s=scale();S.j=j;S.auto=false;save();K.build();motion(t=>show(mix(a,A(),t),lerp(s,scale(),t)))}),
 tools:()=>[ctl=range('main','转探针',0,180,.1,S.t,x=>{K.stop();S.auto=false;S.t=x;show();save()},x=>short(x,1)+'°'),btn('自动找',play,'pri','scan')],
 panel:()=>[fx('Av = λv，v ≠ 0'),mat(A),kv([['v 与 Av 的夹角',()=>fmt(angle())+'°','hl'],['当前特征值',()=>angle()<.5?short(Mx.len(dest())):'未对齐'],['z 轴特征值',()=>eig().list.at(-1)[0]]]),sec('xy 平面 · 方向与特征值'),p(xy().map(([d,l])=>d+'°　λ = '+l).join('　')||'无实特征方向'),tip(eig().note+(S.j===2?'。另两个特征值为 (√3 ± i)/2。':'。夹角小于 0.5° 时按对齐显示。'))]}
});
page(6,'配出目标',{j:0,seq:[],done:[]},()=>{
 const lv=()=>Mx.LV[S.j],own=()=>Mx.run(S.seq),won=()=>S.seq.length===lv().n&&Mx.same(own(),lv().M);
 const base=group(),a=cube(base,C.c1,'mark'),b=cube(base,C.c2,'target'),pivot=F.ball(O,.052,C.c3,base);
 base.scale.setScalar(2.02);base.position.set(.65,-1.05,.68);
 function show(A=own()){transform(a,A);transform(b,lv().M)}
 show();view(4.83,2.85,O,.48,1.18);K.floor.position.y=-1.08;
 K.labels([label('l','目标',()=>b.localToWorld(new V3(1,1,-.5)),C.c2),label('r','当前',()=>a.localToWorld(new V3(.5,1,0)),C.c1)]);
 function change(list,j=S.j){let old=own();S.seq=list;S.j=j;if(won())S.done[j]=true;save();K.build();motion(t=>show(mix(old,own(),t)))}
 const keys=Object.keys(Mx.BL),titles=['转 90°','拉长','翻面','剪切'];
 return {pick:()=>choose('lv',Mx.LV.map((_,i)=>'第 '+(i+1)+' 关'+(S.done[i]?' ✓':'')),S.j,j=>change([],j)),
 tools:()=>[choose('block',titles,-1,i=>{if(S.seq.length>=lv().n)return K.toast('先撤销或重来');change([...S.seq,keys[i]])})],
 panel:()=>[p('按先后顺序放入 '+lv().n+' 块积木，让青色立方体与金色轮廓及 F 标记重合。'),two(el('div',{},sec('目标'),mat(()=>lv().M)),el('div',{},sec('当前'),mat(own))),sec('已放入 '+S.seq.length+' / '+lv().n),fx(S.seq.map(k=>titles[keys.indexOf(k)]).join(' → ')||'从单位矩阵开始','s'),two(btn('撤销',()=>change(S.seq.slice(0,-1)),'','undo'),btn('重来',()=>change([]),'','reset')),won()?tip('过关！变换和目标完全一致。','ok'):S.seq.length===lv().n?tip(lv().hint,'no'):tip('先做的变换写在乘积右边。'),won()&&S.j<2?btn('下一关',()=>change([],S.j+1),'pri','next'):null,kv([['已通过',()=>S.done.filter(Boolean).length+' / 3']])]}
});
const quiz=[["矩阵 A 的第 2 列是 (1, 2, 0)，它表示什么？",["向量 e₂ 被搬到 (1, 2, 0)","向量 (1,2,0) 被搬到 e₂","所有向量都平移 (1,2,0)","e₁ 被搬到 (1,2,0)"],0,"第 j 列就是第 j 个基向量的去向。",1],["某个 3 阶矩阵 det = −2，单位立方体变换后的体积是？",["2","−2","8","1/2"],0,"体积取绝对值，负号只表示翻了面。",2],["3 阶矩阵 A 的秩是 2，Ax = 0 的解是？",["只有零解","过原点的一条直线","过原点的一个平面","整个空间"],1,"核的维数 = 3 − 秩 = 1，是一条过原点的直线。",3],["ABv 表示对 v 先做哪个？",["先 B 后 A","先 A 后 B","同时做","哪个先都一样"],0,"离向量近的先作用，ABv = A(Bv)。",4],["剪切矩阵 [1 1; 0 1] 有几个线性无关的特征向量？",["0","1","2","无穷多"],1,"只有 x 轴方向不转向，所以它不能对角化。",5],["det A = 3，det B = 2，det(AB) 是？",["5","6","1","9"],1,"先放大 2 倍，再放大 3 倍，一共 6 倍。",2]].map(([q,o,a,e,i])=>({q,o,a,e,go:"s"+i}));
K.start({key:"codex.matrix.v1",pages,quiz,about:"<p>线性代数　/　空间中的线性变换。拖动舞台可旋转，滚轮或双指缩放。左右方向键翻页，H 切换纯画面。进度保存在本机。</p>",credit:""});
})();
