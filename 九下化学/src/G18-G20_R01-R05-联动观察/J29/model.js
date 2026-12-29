// G19 · 第十一单元。两台热压机用同一时钟驱动，链段与样条共享形变函数。
function model(){[hydrogen29,blade29,press29,thread29,pick29,plant29][k]()}
function press29(){
 let o=setScene(4,10.286,6.794,2.327,-.09,.251)
 let hot=t=>max(ease(t,.055,.213)*(1-ease(t,.373,.538)),v===1?0:ease(t,.662,.779)*(1-ease(t,.946,.999)))
 let push=t=>max(ease(t,.123,.313)*(1-ease(t,.522,.643)),v===2?0:ease(t,.746,.922))
 let bend=t=>.493*ease(t,.224,.409)+(v===0?.53*ease(t,.791,.943):0)
 let stage=t=>t<.054?'起始':t<.376?'加热':t<.555?'冷却':t<.663?'撤压':v===1?'冷压':t>.975?'冷却':v===2?'仅再热':'再热压'
 let sample=t=>bend(t)>.953?'再成型':hot(t)>.748?'软化':bend(t)>.472?'保留弯曲':'平直'
 plate(o,0,0,9.384,2.826,navy)
 for(let i of [0,1]){
  let a=group(o,(i-.5)*4.551,.284,0),body=i?orange:teal
  box(a,iron,0,.177,0,4.351,.346,2.41,.07)
  box(a,body,0,3.748,-.123,4.208,.296,1.987,.055)
  for(let f of [-1,1]){
   for(let z of [-.843,.843]){
    let x=f*1.922
    cy(a,steel,x,1.977,z,.081,3.38)
    for(let h of [.423,3.501,3.927])cy(a,h>3.9?brass:iron,x,h,z,.142,.175,'y',.142,6)
   }
   let x=f*1.475
   box(a,navy,x,1.05,0,.343,1.412,1.37,.058)
   cy(a,steel,x,1.72,0,.203,1.57,'z')
   for(let z of [-.822,.822]){
    cy(a,brass,x,1.72,z,.116,.148,'z')
    cy(a,iron,x,1.72,z+.023,.076,.157,'z',.076,6)
   }
  }
  // The polymer is a single closed, changing mesh. Support rollers stay fixed.
  let stock=paint(i?0xc16628:0x1fbba9)
  let geo0=new T.BoxGeometry(3.544,.164,1.254,80,1,1)
  let strip=mesh(a,geo0,stock,0,2.005,0)
  let pos=geo0.attributes.position,flat=pos.array.slice()
  let section=(x,t)=>2.005-(i?0:bend(t))*Math.pow(cos(.5*pi*min(1,Math.abs(x)/1.5)),2)
  act(t=>{
   for(let j=0;j<pos.count;j++)pos.setY(j,flat[3*j+1]+section(flat[j*3],t)-2.005)
   pos.needsUpdate=true;geo0.computeVertexNormals();geo0.computeBoundingSphere()
  })
  let tool=group(a)
  cy(tool,steel,0,1.012,0,.177,1.707)
  cy(tool,chrome,0,.489,0,.26,.179)
  cy(tool,iron,0,.268,0,.267,1.404,'z')
  cy(tool,brass,0,.268,.741,.163,.124,'z')
  cy(tool,steel,0,.268,.823,.076,.077,'z',.076,6)
  cy(a,steel,0,3.706,0,.413,1.196)
  for(let y of [3.185,4.19])cy(a,navy,0,y,0,.48,.138)
  for(let h of [3.254,4.113])hoop(a,brass,0,h,0,.429,.037)
  tube(a,rubber,[[0,4.293,0],[0,4.437,-.189],[.72,4.356,-.318],[1.18,3.867,-.573]],.058)
  act(t=>tool.position.y=section(0,t)+.082+.485*(1-push(t)))
  let element=glow(0x741a08,.1)
  box(a,rubber,0,.402,0,2.299,.13,1.616,.022)
  for(let j=0;j<6;j++){
   cy(a,element,0,.529,j*.242-.621,.066,2.15,'x')
   for(let f of [-1,1])cy(a,paper,f*1.082,.529,j*.242-.621,.085,.149,'x')
  }
  act(t=>{let m=hot(t);element.color.set(0x48505b).lerp(col(0xff5217),m);element.emissive.set(0xff2e09);element.emissiveIntensity=m*1.46})
  let lamp0=put(a,new T.PointLight(0xff5d23,0,2.279),0,.752,.079)
  act(t=>lamp0.intensity=hot(t)*1.747)
  panel(a,0,.118,1.26,i?'乙 · 固化酚醛塑料':'甲 · 聚乙烯',i?navy:teal,3.22)
  displayAt(a,0,3.734,.975,2.018,.409,stage,'#ffdaad')
  select(a,i?'热固性样条':'热塑性样条','拖动看两次受热，点按改变第二次条件。')
  select(tool,i?'乙压头':'甲压头','点按播放或暂停，拖动看压头与试样接触。',start)
 }
 focus('压头与试样',[-2.277,1.949,0],.412,-.072,.127)
 extra.diagram=t=>[hot(t),push(t),bend(t),stage(t),sample(t)]
 extra.rows=t=>[['阶段',stage(t)],['压力',push(t)>.93?'加载':push(t)>.06?'调整中':'无'],['甲',sample(t)],['乙','不熔融']]
 extra.note=t=>t<.201?'选取已成型的试样。青色链彼此分开，橙色链之间有金色交联。':t<.657?'甲受热软化，冷却后撤压仍保留弯曲。乙在本条件下不发生热成型。':v===1?'冷压不产生同样的新弯曲，省略微小弹性形变。':v===2?'甲再次软化，但未施加新压力。模型忽略自重引起的下垂。':'甲可再热成型。乙的交联限制链间滑移，不能据此推断它耐任意高温。'
 extra.micro=t=>{
  let particles=[],links=[],d=bend(t),m=hot(t)
  for(let half of [0,1]){
   for(let j=0;j<4;j++){
    for(let n=0;n<7;n++){
     let id0=particles.length,drift=half?0:(j%2?1:-1)*(.45*d+.059*m*sin(t*14+j)),a=.54*n-.1*j
     particles.push([half?'PolyB':'PolyA',(half?2.345:-2.345)+(n-3)*.469+drift,(j-1.5)*.864+.111*sin(a*3)+.072*cos(j+4*n)+(half?0:.058*m*sin(t*17+n)),.476*sin(a+.71*j)+.12*sin(n*2),.914,0,0,0])
     if(n)links.push([id0-1,id0,false])
     if(half&&j>0&&n%4===1+j%2)links.push([id0-7,id0,true])
    }
   }
  }
  return {title:'链间移动',keys:['PolyA','PolyB'],particles,links,text:'一个球代表一小段链，金线表示交联。'}
 }
}


