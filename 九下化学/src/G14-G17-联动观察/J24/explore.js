// Appendix I, printed page 116. Row and column numbers are one-based only in the controls.
const j24cats=['H⁺','NH₄⁺','K⁺','Na⁺','Ba²⁺','Ca²⁺','Mg²⁺','Al³⁺','Mn²⁺','Zn²⁺','Fe²⁺','Fe³⁺','Cu²⁺','Ag⁺']
const j24ans=['OH⁻','NO₃⁻','Cl⁻','SO₄²⁻','CO₃²⁻']
const j24sTable=['空挥挥溶挥','挥溶溶溶溶','溶溶溶溶溶','溶溶溶溶溶','溶溶溶难难','微溶溶微难','难溶溶溶微','难溶溶溶—','难溶溶溶难','难溶溶溶难','难溶溶溶难','难溶溶溶—','难溶溶溶—','—溶难微难']
const j24word=z=>({空:'空格',微:'微溶',难:'难溶',溶:'可溶',挥:'可溶、挥发','—':'见表下注'})[z]
function j24formula(r,c){
 if(j24sTable[r][c]==='—')return '—'
 if(r===0&&c===0)return 'H₂O'
 if(r===1&&c===0)return 'NH₃·H₂O'
 let A=['H','NH₄','K','Na','Ba','Ca','Mg','Al','Mn','Zn','Fe','Fe','Cu','Ag'][r],B=['OH','NO₃','Cl','SO₄','CO₃'][c]
 let i=[1,1,1,1,2,2,2,3,2,2,2,3,2,1][r],j=[1,1,1,2,2][c]
 if(i===j)return A+B
 return (j===2&&r===1?'('+A+')':A)+(j===2?'₂':'')+(i>1&&c!==2?'('+B+')':B)+['','','₂','₃'][i]
}
function j24table(){
 let o=setScene(1,10.778,8.247,3.682,.024,.142)
 let rr=dial('阳离子行',1,14,[5,6,12][v]),cc=dial('阴离子列',1,5,[4,1,5][v])
 const row=()=>rr()-1,column=()=>cc()-1,sym=()=>j24sTable[row()][column()],formula=()=>j24formula(row(),column())
 const tagKey=()=>j24cats[row()]+' ＋ '+j24ans[column()]
 extra.option=tagKey
 const tablePresets=[[5,4],[6,1],[12,5]]
 let tableButtons=[...id('options').children]
 extra.onDial=()=>tableButtons.forEach((button,i)=>button.classList.toggle('on',rr()===tablePresets[i][0]&&cc()===tablePresets[i][1]))
 tableButtons.forEach((button,i)=>button.onclick=()=>{if(i===v){halt();rr.set(tablePresets[i][0]);cc.set(tablePresets[i][1])}else setOption(i)})
 extra.onDial()
 const g=group(o,-1.39,0,-.168)
 let w=6.759,h=6.678,sx=w/6,sy=h/15,top=7.239
 let X=i=>(i-1.5)*sx,Y=j=>top-(j+1.5)*sy
 plate(g,0,0,7.424,2.09,navy)
 box(g,oak,0,3.919,-.119,w+.548,h+.464,.239,.096)
 box(g,navy,0,3.928,.018,w+.346,h+.362,.093,.041)
 for(let a of [-1,1]){
  cy(g,brass,a*(w*.5+.211),3.903,.097,.047,h+.393)
  cy(g,brass,0,3.892+a*(h*.5+.176),.089,.047,w+.399,'x')
  for(let b of [-1,1])screw(g,a*(w*.5+.204),3.892+b*(h*.5+.163),.091,.063,'z')
  box(g,teal,a*(w*.5-.649),.358,-.038,.239,.324,.511,.031)
  rod(g,steel,[a*(w*.5-.649),.334,-.821],[a*(w*.5-.649),2.118,-.233],.067)
 }
 const canvas=cvs(1776,1740),ct=canvas.getContext('2d')
 let face=decal(g,canvas,0,top-h/2,.072,w,h),last=''
 let pass=t=>t<.187?0:t<.45?1:t<.621?2:3
 function paintTable(t){
  let q=pass(t),r=row(),c=column(),cache=[r,c,q,only].join('/')
  if(cache===last)return
  last=cache
  const cw=296,ch=116
  for(let j=-1;j<14;j++)for(let i=-1;i<5;i++){
   let header=i<0||j<0,hx=i===c&&q>=2,hy=j===r&&q>=1,sel=hx&&hy&&q>=3
   let x=(i+1)*cw,y=(j+1)*ch,val=j<0?i<0?'室 温':j24ans[i]:i<0?j24cats[j]:j24sTable[j][i]
   if(val==='空')val=''
   if(val==='挥')val='溶、挥'
   ct.fillStyle=sel?'#165453':header?(hx||hy?'#b66728':'#14394c'):hx&&hy?'#ffcc67':hx?'#bde6e5':hy?'#ffe3b6':j%2?'#fcf8ee':'#eef1eb'
   ct.fillRect(x,y,cw,ch)
   ct.strokeStyle=header?'#92adac':'#80a4a4';ct.lineWidth=2.6;ct.strokeRect(x,y,cw,ch)
   ct.font='bold '+(header?68:62)+'px Arial,Microsoft YaHei';ct.textAlign='center';ct.textBaseline='middle'
   ct.fillStyle=sel?'#fff6c2':header?'#fff8e5':val==='难'?'#854222':val==='微'?'#1854a4':'#103f46'
   ct.fillText(val,x+cw/2,y+ch*.526,cw*.957)
  }
  face.material.map.needsUpdate=true
 }
 act(paintTable)
 const invis=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false})
 for(let j=0;j<14;j++)for(let i=0;i<5;i++){
  let target=box(g,invis,X(i),Y(j),.099,sx,sy,.014)
  select(target,j24cats[j]+' / '+j24ans[i],'点按定位交叉格，拖动回看查表步骤。',()=>{halt();rr.set(j+1);cc.set(i+1);seek(1)})
 }
 let rowKnob=group(g,-w*.5-.128,0,.237),colKnob=group(g,0,top+.074,.229)
 let pick=group(g,0,0,.138)
 for(let d of [-1,1]){
  box(pick,orange,d*(sx*.5-.025),0,0,.048,sy,.062,.013)
  box(pick,orange,0,d*(sy*.5-.024),0,sx,.043,.064,.012)
 }
 for(let a of [rowKnob,colKnob]){cy(a,brass,0,0,0,.193,.164,'z');cy(a,red,0,0,.094,.131,.078,'z');screw(a,0,0,.129,.048,'z')}
 let rowHot=guided(rowKnob,'行号',rr,'行').userData.hot
 rowHot.vertical=true;rowHot.hint='上下拖动选行，点按切到下一行。'
 guided(colKnob,'列号',cc,'列')
 act(t=>{
  rowKnob.position.y=Y(row());colKnob.position.x=X(column())
  pick.position.set(X(column()),Y(row()),.123);pick.visible=t>=.62
 })
 const stand=group(o,3.761,0,.307)
 plate(stand,0,0,2.588,2.312,teal)
 cy(stand,chrome,0,2.434,-.087,.12,4.437)
 cy(stand,navy,0,.439,-.087,.341,.312)
 let reader=group(stand,0,3.291,0)
 box(reader,teal,0,0,.139,2.537,3.893,.457,.098)
 for(let x of [-1,1])for(let y of [-1,1])screw(reader,x*1.124,y*1.797,.365,.054,'z')
 card(reader,0,1.438,.387,2.115,.407,'附录 I · 室温','#0e4952','#fff6dc',.728)
 for(let i of [-1,1]){
  cy(reader,brass,i*1.246,0,0,.148,.323,'x')
  hoop(stand,brass,0,.464,-.087,.351,.012)
 }
 displayAt(reader,0,.826,.437,2.282,.552,t=>pass(t)>0?j24cats[row()]+'  行':'找阳离子','#a8f1eb')
 displayAt(reader,0,.161,.437,2.282,.552,t=>pass(t)>1?j24ans[column()]+'  列':'找阴离子','#ffca88')
 displayAt(reader,0,-.512,.437,2.282,.57,t=>pass(t)>2?formula():'查交点')
 displayAt(reader,0,-1.207,.437,2.282,.576,t=>pass(t)>2?j24word(sym()):'读图例','#a8f1eb')
 runPart(reader,'查交点',1.737,0,.248,-15,-64)
 focus('放大表格',[0,4,.24],.446,.019,.044)
 extra.near=()=>[-1.39+clamp(X(column()),-1.45,1.534),clamp(Y(row()),1.953,5.817),-.087,.346,0,.011]
 extra.diagram=t=>[row(),column(),sym(),formula(),pass(t)]
 extra.rows=t=>[['阳离子',j24cats[row()]],['阴离子',j24ans[column()]],['对应式',pass(t)>2?formula():'待查'],['室温',pass(t)>2?j24word(sym()):'查交点']]
 extra.note=t=>pass(t)<3?'沿阳离子所在行和阴离子所在列，找到交叉格。可直接点表格。':sym()==='—'?'横线表示物质不存在或遇水分解，不能直接拿来写沉淀。':sym()==='空'?'表中此处留空。H⁺ 和 OH⁻ 结合生成水。':sym()==='微'?'微溶仍有一部分能溶解。能否观察到析出还与混合后浓度有关。':row()===0&&column()===4?'碳酸栏标“溶、挥”。碳酸不稳定，可分解为水和 CO₂。':sym()==='挥'?'“溶、挥”表示可溶且有挥发性。':sym()==='难'?'查到难溶，若对应离子浓度足够，混合后可形成沉淀。':'该物质在室温下可溶。判断反应还要核对另一种可能的生成物。'
}
// Pair index is the single source for selected bottles, micro balance, reaction and saved comparisons.
const j24stock=['H₂SO₄','HCl','NaOH','NaCl','K₂CO₃','Ba(NO₃)₂']
const j24mix=[
 [0,1,'none','两种酸混合'],
 [0,2,'water','H₂SO₄ + 2NaOH = Na₂SO₄ + 2H₂O'],
 [0,3,'none','室温稀溶液中无净反应'],
 [0,4,'gas','H₂SO₄ + K₂CO₃ = K₂SO₄ + CO₂↑ + H₂O'],
 [0,5,'BaSO₄','H₂SO₄ + Ba(NO₃)₂ = BaSO₄↓ + 2HNO₃'],
 [1,2,'water','HCl + NaOH = NaCl + H₂O'],
 [1,3,'none','两者有共同的氯离子'],
 [1,4,'gas','2HCl + K₂CO₃ = 2KCl + CO₂↑ + H₂O'],
 [1,5,'none','设想的生成物均能溶于水'],
 [2,3,'none','两者有共同的钠离子'],
 [2,4,'none','碳酸钠和氢氧化钾均可溶'],
 [2,5,'none','氢氧化钡和硝酸钠均可溶'],
 [3,4,'none','碳酸钠和氯化钾均可溶'],
 [3,5,'none','氯化钡和硝酸钠均可溶'],
 [4,5,'BaCO₃','K₂CO₃ + Ba(NO₃)₂ = BaCO₃↓ + 2KNO₃']
]
const j24isPpt=n=>n==='BaCO₃'||n==='BaSO₄'
const j24type=n=>n==='none'?'无净反应':n==='water'?'生成水':n==='gas'?'气体和水':n+'↓'
function j24pairs(){
 let o=setScene(4,11.954,7.553,2.971,-.131,.248)
 let presets=[5,8,6,12]
 let recent=-1
 let index=dial('配对组号',1,15,presets[v]),selected=()=>j24mix[index()-1]
 let name=()=>j24stock[selected()[0]]+' + '+j24stock[selected()[1]]
 extra.option=name
 let condition=()=>selected()[2]
 const feed=side=>index()===2?[2/3,4/3][side]:index()===8?[4/3,2/3][side]:1
 let at=t=>ease(t,.21,.556),u=t=>ease(t,.324,.717),gas=t=>condition()==='gas'?sin(pi*ease(t,.323,.909)):0
 let amount=t=>j24isPpt(condition())?u(t):0
 let base=group(o,0,0,-1.274)
 plate(base,0,0,10.838,3.176,teal)
 box(base,navy,0,.911,0,10.603,1.333,2.821,.141)
 for(let i=-2;i<=2;i++)for(let j of [-1,1])screw(base,1.715*i+.362*j,1.316,1.421,.056,'z')
 let rack=group(base,0,1.588,0)
 for(let z of [-1,1]){
  cy(rack,chrome,0,.484,.784*z,.058,10.353,'x')
  for(let x of [-1,1])cy(rack,brass,x*5.144,.278,.784*z,.076,.587)
 }
 for(let i=0;i<6;i++){
   let x=(i-2.5)*1.718,flask=group(rack,x,0,0)
   let holder=cy(flask,steel,0,.046,0,.798,.091)
   let outside=lathe(flask,glassMat(.147,0xe9f9ff,.542),0,.091,0,[[0,0],[.634,0],[.728,.087],[.728,2.457],[.703,2.602],[.641,2.72],[.286,2.964],[.289,3.226],[.354,3.226],[.256,3.315]])
   outside.renderOrder=10
   let li=fluid(flask,.673,2.327,0xa1d5e8,.389,.181)
   for(let y of [.169,2.605])hoop(flask,glassMat(.51),0,y,0,.713,.037)
   let top=cy(flask,i<2?wine:i===2?teal:navy,0,3.438,0,.377,.301)
   for(let n=0;n<16;n++){let r=n*TAU/16;cy(flask,steel,sin(r)*.378,3.434,.378*cos(r),.011,.201)}
   let light=glow(0x36daba,.471)
   let rim=hoop(flask,light,0,3.315,0,.407,.053)
   let pipe0=tube(flask,glassMat(.488,0x82ddec),[[0,.36,0],[0,3.588,0],[0,3.804,0],[0,3.886,-.569],[0,3.855,-.944]],.065,54);pipe0.renderOrder=12
   cy(flask,brass,0,3.619,0,.107,.16)
   curved(flask,.741,2.056,.886,1.926,(g,w,h)=>{
    g.fillStyle='#fff9e7';g.fillRect(0,0,w,h);g.fillStyle=i<2?'#93432a':i===2?'#066352':'#1c4763';g.fillRect(0,0,w,h*.271)
    g.textAlign='center';g.fillStyle='#fffefa';g.font='bold '+h*.197+'px Arial,Microsoft YaHei';g.fillText((i+1)+'  '+['稀硫酸','稀盐酸','碱液','盐溶液','盐溶液','盐溶液'][i],w/2,h*.208)
    g.fillStyle='#143944';g.font='bold '+h*.326+'px Arial';g.fillText(j24stock[i],w/2,h*.742,w*.804)
   })
   let strip=box(flask,light,0,1.428,.736,1.264,.078,.051,.031)
   act(t=>{
    let k=selected().slice(0,2).indexOf(i)
    light.color.set(k<0?0x304752:k?0xffab49:0x15dace);light.emissive.set(k<0?0x132029:k?0xff9c23:0x14dabb)
    light.emissiveIntensity=k<0?.113:.762
    li.a.scale.y=1-(k<0?0:.259*feed(k)*at(t))
   })
   select(flask,'试剂 '+(i+1)+' · '+j24stock[i],'连续点两瓶自由配对，重复点一瓶可轮换搭档。',()=>{
    let [a,b]=selected(),other=recent>=0&&recent!==i?recent:a,go
    if(recent===i||recent<0&&(i===a||i===b)){
     let choices=j24mix.flatMap(([l,r],j)=>l===i||r===i?[j+1]:[])
     go=choices[(choices.indexOf(index())+1)%choices.length]
    }else go=j24mix.findIndex(([l,r])=>l===min(i,other)&&r===max(i,other))+1
    halt();index.set(go);recent=i
   })
 }
 cy(rack,steel,0,3.858,-.943,.114,9.361,'x')
 for(let side of [-1,1]){
  cy(rack,chrome,side*4.715,1.964,-.947,.063,3.966)
  cy(rack,brass,side*4.699,3.865,-.947,.162,.372,'x')
 }
 let front=group(o,0,0,1.989)
 plate(front,0,0,8.661,3.297,graphite)
 cy(front,teal,0,.428,0,1.691,.289)
 let beaker=vial(front,0,.571,0,1.508,2.264,'plain')
 let contents=waterFill(beaker,1.46,1.737,at,0xb6dce9,.341)
 for(let j of [-1,1]){
  let x=j*.614
  let pts=[[x,.514,-1.509],[x,2.87,-1.509],[x,3.121,-1.239],[x,3.157,-.324],[x,3.092,-.142],[x,2.947,-.118]]
  tube(front,steel,pts,.061,46)
  cy(front,j===1?orange:teal,x,2.984,-.116,.114,.203)
  let jet=cy(front,glassMat(.69,0xabecf7),x,1.18,-.116,.065,1);jet.renderOrder=12
  act(t=>{let y=.718+at(t)*1.703;jet.scale.x=jet.scale.z=sqrt(feed(j===1?1:0));jet.scale.y=2.969-y;jet.position.y=(y+2.969)*.5;jet.visible=t>.215&&t<.549})
  let display=group(front,j*2.917,.306,.446)
  box(display,navy,0,.751,0,2.442,1.512,1.557,.097)
  displayAt(display,0,1.091,.822,2.299,.571,t=>j24stock[selected()[j<0?0:1]],j<0?'#97fff0':'#ffd78b')
  let wheel=valve(display,0,.412,.973,.311,t=>index()/15,j===1?orange:teal)
  guided(wheel,'配对组号',index,'组')
  select(display,'换组','左右两侧读数显示选中试剂。点按按序换组。',()=>{halt();index.set(index()%15+1)})
 }
 let gasSeeds=range(59,()=>[rand(),rand(),rand()]),beads=seedMesh(beaker,59,glassMat(.651),ballG);beads.b.renderOrder=15
 act(t=>beads.update(i=>{
  let [s,h,a]=gasSeeds[i],y=(t*4+h)%1,r=(.039+.107*s)*gas(t)
  return [1.112*sin(i*3.917+.119*y),.167+y*at(t)*1.652,cos(i*2.77)*.685,r,r*1.034,r]
 }))
 j24cloud(beaker,1.337,1.613,amount,t=>ease(t,.773,.989),0xfffdf2,false,at)
 runPart(beaker,'混合杯',1.248,1.112,.713,81,-31)
 focus('混合区',[0,1.607,2.027],.368,.142,.274)
 extra.diagram=t=>[index()-1,selected()[0],selected()[1],condition(),at(t),u(t)]
 extra.rows=t=>[['左路',j24stock[selected()[0]]],['右路',j24stock[selected()[1]]],['现象',!at(t)?'未混合':u(t)<.06?'混合中':gas(t)>.04?'有气泡':amount(t)>.05?'白色沉淀':condition()==='gas'?'气泡已逸出':'无明显变化'],['判断',u(t)>.43?j24type(condition()):'待判断']]
 extra.note=t=>t<.326?'用组号遍历十五对溶液。按完全反应所需比例取样，酸均为稀酸。':u(t)<.41?'有无沉淀或气体？没有明显现象时，看看有没有 H⁺ 和 OH⁻。':selected()[3]+(condition()==='none'?'，不满足本课复分解条件。':condition()==='water'?'。追踪新生成的水。':'。')
 extra.micro=t=>j24pairParticles(index()-1,t)
 j24customPresets(presets,index,()=>{recent=-1})
}
function j24customPresets(presets,get,clear){
 let buttons=[...id('options').children]
 function change(){clear();buttons.forEach((el,i)=>el.classList.toggle('on',get()===presets[i]))}
 extra.onDial=change;change()
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(i===v){halt();get.set(presets[i]);change()}else setOption(i)
 })
}
function j24pairParticles(idx,t){
 const [a,b,kind]=j24mix[idx],h=ease(t,.176,.507),q=ease(t,.312,.736)
 const ions=[['HI','HI','S4'],['HI','Cl'],['Na','OH'],['Na','Cl'],['K','K','C3'],['Ba','N3','N3']]
 // A stable label slot for each species. Keep the first H index for the new water molecule.
 let keys=[...new Set([ions[a].at(-1),ions[b].at(-1),ions[a][0],ions[b][0]])]
 if(kind==='gas')keys.push('G','W')
 if(kind==='water')keys.push('W')
 let particles=[],hyd=0,oh=0,approach=ease(q,0,.62),release=ease(q,.62,1),changed=q>=.62
 for(let j=0;j<2;j++){
  let src=ions[j?b:a]
  if((idx===1&&j===1)||(idx===7&&j===0))src=src.concat(src)
  for(let i=0;i<src.length;i++){
   let key=src[i],sign=j?1:-1
   let X=sign*(2.667+(i%2)*.796),Y=(i-(src.length-1)/2)*1.109,Z=.59*sin(i*6.773+j*3)
   let x=X-.465*h*sign,y=Y
   let size=['C3','S4','N3'].includes(key)?.824:key==='HI'?1.334:.916
   if(kind==='water'&&['OH','HI'].includes(key)){
    let isH=key==='HI',at=isH?hyd++:oh++,row=idx===1?(at-.5)*1.842:0
    x=lerp(X,sign*.314,approach)+release*(.307-.641*at)
    y=lerp(Y,row+(isH?.11:-.084),approach)+.136*release
    Z*=1-approach
    if(changed){if(isH){key='W';size=.971}else size=0}
   }else if(kind==='gas'&&['HI','C3'].includes(key)){
    let isH=key==='HI',at=isH?hyd++:0
    x=lerp(X,isH?-.523:.339,approach)+release*(isH?-.147:.061)
    y=lerp(Y,isH?(at-.5)*.786:.046,approach)+release*(isH?-.498:1.326)
    Z*=1-approach
    if(changed){
     if(isH&&at)size=0
     else{key=isH?'W':'G';size=isH?.994:.898}
    }
   }else if(j24isPpt(kind)&&['Ba','C3','S4'].includes(key)){
    x=lerp(X,key==='Ba'?.389:-.416,q);y=lerp(Y,(key==='Ba'?-.282:.254)-.604*q,q);Z*=1-q
   }
   particles.push([key,x,y,Z,size,.346,i+j*.56])
  }
 }
 let text=kind==='none'?'离子仍能在溶液中移动。':!changed?'跟踪混合时每种离子的去向。':kind==='water'?'H⁺ 和 OH⁻ 结合为水，其他离子仍分散。':kind==='gas'?'碳酸根与 H⁺ 反应，生成 CO₂ 和水。':'Ba²⁺ 与对应阴离子聚集，成为沉淀。'
 return {title:'混合前后',keys,wet:true,particles,text}
}
// @more
