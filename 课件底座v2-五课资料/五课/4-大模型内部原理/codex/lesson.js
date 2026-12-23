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
const examples=['小红养了熊猫，小明养了小狗，小明的宠物爱吃','小明有一个红色书包，小红有一个蓝色书包，所以小红的书包一定是','爷爷渴了，喝了一杯','小猫不饿，它想','小猫饿了，它想'];
const compare='这个训练用小模型只读过项目自写的十来种句子模板。真实大模型使用相似的骨架，词表有几万到几十万项，参数可达几十亿到上万亿。';
const {cut,enc,run,peek,soft,top,stats,cos,vec}=Lm,words=Lm.V;
const ids=s=>enc(cut(s)),infer=s=>run(ids(s)),best=r=>top(soft(r.logits),1)[0];
const examplesUI=fn=>choose('ex',['A','B','C','D','D 饿了'],S.j,j=>fn(j,examples[j]));
const card=(t,x,y,z,w=1,h=.5,line=C.c2,fs=.3,c=C.txt)=>{const o=F.card(t,{w,h,fs,c,line,r:.095});o.position.set(x,y,z);return o};
const fieldStyle={width:'100%',padding:'9px',border:'1px solid '+C.line,borderRadius:'8px',background:C.a('c2',.07),color:C.txt,font:'inherit'};
const input=(id,t,on)=>{let e=el('input',{type:'text',value:t,style:fieldStyle,maxlength:54,'aria-label':'输入句子','data-k':id,onkeydown:e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)on(e.target.value)}});return [e,btn('使用这句话',()=>on(e.value),'',id+'Go')]};
const safe=t=>el('p',{text:t});
function select(id,items,current,on){let e=el('select',{'data-k':id,'aria-label':id,style:{...fieldStyle,background:K.dark?C.faint:C.a('c2',.08)},onchange:e=>on(e.target.value)},items.map(w=>el('option',{value:w,text:w,style:{color:C.txt,background:K.dark?C.dim:C.a('c1',.12)}})));e.value=current;return e}
const arcline=(a,b,z=.9)=>seq(36,i=>{let t=i/35;return [lerp(a[0],b[0],t),lerp(a[1],b[1],t*t*(3-2*t)),z*Math.sin(Math.PI*t)]});
function band(vs){return barPlot(vs.length*39,(g,w)=>{vs.forEach(([n,u],i)=>{let m=Math.max(...u.map(Math.abs));g.fillStyle=C.mid;g.fillText(n,1,12+39*i);u.forEach((v,j)=>{g.fillStyle=ramp(.5+.48*v/m);g.fillRect(j*w/u.length,39*i+23,w/u.length-.5,14)})})})}

