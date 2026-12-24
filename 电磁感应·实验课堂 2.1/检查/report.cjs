process.chdir(__dirname);
const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),get=p=>JSON.parse(read(p+'.json')),names=['磁铁与线圈','开环与闭环','双线圈互感','导体棒切割','交流发电','涡流制动'],size=['1920dark','1920light','1366dark','1366light','390dark','390light'],grade=size.map(get),board=get('board'),meters=get('meters'),clocks=read('clock.jsonl').trim().split('\n').map(x=>JSON.parse(x)),motion=get('motion'),ex=get('exercise');
let table=(titles,rows)=>'<div class="wrap"><table><thead><tr>'+titles.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
let fmt=n=>n.toFixed(4),lab=i=>'0'+(i+1)+' '+names[i],clean=s=>s.replace(/(dΨ|dΦ|dB|dI₁|dv)\s+dt/g,'$1/dt').replace(/\s+/g,' '),checks=['guess','do','see','teach','practice'],cn=['猜','做','看','讲','练'];
let body='<header><span>大学物理　/　06 组实验</span><h1>电磁感应 · 实验课堂 2.1</h1><p>本地验收记录　·　Windows / Chrome 离线运行</p><a href="电磁感应 2.1.html">打开课件 ↗</a>　<a href="#board">板书逐步记录</a>　<a href="#views">六页截图</a></header>';
body+='<h2>01　播放与读数</h2><p>交流发电固定慢放 4 倍。每次从 0° 点击播放，设置 3000 ms 定时器后按暂停。记录浏览器实际经过时间，逐帧读取动画相位，累加跨越整圈的角度。计时器调度带来数毫秒误差。</p>';
body+=table(['轮次','0.5 Hz 实际时长','转过圈数','4 Hz 实际时长','转过圈数','圈数比'],clocks.filter((_,i)=>i%2===0).map((a,j)=>{let b=clocks[2*j+1];return [j+1,fmt(a.wall/1000)+' s',a.turns.toFixed(6),fmt(b.wall/1000)+' s',b.turns.toFixed(6),fmt(b.turns/a.turns)]}));
body+='<p>以下是从起点播放约 0.9 秒后读取的时间滑块进度。进度表示这一趟运动经过的时间比例，物体位置另由运动方程求出。</p>'+table(['实验','参数','经过时间','实验总时长','进度'],motion.filter(x=>x[0]!=='drag').map(([i,v,dt,u,line])=>[lab(i),v+(i?' m/s':' s'),fmt(dt/1000)+' s',line.split(' / ')[1],(100*u).toFixed(2)+'%']));
body+=table(['实验','检验方法与观察'],[
[lab(0),'磁铁从右侧穿过中心到左侧。按下磁铁约 221 ms 后横拖 48 px，读到 '+motion[2][3][1]+' mV，松手约 360 ms 后为 '+motion[2][4][1]+' mV。模拟了间隔较长的输入，未测低性能真机。'],
[lab(1),'在磁场减小过零处，断开右环，左表 6.28 mA，右表 3.14 mV，右环电流 0.000 mA。接通后右表 0.000 mV，右环电流 6.28 mA。按理想电压表模型计算。'],
[lab(2),'接通后原电流 2.00 A，副边 0.000 mV。断开过程中采样约 +15.71 mV，末态两项归零。'],
[lab(3),'右移峰速处两项功率各为 1.250 mW，开路后均为 0.000 mW。外力功率只计克服安培力的部分。'],
[lab(4),'截图检查 N、S、转子方向、法线、滑环、电刷与引出线。转数见上表。'],
[lab(5),'从释放点播放到自动停止，页面物理时间 3.945623 s，浏览器读到停止状态约 3.961 s。默认 k = 1.60 N·s/m，m = 0.050 kg，落距 1.20 m。']]);
body+='<h2>02　指针与控件</h2><p>在默认参数下，每页对 0 到 1 的时间进度取 10,001 个点，找到读数绝对值最大处。把模型定位到该点后，读三维指针的实际旋转角除以单侧满刻度角 1 rad。第六页已撤表。</p>';
body+=table(['页','仪表','峰值绝对值','量程','单侧偏转'],meters.flatMap((list,i)=>list.length?list.map(({range,measured,max},j)=>{let u=i===1&&!j||i===3?' mA':' mV';return [lab(i),i===1?j?'右环缺口电压':'左环电流':['线圈电压','','副边电压','回路电流','输出电压'][i],fmt(max)+u,'±'+range+u,measured.toFixed(2)+'%']}):[[lab(i),'计时器与速度条','—','—','不适用']]));
body+='<p>1366 × 768 学生模式。计入顶栏、底部切换、选项、主按钮、滑块、下拉框和可拖动的曲线，连提交前禁用的按钮也计入。三维器材、空白画布、未展开的菜单与弹窗不计作首屏控件。</p>'+table(['页面',...cn,'最大'],names.map((_,i)=>[lab(i),...checks.map(k=>grade[2].find(a=>a.i===i&&a.step===k).n),Math.max(...grade[2].filter(a=>a.i===i).map(a=>a.n))]));
body+='<h2 id="board">03　六页板书逐步记录</h2><p>用默认时刻进入观察和讲解，再连点三次下一步。每一步读取页面实际文字和时刻，逐行比较之前已显示的内容。下表保留每一步的累积文字，分式改用斜线表示。折叠项可展开。</p>';
for(let i=0;i<6;i++){let steps=board[i];if(steps.length!==4||steps.some((a,k)=>a.t!==steps[0].t||a.rows.length!==k+1||a.rows.some((x,n)=>x!==steps[3].rows[n])))throw Error(lab(i));
body+='<details '+(i===0?'open':'')+'><summary>'+lab(i)+'　·　'+steps.map(a=>a.t.toFixed(3)).join(' / ')+' s　✓</summary>'+table(['步','锁定时刻 / s','板书原文与全部数字'],steps.map((a,j)=>[j+1,a.t.toFixed(9),clean(a.eq)+'<br>'+a.rows.map(clean).join('<br>')]))+'</details>'}

