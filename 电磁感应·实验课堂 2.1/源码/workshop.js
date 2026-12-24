let workTick=null;
function circuit(parts,links,E){
let n=parts.length*2,roots=seq(n,i=>i),id=x=>roots[x]===x?x:id(roots[x]);for(let [a,b] of links)roots[id(a)]=id(b);
let nodes=[...new Set(roots.map((_,i)=>id(i)))],num=j=>nodes.indexOf(id(j)),N=nodes.length;
let A=seq(N,i=>seq(N+1,j=>i===j?1e-10:0));
parts.forEach(({type,R},i)=>{let a=num(2*i),b=num(2*i+1),G=1/R,U=type==='G'?E:0;
A[a][a]+=G;A[b][b]+=G;A[a][b]-=G;A[b][a]-=G;A[a][N]+=U*G;A[b][N]-=U*G});
for(let i=0;i<N;i++){let d=A[i][i];if(!d)continue;for(let k=i;k<=N;k++)A[i][k]/=d;for(let j=0;j<N;j++){if(i===j)continue;let s=A[j][i];for(let k=i;k<=N;k++)A[j][k]-=s*A[i][k]}}
return parts.map(({type,R},i)=>{let a=num(2*i),b=num(2*i+1),V=A[a][N]-A[b][N];return {V,I:(V-(type==='G'?E:0))/R,short:a===b}})}
function workshop(){
let base=group(),wireG=group(base),oldFloor=K.floor.position.y,showing=K.labelsOn;stageG.removeFromParent();K.labelsOn=false;K.floor.position.y=-.33;document.body.classList.add('making');
let list=[],links=[],wires=[],sel=null,chosen=1,turn=.18,freq=1,B=.2,last=0,running=false,points=[],pos=[],R=15,svg,notes,dragItem=null;
const titles={G:'发电机',A:'电流表',V:'电压表',R:'电阻',K:'开关'},res={A:.1,V:1e6,G:1,K:.01,R:15},runningBtn=btn('▶ 转动',()=>{last=performance.now();running=!running;runningBtn.textContent=running?'Ⅱ 暂停':'▶ 转动';K.wake()},'pri','motor');
const pop=fullPane('自由搭建',()=>{workTick=null;document.body.classList.remove('making');K.floor.position.y=oldFloor;K.disposeAll(base);base.removeFromParent();root.add(stageG);K.labelsOn=showing;cam(focus,true)},[runningBtn,act('示例电路',demo,'example'),act('撤回导线',()=>{links.pop();rewire()},'undoCable'),act('断开全部',()=>{links=[];rewire()},'unplug')]);
pop.classList.add('shop');let arena=el('div',{class:'arena'}),box=el('aside',{class:'workTools'}),rack=tools(...Object.keys(titles).map(k=>act('＋ '+titles[k],()=>add(k),'add'+k))),msg=el('p'),meters=el('div',{class:'meterValues'}),detail=el('div'),status=el('div',{class:'wireNote'}),pins=el('div',{class:'pins'});arena.append(pins,status);pop.append(arena,box);
let dial=slider({id:'rot',label:'转角',value:turn,min:0,max:1,step:.001,fmt:x=>f(x*360,0)+'°',on:x=>{turn=x;running=false;runningBtn.textContent='▶ 转动';measure()}});
box.append(sec('器材架'),rack,p('拖名称摆放，依次点击两个接线柱连接。点击器件名称设置或移除。'),detail,sec('电源与测量 · 慢放 6 倍'),dial,slider({id:'freq',label:'转速',min:.5,max:2,value:freq,step:.1,fmt:x=>x+' Hz',on:x=>{freq=x;measure()}}),slider({id:'strength',label:'磁场',min:.05,max:.3,value:B,step:.05,fmt:x=>x+' T',on:x=>{B=x;measure()}}),meters,msg,sec('导线 · 点选拆除'),notes=el('div',{class:'cords'}),p('线圈 50 匝，面积 0.010 m²，内阻 1 Ω。电流表内阻 0.1 Ω，电压表 1 MΩ。闭合开关 0.01 Ω。按瞬时电阻网络求解，忽略自感。'),act('接线挑战',()=>{markSkill('接线',score().startsWith('通过'));K.modal(title('搭出可测量的回路'),p('把电流表与负载串联，电压表并在负载两端。闭合开关，检查两表是否都有读数。'),tip(score()),act('继续搭建',K.close))},'wireChallenge'));
function score(){let a=list.findIndex(x=>x.type==='A'),v=list.findIndex(x=>x.type==='V'),r=list.findIndex(x=>x.type==='R'),k=list.findIndex(x=>x.type==='K');if(!list.some(x=>x.type==='G')||Math.min(a,v,r,k)<0)return '需要发电机、开关、两只表和电阻。';let m=circuit(list,links,1),off=circuit(list.map((x,i)=>i===k?{type:x.type,R:1e12}:x),links,1);
return Math.abs(m[r].I)>.001&&abs(abs(m[r].I)-abs(m[a].I))<.00001&&abs(abs(m[v].V)-abs(m[r].V))<.00001&&abs(off[r].I)<1e-6?'通过。闭合后两表量程可用时，可用 U / I 估算负载。':'尚未通过。先让电源、开关、电流表和电阻组成通路，再检查电压表两端。'}
block(0,-.205,0,13.7,.21,7.68,wood,base);block(0,-.07,0,13.52,.072,7.5,enamel,base);
for(let x=-6;x<=6;x++)for(let z=-3;z<=3;z++)cyl(x,-.024,z,.028,.01,steel,base);
const spots=[[-4.25,-1.54],[0,-1.54],[4.25,-1.54],[4.25,1.84],[0,1.84],[-4.25,1.84]];
function add(type,slot,skip=false){
if(list.length>=6)return say('台面可放六件器材，请先移除一件');if(type==='G'&&list.some(a=>a.type==='G'))return say('本实验台支持一台交流发电机。');
let xy=spots[slot]||spots.find(([x,z])=>!list.some(a=>Math.hypot(x-a.g.position.x,z-a.g.position.z)<2.5))||[0,0];
let g=group(base),p={type,g,R:res[type],posts:[]};g.position.set(xy[0],0,xy[1]);list.push(p);
block(0,.105,0,3.18,.16,2.16,dark,g);block(0,.211,0,3.06,.044,2.03,steel,g);block(0,.252,0,2.99,.061,1.95,enamel,g);
if('AV'.includes(type)){let t=p.meter=instrument(g,type==='A'?56:.8,type==='A'?'mA':'V');t.m.scale.setScalar(.82);t.m.position.set(0,1.285,-.38);t.m.rotation.x=-.29}
if(type==='G'){
p.rotor=group(g);p.rotor.position.y=1.26;
for(let s of [-1,1]){block(s*1.125,1.25,-.12,.44,1.66,1.37,s===1?blue:red,g);block(s*.87,1.25,-.12,.08,1.66,1.38,steel,g)}
cyl(0,1.19,0,.067,1.9,brass,g);
for(let i=-2;i<=2;i++)solid(M.tube([[i*.073,-.69,-.63],[i*.073,-.69,.63],[i*.073,.69,.63],[i*.073,.69,-.63]],.035,true),cu,p.rotor)}
if(type==='K'){for(let s of [-1,1]){cyl(.86*s,.48,-.12,.152,.41,brass,g);block(.86*s,.725,-.12,.34,.11,.38,steel,g)}p.lever=group(g);p.lever.position.set(-.86,.82,-.12);block(1.03,0,0,2.07,.09,.25,brass,p.lever);cyl(1.97,.13,0,.129,.31,red,p.lever)}
if(type==='R'){solid(M.rod([-1.23,.76,-.14],[1.23,.76,-.14],.357),M.porcelain(),g);for(let i=-12;i<=12;i++)mount(new THREE.TorusGeometry(.361,.036,12,36),cu,i*.076,.76,-.14,g).rotation.y=PI/2;
for(let x of [-1.09,1.09]){cyl(x,.53,-.14,.11,.4,brass,g);let q=tube(x-.098,0,.394,.196,steel,g);q.position.y=.76;q.position.z=-.14}}
for(let n=0;n<2;n++){let x=n?1.12:-1.12;cyl(x,.386,.72,.182,.206,brass,g);cyl(x,.507,.72,.142,.135,n?rubber():red,g);cyl(x,.59,.72,.09,.04,brass,g);p.posts.push(v(x,.62,.72))}
if(!skip){refreshParts();select(list.length-1);rewire()}}
function rubber(){return M.ink('#171b21')}
function select(j){chosen=j;let a=list[j];detail.replaceChildren();if(!a)return;
detail.append(sec(labelPart(j)),tools(...(a.type==='K'?[act(a.R>1?'合上开关':'断开开关',()=>{a.R=a.R>1?.01:1e12;a.lever.rotation.z=a.R>1?.64:0;select(j);measure()},'knife')]:[]),act('移除器材',()=>{links=links.filter(pair=>pair.every(id=>id>>1!==j)).map(pair=>pair.map(id=>id>=2*j?id-2:id));K.disposeAll(a.g);a.g.removeFromParent();list.splice(j,1);select(-1);refreshParts();rewire()},'removePart')));
if(a.type==='R')detail.append(slider({id:'loadR',label:'负载',min:2,max:60,value:a.R,step:1,fmt:x=>x+' Ω',on:x=>{a.R=x;measure()}}));place()}
function labelPart(j){let a=list[j];return titles[a.type]+' '+a.type+(list.slice(0,j+1).filter(p=>p.type===a.type).length)}
function say(s){status.textContent=s}
function terminal(id){if(sel===null){sel=id;say('已选 '+labelPart(id>>1)+(id%2?' −':' ＋')+'　请选择另一个端子');place();return}
if(sel!==id&&!links.some(a=>a.includes(id)&&a.includes(sel)))links.push([sel,id]);sel=null;rewire()}
function refreshParts(){pins.replaceChildren();points=[];pos=[];sel=null;
list.forEach((p,j)=>{let cap=el('button',{class:'cap','data-k':'part'+j,text:labelPart(j)});pos.push(cap);
cap.onpointerdown=e=>{cap.setPointerCapture(e.pointerId);let r=K.onPlane(e,v(0,1,0),v());dragItem={j,r,x:p.g.position.x,z:p.g.position.z};select(j)};
cap.onpointermove=e=>{if(!cap.hasPointerCapture(e.pointerId)||!dragItem)return;let a=dragItem,r=K.onPlane(e,v(0,1,0),v());p.g.position.set(clamp(a.x+r.x-a.r.x,-5.16,5.16),0,clamp(a.z+r.z-a.r.z,-2.54,2.54));rewire()};
cap.onpointerup=()=>{if(list.some(q=>q!==p&&abs(q.g.position.x-p.g.position.x)<3.26&&abs(q.g.position.z-p.g.position.z)<2.27)){p.g.position.set(dragItem.x,0,dragItem.z);rewire();say('器材不能重叠，已恢复摆放位置')}dragItem=null};pins.append(cap);
for(let n=0;n<2;n++){let id=j*2+n,b=el('button',{class:'terminal '+(n?'minus':''),text:n?'−':'+',title:labelPart(j)+(n?' 负端':' 正端'),'data-k':'pin'+id,onclick:()=>terminal(id)});points.push(b);pins.append(b)}})}
function pin(id){let a=list[id>>1];return a.g.localToWorld(a.posts[id%2].clone())}
function place(){function mark(b,q,on){let a=K.project(q);let label=b.classList.contains('cap'),small=innerWidth<=760;
if(label&&small){a.y=q.z>-.35?pins.clientHeight-28:18}
b.style.left=clamp(a.x,b.offsetWidth/2+2,pins.clientWidth-b.offsetWidth/2-2)+'px';b.style.top=a.y+'px';b.classList.toggle('sel',on)}
points.forEach((b,id)=>mark(b,pin(id),sel===id));pos.forEach((b,j)=>mark(b,list[j].g.localToWorld(v(0,["G","V","A"].includes(list[j].type)?2.65:.42,-1.12)),j===chosen))}
const cords=[M.glaze('#a92c18'),M.glaze('#195d9b'),M.glaze('#d48718'),M.glaze('#2b383f')];
function rewire(){sel=null;K.disposeAll(wireG);notes.replaceChildren();
links.forEach(([a,b],i)=>{let A=pin(a),B=pin(b),Z=Math.min(3.65,Math.max(A.z,B.z)+.67+.13*(i%3)),m=(A.x+B.x)/2;
let pts=[A,A.clone().add(v(0,.2,.12)),v(A.x,.29,A.z+.57),v(m,.15+i*.025,Z),v(B.x,.32,B.z+.54),B.clone().add(v(0,.20,.12)),B];
if(abs(A.z-B.z)>1.1){let x=clamp(B.x+(b%2?.91:-.91),-6.6,6.6);pts.splice(3,1,v(x,.37,A.z+.87),v(x,.35,(A.z+B.z)/2),v(x,.33,B.z+.75))}
solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),62,.052,10,false),cords[i%4],wireG);
notes.append(act(labelPart(a>>1)+(a%2?'−':'+')+' ↔ '+labelPart(b>>1)+(b%2?'−':'+')+'　×',()=>{links.splice(i,1);rewire()},'wire'+i))});measure();place()}
function measure(){let E=TAU*freq*.5*B*sin(TAU*turn),data=circuit(list,links,E),over=false;let t=[];
data.forEach(({V,I,short},j)=>{let a=list[j];if(a.rotor)a.rotor.rotation.y=turn*TAU;
let val=a.type==='A'?1000*I:a.type==='G'?E:V;
if(a.meter){a.meter.show(val);if(abs(val)>a.meter.range)over=true}
if(a.type==='K')return;let u=a.type==='A'?' mA':' V';t.push('<div>'+labelPart(j)+(a.type==='G'?' · ℰ':'')+'<b>'+f(val,3)+u+'</b></div>')});
meters.innerHTML=t.join('');let src=list.findIndex(a=>a.type==='G');say(src<0?'请添加发电机':data[src].short?'电源短路 · 请检查跨接导线':over?'超量程 · 请提高电阻或降低转速':!links.length?'选两个端子接线 · 拖动器材名称重新布局':'已连接 '+links.length+' 根导线　·　点击右侧导线可拆除');
msg.textContent=src<0?'未接电源':('发电机输出电流 '+f(-1000*data[src].I,2)+' mA　·　'+(abs(data[src].I)<1e-7?'此刻无输出电流':'电源有负载'));K.touch()}
function demo(){K.disposeAll(wireG);list.forEach(a=>{K.disposeAll(a.g);a.g.removeFromParent()});list=[];['G','A','V','R','K'].forEach((t,j)=>add(t,j,true));links=[[0,2],[3,6],[7,8],[9,1],[4,6],[5,7]];refreshParts();select(4);rewire()}
workTick=now=>{if(running){let dt=(now-last)/1000;last=now;turn=(turn+dt*freq/6)%1;dial.set(turn);measure()}if(running||K.frames<20||pop.dataset.frames!=K.frames){place();pop.dataset.frames=K.frames}};
resize();K.view({th:.001,ph:.72,tg:[0,.63,0],r:5.08,w:7.95},true);demo()}

