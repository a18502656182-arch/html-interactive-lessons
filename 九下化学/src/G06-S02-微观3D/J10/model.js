function model(){cam.far=210;scene.fog=null;desk(k===0?2:k===5&&v===0?1:3);if(!k)cold();else [temperature,four,multi,under,life][k-1]()}
function cushion(o,x,y,z,w,h,d,m,flat=.18){
 let geo0=new T.PlaneGeometry(w,h,96,60),pos=geo0.attributes.position
 for(let i=0;i<pos.count;i++){
 let X=pos.getX(i),Y=pos.getY(i),u=X*2/w,b=Y*2/h,f=max(0,1-u*u)*max(0,1-b*b),a=max(abs(u),abs(b))
 pos.setXYZ(i,X+.013*sin(10*Y)*u,Y+.018*cos(X*4)*b,d*pow(f,.41)+.037*(sin(Y*14+u*6)+sin(X*17-b*7))*a**5+flat*.01*sin(12*X+Y*4))
 }
 geo0.computeVertexNormals();m.side=T.DoubleSide;let obj=mesh(o,geo0,m,x,y,z);return obj
}
function cold(){
 let o=sceneRoot;aim=[0,1.32,0];span=5.97;wide=10.1;az=.083;alt=.805
 let towel=linen(o,.18,.15,8.64,6.32,0x1b485e,-.084);sports(o)
 let pack=group(o,-.176,1.061,.236);pack.rotation.x=-1.233
 let sh=mat(0xd8ecf0,.09,.38,{bumpMap:rough,bumpScale:.009}),blue=paint(0x075288)
 box(pack,sh,0,0,-.005,7.838,4.851,.098,.048)
 for(let d of [-1,1]){
 for(let i=0;i<5;i++){
 box(pack,milk,0,d*(2.199+i*.041),.049,7.681,.016,.022,.007)
 box(pack,milk,d*(3.652+i*.046),0,.048,.016,4.327,.024,.005)
 }
 box(pack,blue,0,d*2.098,.063,7.365,.083,.056,.014)}
 let front=group(pack),inside=group(pack)
 let art=inkTex(1536,904,(c,W,H)=>{
 c.fillStyle='#f8faf8';c.fillRect(0,0,W,H)
 c.fillStyle='#087596';c.beginPath();c.moveTo(0,720);c.bezierCurveTo(420,266,1136,1062,1550,293);c.lineTo(W,H);c.lineTo(0,H);c.fill()
 c.fillStyle='#084771';c.fillRect(0,0,352,H)
 c.strokeStyle='#fdffff';c.lineWidth=12;c.lineCap='round'
 c.save();c.translate(172,303);for(let i=0;i<6;i++){c.rotate(pi/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,116);c.moveTo(-31,62);c.lineTo(0,94);c.lineTo(31,62);c.stroke()}c.restore()
 c.textAlign='center';c.font='bold 40px Arial';c.fillStyle='#fff';c.fillText('INSTANT',175,531);c.fillText('COLD PACK',175,594);c.font='bold 56px Microsoft YaHei';c.fillText('速冷敷袋',177,745)
 c.fillStyle='#103f66';c.font='bold 135px Microsoft YaHei';c.fillText('瞬时冷敷',919,292);c.font='bold 46px Microsoft YaHei';c.fillText('内置水袋     /     尿素颗粒',925,405)
 c.fillStyle='white';c.font='bold 47px Microsoft YaHei';c.fillText('按压内袋　　·　　观察温度变化',970,812)
 })
 let shirt=mat(0xffffff,.07,.52,{map:art,bumpMap:rough,bumpScale:.007})
 cushion(front,0,0,.096,7.36,4.15,.75,shirt)
 let lab=mesh(inside,new T.PlaneGeometry(1.684,4.14),mat(0xffffff,.04,.52,{map:art.clone()}),-2.839,0,.117);lab.material.map.repeat.x=.228;lab.material.map.needsUpdate=true
 let chamber=group(inside,.825,0,.121)
 box(chamber,paper,0,0,-.05,5.439,4.086,.092,.044)
 let beads=seedMesh(chamber,860,snow,new T.SphereGeometry(1,10,7)),ls=range(860,i=>[rand(),rand(),rand(),rand()])
 beads.b.castShadow=beads.b.receiveShadow=true
 let bladder=group(chamber,-.932,.134,.349),skin=glassMat(.835,0x2089ca)
 cushion(bladder,0,0,0,2.458,3.352,.35,skin).renderOrder=7
 for(let a of [-1,1]){
 for(let j=0;j<3;j++)box(bladder,aqua,0,a*(1.643+.051*j),0,2.56,.029,.052,.012)
 box(bladder,aqua,-1.25,a*.83,0,.055,1.68,.032,.015)
 box(bladder,aqua,1.25,a*.946,0,.058,1.443,.033,.014)}
 let crack=box(bladder,aqua,1.25,0,0,.057,.51,.036,.014)
 let bubbles=seedMesh(bladder,42,glassMat(.438),ballG,i=>[(rand()-.5)*1.903,(rand()-.5)*2.52,.297,.015+.044*rand()]);bubbles.b.renderOrder=9
 let face=cushion(chamber,0,0,.135,5.441,4.036,.648,glassMat(.082));face.renderOrder=11
 let waves=seedMesh(chamber,124,glassMat(.609,0x49b4f1),ballG);waves.b.renderOrder=8
 let wet=ball(chamber,glassMat(.48,0x45bcfb),.96,0,.14,1,.82,.23);wet.renderOrder=6
 let colors=inkTex(800,600,()=>{}),infra=new T.MeshBasicMaterial({map:colors,toneMapped:false,transparent:true,opacity:.81,depthWrite:false,depthTest:false})
 let sheet=cushion(chamber,0,0,.159,5.435,4.048,.66,infra);sheet.castShadow=false;sheet.renderOrder=15
 let therm=group(chamber,0,0,.9)
 card(therm,-.01,-1.69,0,2.86,.336,'冷   ◀    热像示意    ▶   暖','#0c193dd9','#ffffff')
 therm.visible=false;therm.children[0].renderOrder=20;let grad=inkTex(400,24,c=>{let g=c.createLinearGradient(0,0,400,0);['#001d90','#00d6ff','#60f59a','#ffe34f','#f13b1f'].forEach((q,i)=>g.addColorStop(i*.25,q));c.fillStyle=g;c.fillRect(0,0,400,24)})
 mesh(therm,new T.PlaneGeometry(2.79,.069),new T.MeshBasicMaterial({map:grad,toneMapped:false}),0,-1.461,0)
 therm.children[1].material.transparent=true;therm.children[1].renderOrder=20;let control=()=>{if(v===1)setOption(0);seek(.01);toggle()}
 hotspot(bladder,'内层水袋','按压让水进入颗粒区。',control,true);hotspot(pack,'速冷敷袋','点按模拟挤破内袋，外袋保持密封。',control,true)
 if(v===1)pin(front,'按压内袋',0,0,.677,85,-100,control,true)
 else{pin(bladder,'内层水袋',-.5,.63,.38,-68,-88,control,true);let mark0=group(chamber,.774,.49,.31);pin(mark0,'尿素颗粒',0,0,0,78,-74,()=>setOption(2));act(t=>mark0.visible=t<.78)}
 if(!v)fraction=.613;let last=-1
 act((t,thermal)=>{
 let op=ease(t,.033,.16),f=ease(t,.162,.75),d=ease(t,.23,.96)
 front.visible=v===1;inside.visible=!front.visible;sheet.visible=thermal;crack.visible=op<.76
 bladder.scale.set(1-.36*f,1-.232*f,1-.778*f-.31*sin(pi*op));bladder.position.z=.344-.124*f;bladder.position.x=-.932+.446*f
 wet.scale.set(1.53*f,1.78*f,.356*f);wet.visible=f>.01
 beads.update(i=>{let [u,b,h,m]=ls[i],r=(.066+m*.054)*(1-ease(t,.201+.396*u,.608+.38*h+.012*u))
 return [.517+u*1.984-.58*d*sin(17*u),3.59*(b-.5),.103+.363*h*(1-.63*abs(b-.5)),r,r,r]})
 waves.update(i=>{let [u,b,h]=ls[i],a=clamp((t-.135-u*.26)/.273),r=sin(pi*a)*.062;return [.32+a*(.832+h),.12+a*(b-.5)*2.73,.328+.126*sin(pi*a),1.45*r,r,r]})
 if(thermal&&last!==t){last=t;let c=colors.image.getContext('2d'),rr=39+738*d,gr=c.createRadialGradient(447,282,5,447,282,rr);['#162c98','#00bddf','#26e0da','#95f287','#fcdc37','#ec5526'].forEach((u,i)=>gr.addColorStop(i*.2,u));c.fillStyle='#ef6529';c.fillRect(0,0,800,600);c.globalAlpha=ease(t,.131,.376);c.fillStyle=gr;c.fillRect(0,0,800,600);c.globalAlpha=1;colors.needsUpdate=true}
 })
 extra={wipe:v===0,down:true,near:()=>[.83,1.47,.36,.537,0,1.054],close:'破口特写',rows:t=>[['材料','水 ＋ 尿素'],['内袋',t<.14?'完整':'破裂'],['相对温度',t<.18?'初始':'逐渐降低']],micro:t=>['urea','浅色代表尿素分子　·　蓝色代表水',ease(t,.15,.948)],note:t=>t<.14?'先找水和颗粒之间的隔层。':'从破口开始观察。水接触尿素后，溶解过程从周围吸收热量。',more:'情境拓展。热像与剖面由同一机位渲染，分界线只改变可见区域。尿素溶解总体吸热。与实验 9-4 的三种试剂分开讨论。',quiz:['未破开内袋时，能出现同样的降温吗？','不能','能','两种物料被内袋分隔，尚未发生这一步溶解。']}
}
function temperature(){
 let o=sceneRoot;span=7.38;wide=10.45;aim=[0,3.448,0];az=-.072;alt=.161
 let off=[-.3,-6,9],baseT=22,phase=t=>ease(t,.222,.84),val=(t,i)=>+(baseT+off[i]*phase(t)).toFixed(1)
 let deck=plate(o,0,0,9.93,3.34)
 for(let i=0;i<3;i++){
 let x=(i-1)*3.135,b=group(deck,x,.29,0),a=vial(b,0,0,0,1.127,2.68)
 fluid(a,1.094,1.827)
 let probe=group(b,0,.227,.26)
 box(probe,paper,0,3.948,0,.57,3.142,.159,.055);box(probe,navy,0,5.491,0,.629,.257,.218,.06)
 label(probe,'°C',0,5.486,.12,.335,.19)
 let scale=inkTex(370,2160,(c,W,H)=>{c.fillStyle='#fffbea';c.fillRect(0,0,W,H)
 for(let t=10;t<=35;t++){let Y=H*(.956-(t-10)*.036);c.fillStyle='#273445';c.fillRect(155,Y-3,t%5?42:69,8);if(t%5===0){c.font='bold 85px Arial';c.fillText(t,238,Y+28)}}
 c.fillStyle='#0c76cd';c.fillRect(0,H*(.956-12*.036)-6,W,15)})
 let h=2.95,g=mesh(probe,new T.PlaneGeometry(.554,h),mat(0xffffff,0,.59,{map:scale}),0,3.883,.082)
 let rod=cy(probe,glassMat(.37),-.134,2.728,.12,.067,5.252);rod.renderOrder=8
 ball(probe,wine,-.134,.16,.12,.094,.155,.094);let riser=cy(probe,wine,-.134,1,.143,.039,1)
 let pile=phaseGrains(a,152,.941,3.245),mix=stirred(a,-.543,.28,-.12,3.478)
 let tag=group(b,0,.107,1.358)
 box(tag,i===v?green:navy,0,0,0,2.44,.5,.159,.041);card(tag,0,0,.087,2.322,.405,['NaCl  氯化钠','NH₄NO₃  硝酸铵','NaOH  氢氧化钠'][i],v===i?'#086151':'#142f41','#fff')
 let choose=()=>setOption(i),zoomIn=()=>{choose();home(1)}
 hotspot(probe,'温度计','点击放大，蓝线标示初温。',zoomIn);hotspot(a,current().opts[i],'点按选择，拖动回放测温。',choose,true)
 hotspot(tag,'试剂标牌','点击查看该杯现象。',choose)
 let b1=pin(probe,'22.0 °C',.16,4.27,.13,84,-36,zoomIn,i===v)
 act(t=>{let f=phase(t),num=val(t,i),y=2.408+h*(.044+(num-10)*.036);riser.scale.y=y-.16;riser.position.y=(y+.16)/2;b1.textContent=num.toFixed(1)+' °C'
 mix.position.x=-.53+.236*sin(f*TAU*3);mix.position.z=-.219+.23*cos(f*TAU*3);mix.rotation.z=.106;pile(t);probe.position.y=.227;let pin0=pins.find(a=>a.b===b1);pin0.loc.y=y;pin0.loc.x=-.134})
 }
 extra={near:()=>[(v-1)*3.135,4.388,.283,.511,0,.102],close:'温度计',micro:t=>[[['Na⁺','Cl⁻'],['NH₄⁺','NO₃⁻'],['Na⁺','OH⁻']][v],(v&&t>.226&&t<.93?(v===1?'蓝箭头表示吸热':'橙箭头表示放热'):'紫色为阳离子　·　绿色为阴离子'),phase(t)],rows:t=>[['初温 · 模拟','22.0 °C'],['当前 · '+opt(),val(t,v).toFixed(1)+' °C'],['温差 ΔT',(val(t,v)-baseT).toFixed(1)+' °C']],note:t=>t<.26?'每杯 100 mL 水，各加两药匙对应固体。蓝线标出初温。':['变化很小，不代表完全没有热量交换。','硝酸铵溶解吸热，液柱降低。','氢氧化钠溶解放热，液柱升高。'][v]+' 数值为模拟。',more:'三支温度计蓝线均为 22 °C。微观图省略水合结构。拆散晶体等过程需要能量，离子与水相互作用释放能量，整体热效应取决于两者的差。',quiz:['哪杯在本例中有明显降温？','硝酸铵','氢氧化钠','吸热使溶液温度降低。']}
}
function four(){
 let o=sceneRoot;wide=9.4;span=6.01;aim=[0,2.563,0];az=-.112;alt=.195
 let base0=plate(o,0,0,8.843,2.755)
 for(let b of [-1,1]){
 cy(base0,chrome,4.046*b,1.973,0,.092,3.372);cy(base0,brass,b*4.046,.415,0,.199,.342);nut(base0,4.046*b,3.585,0,.172,brass)
 box(base0,navy,0,3.434,b*.757,8.32,.274,.139,.053)
 box(base0,brass,0,3.492,b*.828,8.177,.039,.019)}
 for(let j=0;j<5;j++)box(base0,navy,1.86*(j-2),3.434,0,.191,.278,1.544,.06)
 let names=['碘 · 水','碘 · 汽油','KMnO₄ · 水','KMnO₄ · 汽油'],X=i=>1.86*(i-1.5),yes=i=>i===1||i===2,shade=[0xf1e4ba,0xab1006,0x751072,0xfaf4de]
 for(let i=0;i<4;i++){
 let x=X(i),a=vial(o,x,.353,0,.625,4.557,'tube')
 hoop(o,chrome,x,3.47,0,.677,.05);hoop(o,rubber,x,.456,0,.412,.134)
 let liquid=fluid(a,.586,2.91,0xcde5ef,.2,.037,true),speck=bed(a,.23,.127,24,mat(i<2?0x261c2d:0x340633,.39,.282),.083)
 let tag=group(o,x,.465,1.072)
 box(tag,v===i?green:navy,0,0,0,1.764,.48,.16,.048);card(tag,0,.008,.087,1.615,.362,names[i],v===i?'#096a64':'#192e40','#fff',.56)
 let f=()=>setOption(i);hotspot(a,names[i],'点选本管，或拖动过程比较。',f,true);hotspot(tag,names[i],'点击放大管底。',()=>{f();home(1)})
 pin(a,'ABCD'[i],0,4.267,.632,0,-48,()=>{f();home(1)},v===i)
 act(t=>{
 let fill=ease(t,.025,.318),d=ease(t,.232,.78)
 a.rotation.z=.015*sin(TAU*5*d)*sin(pi*d)
 liquid.a.visible=fill>.01;liquid.a.scale.y=max(fill,.001);liquid.m.color.copy(col(0xd0edf2)).lerp(col(shade[i]),d);liquid.m.opacity=.248+(yes(i)?.723:.046)*d;liquid.m.envMapIntensity=.476
 liquid.rim.material.color.copy(liquid.m.color);liquid.top.material.color.copy(liquid.m.color)
 speck.scale.setScalar(yes(i)?max(.0001,1-d):1)
 })}
 let same=controls(['同溶质','同溶剂'],a=>{choice=a})
 let group0=group(o),ring0=hoop(group0,brass,0,.449,0,.565,.052);let badge=card(group0,0,.79,1.135,1.43,.24,'对照管','#a14e1c','#fff')
 act(()=>{same(choice);group0.position.x=X(v^(choice?2:1))})
 extra={near:()=>[X(v),1.385,0,.427,0,.101],close:'管底',micro:t=>[v<2?'iodine':['K⁺','MnO₄⁻'],v<2?'紫色双球代表 I₂　·　蓝色为溶剂示意':'K⁺ 与 MnO₄⁻　·　蓝色为溶剂示意',yes(v)?ease(t,.2,.84):0],rows:t=>[['每管溶剂','5 mL'],['比较','ABCD'[v]+' 与 '+'ABCD'[v^(choice?2:1)]],['所选管底',t<.7?'观察中':yes(v)?'无明显残留':'可见固体']],note:t=>t<.42?'每管先放一小粒固体。看清对照组，再比较振荡后的结果。':['碘几乎不溶于水。','碘溶于汽油，本例呈棕红色。','高锰酸钾溶于水，形成紫红色溶液。','高锰酸钾几乎不溶于汽油。'][v],more:'按图 9-3 排列。AB、CD 组各保持溶质相同。AC、BD 组各保持溶剂相同。色深还受浓度等因素影响，仅表示本例现象。',quiz:['比较 A 和 B，改变的是哪一个条件？','溶剂种类','溶质种类','两支试管中的固体都是碘。']}
}
function drift(o,r,h,oil,n){
 let ls=range(n,i=>[rand()*TAU,sqrt(rand())*.9,rand(),rand()]),particles=seedMesh(o,n,oil?dropGold:soil,oil?new T.SphereGeometry(1,22,14):new T.DodecahedronGeometry(1))
 particles.b.renderOrder=8
 let pos=[]
 function update(t){
 let f=ease(t,0,.32),u=ease(t,.333,.986)
 particles.update(i=>{
 let [a,b,c,d]=ls[i],mix=sin(pi*u),s=a+f*4+mix*.62*c,rr=r*(.018+.053*d)*(oil?1.16:.9),y=lerp(oil?h-rr:.02+rr,rr+c*(h-2*rr),f*(1-u))
 pos[i]=[r*b*sin(s),y,r*b*cos(s)]
 return [...pos[i],rr,rr*(oil?1:.7),rr,s,d,y]})
 }return {update,pos,b:particles.b}
}
function multi(){
 let o=sceneRoot;aim=[0,1.98,0];span=5.38;wide=10.49;alt=.24;az=.047
 let X=i=>(i-1)*3.293
 for(let i=0;i<3;i++){
 let x=X(i),g=pedestal(o,x,0,1.57,['糖 ＋ 水','油 ＋ 水','泥 ＋ 水'][i],i===v)
 let a=vial(g,0,.31,0,1.318,3.313,'plain'),f=fluid(a,1.28,2.42),dp=i?drift(group(a,0,.164,0),1.26,2.35,i===1,165):null
 let layer=i?cy(a,i===1?dropGold:soil,0,i===1?2.56:.19,0,1.27,.16):bed(a,.9,.2)
 layer.renderOrder=9
 let choose=()=>setOption(i)
 hotspot(a,current().opts[i],'上下拖动，比较同一时刻的三杯。',choose,true);hotspot(g,'样品座','点按选择样品。',choose)
 pin(a,['糖水','植物油与水','泥水'][i],0,2.965,1.29,0,-65,choose,v===i)
 act(t=>{let u=ease(t,0,.32)*(1-ease(t,.34,1))
 if(dp)dp.update(t)
 f.m.color.copy(col(0xc7e8ee)).lerp(col(i===1?0xffe6ad:0x92511e),i?u:0);f.m.opacity=.229+(i?.751*u:0);f.m.envMapIntensity=.559;f.m.metalness=.021;f.m.roughness=.25+u*.6
 layer.scale.y=max(.001,i?1-u:1-ease(t,0,.48));layer.visible=layer.scale.y>.03
 })
 }
 extra={near:()=>[X(v),v===1?2.76:1.195,0,.572,.03,.28],micro:t=>v?[v===1?'oil':'mud',v===1?'一滴油含有很多分子':'棕色为固体小颗粒',ease(t,0,.32)*(1-ease(t,.34,.99))]:[...descSugar,ease(t,0,.45)],rows:t=>[['对象',opt()],['分散物',['蔗糖分子','小液滴','固体小颗粒'][v]],['教材粒径',v?'大于 100 nm':'小于 1 nm']],note:t=>t<.4?'比较分散后相同体积的三杯混合物。':[ '糖水均一、稳定。','本例不加乳化剂，静置后油滴上浮并聚集。','较大的泥粒逐渐沉降，上部变清。'][v],more:'溶液可有颜色。单凭肉眼看起来均匀还不能断定是溶液。乳胶漆利用乳浊液，钡餐是硫酸钡悬浊液。',quiz:['乳浊液中分散着什么？','不溶的小液滴','不溶的固体颗粒','固体小颗粒对应悬浊液。']}
}
function under(){
 let o=sceneRoot;o.children[0].visible=false;wide=10.62;span=6.71;aim=[0,3.05,0];az=-.23;alt=.014
 scene.background=new T.Color(0x105671);scene.fog=new T.FogExp2(0x1b6981,.031)
 let sky=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{phase:{value:0}},vertexShader:'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 P;uniform float phase;
 void main(){vec3 n=normalize(P);float beam=pow(max(0.,dot(n,normalize(vec3(-.3,.38,-1.)))),12.);
 float h=smoothstep(-.22,.36,n.y);float d=sin(n.x*78.+n.y*16.+phase*.4)+sin(n.x*23.+n.y*9.)*.63;
 vec3 a=vec3(.042,.32,.401)+beam*(.065+.03*d);gl_FragColor=vec4(a,1.);}`})
 let room=mesh(o,new T.SphereGeometry(136,64,40),sky,0,3,0);room.castShadow=false
 let shaders=[]
 for(let upper of [true,false]){
 let m=new T.ShaderMaterial({side:upper?T.FrontSide:T.BackSide,uniforms:{t:{value:0}},vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 pos; uniform float t;
 void main(){
 vec2 x=pos.xy*1.21;float f=0.;
 for(int i=0;i<5;i++){x+=.39*cos(x.yx*2.+float(i)+.43*t)+.23*sin(x.xy*.85-t);f+=.31/(.17+abs(sin(x.x*2.7+x.y)*cos(x.y*2.16)));}
 float d=exp(-.023*length(pos.xy)*length(pos.xy)*.18);
 vec3 b=mix(vec3(.023,.32,.405),${upper?'vec3(.21,.702,.80)':'vec3(.045,.172,.182)'},d);
 vec3 c=b+d*pow(f*.145,3.)*vec3(.266,.433,.39);gl_FragColor=vec4(mix(c,vec3(.042,.32,.401),smoothstep(12.,29.,length(pos.xy))),1.);}`})
 let plane=mesh(o,new T.PlaneGeometry(142,142),m,0,upper?6.18:0,0);plane.rotation.x=pi/2;plane.castShadow=false;shaders.push(m)}
 let sp=drift(group(o,0,.086,0),4.356,5.94,!v,128),a=group(o)
 let haze=seedMesh(o,900,glassMat(.35),new T.SphereGeometry(1,6,5),()=>[(rand()-.5)*27,rand()*6,(rand()-.79)*23,.004+rand()*.017])
 let focus=()=>{track=(track+1)%12;dirty=true}
 hotspot(sp.b,v?'泥粒':'油滴','点选另一颗，比较移动方向。',focus,true)
 let tag=pin(a,'',0,0,0,-95,-53,focus,true)
 act(t=>{sp.update(t);a.position.set(...sp.pos[track]);a.position.y+=.086;tag.textContent=(v?'泥粒 ':'油滴 ')+(track+1);shaders.forEach(x=>x.uniforms.t.value=t*7);sky.uniforms.phase.value=t*4;if(view===1){cx=a.position.x;cy0=clamp(a.position.y,.92,5.38);cz=a.position.z;refreshCamera()}
 let dist=cam.position.distanceTo(V(cx,cy0,cz));scene.fog.density=.031*min(1,20/dist)
 })
 extra={positions:sp.pos,near:()=>[...a.position.toArray(),.355,0,.024],close:'跟随颗粒',micro:t=>[v?'mud':'oil',v?'不规则泥粒　·　省略更小颗粒':'金色液滴内含有许多分子',ease(t,0,.32)*(1-ease(t,.333,.986))],rows:t=>[['追踪对象',opt()+' '+(track+1)],['所处位置',a.position.y<1.9?'水体下部':a.position.y>4?'水体上部':'水体中部']],note:t=>'这是浊液局部的放大示意。点「跟随颗粒」，保持同一编号观察运动。',more:'本例中植物油密度小于水，较大泥沙颗粒的密度大于水。分散物形状、数量、运动方向为示意，不宜套用到所有乳浊液或悬浊液。',quiz:['放大后看到的一颗油滴就是一个油分子吗？','不是','是','一颗油滴是许多分子的集合体。']}
}
function leaf(o,x,y,z,r,a,lift){
 let g=group(o,x,y,z);g.rotation.y=a
 let plane=new T.PlaneGeometry(1,1,30,40),ps=plane.attributes.position
 let at=(s,t)=>{let w=pow(max(.00001,sin(pi*t)),.58)*(.28+.23*t)*r*(1+.083*sin(36*t+s*3))
 return [s*w,r*(sin(pi*t*.66)*lift-.22*t*t+.087*s*s*sin(t*pi)+.027*sin(t*31)*s*s),t*r]}
 for(let i=0;i<ps.count;i++)ps.setXYZ(i,...at(ps.getX(i)*2,ps.getY(i)+.5))
 plane.computeVertexNormals()
 let vein=inkTex(384,512,(c,W,H)=>{let grad=c.createLinearGradient(0,H,0,0);grad.addColorStop(0,'#bada59');grad.addColorStop(.5,'#6ca934');grad.addColorStop(1,'#418024');c.fillStyle=grad;c.fillRect(0,0,W,H)
 for(let i=0;i<1800;i++){c.fillStyle=rand()>.5?'#3e7b1733':'#c7ef8233';c.fillRect(rand()*W,rand()*H,rand()*5,rand()*6)}
 for(let d of [-1,1])for(let i=0;i<34;i++){let Y=i*15+33;c.strokeStyle=i%4?'#e2f8974d':'#d8ed8ab0';c.lineWidth=i%4?.87:2.6;c.beginPath();c.moveTo(192,Y);c.bezierCurveTo(192+d*90,Y-23,192+d*141,Y-98,192+d*199,Y-109);c.stroke()}})
 mesh(g,plane,mat(0xffffff,.018,.59,{map:vein,side:T.DoubleSide,bumpMap:vein,bumpScale:.003}))
 tube(g,mtl(0xb5d75c),range(17,i=>at(0,i/18)),.016)
}
function life(){
 let o=sceneRoot;scene.fog=null;wide=10.41;span=6.51;aim=[0,2.64,0];az=-.193;alt=.207
 if(!v){
 let base0=plate(o,0,0,8.537,3.244)
 let tank=group(o,0,.285,0)
 for(let b of [-1,1]){
 box(tank,glassMat(.177),0,1.186,b*1.237,7.287,2.372,.059).renderOrder=9;box(tank,glassMat(.231),b*3.63,1.19,0,.063,2.355,2.414).renderOrder=9
 for(let z of [-1.222,1.222])box(tank,chrome,3.622*b,1.193,z,.058,2.372,.06)}
 box(tank,glassMat(.279,0x64c3cb),0,.946,0,7.159,1.835,2.355).renderOrder=6
 let surface=box(tank,glassMat(.42,0x61dcd5),0,1.863,0,7.16,.023,2.37);surface.renderOrder=7
 box(tank,milk,0,2.413,0,7.525,.168,2.593,.063)
 for(let i=0;i<3;i++){
 let x=(i-1)*2.34,plant=group(tank,x,2.479,0)
 cy(plant,navy,0,0,0,.695,.186);hoop(plant,green,0,.091,0,.684,.048);bed(plant,.526,.072,51,soil,.121)
 for(let j=0;j<14;j++){leaf(plant,0,.151,0,1.673+rand()*.664-j*.04,j*2.407+i,.52+j*.093)}
 for(let j=0;j<34;j++){let a=rand()*TAU,d=.11+.4*rand(),h=1.198+.98*rand()
 let pts=range(21,n=>[cos(a)*d+.116*sin(n*.44+j),-.038-n*h/20,sin(a)*d+.107*cos(n*.51+j)])
 tube(plant,ivory,pts,.014+rand()*.012,23)
 for(let k=0;k<2;k++){let [x,y,z]=pts[8+k*4];tube(plant,ivory,[[x,y,z],[x+.095,y-.159,z+.093],[x+.176,y-.425,z]],.008,8)}}
 hotspot(plant,'水培生菜','点根系观察接触位置。',()=>{choice=i;home(1)})
 }
 let path=[[3.932,.428,.8],[4.023,2.13,.834],[3.866,3.042,.745],[3.052,3.045,.673],[3.022,1.08,.673],[1,.87,.74],[-2.4,.734,.743],[-3.836,.571,.68]]
 tube(tank,glassMat(.461),path,.126,96).renderOrder=7;let route=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 let beads=range(24,i=>ball(tank,aqua,0,0,0,.069))
 act(t=>beads.forEach((b,i)=>b.position.copy(route.getPointAt((i/24+t*1.65)%1))))
 pin(tank,'根系',0,1.065,.25,82,-74,()=>{choice=1;home(1)},true);pin(tank,'循环供液',3.983,1.782,.85,53,-56,start)
 hotspot(tank,'营养液','点按查看循环供液。',start,true);choice=1
 }else{
 let a=bottle(o,-1.996,0,0,1.264,4.763,v===1?'生理盐水':'硫酸铜溶液',v===1?'NaCl   /   0.9 g · 100 mL⁻¹':'CuSO₄  /  aq',v===1?0xe5eff0:0x14678d,aqua)
 let be=vial(o,1.76,0,0,1.16,2.691,'plain'),fl=fluid(be,1.13,1.824,v===1?0xaadbe1:0x0c86bf,v===1?.31:.723)
 let pp=pipette(o,1.78,3.41,0),drips=range(7,i=>ball(o,glassMat(.66,v===1?0x94d9ee:0x158cd4),0,0,0,.058,.128,.058))
 act(t=>{let u=ease(t,.06,.96);fl.a.scale.y=.295+.7*u;pp.position.y=3.1+.33*cos(7*t);drips.forEach((a,i)=>{let s=clamp((t-i*.098)/.296);a.position.set(1.78,lerp(pp.position.y,.648+u*1.288,s),0);a.visible=s>0&&s<1})})
 hotspot(a,'溶液标签','点击看溶质名称与组成。',()=>home(1));hotspot(be,'样品','点按回放转移。',start,true);hotspot(pp,'滴管','上下拖动观察液滴转移。',start,true)
 pin(a,v===1?'医用氯化钠':'实验室试剂',0,2.72,1.26,-76,-79,()=>home(1));pin(be,'取样示意',0,1.06,1.155,105,-46,start)
 }
 extra={near:()=>v?[-1.96,1.956,0,.534,.038,.085]:[(choice-1)*2.34,1.559,0,.505,.043,.093],close:v?'瓶签':'根系',micro:t=>[v===1?['Na⁺','Cl⁻']:v===2?['Cu²⁺','SO₄²⁻']:['K⁺','NO₃⁻'],'以部分离子为例　·　蓝色代表水',1],rows:t=>[['场景',opt()],['溶质',['多种养料','氯化钠','硫酸铜'][v]],['溶剂','水']],note:t=>['根须浸在营养液中。蓝点示意供液方向，不代表颗粒大小。','100 mL 生理盐水中含 0.9 g 医用氯化钠。仅作组成示意。','硫酸铜水溶液呈蓝色。溶液可以有颜色。'][v],more:'乳浊液也有用途，例如乳胶漆。应用页只表示物质组成和转移，不是医疗操作。',quiz:['一种溶液可以含多种溶质吗？','可以','不可以','水培营养液就是一个例子。']}
}

