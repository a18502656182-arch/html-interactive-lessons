const talks=[
[['从左端看线圈，哪种绕行方向算正？','右手拇指朝左，四指弯曲方向就是正向。'],['磁铁停在最近处，磁通链会消失吗？','逐匝相加，磁通链的绝对值达到最大。静止只让变化率归零。'],['靠近时曲线有多陡？','看蓝线上的金色切线。同一位置缩短周期，斜率绝对值会增大。'],['回程经过同一点，表针为什么反偏？','磁通链相同，速度反向，因而感应电动势反号。']],
[['从哪个方向观察两环？','从正面看逆时针为正，法向指向观察者。'],['磁场峰值时，有多大的变化率？','余弦的极值处斜率为零。先读蓝箭头，再看电流。'],['当磁场过零时，是否还有电动势？','此刻磁场变化最快，环路电动势的绝对值最大。'],['接通右环，两侧会发生什么？','完整导电路径允许电流通过。两环电阻相同，电流相等。']],
[['交换副边的测量参考方向会改变原场吗？','互感大小与原电流不变，改变的是读数正负。'],['在接通过程里，哪一刻副边电压最大？','原电流斜率绝对值最大时，副边电压绝对值最大。'],['保持原电流，副边磁通链会消失吗？','磁通链仍存在，时间导数为零。'],['比较接通与断开两个阶段。','斜率方向相反，副电压也反号。换参考极性再验证。']],
[['导体棒向右运动，哪一个面积变大？','导轨和滑动棒围成的有效面积变大。'],['相同磁场下速度加倍，斜率如何改变？','面积变化率等于有效长度乘速度，磁通变化率也加倍。'],['回路断开后，电荷还受磁场力吗？','仍产生动生电动势。没有闭合通路，电流为零。'],['电阻发热的能量由谁提供？','仅考虑抵消安培力的部分，外力功率等于焦耳热功率。']],
[['一周内，角速度与转动频率如何换算？','一周是 2π 弧度，角速度为 2πf。'],['转到半周时，法向与初始方向有何区别？','法向反转，磁通链反号。'],['在四分之一周，磁通和电动势分别如何？','磁通链过零且变化最快，电动势达到峰值。'],['频率加倍，哪一个峰值加倍？','磁通链峰值不变。电动势峰值与角速度成正比。']],
[['释放瞬间两块磁铁的加速度一样吗？','两者初速为零，线性阻力也为零，初始加速度均为 g。'],['加大阻尼后，速度多久接近稳定？','时间常量 m/k 减小。对照同一时刻的落距。'],['重力和阻力相等时，速度会变为零吗？','合力为零说明加速度为零，速度趋近 mg/k。'],['为什么开槽的磁铁先触底？','长槽阻碍环向电流，制动减弱。这里用自由落体近似开槽管。']]];
function guideView(){
halt();let i=idx;
K.modal(title(def[i].t+' · 逐步讲稿'),...talks[i].map(([q,a],j)=>el('div',{class:'guideLine'},act('0'+(j+1)+'　'+q,()=>{K.close();jumpLine(j)},'guide'+j),p(a))),...coach(i).slice(2).flatMap(([t,s])=>[sec(t),p(s)]),two(act('打印全课',()=>paper(true),'printGuide'),act('返回',K.close)))}
const scoreFields=['pred','transfer','predMiss','transferMiss','reason','own','issue','done','tried','skills','history'];
let learner='本机学生',studentBook={},dbKey='',stored=false;
function loadLearner(){
dbKey='em.class.v2.'+location.pathname+'.'+(edits.id||0);learner='本机学生';studentBook={};
try{let v=JSON.parse(localStorage.getItem(dbKey));if(v){studentBook=v.studentBook;learner=v.learner}stored=true}catch{}
readProfile();saveProfile()}
function readProfile(){records.forEach((r,i)=>{scoreFields.forEach(k=>delete r[k]);Object.assign(r,structuredClone(studentBook[learner]?.[i]||{}))})}
function saveProfile(){if(!dbKey||embedded)return;studentBook[learner]=records.map(s=>Object.fromEntries(scoreFields.filter(k=>s[k]!=null).map(k=>[k,s[k]])));try{localStorage.setItem(dbKey,JSON.stringify({studentBook,learner}));stored=true}catch{stored=false}}
function markSkill(t,ok){(S.skills??={})[t]=ok?'通过':'待修正';if(!ok)S.issue=true;(S.history??=[]).unshift([new Date().toLocaleString(),t,ok?'通过':'待修正']);S.history.length=Math.min(40,S.history.length);saveProfile()}
function saveFile(data,name,type){let link=el('a',{href:URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type})),download:name});link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)}
function archive(){
halt();saveProfile();
let pane=el('div',{class:'edit'}),sel=el('select',{onchange:()=>{saveProfile();learner=sel.value;readProfile();showTab(2);archive()}},...Object.keys(studentBook).map(s=>el('option',{text:s,value:s})));sel.value=learner;
let nm=el('input',{placeholder:'新建学习代号',maxlength:20}),msg=el('span',{class:'warning'});pane.append(sel,el('div',{class:'lineflex'},nm,act('新建',()=>{let t=nm.value.trim();if(!t||t in studentBook)return msg.textContent='请使用未占用的代号';saveProfile();learner=t;readProfile();saveProfile();showTab(2);archive()},'newProfile')),msg);
let sum=el('div');for(let [n,a] of Object.entries(studentBook)){let count=k=>available().filter(i=>k(a[i]||{})).length;
sum.append(el('p',{text:n+'　预测正确 '+count(x=>x.pred?.includes('答对'))+'　操作通过 '+count(x=>x.done)+'　迁移正确 '+count(x=>x.transfer?.includes('答对'))+'　共 '+available().length+' 幕'}))}
let csv=()=>{let data=[['学习代号','实验','预测','操作','迁移','解释','拓展练习']];for(let [n,a] of Object.entries(studentBook))for(let i of available()){let r=a[i]||{};data.push([n,def[i].t,r.pred,r.done?'达成':'未达成',r.transfer,r.reason,JSON.stringify(r.skills||{})])}
saveFile('\ufeff'+data.map(row=>row.map(s=>'"'+String(s??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n'),'电磁感应-本机学习记录.csv','text/csv')};
K.modal(title('学习档案 · 本机'),p(stored?'记录保存在当前浏览器，可使用匿名代号。清理站点数据会删除本机档案。':'本机存储不可用，请使用导出功能。'),pane,sum,tools(act('查看个人记录',report),act('导出班级 CSV',csv,'csv')),sec('本幕最近提交'),...((S.history||[]).slice(0,8).map(x=>p(esc(x.join('　'))))),act('返回',K.close))}
function library(){halt();K.close();let input=el('input',{placeholder:'课名、知识点、题型',type:'search'}),list=el('div'),filter=el('select',{},...['全部难度','基础','进阶','综合'].map((t,i)=>el('option',{text:t,value:i}))),stage=el('div',{class:'edit'},el('div',{class:'lineflex'},input,filter),list);
let imported=[];try{imported=JSON.parse(localStorage.getItem('em.imports')||'[]')}catch{}
function render(){let key=input.value.trim().toLowerCase();list.replaceChildren();
for(let i of available()){let d=def[i],level=[1,1,2,2,2,3][i];if(+filter.value&&level!==+filter.value||![d.t,d.law,topics[i],d.task,teaching[i][4],edits.items[i].question[0]].join(' ').toLowerCase().includes(key))continue;
let jump=n=>{K.close();K.go('lab'+i);showTab(n)};
list.append(el('div',{class:'catalog'},el('div',{},d.t,el('small',{text:['','基础','进阶','综合'][level]+' · '+teaching[i][4]})),tools(act('板书',()=>jump(1)),act('实验',()=>jump(0)),act('练习',()=>jump(2)))))}
for(let item of imported)if(item.name.toLowerCase().includes(key)&&!+filter.value)list.append(el('div',{class:'catalog'},el('span',{text:item.name+' · 本地课件'}),act('打开副本',()=>{let url=URL.createObjectURL(new Blob([item.html],{type:'text/html'}));window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),60000)})));
if(!list.children.length)list.append('没有匹配的课程。')}
let file=el('input',{type:'file',multiple:true,accept:'.html',style:{display:'none'},onchange:async()=>{for(let f of file.files){let html=await f.text();if(!html.includes('id="config"')||!html.includes('em.studio.')){toast('请选择本课导出的 HTML 教学版本');continue}imported.push({name:f.name,html})}try{localStorage.setItem('em.imports',JSON.stringify(imported))}catch{toast('本机空间不足，请保留原文件')}render()}});
input.oninput=filter.onchange=render;render();K.modal(title('课程资源库 · 大学物理'),stage,file,p('可收藏自己另存的授课版本。仅导入你信任的本地课件。'),tools(act('添加授课版',()=>file.click()),act('知识点检索',catalog),act('学习档案',archive),act('关闭',K.close)))}
function practices(){
halt();K.modal(title('互动练习 · '+params().t),p('题目采用当前实验参数。每次提交后都能重做。'),act('01　匹配物理量与单位',match,'match'),act('02　给推导步骤排序',orderTask,'order'),act('03　徒手画出实验曲线',sketch,'draw'),act('04　接线组装与通断检查',()=>{K.close();workshop()},'assembly'),act('学习档案',archive),act('返回',K.close))}
function result(t,ok,hint,fn){markSkill(t,ok);K.modal(title(ok?'通过 · '+t:'再试一次 · '+t),p(hint),two(act('重做',fn),act('题库',practices)))}
function orderTask(){let items=board(get()),order=[],box=el('div');function render(){box.replaceChildren(...[2,0,3,1].map(j=>act((order.includes(j)?'第 '+(order.indexOf(j)+1)+' 步　':'○　')+items[j][0],()=>{if(order.includes(j))order.splice(order.indexOf(j),1);else order.push(j);render()},'seq'+j)))}render();
K.modal(title('依次点选推导步骤'),p('按本课板书顺序排列。再次点击可取消。'),box,two(act('返回',practices),btn('提交',()=>{let ok=order.join()==='0,1,2,3';result('排序',ok,ok?items.map(x=>x[0]).join(' → '):'第一步先确定「'+items[0][0]+'」，再处理下一步。',orderTask)},'pri','sortCheck')))}
function match(){let words=[['磁通量','磁感应强度','感应电动势','电流'],['Wb','T','V','A']],map={},left=-1,box=el('div',{class:'pairGrid'}),svg=el('canvas',{width:240,height:400,style:{width:'100%',height:'100%'}}),right=[2,0,3,1];
function render(){let g=svg.getContext('2d');g.clearRect(0,0,240,400);for(let [a,b] of Object.entries(map))stroke(g,[[0,100*a+50],[240,100*right.indexOf(b)+50]],C.c2,5);
box.replaceChildren(...[0,1].flatMap(k=>[el('div',{},...(k?right:[0,1,2,3]).map(j=>btn(words[k][j],()=>{if(!k)left=j;else if(left>=0){for(let a in map)if(map[a]===j)delete map[a];map[left]=j;left=-1}render()},!k&&left===j?'pri':'','pair'+k+j))),k?[]:svg]))}
render();K.modal(title('连接物理量和单位'),p('先点左列，再点右列。换选端点可以改线。'),box,two(act('返回',practices),btn('提交',()=>{let ok=[0,1,2,3].every(j=>map[j]===j);result('连线',ok,ok?'磁通量的单位是韦伯，磁感应强度的单位是特斯拉。':'区分磁通量与单位面积上的磁通量，检查四条连线。',match)},'pri','pairCheck')))}
function sketch(){
let c=el('canvas',{width:720,height:330,style:{width:'100%',touchAction:'none',cursor:'crosshair'}}),g=c.getContext('2d'),pts=seq(121,j=>calc(idx,j/120,S.p,S.o,S.z).b),max=Math.max(.001,...pts.map(abs)),y=x=>155-125*x/max,draw=[],prev=null;
if(max===.001){K.modal(title('当前曲线为零'),p('先接通回路，再画电流曲线。'),act('接通并开始',()=>{S.o=idx===1?1:0;regraph();showTab(2);sketch()}));return}
function redraw(reveal=false){g.clearRect(0,0,720,330);for(let j=0;j<5;j++)stroke(g,[[58+158*j,22],[58+158*j,290]],C.line);stroke(g,[[58,18],[58,290]],C.mid,2);stroke(g,[[58,155],[704,155]],C.mid,2);g.font='18px Consolas';g.fillStyle=C.mid;g.fillText(number(max),0,24);g.fillText('0',33,160);g.fillText('t / s',640,319);g.fillText(f(get().T),634,184);draw.forEach((v,i)=>{if(i&&draw[i-1]!=null)stroke(g,[[58+(i-1)*632/120,draw[i-1]],[58+i*632/120,v]],C.c2,4)});if(reveal)stroke(g,pts.map((v,i)=>[58+i*632/120,y(v)]),C.c1,3)}
let sample=e=>{let r=c.getBoundingClientRect(),i=clamp(Math.round(((e.clientX-r.left)*720/r.width-58)/632*120),0,120),v=(e.clientY-r.top)*330/r.height;if(prev&&prev[0]!==i)for(let j=Math.min(i,prev[0]);j<=Math.max(i,prev[0]);j++)draw[j]=lerp(prev[1],v,(j-prev[0])/(i-prev[0]));draw[i]=v;prev=[i,v];redraw()};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);prev=null;sample(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))sample(e)};let out=el('p');redraw();
K.modal(title('画出'+params().lab[2]+'随时间的曲线'),p('纵轴单位 '+params().lab[3]+'，横轴覆盖完整实验。画满至少 85% 时段，平均误差不超过峰值的 22%。'),c,out,tools(act('重画',sketch),act('核对',()=>{let n=draw.filter(Number.isFinite).length,error=draw.reduce((a,b,i)=>a+abs(b-y(pts[i])),0)/n/125;if(n<103){out.textContent='请先补全曲线。';return}let ok=error<=.22;markSkill('绘图',ok);redraw(true);out.textContent=(ok?'通过':'请重试')+'，平均误差 '+f(error*100,1)+'%。橙线为计算值。'},'sketchCheck'),act('返回',practices)))}
addEventListener('pagehide',saveProfile);
document.addEventListener('click',e=>{if(e.target.closest('button'))queueMicrotask(saveProfile)});

