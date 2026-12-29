// Circuit board and mixed-metal examples from Practice 7. All amounts are schematic.
function strut(o,a,b,r,m,r2=r){return rod(o,m,a,b,r,r2)}
const pcb=paint(0x075851),edge=metal(0xa9b1bb),deep=paint(0x24415b),orange=paint(0xe17c24),midnight=paint(0x0f1a24),whiteZ=mat(0xe4e5df,.02,.71,{bumpMap:rough,bumpScale:.035}),bronze=metal(0xf39561,.39),zinc=metal(0xb1c3d6,.48),aurum=metal(0xffc046,.24),grey=metal(0x858990,.6)
const blendM=[bronze,zinc,aurum,grey,graphite,whiteZ];blendM.forEach(m=>keep.add(m));[pcb,edge,deep,orange,midnight].forEach(m=>keep.add(m))
function top(o,s,x,y,z,w,h,color='#f6e8c9'){return label(o,s,x,y,z,w,h,color,true)}
function mark(o,name,desc,tag,fn=start,sel=false){
 hotspot(o,name,desc,fn,true)
 if(tag)pin(o,name,...tag,fn,sel)
 return o
}
function gridDesk(){
 desk(1);let t=inkTex(1536,1024,(c,w,h)=>{
 c.fillStyle='#1c565e';c.fillRect(0,0,w,h);c.lineWidth=1
 for(let i=0;i<70;i++){c.strokeStyle=i%5?'#c3e2d322':'#c3e2d34a';let a=i*26;c.beginPath();c.moveTo(a,0);c.lineTo(a,h);c.moveTo(0,a);c.lineTo(w,a);c.stroke()}
 c.strokeStyle='#b2d2ce';c.strokeRect(45,45,w-90,h-90);for(let i=0;i<56;i++)c.fillRect(52+i*26,46,2,i%5?7:18)
 })
 let m=mat(0xffffff,.05,.76,{map:t,bumpMap:rough,bumpScale:.02});box(sceneRoot,green,0,.022,0,13.7,.06,9.2,.026)
 mesh(sceneRoot,new T.PlaneGeometry(13.69,9.19),m,0,.055,0).rotation.x=-pi/2
}
function board(g,w=2.55,h=2.3){
 box(g,pcb,0,0,0,w,.09,h,.04);box(g,brass,0,0,0,w+.004,.009,h+.004)
 let traces=inkTex(1024,896,(c,W,H)=>{
 c.fillStyle='#105c4f';c.fillRect(0,0,W,H)
 for(let i=0;i<134;i++){let x=floor(rand()*51)*20,y=floor(rand()*40)*21,dy=rand()>.5?1:-1
 c.strokeStyle=i%3?'#45b696':'#c99c4e';c.lineWidth=2.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+30,y+dy*30);c.lineTo(x+30,y+dy*112);c.lineTo(x+86,y+dy*168);c.lineTo(x+164,y+dy*168);c.stroke()
 c.fillStyle='#ffe1a1';c.beginPath();c.arc(x,y,6,0,TAU);c.fill();c.fillStyle='#102d29';c.beginPath();c.arc(x,y,3,0,TAU);c.fill()}
 c.fillStyle='#ffe4a1';c.font='bold 33px Consolas';c.fillText('PCB · 04   U21    +   –   J2',105,847)
 })
 mesh(g,new T.PlaneGeometry(w-.06,h-.06),mat(0xffffff,.24,.39,{map:traces}),0,.046,0).rotation.x=-pi/2
 for(let i of [-1,1])for(let j of [-1,1]){let x=i*(w/2-.138),z=j*(h/2-.134);cy(g,black,x,.054,z,.08,.008);hoop(g,brass,x,.055,z,.078,.021)}
 let chip=(x,z,a,b,title)=>{
 let u=group(g,x,.077,z)
 box(u,graphite,0,.044,0,a,.129,b,.036);box(u,black,0,.116,0,a-.05,.014,b-.05,.007)
 for(let j of [-1,1]){for(let i=0;i<10;i++)box(u,steel,(i/9-.5)*a*.89,-.009,j*(b*.5+.034),.027,.045,.092)
 for(let i=0;i<7;i++)box(u,steel,j*(a*.5+.034),-.009,(i/6-.5)*b*.88,.09,.044,.026)}
 top(u,title,0,.127,0,a*.78,.103,'#d2dddb');cy(u,ivory,-a*.38,.127,-b*.31,.019,.012)
 }
 chip(-.42,-.36,.89,.86,'CORE   7');chip(.52,-.43,.57,.59,'U06');chip(-.64,.51,.61,.39,'U07')
 for(let i=0;i<13;i++){box(g,aurum,.015+i*.077,.062,.898,.051,.026,.274,.009);box(g,bronze,.015+i*.077,.063,.69,.024,.026,.171)}
 for(let i=0;i<12;i++)for(let j=0;j<2;j++){
 let u=group(g,-.097+i*.096,.068,.195+j*.204)
 box(u,j?black:creamChip,0,.023,0,.051,.062,.123,.011)
 for(let f of [-1,1])box(u,chrome,0,.023,.065*f,.055,.062,.034)}
 for(let j=0;j<8;j++)cy(g,gold,1.118,.08,j*.15-.722,.044,.05,'y',.04,10)
 return g
}
const creamChip=paint(0xc7a574);keep.add(creamChip)
function phone(){
 gridDesk();wide=10.4;span=7.72;aim=[0,1.04,0];az=-.215;alt=.875
 let g=group(sceneRoot,-.28,.11,.02);g.rotation.y=.07
 let frame=group(g);box(frame,chrome,0,.153,0,3.37,.398,6.41,.192);box(frame,midnight,0,.338,0,3.22,.144,6.28,.067)
 box(frame,black,0,.412,0,3.06,.029,6.035,.014)
 for(let x of [-1,1])for(let z of [-2.71,-.47,2.71])screw(frame,1.46*x,.413,z,.055)
 for(let z of [-1.71,-.94,.57])box(frame,steel,1.683,.167,z,.055,.111,.59,.025)
 for(let x of [-1,1])for(let i=0;i<5;i++)cy(frame,black,x*(.61+.127*i),.167,3.201,.041,.021,'z')
 box(frame,rubber,0,.17,3.207,.695,.136,.015,.007);box(frame,cu,0,.165,3.218,.53,.024,.01)
 let cell=group(frame,0,.49,.95);box(cell,iron,0,0,0,2.75,.159,3.69,.076);box(cell,black,0,.07,0,2.68,.064,3.64,.031)
 top(cell,'Li-ion',-.38,.105,-.76,1.37,.39);top(cell,'3.85 V     14.6 Wh',-.38,.105,-.27,1.31,.151)
 for(let i=0;i<11;i++)box(cell,i%2?iron:graphite,-.371,.105,.147+.063*i,1.47-i%4*.079,.003,.019)
 top(cell,'分类回收',-.38,.106,1.22,1.28,.223)
 box(cell,bronze,.876,.113,0,.401,.026,3.69)
 for(let i=0;i<7;i++)box(cell,brass,.732+i*.047,.129,0,.012,.005,3.65)
 let cover=group(g),main=board(group(g)),optics=group(g)
 box(cover,deep,0,.012,0,3.31,.152,6.36,.075)
 box(cover,midnight,0,.093,0,3.13,.025,6.19,.01)
 for(let r of [.93,1.01,1.05])hoop(cover,iron,0,.118,.61,r,.015)
 box(cover,graphite,0,.123,1.916,.31,.018,.61)
 box(cover,black,-.69,.143,-2.07,1.67,.09,1.65,.044)
 for(let [x,z] of [[-1,-2.392],[-.273,-2.09],[-1,-1.639]]){
 cy(cover,iron,x,.218,z,.34,.075);hoop(cover,steel,x,.257,z,.312,.027);cy(cover,black,x,.265,z,.277,.043)
 cy(cover,mat(0x0e2231,.72,.082),x,.285,z,.218,.018);hoop(cover,navy,x,.295,z,.118,.017);ball(cover,chrome,x+.06,.295,z-.08,.041,.016,.039)}
 cy(cover,ivory,-.338,.21,-1.49,.106,.069)
 for(let i=0;i<2;i++){let h=group(optics,i*.74-.37,0,0);box(h,iron,0,.083,0,.695,.19,.698,.064);cy(h,rubber,0,.21,0,.321,.151);hoop(h,steel,0,.29,0,.29,.019);cy(h,deep,0,.29,0,.201,.016)}
 for(let i=0;i<5;i++){let j=group(g,3.16+i*.261,.01,2.04);screw(j,0,0,0,.079)}
 let tool=group(g,4.47,.153,1.5);tool.rotation.y=-.57;for(let x of [-1,1]){strut(tool,[.13*x,0,1.53],[.24*x,0,-.74],.08,steel);strut(tool,[.24*x,0,-.74],[.045*x,0,-1.52],.075,chrome,.019)}box(tool,iron,0,0,1.55,.392,.116,.176,.035)
 mark(main,'电路板','点板看铜箔、芯片引脚与连接触点。',[.53,.075,.91,74,52],()=>{seek(.85);home(1)},true)
 mark(cover,'后盖','上下拖动回看分层。',[-1.14,.13,.47,-69,14])
 mark(cell,'独立电池','不进入本题的金属回收线。',[-.54,.11,.376,-98,57],()=>focusOn(-.2,.8,1.1,.52,0,1))
 mark(frame,'手机中框','这是虚拟分层模型，不用于实际拆机。',null)
 act(t=>{let a=ease(t,0,.46),b=ease(t,.22,.87)
 cover.position.set(-3.472*a,1.297-.17*a+.865*sin(a*pi),.23*a);cover.rotation.z=.138*a
 main.position.set(3.07*b,.51+1.06*b,-1.75+1.33*b);main.rotation.set(.31*b,.08*b,-.17*b)
 optics.position.set(.71+1.53*a,.776+.85*a,-2.21-.32*a);optics.rotation.z=-.075*a})
 extra.near=()=>{if(p<.55){seek(.782);return [2.69,1.75,-.86,.394,-.165,1.086]}return [main.getWorldPosition(V()).x,main.getWorldPosition(V()).y+.03,main.getWorldPosition(V()).z,.38,-.165,1.086]};extra.close='看主板'
}

