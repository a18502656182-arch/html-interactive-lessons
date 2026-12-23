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
const {PL,TASK,WIN,W,H,D}=Ax,[X,Y,Z]=CT.size;
const data=CT.volume(),vol=F.volume(data),U=vol.uni;
const wrap=()=>{U.wl.value=40;U.ww.value=400;U.tint.value=U.hot.value=0;K.floor.position.y=-Y/2-.02;return group()};
const meshName=n=>CT.mesh[n]?n:n.startsWith('右肺')?'右肺':n.startsWith('左肺')?'左肺':CT.names[Ax.id(n)-1]?.[2]==='骨和肌肉'&&!['脊髓','竖脊肌'].includes(n)?'骨':null;
const tissue=n=>Ax.color(n)||({骨:Ax.color('椎骨'),皮肤:Ax.color('食管'),右肺:Ax.color('心脏'),左肺:Ax.color('心脏')})[n]||C.mid;
function organ(g,n,plane){
 const key=meshName(n);if(!key)return null;
 const m=M.tissue(tissue(key));if(plane)m.clippingPlanes=[plane];
 let obj=M.mesh(F.unpack(CT.mesh[key]),m,g);obj.name=key;return obj
}
function slice(g,axis=0){
 const w=axis===2?Z:X,h=axis===0?Z:Y,o=vol.slice(w,h,g);
 if(axis===0)o.rotation.x=Math.PI/2;if(axis===2)o.rotation.y=Math.PI/2;
 o.name=['axial','coronal','sagittal'][axis];return o
}
function sync(g,os){g.updateWorldMatrix(true,true);for(let o of os)o.material.uniforms.inv.value.copy(g.matrixWorld).invert();K.touch()}
const border=(s,w=X,h=Z)=>F.path([[-w/2,-h/2,0],[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0]],C.c1,{closed:true,w:1.65,k:1,par:s,op:.9});
function axial(g,s,k){s.position.y=Ax.y(k);g.rotation.x=-Math.PI/2;g.position.z=Ax.y(k)*g.scale.x;sync(g,[s])}
function pointOn(e,s,g){
 const h=K.pick(e,[s])[0];if(!h)return null;
 return g.worldToLocal(h.point.clone()).toArray()
}
function layer(x,on){return range('main','层面',0,H-1,1,x,on,k=>'第 '+Math.round(k)+' 层')}
const layerName=k=>PL.find(v=>v.k===k)?.t||'横断面';
const level=()=>kv([['层号',()=>S.k+' / '+(H-1)],['约平',()=>Ax.level(S.k),'hl']]);
const world=(g,v)=>g.localToWorld(V(v));
const marks=g=>[label('l','R · 右',()=>world(g,[-X/2,Ax.y(S.k),0]),C.c1),label('r','L · 左',()=>world(g,[X/2,Ax.y(S.k),0]),C.c1)];
function menu(items,current,fn,id){
 return el('div',{style:{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'5px'}},items.map((t,i)=>btn(t,()=>fn(i),i===current?'pri':'',id+i)))
}
const setSlice=(s,k)=>{s.position.y=Ax.y(k);K.touch();K.refresh()};
const clip=(x)=>clamp(Math.round(x),0,H-1);
const hints={
 气管:'黑色圆形，在脊柱和食管前方。',食管:'气管或左心房后方，紧贴脊柱左前方，常常是瘪的，容易漏看。',上腔静脉:'位于升主动脉的右侧。',主动脉:'升主动脉在前，降主动脉在后，贴着椎体左侧。腹主动脉位于椎体前方偏左。',肺动脉:'肺动脉干在升主动脉左前方，右肺动脉从升主动脉和上腔静脉后方横过。',心脏:'左心房是心脏最靠后的腔，紧挨食管。',肝:'最大的实质器官，在右上腹。',脾:'在左后方贴着肋骨。',右肾:'在肝的后内侧。',下腔静脉:'位于椎体的右前方。',右肺:'右肺三叶，左肺两叶。',左肺:'右肺三叶，左肺两叶。',胃:'在左上腹，位于肝和脾之间。'
};
const cache=new Map();
function blocks(k,n){let id=k+':'+n;if(!cache.has(id))cache.set(id,Ax.blobs(k,n));return cache.get(id)}
function present(k){
 const counts=new Int32Array(CT.names.length+1);for(let z=0;z<D;z++){let a=W*(k+H*z);for(let j=0;j<W;j++)counts[data.lab[a+j]]++}
 return CT.names.map(r=>r[0]).filter(n=>counts[Ax.id(n)]>=20)
}
function atlas(task=false){
 const g=wrap(),s=slice(g),side=group(),cut=group(side),objs={};border(s);
 const rect=F.mesh(new THREE.PlaneGeometry(1,1),F.glass(C.c1,{op:.16}),cut);rect.rotation.x=-Math.PI/2;
 const edge=F.lines([],{k:1.22,w:1.55,par:cut}),dot=F.ball(O,.055,C.c1,g,1.12);
 let active=null,focus=null;
 function render(n){
 let k=S.k;
 if(active)active.visible=false;
 side.visible=!!n;dot.visible=false;active=null;
 U.hot.value=n?Ax.id(n):0;U.tint.value=n?.76:0;
 if(n){
 let key=meshName(n)||n;
 if(!objs[key]){
 let obj=organ(side,n);
 if(!obj){
 // 没有独立表面网格的标签，从同一分割体素中取点。
 let a=[],id=Ax.id(n);
 for(let i=0;i<data.lab.length;i+=2)if(data.lab[i]===id)a.push(Ax.pos(i%W,Math.floor(i/W)%H,Math.floor(i/W/H)));
 obj=F.points(a.length,i=>({p:a[i],c:Ax.color(n),a:.6}),{size:.06,par:side})
 }
 objs[key]=obj
 }
 active=objs[key];active.visible=true;active.geometry.computeBoundingBox();
 let b=active.geometry.boundingBox,center=b.getCenter(new V3()),size=b.getSize(new V3()),scale=3.36/Math.max(size.x,size.y,size.z,.9);
 side.scale.setScalar(scale);side.rotation.set(.2,-.42,0);
 side.position.copy(center.clone().multiplyScalar(-scale).applyQuaternion(side.quaternion)).add(new V3(3.28,0,0));
 cut.position.set(center.x,Ax.y(k),center.z);
 let w=Math.max(size.x+.25,2.2/scale),h=Math.max(size.z+.25,1.15/scale);
 rect.scale.set(w,h,1);edge.set([{p:[[-w/2,0,-h/2],[w/2,0,-h/2],[w/2,0,h/2],[-w/2,0,h/2]],c:C.c1,closed:true}]);
 let ps=blocks(k,n);if(!ps.length)ps=Ax.blobs(k,n,1);
 focus=ps[0]?.p;if(focus){dot.visible=true;dot.position.set(focus[0],Ax.y(k)-.05,focus[2])}
 }
 let split=!!n;
 g.position.x=split?-1.97:0;g.scale.setScalar(split?.72:1);axial(g,s,k);
 view(split?5.73:4.8,split?3.26:3.41,O,0,TAU/4);
 K.labels(n&&focus?[label('l',()=>S.mask?'？':n,()=>world(g,focus),C.c1),label('r','第 '+k+' 层',()=>world(side,focus),C.c1)]:marks(g));
 K.touch();K.refresh()
 }
 function reveal(){if(active){const o=active;motion(t=>{o.scale.setScalar(1);U.tint.value=.76*t;side.rotation.y=-.42-.18*(1-t);K.touch()})}}
 return {render,reveal,hit:e=>pointOn(e,s,g)}
}

