// 活动 8。位置、颜色、液位和解释全部取自同一进度。
function model(){
 switch(k){
 case 0:return tileLab()
 case 1:return paperLab()
 case 2:return ironLab()
 case 3:return blueLab()
 case 4:return saltLab()
 case 5:return limeLab()
 }
}
function rack26(o,X,positions,r,h,z=0){
 let a=group(o,X,0,z),w=positions.at(-1)-positions[0]+2*r+1.09
 plate(a,0,0,w,r*2+1,green)
 for(let s of [-1,1]){
  let x=s*(w/2-.204)
  cy(a,steel,x,h*.36,.01,.069,h*.72)
  for(let t of [.366,h*.69])cy(a,brass,x,t,.01,.115,.138)
 }
 box(a,oak,0,h*.69,-r-.126,w-.21,.168,.198,.045)
 let holes=positions.map(x=>{
  cy(a,rubber,x,.328,0,r*.66,.088)
  hoop(a,steel,x,.37,0,r*.67,.031)
  hoop(a,brass,x,h*.69,0,r+.044,.044)
  hoop(a,steel,x,h*.69-.077,0,r+.037,.019)
  let b=vial(a,x,.336,0,r,h,'tube')
  return b
 })
 return {a,holes}
}
function drip26(a,x,y,z,get,depth,clr=0xbdddef,ang=.25,size=.86,n=3){
 let g=group(a,x,y,z),q=pipette(g,0,0,0,-.22)
 cy(q,glassMat(.67,clr),0,.789,0,.072,.891)
 q.scale.setScalar(size);q.rotation.z=ang
 let bead=ball(g,glassMat(.81,clr),0,0,0,.1,.15,.1);bead.renderOrder=13
 act(t=>{let f=get(t),d=(f*n)%1;g.visible=f>.001&&f<.999
  q.position.y=.295*(1-sin(pi*f));bead.position.y=q.position.y*(1-d)-depth*d*d
  bead.scale.set(.103,.17-.05*d,.103).multiplyScalar(size)
 })
 return g
}
function color26(obj,tint,alpha){
 for(let a of [obj.m,obj.rim.material,obj.top.material])a.color.copy(tint)
 obj.m.opacity=alpha
}
function blueLab(){
 let o=setScene(2,8.52,6.88,2.8,-.12,.203)
 let {a,holes:[tube0]}=rack26(o,0,[0],.807,4.41)
 let sln=fluid(tube0,.765,2.625,0x128cde,.67,.045,true)
 let clear=col(0x2aadef),startCol=col(0x158fcf)
 let make=t=>v===2?0:ease(t,.148,.368),acid=t=>v===1?0:ease(t,.579,.882),add=t=>ease(t,.578,.869)
 let left=t=>make(t)*(1-acid(t))
 let base=drip26(o,-.07,4.83,0,t=>v===2?0:ease(t,.068,.359),1.93,0xbbdef0,.49,.84,4)
 let acidP=drip26(o,.05,4.83,0,t=>ease(t,.493,.887),1.754,0xe2eff6,-.53,.84,6)
 for(let [i,x] of [-2.14,2.14].entries()){
  let g=group(o,x,0,-.31)
  linen(g,0,0,2.19,2.16,i?0x8a5444:0x175450,.013)
  let jar=bottle(g,0,.209,0,.891,2.43,i?(v===1?'蒸馏水':'稀盐酸'):'氢氧化钠',i?(v===1?'H₂O':'HCl'):'NaOH 溶液',i?0x7b3920:0x145a67,i?wine:green)
  ball(jar,i?wine:green,0,2.59,0,.215,.426,.215)
  if(v===2&&!i)g.visible=false
  select(g,i?'后加液体':'碱液','点按更换对照组，拖动看滴加顺序。',()=>setOption(i?(v===1?0:1):v===2?0:2))
 }
 for(let g of [acidP,base])select(g,'胶头滴管','拖动回看液滴到达液面的时刻。',start)
 panel(a,0,.336,1.29,'CuSO₄',navy,1.87)
 let clusters=range(212,i=>[TAU*rand(),.571*sqrt(rand()),rand(),rand(),rand()])
 // 一大一小两层细絮在同一位置聚合、沉降和溶解。
 for(let [j,clr] of [0x55c6ff,0x157cd6,0x79daff].entries()){
 let skin=mat(clr,.024,.76,{bumpMap:rough,bumpScale:.031,transparent:true,opacity:[.37,.39,.24][j],depthWrite:false})
 let floc=seedMesh(tube0,clusters.length,skin,new T.IcosahedronGeometry(1,0))
 floc.b.renderOrder=8
 act(t=>{
  let u=make(t),d=acid(t),settle=ease(t,.34,.86)
  floc.update(i=>{
   let [an,r,s,w,l]=clusters[i],z=.028+.134*w,amt=ease(u,s*.78,s*.78+.21)*(1-ease(d,(1-l)*.72,(1-l)*.72+.28))
   let h=.247+r*r*.96+l*(.93+.79*(1-settle))+(1-u)*.7*(1-l)
   return [r*cos(an+t*.72)+.053*cos(j*2.1),h+.13*sin(an+7*t)*(1-settle)+.037*j,r*sin(an+t*.72)+.062*sin(j*2.1),z*amt,z*(.369+.79*l)*amt,z*.847*amt,an,l+j,s]
  })
 })
 }
 act(t=>{color26(sln,startCol.clone().lerp(clear,.62*left(t)+.31*add(t)),.58-.28*left(t)-.06*add(t));sln.a.scale.y=1+.048*make(t)+.126*add(t)})
 runPart(tube0,'试管',1.7,0,0,-93,-52)
 tag(a,'2 mL 硫酸铜',3.03,0,0,104,-57)
 focus('絮状沉淀',[0,1.46,0],.38,-.08,.088)
 extra.diagram=t=>[make(t),add(t),left(t),acid(t)]
 extra.rows=t=>[['第一步',v===2?'不加碱':make(t)>.02?'加 NaOH':'待加碱'],['第二步',add(t)>.02?v===1?'加水':'加稀盐酸':'未加入'],['蓝色沉淀',left(t)>.008?acid(t)>.01?'逐渐溶解':'出现':make(t)>.3?'已溶解':'无'],['液相','蓝色']]
 extra.note=t=>v===2?'只在硫酸铜溶液中加入稀盐酸，本组不产生蓝色沉淀。':t<.159?'在澄清的蓝色溶液中找固体。':t<.614?'CuSO₄ + 2NaOH = Cu(OH)₂↓ + Na₂SO₄。沉淀与蓝色液相可以同时存在。':v===1?'加水后仍有蓝色固体。可与加酸组在同一时刻比较。':'Cu(OH)₂ + 2HCl = CuCl₂ + 2H₂O。沉淀溶解，液相仍呈蓝色。'
 extra.micro=t=>{
  let m=make(t),d=acid(t),s=left(t),particles=[['Cu',lerp(-2.08,0,s),.041,-.11,1.2,.083],['Cu',-3.295,-1.253,.313,.88,.41]]
  for(let a of [-1,1]){
   let x=lerp(2.185,.53,m),y=a*lerp(1.202,.693,m)
   let meet=d>=.744&&v===0
   particles.push([meet?'W':'OH',x+(meet?ease(d,.744,1)*1.71:0),y+(meet?a*ease(d,.744,1)*.541:0),.185*a,v!==2&&m>.004?.971:0,.04,a*1.7])
   particles.push(['HI',lerp(3.875,.83,v===2?d*.366:ease(d,0,.75)),a*lerp(1.52,.67,d),0,d>.012&&!meet?.88:0,.14])
  }
  return {title:'反应局部',keys:['Cu','OH','HI','W'],wet:true,particles,text:v===2?'缺少 OH⁻，铜离子仍分散。':m<.01?'仅显示参与反应的粒子，省略旁观离子。':d>.744?'H⁺ 与羟基形成水，铜离子重新分散。':'Cu²⁺ 与 OH⁻ 按 1∶2 聚集。'}
 }
}

