// 三条固氮路径各自独立。主景金色标记只跟踪来源，不代表氮气有颜色。
function guideN25(o,list,scale){
 const follow=group(o),path=new T.CatmullRomCurve3(list.map(x=>V(...x))),dot=tracer25(follow,scale)
 const tail=range(6,i=>tracer25(follow,scale*(.65-.079*i)))
 act(t=>{
  let u=ease(t,.025,.934)
  dot.position.copy(path.getPointAt(u))
  for(let i=0;i<tail.length;i++){
   let q=u-.014*(i+1)
   tail[i].visible=q>0&&q<1
   if(tail[i].visible)tail[i].position.copy(path.getPointAt(q))
  }
 })
 select(follow,'氮示踪点','追踪氮的去向，金色是示踪色。',start)
 return follow
}
function thunder25(){
 const o=land25(13.539,7.328,3.191,-.134,.211,1)
 const field=soilBlock25(o,-.06,0,.106,11.515,1.247,4.881,true)
 let crop=[]
 for(let i=0;i<13;i++)for(let j=0;j<5;j++)crop.push([-5.274+i*.866,1.264,-1.578+j*.846,.619+.394*rand()])
 riceStrip25(o,crop,.809)
 let tree=mtl(0x23493b,.915)
 let forest=group(o,-4.865,1.211,-1.281)
 for(let j=0;j<4;j++){
  let x=.526*j,z=.441*cos(j),h=.861+.871*rand()
  cy(forest,oak,x,h*.5,z,.078,h,'y',.041,9)
  let l=mesh(forest,new T.DodecahedronGeometry(1,2),tree,x,h,z);l.scale.set(.421,.786,.404)
  seedMesh(forest,18,mtl(0x295a46,.865),new T.DodecahedronGeometry(1),i=>[x+.342*cos(2.4*i),h+.625*sin(3.37*i),z+.346*sin(2.4*i),.217+.048*sin(i),.314+.035*cos(i),.219,i,.54,i*4])
 }
 // Overlapping banks of sculpted cloud, lit from within by the discharge.
 let cloud=group(o,-.167,5.537,-.795)
 const haze=mat(0x71909c,.016,.873,{bumpMap:rough,bumpScale:.057,roughnessMap:rough})
 const clump=new T.DodecahedronGeometry(1,3),pos0=clump.attributes.position
 for(let i=0;i<pos0.count;i++){
  let x=pos0.getX(i),y=pos0.getY(i),z=pos0.getZ(i),u=1+.094*sin(5*x+7*y+z)*cos(4.7*z-2*y)+.075*cos(13*x+6*z+4*y)
  pos0.setXYZ(i,x*u,y*u,z*u)
 }
 clump.computeVertexNormals()
 let plum=seedMesh(cloud,48,haze,clump,i=>{
  let x=(rand()-.5)*9.62,u=1-abs(x)/5
  return [x,.137+.428*rand()*u,(rand()-.5)*1.542,.662+rand()*.694,.31+.492*sqrt(max(.032,u))+.333*rand(),.756+rand()*.621,.118*rand(),i,.154*rand()-.081]
 })
 const energy=t=>ease(t,.259,.425)*(1-ease(t,.614,.788))
 const flash=put(cloud,new T.PointLight(0x9cd9ff,15,9,2),.932,-1.048,1.211)
 let bolt=group(o),m=glow(0xf6feff,3.21),glare=new T.MeshBasicMaterial({color:0x7abaee,transparent:true,opacity:.214,depthWrite:false,blending:T.AdditiveBlending})
 function arc(pts,r){
  let path=[]
  for(let i=1;i<pts.length;i++){
   let p=V(...pts[i-1]),q=V(...pts[i])
   for(let j=0;j<5;j++){
    let a=p.clone().lerp(q,j/5)
    if(j){a.x+=(rand()-.5)*.187;a.z+=.149*(rand()-.5)}
    path.push(a.toArray())
   }
  }
  path.push(pts[pts.length-1])
  tube(bolt,m,path,r,58);tube(bolt,glare,path,3*r,58)
 }
 arc([[.338,5.261,.034],[.957,4.538,.184],[.517,3.968,.016],[.917,3.766,.287],[-.018,2.861,.371],[.211,2.612,.661],[-.298,1.831,.72]],.034)
 arc([[.786,4.588,.174],[1.821,4.117,.081],[2.049,3.634,.086],[2.922,3.147,.261]],.018)
 arc([[.72,3.73,.067],[-.523,3.735,.326],[-1.247,3.027,.485],[-2.167,2.901,.554]],.017)
 arc([[.436,5.241,.064],[-.473,4.718,.213],[-.822,4.038,.188],[-1.536,3.873,.231]],.017)
 act(t=>{
  let f=energy(t);bolt.visible=f>.029
  m.emissiveIntensity=f*3.678;glare.opacity=.252*f;flash.intensity=f*34.63
  haze.emissive.setHex(0x6f92a9);haze.emissiveIntensity=.031+.183*f
  cloud.position.x=-.326+.511*t
 })
 rain25(o,0,1.334,.032,10.692,3.912,3.272,t=>ease(t,.377,.578)*(1-ease(t,.767,.998)),266)
 let rainPoint=group(o,2.025,1.392,1.46)
 for(let i=0;i<3;i++){
  let q=hoop(rainPoint,glassMat(.71,0x80e7e9),0,.042+i*.037,0,.172+.22*i,.026)
  act(t=>{q.visible=t>.737;q.scale.setScalar(.2+.883*ease(t,.743,.947))})
 }
 guideN25(o,[[-4.724,4.484,.331],[-2.891,4.261,.184],[-.022,4.291,.243],[.741,3.938,.29],[1.729,3.059,.61],[2.133,2.016,.97],[2.031,1.438,1.497]],.108)
 runPart(cloud,'雷云',-.411,-2.438,.746,-57,74)
 select(field,'田间','点按换到根瘤固氮，拖动回看沉降。')
 focus('放电区',[.285,3.841,.211],.593,.197,.129)
 extra.micro=t=>{
  const u=ease(t,.219,.476),end=ease(t,.476,.785),after=t>=.476
  let particles=after?[
   ['NO',-.84-1.422*end,.431+.326*end,.017,1.238,.07,.34],
   ['NO',.84+1.422*end,-.431-.326*end,.058,1.238,.082,-.34]
  ]:[
   ['N2',-2.715+1.779*u,.88-.424*u,.204,1.214,.058,-.633+.228*u],
   ['O2',2.715-1.779*u,-.88+.424*u,-.17,1.214,.058,-.511+.816*u]
  ]
  return {title:'放电第一步',wet:false,keys:['N2','O2','NO'],text:after?'这里只放大生成 NO 的第一步。':'氮分子和氧分子，先看元素种类。',particles}
 }
}
function nodule25(){
 const o=land25(12.91,7.357,3.248,-.166,.217)
 const bed0=soilBlock25(o,-2.619,0,0,5.616,2.857,3.532)
 let plant=group(o,-2.926,2.818,1.437),tissue=mtl(0xd3a57a,.713),stem=mtl(0x739838,.68),vein=mtl(0xa4c75a,.658)
 let axis=[[0,0,0],[-.131,.96,-.117],[.114,1.831,-.132],[.008,2.506,-.107],[.161,3.382,-.175]]
 tube(plant,stem,axis,.066,34)
 const leafTexture=inkTex(256,512,(ctx,w,h)=>{
  let q=ctx.createLinearGradient(0,0,w,0)
  ;['#a6c44c','#57913f','#447d31','#669d31','#a6c64c'].forEach((c,i)=>q.addColorStop(i/4,c))
  ctx.fillStyle=q;ctx.fillRect(0,0,w,h)
  for(let i=0;i<25;i++){
   ctx.strokeStyle='#d7e29f89';ctx.lineWidth=1.47;ctx.beginPath();ctx.moveTo(w/2,h-i*23);ctx.bezierCurveTo(w*.48,h-i*23,w*.198,h-i*23-16,0,h-i*23-68);ctx.moveTo(w/2,h-i*23);ctx.lineTo(w,h-i*23-81);ctx.stroke()
  }
  ctx.fillStyle='#d4de8d';ctx.fillRect(w/2-2,0,4,h)
 })
 let skin=mat(0xffffff,.02,.698,{map:leafTexture,bumpMap:leafTexture,bumpScale:.013,side:T.DoubleSide,vertexColors:true})
 for(let i=0;i<6;i++){
  const dir=i%2?1:-1,height=.712+i*.459,f=1-.17*i/6
  const hub=group(plant,dir*.713*f,height+.513,-.595+.5*sin(i*3))
  tube(plant,stem,[[.117*cos(height*3.278),height,-.117],[dir*.54*f,height+.391,-.431],hub.position.toArray()],.031,18)
  for(let j=0;j<3;j++){
   let an=(j-1)*.955+(dir===1?.116:pi-.11)
   mesh(hub,leafGeo25([[f*1.287,.434,an,1,.107+.183*cos(i+j),0,.261,.997]],1),skin)
  }
 }
 for(let i=0;i<3;i++){
  let g=group(plant,.099,1.567+.071*i,.018)
  g.rotation.z=(i-1)*.361
  let pts=[[0,0,0],[.342,-.109,.105],[.768,-.362,.088],[1.063,-.719,.141]]
  tube(g,stem,pts,.069,26)
  for(let j=0;j<3;j++)ball(g,vein,.332+.253*j,-.087-.167*j,.117,.143,.114,.076).rotation.z=-.567
 }
 const root=group(plant,0,-.019,.402)
 tube(plant,tissue,[[0,.173,0],[0,-.061,.154],[0,-.039,.416],[.053,-2.685,.423]],.092,31)
 let nest=group(root)
 for(let i=0;i<9;i++){
  let d=i%2?-1:1,h=.11+.13*i,w=(.59+.4*rand())*2.17
  let line=[[0,-h,0],[.433*d,-.184-h,.055],[w*.741*d,-.39-h,.014],[w*d,-1.067-h,.074]]
  tube(root,tissue,line,.046,19)
  for(let j=0;j<6;j++){
   let q=.171+j*.123
   let p0=new T.CatmullRomCurve3(line.map(p=>V(...p))).getPoint(q)
   tube(root,tissue,[p0.toArray(),[p0.x+.07*d,p0.y-.189,.037],[p0.x+.32*d,p0.y-.316-.261*rand(),.085]],.017,13)
   if(j%2===0&&i%3!==2)ball(nest,mtl(0xe4b385,.588),p0.x,p0.y-.071,.128,.109,.147,.12).rotation.z=.469*d
  }
 }
 // An opened teaching model shows the internal zone without presenting any biological workflow.
 const cut=group(o,3.384,2.903,.114),outer=mat(0xd59d6c,.02,.722,{bumpMap:rough,bumpScale:.025,side:T.DoubleSide})
 let radius=2.054
 const back=mesh(cut,new T.SphereGeometry(radius,54,37,0,pi),outer)
 back.rotation.y=pi
 cut.scale.set(.932,1.037,1.04)
 const open=group(cut)
 const peel=mesh(open,new T.SphereGeometry(radius,54,37,0,pi),outer)
 const shell=cy(cut,mtl(0xf1d0a2),0,0,.012,radius,.096,'z')
 ring(cut,mtl(0xb17a46),0,0,.085,radius*.854,.081)
 const center=mat(0xb35d5b,.015,.668,{bumpMap:rough,bumpScale:.011})
 cy(cut,center,0,0,.101,1.592,.086,'z')
 let segmented=group(cut)
 seedMesh(segmented,382,mtl(0xd68679,.674),new T.DodecahedronGeometry(1),i=>{
  let a=i*2.399,r=sqrt(rand())*1.478,s=.037+.064*rand()
  return [cos(a)*r,sin(a)*r,.143,s,s*.864,s*.62,.17,.296,i]})
 for(let i=0;i<9;i++){
  let a=i*TAU/9+.155*sin(4*i),q=group(cut);q.rotation.z=a
  let d=.111*cos(5*i),b=1.18+.16*sin(7*i)
  tube(q,tissue,[[0,1.849,.1],[-.044+d,1.494,.194],[.128+d,b,.204],[.203+2*d,b-.226,.21]],.045,18)
  tube(q,tissue,[[-.044+d,1.494,.194],[-.161+d,1.426,.199],[-.334+d,1.337+d,.222]],.029,15)
 }
 let brass0=ring(cut,brass,0,0,.051,2.091,.046)
 act(t=>{let h=ease(t,.162,.427);open.visible=h<.998;open.scale.z=max(.002,1-h);open.position.z=.216*(1-h)})
 panel(cut,0,-2.384,.123,'根瘤  ·  放大示意',navy,2.866)
 const selected=group(o,-1.873,1.667,2.059)
 ring(selected,glow(0xffc63b,.931),0,0,0,.362,.03)
 tube(o,brass,[[-1.511,1.72,2.059],[.027,2.036,2.013],[.62,2.236,1.623],[1.553,2.428,.113]],.023,22)
 let pos=guideN25(o,[[-4.861,5.337,1.331],[-4.121,4.063,1.414],[-3.901,2.625,1.967],[-2.256,1.767,1.994],[-1.884,1.663,2.024],[-2.773,2.492,1.904],[-2.942,3.391,1.431],[-2.783,4.944,1.409]],.106)
 runPart(cut,'看根瘤',.317,.567,.235,59,-89)
 select(nest,'根瘤','点按更换固氮途径。')
 select(bed0,'豆科根系','点按换到工业固氮，拖动回看氮的去向。')
 select(plant,'豆科植株','点按更换固氮途径。')
 focus('根上的小瘤',[-2.513,1.478,1.94],.41,.075,.13)
}
function industrial25(){
 let o=setScene(4,13.041,7.49,3.128,-.141,.247)
 const skid=plate(o,0,0,11.737,4.932,navy)
 box(skid,iron,0,.31,0,11.448,.103,4.672,.043)
 for(let j=0;j<14;j++)box(skid,chrome,0,.369,2.109-j*.319,11.342,.012,.029)
 const tower=(x,h,r,color,label)=>{
  const g=group(o,x,.36,0)
  for(let j=0;j<4;j++){let q=j*pi*.5+pi*.25;cy(g,steel,.73*r*cos(q),.499,.73*r*sin(q),.078,.953)}
  cy(g,iron,0,.848,0,r+.049,.149)
  cy(g,color,0,(h+.791)/2,0,r,h-.791)
  ball(g,color,0,h,0,r,.509*r,r);hoop(g,chrome,0,h,0,r+.006,.047)
  for(let u of [.17,.68])hoop(g,brass,0,.767+(h-.767)*u,0,r+.006,.049)
  box(g,steel,0,1.757,r,.917,.561,.173,.043)
  panel(g,0,1.752,r+.109,label,navy,r*1.62)
  cy(g,chrome,0,h+.51*r,0,.162,.227)
  return g
 }
 const N=tower(-4.748,3.459,.824,blue,'N₂'),H=tower(-2.776,2.976,.822,teal,'H₂'),out=tower(4.449,3.968,1.043,ivory,'NH₃')
 const reactor=group(o,.624,.364,.047)
 for(let d of [-1,1])for(let s of [-1,1]){
  let x=d*.971,z=s*.826
  cy(reactor,steel,x,.618,z,.099,1.212)
  box(reactor,iron,x,.084,z,.367,.155,.366,.025)
 }
 let wall=mat(0xb5c2c4,.78,.276,{side:T.DoubleSide,roughnessMap:brush})
 mesh(reactor,new T.CylinderGeometry(1.53,1.53,3.748,66,1,true,1.061,4.152),wall,0,2.869,0)
  mesh(reactor,new T.CylinderGeometry(1.534,1.534,3.731,66,1,true,-1.071,2.153),glassMat(.113,0x99d5e9),0,2.865,0)
 for(let h of [1.053,4.73]){
  cy(reactor,steel,0,h,0,1.644,.123);hoop(reactor,teal,0,h,0,1.622,.054)
  for(let i=0;i<24;i++)cy(reactor,brass,1.571*cos(i*TAU/24),h+.079,1.571*sin(i*TAU/24),.059,.101,'y',.059,6)
 }
 ball(reactor,teal,0,4.759,0,1.532,.645,1.532)
 cy(reactor,steel,0,5.423,0,.353,.206)
 for(let i=0;i<7;i++){
  let x=(i-3)*.351
  cy(reactor,chrome,x,2.811,-.479,.071,3.447)
 }
 for(let j=0;j<2;j++){
  let g=group(reactor,0,2.124+j*1.281,0)
  cy(g,iron,0,-.115,0,1.336,.053)
  let granules=seedMesh(g,157,mtl(0x87654e,.761),new T.DodecahedronGeometry(1),i=>{
   let q=rand()*TAU,d=1.26*sqrt(rand()),s=.066+.054*rand()
   return [d*cos(q),.08*rand(),d*sin(q),s,s*.79,s,0,q,i]})
  hoop(g,copper,0,.055,0,1.307,.032)
 }
 panel(reactor,0,.739,1.226,'合成区剖面',teal,2.518)
 const route0=[[-4.748,4.383,0],[-4.748,5.755,0],[-4.558,6.066,0],[-3.443,6.093,0],[-1.476,6.093,0],[.338,6.077,0],[.63,5.803,0]]
 const route1=[[-2.776,3.879,0],[-2.776,5.782,0],[-2.776,6.093,0]]
 const route2=[[.627,1.375,0],[.621,.934,0],[.897,.787,0],[2.551,.787,0],[2.928,1.105,0],[2.928,4.787,0],[3.248,5.281,0],[4.279,5.281,0],[4.46,4.958,0]]
 const transfer=(pts,color,f)=>{
  const m=glassMat(.179,0xc5e5ea,.324)
  tube(o,m,pts,.152,59)
  let curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
  const b=seedMesh(o,19,glow(color,.613),ballG)
  act(t=>{let s=f(t);b.b.visible=s>0&&s<1;if(b.b.visible)b.update(i=>[...curve.getPointAt((s*1.098+i/19)%1).toArray(),.061])})
 }
 transfer(route0,0x76d5f4,t=>ease(t,.034,.544))
 transfer(route1,0xc4efe9,t=>ease(t,.034,.449))
 transfer(route2,0xf4be76,t=>ease(t,.564,.945))
 for(let pt of [[-2.776,6.093,0],[2.927,3.776,0],[-4.748,5.313,0]])ball(o,brass,...pt,.181)
 const gate=valve(o,2.917,3.776,.21,.231,t=>ease(t,.471,.595),red)
 rail(o,.49,.414,-2.133,9.736,13)
 guideN25(o,[...route0,[.627,4.936,.606],[.626,3.97,1.171],[.615,2.715,1.201],[.638,1.838,.82],...route2,[4.479,3.767,1.083]],.084)
 runPart(reactor,'合成装置',2.779,-.336,1.213,53,-62)
 for(let [a,s]of [[N,'氮气'],[H,'氢气'],[out,'氨']])select(a,s,'点按更换固氮途径。')
 select(gate,'出料','拖动回看含氮物质的去向。',start)
 focus('合成区',[.608,3.094,.336],.53,.003,.19)
 extra.micro=t=>{
  let u=ease(t,.176,.501),q=ease(t,.501,.789),after=t>=.501
  let arr=after?[
   ['NH3',-1.02-1.079*q,.48+.111*sin(t*4),.21,1.431,.153,.3],
   ['NH3',1.02+1.079*q,-.31-.164*sin(t*4),-.21,1.431,.134,-.21],
   ['H2',0,0,0,0],['H2',0,0,0,0]
  ]:[
   ['N2',-2.463+1.703*u,.066,.03,1.51,.163,.12],
   ...range(3,i=>['H2',2.209-1.217*u,(1-i)*(1.471-.428*u),.14*cos(i),1.111,.122,i*.672-.223])
  ]
  if(after&&(track===2||track===3)){arr[track]=arr[track-2];arr[track-2]=['H2',0,0,0,0]}
  return {title:'合成氨',keys:['N2','H2','NH3'],wet:false,text:after?'示意一次转化，实际反应可逆。':'一个氮分子和三个氢分子。',particles:arr}
 }
}
function fixed25(){
 ;[thunder25,nodule25,industrial25][v]()
 const phase=t=>t<.177?0:t<(v===0?.476:.501)?1:t<.758?2:3
 const places=[['空气','放电区','先生成 NO','随雨入土'],['空气','豆科根部','根瘤固氮','供植株利用'],['空气分离','合成装置','合成氨','可制氮肥']][v]
 const results=['先形成 NO','含氮化合物','NH₃'][v]
 extra.diagram=t=>[v,phase(t),places[phase(t)],results,ease(t,.048,.923)]
 extra.rows=t=>[['氮的来源','空气中的 N₂'],['路径',opt()],['当前',places[phase(t)]],['固氮产物',t<(v===0?.476:.501)?'待转化':results]]
 extra.note=t=>v===0?t<.633?'放电时 N₂ + O₂ → 2NO。金点标记氮的移动。':'经后续反应形成的含氮物质可随降水入土。微观窗保留第一步。':v===1?t<.41?'根部的小瘤是观察重点。这里展示豆科植物与根瘤中的固氮微生物。':'微生物把 N₂ 转成含氮化合物。根瘤结构已放大，不能据此确定施肥量。':t<.478?'从空气分离出 N₂，氮元素还没有进入化合物。':'N₂ + 3H₂ ⇌ 2NH₃。工业合成氨为制造多种氮肥提供原料。'
}

