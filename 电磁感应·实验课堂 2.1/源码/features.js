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
field('课堂抽问',q,0,2),...[0,2].map(j=>el('div',{class:'lineflex'},field('ABCD'[j],q[1],j),field('ABCD'[j+1],q[1],j+1))),choice('正确选项',seq(4,k=>[k,'ABCD'[k]]),q[2],v=>q[2]=v),field('答案解析',q,3,2));
let warn=el('small',{class:'warning'});
function apply(save){
for(let k of a.order){let z=a.items[k],q=z.question;if([z.title,z.note,q[0],...q[1],q[3]].some(x=>!x.trim())||new Set(q[1].map(s=>s.trim())).size!==4){warn.textContent=def[k].t+'有空白或重复选项，请修改';return}}
a.id=Date.now();saveProfile();edits=a;K.close();install();loadLearner();K.go('lab'+a.order[0]);if(save)download();else toast('已应用到本次课堂，长期保存请另存 HTML')}
K.modal(title('教师编辑'),p('可改顺序、初始条件和抽问题。物理模型与操作挑战保持原设定，换题后请核对答案和解析。'),box,warn,el('div',{class:'actionbar'},two(act('取消',K.close),act('应用',()=>apply(false),'apply'),btn('另存 HTML',()=>apply(true),'pri','export'))),act('重置为原版草稿',()=>{a=structuredClone(config);show()}))
}
show()}
function download(){let end='<'+ '/script>',body=templateHead+'<script type="application/json" id="config">'+JSON.stringify(edits).replace(/</g,'\\u003c')+end+'\n<script>'+src+end+'</body></html>',blob=new Blob([body],{type:'text/html;charset=utf-8'});let link=el('a',{download:'电磁感应·授课版.html',href:URL.createObjectURL(blob)});link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)}
function resize(){window.dispatchEvent(new Event('resize'));K.wake()}