function factory(){
 showWorks();let o=sceneRoot
 box(o,base,0,-.003,0,10.72,.43,4.29,.126);box(o,iron,0,.226,0,10.49,.091,4.05,.045)
 for(let i=0;i<63;i++)box(o,iron,-5.01+.162*i,.274,0,.056,.016,3.83)
 for(let j of [-1,1]){
 box(o,rubber,0,.079,j*2.14,10.33,.152,.025)
 for(let i=0;i<42;i++)box(o,orange,-4.94+.242*i,.078,j*2.16,.11,.141,.011).rotation.z=.48
 for(let x of [-4.76,4.76]){screw(o,x,.273,1.85*j,.089);cy(o,rubber,x,-.271,1.58*j,.216,.151)}
 }
}
function tray(o,x,y,z,w,d,s,color=deep){
 let a=group(o,x,y,z)
 box(a,graphite,0,.034,0,w,.078,d,.038)
 for(let j of [-1,1]){box(a,iron,j*(w/2-.041),.233,0,.082,.454,d,.038);box(a,color,0,.232,j*(d/2-.04),w,.467,.084,.04);box(a,steel,0,.471,j*(d/2-.04),w,.036,.088,.017)}
 card(a,0,.231,d/2+.005,w*.85,.341,s,color===orange?'#9b420d':'#123346','#fff7dc')
 contact(a,0,.003,0,w*1.28,d*1.66);return a
}
function pieces(o,m,x,y,z,r,n=88,h=.45,small=false){
 let a=group(o,x,y,z),L=range(n,()=>[sqrt(rand()),TAU*rand(),.5+rand()*.6,rand(),rand()])
 seedMesh(a,n,m,new T.DodecahedronGeometry(1),i=>{let [u,b,t,q,l]=L[i],s=r*(small?.097:.174)*t;return [r*u*sin(b),.031+s*.48+(1-u)*h*q,r*u*cos(b),s*1.211,s*.65,s*.94,b,q,l]})
 return a
}
function sorter(){
 factory();let o=sceneRoot
 span=6.22;wide=12.15;aim=[0,1.81,0];az=.245;alt=.333
 let line=group(o,-.29,0,-.505)
 for(let i of [-1,1]){
 for(let x of [-4.07,-1.12,2.08,4.19]){box(line,deep,x,.856,.75*i,.165,1.17,.178,.037);box(line,steel,x,.311,.75*i,.386,.116,.32,.035)}
 box(line,steel,0,1.416,i*.962,9,.448,.106,.051)
 for(let x=-4;x<4.2;x+=.651)screw(line,x,1.418,i*1.02,.068,'z')
 }
 box(line,black,0,1.512,0,9.28,.34,1.86,.166)
 for(let x of [-4.38,4.38]){cy(line,iron,x,1.42,0,.236,2.14,'z');cy(line,chrome,x,1.42,1.09,.116,.14,'z');nut(line,x,1.42,1.155,.106,steel,'z')}
 for(let i=0;i<29;i++){let b=box(line,graphite,0,1.69,0,.025,.034,1.821);act(t=>b.position.x=(i*.316+t*8.75)%9.164-4.582)}
 let gate=group(line,.04,1.61,0)
 for(let j of [-1,1]){
 let c=group(line,-3.12,1.54,.846*j)
 box(c,deep,0,.1,0,.36,.34,.39,.064)
 cy(c,chrome,0,.498,0,.071,.753)
 cy(c,orange,0,.739,0,.116,.133)
 }
 let scan=group(line,-3.116,2.324,0)
 box(scan,navy,0,0,0,.46,.22,2.2,.053)
 for(let z of [-1,1])cy(scan,chrome,0,0,z*1.107,.075,.052,'z')
 box(scan,new T.MeshBasicMaterial({color:0x75eaf5}),0,-.13,0,.117,.05,1.61)
 let beam=box(scan,new T.MeshBasicMaterial({color:0x55f9ff,transparent:true,opacity:.167,depthWrite:false}),0,-.349,0,.018,.429,1.645)
 act(t=>beam.visible=t<.23)
 mark(scan,'来料识别','按题设区分两种来料。',[0,.06,0,-53,-47],()=>setOption(1-v))
 for(let j of [-1,1]){box(gate,orange,0,1.39,1.23*j,.224,2.89,.235,.049);box(gate,steel,0,1.3,1.24*j,.27,.56,.29,.031)
 strut(gate,[0,.06,1.2*j],[0,-1.31,1.2*j],.09,chrome)}
 box(gate,deep,0,2.68,0,.89,.511,3.22,.077);card(gate,0,2.68,1.622,.771,.283,'分选')
 let car=group(gate,0,2.22,0)
 box(car,steel,0,0,0,.756,.44,.72,.056)
 let piston=cy(car,chrome,0,-.57,0,.114,.96),head=group(car,0,-1.127,0)
 cy(head,iron,0,0,0,.35,.25);hoop(head,orange,0,0,0,.351,.06)
 for(let i of [-1,1]){strut(head,[i*.283,0,0],[i*.46,-.31,0],.055,steel);strut(head,[i*.46,-.31,0],[i*.36,-.537,0],.044,chrome)}
 let cable=tube(gate,rubber,[[0,2.38,-.4],[.49,3.39,-1.22],[.62,2.4,-1.29],[0,1.564,-1.29]],.059)
 let plastic=tray(o,-.15,.296,1.337,2.27,1.24,'塑料 · 分出',orange)
 let receiver=tray(o,3.515,.296,1.26,2.798,1.38,v?'Cu · Zn · 两种氧化物':'Cu · Au · Zn · Sn',green)
 let sheet=group(line);box(sheet,navy,0,0,0,.689,.152,.745,.053)
 for(let i=0;i<4;i++)box(sheet,black,0,.085,-.23+i*.15,.556,.06,.063)
 let moving=group(line)
 for(let i=0;i<4;i++){let x=group(moving,-.39+(i%2)*.778,.055,floor(i/2)*.679-.33);pieces(x,blendM[(v?[0,1,4,5]:[0,1,2,3])[i]],0,0,0,.297,45,.315)}
 let origin=board(group(line,-3.93,1.77,0));origin.scale.setScalar(.55)
 act(t=>{
 let b=ease(t,.21,.4),u=ease(t,.39,.51),d=ease(t,.47,.68),r=ease(t,.62,.82),e=ease(t,.73,.97)
 car.position.z=2*d;head.position.y=-1.124-.292*b+.75*u-.32*r;piston.position.y=head.position.y/2;piston.scale.y=-head.position.y
 sheet.position.set(-1.98+2.02*ease(t,0,.247),1.81+.75*u-.32*r-1.573*ease(t,.702,.91),2*d)
 moving.position.set(-3.22+6.992*ease(t,.044,.743),1.738-1.26*ease(e,.76,1)+.211*sin(e*pi),1.795*e);moving.rotation.x=e*.44
 origin.visible=t<.198;origin.scale.setScalar(.55*(1-ease(t,.018,.198)))
 })
 mark(moving,'待回收原料','保留本题的金属及指定氧化物。',[0,.18,0,93,-74],start,true)
 mark(gate,'机械分拣','点按定位到取走塑料的时刻。',[0,2.56,.29,84,-43],()=>seek(.444))
 mark(sheet,'塑料外壳','回拖查看分拣去向。',null)
 mark(receiver,'目标物料','点此切换分配的题设。',[1,.48,0,28,-62],()=>setOption(1-v))
 mark(plastic,'非目标物料','塑料单独处理。',null)
 extra.close='看夹爪';extra.near=()=>[-.27,2.62,.69,.502,.48,.22]
}

