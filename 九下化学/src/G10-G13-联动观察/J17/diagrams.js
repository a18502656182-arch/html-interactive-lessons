case 170:{
 for(let i=0;i<3;i++){
 let x=35+i*65,clr=hex17(shade17[v][i]),u=[a,b,c][i]
 note(x,15,samples17[i],S,13)
 glass(x,43,43,63,.74,u<.08?'#afcdde':clr)
 if(u>0&&u<1)orb(x,54+43*u,5,clr)
 note(x,124,[d,e,f][i],W,13)
 }
 note(100,143,opt(),B,12)
 return report('三杯显色','一份指示剂 · 三种样品',['甲',d,a],['乙',e,b],['丙',f,c])}
case 171:{
 for(let j=0;j<2;j++){
 note(19+106*j,12,j?'酚酞':'石蕊',j?B:A,13,'left')
 for(let h=0;h<2;h++){
 let x=24+104*j+45*h,q=h?b:a,u=j?d:c
 glass(x,30,24,71,.73,u<.15?'#bdd8de':hex17(shade17[j+1][q]))
 note(x,118,samples17[q],S,11);note(x,137,u>.74?ink17[j+1][q]:'—',W,12)}}
 pen(98,5,98,145,S,.7)
 return report('分组对照','两个样品各分两份',['石蕊',e,c],['酚酞',f,d])}
case 172:{
 note(100,16,'试纸色斑',W,14)
 tile(48,30,104,28,'#f0c261')
 if(c>.001)oval(100,44,12*c,12*c,ph17[a-1])
 for(let i=1;i<=14;i++){
 let x=9+(i-1)*13.1
 tile(x,87,12.3,28,ph17[i-1],1)
 if(b===i){tile(x-1,85,14.3,32,'#ffffff05',1,W);arr(x+6,67,x+6,80)}
 if(i%2||b===i)note(x+6,130,String(i),b===i?B:S,10)}
 return report('颜色匹配','移动色卡游标选色',['色格',b+'',b/14],['核对',d])}
case 173:{
 let x=11+178*(a-1)/13
 for(let i=0;i<14;i++)tile(6+13.6*i,59,13,21,ph17[i],1)
 for(let i of [1,3,5,7,9,11,14])note(12+13.6*(i-1),94,i,W,12)
 if(b){note(x,20,a.toFixed(1),B,16);arr(x,32,x,53)}
 note(48,117,'酸性',M);note(92,117,'中性',S);note(145,117,'碱性',P)
 arr(81,135,12,135,M);arr(104,135,186,135,P)
 return report('相对位置','25 ℃ · pH 与 7 比较',['浸入进度',percent(d),d],['示意',c])}
case 174:{
 let x=n=>65+n*11.7
 pen(x(7),9,x(7),126,S,1)
 note(x(7),139,'7',S,12)
 for(let i=0;i<4;i++){
 let y=19+i*29,n=values17[i],on=b===i&&c
 note(29,y,foods17[i],on?W:S,12)
 tile(65,y-6,n*11.7,12,on?B:'#59839d',2)
 note(x(n)+4,y,n.toFixed(1),on?B:S,12,'left')}
 return report('食品的 pH','第 64 页 · 同组样品',['测量',foods17[b]],['pH',c?a.toFixed(1):'—',c?a/14:0,.5])}
case 175:{
 let x=n=>39+23.63*n,y=n=>v?76:20+(4.96-n)*828
 for(let j=0;j<3;j++){let u=v?5.65-j*.05:4.96-j*.06,Y=v?j*45+31:y(u)
 note(19,Y,u.toFixed(2),S,11);pen(37,Y,190,Y,'#ffffff36')}
 for(let j=0;j<7;j++){
 let n=v?5.6:rain17[j]
 if(j<=a){if(j)pen(x(j-1),y(v?5.6:rain17[j-1]),x(j),y(n),A,2)
 orb(x(j),y(n),j===a?5:3,j===a?B:A)}
 if(j%2===0)note(x(j),139,time17(j),S,10)}
 return report('雨样 pH','横轴 · 采样时刻',['本次',c],['pH',b.toFixed(2),b/6,5.6/6],['判断',d])}
