function model(){switch(k){case 0:return curve4();case 1:return silk4();case 2:return salt4();case 3:return lookup4();case 4:return merge4();case 5:return pick4()}}
function acidity4(x){
 const diff=.01*(x-10)/(10+x),root0=sqrt(diff*diff+4e-14)
 return diff<0?14+Math.log10((root0-diff)/2):-Math.log10((root0+diff)/2)
}
const solute4=x=>x<.000001?'NaOH':abs(x-10)<.000001?'NaCl':x<10?'NaCl、NaOH':'NaCl、HCl'
function curve4(){
 const o=setScene(0,12.188,7.769,3.164,-.076,.172),x=-3.179,limit=(v+1)*5,vol=t=>limit*ease(t,.088,.906)
 let tray=plate(o,x,0,4.669,3.562,navy)
 let cup=vial(tray,0,.31,.226,1.378,3.068,'plain')
 let graduations=group(cup);graduations.rotation.y=-.55
 for(let n=5;n<=25;n++){
  let z=.138+.0958*n
  box(graduations,navy,.025,z,1.392,n%5?.146:.285,.011,.013)
  if(!(n%5))card(graduations,-.287,z,1.366,.302,.176,n+'','#e7efe9','#153645',.87)
 }
 card(graduations,-.131,2.783,1.387,.411,.235,'mL','#e7efe9','#153645',.783)
 let fill=fluid(cup,1.303,2.6,0xa7d9ef,.418)
 let stem=group(tray,0,.305,-.77)
 cy(stem,chrome,-1.807,2.926,0,.088,5.934)
 for(let h of [3.602,5.163]){
  cy(stem,green,-1.808,h,0,.167,.358)
  rod(stem,chrome,[-1.793,h,0],[.722,h,.393],.064)
  screw(stem,-1.799,h,.153,.068,'z')
 }
 let inlet=group(stem,-.62,3.127,.883)
 cy(inlet,glassMat(.35),0,1.44,0,.222,2.473)
 cy(inlet,glassMat(.52),0,.118,0,.052,.275)
 hoop(inlet,steel,0,.213,0,.216,.027)
 let sol=cy(inlet,glassMat(.584,0x9cd9e7),0,1.49,0,.188,2.219)
 for(let j=0;j<21;j++)box(inlet,navy,-.035,.417+.106*j,.239,j%5?.118:.271,.017,.024)
 hoop(inlet,brass,0,2.688,0,.223,.022)
 cy(inlet,al,0,.16,0,.098,.604,'x');cy(inlet,wine,.354,.16,0,.144,.201,'x')
 let bead=ball(inlet,glassMat(.67,0xc2e6ff),0,0,0,.096,.124,.096)
 panel(inlet,.032,2.994,.158,'稀盐酸',teal,1.733)
 let probe=group(tray,.713,1.029,.374)
 cy(probe,navy,0,2.517,0,.18,1.306);cy(probe,ivory,0,1.133,0,.128,1.733);cy(probe,graphite,0,.277,0,.169,.558)
 for(let i=0;i<7;i++)hoop(probe,steel,0,2.943-i*.062,0,.181,.013)
 ball(probe,glassMat(.55),0,-.064,0,.134)
 tube(o,graphite,[[x+.713,4.136,.374],[-2.26,5.576,-.32],[-.99,5.782,-.63],[-.386,4.672,-.721],[.186,3.362,-.677]],.05)
 let pt=group(o,2.558,.002,-.434)
 plate(pt,0,.095,6.33,2.13,green)
 for(let s of [-1,1]){box(pt,steel,s*2.139,1.041,0,.221,1.65,.463,.04);cy(pt,brass,s*2.139,.377,0,.365,.139)}
 box(pt,navy,0,3.459,.02,6.203,4.591,.47,.127)
 box(pt,steel,0,3.459,.251,5.925,4.263,.098,.06)
 let board=group(pt,0,3.461,.312)
 let X=u=>-2.322+.292*u,Y=u=>-1.51+.227*u
 let tex=inkTex(1536,1080,(c,w,h)=>{
  c.fillStyle='#f9f9eb';c.fillRect(0,0,w,h)
  c.translate(w*.5,h*.5);c.scale(w/5.797,-h/4.05)
  function line(x,y,X,Y,col='#9ea9aa',w=.011){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function lbl(x,y,s,sz=.174){c.save();c.translate(x,y);c.scale(.003,-.003);c.fillStyle='#14394c';c.font='bold '+sz/.003+'px Arial';c.textAlign='center';c.fillText(s,0,0);c.restore()}
  for(let n of [0,2,5,7,10,12,14]){line(X(0),Y(n),X(17),Y(n),n===7?'#368785':'#bbc9c9',n===7?.021:.009);lbl(-2.545,Y(n)-.056,n)}
  for(let n of [0,5,10,15]){line(X(n),Y(0),X(n),Y(14));lbl(X(n),-1.797,n)}
  lbl(-2.571,1.74,'pH');lbl(2.493,-1.796,'mL')
  line(X(0),Y(0),X(17),Y(0),'#1d4053',.022)
  line(X(0),Y(0),X(0),Y(14),'#1d4053',.022)
  for(let i=1;i<=680;i++){let u=i/40;line(X(u-.025),Y(acidity4(u-.025)),X(u),Y(acidity4(u)),'#c63e27',.035)}
 })
 mesh(board,new T.PlaneGeometry(5.797,4.05),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,0,.011)
 let bar=box(board,teal,0,.082,.031,.02,3.21,.024)
 let point=ball(board,teal,0,0,.085,.095),loop=ring(board,orange,0,0,.117,.147,.029)
 for(let i of [0,1,2]){
  let z=5*(i+1),a=group(board,X(z),Y(acidity4(z)),.095)
  ball(a,graphite,0,0,0,.063)
  let b=group(a,[0,.321,.028][i],[.381,.204,.346][i],.009)
  box(b,v===i?teal:navy,0,0,0,.416,.416,.052,.021)
  card(b,0,0,.033,.398,.398,'ABC'[i],i===v?'#08746a':'#173946','#ffffff',.758)
  select(b,'曲线 '+'ABC'[i]+' 点','点按跳到这一站，拖动回看。',()=>{setOption(i);seek(1)})
 }
 displayAt(pt,-1.509,.854,.869,2.798,.647,t=>num(vol(t),2)+' mL')
 displayAt(pt,1.522,.854,.869,2.708,.647,t=>'pH '+acidity4(vol(t)).toFixed(2),'#a5fff5')
 panel(tray,0,.36,1.796,'NaOH 起始液',navy,2.653)
 act(t=>{
  let u=vol(t),ph=acidity4(u),h=.0958*(10+u)
  fill.a.scale.y=h/2.6;sol.scale.y=1-u*.058;sol.position.y=.32+1.109*sol.scale.y
  bead.position.y=-(2.984-h)*((u*2.1)%1)**2;bead.visible=t>.092&&t<.905
  point.position.set(X(u),Y(ph),.086);loop.position.set(X(u),Y(ph),.148);bar.position.x=X(u)
 })
 select(board,'曲线屏','拖动回读曲线，点按换终点。')
 runPart(cup,'反应杯',1.619,-.125,.16,-68,-79)
 select(probe,'pH 探头','探头浸在液体中，点按看读数。',start)
 select(inlet,'加液器','拖动查看体积，点按换站。')
 focus('曲线读数',[2.567,3.101,-.046],.614,.019,.028)
 extra.diagram=t=>[vol(t),acidity4(vol(t)),solute4(vol(t)),'ABC'[v],limit]
 extra.rows=t=>[['已加盐酸',num(vol(t))+' mL'],['模型 pH',acidity4(vol(t)).toFixed(2)],['溶质',solute4(vol(t))]]
 extra.note=t=>t<.904?'NaOH + HCl = NaCl + H₂O。橙圈跟随本次加液体积，折线显示完整参照。':(['A 点还剩 NaOH，溶液显碱性。','B 点恰好中和，25 ℃ 理想模型中 pH＝7。','C 点盐酸过量，NaCl 仍在溶液中。'][v])
 extra.micro=t=>{
  let x=vol(t),ps=[['Na',-3.141,1.37,.213,.938,.235],['Na',-2.787,-.037,.162,.943,.218]]
  for(let j=0;j<2;j++){
   let r=ease(x,5*j+.147,5*j+4.993),made=x>=5*(j+1)
   let ox=j?2.985-.58*r:-.832+.794*r,oy=1.287-.391*r
   ps.push([made?'W':'OH',ox,made?oy-.133:oy,.13,.947,.088])
   ps.push(['HI',j?3.23-1.098*r:1.362-1.732*r,-1.402+1.443*r,.082,x<=5*j||made?0:1,.092])
  }
  for(let i=0;i<3;i++)ps.push(['Cl',[-3.048,-1.018,.993][i],[-1.578,-1.36,-1.307][i],.079,x>5*i?1:0,.137])
  ps.push(['HI',3.007,-1.287,0,x>10?1:0,.183])
  return {title:'反应去向',particles:[0,4,6,3,2,5,1,7,8,9].map(i=>ps[i]),keys:['Na','OH','Cl','HI','W'],wet:true,text:'粒子分批示意。H⁺ 和 OH⁻ 结合成水，Na⁺ 保留。'}
 }
}


function silk4(){
 const o=setScene(1,11.765,6.751,2.016,-.176,.387)
 const dark=mat(0x663320,.024,.69,{roughnessMap:rough,bumpMap:rough,bumpScale:.035}), glaze=new T.MeshPhysicalMaterial({color:0x22716a,metalness:.26,roughness:.194,clearcoat:1})
 let bench=plate(o,0,0,10.64,4.433,dark)
 for(let i of [0,1]){
  let x=i?3.559:-3.559,a=group(bench,x,.292,-.254)
  lathe(a,glaze,0,0,0,[[0,0],[.79,.02],[.935,.319],[1.079,.673],[1.133,1.264],[1.103,1.325],[1.044,1.298],[.996,.764],[.932,.738],[0,.728]])
  for(let h of [.33,1.263])hoop(a,brass,0,h,0,h>.5?1.116:.951,.029)
  if(v!==i+1)bed(a,.959,.956,167,i?graphite:powder,.147)
  panel(bench,x,.469,1.868,v===i+1?'空钵':i?'草木灰':'贝壳灰',green,2.422)
  select(a,i?'草木灰钵':'贝壳灰钵','点按去掉这一种原料，或恢复两种原料。',()=>setOption(v===i+1?0:i+1))
  if(i===0){
   let shell=group(a,-.306,.09,1.376);shell.rotation.x=-1.25
   for(let k=0;k<23;k++){
    let s=(k/22-.5)*1.694
    let b=ball(shell,k%2?paper:mtl(0xe4c7af),sin(s)*.334,cos(s)*.389,.162*cos(s),.072,.532,.127)
    b.rotation.z=-s
   }
  }else{
   let silk=mtl(0xffe3a2)
   for(let n of [0,1]){
    let spool=group(a,n?.689:-.485,.473,1.437)
    cy(spool,oak,0,0,0,.145,.915)
    for(let s of [-1,1])cy(spool,oak,0,.387*s,0,.44,.102)
    for(let k=0;k<24;k++)hoop(spool,silk,0,(k-12)*.027,0,.352,.039)
   }
  }
 }
 let vat=vial(bench,0,.316,0,1.744,2.873,'plain')
 let liquid=fluid(vat,1.652,2.353,0xf8dda6,.487)
 let mix=t=>ease(t,.209,.464),dust=t=>v===0?ease(t,.226,.513):0,fall=t=>ease(t,.515,.844),collect=t=>ease(t,.864,1)
 for(let n of [0,1]){
  let x=n?1:-1
  let pot=group(bench,x*2.863,4.03,-.536)
  lathe(pot,glaze,0,0,0,[[0,0],[.589,.128],[.62,1.165],[.659,1.229],[.581,1.194],[.522,.241],[0,.143]])
  hoop(pot,brass,0,1.201,0,.632,.03)
  ring(pot,glaze,.586*x,.75,0,.359,.069)
  let F=t=>v===n+1?0:mix(t)
  act(t=>{let u=F(t);pot.visible=t<.52&&v!==n+1;pot.rotation.z=x*(.319+1.145*sin(pi*ease(t,.075,.546)))})
  stream(bench,[[1.642*x,3.756,-.536],[1.072*x,3.412,-.536],[.776*x,2.196,-.536],[.725*x,1.367,-.536]],F,glassMat(.62,0xe4ecec),.085)
 }
 let cloud=seedMesh(vat,721,mat(0xfefdf4,.02,.781,{transparent:true,opacity:.756}),new T.DodecahedronGeometry(1,0)),p0=range(721,()=>[rand()*TAU,sqrt(rand())*1.538,rand(),rand()])
 cloud.b.renderOrder=8
 let ladle=group(vat,.454,1.884,.367)
 let scoop=lathe(ladle,dark,0,0,0,[[0,.055],[.339,.115],[.456,.282],[.489,.487],[.447,.512],[.39,.275],[.25,.163],[0,.13]])
 let filtrate=fluid(ladle,.393,.21,0x97cee1,.562,.211)
 rod(ladle,dark,[.358,.385,0],[1.623,1.724,-.104],.088,.132)
 act(t=>{
  let d=dust(t),f=fall(t),lift=collect(t)
  liquid.a.scale.y=.324+mix(t)*(v?.283:.542)-.027*lift
  liquid.m.color.set(0xbadce9).lerp(col(0xffffff),d*(1-f))
  liquid.m.opacity=.31+.436*d*(1-f);cloud.b.visible=d>.001
  if(d>.001)cloud.update(j=>{
   let [a,r,y,q]=p0[j],w=a+sin(pi*f)*.768*y,sz=d*(.047+.086*q)
   return [sin(w)*r,.244+y*(1.696-1.411*f),cos(w)*r,sz,sz*.836,sz]
  })
  ladle.visible=t>.734;ladle.position.y=(v?1.071:1.695)+1.48*(1-ease(t,.743,.851)+lift);filtrate.a.visible=t>.841
 })
 for(let h of [.186,2.846])hoop(vat,brass,0,h,0,1.761,.039)
 panel(bench,0,.444,2.136,'澄清液相混',navy,2.709)
 runPart(vat,'观察缸',1.136,-.688,0,-58,-81)
 select(ladle,'取液勺','点按回到取液时刻。',()=>seek(1))
 focus('上清液与沉淀',[0,1.855,.127],.422,.071,.251)
 extra.diagram=t=>[mix(t),dust(t),fall(t),collect(t)]
 extra.rows=t=>[['贝壳灰',v===1?'未用':t<.221?'取澄清液':'已用'],['草木灰',v===2?'未用':'已用'],['新沉淀',dust(t)>.07?'CaCO₃':'未见'],['新生成的碱',t<.52?'待观察':v?'无 KOH':'KOH']]
 extra.note=t=>t<.203?'贝壳灰先与水反应。本幕从两种原料各自的澄清液开始。':v?'只用一种灰的澄清液，缺少另一种反应物。':'K₂CO₃ + Ca(OH)₂ = CaCO₃↓ + 2KOH。观察沉降后的液相。'
}
function salt4(){
 let o=setScene(0,11.536,7.49,2.516,-.051,.389)
 let plate0=plate(o,0,0,10.084,4.559,green)
 let first=t=>v===2?0:ease(t,.146,.382),last=t=>v?0:ease(t,.551,.845),names=['NaCl','NaHCO₃','Na₂CO₃']
 for(let i=0;i<3;i++){
  let x=(i-1)*3.146,node=group(plate0,x,.951,-.797)
  cy(node,navy,0,-.352,0,1.24,.662)
  cy(node,steel,0,-.138,0,1.261,.243)
  hoop(node,brass,0,-.486,0,1.239,.025)
  let cup=vial(node,0,0,0,1.145,2.495,'plain'),l=fluid(cup,1.08,1.751,0xafd8ec,.422)
  let powder4=bed(cup,.924,.193,302,snow,.135)
  let bubbles4=seedMesh(cup,99,glassMat(.559),ballG);bubbles4.b.renderOrder=9
  act(t=>{
   let z=first(t);l.a.visible=z>.001;l.a.scale.y=z
   powder4.scale.setScalar(1-ease(z,.17,.997));bubbles4.b.visible=i>0&&t>.167&&t<.595&&v!==2
   if(bubbles4.b.visible)bubbles4.update(j=>{
    let h=(t*4.01+j*.257)%1,r=.033+.069*(j%5)/5,up=z*(1-ease(t,.379,.596))
    return [.789*sin(j*11.938),.169+h*1.516*z,.756*cos(j*11.938),r*up]
   })
  })
  let cap=pipette(node,0,2.861,0);cap.scale.setScalar(.822);cap.rotation.z=(i-1)*.12
  let drop=ball(node,glassMat(.776),0,0,0,.117,.158,.117)
  act(t=>{let f=first(t);cap.visible=t<.458&&v!==2;drop.visible=f<1&&f>.006;drop.position.y=2.873-(2.624-1.65*f)*((f*6)%1)**2})
  let slot=group(plate0,x,.285,1.303)
  box(slot,navy,0,.467,0,2.758,.931,1.237,.048)
  displayAt(slot,0,.666,.622,2.524,.389,t=>['甲','乙','丙'][i]+'  '+(first(t)<.5?'遇酸待查':i?'产气':'无气泡'))
  displayAt(slot,0,.209,.622,2.534,.389,t=>v?'—':last(t)<.93?'另取样受热':i===1?'受热 · 产气':'受热 · 无气泡','#acefff')
  for(let j of [0,1,2,3]){
   let led=cy(slot,green,(j-1.5)*.539,.974,.487,.072,.059)
   act(t=>led.material=last(t)>j/4&&i===1?orange:teal)
  }
  displayAt(slot,0,1.198,-.08,2.26,.48,t=>last(t)>.99?names[i]:'甲乙丙'[i])
  select(node,'甲乙丙'[i]+' 号样','拖动回看气泡，点按减少一条证据。')
  select(slot,'样品记录','点按选择一种证据组合。')
 }
 runPart(plate0,'检验架',2.836,-.311,-.618,-85,-44)
 focus('遇酸气泡',[0,2.271,-.739],.825,.024,.259)
 extra.diagram=t=>[first(t),last(t),names]
 extra.rows=t=>[['遇酸产气',first(t)>.466?'乙、丙':'未查'],['受热产气',last(t)>.93?'乙':'未查'],['可确定',last(t)>.99?'三包':first(t)>.89?'仅甲':'暂无']]
 extra.note=t=>last(t)>.99?'甲是 NaCl，乙是 NaHCO₃，丙是 Na₂CO₃。下排为另取样的受热记录。':first(t)>.49?'甲未见气泡。乙、丙仅凭这一条证据仍无法区分。':'三份白盐为氯化钠、碳酸钠、碳酸氢钠。先按现象推断。'
}


const saltRows4=['AgNO₃','Ba(NO₃)₂','NaNO₃'],saltCols4=['NaCl','Na₂SO₄','NaNO₃'],grid4=['难微溶','溶难溶','溶溶溶'],pos4=['Ag⁺','Ba²⁺','Na⁺'],neg4=['Cl⁻','SO₄²⁻','NO₃⁻']
function lookup4(){
 const o=setScene(0,11.87,7.213,2.821,.069,.203),idx=dial('阴离子列',1,3,v===1?2:1,'列'),col=()=>idx()-1
 let code=()=>grid4[v][col()],cond=()=>code()==='微',ppt=()=>code()==='难',at=t=>ease(t,.492,.822),fall=t=>ease(t,.667,.989)
 let tray=plate(o,-3.046,0,4.413,3.97)
 let a=vial(tray,.13,.295,.12,1.378,2.838,'plain'),fill=fluid(a,1.31,2.182,0xb5deef,.381)
 let part=seedMesh(a,817,snow,ballG),dots=range(817,i=>[sqrt(rand())*1.219,TAU*rand(),rand(),rand()])
 part.b.renderOrder=4
 cy(tray,steel,-1.704,2.914,-.45,.092,5.28);cy(tray,graphite,-1.704,.41,-.45,.235,.328)
 for(let h of [3.922,5.102]){rod(tray,chrome,[-1.704,h,-.45],[.166,h,.05],.069);cy(tray,navy,-1.704,h,-.45,.173,.394);screw(tray,-1.704,h,-.28,.099,'z')}
 let top=group(tray,.131,3.149,.115)
 lathe(top,glassMat(.3),0,0,0,[[.069,.01],[.082,.439],[.331,.571],[.667,.972],[.733,1.23],[.733,2.21],[.792,2.283],[.709,2.284],[.691,1.21],[.633,1.003],[.286,.603],[.051,.488],[.038,.01]])
 let left=cy(top,glassMat(.54,0xb2dceb),0,1.639,0,.68,1.07)
 cy(top,glassMat(.456,0xb2dceb),0,.847,0,.263,.548,'y',.632)
 cy(top,chrome,0,.295,0,.131,.786,'x');cy(top,green,.472,.295,0,.223,.199,'x')
 for(let h of [1.152,2.213])hoop(top,brass,0,h,0,.735,.031)
 stream(top,[[0,.061,0],[.011,-.723,0],[0,-1.626,0]],t=>cond()?0:at(t))
 displayAt(top,0,1.612,.763,2.159,.626,t=>saltCols4[col()])
 panel(tray,.113,.404,1.989,saltRows4[v],teal,2.414)
 let pending=group(a,0,1.44,1.287)
 box(pending,navy,0,0,0,2.793,1.481,.107,.083)
 card(pending,0,.266,.071,2.603,.624,'Ag₂SO₄  微溶','#163744','#ffda91',.725)
 card(pending,0,-.335,.072,2.598,.532,'浓度未给 · 待定','#163744','#ebf3ee',.627)
 let frame=plate(o,2.493,-.248,6.387,2.415,green)
 for(let s of [-1,1]){box(frame,chrome,s*2.378,.932,0,.236,1.569,.322);cy(frame,brass,s*2.378,.318,0,.357,.123)}
 box(frame,navy,0,3.269,0,6.298,4.451,.392,.122)
 panel(frame,0,5.645,.072,'室温  ·  溶解性表节选',teal,3.39)
 const X=i=>-2.247+1.5*i,Y=i=>4.876-1.055*i
 card(frame,X(0),Y(0),.209,1.397,.856,'阳 / 阴','#b1cdd1','#153749',.477)
 for(let row=0;row<3;row++){
  let b=group(frame,X(0),Y(row+1),.24)
  card(b,0,0,.016,1.381,.931,pos4[row],row===v?'#08736d':'#dbe6e0',row===v?'#fffdf0':'#143544',.547)
  select(b,'阳离子 '+pos4[row],'点按将左侧硝酸盐换成这一行。',()=>setOption(row))
 }
 for(let i=0;i<3;i++){
  let b=group(frame,X(i+1),0,.241)
  for(let j=-1;j<3;j++){
   let cj=group(b,0,Y(j+1),0),layers=range(3,n=>card(cj,0,0,.013,1.396,.929,j<0?neg4[i]:grid4[j][i],['#fcf9ea','#bde8df','#ffd276'][n],'#153743',j<0?.481:.591))
   act(t=>{let n=j===v&&i===col()?2:j===v||i===col()?1:0;layers.forEach((a,k)=>a.visible=k===n)})
  }
  select(b,'阴离子 '+neg4[i],'点按换列，查看杯中和交叉格的判断。',()=>idx.set(i+1))
 }
 let product=()=>ppt()?(v?'BaSO₄↓':'AgCl↓'):cond()?'待定':'无沉淀'
 displayAt(frame,0,.702,.862,4.963,.696,t=>t<.487?'查表  '+pos4[v]+' / '+neg4[col()]:code()+'  ·  '+product())
 act(t=>{
  let q=cond()?0:at(t),u=fall(t)
  left.scale.y=1-q*.937;left.position.y=1.107+left.scale.y*.535
  pending.visible=cond()
  fill.a.scale.y=.66+.34*q;fill.m.opacity=.358+(ppt()?.251*q*(1-u):0)
  part.b.visible=ppt()&&q>.003
  if(part.b.visible)part.update(i=>{let [r,f,h,s]=dots[i],x=f+.342*t*s;return [r*cos(x),.205+h*((1-u)*(1.217+.626*q)+.162*u)+.149*(1-r)*u,r*sin(x),(.045+.044*s)*ease(q,0,h+.01)]})
 })
 runPart(a,'反应杯',1.139,.179,.227,-61,-77)
 select(top,'滴液器','点击切换硝酸盐，拖动回看判读。')
 focus('交叉格',[2.473,3.269,-.033],.628,.002,.031)
 extra.diagram=t=>[v,col(),code(),t>.49?product():'待判',at(t)]
 extra.rows=t=>[['配对钠盐',saltCols4[col()]],['交叉格',pos4[v]+' / '+neg4[col()]],['室温',code()],['沉淀',t<.49?'待判':product()]]
 extra.note=t=>cond()?'Ag₂SO₄ 微溶。暂不混合，先补充浓度、体积等条件。':ppt()?'本题用量足够。'+(v?'Ba²⁺ 和 SO₄²⁻':'Ag⁺ 和 Cl⁻')+' 结合，出现白色沉淀。':'两份溶液中没有能结合生成难溶物的离子。'
}


const inflow4=['NaOH','Na₂CO₃','NaCl'],yields4=['水','水和 CO₂','无新物质']
function merge4(){
 let o=setScene(2,10.916,7.157,3.029,-.119,.211),frame=plate(o,0,0,9.455,3.237,navy)
 let flow=t=>ease(t,.125,.723),event=t=>ease(t,.286,.605),out=t=>ease(t,.611,.954)
 for(let s of [-1,1]){
  let x=s*3.403,b=group(frame,x,0,-.317),m=s<0?teal:wine
  cy(b,chrome,.773*s,3.169,-.277,.104,5.662)
  cy(b,graphite,.773*s,.44,-.277,.284,.311)
  for(let h of [4.212,5.604]){
   cy(b,steel,.773*s,h,-.277,.174,.359)
   rod(b,steel,[.773*s,h,-.277],[.031,h,-.277],.081);hoop(b,m,0,h,0,.796,.052)
   screw(b,.773*s,h,-.084,.078,'z')
  }
  let tube0=group(b,0,3.378,0)
  lathe(tube0,glassMat(.28),0,0,0,[[.132,0],[.134,.315],[.798,.791],[.798,2.499],[.847,2.539],[.843,2.604],[.736,2.603],[.736,.815],[.095,.336],[.095,0]])
  cy(tube0,glassMat(.514,0xbce9f2),0,.583,0,.109,.507,'y',.719)
  let half=cy(tube0,glassMat(.469,0xbce9f2),0,1.52,0,.716,1.402)
  panel(tube0,0,1.494,.809,s===-1?inflow4[v]:'稀盐酸',m,2.093)
  let tap=group(tube0,0,.163,0)
  cy(tap,chrome,0,0,.179,.18,.764,'z');cy(tap,m,0,0,.601,.204,.14,'z')
  box(tap,m,0,0,.689,.813,.161,.158,.054)
  let pts=[[x,3.378,-.317],[x,3.078,-.317],[2.812*s,2.921,-.289],[1.721*s,3.433,-.18],[.951*s,3.485,-.096],[0,2.975,.025]]
  tube(frame,glassMat(.35),pts,.148);stream(frame,pts,flow,glassMat(.706,0xb4daed),.087)
  act(t=>{let u=flow(t);half.scale.y=1-u*.91;half.position.y=.818+.701*half.scale.y;tap.rotation.z=(ease(t,.051,.131)-ease(t,.698,.779))*pi/2})
  select(tube0,s===-1?'左储液管':'盐酸管',s===-1?'点按更换待检溶液。':'点按播放或暂停，拖动看两路汇流。',s===-1?undefined:start)
 }
 let a=vial(frame,0,.295,.145,1.458,2.304,'plain'),fill=fluid(a,1.388,1.691,0xa4d5e9,.441)
 let joint=group(frame,0,2.917,.052)
 cy(joint,steel,0,0,0,.224,.404);hoop(joint,brass,0,.172,0,.22,.03)
 cy(joint,glassMat(.368),0,-.31,0,.133,.327)
 stream(joint,[[0,-.327,0],[0,-.971,0],[0,-2.358,0]],t=>ease(t,.203,.756),glassMat(.714,0xb8ddec),.095)
 let rising=seedMesh(a,118,glassMat(.757,0xe4faff),ballG),sc=range(118,i=>[rand()*.991,TAU*rand(),rand(),rand()])
 rising.b.renderOrder=15
 act(t=>{
  let u=ease(t,.213,.766),r=ease(t,.288,.473)*(1-ease(t,.778,.99))
  fill.a.scale.y=.081+.916*u;fill.a.visible=u>.001
  rising.b.visible=v===1&&r>.005
  if(rising.b.visible)rising.update(i=>{let [x,f,s,l]=sc[i],h=(s+3.41*t)%1;return [x*cos(f)+.053*sin(11*h),.298+1.58*u*h,x*sin(f),(.037+.041*l)*r*sin(pi*h)**.41]})
 })
 displayAt(frame,0,.361,1.69,3.236,.559,t=>flow(t)<.001?'等待汇流':event(t)<.747?'混合中':v===1?'有气泡':'未见气泡')
 runPart(a,'汇流室',1.862,-.326,0,-79,-51)
 select(joint,'汇流接头','拖动回看汇流，点按换溶液。')
 focus('汇流处',[0,2.534,0],.569,.082,.308)
 extra.diagram=t=>[inflow4[v],flow(t),event(t),yields4[v],out(t)]
 extra.rows=t=>[['左管',inflow4[v]],['混合后',event(t)<.738?'待观察':v===1?'曾有气泡':'无气泡'],['新生成',event(t)>.939?yields4[v]:'待判断']]
 extra.note=t=>event(t)<.854?'比较有无气泡，再到微观窗核对哪些离子留下。':['H⁺ + OH⁻ = H₂O。没有气泡也能发生反应。','2H⁺ + CO₃²⁻ = H₂O + CO₂↑。这里用足量的酸。','各离子仍在溶液里，没有发生相应的复分解反应。'][v]
 extra.micro=t=>{
  let r=event(t),s=out(t),ps=[['Na',-3.259+.487*r,1.42,0,1,.161],['Cl',3.298-.488*r,-1.489,.094,1,.116]]
  if(v===1)ps.push(['Na',-3.232+.389*r,-1.453,0,1,.211],['Cl',3.275-.456*r,1.483,0,1,.137])
  if(v===2)ps.push(['Cl',-2.283+1.474*r,-.797,0,1,.267],['HI',2.123-.995*r,1.168,0,1,.265])
  else if(r<.993){
   ps.push([v?'C3':'OH',-2.181+1.764*r,0,0,1,.087],['HI',2.111-1.646*r,v?.883:.152,.061,1,.064])
   if(v===1)ps.push(['HI',1.876-1.4*r,-.833,.21,1,.068])
  }else{
   ps.push(['W',v?-.716:-.161,v?-1.052:-.215,.076,1,.163])
   if(v)ps.push(['G',.823,.365+s*1.393,-.054,.95,.081])
  }
  return {title:'粒子去向',wet:true,particles:ps,keys:[['Na','Cl','HI','OH','W'],['Na','Cl','HI','C3','W','G'],['Na','Cl','HI']][v],text:['H⁺ 与 OH⁻ 合成水。','两个 H⁺ 和一个 CO₃²⁻ 生成水和 CO₂。','两份溶液都带入 Cl⁻，混合后各离子保留。'][v]}
 }
}


const fert4=['KNO₃','KH₂PO₄','(NH₄)₂SO₄'],needs4=['N、K','P、K','N'],fertName4=['硝酸钾','磷酸二氢钾','硫酸铵']
function pick4(){
 let o=setScene(1,11.286,6.67,2.601,-.092,.219),n=dial('货号',1,3,1,'号'),idx=()=>n()-1,pull=t=>ease(t,.185,.657)
 extra.inherit=true
 let a=plate(o,0,0,10.427,4.859)
 for(let z of [-2.193,2.193])box(a,steel,0,.295,z,10.217,.071,.084,.02)
 for(let i=0;i<3;i++){
  let x=(i-1)*3.304,lane=group(a,x,0,0)
  for(let j=-7;j<=7;j++)cy(lane,steel,0,.431,j*.282,.13,2.945,'x',.13,20)
  for(let s of [-1,1]){box(lane,graphite,1.483*s,.391,0,.124,.314,4.225,.027);box(lane,brass,1.483*s,.568,0,.061,.037,4.186,.015)}
  let sack=group(lane,0,.575,-.623),tone=['#156355','#285074','#974420'][i],dye=mat(parseInt(tone.slice(1),16),.03,.56)
  let tex=inkTex(1024,640,(c,w,h)=>{
   c.fillStyle='#f7edcd';c.fillRect(0,0,w,h)
   c.fillStyle=tone
   c.fillRect(0,79,w,40);c.fillRect(0,510,w,61);c.fillRect(0,581,w,7)
   for(let u of [0,512,1024]){
    c.beginPath();c.moveTo(u-147,441);c.lineTo(u-147,334);c.quadraticCurveTo(u,124,u+147,334);c.lineTo(u+147,441);c.closePath();c.fill()
    c.save();c.translate(u,225);c.fillStyle='#f5f0da'
    for(let s of [-1,1]){c.beginPath();c.ellipse(20*s,42,11,25,-s*.97,0,TAU);c.fill()}
    c.fillRect(-3,45,6,31);c.restore()
    c.fillStyle='#fffbe9';c.textAlign='center';c.font='bold 42px Microsoft YaHei';c.fillText(fertName4[i],u,355,281)
    c.font='bold 48px Arial';c.fillText(fert4[i],u,419,274)
    c.font='bold 24px Microsoft YaHei';c.fillText('养   分   核   对     /     0'+(i+1),u,550,218)
    c.fillStyle=tone
   }
   c.fillStyle='#69482016'
   for(let u=1;u<w;u+=4)c.fillRect(u,0,1,h)
   for(let y=1;y<h;y+=4)c.fillRect(0,y,w,1)
  })
  let shell=new T.CylinderGeometry(1,1,1,72,49,false),pts=shell.attributes.position
  for(let j=0;j<pts.count;j++){
   let u=pts.getX(j),q=pts.getZ(j),h=pts.getY(j)+.5,s=sin(pi*h),pleat=(.039+.031*abs(u))*sin(u*14+8.3*h+i)*abs(2*h-1)**3.2
   pts.setXYZ(j,u*(1.312+.076*s-.034*h)+.031*sin(h*9+i),h*4.117+.058*sin(u*7.1+i)*h**5,q*(.074+.77*(s**.59)+.34*(1-h)**4+pleat))
  }
  shell.computeVertexNormals()
  mesh(sack,shell,mat(0xffffff,.006,.732,{map:tex,bumpMap:tex,bumpScale:.014,side:T.DoubleSide}),0,0,0)
  box(sack,dye,0,4.105,0,2.642,.139,.191,.052)
  for(let j=0;j<24;j++)box(sack,paper,-1.203+.104*j,4.114,.1,.064,.019,.012)
  contact(sack,0,.008,0,3.754,2.966)
  select(sack,'货袋 '+(i+1),'点按选这袋，拖动检查成分。',()=>n.set(i+1))
  let led=ball(lane,orange,-1.098,.401,2.428,.125)
  panel(lane,0,.396,2.46,'0'+(i+1)+'  '+fertName4[i],navy,1.902)
  act(t=>{let match=i===idx();sack.position.z=-.79+(match?pull(t)*1.984:0);led.material=match?(t>.793&&i===v?teal:orange):graphite})
 }
 let header=group(a,0,5.525,-1.347)
 for(let s of [-1,1]){cy(header,steel,2.583*s,-2.373,-.455,.071,5.418);cy(header,brass,2.583*s,0,-.247,.098,.518,'z')}
 panel(header,-1.603,0,0,'需  '+needs4[v],teal,2.364)
 displayAt(header,1.189,0,0,3.298,.615,t=>t<.794?'选取 0'+n()+' 号':v===idx()?'养分符合':'重新核对')
 select(header,'领料单','点按换下一张领料单，保留选中货号。')
 focus('成分复核',[0,2.586,.1],.355,.003,.061)
 extra.near=()=>[(idx()-1)*3.304,2.572,pull(p)*1.984-.314,.345,.022,.04]
 extra.diagram=t=>[v,idx(),needs4[v],needs4[idx()],pull(t)]
 extra.rows=t=>[['订单',needs4[v]],['选中',fert4[idx()]],['三要素中',needs4[idx()]],['核对',t<.79?'待核':idx()===v?'符合':'不符']]
 extra.note=t=>t<.791?'只在 N、P、K 中核对。题中要求刚好满足给出的养分种类。':idx()===v?fertName4[idx()]+'符合。实际用肥还需测土和核定用量。':v===2?'只补氮时还要排除带入钾或磷的选项。':'成分与订单不符。检查是漏了一项，还是多了一项。'
}