const silica=0xb3e4f5,blueSalt=0x008bd9
function basin(o,x,y,z,r,h,blue=false){
 let body=vial(o,x,y,z,r,h,'plain'),fill=fluid(body,r*.937,h*.68,blue?blueSalt:silica,blue?.63:.313)
 let marks=curved(body,r*1.017,h*.556,h*.68,r*.72,(c,W,H)=>{c.fillStyle='#ffffff';c.strokeStyle='#243c4b'
 for(let j=0;j<17;j++){let a=H*(.94-.055*j),w=(j%4?.19:.48)*W;c.fillRect(14,a,w,10);c.strokeRect(14,a,w,10)}
 c.font='bold 152px Arial';c.fillText('LAB',W*.27,H*.09)},-.81)
 return {body,fill}
}
function fizz(parent,r,h){
 let a=seedMesh(parent,108,glassMat(.56),new T.SphereGeometry(1,9,7)),pts=range(108,()=>[rand()*6.28,r*sqrt(rand()),rand(),rand()])
 return (t,s=1)=>a.update(i=>{let [u,d,y,l]=pts[i],z=(t*(1.8+l)+y)%1,r=s*(.022+.045*l)*sin(pi*z)
 return [sin(u+.07*sin(z*23))*d,.25+h*z,cos(u)*d,r,r*1.16,r]})
}
function lid(g,y,w,c=deep){let a=baffle(g,c,0,y,0,w,.221);for(let i=0;i<10;i++)screw(g,sin(i*pi/5)*w*.885,y+.11,cos(i*pi/5)*w*.885,.048);return a}
function filterLab(){
 desk(0);let o=sceneRoot
 aim=[0,2.9,0];wide=11.66;span=8.28;az=-.156;alt=.396
 let left=pedestal(o,-3.38,.28,1.43,'酸浸液与残渣',true)
 let right=pedestal(o,1.28,.28,1.61,'滤液　·　溶液')
 let base=plate(o,3.686,-.72,1.47,2.86),rod1=cy(base,chrome,0,3.024,0,.068,5.51)
 cy(base,iron,0,.45,0,.195,.44)
 let rail=group(base,0,4.53,0)
 baffle(rail,deep,0,0,0,.22,.653);cy(rail,chrome,-1.223,0,0,.076,2.51,'x')
 cy(rail,steel,0,0,.257,.079,.511,'z');grip(rail,0,0,.55,.164,.231,deep).rotation.x=pi/2
 strut(rail,[-2.36,0,0],[-2.36,0,.25],.071,steel)
 let vessel=group(o,1.28,0,.28),cup=basin(vessel,0,.315,0,1.135,2.54,!!v)
 let support=hoop(vessel,steel,0,4.53,0,1.18,.071)
 let stem=lathe(vessel,glassMat(.45),0,0,0,[[.096,2.24],[.096,3.385],[1.598,4.98],[1.616,5.001],[1.58,5.01],[.064,3.41],[.064,2.25]])
 stem.renderOrder=8;hoop(vessel,glassMat(.74),0,5,0,1.596,.045)
 let filter=group(vessel)
 let paperMat=mtl(0xf0e7cd,.793);paperMat.side=T.DoubleSide
 lathe(filter,paperMat,0,0,0,[[0,0],[1.477,1.589],[1.425,1.589],[.013,.063]])
 for(let i=0;i<33;i++){let u=i*TAU/33;strut(filter,[0,.003,0],[1.476*sin(u),1.588,1.476*cos(u)],.013,milk)}
 let top=pieces(filter,bronze,0,.998,0,.797,119,.406)
 let goldSol=pieces(filter,aurum,.297,1.184,.177,.482,40,.206);goldSol.visible=!v
 let pending=lathe(filter,glassMat(.48,v?blueSalt:silica),0,0,0,[[0,0],[1.168,1.33],[0,1.33]])
 let flow=seedMesh(vessel,22,glassMat(.72,v?blueSalt:silica),new T.SphereGeometry(1,9,7))
 filter.position.y=3.451
 let infeed=basin(o,-3.38,.314,.28,1.07,2.37,!!v)
 let Cu=pieces(infeed.body,bronze,0,.153,0,.67,80),ore=pieces(infeed.body,v?graphite:zinc,.1,.26,.05,.54,45),air=fizz(infeed.body,.728,1.4)
 let Au=!v&&pieces(infeed.body,aurum,-.46,.194,.31,.34,46,.22)
 let gravel=pieces(infeed.body,v?zinc:grey,-.295,.22,.23,.426,31,.22)
 let neck=group(infeed.body);lid(neck,2.404,1.114)
 let path=[[-3.38,.53,.28],[-3.38,5.53,.28],[-3.32,5.91,.28],[-2.98,6,.28],[.56,6,.28],[1.19,5.914,.28],[1.28,5.31,.28]]
 let channel=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 mesh(o,new T.TubeGeometry(channel,122,.121,24),glassMat(.41)).renderOrder=8
 let beads=seedMesh(o,26,bronze,new T.IcosahedronGeometry(1,1))
 let pump=group(o,-3.38,4.17,.28)
 cy(pump,iron,0,0,0,.56,.47,'z');cy(pump,navy,0,0,.245,.495,.054,'z');ring(pump,chrome,0,0,.283,.494,.033)
 let rotor=group(pump,0,0,.311)
 for(let i=0;i<3;i++){let b=group(rotor);b.rotation.z=i*TAU/3;box(b,orange,.24,0,0,.383,.11,.06,.029)}
 cy(rotor,steel,0,0,0,.1,.126,'z')
 mark(pump,'转移泵','表示物料流向，实际工序已简化。',[0,.29,0,77,-29],()=>seek(.344))
 act(t=>{
 let a=ease(t,0,.226),shift=ease(t,.192,.455),drain=ease(t,.328,.89)
 air(t,sin(pi*a));ore.scale.setScalar(1-a);gravel.scale.setScalar(1-a)
 infeed.fill.m.color.set(silica).lerp(col(blueSalt),v?a:0)
 infeed.fill.a.scale.y=.03+.97*(1-shift)
 Cu.scale.setScalar(1-shift);if(Au)Au.scale.setScalar(1-shift)
 rotor.rotation.z=shift*19
 beads.update(i=>{let u=(t-.162-i*.006)*5.65,m=channel.getPoint(clamp(u)),r=u>0&&u<1?.087:0;return [...m.toArray(),r,r,r]})
 let amount=ease(t,.325,.53);top.scale.setScalar(amount);goldSol.scale.setScalar(amount)
 pending.visible=t>.316&&t<.91;pending.scale.setScalar(1.056*amount*(1-ease(t,.534,.91)))
 cup.fill.a.scale.y=.001+.998*drain;cup.fill.m.opacity=v?.78:.48;cup.fill.m.color.set(v?0x018ad0:0x83d3eb)
 flow.update(i=>{let u=(t*6+i*.548)%1,z=.045*ease(t,.344,.396)*(1-ease(t,.826,.91));return [0,2.228-u*(1.774-1.688*drain),-.013,z,z*1.635,z]})
 })
 mark(filter,'滤纸与固体','点此只保留滤渣，检查另一侧损失。',[.49,1.46,.39,-98,-36],()=>decision(1),true)
 mark(cup.body,'滤液','点此只保留滤液。',[.91,1.23,.36,83,24],()=>decision(2))
 mark(infeed.body,'酸浸槽','酸浸后才过滤。此处为虚拟案例。',null)
 mark(stem,'玻璃漏斗','拖动进度查看滤液通过。',null)
 extra.near=()=>[filter.getWorldPosition(V()).x,filter.getWorldPosition(V()).y+1.01,.28,.43,-.187,.626];extra.close='看滤渣'
}

