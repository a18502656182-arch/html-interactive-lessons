function updateStage(){let n=$('#stamp');n.innerHTML='<b>0'+(edits.order.indexOf(idx)+1)+' / 0'+edits.order.length+'</b>'+params().t+'<small>'+['拖动磁铁 · 松手停住','点击右环 · 接通或断开','点击绕组 · 反转参考极性','拖动铜棒 · 改变面积','拖动转子 · 追踪相位','点击管壁 · 观察内部'][idx]+'</small>'}
const stamp=el('div',{id:'stamp'});document.body.append(stamp);
const available=()=>edits.order.filter(i=>shop[i]);
const pages={},quiz=[];
function install(){for(let k of Object.keys(pages))delete pages[k];quiz.length=0;for(let i of available()){
let c=edits.items[i];Object.assign(records[i],{pred:null,transfer:null,transferMiss:0,predMiss:0,reason:null,own:'',done:false,tried:false,issue:false,manual:false,save:null,step:3,open:3,z:c.z??aux[i][5],answer:null});records[i].p=c.p;records[i].o=c.o;records[i].u=c.u;let k='lab'+i;pages[k]=page(i);let [q,o,a,e]=c.question;quiz.push({q:esc(q),o:o.map(esc),a,go:k,e:esc(e)})}}
install()
let moment=el('div',{id:'moment'},el('strong',{id:'cue'}),el('span',{id:'read'}));document.body.append(moment,el('div',{id:'mini'}));
$('#acts').append(act('退出重放',leavePresent,'exit'));
$('#brand').style.cursor='pointer';$('#brand').title='课程资源库';$('#brand').onclick=library;
document.addEventListener('click',e=>{let k=e.target.closest('[data-k]')?.dataset.k;if(['about','quiz','teacher'].includes(k))halt();if(k==='light'){try{sessionStorage.setItem(draftKey,JSON.stringify({edits,records,idx,tab}))}catch{}}},true);
const embedded=defaults.pane!=null;if(embedded){document.body.classList.add("pane");K.store.load=()=>{};K.store.set=()=>{};K.store.get=()=>null}let loadState;if(!embedded)try{loadState=JSON.parse(sessionStorage.getItem(draftKey));sessionStorage.removeItem(draftKey)}catch{}if(loadState){edits=loadState.edits;install();loadState.records.forEach((r,i)=>Object.assign(records[i],r))}
$('#acts').prepend(btn('教师编辑',()=>teacher(),'','teacher'));find('teacher').className='';
K.start({key:'em.studio.'+(edits.id||'1'),pages,quiz,credit:'',about:'<p>大学物理 · 电磁学　|　离线版 2.0</p><p>从磁通链的变化率出发，用六组实验判断感应电动势、方向和能量转化。需要掌握导数、磁通和右手定则。</p><p>点击课名选实验或按题型找题。点黑板任一步会定位模型，点击指针表放大。分屏通过下拉框选择不同实验，自由搭建支持移动器材并连接端子。视图可导出视频、管理本机学习档案及打印。拖空白处旋转，滚轮或双指缩放。拖动时间轴或曲线可以定格。手动拖动磁铁用相邻输入估算速度，导体棒按预设轨迹查值，松手按静止处理。暂停播放保留运动瞬时值。</p><p>左右键切换阶段，数字选实验，空格播放，H 隐藏面板，Esc 退出重放或临时批注。视图内可重放、打印及切换图层。教师编辑后选另存 HTML 保存离线副本。</p><p>读数由理想模型计算，器材不按统一比例，场线表示方向和分布，非实测。各幕末尾列出适用条件。参考 OpenStax University Physics Vol. 2，第 13 章和 14.1 节。自测题为教学练习。</p>'});if(loadState)showTab(loadState.tab);startStudio();if(embedded)connectPane();
})()
