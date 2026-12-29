case 210:{
 const colors=v===0?['#465ee8','#865be1']:['#f63d79',C]
 for(let i=0;i<3;i++){
  let X=36+i*64
  let q=col(C).lerp(col(colors[i===2?1:0]),a)
  glass(X,38,39,69,.682,'#'+q.getHexString())
  if(v!==2){tile(X-3,9,6,21,S);tile(X-6,4,12,13,M);if(b<1)orb(X,33+b*25,3,v?W:P)}
  note(X,124,['NaOH','石灰水','水'][i],W)
  note(X,141,i===2?d:c,i===2?S:v?M:A,12)
 }
 return report('同滴比色',v===2?'无色不能判断酸碱性':'右管保留指示剂原色',['试剂',opt()],['两种碱液',c],['水对照',d])}
case 211:{
 let label=v===1?'水':'石灰水'
 for(let j=0;j<2;j++){
 let X=j?154:46
 glass(X,41,71,76,.769,j||!b?C:'#b5d4e6')
 note(X,135,j?'NaOH':label,W)
 pen(X,106,X,24,S,3);pen(X,24,100,24,S,3)
 if(a&&a<1)bubbles(X,105,12,45,1,A)
 if(!j)for(let i=0;i<39*b;i++)oval(X+27*sin(i*2.36),88+21*sin(i*5.735+4*b),2+i%2,2,W)
 }
 note(100,10,v===2?'关阀':'少量 CO₂',B)
 if(a&&a<1)for(let j of [-1,1])arr(100,24,100+j*44,24,B)
 return report('气体进入溶液',b>.025?'白色来自难溶的碳酸钙':'气泡与沉淀要分开记录',['气阀',a>0&&a<1?'打开':'关闭'],[label,b>.025?'白色浑浊':'澄清'],['NaOH 溶液','澄清'])}
case 212:{
 for(let i=0;i<2;i++){
 let x=52+96*i,l=i?b:a
 glass(x,21,78,99,.227);tile(x-41,18,82,8,S,2)
 tile(x-7,8,14,31,M);pen(x,5,x,41,D,7)
 oval(x,43+l*23,7+25*l,11+21*l,gradient(x-31,26,x+32,78,'#d24344','#ffc781','#f05b41'),M)
 note(x,109,!i&&v!==1?'NaOH':'水',W,12)
 note(x,136,!i&&v===2?'空气':'CO₂',S)
 if(l>.02)arr(x,4,x,36,B)
 }
 return report('内外气压','气球开口通大气，轮廓示意',['左侧',d],['右侧',e],['两瓶形变',abs(a-b)<.026?'相近':a>b?'左侧较大':'右侧较大'])}
case 213:{
 const x=34,Y=104
 oval(x,84,26,26,'#a3bacb44',W)
 tile(x-10,38,20,25,'#b3dcec44',2,S)
 if(a>.01)oval(x,100,19*sqrt(a),7*a,C)
 tile(16,12,24,16,'#74cce333',3,S)
 if(a<1)tile(18,13+12*a,20,13*(1-a),A,2)
 pen(28,28,28,77,W,2)
 note(9,35,'K',M,12)
 if(t<.084||v===2)pen(19,34,37,34,B,2.2);else pen(28,25,28,43,B,2.2)
 const pt=[[40,50],[40,35],[86,35],[86,51]]
 lines(pt,S,3)
 glass(95,41,33,67,.47+.164*e);glass(164,41,34,67,.47-.164*e,C)
 for(let n of [95,164])tile(n-18,37,36,7,S)
 lines([[170,51],[170,27],[188,27]],W,2)
 arr(189,10,189,25,B)
 const pts=[[157,98],[157,25],[104,25],[104,94]]
 lines(pts,W,4.6)
 let progress=(.103+c*.897)*195
 for(let i=1;i<4;i++){
 let [X,Y]=pts[i-1],[xx,yy]=pts[i],L=abs(xx-X)+abs(yy-Y)
 if(progress>0){let h=clamp(progress/L);pen(X,Y,lerp(X,xx,h),lerp(Y,yy,h),'#2377ea',3.4)}
 progress-=L
 }
 if(c>.35)arr(146,14,109,14,C)
 for(let i=0;i<d*34;i++)oval(95+11*sin(i*3.721),87+15*cos(2.531*i),2.24,1.64,'#3683fe',C,.45)
 for(let i=0;i<3;i++)note([34,95,164][i],125,['①','②','③'][i],W,15)
 note(100,143,b>.003?'① ② 内压低于大气压':'内外等压',B,11)
 return report('追踪蓝液','只看②和③之间的液柱',['①加入',!a?'无':v?'水':'碱液'],['蓝液',c>.99?'进入②':c>.005?'沿管上升':'未上升'],['②内',d>.002?'蓝色沉淀':'未见沉淀'])}
case 214:{
 glass(100,72,154,57,.755)
 for(let j of [-1,1]){
 let x=100+56*j
 pen(x,108,x,24,W,3);pen(x,24,100+24*j,24,W,2);tile(x-4,63,8,51,S,1)
 // Electrode signs sit to the outside of both wires.
 }
 pen(76,24,120,24-c*42,B,3);orb(76,24,4,B);orb(124,24,4,B)
 orb(44,43,11,b?B:S);note(24,49,'+',M,15);note(168,49,'−',C,15)
 note(88,42,a?'闭合':'断开',W,12)
 for(let i=0;i<4;i++){
 let left=i%2===0,x=68+22*i+(a&&v!==2?(left?-9:9):0)
 orb(x,left?95:114,5,v===2?S:left?A:P);if(left&&v===1)orb(x+14,95,5,A)
 if(a&&v!==2)arr(x+3,left?87:106,x+(left?-9:14),left?87:106,left?A:B)
 }
 note(100,142,v===2?'蒸馏水':!a?(v?'OH⁻ 和 Ca²⁺':'OH⁻ 和 Na⁺'):v?'OH⁻  ←   →  Ca²⁺':'OH⁻  ←   →  Na⁺',W,12)
 return report('导电检测','低于阈值时灯泡不亮',['电路',a?'闭合':'断开'],['指示灯',b?'发光':'未亮'],['定向移动',a&&v!==2?'有':'未显示'])}
