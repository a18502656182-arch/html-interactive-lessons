// G06 S02 | The entire model is a function of the same lesson time p.
const scope3D=(()=>{
const canvas=id('atoms'), overlay=id('calls'), panel=id('scope'), ctx=overlay.getContext('2d')
const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
gl.toneMapping=T.ACESFilmicToneMapping; gl.toneMappingExposure=1.04
const world=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,100), root=group(world),beads=group(root),water=group(root),filter=group(root),picker=new T.Raycaster()
world.environment=env;world.environmentIntensity=.47
put(world,new T.HemisphereLight(0xe1f6ff,0x6783ae,1.14))
put(world,new T.DirectionalLight(0xfff7e7,2.05),-4,7,4)
put(world,new T.DirectionalLight(0x7acfff,4.35),3,1,-5)

const isBoard=course==='S02',nine=course==='J09',coords={"Suc":[[[-1.468,0.4385,-0.9184,"O"],[-0.6033,-0.8919,0.8122,"O"],[0.9285,0.4834,-0.3053,"O"],[-3.0702,-2.0054,1.1933,"O"],[-4.62,0.6319,0.7326,"O"],[1.2231,0.2156,2.5658,"O"],[3.6108,-1.7286,0.6379,"O"],[3.15,1.8347,1.1537,"O"],[-1.9582,-1.848,-2.43,"O"],[-1.3845,3.245,-0.8933,"O"],[3.8369,0.2057,-2.5044,"O"],[-1.4947,-0.8632,-0.3037,"C"],[-2.9301,-1.0229,0.1866,"C"],[-3.229,0.3737,0.6887,"C"],[-2.5505,1.2243,-0.3791,"C"],[0.7534,-0.7453,0.3971,"C"],[1.6462,-0.7853,1.639,"C"],[3.1147,-0.5553,1.2746,"C"],[3.2915,0.6577,0.3521,"C"],[2.2579,0.7203,-0.7858,"C"],[-1.0903,-1.9271,-1.3122,"C"],[-2.0027,2.5323,0.1653,"C"],[2.5886,-0.1903,-1.9666,"C"],[-3.6217,-1.2732,-0.6273,"H"],[-2.8148,0.5301,1.6917,"H"],[-3.2289,1.4361,-1.215,"H"],[1.0588,-1.5992,-0.2109,"H"],[1.5257,-1.753,2.1409,"H"],[3.6908,-0.4029,2.1956,"H"],[4.31,0.675,-0.0511,"H"],[2.2441,1.7505,-1.1644,"H"],[-1.1311,-2.9324,-0.8803,"H"],[-0.0995,-1.7686,-1.74,"H"],[-1.2448,2.3605,0.9369,"H"],[-2.799,3.1543,0.5841,"H"],[1.821,-0.1132,-2.7443,"H"],[2.6532,-1.2446,-1.6891,"H"],[-3.98,-1.9485,1.5318,"H"],[-4.7364,1.5664,0.9746,"H"],[0.2787,0.0666,2.7433,"H"],[4.549,-1.5769,0.4327,"H"],[3.3427,2.6011,0.5871,"H"],[-1.6962,-2.5508,-3.0488,"H"],[-0.679,2.6806,-1.2535,"H"],[3.7489,1.1234,-2.8135,"H"]],[[0,11],[0,14],[1,11],[1,15],[2,15],[2,19],[3,12],[3,37],[4,13],[4,38],[5,16],[5,39],[6,17],[6,40],[7,18],[7,41],[8,20],[8,42],[9,21],[9,43],[10,22],[10,44],[11,12],[11,20],[12,13],[12,23],[13,14],[13,24],[14,21],[14,25],[15,16],[15,26],[16,17],[16,27],[17,18],[17,28],[18,19],[18,29],[19,22],[19,30],[20,31],[20,32],[21,33],[21,34],[22,35],[22,36]]],"Et":[[[-1.1712,0.2997,0.0,"O"],[-0.0463,-0.5665,0.0,"C"],[1.2175,0.2668,0.0,"C"],[-0.0958,-1.212,0.8819,"H"],[-0.0952,-1.1938,-0.8946,"H"],[2.105,-0.372,-0.0177,"H"],[1.2426,0.9307,-0.8704,"H"],[1.2616,0.9052,0.8886,"H"],[-1.1291,0.8364,0.8099,"H"]],[[0,1],[0,8],[1,2],[1,3],[1,4],[2,5],[2,6],[2,7]]],"Ac":[[[0.0003,-1.3171,-0.0002,"O"],[0.0,-0.0872,0.0006,"C"],[1.281,0.7024,-0.0002,"C"],[-1.2813,0.7019,-0.0002,"C"],[1.3279,1.3235,-0.898,"H"],[1.326,1.3282,0.8945,"H"],[2.1351,0.0196,0.0027,"H"],[-2.1352,0.0187,0.0027,"H"],[-1.3284,1.323,-0.898,"H"],[-1.3266,1.3278,0.8945,"H"]],[[0,1],[1,2],[1,3],[2,4],[2,5],[2,6],[3,7],[3,8],[3,9]]],"Hex":[[[0.0121,-0.5058,0.0205,"C"],[-1.2561,0.3507,0.0091,"C"],[1.2696,0.3664,0.0269,"C"],[-2.5446,-0.474,-0.0216,"C"],[2.5379,-0.4864,-0.0003,"C"],[-3.8081,0.3723,-0.0071,"C"],[3.7891,0.3768,-0.0275,"C"],[0.0085,-1.1562,0.9034,"H"],[0.0194,-1.1571,-0.8618,"H"],[-1.2376,1.0153,-0.8636,"H"],[-1.2639,0.9951,0.8971,"H"],[1.2722,1.003,0.9199,"H"],[1.258,1.0323,-0.8446,"H"],[-2.5505,-1.1044,-0.9187,"H"],[-2.5631,-1.1499,0.8416,"H"],[2.5674,-1.1374,0.8812,"H"],[2.5317,-1.1359,-0.8834,"H"],[-4.6953,-0.2679,-0.0307,"H"],[-3.8427,1.036,-0.8768,"H"],[-3.855,0.9877,0.8968,"H"],[3.8059,1.0157,-0.9163,"H"],[3.8425,1.018,0.8581,"H"],[4.6839,-0.2533,-0.0453,"H"]],[[0,1],[0,2],[0,7],[0,8],[1,3],[1,9],[1,10],[2,4],[2,11],[2,12],[3,5],[3,13],[3,14],[4,6],[4,15],[4,16],[5,17],[5,18],[5,19],[6,20],[6,21],[6,22]]],"Ur":[[[-1.3042,-0.0008,0.0001,"O"],[0.6903,-1.1479,0.0001,"N"],[0.6888,1.1489,0.0001,"N"],[-0.0749,-0.0001,-0.0003,"C"],[1.7041,-1.1111,-0.0002,"H"],[0.2605,-2.0669,0.0001,"H"],[0.2578,2.0672,0.0002,"H"],[1.7026,1.1134,0.0,"H"]],[[0,3],[1,3],[1,4],[1,5],[2,3],[2,6],[2,7]]]}
const types={
 W:['H₂O','水分子','一个氧原子与两个氢原子相连。',.72],
 Suc:['C₁₂H₂₂O₁₁','蔗糖分子','溶解时完整分子分散，碳、氢、氧原子仍相连。',1],
 Et:['C₂H₅OH','乙醇分子','两个碳原子相连，末端有一个羟基。',1],
 Ac:['C₃H₆O','丙酮分子','在本例无水混合液里，丙酮用量更多。',1],
 Hex:['汽油组分','正庚烷','汽油是混合物，这里只用正庚烷举例。',1],
 G:['CO₂','二氧化碳分子','仅示意汽水中以分子形式溶解的部分。',1.02],
 I:['I₂','碘分子','两个碘原子相连，溶解时完整分子分散。',.81],
 Ur:['CO(NH₂)₂','尿素分子','尿素溶解时分子进入水中，过程总体吸热。',1],
 Na:['Na⁺','钠离子','钠离子带一个单位正电荷。',.49],Cl:['Cl⁻','氯离子','氯离子带一个单位负电荷。',.57],
 K:['K⁺','钾离子','钾离子带一个单位正电荷。',.52],
 OH:['OH⁻','氢氧根离子','氢氧根整体带一个单位负电荷。',.69],
 Am:['NH₄⁺','铵根离子','氮与四个氢相连，整体带一个单位正电荷。',.85],
 No:['NO₃⁻','硝酸根离子','三个氧环绕中心氮，整体带一个单位负电荷。',.96],
 Mn:['MnO₄⁻','高锰酸根离子','锰和四个氧组成一个带负电荷的整体。',1],
 Sul:['SO₄²⁻','硫酸根离子','一个硫与四个氧组成的整体带两个单位负电荷。',1],
 Oil:['油滴','液滴','一滴油含有很多分子，这里展示液滴表面。',.56],
 Mud:['泥粒','固体颗粒','固体颗粒由大量微粒组成，形状不规则。',.58],
 Cu:['Cu','铜','铜单质的局部排列，红棕色标记金属铜。',.88],
 Au:['Au','金','金单质的局部排列，题设中金留在滤渣。',.88],
 Zn:['Zn','锌','金属锌可参与置换，也会与余酸反应。',.88],
 Fe:['Fe','铁','未反应的金属铁可被磁铁吸引。',.88],
 Sn:['Sn','锡','题设中的金属锡在酸浸后进入滤液。',.88],
 CuI:['Cu²⁺','铜离子','以蓝色表示水溶液中的铜离子，省略水合结构。',.57],
 ZnI:['Zn²⁺','锌离子','锌离子随滤液转移，颜色用于区分。',.57],
 FeI:['Fe²⁺','亚铁离子','参与置换的铁变成亚铁离子，进入溶液。',.57],
 SnI:['Sn²⁺','亚锡离子','题设中锡形成二价锡离子，进入滤液。',.57],
 CuO:['CuO','氧化铜','黑色固体的局部组成，铜和氧的原子数比为 1∶1。',.91],
 ZnO:['ZnO','氧化锌','局部组成示意，氧化锌中锌和氧的原子数比为 1∶1。',.91],
 Hyd:['Zn(OH)₂','氢氧化锌','沉淀的组成示意，每个锌对应两个氢氧根。',1.08]
}
const matMap={},colors={H:0xf4f9ff,O:0xf0333c,C:0x373e49,N:0x357bf7,Na:0x9968ff,Cl:0x1bc477,K:0xed90ff,S:0xffbc21,Mn:0x9339ca,I:0xa554ec,bond:0xb6d9e8,Oil:0xffb51c,Mud:0xaa6742,Cu:0xe27b45,Au:0xffbd32,Sn:0x9aa7b3,Zn:0xb0cbdb,Fe:0x666d79,CuI:0x278fff,ZnI:0x71e9c9,FeI:0x9cca90,SnI:0xd1bcfa}
for(const [a,c] of Object.entries(colors)){
 const metal=['Cu','Au','Sn','Fe','Zn'].includes(a)
 matMap[a]=new T.MeshPhysicalMaterial({color:c,roughness:a==='Mud'?.86:a==='Oil'?.12:.235,metalness:metal?.78:.095,clearcoat:a==='Mud'?0:.42,clearcoatRoughness:.2,envMapIntensity:metal?1.38:.86})
}
const sphere=new T.SphereGeometry(1,32,20),stone=new T.DodecahedronGeometry(1,0)
function molecule(key){
 let g=new T.Group()
 function atom(a,x,y,z,r){let b=mesh(g,a==='Mud'?stone:sphere,matMap[a],x,y,z);b.scale.setScalar(r);return [x,y,z]}
 function link(a,b=[0,0,0],r=.088){rod(g,matMap.bond,a,b,r)}
 if(coords[key]){
 let [raw,bonds]=coords[key],box=new T.Box3().setFromPoints(raw.map(a=>V(...a.slice(0,3)))),center=box.getCenter(V()),pts=raw.map(a=>V(...a.slice(0,3)).sub(center)),ratio=1/(max(...pts.map(q=>q.length()))+.39)
 let vec=pts.map((q,i)=>{let a=raw[i][3];return atom(a,...q.multiplyScalar(ratio).toArray(),ratio*(a==='H'?.377:a==='C'?.635:.59))})
 for(let [a,b] of bonds)link(vec[a],vec[b],ratio*.171)
 }else if(key==='W'){atom('O',0,0,0,.367);for(let s of [-1,1])link(atom('H',s*.438,-.34,0,.231))}
 else if(key==='G'){atom('C',0,0,0,.35);for(let s of [-1,1])link(atom('O',s*.71,0,0,.332))}
 else if(key==='I'){for(let s of [-1,1])atom('I',s*.382,0,0,.43)}
 else if(key==='OH'){link(atom('H',.435,0,0,.24),atom('O',-.198,0,0,.413))}
 else if(['Mn','Sul','Am','No'].includes(key)){
 let central={Mn:'Mn',Sul:'S',Am:'N',No:'N'}[key],am=key==='Am',tri=key==='No'
 atom(central,0,0,0,am?.396:.35)
 for(let j=0;j<3;j++){let a=TAU*j/3;link(atom(am?'H':'O',.594*sin(a),tri?.61*cos(a):-.209,tri?0:.594*cos(a),am?.243:.32))}
 if(!tri)link(atom(am?'H':'O',0,.65,0,am?.243:.32))
 }else if(key==='Mud'){
 for(let j=0;j<13;j++){let a=j*2.399,b=Math.acos(1-2*(j+.5)/13);atom('Mud',.33*sin(a)*sin(b),.235*cos(b),.3*cos(a)*sin(b),.198+.086*sin(j*4)**2);g.children.at(-1).rotation.set(j,j*.2,j*.69)}
 }else if(['Cu','Au','Zn','Fe','Sn'].includes(key)){
 for(let j=0;j<4;j++)atom(key,(j%2-.5)*.692,(floor(j/2)-.5)*.692,.09,.351)
 atom(key,0,0,-.412,.35)
 }else if(['CuO','ZnO'].includes(key)){
 for(let j=0;j<8;j++)atom((j%2+floor(j/2)%2+floor(j/4))%2?'O':key.slice(0,2),.31*(2*(j%2)-1),.31*(2*(floor(j/2)%2)-1),.31*(2*floor(j/4)-1),.307)
 }else if(key==='Hyd'){
 atom('Zn',0,0,0,.374)
 for(let s of [-1,1])link(atom('H',s*.88,.371,0,.19),atom('O',s*.64,0,0,.286),.066)
 }else atom(key,0,0,0,types[key][3])
 return g
}
const models=Object.fromEntries(Object.keys(types).map(key=>[key,molecule(key)]))
const dim={};for(let a of ['H','O','bond']){dim[a]=matMap[a].clone();dim[a].transparent=true;dim[a].opacity=.34;dim[a].depthWrite=false}
const ambient=range(19,i=>{let a=models.W.clone();water.add(a);a.traverse(b=>{if(b.isMesh)b.material=dim[b.material===matMap.H?'H':b.material===matMap.O?'O':'bond']});a.scale.setScalar(.15+.13*(i%4)/3);return a})
const wire=new T.MeshStandardMaterial({color:0x86bacc,metalness:.56,roughness:.32})
for(let i=0;i<8;i++)box(filter,wire,0,0,-1.55+i*.446,9.75,.057,.06)
for(let i=0;i<35;i++)box(filter,wire,-4.77+i*.28,0,0,.055,.055,3.15)
for(let z of [-1.62,1.62])box(filter,wire,0,0,z,9.82,.128,.124)
let topic='',slots={},drops=false,onGrid=false,heat=0
function heatArrows(c,fs){
 if(solo||!heat)return
 let len=fs*(1.06+.2*sin(14*p))
 c.fillStyle=heat>0?'#ffad64':'#77e6ff'
 for(let side of [-1,1]){c.save();c.translate(W/2+side*(W/2-len*1.36),H/2);c.scale(side*heat,1);c.beginPath();c.moveTo(len,0);c.lineTo(.12*len,-len*.52);c.lineTo(.12*len,-.18*len);c.lineTo(-len,-.18*len);c.lineTo(-len,len*.18);c.lineTo(.12*len,len*.18);c.lineTo(.12*len,len*.52);c.fill();c.restore()}
}

let yaw=0,pitch=0,mag=1,solo=false,parts=[],active=[],W=0,H=0,scale=1,msg='',hover=-1,focusId=0
function state(){return {yaw,pitch,mag,solo,focusId,time:canvas.dataset.time,parts:parts.map(o=>[o.i,o.key,...o.at.toArray()]),width:W,height:H}}
function resetPose(){yaw=pitch=0;mag=1;dirty=true}
function reset(){resetPose();solo=false;hover=-1;show('atomTip',false)}
function next(){let order=parts.map(a=>a.i).sort((a,b)=>a-b),index=order.indexOf(track);if(order.length)track=order[(index+1)%order.length];dirty=true}
const cache=new Map()
function add(i,key,x,y,z,size=1,drift=0,angle=0,wobble=1){
 if(size<.03)return
 let obj=cache.get(key+i);if(!obj){obj=models[key].clone();obj.traverse(b=>b.userData.index=i);beads.add(obj);cache.set(key+i,obj)}
 const a=i*7.314+p*7.3
 let at=V(x+drift*.13*sin(a),y+drift*.145*cos(a*1.4),z+drift*.23*sin(a*.83))
 let rot=[.23+.24*sin(1.8*i)+wobble*.38*cos(a),.3*sin(3*i+1)+wobble*.35*sin(a),angle+wobble*.14*sin(a*1.12)]
 parts.push({i,key,at,rot,obj,size})
}
function mix(a,b,u){return a.map((x,j)=>lerp(x,b[j],u))}

function process(t){
 parts=[];cache.forEach(o=>o.visible=false)
 slots={};heat=0;onGrid=false;drops=false;water.visible=!solo
 ambient.forEach((b,i)=>{let a=i*5.174;b.position.set(-5.24+(i*3.39%10.8)+.32*sin(a+t*5),-3.2+(i*1.41%6.5)+.21*cos(t*6+a),-2.3-(i%4)*.27);b.rotation.set(a+t*3,a*.7,t*4+i)})
 if(isBoard)circuit(t)
 else solution(t)
 filter.visible=onGrid&&!solo
}
function solution(t){
 let [,unused,u]=extra.micro(t)
 topic=(nine?['分子分散','晶体溶解','两液互溶','比较各层','溶质去向']:['溶解吸热','溶解热效应','换溶剂','静置对照','追踪颗粒','溶质输送'])[k]
 function dissolve(a,b,solvent='W',kind='grain'){
 let two=!!b,sugar=a==='Suc',poor=!nine&&k===2&&(v===0||v===3),liquid=kind==='liquid',n=two?8:6
 water.visible=solvent==='W'&&!solo&&!liquid&&!(k===0&&!nine&&t<.15)&&!(!nine&&k===2&&t<.2)
 slots[a]=[sugar?.215:.157,0,nine&&k===2?n:0]
 if(two)slots[b]=[.817,0,3]
 slots[solvent]=[.811,1,(nine&&k===2)?0:n+3]
 for(let i=0;i<n;i++){
 let row=floor(i/(two?4:3)),col=i%(two?4:3),key=two&&((i+row)%2)?b:a
 let f=poor?0:ease(u,.018*(i%4),.84+.027*(i%5))
 let startX=(col-(two?1.5:1))*(two?1.045:sugar?1.42:1.19),startY=(.5-row)*(two?1.03:1.24)
 let endX=(col-(two?1.5:1))*(two?2.24:3.27)+.19*sin(i*2),endY=row?-1.16:1.22
 if(kind==='sample'){startX=endX;startY=endY}
 if(kind==='ice'){startX=startX*.78+2.13;startY*=1.15}
 if(kind==='bottom'){startX*=.89;startY-=1.09;startX+=.55*sin(14*t)*sin(pi*ease(t,.42,.89))}
 if(kind==='gas'){startX=endX*.78;startY-=1.53}
 if(liquid){startX=(i-2.5)*1.42;startY=1.16+.21*sin(i);endX=col*3.17-3.61+row*.65;endY=row?-1.17:1.03}
 if(kind==='carry'){let lift=ease(t,.02,.93);endY+=.4*sin(i+6*t);endX+=v===0?.6*sin(4*t+i):.4*cos(8*t+i);startX=endX-(1-lift)*.51;f=lift}
 if(nine&&k===0&&v)startX*=1.5
 if(two&&kind!=='carry'&&kind!=='bottom'){startX*=1.14;startY*=1.15}
 let x=lerp(startX,endX,f),y=lerp(startY,endY,f),z=.45*sin(i*2.66+.25)
 let r=two?(a==='Na'?.91:.742):sugar?1.03:kind==='gas'?.76:liquid?.75:.845
 if(kind==='bottom')r*=.86
 if(liquid&&nine&&k===2)r*=ease(t,.003+i*.022,.136+i*.033)
 if(r<.03)continue
 add(nine&&k===2&&i===0?n:i,key,x,y,z,r,poor?.07:.2+.8*f,sin(i*1.72)*.52,poor?.05:.28+.7*f)
 parts.at(-1).origin=V(startX,startY,z)
 }
 for(let j=0;j<4;j++){
 let x=(j-1.5)*2.22,y=(j%2?-.12:.12)
 if(liquid){x=lerp((j-1.5)*2.12,(j-1.5)*2.48,u);y=lerp(-1.1-.22*cos(j),.12*sin(j),u)}
 else if(kind==='ice'){x=lerp(-3.27+j%2*1.59,x,u);y=lerp(j>1?-1:1,y,u)}
 else if(kind==='bottom'){y=lerp(.95+.2*sin(j),y,u)}
 else if(kind==='gas'){y=lerp(1.14,y,u)}
 else if(kind!=='sample'&&kind!=='carry'){x=lerp((j%2?1:-1)*3.6,x,u);y=lerp(j<2?1.14:-1.23,y,u)}
 let countScale=!nine&&k===2?ease(t,.105,.35):1
 let size=solvent==='W'?.585:solvent==='Hex'?.87:.774
 add(nine&&k===2&&j===0?0:n+j,solvent,x,y,.61*sin(j*7.6),size*countScale,.78,.28*sin(j))
 }
 }
 if(nine){
 if(k===0||k===1){
 let salt=k===1&&v
 dissolve(salt?'Na':'Suc',salt?'Cl':null)
 msg=salt?'晶格松开，Na⁺ 与 Cl⁻ 分散在水中。':k===0&&v?'压碎增大接触面积，蔗糖分子保持完整。':'蔗糖分子逐渐分散，分子本身没有拆开。'
 }else if(k===2){dissolve('Et',null,'W','liquid');msg=t<.35?'沿壁加入乙醇，暂时可见界面。':v?'水作溶剂，乙醇作溶质。':'振荡后乙醇与水互溶，静置不再分层。'}
 else if(k===3){if(v){droplets(t,u,true);msg='泥沙沉降，等体积下层样品含泥沙更多。'}
 else{dissolve('Suc',null,'W','sample');msg='比较各处，蔗糖分子始终均匀分散。'}}
 else{dissolve(['I','Et','G','Et'][v],null,['Et','W','W','Ac'][v],['grain','liquid','gas','liquid'][v])
 msg=['碘分子分散在乙醇中。','本例有水，通常把水作为溶剂。','只显示汽水中溶解的部分 CO₂。','本例不含水，较多的丙酮作溶剂。'][v]}
 }else if(k===0){
 dissolve('Ur',null,'W','ice');heat=t>.156&&t<.945?-1:0
 msg=t<.15?'内袋将水和尿素隔开。':'尿素溶解，蓝色箭头表示从周围吸热。'
 }else if(k===1){
 dissolve(...[['Na','Cl'],['Am','No'],['Na','OH']][v]);heat=t>.226&&t<.93?[0,-1,1][v]:0
 msg=t<.226?'观察溶解前的晶体与水。':['Na⁺、Cl⁻ 分散，温度变化较小。',heat?'硝酸铵溶解吸热，蓝箭头朝内。':'硝酸铵溶解后，溶液温度降低。',heat?'氢氧化钠溶解放热，橙箭头朝外。':'氢氧化钠溶解后，溶液温度升高。'][v]
 }else if(k===2){
 dissolve(v<2?'I':'K',v<2?null:'Mn',v%2?'Hex':'W','bottom')
 msg=['碘在水中难溶，管底仍有固体。','碘在汽油中分散。以正庚烷为例。','高锰酸钾溶于水，离子分散。','高锰酸钾在汽油中难溶。'][v]
 }else if(k===3||k===4){
 if(k===3&&!v){dissolve('Suc',null);msg='蔗糖分子均匀分散，静置后不分层。'}
 else{let mud=k===3?v===2:!!v;droplets(t,u,mud);msg=k===4?'与主景同编号，'+(mud?'泥粒逐渐下沉。':'油滴逐渐上浮。'):mud?'固体小颗粒逐渐沉降。':'小油滴逐渐聚集、上浮。'}
 }else{
 dissolve(...[['K','No'],['Na','Cl'],['CuI','Sul']][v],'W','carry')
 msg=['营养液携带多种离子，图示其中两种。','生理盐水中分散着钠离子和氯离子。','蓝色溶液中含有铜离子和硫酸根离子。'][v]
 }
}
function droplets(t,u,mud){
 let key=mud?'Mud':'Oil'
 drops=true;slots[key]=[.24,mud?0:1,0];water.visible=false
 for(let i=0;i<12;i++){
 let x=(i%4-1.5)*2.16,y=(1-floor(i/4))*1.54,z=.665*cos(i)
 if(extra.positions){
 let pt=extra.positions[i];x=pt[0]*.95;y=(pt[1]/5.94-.5)*3.86;z=pt[2]*.5
 }else{x=lerp((i-5.5)*.732,x,u);y=lerp((mud?-1:1)*(1.72+.119*sin(i)),y,u)}
 add(i,key,x,y,z,.52+.35*(.5+.5*cos(i*5)),extra.positions?0:.4*u,i*.23)
 parts.at(-1).origin=V(x,mud?-1.82:1.82,z)
 }
}

function circuit(t){
 topic=['来料组成','物理分选','固液分流','铜的去向','分离提纯','产品来源'][k]
 water.visible=!solo&&k>1&&k<5
 let noSolid=loss[v]===2,noLiquid=loss[v]===1,empty=lostRoute()&&k>2&&(k<5||!v)
 if(empty){water.visible=false;msg='该支路无物料，返回首次过滤重选。';return}
 const solid=key=>!key.endsWith('I')
 function item(i,key,from,to,u,size=1){
 let a=mix(from,to,u),ion=!solid(key)
 add(i,key,...a,size,ion?.8:.045,solid(key)?.21*sin(i+6*t):0,ion?.9:.38)
 }
 let src=v?['Cu','CuO','Zn','ZnO']:['Cu','Au','Zn','Sn']
 if(k<=1){
 let f=k?ease(t,.1,.89):ease(t,0,.88)
 for(let i=0;i<4;i++){
 let a=src[i],x=(i%2?1:-1),y=i>1?-1:1
 slots[a]=[x>0?.854:.144,i>1?1:0,i]
 item(i,a,[x*1.09,y*.86,(i-1.5)*.51],[x*(k?3.15:2.68),y*1.16,.644*sin(i+1)],f,1.15)
 }
 msg=k?'分选改变位置，物质种类不变。':v?'铜单质与氧化铜都是铜的来源。':'只看题设中的四种金属，省略塑料。'
 }else if(k===2){
 onGrid=true
 let f=ease(t,.328,.85)
 slots=v?{Cu:[.15,0,0],CuO:[.39,0,1],Zn:[.626,0,2],ZnO:[.87,0,3],CuI:[.292,1,1],ZnI:[.754,1,3]}:{Cu:[.197,0,0],Au:[.803,0,1],Zn:[.377,1,2],Sn:[.718,1,3],ZnI:[.31,1,2],SnI:[.72,1,3]}
 for(let i=0;i<4;i++){
 let res=i===0||!v&&i===1,key=t<.215?src[i]:(v?['Cu','CuI','ZnI','ZnI']:['Cu','Au','ZnI','SnI'])[i]
 if(t>.81&&(res?noSolid:noLiquid))continue
 let target=res?[v?0:i===0?-2.33:2.34,1.01,.075]:[v?(i-2)*2.63:(i-2.5)*4.27,-1.43,.31*cos(i)]
 item(i,key,[(i-1.5)*2.21,1.33,.35*sin(i)],target,f,.96)
 }
 msg=t>.81&&loss[v]?noLiquid?'只保留滤渣，滤液中的离子已误弃。':'只保留滤液，滤渣中的金属已误弃。':t<.22?'观察原料在酸浸前的组成。':'固体在滤层上，溶解的离子随滤液通过。'
 }else if(k===3&&!v){
 let f=ease(t,.36,.88),s=t<.227?'Cu':t<.514?'CuO':'CuI'
 slots={Cu:[.17,0,0],CuO:[.17,0,0],CuI:[.188,1,0],Au:[.838,0,1]}
 onGrid=t>=.41;water.visible=t>=.31&&!solo
 for(let i=0;i<4;i++){
 let x=[-3.03,1.2,-1.08,3.11][i]
 item(i,i%2?'Au':s,[x,1.23,.21*sin(i)],[x,i%2?1.02:-1.44,.38*cos(i)],f,.96)
 }
 msg=t<.227?'加热前，滤渣中有铜和金。':t<.514?'铜被氧化为 CuO，金保持原状。':'铜转为 Cu²⁺ 进入滤液，金留下。'
 }else if(k===3||k===4){
 let dissolve=k===4&&v,turn=k===3?.46:.28,f=ease(t,turn-.12,turn+.249),other=v?'Zn':'Fe',ion=other+'I'
 slots={CuI:[.145,0,0],Cu:[.17,1,0],[other]:[.853,0,2],[ion]:[.8,1,1]}
 item(0,dissolve||t>=turn?'Cu':'CuI',[-2.85,dissolve?-.82:1.13,0],[-2.36,-1.19,.13],f,1.12)
 item(1,t>=turn?ion:other,[1.17,1.04,.05],[2.48,-1.1,.21],f,1.025)
 if(!dissolve){
 let lift=v?0:ease(t,.46,.85)
 item(2,other,[3.11,1,.1],[3.4,1.41,.47],lift,1)
 item(3,t>=turn?'Cu':'CuI',[-.87,1,-.53],[-.633,-1.21,-.14],f,1.01)
 }
 msg=dissolve?'铜留下，余锌与酸反应后进入溶液。':v?'锌置换出铜，过量的锌仍有剩余。':'铁置换出铜，剩余的铁可用磁铁移走。'
 }else if(k===5){
 let f=ease(t,.14,.87)
 slots={Cu:[.166,0,0],Au:[.835,0,1],ZnI:[.794,1,2],Hyd:[.794,1,2],ZnO:[.794,1,2]}
 if(!v){
 for(let i=0;i<4;i++){let x=i%2?1:-1;item(i,i%2?'Au':'Cu',[x*1.06,i<2?1:-1,.12*i],[x*2.58,i<2?.82:-.82,.25*sin(i)],f,1.07)}
 msg='首道滤渣是本例回收铜和金的来源。'
 }else{
 if(!noSolid)item(0,'Cu',[-1.3,.68,.31],[-3.02,.31,.04],f,1.16)
 if(!noLiquid){
 item(1,'Cu',[.24,-.85,-.51],[-.44,-.32,.12],f,1.16)
 item(2,t<.17?'ZnI':t<.746?'Hyd':'ZnO',[1.73,.77,.13],[2.81,-.34,.46],f,1.18)}
 msg=noLiquid?'只剩原铜，置换铜和锌产品已损失。':noSolid?'已损失原铜，滤液仍可回收铜与锌。':'两路铜分别收集，锌最终进入氧化锌。'
 }
 }
}

function project(q){let a=q.clone().project(camera);return [(a.x+1)*W/2,(1-a.y)*H/2,a.z]}
function labels(current){
 const c=ctx,zoom=scale*mag,fs=round(clamp(min(H*.069,W*.045),13,panel.classList.contains('pop')?33:22))
 c.clearRect(0,0,W,H)
 c.lineJoin=c.lineCap='round';c.font='bold '+fs+'px Arial,Microsoft YaHei';c.textAlign='center';c.textBaseline='middle'
 heatArrows(c,fs);const points=active.map(b=>{const [x,y]=project(b.obj.getWorldPosition(V()))
 return {x,y,r:zoom*types[b.key][3]*b.obj.scale.x,b}})
 if(!solo)for(const a of points){
 if(a.b!==current&&a.b.i!==hover)continue
 let {x,y,r}=a
 if(a.b===current&&current.origin){
 let [x0,y0]=project(root.localToWorld(current.origin.clone()))
 if(Math.hypot(x-x0,y-y0)>r*1.65){c.save();c.setLineDash([fs*.21,fs*.32]);c.strokeStyle='#ffdc768c';c.lineWidth=fs*.085;c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke();c.restore()}
 }
 r+=fs*.32;c.strokeStyle=a.b===current?'#ffdc76':'#92e8ff';c.lineWidth=fs*.095
 c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
 c.lineWidth=fs*.175
 for(let j of [0,pi]){c.beginPath();c.arc(x,y,r+fs*.22,j-.41,j+.23);c.stroke()}
 }
 const layout=slots,badges=[]
 for(const key of new Set(points.map(a=>a.b.key))){
 const [fraction,edge,preferred]=solo?[.5,1,track]:layout[key]
 const pool=points.filter(a=>a.b.key===key)
 const target=pool.find(a=>a.b===current)||pool.find(a=>a.b.i===preferred)||pool[0]
 const {x,y,r,b}=target,focused=b===current
 const name=types[key][0]+(solo?'  '+types[key][1]:'')
 const w=Math.ceil(c.measureText(name).width/2+fs*.47),h=Math.ceil(fs*.70)
 const X=round(clamp(W*fraction,w+4,W-w-4)),pad=round(fs*.31)+h,Y=edge?H-pad:pad
 badges.push({X,Y,w,h,focused,name})
 if(solo)continue
 const endX=clamp(x,X-w*.78,X+w*.78),endY=Y+(edge?-h:h)
 const dx=x-endX,dy=y-endY,len=Math.hypot(dx,dy)
 if(len<1)continue
 const t=max(.17,1-r*(key==='Na'||key==='Cl'?.93:.35)/len)
 c.beginPath();c.moveTo(endX,endY);c.lineTo(endX+dx*t,endY+dy*t)
 c.strokeStyle=focused?'#ffdb87':'#d3f7ffb8';c.lineWidth=max(1,fs*.066);c.stroke()
 }
 // Solid backing keeps changing highlights and moving lines out of the glyphs.
 for(const {X,Y,w,h,focused,name} of badges){
 c.fillStyle=focused?'#283039':'#061c2e';c.beginPath();c.roundRect(X-w,Y-h,w*2,h*2,fs*.34);c.fill()
 c.fillStyle=focused?'#ffdf8e':'#f4fbff';c.fillText(name,X,Y+.5)
 }
}

function draw(){
 let pop=panel.classList.contains('pop'),r=viewBox(id('atomView')),d=min(2.25,max(1.5,devicePixelRatio))
 if(!r.width||!r.height)return
 W=round(r.width);H=round(r.height)
 if(canvas.width!==round(W*d)||canvas.height!==round(H*d)){gl.setSize(round(W*d),round(H*d),false);overlay.width=canvas.width;overlay.height=canvas.height}
 ctx.setTransform(overlay.width/W,0,0,overlay.height/H,0,0)
 process(p)
 if(isBoard&&k===5&&v&&loss[v]===2&&track===0)track=1
 let current=parts.find(a=>a.i===track);focusId=current?.i??-1
 active=solo?(current?[current]:[]):parts
 for(let a of active){
 let b=a.obj;b.visible=true;b.position.copy(solo?V():a.at);b.rotation.set(...a.rot);b.scale.setScalar(solo?1.88/types[a.key][3]:a.size)
 }
 let layout=10.55
 scale=solo?min(W/6.1,H/5.53):min(W/layout,H/6.25)
 root.rotation.set(pitch+(onGrid&&!solo?.155:0),yaw,0,'YXZ')
 camera.position.z=18
 camera.left=-(camera.right=W/(scale*mag*2));camera.bottom=-(camera.top=H/(scale*mag*2));camera.updateProjectionMatrix()
 gl.render(world,camera);labels(current)
 canvas.dataset.time=String(p);canvas.dataset.focus=current?.key||''
 const pending=isBoard?(parts.length?'所选物料已舍弃，可换一粒追踪。':'该支路已无物料，请返回首次过滤'):'所选分子尚未加入，继续播放可跟踪。'
 show('pick',!!parts.length);id('molOne').disabled=!current
 if(!current&&solo&&parts.length){ctx.fillStyle='#e1f3ff';ctx.textAlign='center';ctx.font='bold '+clamp(H*.072,14,26)+'px Microsoft YaHei';ctx.fillText(pending,W/2,H/2)}
 lit('molOne',solo);lit('molAll',!solo);txt('molAll',topic)
 txt('key',!current?pending:solo?types[current.key][2]:msg)
 txt('pick',current?types[current.key][0]+(drops?' '+(current.i+1):'')+'　⇄':'换一粒');id('pick').title=current?'追踪'+types[current.key][1]+'，点击换一粒':'更换追踪对象'
 let title=pop?'还原微观':'放大微观'
 if(id('large').title!==title){id('large').title=title;id('large').setAttribute('aria-label',title);$('#large path').setAttribute('d',pop?'M3 9h6V3m6 0v6h6m0 6h-6v6M9 21v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6')}
 if(run)hide()
}
function hitAtom(e){
 let r=viewBox(canvas)
 picker.setFromCamera({x:2*(e.clientX-r.x)/r.width-1,y:1-2*(e.clientY-r.y)/r.height},camera)
 let h=picker.intersectObjects(active.map(a=>a.obj),true)[0]
 return h&&active.find(a=>a.i===h.object.userData.index)
}
let start=null,touches=new Map(),pair=null
const gap=()=>{let [a,b]=[...touches.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
function hide(){if(hover!==-1){hover=-1;dirty=true}show('atomTip',false);canvas.style.cursor='grab'}
canvas.onpointerdown=e=>{
 hide();canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])
 start={x:e.clientX,y:e.clientY,yaw,pitch};if(touches.size>=2){pair=[max(1,gap()),mag];start=null}
}
canvas.onpointermove=e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY])
 if(touches.size===2&&pair){mag=clamp(pair[1]*gap()/pair[0],.58,2.5);dirty=true;return}
 if(start){
 let dx=e.clientX-start.x,dy=e.clientY-start.y
 if(Math.hypot(dx,dy)<4&&!start.moved)return
 start.moved=true;canvas.style.cursor='grabbing';yaw=start.yaw+dx*4.4/W;pitch=clamp(start.pitch+dy*3.5/H,-1.53,1.53);dirty=true;return}
 if(run||e.pointerType==='touch')return
 let a=hitAtom(e);if(!a){hide();return}
 if(hover!==a.i){hover=a.i;dirty=true}
 canvas.style.cursor='pointer'
 let tip=id('atomTip'),r=viewBox(canvas),x=e.clientX-r.left,y=e.clientY-r.top
 txt('atomTip',types[a.key][1]+' · '+types[a.key][0]);tip.hidden=false
 tip.style.left=clamp(x+(x<W/2?17:-tip.offsetWidth-17),3,W-tip.offsetWidth-3)+'px';tip.style.top=clamp(y-32,3,H-tip.offsetHeight-3)+'px'
}
canvas.onpointerup=e=>{if(start&&!start.moved){let h=hitAtom(e);if(h){track=h.i;dirty=true}}touches.delete(e.pointerId);start=pair=null;hide()}
canvas.onpointerleave=hide
canvas.onpointercancel=()=>{start=pair=null;touches.clear();hide()}
canvas.onwheel=e=>{e.preventDefault();hide();mag=clamp(mag*Math.exp(-e.deltaY*.001),.58,2.5);dirty=true}
canvas.ondblclick=resetPose
canvas.addEventListener('webglcontextrestored',()=>dirty=true)
new ResizeObserver(()=>dirty=true).observe(id('atomView'))
on('microClose',()=>mode(false));on('molHome',resetPose)
on('molAll',()=>{solo=false;resetPose()});on('molOne',()=>{solo=true;resetPose()})
return {draw,reset,state,next}
})()
const microDraw=scope3D.draw,resetMicro=scope3D.reset,microStatus=scope3D.state,nextMicro=scope3D.next