function furnace(o,x,y,z){
 let g=group(o,x,y,z)
 cy(g,iron,0,.264,0,1.296,.53);cy(g,deep,0,.258,0,1.304,.311);hoop(g,brass,0,.474,0,1.288,.034)
 let heat=mat(0x351e16,.2,.56);for(let i=0;i<7;i++)hoop(g,heat,0,.571,0,.16+i*.153,.069)
 for(let j=0;j<4;j++){let a=group(g);a.rotation.y=j*1.57+.66
 box(a,steel,1.165,.958,0,.083,1.03,.096);box(a,iron,1,.904,0,.384,.093,.091)}
 let pot=lathe(g,k===5?iron:milk,0,.909,0,[[0,0],[.843,.003],[.905,.175],[1.121,.433],[1.141,.467],[1.119,.52],[1.054,.521],[.758,.073],[0,.066]])
 hoop(g,steel,0,1.437,0,1.114,.027);contact(g,0,.008,0,4.3,4)
 let lamp=put(g,new T.PointLight(0xff5f14,0,4),0,.74,0)
 return {g,pot,heat:f=>{heat.emissive.setRGB(2.6*f,.355*f,.021*f);lamp.intensity=2.1*f}}
}
function column(o,x,y,z,r,h){
 let a=group(o,x,y,z)
 cy(a,chrome,0,h/2,0,r,h);cy(a,iron,0,.13,0,r*2.4,.26)
 return a
}
function cupMix(o,x,y,z,r,h,material){
 let a=basin(o,x,y,z,r,h,true),body=a.body;let grains=pieces(body,material,0,.126,0,.69*r,138,.543)
 let stir=stirred(body,0,.234,0,h*1.144)
 stir.rotation.z=-.215
 return {...a,grains,stir}
}
function copperStage(){
 let o=sceneRoot;desk(3);aim=[0,1.911,0];wide=11.337;span=5.67;alt=.358;az=-.125
 plate(o,0,0,9.83,3.86,deep)
 let body=cupMix(o,.017,.286,0,1.367,3.72,v?zinc:graphite),{fill,grains,stir}=body
 let AuParts;let c=pieces(body.body,v?bronze:aurum,.06,.147,.076,.87,140,.441),arr=v?fizz(body.body,1.02,2.18):null
 let aMaterial=mat(0xde7547,.66,.42,{roughnessMap:rough}),bar,heat,source,target
 if(!v){
 let f=furnace(o,-3.238,.295,0);heat=f.heat
 source=pieces(f.g,aMaterial,0,1.065,0,.698,143,.472)
 AuParts=pieces(f.g,aurum,-.182,1.133,.259,.316,47,.211)
 mark(f.g,'氧化区','铜受热后表面变黑，金仍单独保留。',[0,1.52,.025,-36,-123],()=>seek(.32))
 target=tray(o,3.35,.286,0,2.45,2.35,'滤渣　·　Au',orange)
 bar=pieces(target,aurum,0,.086,0,.824,79,.7)
 mark(target,'金颗粒','点看不溶于稀硫酸的固体。',[.36,.54,.25,45,-98],()=>focusOn(3.35,.9,0,.447,-.23,.522))
 }else{
 let t=tray(o,-3.31,.286,0,2.43,2.41,'过量锌粉',deep)
 source=pieces(t,zinc,0,.092,0,.92,336,.817,true)
 let sp=group(o);bar=sp
 let handle=strut(sp,[-2.258,0,0],[-.191,0,0],.057,steel)
 ball(sp,chrome,0,0,0,.554,.122,.35)
 let powder=pieces(sp,zinc,0,.058,0,.32,60,.178,true)
 let s=seedMesh(sp,75,zinc,new T.IcosahedronGeometry(1,0))
 act(t=>{let z=ease(t,.024,.361),h=ease(t,.204,.42)
 sp.position.set(-2.1+1.858*z,3.411+.891*z+.317*sin(pi*z),0)
 powder.scale.setScalar(1-h)
 s.update(i=>{let f=(i*.728+t*6)%1,a=.036*sin(h*pi);return [i*.005,0-f*3.93,sin(i*5)*.12,a,a,a]})})
 mark(sp,'锌粉','锌能从硫酸铜溶液中置换出铜。',[0,0,0,-36,-54],()=>seek(.312))
 mark(t,'锌过量','剩余的锌还会混入滤渣。',null)
 target=tray(o,3.35,.286,0,2.45,2.35,'滤渣　·　Cu ＋ Zn',orange)
 bar=group(target);pieces(bar,bronze,-.071,.096,0,.805,118,.56);pieces(bar,zinc,.359,.176,.12,.496,82,.32)
 mark(target,'铜和余锌','点看两种金属混在一起的状态。',[.32,.52,0,49,-98],()=>focusOn(3.35,.9,0,.447,-.23,.522))
 }
 card(o,0,.629,1.524,2.41,.41,v?'Zn   →   Cu':'CuO   →   CuSO₄')
 mark(body.body,v?'置换槽':'酸浸槽',v?'蓝色逐渐变浅，红色铜析出。':'黑色氧化铜减少，溶液逐渐显蓝色。',[1.184,2.69,0,63,-64])
 let absent=lostRoute()
 act(t=>{
 let f=ease(t,.245,.77),late=ease(t,.726,.998),pre=ease(t,0,.275)
 if(!v){heat(sin(pi*ease(t,0,.384)));aMaterial.color.set(0xe88055).lerp(col(0x14171b),pre)
 source.scale.setScalar(1-ease(t,.264,.42));AuParts.scale.setScalar(1-ease(t,.264,.42))}
 bar.scale.setScalar(absent?0:late)
 fill.m.color.set(silica).lerp(col(blueSalt),absent?0:v?1-f:f);fill.m.opacity=.24+.54*(absent?0:v?1-f:f)
 grains.scale.setScalar(absent?0:(v?.622+(.315*(1-f)):1-f)*ease(t,.211,.375))
 c.scale.setScalar(absent?0:(v?f:ease(t,.234,.447))*(1-late))
 stir.rotation.z=-.231*cos(f*14);stir.rotation.x=.191*sin(f*14)
 if(arr)arr(t,absent?0:sin(f*pi))
 if(absent)source.visible=false
 })
 extra.near=()=>p>.81?[3.35,.92,0,.42,-.176,.672]:p<.22?[-3.23,1.666,0,.484,.14,.59]:[0,1.24,0,.445,-.36,.41];extra.close='物料特写'
}
function lostRoute(){return !!(v?loss[1]===1:loss[0]===2)}
function refine(){
 factory();let o=sceneRoot;let fault=lostRoute()
 aim=[0,2.009,0];wide=12.18;span=6.13;alt=.351;az=.207
 let t1=tray(o,.25,.276,.346,2.785,2.434,v?'铜与余锌':'铜 · 铁混合物',orange)
 let t2=tray(o,3.627,.276,.346,2.66,2.434,v?'除锌后的铜':'磁选出的铁')
 let body=cupMix(o,-3.396,.29,0,1.169,3.43,v?bronze:grey),{grains,stir,fill}=body
 let Cu=pieces(body.body,v?zinc:bronze,.087,.192,.032,.655,145,.436),air=fizz(body.body,.853,1.94)
 let copper1=pieces(t1,bronze,0,.088,0,.963,113,.572),metal1=pieces(t1,v?zinc:grey,0,.251,0,.844,87,.382)
 let m=group(o),mag=group(m),iron2=pieces(mag,grey,0,-.19,0,.644,79,.227),final=pieces(t2,v?bronze:grey,0,.1,0,.893,125,.56)
 for(let x of [-1.574,4.826]){
 let g=column(m,x,.278,-1.354,.121,4.07);baffle(g,orange,0,2.458,0,.169,1.082);box(g,deep,0,3.968,.865,.286,.404,2.069,.045)}
 box(m,steel,1.626,4.285,.329,6.952,.409,.447,.039)
 box(m,navy,1.626,4.291,.569,6.918,.219,.045,.019)
 let slider=group(m)
 box(slider,orange,0,4.261,.33,1.21,.76,.84,.072)
 for(let x of [-.386,.386])screw(slider,x,4.277,.771,.094,'z')
 let shaft=cy(slider,chrome,0,3,.33,.086,1)
 cy(mag,iron,0,.34,0,.559,.691)
 for(let i=0;i<12;i++)hoop(mag,coil,0,.166+i*.053,0,.571,.032)
 for(let y of [.113,.85])cy(mag,orange,0,y,0,.786,.159)
 cy(mag,steel,0,0,0,.78,.111)
 card(mag,0,.494,.617,1.031,.32,'磁选')
 let bypass=group(o)
 if(v){
 m.visible=false
 let tube0=group(bypass,1.526,0,-.824)
 cy(tube0,iron,0,1.469,0,.114,2.77);box(tube0,green,0,1.832,.113,1.37,1.028,.23,.056)
 card(tube0,0,1.974,.236,1.22,.37,'Cu + Zn')
 card(tube0,0,1.592,.236,1.22,.29,'除去余锌')
 for(let i=0;i<3;i++)box(tube0,brass,0,2.63+i*.135,0,.43,.087,.206)
 }
 mark(body.body,v?'除锌槽':'置换槽',v?'余锌溶解，铜留下。':'铁逐渐消耗，铜析出，溶液颜色变化。',[-.451,2.21,.81,-79,-96])
 mark(t1,v?'混合滤渣':'待分金属','点按查看分离时刻。',[.599,.39,.72,37,64],()=>seek(.624),true)
 if(!v)mark(mag,'电磁铁','磁铁吸引铁，铜留在下方。',[.528,.499,.32,69,-56],()=>seek(.735))
 mark(t2,v?'回收铜':'回收铁','点按查看分离终点。',null,()=>seek(1))
 act(t=>{
 let f=ease(t,.012,.46),release=ease(t,.321,.559),u=ease(t,.529,.69),s=ease(t,.674,.94),down=ease(t,.873,1),z=.25+3.377*s
 slider.position.x=z;mag.position.set(z,2.582-1.479*ease(t,.355,.536)+1.357*u-.761*down,.33)
 shaft.position.y=(mag.position.y+4.46)*.5;shaft.scale.y=3.22-mag.position.y
 fill.m.color.set(v?silica:blueSalt).lerp(col(v?silica:0xa4c5a1),f)
 fill.m.opacity=v?.249:.583-.213*f
 stir.rotation.z=.222*cos(t*12);air(t,fault?0:sin(f*pi)*.824)
 grains.scale.setScalar(v?ease(t,0,.186)*(1-ease(t,.59,.93)):(1-.39*f)*(1-release))
 Cu.scale.setScalar(v?(1-f)*ease(t,.011,.206):f*(1-release))
 copper1.scale.setScalar(v?1-ease(t,0,.21):release)
 metal1.scale.setScalar(v?1-ease(t,0,.21):release*(1-ease(t,.499,.587)))
 iron2.scale.setScalar(ease(t,.503,.561)*(1-ease(t,.891,.972)))
 final.scale.setScalar(v?ease(t,.618,.966):ease(t,.9,.982))
 if(fault){for(let e of [grains,Cu,copper1,metal1,iron2,final,fill.a])e.visible=false}
 })
 extra.near=()=>p>.937?[3.627,.843,.346,.426,.24,.641]:v?[-3.396,1.214,0,.392,.15,.51]:[mag.position.x,mag.position.y,.38,.447,.34,.236];extra.close=v?'物料特写':'看磁选'
}

