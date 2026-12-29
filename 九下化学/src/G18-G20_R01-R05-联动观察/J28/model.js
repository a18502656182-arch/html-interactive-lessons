// 第十一单元课题一。用有实体参照的教学模型核对质量比例、部位和含量级别。
function model(){
 [body28,tissues28,label28,glucose28,meal28,leaflet28][k]()
}
function body28(){
 let o=setScene(1,9.74,6.14,2.38,-.138,.209),kg=dial('模型质量',40,70,50,' kg',5)
 extra.inherit=true
 let cols=[0x327fbe,0xcc5827,0x289072,0xc4b38c],words=['氧 O','碳 C','氢 H','其余'],portion=[61,23,10,6],mat0=cols.map(c=>paint(c))
 let body=group(o,-2.99,0,0)
 plate(body,0,0,2.67,2.392,navy);box(body,teal,0,.484,0,2.648,.459,2.14,.118)
 cy(body,steel,0,.749,0,1.04,.134);hoop(body,brass,0,.838,0,.969,.027)
 displayAt(body,-.265,.469,1.118,1.82,.442,()=>kg()+' kg')
 let knob=group(body,.937,.467,1.144)
 cy(knob,brass,0,0,0,.232,.148,'z');cy(knob,black,0,0,.063,.185,.187,'z')
 for(let j=0;j<18;j++)ball(knob,iron,.18*sin(j*pi/9),.18*cos(j*pi/9),.093,.023,.023,.062)
 box(knob,ivory,0,.092,.162,.026,.131,.016)
 guided(knob,'模型质量',kg,' kg',5)
 let bust=group(body,0,.815,0)
 let skin=mtl(0xb67c55),cloth=mtl(0x177887,.78),fabric=mtl(0x243951,.74)
 for(let sign of [-1,1]){
   let s=sign
   box(bust,ivory,.258*s,.112,.046,.416,.209,.712,.098)
   box(bust,navy,.258*s,.067,.052,.434,.08,.736,.039)
   ball(bust,fabric,.232*s,.912,-.012,.201,.879,.205)
   cy(bust,fabric,.233*s,.954,-.006,.234,1.5,'y',.148)
   rod(bust,skin,[s*.631,2.272,0],[s*.707,1.557,.087],.122,.157)
   ball(bust,skin,s*.716,1.539,.084,.124,.196,.126)
   rod(bust,cloth,[s*.424,2.796,0],[s*.601,2.275,0],.186,.209)
   ball(bust,cloth,s*.428,2.771,0,.201)
   ball(bust,skin,s*.321,3.42,0,.067,.092,.066)
   ball(bust,black,s*.121,3.452,.318,.032,.044,.036)
   ball(bust,ivory,s*.121-.005,3.468,.349,.008,.008,.008)
   rod(bust,graphite,[s*.075,3.535,.318],[s*.169,3.533,.291],.01)
   for(let j=0;j<3;j++)box(bust,navy,s*.258,.219,.137+.063*j,.231,.016,.022)
 }
 lathe(bust,cloth,0,0,0,[[0,1.518],[.471,1.532],[.463,1.984],[.463,2.283],[.559,2.578],[.565,2.806],[.391,2.923],[.229,2.95],[0,2.943]]).scale.z=.68
 hoop(bust,ivory,0,2.94,0,.228,.047).scale.z=.81
 cy(bust,skin,0,3.046,0,.177,.339)
 ball(bust,skin,0,3.433,.016,.342,.424,.324)
 ball(bust,skin,0,3.374,.334,.039,.047,.036)
 tube(bust,mtl(0x6b291e),[[-.101,3.307,.309],[0,3.277,.321],[.101,3.307,.309]],.011)
 ball(bust,graphite,.129,3.638,.151,.207,.12,.175).rotation.z=-.29
 ball(bust,graphite,0,3.705,-.039,.371,.22,.366)
 ball(bust,graphite,0,3.539,-.136,.33,.277,.213)
 card(bust,0,2.62,.383,.423,.207,'元素','#fff6e2','#175762',.726)
 act(t=>{knob.rotation.z=.89-kg()*.092;bust.rotation.y=.162*sin(pi*t)-.245})
 select(bust,'人体模型','点按切换待查元素，拖动百格盘清点。')
 let g=group(o,1.135,0,0)
 plate(g,0,0,5.562,2.111,green)
 box(g,oak,0,2.529,-.321,5.394,4.654,.346,.106)
 box(g,navy,0,2.552,-.126,5.241,4.524,.107,.086)
 for(let x of [-2.529,2.529])for(let y of [.423,4.695])screw(g,x,y,-.062,.076,'z')
 let count=t=>min(portion[v],round(ease(t,.063,.814)*portion[v]))
 let moving=[]
 for(let i=0;i<100;i++){
   let n=i<61?0:i<84?1:i<94?2:3
   let tile=box(g,mat0[n],-2.202+i%10*.386,4.287-floor(i/10)*.383,.016,.354,.353,.163,.039)
   if(n===v)moving.push(tile)
 }
 act(t=>moving.forEach((tile,i)=>{tile.position.z=.016+.54*ease(t,.022+i/portion[v]*.749,.113+i/portion[v]*.749)}))
 for(let i=0;i<4;i++){
   let y=4.058-i*.855
   box(g,mat0[i],2.013,y,.01,.846,.784,.142,.034)
   card(g,2.013,y+.138,.086,.775,.286,words[i],['#276299','#994321','#107661','#675733'][i],'#fff',.749)
   card(g,2.013,y-.162,.086,.772,.292,portion[i]+'%','#fff5d8','#1d3442',.776)
 }
 displayAt(g,0,.396,1.024,4.842,.487,t=>words[v]+'　'+(t>.855?num(kg()*portion[v]/100)+' kg':count(t)+' / '+portion[v]+' 格'))
 select(g,'百格盘','拖动提出色块，点击切换元素。')
 extra.diagram=t=>[portion[v],kg(),count(t),num(kg()*portion[v]/100),words[v]]
 extra.rows=t=>[['总质量',kg()+' kg'],['占比',portion[v]+'%'],['已提出',count(t)+' / 100'],['对应质量',t>.855?num(kg()*portion[v]/100)+' kg':'待换算']]
 extra.note=t=>t>.855?kg()+' kg × '+portion[v]+'% ≈ '+num(kg()*portion[v]/100)+' kg。按图中约数估算，同一元素可以存在于多种物质中。':'每格代表总质量的 1%。蓝色为氧、橙色为碳、绿色为氢。浅褐色合并其余元素。'
 focus('百格盘',[.948,2.644,.241],.753,-.31,.172)
}
function tissues28(){
 let o=setScene(0,10.342,6.285,2.621,-.106,.249)
 let a=group(o,-2.526,0,0),b=group(o,2.08,0,.118)
 let boneMat=mat(0xe9d5ae,.045,.624,{roughnessMap:rough,bumpMap:rough,bumpScale:.029}),shell=mtl(0xffecc6),inside=mtl(0xb27b58,.715)
 plate(a,0,.02,3.846,2.711,v===0?navy:teal)
 for(let s of [-1,1]){
  cy(a,brass,s*1.513,1.14,-.207,.072,1.822)
  rod(a,chrome,[s*1.513,1.979,-.216],[s*.381,1.979,-.216],.047)
 }
 let bone=group(a,-.475,.448,-.103),slice=group(bone)
 let profile=[[0,0],[.392,.016],[.761,.193],[.848,.501],[.784,.765],[.463,1.289],[.371,1.922],[.368,2.801],[.443,3.47],[.763,3.965],[.822,4.263],[.717,4.527],[.41,4.728],[0,4.79]]
 for(let half of [bone,slice]){
  let h=mesh(half,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),72,-pi*.5,pi),boneMat)
  if(half===bone)h.rotation.y=pi
  let shape=new T.Shape()
  shape.moveTo(0,0);for(let [x,y]of profile.slice(1))shape.lineTo(x,y)
  for(let [x,y]of profile.slice(0,-1).reverse())shape.lineTo(-x,y)
  extrude(half,shell,shape,.038,0,0,0,.006)
  let inner=group(half,0,0,half===bone?.023:-.023)
  if(half===slice)inner.rotation.y=pi
  box(inner,inside,0,2.406,0,.467,3.152,.041,.02)
  let gold0=mtl(0xdda044)
  box(inner,gold0,0,2.35,.046,.32,2.362,.072,.028)
  for(let j of [-1,1]){
   let Y=2.381+j*1.758
   ball(inner,inside,0,Y,.02,.632,.575,.068)
   let grain=seedMesh(inner,126,shell,new T.IcosahedronGeometry(1,0),i=>{
    let an=rand()*TAU,r=.533*sqrt(rand())
    return [r*sin(an),Y+.899*r*cos(an),.093,.021+rand()*.017,.062+rand()*.049,.023,0,0,rand()*pi]
   })
  }
 }
 act(t=>{let f=ease(t,.073,.52);slice.rotation.y=.78*f;slice.position.set(1.401*f,.017*f,.31*f)})
 panel(a,0,.406,1.317,'骨骼 · Ca',v===0?navy:teal,2.463)
 select(a,'长骨剖面','拖动展开长骨，点按聚焦钙元素。',()=>setOption(1))
 let mar=mtl(0x87242c,.38)
 plate(b,0,0,4.931,2.703,v===1?navy:teal)
 let chamber=group(b,0,2.283,0)
 for(let s of [-1,1]){
  box(b,steel,1.842*s,.826,-.145,.148,1.103,.558,.058)
  let side=group(chamber,1.841*s,0,0)
  ring(side,brass,0,0,0,1.343,.054,'x')
  ring(side,red,.228*s,0,0,1.314,.161,'x')
 }
 let tube0=mesh(chamber,new T.CylinderGeometry(1.31,1.31,4.5,76,1,true,pi*.57,1.036*pi),mar,0,0,0)
 tube0.rotation.z=-pi/2;tube0.material.side=T.DoubleSide
 let wall=cy(chamber,glassMat(.105,0xe59099),0,0,0,1.355,4.486,'x');wall.renderOrder=8
 for(let s of [-1,1])cy(chamber,mtl(0xb86557),0,1.311*s,0,.052,4.53,'x')
 let cells=range(7,i=>{
  let g=group(chamber)
  let shape=lathe(g,mat(0xb71b24,.10,.231),0,0,0,[[0,.056],[.135,.065],[.313,.146],[.4,.123],[.457,.049],[.457,-.026],[.398,-.117],[.291,-.145],[.124,-.054],[0,-.048]])
  shape.rotation.x=1.373
  g.rotation.z=(i%3)*.38
  return g
 })
 act(t=>cells.forEach((c,i)=>{
  let j=i%4,jj=i<4?1:-1,a=t*1.961+i
  c.position.set(-1.55+j*1.002+(i>=4?.501:0)+.331*(t-.32),jj*.513+.106*sin(a),.333*sin(4*a)+.178)
  c.rotation.y=.76*cos(a);c.rotation.x=.423*sin(a)
 }))
 panel(b,0,.406,1.317,'红细胞 · 含铁',v===1?navy:teal,3.02)
 select(b,'血管模型','拖动观察红细胞，点按聚焦铁元素。',()=>setOption(0))
 let again=group(b,0,4.171,-.485)
 for(let s of [-1,1])cy(again,chrome,s*1.104,-.595,0,.036,1.108)
 displayAt(again,0,.202,0,3.561,.645,t=>t>.531?['Fe　微量元素','Ca　常量元素','Ca 和 Fe 均需要'][v]:'比较两个部位')
 let compare=t=>ease(t,.071,.52)
 extra.diagram=t=>[compare(t),['铁 Fe','钙 Ca','钙与铁'][v],['微量','常量','都需要'][v]]
 extra.rows=t=>[['部位',v===0?'红细胞':v===1?'骨骼和牙齿':'两处'],['对应元素',['Fe','Ca','Ca、Fe'][v]],['含量分类',t>.531?['微量元素','常量元素','不同类别'][v]:'待核对']]
 extra.note=t=>t<.523?'两个局部以不同倍数放大。血管内用双凹圆盘表示红细胞，长骨切面展示骨小梁和髓腔。':v===0?'铁是血红蛋白的重要组成元素，参与氧的运输。红色模型表示红细胞，不是铁颗粒。':v===1?'钙是骨骼和牙齿的重要成分。这里展示的是长骨教学模型。':'含量少不等于不重要。摄入不足和过量都可能影响健康。'
 focus(v?'骨的剖面':'红细胞',v?[-2.879,3.847,.047]:[2.01,2.28,.216],v?.39:.42,-.19,.06)
}


