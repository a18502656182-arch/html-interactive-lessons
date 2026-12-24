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
let pane=el('div',{class:'edit'}),sel=el('select',{onchange:()=>{saveProfile();learner=sel.value;readProfile();records.forEach(r=>{r.mode=0;r.choice=null;r.answer=null});showTab(0);archive()}},...Object.keys(studentBook).map(s=>el('option',{text:s,value:s})));sel.value=learner;
let nm=el('input',{placeholder:'新建学习代号',maxlength:20}),msg=el('span',{class:'warning'});pane.append(sel,el('div',{class:'lineflex'},nm,act('新建',()=>{let t=nm.value.trim();if(!t||t in studentBook)return msg.textContent='请使用未占用的代号';saveProfile();learner=t;readProfile();saveProfile();records.forEach(r=>{r.mode=0;r.choice=null;r.answer=null});showTab(0);archive()},'newProfile')),msg);
let sum=el('div');for(let [n,a] of Object.entries(studentBook)){let count=k=>available().filter(i=>k(a[i]||{})).length;
sum.append(el('p',{text:n+'　预测正确 '+count(x=>x.pred?.includes('答对'))+'　操作通过 '+count(x=>x.done)+'　迁移正确 '+count(x=>x.transfer?.includes('答对'))+'　共 '+available().length+' 幕'}))}
let csv=()=>{let data=[['学习代号','实验','预测','操作','迁移','解释','拓展练习']];for(let [n,a] of Object.entries(studentBook))for(let i of available()){let r=a[i]||{};data.push([n,def[i].t,r.pred,r.done?'达成':'未达成',r.transfer,r.reason,JSON.stringify(r.skills||{})])}
saveFile('\ufeff'+data.map(row=>row.map(s=>'"'+String(s??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n'),'电磁感应-本机学习记录.csv','text/csv')};
K.modal(title('学习记录 · 本机'),p(stored?'记录保存在当前浏览器，可使用匿名代号。清理站点数据会删除本机档案。':'本机存储不可用，请使用导出功能。'),pane,sum,tools(act('导出班级 CSV',csv,'csv')),sec('本幕最近提交'),...((S.history||[]).slice(0,8).map(x=>p(esc(x.join('　'))))),act('返回',K.close))}
function practices(){
halt();K.modal(title('互动练习 · '+params().t),p('题目采用当前实验参数。每次提交后都能重做。'),act('01　实验连线',match,'match'),act('02　给推导步骤排序',orderTask,'order'),act('03　徒手画出实验曲线',sketch,'draw'),act('返回',K.close))}
function result(t,ok,hint,fn){markSkill(t,ok);K.modal(title(ok?'通过 · '+t:'再试一次 · '+t),p(hint),two(act('重做',fn),act('题库',practices)))}
function orderTask(){let items=board(get()),order=[],box=el('div');function render(){box.replaceChildren(...[2,0,3,1].map(j=>act((order.includes(j)?'第 '+(order.indexOf(j)+1)+' 步　':'○　')+items[j][0],()=>{if(order.includes(j))order.splice(order.indexOf(j),1);else order.push(j);render()},'seq'+j)))}render();
K.modal(title('依次点选推导步骤'),p('按本课板书顺序排列。再次点击可取消。'),box,two(act('返回',practices),btn('提交',()=>{let ok=order.join()==='0,1,2,3';result('排序',ok,ok?items.map(x=>x[0]).join(' → '):'第一步先确定「'+items[0][0]+'」，再处理下一步。',orderTask)},'pri','sortCheck')))}
function match(){let words=pairs[idx],map={},left=-1,box=el('div',{class:'pairGrid'}),svg=el('canvas',{width:240,height:400,style:{width:'100%',height:'100%'}}),right=[2,0,3,1];
function render(){let g=svg.getContext('2d');g.clearRect(0,0,240,400);for(let [a,b] of Object.entries(map))stroke(g,[[0,100*a+50],[240,100*right.indexOf(b)+50]],C.c2,5);
box.replaceChildren(...[0,1].flatMap(k=>[el('div',{},...(k?right:[0,1,2,3]).map(j=>btn(words[k][j],()=>{if(!k)left=j;else if(left>=0){for(let a in map)if(map[a]===j)delete map[a];map[left]=j;left=-1}render()},!k&&left===j?'pri':'','pair'+k+j))),k?[]:svg]))}
render();K.modal(title('实验连线 · '+params().t+''),p('先点左列，再点右列。换选端点可以改线。'),box,two(act('返回',practices),btn('提交',()=>{let ok=[0,1,2,3].every(j=>map[j]===j);result('连线',ok,ok?words[0].map((x,j)=>x+' → '+words[1][j]).join('，'):'对照本页实验现象，检查四条连线。',match)},'pri','pairCheck')))}
function sketch(){
let c=el('canvas',{width:720,height:330,style:{width:'100%',touchAction:'none',cursor:'crosshair'}}),g=c.getContext('2d'),pts=seq(121,j=>calc(idx,j/120,S.p,S.o,S.z).b),max=Math.max(.001,...pts.map(abs)),y=x=>155-125*x/max,draw=[],prev=null;
if(max===.001){K.modal(title('当前曲线为零'),p('先接通回路，再画电流曲线。'),act('接通并开始',()=>{S.o=idx===1?1:0;regraph();showTab(2);sketch()}));return}
function redraw(reveal=false){g.clearRect(0,0,720,330);for(let j=0;j<5;j++)stroke(g,[[58+158*j,22],[58+158*j,290]],C.line);stroke(g,[[58,18],[58,290]],C.mid,2);stroke(g,[[58,155],[704,155]],C.mid,2);g.font='18px Consolas';g.fillStyle=C.mid;g.fillText(number(max),0,24);g.fillText('0',33,160);g.fillText('t / s',640,319);g.fillText(f(get().T),634,184);draw.forEach((v,i)=>{if(i&&draw[i-1]!=null)stroke(g,[[58+(i-1)*632/120,draw[i-1]],[58+i*632/120,v]],C.c2,4)});if(reveal)stroke(g,pts.map((v,i)=>[58+i*632/120,y(v)]),C.c1,3)}
let sample=e=>{let r=c.getBoundingClientRect(),i=clamp(Math.round(((e.clientX-r.left)*720/r.width-58)/632*120),0,120),v=(e.clientY-r.top)*330/r.height;if(prev&&prev[0]!==i)for(let j=Math.min(i,prev[0]);j<=Math.max(i,prev[0]);j++)draw[j]=lerp(prev[1],v,(j-prev[0])/(i-prev[0]));draw[i]=v;prev=[i,v];redraw()};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);prev=null;sample(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))sample(e)};let out=el('p');redraw();
K.modal(title('画出'+params().lab[2]+'随时间的曲线'),p('纵轴单位 '+params().lab[3]+'，横轴覆盖完整实验。画满至少 85% 时段，平均误差不超过峰值的 22%。'),c,out,tools(act('重画',sketch),act('核对',()=>{let n=draw.filter(Number.isFinite).length,error=draw.reduce((a,b,i)=>a+abs(b-y(pts[i])),0)/n/125;if(n<103){out.textContent='请先补全曲线。';return}let ok=error<=.22;markSkill('绘图',ok);redraw(true);out.textContent=(ok?'通过':'请重试')+'，平均误差 '+f(error*100,1)+'%。橙线为计算值。'},'sketchCheck'),act('返回',practices)))}
