case 40:{
 let X=x=>23+9.62*x,Y=y=>118-7.36*y
 for(let u of [0,7,14]){note(11,Y(u),u,S,11);pen(23,Y(u),191,Y(u),'#d5f6ff6b')}
 for(let u of [0,5,10,15]){note(X(u),134,u,S,11);pen(X(u),Y(0),X(u),Y(14),'#cff5ff42')}
 lines(range(341,i=>[X(i/20),Y(acidity4(i/20))]),B,2.15)
 for(let [i,u] of [5,10,15].entries()){note(X(u)+6,Y(acidity4(u))-12,'ABC'[i],u===e?A:W,12)}
 pen(X(a),Y(b),X(a),118,W);orb(X(a),Y(b),4.7,A);note(189,135,'mL',W,10);note(36,10,'pH',W,10)
 return report('中和曲线','三站共享同一条参照线',['终点',d+' · '+e+' mL'],['模型 pH',b.toFixed(2),b/14],['溶质',c])
}

case 41:{
 for(let i=0;i<2;i++){
  let x=48+104*i
  tile(x-37,5,74,26,i===v-1?'#364352':'#28756e',5)
  note(x,18,i?'K₂CO₃':'Ca(OH)₂',i===v-1?S:W,14)
  if(i!==v-1)arr(x,36,lerp(x,100,a),36+21*a,B)
 }
 glass(100,58,116,87,.796,C)
 for(let j=0;j<round(86*b);j++)oval(54+(j*29%93),134-(1-c)*(j*33%49)-(j%6),1.9,1.9,W)
 if(b>.351){note(100,94,'KOH',D,14);if(c>.513)note(100,121,'CaCO₃↓',D,13)}
 return report('沉降分层','看液相，也看缸底',['澄清液',v?'只用一种':'两种'],['白色沉淀',b>.07?'生成':'未见',b],['取上层液',d>.9?'已取':'待取',d])
}
case 42:{
 for(let j=0;j<3;j++){
  let x=72+51*j
  note(x,17,'甲乙丙'[j],W)
  for(let h=0;h<2;h++){
   let y=52+43*h,ok=h?b>.93:a>.466,yes=h?j===1:j!==0
   tile(x-21,y-17,42,34,ok&&yes?'#0d7771':'#375669',6)
   note(x,y,ok?(yes?'产气':'无'):'？',ok&&yes?W:S,13)
  }
  note(x,132,b>.99?c[j]:'？',B,11)
 }
 note(22,52,'遇酸',W,12);note(22,95,'受热',W,12)
 return report('证据对照','两行分别取样',['遇酸',a>.466?'乙、丙产气':'未查'],['受热',b>.93?'乙产气':'未查'],['能确认',b>.99?'三包':a>.89?'仅甲':'暂无'])
}
case 43:{
 for(let j=0;j<3;j++){
  let x=75+49*j
  note(x,16,neg4[j],b===j?A:W,13);note(25,49+39*j,pos4[j],a===j?A:W,13)
  for(let h=0;h<3;h++){
   let y=49+39*h,on=j===b&&h===a
   tile(x-21,y-17,43,34,on?B:h===a||j===b?'#227570':'#355468',4)
   note(x,y,grid4[h][j],on?D:W,15)
  }
 }
 return report('查交叉格','室温，依据附录Ⅰ节选',['行与列',pos4[a]+' / '+neg4[b]],['溶解性',c],['判断',d])
}
case 44:{
 for(let i of [-1,1]){
  let x=100+53*i
  tile(x-42,7,84,30,i<0?'#0f796e':'#8f4936',4)
  note(x,22,i<0?a:'HCl',W,15)
  pen(x,39,100,74,S,1.3);pen(x,39,x-i*53*b,39+35*b,A,3)
 }
 glass(100,72,98,74,.696*b,C)
 if(c>.94){
  if(v===1)for(let j=0;j<9;j++)oval(71+((j*17)%59),116-((j*11+e*53)%53),3,3,'#ffffff88',W)
  note(100,124,['H₂O','H₂O + CO₂','离子保留'][v],D,14)
 }
 return report('两路汇流','结合宏观现象和粒子去向',['加入',a],['气泡',c<.74?'待查':v===1?'有':'无'],['新物质',c>.939?d:'待判断'])
}
case 45:{
 note(104,17,fert4[b],B,18)
 for(let i=0;i<3;i++){
  let x=74+48*i
  note(x,49,'NPK'[i],W,14)
  for(let q of [0,1]){
   let y=82+39*q,yes=(q?d:c).includes('NPK'[i])
   tile(x-20,y-16,40,32,yes?'#11796b':'#345061',5)
   note(x,y,yes?'✓':'—',yes?W:S,16)
  }
 }
 note(26,82,'所需',W,12);note(26,121,'袋中',W,12)
 return report('核对养分','只比较氮、磷、钾',['需要',c],['这袋',d],['结果',t<.79?'待核对':a===b?'符合':'不符'])
}