function hydrogen29(){
 const o=seascape(11.814,7.879,3.154,-.104,.214)
 extra.duration=current().duration;extra.more=current().help
 const power=[.723,1,0][v],quant=t=>[8,12,0][v]*ease(t,.128,.946)
 for(let n=0;n<4;n++){
  let x=-6.74+3.224*n,g=turbine(o,x,-.364,-9-n%2*1.48,power*.651)
  g.scale.setScalar(.687)
 }
 let rotor=group(o,-3.237,0,-.461)
 cy(rotor,orange,0,.333,0,.428,1.642,'y',.327)
 for(let j=0;j<4;j++)hoop(rotor,brass,0,.369+.202*j,0,.383-.009*j,.028)
 cy(rotor,paper,0,2.773,0,.249,3.493,'y',.126)
 cy(rotor,steel,0,4.539,0,.178,.163)
 box(rotor,ivory,0,4.746,-.165,.548,.446,1.284,.122)
 box(rotor,teal,0,4.696,-.216,.557,.15,1.236,.06)
 let hub=group(rotor,0,4.747,.533)
 for(let j=0;j<3;j++){
  let wing=group(hub)
  wing.rotation.z=j*TAU/3
  rod(wing,milk,[0,.124,0],[.062,.599,0],.086,.156)
  rod(wing,milk,[.062,.599,0],[-.128,1.97,.048],.156,.044)
  rod(wing,red,[-.128,1.97,.048],[-.151,2.139,.058],.044,.033)
  cy(wing,iron,0,.277,0,.113,.043)
 }
 ball(hub,paper,0,0,.079,.286,.286,.442)
 act(t=>hub.rotation.z=-.155-t*power*TAU*2.49)
 select(rotor,'风力发电机','拖动看发电过程，点按更改供电。')
 tag(rotor,'风电',4.735,0,.533,-43,-68)
 let line=group(o,.963,.122,.241)
 let mask0=group(line,1.166,.318,-.796)
 box(mask0,navy,0,2.619,0,4.432,4.362,.129,.107)
 for(let i of [-1,1]){cy(mask0,brass,i*2.126,2.412,0,.062,4.821);cy(mask0,steel,i*2.126,.121,0,.164,.232)}
 box(mask0,teal,0,4.78,0,4.491,.1,.202,.049)
 box(line,iron,0,.112,0,8.08,.274,3.536,.092)
 box(line,ivory,0,.252,0,8.131,.086,3.588,.028)
 for(let x of [-3.665,-.323,3.661])for(let f of [-1,1]){
   cy(line,teal,x,-.188,f*1.333,.191,.764)
   cy(line,brass,x,.011,f*1.333,.236,.099)
 }
 rail(line,-.157,.29,-1.659,7.761,11)
 let cabinet=group(line,-2.759,.29,.269)
 box(cabinet,teal,0,.804,0,1.466,1.611,1.204,.096)
 box(cabinet,milk,0,.804,.604,1.299,1.456,.052,.051)
 for(let j=0;j<4;j++)box(cabinet,steel,0,.264+j*.091,.65,.858,.046,.049)
 displayAt(cabinet,0,1.156,.682,1.113,.492,t=>power&&t>.102?'直流':'断开','#adffda')
 for(let j of [-1,1])cy(cabinet,j>0?red:navy,.36*j,1.699,0,.129,.196)
 tube(line,rubber,[[-4.141,.71,-.626],[-3.872,1.256,-.48],[-3.424,1.056,-.358],[-3.36,.925,.14]],.064)
 select(cabinet,'电源控制箱','点按选择供电状态，拖动改变进度。')
 const basin0=group(line,1.168,.297,.033)
 box(basin0,navy,0,.135,0,4.689,.272,2.292,.079)
 box(basin0,glassMat(.19),0,.776,0,4.445,1.09,2.195,.127).renderOrder=10
 box(basin0,glassMat(.344,0x72bfe2),0,.631,0,4.389,.836,2.127,.111).renderOrder=5
 for(let z of [-1.08,1.08])box(basin0,brass,0,1.303,z,4.422,.061,.059,.02)
 for(let i=0;i<2;i++){
  let x=(i-.5)*2.112,c=i?red:teal,g=group(basin0,x,0,0)
  cy(g,graphite,0,.514,0,.126,.509)
  let lead=group(line)
  tube(lead,i?cordR:cordB,[[-2.759+(i?.36:-.36),2.007,.269],[-2.286,2.287+i*.264,-.382],[-1.767,1.855+i*.247,-1.21],[-1.559,1.104,-1.242],[-1.384,.511,-1.191],[x+1.168,.49,-1.203],[x+1.168,.507,.033]],.052)
  let wall=lathe(g,glassMat(.232),0,0,0,[[.556,.537],[.556,4.389],[.521,4.479],[.427,4.513],[0,4.513],[0,4.473],[.467,4.438],[.513,4.349],[.513,.542]])
  wall.renderOrder=9
  hoop(g,chrome,0,4.482,0,.517,.045)
  for(let j=0;j<=12;j++){
   let y=4.344-.242*j
   box(g,navy,.261,y,.482,j%2?.179:.343,.021,.023)
   if(!(j%4))card(g,-.073,y,.566,.281,.211,j*2+'','#e2f5f5','#102a38',.861)
  }
  let level=fluid(g,.508,3.779,0x2888cc,.728,.567)
  level.m.metalness=.021;level.m.envMapIntensity=.133;level.m.roughness=.423;level.rim.material.opacity=.831;level.top.material.opacity=.658
  let bubbles=seedMesh(g,36,glassMat(.654),ballG)
  bubbles.b.renderOrder=8
  act(t=>{
   let h=3.779-.121*(i?1:2)*quant(t)
   level.a.scale.y=h/3.779
   bubbles.b.visible=power>0&&t>.111&&t<.956
   if(bubbles.b.visible)bubbles.update(j=>{
    let u=(t*2.83+j*.176)%1
    let r=(i&&j%2?0:.033+.036*(.5+.5*sin(j*6.1)))*min(1,u*9,8*(1-u))
    return [.318*sin(j*11+u*1.9)*u,.739+u*(h-.205),.291*cos(j*4+u)*u,r]
   })
  })
  panel(g,0,.228,1.188,i?'正极　＋':'负极　−',c,1.821)
  displayAt(g,0,.813,1.223,1.779,.46,t=>(i?quant(t):quant(t)*2).toFixed(1)+' mL',i?'#ffdbae':'#8effec')
  select(g,i?'正极集气管':'负极集气管','点按播放或暂停，拖动核对气柱。',start)
 }
 select(basin0,'水槽','拖动查看两侧集气量，点按播放。',start)
 focus('两侧液面',[2.131,3.117,.25],.504,.06,.083)
 extra.diagram=t=>[quant(t),power]
 extra.rows=t=>[['电源',!power||t<.105?'未接通':'已接通'],['负极',(quant(t)*2).toFixed(1)+' mL'],['正极',quant(t).toFixed(1)+' mL'],['体积比',quant(t)>.05?'2∶1':'—']]
 extra.note=t=>power===0?'本模型无其他电源或储能。风机停转，水不发生电解。':t<.146?'风机带动发电机，通过电源控制箱为水电解供电。':'负极生成 H₂，正极生成 O₂。同温同压下比较，体积值为课堂模拟。'
 extra.micro=t=>{
  let parts=[],u=ease(t,.151,.564)*(power?1:0),w=ease(t,.567,.923)*(power?1:0)
  if(u<1)parts=[['W',-2.714+1.609*u,.518,0,1.364,.08,.02],['W',2.714-1.609*u,-.518,.11,1.364,.08,2.932]]
  else parts=[['H2',-1.13-1.754*w,.891+.452*w,0,1.232,.072,.212],['H2',-.925-1.231*w,-1.083,.081,1.232,.059,-.24],['O2',1.507+1.343*w,.128,-.012,1.202,.046,.122]]
  return {title:'水的分解',keys:['W','H2','O2'],particles:parts,text:u<1?'放大两分子水。略去电极反应细节。':'按原子守恒，生成两个氢分子和一个氧分子。'}
 }
}

