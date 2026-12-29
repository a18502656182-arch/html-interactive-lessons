// R02 | 表 9-1。图上非表列点只作折线估读，演示各步平衡状态。
function model(){[lookup02,dose02,change02,cooling02,denom02,make02][k]()}

function cup02(o,x,y,z,r,h,liquid,mark=''){
 const g=vial(o,x,y,z,r,h,'plain')
 let lip=group(g);lip.rotation.y=-1.42
 tube(lip,glassMat(.51),[[-.28,h-.006,r-.034],[0,h+.014,r+.213],[.28,h-.006,r-.036]],.031).renderOrder=11
 curved(g,r*1.009,h*.51,h*.68,r*.729,(c,w,h)=>{
   for(let i=0;i<16;i++){
     let y=h*(.043+i*.06),l=w*(i%5===0?.875:i%5===2?.56:.379)
     c.fillStyle='#ffffffee';c.fillRect(17,y-7,l+19,32)
     c.fillStyle='#26424b';c.fillRect(22,y,l,16)
   }
 },-.807)
 if(mark)curved(g,r*1.012,h*.722,h*.128,r*.939,(c,w,h)=>{
  c.fillStyle='#edfff3df';c.fillRect(0,0,w,h);c.font='bold '+h*.72+'px Microsoft YaHei';c.fillStyle='#12465b';c.textAlign='center';c.textBaseline='middle';c.fillText(mark,w*.51,h*.52,w*.93)
 },.694)
 if(liquid)waterFill(g,r*.96,h*.827,liquid,0xc1e5ed,.322,.133)
 return g
}
function stand02(o,x,z,r,read,tone=teal){
 let g=group(o,x,0,z)
 plate(g,0,0,2*r+.717,2*r+.541,tone)
 box(g,ivory,0,.536,0,2*r+.522,.543,2*r+.415,.169)
 displayAt(g,0,.549,r+.226,1.404*r,.43,read,'#b9fcec')
 for(let s of [-1,1]){
  cy(g,s<0?red:green,s*(r-.076),.562,r+.236,.104,.087,'z');ring(g,chrome,s*(r-.076),.562,r+.301,.119,.015)
 }
 cy(g,steel,0,.846,0,r+.091,.108)
 cy(g,graphite,0,.94,0,r+.032,.11)
 for(let i=0;i<3;i++)hoop(g,chrome,0,.994,0,r*(.666+.112*i),.008)
 return g
}
function lookup02(){
 let o=setScene(0,10.87,6.853,2.739,-.119,.22),T0=[40,50,30][v],get=t=>10+(T0-10)*ease(t,.036,.84),max0=t=>sol(3,get(t))
 let paper=group(o,-2.024,2.913,-.028),stand=group(o,-2.024,0,-.028)
 plate(stand,0,0,5.709,2.511,navy)
 for(let s of [-1,1]){
   cy(stand,al,s*1.832,.856,-.244,.091,1.131)
   cy(stand,iron,s*1.832,.377,-.244,.208,.196)
   disk(stand,s*1.832,.73,-.219,.178)
 }
 paper.rotation.x=-.143
 box(paper,navy,0,0,0,5.908,4.574,.207,.106)
 box(paper,chrome,0,0,.073,5.828,4.495,.13,.089)
 box(paper,navy,0,0,.1,5.751,4.433,.13,.063)
 let graph=inkTex(1320,1000,(c,W,H)=>{
    c.fillStyle='#0b2b40';c.fillRect(0,0,W,H)
    c.fillStyle='#d1ece9';c.font='bold 52px Microsoft YaHei';c.fillText('溶解度 / g',40,73);c.fillText('温度 / ℃',1019,978)
    c.fillStyle='#ffeeab';c.fillText('KNO₃',493,73)
    c.textBaseline='middle';c.textAlign='center';c.lineWidth=2;c.font='bold 44px Arial'
    for(let j=0;j<=6;j++){
     let x=139+179*j,y=834-114*j
     c.fillStyle='#eefeff';c.strokeStyle='#49697a';c.fillText(String(j*10),x,892);c.fillText(String(j*20),65,y)
     c.beginPath();c.moveTo(x,150);c.lineTo(x,834);c.lineTo(139,834);c.moveTo(139,y);c.lineTo(1213,y);c.stroke()
    }
    c.strokeStyle='#7bffe7';c.lineWidth=10;c.beginPath()
    for(let j=0;j<=6;j++)c.lineTo(139+179*j,834-5.7*sol(3,10*j))
    c.stroke()
    for(let j=0;j<=6;j++){
     let x=139+179*j,y=834-5.7*sol(3,10*j)
     c.fillStyle='#f0fffe';c.beginPath();c.arc(x,y,13,0,TAU);c.fill()
    }
 })
 mesh(paper,new T.PlaneGeometry(5.593,4.241),new T.MeshBasicMaterial({map:graph,toneMapped:false}),0,0,.172)
 let X=x=>5.593*((139+17.9*x)/1320-.5),Y=y=>4.241*(.5-(834-5.7*y)/1000)
 let cursor=group(paper,0,0,.24)
 ring(cursor,gold,0,0,0,.149,.034);ball(cursor,glow(0xff9d21,.72),0,0,.023,.078)
 let stick=box(paper,gold,0,0,.198,.021,1,.036),bar=box(paper,gold,0,0,.205,1,.025,.036)
 act(t=>{
  let x=X(get(t)),y=Y(max0(t));cursor.position.set(x,y,.24)
  stick.scale.y=y-Y(0);stick.position.set(x,(y+Y(0))/2,.198)
  bar.scale.x=x-X(0);bar.position.set((x+X(0))/2,y,.205)
 })
 let q=stand02(o,2.831,.011,1.403,t=>num(get(t),1)+' ℃')
 let b=cup02(q,0,.998,0,1.28,2.853,t=>.686,'水')
 let probe=tempProbe(b,.309,.373,.01,3.951,get)
 probe.rotation.z=-.085
 panel(q,0,.261,1.715,'100 g 水',navy,1.827)
 runPart(paper,'溶解度曲线',2.096,-1.043,.078,-69,-67)
 select(cursor,'读图点','点按切换温度，拖动读图。')
 select(q,'温控台','点按更换目标温度，拖动看读数。')
 tag(probe,'温度计',3.65,0,0,57,-48,()=>setOption((v+1)%3))
 focus('读图点与纵轴',[-2.024,2.809,.146],.634,-.005,.154)
 extra.diagram=t=>[get(t),max0(t),T0]
 extra.rows=t=>[['温度',num(get(t),1)+' ℃'],['水',grams(100)],['最多可溶',grams(max0(t))],['饱和溶液',grams(100+max0(t))]]
 extra.note=t=>t<.84?'先沿温度向上找点，再向左读数。圆点取表 9-1，点间用折线估读。':'杯里只有水。若加硝酸钾使其恰好饱和，'+grams(100)+' 水中最多溶入 '+grams(max0(t))+'。'
}