function sports(o){
 let aid=group(o,4.615,.234,-2.38);aid.rotation.y=-.24
 let clot=mat(0xa32626,.07,.72,{bumpMap:rough,bumpScale:.02})
 for(let y of [0,.42])box(aid,clot,0,y,0,2.321,.45,3.49,.171)
 box(aid,black,0,.201,0,2.288,.101,3.44,.05)
 for(let b of [-1,1])for(let j=0;j<43;j++)box(aid,chrome,b*1.141,.204,(j-21)*.071,.028,.065,.038)
 for(let [a,b] of [[1.07,.316],[.316,1.07]])box(aid,paper,0,.651,0,a,.015,b)
 label(aid,'FIRST AID',0,.659,.981,1.573,.266,'#fffbec',true)
 contact(aid,0,-.223,0,3.25,4.84)
 let roll=group(o,-4.58,.72,-1.957);roll.rotation.y=.46;roll.rotation.x=pi/2
 lathe(roll,milk,0,-.766,0,[[.314,0],[.708,0],[.708,1.512],[.314,1.512],[.314,0]])
 for(let i=0;i<16;i++)hoop(roll,mtl(0xd4c9b7),0,.751,0,.325+i*.023,.007)
 for(let i=0;i<56;i++)hoop(roll,paper,0,-.751+i*.0267,0,.705,.009)
}