function ash25(){
 const o=setScene(0,11.565,7.173,2.756,-.115,.267)
 const stir=t=>ease(t,.211,.394),contact=t=>ease(t,.308,.481)
 const convert=(t,i)=>v===0&&i<3?ease(t,.481+.126*i,.661+.126*i):0
 const data=t=>{let losses=range(3,i=>convert(t,i)>=.84?1:0).reduce((m,n)=>m+n,0);return [6,6-losses,losses,stir(t),contact(t),v]}
 let dark=mat(0x153344,.027,.871),slab=mtl(0x875532,.917)
 const bench0=plate(o,0,0,10.704,4.871,navy)
 box(bench0,ivory,0,.356,0,10.462,.179,4.686,.042)
 box(bench0,teal,0,2.748,-1.957,10.341,4.782,.154,.081)
 box(bench0,dark,0,2.748,-1.843,10.141,4.598,.086,.059)
 for(let s of [-1,1])for(let y of [.625,4.924])screw(bench0,4.938*s,y,-1.793,.071,'z')
 const tracks=[[],[]]
 for(let j=0;j<2;j++){
  let center=j?2.493:-2.493
  const cup=group(o,center,.453,0)
  cy(cup,chrome,0,.089,0,2.087,.174)
  cy(cup,teal,0,.211,0,2.037,.113)
  const soilCell=vial(cup,0,.272,0,1.916,1.663,'plain')
  cy(soilCell,slab,0,.488,0,1.872,.701)
  let dirt=seedMesh(soilCell,543,soil,new T.DodecahedronGeometry(1),i=>{
   let r=1.814*sqrt(rand()),a=i*2.399,s=.057+.092*rand()
   return [r*cos(a),.792+.119*rand(),r*sin(a),s,s*.82,s,i,rand(),rand()]})
  let grains=seedMesh(soilCell,128,snow,new T.DodecahedronGeometry(1),i=>{
   let r=sqrt(rand())*1.598,a=2.399*i,s=.05+.062*rand()
   return [r*cos(a),.958+.091*rand(),r*sin(a),s,s*.97,s,i,rand(),rand()]})
  let word=j?['加入草木灰','单施 · 重复','加入细砂'][v]:'单施氯化铵'
  panel(cup,0,.277,2.077,word,j?teal:navy,2.357)
  let counter=displayAt(cup,0,.827,2.059,2.41,.437,t=>'留土氮    '+(j?data(t)[1]:6)+' 份')
  // Six markers map to six equal nitrogen portions. Their identity is fixed while scrubbing.
  for(let i=0;i<6;i++){
   let arc=i*TAU/6+.292,x=1.225*cos(arc),z=1.212*sin(arc),lamp=tracer25(cup,.101)
   tracks[j].push(lamp)
   act(t=>{
    let f=j?convert(t,i):0
    lamp.position.set(x+.117*sin(2*pi*f),1.489+f*2.615,z+.26*f)
   })
  }
  const stand=group(o,center,0,-1.33)
  for(let side of [-1,1]){
   let x=2.106*side
   cy(stand,steel,x,2.335,0,.047,3.802)
   cy(stand,teal,x,4.122,0,.127,.306)
   rod(stand,brass,[x,4.203,0],[x,4.203,.829],.055)
   screw(stand,x,4.245,0,.082)
  }
  let tray=group(o,center,4.203,-.512)
  for(let side of [-1,1])cy(tray,chrome,side*1.702,0,0,.054,.812,'x')
  box(tray,graphite,0,.015,-.437,2.615,.115,1.188,.041)
  for(let s of [-1,1]){box(tray,steel,1.255*s,.195,-.414,.094,.39,1.178,.041);screw(tray,1.26*s,.393,-.911,.056)}
  box(tray,steel,0,.214,-.951,2.606,.338,.082)
  let axle=group(stand,2.067,4.2,.841)
  cy(axle,brass,0,0,0,.16,.272,'z');ring(axle,orange,0,0,.128,.171,.032)
  let wheel=valve(stand,2.06,4.212,1.095,.272,t=>stir(t),teal)
  let substance=mtl(v===0?0x9d9891:0xd6b68c,.935)
  if(j&&v!==1){
   const seeds=range(259,()=>[rand(),rand(),rand(),rand()]),geo=new T.DodecahedronGeometry(1)
   let batch=seedMesh(o,seeds.length,substance,geo)
   act(t=>{
    tray.rotation.x=-.984*stir(t)+.984*ease(t,.482,.694)
    batch.update(i=>{
     const [u,w,d,h]=seeds[i],f=ease(t,.237+.089*u,.399+.097*h),s=.044+.075*d,release=ease(t,.198,.339)
     let x0=2.169*(w-.5),z0=-.532-.813*h*(1-release),theta=i*2.399,r=1.725*sqrt(w)
     let x=lerp(x0,r*sin(theta),f),z=lerp(z0,r*cos(theta),f)
     let y=lerp(4.381+.119*u-.427*h*release,1.836+.169*u,f*f)
     return [center+x,y,z,s,s*.639,s*.815,1.107*f,i,w]
    })
   })
  }
  panel(stand,0,4.831,-.384,j&&v!==1?v===0?'草木灰':'细砂':'空盘',teal,1.858)
  if(j){
   select(tray,'加料盘','点按切换接触物，拖动回看落料。')
   select(wheel,'加料盘旋钮','点按切换草木灰、细砂和空盘。')
   select(cup,'处理槽','点按改变接触物，拖动回看示踪氮去向。')
  }else runPart(cup,'单施对照',1.149,-.076,.654,-48,-78)
 }
 // Reacting local species only. The ammonium N keeps its identity during ammonia release.
 extra.micro=t=>{
  let particles=[]
  if(v===0){
   for(let i=0;i<3;i++){
    let x=(i-1)*2.717,u=convert(t,i),q=ease(t,.313+.126*i,.481+.126*i),after=t>=.481+.126*i
    if(after){
     particles.push(['NH3',x+.13*sin(5*u),-.183+1.67*u,.246,1.043,.145,.41*u])
     particles.push(['W',x+.57*(1-u)+.136,-.696-.716*u,-.138,.971,.16,.325])
    }else{
     particles.push(['NH4',x,-.972+.484*q,.261,1.121,.21,.237])
     particles.push(['OH',x+.426*(1-q),1.424-.872*q,-.26,.973*contact(t),.051,-.829])
    }
   }
  }else{
   for(let i=0;i<3;i++){
    let x=(i-1)*2.674
    particles.push(['NH4',x,-.928,.281,1.187,.328,.239])
    particles.push(['Cl',x+.271,1.032,-.083,1.138,.333,.143])
   }
  }
  return {title:'处理槽局部',wet:true,keys:v===0?['NH3','OH','W','NH4']:['NH4','Cl'],text:v===0?'只跟踪转化的 3 份氮，省略旁观离子。':'局部只画 3 份 NH₄⁺ 和 Cl⁻。',particles}
 }
 focus('土面与示踪',[2.503,2.486,0],.583,-.059,.411)
 extra.diagram=data
 extra.rows=t=>{let [base,b,c]=data(t);return [['左槽留土',base+' 份'],['右槽留土',b+' 份'],['右槽逸出',c+' 份'],['右槽合计',b+c+' 份']]}
 extra.note=t=>v===0?t<.32?'两槽都放 6 份示踪氮。右槽将接触草木灰，先留样。':'碱性条件使部分铵根转成氨。金点表示氮，氨本身无色。':v===1?'本组两槽都单施，暂不计其他损失。切换另一种接触条件。':'等量细砂用来对照加入固体的影响。这是简化模型，未计其他损失。'
}

