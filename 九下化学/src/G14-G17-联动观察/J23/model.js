function model(){[salts23,seeds23,uses23,acidGas23,biscuit23,crumbTest23][k]()}
function porcelain23(o,x,y,z,r,h,tone=teal){
 let a=group(o,x,y,z),porcelain=paint(0xfffcf1)
 lathe(a,porcelain,0,0,0,[[0,0],[r*.461,0],[r*.51,h*.099],[r*.673,h*.209],[r*.816,h*.431],[r*.941,h*.732],[r,h*.96],[r*.984,h],[r*.921,h*.973],[r*.861,h*.751],[r*.683,h*.408],[r*.461,h*.199],[0,h*.117]])
 hoop(a,tone,0,h*.91,0,r*.982,.024)
 hoop(a,tone,0,h*.796,0,r*.961,.011)
 hoop(a,brass,0,h*.076,0,r*.482,.018)
 contact(a,0,.007,0,r*2.636,r*2.316)
 return a
}
function saltJar23(o,index,x,z,title,sub,col0,cap,specimen=true){
 let g=group(o,x,.034,z),r=1.111,Q=index===0
 let profile=[[0,0],[r*.861,0],[r*.941,.047],[r,.166],[r,2.743],[r*.986,2.831],[r*.889,2.954],[r*.804,3.071],[r*.799,3.298],[r*.847,3.341],[r*.823,3.427],[r*.686,3.434],[r*.666,3.013]]
 let glass=lathe(g,glassMat(.093),0,0,0,profile);glass.renderOrder=10
 contact(g,0,.014,0,3.749,3.774)
 hoop(g,glassMat(.613),0,.099,0,1.033,.077).renderOrder=10
 hoop(g,glassMat(.449),0,3.382,0,.861,.051).renderOrder=10
 for(let i=0;i<48;i++){
   let a=i*TAU/48,rr=1.116
   cy(g,glassMat(.184),rr*cos(a),.444,rr*sin(a),.026,.455,'y',.03,8).renderOrder=11
 }
 let lid=group(g,0,3.427,0)
 cy(lid,cap,0,.078,0,.981,.264,'y',.983)
 hoop(lid,brass,0,.189,0,.957,.021);hoop(lid,brass,0,-.031,0,.97,.016)
 cy(lid,cap,0,.234,0,.923,.091,'y',.851)
 if(Q){
   cy(lid,oak,0,.284,0,.742,.062)
   for(let i=0;i<8;i++)cy(lid,graphite,.335*sin(i*pi/4),.32,.335*cos(i*pi/4),.06,.023)
   cy(lid,graphite,0,.32,0,.073,.025)
 }else{
   for(let j=0;j<44;j++){let h=j*TAU/44;cy(lid,cap,.989*cos(h),.08,.989*sin(h),.014,.156,'y',.015,6)}
   cy(lid,brass,0,.301,0,.376,.056);cy(lid,cap,0,.359,0,.303,.101)
 }
 let bed0=cy(g,snow,0,1.058,0,1.046,1.726)
 let largeSalt=seedMesh(g,353,mat(0xfffdf1,.11,.346,{bumpMap:rough,bumpScale:.008}),Q?cube:new T.DodecahedronGeometry(1,0),i=>{
   let h=rand()*TAU,s=rand(),r=.978*sqrt(s),b=.048+.089*rand()
   return [r*sin(h),1.878+.277*(1-s)+.141*rand(),r*cos(h),b,b*.832,b,rand()*pi,h,rand()*pi]
 })
 curved(g,r+.015,1.612,1.588,4.304,(c,W,H)=>{
   c.fillStyle='#fff8e9';c.fillRect(0,0,W,H)
   c.fillStyle=col0;c.fillRect(0,H*.041,W,H*.234);c.fillRect(0,H*.826,W,H*.143)
   c.fillStyle='#fffbee';c.textAlign='center';c.font='bold 47px Microsoft YaHei'
   c.fillText(['食 品 样 品','化 学 样 品','化 学 样 品'][index]||'原 料 样 品',W/2,H*.198)
   c.fillStyle='#12313a';c.font='bold 99px Microsoft YaHei';c.fillText(title,W/2,H*.583,W*.609)
   c.font='bold 52px Arial,Microsoft YaHei';c.fillStyle=col0;c.fillText(sub,W/2,H*.767,W*.626)
   c.fillStyle='#fff8e9';c.font='bold 39px Microsoft YaHei';c.fillText('•     '+['食 盐','铵 盐','纯 碱'][index]+'     •',W/2,H*.931)})
 return g
}
function salts23(){
 let o=setScene(1,11.312,6.917,2.143,-.119,.361)
 let info=[['氯化钠','NaCl','钠离子','氯离子','Na','Cl',1],['氯化铵','NH₄Cl','铵根离子','氯离子','NH4','Cl',1],['碳酸钠','Na₂CO₃','钠离子','碳酸根离子','Na','C3',2]][v]
 let colorNames=['#11607b','#8c361c','#13664e']
 let case0=group(o,.28,0,-1.442)
 box(case0,oak,0,.288,.018,9.573,.553,2.939,.132)
 box(case0,brass,0,.467,0,9.578,.034,2.945,.014)
 box(case0,mtl(0x244245),0,.584,0,9.312,.045,2.841,.021)
 contact(case0,0,.04,0,11.411,5.241)
 for(let i=0;i<3;i++){
   let x=(i-1)*3.125
   let seat=group(case0,x,.596,0)
   cy(seat,i===v?brass:graphite,0,.021,0,1.341,.069)
   cy(seat,navy,0,.071,0,1.289,.047)
   let jar=saltJar23(seat,i,0,0,['氯化钠','氯化铵','碳酸钠'][i],['NaCl','NH₄Cl','Na₂CO₃'][i],colorNames[i],[oak,wine,teal][i])
   jar.position.y=.102
   act(t=>{jar.rotation.y=i===v?.697*(1-ease(t,.01,.329))-.081:.32*(1-i)-.081})
   if(i===v)runPart(jar,'读瓶签',2.663,0,.852,i===2?-61:63,-64)
   else select(jar,'样品 '+(i+1),'点按查看另一种盐的组成。',()=>setOption(i))
 }
 let cloth=linen(o,-1.332,1.61,5.679,2.827,0x124d57,-.105)
 let dish=porcelain23(o,-1.63,.206,1.702,1.486,.718,teal)
 let plate0=cy(dish,snow,0,.486,0,1.123,.333,'y',1.242)
 let data=range(286,i=>[rand(),rand(),rand(),rand(),rand()])
 let crystal=v===0?new RoundedBoxGeometry(1,1,1,1,.068):v===1?new T.OctahedronGeometry(1):new T.DodecahedronGeometry(1)
 let batch=seedMesh(dish,data.length,mat(0xfffdf0,.08,.283,{bumpMap:rough,bumpScale:.019}),crystal)
 batch.b.castShadow=true
 let pile=t=>ease(t,.153,.438)
 act(t=>{
   let u=pile(t)
   batch.update(i=>{
     let [a,b,h,n,w]=data[i],r=1.171*sqrt(a),s=.099+.154*n,ang=b*TAU
     let dist=1-a,coord=.626+.07*h+dist*(.106+.474*h)+u*.147*dist
     return [r*sin(ang),coord,r*cos(ang),s*(v===0?1.048:.657),s*(v===1?.746:.896),s*(v===2?.573:.874),w*TAU,ang,h*TAU]
   })
 })
 select(dish,'样品碟','拖动回看取样，点按换一种盐。')
 let scoop=group(o,-.984,1.426,1.78)
 let oval=lathe(scoop,chrome,0,0,0,[[0,0],[.214,.018],[.343,.082],[.469,.22],[.469,.249],[.422,.219],[.349,.119],[.169,.049],[0,.036]])
 oval.scale.x=1.354
 rod(scoop,chrome,[.519,.193,0],[1.379,.284,0],.067,.059)
 rod(scoop,oak,[1.294,.283,0],[2.846,.395,0],.145,.178)
 for(let i=0;i<3;i++)cy(scoop,brass,1.368+.127*i,.298+.009*i,0,.151,.041,'x')
 let heap=bed(scoop,.396,.142,83,snow,.072)
 act(t=>{let u=ease(t,.124,.274)*(1-ease(t,.316,.525))
   scoop.position.set(-1.27+(1-u)*.426,1.666+.215*(1-u),1.588+.213*(1-u))
   scoop.rotation.z=.11+.19*u;scoop.rotation.x=1.456*u;heap.scale.setScalar(max(.001,1-pile(t)))})
 falling(o,-1.389,1.629,1.756,.647,pile,snow,.387)
 select(scoop,'药匙','拖动跟随取样。',start)
 let ratio=group(o,3.198,0,1.776)
 let stand=plate(ratio,0,0,3.579,1.709,teal)
 box(ratio,navy,0,.759,0,3.416,.941,.663,.089)
 let pos=info[6]
 // Charges balance in each displayed formula unit. The tokens are movable
 // counting aids with explicit labels, not a proposed crystal structure.
 for(let j=0;j<pos+1;j++){
   let anion=j===pos,y=anion?1.05:-1.05,x=anion?.775:-.797+(pos===2?(2*j-1)*.399:0)
   let b=group(ratio,x,1.455,0)
   let name=anion?(v===2?'CO₃²⁻':'Cl⁻'):(v===1?'NH₄⁺':'Na⁺')
   let rad=anion?.521:pos===1?.52:.352
   let m=anion?teal:blue
   cy(b,brass,0,0,0,rad,.162,'z')
   cy(b,m,0,0,.083,rad*.944,.083,'z')
   label(b,name,0,0,.132,rad*1.759,rad*.859)
   let pole=cy(ratio,steel,x,1.433,0,.036,1)
   act(t=>{let u=ease(t,.214+.091*j,.625+.092*j)
     b.position.y=1.321+.529*u;pole.position.y=1.141+.349*u;pole.scale.y=.437+.679*u
     b.rotation.y=2.79*(1-u)
   })
   select(b,'组成模型','拖动核对个数比与电荷。',start)
 }
 displayAt(ratio,0,.741,.359,3.192,.676,t=>info[1]+'   '+(t>.573?pos+' ∶ 1':'?  ∶  ?'),'#ffebaf')
 runPart(ratio,'核对组成',.939,.132,.331,72,-136)
 focus('样品碟',[-1.599,.946,1.639],.381,.186,.537)
 extra.micro=t=>{
   let q=ease(t,.193,.751),P=[]
   for(let j=0;j<3;j++){
     let x=(j-1)*2.773
     let y=(j%2-.5)*1.786
     for(let h=0;h<pos;h++){
       let offset=(h-.5*(pos-1))*1.06
       P.push([info[4],x+offset,lerp(y+.078*(h===0?1:-1)-.482,1.141,q),.35*sin(j*2.57),v===1?.818:1.092,.329,.266*j])
     }
     P.push([info[5],x+.258*(1-q),lerp(y+.647,-1.142,q),-.214*cos(j),v===2?.873:1.083,.337,.248*j])
   }
   return {title:'离子个数比',text:'按化学式计数，位置只为分组示意。',particles:P,keys:[info[4],info[5]]}
 }
 extra.diagram=t=>[ease(t,.193,.751),pos,info[1],info[2],info[3]]
 extra.rows=t=>[['样品',info[0]],['阳离子',info[2]],['阴离子',info[3]],['个数比',t>.573?pos+' ∶ 1':'待分组']]
 extra.note=t=>t<.381?'食盐以氯化钠为主要成分。实验室样品不得品尝。':v===1?'铵根离子带一个单位正电荷，氯化铵也属于盐。':v===2?'一个 CO₃²⁻ 与两个 Na⁺ 电荷平衡。纯碱属于盐。':'Na⁺ 与 Cl⁻ 按 1 ∶ 1 组成氯化钠。不同的盐可以含相同的离子。'
 extra.more='三件样品各自独立，切换时同时更换样品碟。食盐、氯化钠和盐类分别是日常产品、一种化合物和一类化合物。盐还包括硝酸钠、硫酸铜和高锰酸钾等。'
}
function seeds23(){
 let o=setScene(2,10.821,6.943,2.199,-.166,.364),n=dial('追踪籽粒',1,10,2)
 extra.inherit=true
 let rho=[1.08,1,1.17][v],light=i=>i<4,grainRho=i=>i<4?1.04:1.13
 let y1=t=>ease(t,.147,.642)
 let counts=t=>t<.59?'分离中':v===0?'4 浮 6 沉':v===1?'全部下沉':'全部上浮'
 let seedPos=(t,i,density)=>{
   let f=ease(t,.057+.008*i,.188+.012*i),u=ease(t,.217+.008*i,.634+.015*i),top=grainRho(i)<density
   let loc=[[-.947,.538],[.071,.562],[1.06,.516],[-.952,-.425],[-.481,.006],[.549,.011],[.129,-.544],[1.076,-.449],[-.561,1.041],[.569,1.011]][i]
   return [loc[0]+.108*sin(i+18*t)*sin(u*pi),lerp(3.963,2.353,f)+u*(top?.751:-1.791)+.064*sin(i*8+17*t)*(1-u),loc[1]-.294+.147*cos(i*3+15*t)*sin(u*pi)]
 }
 let dark=mat(0x9b5f1d,.028,.791,{bumpMap:rough,bumpScale:.036}),pale=mat(0xffce66,.032,.769,{bumpMap:rough,bumpScale:.037})
 for(let col0 of [0,1]){
   let x=(col0-.5)*5.079,chamber=group(o,x,0,-.063),density=col0?rho:1
   plate(chamber,0,0,4.744,3.769,col0?navy:teal)
   box(chamber,ivory,0,.316,0,4.331,.091,3.449,.036)
   let edges=glassMat(.483),sidewall=glassMat(.127)
   for(let d of [-1,1]){
     box(chamber,sidewall,0,2.078,d*1.486,3.989,3.389,.103,.049).renderOrder=10
     box(chamber,sidewall,d*1.938,2.078,0,.103,3.383,2.961,.05).renderOrder=10
     box(chamber,edges,0,3.768,d*1.488,4.041,.072,.146,.034).renderOrder=11
     box(chamber,edges,d*1.942,3.768,0,.148,.074,3.026,.033).renderOrder=11
     for(let s of [-1,1])cy(chamber,edges,d*1.942,2.071,s*1.477,.053,3.427).renderOrder=11
   }
   box(chamber,glassMat(.502),0,.389,0,3.971,.091,3.029,.04)
   let brine=box(chamber,glassMat(.297,0x94d4ed,.143),0,1.784,0,3.708,2.657,2.808,.04)
   brine.material.metalness=.101;brine.renderOrder=5
   box(chamber,glassMat(.261,0x8bd2db,.191),0,3.128,0,3.681,.041,2.814,.014).renderOrder=7
   for(let j=0;j<11;j++)box(chamber,navy,-1.692,j*.247+.584,1.546,j%5?.148:.277,.019,.009)
   for(let i=0;i<10;i++){
     let plant=group(chamber),shell=group(plant)
     let scl=i<4?.837:1
     let hull=lathe(shell,light(i)?pale:dark,0,0,0,[[0,-.383],[.067,-.291],[.133,-.112],[.144,.041],[.132,.162],[.093,.271],[.026,.321],[0,.342]],20)
     hull.scale.z=.831
     for(let a of [-1,1]){
       tube(shell,light(i)?mtl(0x9f7840):mtl(0xefbd64),[[0,-.369,0],[a*.09,-.224,.046],[a*.133,.012,.068],[a*.112,.164,.043],[0,.34,0]],.014,19)
     }
     rod(shell,dark,[0,-.356,0],[.067,-.561,0],.017,.004)
     shell.scale.setScalar(scl)
     let select0=ring(plant,glow(0xff9b08,.836),0,0,.073,.439,.026);select0.rotation.x=-.721;select0.scale.y=.729;select0.material.transparent=true;select0.material.depthWrite=false;select0.renderOrder=12
     act(t=>{
       plant.position.set(...seedPos(t,i,density))
       let u=ease(t,.097,.769)
       shell.rotation.set(.543*sin(ig(i)+6*u)*(1-u),.491*sin(ig(i)+5*u),1.511+(.319-.182*u)*sin(ig(i)+7*u))
       select0.visible=i===n()-1&&!only
     })
     select(plant,'第 '+(i+1)+' 粒','点按同时追踪两槽中的同号籽粒。',()=>{halt();n.set(i+1)})
   }
   let cradle=group(chamber,0,3.818,0)
   for(let j=0;j<2;j++){
     let row=group(cradle,0,0,(j?1:-1)*1.07)
     cy(row,steel,0,0,0,.044,3.639,'x')
     for(let i=0;i<5;i++)cy(row,brass,(i-2)*.82,0,0,.078,.173,'x')
     let wing=group(row)
     box(wing,mat(0x204b56,.149,.468,{transparent:true,opacity:.58,depthWrite:false}),0,0,(j?-1:1)*.516,3.431,.064,1.028,.029)
     for(let i=0;i<12;i++)box(wing,steel,(i-5.5)*.285,.006,(j?-1:1)*.515,.035,.048,1.025)
     act(t=>{let u=ease(t,0,.128);wing.rotation.x=(j?-1:1)*u*1.516;wing.visible=t<.218})
   }
   let arm=group(chamber,1.845,3.804,-.118)
   cy(arm,brass,0,0,0,.096,2.694,'z')
   let lever=group(arm)
   cy(lever,chrome,0,.352,0,.044,.788);ball(lever,col0?red:green,0,.809,0,.162)
   act(t=>lever.rotation.z=1.254*ease(t,.028,.139))
   panel(chamber,0,.268,1.874,col0?(v===1?'清水 · 对照':'盐水 · 实验'):'清水 · 参照',col0?navy:teal,2.86)
   for(let x0 of [-.833,.833])cy(chamber,brass,x0,3.937,-1.492,.039,.443)
   let densityDisplay=displayAt(chamber,0,4.327,-1.493,2.343,.532,t=>density.toFixed(2)+' g/cm³')
   if(col0){runPart(lever,'释放杆',.71,0,0,-62,-68);select(densityDisplay,'右槽溶液','点按改变右槽密度。')}
   else{select(lever,'左槽释放杆','拖动回看同时释放。',start);select(densityDisplay,'清水参照','拖动查看原样品。',start)}
 }
 function ig(i){return i*3.571}
 extra.close='籽粒';extra.near=()=>{let [x,y,z]=seedPos(p,n()-1,rho);return [2.539+x,y,z-.063,.327,-.194,.429]}
 extra.diagram=t=>[rho,grainRho(n()-1),n(),y1(t),seedPos(t,n()-1,rho)[1],seedPos(t,n()-1,1)[1]]
 extra.rows=t=>[['右槽密度',rho.toFixed(2)+' g/cm³'],['所选籽粒',n()+' 号 · '+(n()<5?'较轻':'较重')],['清水槽',t<.59?'分离中':'全部下沉'],['右槽',counts(t)]]
 extra.note=t=>t<.216?'两槽放相同的模拟样本。浅黄为轻籽，棕黄为重籽。':t<.611?'金色圈标出相同编号的籽粒。比较它在两槽中的去向。':v===0?'盐水密度介于两类籽粒之间，可以按浮沉分开。':v===1?'清水密度小于两类籽粒，全部下沉。':'盐水密度高于两类籽粒，重籽也一起浮起。'
 extra.more='海水、盐湖、盐井和盐矿都是氯化钠的来源。还可用于调味、腌制、配制生理盐水、工业制取纯碱等。密度值为课堂假设，省略气泡附着等干扰。金色圈标出所选籽粒。'
}
function uses23(){
 let o=setScene(v===0?4:v===1?1:2,11.673,6.857,2.294,.129,.34)
 const open=t=>ease(t,.126,.794),names=['纯碱','小苏打','碳酸钙'],formulas=['Na₂CO₃','NaHCO₃','CaCO₃']
 if(v===0){
   let stage=group(o,0,0,0)
   let raw=group(stage,-4.046,.015,-.322)
   linen(stage,-3.991,-.381,2.968,3.856,0x2b514d,.063)
   let drum=group(raw,0,.183,-.175)
   cy(drum,paint(0x0b4e62),0,1.438,0,1.118,2.823)
   cy(drum,steel,0,2.861,0,1.119,.123)
   for(let y of [.089,.578,2.231,2.817])hoop(drum,steel,0,y,0,1.116,.043)
   let white=bed(drum,1.033,2.937,337,snow,.105)
   curved(drum,1.125,1.391,1.36,3.714,(c,w,h)=>{
     c.fillStyle='#fff8e3';c.fillRect(0,0,w,h);c.textAlign='center'
     c.fillStyle='#126362';c.fillRect(0,0,w,h*.226);c.fillStyle='#fff8e3';c.font='bold 43px Microsoft YaHei';c.fillText('玻 璃 原 料',w/2,h*.16)
     c.fillStyle='#173340';c.font='bold 112px Microsoft YaHei';c.fillText('纯碱',w/2,h*.589);c.font='bold 63px Arial';c.fillText('Na₂CO₃',w/2,h*.852)
   })
   select(drum,'纯碱','点按更换原料种类。')
   let base0=plate(stage,.537,-.111,4.983,4.373,iron)
   box(base0,graphite,0,.386,0,4.672,.289,4.034,.124)
   cy(base0,rubber,0,.604,0,1.592,.173)
   cy(base0,chrome,0,.718,0,1.467,.106)
   let piece=group(base0,0,.768,0),m=glassMat(.32,0x35a080,.481)
   let skin=lathe(piece,m,0,0,0,[[0,0],[.656,.004],[.809,.081],[.853,.264],[.856,1.986],[.809,2.156],[.683,2.349],[.413,2.526],[.318,2.651],[.315,3.414],[.341,3.441],[.359,3.513],[.346,3.588],[.246,3.593],[.248,2.672],[.337,2.515],[.608,2.303],[.778,2.128],[.789,.242],[.714,.148],[0,.159]])
   skin.renderOrder=11
   for(let y of [.156,.233,1.903,1.981,3.314,3.522])hoop(piece,glassMat(.413,0x398471),0,y,0,y<2?.848:.335,.027)
   let glassColor=col(0x53aa92),warm=col(0xff4f06)
   let point=put(piece,new T.PointLight(0xff7f2c,1,3),0,1.207,0)
   act(t=>{let u=ease(t,.06,.873);m.color.copy(warm).lerp(glassColor,u);m.opacity=.797-.472*u
     m.emissive.copy(warm);m.emissiveIntensity=.91*(1-u);point.intensity=2.674*(1-u)})
   for(let d of [-1,1]){
     let jaw=group(base0,0,.786,0),cavity=mesh(jaw,new T.CylinderGeometry(.968,.968,2.347,49,1,true,d===1?.006:pi+.006,pi-.012),iron,0,1.175,0)
     cavity.material=metal(0x778893,.427);cavity.material.side=T.DoubleSide
     for(let h of [.146,.478,1.681,2.12]){
       let arc=range(33,k=>[d*1.036*sin(pi*k/32),h,1.039*cos(pi*k/32)])
       tube(jaw,chrome,arc,.084)
     }
     for(let z of [-.996,.996]){
       box(jaw,iron,0,1.156,z,.17,2.338,.121,.037)
       for(let y of [.209,1.928])screw(jaw,0,y,z+.076,.086,'z')
     }
     box(jaw,navy,d*1.061,1.16,0,.244,2.516,.771,.057)
     cy(jaw,brass,d*1.109,1.457,.046,.226,.631,'x')
     act(t=>jaw.position.x=d*open(t)*1.161)
     if(d===1)runPart(jaw,'模具',1.314,.66,.496,51,-77)
     else select(jaw,'另一半模具','拖动观察成品轮廓。',start)
   }
   for(let z of [-1.47,1.462])cy(base0,chrome,0,.695,z,.116,4.752,'x')
   panel(base0,0,.492,2.084,'玻璃成型 · 示意',teal,2.971)
   select(piece,'玻璃瓶','拖动查看成型后的制品。',start)
   let side=group(o,4.348,0,-.309)
   plate(side,0,0,2.232,3.601,teal)
   for(let j=0;j<3;j++){
     let glass0=group(side,(j===1?-.382:.18),.328,-1.178+j*1.103)
     glass0.scale.setScalar(.609-.061*j)
     let b=glass0.add(skin.clone());glass0.children[0].material=glassMat(.435,[0x256b45,0x944110,0x358c9a][j])
     hoop(glass0,glassMat(.656),0,3.561,0,.311,.062)
     cy(glass0,navy,0,3.662,0,.392,.213)
     select(glass0,'玻璃制品','点按选择另一种用途。')
   }
   focus('开模',[.517,2.569,-.077],.699,.078,.136)
 }else if(v===1){
   linen(o,-.057,0,10.264,4.991,0x435953,.02)
   let cutting=group(o,.286,.215,.252)
   box(cutting,oak,0,.172,.328,4.641,.331,4.113,.164)
   let mold=group(cutting,0,.343,.401)
   cy(mold,chrome,0,.139,0,1.789,.264)
   lathe(mold,iron,0,0,0,[[1.702,.059],[1.848,.239],[1.877,1.126],[1.923,1.157],[1.912,1.203],[1.735,1.194],[1.707,.264]])
   hoop(mold,chrome,0,1.168,0,1.922,.058)
   let warm=mat(0xe7b657,.021,.713,{bumpMap:rough,bumpScale:.04})
   let dough=group(mold,0,.216,0)
   let bun=lathe(dough,warm,0,0,0,[[0,0],[1.647,.04],[1.693,.258],[1.714,.813],[1.671,1.095],[1.417,1.245],[1.077,1.342],[.678,1.41],[.396,1.429],[0,1.444]])
   let toppings=seedMesh(dough,256,ivory,ballG,i=>{
     let a=rand()*TAU,r=1.432*sqrt(rand()),y=1.443-.091*r*r
     return [r*sin(a),y,r*cos(a),.022,.013,.059,.014,a+.721*rand(),.171]})
   let pale=col(0xffe4a8),amber=col(0xba6517)
   act(t=>{dough.scale.y=.467+1.191*open(t);warm.color.copy(pale).lerp(amber,ease(t,.353,.957))})
   let shaker=group(o,-3.503,.225,-.243)
   cy(shaker,milk,0,1.309,0,1.045,2.58)
   for(let y of [.091,2.529])hoop(shaker,brass,0,y,0,1.054,.039)
   grip(shaker,0,2.673,0,1.096,.331,wine)
   curved(shaker,1.059,1.279,1.998,3.966,(c,w,h)=>{
     c.fillStyle='#f9e7c8';c.fillRect(0,0,w,h);c.fillStyle='#b14229'
     c.fillRect(0,0,w,h*.214);c.fillRect(0,h*.865,w,h*.132);c.textAlign='center'
     c.fillStyle='#fff8d8';c.font='bold 61px Microsoft YaHei';c.fillText('含  小  苏  打',w/2,h*.147)
     c.fillStyle='#883721';c.font='bold 131px Microsoft YaHei';c.fillText('发酵粉',w/2,h*.576);c.font='bold 62px Arial';c.fillText('NaHCO₃',w/2,h*.778)})
   select(shaker,'发酵粉','点按换一种用途。')
   let bowl=porcelain23(o,3.886,.214,.161,1.367,1.084,green)
   cy(bowl,snow,0,.602,0,1.077,.463);bed(bowl,1.129,.776,369,snow,.089)
   let whisk=group(bowl,0,.556,0);whisk.rotation.z=-.259
   for(let j=0;j<8;j++){
     let whip=group(whisk);whip.rotation.y=pi*j/8
     tube(whip,steel,[[-.039,1.872,0],[-.465,.96,0],[-.403,.204,0],[0,0,0],[.403,.204,0],[.465,.956,0],[.036,1.87,0]],.021,34)
   }
   cy(whisk,brass,0,1.883,0,.162,.24)
   cy(whisk,oak,0,2.658,0,.162,1.344)
   for(let y of [2.063,3.293])hoop(whisk,steel,0,y,0,.169,.028)
   act(t=>whisk.rotation.y=4.15*open(t))
   runPart(mold,'面点',1.269,0,1.29,-38,-73)
   select(whisk,'搅拌器','拖动比较面坯体积。',start)
   focus('面坯',[.258,2.024,.716],.514,.16,.392)
 }else{
   const vein=inkTex(1024,512,(c,w,h)=>{
     c.fillStyle='#edece0';c.fillRect(0,0,w,h)
     for(let j=0;j<91;j++){
       c.lineWidth=rand()*4+.73;c.strokeStyle=j%3?'#907c6524':'#6f879336';let y=(rand()-.1)*h
       c.beginPath()
       for(let k=0;k<80;k++){let x=k*13;y+=rand()*13-5+3*cos(.25*k+j);c.lineTo(x,y)}
       c.stroke()
     }
   })
   let marble=mat(0xffffff,.061,.429,{map:vein,bumpMap:vein,bumpScale:.016}),stone=mat(0xa6a59c,.069,.864,{roughnessMap:rough,bumpMap:rough,bumpScale:.058})
   let arch=group(o,.839,0,-.294);arch.rotation.y=-.106
   for(let i=0;i<4;i++){
     let x=.268*i
     box(arch,marble,0,.189+i*.374,0,7.977-i*.21,.397,4.518-.691*i,.043)
     box(arch,marble,0,.353+i*.374,0,8.031-i*.21,.082,4.58-.691*i,.021)
     for(let j=0;j<5;j++)box(arch,stone,(j-2)*1.487,.19+i*.374,2.265-.344*i,.016,.301,.013)
   }
   let railing=group(arch,0,1.517,0)
   for(let i=0;i<4;i++){
     let x=(i-1.5)*2.199,post=group(railing,x,0,0)
     box(post,marble,0,.228,0,.773,.439,.767,.052)
     box(post,marble,0,1.347,0,.572,2.127,.585,.049)
     for(let y of [.456,2.314,2.482])box(post,marble,0,y,0,.779,.139,.772,.041)
     for(let d of [-1,1])for(let j=0;j<3;j++)box(post,marble,d*.134,1.39,j===0?-.306:.306,.051,1.513,.045,.021)
     let petal=group(post,0,2.553,0)
     lathe(petal,marble,0,0,0,[[0,0],[.361,.022],[.324,.125],[.251,.19],[.339,.297],[.345,.451],[.279,.552],[.131,.667],[.081,.774],[0,.802]])
     for(let j=0;j<9;j++){let angle=j*TAU/9
       let bud=ball(petal,marble,.282*sin(angle),.383,.282*cos(angle),.087,.199,.087);bud.rotation.y=angle;bud.rotateX(-.178)}
     act(t=>{post.position.y=.529*(1-ease(t,.09+.051*i,.322+.051*i));petal.position.y=2.537+.354*(1-ease(t,.48,.808))})
   }
   for(let i=-1;i<=1;i++){
     let x=2.199*i,rail=group(railing,x,.05,0)
     for(let y of [.318,1.494,1.997])box(rail,marble,0,y,0,1.678,.157,.407,.044)
     box(rail,marble,0,.926,0,1.694,1.106,.202,.039)
     for(let j of [-1,1]){
       let circle=ring(rail,marble,.337*j,.919,.119,.224,.052)
       box(rail,marble,.61*j,.911,.119,.087,.83,.075,.027)
       cy(rail,marble,.453*j,1.773,0,.111,.443)
     }
     act(t=>{rail.position.y=.05+.756*(1-ease(t,.44,.786));rail.visible=true})
   }
   let raw=group(o,-4.188,0,1.045)
   plate(raw,0,0,2.654,2.765,teal)
   let rock=mesh(raw,new T.DodecahedronGeometry(1.173,1),marble,0,1.249,0);rock.scale.set(1.039,.875,.871);rock.rotation.z=.456
   panel(raw,0,.481,1.416,'大理石样品',teal,2.39)
   select(raw,'大理石','点按换一种原料。')
   runPart(railing,'汉白玉栏杆',1.51,0,.143,43,-69)
   select(arch,'台基','拖动观察栏杆的组成。',start)
   focus('石材纹理',[1.701,3.436,.1],.642,.149,.236)
 }
 let uses=['玻璃制品','发酵粉','汉白玉栏杆']
 extra.diagram=t=>[open(t),names[v],formulas[v],uses[v]]
 extra.rows=t=>[['名称',names[v]],['化学式',formulas[v]],['观察对象',uses[v]],['用途',open(t)>.461?['制玻璃','使面坯膨松','建筑材料'][v]:'待判断']]
 extra.note=t=>[
   '纯碱是制玻璃的原料之一。开模展示制品，并未把纯碱单独熔化成玻璃。',
   '小苏打参与产气，帮助面坯膨松。第 5 幕可剖开饼干观察气孔。',
   '汉白玉是一种大理石。按组装示意，观察雕刻后的栏杆和台基。'
 ][v]
 extra.more='材料和制品按观察需要缩放。玻璃成型与石雕装配只展示用途，面点膨松采用压缩时间。'
}

