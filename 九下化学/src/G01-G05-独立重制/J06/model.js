function model(){[bike,nail,patina,reuse][k]()}
function bike(){
 let o=setScene(1,10.43,5.85,2.34,-.22,.139),a=group(o),m=v===2?steel:teal
 let road=mat(0x525d63,.22,.48,{bumpMap:rough,bumpScale:.07})
 box(o,road,0,-.019,0,45,.059,19);for(let i=-6;i<=6;i++){
 box(o,steel,i*1.48,.088,-1.97,1.452,.168,.51,.022)
 box(o,ivory,i*2.48,.015,1.59,1.6,.008,.054)
 }
 for(let i of [-1,1]){let rack=group(o,i*3.39,0,-1.43)
 tube(rack,iron,[[-.71,.061,0],[-.67,1.74,0],[0,2.05,0],[.66,1.76,0],[.71,.06,0]],.071)
 for(let d of [-1,1]){cy(rack,steel,d*.71,.054,0,.19,.09);for(let x of [-.11,.11])screw(rack,d*.71+x,.101,0,.033)}
 }
 for(let x of [-2.75,2.75]){
 let wheel=group(a,x,1.53,0)
 ring(wheel,rubber,0,0,0,1.403,.128);for(let r of [1.29,1.35])ring(wheel,chrome,0,0,.074,r,.031)
 for(let i=0;i<32;i++){let u=i*pi/16;rod(wheel,steel,[0,0,.13*(i%2?1:-1)],[1.28*sin(u),1.28*cos(u),0],.012)}
 cy(wheel,iron,0,0,0,.21,.52,'z');disk(wheel,0,0,.23,.214)
 select(wheel,'轮圈','拖动回看淋雨前后。',start);act(t=>wheel.rotation.z=-5*t);contact(a,x,.014,0,2.21,.57)}
 let rear=[-2.75,1.54,0],seat=[-1,3.41,0],hub=[-.45,1.21,0],fork=[1.67,3.38,0],top=[1.89,2.97,0]
 for(let [x,y] of [[rear,seat],[seat,hub],[seat,fork],[hub,top],[fork,top],[hub,rear]])rod(a,m,x,y,.099)
 for(let s of [-1,1]){rod(a,chrome,[1.89,2.96,s*.17],[2.75,1.54,s*.17],.07);rod(a,steel,[-2.75,1.53,s*.135],[-.45,1.21,s*.135],.039)}
 cy(a,chrome,-1,3.72,0,.077,.69);ball(a,rubber,-1.06,4.03,0,.66,.133,.31)
 pipe(a,chrome,[[1.68,3.38,0],[1.51,4.03,0],[1.93,4.13,0]],.085);cy(a,steel,1.93,4.13,0,.062,2,'z')
 for(let d of [-1,1])cy(a,black,1.93,4.13,d*.91,.117,.51,'z')
 disk(a,-.45,1.21,.21,.475);ring(a,iron,-.45,1.21,.261,.397,.039)
 for(let d of [-1,1]){rod(a,graphite,[-2.75,1.53+d*.19,.23],[-.45,1.21+d*.46,.23],.039);rod(a,iron,hub,[-.45+d*.43,1.21-d*.52,d*.31],.07);box(a,black,-.45+d*.43,1.21-d*.52,d*.31,.43,.089,.28,.023)}
 let crack=box(a,iron,.33,3.4,.097,.39,.069,.024,.01);crack.visible=v===0
 let spots=seedMesh(a,144,rust,new T.DodecahedronGeometry(1)),rain=seedMesh(a,245,glassMat(.46),ballG)
 act(t=>{spots.update(i=>{let r=v===1?0:ease(t,.16+(i%9)*.061,.96)*(.04+.055*sin(i)**2)
 return [.33+sin(i*2.34)*(v?.99:.47),3.4+.076*sin(i),.088,r,r*.64,r]})
 rain.update(i=>[sin(i*16)*4.72,5.73*(1-(i*.62+t*4.7)%1),1.46*cos(i),.011,.094,.011])})
 select(a,'车架','对照完整漆面和破损处。');tag(crack,'破损处',0);tag(a,'换涂层',3.39,-.74,0,-59,-46,()=>setOption((v+1)%3));focus('看漆面',[.29,3.4,0],.29,-.33,.31);extra.rows=t=>[['暴露',opt()],['上管',v===1||t<.29?'未见锈斑':'锈斑扩展']]
}
function nail(){
 let o=setScene(0,9.71,5.77,2.23,-.18,.193)
 plate(o,0,0,9.18,2.79,oak);for(let z of [-.79,.79])box(o,oak,0,3.36,z,8.78,.145,.154,.042)
 for(let x of [-4.19,4.19])box(o,oak,x,1.91,0,.29,3.38,1.68,.062)
 for(let i=0;i<3;i++){
 let a=vial(o,(i-1)*2.69,.31,0,.786,4.24,'tube'),wet=i!==2||v===2,air=i!==1||v===1
 if(wet)fluid(a,.744,1.92,0xb5ddec,.29,.06,true)
 if(!air)fluid(a,.734,.32,0xf6be35,.61,1.98)
 if(i===2){cy(a,oak,0,4.22,0,.728,.46,'y',.804);if(!wet)bed(a,.45,.24,60,snow,.105)}
 let b=group(a,-.04,.53,0);b.rotation.z=-.167;cy(b,steel,0,1.4,0,.125,2.36);cy(b,iron,0,.135,0,.01,.27,'y',.127);cy(b,steel,0,2.64,0,.274,.134);hoop(b,chrome,0,2.68,0,.265,.022)
 let r=seedMesh(b,139,rust,new T.DodecahedronGeometry(1))
 act(t=>r.update(j=>{let d=sin(j*7.55),s=wet&&air?.078*ease(t,.076+.49*abs(d),.62+.35*abs(d)):0;return [.127*sin(j),1.42+d*.91,.127*cos(j),s,s*1.73,s]}))
 panel(o,(i-1)*2.69,.47,1.26,[ '水 + 空气',air?'已撤油封':'脱氧水 + 油',wet?'潮湿空气':'干燥空气'][i],navy,2.41)
 select(a,'试管 '+(i+1),'点按改变本组条件。',()=>setOption(i));if(!i)runPart(b,'水线',1.47)}
 focus('看水线',[-2.47,2.24,0],.36,.08,.09)
 extra.rows=t=>[['明显锈斑',t<.29?'暂未观察到':['①','① ②','① ③'][v]],['对照因素','水分与氧气']]
}
function patina(){
 let o=setScene(0,9.24,5.6,1.94,-.16,.28)
 for(let i=0;i<2;i++){let x=(i-.5)*4.33;pedestal(o,x,0,1.975,i?opt():'水 + 氧气 + CO₂',!i)
 let a=vial(o,x,.31,0,1.568,3.63,'plain');if(!i||v!==1)fluid(a,1.5,1.39)
 cy(a,teal,0,3.64,0,1.61,.22);hoop(a,brass,0,3.52,0,1.58,.04)
 for(let d of [-1,1]){cy(a,chrome,d*.76,3.82,0,.076,.42);grip(a,d*.76,4.03,0,.21,.21,d>0?red:navy)}
 box(a,cu,0,1.66,0,1.84,2.94,.108,.04)
 let dots=seedMesh(a,562,mtl(0x14906c),new T.DodecahedronGeometry(1))
 act(t=>dots.update(j=>{let y=sin(j*7.52),s=i&&v?0:(.059+.054*cos(j)**2)*ease(t,.047+abs(y)*.45,.78+abs(y)*.18);return [.88*sin(j*2.41),1.5+y*abs(y)*1.18,.047,s,s,.57*s]}))
 if(i)select(a,'对照舱','切换缺失条件。');else runPart(a,'水线',1.45)}
 focus('看铜绿',[-2.21,1.91,0],.36);extra.rows=t=>[['左舱',t>.27?'水线附近变绿':'铜色'],['右舱',!v&&t>.27?'同样变绿':'未见明显铜绿']]
}
function reuse(){
 let o=setScene(4,11.66,6.39,2.07,-.19,.33);belt(o,0,1,0,10.75,2.09)
 for(let d of [-1,1]){box(o,teal,d*1.48,2.08,-.87,.36,4.16,.51,.064);for(let h of [1.16,3.63])disk(o,d*1.48,h,-.53,.19)}
 box(o,navy,0,4.28,0,3.72,.62,2.39,.082);panel(o,0,4.28,1.23,'废铝压块',navy,2.72)
 let b=group(o);cy(b,chrome,0,.97,0,.416,2.03);box(b,iron,0,0,0,2.51,.281,1.93,.049)
 let load=group(o);for(let i=0;i<4;i++){
 let x=i%2-.5,z=floor(i/2)-.5
 if(v===1&&i===3){let a=group(load,x,0,z);box(a,green,0,.69,0,.77,1.33,.79,.052);panel(a,0,.68,.41,'杂物',navy,.76)}
 else can(load,x,0,z,i%2?orange:blue)
 }
 if(v===2)load.children.forEach(q=>q.scale.setScalar(.926))
 act(t=>{let q=ease(t,.34,.59);b.position.y=3.14-1.73*(q-ease(t,.63,.84));load.position.set(-4*max(0,1-3*t)+4*ease(t,.69,.99),1.037,0);load.scale.y=1-.82*q})
 runPart(load,'压缩',1);select(b,'压头','切换回收来料。');focus('看压块',[0,1.71,0],.51,.32,.49)
 extra.rows=t=>[['进入回收线',v===2?'80 kg':'100 kg'],['铝占比',v===1?'75%':'100%'],['按九成回收',t<.76?'待换算':[90,67.5,72][v]+' kg']]
}
