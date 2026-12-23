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
 panel:()=>[h2('0'+n,t),...ui.panel().flat(Infinity)],tools:()=>ui.tools?.()||[],pick:()=>ui.pick?.(),
 frame:dt=>ui.frame?.(dt),down:e=>ui.down?.(e),move:e=>ui.move?.(e),up:e=>ui.up?.(e),tap:e=>ui.tap?.(e),play:()=>ui.play?.(),leave:()=>ui.leave?.()};
}
const {COIL,MAG,GEN,PHI,RAIL,TUBE,LENZ}=Em;
const cu=M.copper(),steel=M.steel(),wood=M.wood(),black=M.ink(C.dim),red=M.glaze(C.c1),blue=M.glaze(C.c2);
const place=(o,a)=>{o.position.set(...a);return o},box=(g,whd,a,m)=>place(M.mesh(new THREE.BoxGeometry(...whd),m,g),a);
const cyl=(g,r,h,a,m)=>place(M.mesh(new THREE.CylinderGeometry(r,r,h,48),m,g),a);
const rod=(g,a,b,r=.045,m=cu)=>M.mesh(M.rod(a,b,r),m,g);
const ring=(g,r,d,pos,m=cu)=>{let o=place(M.mesh(new THREE.TorusGeometry(r,d,10,72),m,g),pos);o.rotation.y=TAU/4;return o};
const board=(x,z,w,d,y=-1.6)=>{box(K.root,[w,.22,d],[x,y+.11,z],wood);box(K.root,[w-.16,.065,d-.12],[x,y-.02,z],black);K.floor.position.y=y-.074};
function coil(x){
 let g=group();g.position.x=x;board(x,0,1.74,2.52);
 for(let i of [-1,1])rod(g,[0,-1.39,i*.68],[0,-.74,i*.68],.087,steel);
 M.mesh(M.tube(seq(481,i=>[(i-240)/520,Math.cos(i*TAU/32),Math.sin(i*TAU/32)]),.03),cu,g);
 for(let x of [-.51,.51])ring(g,1,.049,[x,0,0],steel);
 return g
}
const traces={};
// 利用轴对称性，仅对每个种子半径积分一次，沿周向复制场线。
function field(g,loop=false){
 let key=loop?'loop':'mag';
 if(!traces[key]){
 const B=v=>{if(!loop)return V(Em.magB3(v.toArray().map(x=>x/50)));
 let r=Math.hypot(v.y,v.z),[a,b]=Em.loopB(COIL.rc,r/50,v.x/50);return new V3(b,a*v.y/(r||1),a*v.z/(r||1))};
 const L=[];
 for(let r of loop?[.48,.72,.87]:[.425,.466,.493]){
 const path=F.trace(B,[loop?0:1.26,r,0],{both:loop?1:0,h:.068,n:230,stop:v=>v.length()>4.2||(loop?Math.abs(v.x)<.04&&v.y>1:v.x<-1.23&&v.y<.51)});
 for(let j=0;j<10;j++){
 let t=TAU*j/10;const p=path.map(v=>[v.x,v.y*Math.cos(t),v.y*Math.sin(t)]).filter(a=>a[1]>-1.35);
 if(p.length>2&&p.length===path.length)L.push({p,c:loop?C.c3:u=>'#'+new THREE.Color(C.c1).lerp(new THREE.Color(C.c2),u).getHexString()})
 }}
 traces[key]=L
 }
 return F.lines(traces[key],{par:g,w:loop?2.1:1.45,k:loop?1.58:1.07,op:loop?.94:.64,persp:1,deco:1})
}
function magnet(){
 const g=group();g.name='magnet';
 for(let s of [-1,1]){let half=cyl(g,MAG.R*50,MAG.L*25,[s*MAG.L*12.5,0,0],s>0?red:blue);half.rotation.z=TAU/4}
 ring(g,.49,.024,O,steel);field(g);return g
}
function scope(get,max,cur,legend){
 return barPlot(156,(g,w,h)=>{
 for(let j=0;j<2;j++){
 let c=j?C.c3:C.c1,Y=v=>43+74*j-v/max[j]*27,X=t=>9+(w-18)*t;
 stroke(g,[[9,Y(0)],[w-9,Y(0)]],C.line,1);g.fillStyle=c;g.fillText(legend[j],9,10+74*j);
 stroke(g,seq(129,i=>[X(i/128),Y(get(i/128)[j])]),c,2);spot(g,X(cur()),Y(get(cur())[j]),c)
 }})
}
function projected(e,x1,x2){
 let a=K.project(new V3(x1,0,0)),b=K.project(new V3(x2,0,0)),r=K.$('#gl').getBoundingClientRect();
 return ((e.clientX-r.left-a.x)*(b.x-a.x)+(e.clientY-r.top-a.y)*(b.y-a.y))/((b.x-a.x)**2+(b.y-a.y)**2)
}
function rect(g,w,h,d=.052){
 for(let j of [-1,1]){rod(g,[0,-h,w*j],[0,h,w*j],d);rod(g,[0,h*j,-w],[0,h*j,w],d)}
}
function stand(x,z,h=1.85){cyl(K.root,.39,.12,[x,-h+.06,z],black);rod(K.root,[x,-h,z],[x,0,z],.067,steel)}
function uniform(length,r,rows){
 const hot=F.lines([],{w:1.55,k:1.04,op:.69}),cold=F.lines([],{w:1,k:.68,op:.38});
 let list=seq(rows*rows,i=>[(i%rows-(rows-1)/2)*2*r/rows,(Math.floor(i/rows)-(rows-1)/2)*2*r/rows]);
 return (h,w)=>{let a=[],b=[];for(let [y,z] of list){
 let active=Math.abs(y)<h&&Math.abs(z)<w,L=active?a:b;
 for(let path of [[[-length,y,z],[length,y,z]],[[length-.18,y+.076,z],[length,y,z],[length-.18,y-.076,z]]])L.push({p:path,c:active?C.c1:C.mid})
 }hot.set(a);cold.set(b)}
}
function lamp(par,x,y,z){
 let g=group(par);g.position.set(x,y,z);cyl(g,.41,.29,[0,.15,0],black);
 for(let i=0;i<4;i++)cyl(g,.245,.07,[0,.31+i*.085,0],steel);
 place(F.mesh(new THREE.SphereGeometry(.47,40,24),F.glass(C.c3,{op:.2}),g),[0,1,0]);
 for(let j of [-1,1])rod(g,[.12*j,.5,0],[.12*j,1.08,0],.016,steel);
 rod(g,[-.12,1.08,0],[.12,1.08,0],.02,cu);
 let light=F.ball([0,1.02,0],.33,C.c3,g,1.78);
 return p=>{light.visible=p>.00001;light.scale.setScalar(Math.min(1.25,Math.sqrt(p)))}
}