function output(){
 factory();let o=sceneRoot;wide=12.159;span=5.844;aim=[0,1.834,0];alt=.394;az=-.242
 let noSolid=loss[v]===2,noLiquid=loss[v]===1
 function spool(x,z,s,i){
 let base=pedestal(o,x,z,1.275,s,!!i);base.position.y=.285
 let coilSet=group(base,0,.561,0);cy(coilSet,graphite,0,.916,0,.54,1.944)
 for(let h of [.087,1.811]){
 cy(coilSet,iron,0,h,0,1.048,.128);hoop(coilSet,chrome,0,h,0,1.033,.044)
 for(let u=0;u<8;u++)cy(coilSet,rubber,.73*sin(u*pi/4),h+.066,.73*cos(u*pi/4),.129,.012)
 }
 cy(coilSet,brass,0,1.907,0,.281,.091);cy(coilSet,black,0,1.955,0,.214,.011)
 let wind=group(coilSet)
 for(let j=0;j<22;j++)hoop(wind,j%3?cu:bronze,0,.193+j*.072,0,.905,.043)
 let wire=tube(wind,bronze,[[0,.251,.897],[.782,.326,.66],[1.036,.425,.244],[1.136,.256,-.036]],.044)
 let lost=i?noLiquid:noSolid
 act(t=>{wind.visible=!lost;wind.scale.y=.012+.987*ease(t,i?.317:.028,i?.821:.496)})
 mark(coilSet,v?(i?'置换铜':'原铜'):'回收铜',lost?'本路已误弃。点按返回分流。':'铜材卷绕为产品示意。',[.483,1.363,.53,52,-68],()=>lost?enter(2,v,.926):focusOn(x,1.737,z,.491,-.57,.559),true)
 return base
 }
 if(!v){
 spool(-3.529,0,'回收铜材',0)
 let ingots=tray(o,-.261,.293,0,2.971,2.345,'Au  ·  回收金',orange)
 for(let i=0;i<3;i++){let a=group(ingots,(i-1)*.826,.173,0)
 box(a,aurum,0,.337,0,.779,.574,1.862,.089);box(a,gold,0,.632,0,.697,.064,1.586,.03);top(a,'Au',0,.669,0,.538,.415,'#62300a')
 act(t=>{a.visible=!noSolid&&t>.19+.073*i;a.scale.y=ease(t,.19+.073*i,.6+.087*i)})}
 mark(ingots,'回收金','金在第二次酸浸后作为滤渣分离。',[0,.698,0,41,-83],()=>focusOn(-.261,.925,0,.371,-.13,.863))
 let a=pedestal(o,3.243,0,1.283,'铜材应用');a.position.y=.285
 let cable=group(a,0,.398,0)
 for(let i=0;i<3;i++){let z=i*.399-.397,X=.51*(i-1),h=1.97+.476*sin(i*2);cy(cable,[navy,green,wine][i],X,h/2,z,.206,h)
 for(let l=0;l<7;l++)cy(cable,bronze,X+(l?.118*sin(l*pi/3):0),h+.368,z+(l?.118*cos(l*pi/3):0),.052,.757)}
 act(t=>{cable.visible=!noSolid;cable.scale.y=.001+ease(t,.577,.997)})
 mark(cable,'铜导线','回收铜经进一步加工可制成导线。',[0,2.57,0,60,-48],()=>focusOn(3.24,2.777,0,.372,.357,.319))
 }else{
 spool(-3.689,0,'①  原铜',0);spool(-.897,0,'②  置换铜',1)
 let beak=basin(o,1.489,.303,-.259,.857,2.484),sed=pieces(beak.body,whiteZ,0,.142,0,.651,270,.996,true)
 let precip=seedMesh(beak.body,101,whiteZ,new T.DodecahedronGeometry(1))
 let f=furnace(o,3.946,.31,.215);f.g.scale.setScalar(.844)
 let powder=pieces(f.g,whiteZ,0,1.032,0,.838,252,.79,true)
 card(o,1.477,.609,.749,1.667,.378,'Zn(OH)₂')
 card(o,3.937,.717,1.348,1.494,.361,'ZnO')
 act(t=>{let u=ease(t,.032,.377),q=ease(t,.42,.655),b=ease(t,.553,.962)
 beak.fill.a.visible=!noLiquid;sed.visible=!noLiquid;powder.visible=!noLiquid
 sed.scale.setScalar(u*(1-q));precip.update(i=>{let r=noLiquid?0:.068*sin(u*pi)
 return [.593*cos(7*i),.244+1.421*(1-u)*((i*.273)%1),.561*sin(i*5),r,r,r]})
 f.heat(noLiquid?0:sin(b*pi))
 powder.scale.setScalar(ease(t,.49,.69)*(1-.147*b));powder.material=whiteZ})
 mark(beak.body,'氢氧化锌','白色沉淀还需要过滤和洗涤。',[-.373,1.928,.31,13,-53],()=>seek(.346))
 mark(f.g,'制取氧化锌','点按观察加热后的固体。',[0,1.631,0,24,-86],()=>{seek(1);focusOn(3.94,1.8,.21,.432,.266,.669)})
 }
 extra.close=v?'看锌产物':'看金属';extra.near=()=>v?[2.774,1.442,0,.548,.14,.4]:[-.27,.93,0,.42,-.326,.799]
}
function decision(n){
 halt();loss[v]=n;let old=v;enter(2,old,.99)
}
function overview(){
 let a=modal('回收路线 · '+(v?'B':'A'),v?'<p>原料含 Zn、Cu、ZnO、CuO。首轮过滤，保留两侧。</p><p>滤渣　→　直接回收 Cu</p><p>滤液　→　以锌置换铜，过滤。铜和余锌经除锌后得到另一份铜。硫酸锌溶液另作处理，得到氢氧化锌沉淀，过滤、洗涤、焙烧得到 ZnO。</p>':'<p>原料含塑料、Sn、Zn、Au、Cu。分拣后，稀硫酸使锡、锌进入溶液。</p><p>首轮滤渣　→　铜、金　→　氧化铜、金　→　分离出金</p><p>含铜滤液　→　铁置换　→　铜、铁　→　磁选得到铜</p>')
 const chart=el('div','');chart.className='chart';a.querySelector('h2').after(chart)
 chart.innerHTML='<div style="padding:.59em .9em;background:#103347;color:white;border-radius:.5em;font-weight:bold">首次过滤　/　'+keepText()+'</div>'
 const rows=v?[
 ['滤渣','Cu','原铜',5,2],['滤液','Cu²⁺  →  Cu','置换铜',3,1],['滤液','Zn²⁺  →  Zn(OH)₂','ZnO',5,1]
 ]:[['滤渣','Cu  →  CuO  →  Cu²⁺','回收铜',4,2],['滤渣','Au  →  再次过滤','回收金',3,2],['滤液','含锡、锌等','另行处理',2,1]]
 for(let [left,mid,right,stage,flag] of rows){
 let lost=loss[v]===flag
 let link=el('button','',chart);link.dataset.stage=stage
 link.style.cssText='width:100%;display:grid;grid-template-columns:15% 1fr 23%;align-items:center;text-align:center;color:'+(lost?'#962c16;background:#ffede2':'#0d6259;background:#e4f4ef')+';margin-top:.45em;cursor:pointer'
 link.innerHTML='<span>'+left+'</span><span style="border-inline:1px solid #54878666">'+mid+'</span><b>'+(lost?'已舍弃':right)+'</b>'
 link.onclick=()=>{close();enter(lost?2:stage,v,lost?.988:stage===3?.904:.888)}
 }
 el('small','点选路线回看相应工段。已舍弃的路线会返回首次过滤。',chart)
 el('p','本课为题设模拟，不提供实际废板处理方案。请勿自行拆解、焚烧或酸浸废电子产品。',a)
 btn(a,'回到首次过滤',()=>{close();enter(2,v,.94)})
}
const keepText=()=>loss[v]===1?'只留滤渣':loss[v]===2?'只留滤液':'两侧保留'
function model(){
 let d=current(),lost=lostRoute();let empty=lost&&k>2&&(k<5||!v);id('scope').classList.toggle('emptyFeed',empty);if(!id('boardSkin')){let skin=el('style','',document.head);skin.id='boardSkin';skin.textContent='#stage:not(.marine) .brand{color:#102838;text-shadow:0 1px 3px white,0 1px 14px white}#stage:not(.marine) header{background:linear-gradient(125deg,#fffef2ea,transparent 43%);inset:0 0 auto;padding:1.8vh var(--pad);height:15vh}#scope.emptyFeed #pick{display:none}#scope.emptyFeed:after{content:"该支路已无回收物料";font-size:1.09em;position:absolute;top:45%;left:0;width:100%;text-align:center;color:#ffd397;pointer-events:none}'}
 let story=[
 ['电池、显示屏和主板分层。只考察题设列出的物料。','模型按题设选取含氧化物的板材。电池不进入分选线。'],
 ['塑料被移出，金属部分送入下一工段。','原料中有金属铜，也有氧化铜。两者在下一步的去向不同。'],
 ['Zn、Sn 进入溶液。铜、金留在滤纸上。','金属铜留在滤渣。CuO 转化为 Cu²⁺，随液体通过滤纸。'],
 ['铜先转化为黑色 CuO，酸浸后铜进入滤液，金留在滤渣。','锌将 Cu²⁺ 置换成铜。滤渣含铜和余锌，滤液中有 ZnSO₄。'],
 ['过量铁置换出铜，过量铁也消耗余酸。磁选时铁被提起，铜留在盘中。','除去多余的锌后，铜留下。磁选不能代替除锌。'],
 ['铜卷、金锭和导线表示加工去向。呈现形式不代表纯度或质量。','两路铜分别收集。含锌溶液先得到白色沉淀，再经分离、洗涤和焙烧。']][k][v]
 let eq=[['题设 A　塑料、Zn、Sn、Cu、Au','题设 B　Zn、Cu、ZnO、CuO'],['按材料分选，属于物理变化。','先分选，再利用各组分化学性质的差异。'],['Zn + H₂SO₄ = ZnSO₄ + H₂↑<br>Sn + H₂SO₄ = SnSO₄ + H₂↑','Zn + H₂SO₄ = ZnSO₄ + H₂↑<br>ZnO + H₂SO₄ = ZnSO₄ + H₂O<br>CuO + H₂SO₄ = CuSO₄ + H₂O'],['2Cu + O₂ ─加热→ 2CuO<br>CuO + H₂SO₄ = CuSO₄ + H₂O<br>过量酸浸后的滤液含 CuSO₄、H₂SO₄。','Zn + CuSO₄ = ZnSO₄ + Cu<br>Zn + H₂SO₄ = ZnSO₄ + H₂↑'],['Fe + CuSO₄ = FeSO₄ + Cu<br>Fe + H₂SO₄ = FeSO₄ + H₂↑<br>过滤后的溶液 c 含 FeSO₄。','Zn + H₂SO₄ = ZnSO₄ + H₂↑'],['回收铜可先氧化再由氧化铜制取硫酸铜。题中另一条浓硫酸路线会产生二氧化硫，仅讨论环境影响。','ZnSO₄ + 2NaOH = Zn(OH)₂↓ + Na₂SO₄<br>Zn(OH)₂ ─加热→ ZnO + H₂O<br>按题图加入适量碱，过滤后母液含硫酸钠。']][k][v]
 let q=[
 ['两种原料的组成完全相同吗？','不同','相同','实际材料和两道例题的选材都有差异。'],
 ['塑料被夹出时发生化学反应吗？','没有','发生了','物料按组成分选。'],
 v?['只留下滤渣，能回收全部铜吗？','不能','能','原 CuO 中的铜进入滤液。']:['首轮过滤，铜和金在哪里？','滤渣','滤液','铜和金都没有被稀硫酸溶解。'],
 v?['置换后得到的滤渣一定是纯铜吗？','不一定','一定','题设加入过量锌。']:['黑色固体接触稀硫酸后，哪种元素进入滤液？','铜','金','氧化铜转化为硫酸铜。'],
 v?['用磁铁就能吸走余锌吗？','不能','能','磁铁不直接吸走本题中的锌。']:['哪种金属被磁铁吸引？','铁','铜','利用铁能被磁铁吸引的性质实现分离。'],
 v?['白色沉淀就是最终的 ZnO 吗？','还不是','是','氢氧化锌要经分离、洗涤和加热。']:['金来自第一次过滤的哪一侧？','滤渣','滤液','首次过滤的固体中包含金和铜。']][k]
 extra={duration:7.5,quiz:q,more:eq+'<br>跨学科实践活动 7 配套课件第 18–22 张。仅作虚拟推演，工序按阶段展示，颗粒、颜色、流量和时间为示意。省略部分溶剂和旁观离子。请勿自行处理废电路板。'}
 ;[phone,sorter,filterLab,copperStage,refine,output][k]()
 if(k===2){
 for(let [i,s] of ['留两侧','只留滤渣','只留滤液'].entries()){let b=routeButton(s,()=>decision(i),loss[v]===i);b.id='retain'+i}
 routeButton('查结果',()=>enter(5,v,1)).id='result'
 }else if(k>2){routeButton('返回分流',()=>enter(2,v,.976)).id='revisit'
 if(loss[v])routeButton('恢复原料',()=>{loss[v]=0;enter(k,v,p)}).id='recover'
 else if(k===5)routeButton('回看转化',()=>enter(3,v,.546))
 }else{routeButton(k?'进入首次过滤':'送去分选',()=>enter(k+1,v));routeButton('查物料路线',overview)}
 let lossNote=loss[v]===2?(v?'误弃滤渣，损失金属原铜。':'误弃滤渣，铜和金都无法回收。'):v?'误弃滤液，损失置换铜和本题的锌产品。':'滤液仍含锡、锌等物质，应另行处理。'
 extra.rows=t=>{
 if(k<=1)return [['来料',v?'Cu、Zn、CuO、ZnO':'塑料、Sn、Zn、Au、Cu'],['跟踪铜源',v?'金属铜与氧化铜':'金属铜']]
 if(k===2&&t<.32)return [['正在酸浸',v?'铜单质保留':'铜、金均保留'],['待过滤','固液混合物'],['保留方案',keepText()]];if(k===2)return [['滤渣',v?'Cu':'Cu ＋ Au'],['滤液含',v?'Cu²⁺、Zn²⁺、余酸':'Zn²⁺、Sn²⁺、余酸'],['保留方案',keepText()]]
 if(k===5)return v?[['原铜',loss[v]===2?'已误弃':'保留'],['置换铜',lost?'已误弃':'保留'],['ZnO',lost?'无含锌滤液':'由氢氧化锌制取']]:[['铜 Cu',lost?'已误弃':'置换与磁选'],['金 Au',lost?'已误弃':'第二次滤渣']]
 return [['首道过滤',keepText()],['本路铜',lost?'无原料':k===3?(v?t<.46?'Cu²⁺':'Cu':t<.227?'Cu':t<.514?'CuO':'Cu²⁺'):!v&&t<.28?'Cu²⁺':'Cu']]
 }
 extra.note=t=>{if(k===2&&loss[v]||k===5&&loss[v]||k>2&&lost)return lossNote
 if(k===3&&!v)return t<.28?'铜受热后变为黑色氧化铜，金保持原状。':t<.72?'氧化铜逐渐溶解，铜离子使溶液呈蓝色。':'再次过滤，金留在滤渣。铜已进入蓝色滤液。'
 if(k===3&&v)return t<.307?'含铜滤液呈蓝色。本题设定锌粉过量。':story
 if(k===5&&v)return t<.418?'题设中，含锌溶液与适量氢氧化钠反应，产生白色沉淀。':story
 return story}
 if(lost&&(k===3||k===4)){for(let a of pins)a.b.remove();pins=[];hits=[];let objects=sceneRoot.children.slice(k===3?1:0);act(()=>objects.forEach(x=>x.visible=false))
 let sign=group(sceneRoot,0,1.97,0);extra.near=()=>[0,1.97,0,.77,0,.12];extra.close='看去向';box(sign,deep,0,0,0,6.3,2.29,.24,.117)
 card(sign,0,.37,.13,5.87,.805,'物料已误弃','#153d4b','#ffce88')
 card(sign,0,-.501,.13,5.98,.583,'点击返回首次过滤','#153d4b','#fff9e8')
 mark(sign,'缺少原料','点此重选保留的一侧。',[0,-1.01,.2,0,36],()=>enter(2,v,.96))}
}
