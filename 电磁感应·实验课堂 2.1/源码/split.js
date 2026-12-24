let wide=null;
function fullPane(text,close,actions=[]){
halt();clearHover();K.close();const pop=el('section',{id:'fullpane'}),exit=()=>{close?.();pop.remove();wide=null;resize();paint()};
wide=exit;let h=el('div',{class:'barTop'},el('h3',{text}),...actions,act('返回课堂',exit,'return'));pop.append(h);document.body.append(pop);return pop}
addEventListener('keydown',e=>{if(wide&&!$('#ov').classList.contains('show')){e.stopImmediatePropagation();if(e.key==='Escape')wide()}},true);
function connectPane(){
K.go('lab'+defaults.pane);K.labelsOn=false;K.setQ(2);window.drive=(data={})=>{halt();if(idx!==data.i&&data.i!=null)K.go('lab'+data.i);Object.assign(S,data,{manual:false});if(data.cam){K.goal.th=data.cam[0];K.goal.ph=data.cam[1];if(data.full){K.goal.d=data.cam[2];K.goal.tg.set(...data.cam.slice(3))}}paint();};
window.positionState=()=>({i:idx,u:S.u,p:S.p,o:S.o,z:S.z,angle:[K.goal.th,K.goal.ph,K.goal.d,...K.goal.tg.toArray()]});
window.addEventListener('keydown',e=>{if(e.key==='Escape')parent.document.querySelector('#fullpane [data-k=return]')?.click();e.stopImmediatePropagation()},true);
window.childReady=true;resize();cam(false,true)}
function splitLab(){
let playing=false,lock=true,byTime=false,lockView=false,ended=false,sides=[],last=0,tickId=0;
let lockParams=false;let tie=act('锁定数值',()=>{lockParams=!lockParams;tie.classList.toggle('sel',lockParams);if(lockParams)link(0)},'tie');
let lockBtn=act('联动进度',()=>{lock=!lock;lockBtn.textContent=lock?'联动进度':'独立进度';if(lock)link(0)},'lock'),eye=act('同步视角',()=>{lockView=!lockView;eye.classList.toggle('sel',lockView);if(lockView)syncCam(0)},'angles'),sync=act('按进度',()=>{byTime=!byTime;sync.textContent=byTime?'按秒数':'按进度';lock=true;lockBtn.textContent='联动进度';link(0)},'sync');
const pop=fullPane('分屏对照',()=>{ended=true;cancelAnimationFrame(tickId);sides.forEach(s=>s.frame.contentWindow?.__K?.renderer.forceContextLoss())},[lockBtn,sync,tie,eye]);
let grid=el('div',{class:'twin'}),playBoth=btn('▶ 同时播放',()=>{playing=!playing;if(playing&&sides.every(s=>s.u>=1))sides.forEach(s=>s.u=0);last=performance.now();update()},'pri','both'),delta=el('span',{class:'delta'}),foot=el('div',{class:'barBottom'},playBoth,act('回起点',()=>{pause();sides.forEach(s=>s.u=0);update()}),delta);
pop.append(grid,foot);
function pause(){playing=false;playBoth.textContent='▶ 同时播放'}
function data(s){return calc(s.i,s.u,s.p,s.o,s.z)}
function syncCam(j){let a=sides[j].frame.contentWindow.positionState?.()?.angle;if(a)sides.forEach((s,k)=>{if(j!==k&&s.frame.contentWindow.drive)s.frame.contentWindow.drive({cam:a,full:s.i===sides[j].i})})}
function link(j){if(lockParams){let a=sides[j];sides.forEach((s,k)=>{if(s.i===a.i&&k!==j){s.p=a.p;s.z=a.z;s.resetUI()}})}if(lock){let a=sides[j],t=data(a).t;sides.forEach((s,k)=>{if(k!==j)s.u=byTime?Math.min(1,t/data(s).T):a.u})}update()}
function update(){
playBoth.textContent=playing?'Ⅱ 暂停':'▶ 同时播放';for(let s of sides){let d=def[s.i],r=data(s),w=s.frame.contentWindow;
if(w?.childReady)w.drive({i:s.i,u:s.u,p:s.p,o:s.o,z:s.z});
s.read.innerHTML='<b>'+d.lab[0]+'　'+number(r.a)+' '+d.lab[1]+'</b><b>'+(s.i===1?'缺口电压　'+number(r.gap)+' mV · 右环 '+number(r.b)+' mA':d.lab[2]+'　'+number(r.b)+' '+d.lab[3])+'</b>';s.bar.set(s.u);s.time.textContent=f(r.t)+' s · '+speedText(s.i)}
let a=sides[0],b=sides[1];if(!b)return;delta.textContent=a.i===b.i?'B − A　'+(a.i===1?'缺口电压　'+f(data(b).gap-data(a).gap,3)+' mV':def[a.i].lab[2]+'　'+f(data(b).b-data(a).b,3)+' '+def[a.i].lab[3])+(['o','p','z'].filter(k=>a[k]!==b[k]).length>1?'　多项条件不同':''):'独立物理量，按各窗单位读数'}
function sideCard(j){
let i=idx,d=def[i],s={i,u:S.u,o:j?1-S.o:S.o,p:S.p,z:S.z};sides.push(s);
let frame=s.frame=el('iframe',{title:'三维实验 '+j}),pick=el('select',{'aria-label':'实验 '+j,onchange:()=>{pause();let i=+pick.value;pick.value=s.i;
function change(){s.i=i;pick.value=i;Object.assign(s,{p:edits.items[i].p,z:edits.items[i].z??aux[i][5],o:edits.items[i].o,u:edits.items[i].u});controls();link(0)}
if(records[i].pred)return change();
let q=predict[i];K.modal(title(def[i].t+' · 先预测'),p(q[0]),...q[1].map((x,n)=>act(x,()=>{let ok=n===q[2];Object.assign(records[i],{choice:n,pred:ok?'答对':'待修正',mode:1});(records[i].skills??={})['预测']=ok?'通过':'待修正';saveProfile();K.close();change()},'dualGuess'+n)),act('取消',K.close))}},...available().map(i=>el('option',{value:i,text:def[i].t})));pick.value=i;
let read=s.read=el('div',{class:'splitRead'}),controlsEl=el('div',{class:'choiceBox'}),time=s.time=el('span');
let range=s.bar=slider({label:'进度',id:'cursor'+j,value:s.u,min:0,max:1,step:.0001,on:x=>{pause();s.u=x;link(j)}});
function controls(){let d=def[s.i];let sliders=[d.param,aux[s.i]].map(([label,u,min,max,step],a)=>{let k=a?'z':'p';return slider({id:'dual'+k+j,label,min,max,step,value:s[k],fmt:n=>+n.toFixed(3)+' '+u,on:x=>{s[k]=x;link(j)}})});
controlsEl.replaceChildren(seg(d.opt.map((a,i)=>[i,a]),s.o,o=>{s.o=o;update()},'dualO'+j),...sliders)}
s.resetUI=controls;controls();let box=el('div',{class:'experimentBox'},el('div',{class:'splitHead'},el('b',{text:'ABC'[j]}),pick,time,act('带回课堂',()=>{wide();Object.assign(records[s.i],{u:s.u,p:s.p,o:s.o,z:s.z,manual:false,save:null});records[s.i].mode=1;K.go('lab'+s.i)},'use'+j)),frame,read,el('div',{class:'timeBar'},range),controlsEl);grid.append(box);
let end='<'+ '/script>';frame.onload=()=>{if(ended||!frame.contentWindow?.childReady)return;let win=frame.contentWindow,gl=win.document.querySelector('#gl');gl.addEventListener('pointerdown',()=>{pause()});gl.addEventListener('wheel',()=>{if(lockView)syncCam(j)},{passive:true});let readInput=()=>{if(playing)return;let state=win.positionState();if(state.u!==s.u||state.o!==s.o){s.u=state.u;s.o=state.o;controls();link(j)}if(lockView)syncCam(j)};
gl.addEventListener('pointermove',e=>{if(e.buttons)readInput()});gl.addEventListener('pointerup',()=>{win.drive({u:win.positionState().u});readInput()});update()};
frame.srcdoc=templateHead+'<script type="application/json" id="config">'+JSON.stringify({...edits,pane:i}).replace(/</g,'\\u003c')+end+'<script>'+src+end+'</body></html>'}
function reset(){pause();grid.replaceChildren();sides=[];lock=true;lockBtn.textContent=lock?'联动进度':'独立进度';for(let j=0;j<2;j++)sideCard(j);update()}
function loop(t){if(ended)return;if(playing){let dt=Math.max(0,(t-last)/1000);last=t;for(let s of sides){let next=s.u+dt/(slow[s.i]*data(s).T);s.u=s.i===4?next%1:Math.min(1,next)}if(sides.every(s=>s.u>=1))pause();update()}tickId=requestAnimationFrame(loop)}
reset();loop(performance.now())}