function well26(g,x,y,z,r,tint,get,depth=.52){
 let a=group(g,x,y,z)
 a.scale.setScalar(r)
 lathe(a,ivory,0,0,0,[[0,.035],[.42,.04],[.652,.092],[.738,.19],[.811,.247],[.9,.245],[.945,.19],[.973,-.006]])
 hoop(a,snow,0,.243,0,.854,.024)
 let dr=glassMat(.47,0xc0e0e8),pool=lathe(a,dr,0,0,0,[[0,.037],[.411,.045],[.643,.099],[.742,.179],[.711,.17],[0,.176]])
 pool.renderOrder=7
 let wave=hoop(a,glassMat(.66),0,.195,0,.736,.022),swirl=seedMesh(a,20,glassMat(.84,tint),ballG)
 wave.renderOrder=9;swirl.b.renderOrder=10
 act(t=>{
 let f=get(t)
 dr.color.copy(col(0xb6dce6)).lerp(col(tint),f);dr.opacity=.397+depth*f
 swirl.b.visible=f>0&&f<1
 if(swirl.b.visible)swirl.update(i=>[cos(i*7+f*4)*f*.518,.187,sin(i*7+f*4)*f*.518,.108*sin(f*pi),.012,.14*sin(f*pi)])
 })
 return a
}
function tileLab(){
 let o=setScene(1,10.7,7.88,1.026,-.058,.877)
 linen(o,0,0,9.685,6.22,0x214c59,-.026)
 const holes=['稀硫酸','稀盐酸','氢氧化钙','氢氧化钠'],shades=[0xc30d37,0x194eb3,0xe4ebea,0xe0176b]
 let used=i=>v===0||v===i+1
 let prog=(t,i,j)=>used(i)?ease(t,.075+.197*j,.237+.197*j):0
 let count=(t,i)=>range(4,j=>+(prog(t,i,j)>.708)).reduce((a,b)=>a+b)
 for(let i=0;i<2;i++){
 let a=group(o,(i-.5)*4.655,.184,0)
 let slab=box(a,paper,0,.216,0,4.352,.391,5.577,.133)
 select(slab,'白瓷点滴板','点按更换滴加组，拖动回到显色前。')
 let nm=['石蕊','酚酞'][i]
 card(a,0,.419,-2.389,2.307,.537,nm+'溶液',i?'#9f2a53':'#583475','#ffffff',.763).rotation.x=-pi/2
 for(let j=0;j<4;j++){
 let x=j%2===0?-.982:.982,z=j<2?-1.078:1.072,shade=shades[i*2+floor(j/2)]
 let well=well26(a,x,.399,z,.941,shade,t=>ease(prog(t,i,j),.62,1),i===1&&j<2?.06:.497)
 let tag0=card(a,x,.42,z+1.012,1.84,.482,holes[j],j<2?'#215663':'#21405b','#ffffff',.766);tag0.rotation.x=-pi/2
 select(well,holes[j]+' · '+nm,'与另一块板的同一位置比较。',start)
 }
 let q=group(a),pipe=pipette(q,0,0,0,-.19)
 cy(pipe,i?glassMat(.56):mtl(0x593178),0,.8,0,.083,.871);pipe.rotation.z=(.5-i)*.82
 let drop=ball(q,i?glassMat(.88):mtl(0x58347a),0,0,0,.107,.168,.107)
 select(q,nm+'滴管','点按单独滴加，拖动观察显色。',()=>setOption(v?0:i+1))
 act(t=>{
 let j=clamp(floor((t-.041)/.197),0,3),u=prog(t,i,j),next=min(3,j+1),mov=ease(u,.685,1)
 let pt=h=>[h%2? .982:-.982,h>1?1.072:-1.078]
 let x=lerp(pt(j)[0],pt(next)[0],mov),z=lerp(pt(j)[1],pt(next)[1],mov),park=used(i)?ease(t,.813,.966):1
 q.position.set(lerp(x,i?1.38:-1.38,park),1.74-.426*sin(pi*u)+.098*park,lerp(z,-2.151,park))
 drop.position.y=-(q.position.y-.58)*ease(u,.19,.639);drop.visible=u>.124&&u<.635&&used(i)
 })
 if(i===0)runPart(a,'石蕊板',.41,-1.23,-2.388,-44,-40)
 else select(a,'酚酞板','拖动点滴板，按孔位核对显色。',start)
 }
 focus('四孔对位',[0,.563,0],.863,-.011,1.368)
 extra.diagram=t=>[count(t,0),count(t,1)]
 extra.rows=t=>[['石蕊 · 上排',count(t,0)>=2?'红色':'未完成'],['石蕊 · 下排',count(t,0)===4?'蓝色':'未完成'],['酚酞 · 上排',count(t,1)>=2?'无色':'未完成'],['酚酞 · 下排',count(t,1)===4?'红色':'未完成']]
 extra.note=t=>t<.785?'上排为两种稀酸，下排为两种碱液。看左右两块板上的对应孔。':v===0?'上排使石蕊变红，酚酞仍无色。下排使石蕊变蓝，酚酞变红。':(v===1?'右侧酚酞板':'左侧石蕊板')+'没有滴加指示剂，留作空白比较。'
}
function paperLab(){
 const o=setScene(1,10.224,7.548,1.16,-.096,.681),g=group(o,0,0,.386)
 linen(o,0,0,8.97,5.31,0x2b635d,.034)
 box(g,ivory,0,.38,.26,8.122,.402,3.414,.157)
 let base=[0xb51134,0x6b349c,0x1553b3][v],ref=[3,7,10][v],tint=['#a0223a','#d95130','#e88530','#e9ae43','#e1c845','#bcc648','#70b750','#32a76e','#19918a','#1876ad','#325cb0','#514495','#583277','#44235e'],cursor=dial('比色格',1,14,7,'',1)
 for(let i=0;i<3;i++){
  let jar=bottle(o,3.135*(i-1),.174,-1.886,.749,2.09,['白醋','食盐水','肥皂水'][i],'样 品   0'+(i+1),[0x8e4933,0x426774,0x395846][i],v===i?orange:green)
  select(jar,'样品 '+(i+1),'点按取一份新样品。',()=>setOption(i))
  if(i===v)tag(jar,'原液',1.69,0,0,63,-37)
 }
 let st=t=>ease(t,.13,.34),ph=t=>ease(t,.284,.477),spot=t=>ease(t,.641,.727)
 for(let i=0;i<2;i++){
 let x=-2.995+1.888*i
 let well=well26(g,x,.579,.247,.886,i?(v===2?0xcd1e61:0xd9eaf1):base,i?ph:st,(i&&v!==2)?.043:.54)
 select(well,i?'酚酞样':'石蕊样','同一种原液，分开检验。',start)
 card(g,x,.59,1.484,1.614,.541,i?'酚酞':'石蕊','#214958','#fff',.73).rotation.x=-pi/2
 drip26(g,x,1.63,.247,t=>ease(t,.027+.16*i,.276+.16*i),.88,i?0xbbdef0:0x672893,.34,.71)
 }
 box(g,paper,1.937,.66,.16,3.612,.107,2.658,.044)
 let strip=box(g,mtl(0xffe58b),1.939,.755,-.579,2.375,.063,.467,.027)
 let dot=ball(g,mtl(tint[ref-1]),1.98,.791,-.579,.247,.017,.199)
 act(t=>dot.scale.set(.243*spot(t),.017*spot(t),.186*spot(t)))
 let ruler=group(g,.222,.768,.228)
 for(let i=0;i<14;i++){
 let x=.129+.2426*i
 box(ruler,mtl(tint[i]),x,0,.029,.235,.042,.532)
 card(ruler,x,.032,.483,.227,.247,String(i+1),'#ffffff','#102e3b',.786).rotation.x=-pi/2
 }
 let handle=group(ruler)
 for(let z of [-.298,.359])box(handle,orange,0,.074,z,.31,.049,.058)
 for(let x of [-.141,.141])box(handle,orange,x,.074,.03,.044,.05,.696)
 ball(handle,teal,0,.05,.835,.134,.115,.132)
 act(()=>handle.position.x=.129+.2426*(cursor()-1))
 guided(handle,'比色游标',cursor,'')
 select(strip,'试纸','点按切换样品，回看玻璃棒点样。')
 let rod0=group(g),wand=stirred(rod0,0,0,0,3.04)
 rod0.rotation.z=-.775
 let tip=ball(rod0,glassMat(.65),0,0,0,.095)
 act(t=>{
 let f=ease(t,.392,.638),back=ease(t,.684,.861)
 rod0.position.set(1.984+back*.758,.821+1.46*(1-f)+.73*back,-.579-.615*(1-f)-.37*back)
 tip.visible=t<.687
 })
 runPart(rod0,'玻璃棒',.641,0,0,55,-39)
 select(g,'记录台','拖动回看分样、显色和点样。',start)
 focus('试纸色斑',[1.919,.741,.339],.389,.018,1.306)
 let desc=['酸性','中性','碱性'][v]
 extra.diagram=t=>[st(t),ph(t),spot(t),ref,cursor(),tint]
 extra.rows=t=>[['石蕊',st(t)>.8?['红','紫','蓝'][v]:'未滴'],['酚酞',ph(t)>.8?v===2?'红':'无色':'未滴'],['判断',ph(t)>.8?desc:'待显色'],['游标',spot(t)>.8?cursor()===ref?'相符 · pH '+ref:'第 '+cursor()+' 格':'待点样']]
 extra.note=t=>spot(t)<.8?'两孔各用一种指示剂。另取原液，用玻璃棒点在干试纸上。':cursor()===ref?'此样品估读 pH 约为 '+ref+'。广泛试纸只能粗测。':'请对照纸上的色斑，把游标移到最接近的一格。读数是课堂模拟值。'
}


