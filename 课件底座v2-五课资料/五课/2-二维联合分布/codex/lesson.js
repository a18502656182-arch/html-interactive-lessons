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
const H=7,rs=[0,.6,-.8],rho=fn=>choose('rho',rs.map(r=>'ρ = '+r),S.j,fn);
const normal=r=>Pr.N2({r}),samples=(D,n,seed=317)=>{let R=Pr.rng(seed);return seq(n,()=>D.sample(R))};
const pos=([x,y],h=.024)=>[x,h,-y],inside=([x,y])=>Math.max(Math.abs(x),Math.abs(y))<=3;
const point=(q,s=1,a=.5,c=C.c1)=>inside(q)?{p:pos(q),s,a,c}:null;
function grid(){
 let G=[];for(let i=-3;i<=3;i+=.5)G.push({p:[[-3,0,i],[3,0,i]],c:C.mid},{p:[[i,0,-3],[i,0,3]],c:C.mid});
 F.lines(G,{w:1,op:.25,k:.6,deco:1});
 F.path([[-3,0,-3],[-3,0,3],[3,0,3],[3,0,-3]],C.c1,{closed:true,k:.8,w:1.3,op:.75});
}
function axes(extra=[]){K.labels([label('r','X',()=>[3,0,3],C.c2,1),label('l','Y',()=>[-3,0,-3],C.c4,1),...extra])}
const cloudView=()=>view(4.43,3.27,O,.33,.78);
const area=(f,op=.62)=>F.surface({x:[-3,3],z:[-3,3],f:(x,z)=>H*f(x,-z),val:(x,z,y)=>y/2.4,n:92,grid:.5,contour:.36,k:.93,op});
const redraw=(m,f)=>m.set((x,z)=>H*f(x,-z),(x,z,y)=>y/2.4);
function morph(c,f){c.morph(f);motion(t=>c.t=t,()=>c.bake(),.88)}
function curtain(c,count=1){
 const top=F.lines([],{w:3,k:1.62}),side=F.lines([],{w:1.65,k:1.12,op:.92,front:1,order:6});
 const material=F.glass(c,{op:.48,rim:.3}),panels=seq(count,()=>F.mesh(new THREE.PlaneGeometry(1,1,80,1),material));
 return paths=>{
 let L=[];paths.forEach((ps,i)=>{
 let a=panels[i].geometry.attributes.position;
 ps.forEach(([x,h,z],j)=>{a.setXYZ(j,x,h,z);a.setXYZ(j+81,x,0,z);if(j%8===0)L.push({p:[[x,0,z],[x,h,z]],c})});
 panels[i].renderOrder=2;a.needsUpdate=true;panels[i].geometry.computeVertexNormals();
 L.push({p:ps.map(([x,h,z])=>[x,0,z]),c})});
 top.set(paths.map(p=>({p,c})));side.set(L)
 }
}

