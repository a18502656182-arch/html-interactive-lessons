const teaching=[
['若磁铁停在线圈旁，电压会保持峰值吗？','磁场强，电压就高。','把靠近和远离调到相同位置，两个读数为什么反号？','同一位置磁通链相同，速度相反，变化率反号。','磁通与变化率','变化率'],
['磁场恰好为零时，左环有没有电流？','磁场为零就没有电流。','让右环接通，比较过零与磁场峰值，两次电流如何？','电流由磁场的变化率决定，过零时最大，峰值时为零。','回路判断','闭合条件'],
['原电流增加和减小时，副边的符号是否相同？','原电流方向不变，副电压就不变。','保持原边条件，交换副边参考方向，什么改变了？','读数反号，原电流和磁场不变。','互感计算','符号约定'],
['回路断开时，棒运动还会有电动势吗？','开路后所有读数都为零。','保持相同运动，开路后为什么不用再克服安培力？','仍有动生电动势，理想开路中没有电流，磁阻力为零。','能量守恒','动生电动势'],
['转得更快，磁通链峰值会随之增加吗？','频率增加，两个峰值都增大。','把频率加倍，比较同相位的电动势与磁通链。','同一角度的磁通链不变，电动势加倍。','相位与求导','峰值相位'],
['完整铜管中的磁铁能悬停吗？','阻力会使它最终静止在空中。','假设管子足够长，阻力和重力相等时，速度是多少？','合力为零仅说明加速度为零。长管中速度趋近 mg/k。','微分方程','阻尼与速度']
];
const keyEvents=[
['靠近时磁通链增加','保持磁通，电动势归零','拉远时，电动势反号'],
['磁场减弱，闭环出现电流','过零瞬间，电流达到峰值','磁场开始增大，电流反向'],
['原电流上升，副边出现电压','原电流恒定，副边归零','断开时，副电压反号'],
['右移扩大回路','棒静止，电动势为零','左移时，感应电流反向'],
['磁通链从正峰值下降','90° 时电动势达到正峰值','转过半周，电动势转负'],
['同高释放','开槽管中的磁铁先触底','完整铜管中的磁铁后触底']
];
function coach(i){let t=teaching[i],d=def[i];return [['先问',t[0]],['预期回答',['不会。停住后电动势为零。','有。磁场过零时变化最快。','不同。两段变化率异号。','有。棒中的电荷仍受到磁场力。','不会。只会改变磁通链变化的快慢。','不能。停住后阻力也变为零。'][i]],['常见误答',t[1]],['追问',t[2]],['判断依据',t[3]]]}
function compareText(){let a=S.save,b=get();if(!a)return '';let prev=calc(idx,Math.min(1,b.t/graphData.old[0].T),a.p,a.o,a.z),d=params(),diff=+(a.p!==b.p)+(a.o!==b.o)+ +(a.z!==b.z);
let str='虚线 A · '+d.opt[a.o]+'，'+a.p+' '+d.param[1]+'。'+(a.z!==b.z?aux[idx][0]+'从 '+a.z+' 改为 '+b.z+' '+aux[idx][1]+'。':'')+(a.p!==b.p?d.param[0]+' 改为 '+b.p+' '+d.param[1]+'。':'主参数不变。')+(a.o!==b.o?'切换为'+d.opt[b.o]+'。':'选项不变。');
if(S.manual||b.t>prev.T+.0001)return str+(S.manual?'回到预设轨迹再比较。':'此刻已超出对照时长。');
let delta=(x,y)=>((x-y)>.0005?'+':'')+f(x-y,3);
return str+'同一时刻 B−A　'+d.lab[0]+' '+delta(b.a,prev.a)+' '+d.lab[1]+'，'+d.lab[2]+' '+delta(b.b,prev.b)+' '+d.lab[3]+'。'+(diff>1?'同时改变了多个条件，不能单独归因。':diff?(a.z!==b.z?['磁通链与电动势都正比于磁极强度。','场强峰值改变了电流振幅。','电流峰值改变了副电压振幅。','电动势正比于磁感应强度。','磁通链峰值正比于磁感应强度。','质量越大，理论终端速度越高。'][idx]:a.p!==b.p?['周期改变了运动速度和同一时刻的位置。','磁场不变，闭环电流与电阻成反比。','原电流不变，副电动势正比于互感。','峰值速度改变了往返周期和瞬时速度。','频率同时改变角速度及同一时刻的相位。','阻尼越大，终端速率越低。'][idx]:['反转磁极，两项读数反号。','开关只改变右环的导电路径。','测量参考方向反转，原场不变。','断开回路后仍有动生电动势。','反转磁场，两项读数反号。','剖视只改变画面，两条曲线应重合。'][idx]):'两个实验条件相同。')}
function checkpoints(){
let list=el('div',{class:'points'});
for(let [s,u] of params().st){let r=calc(idx,u,S.p,S.o,S.z);list.append(btn(s+'　'+f(r.t)+' s<br><b>'+number(r.a)+' '+params().lab[1]+'</b>　'+number(r.b)+' '+params().lab[3],()=>{K.close();seek(u,true)},'l'))}
K.modal(h2('','关键帧对照'),p(params().lab[0]+'（蓝）与'+params().lab[2]+'。点任一行回到对应状态。'),list,btn('返回',K.close))}
const title=t=>el('h3',{text:t}),tools=(...a)=>el('div',{class:'tools'},...a),act=(t,fn,k)=>btn(t,fn,'',k);
function catalog(){
halt();let box=el('div',{class:'edit'}),list=el('div'),input=el('input',{placeholder:'搜索实验、题型或知识点',type:'search',oninput:()=>render()});
function render(){list.replaceChildren();let txt=input.value.trim().toLowerCase(),priority=i=>def[i].t.toLowerCase().includes(txt)?0:teaching[i][4].includes(txt)?1:2;for(let i of available().sort((a,b)=>priority(a)-priority(b))){let t=teaching[i],d=def[i];if(![d.t,d.eq,d.law,d.model,...t,edits.items[i].question[0]].join('').toLowerCase().includes(input.value.trim().toLowerCase()))continue;
let open=n=>{K.close();K.go('lab'+i);showTab(n)};
list.append(el('div',{class:'catalog'},el('span',{text:d.t+' · '+t[4]}),tools(act('演示',()=>open(0)),act('练习',()=>open(2)))))}if(!list.children.length)list.textContent='没有找到，试试“磁通”或“互感”。'}
box.append(input,list);render();K.modal(title('电磁感应 · 实验与题型'),p('主线　磁通怎样改变？电动势何时产生？机械能去了哪里？'),box,tools(act('学习记录',report),act('回到课堂',K.close)))}
function report(){
halt();let list=el('div');
for(let i of available()){let r=records[i],q=r.pred,a=r.done?'达成':r.tried?'需重试':'待操作';list.append(el('div',{class:'catalog'},el('div',{},def[i].t,el('small',{text:'预测 · '+(q||'未答')+'　操作 · '+a+'　迁移 · '+(r.transfer||'未答')}),el('small',{text:(r.issue?'建议复习 · '+teaching[i][5]+'。':'')+(r.reason?'解释自评 · '+r.reason:'')})),act('回练',()=>{K.close();K.go('lab'+i);showTab(2)})))}
K.modal(title('学习记录'),p('当前学习代号　'+esc(learner)+'。预测与迁移区分首次答对、提示后答对和待修正。解释由学生自行核对。'),list,tools(act('本机档案',archive,'profiles'),act('返回',K.close)))}
function check(kind){
halt();let q=info().question,predict=kind==='pred',z=teaching[idx],n=S[kind+'Miss']||0,correct=predict?q[2]:0;
let answers=predict?q[1]:[z[3],z[1]],items=answers.map((t,i)=>[t,i]);let pos=(idx+1+n)%items.length;items.push(...items.splice(0,pos));
let choices=items.map(([t,i])=>act(esc(t),()=>{
let ok=i===correct;markSkill(predict?'预测':'迁移',ok);
if(ok){S[kind]=S[kind]==='首次答对'?'首次答对':n?'提示后答对':'首次答对';K.close();showTab(2);K.modal(title('判断正确'),p(esc(predict?q[3]:z[3])),two(act('回实验验证',()=>{K.close();showTab(0)}),act('继续练习',K.close)))}
else{S[kind+'Miss']=n+1;S[kind]='待修正';S.issue=true;K.modal(title('再想一步'),p(esc(t)),tip(predict?(edits.id?'再核对题目的条件，带着这个判断去做实验。':['磁通链不变时，它对时间的导数是多少？','把绕环一周的电场积分和连续导电路径分开判断。','先看原电流曲线在平台段的斜率。','能量守恒要求功率的单位是瓦特。','先看余弦函数在峰值处的斜率。','从开槽前后电荷能否沿管壁绕行来判断。'][idx]):params().hint),tools(act('重试',()=>check(kind)),act('去实验',()=>{K.close();showTab(0)})))}},'ans'+i));
K.modal(title(predict?'先预测，再操作':'迁移判断'),p(esc(predict?q[0]:z[2])),...choices,act('返回',K.close))}
function reflect(){halt();let r=S;K.modal(title('用一句话解释'),p(teaching[idx][0]),el('div',{class:'edit'},el('textarea',{rows:3,placeholder:'先口述或写下理由，随后揭晓。',text:r.own||'',oninput:e=>r.own=e.target.value})),act('核对依据',()=>{K.modal(title('解释自评'),p(esc(r.own||'回想刚才的口述')),tip(coach(idx)[1][1]),p(params().law),two(...['解释清楚','需要复习'].map((t,i)=>act(t,()=>{r.reason=t;if(i)r.issue=true;report()}))))}))}
function paper(answers){
let sheet=el('main',{id:'paper',class:answers?'teachers':'students'},el('h1',{text:'大学物理 · 电磁感应　'+(answers?'教师提纲':'实验任务单')}));$('#paper')?.remove();
for(let i of available()){let d=def[i],a=edits.items[i],q=a.question;
sheet.append(el('section',{},title('0'+(available().indexOf(i)+1)+'　'+d.t+'　'+a.title),p(esc(a.note)),p('起始条件　'+d.param[0]+' = '+a.p+' '+d.param[1]+'　'+d.opt[a.o]+'　'+aux[i][0]+' = '+(a.z??aux[i][5])+' '+aux[i][1]),p('实验任务　'+d.task),p(esc(q[0])),p(q[1].map((s,i)=>'ABCD'[i]+'　'+esc(s)).join('　　')),answers?p('参考答案　'+('ABCD'[q[2]])+'　'+esc(q[3])+'<br>'+coach(i).map(x=>x.join('　')).join('<br>')+'<br><br>逐步讲解<br>'+talks[i].map(([q,a],j)=>'0'+(j+1)+'　'+q+'<br>'+a).join('<br>')):p('记录　t = ______ s　　 '+d.lab[0]+' = ______ '+d.lab[1]+'　　 '+d.lab[2]+' = ______ '+d.lab[3]+'<br><br>解释　____________________________________________________________<br><br>　　　____________________________________________________________')))}
document.body.append(sheet);window.print()}

