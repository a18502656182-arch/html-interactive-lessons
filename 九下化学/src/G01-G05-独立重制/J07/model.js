function model(){[
 benchLight,score,meter,
 ()=>oxidize(setScene(1,9,5.29,1.75,-.21,.52),!v,'Cu'),
 ()=>acids(setScene(0,10.53,5.93,2.08,.114,.22),true),
 twin,film][k]()}
function twin(){
 let o=setScene(0,9.45,5.47,2.13,-.145,.24)
 for(let i=0;i<2;i++){let x=(i-.5)*4.39,A=v?'Cu':i?'Ag':'Fe',B=v?i?'Fe':'Ag':'Cu',a=vial(o,x,.3,0,1.61,3.37),liq=fluid(a,1.54,2.17,v?i?0xa4d580:0xe0f2ff:0x1783e8,.48)
 pedestal(o,x,0,1.96,A+' + '+(v?i?'FeSO₄':'AgNO₃':'CuSO₄'),!i)
 let b=group(a);coat(b,0,1.79,0,.82,3.33,palette[A],palette[B],t=>i?0:ease(t,.2,.84))
 box(b,oak,0,3.47,0,.924,.24,3.49,.053)
 act(t=>{b.position.y=.87*(1-ease(t,0,.23));if(!i)liq.m.color.set(v?0xe0f2ff:0x1783e8).lerp(col(v?0x1387e7:0x95bd7a),ease(t,.2,.94))})
 if(i)select(a,'右组','换一种设计方式。');else runPart(b,'左组',3.46)}
 exchange(v?'Cu':'Fe',v?'Ag':'Cu',t=>ease(t,.21,.81));focus('左组表面',[-2.19,1.9,0],.38)
 extra.rows=t=>[['左组',t<.32?'待观察':v?'析出银':'析出铜'],['右组','无明显变化'],['微观对应','左组']]
}
function film(){
 let o=setScene(0,11.1,6.56,2.59,-.11,.19),delay=v?.41:.245,start0=i=>i?delay:.042,prog=(t,i)=>ease(t,start0(i),start0(i)+.34),heat=(t,i)=>prog(t,i)*(1-ease(t,.31+start0(i),1)),pressure=(t,i)=>.61*prog(t,i)+.33*heat(t,i)
 for(let i=0;i<2;i++){let x=-3.84+i*2.68,a=vial(o,x,.32,0,1.08,3.37,'plain');fluid(a,1,2.22)
 pedestal(o,x,0,1.32,i?'未打磨':'已打磨',!i)
 box(a,al,0,1.57,0,.83,2.68,.18,.024)
 cy(a,rubber,0,3.29,0,1.069,.24);cy(a,brass,0,3.61,0,.157,.46)
 let dial=disk(a,0,4.24,0,.62,ivory)
 for(let j=0;j<11;j++){let u=j*.42-2.1;box(dial,navy,.47*sin(u),.47*cos(u),.064,.029,.09,.015).rotation.z=-u}
 let needle=group(dial,0,0,.089);box(needle,red,0,.199,0,.055,.48,.03);cy(needle,brass,0,0,0,.072,.05,'z')
 let layer=box(a,ivory,0,1.57,.107,.83,2.67,.02)
 act(t=>{needle.rotation.z=2.1-4.2*pressure(t,i);layer.scale.x=1-ease(t,0,start0(i));layer.position.x=.415*ease(t,0,start0(i));layer.visible=t<start0(i)})
 fizz(a,2.24,t=>prog(t,i),53,.98);select(a,'铝条','改变右组膜厚。')}
 for(let j=0;j<2;j++){let b=chart(o,2.58,1.54+2.42*j,0,4.51,2.16,['打磨','带膜'],j?pressure:heat,j?'压强变化':'温升');runPart(b,j?'压强':'温升',.16,1.64,0,44,-57)}
 for(let d of [-1,1])cy(o,iron,2.58+d*1.76,2.15,-.15,.101,4.3)
 focus('看膜层',[-1.15,1.89,0],.42,.56,.15)
 exchange('Al','H',t=>prog(t,1))
 let after=extra.micro
 extra.micro=t=>{
 if(t>=delay)return after(t)
 let particles=[],u=ease(t,0,delay)
 for(let j=0;j<2;j++)particles.push(['Al',j*1.26-.63,-1.18,.12,1.29])
 for(let j=0;j<3;j++)particles.push(['O',(j-1)*1.39,-.13+.73*u,0,1.04])
 for(let j=0;j<6;j++)particles.push(['HI',(j-2.5)*.89,1.59-u*.63,.65,.68,.23])
 return {title:'氧化膜',wet:true,keys:['Al','O','HI'],particles,text:'膜的局部组成示意。膜先与酸反应生成盐和水，此时未放出氢气。'}
 }
 extra.more='右侧微观窗先展示膜中的元素，再切换到下层铝。Al₂O₃ + 6HCl → 2AlCl₃ + 3H₂O。2Al + 6HCl → 2AlCl₃ + 3H₂↑。膜的厚度和消耗方向采用放大示意。'
 extra.rows=t=>[['右侧氧化膜',round(100*(1-ease(t,0,delay)))+'%'],['带膜组',t<delay?'膜与酸反应':t<delay+.34?'铝放出氢气':'冷却，压强回落']]
}
function benchLight(){
 let o=setScene(4,10.44,6.12,2.06,-.12,.38),a=group(o),metals=['Zn','Fe','Cu','Al','Mg']
 cy(a,navy,0,.21,0,3.65,.395);hoop(a,brass,0,.39,0,3.63,.055)
 let turn=group(a,0,.39,0)
 for(let i=0;i<5;i++){
 let g=group(turn);g.rotation.y=(i-v)*TAU/5
 let m=metals[i],holder=group(g,0,0,2.42)
 box(holder,iron,0,.125,0,1.83,.24,.92,.071);panel(holder,0,.239,.48,cn[m],i===v?teal:navy,1.61)
 let sample=cy(holder,palette[m],0,1.48,0,.732,.16,'z')
 let dull=cy(holder,mat(m==='Cu'?0x69443b:0x666866,.16,.71,{bumpMap:rough,bumpScale:.043}),0,1.48,.095,.733,.035,'z')
 for(let d of [-1,1]){rod(holder,chrome,[d*.62,.22,0],[d*.56,1.14,0],.082);box(holder,brass,d*.55,1.1,0,.18,.17,.31,.028)}
 act(t=>{dull.scale.x=i!==v?1:max(.001,1-t);dull.position.x=i!==v?0:.73*t;dull.scale.y=i!==v?1:sqrt(1-t*t)})
 select(holder,cn[m],'点选该样品移至灯下。',()=>setOption(i))}
 let tool=group(o,0,1.88,2.57);cy(tool,graphite,0,0,0,.416,.16,'z')
 cy(tool,teal,0,0,.26,.28,.49,'z');disk(tool,0,0,.53,.178);act(t=>{tool.position.x=-.88+1.82*t;tool.position.y=1.86+.269*sin(17*t);tool.rotation.z=t*34})
 runPart(tool,'抛光轮',.44)
 for(let d of [-1,1]){pipe(a,steel,[[d*3.14,.24,0],[d*3.14,3.54,0],[d*2.59,4.04,0],[d*1.98,4.04,.46]],.091)
 cy(a,navy,1.87*d,4.01,.58,.44,.51,'y',.261);cy(a,glow(0xfff8bc),1.87*d,3.75,.58,.392,.046)}
 focus('光泽带',[0,1.91,2.39],.333,.16,.172);extra.rows=t=>[['灯下样品',opt()],['抛光进度',round(t*100)+'%']]
}
function score(){
 let o=setScene(0,9.29,5.36,1.88,-.38,.47),names=[['Cu','Fe'],['Al','Cu'],['Al','Fe']][v]
 for(let i=0;i<2;i++){
 let g=group(o,(i-.5)*4.24,0,0);plate(g,0,0,3.92,3.83,navy)
 box(g,palette[names[i]],0,.47,0,2.91,.33,2.93,.068)
 for(let x of [-1.41,1.41]){box(g,teal,x,.53,0,.34,.45,3.11,.061);for(let d of [-1,1])screw(g,x,.75,d*1.13,.099)}
 let point=group(g);box(point,palette[names[1-i]],0,.68,0,.249,1.35,.073,.032).rotation.z=.67
 let arm=group(point,-.55,1.31,0);arm.rotation.z=.67
 box(arm,oak,0,.71,0,.43,1.73,.45,.091);box(arm,brass,0,.056,0,.46,.333,.46,.043)
 panel(g,0,.31,1.79,cn[names[1-i]]+' 划 '+cn[names[i]],navy,2.88)
 let line=box(g,graphite,0,.64,0,i?.019:.095,.012,1)
 act(t=>{point.position.set(-.41, .49,1.27-2.54*t);line.scale.z=t*2.54;line.position.z=1.27-t*1.27})
 runPart(arm,cn[names[1-i]]+'片',.88)}
 focus('比较刻痕',[-2.11,.68,0],.42,.3,.81);extra.rows=t=>[['左侧样片',cn[names[0]]],['划痕较明显',t>.12?cn[names[0]]:'待观察']]
}
function meter(){
 let o=setScene(0,9.45,5.41,1.92,-.28,.34),m=['Fe','Cu','Al','Zn',''][v]
 plate(o,0,0,8.72,4,navy);let body=group(o,-1.97,.32,-.32)
 box(body,blue,0,1.55,0,3.57,3.06,1.86,.165);box(body,ivory,0,1.84,.93,3.18,1.83,.17,.093)
 for(let i=0;i<=30;i++){let a=i*.063-.945
 box(body,iron,1.58*sin(a),1.01+1.58*cos(a),1.031,.027,i%5?.098:.177,.018).rotation.z=-a}
 label(body,'0       通  断       I',0,1.566,1.04,2.67,.29,'#173443')
 let needle=group(body,0,1.05,1.06);box(needle,red,0,.736,0,.056,1.462,.028);disk(body,0,1.056,1.104,.145)
 for(let d of [-1,1]){
 cy(body,d>0?red:black,d*.91,.478,1.16,.179,.43,'z');tube(body,d>0?cordR:cordB,[[d*.91,.48,1.38],[d*.89,.22,1.62],[4+d*1.1,.24,1.62],[4+d*1.1,.66,.36]],.056)
 cy(o,brass,2.03+d*1.1,.847,0,.215,1.21);grip(o,2.03+d*1.1,1.23,0,.29,.254,iron)}
 let bar=box(o,m?palette[m]:glassMat(.44),2.03,1.54,0,3.55,.17,.74,.046)
 act(t=>{bar.position.y=1.54+1.12*(1-ease(t,0,.36));needle.rotation.z=.91-(m?1.74*ease(t,.35,.56):0)})
 runPart(bar,'插入样品');select(body,'内置电源通断表','点击更换测试材料。')
 focus('看指针',[-1.96,2.03,.83],.45,-.05,.074);extra.rows=t=>[['样品',opt()],['指针',t>.36&&m?'发生偏转':'停在零位']]
 if(m){lattice(m,null,'导电');let f=extra.micro;extra.micro=t=>f(max(0,t-.36))}
}