page(1,'磁铁穿线圈',{x:-.04,v:1,pole:1},()=>{
 const mag=magnet(),g=group();coil(.6);g.position.set(3.18,-.49,-1.3);
 board(3.18,-1.3,1.71,1.13);box(g,[1.57,1.37,.72],O,black);box(g,[1.43,1.15,.1],[0,0,.365],M.porcelain(C.mid));
 const needle=group(g);needle.position.set(0,-.36,.46);rod(needle,O,[0,.76,0],.019,red);
 place(F.ball(O,.065,C.c3,g),[0,-.36,.47]);
 F.lines(seq(21,i=>{let t=(i-10)*.082;return {p:[.73,.83].map(r=>[Math.sin(t)*r,Math.cos(t)*r-.36,.43]),c:i===10?C.c1:C.dim}}),{par:g,w:2,k:.79});
 let v=0,drag,ctl;
 const emf=()=>Em.emf(S.x,v,S.pole),ref=()=>Em.emf(S.x,S.v,S.pole);
 function show(){mag.position.x=.6+50*S.x;mag.rotation.y=S.pole>0?0:Math.PI;needle.rotation.z=-clamp(emf()/COIL.Rk/.1,-1,1)*.86;ctl?.set(S.x*1000);K.refresh();K.touch()}
 show();view(4.96,2.85,O,.43,1.21);
 K.labels([label('l',()=>S.pole>0?'N 极':'S 极',()=>[mag.position.x+.72,.45,.16],C.txt),label('r','300 匝铜线圈',()=>[.65,1,0]),label('r','电流计',()=>[3.2,-.46,-.9],C.c3,1)]);
 const play=()=>{K.stop();v=S.v;K.tween(.9,t=>{S.x=lerp(-.06,.06,t);show()},()=>{v=0;show();save()},t=>t)};
 const snap=x=>{K.stop();v=0;S.x=x/1000;show();save()};
 return {play,down(e){if(!K.pick(e,mag.children.filter(o=>o.geometry?.type==='CylinderGeometry')).length)return false;K.stop();drag={d:projected(e,-2.4,3.6)-S.x/.12,time:e.timeStamp};return true},
 move(e){const x=clamp((projected(e,-2.4,3.6)-drag.d)*.12,-.06,.06);v=lerp(v,(x-S.x)*1000/Math.max(3,e.timeStamp-drag.time),.68);S.x=x;drag.time=e.timeStamp;show()},
 frame(){if(drag&&v&&performance.now()-drag.time>95){v=0;show()}},up(){drag=null;v=0;save();show()},
 tools:()=>[btn('匀速穿过一次',play,'pri','run')],
 panel:()=>[p('沿轴线拖动磁铁。停在中心，磁通最大，指针却回到零。'),choose('speed',['0.5 m/s','1 m/s','2 m/s'],[.5,1,2].indexOf(S.v),i=>{S.v=[.5,1,2][i];save();K.build()}),btn('磁铁调头',()=>{let a=mag.rotation.y;S.pole*=-1;save();motion(t=>{mag.rotation.y=lerp(a,S.pole>0?0:Math.PI,t);K.touch()},show)},'','flip'),
 ctl=range('pos','位置 / mm',-60,60,1,S.x*1000,snap),
 scope(t=>{let x=.12*t-.06;return [Em.flux(x,S.pole),Em.emf(x,S.v,S.pole)]},[Em.flux(0),Math.abs(Em.emf(.025,S.v))],()=>S.x/.12+.5,['Φ　每匝磁通','ε　选定速度下的电动势']),
 kv([['每匝 Φ',()=>Em.flux(S.x,S.pole).toExponential(3)+' Wb'],['匀速 ε',()=>fmt(ref())+' V'],['实时 ε',()=>fmt(emf())+' V','hl'],['实时电流',()=>fmt(emf()/COIL.Rk*1000,1)+' mA'],['匀速峰值电流',()=>fmt(Math.abs(Em.emf(.0252,S.v)/COIL.Rk*1000),1)+' mA']]),fx('ε = −N dΦ/dt'),tip('总电阻 60 Ω。自动演示慢放 '+short(.9*S.v/.12)+' 倍。磁铁半径 10 mm、长 50 mm、剩磁 1.2 T，线圈半径 20 mm。')]}
});
page(2,'磁通量',{a:42,B:PHI.B,s:PHI.S},()=>{
 const g=group();rect(g,1.52,1.52,.068);const skin=F.mesh(new THREE.PlaneGeometry(3.04,3.04),F.glass(C.c3,{op:.14}),g);skin.rotation.y=TAU/4;
 const normal=F.arrow(O,[2.42,0,0],C.c3,{r:.055,par:g,k:1.7}),field=uniform(3.83,1.87,8);
 board(0,0,2.54,2.4,-2.74);rod(K.root,[0,-2.55,0],O,.052,steel);cyl(K.root,.39,.16,[0,-2.45,0],black);
 const phi=()=>PHI.phi(S.B,S.s,S.a),ratio=()=>Math.abs(phi()/PHI.phi(S.B,S.s,0));
 function show(){g.rotation.y=-S.a*TAU/360;let s=Math.sqrt(S.s/PHI.S);g.scale.setScalar(s);field(1.52*s,1.52*s*ratio());K.refresh();K.touch();save()}
 const adjust=k=>x=>{S[k]=x;show()};show();view(5,3.49,[0,-.26,0],.54,1.24);
 K.labels([label('l','匀强磁场',()=>[-3.7,1,0],C.c1),label('r','线圈法线',()=>g.localToWorld(new V3(2.42,0,0)),C.c3)]);
 return {tools:()=>[range('main','夹角 θ',0,180,1,S.a,adjust('a'),x=>x+'°')],panel:()=>[p('θ 是磁场与线圈法线的夹角。亮线穿过线圈，暗线从旁边经过。'),fx('Φ = BS cos θ'),range('B','磁感应强度 B',.1,1,.01,S.B,adjust('B'),x=>short(x)+' T'),range('area','面积 S',.01,.04,.001,S.s,adjust('s'),x=>fmt(x,3)+' m²'),kv([['磁通量',()=>fmt(phi(),4)+' Wb','hl'],['穿过比例（连续值）',()=>pct(ratio())]]),tip('改变磁场、面积、角度中的任何一个都能改变磁通。超过 90° 时，磁通变为负值。')]}
});
page(3,'楞次定律',{j:0,done:[]},()=>{
 const mag=magnet(),at=1.46;coil(at);
 const glow=group(),ind=group(glow);ind.position.x=at;field(ind,true);
 const flow=seq(4,i=>F.arrow(O,[0,1,0],C.c3,{r:.048,par:glow,k:1.65}));
 const force=F.arrow(O,[1,0,0],C.c3,{r:.06,par:glow,k:1.45}),q=()=>LENZ[S.j],ok=()=>S.done[S.j];
 const dir=F.arrow(O,[1,0,0],C.c1,{r:.035,k:1.1});let wrong=false;
 function show(t){
 let {pole,mv,want}=q(),s=want==='N'?-1:1;
 let x=mag.position.x=-1.68+mv*(t-.5)*1.38;mag.rotation.y=pole===1?0:Math.PI;
 glow.visible=!!ok();ind.rotation.y=s>0?0:Math.PI;dir.to([x-.62*mv,1.18,0],[x+.62*mv,1.18,0]);
 force.to([x,.74,.48],[x-1.48*mv,.74,.48]);
 flow.forEach((a,i)=>{const P=u=>[at-.59,1.06*Math.cos(u),1.06*Math.sin(u)];let u=i*TAU/4+s*t*2;a.to(P(u),P(u+.48*s))});
 K.touch()
 }
 function mark(){K.labels([label('l',()=>q().pole===1?'N 极':'S 极',()=>[mag.position.x+.81,.28,.4],q().pole===1?C.c1:C.c2),label('r',()=>ok()?'感应 '+q().want+' 极':'靠磁铁的一面',()=>[at-.57,.83,.51],C.c3),...(ok()?[label('l','磁铁受力',()=>[mag.position.x-q().mv*1.42,.74,.48],C.c3,1)]:[])])}
 function choosePole(v){if(v!==q().want){wrong=true;K.build();return}
 S.done[S.j]=true;wrong=false;save();mark();K.build();motion(show,null,1)}
 function next(){K.stop();S.j=(S.j+1)%4;if(!S.j)S.done=[];wrong=false;save();mark();show(0);K.build()}
 show(ok()?1:0);mark();view(4.52,2.51,[-.26,.03,0],.36,1.21);
 return {tools:()=>ok()?[btn('重播',()=>motion(show,null,1),'','repeat'),btn(S.j===3?'再做一轮':'下一题',next,'pri','next')]:[btn('N 极',()=>choosePole('N'),'','N'),btn('S 极',()=>choosePole('S'),'','S')],
 panel:()=>[sec('第 '+(S.j+1)+' / 4 题'),p('<b>'+(q().pole===1?'N':'S')+' 极'+(q().mv===1?'靠近':'离开')+'</b>。线圈靠磁铁的一面变成什么极？'),ok()?[tip('答对了，来拒去留。','ok'),p('① 原磁场向'+(q().pole===1?'右':'左')+'。<br>② 磁通量的大小在'+(q().mv===1?'增大':'减小')+'。<br>③ 感应磁场与原场'+(q().mv===1?'反向':'同向')+'，右手定则给出电流方向。'),kv([['从磁铁侧看',()=>q().cur,'hl'],['磁铁受力',()=>q().mv===1?'推开 · 向左':'拉住 · 向右']])]:tip(wrong?'感应电流要阻碍变化。靠近时相斥，离开时相吸。':'先判断磁通量的变化，再判断感应场。',wrong?'no':''),tip('若感应电流反而帮磁铁加速，能量就会凭空产生。'),kv([['答对',()=>S.done.length+' / 4']])]}
});
page(4,'导轨',{B:RAIL.B,v:2},()=>{
 const g=group();board(0,0,7.5,4.38,-1.1);
 for(let s of [-1,1]){
 rod(g,[-3.08,0,s*1.5],[3.27,0,s*1.5],.103);
 for(let x of [-2.79,2.98]){cyl(g,.16,.84,[x,-.48,1.5*s],steel);cyl(g,.25,.09,[x,-.825,1.5*s],black)}
 rod(g,[-3.08,0,s*1.5],[-3.08,0,s*.22],.067)
 }
 const bulb=lamp(g,-3.08,-.2,0),wire=group();wire.name='rod';
 const slide=rod(wire,[0,.18,-1.86],[0,.18,1.86],.121);
 for(let s of [-1,1])box(wire,[.39,.21,.28],[0,.18,s*1.54],steel);
 const lines=[];for(let x=-2;x<=3;x+=.68)for(let z=-1;z<1.2;z+=.68)lines.push({p:[[x,-.8,z],[x,1.28,z]],c:C.c2},{p:[[x-.07,1.12,z],[x,1.28,z],[x+.07,1.12,z]],c:C.c2});
 F.lines(lines,{k:.83,w:1.35,op:.68});
 const arrows=[C.c1,C.c4,C.c3].map((c,i)=>F.arrow(O,[1,0,0],c,{k:i===2?1.64:1.12,r:.047,par:wire}));
 let data,ctl,drag;
 function show(x=S.v/1.4-.7){
 wire.position.x=x;data=RAIL.run(S.B,RAIL.L,RAIL.R,S.v);bulb(data.P);
 arrows.forEach((a,i)=>{a.visible=S.v!==0;if(i===2)a.to([0,.41,-.97],[0,.41,.97]);else a.to([0,.57,0],[(i?1:-1)*(.59+1.65*data.F),.57,0])});K.touch();K.refresh()
 }
 show();view(4.94,3.1,[0,-.22,0],.43,.92);
 const anchor=(i)=>[wire.position.x+i*(.59+1.65*data.F),.57,0];
 K.labels([label('l','安培力',()=>anchor(-1),C.c1),label('r','拉力',()=>anchor(1),C.c4),label('r','电流',()=>[wire.position.x,.41,.97],C.c3,1),label('l','灯泡',()=>[-3.08,.86,0],C.c3,1)]);
 const set=v=>{S.v=v;show();save()};
 return {down(e){if(!K.pick(e,[slide]).length){
 const r=K.$('#gl').getBoundingClientRect();
 const near=seq(33,i=>K.project(new V3(wire.position.x,.18,3.72*(i/32-.5)))).some(p=>Math.hypot(e.clientX-r.left-p.x,e.clientY-r.top-p.y)<(e.pointerType==='touch'?22:9));
 if(!near)return false;
 }drag=wire.position.x-5*projected(e,-2.5,2.5);return true},
 move(e){S.v=clamp(5*projected(e,-2.5,2.5)+drag+.7,0,4/1.4)*1.4;ctl.set(S.v);show();save()},
 tools:()=>[ctl=range('main','速度 v',0,4,.01,S.v,set,v=>short(v)+' m/s')],
 panel:()=>[p('磁场竖直向上。向右推铜杆，比较拉力做功的功率和灯泡的功率。杆的位置代表所选速度。'),fx('ε = BLv'),range('B','磁感应强度',.2,1.2,.01,S.B,x=>{S.B=x;show();save()},x=>short(x)+' T'),kv([['电动势',()=>fmt(data.e)+' V'],['电流',()=>fmt(data.i)+' A'],['安培力',()=>fmt(data.F,3)+' N'],['电功率',()=>fmt(data.P,3)+' W','hl'],['拉力功率',()=>fmt(data.Pin,3)+' W']]),tip('L = 0.25 m，R = 0.5 Ω。忽略摩擦及导轨电阻。匀速时两力平衡，速度加倍，力加倍，功率变为四倍。')]}
});
page(5,'发电机',{n:5,a:39},()=>{
 const g=group(),rotor=group(g);rotor.name='rotor';board(0,.52,7.6,5.16,-2.02);
 for(let s of [-1,1]){
 box(g,[1.05,2.45,2.48],[s*2.58,.05,0],s<0?red:blue);box(g,[1.17,.62,2.62],[s*2.58,-1.49,0],steel);
 }
 const L=[];for(let y of [-.75,0,.75])for(let z of [-.8,0,.8])L.push({p:[[-2.04,y,z],[2.04,y,z]],c:C.c1},{p:[[1.76,y+.08,z],[1.96,y,z],[1.76,y-.08,z]],c:C.c1});
 F.lines(L,{w:1.8,k:1.09,op:.83});
 for(let i=-2;i<=2;i++){let r=group(rotor);r.position.x=i*.071;rect(r,1.22,1.42,.035)}
 rod(rotor,[0,0,-1.8],[0,0,2.85],.084,steel);
 for(let z of [-1.64,2.69]){rod(g,[0,-1.81,z],[0,0,z],.11,steel);cyl(g,.26,.12,[0,-1.75,z],black)}
 const bulb=lamp(g,2.37,-1.78,2.13);
 for(let i of [0,1]){
 let z=1.61+i*.56;let r=cyl(rotor,.26,.19,[0,0,z],cu);r.rotation.x=TAU/4;
 box(g,[.22,.39,.16],[0,-.4,z],black);
 rod(rotor,[0,(i?1:-1)*1.42,1.22],[0,(i?1:-1)*.2,z],.028);
 M.mesh(M.tube([[0,-.46,z],[.15,-1.57,z],[1.26,-1.63,z],[2.37,-1.58,1.93+.4*i]],.036),i?blue:red,g)
 }
 let running=false,drag,ctl,q;
 function show(){q=GEN.at(S.n,S.a/360/S.n);rotor.rotation.z=S.a*TAU/360;bulb((q.e/GEN.at(10,0).em)**2*2.5);ctl?.set(S.a);K.refresh();K.touch()}
 function set(a){S.a=clamp(a,0,360);show();save()}
 const play=()=>{running=!running;save();K.build();K.wake()};
 show();view(4.94,3.4,[0,-.22,.46],.53,1.14);
 K.labels([label('l','N 极',()=>[-2.58,1.26,0],C.c1),label('r','S 极',()=>[2.58,1.26,0],C.c2),label('l','滑环与电刷',()=>[0,-.18,2.16],C.c3,1)]);
 const halt=()=>{if(running){running=false;K.$('[data-k=run]').textContent='慢放'}};
 return {play,frame(dt){if(running){S.a=(S.a+360*dt*S.n/20)%360;show()}},
 down(e){
 // 细铜线在手机上只有几个像素。按屏幕距离扩展拾取区，保持线圈的实际几何不变。
 const r=K.$('#gl').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const near=(a,b)=>{const u=K.project(rotor.localToWorld(V(a))),v=K.project(rotor.localToWorld(V(b)));
 const dx=v.x-u.x,dy=v.y-u.y,t=clamp(((x-u.x)*dx+(y-u.y)*dy)/(dx*dx+dy*dy+1e-6),0,1);
 return Math.hypot(x-u.x-t*dx,y-u.y-t*dy)<(e.pointerType==='touch'?23:10)};
 if(![-1,1].some(s=>near([0,1.42*s,-1.22],[0,1.42*s,1.22])||near([0,-1.42,s*1.22],[0,1.42,s*1.22])))return false;halt();drag=S.a+e.clientY*1.8;return true},
 move(e){set((drag-e.clientY*1.8+1080)%360)},
 tools:()=>[range('main','转速',1,10,1,S.n,x=>{S.n=x;show();save()},x=>x+' 转/秒'),btn(running?'暂停':'慢放',play,'pri','run')],
 panel:()=>[p('向上或向下拖线圈。播放速度为实际的 1/20，读数按真实转速计算。'),ctl=range('theta','转角',0,360,1,S.a,a=>{halt();set(a)},a=>a+'°'),scope(t=>{let u=GEN.at(S.n,t/S.n);return [u.phi,u.e]},[GEN.at(1,0).phi,q.em],()=>S.a/360,['Φ = BS cos ωt','ε = NBSω sin ωt']),kv([['磁通量',()=>fmt(q.phi,5)+' Wb'],['电动势',()=>fmt(q.e)+' V'],['峰值',()=>fmt(q.em)+' V','hl'],['有效值',()=>fmt(q.erms)+' V'],['频率',()=>q.f+' Hz']]),tip('100 匝，0.3 T，0.015 m²。两条曲线错开四分之一周期。转速加倍，峰值和频率都加倍。')]}
});
page(6,'铜管落磁铁',{guess:-1,rate:4,done:0,ended:false},()=>{
 const names=Object.keys(TUBE.mats),sig=Object.values(TUBE.mats),times=sig.map(TUBE.time),end=Math.max(...times);
 const tests=[['铜管锯开竖直通缝，磁铁会？',['快很多','一样慢','停在半空'],'缝切断绕管一圈的电流，只剩小范围涡流，阻力大减。'],['稳定下落时，重力做的功变成了？',['管壁的热','磁铁的动能','消失了'],'速度不变，动能不增加，重力功变成涡流的热。'],['铜管能让磁铁完全停住吗？',['不能','管子够厚就能','磁铁够强就能'],'停住就没有磁通变化，电流和阻力消失，磁铁又会下落。不讨论超导管。']];
 board(0,0,7.8,2.16,-3.08);
 const tubes=names.map((name,j)=>{
 const x=(j-1)*2.69,g=group();g.position.x=x;
 const geo=M.revolve([[.53,-2.8],[.665,-2.8],[.665,2.8],[.53,2.8]],{axis:'y',ang:Math.PI,from:0,seg:64});
 for(let obj of [geo.wall,geo.caps])M.mesh(obj,[M.porcelain(C.mid),steel,cu][j],g);
 cyl(g,.8,.11,[0,-2.79,0],black);
 const m=group(g);for(let s of [-1,1])cyl(m,.37,.37,[0,.185*s,0],s===1?red:blue);
 let eddies=[];if(j)for(let s of [-1,1]){
 let h=group(m);h.position.y=s*.62;
 const pts=seq(48,k=>[.66*Math.cos(k*TAU/48),0,-.66*Math.sin(k*TAU/48)*s]);
 F.path(pts,C.c3,{closed:true,par:h,w:3,k:1.5});F.arrow(pts[9],pts[14],C.c3,{par:h,r:.045,k:1.55});eddies.push(h)}
 return {m,eddies}
 });
 let time=S.ended?end:0,start=null,wrong=false;
 function show(){tubes.forEach(({m,eddies},i)=>{
 let q=TUBE.fall(sig[i],Math.min(times[i],time));m.position.y=2.36-4.68*q.x/TUBE.len;
 eddies.forEach(h=>h.visible=time>0&&time<times[i]&&Math.abs(m.position.y+h.position.y)<2.8)
 });K.touch();K.refresh()}
 show();view(4.91,3.83,[0,-.1,0],.31,1.28);
 K.labels(names.map((s,i)=>label(i?'r':'l',()=>s+(time>=times[i]?' · '+fmt(times[i],i?1:2)+' s':''),()=>[(i-1)*2.69,i===1?2.62:1.68,0],i===2?C.c3:C.txt)));
 function play(){if(S.guess===-1)return K.toast('请先在面板猜哪颗最先落地');
 S.ended=false;start=performance.now();time=0;save();show();K.build()}
 function answer(i){wrong=i!==0;if(!wrong){S.done++;save()}K.build()}
 return {play,frame(){if(start!==null){time=Math.min(end,(performance.now()-start)*S.rate/1000);if(time>=end){S.ended=true;start=null;save();K.build()}show()}},
 tools:()=>[btn(start!==null?'重新放手':'同时放手',play,'pri','drop'),live(()=>fmt(time)+' s　×'+S.rate,'fx s')],
 panel:()=>[p('同样的磁铁，哪颗最先落地？先猜，再同时放手。'),choose('guess',names,S.guess,i=>{S.guess=i;save()}),choose('rate',['1 倍速','4 倍速'],+(S.rate===4),i=>{S.rate=i?4:1;if(start!==null)start=performance.now()-time*1000/S.rate;save()}),
 kv(names.map((n,i)=>[n,()=>time>=times[i]?fmt(times[i],i?1:2)+' s · '+(i?fmt(TUBE.fall(sig[i],times[i]).v,3)+' m/s':'持续加速'):fmt(TUBE.fall(sig[i],time).x)+' m'])),
 S.ended?[tip((S.guess===0?'猜对了。':'塑料管最快。')+'铝和铜管内的涡流阻碍下落。金色环代表方向相反的涡流。'),sec('判断 · '+S.done+' / 3'),S.done?tip(tests[S.done-1][2],'ok'):null,S.done<3?[p(tests[S.done][0]),...tests[S.done][1].map((s,i)=>btn(s,()=>answer(i),'','judge-'+i)),wrong?tip('再想想管壁里的电流与能量。','no'):null]:btn('重做判断',()=>{S.done=0;save();K.build()},'','retry')]:null,
 p('管长 1 m，平均半径 9 mm，壁厚 2 mm。磁铁半径 6 mm、高 12 mm、质量 '+fmt(TUBE.M*1000)+' g、剩磁 1.2 T。铝和铜的电导率分别为 3.5×10⁷ 和 5.8×10⁷ S/m。')]}
});
const quiz=[["磁铁静止放在线圈正中间，电流计怎么样？",["不偏转","偏转最大","来回摆","偏转一半"],0,"磁通虽然最大，但没有变化。",1],["线圈平面与磁场平行时，磁通量是？",["最大","0","BS","BS/2"],1,"这时法线与磁场垂直，θ = 90°，cosθ = 0。",2],["磁铁的 S 极正在靠近线圈，线圈靠磁铁的一面是？",["S 极","N 极","没有磁性","不断变化"],0,"来拒，同名磁极相斥，所以也是 S 极。",3],["导轨上的杆速度加倍，灯泡功率变成几倍？",["2","4","1/2","不变"],1,"ε 和 I 都加倍，P = εI 变成 4 倍。",4],["发电机线圈转到磁通量为 0 的位置时，电动势？",["最大","为 0","一半","不确定"],0,"此时磁通变化最快。",5],["磁铁在铜管里匀速下落时，它受到的阻力？",["等于重力","大于重力","小于重力","是 0"],0,"匀速说明合力为 0。",6]].map(([q,o,a,e,i])=>({q,o,a,e,go:"s"+i}));
K.start({key:"codex.induction.v1",pages,quiz,about:"<p>大学物理　/　磁通变化与能量转换。拖动舞台可旋转，滚轮或双指缩放。左右方向键翻页，H 切换纯画面。进度保存在本机。</p><p>器材按教学需要放大，并非真实大小。第 1、3 页每米对应 50 个场景单位，绕线匝数简化。第 6 页管径另行放大。把磁铁当作磁偶极子、管子当作无限长薄壁管来算，真实实验会有出入。阻力 F = 45μ₀²m²σwv/(1024a⁴)。</p>",credit:""});
})();
