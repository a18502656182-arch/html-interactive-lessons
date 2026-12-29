// 表 9-1，第 40 页。用于逐点绘制与估读。
curves[1]=[27.6,31,34,37,40,42.6,45.5,48.3,51.1,54,56.7]
function model(){[lake,standard,drawTable,lime,soda,pond,explore][k]()}
function lake(){
 let o=seascape(14.83,8.24,1.62,.31,.47,v)
 coastline(o);let endT=dial('终温',0,50,v?5:40,' ℃'),loss=dial('蒸发水量',0,65,v?0:34,' g')
 let knob=valve(o,1.925,1.054,3.137,.347,t=>loss()/65,orange);guided(knob,'蒸发水量',loss,' g',5)
 let T0=t=>35+(endT()-35)*t,W=t=>100-t*loss(),Q=(i,t)=>max(0,30-sol(i,T0(t))*W(t)/100)
 box(o,mtl(0xc6ae83),0,-.216,0,13.49,.592,7.113,.095)
 let dike=seedMesh(o,602,mtl(0x959289),new T.IcosahedronGeometry(1,0));dike.update(i=>{let x=i<391?(rand()-.5)*13.58:(i%2?-6.817:6.817),z=i<391?(i%2?3.647:-3.647):(rand()-.5)*7.221,s=.123+.181*rand();return [x,-.114,z,s,s,s,rand(),i,rand()]})
 for(let i=0;i<2;i++){
 let x=(i-.5)*6.43,a=basin(o,x,.105,.797,5.986,4.43,i?0x26aeb4:0xc3796d,t=>W(t)*.01,t=>Q(i*4,t)/(i?17:8),i?mtl(0xcaeff6):snow)
 panel(o,x,.53,3.192,i?'碳酸钠池':'氯化钠池',navy,2.54)
 select(a,i?'碱池':'盐池','点按切换季节，拖动查看结晶。')
 if(!v)vapor(a,.25,2.1,t=>loss()/119)
 }
 let chart0=curveBoard(o,.55,2.61,-2.74,5.96,3.69,[0,4],T0,60,50);runPart(chart0,'温度线',1.47,1.63,0,64,-23)
 for(let d of [-1,1])box(o,iron,.55+d*2.34,.55,-2.74,.145,1.13,.17)
 building(o,-4.93,.09,-2.24,2.56,1.05,1.74,ivory,v?navy:red);let w=turbine(o,5.41,.054,-2.34);w.scale.setScalar(.83)
 if(v){let frost=seedMesh(o,316,ivory,ballG);act(t=>frost.update(i=>[sin(i*3.41)*6.485,.617+((i*.413+10-t*8)%5),cos(i*3.1)*3.216,.031]))}
 let car=truck(o,0,.098,-1.98);act(t=>car.position.x=2.9-5.73*t)
 focus('看晶盐',[v?3.22:-3.22,.26,1.12],.45,.142,.674)
 extra.diagram=t=>[T0(t),W(t),Q(0,t),Q(4,t)];extra.rows=t=>[['温度',num(T0(t),1)+' ℃'],['余水',grams(W(t))],['食盐',Q(0,t)>.001?'析出 '+grams(Q(0,t)):'未析出'],['碳酸钠',Q(4,t)>.001?'可能析晶':'未析出']]
 extra.note=t=>'两池分开计算，比较析晶趋势。碳酸钠曲线按教材图估读。'
}
function standard(){
 let o=setScene(0,9.91,6.42,2.77,-.18,.21),i=[1,0,3][v],w=dial('水的质量',25,150,50,' g',25),s=sol(i,20)
 extra.inherit=true
 let a=vial(o,-1.75,.31,0,1.78,3.46,'plain');plate(o,-1.75,0,4.1,4.16);let b=group(o,-1.75,4.31,0)
 lathe(b,chrome,0,0,0,[[.163,0],[.163,.38],[1.16,1.04],[1.16,1.41],[1.08,1.41],[1.08,1.09],[.106,.38],[.106,0]])
 cy(o,chrome,-3.399,2.746,-.811,.077,4.969);hoop(b,navy,0,.82,0,.854,.054);rod(o,chrome,[-3.399,5.134,-.811],[-2.504,5.134,-.421],.067);let pile=bed(b,.94,1.15,135);act(t=>pile.scale.setScalar(1-ease(t,0,.79)))
 box(b,teal,0,.227,0,.87,.143,.48,.052);falling(b,0,.09,0,3.74,t=>ease(t,0,.804))
 waterFill(a,1.69,2.91,t=>w()/158)
 let screw0=valve(b,0,.276,.43,.271,t=>w()/150,teal);guided(screw0,'水的质量',w,' g',25)
 let feed=t=>w()*s/100*1.25*min(1,t/.805)
 crystals(a,1.12,.15,t=>clamp((feed(t)-w()*s/100)/8),v===2)
 let ref=vial(o,2.42,.312,0,1.78,3.46,'plain');plate(o,2.42,0,4.1,4.16,teal)
 fluid(ref,1.69,1.857);displayAt(o,2.42,.951,1.91,2.646,.417,t=>'上限 '+grams(s));displayAt(o,-1.75,.951,1.92,2.791,.417,t=>'上限 '+grams(w()*s*.01));panel(o,2.42,.46,1.893,'100 g 水 · 参照',teal,3.15)
 panel(o,-1.75,.46,1.893,'样品 · '+saltNames[i],navy,3.15)
 runPart(b,'加料',.96);select(ref,'参照杯','点击更换溶质。');focus('杯底',[-1.74,.84,0],.425,.029,.31)
 extra.diagram=t=>[w(),s,feed(t)];extra.rows=t=>[['加入',grams(feed(t))],['平衡溶解量',grams(min(feed(t),w()*s/100))],['剩余',grams(max(0,feed(t)-w()*s/100))],['20 ℃ 溶解度',grams(s)]]
}
function drawTable(){
 let o=setScene(1,11.34,6.69,2.77,.059,.183),end=[100,25,85][v]
 let f=t=>end*t
 let board=curveBoard(o,-.461,3.04,0,8.81,5.43,[0,1,2,3],f,250,100,true)
 for(let d of [-1,1]){box(o,oak,-.461+d*3.69,.232,.01,.26,.49,2.36,.062);rod(o,oak,[-.461+d*3.69,.12,-1.06],[-.461+d*3.69,3.36,-.18],.136)}
 let pointer=group(o,0,.126,.54);cy(pointer,brass,0,.178,0,.116,.371,'y',.025)
 act(t=>pointer.position.x=-.461+8.81*((100+9.44*f(t))/1120-.5))
 runPart(pointer,'读数',.268,0,0,45,-42)
 let pens=group(o,4.89,0,.37);cy(pens,teal,0,.85,0,.612,1.7);hoop(pens,brass,0,1.7,0,.617,.055)
 for(let i=0;i<4;i++){let a=group(pens,.24*sin(1.6*i),.19,.23*cos(1.6*i));a.rotation.z=.23*cos(i*3);cy(a,paint(tints[i]),0,1.29,0,.086,2.58);cy(a,oak,0,2.74,0,.088,.338,'y',.016)}
 runPart(board,'游标',2.19,2.94,0,34,-37);select(pens,'四色笔','切换整表和估读。')
 controls(['25 ℃','85 ℃','交点附近'],n=>{if(v!==0)enter(k,0,[.25,.85,.277][n]);else seek([.25,.85,.277][n])})
 focus('低温区',[-2.14,1.57,0],.544,.014,.081)
 extra.diagram=t=>[f(t)];extra.rows=t=>[['温度',num(f(t),1)+' ℃'],...range(4,i=>[saltNames[i],grams(sol(i,f(t)))])]
 extra.note=t=>abs(f(t)/10-round(f(t)/10))<.00001?'表 9-1 的测量点。':'当前读数为相邻两点间的线性估计。'
}
function lime(){
 let o=setScene(0,10.45,5.91,2,.194,.27)
 for(let i=0;i<2;i++){let x=(i-.5)*4.68;plate(o,x,0,4.27,3.86,i?blue:navy)
 box(o,ivory,x,.657,0,4.13,.81,3.81,.137);grip(o,x+1.34,.701,1.97,.241,.253,teal).rotation.x=pi/2
 panel(o,x-.37,.691,1.941,i?'变温槽':'20 ℃ 对照',navy,2.33)
 let a=vial(o,x,1.12,0,1.47,3.3,'plain'),l=fluid(a,1.414,2.29,0xb2dae5,.31)
 cy(a,rubber,0,3.29,0,1.49,.176);let f=t=>!i||v===2?0:v===1?sin(pi*t):t
 let target=group(o,x,2.651,-1.553);box(target,navy,0,0,0,2.146,1.795,.091,.032)
 cy(target,steel,0,-1.426,0,.059,1.39);for(let j=-4;j<=4;j++)box(target,j%2?orange:ivory,j*.208,0,.057,.096,1.467,.037)
 displayAt(o,x-.37,.692,2.123,2.487,.436,t=>num(20+60*f(t),1)+' ℃')
 let probe=tempProbe(a,.86,.19,.15,3.99,t=>20+60*f(t))
 let fog=seedMesh(a,386,paper,ballG)
 act(t=>{l.m.color.set(0xb4dce4).lerp(col(0xffffff),f(t));l.m.opacity=.29+.56*f(t);fog.update(j=>[1.28*cos(j*3.45)*sin(j),.18+2.15*(j*.671+t*.37)%2.16,1.25*cos(j),.047*f(t)])})
 if(i)runPart(a,'变温',1.96);else select(a,'对照杯','点击切换右侧温度过程。')}
 focus('看浑浊',[2.34,2.54,0],.415,.16,.178);extra.diagram=t=>[20+60*(v===2?0:v===1?sin(pi*t):t)];extra.rows=t=>[['右杯温度',num(20+60*(v===2?0:v===1?sin(pi*t):t),1)+' ℃'],['气体','两杯均隔绝 CO₂']]
}
function soda(){
 let o=setScene(1,9.48,7.22,2.96,-.268,.23),a=group(o,-.81,0,0)
 let profile=[[0,0],[1.09,0],[1.24,.12],[1.27,.38],[1.206,1.07],[1.193,2.88],[1.25,3.37],[1.21,3.81],[1.04,4.12],[.513,4.54],[.399,4.76],[.387,5.189],[.33,5.216]]
 lathe(a,glassMat(.205,0xb6efee),0,0,0,profile).renderOrder=10
 let tea=glassMat(.49,0xe17218);tea.metalness=.07
 lathe(a,tea,0,.033,0,[[0,.051],[1.047,.051],[1.182,.195],[1.129,3.738],[1.009,4],[0,4.015]]).renderOrder=5
 for(let y of [.21,.38,.53,3.33,3.51,4.89,5,5.08])hoop(a,glassMat(.38),0,y,0,y<4?1.24:.393,.038)
 let cap=grip(a,0,5.173,0,.46,.43,teal)
 curved(a,1.215,1.367,1.12,4.72,(c,w,h)=>{c.fillStyle='#0c5a61';c.fillRect(0,0,w,h);c.fillStyle='#ffde83';c.font='bold 96px Microsoft YaHei';c.fillText('橘子汽水',283,h*.55);c.font='bold 42px Arial';c.fillText('C I T R U S    /    S O D A',304,h*.849)})
 let f=t=>v===2?0:ease(t,.1,.41),b=seedMesh(a,231,glassMat(.63,0xffefd1),ballG);b.b.renderOrder=9
 act(t=>{cap.position.y=5.18+.73*f(t);cap.position.x=-1.41*f(t);cap.rotation.y=t*13;cap.rotation.z=f(t)*.511
 b.update(i=>[1.022*sin(i)*cos(17*i),.3+3.64*((i*.154+t*1.7)%1),.99*cos(i),f(t)*(v===1?.083:.052)*(.71+.29*sin(i))])})
 let gas=seedMesh(a,96,glassMat(.534,0xffedbb),ballG)
 act(t=>gas.update(i=>{let u=(i*.127+3.13*t)%1,r=f(t)*(v===1?.073:.039);return [(u*.614+.132)*sin(i),5.184+u*1.164,.245*cos(i),r*(1-u)]}))
 if(v!==1){let drops=seedMesh(a,74,glassMat(.522),ballG);drops.update(i=>[1.216*sin(i),1.972+(i*.179%1.24),1.216*cos(i),.026,.054,.026])}
 let cup=vial(o,2.42,0,.05,.986,2.618,'cup');for(let i=0;i<4;i++)box(cup,glassMat(.61),.41*sin(i*3),.53+.477*i,.463*cos(i*2),.67,.65,.74,.079).rotation.z=.31*i
 contact(a,0,.01,0,4.37,4.36);runPart(cap,'旋盖');select(a,'瓶内压力','切换温度或密封状态。');focus('看气泡',[-.841,3.27,0],.43,.11,.139)
 extra.micro=t=>({title:'气体逸出',text:'只显示部分 CO₂ 分子。上方为气相，下方为液相。',wet:false,keys:['G','W'],particles:range(21,i=>{let gas=i<8,rise=gas&&i<(v===1?7:4)?ease(t,.091+i*.046,.47+i*.07)*f(t):0;return [gas?'G':'W',((i*2.81)%7.62)-3.81,lerp(-1.91+(i*.72)%2,1.21+.37*sin(i),rise),.64*cos(i),gas?.653:.461,.641,i*.97]})})
 extra.diagram=t=>[f(t)];extra.rows=t=>[['温度',v===1?'较高':'较低'],['瓶口',f(t)>.05?'已开盖':'密封'],['CO₂ 分压',f(t)>.05?'降低':'保持较高']]
}
function pond(){
 let o=seascape(12.82,7.13,.85,-.48,.362),a=group(o,.66,0,0)
 coastline(o,true);for(let d of [-1,1]){cy(a,blue,0,.093,d*1.34,.341,5.04,'x');for(let j of [-1,1])ball(a,blue,j*2.51,.093,d*1.34,.381,.344,.34)
 for(let x of [-1.72,1.72])box(a,brass,x,.474,0,.131,.14,3.03,.035)}
 box(a,teal,0,.874,0,1.14,.71,1.09,.099);cy(a,chrome,0,.911,0,.092,4.89,'x')
 for(let i=-5;i<=5;i++)box(a,steel,i*.088,.927,0,.029,.68,1.13)
 for(let d of [-1,1]){let wheel=group(a,d*1.688,.916,0);ring(wheel,orange,0,0,0,.813,.061,'x')
 for(let j=0;j<8;j++){let r=group(wheel);r.rotation.x=j*pi/4;box(r,steel,0,.431,0,.089,.86,.055);box(r,orange,0,.902,0,.803,.413,.089,.029).rotation.x=.337}
 act(t=>wheel.rotation.x=v?0:t*TAU*4.51);if(d<0)runPart(wheel,'叶轮',0)}
 let spray=seedMesh(a,391,glassMat(.64),ballG)
 act(t=>spray.update(i=>{let f=(t*4+i*.618)%1;return [(i%2?1:-1)*1.693+.49*cos(i),.13+sin(f*pi)*(1.46+.48*cos(i)),f*2.768,v?0:.039]}))
 for(let i=-5;i<6;i++){let x=i*1.14;cy(o,oak,x,.149,-3,.142,1.56);box(o,oak,x,.48,-3,1.114,.19,1.236)}
 building(o,3.1,.581,-3.76,3.4,1.51,2.24,milk,red)
 for(let i=0;i<75;i++){let x=-3.8-rand()*3.05;rod(o,green,[x,-.2,-1.07],[x+.36*sin(i),rand()*1.53,-1.07+.47*cos(i)],.038,.007)}
 let buoy=group(o,-3.152,0,1.95);cy(buoy,orange,0,.077,0,.577,.38);hoop(buoy,paper,0,.145,0,.588,.064);cy(buoy,steel,0,.816,0,.047,1.446)
 let flag=box(buoy,v?orange:teal,.411,1.427,0,.822,.456,.043)
 act(t=>{buoy.position.y=.067*cos(t*18);buoy.rotation.z=.118*sin(14*t)})
 select(buoy,'浮标','点按潜入水下看气水交换。',()=>enter(6,v===1?1:0));tag(buoy,'潜入水下',1.473,0,0,-47,-34,()=>enter(6,v===1?1:0))
 select(a,'增氧机','切换开关与温度。');focus('看翻水',[-.98,.81,.18],.454,-.407,.163)
 extra.micro=t=>({title:'气液交换',keys:['O2','W'],text:'跟踪氧分子从空气进入缺氧水体，数量只表示趋势。',particles:range(25,i=>[i<9?'O2':'W',(i%6-2.5)*1.324,i<9?1.4+.34*sin(i)-(i<[8,2,4][v]?2.41*ease(t,.02*(i+1),.35+.075*i):0):-1.98+(i*.638)%1.76,.74*cos(i),.584,.73,i])})
 extra.diagram=t=>[v];extra.rows=t=>[['增氧机',v?'关闭':'运转'],['氧溶解度',v===2?'较高':'较低']]
}

