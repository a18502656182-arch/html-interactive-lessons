case 240:{
 let cx=49
 glass(cx,42,54,75,.635+a*.074)
 tile(cx-4,7,8,26,S,3);tile(cx-8,3,16,13,M,4)
 if(a>0&&a<1)orb(cx,34+(3*a%1)*28,3.1,C)
 for(let i=0;i<44*b;i++){
  let radius=(.153+.847*b)*21
  let x=cx+sin(7.27*i)*radius,y=lerp(64+42*b*(.5+.496*cos(3.724*i)),113-8*abs(sin(i*6.111)),c)
  oval(x,y,2.244,1.82,W)
 }
 note(cx,135,'石灰水',W,13)
 note(141,14,['Na₂CO₃','NaCl','水'][v],A,14)
 note(141,34,'已滴入 '+d+' 滴',S,11)
 for(let i=0;i<2;i++){
  let x=112+60*i
  orb(lerp(x,133+16*i,b),lerp(74,86,b),9,i?M:A)
  note(x,56,i?['CO₃²⁻','Cl⁻','H₂O'][v]:'Ca²⁺',i?M:A,11)
 }
 if(b>.023){arr(141,100,141,116,B);note(141,135,'CaCO₃↓',B,14)}
 else note(141,119,v?'分散':'待接触',S)
 return report('白色从哪里来',b>.02?'液滴与石灰水在液面接触':'保持石灰水的用量相同',['滴加液',v===1?'NaCl':v===2?'H₂O':'Na₂CO₃'],['接触位置','液面'],['沉淀',b>.02?'CaCO₃':'未见'])}
case 241:{
 note(100,12,'同滴 CuSO₄ 溶液',W)
 for(let j=0;j<2;j++){
  let x=52+96*j
  let selected=j===(v===0?0:1)
  if(selected)tile(x-41,23,82,123,'#2b8a833d',6,A)
  arr(x,26,x,47,B)
  glass(x,41,49,60,.681+a*.076,j&&a>.279?'#45b4ff':C)
  if(!j||v!==2)for(let n=0;n<35*b;n++){
   let y=lerp(64+16*(1+cos(4.118*n)),96-8*abs(sin(n*2.833)),c)
   oval(x+16*sin(n*2.44),y,2.894,2.11,j?W:'#177bff',j?W:'#4ab3fc',.41)
  }
  note(x,115,j?(v===2?'水':'BaCl₂'):'NaOH',W)
  note(x,134,b<.017?'未见':j?v===2?'蓝色溶液':'白色沉淀':'蓝色沉淀',j?W:C,12)
 }
 return report('比较两支试管','蓝色液体和蓝色沉淀要分开',['左管沉淀',b>.017?'Cu(OH)₂':'未见'],['右管沉淀',b>.017&&v!==2?'BaSO₄':'未见'],['当前追踪',v===0?'左管':'右管'])}
case 242:{
 let x=60,y=122-a*18.19
 glass(x,14,85,110,b/5.727)
 oval(x,y,17,22,gradient(x-17,y,x+17,y,'#b77652','#ffd09b','#c5824d'),'#fff4d7')
 for(let i=0;i<26*c;i++){let ang=TAU*i*.381;orb(x+18.29*cos(ang),y+22.17*sin(ang),2+1.596*c,C)}
 if(d>.023)for(let i=0;i<7;i++){
  let f=(i/7+t*3.214)%1
  let Y=lerp(y,42,f);if(Y>41)oval(x+(i%2?1:-1)*(25+5*sin(f*12+i)),Y,2.261,2.51,'#c5e6f794',W,.61)
 }
 if(e==='上浮')arr(94,96,94,61,B);else if(e.includes('下沉'))arr(94,60,94,99,B)
 note(x,141,e,B)
 note(151,18,'蛋壳',W);note(151,39,'CaCO₃',A,14)
 if(v!==1){
  arr(151,52,151,80,S);note(175,66,'HCl',S,11)
  note(151,94,d>.021?'CO₂↑':'待反应',B,16)
 }else note(151,83,'清水',C)
 note(151,116,c>.426?'附着较多':c>.01?'附着少量':'未附着',W,12)
 return report('气泡与浮沉','看气泡是否附着在蛋壳上',['气体',d>.022?'CO₂':'未见'],['附着',c>.426?'较多':c>.01?'少量':'无'],['运动状态',e])}