page(1,'抽样成云',{n:0,hist:false},()=>{
 const D=normal(.6),P=samples(D,40000),N=()=>[10,100,1000,10000,40000][S.n];
 const dots=i=>i<N()?point(P[i],S.n<1?5.2:S.n<2?3.4:1,S.n<3?.84:S.n===3?.39:.25,ramp(.68+P[i][0]*.1)):null;
 grid();const c=F.points(P.length,dots,{size:.042,k:1.28});
 // F.glass 直接使用 position。将所有柱子写入一份几何，避免实例矩阵被忽略。
 const mesh=group(),bar=new THREE.BoxGeometry(.222,1,.222),src=bar.attributes.position,geo=new THREE.BufferGeometry();
 const pts=new THREE.BufferAttribute(new Float32Array(576*src.count*3),3);
 geo.setAttribute('position',pts);geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(seq(576,()=>Array.from(bar.attributes.normal.array)).flat()),3));
 geo.setIndex(seq(576,i=>Array.from(bar.index.array,j=>j+i*src.count)).flat());bar.dispose();
 F.mesh(geo,F.glass(C.c1,{op:.074,rim:.13,k:.82}),mesh);
 const tops=F.lines([],{w:1.22,k:1.12,op:.84,par:mesh});
 const shade=()=>{c.material.uniforms.k.value=K.dark?(S.hist?.41:1.28):1};
 let corr;
 function bars(){
 let counts=new Array(576).fill(0);for(let q of P.slice(0,N()))if(inside(q))counts[Math.floor((q[0]+3)*4)+24*Math.floor((q[1]+3)*4)]++;
 const caps=[];
 counts.forEach((n,i)=>{let h=H*n*16/N(),x=i%24/4-2.875,z=2.875-Math.floor(i/24)/4;
 for(let j=0;j<src.count;j++)pts.setXYZ(i*src.count+j,x+(n?src.getX(j):0),h*(src.getY(j)+.5),z+(n?src.getZ(j):0));
 if(n)caps.push({p:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+.111*a,h,z+.111*b]),closed:true,c:ramp(.38+h*.36)})
 });pts.needsUpdate=true;tops.set(caps);shade();
 corr=Pr.corr(P.slice(0,N()));mesh.visible=S.hist;K.wake()
 }
 bars();axes([label('r','一次试验',()=>pos(P[0]),C.c1)]);if(S.hist)view(4.75,3.16,[0,.48,0],.55,1.17);else cloudView();
 function batch(reset=false){
 K.stop();let prev=N();S.n=reset?0:Math.min(4,S.n+1);if(reset)S.hist=false;save();bars();K.build();
 mesh.scale.y=1;if(reset)cloudView();if(reset){c.set(dots);motion(t=>c.position.y=2.4*(1-t));return}
 const R=Pr.rng(87);c.position.y=0;c.set(i=>{let o=dots(i);if(o&&i>=prev)o.p[1]=2+R()*2;return o});morph(c,dots)
 }
 return {play:()=>batch(S.n===4),tools:()=>[btn(S.n===4?'已抽满':'再抽一批',()=>{if(S.n<4)batch()},'pri','batch'),btn('重来',()=>batch(true),'','reset')],
 panel:()=>[p('每个光点记录一次试验得到的 <b>(X, Y)</b>。逐批增加样本，看点云向哪个方向延伸。'),kv([['样本数',N,'hl'],['样本相关系数',()=>fmt(corr,4)],['理论相关系数',()=>D.r]]),S.n>=2?btn(S.hist?'收起柱形':'数格子',()=>{S.hist=!S.hist;shade();save();K.build();if(S.hist)view(4.75,3.16,[0,.48,0],.55,1.17,false);else view(4.43,3.27,O,.33,.78,false);mesh.visible=true;motion(t=>mesh.scale.y=S.hist?t:1-t,()=>mesh.visible=S.hist)},'','hist'):tip('抽到 1 000 个点后，可以统计每个格子的密度。'),fx('柱高 = 格内样本比例 / 格子面积','s'),tip('点越多，云的形状通常越稳定。样本相关系数会波动，不一定每次都更接近理论值。')]}
});
page(2,'密度曲面',{h:1,j:1,m:0},()=>{
 let D=normal(rs[S.j]),P=samples(D,12000),prob,ratio,q;
 grid();const skin=area(D.pdf,.42),hot=area(D.pdf,.93),walls=curtain(C.c3,4);
 hot.uni.k.value=1.4;hot.uni.fl.value=.58;hot.position.y=.008;hot.renderOrder=2;
 const dots=F.points(P.length,i=>point(P[i],1,.23),{size:.032});
 function show(m=S.m,r=rs[S.j]){
 D=normal(r);let a=m-S.h,b=m+S.h;
 prob=D.prob(a,b,a,b);ratio=P.filter(([x,y])=>x>a&&x<b&&y>a&&y<b).length/P.length;q=D.prob(0,9,0,9);
 a=Math.max(-3,a);b=Math.min(3,b);hot.uni.cut.value.set(a,b,-b,-a);
 walls(seq(4,i=>seq(81,j=>{let t=lerp(a,b,j/80),x=[a,b,t,t][i],y=[t,t,a,b][i];return [x,H*D.pdf(x,y),-y]})));
 K.refresh()
 }
 function set(j,m){
 const a=S.m,r=rs[S.j];S.j=j;S.m=m;P=samples(normal(rs[j]),P.length);save();K.build();dots.morph(i=>point(P[i],1,.23));
 motion(t=>{dots.t=t;show(lerp(a,m,t),lerp(r,rs[j],t));redraw(skin,D.pdf);redraw(hot,D.pdf)},()=>dots.bake())
 }
 show();view(4.55,3.13,[0,.32,0],.42,1.03);
 axes([label('l','联合密度',()=>[0,H*D.pdf(0,0),0],C.c1),label('r','区域概率 '+'' ,()=>[Math.min(3,S.m+S.h),H*D.pdf(Math.min(3,S.m+S.h),S.m),-S.m],C.c3)]);
 return {pick:()=>rho(j=>set(j,S.m)),tools:()=>[range('main','半边长 h',.2,3,.01,S.h,x=>{S.h=x;show();save()})],panel:()=>[p('蓝线围出的立体，其体积就是样本落入正方形的概率。'),choose('center',['中心 (0, 0)','中心 (1, 1)'],S.m,m=>set(S.j,m)),kv([['区域概率',()=>fmt(prob,4),'hl'],['样本比例',()=>fmt(ratio,4)],['第一象限概率',()=>fmt(q,4)]]),fx('P = ∬ f(x, y) dx dy'),tip('总概率是 1，单点概率是 0。密度可以大于 1。画面只显示 ±3 内的部分，读数按完整区域算。')]}
});
page(3,'边缘分布',{j:1,wall:0},()=>{
 let D=normal(rs[S.j]),P=samples(D,21800),R=Pr.rng(73),y=P.map(()=>R());
 const proj=i=>{let [x,z]=P[i];if(!inside(P[i]))return null;return S.wall===1?{p:[x,y[i]*H*D.fx(x),-3],c:C.c2,a:.29}:S.wall===2?{p:[-3,y[i]*H*D.fy(z),-z],c:C.c4,a:.29}:point(P[i],1,.47,ramp(.58+x*.11))};
 grid();
 const c=F.points(P.length,proj,{size:.043,k:1.21}),base=F.points(6400,i=>point(P[i],1,.25),{size:.032});
 for(let j=0;j<2;j++){
 let w=F.mesh(new THREE.PlaneGeometry(6,3),F.glass(j?C.c4:C.c2,{op:.1,rim:.1}));w.rotation.y=j?Math.PI/2:0;w.position.set(j?-3:0,1.5,j?0:-3);
 F.path(seq(121,i=>{let x=i/20-3;return j?[-3,H*D.fy(x),-x]:[x,H*D.fx(x),-3]}),j?C.c4:C.c2,{k:1.16,w:2.5})}
 function set(j,wall){S.j=j;S.wall=wall;D=normal(rs[j]);P=samples(D,P.length);save();K.build();base.morph(i=>point(P[i],1,.25));c.morph(proj);motion(t=>base.t=c.t=t,()=>{base.bake();c.bake()},.88)}
 view(4.66,3.25,[0,.89,0],.64,1.08);K.labels([label('r','X 的边缘',()=>[0,H*D.fx(0),-3],C.c2),label('l','Y 的边缘',()=>[-3,H*D.fy(0),0],C.c4)]);
 return {pick:()=>rho(j=>set(j,S.wall)),tools:()=>[choose('wall',['回到云团','压到 X 墙','压到 Y 墙'],S.wall,j=>set(S.j,j))],panel:()=>[p('只看 X，就把所有 Y 的可能性加起来。试试把点云压到两面墙上。'),fx('fₓ(x) = ∫ f(x, y) dy'),kv([['相关系数',()=>D.r],['X 的边缘',()=>'标准正态'],['Y 的边缘',()=>'标准正态']]),tip('换 ρ，底面的云会变，墙上的理论曲线却不动。只知道两个边缘，无法确定联合分布。')]}
});
page(4,'条件分布',{x:1,n:0},()=>{
 const D=normal(.6);grid();area(D.pdf,.32);const cut=curtain(C.c3),mean=()=>D.cmean(S.x);
 F.path([-3,3].map(x=>[x,.045,-D.cmean(x)]),C.c2,{w:2.8,k:1.08,front:1});
 const dot=F.ball(O,.078,C.c2);let t=S.n;
 const height=y=>H*lerp(D.pdf(S.x,y),D.cond(y,S.x),t);
 function show(){cut([seq(81,i=>{let y=i*6/80-3;return [S.x,height(y),-y]})]);dot.position.set(S.x,.05,-mean());K.refresh()}
 show();view(4.52,3.2,[0,.8,0],.79,1.18);
 K.labels([label('l','y = 0.6x',()=>[-2,.05,-D.cmean(-2)],C.c2),label('r',()=>S.n?'条件密度':'原始切面',()=>[S.x,height(mean()),-mean()],C.c3)]);
 return {tools:()=>[range('main','切面 x₀',-2,2,.01,S.x,x=>{S.x=x;show();save()},x=>short(x),C.c3)],panel:()=>[p('已知 X = x₀，切面留下 Y 的相对分布。用原面积去除每个高度。'),btn(S.n?'还原切面':'放大到面积为 1',()=>{let a=t;S.n=1-S.n;save();K.build();motion(u=>{t=lerp(a,S.n,u);show()})},'','norm'),fx('f(y | x₀) = f(x₀, y) / fₓ(x₀)','s'),kv([['原面积 fₓ(x₀)',()=>fmt(D.fx(S.x),4)],['当前面积',()=>fmt(lerp(D.fx(S.x),1,t),4)],['条件均值',()=>short(mean(),3),'hl'],['条件标准差',()=>short(D.csd)]]),tip('ρ = 0.6。沿回归直线移动，条件均值随之改变，条件标准差保持不变。')]}
});
page(5,'相关与独立',{j:0,r:.72,x:0,prod:false},()=>{
 let D;const model=()=>S.j?Pr.DISK(2):normal(S.r);D=model();
 grid();const m=area(D.pdf,.71),cut=curtain(C.c3),product=F.lines([],{w:1.25,k:.98,op:.86,front:1});
 const base=F.points(5300,()=>null,{size:.042,k:1.05});
 function show(){
 D=model();redraw(m,D.pdf);let P=samples(D,5300);base.set(i=>point(P[i],1,.53));
 let d=S.j?D.half(S.x):3;cut([seq(81,i=>{let y=d*(i-40)/40;return [S.x,H*D.pdf(S.x,y*.999999),-y]})]);
 let L=[];for(let j=-3;j<=3;j+=.25)for(let swap of [0,1])L.push({p:seq(61,i=>{let [x,y]=swap?[i/10-3,j]:[j,i/10-3];return [x,H*D.fx(x)*D.fy(y)+.013,-y]}),c:C.c2});
 product.set(L);product.scale.y=1;product.visible=S.prod;K.refresh()
 }
 show();view(4.33,3.21,[0,.56,0],.55,1.07);
 axes([label('r',()=>S.j?'Y 的范围':'固定 X',()=>[S.x,H*D.pdf(S.x,0),0],C.c3)]);
 const slide=key=>x=>{S[key]=x;show();save()};
 return {pick:()=>choose('mode',['二维正态','圆盘均匀'],S.j,j=>{S.j=j;S.x=0;save();D=model();K.build();show();motion(t=>m.scale.y=.6+.4*t)}),
 tools:()=>[S.j?range('main','切面 x₀',-2,2,.01,S.x,slide('x')):range('main','相关系数 ρ',-.95,.95,.01,S.r,slide('r'))],
 panel:()=>[p('若独立，联合密度应等于两边缘密度的乘积。'),btn(S.prod?'隐藏乘积网格':'显示 fₓ · fᵧ',()=>{S.prod=!S.prod;save();K.build();product.visible=true;motion(t=>product.scale.y=S.prod?t:1-t,()=>product.visible=S.prod)},'','prod'),
 !S.j?range('x','比较不同 x₀',-2,2,.01,S.x,slide('x')):null,
 kv([['相关系数',()=>D.r],['是否独立',()=>!S.j&&!S.r?'独立':'不独立','hl'],...(S.j?[['Y 的范围',()=>'±'+short(D.half(S.x))],['f(1.8, 1.8)',()=>D.pdf(1.8,1.8)],['边缘乘积',()=>fmt(D.fx(1.8)*D.fy(1.8),4)]]:[['条件均值',()=>short(D.cmean(S.x))]])]),
 tip(S.j?'圆盘左右对称，相关系数为 0。但越靠近边缘，Y 的范围越窄。角落的联合密度为 0，边缘乘积却大于 0。':'二维正态在 ρ = 0 时独立，在任意 x₀ 处归一化后的切面都一样。换成圆盘试试看。'),p('在相关系数有定义时，独立一定不相关，反过来未必成立。')]}
});
page(6,'三关挑战',{j:0,n:0,guess:0,done:[],pass:false,wrong:''},()=>{
 grid();let P=[];const D=Pr.TRI,R=Pr.rng(100),heights=seq(4000,()=>R()),answer=()=>Pr.GUESS[S.n];
 const stage=F.lines([],{w:2.8,k:1.43}),c=F.points(4000,()=>null,{size:.068,k:1.35});
 const xy=(x,y,h=0)=>[6*x-3,h,3-6*y];
 function draw(anim=false){
 let L=[];P=samples(S.j?D:normal(answer()),4000,70+S.n);
 if(S.j)L.push({p:[[0,0],[1,0],[1,1]].map(([x,y])=>xy(x,y)),c:C.c1,closed:true});
 if(S.pass&&S.j===1)for(let k of [0,1])L.push({p:seq(100,i=>{let v=(i+.01)/99.02;return k?xy(0,v,1.3*D.fy(v)):xy(v,1,1.3*D.fx(v))}),c:k?C.c4:C.c2});
 if(S.pass&&S.j===2)L.push({p:[xy(0,0),xy(1,0),xy(.5,.5)],closed:true,c:C.c2});
 stage.set(L);
 const f=i=>{let [x,y]=P[i];if(!S.j)return point(P[i],1,.85,ramp(.65+.1*x));
 if(S.pass&&S.j===1)return {p:i%2?xy(0,y,heights[i]*1.3*D.fy(y)):xy(x,1,heights[i]*1.3*D.fx(x)),c:i%2?C.c4:C.c2,a:.82};
 let lit=S.pass&&S.j===2;return {p:xy(x,y,.03),c:lit&&x+y<=1?C.c2:C.c1,a:lit&&x+y>1?.14:.76}};
 if(anim)morph(c,f);else c.set(f);
 axes();if(S.j)view(4.56,3.53,[0,.32,0],.34,.86,!anim);else cloudView()
 }
 draw();
 function check(i){
 if(S.pass)return;
 let ok=S.j?i===S.j-1:Math.abs(S.guess-answer())<=.10000001;
 S.pass=ok;S.wrong=ok?'':S.j===1?'越靠右，竖着的那一段越长。':S.j===2?'先求面积，别忘了乘密度 2。':S.guess*answer()<0?'方向反了':Math.abs(S.guess)<Math.abs(answer())?'再斜一些':'再圆一些';
 if(ok&&(S.j||S.n===2))S.done[S.j]=true;save();K.build();if(ok&&S.j)draw(true)
 }
 function next(){if(!S.j&&S.n<2)S.n++;else if(S.j<2)S.j++;else{S.j=0;S.n=0}S.pass=false;S.wrong='';S.guess=0;save();K.build();draw(true)}
 return {tools:()=>S.pass?[btn(S.j===2?'再来一轮':'继续',next,'pri','next')]:S.j?[choose('ans',S.j===1?['2x','2(1−x)','1','x']:['1/4','1/2','1/3','2/3'],-1,check)]:[range('main','猜 ρ',-.95,.95,.01,S.guess,x=>{S.guess=x;save()}),btn('提交',check,'pri','check')],
 panel:()=>[sec(['第一关 · 看云猜 ρ','第二关 · 三角形区域','第三关 · 算概率'][S.j]),p(['第 '+(S.n+1)+' / 3 团，共 4 000 点。误差不超过 0.1 即通过。','在 0 < y < x < 1 上均匀抽样，密度为 2。X 的边缘密度是哪一条？','在同一三角形中，求 P(X + Y ≤ 1)。'][S.j]),S.pass?tip(['正确，ρ = '+answer(),'fₓ(x) = 2x，fᵧ(y) = 2(1−y)。两面墙分别保留一个坐标。','顶点为 (0,0)、(1,0)、(½,½)，面积 1/4。乘以密度 2，概率为 1/2。'][S.j],'ok'):S.wrong?tip(S.wrong,'no'):null,kv([['已过关',()=>S.done.filter(Boolean).length+' / 3']])]}
});
const quiz=[["联合密度曲面下，某区域上方的体积表示什么？",["(X, Y) 落在这个区域的概率","密度的最大值","相关系数","X 的平均值"],0,"概率是体积，不是高度。",2],["已知 X 和 Y 各自的边缘分布，能确定联合分布吗？",["一定能","一般不能，除非知道它们独立等额外条件","只有正态才能","只有离散才能"],1,"ρ 不同的三团云，边缘可以完全一样。",3],["求 X 的边缘密度，要怎么做？",["对 x 积分","对 y 积分","对 x 求导","令 y = 0"],1,"把 y 的所有可能加起来，就是沿 y 方向压扁。",3],["条件密度 f(y|x₀) 为什么要除以 f_X(x₀)？",["让切面的面积变成 1","让最高点变成 1","去掉单位","让它对称"],0,"切面本身的面积是 f_X(x₀)，除掉它才是一个合格的密度。",4],["(X, Y) 在圆盘上均匀分布，下面哪个对？",["不相关，也独立","相关，不独立","不相关，但不独立","相关，但独立"],2,"左右对称所以不相关；但知道 X 就限制了 Y 的范围，所以不独立。",5],["二维标准正态，ρ = 0.6，已知 X = 1，Y 的条件均值是？",["0","0.6","1","0.8"],1,"条件均值 = ρx₀ = 0.6；0.8 是条件标准差。",4]].map(([q,o,a,e,i])=>({q,o,a,e,go:"s"+i}));
K.start({key:"codex.joint.v1",pages,quiz,about:"<p>概率论　/　从随机样本到联合密度。拖动舞台可旋转，滚轮或双指缩放。左右方向键翻页，H 切换纯画面。进度保存在本机。</p><p>高度经过放大，密度每单位对应 7 个场景单位。横纵范围各为 −3 到 3，概率和统计量按全部样本计算。三角形挑战单独放大坐标。独立推出不相关时，假定方差有限且非零。</p>",credit:""});
})();