function coastline(o,pond=false){
 for(let c of o.children.slice())if(c.geometry?.type==='DodecahedronGeometry'){c.visible=false}
 let water=o.children.find(c=>c.geometry?.type==='PlaneGeometry'&&c.geometry.parameters.width===100)
 water.material.metalness=.055;water.material.color.set(pond?0x146861:0x076782);water.material.envMapIntensity=.486;water.material.roughness=.364
 let geo0=new T.PlaneGeometry(92,15,360,86);geo0.rotateX(-pi/2)
 let pos=geo0.attributes.position,tone=[],trees=[],stones=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),noise=sin(x*.625+z)*.208+sin(.23*x-z*.371)*.41+.087*cos(x*3+2*z)+.067*rand()
 let base0=.936+.422*cos(.446*x+1.71)+.52*sin(x*.245+z*.14)+noise
 let y=(4.95*base0+1.12)*ease(7.5-z,0,8.2)-1.13+noise*.39
 pos.setY(i,y)
 let t=col(y<.166?0xbab196:y<.55?0x5a7945:0x285a46).lerp(col(0x84a6aa),clamp((8-z)*.049+.112*noise)).multiplyScalar(.765+rand()*.227)
 tone.push(t.r,t.g,t.b)
 if(y>.12&&z>0&&rand()<.093)trees.push([x,y,z,.126+rand()*.341])
 else if(y<.1&&y>-.417&&rand()<.37)stones.push([x,y,z,.124+rand()*.351])
 }
 geo0.setAttribute('color',new T.Float32BufferAttribute(tone,3));geo0.computeVertexNormals()
 let isle=group(o,0,0,pond?-15:-22)
 mesh(isle,geo0,mat(0xffffff,0,.94,{vertexColors:true,side:T.DoubleSide}),0,0,0)
 for(let [data,m,r] of [[trees,0x265740,1.96],[stones,0x787974,.71]]){
 let b=seedMesh(isle,data.length,mtl(m,.92),new T.IcosahedronGeometry(1,0));b.update(i=>{let [x,y,z,s]=data[i];return[x,y+s*.29,z,s,s*r,s,.217*sin(i),i,i*.0021%1-.5]})}
 let streak=seedMesh(o,472,mat(0xc6f9ed,.014,.36,{transparent:true,opacity:.312,depthWrite:false}),ballG)
 act(t=>streak.update(i=>{let x=19.7*sin(i*11.431)+t*.176,z=-4.06+8.44*cos(i*3.365),y=-.155+.056*sin(x*2+z*2.16+2*sin(z*.79+x*1.12+7*t)-19*t)+.046*cos(z*4.7+24*t+x*2.5+1.7*cos(x*2.22-z*.19));return[x,y,z,.185*(.5+.5*sin(i+t*13)),.008,.024,0,.335,0]}))
}