function ironLab(){
 let o=setScene(0,10.14,8.924,3.63,-.104,.193)
 let {a,holes}=rack26(o,-2.028,[-1.177,1.177],.716,4.37)
 let change=t=>v===2?0:ease(t,.084,.395),bite=t=>v===0?ease(t,.448,.771):0
 let lift=(t,i)=>clamp((t-(i&&v===0?.771:v===2?.641:.401))/(i&&v===0?.229:.341))
 let height=(t,i)=>{let u=lift(t,i);return .155+1.18*(1-ease(t,0,.106))+4.376*ease(u,0,.29)-4.042*ease(u,.51,.74)+2.379*ease(u,.794,1)}
 let across=(t,i)=>ease(lift(t,i),.29,.51)*4.592
 let iron0=metal(0x667184,.324,.71)
 let warm=mat(0x904523,.147,.64,{bumpMap:rough,bumpScale:.126})
 for(let [i,g]of holes.entries()){
 let l=fluid(g,.671,2.723,0xccefff,.363,.031,true),n=group(g),bare=group(n)
 cy(bare,iron0,0,1.377,0,.178,2.013)
 cy(bare,iron0,0,.215,0,.02,.408,'y',.178)
 cy(bare,iron0,0,2.395,0,.335,.143)
 for(let j=0;j<6;j++)hoop(bare,iron,0,2.267-.041*j,0,.18,.013)
 let pat=seedMesh(n,517,warm,new T.IcosahedronGeometry(1,0)),sizes=range(517,()=>[rand(),rand(),rand(),rand()])
 let skins=group(n)
 cy(skins,rust,0,1.34,0,.205,2.043)
 let foam=seedMesh(g,60,glassMat(.478,0xdaf3ff),ballG)
 foam.b.renderOrder=9
 let fork=group(n,0,2.36,0)
 for(let s of [-1,1]){
  box(fork,steel,s*.154,.807,0,.084,1.673,.131,.029).rotation.z=s*.17
  box(fork,rubber,s*.269,.13,0,.071,.229,.126,.02)
 }
 cy(fork,iron,0,1.592,0,.099,.161,'z')
 act(t=>{
  let rem=change(t),rise=lift(t,i),loss=i?bite(t):0
  n.position.set(.011+across(t,i),height(t,i),.014);n.rotation.z=(i?1:-1)*(.086-.063*ease(rise,0,.243))
  fork.visible=rise>0;fork.scale.y=.556
  bare.scale.set(1-.235*loss,1-.046*loss,1-.235*loss)
  color26(l,col(0xc3ecfa).lerp(col(0xffd24e),rem),.228+.088*rem)
  skins.visible=rem<.356
  pat.b.visible=rem<1
  if(rem<1)pat.update(j=>{
   let [u,w,s,b]=sizes[j],an=92*u,f=.02+.085*b,rad=f*(1-ease(rem,.68*w,.69*w+.304))
   return [.198*sin(an),.353+2.005*s,.198*cos(an),rad,rad*1.26,rad,an,w,s]})
  foam.b.visible=!!i&&v===0&&t>.453&&t<.805
  if(foam.b.visible)foam.update(j=>{
   let u=(t*3.01+j*.1671)%1,r=(.023+.047*(j%8)/7)*ease(t,.451,.528)*(1-ease(t,.768,.805))
   return [(.255+.21*u)*cos(j*7.7)+.135,.553+2.16*u,.299*sin(j*7.7),r]
  })
 })
 panel(a,g.position.x,.342,1.212,v===2?(i?'乙 · 水':'甲 · 水'):i&&v===0?'乙 · 留在酸中':(i?'乙':'甲')+' · 锈去即取',i?navy:teal,2.045)
 select(n,i?'乙钉':'甲钉','拖动铁钉回看，点按切换处理方式。')
 select(fork,'镊子','切换取出时刻。')
 select(g,i?'乙管':'甲管','拖动回看，点按播放或暂停。',start)
 }
 for(let i of [0,1]){
  let x=2.564+(i?1:-1)*1.177
  let rinse=vial(o,x,0,.012,1.008,3.41)
  fluid(rinse,.94,2.646)
  panel(o,x,.416,1.01,(i?'乙':'甲')+' · 洗涤用水',teal,2.08)
  select(rinse,'洗涤用水','观察洗净后两枚铁钉的表面。',()=>seek(1))
 }
 runPart(a,'甲管',1.827,-1.18,0,-58,-74)
 focus('乙钉表面',[-.852,1.809,.048],.303,.063,.101)
 extra.near=()=>[-.852+across(p,1),1.612+height(p,1),.048,.354,.073,.132]
 extra.diagram=t=>[change(t),bite(t),lift(t,0),lift(t,1)]
 let state=(t,i)=>lift(t,i)>.915?'已洗净':lift(t,i)>.572?'洗涤中':lift(t,i)>.003?'提起中':'浸泡中'
 extra.rows=t=>[['介质',v===2?'水':'稀盐酸'],['锈层',change(t)>.989?'已除去':change(t)>.01?'变薄':'可见'],['甲钉',state(t,0)],['乙钉',bite(t)>.98?'铁芯受损':bite(t)>.005?'出现气泡':state(t,1)]]
 extra.note=t=>v===2?'水组在相同时间内未见明显除锈。':t<.514?'Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O。铁锈逐渐消失，溶液变黄。':v===1?'两枚都在去锈后及时取出。实验结束应洗净再比较。':'Fe + 2HCl = FeCl₂ + H₂↑。铁钉露出后继续与酸反应。提起后应洗净，图中表面损失已放大。'
}
function saltLab(){
 let o=setScene(2,10.18,7.688,2.808,-.262,.362)
 let {a,holes:[g]}=rack26(o,-2.993,[0],.572,3.97,.06)
 let neutral=t=>ease(t,.167,.371),transfer=t=>ease(t,.411,.597),boil=t=>v===2?0:ease(t,.653,.995)
 let deposit=t=>v!==0?0:ease(t,.842,1)
 let color=t=>v===1?0:ease(t,.043,.137)*(1-ease(t,.306,.368))
 let liquid=fluid(g,.517,1.746,0xef2c77,.536,.043,true)
 act(t=>{
  liquid.a.scale.y=1+.249*neutral(t)-.57*ease(transfer(t),.06,.29)
  color26(liquid,col(0xc1e9f1).lerp(col(0xd60953),color(t)),.316+.37*color(t))
  g.rotation.z=v!==1?.045*sin(t*108)*sin(neutral(t)*pi):0
 })
 panel(a,0,.39,1.12,v===1?'蒸馏水':'NaOH + 酚酞',teal,1.97)
 let acid=drip26(o,-3.096,4.48,0,t=>v===1?0:ease(t,.121,.355),2.12,0xe4edf3,.39,.736,4)
 select(acid,'稀盐酸','拖动看红色褪去。',start)
 select(g,'试管','拖动回看酚酞显色和褪色。',start)
 let dish=group(o,1.13,0,0)
 plate(dish,0,0,4.581,3.493,navy)
 let flame=lamp(group(dish,0,.288,0),0,0)
 let rod0=group(dish,1.917,0,-.606)
 cy(rod0,iron,0,2.807,0,.094,5.117)
 cy(rod0,brass,0,3.283,0,.177,.334)
 cy(rod0,brass,0,.455,0,.231,.373)
 box(rod0,steel,-.218,3.284,0,.667,.188,.248,.043).rotation.y=.31
 disk(rod0,.049,3.255,.26,.178)
 hoop(dish,iron,0,3.226,0,1.467,.071)
 let pan=lathe(dish,ivory,0,2.778,0,[[0,.011],[.515,.012],[.956,.13],[1.246,.251],[1.482,.553],[1.62,.84],[1.711,.895],[1.712,.96],[1.609,.968],[1.37,.528],[1.206,.344],[.875,.206],[.434,.131],[0,.122]])
 hoop(dish,paper,0,3.728,0,1.683,.049)
 tube(dish,ivory,[[-1.61,3.72,-.341],[-1.886,3.76,0],[-1.61,3.72,.341]],.059)
 let pool=group(dish,0,2.922,0),aq=lathe(pool,glassMat(.562,0x98d5ea),0,0,0,[[0,0],[.698,.057],[1.174,.218],[1.359,.432],[1.291,.429],[0,.413]])
 let smoke=group(dish,0,3.342,0)
 vapor(smoke,0,1.115,t=>sin(boil(t)*pi)*.943,45)
 let salt=group(dish,0,2.926,0)
 crystals(salt,.794,0,deposit,false,snow,136)
 act(t=>{
  let u=ease(transfer(t),.797,.997)*(1-boil(t))
  flame.visible=v!==2&&t>.643&&t<.958
  pool.visible=u>.006;pool.scale.set(.421+.579*u,u,.421+.579*u)
 })
 let bulb=pipette(o,0,0,0,.191)
 let sample=cy(bulb,glassMat(.52,0x88c6df),0,.94,0,.082,1)
 act(t=>{
  let f=transfer(t)
  bulb.visible=t>.393&&t<.637
  bulb.position.set(lerp(-2.993,1.13,ease(f,.338,.734)),stages(f,[4.588,2.481,4.528,4.711,4.193,4.681]),.033)
  sample.visible=f>.196&&f<.873
 })
 let bead=ball(o,glassMat(.783),1.131,3.996,0,.131,.17,.131)
 act(t=>{let f=transfer(t);bead.visible=f>.739&&f<.976;bead.position.y=4.053-.788*((f-.739)*12.67%1)})
 panel(dish,0,.281,1.717,v===2?'不加热':'取样 1 mL',teal,2.18)
 runPart(dish,'蒸发皿',3.426,0,0,60,-64)
 select(pan,'白瓷蒸发皿','拖动观察水分减少，点按播放。',start)
 select(flame.parent,'灯座','比较加热和不加热时的剩余物。')
 select(bulb,'转移样品','拖动回看取样与转移。',start)
 tag(g,'先观察颜色',1.68,0,0,-49,-65)
 focus('皿内物质',[1.13,3.23,0],.482,-.227,1.032)
 extra.diagram=t=>[color(t),neutral(t),transfer(t),boil(t),deposit(t)]
 extra.rows=t=>[['试管',color(t)>.02?'红色':'无色'],['取样',transfer(t)>.901?'1 mL':'待转移'],['加热',v===2?'不加热':t>.958?'停止':t>.643?'加热中':'未开始'],['皿中',deposit(t)>.015?'白色固体':boil(t)>.998?'无可见固体':transfer(t)>.91?'液体':'待取样']]
 extra.note=t=>v===1?'取等体积蒸馏水作对照，蒸发后没有可见的白色固体。':t<.386?'向加了酚酞的碱液中缓慢滴加稀盐酸，观察颜色。':v===2?'不加热，短时内没有可见固体析出。':'NaOH + HCl = NaCl + H₂O。取褪色后的样液蒸发，观察是否有固体留下。'
}


