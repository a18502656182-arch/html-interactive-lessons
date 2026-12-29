function model(){desk(k===0||k===4?1:0);if(k===0)sugar();else [stir,mix,sample,roles][k-1]()}
function saucer(o,x,y,z,r){
 let a=group(o,x,y,z)
 lathe(a,milk,0,0,0,[[0,.018],[r*.61,.018],[r*.64,0],[r*.71,0],[r*.79,.044],[r,.16],[r,.202],[r*.976,.214],[r*.71,.094],[0,.094]])
 hoop(a,brass,0,.208,0,r*.987,.018);hoop(a,green,0,.113,0,r*.751,.016);contact(a,0,.01,0,r*3.22,r*3.22);return a
}
function sucre(o,x,y,z,size){
 let g=group(o,x,y,z);g.scale.setScalar(size)
 box(g,snow,0,0,0,.96,.96,.96,.057)
 let b=seedMesh(g,2200,powder,new T.DodecahedronGeometry(1),i=>{let pt=[rand()-.5,rand()-.5,rand()-.5],r=.017+rand()*.032;pt[i%3]=(.468+rand()*.03)*(rand()>.5?1:-1);return [...pt,r,r*.91,r,rand()*5,rand()*4,rand()*4]}).b;b.receiveShadow=true
 return g
}
function spoon(o,x,y,z,len=2,tone=brass){
 let g=group(o,x,y,z)
 let b=lathe(g,tone,0,0,0,range(18,i=>[.353*sin(i*pi/34),.126*(1-cos(i*pi/34))]));b.scale.z=1.48;tone.side=T.DoubleSide
 tube(g,tone,[[0,.105,.438],[0,.17,.654],[0,.24,1.023],[0,.34,len]],.069)
 ball(g,tone,0,.334,len,.145,.055,.411);return g
}
function sugar(){
 let o=sceneRoot;wide=9.53;span=5.64;aim=[0,2.18,0];alt=.305;az=-.21
 let cloth=linen(o,-1.4,.32,7.05,5.4,0x205950,-.27)
 let plate0=saucer(o,.12,.195,0,2.55)
 let a=vial(o,0,.289,0,1.57,3.23,'cup'),water=fluid(a,1.52,2.315,0x9dd8e0,.245)
 let plate1=saucer(o,-3.71,.193,.61,1.06);for(let i=0;i<4;i++){let q=sucre(plate1,...[[-.39,.438,.235],[.343,.438,.316],[.06,.438,-.388],[-.002,1.113,.063]][i],.658);q.rotation.y=.2*i}
 let ts=spoon(o,3.18,.012,.83,2.85);ts.rotation.y=.227;ts.rotation.x=.11
 let jar=bottle(o,4.27,.002,-2.191,.732,2.51,'蜂 蜜','H O N E Y',0x99420a,brass)
 let cube0=sucre(a,0,0,0,1),flakes=seedMesh(a,370,snow,new T.DodecahedronGeometry(1)),bubs=seedMesh(a,82,glassMat(.495),ballG)
 bubs.b.renderOrder=8
 let specs=range(370,i=>[rand()*TAU,rand(),rand(),rand()])
 let rings=range(4,i=>hoop(a,glassMat(.47),0,2.455,0,1,.014));rings.forEach(n=>n.renderOrder=8)
 let mark=group(a)
 let fn=()=>{if(p>.9)p=0;toggle()}
 hotspot(plate1,'备用方糖','点选，从入水开始回放。',()=>{seek(0);toggle()})
 hotspot(cube0,'压制糖块','可拖动观察晶粒松散。',fn,true)
 hotspot(a,'玻璃水杯','点杯身播放，上下拖动回看。',fn,true)
 hotspot(ts,'茶匙','比较整块和压碎后的糖。',()=>setOption(1-v))
 pin(mark,'蔗糖晶粒',0,0,0,-194,-54,fn,true);pin(a,'杯中液体',-1,1.7,1,-126,22,fn)
 act(t=>{
 let sink=ease(t,0,.33),dis=ease(t,.24,.82),y=lerp(3.97,.705,sink)
 cube0.position.set(-.07,y,0);cube0.rotation.set(t*.35,.3+1.52*t,.22-.28*sink);cube0.scale.setScalar(max(.0001,(v?.001:1.06)*(1-dis)));cube0.visible=!v&&t<.81
 mark.position.y=y;mark.visible=t<.8
 flakes.update(i=>{let [b,u,h,m]=specs[i],a=ease(t,v?0:.15+.235*u,.54+.23*u),r=(v?.058:.045)*(1-ease(t,.395+.37*m,v?.83:.986))*(v?1.52:1)
 let d=lerp(sqrt(h)*.587,sqrt(h)*1.18,a),Y=lerp(y+(m-.5)*.94,.161+.246*(1-h)*u,a)
 return [d*sin(b+t*2),max(.157,Y),d*cos(b+t*2),r,r*1.04,r,b,u,7*t]})
 bubs.update(i=>{let [b,u,h,m]=specs[i],tt=(t-.14-u*.38)/.24,r=tt>0&&tt<1?.061*(.42+h)*sin(pi*tt)*(v?.6:1):0,d=.35+.47*m+.14*sin(20*t+i)
 return [sin(b)*d,lerp(min(2.35,y+.1),2.43,clamp(tt)),cos(b)*d,r,r,r]})
 rings.forEach((q,i)=>{let n=(t-.1-i*.034)/.262;q.visible=n>0&&n<1;q.scale.setScalar(.29+clamp(n)*1.191)})
 })
 extra={down:true,near:()=>[0,p<.25?2.9:1.04,0,.516,-.22,.25],rows:t=>[['投入物',v?'碎糖':'整块方糖'],['水中溶质','蔗糖　C₁₂H₂₂O₁₁'],['晶粒',t<.13?'尚未入水':t<.8?'逐渐变小':'肉眼已不可见']],micro:t=>['sugar','金色团簇代表完整蔗糖分子　·　蓝色代表水',ease(t,.14,v?.76:.99)],more:'方糖由许多蔗糖晶粒压制而成。微观窗中一组相连的球代表一个蔗糖分子，溶解前后连接关系不变。相同水温、水量、糖量及搅拌条件下，压碎能增大接触面积。',quiz:['当水中看不见糖时，蔗糖在哪里？','分散在水中','变成了水','溶解改变了分布，蔗糖分子本身仍在。']}
}

