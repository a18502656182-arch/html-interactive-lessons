const records=def.map((d,i)=>({u:d.u,o:0,p:d.param[5],z:aux[i][5],step:3,save:null,done:false,answer:null})),cache=[],params=()=>def[idx],get=()=>{let r=calc(idx,S.u,S.p,S.o,S.z);if(idx===0&&S.manual&&S.dragV){r.v=S.dragV;r.b=-r.s*flux(r.x,da)*r.v*1e6*r.z/24;return r}if(S.manual){r.b=r.d=0;if(idx===3)r.speed=r.a=0;r.v=0}return r},find=k=>document.querySelector('[data-k="'+k+'"]');
const config={order:def.map((_,i)=>i),items:def.map((d,i)=>({title:d.title,note:d.note,p:d.param[5],o:+(i===5),u:d.u,question:[d.question[0],seq(4,j=>d.question[1][(4+j-[1,3,0,2,1,2][i])%4]),[1,3,0,2,1,2][i],d.question[3]]}))};
let edits=defaults.items?defaults:structuredClone(config),info=()=>edits.items[idx],phase=()=>{let u=S.u;if(idx===4)return Math.round(u*4)%4; if(idx===1)return Math.round(u*4)%4;if(idx===5)return u<.01?0:u<sqrt(2.4/9.81)/get().T?1:u<.58?2:3;return u<.003?0:u<.4?1:u<=.6?2:3};
const activePoint=i=>idx===4||idx===1?abs((S.u===1?0:S.u)-i*.25)<.00006:phase()===i;
const statusText=r=>[
()=>abs(r.b)<.01?'电动势为零':(r.b>0?'正向电动势':'负向电动势'),
()=>abs(r.a)<.001?'感应电流为零':r.a>0?'左环逆时针':'左环顺时针',
()=>abs(r.b)<.001?'副边电压为零':r.b>0?'副边正电压':'副边负电压',
()=>r.o?'开路无电流':abs(r.b)<.001?'棒已静止':r.b<0?'磁力向左':'磁力向右',
()=>f(r.u*360,0)+'° · '+(r.b>1e-6?'正半周':r.b< -1e-6?'负半周':'电压过零'),
()=>r.b>=1.2?'两侧已接住':r.a>=1.2?'铜管内仍在下落':'同步计时'
][idx]();
let bar,timeLabel,drawers,angles=0,oldPhase=-1,hoverObj,drag,camDrive=false,stopReason='',shotMode=false,inkMode=false,selectedShot=false,autoLoop=false;
const cam=(z=focus,cut=false)=>{let [th,ph,x,y,a,r,w]=(z?params().zoom:params().view);if(!z&&idx===0){x=-.35;y=-.28;w=5.06;r=3.29;th=.50}if(defaults.pane!=null&&!z){w*=1.13;x-=.18}if(shotMode&&z){let d=params().view;r=lerp(r,d[5],.69);w=lerp(w,d[6],.69);x=lerp(x,d[2],.61);y=lerp(y,d[3],.61);th=lerp(th,d[0],.55)}K.view({th,ph,tg:[x,y,a],r,w},cut);drawInset(get())};
function paint(){let r=get();if(shotMode)caption(r);drawInset(r);sceneObj.update(r);sceneObj.face?.();bar?.set(S.u);sceneObj.layers.forEach(o=>o.visible=layer);
if(timeLabel)timeLabel.textContent=f(r.t,2)+' / '+f(r.T,2)+' s';
let j=phase();if(idx===1||idx===4||j!==oldPhase)document.querySelectorAll('.phase button').forEach((b,i)=>b.classList.toggle('on',activePoint(i)));if(j!==oldPhase){oldPhase=j;if(cinematic&&run){focus=j===1||j===2;cam();if(find('zoom'))find('zoom').textContent=focus?'全景':'特写'}}
updateStudio(r);K.touch()}
function showTab(n){let y=tab===n?$('#panel').scrollTop:0;tab=n;clearHover();K.build();$('#panel').scrollTop=y;oldPhase=-1;paint()}
function setPlay(b){run=b;let n=find('run');if(n){n.textContent=b?'Ⅱ 暂停':'▶ 播放';n.setAttribute('aria-label',b?'暂停':'播放')}if(b&&cinematic){oldPhase=-1;paint()}K.wake()}
function halt(){K.stop();setPlay(false)}
function play(){if(run){setPlay(false);return}K.stop();S.manual=false;if(S.u>=.99999)S.u=0;setPlay(true)}
function seek(u,anim=false){halt();S.manual=false;let old=S.u;let fn=t=>{S.u=clamp(t,0,1);paint()};if(anim)scrub(old,u,fn,null,.62);else fn(u)}
function adjust(k,a){halt();S[k]=a;S.answer=null;regraph();paint();K.wake()}
function toggle(o){adjust('o',o);showTab(tab)}
function next(dir){let stops=[...params().st.map(a=>a[1]),1];if(dir<0)stops.reverse();let dest=stops.find(x=>(x-S.u)*dir>.003);seek(dest??(dir>0?1:0),true)}
function toolset(){
timeLabel=el('span',{class:'time'});
bar=slider({id:'time',label:'时间',min:0,max:1,step:.0001,value:S.u,on:x=>seek(x)});
let speed=btn(rate+'×',()=>{rate=rate===1?2:rate===2?.5:1;speed.textContent=rate+'×'},'','speed');speed.title='播放速度，不改变实验条件';
const phaseBtns=el('div',{class:'phase'},...params().st.map(([name,u],i)=>btn(name,()=>seek(u,true),activePoint(i)?'on':'','st'+i)));
let controls=el('div',{class:'transport'},btn('▶ 播放',play,'pri','run'),btn('‹',()=>next(-1),'','prev'),bar,btn('›',()=>next(1),'','next'),timeLabel,speed,btn('↻',()=>{seek(0);focus=false;cam()},'','rewind'));
for(let [key,title] of [['prev','上一步'],['next','下一步'],['rewind','回到起点']]){let b=controls.querySelector('[data-k='+key+']');b.title=title;b.ariaLabel=title}
controls.querySelector('[data-k=run]').textContent=run?'Ⅱ 暂停':'▶ 播放';timeLabel.textContent=f(get().t)+' / '+f(get().T)+' s';
return [el('div',{class:'dock'},phaseBtns,controls)]}
let graphData=null;
function regraph(){let series=(p,o,z)=>seq(201,i=>calc(idx,i/200,p,o,z));let now=series(S.p,S.o,S.z),old=S.save?series(S.save.p,S.save.o,S.save.z):[];let limit=k=>Math.max(...now.concat(old).map(z=>abs(z[k])),.001);graphData={now,old,lim:[limit('a'),limit('b')]};if(idx===1||idx===5)graphData.lim[1]=graphData.lim[0]=Math.max(...graphData.lim)}
function graph(h=innerHeight>900?195:148){
let c=chart(h,(g,w,h)=>{
let {now,old,lim}=graphData,each=(h-22)/2,left=45,right=w-10,end=Math.max(now[0].T,old[0]?.T||0),X=t=>left+t/end*(right-left),q=get();
for(let j=0;j<2;j++){
let k=j?'b':'a',color=j?C.c1:C.c2,base=each*(j+.5),hy=each*.405,Y=r=>base-r[k]/lim[j]*hy;
g.font='11px Consolas,monospace';g.textAlign='right';g.fillStyle=C.mid;
g.fillText(f(lim[j],lim[j]>=100?0:lim[j]<1?2:1),left-7,base-hy+5);g.fillText('0',left-7,base+4);
for(let y of [base,base-hy,base+hy])stroke(g,[[left,y],[right,y]],y===base?C.line:C.faint,.85);
if(old.length){g.setLineDash([3,4]);stroke(g,old.map(r=>[X(r.t),Y(r)]),C.mid,1.5);g.setLineDash([])}
stroke(g,now.map(r=>[X(r.t),Y(r)]),color,2.2);if(!S.manual){if(j===0&&[0,2,4].includes(idx)){let slope=idx===2?q.z*q.d/q.T:-q.b,hx=.082*q.T;g.save();g.beginPath();g.rect(left,0,right-left,each);g.clip();stroke(g,[-1,1].map(s=>[X(q.t+hx*s),Y({a:q.a+hx*s*slope})]),C.c3,1.7);g.restore()}disk(g,X(q.t),Y(q),4,color);disk(g,X(q.t),Y(q),1.6,C.txt)}
}
stroke(g,[[X(q.t),2],[X(q.t),h-22]],C.line,1);g.textAlign='center';g.fillStyle=C.mid;
for(let j=0;j<5;j++){let t=end*j/4;stroke(g,[[X(t),3],[X(t),h-22]],C.faint,.65);g.fillText(j===4?f(t,2)+'s':f(t,2),X(t)-(j===4?13:0),h-5)}
});
let scrub=e=>{let r=c.getBoundingClientRect();seek((e.clientX-r.left-45)/(r.width-55)*Math.max(get().T,S.save?graphData.old[0].T:0)/get().T)};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);scrub(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))scrub(e)};c.title='沿曲线拖动，还原实验时刻';return c}
function number(a){return f(a,abs(a)>100?1:abs(a)>1?2:3)}
function pair(){let z=params().lab;return el('div',{class:'stats'},...[0,1].map(i=>el('div',{},el('small',{text:z[i*2]+'  /  '+z[i*2+1]}),el('b',{},K.L(()=>number(i?get().b:get().a))))))}
function paramsUI(){
let [label,unit,min,max,step]=params().param;
return [seg(params().opt.map((x,i)=>[i,x]),S.o,toggle,'switch'),slider({label,id:'param',min,max,step,value:S.p,fmt:x=>+x.toFixed(3)+' '+unit,on:x=>adjust('p',x)})]}
function comparison(){
let saved=S.save;return [two(btn(saved?'更新对照':'保留本次曲线',()=>{S.save={p:S.p,o:S.o,u:S.u,z:S.z};regraph();showTab(tab)},'','savecurve'),btn(saved?'清除对照':'记录读数',()=>{if(saved){S.save=null;regraph();showTab(tab)}else logPoint()},'','compare')),
saved?el('div',{class:'describe'},K.L(compareText),act('恢复条件 A',()=>{Object.assign(S,saved);S.manual=false;halt();regraph();showTab(0)})):null]}
function logPoint(){let r=get();(S.list??=[]).push([r.p,r.o,r.t,r.a,r.b,r.u,S.manual,r.z]);if(S.list.length>20)S.list.shift();let st=$('#panel').scrollTop;showTab(tab);$('#panel').scrollTop=st;toast('已记录，可在实验记录中查看')}
function explain(){
let q=params();return [p(esc(info().note)),pair(),graph(),el('div',{class:'readout'},K.L(()=>S.manual?(S.dragV?'手动测速':'手动静止 · 图为预设轨迹'):statusText(get())),el('span',{text:'拖图回看'})),...paramsUI(),extraControls(),...comparison(),two(act("关键帧对照",checkpoints,"frames"),act("关键瞬间重放",present,"replay")),btn('实验记录  ·  '+(S.list?.length||0)+' 条',recordsView,'','records'),layer?el('small',{class:'descLegend',text:['橙至蓝曲线为磁场线，金箭头由 N 极指向外侧。图上金色切线的斜率取负，即下图读数。','蓝箭头表示外磁场。橙环与金箭头表示环流及其方向。','上图金线表示原电流切线。弧线为等效磁极对的外场示意，亮度随原电流变化。橙箭头表示副电压参考读数的正负。','蓝箭头表示磁场，金箭头表示电流，橙箭头表示安培力。蓝色区域对应磁通面积。','上图金线为磁通链的切线。红极为 N，蓝极为 S。蓝箭头表示磁场，金箭头表示线圈正法向。','金点标出磁铁中心的高度。剖视时橙环与箭头表示涡流方向。'][idx]}):null,tip(q.law),el('p',{class:'describe',text:modelText(idx,S.z)})]}
function recordsView(){
let z=params().lab,rows=S.list||[];let table=el('table',{class:'rec',html:'<tr><th>条件</th><th>t / s</th><th>'+z[0]+' / '+z[1]+'</th><th>'+z[2]+' / '+z[3]+'</th></tr>'+rows.map(([p,o,t,a,b])=>'<tr><td>'+p+params().param[1]+' · '+params().opt[o]+'</td><td>'+f(t,3)+'</td><td>'+number(a)+'</td><td>'+number(b)+'</td></tr>').join('')});
table.querySelectorAll('tr:not(:first-child)').forEach((tr,i)=>tr.onclick=()=>{let [p,o,t,a,b,u,manual,z]=rows[i];halt();Object.assign(S,{p,o,u,manual,z});K.close();regraph();showTab(0)});K.modal(h2('','实验记录'),p('本页保留最近 20 次读数，点击行可还原条件与时刻。'),table,two(btn('记录此刻',()=>{logPoint();recordsView()},'pri'),btn('清空',()=>{S.list=[];showTab(tab);recordsView()}),btn('关闭',K.close)))}
function setBoard(j){S.step=j;S.open=Math.max(S.open??3,j);if(j<0)S.open=-1;let st=$('#panel').scrollTop;showTab(1);$('#panel').scrollTop=st;flash(j)}
function legacySlate(){
return [fx(idx===2&&S.o?'ℰ₂ = + M dI₁ / dt':params().eq),el('div',{class:'slate'},...board(get()).map(([t],j)=>{let open=j<=S.step;return el('button',{class:(open?'opened ':'')+(j===S.step?'current':''),'data-k':'line'+j,onclick:()=>setBoard(j)},el('span',{text:'0'+(j+1)+'　'+t}),open?el('strong',{},K.L(()=>board(get())[j][1])):el('em',{text:'点击揭晓'}),open?el('small',{},K.L(()=>board(get())[j][2])):null)})),two(btn('隐藏推导',()=>setBoard(-1),'','hide'),btn(S.step===3?'从头演算':'下一步',()=>setBoard((S.step+1)%4),'pri','reveal')),two(btn('全部展开',()=>setBoard(3)),btn('画笔批注',pen,'','ink')),two(act('定位这一步',()=>{let q=[[0,.5,.28,.72],[0,.5,.25,.25],[0,.2,.5,.8],[0,.2,.8,.2],[0,.5,.25,.75],[.08,.15,.28,.39]][idx][Math.max(0,S.step)];seek(q,true)},'locate'),act('全景 / 特写',()=>{focus=!focus;cam();build()})), ...paramsUI(),tip(params().law),p(modelText(idx,S.z))]}
function task(){
let d=params();return [two(act('先预测',()=>check('pred'),'predict'),act('学习记录',report)),btn('连线 · 排序 · 绘图 · 组装',practices,'','moreTasks'),sec('操作挑战'),p(d.task),pair(),...paramsUI(),btn('检验当前状态',()=>{halt();let ok=d.test(get());markSkill('操作',ok);S.answer=ok?d.why:feedback(get())+' '+d.hint;S.done=ok;S.tried=true;if(!ok)S.issue=true;setPlay(false);showTab(2)},'pri','judge'),S.answer?tip((S.done?'已达成　':'再试试　')+esc(S.answer),S.done?'ok':'y'):null,
two(act('解释自评',reflect),act('迁移判断',()=>check('transfer'),'transfer')),sec('课堂抽问'),p(esc(info().question[0])),btn('揭晓答案与原因',()=>{let q=info().question;K.modal(h2('','课堂抽问'),p(esc(q[0])),fx(esc(q[1][q[2]]),'s'),tip(esc(q[3])),btn('返回',K.close))}),p('选择「自测」可完成全课选择题。'+(edits.id?'教师编辑版。':'题目为原创练习。'))]}
function oldSide(){drawers=seg([[0,'实验'],[1,'板书'],[2,'练习']],tab,showTab,'tab');return [drawers,h2('0'+(edits.order.indexOf(idx)+1),esc(info().title)),...[explain,slate,task][tab]()]}
function oldTopTools(){return el('div',{class:'headtools'},btn(focus?'全景':'特写',()=>{focus=!focus;cam();build()},'','zoom'),btn('视图',viewOptions,'','view'),btn('画笔',pen,'','pen'))}
function flash(j){if(j<0)return;let obj=sceneObj.zoom?.[j];if(!obj)return;let meshes=[];obj.traverse(m=>{if(m.material?.emissive&&!meshes.includes(m.material))meshes.push(m.material)});let id=++angles;const old=meshes.map(m=>m.emissive.clone());meshes.forEach(m=>m.emissive.copy(F.col(C.c3)).multiplyScalar(.28));K.wake();setTimeout(()=>{meshes.forEach(m=>m.emissive.set(0));K.wake()},650)}
function hit(e){if(shotMode)return 0;let obj=sceneObj;if(toggles.meter&&pick(e,[obj.meter.dial]))return 3;if(obj.dot){let p=K.project(obj.dot.getWorldPosition(v()));if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<20)return 1}
if(pick(e,obj.hits))return 1;if(obj.extra&&pick(e,obj.extra))return 2;return 0}
function clearHover(){if(hoverObj){hoverObj.forEach(m=>glow(m,false));hoverObj=null}$('#gl').style.cursor='grab';$('#toast').classList.remove('show')}
function hover(e){let n=hit(e);if(!n){clearHover();return}
if(n===3){clearHover();hint('指针表 · 点击放大查看量程与读数');return}let z=n===1?sceneObj.hits:sceneObj.extra;if(hoverObj===z)return;clearHover();hoverObj=z;z.forEach(m=>glow(m,true));hint((sceneObj.hints||['磁铁 · 左右拖动，松开后观察电动势','铜线圈 · 点击查看磁通链推导'])[n-1]);if(innerWidth>700){let b=$('#toast');b.style.width='max-content';b.style.left=clamp(e.clientX,b.offsetWidth/2+10,innerWidth-b.offsetWidth/2-10)+'px';b.style.top=clamp(e.clientY+26,65,innerHeight-110)+'px'}}
function page(i){return {t:def[i].t,init(){idx=i;S=records[i];run=false;tab=1;focus=false;drag=null;oldPhase=-1;stageG=cache[i]?.g||group();root.add(stageG);
if(!cache[i]){sceneObj=shop[i]();addInstrument(i,sceneObj);cache[i]={g:stageG,sceneObj,floor:K.floor.position.y}}else{sceneObj=cache[i].sceneObj;K.floor.position.y=cache[i].floor}
K.labels(sceneObj.labels);regraph();paint();cam(focus,true);$('#gl').onpointerleave=clearHover;updateStage();},
leave(){halt();clearHover();if(inkMode)pen();stageG.removeFromParent()},tools:toolset,panel:side,pick:topTools,hover,play,key(d){next(d);return true},
frame(dt){if(workTick){workTick(dt);return}sceneObj.face?.();followNotes();if(run){S.u+=dt*rate/9;if(S.u>=1){S.u=autoLoop?S.u%1:1;if(!autoLoop)setPlay(false)}paint()}},
down(e){let n=hit(e);if(!n)return false;clearHover();halt();lastHand=e.timeStamp;lastPos=get().x;drag={x:e.clientX,y:e.clientY,h:S.u,n,m:0,at:e.timeStamp};return true},
move(e,dx,dy){if(!drag)return;drag.m+=abs(dx)+abs(dy);if(drag.n!==1||drag.m<3)return;S.manual=false;let delta=(idx===5?e.clientY-drag.y:e.clientX-drag.x)/Math.max(150,K.free().w*.57);if(idx===0||idx===3){
let sign=idx===0?-1:1,h=clamp(arc(drag.h)+delta*sign*1.4,0,1),t=.4*Math.acos(1-2*h)/PI;if(idx===0){handMove(h,e.timeStamp,sign*dx>=0);return}S.u=sign*dx>=0?t:1-t;
}else S.u=clamp(drag.h+delta,0,1);paint()},
up(){if(!drag)return;if(drag.m<4){if(embedded&&!sceneObj.toggle){drag=null;return}if(drag.n===3){if(!embedded)meterView();drag=null;return}if(drag.n===2&&idx===0&&tab===0)flipMagnet();else if(drag.n===2)setBoard(idx===0?1:2);else if(sceneObj.toggle)toggle(1-S.o);else if(idx===0)flipMagnet();else play()}else if((idx===0||idx===3)&&drag.n===1){S.manual=true;S.dragV=0;paint()}drag=null}
}}

