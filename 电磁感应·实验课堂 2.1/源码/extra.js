const available=()=>edits.order.filter(i=>shop[i]);
const pages={},quiz=[];
function install(){for(let k of Object.keys(pages))delete pages[k];quiz.length=0;for(let i of available()){
let c=edits.items[i];Object.assign(records[i],{pred:null,transfer:null,transferMiss:0,predMiss:0,reason:null,own:'',done:false,tried:false,issue:false,manual:false,save:null,step:0,mode:0,choice:null,z:c.z??aux[i][5],answer:null});records[i].p=c.p;records[i].o=c.o;records[i].u=c.u;let k='lab'+i;pages[k]=page(i);}}
install()
const embedded=defaults.pane!=null;
document.body.classList.toggle('day',!K.dark);
document.body.append(noteLayer);$('#panel').addEventListener('scroll',()=>projectNotes(true));
if(embedded){document.body.classList.add('pane');K.store.load=()=>{};K.store.set=()=>{};K.store.get=()=>null}
else loadLearner();
let state;if(!embedded)try{state=JSON.parse(sessionStorage.getItem(draftKey));sessionStorage.removeItem(draftKey)}catch{}
if(state){edits=state.edits;install();loadLearner();state.records.forEach((r,i)=>Object.assign(records[i],r));isTeacher=state.teacher;dbKey="em.class.v2."+location.pathname+"."+(edits.id||0)}
$('#acts').append(act('更多',more,'more'));
document.addEventListener('click',e=>{if(e.target.closest('[data-k=light]')){halt();try{sessionStorage.setItem(draftKey,JSON.stringify({edits,records,idx,teacher:isTeacher}))}catch{}}},true);
addEventListener('keydown',e=>{if(!isTeacher&&e.key.toLowerCase()==='h')e.stopImmediatePropagation();if(inkMode){if(e.key==='Escape')pen();e.stopImmediatePropagation()}},true);
function nav(){
if(embedded)return;let list=available(),j=list.indexOf(idx),move=d=>K.go('lab'+list[(j+d+list.length)%list.length]);
$('#nav').replaceChildren(act('‹ 上一实验',()=>move(-1),'prior'),act('0'+(j+1)+'  /  0'+list.length+'　'+params().t+'　⌃',library,'catalog'),act('下一实验 ›',()=>move(1),'after'));
$('h1').textContent='电磁感应 · 实验课堂 2.1';document.body.dataset.step=tab;document.body.classList.toggle('teacher',isTeacher)}
K.start({key:'em.studio.21.'+(edits.id||'1'),pages,quiz,credit:'',about:'<p>拖动空白处旋转，滚轮或双指缩放。底部课名可切换实验。先选预测，再操作、观察、定格讲解和练习。</p><p>左右键定位关键帧，讲解时逐步翻板书。空格播放或暂停。暂停保留瞬时读数。拖磁铁测最近约 150 ms 平均速度，拖棒和转子沿预设轨迹取样。发电机转速固定慢放 4 倍。分屏联动用于定位，播放时各自按物理时间推进。</p><p>表头正值向右，超量程时指针限位。模型与导线为教学示意，未按统一比例绘制。图层和特写在更多中设置。理论参考 OpenStax University Physics Vol. 2 第 13 章和 14.1 节。</p>'});
if(state)K.go('lab'+state.idx);if(embedded)connectPane();else paint();
})()
