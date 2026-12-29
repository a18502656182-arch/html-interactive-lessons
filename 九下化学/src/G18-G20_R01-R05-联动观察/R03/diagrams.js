case 30:{
 for(let i=0;i<4;i++){
  let x=28+47*i,q=i===3?b:i
  glass(x,21,36,71,.693,a[i]<.25?C:'#'+d[q].toString(16).padStart(6,'0'))
  note(x,108,['酸','中','碱','X'][i],i===3?B:W,13)
  note(x,132,a[i]>.99?c[q]:'…',a[i]>.99?A:S,13)
 }
 return report('三杯作参照','同一批紫薯汁，依次比较',['已显色',a.filter(f=>f>.99).length+' / 4'],['X 的颜色',e?c[b]+'色':'待观察'])
}

case 31:{
 for(let i=0;i<15;i++){let x=10+12.8*i;tile(x-6,58,12,24,e[i],1);note(x,95,i,W,10)}
 pen(99.6,13,99.6,115,'#d3fbf7aa',1)
 for(let i=0;i<2;i++){
  let u=i?d:c,x=10+12.8*lerp(7,a[i],u)
  if(u>.001){arr(x,32,x,55,i?B:A);note(x,i?13:25,b[i],i?B:A,16)}
 }
 note(42,129,'酸性',M);note(154,129,'碱性',A)
 return report('洗手液 pH','25 ℃，先分左右，再比大小',[b[0],c>.999?'约 '+a[0]:'待读'],[b[1],d>.999?'约 '+a[1]:'待读'])
}
case 32:{
 for(let i=0;i<2;i++){
  let x=49+102*i,y=4+41*a;glass(x,46,67,77,.71)
  tile(x-11,y,22-(i?0:3*b),64,i?'#ed8c48':'#c3d7e0',3)
  tile(x-7,y-2,14,14,D);note(x,y+5,i?'Cu':'Zn',W,10)
  if(!i&&d)bubbles(x,100,19,34,1,W)
  note(x,139,i?'铜片':'锌片',W,13)
 }
 return report('同液双片','对照两种金属与同一种液体',['液体',c],['锌片气泡',d?'可见':'未见'],['铜片气泡','未见'])
}
case 33:{
 for(let i=0;i<2;i++){
  let x=50+i*100
  glass(x,23,71,91,.64,a>.012?(i?'#ffbf22':'#239dfb'):C)
  for(let j=0;j<round(31*c);j++)oval(x+sin(j*5.7)*28,108-(j%5)*2,3,3,i?'#c2491f':'#1c202d','#aaa',.3)
  note(x,136,i?'Fe₂O₃':'CuO',W,14)
 }
 return report('氧化物比较','看固体量和上层液颜色',['所加液体',b],['固体',a>.995?'消失':'仍有',c])
}
case 34:{
 for(let i=0;i<2;i++){
  let x=48+104*i,h=i?b:a,y=99-h*64
  glass(x,26,51,94,.193,i&&c?'#ffffff':C)
  tile(x-23,y-5,46,9,'#bbd7e5',2);tile(x-3,y-29,6,27,W,1)
  if(c&&i)for(let j=0;j<22;j++)oval(x+sin(4*j)*19,108+j%10,2,2,W)
  note(x,136,i?'右筒':'水对照',W)
 }
 return report('气相余量','等温等压，柱长只表示趋势',['左筒',a<.98?'减少':'初始',a],['右筒',b<.98?'减少':'初始',b],['右筒液相',c?'浑浊':'澄清'])
}
case 35:{
 for(let i=0;i<3;i++){
  let x=36+i*64;glass(x,8,37,42,.62,a[i][0]>.6&&a[i][1]?'#ff2574':C)
  note(x,64,'①②③'[i],W,13)
 }
 for(let i=0;i<2;i++){
  let x=52+i*96
  glass(x,82,64,37,e?.68:0,c[i]>.5?'#ff2574':C);note(x,137,b[i],W,12)
 }
 return report('分两轮检验','下排用显红样液另取样',['上排','酚酞检验'],['下排',e?'互滴':'待分样'],['能否分清',t>.945?v?'不能':'能':'先预测'])
}
