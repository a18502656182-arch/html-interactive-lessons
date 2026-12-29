function model(){[tint,fractionLab,seedLab,rule,react,explore][k]()}
function tint(){
 let o=setScene(0,11.48,6.23,2.1,-.127,.279),amount=[.1,.5,2],a0=amount[v],u=t=>ease(t,.12,.66)
 box(o,ivory,0,1.99,-1.84,10.82,4.01,.158,.062)
 for(let i=0;i<3;i++){
 let x=(i-1)*3.55,a=vial(o,x,.312,0,1.446,3.39,'beaker','20')
 pedestal(o,x,0,1.735,['Ⅰ','Ⅱ','Ⅲ'][i]+'   '+amount[i]+' g',v===i)
 let l=fluid(a,1.37,2.247,0xc8ecf3,.33)
 let pile=bed(a,.901,.144,112,powder,.092)
 let path=group(a,0,1.287,-1.524)
 for(let j=-2;j<=2;j++)box(path,navy,j*.236,0,0,.096,1.496,.038)
 let stir0=stir(a,1.22,4.41,u)
 act(t=>{let f=u(t);l.m.color.set(0xcaeced).lerp(col([0x84ddf7,0x159ede,0x0048bc][i]),f);l.m.opacity=.3+f*[.227,.41,.56][i];pile.scale.setScalar(max(.001,(1-f)*(.46+.37*i)));stir0.visible=t<.89})
 select(a,'第 '+(i+1)+' 杯','点击更换微观观察对象。',()=>v===i?start():setOption(i))
 if(v===i)tag(a,'观察中',2.36,.27,0,56,-64)}
 focus('看色差',[(v-1)*3.55,2.03,0],.383,.06,.151);solutionMicro('Cu',u,'硫酸铜',[2,5,9][v])
 extra.diagram=t=>[a0,u(t)];extra.rows=t=>[['溶质',grams(a0)],['溶液',grams(20+a0)],['溶解后',ratio(a0,20)]]
 extra.note=t=>'颜色用于比较。右窗离子数为示意，铜离子与硫酸根保持 1∶1。'
}
function fractionLab(){
 let o=setScene(1,10.63,5.81,1.9,-.26,.322),water=[90,80,100,100][v],salt=[10,20,36,40][v],d=min(36,salt)
 let tray=plate(o,-1.91,0,5.71,4.43,teal)
 let a=vial(tray,0,.295,-.28,1.74,3.4,'plain')
 let u=t=>ease(t,.14,.65);waterFill(a,1.667,2.94,t=>(water+d*u(t))/145)
 crystals(a,1.12,.14,t=>(salt-d*u(t))/40);let b=group(o,2.8,0,0)
 plate(b,0,0,3.51,3.28)
 let w=cy(b,aqua,0,1.11,0,1.204,1),q=cy(b,orange,0,1.11,0,1.205,1),h=water*.028
 w.scale.y=h;w.position.y=.3+h/2
 act(t=>{q.scale.y=max(.001,.028*d*u(t));q.position.y=.3+h+.014*d*u(t)})
 for(let j=0;j<=14;j++)box(b,ivory,-.94,.3+j*.28,.846,j%5?.15:.37,.028,.029)
 label(b,'水',0,1.334,1.214,.392,.341)
 let text=label(q,'盐',0,.014,1.219,.412,.252);act(t=>{text.visible=t>.418;text.scale.y=1/max(.001,.028*d*u(t))})
 let weight=group(o,-3.81,.279,1.18)
 cy(weight,brass,0,.42,0,.414,.791);grip(weight,0,.92,0,.211,.183,brass)
 label(weight,grams(salt),0,.459,.421,.61,.191);runPart(weight,'投盐量',.93,-.11,0,-44,-54)
 select(b,'质量柱','蓝色为水，橙色为溶解的盐。点按切换。')
 let ref=group(o,-3.691,0,1.85);cy(ref,steel,0,.826,0,.048,1.557);displayAt(ref,0,1.876,0,1.692,.411,t=>'余 '+grams(salt-d*u(t)))
 focus('看余盐',[-1.91,.811,-.26],.432,-.286,.317)
 extra.diagram=t=>[water,d*u(t),salt];extra.rows=t=>[['已溶解',grams(d*u(t))],['分母',grams(water+d*u(t))],['质量分数',ratio(d*u(t),water)],['未溶',grams(salt-d*u(t))]]
 extra.note=t=>'蓝柱为水，橙柱为已溶解的盐。两段相加才是溶液质量。'
}
function seedLab(){
 extra.inherit=true
 let o=setScene(1,11.54,7.08,2.86,-.31,.372),total=dial('目标总量',100,500,150,' g',10),f=[.16,.1,.2][v]
 let a=vial(o,.33,0,0,2.19,3.47,'plain')
 let rise=t=>ease(t,.021,.357),surface=t=>1.861+total()*.00189+f*1.51*rise(t)
 waterFill(a,2.086,3.27,t=>(surface(t)-.107)/3.27,0x7dbcd8,.422)
 let scoop=spatula(o,-.618,4.517,0,t=>ease(t,.01,.183),2.672)
 act(t=>scoop.visible=t<.23)
 falling(o,-.631,4.428,0,3.992,t=>ease(t,.01,.183))
 crystals(a,1.47,.14,t=>ease(t,.034,.172)*(1-ease(t,.13,.384))*f*4.2)
 
 linen(o,-3.57,0,2.58,4.56,0x375747);let b=saltBowl(o,-3.71,.2,-.51,1.261,()=>0)
 let crate=group(o,3.871,0,-.289)
 box(crate,oak,0,.307,0,2.014,.613,2.338,.066)
 for(let x of [-1,0,1])box(crate,oak,.974*x,.943,0,.072,.664,2.336)
 for(let z of [-1,1])box(crate,oak,0,.938,1.135*z,2.014,.676,.069)
 let seed=mat(0xcf983b,.09,.483,{bumpMap:rough,bumpScale:.018})
 for(let i=0;i<40;i++)ball(o,seed,-3.62+.83*sin(i*.94),.245+.077*cos(i),1.26+.494*cos(i*3),.069,.073,.158).rotation.y=i
 let basket=group(a)
 for(let y of [0,.354,.69])hoop(basket,steel,0,y,0,1.88,.037)
 for(let i=0;i<37;i++){let u=i*TAU/37;cy(basket,steel,1.88*sin(u),.341,1.88*cos(u),.017,.692)}
 for(let d of [-1,1])cy(basket,oak,d*1.874,1.5,0,.079,2.11)
 for(let i=-11;i<=11;i++){let x=i*.155;cy(basket,steel,x,0,0,.023,sqrt(3.51-x*x)*2,'z')}
 let u=t=>ease(t,.459,.865)
 act(t=>{basket.position.y=.238+2.85*(1-ease(t,.344,.791));basket.visible=t>.295;grains.b.visible=t>.295})
 let grains=seedMesh(a,106,seed,ballG)
 act(t=>grains.update(i=>{let x=1.62*sqrt((i+.5)/106),up=i%10<[4,2,6][v];return [x*sin(i*2.41),max(basket.position.y+.125+.054*cos(i),lerp(3.289+.12*cos(i),up?surface(t):.355+.089*sin(i),u(t))),x*cos(i*2.41),.084*(1-ease(t,.84,.995)),.071*(1-ease(t,.84,.995)),.164*(1-ease(t,.84,.995)),.28,i,0]}))
 for(let i=0;i<2;i++){
 panel(crate,(i-.5)*.995,.748,1.196,i?'沉':'浮',i?navy:teal,.852)
 let heap=seedMesh(crate,106,seed,ballG)
 act(t=>heap.update(j=>{let left=j%10<[4,2,6][v],u=ease(t,.839,.993),r=(left?!i:i)?u:0;return [(i-.5)*.969+.282*sin(5*j),.702+.471*(j*.67%1),.893*cos(j*1.4),r*.079,r*.08,r*.139,.892,j,0]}))}
 
 select(b,'食盐','切换目标质量分数。');runPart(basket,'浸篮',.596,1.86,0);focus('看浮沉',[.223,2.26,0],.494,.034,.498)
 extra.diagram=t=>[total(),f];extra.rows=t=>[['溶液',grams(total())],['氯化钠',grams(total()*f)],['水',grams(total()*(1-f))]]
}
function rule(){
 let o=setScene(4,11.92,6.64,2.19,-.197,.401),goal=[.2,.1,.25][v],total=t=>50+(49/goal-50)*t
 let g=plate(o,0,0,11.3,4.45);let z=-1.09
 for(let i=0;i<2;i++){
 let a=group(g,-4.94,.868,z+i*2.17)
 let unit=.02;box(a,orange,.49,0,0,.98,.975,1.19,.03);label(a,'49 g',.49,0,.611,.817,.256)
 let water=box(a,aqua,1,0,0,1,.973,1.189)
 act(t=>{let x=i?total(t):50;water.scale.x=unit*(x-49);water.position.x=.98+.5*water.scale.x})
 let mark=group(a);box(mark,ivory,0,.072,0,.088,1.497,1.57,.034);grip(mark,0,.937,0,.261,.269,brass)
 act(t=>mark.position.x=(i?total(t):50)*unit+.044)
 if(i)runPart(mark,'总质量',.91);else tag(mark,'原溶液',.91,0,0,-53,-38)
 }
 for(let i=0;i<=50;i++){box(g,milk,.2*i-4.94,.296,2,.026,.037,i%5?.14:.312)
 if(i%5===0)label(g,String(i*10),i*.2-4.94,.309,1.744,.535,.219,'#fffaff',true)}
 displayAt(g,2.553,.916,2.063,3.936,.534,t=>'另加水  '+grams(total(t)-50))
 let body=chartMass(o,goal);select(body,'守恒示意','切换目标浓度，橙色条长度不变。')
 focus('守恒端',[-3.89,.951,0],.474,-.27,.7)
 extra.diagram=t=>[total(t),goal];extra.rows=t=>[['溶质始终','49 g'],['总质量',grams(total(t))],['新增水',grams(total(t)-50)],['质量分数',percent(49/total(t))]]
 extra.note=t=>'橙色为溶质，蓝色为水。质量尺只作计算，不模拟配酸操作。'
}
function chartMass(o,goal){
 let b=group(o,.72,2.91,-1.62);box(b,navy,0,0,0,6.86,1.64,.246,.083);card(b,0,.269,.127,6.58,.85,'50 g  ×  98%  =  m  ×  '+percent(goal),'#143342','#fcdd99',.558)
 card(b,0,-.47,.127,6.39,.414,'溶质质量不变    /    m 为稀释后的总质量','#143342','#d9f4fc',.716)
 for(let d of [-1,1])cy(b,steel,2.744*d,-1.683,0,.079,1.97)
 return b
}
function react(){
 let o=setScene(0,10.48,6.34,2.38,.193,.258),zinc=[13,6.5,19.5][v],f=t=>ease(t,.058,.858)
 let a=flask(o,-1.84,.299,0,2.021,4.119)
 plate(o,-1.84,0,4.591,4.47);panel(o,-1.84,.476,2.18,'原液  100.0 g',navy,3.08)
 let l=lathe(a,glassMat(.326,0xbedafb),0,.111,0,[[0,0],[1.91,.081],[1.136,1.677],[0,1.677]]);l.renderOrder=6
 let bed0=bed(a,1.044,.151,35,iron,.196);act(t=>bed0.scale.setScalar(max(.0001,1-f(t))))
 let b=seedMesh(a,121,glassMat(.64),ballG);b.b.renderOrder=9
 act(t=>b.update(i=>[.85*sin(i),.331+1.429*((i*.216+f(t)*6)%1),.671*cos(i),t>.057&&t<.858?.031+.038*cos(i)**2:0]))
 cy(a,rubber,0,4.11,0,.711,.29)
 pipe(o,glassMat(.71),[[-1.846,4.17,0],[-1.846,5.291,0],[2.47,5.291,0],[2.47,4.18,0]],.105)
 let c=group(o,2.47,0,0);plate(c,0,0,3.396,3.27,teal)
 for(let d of [-1,1]){cy(c,steel,d*.892,.706,0,.08,.918);cy(c,brass,d*.892,.343,0,.158,.16)};cy(c,glassMat(.127),0,2.67,0,.982,3.031);for(let y of [1.18,4.15])cy(c,navy,0,y,0,1.054,.161)
 let piston=group(c);cy(piston,brass,0,0,0,.962,.174);cy(piston,chrome,0,-.421,0,.096,.84)
 act(t=>piston.position.y=3.97-f(t)*zinc/19.5*2.581)
 for(let i=0;i<=20;i++)box(c,navy,-.297,3.986-i*.128,.965,i%5?.152:.356,.018,.018)
 
 displayAt(c,0,.528,1.658,3.087,.507,t=>'H₂ ↑   '+grams(zinc/65*2*f(t)))
 let gas=seedMesh(c,42,glassMat(.602,0xe0f9ff),ballG);act(t=>gas.update(i=>[.689*cos(i),3.961-2.477*f(t)*zinc/19.5*((i*.347+t*1.54)%1),.597*sin(i),f(t)>.104?.054:0]))
 runPart(a,'锌粒',.36);select(c,'集气活塞','改变参与反应的锌量。');focus('锌表面',[-1.818,1.02,0],.459,.03,.23)
 extra.micro=t=>{let u=f(t),done=u>.49;return {title:'置换',text:'一份 Zn 消耗两份 H⁺，生成一份 H₂。',wet:true,keys:['Zn','HI','Z','H2'],particles:range(3,i=>[done?'Z':'Zn',(i-1)*2.41,-1.15+.864*u,.41*cos(i),1.37,u]).concat(range(done?3:6,i=>[done?'H2':'HI',done?(i-1)*2.41:(i-2.5)*1.167,1.52-1.57*sin(pi*u),.201,1,.436]))}}
 extra.diagram=t=>[zinc,f(t)];extra.rows=t=>[['锌',grams(zinc)],['氢气',grams(zinc/65*2*f(t))],['消耗 H₂SO₄',grams(zinc/65*98*f(t))],['反推原液',t<.86?'等反应完全':percent(zinc/65*98/100)]]
}
