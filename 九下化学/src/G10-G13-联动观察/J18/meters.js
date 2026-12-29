case 180:mark('浓硫酸',3.36,58,-81,()=> '瓶口无明显雾');break
case 181:mark('左量器',2.837,-57,-71,a=>'体积 '+num(a)+' mL');mark('右量器',2.837,57,-71,a=>'体积 '+num(a)+' mL');break
case 182:mark('对照样品',.04,-45,-83,()=>opt());break
case 183:mark('温度计',3.361,-53,-54,(a,b)=>b<.07?'初温':'温度上升');break
case 184:for(let n of ['洁厕剂','柠檬','铅蓄电池'])if(opt()!==n)mark(n,1.372,16,-92,()=>n);break
