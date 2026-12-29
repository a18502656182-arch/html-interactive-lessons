function model(){[cabbageTest,doubleTest,paperTest,meterTest,foodTest,rainTest][k]()}
const samples17=['白醋','食盐水','肥皂水'],ink17=[['粉红','紫','蓝绿'],['红','紫','蓝'],['无色','无色','红']],shade17=[[0xe3175d,0x6f229d,0x008b8a],[0xd9082e,0x8039a7,0x1040b8],[0xd7edf3,0xd7edf3,0xf60c70]],ph17=['#9c2338','#d63136','#ee553c','#f26a41','#eb8433','#edaa28','#baa32c','#8b913d','#515e31','#334747','#293342','#442b51','#502e55','#382444']
const nature17=n=>n<7?'酸性':n===7?'中性':'碱性',hex17=n=>'#'+n.toString(16).padStart(6,'0')
function tint17(f,c,u,op=.69){
 const x=col(0xc9edf7).lerp(col(c),u)
 f.m.color.copy(x);f.top.material.color.copy(x);f.rim.material.color.copy(x);f.m.opacity=lerp(.265,op,u);f.top.material.opacity=lerp(.18,.48,u)
}
function cabbage17(o,x,y,z,r){
 let a=group(o,x,y,z);a.rotation.set(-.44,.14,-.19);a.scale.setScalar(r)
 let outside=mat(0x652269,.02,.46,{side:T.DoubleSide,bumpMap:rough,bumpScale:.009})
 let shell=mesh(a,new T.SphereGeometry(1,72,48,pi,pi),outside);shell.scale.set(1,.95,1)
 let face=inkTex(1024,1024,(c,W,H)=>{
 c.translate(512,512);c.fillStyle='#5b1b64';c.fillRect(-512,-512,1024,1024)
 function leaf(r,a0,a1,j){
 c.lineCap='round'
 c.beginPath()
 for(let i=0;i<=90;i++){
 let f=i/90,t=lerp(a0,a1,f),u=r+9*sin(t*(4+floor(r*.034))+j)+7*sin(9*t+j)+3*sin(37*t-j)-43*pow(abs(2*f-1),5)
 c.lineTo(u*sin(t),-u*cos(t))}
 c.strokeStyle=['#982b8c','#ae58ad','#8c3083','#b5509f'][j%4];c.lineWidth=32;c.stroke();c.strokeStyle='#ebd3eb';c.lineWidth=9+rand()*7;c.stroke();c.strokeStyle='#fff9d6';c.lineWidth=3;c.stroke()
 }
 for(let i=0;i<12;i++){
 let n=i<4?3:6
 for(let j=0;j<n;j++)leaf(62+i*39,(j-.51)*TAU/n+i*.81,(j+.55)*TAU/n+i*.81,j+i)}
 c.fillStyle='#f1e4c6';c.beginPath();c.moveTo(-87,523);c.lineTo(-33,280);c.lineTo(-164,184);c.lineTo(-28,222);c.lineTo(0,89);c.lineTo(28,222);c.lineTo(143,135);c.lineTo(49,260);c.lineTo(88,523);c.fill()
 for(let i=0;i<18200;i++){c.fillStyle=rand()>.5?'#e9cdeb36':'#380c382c';c.fillRect(rand()*1024-512,rand()*1024-512,2,2)}
 })
 let cut=mesh(a,new T.CircleGeometry(.995,120),mat(0xffffff,.02,.51,{map:face,bumpMap:face,bumpScale:.016}),0,0,.008);cut.scale.y=.95
 for(let i=0;i<6;i++){
 let leaf=group(a);leaf.rotation.z=TAU*i/6
 let g=new T.PlaneGeometry(1,1,28,18),pos=g.attributes.position
 for(let j=0;j<pos.count;j++){
 let u=pos.getX(j)*1.46,v=pos.getY(j)+.5,q=.74+v*.98-.58*u*u,d=1+.026*sin(u*32)*v+.04*v*abs(u)
 pos.setXYZ(j,d*sin(u)*sin(q),d*cos(u)*sin(q)*.952,-d*cos(q))}
 g.computeVertexNormals();mesh(leaf,g,outside)
 tube(leaf,mtl(0xb972b0),range(11,j=>[0,.977*sin(.74+j*.096),-1.021*cos(.74+j*.096)]),.017)
 }
 return a
}
function dropper17(o,x,y,z,to,shade,start0,end){
 let g=group(o,x,y,z),tip=pipette(g,0,0,0,-.32),liquid=mat(shade,.01,.22,{transparent:true,opacity:.91})
 cy(tip,liquid,0,.69,0,.066,.67);cy(tip,liquid,0,.19,0,.024,.35)
 let q=ball(g,liquid,0,0,0,.082)
 act(t=>{
 let u=clamp((t-start0)/(end-start0))
 tip.position.y=.27*(1-sin(pi*u))
 q.visible=u>0&&u<1;q.position.y=lerp(.1,to-y,u*u)
 q.scale.y=.085+.055*sin(pi*u)
 })
 return g
}
function cabbageTest(){
 let o=setScene(1,10.4,6.47,2.1,-.119,.354)
 let mat1=mtl(0xf8efe3,.256),leaf=mtl(0x932780),src=[0x792074,0x7943b8,0xe0ebf1][v]
 linen(o,-2.96,-1.02,3.75,3.26,0x244849,-.09)
 let veg=cabbage17(o,-3.34,1.71,-.99,1.51)
 let bowl=group(o,-1.18,.05,-1.19)
 lathe(bowl,mat1,0,0,0,[[0,0],[.85,0],[.88,.15],[1.1,.38],[1.253,.86],[1.26,1.34],[1.1,1.34],[1.04,.69],[.84,.38],[0,.24]])
 hoop(bowl,teal,0,1.16,0,1.253,.028)
 let juice=cy(bowl,mtl(0x73105b,.2),0,.7,0,1.03,.16)
 for(let j=0;j<36;j++){let q=box(bowl,leaf,rand()*1.37-.66,.754+rand()*.165,rand()*1.29-.66,.24,.07,.36,.038);q.rotation.set(rand(),rand()*pi,rand())}
 let pestle=group(bowl,0,.92,.11);ball(pestle,mat1,0,0,0,.32,.48,.32);cy(pestle,mat1,0,1.09,0,.233,1.93,'y',.18);ball(pestle,mat1,0,2.05,0,.18)
 act(t=>{let u=ease(t,0,.177);pestle.rotation.z=-.55-.24*sin(u*19);pestle.position.x=.28*cos(14*u);pestle.position.y=.94+.158*sin(21*u);juice.position.y=.48+.31*u})
 select(veg,'紫甘蓝','点击回看植物指示剂显色。',()=>setOption(0))
 let store=bottle(o,1.84,0,-1.68,.927,3.69,current().opts[v],['叶片浸出液','石蕊溶液','酚酞溶液'][v],0x363259,teal)
 select(store,'指示剂','点击切换指示剂，比较同一份样品。')
 const begin=[.155,.429,.727],u=(t,i)=>ease(t,begin[i]+.072,begin[i]+.223)
 const read=(t,i)=>u(t,i)<.03?'待滴':u(t,i)<.78?'扩散':ink17[v][i]
 for(let i=0;i<3;i++){
 let x=(i-1)*2.96,y=.307,z=1.19
 pedestal(o,x,z,1.19,['甲','乙','丙'][i]+'  '+samples17[i])
 let b=vial(o,x,y,z,.916,2.074,'plain'),f=fluid(b,.87,1.25)
 let q=dropper17(o,x,2.766,z,y+1.394,src,begin[i],begin[i]+.074)
 let cloud=seedMesh(b,27,mat(shade17[v][i],.02,.33,{transparent:true,opacity:.48,depthWrite:false}),ballG)
 cloud.b.renderOrder=8
 act(t=>{let z=u(t,i);tint17(f,shade17[v][i],z,v===2&&i<2?.285:.79)
 cloud.update(j=>{let w=(j+1)/28,d=z*.63*cos(j*7.1),s=z>0&&z<1?sin(pi*z)*(.085+.097*w):0;return [d*sin(j*17),1.34-z*w*1.18,d*cos(j*17),s,s*1.25,s]})})
 select(b,'样杯'+(i+1),'拖动比较同一时刻的三杯样品。',start)
 select(q,'滴管','上下拖动，分步滴加指示剂。',start)
 }
 tag(bowl,'取汁',1.28,.37,0,-83,-157);select(bowl,'取汁','拖动回看研取汁液和滴加。',start)
 focus('三杯显色',[0,1.38,1.19],.808,0,.22)
 extra.rows=t=>samples17.map((n,i)=>[['甲','乙','丙'][i]+' · '+n,read(t,i)])
 extra.diagram=t=>[...begin.map((_,i)=>u(t,i)),...begin.map((_,i)=>read(t,i))]
 extra.note=t=>v===0?(t<.75?'紫甘蓝浸出液分三次滴入，观察颜色扩散。':'同一批紫甘蓝汁在三杯中的颜色不同。'):v===1?'石蕊遇白醋变红，遇肥皂水变蓝。':'酚酞在白醋和中性食盐水中都保持无色。'
}
function doubleTest(){
 let o=setScene(0,10.3,7.83,3,-.124,.175),pairs=[[0,2],[0,1],[1,2]][v],bars=group(o)
 let pos=[-3.51,-1.43,1.43,3.51]
 plate(bars,0,0,9.7,2.346)
 for(let x of [-4.56,0,4.56]){cy(bars,steel,x,1.49,-.54,.139,2.53);cy(bars,brass,x,2.66,-.54,.207,.157)}
 for(let side of [-1,1]){
 let a=group(bars,side*2.47,2.37,0)
 for(let z of [-.746,.746])box(a,teal,0,0,z,4.48,.22,.189,.05)
 for(let x of [-2.16,0,2.16])box(a,teal,x,0,0,.157,.22,1.46,.05)
 panel(a,0,.05,.834,side===-1?'紫色石蕊':'无色酚酞',navy,2.35)
 }
 runPart(bars,'试管架',.28,0,.18,5,68)
 let f=(t,g)=>ease(t,.194+.343*g,.407+.345*g)
 for(let [i,x] of pos.entries()){
 let j=pairs[i%2],g=i>>1
 hoop(bars,brass,x,2.424,0,.702,.07);cy(bars,rubber,x,.331,0,.62,.171)
 let tube0=vial(o,x,.37,0,.627,4.173,'tube'),q=fluid(tube0,.58,2.843,0xc9edf7,.25,.048,true)
 let source=dropper17(o,x,4.901,0,3.23,g?0xd3e5ef:0x844bbb,.111+.343*g,.193+.343*g)
 act(t=>tint17(q,shade17[g+1][j],f(t,g),g&&j!==2?.29:.75))
 panel(bars,x,.604,.804,samples17[j],teal,1.61)
 select(tube0,'试管','点按更换组合，拖动观察滴入过程。')
 select(source,'试剂滴管','拖动回看滴加顺序。',start)
 }
 let reading=(t,g)=>f(t,g)<.75?'待观察':pairs.map(j=>ink17[g+1][j]).join(' ／ ')
 focus('液面与管底',[0,2.25,0],.659,.02,.24)
 extra.diagram=t=>[...pairs,f(t,0),f(t,1),reading(t,0),reading(t,1)]
 extra.rows=t=>[['样品顺序',pairs.map(i=>samples17[i]).join(' ／ ')],['石蕊',reading(t,0)],['酚酞',reading(t,1)]]
}
function paperTest(){
 let o=setScene(2,10.61,7.692,1.25,-.051,.593)
 let guess=dial('比色游标',1,14,6,' 格'),ref=[3,7,10][v],q=t=>ease(t,.54,.71)
 let card0=group(o,.67,.962,-.73);card0.rotation.x=-.58
 box(card0,ivory,0,.63,0,7.85,3.075,.16,.083)
 card(card0,0,1.76,.091,7.568,.655,'pH   标 准 比 色 卡　 ·　 课 堂 示 例','#0c4c56','#ffffff',.62)
 let position=i=>(i-7.5)*.531
 for(let i=1;i<=14;i++){
 let x=position(i)
 let p=card(card0,x,.656,.102,.473,1.225,'',ph17[i-1]);card(card0,x,-.26,.102,.509,.444,String(i),'#f9f7e9','#162c33',.72)
 select(p,'色格 '+i,'点按选中这一格。',()=>{halt();guess.set(i)})
 }
 let cursor=group(card0);for(let d of [-1,1]){
 box(cursor,black,.274*d,.38,.166,.049,2.009,.082,.02)
 box(cursor,black,0,.383+.998*d,.166,.584,.055,.083,.02)}
 box(cursor,teal,0,-.673,.221,.481,.279,.173,.05)
 guided(cursor,'比色游标',guess,'格')
 act(()=>cursor.position.x=position(guess()))
 let well=vial(o,-3.999,0,.32,.862,1.875,'beaker')
 fluid(well,.785,1.235);panel(well,0,.546,.931,samples17[v],navy,1.57)
 select(well,'待测液','点按更换待测液，拖动回放取样。')
 let tray=group(o,.507,.279,1.841);tray.rotation.x=-.189
 box(tray,mtl(0xf9fcfa,.293),0,.153,0,6.505,.268,2.421,.135);contact(o,.507,0,1.841,8.5,4.4)
 let strip=box(tray,mtl(0xf5c856),0,.318,.117,4.521,.04,1.139,.011)
 for(let i of [-1,1])box(tray,mtl(0xf8e2aa),i*2,.344,.12,.095,.011,1.102)
 let blot=group(tray,0,.349,.117)
 for(let j=0;j<2;j++){
 let disk=mesh(blot,new T.CircleGeometry(j?.405:.456,70),new T.MeshBasicMaterial({color:ph17[ref-1],transparent:true,opacity:j?1:.6,toneMapped:false}),0,.002*j,0);disk.rotation.x=-pi/2
 let u=disk.geometry.attributes.position;for(let i=1;i<u.count;i++){let r=.945+rand()*.088;u.setXY(i,u.getX(i)*r,u.getY(i)*r)}}
 let stick=stirred(o,-4,1,.32,3.6);let droplet=ball(stick,glassMat(.73,0x7bc3ef),0,-.047,0,.088,.12,.09)
 act(t=>{let h=ease(t,.208,.455);stick.position.set(lerp(-4,.51,h)+2.96*ease(t,.569,.804),2.38-1.557*sin(pi*ease(t,.043,.302))-1.747*ease(t,.43,.553)+1.923*ease(t,.559,.752),lerp(.32,1.947,h));stick.rotation.z=-.306-.34*h+.38*ease(t,.571,.804);droplet.visible=t>.087&&t<.565;blot.scale.setScalar(max(.0001,q(t)))})
 runPart(stick,'玻璃棒',1.02,0,0,36,-83);select(strip,'试纸','拖动查看色斑扩散。',start)
 focus('试纸与比色卡',[.525,1.27,.853],.663,0,.846)
 let match=t=>q(t)<.95?'先点样':guess()===ref?'匹配 · '+nature17(ref):guess()<ref?'向右再比':'向左再比'
 extra.diagram=t=>[ref,guess(),q(t),match(t)]
 extra.rows=t=>[['试纸',q(t)>.95?'已显色':'等待显色'],['所选色格',String(guess())],['比对',match(t)]]
 extra.note=t=>q(t)<.95?'把试纸放在白瓷板上，玻璃棒蘸液点样。':guess()===ref?'色格相符，估读 pH 约为 '+ref+'。':'点选色卡或调节游标，找出与色斑最接近的一格。'
}
