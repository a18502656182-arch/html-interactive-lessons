const works=new T.TextureLoader().load('data:image/webp;base64,'+id('works').textContent,()=>dirty=true);works.colorSpace=T.SRGBColorSpace
const red=paint(0xbd3826),teal=paint(0x00756d),blue=paint(0x265582),orange=paint(0xe38a1e),al=metal(0xe4e8f4,.46,.74),rust=mat(0x9e3711,.11,.83,{bumpMap:rough,bumpScale:.08}),coal=mat(0x211f23,.2,.63,{bumpMap:rough,bumpScale:.09}),brick=paint(0xa85435)
for(let x of [red,teal,blue,orange,al,rust,coal,brick,oak,cordB,cordR,graphite,yellow,wine])keep.add(x)
const palette={Cu:cu,Ag:chrome,Zn:iron,Al:al,Fe:steel,Mg:al,Au:gold,Sn:steel},cn={Cu:'铜',Ag:'银',Zn:'锌',Al:'铝',Fe:'铁',Mg:'镁',Au:'金',Sn:'锡'}
function setScene(style,w,h,y,a=-.23,b=.32,x=0,z=0){
 let o=sceneRoot;wide=w;span=h;aim=[x,y,z];az=a;alt=b
 desk(style===4?3:style)
 if(style===4){scene.background=works;extra.dark=true;box(o,mat(0x20282f,.08,.78,{bumpMap:rough,bumpScale:.004}),0,-.153,5,42,.32,26,.05)}
 let d=current();extra.quiz=[d.test,d.yes,d.no,d.why];extra.duration=d.duration||5.9;extra.more=d.help
 extra.rows=t=>[['条件',opt()],['进度',round(t*100)+'%']]
 return o
}
function focus(title,xyz,zz=.51,a=-.18,b=.29){extra.close=title;extra.near=()=>[...xyz,zz,a,b]}
function select(o,name,hint,fn=()=>setOption((v+1)%current().opts.length),slide=true){return hotspot(o,name,hint,fn,slide)}
function tag(o,n,y=0,x=0,z=0,dx=60,dy=-54,fn=start){pin(o,n,x,y,z,dx,dy,fn,true)}
function runPart(o,n,y=0,x=0,z=0,dx=60,dy=-54){select(o,n,'点按播放或暂停，拖动回看过程。',start);tag(o,n,y,x,z,dx,dy)}
function panel(o,x,y,z,s,m=navy,w=1.72){box(o,m,x,y,z,w,.39,.12,.045);card(o,x,y,z+.062,w*.94,.307,s,m===teal?'#066c64':'#183744','#fff6de',.72)}
function pipe(o,m,pts,r=.09){let g=group(o);for(let i=1;i<pts.length;i++){rod(g,m,pts[i-1],pts[i],r);ball(g,m,...pts[i],r)}return g}
function disk(o,x,y,z,r,m=steel){let a=group(o,x,y,z);cy(a,m,0,0,0,r,.099,'z');ring(a,chrome,0,0,.05,r*.91,.022);for(let j=0;j<6;j++)screw(a,.73*r*cos(j*pi/3),.73*r*sin(j*pi/3),.045,.034,'z');return a}
function glow(c,power=1){return mat(c,.19,.25,{emissive:c,emissiveIntensity:power})}
function flow(o,pts,m,n=20,r=.056,speed=2){
 let path=new T.CatmullRomCurve3(pts.map(x=>V(...x))),b=seedMesh(o,n,m,ballG)
 act(t=>b.update(i=>[...path.getPoint((t*speed+i/n)%1).toArray(),r*(.83+.17*sin(25*t+i))]));return b.b
}
function rail(o,x,y,z,len,num=8){
 for(let a of [.29,.58])cy(o,orange,x,y+a,z,.035,len,'x')
 for(let i=0;i<=num;i++)cy(o,orange,x-len/2+i*len/num,y+.3,z,.031,.61)
}
function belt(o,x,y,z,len,w,m=green){
 let a=group(o,x,y,z)
 for(let s of [-1,1]){box(a,m,0,-.15,s*w/2,len,.32,.12,.032)
 for(let f of [-1,1]){box(a,iron,f*(len/2-.37),-y/2,s*w*.42,.14,y,.15);nut(a,f*(len/2-.37),-.16,s*(w/2+.06),.09,brass,'z')}}
 for(let i=0;i<len/.34;i++){let b=cy(a,steel,-len/2+.15+i*.34,-.145,0,.14,w,'z');act(t=>b.rotation.y=-t*13)}
 box(a,rubber,0,-.01,0,len,.035,w*.9)
 let n=round(len/.6);for(let i=0;i<n;i++){let l=box(a,iron,0,.012,0,.03,.009,w*.88);act(t=>l.position.x=((t+i/n)%1-.5)*len)}
 return a
}
function chart(o,x,y,z,w,h,names,points,unit,colors=['#ffb547','#5ce5d2','#df9bfa']){
 let a=group(o,x,y,z);box(a,navy,0,0,0,w+.23,h+.27,.18,.085)
 let C=cvs(800,500),c=C.getContext('2d'),screen=decal(a,C,0,0,.094,w,h)
 act(t=>{c.fillStyle='#102836';c.fillRect(0,0,800,500);c.strokeStyle='#41606c';c.lineWidth=2
 for(let i=0;i<=5;i++){c.beginPath();c.moveTo(44,90+68*i);c.lineTo(775,90+i*68);c.stroke()}
 c.font='bold 34px Microsoft YaHei';c.fillStyle='white';c.fillText(unit,32,54,350);c.fillText('时间 →',637,479)
 names.forEach((name,i)=>{c.fillStyle=c.strokeStyle=colors[i];c.fillText(name,414+124*i,55,116);c.lineWidth=8;c.beginPath();for(let j=0;j<=100;j++){let f=j/100*t;c.lineTo(44+731*f,430-340*clamp(points(f,i)))}c.stroke();c.beginPath();c.arc(44+731*t,430-340*clamp(points(t,i)),9,0,TAU);c.fill()})
 screen.material.map.needsUpdate=true});return a
}
function lattice(A,B,mode='硬度'){
 extra.micro=t=>{
 let particles=[],heat=mode==='传热',wire=mode==='导电',u=ease(t,.12,.85)
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){let a=B&&i===2+j%2&&j!==2?B:A,x=(i-3)*1.08,jig=heat?.19*ease(t,i*.075,i*.075+.42):.025
 particles.push([a,x+sin(i+56*t+j)*jig+(mode==='硬度'&&j===0?(B?.19:.94)*u:0),(1-j)*1.04+jig*cos(66*t+i*4+j),.35*sin(j*3+i),a===B?1.28:1])}
 if(wire)for(let i=0;i<10;i++)particles.push(['E',((i*.438+1.6*t)%1-.5)*8.5,(i%2-.5)+sin(t*29+i)*.19,.58,.9])
 return {particles,keys:[A,...(B?[B]:[]),...(wire?['E']:[])],title:mode,text:wire?'黄色小球代表自由电子，整体发生定向移动。':heat?'振动增强的区域向另一端扩展，金属中电子也参与传热。':mode==='硬度'?B?'不同大小的原子使层间滑移更困难。':'纯金属局部滑移示意。':'原子排列示意，非真实比例。'}
 }
}
function exchange(A,B,progress){
 extra.micro=t=>{
 let u=progress(t),acid=B==='H',many=A==='Al'?3:2,ion=B==='Ag'||acid?1:2,na=ion===many?1:ion,nb=ion===many?1:many
 if(acid&&A==='Al'){na=2;nb=6}
 let particles=[],r=ease(u,.04,.63),s=ease(u,.48,.99),go=u>=.55
 for(let i=0;i<na;i++)particles.push([A+(go?'I':''),-2.8+4.9*s,(i-(na-1)*.5)*1.4,.5*sin(i+t),1.33,s*.42])
 for(let i=0;i<nb;i++){
 let j=floor(i/2),xx=acid?((j-(nb/2-1)/2)*1.97+(i%2-.5)*(.61+.66*(1-r))):2.25-4.65*r
 particles.push([acid?(go?'H':'HI'):B+(go?'':'I'),xx,acid?(1.14-r*1.9+s*2.06):(i-(nb-1)/2)*1.14,.45*cos(j+t),acid?.69:1.14,.26*(1-r)])
 }
 if(acid&&go)particles.splice(na,nb,...range(nb/2,j=>['H2',(j-(nb/2-1)/2)*1.97,1.14-r*1.9+s*2.06,.45*cos(j+t),.96]))
 return {title:acid?'氢的去向':'置换',wet:true,text:go?(acid?'氢离子转化为氢分子。':'金属析出，另一种金属进入溶液。'):u?'观察参与反应的粒子。':'仅示意接触粒子，省略旁观离子。',keys:[A,A+'I',B+'I',acid?'H2':B],particles}
 }
}
function reduction(f){
 extra.micro=t=>{let u=ease(f(t),.15,.84),particles=[['Fe',-1,-1.1,0,1.25],['Fe',1,-1.1,0,1.25]]
 for(let i=0;i<3;i++){let x=(i-1)*2.53;particles.push([u>.58?'G':'CO',x,1.6-.82*sin(pi*u),.1,.94]);if(u<=.58)particles.push(['O',x*.78,-.48+1.2*u,.29,.92])}
 return {title:'氧的转移',text:'氧化铁中的氧转入 CO₂。局部原子数按方程式排列。',keys:['CO','G','Fe','O'],particles}}
}

