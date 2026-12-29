function model(){[dropBoard,metalRack,ironCross,oxidePair,acidLamp][k]()}
function dropBoard(){
 let o=setScene(1,9.783,7.592,1.043,-.174,.866),a=group(o,0,.198,0)
 let under=linen(o,-.018,-.061,8.166,5.67,0x205861,-.054)
 let porcelain=paint(0xf3f3e9)
 let basePlate=box(a,porcelain,0,.242,0,7.564,.449,5.084,.151)
 select(basePlate,'点滴板','切换两种指示剂的滴加条件。')
 let drop=(t,r)=>((r===0&&v===2)||(r===1&&v===1))?0:ease(t,r?.539:.111,r?.782:.356)
 let done=(t,r)=>drop(t,r)>.723
 for(let r=0;r<2;r++){
   let active=r?v!==1:v!==2,Z=1.027*(2*r-1)-.132
   for(let j=0;j<3;j++){
     let x=(j-1)*2.181+.224,b=group(a,x,.457,Z)
     lathe(b,porcelain,0,0,0,[[0,.022],[.611,.043],[.716,.104],[.816,.207],[.873,.249],[.936,.236],[.985,.157],[1.009,.018]])
     hoop(b,milk,0,.227,0,.902,.021)
     let liquid=lathe(b,glassMat(.65,0xb9dfef),0,0,0,[[0,.024],[.625,.064],[.761,.14],[.761,.176],[0,.169]])
     liquid.renderOrder=5
     let level=cy(b,glassMat(.499,0xcee9ec),0,.177,0,.767,.03)
     level.renderOrder=8
     let ring0=hoop(b,glassMat(.57),0,.194,0,.759,.016)
     let wave=hoop(b,glassMat(.69),0,.211,0,.264,.026);wave.renderOrder=9
     let stir=seedMesh(b,18,mtl(j<2?0xba1044:0x6528b1),ballG)
     let tr=col(0xc5e3e8),u=col(j<2?0xb30735:0x531798)
     act(t=>{
       let e=drop(t,r),f=ease(e,.72,1)
       for(let m of [liquid,level]){m.material.color.copy(tr).lerp(u,r?0:f);m.material.opacity=.541+(r?0:.354*f)}
       stir.b.visible=!r&&f>0&&f<1
       if(stir.b.visible)stir.update(i=>[cos(i*5+f*6)*f*.573,.194,sin(i*5+f*6)*f*.573,sin(f*pi)*.102,.015,.075])
       wave.visible=e>.714&&e<.994;wave.scale.setScalar(.43+2.173*f)
     })
     if(active){
       let tool=group(b,0,0,0),pipe0=pipette(tool,0,0,0,-.107)
       pipe0.rotation.z=j===1?-.088:-.286*(j-1)
       cy(pipe0,r?glassMat(.593):mtl(0x531b95),0,.893,0,.079,.866)
       let bead=ball(tool,r?glassMat(.698):mtl(0x6131a7),0,0,0,.124,.153,.124)
       act(t=>{
         let e=drop(t,r),h=1.656-.576*sin(e*pi)
         pipe0.position.y=h;bead.position.y=lerp(h,.186,ease(e,.379,.722))
         bead.visible=e>.255&&e<.743;tool.visible=e<.96&&e>.006
         if((r===0&&t<.161)||(r===1&&t>=.395&&t<.714&&v!==1))tool.visible=true
         tool.position.y=1.234*ease(e,.747,.994)
       })
       select(tool,r?'酚酞滴管':'石蕊滴管','拖动回看滴入和扩散。',start)
     }
     if(!r&&j===0)runPart(b,'样液',.146,0,0,-55,-56)
     else select(b,['稀盐酸','稀硫酸','蒸馏水'][j],'点按更换滴加条件。')
     if(r===1){
       let tag0=card(a,x,.475,2.213,1.951,.477,['稀盐酸','稀硫酸','蒸馏水'][j],j<2?'#1e4950':'#21647a','#fbfcf2',.782);tag0.rotation.x=-pi/2
     }
   }
   let color=r?'#0b5c61':'#663489'
   let label0=card(a,-3.386,.477,Z,1.536,.444,r?'酚酞':'石蕊',color,'#fff9d9',.8);label0.rotation.order='YXZ';label0.rotation.y=pi/2;label0.rotation.x=-pi/2
 }
 // Pipettes resting next to the plate stay identifiable after the drops land.
 for(let r of [0,1]){
   let g=group(o,4.213,.402,.195+2.307*(r-.5))
   let rack=box(g,ivory,0,-.197,0,.582,.212,1.561,.09)
   let tube0=pipette(g,0,0,.921,-.352);tube0.rotation.x=-pi/2
   cy(tube0,r?glassMat(.677):mtl(0x592268),0,.811,0,.076,.66)
   select(g,r?'酚酞':'石蕊','只观察这一种指示剂。',()=>setOption(r?2:1))
   act(t=>g.visible=done(t,r)||(r===0&&v===2)||(r===1&&v===1))
 }
 focus('同排比较',[.223,.826,.09],.731,.02,1.263)
 extra.diagram=t=>[drop(t,0),drop(t,1),done(t,0),done(t,1)]
 extra.rows=t=>[['稀盐酸 · 石蕊',done(t,0)?'红色':'未滴'],['稀硫酸 · 石蕊',done(t,0)?'红色':'未滴'],['水 · 石蕊',done(t,0)?'紫色':'未滴'],['三列 · 酚酞',done(t,1)?'均无色':'未滴']]
 extra.note=t=>t<.255?'每列使用相同样液，每排使用同一种指示剂。':t<.731?v!==2?'石蕊遇酸变红，水中仍为紫色。':'上排未滴石蕊。下一步只向下排加入酚酞。':v===1?'只滴加石蕊，两个酸性样品都显红色。':'下排已加酚酞，三份都无色，不能就此确定样品是酸。'
}
function froth19(a,n,fn,y0,h,r,off=0){
 let seeds=range(n,()=>[rand(),rand(),rand(),rand()]),m=glassMat(.47,0xd7f6fe,.96)
 let q=seedMesh(a,n,m,ballG);q.b.renderOrder=9
 act(t=>q.update(i=>{let [a1,w,z,l]=seeds[i],u=(a1+t*2.861*(1+l))%1,sy=sin(pi*u),theta=w*TAU+.24*sin(u*9+i)
 let rad=.028+.057*l
 return [off+r*(.58+.27*z)*sin(theta),y0+h*u,r*(.58+.27*z)*cos(theta),rad*clamp(fn(t)*2.7-z)*(.63+.37*sy)]
 }))
}
function nail19(o,r,len){
 let g=group(o)
 lathe(g,steel,0,0,0,[[0,0],[r,.133*len],[r,.945*len],[r*1.17,.97*len],[2.04*r,.97*len],[r*2.13,.978*len],[r*2.136,.997*len],[r*1.993,len],[0,len]])
 for(let i=0;i<6;i++)hoop(g,iron,0,len*(.858+.014*i),0,r*1.007,.037*r)
 return g
}
function metalRack(){
 let o=setScene(2,11.12,6.432,2.494,-.113,.222),index=dial('金属编号',1,4,2),metals=['镁','锌','铁','铜'],sym=['Mg','Zn','Fe','Cu'],ion=['Mg','Z','Fe2','Cu'],atom=['Mg0','Zn','Fe','Cu'],cations=['Mg²⁺','Zn²⁺','Fe²⁺','—']
 extra.inherit=true
 let q=t=>v===2?0:ease(t,.127,.812)
 plate(o,0,0,10.209,2.997,navy)
 for(let x of [-4.852,4.852]){
   cy(o,steel,x,1.921,0,.104,3.269);cy(o,brass,x,3.512,0,.174,.249)
   cy(o,brass,x,.329,0,.199,.092)
 }
 for(let d of [-1,1])box(o,teal,0,3.381,d*.839,9.771,.151,.22,.05)
 for(let i=0;i<4;i++){
   let x=(i-1.5)*2.313,g=group(o,x,.291,0),rate=[.996,.741,.463,0][i],reaction=t=>ease(t,.11,.237)*rate*(v===2?0:1)*(1-.52*ease(t,.73,.98))
   cy(g,rubber,0,.127,0,.768,.231);hoop(g,brass,0,.267,0,.641,.03)
   let vessel=vial(g,0,.095,0,.843,4.421,'tube')
   hoop(g,brass,0,3.112,0,.899,.057);hoop(g,teal,0,3.059,0,.873,.061)
   let mark0=curved(vessel,.854,3.57,.451,1.842,(c,w,h)=>{
     c.fillStyle='#fffaed';c.fillRect(0,0,w,h);c.fillStyle='#163d4c';c.font='bold 148px Microsoft YaHei';c.textAlign='center';c.fillText((i+1)+'  '+sym[i],512,h*.756)})
   let liquid=fluid(vessel,.794,2.803,0xb4dfeb,.319,.042,true)
   let specimen=group(vessel,0,.252,0)
   if(i===0){
     let col0=mesh(specimen,new T.TubeGeometry(new T.CatmullRomCurve3(range(61,j=>V(.392*cos(j*.22),.122+1.396*j/60,.391*sin(.22*j)))),82,.073,8,false),al);col0.scale.y=1.024
   }else if(i===1){
     let metal=seedMesh(specimen,38,steel,new T.DodecahedronGeometry(1),j=>{let r=.405*sqrt(rand()),u=rand()*TAU,l=.135+.118*rand();return [r*cos(u),.162+.72*rand(),r*sin(u),l,l*.749,l,i,u,j]});metal.b.castShadow=true
   }else if(i===2){
     let nail=nail19(specimen,.149,1.861);nail.rotation.z=-.243;nail.position.x=-.147
   }else{
     tube(specimen,copper,range(55,j=>[.331*cos(.39*j),.149+j*.027,.331*sin(.39*j)]),.087,121)
   }
   act(t=>{
     let amp=1-.283*q(t)*rate
     specimen.position.y=.147+3.628*(1-ease(t,0,.234));specimen.scale.set(amp,amp,amp)
     if(i===2){liquid.m.color.copy(col(0xb4dfeb)).lerp(col(0x61c283),q(t));liquid.m.opacity=.292+.237*q(t)}
   })
   let badge=group(o,x,.493,1.351)
   box(badge,navy,0,0,0,2.071,.526,.132,.056);card(badge,0,0,.073,1.97,.443,(i+1)+' · '+metals[i]+'   '+sym[i],'#12464c','#fff6de',.752)
   let sel=box(badge,yellow,0,-.232,.082,1.954,.047,.022,.01)
   act(t=>sel.visible=index()===i+1)
   select(badge,metals[i]+'牌','点按将右侧粒子窗口切到该金属。',()=>{halt();index.set(i+1)})
   if(i===1)runPart(vessel,'气泡',1.348,0,.564,42,-82)
   else select(vessel,metals[i]+'样品','点按查看这支试管的微观过程。',()=>{halt();index.set(i+1)})
   if(i<3)froth19(vessel,[69,42,28][i],reaction,.63,2.174,.61)
 }
 focus('金属表面',[0,1.431,0],.471,.19,.233)
 extra.near=()=>[(index()-2.5)*2.313,1.633,0,.489,-.08,.247]
 extra.diagram=t=>[q(t),index()-1,ease(t,0,.234)]
 extra.micro=t=>{
   let i=index()-1,react=i<3&&v!==2,b=ease(t,.214,.583),x=react?b:0,z=ease(t,.49,.837),salt=v?'S4':'Cl',particles=[]
   if(i!==3){
     for(let j=0;j<6;j++){
       
       let M=j===2&&x>.68?ion[i]:atom[i]
       particles.push([M,(j-2.5)*1.044+(j===2?-.918*x:0),-1.295+(j===2?1.88*x:0),.052,.993])
     }
   }else{
     for(let j=0;j<5;j++)particles.push(['W',(j-2)*1.477,-1.016,.018,.714,.431,j*.457])
   }
   if(v!==2){
     for(let side of [-1,1]){
       particles.push(['HI',1.453+side*(1.066-x*.736),.966-.822*x,.206,1.11*(1-ease(x,.512,.696)),.14])
       particles.push(['HI',side*3.274,.774+side*.628,-.335,1.08,.911])
       particles.push([salt,side*2.043,.04,-.987,v?.632:.836,.914,.711*side])
       if(!v)particles.push([salt,side*3.699,-.669,.07,.847,.45])
     }
     if(react)particles.push(['H2',1.447,.29+1.288*z,.451,1.137*ease(x,.483,.731),.143])
     return {title:metals[i]+'表面',wet:true,keys:i===3?['HI',salt,'W']:[atom[i],salt,ion[i],'H2','HI'],particles,text:i===3?'只看液相，铜在此条件下不置换氢。':x<.51?'H⁺ 靠近金属表面，观察粒子变化。':'形成 '+cations[i]+' 和 H₂，酸根离子仍留在溶液中。'}
   }
   for(let j=0;j<5;j++)particles.push(['W',(j-2)*1.477,.749+.569*sin(j*4.79),.5,.819,.477,j])
   return {title:'水作对照',wet:true,keys:i===3?['W']:[atom[i],'W'],particles,text:'短时间内未观察到明显气泡。'}
 }
 let eq=i=>v===2||i===3?'无明显反应':v?sym[i]+' + H₂SO₄ = '+sym[i]+'SO₄ + H₂↑':sym[i]+' + 2HCl = '+sym[i]+'Cl₂ + H₂↑'
 extra.more='分别点四个金属牌。镁带、锌粒、铁钉和铜丝形状不同，不由气泡数量定量比较金属活动性。'
 extra.rows=t=>[['所选金属',metals[index()-1]],['气泡',v===2||t<.142?'不明显':['较多','明显','较少','无'][index()-1]],['生成的阳离子',v===2||t<.142?'—':cations[index()-1]],['铜丝','无明显变化']]
 extra.note=t=>t<.142?'看金属入液前的形态，选中一支试管。':metals[index()-1]+'　'+eq(index()-1)
}
// One representative oxide formula unit, tracked at its surface, with spectator ions omitted.
function oxideMicro19(copperCase,prog){
 return t=>{
   let u=prog(t),q=ease(u,.188,.593),h=ease(u,.21,.479),f=ease(u,.431,.937)
   let copper=copperCase(),metal=copper?'Cu':'Fe3',particles=[]
   let n=copper?1:3,m=copper?1:2
   for(let i=0;i<m;i++){
     let d=i-(m-1)*.5
     particles.push([metal,d*(2+4.36*f),-.876+.382*f,-.012,1.219,.81*f])
   }
   for(let j=0;j<n;j++){
     let x=(j-(n-1)*.5),y=1.044*f
     particles.push([q>.58?'W':'Ox',x*(1.831+.657*f),-.126+y,.12,.932,f,.72*x])
     for(let side of [-1,1])particles.push(['HI',x*1.913+side*(.698-.39*h),1.417-.981*h,.12,1.191*(1-ease(q,.381,.6)),.297])
   }
   return {title:copper?'氧化铜表面':k===3?'氧化铁表面':'锈层表面',wet:true,keys:[metal,'HI','Ox','W'],particles,
     text:u<.281?'H⁺ 接近氧化物表面，浅色水分子是溶剂。':q>.581?'金属离子进入溶液，晶格中的氧进入水分子。':'晶格内的氧与 H⁺ 结合形成水。'}
 }
}
function ironCross(){
 const o=setScene(4,11.561,6.874,2.596,-.139,.32),rustRemoved=t=>v===2?0:ease(t,.163,.626),eroded=t=>v===1?ease(t,.655,.99):0,lift=t=>v===0?ease(t,.651,.957):0
 let tank=group(o,-1.327,0,.121)
 plate(tank,0,0,7.983,3.451,teal)
 let glass=glassMat(.146)
 for(let d of [-1,1]){
   box(tank,glass,0,1.624,d*1.517,7.557,2.583,.127,.059).renderOrder=10
   box(tank,glass,d*3.723,1.621,0,.113,2.591,2.952,.042).renderOrder=10
   box(tank,glassMat(.497),0,2.906,d*1.512,7.548,.077,.149,.031).renderOrder=11
   box(tank,glassMat(.519),d*3.721,2.906,0,.136,.078,3.116,.032).renderOrder=11
   for(let e of [-1,1])box(tank,chrome,d*3.715,1.616,e*1.517,.075,2.591,.074,.021)
 }
 box(tank,glassMat(.521),0,.352,0,7.531,.189,2.986,.079)
 let liquid=box(tank,glassMat(.428,0xb6deed,.156),0,1.343,0,7.29,1.757,2.887,.063)
 liquid.renderOrder=5;liquid.material.metalness=.053
 let clear=col(0xc0e1e6),golden=col(0xecad25)
 let mount=group(tank,0,1.416,0)
 let nail=group(mount,-3.142,0,0);nail.rotation.z=-pi/2
 let core=nail19(nail,.42,6.233)
 let coat=group(nail),cover=cy(coat,rust,0,3.301,0,.486,5.126)
 let flakes=seedMesh(coat,815,rust,new T.DodecahedronGeometry(1)),grain=range(815,()=>[rand(),rand(),rand(),rand()])
 flakes.b.castShadow=true
 let hooks=group(mount)
 for(let d of [-1,1]){
   let g=group(hooks,1.822*d,0,0)
   tube(g,steel,[[0,1.55,.641],[0,.06,.641],[0,-.494,.381],[0,-.603,0],[0,-.494,-.381],[0,0,-.641],[0,1.55,-.641],[0,1.684,0],[0,1.595,.645]],.039,48)
   cy(g,chrome,0,1.678,0,.069,.64)
   cy(g,brass,0,1.526,0,.172,.198)
 }
 box(hooks,navy,0,2.011,0,4.143,.294,.297,.095)
 for(let x of [-1.836,1.836])nut(hooks,x,2.149,0,.156)
 let cross=group(o,4.115,0,.173)
 plate(cross,0,0,2.827,1.763,teal)
 cy(cross,steel,0,1.672,-.087,.116,2.872)
 let ring0=group(cross,0,2.697,0)
 cy(ring0,navy,0,0,0,1.492,.403,'z');ring(ring0,chrome,0,0,.201,1.428,.052)
 let rim=cy(ring0,rust,0,0,.247,1.314,.175,'z')
 let section=cy(ring0,steel,0,0,.366,.883,.249,'z')
 for(let i=0;i<3;i++)ring(section,chrome,0,.138,0,.161+.199*i,.011,'y')
 let end=group(ring0,0,0,.349)
 let rustPoints=seedMesh(end,151,rust,new T.DodecahedronGeometry(1)),data=range(151,i=>[rand()*TAU,rand(),rand()])
 panel(cross,0,.603,.832,'横截面 · 放大',teal,2.57)
 let gas=group(mount)
 for(let i=0;i<6;i++)froth19(gas,7,t=>v===1?ease(t,.66,.852):0,.311,.467,.351,.884*(i-2.5))
 act(t=>{
   let a=rustRemoved(t),b=eroded(t),z=1-a
   liquid.material.color.copy(clear).lerp(golden,.907*a)
   core.scale.set(1-.233*b,1,1-.233*b)
   mount.position.y=1.35+.971*(1-ease(t,0,.138))+2.342*lift(t)
   cover.visible=a<.811;cover.scale.set(1-.145*a,1,1-.145*a)
   flakes.update(i=>{let [r,s,w,h]=grain[i],d=.498-.088*a,j=r*TAU,q=(.068+.137*s)*ease(z,0,.18+w*.81)
     return [d*sin(j),.862+4.936*w,d*cos(j),q,q*(1+1.484*h),q,r,s,w]})
   rim.visible=z>.005;rim.scale.set(.672+z*.328,1,.672+z*.328)
   section.scale.set(1-.233*b,1,1-.233*b)
   rustPoints.update(i=>{let [ang,r,k]=data[i],radius=.9+.349*z*r,w=z*(.046+.087*k);return [sin(ang)*radius,cos(ang)*radius,.04,w,w,w,ang,r,k]})
 })
 panel(tank,0,.557,1.587,v===2?'水':'稀盐酸',teal,2.019)
 runPart(mount,'铁钉',.042,-1.033,.516,-39,-91)
 select(cross,'截面','拖动查看锈层与铁芯厚度变化。',start)
 select(tank,'酸槽','换成长时间浸泡或水作对照。')
 focus('锈层',[0,1.331,0],.412,-.19,.313)
 extra.near=()=>[-1.273,1.35+.971*(1-ease(p,0,.138))+2.342*lift(p),0,.456,-.182,.302]
 extra.diagram=t=>[rustRemoved(t),eroded(t),lift(t)]
 let oxide=oxideMicro19(()=>false,rustRemoved)
 extra.micro=t=>{
   if(v===2)return {title:'水作对照',text:'只显示表面附近的水分子。锈层无明显变化。',wet:true,keys:['W'],particles:range(10,i=>['W',(i%5-2)*1.57,(floor(i/5)-.5)*1.833,.388*sin(i),.782,.632,.357*i])}
   if(v!==1||t<.65)return oxide(t)
   let u=eroded(t),z=ease(u,.1,.58),particles=range(5,i=>[i===0&&z>.57?'Fe2':'Fe',((i+2)%5-2)*1.169-(i===0?z*1.87:0),-1.211+(i===0?z*1.96:0),0,1.071])
   for(let s of [-1,1])particles.push(['HI',s*(1.071-.771*z),1.164-.743*z,.051,1.171*(1-ease(z,.4,.6)),.26])
   particles.push(['H2',1.051*z,.113+1.217*u,.412,1.154*ease(z,.4,.6),.617])
   return {title:'裸铁与稀酸',keys:['Fe','HI','Fe2','H2'],wet:true,particles,text:'视角转到裸铁。铁与剩余的酸反应，生成 H₂。'}
 }
 extra.rows=t=>[['锈层',rustRemoved(t)>.984?'已除去':rustRemoved(t)>.02?'变薄':'保留'],['溶液',rustRemoved(t)>.03?'显黄色':'无色'],['铁芯',eroded(t)>.02?'逐渐变细':'未明显变细'],['气泡',eroded(t)>.02?'有氢气':'不明显']]
 extra.note=t=>v===2?'水中短暂浸泡不能像稀酸那样去除铁锈。':t<.626?'锈层与稀盐酸反应，生成氯化铁和水。此过程不放出氢气。':v?'锈层消失后铁会继续反应，消耗铁芯并放出氢气。':'及时移出，清洗铁钉。可与继续浸泡的铁芯截面对照。'
}
function oxidePair(){
 let o=setScene(0,10.772,6.355,2.339,.144,.281),n=dial('观察瓶号',1,2,1),z=t=>v===2?0:ease(t,.087,.903)
 extra.inherit=true
 let base0=plate(o,0,0,9.55,4.403,navy)
 box(o,ivory,0,.456,0,9.384,.332,4.303,.147)
 for(let i=0;i<2;i++){
   let x=(i-.5)*4.677
   cy(o,rubber,x,.672,0,2.049,.106)
   cy(o,steel,x,.734,0,1.97,.065)
   let a=flask(o,x,.771,0,1.813,3.774)
   let liquid=lathe(a,glassMat(.498,0xc5e3eb,.193),0,.104,0,[[0,0],[1.641,0],[1.742,.083],[1.738,.17],[.969,1.661],[0,1.661]])
   liquid.renderOrder=5;liquid.material.metalness=.069
   let bed0=seedMesh(a,277,i?coal:rust,new T.DodecahedronGeometry(1))
   let seeds=range(277,()=>[rand(),rand(),rand(),rand()]),clear=col(0xbeddec),end=col(i?0x1289f2:0xffb622)
   let stirrer=group(a),arm=stirred(stirrer,.248,.186,0,4.143);arm.rotation.z=.113
   const label0=group(o,x,.482,2.196)
   box(label0,navy,0,0,0,3.513,.493,.096,.041);card(label0,0,0,.051,3.396,.417,i?'②  氧化铜    CuO':'①  氧化铁    Fe₂O₃','#143a49','#fcf9f3',.761)
   let on0=box(label0,yellow,0,-.203,.062,3.224,.042,.028,.01)
   act(t=>{
     let q=z(t),s=ease(t,.034,.916)
     liquid.material.color.copy(clear).lerp(end,q);liquid.material.opacity=.357+.327*q
     stirrer.rotation.y=s*TAU*3.393
     on0.visible=n()===i+1
     bed0.update(j=>{
       let [r,angle,w,l]=seeds[j],turn=angle*TAU+s*5.412,move=sin(pi*s)**2,dist=sqrt(r)*(1.36-.43*move)
       let radius=(.065+.101*l)*(1-ease(q,r*.47,.568+.421*w))
       return [dist*cos(turn),.143+w*((1-r)*.317+.881*move),dist*sin(turn),radius,radius*.719,radius,j,turn,w]})
   })
   if(i===0)runPart(a,'瓶底',.522,0,1.224,-57,-52)
   else select(a,'氧化铜','拖动看黑色固体与溶液变化。',start)
   select(label0,i?'氧化铜瓶签':'氧化铁瓶签','点按切换右侧粒子观察对象。',()=>{halt();n.set(i+1)})
 }
 extra.close='溶解界面';extra.near=()=>[(n()-1.5)*4.677,1.546,0,.433,-.214,.388]
 extra.diagram=t=>[z(t),n(),ease(t,.034,.916)]
 let micro=oxideMicro19(()=>n()===2,z)
 extra.micro=t=>v===2?{title:'水作对照',keys:['W'],wet:true,text:'短时间内粉末难溶于水。这里只显示水分子。',particles:range(8,i=>['W',(i%4-1.5)*1.973,(floor(i/4)-.5)*1.754,.63*sin(i),.83,.7,.73*i])}:micro(t)
 extra.rows=t=>[['① 氧化铁',z(t)>.944?'溶液显黄色':z(t)>.024?'红褐色减少':'红褐色固体'],['② 氧化铜',z(t)>.944?'溶液显蓝色':z(t)>.024?'黑色减少':'黑色固体'],['气泡','未见明显气泡'],['共同产物',z(t)>.03?'盐和水':'待判断']]
 extra.note=t=>v===2?'水中搅拌后两种固体仍然存在。':t<.11?'观察两瓶的起始颜色。点瓶签可切换方程式。':[['Fe₂O₃ + 3H₂SO₄ = Fe₂(SO₄)₃ + 3H₂O','CuO + H₂SO₄ = CuSO₄ + H₂O'],['Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O','CuO + 2HCl = CuCl₂ + H₂O']][v][n()-1]
}
function acidLamp(){
 let o=setScene(3,11.832,6.474,2.04,-.122,.396),closed=t=>ease(t,.139,.325)-ease(t,.763,.942),light=t=>v<2?ease(closed(t),.913,.999):0
 let power=group(o,-3.287,0,-.943)
 plate(power,0,0,3.839,2.374,navy)
 box(power,ivory,0,1.526,0,3.837,2.549,2.327,.136)
 box(power,navy,0,1.579,1.122,3.629,2.227,.167,.036)
 card(power,0,2.369,1.213,3.002,.471,'低压直流电源','#153e4b','#fff9e8',.772)
 for(let d of [-1,1]){
   let x=.956*d
   grip(power,x,.978,1.314,.197,.243,d<0?black:red).rotation.x=pi/2
   cy(power,brass,x,.978,1.511,.114,.174,'z')
   label(power,d<0?'−':'+',x+.421*d,.992,1.218,.38,.321)
   for(let i=0;i<9;i++)box(power,navy,d*1.924,1.357,(i-4)*.191,.037,1.474,.098,.014)
 }
 let adjust=grip(power,.758,1.803,1.326,.348,.326,rubber);adjust.rotation.x=pi/2
 box(power,ivory,.853,1.963,1.501,.049,.22,.037).rotation.z=-.39
 let led=glow(0x93ed73,.86)
 ball(power,led,-1.32,1.837,1.242,.084)
 card(power,-.671,1.831,1.238,.817,.311,'通电','#153e4b','#e5ffe7',.771)
 let cup=group(o,3.127,0,-.599)
 plate(cup,0,0,4.067,3.764,teal)
 let vessel=vial(cup,0,.289,0,1.751,3.108,'plain')
 fluid(vessel,1.695,2.171,0x9ddceb,.313)
 let hanger=suspended(cup,0,-.308,3.842,1.811,teal)
 for(let i=0;i<2;i++){
   let x=i===0?-.799:.799,color=i?navy:red
   cy(cup,graphite,x,2.389,0,.149,3.224)
   box(cup,color,x,3.871,-.056,.481,.308,.794,.079)
   screw(cup,x,4.031,-.063,.118)
   label(cup,i?'−':'+',x,3.874,.35,.246,.211)
 }
 panel(cup,0,.551,1.786,opt(),teal,2.334)
 let rail0=group(o,-.657,0,1.931)
 plate(rail0,0,0,4.837,1.926,teal)
 let socket=group(rail0,1.065,.292,0)
 cy(socket,rubber,0,.107,0,.641,.183)
 for(let j=0;j<5;j++)cy(socket,brass,0,.203+.09*j,0,.401-.011*j,.078)
 let shell=lathe(socket,glassMat(.193),0,.571,0,[[.286,0],[.316,.29],[.491,.509],[.626,.672],[.696,.927],[.652,1.199],[.551,1.421],[.334,1.593],[.122,1.658],[0,1.672]])
 shell.renderOrder=9
 let tungsten=glow(0xffac21,.561)
 for(let s of [-1,1]){rod(socket,steel,[s*.083,.571,0],[s*.291,1.594,0],.033);cy(rail0,brass,1.064+s*.848,.442,0,.104,.279)}
 let wire=tube(socket,tungsten,range(93,i=>[-.291+.582*i/92,1.595+.061*sin(i*.751),.06*cos(i*.751)]),.028,94)
 let lamp=put(socket,new T.PointLight(0xff9933,0,3.2),0,1.583,0)
 let halo=inkTex(128,128,(c,w,h)=>{let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#fff9b9');grad.addColorStop(.243,'#ffd451bf');grad.addColorStop(1,'#ffc12500');c.fillStyle=grad;c.fillRect(0,0,w,h)})
 let aura=put(socket,new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,toneMapped:false})),0,1.596,0);aura.scale.set(2.819,2.819,1);aura.renderOrder=12
 let knife=group(rail0,-1.978,.629,0)
 for(let i of [0,1.565]){cy(knife,brass,i,-.158,0,.102,.327);for(let s of [-1,1])box(knife,cu,i,.037,.092*s,.204,.32,.052,.02)}
 let toggle0=group(knife)
 box(toggle0,brass,.867,.037,0,1.854,.109,.122,.021)
 grip(toggle0,1.492,.212,0,.137,.259,wine)
 cy(knife,steel,0,.041,0,.071,.345,'z')
 tube(o,cordR,[[-2.331,.978,.652],[-2.117,.682,1.024],[-2.637,.629,1.931]],.067)
 tube(o,cordR,[[-1.072,.629,1.931],[-.771,.397,1.446],[-.441,.477,1.422],[-.439,.476,1.93]],.057)
 tube(o,cordR,[[1.258,.51,1.931],[1.713,.715,1.749],[1.317,2.879,.49],[1.429,4.331,-.538],[2.328,4.069,-.599]],.064)
 tube(o,cordB,[[-4.243,.978,.652],[-4.832,.428,1.394],[-5.462,.381,.417],[-5.417,.572,-2.847],[-2.111,.475,-3.124],[1.921,.552,-2.991],[4.781,2.866,-2.393],[4.841,4.232,-.717],[3.926,4.051,-.595]],.069,107)
 for(let x of [.221,1.911])tube(rail0,cu,[[x,.474,0],[1.066+(x-1.066)*.41,.565,0]],.049,12)
 act(t=>{let s=light(t);toggle0.rotation.z=.914*(1-closed(t));tungsten.color.set(s>.12?0xffb32d:0x363331);tungsten.emissiveIntensity=s*5.241;aura.material.opacity=s*.864;lamp.intensity=s*3.731})
 runPart(toggle0,'开关',.179,1.332,0,-58,-64)
 select(vessel,'烧杯','点按换样品，比较相同电路下的灯丝。')
 select(power,'电源','拖动回看开关通断。',start)
 select(socket,'灯泡','拖动观察灯丝明暗。',start)
 focus('灯丝',[.411,1.691,1.947],.349,.043,.176)
 extra.diagram=t=>[closed(t),light(t)]
 extra.rows=t=>[['样品',opt()],['开关',closed(t)>.971?'闭合':'断开'],['灯丝',light(t)>.227?'发光':'不发光'],['主要粒子', ['H⁺、Cl⁻','H⁺、SO₄²⁻','水分子','乙醇分子'][v]]]
 extra.micro=t=>{
   let particles=[],flow=ease(t,.311,.776)
   if(v<2){
     for(let i=0;i<6;i++){
       let x=(i%3-1)*2.371,y=(floor(i/3)-.5)*2.197
       particles.push(['HI',x-.376+flow*1.966,y+.364*sin(i*3),.19,.986,.713])
       if(!v||i<3)particles.push([v?'S4':'Cl',x+.739-flow*1.916,v?.038:y+.757*sin(.563+i*2.176),-.338,v?.775:.973,.287,.363*i])
     }
     return {title:'左正 · 右负',particles,wet:true,keys:[v?'S4':'Cl','HI'],text:closed(t)>.973?'H⁺ 向负极移动，酸根离子向正极移动。':'两种稀酸都含可自由移动的 H⁺。'}
   }
   let n=v===2?'W':'Et'
   for(let i=0;i<8;i++)particles.push([n,(i%4-1.5)*2.105,(floor(i/4)-.5)*2.349,.359*cos(i),v===2?.941:.682,.97,i*1.238])
   return {title:'分子示意',particles,keys:[n],text:'可移动的离子很少，本装置中灯丝不亮。'}
 }
 extra.note=t=>closed(t)<.94?'回路断开，先看清电极与灯丝的连接。':v<2?'电路闭合，两种稀酸都能导电。它们共同含有 H⁺。':'灯丝不亮，仅说明本装置下电流太弱。'
}
