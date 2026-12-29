case 290:{
 let ox=a
 for(let j=0;j<2;j++){
  let x=57+j*86,n=j?ox:2*ox
  note(x,10,j?'正极 O₂':'负极 H₂',j?B:A,12)
  glass(x,29,45,81,(26-n)/26,C)
  for(let n0=0;n0<n;n0+=1.3)oval(x+sin(n0*7)*14,34+2.72*n0,2.48,2.48,j?B:A)
  note(x,133,n.toFixed(1)+' mL',W,12)
 }
 return report('气柱对照','同温同压，体积为模拟值',['氢气',(a*2).toFixed(1)+' mL',2*a/24],['氧气',a.toFixed(1)+' mL',a/24],['体积比',a>.05?'2∶1':'—'])
}
case 291:{
 for(let s of [-1,1]){
 let y=49+s*a*25
 path('M 15 '+y+' Q 84 '+(y+s*36)+' 190 '+y+' Q 65 '+(y+s*13)+' 15 '+y,W)
 }
 for(let i=0;i<3;i++)tile(51+i*38,39,4,24,B)
 if(d)for(let s of [-1,1])tile(27,113+s*b*20,146,8,'#2dc2b9c9',2,W)
 if(c)for(let i=0;i<12;i++)pen(34+11*i,114,48+11*i,121,B,3.4)
 return report('叶片截面','下图为蒙皮样片的分层',['纤维',c?'保留':'移走'],['树脂',d?'保留':'移走'],['样片',t<.487?'未分离':opt()])
}
case 292:{
 for(let i of [0,1]){
  let x=50+100*i
  note(x,14,i?'交联':'链状',i?B:A)
  for(let z of [-1,1])tile(x+z*32-5,72,10,49,S,1)
  let y=71+(!i?c*39:0)
  let head=y-13-21*(1-b)
  tile(x-5,29,10,max(.1,head-29),S,2);oval(x,head,10,10,W)
  lines(range(33,j=>[x+2*j-32,71+(!i?c*39:0)*Math.pow(sin(pi*j/32),2)]),i?B:A,5)
  tile(x-31,126,62,7,a>.5?'#ff6538':'#738a9d',2)
 }
 return report('热压截面','比较相同进度的弯曲程度',['阶段',d],['甲',e],['乙','不熔融'])
}
case 293:{
 tile(83,8,34,16,S)
 let y=108-45*b
 for(let j=0;j<9;j++)lines(range(10,i=>[88+3*j+1.83*sin(i*3+j),24+(y-24)*i/9]),v===2?C:v===1?B:W,2)
 if(a>.01)oval(99,y,23*a,31*a,'#fb7f26ca')
 if(b>.1)for(let i=0;i<(v===2?1:18);i++)oval(v===2?100:100+sin(i*3.7)*13,y+(i%4)*b*2+(v===0?(115-y)*ease(t,.493,.843):0),(v===2?10:3)*b,(v===2?11:2)*b,v===2?'#2c1a11':v===1?'#1f1716':S,W,.56)
 pen(53,127,147,127,W,4)
 return report('纤维末端','结合资料记录和受热现象',['样品',opt()],['熔缩',t<.355?'待观察':v===2?'可见':'未见'],['残留',c?d:'待观察'])
}
case 294:{
 for(let j=0;j<3;j++){
  let x=34+j*66
  tile(x-27,93,54,33,[A,S,B][j],3)
  note(x,110,['01','另分','05'][j],D,13)
 }
 if(v!==2){
 let x=100-(v===0?b*66:0)
 tile(x-10,35+28*c,20,33,C,4)
 tile(x-6,29+28*c,12,9,C,3)
 tile(92+66*b*(v===0),21-12*a+63*c*a+28*c*(v===1),16,9,B,1)
 }else{tile(82,17+42*c,36,29,A,4);note(100,31+42*c,'04',D)}
 return report('按材质分流','另分表示本线不直接接收',['瓶身',v===2?'—':'01'],[v===2?'薄膜':'瓶盖',v===2?'04':'05'],['去向',c<.978?'分拣中':v===0?'两种料箱':'另行分选'])
}
case 295:{
 let mass=(n,j,title,color)=>{let y=j*34;note(5,y+11,title,W,12,'left');note(191,y+11,n+' kg',color,12,'right');tile(6,y+21,186,8,'#ffffff23');if(n>0)tile(6,y+21,n*1.86,8,color)}
 mass(100,0,'废弃物总量',W);mass(100-d,1,'未收集',S);mass(b,2,'分出物',B);mass(c,3,'再生料',A)
 return report('质量核算','按干物质质量核算，模拟值',['入线',a+' kg',a/100],['已分出',b+' kg',b/100],['已造粒',c+' kg',c/100])
}