case 243:{
 note(100,11,'活动性由强到弱',S,12)
 let from=v?1:0,to=v===0?1:v===1?2:0
 for(let i=0;i<3;i++){
  let x=43+57*i
  tile(x-21,23,42,29,i===from?'#197165':i===to?'#784f2a':'#184256',5,i===from?A:i===to?B:S)
  note(x,38,['Fe','Cu','Ag'][i],W,16)
  if(i<2)arr(x+23,38,x+32,38,S)
 }
 let y=77+34*a
 let solutionCol='#'+col(v===0?0x56b4ff:v===1?0xc9edff:0x9cdaab).lerp(col(v===0?0x9cdaab:0x42a7fe),b).getHexString()
 glass(54,82,73,52,.678,solutionCol)
 for(let i=0;i<4;i++)oval(54,y-9+i*6,14,3.356,0,v?'#cc713a':S,2)
 for(let i=0;i<36*b;i++){
  let x=54+14*cos(i*2.853),yy=y-8+i*.552
  if(!v)orb(x,yy,2.619,'#d8602c')
  else pen(x-3,yy+1,x+4,yy-5,W,1.534)
 }
 note(144,76,c,W);note(144,98,d,C)
 note(144,123,b>.042?v?'Ag 析出':'Cu 析出':'无新固体',B)
 return report('是否发生置换','先看有没有单质参加',['金属单质',c],['盐溶液',d],['反应',t<.38?'待判断':v===2?'不置换':'置换'])}
case 244:{
 let cx=44+24*b,cy=26+6.741*a
 tile(6,12,148,110,'#0a2131',3,S)
 if(e>=1)tile(7,cy-3.228,146,6.682,'#fbb75e81',1)
 if(e>=2)tile(cx-10,13,21,108,'#69d5ca8c',1)
 for(let i=0;i<14;i++)for(let j=0;j<5;j++){
  let x=44+j*24,y=26+6.741*i,s=j24sTable[i][j]
  if(s==='空')continue
  oval(x,y,1.943,1.948,s==='难'?B:s==='—'?M:s==='微'?C:S)
 }
 if(e>=3){
  tile(cx-9,cy-5,18,10,B,2)
  pen(152,cy,169,cy,B)
  note(177,cy,c==='空'?'空':c,W,17)
 }
 note(100,139,j24cats[a]+'  ×  '+j24ans[b],W,14)
 return report('按行列查表','室温，横线含义见表下注',['第 '+(a+1)+' 行',j24cats[a]],['第 '+(b+1)+' 列',j24ans[b]],['室温',e<3?'查交点':j24word(c)])}
case 245:{
 // Six labels and their 15 distinct pairings, in textbook order.
 let x=n=>.38*n*63.161+45,y=n=>37+21*n
 for(let n=0;n<6;n++){
  let cx=x(n),cy=y(n)
  if(n>0)note(cx,17,n+1,n===c?B:S,12)
  if(n<5)note(46,cy,n+1,n===b?A:S,12)
 }
 for(let [i,[r,s]]of j24mix.entries()){
  let q=i===a,X=x(s),Y=y(r)
  tile(X-11,Y-9,22,18,q?'#dca444':'#153b53',3,q?B:'#466d7c')
  note(X,Y,i+1,q?D:W,11)
 }
 note(30,16,'瓶号',S,11)
 note(88,135,'瓶 '+(b+1)+'  ＋  瓶 '+(c+1),W)
 let outcome=f>.43?j24type(d):e>0?'反应待判':'未混合'
 note(88,99,outcome,B,12,'center',69)
 return report('六瓶十五组','每对溶液只计一次',['第 '+(b+1)+' 瓶',j24stock[b]],['第 '+(c+1)+' 瓶',j24stock[c]],['第 '+(a+1)+' 组',outcome])}