function cooker(o,x,y,z,r,m,handle=1){
 let a=group(o,x,y,z);lathe(a,m,0,0,0,[[0,0],[r*.86,0],[r,.2],[r,1.63],[r-.085,1.63],[r-.085,.24],[0,.15]])
 for(let Y of [.15,1.63])hoop(a,chrome,0,Y,0,r,.045)
 for(let d of [-1,1]){box(a,steel,d*r,1.16,0,.28,.38,.7,.04)
 for(let z of [-.225,.225])screw(a,d*r,1.15,z,.061,'z')
 tube(a,handle?rubber:m,[[d*r,1.26,.29],[d*(r+.76),1.35,.49],[d*(r+.76),1.35,-.49],[d*r,1.26,-.29]],.12)}
 return a
}
function circuit(o,test=false){
 let material=test?['Fe','Cu','Al','Zn',''][v]:['Cu','Fe','Al',''][v],on=!!material,a=group(o)
 plate(a,0,0,8.33,4.52,oak)
 let socket=group(a,2.37,.28,-.36);cy(socket,ivory,0,.21,0,1,.38);cy(socket,brass,0,.67,0,.52,.73)
 for(let i=0;i<6;i++)hoop(socket,steel,0,.44+i*.1,0,.525,.036)
 lathe(socket,glassMat(.1),0,0,0,[[.46,.95],[.46,1.24],[.61,1.49],[.92,1.85],[1,2.19],[.9,2.63],[.65,2.93],[.34,3.12],[0,3.17]])
 let m=glow(0xff9900),pt=put(socket,new T.PointLight(0xff9a38,0,3.8),0,2.14,0)
 for(let d of [-1,1])rod(socket,iron,[d*.19,.91,0],[d*.46,2.17,0],.029)
 tube(socket,m,range(101,i=>[i*.0092-.46,2.17+.07*sin(i*.83),.07*cos(i*.83)]),.026,160)
 let cell=group(a,-2.16,1.02,-.65);cell.rotation.z=-pi/2
 box(a,black,-2.16,.386,-.11,3.34,.22,1.31,.071);for(let i of [1]){let u=group(cell,0,0,.54*i);cy(u,navy,0,0,0,.51,2.77);for(let d of [-1,1])cy(u,d>0?brass:steel,0,d*1.38,0,.524,.17);cy(u,chrome,0,1.53,0,.21,.14)}
 label(a,'−     1.5 V     +',-2.21,1.54,-.12,2.25,.33,'white',true)
 for(let d of [-1,1]){let x=d*1.47;cy(a,brass,x,.56,1.305,.235,.57);grip(a,x,.76,1.305,.3,.26,iron);cy(a,cu,x,.958,1.305,.126,.14)}
 tube(a,cordR,[[-.62,1,-.1],[.07,.47,.31],[3.19,.52,1.02],[3.29,.52,-.19]],.061)
 tube(a,cordB,[[-3.69,1,-.1],[-3.89,.68,1],[-2.68,.47,1.43],[-1.46,.52,1.305]],.069)
 tube(a,cordR,[[1.58,.52,-.29],[.98,.43,.45],[1.47,.56,1.305]],.063)
 let bar=box(a,material?palette[material]:glassMat(.4),0,1.15,1.305,3.84,.22,.54,.05)
 let live=t=>t>.29&&on;act(t=>{bar.position.y=1.135+1.14*(1-ease(t,0,.3));m.emissiveIntensity=live(t)?6:0;m.color.set(live(t)?0xffcf36:0x302518);pt.intensity=live(t)?6:0})
 runPart(bar,'接入样品',.1);select(socket,'灯泡','点击更换样品。')
 focus('看触点',[0,1.31,1.19],.52,-.07,.32);extra.rows=t=>[['电极',t>.29?'两端接触':'未接触'],['灯丝',live(t)?'发光':'未亮']]
 if(on){lattice(material,null,'导电');let f=extra.micro;extra.micro=t=>f(max(0,t-.3))}
}
function polish(o,names){
 let keys=names,chosen=keys[v]
 for(let i=0;i<keys.length;i++){
 let s=keys[i],x=(i-(keys.length-1)/2)*1.79,g=group(o,x,.28,0)
 box(g,oak,0,.04,0,1.62,.48,3.61,.08);panel(g,0,.029,1.8,cn[s],i===v?teal:navy,1.41)
 let b=box(g,palette[s],0,.35,0,1.31,.16,3.36,.04)
 let dull=box(g,mat(s==='Cu'?0x6d422c:0x646566,.21,.88,{bumpMap:rough,bumpScale:.035}),0,.44,0,1.3,.028,3.29)
 act(t=>{let f=i===v?ease(t,0,.83):0;dull.scale.z=3.28*(1-f);dull.position.z=-1.64*f;dull.visible=f<.999})
 select(g,cn[s],'点按选样，播放打磨。',()=>i===v?start():setOption(i))}
 let b=group(o,(v-(keys.length-1)/2)*1.79,.8,0)
 box(b,graphite,0,.03,0,1.52,.15,.67,.03);box(b,oak,0,.28,0,1.51,.39,.67,.099);ball(b,teal,0,.55,0,.53,.26,.24)
 act(t=>{b.position.z=1.64-3.28*ease(t,0,.83);b.position.y=.8+ease(t,.83,1)*.83})
 runPart(b,'打磨',.53);focus('看表面',[b.position.x,.79,0],.49,.22,.74);extra.rows=t=>[['样品',cn[chosen]],['新鲜表面',t<.1?'待观察':chosen==='Cu'?'紫红色金属光泽':'银白色金属光泽']]
}
function scratch(o,A,B,hard){
 let g=group(o);plate(g,0,0,7.3,4.3)
 for(let i=0;i<2;i++){
 let x=(i-.5)*3.34;box(g,i?B:A,x,.57,0,2.61,.5,3.36,.08)
 panel(g,x,.535,1.71,hard[i],navy,2.42)
 let point=group(g,x,.819,1.35);cy(point,i?A:B,0,.73,0,.021,1.46,'y',.29);grip(point,0,1.49,0,.335,.48,teal);cy(point,iron,0,1.96,0,.24,.56)
 for(let j=0;j<6;j++)hoop(point,brass,0,1.77+.08*j,0,.26,.021)
 act(t=>point.position.z=1.35-2.7*t);runPart(point,hard[1-i]+'尖端',1.23)
 let line=box(g,graphite,x,.823,0,i?.023:.127,.012,.1)
 act(t=>{line.scale.z=2.7*t;line.position.z=1.35-1.35*t})
 }
 focus('看划痕',[-1.61,.9,0],.48,-.27,.84);extra.rows=t=>[['互刻',hard.join(' / ')],['明显划痕',t>.15?hard[0]:'待比较']]
}
function fizz(a,height,prog,n=57,r=.39){
 let b=seedMesh(a,n,glassMat(.54,0xeaffff,.95),ballG),data=range(n,i=>[rand(),rand(),rand(),rand()])
 b.b.renderOrder=8;act(t=>{let u=prog(t);b.update(i=>{let [q,x,y,z]=data[i],j=(u*3.7+y)%1,s=u>0&&u<1?.022+.046*z:0
 return [r*(x-.5)*1.45+.047*sin(31*t+i),.52+j*(height-.54),r*.7*q,s,s*1.12,s]})})
}
function acids(o,test=false){
 let metals=test?['Mg','Al','Zn','Fe','Cu']:['Mg','Zn','Fe','Cu'],sulf=v===1
 let fast=[2.9,1.98,1.27,.91,0],name=metals[choice]||'Mg',u=(t,j)=>clamp((t-(j==='Al'?.255:.04))*fast[['Mg','Al','Zn','Fe','Cu'].indexOf(j)])
 let rack=group(o);plate(rack,0,0,metals.length*1.6+1,2.04,test?navy:oak)
 for(let d of [-1,1]){let x=d*(metals.length*.8+.29);cy(rack,brass,x,1.86,0,.088,3.21);grip(rack,x,3.54,0,.17,.23,navy)}
 for(let z of [-.55,.55])box(rack,test?teal:oak,0,3.24,z,metals.length*1.6+.66,.23,.17,.039)
 let pick=controls(metals.map(s=>cn[s]),i=>{choice=i;track=0;pick(i);bind()});pick(0)
 function bind(){let s=metals[choice];exchange(s,'H',t=>u(t,s)*1.29);focus('看'+cn[s],[(choice-(metals.length-1)/2)*1.6,1.92,0],.48,-.07,.26)}
 bind()
 for(let i=0;i<metals.length;i++){
 let s=metals[i],x=(i-(metals.length-1)/2)*1.6,a=vial(rack,x,.31,0,.536,4.29,'tube'),li=fluid(a,.502,2.37,0xc6edfb,.23,.04,true)
 hoop(a,brass,0,2.97,0,.56,.047)
 let strip=group(a,0,.39,-.072)
 if(s==='Zn')for(let j=0;j<11;j++){let g=mesh(strip,new T.DodecahedronGeometry(.138),iron,.224*cos(j*5),j*.067,.215*sin(j*5));g.rotation.x=j}
 else{let q=box(strip,palette[s],0,.87,0,.371,1.88,.127,.033);q.rotation.z=.145}
 fizz(a,2.4,t=>u(t,s),[75,58,38,21,0][['Mg','Al','Zn','Fe','Cu'].indexOf(s)],.531)
 act(t=>{strip.scale.y=1-.71*u(t,s);if(s==='Fe')li.m.color.set(0xd8f3ff).lerp(col(0x74be67),u(t,s));strip.position.y=.32+.13*(1-ease(t,0,.1))})
 panel(rack,x,.41,.87,cn[s]+'  '+s,navy,1.39)
 select(a,cn[s],'选择这支试管观察微观过程。',()=>{choice=i;track=0;pick(i);bind();dirty=true})
 if(i===0)runPart(strip,'金属样品',1.29,0,0,-53,-45)}
 extra.restore=(i)=>{choice=i;pick(i);bind()};let eq=s=>s==='Cu'?'无明显反应':s==='Al'?sulf?'2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑':'2Al + 6HCl → 2AlCl₃ + 3H₂↑':s+(sulf?' + H₂SO₄ → '+s+'SO₄':' + 2HCl → '+s+'Cl₂')+' + H₂↑'
 extra.rows=t=>{let s=metals[choice];return [['观察',cn[s]+' · '+(s==='Cu'?'无气泡':u(t,s)===0?'等待':u(t,s)>=1?'气泡停止':'放出 H₂')],['反应',eq(s)]]}
}
function coat(a,x,y,z,w,h,metal0,deposit,prog){
 let bar=box(a,metal0,x,y,z,w,h,.095,.03),g=group(a,x,y-h*.5,z+.065)
 let dots=range(224,i=>[rand(),rand(),rand(),rand()]),b=seedMesh(g,dots.length,deposit,new T.DodecahedronGeometry(1,0))
 act(t=>{let f=prog(t);b.update(i=>{let [u,v,d,c]=dots[i],r=(.039+c*.066)*ease(f,.73*d,.73*d+.22);return [(u-.5)*w,v*h*.488,0,r,r*1.34,r,v*6,d*4]})})
 return bar
}
function metalBath(o,A,B,ok){
 let blueSol=B==='Cu',a=vial(o,-.93,0,0,1.82,3.76),li=fluid(a,1.733,2.37,blueSol?0x038be2:0xc7e7f3,.55)
 let sample=group(a,.12,.5,0),prog=t=>ok?ease(t,.16,.88):0
 let bar=coat(sample,0,1.95,0,1.1,3.84,palette[A],palette[B],prog)
 box(sample,navy,0,3.81,0,1.42,.29,.72,.062);screw(sample,0,3.8,.36,.115,'z')
 let stand=group(o,-3.43,0,-.72);plate(stand,0,0,1.19,2.68);cy(stand,chrome,0,2.97,0,.074,5.39);let hold=group(stand)
 cy(hold,steel,1.21,0,0,.075,2.87,'x');grip(hold,0,0,0,.22,.52,teal);cy(hold,steel,2.62,0,.36,.077,.74,'z')
 act(t=>{sample.position.y=.38+1.37*(1-ease(t,0,.22))+.98*ease(t,.84,1);hold.position.y=sample.position.y+3.83
 if(ok){li.m.color.set(blueSol?0x0488ea:0xc7e7f3).lerp(col(A==='Cu'?0x109ae6:A==='Fe'?0x7ac87c:0xcde9ec),prog(t)*.85)}})
 let salt=B==='Ag'?'AgNO₃':B==='Al'?'Al₂(SO₄)₃':B==='Fe'?'FeSO₄':'CuSO₄'
 let b=bottle(o,2.66,0,-.21,1,3.91,salt,'水溶液',blueSol?0x135a84:0x713719)
 runPart(sample,cn[A]+'片',3.9);select(b,salt,'点击换一组试剂。')
 exchange(A,B,prog);focus('看表面',[-.83,1.62,0],.41,-.08,.13)
 extra.rows=t=>[['组合',cn[A]+' + '+salt],['表面',prog(t)>.09?'析出'+cn[B]:t<.2?'正在浸入':'无明显变化'],['溶液',prog(t)>.36?A==='Cu'?'蓝色加深':A==='Fe'?'趋向浅绿':'蓝色变浅':blueSol?'蓝色':'浅色或无色']]
}
function lamp(o,x,z){
 let g=group(o,x,0,z);lathe(g,glassMat(.28),0,0,0,[[0,0],[.65,0],[.83,.17],[.94,.64],[.77,.95],[.37,1.13],[.37,1.32]])
 cy(g,glassMat(.43,0xe6f4ee),0,.39,0,.789,.62);cy(g,ivory,0,1.28,0,.34,.35,'y',.46);cy(g,graphite,0,1.52,0,.094,.25)
 let f=group(g,0,1.56,0)
 for(let i=0;i<2;i++){let m=glow(i?0xffb00f:0x3178ed);m.transparent=true;m.opacity=i?.86:.47;m.depthWrite=false;lathe(f,m,0,0,0,[[0,0],[.27-i*.08,.23],[.31-i*.09,.46],[.23-i*.076,.69],[0,1.49-.38*i]])}
 put(f,new T.PointLight(0xff8c28,4,3),0,.89,0);act(t=>{f.scale.y=.97+.09*sin(t*107);f.rotation.z=.073*sin(89*t)});return f
}
function oxidize(o,hot,kind){
 let a=group(o,0,3.12,0),m=palette[kind].clone()
 let sheet=box(a,m,0,0,0,2.37,.124,1.42,.04)
 for(let d of [-1,1]){rod(a,steel,[.76,d*.083,0],[3.16,d*.34,0],.069);rod(a,oak,[2.07,d*.23,0],[3.32,d*.37,0],.128)}
 let f=lamp(o,0,0);f.visible=hot;let u=t=>hot&&kind!=='Au'?ease(t,.12,.81):0
 let b=group(o,-3.28,0,0);linen(b,0,0,2,2.91);box(b,palette[kind],0,.31,0,1.51,.115,1.95,.043)
 act(t=>{m.color.copy(palette[kind].color).lerp(kind==='Mg'?paper.color:black.color,u(t));m.metalness=.89-.68*u(t);a.rotation.x=.08+.74*ease(t,.64,1);a.position.y=3.2+.56*ease(t,.68,1);if(kind==='Mg')m.emissive.set(0xffffff).multiplyScalar(3*sin(u(t)*pi))})
 runPart(a,'金属片');select(b,'未加热样品','切换实验条件。');focus('看表面',[0,3.16,0],.41,.19,.57)
 extra.micro=t=>{let s=u(t),particles=[];for(let i=0;i<6;i++)particles.push([kind,(i-2.5)*1.13,-.83,0,1.14])
 for(let i=0;i<3;i++){if(s<.49)particles.push(['O2',(i-1)*2.29,1.23-s,.1,1]);else for(let d of [-1,1])particles.push(['O',(i-1)*2.29+d*.562,1.23-s,.08,1])}
 return {title:'表面变化',keys:[kind,'O2','O'],particles,text:s>.5?'示意氧化物中的元素比例。':'观察氧气与金属表面。'}}
 extra.rows=t=>[['条件',hot?'加热':'常温对照'],['现象',u(t)>.4?kind==='Cu'?'逐渐变黑':'白色固体':'无明显变化'],['反应',hot&&kind!=='Au'?'2'+kind+' + O₂ → 2'+kind+'O':'未见明显反应']]
}
function can(o,x,y,z,m=red){
 let a=group(o,x,y,z);cy(a,m,0,.68,0,.398,1.22);for(let y of [.079,1.29]){cy(a,al,0,y,0,.403,.121,'y',.349);hoop(a,chrome,0,y+.056,0,.343,.025)}
 ring(a,iron,0,1.37,0,.105,.029,'y').scale.z=.56;label(a,'Al',0,.69,.403,.516,.47);return a
}