function bar28(a,x,y,z){
 let b=group(a,x,y,z)
 let oat=mat(0xb57c3e,.025,.769,{roughnessMap:rough,bumpMap:rough,bumpScale:.14})
 box(b,oat,0,0,0,2.251,.375,1.205,.098)
 function grains(n,color,s,r=0){
  seedMesh(b,n,mtl(color,.76),new T.DodecahedronGeometry(1),j=>{
   let side=j%5,w=rand()-.5,u=rand()-.5,d=(.67+.68*rand())*s
   return side===0?[1.99*w,.243*u,.56,d,d*.56,d*.62,w*4,0,u*5]:side===1?[(j%2?1:-1)*1.071,u*.209,w*1.016,d,d*.56,d*.824,1.2,w,u]:[2.021*w,.163+rand()*.028,1.017*u,d,d*.46,d*.636,r+rand()*.628,rand()*pi,w]
  })
 }
 grains(151,0xe5b96d,.135);grains(45,0x764225,.116);grains(65,0xf6d497,.094)
 return b
}
function label28(){
 let o=setScene(1,9.538,6.09,2.221,-.14,.265)
 let pack=group(o,-2.102,.147,-.13)
 let cream=mtl(0xf6e7c8), forest=mtl(0x24615c)
 box(pack,cream,0,2.147,0,3.18,4.29,1.24,.078)
 for(let s of [-1,1]){
   box(pack,forest,1.558*s,2.149,0,.096,4.28,1.234,.041)
   box(pack,forest,0,.119+s*.04,0,3.164,.038,1.26,.012)
 }
 let cover=group(pack,0,0,.634)
 card(cover,0,3.597,0,3.044,1.114,'谷物脆片','#19554e','#ffffec',.607)
 card(cover,0,2.89,0,3.034,.329,'燕麦  ·  小麦  ·  杏仁','#ffd488','#164e45',.721)
 let badge=group(cover,0,1.714,.11)
 cy(badge,forest,0,0,0,.803,.043,'z')
 for(let i of [-1,0,1]){
  let branch=group(badge,.142*i,-.445,.11)
  branch.rotation.z=.56*i
  cy(branch,brass,0,.401,0,.022,.992)
  for(let s of [-1,1])for(let j=0;j<5;j++){
   let seed=ball(branch,ivory,s*.086,.344+.129*j,0,.046,.11,.082)
   seed.rotation.z=-s*.575
  }
 }
 card(cover,0,.483,0,2.779,.413,'每份 25 g  ·  净含量 200 g','#f6e7c8','#6b3921',.638)
 let facts=group(pack,0,0,-.635);facts.rotation.y=pi
 card(facts,0,3.827,0,3.032,.557,'营养成分表','#17433d','#fff',.791)
 for(let [i,item] of ['项目        每 100 g','能量       1 659 kJ','蛋白质           8 g','脂肪             9 g','碳水化合物   70 g','钠            320 mg','每份   25 g'].entries()){
   card(facts,0,3.281-i*.458,0,2.981,.448,item,i===5?'#ffd897':i%2?'#f3ebdd':'#fbfaf0','#18303c',.727)
 }
 let turn=t=>ease(t,.02,.383)
 act(t=>{pack.rotation.y=pi*turn(t)-.094;pack.position.y=.163+.195*sin(pi*turn(t))})
 linen(o,-2.081,-.089,3.979,2.967,0x344d46,.023)
 let scale=group(o,1.95,.008,.267)
 plate(scale,0,0,4.074,3.304,navy)
 box(scale,ivory,0,.503,0,4.04,.501,3.248,.15)
 box(scale,steel,0,.789,-.091,3.876,.11,2.618,.047)
 cy(scale,steel,0,.929,-.081,1.434,.206)
 hoop(scale,chrome,0,1.021,-.081,1.43,.032)
 for(let x of [-1.534,1.534]){
  cy(scale,x<0?red:teal,x,.49,1.628,.153,.081,'z')
  label(scale,x<0?'开':'零',x,.49,1.681,.193,.163,'#fff')
 }
 let n=[1,2,4][v]
 let settle=(t,i)=>ease(t,.412+i*.447/n,.412+i*.447/n+.12)
 let onTray=t=>range(n,i=>settle(t,i)).filter(f=>f>.995).length
 for(let i=0;i<n;i++){
   let b=bar28(scale,0,1.22,-.109)
   act(t=>{let u=settle(t,i);b.visible=u>.005;b.position.y=1.229+i*.407+1.329*(1-u*u);b.rotation.y=.139*cos(i*3.6);b.position.x=.451*(1-u);b.rotation.z=.179*(1-u)})
 }
 displayAt(scale,0,.506,1.639,2.24,.544,t=>onTray(t)*25+' g','#a5facc')
 select(pack,'谷物包装','拖动翻看营养标签，点按更换份数。')
 select(scale,'秤盘','点按更换份数，拖动看称量过程。')
 extra.diagram=t=>[onTray(t),turn(t),onTray(t)*25,onTray(t)*80,n]
 extra.rows=t=>[['秤上质量',onTray(t)*25+' g'],['蛋白质',onTray(t)*2+' g'],['碳水化合物',onTray(t)*17.5+' g'],['钠',onTray(t)*80+' mg']]
 extra.note=t=>t<.4?'模拟包装。每份 25 g，每盒 200 g。翻到背面核对营养成分表的计量基准。':t<.552?'每 100 g 含钠 320 mg。每一块代表一份，秤盘上的总质量是多少？':'含钠量按比例换算，320 mg × '+25*onTray(t)+' ÷ 100 = '+80*onTray(t)+' mg。钠含量与食盐质量含义不同。'
 focus('查看包装',[-2.086,2.34,-.06],.764,-.017,.064)
}

