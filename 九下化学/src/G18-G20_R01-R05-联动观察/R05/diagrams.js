case 50:{
 let list=['牛奶','红茶饮料','苹果汁']
 note(100,13,'蛋白质　/　g',W,13)
 for(let j=0;j<3;j++){
  let val=[b,c,d][j],y=28+j*33
  tile(4,y-1,192,28,j===v?'#ffffff18':'#ffffff05',4,j===v?B:'#ffffff17')
  note(34,y+13,list[j],j===v?B:W,12)
  tile(66,y+7,86,12,'#ffffff24')
  if(e&&val)tile(66,y+7,86*val/9.6,12,j===v?B:A)
  note(173,y+13,e?val:'…',W,13)
 }
 note(100,139,'同体积　'+a+' mL',A)
 return report('统一计量基准','仅比较这三种示例标签',['比较体积',a+' mL'],[list[v],e?[b,c,d][v]+' g':'待换算'],['标签基准','100 mL'])
}
case 51:{
 note(100,14,'每 100 g 样品',W)
 tile(12,29,176,28,'#ffffff15',4,A)
 tile(12,29,176*.16,28,B)
 note(114,44,'蛋白质中的氮',A,12)
 pen(25,58,25,67,B);pen(25,67,37,67,B);note(61,68,'16%',B,13)
 note(100,95,c?a+' g ÷ 16%':'先查总氮',W,18)
 tile(25,112,150,34,'#ffffff12',5)
 note(100,130,d?v===2?'氮源待查':'≈ '+b+' g':'…',v===2?B:A,16)
 return report('从氮量反推','前提是氮全部来自蛋白质',['蛋白质中氮占','16%',.16],['总氮',c?a+' g':'待查'],['判读',e?['达到','未达到','依据不足'][v]:'待比较'])
}
case 52:{
 let N=b.length
 for(let j=0;j<N;j++){
  let X=100+(j-(N-1)/2)*a*(N===3?61:89),Y=15+14*j,C0=(v===0?[B,S,A]:[C,B])[j]
  tile(X-22,Y,44,69,gradient(X-22,Y,X+19,Y+68,C0+'45',C0+'ac'),3,C0)
  pen(X-15,Y+7,X+14,Y+7,C0)
  if(c){pen(X,Y+69,X,121,C0);note(X,134,b[j],C0,12,'center',N===3?61:83)}
 }
 if(!c)note(100,134,'分开再认材料',W)
 return report('构件与材料','只展开所选部分，厚度放大',['样品',opt()],['材料类别',c?N+' 类':'待查'],['展开',round(a*100)+'%',a])
}
case 53:{
 let src=['煤','风','待查'][v]
 for(let j=0;j<3;j++){
  let X=37+j*63
  if(j)arr(X-36,41,X-26,41,B)
  tile(X-23,15,46,52,j===0||j===1&&b||j===2&&c?'#137369':'#ffffff13',7,A)
  note(X,42,[src,'电网','车载'][j],W)
 }
 tile(23,81,150,34,'#ffffff08',6,S)
 tile(174,93,6,11,S,1)
 for(let j=0;j<8;j++)tile(29+j*17.5,87,15,22,j<a?A:'#ffffff15',2)
 note(100,135,d?['化石能源','可再生能源','还缺发电信息'][v]:'充电示意',B)
 return report('追踪供电链','充电格数只表示过程',['上游',src],['电池',a+' 格',a/8],['电能','二次能源'])
}
case 54:{
 let qty=[d,b,c]
 for(let j=0;j<10;j++){
  let X=18+j%5*41,Y=11+floor(j/5)*45,clr=[S,A,B][e[j]]
  path('M'+(X-4)+' '+Y+' h8 v6 l5 6 v21 h-18 v-21 l5 -6 Z',clr+'56',clr)
  pen(X-5,Y+26,X+5,Y+26,clr);note(X,Y+18,j+1,W,11)
 }
 for(let j=0;j<3;j++){
  let X=36+j*64
  note(X,106,['待分','已收集','未收集'][j],[S,A,B][j],12)
  note(X,128,qty[j]*a+' g',W)
 }
 return report('十个空瓶身','三处质量合计等于原总量',['单个',a+' g'],['已收集',b+' 个',b/10],['用料',10*a+' g'])
}
case 55:{
 let X=i=>25+i*14.13,Y=r=>118-r*1.529
 note(98,12,'SO₂　/　μg·m⁻³',W)
 for(let j of [0,20,40,60]){pen(25,Y(j),183,Y(j),'#ffffff35');note(12,Y(j),j,S,10)}
 pen(X(a),25,X(a),120,W,1.25)
 for(let j=0;j<2;j++){
  if(v===2-j)continue
  let rec=j?e:d,clr=j?A:B
  lines(rec.map((z,i)=>[X(i),Y(z)]),clr,2)
  for(let i=0;i<12;i++)oval(X(i),Y(rec[i]),i===a?3.8:1.8,i===a?3.8:1.8,clr,i===a?W:clr)
 }
 for(let i of [0,3,6,9,11])note(X(i),129,i+1,S,10)
 note(64,144,'2012',B,11);note(137,144,'2022',A,11)
 return report('教材折线估读','同一地点的两年同月对照',['月份',a+1+' 月'],['2012',v===2?'隐藏':'约 '+b,v===2?0:b/60],['2022',v===1?'隐藏':'约 '+c,v===1?0:c/60])
}
