function model(){[weigh,level,mixSalt,dilute,labeling,explore][k]()}
function weigh(){
 let o=setScene(0,11.55,6.16,2.12,-.18,.286),m=[3,2.8,3.2][v],f=t=>stages(t,[0,1.79,2.61,m])
 scales(o,0,0,0,f,3)
 let case0=group(o,4.496,0,1.341);box(case0,oak,0,.229,0,2.09,.416,1.398,.09)
 for(let n=0;n<3;n++){cy(case0,brass,(n-1)*.57,.601,0,.191+.044*n,.269+.089*n);grip(case0,(n-1)*.57,.827+n*.052,0,.126,.138,brass)}
 displayAt(case0,0,.386,.698,2.009,.391,t=>'净质量 '+grams(f(t)));select(case0,'砝码盒','切换误差组。')
 let spoon=spatula(o,-2.34,4.46,0,t=>t,2.62);falling(o,-2.37,4.5,.27,1.44,t=>t)
 bottle(o,4.64,0,-.49,.831,2.81,'氯化钠','NaCl',0x645039,teal)
 select(spoon,'药匙','点按切换称量偏差。');focus('分度盘',[0,3.23,.18],.29,0,.048)
 extra.diagram=t=>[f(t)];extra.rows=t=>[['左盘净质量',grams(f(t))],['右盘砝码','3 g'],['指针',abs(3-f(t))<.001?'中央':3>f(t)?'向右':'向左'],['配入 47 g 水',ratio(f(t),47)]]
}
function level(){
 let o=setScene(0,9.72,6.65,2.76,-.082,.187),goal=[47,46,48][v],get=t=>stages(t,[0,42,goal-.76,goal])
 let a=calibrated(o,-.88,0,0,.876,4.84,50,get),b=pipette(o,-1.07,5.26,0)
 act(t=>{b.rotation.z=.453;b.visible=t>.335&&t<.967;b.position.y=5.24+.083*sin(t*50)})
 stream(o,[[-1.07,5.27,0],[-1.04,4.72,0],[-1.03,3.8,0]],t=>ease(t,0,.334),undefined,.078)
 let drips=seedMesh(o,2,glassMat(.8,0x74cbea),ballG);act(t=>drips.update(i=>{let d=(i*.5+t*7)%1;return[-1.069,5.251-d*(5.251-.384-4.84*.839*get(t)/50),0,t>.334&&t<.962?.051:0,t>.334&&t<.962?.076:0,t>.334&&t<.962?.051:0]}))
 let spout=group(o)
 pipe(spout,chrome,[[2.611,2.983,-.38],[2.611,5.618,-.38],[-1.07,5.618,0],[-1.07,5.26,0]],.061)
 act(t=>spout.visible=t<.335)
 let eye=group(o,3.33,0,.148);ball(eye,ivory,0,0,0,.55,.395,.455);ball(eye,teal,-.348,0,.231,.21,.254,.194);ball(eye,black,-.457,.04,.327,.102,.142,.096)
 let high=.384+4.84*.839*47/50,y=high+[0,.41,-.41][v]
 eye.position.y=y;let rail0=group(o,4.02,0,-.249);cy(rail0,chrome,0,2.578,0,.056,5.151);cy(rail0,teal,0,.127,0,.613,.241)
 for(let i=-1;i<=1;i++){let y0=high+i*.41;let button=cy(rail0,i===0?teal:i===1?orange:blue,0,y0,.118,.161,.232,'z');select(button,'眼位定位','切换相应的观察方向。',()=>setOption(i===0?0:i===1?1:2))}
 rod(rail0,chrome,[0,y,0],[-.689,y,.36],.077)
 let g=group(o)
 for(let i=0;i<15;i++){let f=i/15;rod(g,red,[lerp(2.9,-.88,f),lerp(y,high+(goal-47)*.0812,f),.18],[lerp(2.9,-.88,f+.04),lerp(y,high+(goal-47)*.0812,f+.04),.18],.014)}
 act(t=>g.visible=t>.97)
 select(eye,'视线','切换观察方向。');runPart(a,'量水',3.32,0,0,-88,-69)
 vial(o,-3.36,0,-.21,1.02,1.96);bottle(o,2.59,0,-.38,1,3.09,'蒸馏水','H₂O',0x185e75)
 focus('凹液面',[-.88,high,.191],.272,0,.001)
 extra.diagram=t=>[get(t),goal];extra.rows=t=>[['目标','47 mL'],['实际水量',num(get(t),1)+' mL'],['3 g 盐配成',t>.99?ratio(3,goal):'待量取']]
}
function mixSalt(){
 let o=setScene(0,9.18,6.37,2.48,-.327,.31),a=vial(o,-.34,0,0,1.68,3.37,'plain'),water=v===2?49:47,m=v===1?2.7:3
 let q=t=>ease(t,.38,.91),w=t=>ease(t,.24,.535)
 let tray=group(o,-3.154,.082,-.291)
 box(tray,teal,0,.103,0,1.946,.211,2.711,.084);let leftover=weighPaper(tray,0,.249,0,t=>0)
 let remaining=bed(tray,.484,.301,54,snow,.089)
 act(t=>{leftover.children.at(-1).visible=false;remaining.visible=v===1&&t>.196})
 displayAt(tray,0,.351,1.311,1.843,.464,t=>t>.25?'残留 '+grams(3-m):'称量纸')
 select(tray,'称量纸','查看转移不完全的影响。',()=>setOption(1))
 let paper0=weighPaper(o,-1.17,3.93,0,t=>ease(t,0,.25));falling(o,-.56,3.39,0,3,t=>ease(t,0,.25))
 let cyl=calibrated(o,3.41,0,0,.595,3.87,50,t=>water*(1-w(t)))
 let pivot=group(o,1.09,4.26,0);pivot.attach(cyl);cyl.position.set(0,-4.12,0)
 act(t=>{let f=ease(t,.08,.255)-ease(t,.54,.73);pivot.rotation.z=1.365*f;pivot.position.x=3.41-2.58*f;pivot.position.y=4.12+.127*f;paper0.visible=t<.31})
 stream(o,[[.83,4.24,0],[.37,3.71,0],[.33,2.11,0]],w)
 waterFill(a,1.606,2.33,t=>w(t)*water/49);crystals(a,1.12,.13,t=>ease(t,.036,.26)*(1-q(t)))
 let rod0=stir(a,1.39,4.67,q);act(t=>rod0.visible=t>.39)
 runPart(a,'溶解',1.16);select(cyl,'量筒','切换配制条件。');focus('杯底',[-.31,.67,0],.42,.117,.374)
 solutionMicro('Na',q,'离子分散');extra.diagram=t=>[ease(t,.02,.25)*m,water*w(t)];extra.rows=t=>[['入杯的盐',grams(ease(t,.02,.25)*m)],['水',grams(water*w(t))],['充分溶解后',ratio(m,water)]]
}
function dilute(){
 let o=setScene(0,10.67,6.29,2.58,.19,.215),mass=v===1?26:25,water=v===2?23:25,vol=mass/1.04
 let x=t=>ease(t,.21,.51),y=t=>ease(t,.44,.756)
 let a=vial(o,0,.293,0,1.61,2.71,'plain');plate(o,0,0,3.66,3.66)
 for(let i=0;i<2;i++){let s=i?1:-1,d=group(o,s*3.48,0,0),b=calibrated(d,0,.26,0,.656,4.66,25,t=>(i?water:vol)*(1-(i?y(t):x(t))),i?0xaadced:0xacdee1)
 plate(d,0,0,2.49,2.48);panel(d,0,.45,1.16,i?'水':'6% 原液',navy,2.29)
 pipe(d,chrome,[[0,.51,.56],[0,.51,1],[0,3.67,1],[-1.21*s,3.67,1],[-2.31*s,3.67,0]],.062);box(d,teal,0,1.28,.989,.374,.511,.29,.071);disk(d,0,1.276,1.134,.15);grip(d,0,2.36,1,.149,.359,teal)
 displayAt(d,0,1.034,1.296,2.117,.431,t=>grams((i?water:mass)*(i?y(t):x(t))))
 stream(o,[[1.17*s,3.68,0],[.94*s,3.07,0],[.92*s,1.05,0]],i?y:x)
 select(b,'计量筒','换用另一组配液条件。')}
 waterFill(a,1.536,2.11,t=>(mass*x(t)+water*y(t))/51);let stick=stir(a,1.04,4.08,t=>ease(t,.74,1));act(t=>stick.visible=t>.741)
 runPart(a,'混合',1.36);focus('看转移',[0,2.549,0],.521,.016,.268);extra.near=()=>p<.225?[-3.48,4.52,0,.329,.016,.016]:[0,2.479,0,.55,.016,.309]
 extra.diagram=t=>[vol,mass,water,x(t),y(t)];extra.rows=t=>[['应取原液',num(25/1.04)+' mL'],['本次原液',num(vol)+' mL'],['水',water+' mL'],['混匀后',percent(.06*mass/(water+mass))]]
}
function labeling(){
 let o=setScene(1,9.11,5.94,2.39,-.25,.282)
 let shelf=group(o,0,0,-1.738)
 box(shelf,oak,0,1.928,0,7.936,3.853,.158,.078)
 for(let i of [-1,1]){box(shelf,oak,3.973*i,1.917,1.54,.144,3.826,3.332,.076);panel(shelf,i*1.899,.324,3.487,i<0?'固体配制':'原液稀释',teal,2.273)}
 box(shelf,oak,0,.158,1.69,8.071,.31,3.602,.065)
 linen(o,0,0,7.44,3.403,0x173e46,-.034)
 for(let i=0;i<2;i++){
 let a=group(o,(i-.5)*3.76,.339,0)
 lathe(a,glassMat(.21,0xd4fafa),0,0,0,[[0,0],[1.17,0],[1.25,.13],[1.25,2.46],[1.19,2.61],[.59,2.89],[.53,3.19],[.59,3.23],[.59,3.41],[.46,3.41]]).renderOrder=10
 waterFill(a,1.18,2.13,t=>.04+.96*ease(t,0,.42));hoop(a,chrome,0,3.39,0,.57,.039)
 let cap=grip(a,0,3.57,0,.62,.51,i?blue:teal)
 let lbl=curved(a,1.268,1.66,1.17,3,(c,w,h)=>{c.fillStyle='#fff9df';c.fillRect(0,0,w,h);c.fillStyle=i?'#175479':'#07665f';c.fillRect(0,0,w,h*.16);c.textAlign='center';c.font='bold 98px Microsoft YaHei';c.fillText('氯化钠溶液',w/2,h*.535);c.font='bold 92px Arial';c.fillText('NaCl    '+((i^v)?3:6)+'%',w/2,h*.84)})
 act(t=>{cap.position.y=4.54-.97*ease(t,.32,.58);lbl.rotation.y=pi*(1-ease(t,.45,.81))})
 select(lbl,'标签','点击互换两瓶的浓度标签。');runPart(cap,i?'稀释法':'固体法',.09)}
 focus('看标签',[-1.89,1.98,1.16],.45,.014,.116);extra.diagram=t=>[v];extra.rows=t=>[['左瓶','3 g / 50 g'],['右瓶','1.5 g / 50 g'],['核对',t<.8?'等待贴签':v?'两张标签颠倒':'标签相符']]
}
function calibrated(o,x,y,z,r,h,capacity,get,m=0x82c5df){
 let a=group(o,x,y,z);cy(a,glassMat(.59),0,.114,0,r*1.71,.229,'y',r*1.71,6);cy(a,teal,0,.231,0,r*1.27,.068)
 let body=vial(a,0,.249,0,r,h,'plain'),len=h*.839,rad=r*.944
 let liquid=cy(body,glassMat(.475,m),0,0,0,rad,1),rim=group(body)
 liquid.renderOrder=5
 let concave=lathe(rim,glassMat(.639,0x54a7bf),0,0,0,[[0,-.006],[rad,-.006],[rad,.069],[rad*.976,.032],[rad*.929,.014],[rad*.868,.005],[rad*.72,0],[0,0]])
 concave.renderOrder=7
 let lip=hoop(rim,glassMat(.72,0x266a89),0,.062,0,rad,.008);lip.renderOrder=8
 let pointer=group(rim);hoop(pointer,red,0,0,0,r+.017,.0068)
 curved(body,r+.012,.135+len*.5,len+.29,r*1.84,(c,W,H)=>{
 c.fillStyle='#0d2535';c.strokeStyle='#ffffffdd';c.lineWidth=12;c.font='bold 127px Arial';c.textBaseline='middle'
 for(let i=1;i<=capacity;i++){let y=H*(1-(.145+len*i/capacity)/(len+.29));c.fillRect(58,y-3,i%5?202:390,6)
 if(i%5===0){c.strokeText(''+i,507,y);c.fillText(''+i,507,y)}}
 c.font='bold 106px Arial';c.fillText('mL',502,H-89)},-.127)
 act(t=>{let u=get(t)/capacity;liquid.visible=rim.visible=u>.001;liquid.scale.y=max(.001,len*u);liquid.position.y=.135+len*u*.5;rim.position.y=.135+len*u;pointer.visible=!only})
 return a
}