function stir(){
 let o=sceneRoot;aim=[-.15,2.376,0];span=5.8;wide=8.7;az=.19;alt=.246
 plate(o,0,0,7.94,3.97);let a=vial(o,0,.284,0,1.293,3.36,'beaker','20')
 fluid(a,1.241,2.31);let rod=stirred(a,.4,.283,0,4.63);let pile=phaseGrains(a,290,1.03,3.74)
 let dish=saucer(o,-2.758,.285,.26,.93);bed(dish,.623,.11,186,snow,.083)
 let sp=spoon(a,0,3.77,0,2.2,chrome);sp.rotation.y=-pi/2
 let b=bottle(o,2.67,.29,-.45,.817,2.7,v?'氯化钠':'蔗糖',v?'NaCl':'C₁₂H₂₂O₁₁',0xeee7d3,green)
 let swap=()=>setOption(1-v)
 hotspot(b,'固体试剂','点按更换固体，水量保持不变。',swap)
 hotspot(rod,'玻璃棒','拖动搅拌过程，观察晶体。',start,true);hotspot(a,'烧杯','点按播放溶解。',start,true)
 hotspot(dish,'样品皿','点按换样。',swap);hotspot(sp,'药匙','点按加样。',()=>seek(.29))
 pin(dish,opt(),0,.21,0,-25,-91,swap);pin(a,'20 mL 水',-.81,2.32,.45,-110,-38,start)
 pin(rod,'玻璃棒',0,3.95,0,91,-30,start,true)
 act(t=>{let f=ease(t,.28,.85);rod.position.set(.42+.346*sin(f*TAU*3),.315+.17*sin(f*TAU*2),.472*cos(f*TAU*3));rod.rotation.z=-.199
 sp.position.x=-2.75*ease(t,.23,.51);sp.position.y=3.754+.72*ease(t,.18,.41);sp.rotation.z=1.45*sin(pi*ease(t,0,.32));sp.rotation.y=-1.57+1.73*ease(t,.16,.5);sp.visible=t<.39;pile(t)})
 extra={near:()=>[0,.88,.34,.5,-.32,.148],rows:t=>[['水量','20 mL'],['固体','一药匙'+opt()],['分散粒子',v?'Na⁺ 和 Cl⁻':'蔗糖分子']],micro:t=>[...(v?descSalt:descSugar),ease(t,.23,.99)],more:'实验 9-1 原图用蔗糖。换氯化钠作类比，比较两种无色透明溶液里的粒子。静置观察要控制温度和水分蒸发。',quiz:['氯化钠溶于水后，怎样表示溶质？','Na⁺ 与 Cl⁻','完整的氯化钠分子','水中分散着钠离子和氯离子。']}
}
function mix(){
 let o=sceneRoot;wide=8.82;span=6.86;aim=[0,3.02,0];az=-.095;alt=.156
 for(let i=0;i<3;i++){
 let x=(i-1)*2.6,b=pedestal(o,x,0,1.115,['①  显色','②  加乙醇','③  静置后'][i],i===1)
 let a=vial(b,0,.32,0,.67,4.694,'tube'),red=fluid(a,.624,1.997,0xbd001c,.95,.05,true),top=fluid(a,.624,1.432,0xe3f3fa,.211,2.023)
 for(let q of [red,top]){q.m.metalness=.06;q.m.envMapIntensity=.51}
 let pp=i===1?pipette(a,.51,4.66,0):null,stream=i===1?cy(a,glassMat(.64),.51,3.67,0,.032,2.22):null
 let seat=cy(b,navy,0,.398,0,.543,.232);hoop(b,brass,0,.509,0,.535,.028)
 let f=()=>seek([0,.35,1][i])
 hotspot(a,'第 '+(i+1)+' 个时刻',i===1?'拖动回放界面变化。':'点按定位到这一刻。',i===1?start:f,true);hotspot(b,'同一支试管','点击底座定位该时刻。',f)
 if(pp){hotspot(pp,'滴管','沿壁缓加，管尖不接触内壁。',start,true);let mk=group(a);act(t=>mk.visible=t>.03&&t<.66);pin(mk,'暂时界面',0,2.012,.598,109,-45,()=>seek(.38),true)}
 if(i!==1)pin(a,i===0?'显色水':'振荡后',0,i?3.156:1.68,.636,i?91:-93,-64,f)
 act(t=>{
 let u=i===0?0:i===1?t:1,f=ease(u,0,.32),r=ease(u,.39,.734)
 top.a.visible=f>.006&&r<.998;top.a.scale.y=max(.001,f*(1-r));top.a.position.y=2.022+1.431*r
 top.m.color.copy(col(0xdef7ff)).lerp(col(0xde2138),r);top.m.opacity=.21+.57*r
 red.a.scale.y=1+.715*r;red.m.color.copy(col(0xbb0018)).lerp(col(0xef243a),r);red.m.opacity=.949-.12*r
 if(pp){pp.visible=u<.324;pp.position.y=4.56;pp.position.x=.462;pp.rotation.z=-.131;stream.visible=u<.307&&u>.004;stream.position.x=.581;stream.scale.y=1.155-f*.65;stream.position.y=4.56-1.11*stream.scale.y
 let tilt=-.203*(1-ease(u,.262,.351))
 a.position.x=.054*sin(TAU*6*r)*sin(pi*r);a.rotation.z=tilt+.066*sin(TAU*6*r)*sin(pi*r);let slope=-Math.tan(tilt);for(let layer of [red,top]){let g=layer.liquid.geometry,b=g.attributes.position;if(!g.userData.raw)g.userData.raw=b.array.slice();for(let m=0;m<b.count;m++){let yy=g.userData.raw[m*3+1],px=b.getX(m);b.setY(m,yy+px*slope*(layer===red?ease(yy,.64,1.96):1/max(layer.a.scale.y,.01)))}b.needsUpdate=true;layer.rim.rotation.z=layer.top.rotation.z=Math.atan(slope/max(.01,layer.a.scale.y));layer.rim.scale.x=layer.top.scale.x=1/max(.15,cos(layer.rim.rotation.z))}}
 })}
 extra={near:()=>[0,2.72,0,.49,.06,.09],rows:t=>[['水与乙醇','各 2 mL'],['红墨水','两滴 · 显色'],[v?'溶剂':'中管',v?'水':t<.018?'显色水':t<.46?'可见界面':t<.72?'振荡中':'均一']],micro:t=>['ethanol','紫色代表乙醇　·　蓝色代表水，省略色素',ease(t,.36,.83)],note:t=>v?'本例有水参与互溶，通常把水作为溶剂，乙醇作为溶质。':t<.32?'中管缓加乙醇。左右两支保存同一次实验的前后状态。':t<.7?'观察红色区域的上边界。振荡加快了混合。':'静置几分钟后不再分层。',more:'三支管表示同一实验的时序快照。沿倾斜试管内壁缓慢加入乙醇，滴管不碰管壁。加液段为简化示意，回正后观察界面。混合后体积不作精确加和。',quiz:['刚加乙醇时有界面，能说明不互溶吗？','不能','能','要看振荡并静置后的结果。']}
}
function sample(){
 let o=sceneRoot;aim=[0,2.874,0];span=6.48;wide=9;az=.08;alt=.21
 let jar=vial(o,-1.87,0,0,1.526,4.265,'plain'),f=fluid(jar,1.49,3.64,v?0xb5692f:0xa2dae9,v?.65:.24)
 let dust=seedMesh(jar,240,soil,new T.DodecahedronGeometry(1)),list=range(240,i=>[rand()*6.28,sqrt(rand())*1.31,rand()])
 dust.b.visible=!!v
 act(t=>{f.m.opacity=v?.68-.375*ease(t,0,.61):.24;dust.update(i=>{let [a,d,b]=list[i];return [d*sin(a),.18+3.43*b*(1-.953*ease(t,0,.68)),d*cos(a),.055]})})
 let bases=range(3,i=>{let x=.83+i*1.32,a=pedestal(o,x,0,.653,['上层','中层','下层'][i])
 let tube0=vial(a,0,.32,0,.49,2.336,'tube'),fl=fluid(tube0,.46,1.47,v?[0xdedac0,0xc69c6d,0x8b5224][i]:0xb1e0f3,v?[.36,.51,.94][i]:.44,.056,true)
 let pp=pipette(o,-2.49+i*.62,3.14-i*1.074,0,1.074*i),blood=cy(pp,glassMat(.663,v?0xab6734:0x79d0ec),0,.85,0,.072,.95)
 let sel=()=>{choice=i;seek(1)};cy(a,navy,0,.394,0,.39,.168);hoop(a,brass,0,.486,0,.385,.018)
 hotspot(pp,'取样管','上下拖动，复看取样。',sel,true);hotspot(tube0,'等量样品','点按比较该层。',sel)
 pin(jar,['上','中','下'][i]+'层',-.71,3.15-i*1.07,1.13,-85,0,sel)
 act(t=>{let up=ease(t,.3,.46),shift=ease(t,.46,.678),out=ease(t,.68,.91)
 pp.scale.y=1-(1-2.25/(2.25+i*1.074))*up;pp.position.set(lerp(-2.49+i*.62,x,shift),lerp(lerp(3.146-i*1.08,4.45,up),2.81,shift),0)
 blood.visible=t>.17&&t<.94;blood.scale.y=max(.015,ease(t,.17,.32)-out);fl.a.visible=out>.01;fl.a.scale.y=max(.01,out)
 });return [x,tube0]})
 let choose=controls(['上层','中层','下层'],i=>{choice=i;seek(1)});act(()=>choose(choice))
 hotspot(jar,'取样容器','拖动复看取样与转移。',start,true)
 extra={near:()=>[bases[choice][0],1.64,0,.473,0,.15],rows:t=>['上层','中层','下层'].map((a,i)=>[a+' · 等体积',t<.9?'待比较':(v?[1,4,13][i]:6)+' 份']),micro:t=>v?['mud','棕色为泥沙颗粒　·　观察沉降',1-ease(t,.05,.7)]:[...descSugar,1],note:t=>t<.9?'先静置，再取上、中、下三处等体积样品。':'相对含量用份数示意。'+(v?'本例下层泥沙较多。':'三份样品组成相同。'),more:'取样、静置和转移均为压缩时间的过程示意。模拟含量只用于比较同组各层，不代表分子个数。',quiz:['糖水充分溶解、温度不变且水不蒸发，静置后哪处更甜？','各处一样','下层更甜','溶液是均一、稳定的混合物。']}
}
function roles(){
 let o=sceneRoot;wide=8.69;span=5.82;aim=[0,2.24,0];az=-.11;alt=.224
 let item=[['碘','乙醇','I₂','C₂H₅OH'],['乙醇','水','C₂H₅OH','H₂O'],['二氧化碳','水','CO₂','H₂O'],['少量乙醇','较多丙酮','C₂H₅OH','C₃H₆O']][v]
 let a=vial(o,0,0,0,1.268,3.71,'plain'),fl=fluid(a,1.216,2.45)
 let bt=[bottle(o,-2.754,0,-.26,.869,3.92,item[0],item[2],v===2?0x2d795e:0x863305),bottle(o,2.82,0,-.2,.95,4.196,item[1],item[3],0xbcd1d3,green)]
 let arr=range(62,i=>[rand()*6.28,rand(),rand()])
 let src=group(a,0,4.224,0);if(v===0){let spoon0=spoon(src,0,0,0,2.19,chrome);spoon0.rotation.y=-pi/2;act(t=>{spoon0.rotation.z=1.51*ease(t,0,.26);src.visible=t<.6;src.position.y=4.224+ease(t,.4,.6)})}else if(v===2){tube(src,chrome,[[-2.75,-.32,0],[-2.39,.26,0],[-.74,.16,0],[-.73,-3.919,0]],.071);hoop(src,brass,-.73,-3.86,0,.083,.021)}else{let dr=pipette(src,0,0,0);dr.rotation.z=.585;dr.scale.setScalar(.56)};let bits=seedMesh(a,62,v===0?black:glassMat(.64),v?ballG:new T.DodecahedronGeometry(1));bits.b.renderOrder=8
 bt.forEach((b,i)=>{let fn=()=>{choice=i;seek(1)};hotspot(b,item[i],'点按查看它在溶液中的角色。',fn);pin(b,item[i],0,2.68,.65,i?87:-87,-55,fn)})
 hotspot(a,'混合液','拖动观察形成过程。',start,true)
 act(t=>{let f=ease(t,.05,.81);fl.m.color.copy(col(0xb0e4ee)).lerp(col(v?0xc8edf0:0xae3908),f);fl.m.opacity=.34+(v?0:.57)*f;fl.a.scale.y=v%2?.71+.29*f:1
 bits.update(i=>{let [b,u,h]=arr[i],flow=clamp(t*1.5-u*.45),r=(.034+.058*h)*sin(flow*pi)
 let d1=ease(flow,.31,.77);return [v===2?lerp(-.73,sin(b)*u,flow):sin(b)*u*d1,v===2?.28+flow*2.28:4.17-(v===0?3.92:2.24)*ease(flow,0,.784),cos(b)*u*d1,r,r,r]})})
 extra={near:()=>[choice?2.82:-2.754,1.76,.25,.51,.014,.139],micro:t=>[v===0?'iodine':v===2?'gas':'ethanol',['紫色双球代表碘分子　·　蓝色代表乙醇','紫色为乙醇　·　蓝色为水','三球代表 CO₂　·　只示意溶解部分','紫色为乙醇　·　蓝色代表丙酮'][v],ease(t,.08,.88)],rows:t=>[['体系',opt()],['溶质',t<.72?'待判断':item[0]],['溶剂',t<.72?'待判断':item[1]]],note:t=>['碘是固体，可以溶在乙醇里。','本例即使乙醇较多，按教材约定仍以水为溶剂。','压入的 CO₂ 可以溶在水中。这里只看汽水的一种溶质。','两液互溶且没有水，一般量多者作溶剂。'][v],more:'碘的乙醇溶液为简化例子，不代表所有商品碘酒配方。汽水还可含糖等其他溶质。纯水虽然均一稳定，却不属于混合物。',quiz:['纯水均一、稳定，属于溶液吗？','不属于','属于','纯水是纯净物。']}
}