page(1,'切一刀',{k:112,j:0},()=>{
 const g=wrap(),cut=new THREE.Plane(new V3(0,-1,0),Ax.y(S.k)),scan=slice(g),models=[];
 const lists=[['皮肤'],['骨','肋软骨'],['右肺','左肺','心脏','主动脉','上腔静脉','下腔静脉','气管','食管','肝','胃','脾','右肾','肺动脉']];
 function mode(j){
 if(!models[j]){const sub=models[j]=group(g);for(let n of lists[j])organ(sub,n,cut)}
 models.forEach((o,i)=>o.visible=i===j);K.touch()
 }
 let ctl,last=-1,img;
 function show(k){
 S.k=clip(k);cut.constant=Ax.y(S.k);setSlice(scan,S.k);ctl?.set(S.k);PL.forEach((v,i)=>K.$('[data-k=pl'+i+']')?.classList.toggle('pri',S.k===v.k));save()
 }
 function preview(g,w,h){
 if(S.k!==last){
 last=S.k;img=document.createElement('canvas');img.width=W;img.height=D;const ctx=img.getContext('2d'),pixels=ctx.createImageData(W,D);
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){
 let a=4*(i+j*W),v=data.data[i+W*(S.k+H*(D-1-j))],c=255*clamp((vol.toHU(v)-40)/400+.5,0,1);
 pixels.data.set([c,c,c,255],a)}
 ctx.putImageData(pixels,0,0)
 }
 let a=Math.min(w,h*W/D);g.drawImage(img,(w-a)/2,0,a,a*D/W);
 g.fillStyle=C.c1;g.fillText('R',6,h/2);g.fillText('L',w-15,h/2)
 }
 mode(S.j);show(S.k);view(5.05,4.76,[0,-.85,0],.41,.95);
 K.labels([label('r',()=>'第 '+S.k+' 层',()=>[3.08,Ax.y(S.k),.14],C.c1),label('l',()=>'约平 '+Ax.level(S.k),()=>[-2.77,Ax.y(S.k),0])]);
 return {pick:()=>choose('mode',['看皮肤','看骨骼','看脏器'],S.j,j=>{S.j=j;save();mode(j);motion(t=>{g.rotation.y=-.18*(1-t);sync(g,[scan])})}),
 tools:()=>[ctl=layer(S.k,k=>{K.stop();g.rotation.y=0;sync(g,[scan]);show(k)})],
 panel:()=>[barPlot(176,preview),level(),live(()=>layerName(S.k)+'　'+(PL.find(x=>x.k===S.k)?.see.join('、')||'每层间距 '+CT.mm+' mm')),sec('标准层面'),menu(PL.map(x=>x.k+' '+x.t),PL.findIndex(v=>v.k===S.k),i=>{let a=S.k;motion(t=>show(lerp(a,PL[i].k,t)),()=>K.build())},'pl'),p('这里气管杈约平 T5–T6。看片时看结构本身，体位与个体差异都会影响高度。')]}
});
page(2,'灰度和窗',{k:64,j:0,wl:40,ww:400,at:null},()=>{
 const g=wrap(),s=slice(g);border(s);
 const dot=F.ball(O,.069,C.c1,g,1.23);dot.visible=false;
 let wl,ww,value;
 const names=Object.keys(WIN);
 const tissues=['气管','右肺上叶','竖脊肌','肝','脾','主动脉','椎骨'];
 const medians=()=>{
 let counts=CT.names.map(()=>new Uint32Array(256));
 for(let i=0;i<data.data.length;i++)if(data.lab[i])counts[data.lab[i]-1][data.data[i]]++;
 return tissues.map(n=>{let a=counts[Ax.id(n)-1],left=a.reduce((x,y)=>x+y,0)/2;return Math.round(vol.toHU(a.findIndex(v=>(left-=v)<=0)))})
 };
 const mid=medians();
 function show(){
 axial(g,s,S.k);U.wl.value=S.wl;U.ww.value=S.ww;wl?.set(S.wl);ww?.set(S.ww);
 value=S.at&&vol.at(V(S.at));dot.visible=!!value;if(value)dot.position.set(S.at[0],S.at[1]-.05,S.at[2]);
 save();K.refresh();K.wake()
 }
 show();view(5.02,3.55,O,.085,1.47);K.labels(marks(g));
 const bounds=()=>[S.wl-S.ww/2,S.wl+S.ww/2];
 const plot=()=>barPlot(71,(g,w,h)=>{
 const X=x=>14+(w-30)*clamp((x+1024)/2524,0,1);
 let [a,b]=bounds();g.fillStyle=C.a('c1',.28);g.fillRect(X(a),13,X(b)-X(a),26);
 for(let i=0;i<=120;i++){let x=lerp(-1024,1500,i/120);g.fillStyle=C.a('txt',clamp((x-a)/(b-a),0,1));g.fillRect(X(x),19,3,13)}
 g.fillStyle=C.mid;g.fillText('−1024',2,54);g.fillText('0',X(0),54);g.fillText('1500',w-32,54);if(value)spot(g,X(value.hu),26,C.c1,5)
 });
 const adjust=k=>x=>{K.stop();S.j=-1;K.$('#tools .seg').set(-1);S[k]=x;show()};
 return {pick:()=>choose('k',['第 64 层','第 106 层'],S.k===64?0:1,j=>{let a=S.k;S.at=null;motion(t=>{S.k=clip(lerp(a,j?106:64,t));show()})}),
 tap(e){S.at=pointOn(e,s,g);show()},
 tools:()=>[choose('window',names,S.j,j=>{S.j=j;let a=S.wl,b=S.ww,[x,y]=WIN[names[j]];motion(t=>{S.wl=Math.round(lerp(a,x,t));S.ww=Math.round(lerp(b,y,t));show()})})],
 panel:()=>[p('点切面读取组织与 CT 值。换窗改变显示范围，原始数据保持不变。'),wl=range('wl','窗位 WL',-1000,1000,1,S.wl,adjust('wl')),ww=range('ww','窗宽 WW',20,2600,1,S.ww,adjust('ww')),plot(),kv([['可见范围',()=>bounds().join(' 至 ')+' HU','hl'],['选中结构',()=>value?Ax.name(value.lab)||'无标注':'点图查看'],['选点 CT 值',()=>value?Math.round(value.hu)+' HU':'—']]),live(()=>['纵隔窗看心脏、血管、淋巴结与腹部脏器。','肺窗看肺纹理、小血管和支气管。','骨窗看骨皮质、骨小梁和骨折。'][S.j]||'自定义窗位和窗宽。'),p('范围为窗位 ± 窗宽/2。低于下限全黑，高于上限全白。换窗造成的黑白变化不代表病变。'),sec('本片自动标注区 · 中位数'),kv(tissues.map((n,i)=>[n,()=>mid[i]+' HU'])),p('常见 CT 值（HU）　空气 −1000，肺 −900 至 −600，脂肪 −120 至 −60，水 0，肌肉 30 至 60。增强动脉期肝 60 至 90，脾 120 以上，主动脉 200 至 500。骨 200 至 1000 以上。肌肉标签含少量脂肪，椎骨含骨松质。')]}
});
page(3,'方向和三个面',{a:0,k:22,x:0,z:0,read:false},()=>{
 const g=wrap(),planes=[0,1,2].map(i=>slice(g,i));
 const trunk=organ(g,'皮肤');trunk.material.transparent=true;trunk.material.opacity=.115;trunk.material.depthWrite=false;trunk.castShadow=false;
 const frames=planes.map((o,i)=>border(o,i===2?Z:X,i?Y:Z)),cross=F.lines([],{w:1.45,k:1,op:.93,front:1,par:g});
 const names=['横断','冠状','矢状'];
 let t=+S.read;
 const dims=()=>S.a===0?[0,190,1,'k']:S.a===1?[-2.9,2.9,.01,'z']:[-4.2,4.2,.01,'x'];
 function show(f=t){
 t=f;let y=Ax.y(S.k),x=S.x,z=S.z;
 planes[0].position.y=y;planes[1].position.z=z;planes[2].position.x=x;
 planes.forEach((o,i)=>{o.visible=f<.995||S.a===i;frames[i].visible=i===S.a});
 trunk.visible=f<.995;trunk.material.opacity=.125*(1-f);
 g.rotation.set(S.a===0?-Math.PI/2*f:0,S.a===2?-Math.PI/2*f:0,0);
 g.position.set(0,0,[y,-z,-x][S.a]*f);
 let pairs=[[[-X/2,y,z],[X/2,y,z]],[[x,-Y/2,z],[x,Y/2,z]],[[x,y,-Z/2],[x,y,Z/2]]];
 cross.set(pairs.map((p,i)=>({p,c:i===1?C.mid:C.c1})).filter((_,i)=>f<.995||i!==[1,2,0][S.a]));
 sync(g,planes);K.refresh()
 }
 function camera(f){
 const w=lerp(5.63,S.a===2?3.63:4.99,f),r=lerp(5.12,S.a?4.13:3.56,f);
 view(w,r,O,.56*(1-f),lerp(1.13,TAU/4,f))
 }
 function mark(){
 const pos=()=>{let a=[[-X/2,Ax.y(S.k),S.z],[X/2,Ax.y(S.k),S.z],[S.x,Ax.y(S.k),Z/2],[S.x,Ax.y(S.k),-Z/2],[S.x,Y/2,S.z],[S.x,-Y/2,S.z]];return a};
 K.labels((S.a===0?[0,1,2,3]:S.a===1?[0,1,4,5]:[2,3,4,5]).map((i,j)=>({...label(j%2?'r':'l',['右 R','左 L','前 A','后 P','头侧','足侧'][i],()=>world(g,pos()[i]),C.c1),pri:0})))
 }
 show();camera(t);mark();
 const play=()=>{let a=t;S.read=!S.read;save();K.build();motion(u=>{let f=lerp(a,+S.read,u);show(f);camera(f)},null,.97)};
 return {play,pick:()=>choose('plane',names,S.a,i=>{let old=g.quaternion.clone(),z=g.position.z;S.a=i;save();K.build();mark();motion(u=>{show(+S.read);g.quaternion.slerp(old,1-u);g.position.z=lerp(z,g.position.z,u);sync(g,planes);camera(+S.read)})}),
 tools:()=>[btn(S.read?'回到立体':'转到读片的方向',play,'pri','turn')],
 panel:()=>{let [a,b,d,k]=dims();return [p(['从脚往头看。上方是前，下方是后。画面左边是患者右边。','正面朝向患者。画面左侧仍是患者的右侧。','从患者左侧看。画面左侧是前，上方是头侧。'][S.a]),range('main',names[S.a]+'位置',a,b,d,S[k],v=>{S[k]=v;show();save()},x=>k==='k'?'第 '+x+' 层':fmt(x*40,1)+' mm'),kv([['横断层号',()=>S.k],['冠状位置',()=>fmt(40*S.z,1)+' mm'],['矢状位置',()=>fmt(40*S.x,1)+' mm']]),tip('三面来自同一个体数据，交线经过同一位置。试着看第 22 层，肝位于患者右侧，在标准横断图的左边。'),p('横断摆位时，四个方向标志随患者转动。冠状和矢状位置以体数据中心为零。')]}
 }
});
page(4,'点图认结构',{k:106,n:'肺动脉',mask:false},()=>{
 const a=atlas();let list;const draw=()=>a.render(S.n);
 function set(n){S.n=n;save();draw();K.build();a.reveal()}
 function opts(){return menu(present(S.k).map((n,i)=>S.mask?'结构 '+(i+1):n),present(S.k).indexOf(S.n),i=>set(present(S.k)[i]),'organ')}
 function layerAt(k){
 K.stop();S.k=k;const names=present(k);if(!names.includes(S.n))S.n=names.find(n=>hints[n])||names[0]||'';
 draw();save();list.replaceChildren(opts())
 }
 draw();return {tap(e){let q=a.hit(e);if(!q)return;let n=Ax.name(vol.at(V(q))?.lab);if(n)set(n);else K.toast('这里没有结构标注')},
 tools:()=>[layer(S.k,layerAt)],
 panel:()=>[p('点左侧切面，或从本层列表选择。右侧显示立体结构和切面高度。'),btn(S.mask?'揭晓':'遮住名字',()=>{S.mask=!S.mask;save();K.build();K.wake()},'','mask'),live(()=>S.mask?'先试着说出琥珀标记所指的结构。':'<b>'+S.n+'</b>　'+(hints[S.n]||hints[meshName(S.n)]||'沿相邻层面追踪这个区域。')+(meshName(S.n)&&meshName(S.n)!==S.n?' 右侧显示所属整体。':'')),level(),list=el('div',{},opts())]}
});
page(5,'追踪血管',{k:112},()=>{
 const g=wrap(),obj=organ(g,'主动脉'),s=slice(g),mark=F.lines([],{w:2.33,k:1.34,front:1});
 U.hot.value=Ax.id('主动脉');U.tint.value=.84;
 const counts=seq(H,k=>blocks(k,'主动脉').length);
 let run=false,t=S.k,ctl;
 function set(k){
 S.k=clip(k);setSlice(s,S.k);
 let paths=blocks(S.k,'主动脉').map(({p,n})=>{let r=Math.sqrt(n/Math.PI)*CT.mm/40+.068;return {p:seq(54,j=>[p[0]+r*Math.cos(j*TAU/54),p[1]+.023,p[2]+r*Math.sin(j*TAU/54)]),c:C.c1,closed:true}});
 mark.set(paths);ctl?.set(S.k);
 K.labels(blocks(S.k,'主动脉').slice(0,2).sort((a,b)=>b.p[2]-a.p[2]).map(({p},i)=>label(i?'r':'l',S.k>=130?'主动脉弓':S.k>=91?i?'降主动脉':'升主动脉':S.k<=76?'降主动脉':'根部过渡区',()=>p,C.c1)));save()
 }
 set(S.k);view(5.31,4.39,[0,-.12,0],.34,1.01);
 function play(){run=!run;if(run){t=S.k>=150?2:S.k;set(t)}K.build()}
 return {play,frame(dt){if(run){t+=dt*19;if(Math.round(t)!==S.k)set(t);if(t>=190){run=false;K.build()}K.wake()}},
 tools:()=>[ctl=layer(S.k,k=>{run=false;K.$('[data-k=play]').textContent='播放';set(k)}),btn(run?'暂停':'播放',play,'pri','play')],
 panel:()=>[p('主动脉像拐杖。弯下切到两根杆，切在弯上却只有一条。'),kv([['当前层',()=>S.k],['主动脉断面',()=>counts[S.k]+' 个','hl']]),
 barPlot(110,(g,w,h)=>{const X=i=>14+i*(w-28)/190,Y=n=>h-24-n*21;g.fillStyle=C.a('c1',.14);g.fillRect(X(77),5,X(91)-X(77),h-24);stroke(g,counts.map((n,i)=>[X(i),Y(n)]),C.mid);spot(g,X(S.k),Y(counts[S.k]));for(let k of [2,76,91,130,151,190]){g.fillStyle=C.mid;g.fillText(k,X(k)-9,h-9)}}),
 live(()=>S.k>=77&&S.k<=90?'根部过渡区，断面个数可能跳变。':S.k>150?'上方已看不到主动脉。':S.k>=130?'弓部连成一条。':S.k>=91?'前方为升主动脉，后方为降主动脉。':'下段主要看到降主动脉。'),
 p('第 2–76 层为一个，91–129 层为两个，130–150 层又是一个。阴影带为过渡区。'),tip('本例降主动脉的细线是夹层撕开的内膜，分隔真腔与假腔。仅用于观察结构。')]}
});
page(6,'读片挑战',{j:0,k:TASK[0].k,wrong:0,done:[]},()=>{
 const a=atlas(true),q=()=>TASK[S.j],pass=()=>S.done[S.j];
 const resetView=()=>a.render(pass()?q().n:'');
 function next(){if(!pass())return;
 if(S.j===TASK.length-1){S.done=[];S.j=0}else S.j++;
 S.wrong=0;S.k=q().k;save();K.build();resetView();motion(t=>{U.ww.value=400+200*(1-t);K.touch()},null,.53)}
 function answer(pt){
 if(pass()||!pt)return;
 if(Ax.hit(pt,q().n)){S.done[S.j]=true;K.stop();U.ww.value=400;resetView();a.reveal()}else S.wrong++;
 save();K.build();K.toast(pass()?'答对了 · '+q().n:'再找一找')
 }
 resetView();
 return {tap:e=>answer(a.hit(e)),tools:()=>pass()?[btn(S.j===TASK.length-1?'重新挑战':'下一题',next,'pri','next')]:[btn('点出'+q().n+' · 复位视角',resetView,'','home')],
 panel:()=>[sec('第 '+(S.j+1)+' / '+TASK.length+' 题'),fx('请点出 <b class="k1">'+q().n+'</b>'),level(),pass()?tip('答对了。'+q().hint,'ok'):S.wrong>=2?tip(q().hint,'no'):tip(S.wrong?'这处不对。再试一次会出现提示。':'从患者脚侧看。图左为患者右侧，上方为前方。'),kv([['已通过',()=>S.done.filter(Boolean).length+' / '+TASK.length]]),p('小结构可先滚轮或双指放大。点对后观察切面与立体模型的对应。'),S.done.length===8?tip('八题全部通过。','ok'):null]}
});
const quiz=[["标准横断面 CT 图上，画面左边是病人的哪一边？",["右边","左边","前面","看医院习惯"],0,"规定从脚往头看，所以左右相反。",3],["窗位 40、窗宽 400，屏幕上全白的是哪些？",["CT 值大于 240 的","大于 400 的","大于 40 的","大于 440 的"],0,"上限 = 40 + 400/2 = 240。",2],["想看清肺里的小血管和支气管，应该用？",["纵隔窗","肺窗","骨窗","哪个都一样"],1,"肺的 CT 值在 −800 左右，只有肺窗把这一段拉开。",2],["某一层上看到两个主动脉断面，一前一后，说明切在哪里？",["主动脉弓以下","主动脉弓上","颈部","腹部肾脏平面"],0,"弓的下方，一刀同时切到升主动脉和降主动脉。",5],["心腔层面上，紧贴食管前方的是？",["左心房","右心室","肝","气管"],0,"左心房是心脏最靠后的腔。",4],["换成骨窗以后，肝变得一片灰、看不出细节，原因是？",["窗太宽，肝里的差别被压得太小","数据丢了","肝有病变","层太厚"],0,"窗宽 1800 时，几十 HU 的差别只占很小一段灰度。",2]].map(([q,o,a,e,i])=>({q,o,a,e,go:"s"+i}));
K.start({key:"codex.ct.v1",pages,quiz,about:"<p>医学影像　/　胸腹部断层解剖。拖动舞台可旋转，滚轮或双指缩放。左右方向键翻页，H 切换纯画面。进度保存在本机。</p><p>影像来自公开示例数据，已去掉身份信息；结构标注由软件自动生成，未经医生逐层审核；为了缩小文件做过降噪和灰度压缩，CT 值约有 ±10 HU 误差；这份影像的主动脉有夹层（降主动脉里能看到一条细线，把管腔分成两半），不是正常人；本课只用于认图学习，不能用于诊断。</p><p>CT 影像与自动标注：TotalSegmentator 项目（Apache-2.0），本课有处理。标注未经医生审核，仅供学习。</p><p>教材常写气管杈约平 T4/T5，这份影像约在 T5–T6，第 117 层附近开始分成两支。仰卧、吸气与个体差异都可能影响位置，应看结构本身。</p><p>Wasserthal 等，TotalSegmentator，Radiology: Artificial Intelligence，2023。doi:10.1148/ryai.230024。数据路径 tests/reference_files/aorta_report/example_ct.nii.gz。示例影像的单独来源未注明，商业使用前请另行确认授权。</p>",credit:"CT 影像与自动标注：TotalSegmentator 项目（Apache-2.0），本课有处理。标注未经医生审核，仅供学习。"});
})();