page(1,'切词和编号',{j:2,text:examples[2],step:0},()=>{
 const grid=i=>[(i%14-6.5)*.601,2.45-Math.floor(i/14)*.414,-.7];
 const wall=words.map((w,i)=>card(w,...grid(i),.56,.38,C.a('c2',.26),.206,C.mid));
 let tokens=[],step=S.step;
 const orig=card('',0,-1.8,0,8.6,.9,C.c1,.46),lines=F.lines([],{w:1.45,k:1.3,op:.6});
 let cards=seq(Lm.T,()=>card('',0,0,0,1,.53,C.c1,.315)),nums=seq(Lm.T,()=>card('',0,0,0,.43,.31,C.c3,.21,C.c3));
 function paint(t){
 const cutT=Math.min(1,t),idT=Math.max(0,t-1),L=[],n=tokens.length,cnt=Math.min(n,10),rows=Math.ceil(n/cnt);
 orig.visible=t<.42;orig.scale.y=Math.max(.01,1-t*2);
 cards.forEach((c,i)=>{
 let k=nums[i];c.visible=i<n&&t>=.42;k.visible=i<n&&idT>.05;if(i>=n)return;
 let x=((i%cnt)-(Math.min(cnt,n-Math.floor(i/cnt)*cnt)-1)/2)*Math.min(1.12,8.8/cnt),y=-1.69+(rows-1)*.34-Math.floor(i/cnt)*.71;
 let d=grid(tokens[i]);c.position.set(x*cutT,y,0);c.scale.setScalar(Math.min(.87,8/cnt)*cutT);
 k.position.set(lerp(x,d[0],idT),lerp(y-.39,d[1],idT),lerp(.15,-.61,idT));
 if(idT>.01)L.push({p:arcline([x,y+.21],[d[0],d[1]],.4).map(([x,y,z],i)=>[x,y,z-.7*i/35]).slice(0,Math.max(2,Math.ceil(idT*36))),c:C.c1})
 });lines.set(L);K.wake()
 }
 function reset(){tokens=ids(S.text).slice(0,Lm.T);orig.set(S.text);tokens.forEach((id,i)=>{cards[i].set(words[id]);nums[i].set(''+id)});
 wall.forEach((o,i)=>o.set(words[i],{line:tokens.includes(i)&&S.step===2?C.c1:C.a('c2',.32)}));paint(step)}
 const change=(j,s)=>{if(!s.trim())return;S.j=j;S.text=s;S.step=step=0;save();reset();K.build();motion(t=>orig.scale.x=.72+t*.28)};
 const play=()=>{let a=step;S.step=(S.step+1)%3;save();K.build();motion(t=>{step=lerp(a,S.step,t);paint(step)},reset,.88)};
 reset();K.floor.position.y=-3.36;view(4.97,3.17,O,.19,1.32);K.labels([label('l','词表',()=>grid(42),C.c2),label('r',()=>['原句','词元','编号'][S.step],()=>[3.75,-1.7,0],C.c1)]);
 return {play,pick:()=>examplesUI(change),tools:()=>[btn(['切开','换成编号','合起来'][S.step],play,'pri','step')],panel:()=>[p('模型用编号读取句子。从左往右，优先匹配词表中最长的词。'),input('sentence',S.text,s=>change(-1,s)),kv([['词元数（含开始）',()=>tokens.length,'hl'],['词表大小',()=>Lm.N],['向量维数',()=>Lm.D],['层数 × 每层头数',()=>Lm.L+' × '+Lm.H],['参数量',()=>Lm.params]]),S.step===2?safe(tokens.map(i=>words[i]+' '+i).join(' · ')):null,tip(compare),p('句首加〈开始〉，未匹配时记作〈不认识〉。这里最多展示 40 项。真实模型还可能切成单字或半个英文单词。')]}
});
page(2,'编号变向量',{w:'小猫',alt:'小狗'},()=>{
 const groups=Object.values(stats.groups),category=w=>groups.findIndex(a=>a.includes(w));
 const db=Object.fromEntries(words.map(w=>[w,words.filter(z=>z!==w).map(z=>[z,cos(vec(w),vec(z))]).sort((a,b)=>b[1]-a[1]).slice(0,5)]));
 const misses=groups.flat().filter(w=>category(w)!==category(db[w][0][0]));
 const pos=w=>{let [x,y,z]=stats.xyz[Lm.id(w)];return [(x+.25)*4.15,(y+.13)*4.15,z*4.15]};
 const nodes=words.map((w,i)=>{
 let j=category(w),c=j<0?C.mid:ramp((j+.5)/7),q=F.ball(pos(w),j<0?.041:.086,c,K.root,j<0?.63:.99);q.userData.word=w;return q});
 const marker=F.ball(O,.15,C.c1,K.root,1.78),lines=F.lines([],{w:2.6,k:1.24,op:.8});
 function paint(t=1,a=pos(S.w)){
 const b=pos(S.w);marker.position.copy(V(a).lerp(V(b),t));lines.set(db[S.w].map(([w,x])=>({p:[marker.position,V(b).lerp(V(pos(w)),t)],c:C.c3})));
 }
 function mark(){K.labels([label('l',S.w,()=>marker.position,C.c1),...db[S.w].slice(0,4).map(([w,x],i)=>label(i%2?'l':'r',w+' '+fmt(x),()=>pos(w),C.c3,i>0?1:0))])}
 function set(w){let a=pos(S.w);S.w=w;save();mark();K.build();motion(t=>paint(t,a))}
 paint();mark();view(4.69,3.37,O,.41,1.24);K.floor.position.y=-3.13;
 return {tap(e){let h=K.pick(e,nodes)[0];if(h)set(h.object.userData.word);else{
 let r=K.$('#gl').getBoundingClientRect(),d=21,v;for(let w of words){let q=K.project(V(pos(w))),u=Math.hypot(q.x+r.left-e.clientX,q.y+r.top-e.clientY);if(u<d){v=w;d=u}}if(v)set(v)
 }},
 tools:()=>[choose('quick',['小猫','法国','水','书包'],['小猫','法国','水','书包'].indexOf(S.w),i=>set(['小猫','法国','水','书包'][i]))],
 panel:()=>[p('点一个词，找出向量方向最接近的五个词。颜色区分'+Object.keys(stats.groups).join('、')+'。'),select('word',words,S.w,set),kv(db[S.w].map(([w,c],i)=>[w,()=>fmt(c),!i?'hl':''])),sec('比较 64 维向量'),select('compare',words,S.alt,w=>{S.alt=w;save();K.build()}),band([S.w,S.alt].map(w=>[w,vec(w)])),tip(groups.flat().length+' 个分类词中，'+(groups.flat().length-misses.length)+' 个最近邻同类。例外为 '+misses.map(w=>w+' → '+db[w][0][0]).join('、')+'。'),p('相似性来自训练。降到三维会丢失信息，请以 64 维余弦相似度为准，1 表示方向完全相同。')]}
});
page(3,'注意力',{j:0,l:0,h:2,i:9,red:false,patch:false},()=>{
 let R,W,prob,weights,peak,paths;
 const slots=seq(19,i=>{let o=card('',0,-1.48,0,.8,.61);o.userData.i=i;return o});
 const vectors=seq(19,i=>card('',0,1.54,0,.8,.57)),lines=seq(19,i=>F.lines([],{k:1}));
 const X=i=>(i-(W.length-1)/2)*Math.min(1.19,9.4/W.length);
 const strength=()=>W[peak]+' · #'+peak+'　'+fmt(weights[peak]);
 function compute(){
 let s=examples[S.j];if(S.red)s=s.replace('小明的','小红的');
 R=infer(s);W=R.ids.map(i=>words[i]);S.i=Math.min(S.i,R.n-1);
 if(S.patch){
 const pos=R.att[2][3].at(-1).indexOf(Math.max(...R.att[2][3].at(-1))),val=infer(examples[0].replace('小狗','小猫')).X[2][pos];
 R=run(R.ids,{l:2,pos,val})
 }
 prob=best(R);weights=R.att[S.l][S.h][S.i];peak=weights.indexOf(Math.max(...weights));
 paths=W.map((_,j)=>arcline([X(j),-1.18],[X(S.i),1.25],.63));
 slots.forEach((o,i)=>{
 let b=vectors[i];o.visible=b.visible=i<R.n;if(!o.visible){lines[i].visible=false;return}
 let scale=Math.min(1,10.5/R.n);
 o.position.x=b.position.x=X(i);o.scale.x=b.scale.x=scale;
 o.set(W[i],{line:i===peak?C.c3:i===S.i?C.c1:C.c2,c:i===peak?C.c3:C.txt});
 b.set(i===S.i?'新向量':'v'+i,{line:i===S.i?C.c1:C.a('c2',.56),c:i===S.i?C.c1:C.mid});
 });
 K.labels([label('l',()=>strength(),()=>slots[peak].position,C.c3),label('r',()=>W[S.i]+' · 更新后',()=>vectors[S.i].position,C.c1)])
 }
 function paint(t){
 paths.forEach((p,i)=>{let line=lines[i],u=line.material.uniforms,a=weights[i];line.set(i<=S.i?[{p:p.slice(0,2+Math.ceil(34*t)),c:C.c3}]:[]);
 u.w.value=.88+8.2*a;u.k.value=K.dark?.68+.88*a:1;u.op.value=.28+.72*a})
 }
 function set(o){Object.assign(S,o);compute();save();K.build();motion(paint)}
 compute();paint(1);view(5.34,2.57,O,.19,1.29);K.floor.position.y=-2.2;
 return {pick:()=>examplesUI(j=>set({j,i:99,red:false,patch:false})),tap(e){let h=K.pick(e,slots.filter(o=>o.visible))[0];if(h)set({i:h.object.userData.i})},
 tools:()=>[range('main','点词或移到',0,R.n-1,1,S.i,i=>{K.stop();S.i=i;compute();paint(1);save();K.refresh()},i=>W[i])],
 panel:()=>[p('点下排词卡，观察它从哪些位置取信息。金线越粗，权重越大。'),choose('layer',['第 1 层','第 2 层','第 3 层'],S.l,l=>set({l})),choose('head',['头 1','头 2','头 3','头 4'],S.h,h=>set({h})),kv([['最关注',strength,'hl'],['权重和',()=>fmt(weights.reduce((a,b)=>a+b,0))],['下一词',()=>prob[0]+' '+pct(prob[1])]]),
 barPlot(70,(g,w,h)=>{weights.forEach((v,i)=>{g.fillStyle=i===peak?C.c3:C.c2;g.fillRect(i*w/R.n,51-46*v,w/R.n-2,46*v);g.fillStyle=C.mid;g.fillText(i,i*w/R.n,61)})}),
 !S.j?[two(btn('小狗看谁',()=>set({l:0,h:2,i:9}),'','dog'),btn('熊猫看谁',()=>set({l:0,h:2,i:4}),'','panda')),btn('“吃”在问谁？',()=>set({l:0,h:3,i:15}),'','who'),two(btn('问小明',()=>set({red:false,patch:false,l:2,h:3,i:15}),'','ming'),btn('问小红',()=>set({red:true,patch:false,l:2,h:3,i:15}),'','hong')),btn(S.patch?'撤销向量替换':'换入小猫句的第 2 层向量',()=>set({red:false,patch:!S.patch,l:2,h:3,i:15}),'','patch')]:null,
 tip('只能看自己和前文。第一层四个头偏好前方第 1、2、3、4 个词。第三层可能去读逗号后紧跟的位置，因为前面半句话的信息已汇到那里。'),
 S.patch?tip('只换第 2 层之后的一个向量，其余输入不动。资料记录的 300 次随机替换中，答案均随之改变。'):null,el('details',{},el('summary',{text:'展开计算式'}),p('权重 = softmax(q·k/√d + 距离偏好)。把各个 v 乘上权重再相加。'))]}
});
page(4,'逐层加工',{j:0,l:2},()=>{
 const discs=seq(4,i=>group()),Y=i=>i*1.38-2.1;
 let R,top3,tracks,ctl;
 const lanes=seq(4,i=>{
 const g=discs[i];g.position.set(-1.47,Y(i),0);
 const rim=F.path(seq(90,j=>[2.03*Math.cos(j*TAU/90),0,2.03*Math.sin(j*TAU/90)]),C.c2,{closed:true,par:g,w:1.32,k:.9});
 const v=F.lines([],{w:2.68,k:.89,par:g}),a=card('',2.06,Y(i),.14,3.32,.69,C.c2,.265);
 return {rim,v,a}
 });
 const active=F.mesh(new THREE.CylinderGeometry(2.02,2.02,.14,90),F.glass(C.c1,{op:.22}),K.root);
 const glow=F.path(seq(80,i=>[2.03*Math.cos(i*TAU/80),0,2.03*Math.sin(i*TAU/80)]),C.c1,{w:3,k:1.48,closed:true});
 const beam=F.lines([],{k:1.35,w:1.3,op:.7});
 function data(){
 R=infer(examples[S.j]);top3=seq(4,i=>top(peek(R,i),3));
 tracks=seq(4,i=>{let vec=R.X[i].at(-1),m=Math.max(...vec.map(Math.abs));return Array.from(vec,(v,j)=>{let a=j*TAU/64,r=1.9*Math.cos(a),z=1.9*Math.sin(a);return {p:[[.57*r,0,.57*z],[r,v/m*.43,z]],c:ramp(.5+.47*v/m)}})});
 lanes.forEach(({v,a},i)=>{v.set(tracks[i]);let [w,p]=top3[i][0];a.set('L'+i+'   '+w+'  '+Math.round(p*100)+'%',{line:i===S.l?C.c1:C.c2,c:i===S.l?C.c1:C.mid})});
 }
 function show(t){
 active.position.set(-1.47,Y(t),0);glow.position.copy(active.position);
 beam.set(seq(16,i=>{let a=TAU*i/16;return {p:seq(25,j=>[-1.47+1.1*Math.cos(a+j/29),Y(t*j/24),1.1*Math.sin(a+j/29)]),c:C.c1}}))
 }
 function set(l,j=S.j){let a=S.l;S.j=j;S.l=l;save();data();K.build();motion(t=>show(lerp(a,l,t)))}
 data();show(S.l);K.floor.position.y=-2.72;view(4.51,3.59,O,.32,1.2);
 K.labels([label('l',()=>'第 '+S.l+' 层',()=>[-3.47,Y(S.l),.2],C.c1)]);
 return {pick:()=>examplesUI(j=>set(0,j)),tools:()=>[btn('上一层',()=>set(Math.max(0,S.l-1)),'','prev'),btn('下一层',()=>set(Math.min(3,S.l+1)),'pri','next')],
 panel:()=>[safe(examples[S.j]),sec('在这一层直接猜'),...top3.map((items,i)=>el('div',{class:'tip',style:{opacity:i===S.l?'1':'.78'}},el('b',{text:'第 '+i+' 层　'+items[0][0]+' '+Math.round(100*items[0][1])+'%'}),el('div',{text:items.slice(1).map(([w,p])=>w+' '+pct(p)).join('　')}))),band([['末词向量 · '+words[R.ids.at(-1)],R.X[S.l].at(-1)]]),p('第 0 层倾向于复述末词。每层先用注意力收集信息，再用前馈网络加工。改写量加回原向量，称为残差连接。')]}
});
page(5,'猜下一个词',{j:2,t:1,counts:[],picked:-1},()=>{
 const X=i=>(i-2.5)*1.32;
 const bars=seq(6,i=>{
 let x=X(i),m=F.mesh(new THREE.BoxGeometry(.83,1,.84),F.glass(i?C.c2:C.c1,{op:.45})),test=F.mesh(new THREE.BoxGeometry(.22,1,.62),F.glass(C.c3,{op:.6})),edge=F.lines([],{k:i?1:1.54,w:2});
 let w=card('',x,-1.9,.18,1.18,.51,C.c2,.31),val=card('',x,0,0,1.14,.46,C.c2,.25);
 return {m,test,w,val,edge}
 });
 const sent=card('',-.76,2.45,0,6.25,.68,C.c2,.37),pick=card('',3.24,2.45,0,1.36,.72,C.c1,.4,C.c1);
 let R,items,probs;
 function data(){
 R=infer(examples[S.j]);probs=S.t<.02?words.map((w,i)=>+(i===best(R)[2])):soft(R.logits,S.t);items=top(probs,6);
 sent.set(examples[S.j]);pick.set(S.picked<0?'？':words[S.picked])
 }
 function show(t=1){
 let factor=2.84/Math.max(.25,items[0][1]);
 bars.forEach(({m,test,w,val,edge},i)=>{
 let [word,prob,id]=items[i],x=X(i),y=-1.35,h=Math.max(.005,factor*prob*t);
 m.position.set(x,y+h/2,0);m.scale.y=h;test.visible=S.counts.length>0;test.scale.y=Math.max(.001,factor*(S.counts[id]||0)/100*t);test.position.set(x+.53,y+test.scale.y/2,0);
 w.set(word);val.set(pct(prob),{c:i?C.txt:C.c1});val.position.y=y+h+.29;
 edge.set([{p:[[-.41,0],[-.41,h],[.41,h],[.41,0]].map(([dx,dy])=>[x+dx,y+dy,.43]),c:i?C.c2:C.c1}])
 });K.refresh()
 }
 function sample(n){let a=Array(words.length).fill(0);for(let i=0;i<n;i++){S.picked=Lm.pick(R.logits,S.t);a[S.picked]++}
 S.counts=n===1?[]:a;save();data();K.build();
 let i=items.findIndex(r=>r[2]===S.picked);motion(t=>{pick.position.set(lerp(i<0?0:X(i),3.24,t),lerp(i<0?0:bars[i].val.position.y,2.45,t),Math.sin(t*Math.PI));if(n>1)show(t)})
 }
 data();show();view(4.7,3.18,[0,.19,0],.32,1.28);K.floor.position.y=-2.33;
 K.labels([label('l','最高概率',()=>bars[0].val.position,C.c1)]);
 function temp(x){K.stop();pick.position.set(3.24,2.45,0);S.t=x;S.counts=[];S.picked=-1;data();show();save()}
 return {pick:()=>examplesUI(j=>{S.j=j;temp(S.t);K.build();motion(show)}),
 tools:()=>[range('main','温度',0,2,.05,S.t,temp),btn('抽一次',()=>sample(1),'pri','draw')],
 panel:()=>[p('高度表示概率。得分除以温度再做 softmax。温度为 0 时直接取最高分。'),kv(seq(3,i=>['第 '+(i+1)+' 名',()=>items[i][0]+' '+pct(items[i][1]),i?'':'hl']).concat([['其余合计',()=>pct(Math.max(0,1-items.slice(0,3).reduce((a,b)=>a+b[1],0)))]])),btn('连抽 100 次',()=>sample(100),'','hundred'),live(()=>S.counts.length?'金柱为抽中次数。'+S.counts.map((n,i)=>n?words[i]+' '+n:'').filter(Boolean).join(' · '):'抽到的词会飞到上方的句尾。'),S.j===2?tip('训练语料比例　'+Object.entries(stats.drink).map(([w,x])=>w+' '+100*x+'%').join('，')+'。模型没有直接获得比例，它是从句子里学出来的。'):null]}
});
page(6,'接着写',{j:-1,s:'奶奶的首都是',tokens:[],level:0,done:[],temp:0,msg:''},()=>{
 let R,pred,auto=false,moving=false;
 const cards=seq(40,i=>card('',0,0,0,.84,.59,C.c2,.31));
 const beams=F.lines([],{w:1.7,k:1.07,op:.76}),pulse=F.ball(O,.085,C.c1),guess=card('',0,-1.82,0,3.95,.79,C.c1,.43,C.c1);
 const route=[];
 function show(){
 let all=ids(S.s).concat(S.tokens).slice(0,40);
 R=run(all);pred=best(R);route.length=0;
 cards.forEach((o,i)=>{o.visible=i<R.n;if(!o.visible)return;
 const j=Math.floor(i/10),n=Math.min(10,R.n-j*10),x=(i%10-(n-1)/2)*Math.min(1.44,9/n);
 o.position.set(x,1.85-j*.78,0);o.set(words[R.ids[i]],{line:i>=ids(S.s).length?C.c1:C.c2});route.push(o.position.toArray())});
 guess.set('下一词　'+pred[0]+'  '+pct(pred[1]));
 const line=route.slice();line.push([0,-1.82,0]);beams.set([{p:line,c:C.c1}]);pulse.position.copy(cards[R.n-1].position);K.wake()
 }
 function start(s,j=-1,lv=S.level){
 K.stop();auto=moving=false;S.j=j;S.level=lv;S.s=s.trim()||'奶奶的首都是';S.tokens=[];S.msg='';show();save();K.build();motion(t=>guess.scale.setScalar(.8+.2*t))
 }
 const done=()=>R.n>=40||words[R.ids.at(-1)]==='。';
 function write(many=false){
 if(moving){auto=false;return}
 if(done())return K.toast('已到句号或 40 词上限');
 auto=many;moving=true;S.msg='';S.tokens.push(Lm.pick(R.logits,S.temp));show();save();K.build();
 const last=cards[R.n-1],end=last.position.clone(),path=route.map(V);path[path.length-1]=end;
 motion(t=>{last.position.copy(guess.position).lerp(end,t);let k=t*(path.length-1),i=Math.floor(k);pulse.position.copy(path[i]).lerp(path[i+1]||end,k-i)},()=>{moving=false;if(auto&&!done())write(true);else{auto=false;K.build()}},.64)
 }
 const tasks=['只替换 A 中一个词，让竹子概率大于 50%。','改动“小猫饿了，它想”，让它最可能接睡觉。','用一个非国家词补全“____的首都是”，仍让它答出首都。'];
 const base=[examples[0],examples[4],'中国的首都是'];
 function judge(){
 const text=K.$('[data-k=edit]').value.trim();if(!text)return;
 start(text);const [w,v]=pred,a=cut(text),b=cut(examples[0]),subject=text.replace(/的首都是$/,'');
 const ok=[a.length===b.length&&a.filter((v,i)=>v!==b[i]).length===1&&w==='竹子'&&v>.5,w==='睡觉',text.endsWith('的首都是')&&subject.length>0&&cut(subject).length===1&&!stats.groups.国家.includes(subject)&&stats.groups.首都.includes(w)][S.level];
 if(ok)S.done[S.level]=true;S.msg=ok?'通过':'再试试';save();K.build()
 }
 show();view(4.91,2.91,O,.29,1.23);K.floor.position.y=-2.55;
 K.labels([label('l','输入',()=>cards[0].position,C.c2),label('r','预测',()=>guess.position,C.c1)]);
 return {pick:()=>examplesUI((j,s)=>start(s,j)),tools:()=>[btn('接一个词',()=>write(),'pri','one'),btn(auto?'停下':'写到句号',()=>write(true),'','all')],
 panel:()=>[safe(S.s+S.tokens.map(i=>words[i]).join('')),kv([['最可能接',()=>pred[0]+' '+pct(pred[1]),'hl'],['词数（含开始）',()=>R.n+' / 40']]),two(btn('奶奶的首都',()=>start('奶奶的首都是'),'','gran'),btn('月亮的首都',()=>start('月亮的首都是'),'','moon')),tip('奶奶和月亮都没有首都。模型按上下文猜词，不会查证。概率再高也可能编造。'),sec('挑战 · '+S.done.filter(Boolean).length+' / 3'),choose('level',tasks.map((_,i)=>'第 '+(i+1)+' 关'+(S.done[i]?' ✓':'')),S.level,i=>start(base[i],-1,i)),p(tasks[S.level]),input('edit',S.s,start),btn('验证挑战',judge,'pri','judge'),S.msg?tip(S.msg+'　'+pred[0]+' '+pct(pred[1]),S.msg==='通过'?'ok':'no'):null,range('temp','续写温度',0,2,.1,S.temp,x=>{S.temp=x;save()})]}
});
const quiz=[["大模型每次计算，直接得到的是？",["词表里每个词的概率","一整段回答","数据库里的一条记录","一个分数"],0,"它一次只猜下一个词，一段话是反复猜出来的。",5],["词向量里，“小猫”和“小狗”靠得近，是因为？",["训练时它们常出现在相似的位置，向量被练得相近","工程师手工排好的","笔画相似","编号相邻"],0,"意思相近的词用法相近，训练会把它们的向量推到一起。",2],["注意力权重的作用是？",["决定从前面每个词那里取多少信息","给词排序","删掉不重要的词","检查语法"],0,"权重加起来是 1，权重大的取得多。",3],["把温度调高，会怎样？",["冷门的词更容易被选中","答案更准确","计算更快","词表变大"],0,"温度把概率拉平，结果更多样，也更容易离谱。",5],["它说出“奶奶的首都是伦敦”，最合适的解释是？",["它按句子的样子接了一个像样的词，并不知道真假","它查到了资料","它故意骗人","温度太高"],0,"即使温度是 0，它也会这样答。",6],["句子写得更长时，模型怎么接下一个词？",["把前面所有词（在长度上限以内）重新看一遍再猜","只看最后一个词","只看第一个词","不用再算"],0,"每接一个词，都要带着前面的词再算一次。真实系统会把算过的结果存起来，省掉重复的部分。",6]].map(([q,o,a,e,i])=>({q,o,a,e,go:"s"+i}));
K.start({key:"codex.language.v1",pages,quiz,about:"<p>人工智能　/　下一词预测实验。拖动舞台可旋转，滚轮或双指缩放。左右方向键翻页，H 切换纯画面。进度保存在本机。</p><p>这个训练用小模型只读过项目自写的十来种句子模板。真实大模型使用相似的骨架，词表有几万到几十万项，参数可达几十亿到上万亿。第一层的四个头在训练开始时已给定偏好，分别倾向前方第 1、2、3、4 个词。推理在浏览器本地完成。</p>",credit:""});
})();