function glucose28(){
 let o=setScene(0,10.244,7.099,3.058,-.064,.191)
 let rack=group(o,0,3.235,0)
 plate(o,0,-.288,9.417,2.411,teal)
 for(let s of [-1,1]){
  cy(rack,brass,s*4.348,-.062,-.531,.062,5.693)
  for(let y of [2.74,-2.89])cy(rack,chrome,0,y,-.531,.049,8.778,'x')
  ball(rack,brass,s*4.346,2.741,-.53,.134)
 }
 box(rack,mat(0x183443,.05,.69),0,-.083,-.766,8.864,5.675,.118,.068)
 for(let i=0;i<=22;i++)box(rack,mtl(0x315463),-4.15+i*.378,-.071,-.697,.008,5.201,.012)
 let keys=['C','H','O'],names=['碳','氢','氧'],nums=[6,12,18]
 let kinds=range(36,i=>i<6?0:i<18?1:2)
 let begin=[],end=[],from=[],to=[]
 for(let i=0;i<6;i++){
  let s=i%2?-1:1,x=-2.641+i*1.058,y=.983+s*.252
  begin[i]=[x,y,.026*s];begin[i+6]=[x+(i===0?-.624:0),y-(i===0?.321:.366)*s,.697];begin[18+i]=[x+(i===0?-.43:0),y+.674*s,-.214]
  from.push([i,6+i],[i,18+i])
  if(i>0){
   from.push([i-1,i],[18+i,12+i])
   begin[12+i]=[x+.379,y+s*.899,-.15]
  }
  if(i===5){begin[12]=[x+.591,y+.209,.353];from.push([i,12])}
  let X=-3.271+i*1.308
  begin[24+2*i]=[X-.181,-1.466,-.117];begin[25+2*i]=[X+.181,-.964,.094]
  from.push([24+2*i,25+2*i])
  let Y=i%2?.915:1.167
  end[i]=[X,Y,0]
  end[18+2*i]=[X-.417,Y-.461,.12]
  end[19+2*i]=[X+.417,Y+.461,-.12]
  to.push([i,18+2*i],[i,19+2*i])
  end[30+i]=[X,-1.066,.09]
  end[6+i*2]=[X-.419,-1.389,.096]
  end[7+i*2]=[X+.419,-1.389,.096]
  to.push([30+i,6+2*i],[30+i,7+2*i])
 }
 const mid=range(36,i=>{
  let j=i<6?i:i<18?i-6:i-18
  return [i<6?(j-2.5)*1.1:i<18?((j%6)-2.5)*1.134:((j%9)-4)*.882,
    i<6?1.737:i<18?.717-.659*floor(j/6):-.972-.674*floor(j/9),.029*sin(j)]
 })
 let edges=t=>t<.185?from:t>.764?to:[]
 let pos=(i,t)=>{
  let f=ease(t,.186,.416),g=ease(t,.542,.761)
  return range(3,j=>lerp(lerp(begin[i][j],mid[i][j],f),end[i][j],g)+(j===2?sin(pi*(f+g))*.497*sin(i*17):0))
 }
 let tones=[0x343d47,0xf7fcff,0xd62b24].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.228,clearcoat:.52}))
 let spheres=kinds.map((h,i)=>{
  let b=ball(rack,tones[h],0,0,0,[.271,.183,.258][h])
  let obj=group(rack)
  if(h===v)ring(obj,brass,0,0,0,[.32,.221,.309][h],.021,'z')
  act(t=>{let q=pos(i,t);b.position.set(...q);obj.position.set(...q)})
  return b
 })
 for(let refs of [from,to]){
  let xyz=refs===from?begin:end,holder=group(rack)
  for(let [i,j]of refs)rod(holder,al,xyz[i],xyz[j],.055)
  act(t=>holder.visible=edges(t)===refs)
 }
 displayAt(o,0,.481,1.007,7.827,.637,t=>t<.186?'C₆H₁₂O₆   +   6O₂':t<.764?'C   6　　 H   12　　 O   18':'6CO₂   +   6H₂O')
 select(rack,'原子模型','拖动拆分或重组，点按更换核对元素。')
 extra.micro=t=>({title:'逐个追踪',keys,particles:kinds.map((h,i)=>[keys[h],...pos(i,t),h===v?1:.779,0]),links:edges(t),text:'核对原子总数，移动路线仅为记账示意。'})
 extra.diagram=t=>[v,nums[v],keys[v],t<.186?0:t<.764?1:2,names[v]]
 extra.rows=t=>[['元素',names[v]+' '+keys[v]],['起始原子数',nums[v]+' 个'],['当前原子数',nums[v]+' 个'],['阶段',t<.186?'反应物':t<.764?'计数示意':'生成物']]
 extra.note=t=>t<.185?'葡萄糖在酶的作用下缓慢氧化，释放能量。金圈标记待核对的元素，连杆不区分键级。':t<.765?'把同类原子排在一起数，位置变化只帮助核对守恒，不代表反应机理。':['每个 CO₂ 含一个碳原子，六个 CO₂ 共含六个碳原子。','六个 H₂O 共含十二个氢原子。','左侧 6 + 12，右侧 12 + 6，氧原子总数均为 18。'][v]
 focus('原子组',[0,3.294,0],.701,-.27,.182)
}