function limeLab(){
 const o=setScene(2,8.653,6.472,2.757,-.072,.236),{a,holes}=rack26(o,0,[-1.206,1.206],.754,4.05)
 const first=t=>ease(t,.029,.237),pink=t=>ease(t,.234,.37),add=t=>ease(t,.464,.693),acid=t=>add(t)*[1,0,.472][v],solids=(t,i)=>clamp(1-.11*first(t)-.082*add(t)-(i?.871*acid(t):0)),dye=(t,i)=>pink(t)*(i?1-ease(acid(t),.883,.986):1)
 for(let [i,b] of holes.entries()){
  let x=b.position.x
  let liquid=fluid(b,.702,2.522,0xcce1ea,.351,.066,true)
  // 在有色液相之后、外层玻璃之前绘制粉末，保留透过液体时的轻微染色。
  let lime=mat(0xfffdf4,.02,.62,{transparent:true,opacity:.89,depthWrite:true,emissive:0x24231f,roughnessMap:rough,bumpMap:rough,bumpScale:.012})
  let powder0=seedMesh(b,270,lime,new T.IcosahedronGeometry(1,0)),params=range(270,i=>[sqrt(rand())*.561,rand()*TAU,rand(),rand(),rand()])
  powder0.b.renderOrder=8
  let addTube=drip26(o,x,4.553,.013,t=>ease(t,.423,.662),2.436,0xd5e7ed,i?-.24:.24,.713,6)
  let firstTube=drip26(o,x,4.556,0,t=>ease(t,.001,.231),3.411,0xc9e3f3,i?-.31:.31,.685,5)
  drip26(o,x,4.577,0,t=>ease(t,.202,.342),2.908,0xbfdfea,i?-.24:.24,.685,2)
  for(let obj of [addTube,firstTube])select(obj,'滴管','比较等体积液体的作用。',start)
  act(t=>{
   let stir1=sin(pi*ease(t,.168,.33)),stir2=sin(pi*ease(t,.552,.826)),f=first(t),s=add(t),r=solids(t,i),sw=stir1+stir2,e=dye(t,i)
   liquid.a.visible=f>.003
   liquid.a.scale.y=.48*f+.52*s
   b.rotation.z=sw*.056*sin(112*t)
   color26(liquid,col(0xd4e8eb).lerp(col(0xe31b66),e),.28+.22*e)
   lime.color.set(0xfffdf4).lerp(col(0xffe1e7),e)
   powder0.update(j=>{
    let [rad,an,h,vv,v2]=params[j],u=an+sw*sin(t*10+j)*1.349,d=rad*(1-.13*sw),part=ease(r,vv*.849,.129+vv*.849),size=part*(.043+.067*v2)
    return [d*cos(u),.135+.91*d*d+(1-.503*d)*h*.631*r+sw*vv*(.452+1.056*s),d*sin(u),size,size*.87,size,an,h,j]
   })
  })
  panel(a,x,.346,1.256,i&&v!==1?'乙 · 稀盐酸':(i?'乙':'甲')+' · 水',i&&v!==1?navy:teal,1.923)
  select(b,i?'乙管':'甲管','点按改变追加试剂，拖动观察振荡后管底。')
  let jar=bottle(o,(i?1:-1)*3.127,0,-.48,.736,2.39,i&&v!==1?'稀盐酸':'水',i&&v===2?'较低浓度':'追加 1 mL',i&&v!==1?0x834026:0x1c5967,i&&v!==1?red:teal)
  select(jar,i?'乙管试剂':'甲管试剂','两管追加的体积相等。',()=>setOption(i?(v+1)%3:1))
 }
 runPart(a,'振荡后静置',2.015,0,0,0,-67)
 focus('管底粉末',[0,1.198,.02],.462,-.01,.111)
 extra.diagram=t=>[first(t),add(t),dye(t,0),dye(t,1),solids(t,0),solids(t,1)]
 function detail(t,j){return (dye(t,j)>.02?'红色':'未显红')+' · '+(solids(t,j)>.02?'有固体':'无固体')}
 extra.rows=t=>[['甲管',detail(t,0)],['乙管',detail(t,1)],['乙管追加',add(t)>.99?['足量酸','水','不足量酸'][v]:'尚未加完']]
 extra.note=t=>t<.39?'粉末等量，分别加水振荡，再滴酚酞。':t<.703?'各再加 1 mL 液体。除了颜色，还要看白色固体。':v===0?'Ca(OH)₂ + 2HCl = CaCl₂ + 2H₂O。加足量酸后，乙管固体消失，酚酞褪色。':v===1?'两管都加水。此用量下仍有固体，液相均呈碱性。':'酸量不足，乙管仍有剩余固体。溶液仍能使酚酞显红色。'
}

