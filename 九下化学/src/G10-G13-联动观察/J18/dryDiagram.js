 case KEY:{
 tile(9,27,182,79,'#011f308c',9,S)
 for(let i=0;i<6;i++){
   let h=i>=4,allowed=h?v===2:v!==1,z=ease(t-i*.023,.055,.854),x=24+21*(i%2),y=44+22*floor(i/2)
   x=lerp(x,89+21*(i%2),clamp(z/.55));if(allowed)x=lerp(x,153+21*(i%2),ease(z,.55,.89))
   orb(x,y,6,h?C:B)
 }
 for(let x of [61,135])arr(x-8,66,x+8,66,A)
 for(let x of [78,121])pen(x,31,x,102,'#ffffff66')
 note(31,12,'进口');note(100,12,'装置',A);note(169,12,'出口')
 note(55,120,'● CO₂',B,13);note(142,120,'● 水蒸气',C,13)
 note(100,140,opt(),W)
 return report('分子去向',t<.75?'先看吸水，再看目标气体':['保留 CO₂，除去水分','CO₂ 同时被消耗','湿气体原样通过'][v],['出口 CO₂',a+' / 4',a/4],['出口水分',b+' / 2',b/2],['消耗 CO₂',c+' / 4',c/4])}