function meal28(){
 let o=setScene(1,10.556,7.55,.959,-.143,.678)
 linen(o,.058,-.051,9.373,6.282,0x26605a,-.024)
 let tray=group(o,0,.227,0)
 box(tray,oak,0,.122,0,8.714,.187,5.362,.118)
 for(let s of [-1,1]){
  box(tray,oak,0,.251,s*2.584,8.712,.298,.227,.07)
  box(tray,oak,s*4.239,.226,0,.217,.335,4.99,.071)
  tube(tray,brass,[[s*4.249,.321,-.711],[s*4.712,.427,-.423],[s*4.712,.427,.411],[s*4.249,.321,.711]],.072)
 }
 function dish(x,z,r,mat0){
  let c=group(tray,x,.22,z)
  lathe(c,ivory,0,0,0,[[0,0],[r*.725,0],[r*.823,.064],[r,.296],[r,.323],[r*.97,.344],[r*.827,.226],[r*.74,.127],[0,.127]])
  hoop(c,mat0,0,.324,0,r*.987,.027)
  contact(c,0,.009,0,r*2.843,r*2.922)
  return group(c,0,.134,0)
 }
 let starch=dish(-2.207,0,1.872,teal)
 let crust=mat(0xbf7332,.02,.744,{bumpMap:rough,bumpScale:.162}),crumb=mat(0xf2ce83,.01,.91,{bumpMap:rough,bumpScale:.161})
 for(let j=0;j<2;j++){
  let pastry=group(starch,j*.447-.201,.129+j*.301,j*.179-.122)
  pastry.rotation.y=.218-j*.512
  let sh=new T.Shape()
  sh.moveTo(-.886,-.991);sh.lineTo(-.886,.447);sh.bezierCurveTo(-1.321,.996,-.472,1.241,0,1.036);sh.bezierCurveTo(.688,1.269,1.234,.792,.886,.471);sh.lineTo(.886,-.991);sh.closePath()
  let shell=extrude(pastry,crust,sh,.251,0,-.067,0,.059);shell.rotation.x=-pi/2;shell.position.z=0
  let face=extrude(pastry,crumb,sh,.048,0,.147,0,.015);face.rotation.x=-pi/2;face.position.z=0;face.scale.set(.947,.923,1)
  seedMesh(pastry,112,mtl(0xc99b54),new T.DodecahedronGeometry(1),i=>[(rand()-.5)*1.534,.182,(rand()-.5)*1.7,.013+rand()*.034,.008,.024,0,i*.1,0])
 }
 let egg=dish(.557,1.229,1.154,orange)
 for(let j of [-1,1]){
  let q=group(egg,.378*j,.153,-.053*j)
  q.rotation.y=j*.132
  ball(q,snow,0,.03,0,.374,.236,.602)
  cy(q,ivory,0,.137,0,.341,.174).scale.z=1.517
  ball(q,mtl(0xe99517),0,.229,.037,.237,.093,.277)
 }
 let cup=vial(tray,.556,.229,-1.223,.779,2.139,'cup')
 let dairy=group(cup)
 cy(dairy,milk,0,.977,0,.722,1.739)
 hoop(dairy,snow,0,1.847,0,.689,.032)
 seedMesh(dairy,66,snow,ballG,i=>[.638*cos(i*.119),1.841,.641*sin(i*.119),.02+.029*rand()])
 let salad=dish(2.772,.219,1.209,green)
 let tomato=mat(0xcf2716,.03,.282,{bumpMap:rough,bumpScale:.011}),leaf=mtl(0x44882b)
 for(let j=0;j<4;j++){
  let ang=j*pi/2
  let q=group(salad,.552*cos(ang),.357,.562*sin(ang))
  ball(q,tomato,0,0,0,.416,.371,.398)
  for(let i=0;i<5;i++){
   let blade=group(q);blade.rotation.y=i*TAU/5
   ball(blade,leaf,.117,.354,0,.151,.031,.047).rotation.z=-.304
  }
  cy(q,leaf,0,.397,0,.034,.136)
 }
 let apple=dish(2.911,-1.701,.756,green)
 ball(apple,mtl(0x8eb83f),0,.494,0,.558,.528,.562)
 cy(apple,oak,0,1.059,0,.041,.248).rotation.z=.18
 ball(apple,leaf,.193,1.132,.037,.278,.041,.119).rotation.z=-.233
 function setFood(t){
  let a0=ease(t,.078,.228),a1=v===1?0:ease(t,.25,.448),a2=v===1?0:ease(t,.459,.591),a3=v!==0?0:ease(t,.617,.866)
  return [a0,a1,a2,a3]
 }
 let slots=t=>setFood(t).map(q=>q>.989?1:0)
 act(t=>{let f=setFood(t);for(let [i,g]of [starch,egg,dairy,salad,apple].entries()){
  let j=min(i,3)
  g.visible=f[j]>.014;g.position.y=(i===2?0:.134)+1.122*(1-f[j])
 }})
 panel(tray,0,.269,2.766,'早餐 · '+opt(),teal,3.114)
 select(tray,'早餐盘','点按换一份组合，拖动回看食材摆放顺序。')
 extra.diagram=t=>[...slots(t),slots(t).reduce((x,y)=>x+y,0)]
 extra.rows=t=>[['食材分组',slots(t).reduce((x,y)=>x+y,0)+' / 4'],['谷薯类',slots(t)[0]?'有':'待放'],['奶豆类',slots(t)[2]?'有':'未见'],['蔬果类',slots(t)[3]?'有':'未见']]
 extra.note=t=>t<.866?'先按主要食材归组。鸡蛋归入鱼禽肉蛋类，牛奶归入奶豆类。空位只是本例中未选这组食物。':['四组食材都出现。还要关注摄入量和全天搭配，不能只数种类。','只选主食，主要食材类别比较单一。面包也可含多种营养物质。','已有谷物、蛋和奶。对照另一盘，找出缺少的蔬果。'][v]
 focus('餐盘俯看',[.173,.889,.043],.849,-.003,1.306)
}
function leaflet28(){
 let o=setScene(2,10.22,6.567,2.369,-.147,.408)
 linen(o,0,0,9.419,4.794,0x204352,.036)
 let colors=['#17687c','#964533']
 let shown=(t,j)=>v===1||v===2&&j?0:ease(t,.106+j*.157,.548+j*.166)
 for(let j=0;j<2;j++){
  let x=(j?1:-1)*2.163
  let g=group(o,x,.22,.082)
  let boxM=mtl(j?0x924028:0x0a6478),letter=j?'乙':'甲'
  let pack=group(g,0,.9,.216)
  box(pack,ivory,0,0,0,3.72,1.724,1.447,.058)
  box(pack,boxM,0,-.614,0,3.766,.53,1.486,.052)
  card(pack,0,.252,.73,3.639,.759,'药盒 '+letter+'　　教学样品','#fffbea',colors[j],.605)
  card(pack,0,-.583,.748,3.594,.423,'请仔细阅读说明书',colors[j],'#ffffff',.677)
  for(let s of [-1,1]){
   box(pack,boxM,1.858*s,0,.094,.02,1.719,1.259,.009)
   box(pack,ivory,1.831*s,0,.067,.011,1.526,1.244)
   box(pack,boxM,0,.857,.623*s,3.724,.035,.103)
  }
  let slip=group(g,0,.352,-.947)
  let canvas=cvs(900,1036),ctx=canvas.getContext('2d')
  ctx.fillStyle='#fffaf2';ctx.fillRect(0,0,900,1036)
  ctx.fillStyle=colors[j];ctx.fillRect(0,0,900,161)
  ctx.font='bold 76px Microsoft YaHei';ctx.fillStyle='#ffffff';ctx.fillText(letter+'  /  说明书节选',64,114)
  ctx.fillStyle='#1e3340';ctx.font='bold 55px Microsoft YaHei';ctx.fillText('【成分】'+(j?'复方示例 · 含':'示例'),52,263)
  ctx.fillStyle='#ffdc94';ctx.fillRect(54,302,787,147);ctx.fillStyle='#4c3120';ctx.font='bold 91px Microsoft YaHei';ctx.fillText('对乙酰氨基酚',136,409)
  ctx.font='bold 56px Microsoft YaHei'
  for(let [i,s] of ['【作用】解热、镇痛','【注意事项】查完整原文','【用法用量】遵医嘱'].entries())ctx.fillText(s,54,551+109*i)
  ctx.strokeStyle=colors[j];ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(55,835);ctx.lineTo(829,835);ctx.stroke()
  ctx.font='bold 45px Microsoft YaHei';ctx.fillText('课堂辨识  ·  不作实际用药依据',72,932)
  box(slip,snow,0,0,0,3.742,4.282,.037,.014)
  decal(slip,canvas,0,0,.023,3.699,4.246)
  slip.rotation.x=-.126
  let blister=group(g,-.123,.056,1.586)
  box(blister,al,0,0,0,3.02,.078,.905,.034)
  for(let i=0;i<6;i++)for(let n of [-1,1]){
   let m=ball(blister,glassMat(.281),.48*(i-2.5),.076,.211*n,.212,.105,.201);m.renderOrder=11
   cy(blister,milk,.48*(i-2.5),.079,.211*n,.162,.079)
  }
  act(t=>{
   let a=shown(t,j)
   slip.visible=v===0||(!j&&v===2)
   let angle=-1.537+1.411*a
   slip.rotation.x=angle
   slip.position.set(0,.044+1.034*a+2.141*cos(angle),-.938+2.141*sin(angle))
   blister.position.z=1.539+.176*ease(t,.06,.447)
  })
  select(g,'药盒'+letter,'拖动查内页，点按更换资料完整程度。')
 }
 let n=t=>[0,1].filter(i=>shown(t,i)>.891).length
 extra.diagram=t=>[shown(t,0),shown(t,1),n(t),n(t)===2]
 extra.rows=t=>[['外盒', '2 盒'],['可读成分',n(t)+' / 2'],['核对结果',n(t)===2?'有相同成分':'信息不足']]
 extra.note=t=>n(t)===2?'两份教学资料都写有对乙酰氨基酚。存在重复用药风险，勿自行合用。请咨询医生或药师。':'只凭外盒或不完整的资料，无法排除成分重复。药物可用于预防、治疗和诊断疾病。'
 focus('资料对读',[.094,3.561,-1.264],.803,-.004,.102)
}

