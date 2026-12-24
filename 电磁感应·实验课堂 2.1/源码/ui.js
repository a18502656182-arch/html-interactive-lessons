const records=def.map((d,i)=>({u:d.u,o:0,p:d.param[5],z:aux[i][5],step:0,save:null,done:false,answer:null})),cache=[],params=()=>def[idx],find=k=>document.querySelector('[data-k="'+k+'"]');
const config={order:def.map((_,i)=>i),items:def.map((d,i)=>({title:d.title,note:d.note,p:d.param[5],o:+(i===5),u:d.u,question:[d.question[0],seq(4,j=>d.question[1][(4+j-[1,3,0,2,1,2][i])%4]),[1,3,0,2,1,2][i],d.question[3]]}))};
let edits=defaults.items?defaults:structuredClone(config),info=()=>edits.items[idx];
const statusText=r=>[
()=>abs(r.b)<.0005?'电动势为零':(r.b>0?'正向电动势':'负向电动势'),
()=>abs(r.a)<.001?'感应电流为零':r.a>0?'左环逆时针':'左环顺时针',
()=>abs(r.b)<.001?'副边电压为零':r.b>0?'副边正电压':'副边负电压',
()=>r.o?'开路无电流':abs(r.b)<.001?'棒已静止':r.b<0?'磁力向左':'磁力向右',
()=>f(r.u*360,0)+'° · '+(r.b>1e-6?'正半周':r.b< -1e-6?'负半周':'电压过零'),
()=>r.b>=1.2?'两侧已接住':r.a>=1.2?'铜管内仍在下落':'同步计时'
][idx]();
let graphData=null;
function regraph(){let series=(p,o,z)=>seq(201,i=>calc(idx,i/200,p,o,z));let now=series(S.p,S.o,S.z),old=S.save?series(S.save.p,S.save.o,S.save.z):[];let limit=k=>Math.max(...now.concat(old).map(z=>abs(z[k])),.001);graphData={now,old,lim:[limit('a'),limit('b')]};if(idx===1||idx===5)graphData.lim[1]=graphData.lim[0]=Math.max(...graphData.lim)}
function graph(h=innerHeight>900?195:148){
let c=chart(h,(g,w,h)=>{
let {now,old,lim}=graphData,each=(h-22)/2,left=55,right=w-10,end=Math.max(now[0].T,old[0]?.T||0),X=t=>left+t/end*(right-left),q=get();
for(let j=0;j<2;j++){
let k=j?'b':'a',color=j?C.c1:C.c2,base=each*(j+.5),hy=each*.405,Y=r=>base-r[k]/lim[j]*hy;
g.font='15px Consolas,monospace';g.textAlign='right';g.fillStyle=C.mid;
g.fillText(f(lim[j],lim[j]>=100?0:lim[j]<1?2:1),left-7,base-hy+5);g.fillText('0',left-7,base+4);
for(let y of [base,base-hy,base+hy])stroke(g,[[left,y],[right,y]],y===base?C.line:C.faint,.85);
if(old.length){g.setLineDash([3,4]);stroke(g,old.map(r=>[X(r.t),Y(r)]),C.mid,1.5);g.setLineDash([])}
stroke(g,now.map(r=>[X(r.t),Y(r)]),color,2.2);if(!S.manual){if(j===0&&[0,2,4].includes(idx)){let slope=idx===2?q.z*q.d/q.T:-q.b,hx=.082*q.T;g.save();g.beginPath();g.rect(left,0,right-left,each);g.clip();stroke(g,[-1,1].map(s=>[X(q.t+hx*s),Y({a:q.a+hx*s*slope})]),C.c3,1.7);g.restore()}disk(g,X(q.t),Y(q),4,color);disk(g,X(q.t),Y(q),1.6,C.txt)}
}
stroke(g,[[X(q.t),2],[X(q.t),h-22]],C.line,1);g.textAlign='center';g.fillStyle=C.mid;
for(let j=0;j<5;j++){let t=end*j/4;stroke(g,[[X(t),3],[X(t),h-22]],C.faint,.65);g.fillText(j===4?f(t,2)+'s':f(t,2),X(t)-(j===4?13:0),h-5)}
});
let scrub=e=>{let r=c.getBoundingClientRect();seek((e.clientX-r.left-55)/(r.width-65)*Math.max(get().T,S.save?graphData.old[0].T:0)/get().T)};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);scrub(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))scrub(e)};c.title='沿曲线拖动，还原实验时刻';return c}
function number(a){return f(a,abs(a)>100?1:abs(a)>1?2:3)}
function logPoint(){let r=get();(S.list??=[]).push([r.p,r.o,r.t,r.a,r.b,r.u,S.manual,r.z]);if(S.list.length>20)S.list.shift();let st=$('#panel').scrollTop;showTab(tab);$('#panel').scrollTop=st;toast('已记录，可在实验记录中查看')}
function recordsView(){
let z=params().lab,rows=S.list||[];let table=el('table',{class:'rec',html:'<tr><th>条件</th><th>t / s</th><th>'+z[0]+' / '+z[1]+'</th><th>'+z[2]+' / '+z[3]+'</th></tr>'+rows.map(([p,o,t,a,b])=>'<tr><td>'+p+params().param[1]+' · '+params().opt[o]+'</td><td>'+f(t,3)+'</td><td>'+number(a)+'</td><td>'+number(b)+'</td></tr>').join('')});
table.querySelectorAll('tr:not(:first-child)').forEach((tr,i)=>tr.onclick=()=>{let [p,o,t,a,b,u,manual,z]=rows[i];halt();Object.assign(S,{p,o,u,manual,z,dragV:0});K.close();regraph();showTab(2)});K.modal(h2('','实验记录'),p('本页保留最近 20 次读数，点击行可还原条件与时刻。'),table,two(btn('记录此刻',()=>{logPoint();recordsView()},'pri'),btn('清空',()=>{S.list=[];showTab(tab);recordsView()}),btn('关闭',K.close)))}
const slow=[1,1,1,1,4,1],speedText=i=>slow[i]===1?'实时':'慢放 '+slow[i]+' 倍';
let isTeacher=false,drag=null,hoverObj,inkMode=false,clockStart=0,anchor=0,stopAt=1,total=0,bar,timeLabel,hand=[];
const unlocked=()=>embedded||!!S.pred,canDrag=()=>[0,3,4].includes(idx)&&(embedded||tab===1||tab===2);
function get(){if(tab===3&&S.snap&&!embedded)return S.snap;
let r=calc(idx,S.u,S.p,S.o,S.z);if(S.manual&&idx===0){r.v=S.dragV||0;r.b=-r.s*flux(r.x,da)*r.v*1e3*r.z/24}
if(S.manual&&idx===3)r.a=r.b=r.d=r.speed=r.work=r.heat=0;return r}
function cam(z=focus,cut=false){
let [th,ph,x,y,a,r,w]=(z?params().zoom:params().view);
if(z){r=Math.max(r,[2.49,2.24,2.38,2.63,2.86,2.93][idx]);w=Math.max(w,[3.52,3.18,3.65,3.8,3.92,2.68][idx]);if(idx===4){x=-.22;y=-.32;th=.81}}
if(!z){x=-.44;y=[-.36,-.35,-.36,-.29,-.35,0][idx];if(idx===1)th=.25;if(idx===0){th=.68;w=4.96;r=3.05}if(idx===5)x=0;if(embedded){w*=1.20;r*=1.27}}
K.view({th,ph,tg:[x,y,a],r,w},cut);drawInset(get())}
function paint(){
let r=get();sceneObj.update(r);sceneObj.face?.();bar?.set(S.u);
sceneObj.layers.forEach(m=>m.visible=layer&&unlocked());syncExtra(r);
for(let t of sceneObj.meters){t.m.visible=t.cables.visible=toggles.meter;t.needle.visible=unlocked();t.show(r[t.key])}
let jump=$('.transport select');if(jump){let at=params().st.find(([,u])=>abs(r.u-u)<.00005);jump.options[0].text=at?at[0]:'关键帧'}
if(timeLabel)timeLabel.textContent=f(r.t,3)+' / '+f(r.T,3)+' s';
let pos=$('#distance');if(pos&&idx===0)pos.set(r.x*4);drawInset(r);K.touch()}
function renderStep(){clearHover();build();resize();$('#panel').scrollTop=0;paint();projectNotes(true)}
function showTab(n){
halt();if(!unlocked())n=0;
if(n===3&&tab!==3){S.snap={...get()};S.step=0}
if(tab===3&&n!==3&&S.manual)S.dragV=0;
tab=S.mode=n;renderStep()}
function advance(now){
if(!run)return;
let u=anchor+Math.max(0,now-clockStart)/1000/slow[idx]/get().T;total=u-anchor;
if(idx===4)S.u=u%1;else{S.u=Math.min(stopAt,u);if(u>=stopAt)setPlay(false)}
paint()}
function setPlay(b){
run=b;let n=find('run');if(n)n.textContent=b?'Ⅱ 暂停':'▶ 播放';K.wake()}
function halt(){if(run)advance(performance.now());K.stop();setPlay(false)}
function startMotion(end=1){S.manual=false;S.answer=null;anchor=S.u;total=0;stopAt=end;clockStart=performance.now();setPlay(true);paint()}
function play(){if(!embedded&&![1,2].includes(tab))return;if(run){halt();return}if(S.u>=.999999)S.u=0;startMotion()}
function primary(on){halt();let h=get().h;
if(on&&h>=.999999||!on&&h<=.000001){S.u=on?.5:1;paint();return}
let u=.4*Math.acos(1-2*h)/PI;S.u=on?u:1-u;startMotion(on?.5:1)}
function seek(u){if(tab===3)return;halt();S.manual=false;S.u=clamp(u,0,1);S.answer=null;paint()}
function adjust(k,a){let active=run,end=stopAt;halt();S[k]=a;S.answer=null;regraph();if(active)startMotion(end);else paint()}
function toggle(){adjust('o',1-S.o);renderStep()}
function handMove(x,tm){
if(!hand.length)hand.push([tm-16,get().x]);let prev=hand.at(-1);if(tm<=prev[0])tm=prev[0]+.5;
hand.push([tm,x]);while(hand.length>2&&hand[1][0]<=tm-150)hand.shift();
let [t,a]=hand[0],[b,y]=hand[1],cut=Math.max(tm-150,t);
a=lerp(a,y,(cut-t)/(b-t));S.dragV=(x-a)*1000/(tm-cut);
S.vel=S.dragV;S.motionAt=performance.now();S.manual=true;S.answer=null;
let h=clamp((far-x)/(far-near),0,1),u=.45*Math.acos(1-4*Math.min(h,1-h))/PI;S.u=h===.5?.5:h<.5?u:1-u;paint()}
function toolset(){
bar=timeLabel=null;
if(tab===3)return [el('div',{class:'dock frozen'},el('div',{class:'time',text:'板书定格　t = '+f(S.snap.t,3)+' s'+(S.manual?' · 手动状态':'')+'　　 / 　　关键帧对照 · 预设轨迹'}),compareFrames())];
if(tab!==1&&tab!==2)return [];
timeLabel=el('span',{class:'time'});bar=slider({id:'time',label:'实验时间',min:0,max:1,step:.0001,value:S.u,on:seek});
let select=el('select',{'aria-label':'定位关键帧',onchange:e=>{seek(+e.target.value);e.target.selectedIndex=0}},el('option',{text:'关键帧',disabled:true,selected:true}),...params().st.map(([t,u])=>el('option',{value:u,text:t})));
return [el('div',{class:'dock'},el('div',{class:'transport'},btn(run?'Ⅱ 暂停':'▶ 播放',play,'','run'),bar,timeLabel,el('span',{class:'speed',text:speedText(idx)}),select))]}
function inputs(){
let sliders=[params().param,aux[idx]].map(([label,unit,min,max,step],j)=>{let k=j?'z':'p';return slider({id:j?'secondary':'param',label,min,max,step,value:S[k],fmt:x=>+x.toFixed(3)+' '+unit,on:x=>adjust(k,x)})});
let sw=idx===2?two(act('接通原电流',()=>primary(true),'on'),act('断开原电流',()=>primary(false),'off')):act(['反转磁铁',S.o?'断开右环':'接通右环','',S.o?'闭合回路':'断开回路','反转磁场',S.o?'还原管壁':'剖开管壁'][idx]+'　·　'+params().opt[S.o],toggle,'switch');
if(!idx){let pos=slider({id:'pos',label:'磁铁中心位置',min:-12.48,max:12.48,step:.01,value:get().x*4,fmt:x=>f(x)+' cm',on:x=>{halt();handMove(x/4,performance.now())}});pos.id='distance';pos.input.onpointerdown=()=>hand=[[performance.now(),get().x]];pos.input.onchange=()=>hand=[];sliders.push(pos)}
return [sw,...sliders]}
function readouts(){
let lab=params().lab,q=idx===1?['左环电流','mA','右环缺口电压','mV']:idx===5?['开槽管计时','s','完整管计时','s']:lab;
let box=el('div',{class:'stats'},...[0,1].map(j=>el('div',{},el('small',{text:q[j*2]+' / '+q[j*2+1]}),el('b',{},K.L(()=>{let r=get();return number(idx===5?(j?r.t:Math.min(r.t,sqrt(2.4/9.81))):idx===1&&j?r.gap:j?r.b:r.a)})))));
let out=[box,el('div',{class:'readout'},K.L(()=>{let r=get();return (sceneObj.meters.some(t=>abs(r[t.key])>t.range)?'超量程 · ':'')+(idx===1?'右环电流 '+number(r.b)+' mA　'+(r.o?'已闭合':'开路'):statusText(r))}))];
if(idx===3||idx===5)out.push(el('div',{class:'gauges'},...(idx===3?['外力功率','发热功率']:['开槽管速度','完整管速度']).map((t,j)=>el('div',{},K.L(()=>{let r=get(),P=idx===3,n=P?(j?r.heat:r.work):(j?r.vs:r.vf),max=P?20*r.z*r.z*r.p*r.p:j?r.vt:sqrt(2.4*9.81);return t+' '+f(n,3)+(P?' mW':' m/s')+'<i style="width:'+clamp(n/max*100,0,100)+'%"></i>'})))));
return out}
function hit(e){
if(workTick)return null;
for(let t of sceneObj.meters)if(toggles.meter&&pick(e,[t.dial]))return {obj:t.dial,name:t.name+'表 · 量程 ±'+t.range+' '+t.unit};
let o=sceneObj,shown=a=>{for(let x=a;x;x=x.parent)if(!x.visible)return false;return true};
let spot=K.project(o.dot.getWorldPosition(v())),onSpot=o.dot.visible&&Math.hypot(e.clientX-spot.x,e.clientY-spot.y)<15;
let mesh=onSpot?o.hits[0]:pick(e,[...o.hits,...o.extra].filter(shown));if(!mesh){
 let q=pick(e,sceneObj.parts.filter(shown));if(!q)return null;return {obj:q,name:q.userData.description}}

let j=o.hits.includes(mesh)?0:1,text=[
['条形磁铁 · 提供外磁场','铜线圈 · 导线绕成的感应线圈'],
['右环 · 缺口跨接理想电压表','左环 · 串联理想电流表'],
[mesh===o.hits[0]?'原线圈 · 接电流源':'副线圈 · 接电压表','接线柱 · 连接绕组两端'],
['导体棒 · 沿导轨滑动','电阻 · 回路负载'],
['转子 · 与滑环相连的线圈','磁极 · 红 N 蓝 S'],
[mesh===o.hits[0]?'开槽管 · 管壁有纵槽':'完整管 · 管壁连续','磁铁 · 两侧质量相同']][idx][j];
return {obj:mesh,name:text,draggable:!j&&canDrag()}}
function clearHover(){if(hoverObj){let {obj,old}=hoverObj;if(old){if(obj.material===hoverObj.cloned)obj.material=old;hoverObj.cloned.dispose()}else if(obj===sceneObj?.meters.find(t=>t.dial===obj)?.dial)obj.material.color.set(0xffffff);hoverObj=null;K.wake()}$('#gl').style.cursor='grab';$('#toast').classList.remove('show')}
function hover(e,force=false){let h=hit(e);if(!force&&hoverObj?.obj===h?.obj)return;clearHover();if(!h)return;hoverObj=h;let a=h.obj;if(a.material.emissive){h.old=a.material;hoverObj.cloned=a.material=a.material.clone();glow(a,true)}else if(a.material.color)a.material.color.set(0xffd684);
$('#gl').style.cursor=h.draggable?'ew-resize':'pointer';toast(h.name+(h.draggable?' · 可拖动':''));K.wake()}
function page(i){return {t:def[i].t,init(){
idx=i;S=records[i];run=false;tab=embedded?1:S.mode||0;focus=false;drag=null;hand=[];bar=timeLabel=null;stageG=cache[i]?.g||group();root.add(stageG);
if(!cache[i]){sceneObj=shop[i]();addInstrument(i,sceneObj);sceneObj.parts=[];
stageG.traverse(o=>{if(o.userData.description)sceneObj.parts.push(o)});cache[i]={g:stageG,sceneObj,floor:K.floor.position.y}}else{sceneObj=cache[i].sceneObj;K.floor.position.y=cache[i].floor}
K.labels(sceneObj.labels);regraph();paint();cam(false,true);$('#gl').onpointerleave=clearHover},
leave(){halt();clearHover();if(inkMode)pen();stageG.removeFromParent()},tools:toolset,panel:side,hover,play,
key(d){if(tab===3){S.step=clamp(S.step+d,0,3);renderStep()}else if(tab===1||tab===2){let a=params().st.map(x=>x[1]).concat(1);if(d<0)a.reverse();seek(a.find(n=>(n-S.u)*d>.0001)??(d>0?1:0))}return true},
frame(){let now=performance.now();if(workTick){workTick(now);return}sceneObj.face?.();projectNotes();if(run)advance(now);else if(tab!==3&&S.manual&&S.dragV){let k=clamp((now-S.motionAt-55)/210,0,1);S.dragV=S.vel*(1-smooth(k));paint()}},
down(e){let h=hit(e);if(!h)return false;let r=get();drag={...h,x:e.clientX,y:e.clientY,h:r.h,u:r.u,m:0};hand=[[e.timeStamp,r.x]];return true},
move(e,dx,dy){if(!drag)return;drag.m+=abs(dx)+abs(dy);if(!drag.draggable||drag.m<3)return;clearHover();halt();$('#gl').style.cursor='grabbing';let delta=(e.clientX-drag.x)/Math.max(135,K.free().w*.55);
if(idx===0){handMove(lerp(far,near,clamp(drag.h-delta,0,1)),e.timeStamp);return}
S.manual=false;if(idx===3){let h=clamp(drag.h+delta,0,1),t=.4*Math.acos(1-2*h)/PI;S.u=dx>=0?t:1-t}else S.u=clamp(drag.u+delta,0,1);paint()},
up(e){if(!drag)return;if(drag.m<3)hover(e,true);else if(idx===3&&drag.draggable){S.manual=true;paint()}drag=null;hand=[];$('#gl').style.cursor='grab'}
}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)halt()})
