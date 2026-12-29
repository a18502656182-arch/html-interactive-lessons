case 280:{
 let hundred=v===0?0:v===1?61:84
 for(let i=0;i<100;i++){
   const cc=i<61?C:i<84?M:i<94?A:B
   tile(18+(i%10)*12,10+floor(i/10)*12,10.8,10.8,i>=hundred&&i<hundred+c?cc:cc+'4e',1.8)
 }
 note(162,37,e,W,14,'center',60);note(162,64,a+'%',B,18)
 note(162,95,c+' 格',A,13)
 note(96,140,'每格为总质量的 1%',W)
 return report('按质量计数','着色格数代表质量份数',['总质量',b+' kg'],['所选',a+'%',a/100],['相应质量',t>.855?d+' kg':'待换算'])
}
case 281:{
 for(let [x,c] of [[48,0],[148,1]]){
  tile(x-42,8,84,137,v===2||v===1-c?'#ffffff14':'#ffffff05',5,v===2||v===1-c?B:'#ffffff22')
 }
 path('M28 29 Q23 16 41 27 Q54 16 62 27 Q73 31 57 49 L57 85 Q79 103 55 111 L43 107 Q21 120 25 98 L38 84 L38 50 Z','#ffe6be','#f6efe0')
 tile(42,38,12*a+.03,53,'#d3734c',4)
 for(let [x,y] of [[146,45],[129,84],[168,85]]){
  oval(x,y,17,14,'#cd3d48','#ffc198');oval(x,y,9,6,'#9d2934');oval(x-3,y-2,5,3,'#eb6a63')
 }
 note(49,127,'骨 · Ca',W,12);note(149,127,'红细胞 · Fe',W,12)
 return report('两处放大','分辨含量和作用的区别',['核对',b],['含量分类',t>.531?c:'待核对'])
}
case 282:{
 for(let i=0;i<4;i++){
  let y=16+25*i
  tile(11,y,82,21,i<a?'#dbac72':'#7393a333',4,S)
  if(i<a)for(let z=0;z<33;z++)oval(15+z*7.9%72,y+5+z*3.7%12,3,1.64,z%3?'#ffe4a5':'#7d3f24')
 }
 note(145,26,'每 100 g',S,14);note(145,51,'钠 320 mg',B,15)
 pen(102,64,188,64,S,1)
 note(145,86,c+' g',W,16);note(145,108,d+' mg',A,17)
 note(55,129,a+' 份',W,13)
 return report('每份与每百克','一条脆片代表一份',['上秤',c+' g',a/4],['钠',d+' mg',d/320],['份数',a+' / '+e])
}
case 283:{
 let palette=['#8293ae','#fdf9ee','#fc5549']
 for(let j=0;j<3;j++){
  let y=18+j*43
  note(16,y+11,keys28(j),j===a?B:W,14)
  let nums=[6,12,18][j]
  for(let n=0;n<nums;n++)orb(36+n%9*14,y+4+floor(n/9)*15,5.7,palette[j])
  note(179,y+11,nums,j===a?B:A,16)
  if(j===a)tile(4,y-6,188,37,'#fff1',4,B)
 }
 function keys28(i){return ['C','H','O'][i]}
 note(99,141,['反应物','逐一计数','生成物'][d],S,12)
 return report('核对原子数','按总反应计数，省略过程',['所选',e+' '+c],['反应前',b+' 个'],['反应后',d===2?b+' 个':'待核对'])
}
case 284:{
 let category=['谷薯','鱼禽肉蛋','奶豆','蔬果'],bits=[a,b,c,d]
 for(let j=0;j<4;j++){
  let x=52+(j%2)*96,y=40+floor(j/2)*72
  oval(x,y-9,39,23,'#ffffff12',bits[j]?B:S)
  note(x,y+23,category[j],bits[j]?B:S,12)
  if(!bits[j]){note(x,y-10,'—',S,19);continue}
  if(!j){tile(x-22,y-17,40,20,'#bd7e3c',5);tile(x-14,y-23,36,22,'#ffe2a1',6)}
  if(j===1)for(let s of [-1,1]){oval(x+s*12,y-8,11,14,W);orb(x+s*12,y-7,7,'#f7951e')}
  if(j===2)glass(x,y-25,34,29,.76,W)
  if(j===3){orb(x-15,y-8,11,'#de301a');orb(x+11,y-10,12,'#9dc83b')}
 }
 return report('早餐记录','按主要食材归组',['已出现',e+' 组',e/4],['奶豆',c?'有':'未见'],['蔬果',d?'有':'未见'])
}
case 285:{
 for(let [j,f]of [a,b].entries()){
  let x=8+j*95
  tile(x,8,88,101,f>.891?'#f4ebd5':'#547285',4)
  tile(x,9,88,26,j?'#924525':'#055668',2)
  note(x+44,22,j?'包装乙':'包装甲',W,12)
  if(f>.891){
   tile(x+3,48,82,19,'#ffda8b',2)
   note(x+44,57,'对乙酰氨基酚',D,12,'center',78)
   for(let i=0;i<4;i++)pen(x+11,72+i*8,x+74-i%2*13,72+i*8,'#516780',1.5)
  }else note(x+44,70,'未核实',W,13)
 }
 note(100,133,d?'成分有重复':'还缺哪些资料？',d?B:W,14)
 return report('外盒与成分','教学样例，非完整说明书',['资料',c+' / 2',c/2],['核对',d?'有重复':'信息不足'])
}

