function model(){[tableSalt,kettle,pairing,pan,purify,explore][k]()}
function tableSalt(){
 let o=setScene(1,10.11,6.52,2.54,-.17,.295),a=vial(o,-.22,0,0,1.81,3.82,'plain')
 let s=t=>2*(ease(t,0,.19)+ease(t,.31,.48)),w=t=>10+[10,0,1][v]*ease(t,.68,.9),solid=t=>max(0,s(t)-.36*w(t)),phase=t=>t<.29?ease(t,0,.21):ease(t,.31,.52)
 let b=spatula(o,-.34,4.74,0,phase);falling(a,0,4.58,.19,4.24,phase)
 let bottle0=bottle(o,3.63,0,-.59,.959,3.76,'蒸馏水','H₂O',0x20566b,navy)
 linen(o,-3.48,0,2.26,3.84,0x126664)
 let dish=saltBowl(o,-3.54,.19,.07,1.21,()=>0,snow,t=>1-s(t)*.25);select(dish,'盐样','拖动回看两次加盐。',start)
 waterFill(a,1.72,3.23,t=>w(t)/20,0x80cae4,.37)
 let dark=cy(o,navy,-.22,.015,0,1.985,.028);let watch=group(o,-3.468,.21,-1.291);box(watch,teal,0,1.214,0,1.999,2.428,.233,.056)
 for(let n=0;n<2;n++){let h=group(watch,(n-.5)*.844,1.304,.229);let salt=box(h,ivory,0,0,0,.543,1,.259)
 act(t=>{let u=clamp((s(t)-n*2)/2);salt.scale.y=max(.003,.94*(1-u));salt.position.y=salt.scale.y/2})
 panel(watch,(n-.5)*.844,1.123,.419,'2 g',navy,.779)}
 displayAt(o,-3.5,.42,1.734,2.27,.433,t=>'余盐 '+grams(solid(t)))
 let g=stir(a,1.53,4.27);act(t=>{b.visible=t<.55;g.visible=t>.13})
 let pour=group(o);pipe(pour,steel,[[3.61,3.57,-.59],[3.61,4.37,-.59],[1.08,4.37,0],[1.08,4.11,0]],.072)
 act(t=>pour.visible=!v&&t>.6||v===2&&t>.6)
 if(v!==1)stream(o,[[1.08,4.12,0],[1.08,3.4,0],[1,1.94,0]],t=>ease(t,.68,.9))
 crystals(a,1.09,.144,t=>clamp(solid(t)*1.26+.41*(1-ease(t,.1,.28))*ease(t,0,.16)))
 runPart(a,'杯底',.34,0,.94,-59,-49);select(bottle0,'蒸馏水','改变补水量。');select(b,'药匙','拖动分次投料。',start)
 focus('杯底',[-.18,.58,0],.428,.03,.229)
 solutionMicro('Na',t=>t<.31?ease(t,.01,.25):1-.5*clamp(solid(t)/.4),'溶与余')
 extra.note=t=>t<.3?'第一份盐在搅拌中溶解。':t<.48?'第二份盐逐渐加入，注意杯底。':t<.65?'总共加了 4 g 盐，看看杯底。':v===1?'不补水，继续搅拌也不能改变溶解上限。':'水量增加，能溶解的氯化钠质量随之增加。'
 extra.diagram=t=>[w(t),s(t),solid(t)];extra.rows=t=>[['水',grams(w(t))],['投入',grams(s(t))],['平衡余盐',grams(solid(t))],['液相',s(t)+1e-6>=w(t)*.36?'饱和':'不饱和']]
}
function kettle(){
 let o=setScene(0,9.27,6.69,2.59,.25,.292),h=plate(o,0,0,5.77,4.24,ivory)
 box(h,teal,0,.54,0,5.69,.561,4.21,.143);grip(h,1.91,.51,2.14,.29,.22,black).rotation.x=pi/2
 cy(h,graphite,0,.87,0,1.96,.147);let heat=glow(0xf15d16)
 for(let i=0;i<5;i++)hoop(h,heat,0,.959,0,1.33+i*.123,.028)
 let a=vial(o,0,.973,0,1.643,3.41,'plain')
 let tp=t=>20+(40-20*v)*(ease(t,.33,.55)-ease(t,.74,.99)),s=t=>3*(ease(t,0,.12)+ease(t,.18,.317)+ease(t,.565,.695)),res=t=>max(0,s(t)-.1*sol(3,tp(t)))
 let dial0=group(h,1.914,.525,2.275)
 let needle=box(dial0,ivory,0,.162,0,.043,.172,.047);act(t=>dial0.rotation.z=1.357-(tp(t)-20)*.062)
 displayAt(h,-.385,.545,2.271,2.396,.519,t=>num(tp(t),1)+' ℃   /   '+grams(res(t)))
 select(dial0,'温控旋钮','点按改变目标温度。')
 let m=tempProbe(a,.91,.34,.4,4.11,tp)
 waterFill(a,1.572,2.16,t=>.77+(s(t)-res(t))*.023,0xbde2eb,.31)
 crystals(a,1.09,.148,t=>res(t)/6,true,snow,214)
 let add=t=>t<.16?ease(t,0,.12):t<.48?ease(t,.18,.317):ease(t,.565,.695)
 let spoon=spatula(o,-.59,5.18,-.21,add);falling(a,-.59,4.14,0,2.34,add)
 let src=bottle(o,-3.51,0,-1,.77,2.97,'硝酸钾','KNO₃',0x753922)
 act(t=>{spoon.visible=t<.73;heat.emissiveIntensity=(tp(t)-20)*.056;heat.color.set(tp(t)>20?0xf85312:0x535865)})
 
 select(m,'温度计','改变加热温度。');runPart(h,'温控',.46,1.92,2.1);select(a,'硝酸钾','拖动查看加热与冷却。',start)
 focus('看晶针',[0,1.51,.067],.47,.286,.26)
 solutionMicro('K',t=>min(ease(t,0,.133),1-res(t)/6),'重新排列')
 extra.diagram=t=>[tp(t),s(t),res(t)];extra.rows=t=>[['温度',num(tp(t),1)+' ℃'],['投料',grams(s(t))],['平衡溶解量',grams(s(t)-res(t))],['固相',grams(res(t))]]
 extra.note=t=>t<.33?'先分两次加入 3 g 硝酸钾。':t<.56?'比较不同最高温度下的溶解量。':t<.73?'再加第三份 3 g。':'冷却后晶体从溶液中析出。'
}
function pairing(){
 let o=setScene(4,10,5.55,1.44,-.134,.563),temp=t=>60-(40-v*20)*t
 for(let i=0;i<2;i++){let x=(i-.5)*4.59,a=pedestal(o,x,0,2.11,i?'NaCl':'KNO₃',!i)
 cy(a,navy,0,.301,0,1.961,.022);let c=vial(a,0,.307,0,1.937,1.69,'plain');fluid(c,1.874,1.178,0x3f9cbd,.47)
 crystals(c,1.58,.152,t=>(sol(i?0:3,60)-sol(i?0:3,temp(t)))/(i?3:80),!i,snow,i?108:277)
 displayAt(a,0,.47,2.259,3.12,.546,t=>(i?'NaCl  ':'KNO₃  ')+grams(i?37.3-sol(0,temp(t)):110-sol(3,temp(t))))
 let probe=tempProbe(c,-1.35,.19,-.66,2.89,temp);runPart(c,i?'立方晶体':'针状晶体',.42)
 }
 focus('晶面',[-2.24,.73,0],.44,.179,.704)
 extra.diagram=t=>[temp(t)];extra.rows=t=>[['温度',num(temp(t),1)+' ℃'],['KNO₃ 析出',grams(110-sol(3,temp(t)))],['NaCl 析出',grams(37.3-sol(0,temp(t)))]]
}
function pan(){
 let o=setScene(1,9.66,5.61,1.44,-.22,.495),w=t=>100-[55,40,25][v]*t,q=t=>max(0,21.6-.36*w(t))
 let a=group(o,-.61,0,0);plate(a,0,0,5.52,4.92);let d=saltBowl(a,0,.31,0,2.54,t=>w(t)*.01,snow,t=>q(t)/4.44)
 vapor(a,1.05,2.06,t=>.71,116)
 let b=group(o,3.31,0,-.49);plate(b,0,0,1.72,1.81);cy(b,steel,0,1.42,0,.127,2.46)
 let scale0=displayAt(a,0,.457,2.498,3.61,.464,t=>'皿内  '+grams(w(t)+21.6))
 let fan=group(b,0,2.71,0);fan.rotation.y=-1.16
 for(let i=1;i<=7;i++)ring(fan,steel,0,0,.16,i*.164,.014)
 ring(fan,teal,0,0,0,1.16,.063);let rotor=group(fan);cy(rotor,brass,0,0,0,.194,.39,'z')
 for(let i=0;i<5;i++){let r=group(rotor);r.rotation.z=TAU*i/5;ball(r,blue,0,.603,0,.214,.46,.04).rotation.y=.24}
 act(t=>rotor.rotation.z=t*32);select(fan,'风扇','切换蒸发水量。');runPart(d,'蒸发皿',.62);focus('看结晶',[-.61,.549,0],.484,.31,.81)
 solutionMicro('Na',t=>1-q(t)/21.6,'蒸发结晶');extra.diagram=t=>[w(t),q(t)];extra.rows=t=>[['余水',grams(w(t))],['固体',grams(q(t))],['溶液',w(t)<=60?'饱和':'不饱和'],['液相质量分数',ratio(21.6-q(t),w(t))]]
}
function purify(){
 let o=setScene(0,10.56,6.5,2.36,-.24,.291)
 let kn=v?10:90,na=v?35:10,cold=dial('降至',0,60,v?60:20,' ℃'),lost=dial('蒸发',0,95,v?60:0,' g')
 const presets=[[20,0],[60,60],[60,94]]
 const markPreset=controls(['只降温','只蒸发','深度蒸发'],i=>{
   halt()
   cold.set(presets[i][0])
   lost.set(presets[i][1])
 })
 extra.onDial=()=>markPreset(presets.findIndex(([temp,loss])=>temp===cold()&&loss===lost()))
 extra.onDial()
 let state=t=>{let f=ease(t,0,.73),h=60+(cold()-60)*f,w=100-f*lost(),k0=max(0,kn-sol(3,h)*w*.01),n0=max(0,na-sol(0,h)*w*.01);return [k0,n0,h,w]}
 let vat=vial(o,-1.08,0,0,2.18,3.29,'plain')
 waterFill(vat,2.11,2.22,t=>state(t)[3]*.01,0x76bed5,.365)
 let sieve=group(vat);hoop(sieve,brass,0,.34,0,1.954,.048)
 for(let i=-12;i<=12;i++){let x=i*.149,r=sqrt(3.72-x*x);cy(sieve,steel,x,.21,0,.018,r*2,'z');cy(sieve,steel,0,.219,x,.017,r*2,'x')}
 for(let d of [-1,1]){cy(sieve,steel,d*1.89,.83,0,.049,1.194);grip(sieve,d*1.89,1.54,0,.106,.43,teal)}
 act(t=>sieve.position.y=2.95*ease(t,.68,.96))
 crystals(sieve,1.39,.21,t=>state(t)[0]/kn,true,snow);crystals(sieve,1.73,.22,t=>state(t)[1]/na,false,ivory)
 bottle(o,2.91,0,.695,.94,3.34,v?'氯化钠':'硝酸钾',v?'NaCl':'KNO₃',0x693819)
 bottle(o,3.44,0,-1.54,.752,2.86,v?'硝酸钾':'氯化钠',v?'KNO₃':'NaCl',0x1c4f56)
 let pair=flaskRack(o,-4.053,.691,[['KNO₃',t=>(kn-state(t)[0])/kn,0x85c2d3,snow],['NaCl',t=>(na-state(t)[1])/na,0x85c2d3,ivory]],.816)
 select(pair.a,'母液余量','等高为各自初始量，随结晶减少。点按改变主盐。')
 runPart(sieve,'提晶篮',1.57,-1.88,0,-54,-35);select(vat,'母液','点按互换主盐和杂质。')
 focus('看晶篮',[-1.08,2.08,0],.74,-.22,.81)
 extra.diagram=t=>[...state(t),kn,na];extra.rows=t=>{let [q,r,h,w]=state(t),u=v?r:q;return [['温度 / 余水',num(h,1)+'℃ / '+grams(w)],['晶体 KNO₃ / NaCl',num(q)+' / '+grams(r)],['母液 KNO₃ / NaCl',num(kn-q)+' / '+grams(na-r)],['主盐纯度',q+r>.001?percent(u/(q+r)):'尚无晶体'],['主盐回收率',percent(u/(v?na:kn))]]}
 extra.note=t=>'针状与方块分别表示硝酸钾、氯化钠。左侧两柱按各盐初始质量归一，显示留在母液中的比例。'
}
