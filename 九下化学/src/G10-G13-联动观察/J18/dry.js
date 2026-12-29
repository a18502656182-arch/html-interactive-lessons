// Dry gas question shared by J18 and J20. Both lessons inline this apparatus.
function dryScene(){
 const o=setScene(0,11.65,6.72,2.65,-.14,.224),left=group(o,-4,0,0),right=group(o,4,0,0),u=t=>ease(t,.08,.43),s=t=>ease(t,.47,.83)
 const lost=v===1,wet=v===2
 function paths(t,i){return ease(t-.023*i,.055,.854)}
 function counts(t){
   let co=0,h=0,l=0,a=0
   for(let i=0;i<6;i++){let z=paths(t,i),w=i>=4,keep=w?wet:!lost
     if(keep&&z>=.85){if(w)h++;else co++}
     if(!keep&&z>=.55){if(w)a++;else l++}
   }return [co,h,l,a,u(t),s(t)]
 }
 let tin=mat(0x82d4e3,.4,.18,{transparent:true,opacity:.33,depthWrite:false}),tOut=mat(0x61d7ad,.28,.21,{transparent:true,opacity:.36,depthWrite:false})
 for(let a of [left,right]){
   let A=a===left
   plate(a,0,0,2.28,2.38,A?navy:teal)
   box(a,ivory,0,.52,0,2.23,.505,2.326,.075)
   cy(a,chrome,0,.841,0,.899,.133)
   let head=vial(a,0,.91,0,.868,2.66,'plain')
   cy(head,rubber,0,2.65,0,.898,.183)
   hoop(head,brass,0,2.71,0,.903,.031)
   cy(head,chrome,0,2.826,0,.218,.276)
   grip(head,0,2.962,0,.199,.133,teal)
   let piston=group(head)
   cy(piston,steel,0,.036,0,.803,.125);hoop(piston,black,0,.038,0,.808,.059)
   let film=cy(head,A?tin:tOut,0,1.243,0,.798,1)
   film.renderOrder=6
   act(t=>{let [a1,b1]=counts(t),f=A?1-u(t):(a1+b1)/6
     piston.position.y=.167+2.161*(1-f); film.scale.y=.077+2.146*f;film.position.y=2.478-film.scale.y*.5})
   curved(head,.884,1.373,2.089,.93,(c,W,H)=>{for(let i=0;i<13;i++){let y=H*(.03+i*.0771);c.fillStyle='#143740';c.fillRect(68,y,i%2?129:239,8);if(i%2===0){c.font='bold 194px Arial';c.fillText(6-i/2,359,y+64)}}},-.62)
   panel(a,0,1.23,.887,A?'湿 CO₂':'出口采样',A?navy:teal,1.65)
   displayAt(a,0,.503,1.184,2.157,.43,t=>{let [q,h]=counts(t);return A?'4 CO₂ + 2 H₂O':'CO₂ × '+q+'   H₂O × '+h})
 }
 plate(o,0,0,4.28,3.12,navy)
 let trap=group(o,0,.287,0)
 cy(trap,rubber,0,.028,0,1.469,.059)
 let wall=lathe(trap,glassMat(.118),0,.08,0,[[0,0],[1.11,0],[1.29,.047],[1.351,.153],[1.351,2.533],[1.31,2.691],[1.195,2.812],[.811,3.01],[.746,3.126],[.746,3.554],[.818,3.568],[.826,3.654],[.683,3.654]])
 wall.renderOrder=10
 for(let y of [.217,3.708])hoop(trap,glassMat(.57),0,y,0,y<1?1.311:.81,.054)
 cy(trap,rubber,0,3.704,0,.648,.441,'y',.784)
 for(let i of [-1,1])cy(trap,chrome,i*.414,3.949,0,.164,.084)
 let tl=[[-4,3.862,0],[-4,4.739,0],[-3.884,4.91,0],[-3.69,4.983,0],[-.77,4.983,0],[-.525,4.892,0],[-.414,4.686,0],[-.414,.862,0]]
 let tr=[[.414,3.061,0],[.414,4.686,0],[.526,4.892,0],[.775,4.983,0],[3.689,4.983,0],[3.884,4.91,0],[4,4.739,0],[4,3.862,0]]
 for(let pts of [tl,tr]){
   let tube0=tube(o,glassMat(.3,0xb0e4f2),pts,.131,112);tube0.renderOrder=11
   tube(o,glassMat(.19,0xc2f6ff),pts,.091,112).renderOrder=12
 }
 for(let d of [-1,1])for(let x of [1.45,3.21])cy(o,d<0?navy:teal,d*x,4.983,0,.141,.169,'x')
 cy(o,brass,-2.36,4.983,0,.238,.69,'x')
 let f=valve(o,-2.36,4.983,.404,.417,u,red)
 if(v===0){
   fluid(trap,1.289,1.744,0xb3e2eb,.36,.244)
   let b=seedMesh(trap,19,glassMat(.58),ballG);b.b.renderOrder=8
   act(t=>b.update(i=>{let d=(t*3.87+i*.179)%1,r=(.049+.083*(i%4)/3)*ease(t,.14,.27)*(1-ease(t,.71,.86))
     return [-.414+.51*d+.282*sin(i*4+d*4)*d,.577+1.359*d,.24*cos(i*6.68),r]}))
 }else{
   for(let y of [.921,2.607]){
     hoop(trap,chrome,0,y,0,1.287,.048)
     for(let i=-9;i<=9;i++)cy(trap,iron,.133*i,y,0,.017,2*sqrt(1.67-(.133*i)**2),'z')
   }
   if(lost){
     let part=seedMesh(trap,342,snow,new T.DodecahedronGeometry(1),i=>{
       let ang=rand()*TAU,r=1.137*sqrt(rand()),q=.135+.054*rand()
       return [r*sin(ang),1.053+rand()*1.392,r*cos(ang),q,q*.759,q,rand()*pi,ang,rand()*pi]})
     part.b.castShadow=true
   }
 }
 let inlet=new T.CatmullRomCurve3(tl.map(x=>V(...x)),false,'centripetal'),outlet=new T.CatmullRomCurve3(tr.map(x=>V(...x)),false,'centripetal')
 for(let i=0;i<6;i++){
   const bead=ball(o,glow(i<4?0xffb54d:0x179be8,.59),0,0,0,.097)
   act(t=>{let z=paths(t,i),go=i>=4?wet:!lost;bead.visible=!only&&z>.004&&z<.85&&(go||z<.55)
     if(bead.visible)bead.position.copy(z<.38?inlet.getPointAt(z/.38):z<.59?V(-.414+.828*(z-.38)/.21,.862+2.199*(z-.38)/.21,.16*sin(z*42+i)):outlet.getPointAt((z-.59)/.26))})
 }
 panel(o,0,.571,1.449,opt(),teal,2.244)
 runPart(f,'进气阀',0,0,0,-40,56)
 select(left,'进气室','拖动追踪湿气体。',start)
 select(right,'出口采样','拖动观察出口的两类分子。',start)
 select(trap,'干燥装置','点按换干燥剂，注意长进短出与固体层的位置。')
 focus(v?'填料层':'气液接触',[0,2.217,0],.461,-.24,.275)
 extra.diagram=counts
 extra.rows=t=>{let [n,h,l,a]=counts(t);return [['出口 CO₂',n+' / 4'],['出口水蒸气',h+' / 2'],['CO₂ 损失',l+' / 4'],['吸收水分',a+' / 2']]}
 extra.more='蓝点标记水蒸气，橙点标记 CO₂，均为示踪符号。两旁活塞表示取样份数。固体装置由底部进气，气流穿过颗粒层。'
 extra.note=t=>t<.31?'蓝点标水蒸气，橙点标 CO₂。模型追踪六个代表分子。':t<.75?[ '长管进气，湿气体进入吸水的浓硫酸，短管收集。','气流穿过氢氧化钠颗粒层，CO₂ 也被消耗。','空管中没有拦截水蒸气的物质。'][v]:['水蒸气留下，CO₂ 通过，适于干燥。','目标气体也被消耗，不能用来干燥 CO₂。','原来的两类分子都能通过，出口仍含水蒸气。'][v]
 extra.micro=t=>{
   let particles=range(6,i=>{
     let z=paths(t,i),go=i>=4?wet:!lost
     let x=lerp(-3.71+i%2*1.342,-.646+i%2*1.32,clamp(z/.49)),y=(1-floor(i/2))*1.46
     if(go)x=lerp(x,2.381+i%2*1.35,ease(z,.49,1))
     else if(i<4)y=lerp(y,.371+1.417*floor(i/2),ease(z,.386,.55));else y=lerp(y,-1.473+.127*(i%2),ease(z,.386,.55))
     return [i<4?(!go&&z>.55?'C3':'G'):'W',x,y,-.58+.556*(i%3),i<4?.59:.749,.67,.54*i]
   })
   return {title:'原气流去向',text:lost?'CO₂ 反应后，碳进入碳酸根离子。':wet?'空管中 CO₂ 和水蒸气均能通过。':'水分子留在干燥剂中，CO₂ 向右通过。',keys:lost?['G','W','C3']:['G','W'],particles}
 }
}
