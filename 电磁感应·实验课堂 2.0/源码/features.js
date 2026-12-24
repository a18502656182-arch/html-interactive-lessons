function teacher(){
halt();let a=structuredClone(edits),i=idx;
function show(){
let d=def[i],m=a.items[i],q=m.question,n=a.order.indexOf(i);
function field(t,o,k,rows=0){return el('label',{},t,el(rows?'textarea':'input',{rows:rows||null,maxlength:rows?270:80,value:rows?null:o[k],text:rows?o[k]:'',oninput:e=>o[k]=e.target.value}))}
function choice(t,items,val,on){let box=el('select',{onchange:e=>on(+e.target.value)},...items.map(([k,s])=>el('option',{value:k,text:s})));box.value=val;return el('label',{},t,box)}
let sel=choice('选择要编辑的实验',[...a.order,...def.map((d,k)=>k).filter(k=>!a.order.includes(k))].map(k=>[k,(a.order.includes(k)?'0'+(a.order.indexOf(k)+1):'隐藏')+'　'+def[k].t]),i,v=>{i=v;show()});
let move=t=>{if(n>=0&&a.order[n+t]!=null){a.order.splice(n,1);a.order.splice(n+t,0,i);show()}};
let box=el('div',{class:'edit'},sel,tools(act('前移',()=>move(-1),'earlier'),act('后移',()=>move(1),'later'),act(n<0?'加入课堂':'暂时隐藏',()=>{if(n<0)a.order.push(i);else if(a.order.length>1)a.order.splice(n,1);else return toast('至少保留一幕');show()},'omit'),act('使用当前实验条件',()=>{let r=records[i];Object.assign(m,{p:r.p,u:r.u,o:r.o,z:r.z});show()})),
field('提问标题',m,'title'),field('引导语',m,'note',2),el('div',{class:'lineflex'},choice('初始状态',d.opt.map((s,k)=>[k,s]),m.o,v=>m.o=v),choice(d.param[0],seq(Math.round((d.param[3]-d.param[2])/d.param[4])+1,k=>{let v=+(d.param[2]+k*d.param[4]).toFixed(4);return [v,v+' '+d.param[1]]}),m.p,v=>m.p=v)),slider({id:'editZ',label:aux[i][0],min:aux[i][2],max:aux[i][3],step:aux[i][4],value:m.z??aux[i][5],fmt:x=>x+' '+aux[i][1],on:x=>m.z=x}),slider({id:'startAt',label:'开场进度',min:0,max:1,step:.001,value:m.u,fmt:x=>f(x*100,1)+'%',on:x=>m.u=x}),
field('课堂问题与自测题干',q,0,2),...[0,2].map(j=>el('div',{class:'lineflex'},field('ABCD'[j],q[1],j),field('ABCD'[j+1],q[1],j+1))),choice('正确选项',seq(4,k=>[k,'ABCD'[k]]),q[2],v=>q[2]=v),field('答案解析',q,3,2));
let warn=el('small',{class:'warning'});
function apply(save){
for(let k of a.order){let z=a.items[k],q=z.question;if([z.title,z.note,q[0],...q[1],q[3]].some(x=>!x.trim())||new Set(q[1].map(s=>s.trim())).size!==4){warn.textContent=def[k].t+'有空白或重复选项，请修改';return}}
a.id=Date.now();saveProfile();edits=a;K.close();install();loadLearner();refreshNav();K.go('lab'+a.order[0]);if(save)download();else toast('已应用到本次课堂，长期保存请另存 HTML')}
K.modal(title('教师编辑'),p('可改顺序、初始条件和抽问题。物理模型与操作挑战保持原设定，换题后请核对答案和解析。'),box,warn,el('div',{class:'actionbar'},two(act('取消',K.close),act('应用',()=>apply(false),'apply'),btn('另存 HTML',()=>apply(true),'pri','export'))),act('重置为原版草稿',()=>{a=structuredClone(config);show()}))
}
show()}
function download(){let end='<'+ '/script>',body=templateHead+'<script type="application/json" id="config">'+JSON.stringify(edits).replace(/</g,'\\u003c')+end+'\n<script>'+src+end+'</body></html>',blob=new Blob([body],{type:'text/html;charset=utf-8'});let link=el('a',{download:'电磁感应·授课版.html',href:URL.createObjectURL(blob)});link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)}
function refreshNav(){let nav=$('#nav');nav.replaceChildren(...available().map((i,j)=>el('button',{'data-k':'p-lab'+i,html:'<i>0'+(j+1)+'</i>'+def[i].t,onclick:()=>K.go('lab'+i)})))}
function oldPen(){
if(inkMode){$('#ink')?.remove();$('.inktools')?.remove();inkMode=false;return}
halt();clearHover();inkMode=true;
let cvs=el('canvas',{id:'ink',width:innerWidth*2,height:innerHeight*2,style:{width:'100vw',height:'100dvh'}}),g=cvs.getContext('2d'),color=C.c1,strokes=[],active;
g.scale(2,2);g.lineCap='round';g.lineJoin='round';
function draw(s){g.globalCompositeOperation=s.color?'source-over':'destination-out';g.lineWidth=s.color?3:26;g.strokeStyle=s.color||'#000';g.beginPath();for(let [x,y] of s.pts)g.lineTo(x,y);g.stroke()}
function redo(){g.clearRect(0,0,cvs.width,cvs.height);strokes.forEach(draw)}
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);active={color,pts:[[e.clientX,e.clientY],[e.clientX+.1,e.clientY]]};strokes.push(active);draw(active)};
cvs.onpointermove=e=>{if(active){active.pts.push([e.clientX,e.clientY]);draw({...active,pts:active.pts.slice(-2)})}};
cvs.onpointercancel=cvs.onpointerup=()=>active=null;
document.body.append(cvs,el('div',{class:'inktools'},act('橙笔',()=>color=C.c1),act('蓝笔',()=>color=C.c2),act('橡皮',()=>color=null),act('撤销',()=>{strokes.pop();redo()}),act('清空',()=>{strokes=[];redo()}),btn('结束',pen,'pri','exitink')))}
function resize(){window.dispatchEvent(new Event('resize'));K.wake()}
function restore(){let m=info();halt();Object.assign(S,{p:m.p,z:m.z??aux[idx][5],u:m.u,o:m.o,manual:false,save:null,answer:null,step:3,open:3});K.close();K.go('lab'+idx)}
function present(){
K.close();halt();let r=S;
shotMode={z:S.z,u:r.u,p:r.p,o:r.o,c:cinematic,loop:autoLoop,manual:r.manual,save:S.save,layer,rate,focus:focus};cinematic=true;autoLoop=true;S.save=null;layer=true;rate=1;focus=false;cam();S.manual=false;S.u=0;S.z=aux[idx][5];S.p=params().param[5];S.o=+(idx===5);regraph();document.body.classList.add('record');resize();$('#mini').replaceChildren(graph(200));setPlay(true);paint()}
function leavePresent(){if(!shotMode)return;halt();let m=shotMode;shotMode=false;cinematic=m.c;autoLoop=m.loop;layer=m.layer;rate=m.rate;S.save=m.save;Object.assign(S,{z:m.z,p:m.p,o:m.o,u:m.u,manual:m.manual});document.body.classList.remove('record');$('#mini').replaceChildren();focus=m.focus;regraph();resize();cam();showTab(tab)}
function caption(r){let i=idx,u=r.u,j=i===5?+(r.a>=1.2)+ +(r.b>=1.2):i===4?u<.21?0:u<.50?1:2:i===1?u<.21?0:u<.5?1:2:u<.4?0:u<=.6?1:2;
let d=params();$('#cue').textContent=keyEvents[i][j];$('#read').innerHTML='<span>'+d.lab[0]+' '+number(r.a)+' '+d.lab[1]+'</span>　 <span>'+d.lab[2]+' '+number(r.b)+' '+d.lab[3]+'</span>'}
function viewOptions(){
halt();let action=fn=>()=>{K.close();fn();paint();resize()},flag=(a,t,fn)=>act((a?'✓ ':'')+t,()=>{fn();paint();viewOptions()});
K.modal(title('演示与观察'),tools(act('关键瞬间重放',present,'present'),act('关键帧对照',checkpoints),act('恢复本实验',restore,'restore'),act('全屏',action(async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('浏览器未开放全屏')}}))),
sec('镜头与图层'),tools(act('分层开关',layerMenu,'layerOptions'),act('指针表特写',meterView,'instrument'),flag(cinematic,'自动运镜',()=>cinematic=!cinematic),flag(autoLoop,'循环',()=>autoLoop=!autoLoop),flag(layer,'物理示意',()=>{layer=!layer;build()}),flag(K.labelsOn,'标注',()=>K.labelsOn=!K.labelsOn),act('正视',action(()=>K.view({th:0,ph:1.51}))),act('俯视',action(()=>K.view({th:.015,ph:.085}))),act('复位视角',action(()=>{focus=false;cam();build()})),act('低负载',action(()=>K.setQ(4))),act('精细画质',action(()=>K.setQ(0)))),
sec('课堂'),tools(act('自动导出视频',exportClip,'video'),act('课程资源库',library,'library'),act('互动题库',practices,'train'),act('学习档案',archive,'archive'),act('选课与选题',catalog,'catalog'),act('学习记录',report,'report'),act('备课提纲',guideView,'guide'),act('画笔批注',action(pen)),act('打印任务单',()=>paper(false),'print'),act('打印教师版',()=>paper(true),'teacherprint'),act('使用说明',()=>find('about').click())),btn('返回课堂',K.close,'pri','back'))}
function oldGuideView(){K.modal(title(params().t+' · 教师提纲'),...coach(idx).flatMap(([t,s])=>[sec(t),p(s)]),two(act('打印全课',()=>paper(true)),act('回到课堂',K.close)))}
addEventListener('keydown',e=>{if(exporting)return;if(inkMode||shotMode){e.stopImmediatePropagation();if(e.key==='Escape'){if(inkMode)pen();else leavePresent()}if(shotMode&&e.key===' '){e.preventDefault();play()}}},true)

