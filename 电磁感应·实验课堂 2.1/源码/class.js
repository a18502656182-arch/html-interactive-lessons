const title=t=>el('h3',{text:t}),tools=(...a)=>el('div',{class:'tools'},...a),act=(t,fn,k)=>btn(t,fn,'',k);
const predict=[
['N 极朝左，从右侧穿过线圈，中途停一下。前后两段电动势方向如何？',['方向相同','方向相反','两段都为零'],1,'磁通链先增后减，斜率换号。'],
['两环中磁场同时减小过零。左环闭合、右环断开，哪只表偏转？',['只有左边的电流表','只有右边的电压表','两只表都偏转'],2,'右环缺口有电压，理想电压表不形成持续电流。'],
['原边接通后再断开。副边电压的两个脉冲有什么关系？',['极性相反','极性相同','只有接通时有脉冲'],0,'两段原电流的斜率相反。'],
['保持棒的运动不变，断开回路。克服磁力的功率怎样变？',['不变','降为零','增大'],1,'电流为零，安培力消失。'],
['保持磁场不变，把转速加倍，电压峰值怎样变？',['不变','变为一半','变为两倍'],2,'单位时间内转过的角度加倍。'],
['从同一高度释放相同磁铁，哪一侧先落底？',['开槽管','完整铜管','同时落底'],0,'开槽削弱了环流，制动较弱。']];
const tests=[
['正向磁通链在 0.1 s 内均匀增加 0.6 mWb，电动势多大？',['−6 mV','+6 mV','−0.06 mV'],0,'ℰ = −ΔΨ/Δt = −6 mV。'],
['B = B₀ cos(πt)，哪个时刻左环正向电流最大？',['0 s','0.5 s','1 s'],1,'正向电流与 sin(πt) 成正比。'],
['同向参考下，M = 8 mH，原电流以 3 A/s 下降，副边电压是多少？',['−24 mV','+24 mV','0 mV'],1,'电流变化率为负，负负得正。'],
['0.50 T 磁场中，长 0.20 m 的棒以 0.50 m/s 右移，电动势大小为多少？',['5 mV','50 mV','500 mV'],1,'BLv = 0.050 V。'],
['频率 4 Hz，从正磁通峰值到第一次电动势正峰值需要多久？',['0.25 s','0.125 s','0.0625 s'],2,'经历四分之一周期，即 1/(4f)。'],
['在线性阻尼模型里，达到终端速率时受到的阻力大小如何？',['等于重力','小于重力','大于重力'],0,'加速度趋于零，两力平衡。']];
const transfers=[
['用相同绕组再串联一只同向线圈，磁通变化完全相同，总电动势如何？',['不变','加倍','抵消'],1,'同向串联，两个感应电动势相加。'],
['右环仍断开，把两环面积同时减半，其他条件不变。左电流、右缺口电压的峰值如何变化？',['两者都减半','仅左电流减半','仅缺口电压减半','两者都不变'],0,'外场相同时，电动势峰值与面积成正比。'],
['互感不变，同样的原电流变化在两倍时间内完成，波形等比拉长。副电压峰值如何？',['不变','加倍','减半'],2,'时间拉长后，斜率减半。'],
['保持 B、L 和棒速不变，闭合回路电阻翻倍，发热功率如何？',['翻倍','减半','不变','减为四分之一'],1,'电动势不变，P = ℰ²/R。'],
['转速减半，匝数加倍，面积和磁场不变。频率与电压峰值分别怎样变？',['频率减半，峰值不变','两者都减半','频率不变，峰值加倍'],0,'频率由转速决定，峰值与匝数和转速的乘积成正比。'],
['质量不变，换用阻尼系数加倍的管，理论终端速率怎样变？',['加倍','不变','减半'],2,'令加速度为零，v∞ = mg/k。']];
const examples=[
['100 匝同向绕组，每匝正向磁通在 0.20 s 内由 4 μWb 均匀增至 14 μWb。','感应电动势及方向。','ΔΦ = 14 − 4 = 10 μWb。','ΔΨ = 100 ΔΦ = 1.00 mWb。','ℰ = −ΔΨ/Δt = −5.00 mV，从左端看沿顺时针。'],
['两环面积均为 0.010 m²，B = 0.10 cos(πt) T。左环 0.50 Ω，右环开路，电压表理想。','t = 0.50 s 时两表读数和右环电流。','dB/dt = −0.10π sin(πt) = −0.314 T/s。','ℰ = −S dB/dt ≈ 3.14 mV，右表读数为 3.14 mV。','左表 I = ℰ/R ≈ 6.28 mA，右环开路，I右 = 0。'],
['M = 8 mH，同向参考，原电流在 1.60 s 内由 0 平滑升至 2 A。','这段时间内的平均副电动势。','平均变化率为 2/1.60 = 1.25 A/s。','ΔΨ₂ = MΔI₁ = 16 mWb。','平均 ℰ₂ = −16/1.60 = −10.0 mV，与瞬时峰值不同。'],
['B = 0.50 T，L = 0.20 m，R = 2 Ω。棒正以 0.50 m/s 向右运动，回路闭合。','电流、克服磁力的功率及发热功率。','ℰ = −BLv = −0.050 V。','I = ℰ/R = −0.025 A，磁力大小 B|I|L = 0.0025 N。','P外 = 0.0025 × 0.50 = 1.25 mW，I²R = 1.25 mW。'],
['N = 50，B = 0.20 T，S = 0.010 m²，f = 1 Hz，初始正法线与磁场同向。','电压峰值和 t = 0.125 s 时的电动势。','ω = 2πf = 2π rad/s，此时 θ = π/4。','ℰₘ = NBSω ≈ 0.628 V。','ℰ = ℰₘ sin(π/4) ≈ 0.444 V。'],
['完整管长按落距 1.20 m 计。m = 0.050 kg，k = 1.60 N·s/m，g = 9.81 m/s²，从静止释放。','终端速率和到达底部的时间。','涡流阻碍下落，mg = kv∞，得 v∞ ≈ 0.307 m/s。','τ = m/k = 0.03125 s，y = v∞[t − τ(1 − exp(−t/τ))]。','落底时 t 远大于 τ，忽略指数项，t ≈ 1.20/v∞ + τ ≈ 3.95 s。']];
const pairs=[
[['磁通链','穿越用时','电动势','磁极强度'],['mWb','s','mV','A·m']],
[['左环','断开缺口','磁场峰值时','磁场过零时'],['串联电流表','跨接电压表','电动势为零','电动势幅值最大']],
[['互感','原电流','副电压','电流斜率'],['mH','A','mV','A/s']],
[['磁感应强度','棒速','负载电阻','发热功率'],['T','m/s','Ω','mW']],
[['滑环','电刷','线圈法线','频率'],['随轴旋转','固定接触','标定正向','每秒转数']],
[['开槽管','完整管','阻尼系数','时间常量'],['环流受阻','涡流制动','N·s/m','m/k']]];
function model(i,z){return modelText(i,z)+' '+['穿越中段静止，轨迹用两段半余弦连接。','左表理想，右表正端按回路正向标定。','沿芯亮线示意磁通强弱。','外力仅计抵消安培力的分量。','橙箭头示意负载接通时的线圈电流。','速度条分别按自由落体末速和理论终端速率归一。'][i]}
function guideView(){K.modal(title(params().t+' · 讲稿'),p(esc(info().note)),p(model(idx,S.z)),...board(get()).flatMap(([n,m,a],j)=>[sec((j+1)+'　'+n),p(m+'　'+a)]),p(params().law),act('关闭',K.close))}
function paper(answers){let sheet=el('main',{id:'paper',class:answers?'teachers':'students'},title('电磁感应 · '+(answers?'教师参考':'实验任务单')+'　2.1'));
for(let i of available()){let d=def[i],a=predict[i],b=transfers[i],m=edits.items[i],x=examples[i],y=m.z??aux[i][5];sheet.append(el('section',{},title(d.t),p(esc(m.note)),p(d.param[0]+' = '+m.p+' '+d.param[1]+'　'+aux[i][0]+' = '+y+' '+aux[i][1]+'　'+d.opt[m.o]),...[[a,'预测'],[b,'迁移']].flatMap(([q,t])=>[p(t+'　'+q[0]),p(q[1].map((s,j)=>'ABCD'[j]+'　'+s).join('　')),answers?p(q[3]):null]),p('操作　'+d.task),p(answers?d.hint+' '+d.why:'读数与解释　_____________________________'),p('例题　已知 '+x[0]+' 求 '+x[1]),answers?p(x.slice(2).join(' ')):p('分步解　_________________________________')))}
K.close();document.body.append(sheet);window.print();sheet.remove()}
function example(){let a=examples[idx];K.modal(title(params().t+' · 例题'),sec('已知'),p(a[0]),sec('求'),p(a[1]),sec('分步解'),...a.slice(2).map((s,j)=>p((j+1)+'　'+s)),act('返回',K.close))}
function transfer(){let [q,a,k,why]=transfers[idx];K.modal(title('迁移判断'),p(q),...a.map((s,j)=>act(s,()=>{S.transfer=j===k?'答对':'待修正';markSkill('迁移',j===k);K.modal(title(j===k?'回答正确':'再想一想'),p(why),act('重做',transfer),act('返回',K.close))},'tx'+j)),act('返回',K.close))}
function ask(){let [q,a,k,why]=info().question;K.modal(title('课堂抽问'),p(esc(q)),...a.map((s,j)=>p('ABCD'[j]+'　'+esc(s))),btn('揭晓',()=>K.modal(title(esc(a[k])),p(esc(why)),act('返回',K.close)),'pri'))}
function reflect(){let box=el('textarea',{rows:4,placeholder:'写下观察与解释'});box.value=S.own||'';K.modal(title('解释自评'),p(esc(info().title)),box,btn('对照原理',()=>{S.own=box.value;saveProfile();K.modal(title('对照原理'),p(esc(S.own)),tip(params().law),two(...['能独立解释','还需要练习'].map((x,j)=>act(x,()=>{S.reason=x;markSkill('解释',!j);K.close()}))))},'pri'),act('取消',K.close))}
function side(){nav();queueMicrotask(()=>{resize();paint()});
let d=params(),a=predict[idx],steps=['猜','做','看','讲','练'],out=[el('div',{class:'path'},...steps.map((x,i)=>el('span',{text:x,class:i===tab?'now':i<tab?'past':''})))];
let action=(t,fn,key='advance')=>btn(t,fn,'pri',key),back=()=>showTab(tab-1);
if(!tab){
let submit=action('提交预测，开始实验',()=>{if(S.choice==null)return;let ok=S.choice===a[2];S.pred=ok?'答对':'待修正';markSkill('预测',ok);showTab(1)},'predict');submit.disabled=S.choice==null;
out.push(el('div',{class:'topicQ',text:info().title}),p(a[0]),el('div',{class:'options'},...a[1].map((x,i)=>btn('ABC'[i]+'　'+x,()=>{S.choice=i;renderStep()},S.choice===i?'selected':'','guess'+i))),submit)}
if(tab===1){
out.push(p(esc(info().note)),...readouts(),...inputs(),sec('操作挑战'),p(d.task),el('div',{class:'feedback'},K.L(()=>S.answer||'')),
two(act('重新预测',back),action('检验并观察',()=>{halt();let r=get(),ok=d.test(r);S.done=ok;S.tried=true;S.answer=ok?d.why:d.hint;markSkill('操作',ok);if(ok)showTab(2);else renderStep()},'judge')),act('直接观察',()=>showTab(2),'skip'))}
if(tab===2){let a=d.lab;out.push(...readouts(),el('div',{class:'legend',html:'<span>'+a[0]+' / '+a[1]+'</span><span>'+a[2]+' / '+a[3]+'</span>'}),graph(175),p('预测'+S.pred+'。'+predict[idx][3]),p(S.manual?'手动定格，曲线为预设轨迹。拖图返回轨迹。':'拖动曲线定位时刻。'+(S.save?'虚线为保存的对照。':'')),two(act(S.save?'清除对照':'保留对照',()=>{S.save=S.save?null:{p:S.p,o:S.o,u:S.u,z:S.z};regraph();renderStep()},'savecurve'),act('记录读数',logPoint,'log')),two(act('返回操作',back),action('定格讲解',()=>showTab(3),'board')))}
if(tab===3)out.push(boardPage(),two(act(S.step?'上一步':'返回观察',()=>{if(S.step){S.step--;renderStep()}else back()},'bstep'),action(S.step<3?'下一步　'+(S.step+1)+' / 4':'进入练习',()=>{if(S.step<3){S.step++;renderStep()}else showTab(4)},'reveal')));
if(tab===4)out.push(el('div',{class:'topicQ',text:'例题 · '+d.t}),sec('已知'),p(examples[idx][0]),sec('求'),p(examples[idx][1]),action('查看分步解',example,'solution'),two(act('迁移判断',transfer,'transfer'),act('连线 · 排序 · 绘图',practices,'moreTasks')),two(act('课堂抽问',ask,'ask'),act('本课自测',()=>{let [q,o,a,e]=tests[idx];quiz.splice(0,quiz.length,{q,o,a,e,go:'lab'+idx});find('quiz').click()},'test')),two(act('返回板书',back),act('解释自评',reflect)));
if(focus)out.splice(tab===3?out.length:1,0,el('div',{id:'mapSlot'}));
return out}
function library(){K.modal(title('选择实验'),...available().map((i,j)=>act('0'+(j+1)+'　'+def[i].t,()=>{K.close();K.go('lab'+i)},'go'+i)),act('关闭',K.close))}
function more(){
halt();let group=(t,...a)=>[sec(t),el('div',{class:'layerGrid'},...a)],use=fn=>()=>{K.close();fn()};
K.modal(title(params().t+' · '+(isTeacher?'老师模式':'学生模式')),
...group('课堂',act(isTeacher?'切换学生模式':'切换老师模式',use(()=>{isTeacher=!isTeacher;renderStep()}),'role'),act('学习记录',archive,'archive'),act('图层与标注',layerMenu,'layers'),act(focus?'恢复全景':'器材特写',use(()=>{focus=!focus;renderStep();cam()}),'zoom'),act('复位视角',use(()=>{focus=false;renderStep();cam()}),'home'),act('使用说明',()=>find('about').click())),
...(unlocked()?group('实验',act('实验台',()=>K.modal(title('实验台'),p('首次切换实验时先做预测。拖动进度可联动定位，播放时各自按实际参数运行。'),act('分屏对照',splitLab,'split'),act('自由搭建',workshop,'workshop'),act('返回',more)),'bench'),act('实验记录',recordsView,'records'),act('原理与模型',()=>K.modal(title(params().t),p(params().law),p(model(idx,S.z)),act('关闭',K.close)),'model'),idx===2&&tab!==3?act('切换极性 · '+params().opt[S.o],use(toggle),'polarity'):null):[]),
...(isTeacher?group('教学工具',act('画笔',use(pen),'pen'),act('备课',teacher,'teacher'),act('纯演示',use(()=>find('cine').click()),'demo'),act('打印任务单',()=>paper(false),'print'),unlocked()?act('讲稿',guideView,'guide'):null,unlocked()?act('打印教师版',()=>paper(true),'printKey'):null,unlocked()?act('导出短片',exportClip,'film'):null):[]),act('返回课堂',K.close,'closeMore'))}
