function model(){[feed,separate,boil,harvest,explore][k]()}
const grit=mat(0x975833,.018,.84),rawSalt=mat(0xd7c49c,.07,.54)
function feed(){
 let o=setScene(0,10.87,6.03,2.22,-.25,.329),a=vial(o,-1.72,0,0,1.84,3.31,'plain')
 let end=[4,3,5][v],add=t=>stages(clamp(t*1.25),[0,.25,.5,.75,1]),u=t=>end*add(t),s=t=>min(3.6,u(t)*.9*ease(t,0,.83))
 fluid(a,1.767,1.966,0x9dd4ef,.38);crystals(a,1.47,.155,t=>(u(t)*.9-s(t))*.962);crystals(a,1.45,.17,t=>u(t)*.147,false,grit,119)
 let spoon=spatula(o,-.93,4.04,0,t=>add(t)===1?1:add(t)*4%1,3.44,rawSalt)
 falling(a,.79,3.99,0,3.73,t=>add(t),rawSalt)
 let rod0=stir(a,1.061,4.79)
 let tray=group(o,2.61,0,.64);plate(tray,0,0,3.51,2.89,teal)
 let pile=saltBowl(tray,0,.3,0,1.347,t=>0,rawSalt,t=>1-u(t)/5)
 displayAt(tray,0,.529,1.476,2.911,.459,t=>'剩余 '+grams(5-u(t)))
 graduate(o,3.68,0,-1.62,.495,3.62,10,t=>0)
 runPart(spoon,'逐次加入',.01,.334,0,66,-29);select(tray,'余样','切换投料质量。');runPart(a,'未溶物',.42,-.88,0,-53,-49)
 focus('杯底',[-1.72,.5,0],.42,.011,.58)
 solutionMicro('Na',t=>u(t)>.001?s(t)/(u(t)*.9):0,'粗盐中的 NaCl',10)
 extra.diagram=t=>[u(t),s(t)];extra.rows=t=>[['剩余粗盐',grams(5-u(t))],['投料',grams(u(t))],['已溶 NaCl',grams(s(t))],['杯中固体',grams(u(t)-s(t))]]
}
function separate(){
 let o=setScene(0,10.68,8.827,3.913,.212,.205)
 plate(o,.354,0,6.93,3.56,navy);cy(o,chrome,2.39,3.449,0,.082,6.33)
 let a=fineFilter(o,.49,3.423,0),b=vial(o,-.785,.3,0,1.456,2.487,'plain')
 let f=t=>ease(t,.07,.8),fill=t=>ease(t,.174,.967),mud=t=>ease(t,.109,.437)*(1-ease(t,.673,.933)),bad=v===1
 let soup=cy(a,glassMat(.61,0xb97946),0,.698,0,.028,1,'y',.782)
 act(t=>{let q=mud(t);soup.visible=q>.01;soup.position.y=.21+.53*q;soup.scale.set(q,q,q)})
 let refer=flaskRack(o,-3.266,.493,[['原样',t=>.766,0x966043,grit,t=>.4],['滤液',t=>fill(t)*.77,bad?0xb57c55:0xa2d9ea,grit,t=>bad?fill(t)*.199:0]],.764)
 select(refer.a,'澄清度','点按比较换纸前后样品。');let trap=group(a,0,.218,0);crystals(trap,.36,.246,t=>fill(t)*(bad?.23:.79),false,grit,59)
 let stick=stirred(a,-.764,.979,0,2.953);stick.rotation.z=.39
 let cup=group(o,-.881,6.02,0),cup0=vial(cup,-1.097,-1.74,0,1.102,1.764,'plain')
 let geo0=new T.CylinderGeometry(1.035,1.035,1,80),pos=geo0.attributes.position,orig=pos.array.slice(),m0=glassMat(.68,0x8b5a29)
 let mix=mesh(cup0,geo0,m0,0,.124,0);mix.renderOrder=6
 act(t=>{let u=f(t);mix.visible=u<.994
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),h=clamp(1.622-(1.04-x)*Math.tan(.28+.949*ease(t,0,.68)),0,1.623)
 pos.setY(i,(orig[3*i+1]+.5)*h*(1-ease(u,.441,1)))}
 pos.needsUpdate=true;geo0.computeVertexNormals()})
 act(t=>cup.rotation.z=-.28-.949*ease(t,0,.68))
 stream(o,[[-.86,6.03,0],[-.664,5.508,0],[-.237,4.443,0]],f,glassMat(.67,0xad753f),.069)
 stream(o,[[.49,2.21,0],[.542,1.614,0],[.553,.557,0]],fill,glassMat(.61,bad?0xbd8454:0x98d6f7))
 waterFill(b,1.383,1.618,fill,bad?0xb37a3e:0x88cfe8,bad?.61:.35)
 if(bad){crystals(b,1.17,.16,t=>.465*fill(t),false,grit,54);tube(a,grit,[[0,.28,.159],[.14,.54,.304],[-.07,.747,.48],[.168,1.144,.77]],.051)}
 runPart(stick,'玻璃棒',2);select(a,'滤纸','切换破损滤纸与重滤。');runPart(b,'滤液',1,-.75,0,-61,-38)
 focus('三靠',[.277,3.651,0],.63,.18,.256)
 extra.grid=true
 extra.torn=bad
 extra.note=()=> '本幕另取含少量可溶性镁盐的粗盐水。泥沙留在完好的滤纸上，溶解的盐可随水通过。点「原理与教材」查看过滤要领。'
 extra.micro=t=>({title:'滤纸孔隙',text:bad?'破损处有泥沙漏过。':'泥沙被截留，滤液中仍有可溶性杂质。',wet:true,keys:['Sand','Na','Cl','Mg'],particles:['Na','Cl','Sand','Mg','Cl','Sand','Na','Cl','Sand','Cl'].map((key,i)=>{
 let x=(i%5-2)*1.77,u=ease(t,.052+i*.027,.573+i*.039)
 return [key,x+.23*sin(5*t+i),lerp(i<5?1.039:2.031,key==='Sand'&&(!bad||i!==8)?.598:i<5?-2:-1.02,u),cos(i*2)*.68,.89,.278]})})
 extra.diagram=t=>[fill(t),bad];extra.rows=t=>[['滤纸',bad?'有破口':'完整'],['滤液',t<.2?'待收集':bad?'浑浊':'澄清'],['可溶杂质','随滤液通过']]
}
function boil(){
 let o=setScene(0,9.47,6.99,2.84,-.264,.352),a=group(o,-.58,0,0)
 plate(o,2.27,0,1.59,3.32);cy(a,chrome,2.84,2.79,0,.095,5.16);grip(a,2.838,3.118,0,.179,.455,iron)
 cy(a,steel,2.136,3.118,0,.07,1.45,'x');hoop(a,iron,0,3.119,0,1.607,.083)
 let stop=v===1?.391:.639,fire=lamp(a,0,0),left=t=>1-ease(t,0,.942)*(v===1?.624:1),salt=t=>1-left(t)
 let bowl=saltBowl(a,0,2.873,0,1.963,left,snow,salt)
 let stick=stir(bowl,1.12,3.121,t=>v===2?0:min(.74,t))
 let cap=group(a);cy(cap,teal,0,.215,0,.49,.43,'y',.247);hoop(cap,brass,0,.02,0,.486,.037)
 act(t=>{fire.visible=t<stop;let u=ease(t,stop-.105,stop+.021);cap.position.set(-1.918*(1-u),.01+1.08*u+1.11*sin(pi*u),-1.211*(1-u))})
 vapor(bowl,.64,1.269,t=>.99*ease(t,0,.21)*(1-ease(t,stop,stop+.247)))
 if(v===2){let blobs=seedMesh(a,41,glassMat(.64,0x78cbe1),ballG);act(t=>blobs.update(i=>{let s=(i*.37+t*6)%1,d=2.56*s;return [d*sin(i),3.52+4.69*s*(1-s)-.87*s,d*cos(i),t>.35&&t<.66?.051:0]}))}
 let mat0=group(o,-3.1,.03,.311)
 box(mat0,graphite,0,.03,0,1.66,.059,2.18,.013)
 let flash=seedMesh(mat0,41,ivory,cube)
 act(t=>flash.update(i=>[.686*sin(i*5.274),.106,.881*cos(i),v===2?.099*ease(t,.441+i*.004,.724+i*.004):0]))
 select(mat0,'飞溅收集板','模拟未搅拌时的损失。',()=>setOption(2));panel(mat0,0,.192,1.06,'飞溅痕迹',navy,1.623)
 let tong=group(o,.931,.186,1.872);for(let d of [-1,1]){pipe(tong,steel,[[d*1.51,0,.18],[d*1.45,0,0],[d*.78,0,-.244],[0,0,0],[-d*1.58,0,.322]],.056);hoop(tong,steel,-d*1.832,0,.301,.226,.044)}
 cy(tong,brass,0,0,0,.114,.198)
 runPart(bowl,'蒸发皿',.67,-1.44,0,-49,-37);select(stick,'搅拌棒','改变搅拌与停火时机。');runPart(fire.parent,'酒精灯',.667,.581,0,48,28)
 focus('固体析出',[-.59,3.36,0],.544,.189,.87)
 solutionMicro('Na',left,'溶液到晶体')
 extra.diagram=t=>[stop,left(t)];extra.rows=t=>[['热源',t<stop?'加热中':'已熄灯'],['玻璃棒',v===2?'未搅拌':t<.74?'搅拌中':'停止'],['观察',v===2&&t>.35?'有飞溅损失':left(t)<.01?'已干燥':left(t)<.397?'较多晶体':'有液体']]
}
function harvest(){
 let o=setScene(1,11.54,6.43,2.013,-.06,.363),mass=[3.4,3.1,3.8][v],frac=t=>ease(t,.119,.779),qty=t=>mass*frac(t)
 let balance=scales(o,1.072,0,0,qty,mass)
 let dish=saltBowl(o,-4.147,0,.44,1.307,t=>v===2?.46*(1-frac(t)):0,snow,t=>1-frac(t)*(v===1?.937:1))
 displayAt(o,1.089,.456,1.372,3.614,.479,t=>'称得 '+grams(qty(t))+'   '+percent(qty(t)/4))
 let transfer=spatula(o,-1.417,4.21,0,frac,2.42,snow)
 act(t=>transfer.position.x=-3.949+2.562*ease(t,0,.126))
 falling(o,-1.336,4.16,0,1.167,frac)
 select(dish,'残留样品','选择转移损失或样品未干。');focus('称量纸',[-1.348,3.026,0],.437,-.16,.58)
 extra.diagram=t=>[qty(t)];extra.rows=t=>[['已用粗盐','4.0 g'],['称得样品',grams(qty(t))],['表观产率',percent(qty(t)/4)],['状态',t<.779?'转移中':v===2?'需干燥复称':'干样']]
}