const dims=i=>['1920 × 1080','1366 × 768','390 × 844'][i>>1]+(i%2?'　亮色':'　暗色');
body+='<h2>04　适配和功能检查</h2><p>每个尺寸和主题检查 6 页 × 8 个状态，含四步板书。检查控件中心命中、横向越界、手机单步板书、播放条与内容区边界，以及内容滚动到底是否可见。板框向外伸出的粉笔槽和数学分式装饰不计作文字越界。截图抽查不能替代所有硬件和任意镜头位置的人工检查。</p>';
body+=table(['浏览器视口','状态数','布局告警','有纵向滚动的状态'],grade.map((a,i)=>[dims(i),a.length,a.filter(x=>x.errors.length).length,a.filter(x=>x.scroll>4).length]));
if(grade.some(a=>a.length!==48||a.some(x=>x.errors.length)))throw Error('请复核布局');
body+='<p>手机竖屏可上下滚动下方内容区，讲解时只展示当前一步。手机分屏上下排列。特写小地图独立放在讲解区，特写会主动放大局部器材。</p>';
body+='<ul><li>原 math.cjs 完成 183,210 次交叉检查，最大绝对误差约 3.095 × 10⁻⁷。用数值微分核对磁通、电压、速度、功率和阻尼方程。</li><li>六页都提交过预测，按目标调整条件并通过操作检验，打开了例题、迁移、连线、抽问与本页自测。题目未由物理教师独立审校。</li><li>检查切换身份、图层、特写、备课应用、笔迹工具、讲稿、纯演示、实验台与打印入口。两窗可选不同实验并带回课堂。自由搭建清空接线后重新逐端连线，通过接线挑战。电路求解函数与 2.0 逐字相同。</li><li>横版无声短片得到 '+ex.find(x=>x[0]==='导出短片')[2].toLocaleString('en-US')+' 字节 MP4。未逐帧验片，未实测竖版导出、实体打印、投影仪、手机真机、其他浏览器或指定低配置电脑。</li><li>静置 4 s 后再观察约 850 ms，渲染帧计数 '+ex.find(x=>x[0]==='idle')[1]+' → '+ex.find(x=>x[0]==='idle')[2]+'。此项仅验证静止场景不继续绘制，未跑真机帧率基准。</li></ul>';
body+='<h2 id="views">05　六页截图</h2><p>点击图片看原尺寸。下方列出各页在六种组合下的五步截图。</p><div class="grid">';
for(let i=0;i<6;i++){let f=lab(i)+'.png';fs.copyFileSync('1920dark-'+i+'-do.png','../效果图/'+f);body+='<article><h3>'+lab(i)+'</h3><a href="效果图/'+f+'"><img loading="lazy" alt="'+lab(i)+'" src="效果图/'+f+'"></a>'+size.map((s,j)=>'<p>'+dims(j)+'　'+checks.map((k,m)=>{let file=s+'-'+i+'-'+k+'.png';if(!fs.existsSync(file))throw Error(file);return '<a href="检查/'+file+'">'+cn[m]+'</a>'}).join('　')+'</p>').join('')+'</article>'}
body+='</div><p><a href="检查/board.json">板书原始数据</a>　<a href="检查/meters.json">指针数据</a>　<a href="检查/clock.jsonl">计时记录</a>　<a href="检查/crossSplit.png">分屏</a>　<a href="检查/phoneWork.png">竖屏接线台</a></p>';
fs.writeFileSync('../2.1 验收记录.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>电磁感应 2.1 · 本地验收记录</title><style>body{max-width:1120px;margin:0 auto;padding:24px 4% 80px;background:#f6f7f9;color:#192631;font:16px/1.72 "Microsoft YaHei",sans-serif}h1,h2,h3{line-height:1.35}h2{margin-top:46px}header{padding:25px 5%;background:#171e26;color:#fff;border-radius:10px}header span,header a{color:#ffae7c}a{color:#105f99;text-underline-offset:4px}p,li{max-width:88ch}li{margin-bottom:12px}.wrap{overflow:auto}table{border-collapse:collapse;width:100%;background:white;font-variant-numeric:tabular-nums}td,th{padding:10px;text-align:left;border-bottom:1px solid #dce0e6;min-width:55px}th{color:#44556c;background:#e5ebf1;white-space:nowrap}td:first-child{white-space:nowrap}details{border-bottom:1px solid #cad4df}summary{padding:13px 0;color:#18577c;font-weight:bold;cursor:pointer}details td:last-child{min-width:340px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,445px),1fr));gap:22px}img{width:100%;display:block;border-radius:5px}article p{margin:5px 0;font-size:15px}</style><body>${body}</body></html>`)
console.log('已生成报告',grade.flat().length, '状态', 180,'截图')