function fertilizerMass25(goal,mode,t){
 let kfill=ease(t,.027,.323),nfill=ease(t,.428,.871)
 let potassium=goal*101/39*kfill
 let nitrogen=(mode===2?0:(10-(mode===1?0:goal*14/39))*80/28)*nfill
 let suppliedK=potassium*39/101,fromK=potassium*14/101,fromN=nitrogen*28/80
 return [potassium,nitrogen,suppliedK,fromK,fromN,goal]
}
function formula25(){
 const o=setScene(1,11.304,7.029,2.959,-.159,.211)
 const target=dial('需补钾',4,12,8,' kg');extra.inherit=true
 const state=t=>fertilizerMass25(target(),v,t)
 const ms=z=>z.toFixed(1)+' kg'
 const panel0=plate(o,0,0,10.692,4.375,teal)
 box(panel0,ivory,0,.414,0,10.527,.261,4.207,.061)
 for(let j=0;j<2;j++){
  const h=group(o,(j-.5)*5.004,.544,0),word=j?'硝酸铵':'硝酸钾',compound=j?'NH₄NO₃':'KNO₃'
  const feed=t=>j?(v===2?0:ease(t,.428,.871)):ease(t,.027,.323)
  const amount=t=>state(t)[j]
  const casing=j?blue:teal
  for(let d of [-1,1]){
   cy(h,chrome,1.754*d,2.317,-.66,.08,4.623)
   cy(h,brass,1.754*d,.206,-.66,.157,.389)
   for(let y of [3.341,4.558]){
    let arm=group(h,d*1.761,y,-.659)
    cy(arm,casing,0,0,0,.15,.255)
    rod(arm,steel,[0,0,0],[-.736*d,0,.671],.067)
    cy(arm,brass,0,0,.141,.046,.125,'z')
   }
  }
  let hopper=group(h,0,2.226,0)
  const frame=lathe(hopper,glassMat(.141,0xf3fcfd),0,0,0,[[.133,.01],[.154,.379],[1.264,1.157],[1.268,2.725],[1.22,2.777]])
  frame.renderOrder=9
  cy(hopper,casing,0,2.767,0,1.336,.115);hoop(hopper,brass,0,2.81,0,1.327,.021)
  cy(hopper,steel,0,2.935,0,.219,.245);cy(hopper,casing,0,3.08,0,.361,.117)
  cy(hopper,casing,0,1.165,0,1.287,.081)
  hoop(hopper,steel,0,2.33,0,1.277,.055)
  panel(hopper,0,2.008,1.262,word+'   '+compound,casing,2.317)
  const grainMaterial=mat(j?0xf5f3e6:0xf7f9f4,.031,.614,{bumpMap:rough,bumpScale:.011})
  cy(hopper,grainMaterial,0,.798,0,.106,.768,'y',1.207)
  let stock=cy(hopper,grainMaterial,0,0,0,1.202,1)
  let dust=bed(hopper,1.121,2.266,118,grainMaterial,.087)
  act(t=>{let fill=1.155-amount(t)/32
   stock.scale.y=fill;stock.position.y=1.178+fill*.5;dust.position.y=1.166+fill})
  cy(hopper,steel,0,.179,0,.224,.318)
  cy(hopper,brass,0,.244,0,.171,.579,'z')
  let tap=valve(hopper,0,.233,.365,.279,t=>feed(t),j?orange:teal)
  const scale=group(h,0,.048,0)
  box(scale,casing,0,.228,0,3.849,.444,3.517,.111)
  for(let side of [-1,1])for(let d of [-1,1])screw(scale,side*1.759,.451,d*1.59,.065)
  cy(scale,iron,0,.498,0,1.622,.117)
  cy(scale,chrome,0,.596,0,1.647,.094)
  let receiver=vial(scale,0,.65,0,1.591,1.121,'plain')
  let seeds=range(467,i=>[rand(),rand(),rand(),rand()])
  const collection=seedMesh(receiver,seeds.length,grainMaterial,new T.DodecahedronGeometry(1))
  act(t=>{let m=amount(t),f=clamp(m/31.19)
   collection.update(i=>{
    let [u,w,r0,d]=seeds[i],r=1.381*sqrt(u),h=.14+(.718-.347*r)*f*w+.047
    let size=.051+.083*d
    if(r0>f||m<.002)size=0
    return [r*sin(2*pi*r0+1.3*i),h,r*cos(2*pi*r0+1.3*i),size,size*.867,size,i,w,d]})
  })
  const dispenser=seedMesh(h,47,grainMaterial,new T.DodecahedronGeometry(1))
  act(t=>{let q=feed(t);dispenser.b.visible=q>.001&&q<.999
    if(dispenser.b.visible)dispenser.update(i=>{
     let u=(q*4.318+i/47)%1,r=.056+.087*u
     return [r*sin(i*2.73),2.251-(1.284-.317*amount(t)/31.19)*u*u,r*cos(i*2.73),.059,.063,.056,i,u,q]})
   })
  displayAt(scale,0,.303,1.783,2.984,.516,t=>word+'   '+ms(amount(t)))
  cy(scale,orange,1.645,.259,1.855,.1,.201,'z')
  cy(scale,teal,-1.645,.259,1.855,.1,.201,'z')
  if(j){runPart(h,'补氮秤',1.211,.743,.526,67,-58)}
  else runPart(h,'补钾秤',1.211,.655,.576,-71,-49)
  select(hopper,word,'点按更换配方，拖动查看两种肥料的加入顺序。')
  select(tap,'计量阀','点按回到该秤称量结束，拖动回看。',()=>seek(j?.871:.323))
 }
 const hub=group(o,0,0,-.785)
 cy(hub,steel,0,2.154,0,.093,3.318)
 box(hub,navy,0,3.537,0,1.822,1.413,.488,.077)
 displayAt(hub,0,3.822,.246,1.708,.491,t=>'K   '+ms(state(t)[2]))
 displayAt(hub,0,3.224,.246,1.708,.491,t=>'N   '+ms(state(t)[3]+state(t)[4]),'#a3f6e3')
 const wheel=valve(hub,0,1.991,.473,.336,t=>target()/12,orange)
 guided(wheel,'需补钾',target,' kg',1)
 focus('秤盘与读数',[.016,1.318,.781],.741,-.042,.171)
 extra.diagram=state
 extra.rows=t=>{let [a,b,c,d,e,f]=state(t),n=d+e
  return [['KNO₃',ms(a)],['NH₄NO₃',ms(b)],['合计补钾',ms(c)],['合计补氮',ms(n)]]}
 extra.note=t=>{let [a,b,c,d,e,f]=state(t)
  if(t<.326)return '需补氮 10 kg、钾 '+f+' kg。先按钾算硝酸钾，钾占 39/101。'
  if(t<.712)return '硝酸钾已经带来氮 '+ms(d)+'。硝酸铵中氮占 28/80。'
  return t<.872?'继续复核硝酸铵的投加量。保留一位小数，只对显示值舍入。':v===1?'多计氮 '+ms(d)+'。第一种肥料提供的氮不能忽略。':v===2?'还缺氮 '+ms(10-d)+'。只有钾达到要求。':'按纯品、不计损失核算。钾和氮都达到题设需求，数值末步取舍。'
 }
}