function dose02(){
 const dose=[70,63.9,50][v],q=t=>ease(t,.081,.682),add=t=>dose*q(t),liquid=t=>min(sol(3,40),add(t)),left=t=>add(t)-liquid(t),cap=sol(3,40)
 const o=setScene(1,10.441,6.813,2.916,.194,.285),b=stand02(o,.306,.173,1.811,t=>'杯内 '+grams(100+add(t)),navy)
 let beaker=cup02(b,0,.998,0,1.648,3.154,t=>.686+.00232*liquid(t),'40 ℃')
 let spoon=spatula(beaker,.18,3.917,.439,q,3.196,snow)
 spoon.rotation.z=.154
 falling(beaker,.14,3.837,.702,2.179,q,snow,.495)
 let pinch=crystals(beaker,1.246,.147,t=>left(t)/6.1,true,snow,85)
 pinch.scale.y=.567
 let rod0=stir(beaker,1.477,4.136,t=>.5*ease(t,.212,.826))
 let jar=bottle(o,-3.159,.011,.973,1.174,4.281,'硝酸钾','KNO₃',0x76503a,teal)
 plate(o,3.478,.223,2.365,2.778,teal)
 let holder=group(o,3.478,.279,.223)
 cy(holder,steel,0,.188,0,.768,.329,'y',.633)
 lathe(holder,ivory,0,.252,0,[[0,.002],[.677,.011],[.965,.349],[1.056,.604],[1.056,.665],[.982,.661],[.946,.4],[.607,.122],[0,.106]])
 hoop(holder,chrome,0,.894,0,1.036,.025)
 let pile=crystals(holder,.822,.389,t=>1-q(t),false,powder,235)
 pile.scale.y=.877
 panel(holder,0,.139,1.213,'共加 '+grams(dose),teal,2.191)
 select(jar,'硝酸钾','点按更换加入量。');tag(jar,'硝酸钾',3.46,0,.66,-47,-79,()=>setOption((v+1)%3))
 runPart(beaker,'烧杯',2.541,1.201,.842,74,-48)
 select(spoon,'药匙','点按更换加入量，拖动看分次加入。')
 select(holder,'称量皿','点按切换加入量。')
 select(b,'杯内总质量','天平已去皮，读数含未溶固体。')
 focus('杯底与未溶物',[.31,1.614,.27],.416,.144,.404)
 extra.diagram=t=>[add(t),liquid(t),left(t),cap]
 extra.rows=t=>[['已加入',grams(add(t))],['已溶',grams(liquid(t))],['未溶',grams(left(t))],['溶液',grams(100+liquid(t))]]
 extra.note=t=>add(t)<cap-1e-8?'每次加少量，充分溶解后再读数。此时未到上限。':left(t)>.0001?'天平显示杯内物质总质量。溶液质量要扣除杯底的 '+grams(left(t))+' 固体。':'刚好达到上限。此时没有剩余固体，溶液仍然饱和。'
}
function ion02(precipitate,total,precip=false){
 // 六对离子示踪。分离/归入晶体的数目只表征变化方向，并非化学计量。
 extra.micro=t=>{
 let u=clamp(precipitate(t)/total),parts=[]
 let xy=[[-3.143,1.319],[3.133,1.244],[-1.327,.973],[.692,1.439],[-3.476,-.813],[3.528,-1.253],[-2.16,-.021],[-1.831,-1.58],[.065,-1.74],[-.109,-.17],[2.049,-.064],[1.933,-1.565]]
 for(let i=0;i<12;i++){
  let pair=floor(i/2),s=i%2,q=pair>=3?ease(u,(pair-3)*.29,.394+(pair-3)*.29):0
  let x=xy[i][0]+.145*sin(i*4+t*8),y=xy[i][1]+.13*cos(i*8+t*6)
  let atX=(pair-4)*1.024,atY=-1.734+.988*((pair+s)%2)
  parts.push([s?'N3':'K',lerp(x,atX,q),lerp(y,atY,q),lerp(.56*sin(t*6+i),.213,q),s?.617:.884,(1-q)*.162,i*.89*(1-q),.321*(1-q)])
 }
 return {title:precip?'晶体长大':'晶体与离子',text:u<.015?'离子分散在水中。淡色模型表示水分子。':precip?'一些离子进入晶体，母液中仍有离子。':'底部是晶体的局部。点离子，追踪去向。',wet:true,keys:['K','N3'],particles:parts}
 }
}
function change02(){
 const o=setScene(2,10.287,6.978,2.878,-.136,.276),u=t=>ease(t,.034,.804),temp=t=>40+(v===0?10*u(t):0),w=t=>100+(v===1?10*u(t):0)
 let cap=t=>w(t)*sol(3,temp(t))/100,d=t=>min(70,cap(t)),solid=t=>70-d(t)
 let heater=group(o,-.795,0,.19)
 plate(heater,0,0,5.871,4.182,teal)
 box(heater,navy,0,.749,0,5.62,.978,3.831,.191)
 box(heater,milk,0,1.198,0,5.484,.171,3.743,.069)
 displayAt(heater,-.162,.746,1.941,2.471,.653,t=>num(temp(t),1)+' ℃')
 let coil=mat(0x543a3b,.364,.485,{emissive:0xe2400e})
 act(t=>coil.emissiveIntensity=v?.064:.079+.965*u(t))
 for(let s of [-1,1]){
  let b=grip(heater,1.953*s,.772,1.99,.324,.339,graphite)
  box(b,ivory,0,.172,.182,.064,.04,.207,.014)
  b.rotation.x=pi/2;act(t=>b.rotation.y=(v===0&&s===-1||v===2&&s===1)?u(t)*4.348:0)
  for(let j=0;j<17;j++)box(heater,ivory,1.953*s+.434*sin((j-8)*.241),.772+.434*cos((j-8)*.241),1.921,.016,.066,.016).rotation.z=-(j-8)*.241
 }
 cy(heater,al,0,1.32,0,1.877,.144)
 for(let j=0;j<4;j++)hoop(heater,coil,0,1.396,0,1.678-j*.107,.048)
 let b=cup02(heater,0,1.437,0,1.638,3.078,t=>.712+.0068*(w(t)-100)+.0017*(d(t)-63.9),'KNO₃')
 let rem=crystals(b,1.257,.153,t=>solid(t)/6.1,true,snow,113);rem.scale.y=.564
 let mix=group(b,0,.275,0)
 cy(mix,milk,0,0,0,.114,1.302,'x');for(let s of [-1,1])ball(mix,milk,.633*s,0,0,.115)
 act(t=>mix.rotation.y=v===2?27*t:0)
 let q=tempProbe(b,-.96,.553,.237,3.754,temp)
 q.rotation.z=.121
 let feed=group(o,3.148,0,-.231)
 plate(feed,0,0,2.165,2.141,navy);cy(feed,steel,0,2.797,-.608,.09,5.061)
 let store0=vial(feed,0,3.201,0,.793,2.337,'plain')
 waterFill(store0,.733,2.027,t=>v===1?1-u(t):1)
 cy(store0,al,0,2.408,0,.878,.137);cy(store0,teal,0,2.552,0,.281,.19)
 hoop(store0,steel,0,.374,0,.801,.059);hoop(store0,steel,0,2.219,0,.801,.062)
 displayAt(store0,0,1.254,.831,1.546,.407,t=>'余水 '+grams(v===1?10-10*u(t):10),'#c5fff1',teal)
 let hose=[[0,3.215,0],[0,2.818,0],[-.726,2.818,0],[-1.421,4.842,.113],[-1.964,5.261,.364],[-3.118,5.122,.443],[-3.118,4.916,.443]]
 tube(feed,chrome,hose,.098)
 box(feed,teal,-.067,2.703,-.197,1.231,.971,.673,.136)
 panel(feed,0,1.852,.09,'计量泵',teal,1.387)
 let sp=valve(feed,0,2.763,.398,.436,t=>v===1?u(t):0,red)
 stream(feed,[[-3.118,4.916,.443],[-3.118,4.467,.443],[-3.119,3.478,.443]],t=>v===1?u(t):0)
 panel(feed,0,.286,1.068,'定量加水',navy,1.866)
 runPart(b,'同一杯',2.439,-.376,1.394,-94,-81)
 select(heater,'控温搅拌台','点按切换升温与搅拌。',()=>setOption(v===0?2:0))
 select(feed,'水箱','点按加水，拖动看水量。',()=>setOption(1))
 tag(store0,'水箱',2.043,0,.193,62,-59,()=>setOption(1))
 focus('未溶固体',[-.796,2.075,.347],.429,-.192,.372)
 ion02(solid,6.1)
 extra.diagram=t=>[cap(t),d(t),solid(t),temp(t),w(t)]
 extra.rows=t=>[['温度',num(temp(t),1)+' ℃'],['水',grams(w(t))],['未溶',grams(solid(t))],['溶质占比',ratio(d(t),w(t))]]
 extra.note=t=>v===2?'充分搅拌只能加快溶解。温度和水量不变，平衡后仍剩 6.1 g。':v===1?'水多了，可溶的总量随之增加。40 ℃ 时溶解度仍是 63.9 g。':'升温使硝酸钾的溶解度增大。到 50 ℃，原来的 70 g 都能溶解。忽略蒸发。'
}
