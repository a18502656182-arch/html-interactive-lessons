function model(){
 if(k===2){filterLab();return}if(k===1){predict();return}
 let o=setScene(0,9.63,6.19,2.5,-.11,.21),A=(k?['Zn','Cu','Fe','Ag']:['Al','Cu','Cu'])[v],B=(k?['Fe','Fe','Cu','Cu']:['Cu','Ag','Al'])[v]
 let seq='K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au'.split(' ');metalBath(o,A,B,seq.indexOf(A)<seq.indexOf(B))
 extra.more=({'AlCu':'2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu','CuAg':'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag','ZnFe':'Zn + FeSO₄ → ZnSO₄ + Fe','FeCu':'Fe + CuSO₄ → FeSO₄ + Cu'})[A+B]||'此组不发生置换。'
}
function filterLab(){
 let o=setScene(0,10.46,6.65,2.51,-.24,.36),amount=v+1,silver=min(2,amount)*2,copperN=clamp(amount-2,0,2),ironN=min(4,amount)
 let feed=vial(o,-2.28,0,0,1.56,3.06),li=fluid(feed,1.48,1.97,0x0986ea,.57)
 let spoon=group(o,-2.19,3.95,0);ball(spoon,chrome,0,0,0,.76,.106,.49);cy(spoon,steel,-1.46,0,0,.068,2.31,'x');grip(spoon,-2.51,0,0,.163,.78,navy).rotation.z=pi/2
 let dust=bed(spoon,.47,.13,amount*22,iron,.09)
 act(t=>{spoon.rotation.z=-ease(t,0,.21)*.76;dust.visible=t<.14;li.m.color.set(0x1183d8).lerp(col(0x85c78c),copperN/2*ease(t,.17,.55));li.a.scale.y=max(.02,1-ease(t,.55,.92))})
 let a=vial(o,2,0,0,1.36,2.08),filt=fluid(a,1.29,1.41,[0x2186cf,0x42a6a9,0x9ac78f][copperN],.55)
 let funnel=group(o,2,2.97,0)
 lathe(funnel,glassMat(.26),0,0,0,[[.081,-1.23],[.111,-1.23],[.111,0],[1.57,1.79],[1.51,1.79],[.082,0]])
 lathe(funnel,paper,0,0,0,[[.07,.09],[1.36,1.68],[1.31,1.68],[.055,.09]]).material.side=T.DoubleSide
 hoop(funnel,brass,0,1.68,0,1.53,.048);cy(o,chrome,3.88,2.49,0,.073,4.98);cy(o,steel,3.63,4.65,0,.076,.68,'x');plate(o,3.92,0,1.24,2.14)
 let sludge=bed(feed,1,.17,114,chrome,.125);act(t=>sludge.scale.setScalar(ease(t,.17,.47)*(1-ease(t,.58,.91))))
 let hose=tube(o,glassMat(.41),[[-1.66,.26,0],[-.61,.8,0],[.19,5.43,0],[1.93,5.47,0],[2,4.46,0]],.119)
 let stream=cy(o,glassMat(.62),2,1.15,0,.066,1.27);act(t=>{stream.visible=t>.58&&t<.93;filt.a.scale.y=max(.01,ease(t,.56,.96));hose.visible=t>.48})
 for(let [i,m,n] of [[0,chrome,silver],[1,cu,copperN],[2,iron,amount-ironN]])if(n){let g=bed(funnel,.81,1.48+i*.054,48*n,m,.106);act(t=>g.scale.setScalar(ease(t,.53,.85)))}
 runPart(funnel,'滤渣',1.58);tag(a,'滤液',1.2);select(spoon,'铁粉','改变加入量。');focus('看滤层',[2,4.43,0],.49,-.17,.94)
 extra.rows=t=>t<.57?[['初始','Ag⁺ × 4，Cu²⁺ × 2'],['加入','Fe × '+amount]]:[['滤渣','Ag × '+silver+(copperN?'，Cu × '+copperN:'')+(amount>4?'，Fe × 1':'')],['滤液阳离子','Fe²⁺ × '+ironN+(silver<4?'，Ag⁺ × '+(4-silver):'')+(copperN<2?'，Cu²⁺ × '+(2-copperN):'')],['阴离子','NO₃⁻ × 8']]
 extra.micro=t=>{let particles=[],shift=ease(t,.54,.93)
 for(let i=0;i<6+amount;i++){let ag=i<4,cu0=i<6,changed=cu0?ag?i<silver:i-4<copperN:i-6<ironN,time=ag?.24:cu0?.45:i<8?.24:.45
 let solid=cu0?t>=time&&changed:!(t>=time&&changed)
 particles.push([(ag?'Ag':cu0?'Cu':'Fe')+(solid?'':'I'),(i%6-2.5)*1.37,lerp(cu0?.68:-.71,solid?1.23:-1.24,shift)+(cu0?.27:-.28)*shift,i>=6?-.74:.34,.99,.27*(1-shift)])}
 return {title:'滤渣与滤液',text:'上层留在滤纸，下层通过滤纸。省略硝酸根。',wet:true,keys:['AgI','CuI','Ag','Cu','Fe','FeI'],particles}}
}
function predict(){
 let o=setScene(0,10.64,6.2,2.29,.09,.344),ms=['Zn','Cu','Fe','Ag'],salt=['Fe','Fe','Cu','Cu'],A=ms[v],B=salt[v]
 let seq='K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au'.split(' ')
 for(let i=0;i<seq.length;i++){let x=(i-7)*.64,m=seq[i]===A?teal:seq[i]===B?orange:navy
 let l=box(o,m,x,4.26,-1.89,.611,.588,.27,.049);label(l,seq[i],0,0,.139,.436,.268)
 act(t=>l.position.y=4.26+(seq[i]===A?.44*ease(t,0,.218):seq[i]===B?.44*ease(t,.21,.42):0))}
 for(let d of [-1,1])cy(o,iron,d*4.49,2,-1.89,.082,4.22)
 box(o,navy,0,3.91,-1.89,9.84,.156,.48,.036)
 plate(o,0,0,9.91,3.62)
 for(let i=0;i<4;i++){let x=(i-1.5)*2.39,a=vial(o,x,.293,0,1,1.64,'plain'),m=ms[i],b=salt[i],ok=i%2===0
 let li=fluid(a,.939,.974,i<2?0xa5d593:0x077de7,.57),g=group(a)
 coat(g,0,1,0,.71,1.96,palette[m],palette[b],t=>i===v&&ok?ease(t,.42,.88):0)
 box(g,oak,0,2.06,0,.91,.28,.432,.064);screw(g,0,2.06,.216,.096,'z')
 act(t=>{g.position.y=i===v?1.74-1.54*ease(t,.12,.41):1.74
 if(i===v&&ok)li.m.color.set(i<2?0xa5d593:0x077de7).lerp(col(i<2?0xc5eaec:0x9adb94),ease(t,.43,.97))})
 select(g,cn[m],'选这组进行验证。',()=>i===v?start():setOption(i));panel(o,x,.42,1.41,m+' + '+b+'SO₄',i===v?teal:navy,2.26)
 if(i===v)runPart(g,'下放',1.72)}
 exchange(A,B,t=>v%2?0:ease(t,.39,.94));focus('看沉积',[(v-1.5)*2.39,1.32,0],.36)
 extra.rows=t=>[['绿色 · 金属',A],['橙色 · 盐中金属',B],['验证',t<.49?'先按顺序预测':v%2?'无明显变化':'析出'+cn[B]]]
}
