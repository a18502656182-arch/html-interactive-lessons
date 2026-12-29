function probe17(o,x,y,z,reading,lift,tone=teal){
 let m=group(o,x,y,z),b=group(m)
 box(b,tone,0,2.76,0,1.252,1.916,.64,.166)
 box(b,navy,0,3.655,0,1.184,.228,.582,.111)
 displayAt(b,0,2.957,.346,1.087,.592,reading,'#b8ffdd')
 for(let i=-1;i<2;i++)cy(b,i===0?orange:navy,.271*i,2.322,.339,.092,.117,'z')
 card(b,0,3.417,.339,.782,.219,'pH   METER','#153846','#d1f6f9',.7)
 cy(b,black,0,1.726,0,.307,.28);hoop(b,steel,0,1.658,0,.305,.022)
 cy(b,steel,0,.909,0,.141,1.427);cy(b,navy,0,.219,0,.164,.34)
 ball(b,glassMat(.65,0xffefd6),0,.009,0,.147,.2,.147)
 act(t=>m.position.y=y+lift(t))
 return m
}
function meterTest(){
 let o=setScene(3,9.05,7.49,2.858,-.155,.225)
 let ph=[3,7,11][v],stable=t=>t>=.62
 let cup=vial(o,-1.38,.295,.26,1.639,3.097)
 plate(o,-1.38,.26,3.934,3.878)
 fluid(cup,1.575,2.225)
 panel(cup,0,.361,1.719,current().opts[v],teal,2.392)
 let instrument=probe17(o,-1.324,1.428,.31,t=>stable(t)?ph.toFixed(1):'— —',t=>2.123*(1-ease(t,.08,.421)),paint(0xdf901e))
 runPart(instrument,'酸度计',2.68,0,0,-110,-53);select(cup,'样品','点按切换样液，拖动回看。')
 let base0=group(o,2.347,.071,-.444)
 plate(base0,0,0,2.61,1.62,teal)
 box(base0,ivory,0,2.903,0,1.875,5.308,.283,.108)
 for(let i=1;i<15;i++){
 let y=.28+i*.34
 card(base0,-.301,y,.153,.893,.329,'',ph17[i-1])
 card(base0,.404,y,.153,.474,.311,String(i),'#fffaef','#112a3c',.846)
 }
 card(base0,0,5.337,.158,1.5,.32,'pH  标度','#183744','#fffaf0',.74)
 let pointer=group(base0)
 for(let d of [-1,1]){box(pointer,teal,0,d*.187,.216,1.91,.044,.075);box(pointer,teal,d*.934,0,.216,.054,.436,.075)}
 ball(pointer,orange,-1.028,0,.236,.095)
 act(t=>{pointer.visible=stable(t);pointer.position.y=.28+.34*ph})
 select(base0,'pH 标度','点击切换溶液。')
 focus('探头与液面',[-1.31,2.614,.37],.563,.21,.32)
 let relation=['H⁺ 多于 OH⁻','H⁺ 与 OH⁻ 等量','OH⁻ 多于 H⁺'][v]
 extra.micro=t=>{
 let pairs=v===0?['HI','Cl']:['OH','Na'],particles=[['HI',-2.48,1.47,0,1.1,.75],['OH',1.53,-1.4,0,.82,.7]]
 if(v!==1)for(let i=0;i<4;i++){
 let x=3.63-i*2.17
 particles.push([pairs[0],x-.93,.58+.55*sin(i*3.85),.59*cos(i*5),.909,.78,i],[pairs[1],x-.25,-.53+.927*cos(2.21*i),-.697*sin(1.63*i),.88,.76])
 }
 for(let i=0;i<6;i++)particles.push(['W',-3.6+1.436*i,(i%2?1:-1)*1.84,-.925,.62,.73,i])
 return {title:'水溶液',wet:true,keys:v===1?['HI','OH','W']:['HI','OH',pairs[1],'W'],particles,text:relation+'。仅示相对多少，球数不代表浓度比。'}
 }
 extra.diagram=t=>[ph,stable(t),relation,ease(t,.08,.421)]
 extra.rows=t=>[['测量温度','25 ℃'],['pH',stable(t)?ph.toFixed(1):'待读取'],['判断',stable(t)?nature17(ph):'—']]
}
const foods17=['苹果汁','葡萄汁','牛奶','鸡蛋清'],values17=[2.9,3.6,6.4,9]
function fruit17(parent,index){
 let h=group(parent,0,.36,-.644)
 if(index===0){
 let red1=mat(0xce1c18,.024,.294,{bumpMap:rough,bumpScale:.01}),skin=lathe(h,red1,0,.8,0,[[0,-.695],[.265,-.81],[.459,-.778],[.677,-.642],[.815,-.328],[.932,.062],[.896,.378],[.722,.611],[.427,.688],[.231,.626],[.073,.471],[0,.451]])
 let pts=skin.geometry.attributes.position
 for(let i=0;i<pts.count;i++){let x=pts.getX(i),z=pts.getZ(i),f=1+.029*sin(5*atan2(z,x));pts.setX(i,x*f);pts.setZ(i,z*f)}
 skin.geometry.computeVertexNormals();tube(h,soil,[[0,1.204,0],[-.021,1.535,.05],[.087,1.838,.12]],.06)
 let leaf=ball(h,mtl(0x47752c),.365,1.76,.124,.43,.074,.239);leaf.rotation.z=.37
 let dots=seedMesh(h,460,mtl(0xffb04a),ballG,i=>{let a=rand()*TAU,k=rand(),r=(1+.03*sin(5*a))*lerp(.815,.933,k);return [r*cos(a),.472+.39*k,r*sin(a),.007+rand()*.009]})
 }else if(index===1){
 let stem=mtl(0x648431),skins=[0x3a225d,0x5a2660,0x623570,0x442548].map(c=>mtl(c,.307))
 for(let i=0;i<4;i++){let n=[6,7,5,3][i];for(let j=0;j<n;j++){
 let a=j*TAU/n+i*2.44,r=[.55,.657,.421,.224][i]
 ball(h,skins[(i+j)%4],r*sin(a),.3+i*.392,r*cos(a),.306,.329,.305)}}
 tube(h,stem,[[0,1.26,0],[-.086,1.823,.158],[.494,1.925,0]],.061)
 }else if(index===2){
 let milk=mtl(0xfff5e4,.317)
 lathe(h,milk,0,0,0,[[0,0],[.63,0],[.706,.084],[.706,1.24],[.65,1.37],[.4,1.506],[.4,1.9],[0,1.9]])
 cy(h,teal,0,1.888,0,.445,.167);hoop(h,brass,0,1.798,0,.416,.028)
 curved(h,.713,.747,.827,2.896,(c,w,h)=>{c.fillStyle='#174864';c.fillRect(0,0,w,h);c.fillStyle='#fff8de';c.textAlign='center';c.font='bold 135px Microsoft YaHei';c.fillText('鲜牛奶',w/2,h*.65)})
 }else{
 let shell=mtl(0xe4b27e,.5)
 for(let side of [-1,1]){
 let half=group(h,.45*side,.332,-.19);half.rotation.z=-side*.41
 let geo1=new T.SphereGeometry(.465,32,18,0,TAU,pi*.467,pi*.533),pos=geo1.attributes.position
 for(let i=0;i<pos.count;i++)if(pos.getY(i)>.014)pos.setY(i,.047+rand()*.138)
 shell.side=T.DoubleSide;let f=mesh(half,geo1,shell);f.scale.y=1.23
 if(side===1)ball(half,mtl(0xf19e19,.222),0,-.032,0,.37,.314,.37)}
 }
 contact(h,0,0,0,2.36,2.38);return h
}
function foodTest(){
 let o=setScene(1,10.24,7.65,1.897,-.409,.443),a=group(o),idx=t=>ease(t,0,.287)
 cy(o,navy,0,.172,0,4.238,.304);hoop(o,brass,0,.284,0,4.227,.046);cy(a,oak,0,.405,0,4.11,.181)
 contact(o,0,0,0,12,11)
 for(let i=0;i<4;i++){
 let station=group(a);station.rotation.y=i*pi/2
 let lot=group(station,0,.476,2.55);let podium=pedestal(lot,0,-.671,1.068,foods17[i],v===i)
 let fruit=fruit17(lot,i),b=vial(lot,0,.01,.983,.515,1.566,'plain'),f=fluid(b,.473,.946,[0xf3b145,0x712956,0xfff9e8,0xffdc71][i],i===2?.98:.724)
 f.m.metalness=0
 let id0=group(lot);panel(id0,0,.39,1.529,foods17[i],v===i?teal:navy,1.529)
 select(lot,'食品样品','点击选取'+foods17[i]+'，拖动回看转台定位。',()=>{if(v===i)start();else {setOption(i);seek(0);toggle()}})
 }
 act(t=>a.rotation.y=-v*pi/2+(1-idx(t))*1.13)
 let value=values17[v],readable=t=>t>.619
 let head=probe17(o,0,1.231,3.504,t=>readable(t)?value.toFixed(1):'— —',t=>1.532*(1-ease(t,.313,.587)),teal)
 runPart(head,'酸度计',2.67,0,0,94,-47)
 focus('样杯与读数',[0,2.636,3.24],.584,-.42,.167)
 extra.diagram=t=>[value,v,readable(t),idx(t)]
 extra.rows=t=>[['样品',foods17[v]],['教材 pH',readable(t)?value.toFixed(1):'—'],['酸碱性',readable(t)?nature17(value):'待测']]
}
const rain17=[4.95,4.94,4.94,4.88,4.86,4.85,4.85],time17=i=>'17:'+String(5+5*i).padStart(2,'0')
function rainTest(){
 let o=setScene(4,13.15,8.76,3.091,-.245,.281),i0=t=>min(6,floor(t*6+.5)),ph=t=>v?5.6:rain17[i0(t)]
 let backdrop=inkTex(1024,768,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#193646');g.addColorStop(.51,'#7ca4b4');g.addColorStop(.816,'#c5dbd3');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<89;i++){c.fillStyle='#1733440c';c.beginPath();c.ellipse(rand()*w,rand()*476,63+rand()*161,15+rand()*57,rand()*.18,0,TAU);c.fill()}
 })
 scene.background=extra.sky=backdrop;o.children[0].visible=false; o.children[1].visible=false
 let earth=mtl(0x496b4d),base0=mtl(0x345864),roof=mtl(0xcd603c)
 box(o,base0,0,.133,0,12,.439,6.5,.156);box(o,earth,0,.409,0,11.96,.23,6.444,.11)
 for(let j=0;j<3;j++){
 let x=-4.68+j*1.68,y=1.453+.321*j,z=-1.825
 box(o,mtl(0xafc6d1),x,y*.5+.53,z,1.627,y,1.596)
 box(o,roof,x,y+.57,z,1.773,.193,1.757,.044)
 for(let l=0;l<3;l++)for(let n=0;n<3;n++)box(o,(l+n+j)%4?navy:yellow,x+(l-1)*.447,.821+.415*n,z+.816,.32,.249,.064)
 let chimney=group(o,x+.18,0,z-.239)
 cy(chimney,ivory,0,y+1.67,0,.303,2.11,'y',.199)
 for(let i=0;i<3;i++)cy(chimney,red,0,y+2.61-i*.298,0,.217+i*.015,.146)
 }
 for(let j=0;j<23;j++){
 let x=-1.28-rand()*4.18,z=-.64+rand()*2.52,f=.64+rand()*.618
 cy(o,soil,x,.765,z,.077,.565)
 for(let i=0;i<3;i++)cy(o,i===0?green:mtl(0x50865f),x,1+i*.304*f,z,(.413-.05*i)*f,.843*f,'y',.006,8)
 }
 let platform=plate(o,2.33,.089,5.927,5.445,navy,.543),collector=group(platform,1.279,.306,-.57)
 cy(collector,steel,0,.123,0,1.418,.22)
 let pot=vial(collector,0,.229,0,1.239,2.979,'plain')
 let liquid=fluid(pot,1.183,2.547,0x3992c6,.68)
 let funnel=lathe(collector,al,0,3.187,0,[[.158,-.335],[.177,.287],[1.797,1.39],[1.822,1.587],[1.769,1.591],[1.728,1.429],[.126,.325],[.112,-.339]])
 hoop(collector,brass,0,4.786,0,1.818,.051)
 let stream0=cy(collector,glassMat(.78,0xbceafa),0,1.882,0,.079,1)
 act(t=>{let h=.364+.62*t;liquid.a.scale.y=h;stream0.scale.y=2.567-h*2.43;stream0.position.y=2.894-stream0.scale.y*.5})
 let block=group(platform,-1.56,.306,-.51)
 box(block,teal,0,1.263,-.112,2.413,2.54,1.596,.159)
 box(block,navy,0,2.259,.705,2.154,.471,.155,.05)
 card(block,0,2.256,.79,2.019,.351,'降 水 监 测','#183744','#eaf7f6',.8)
 displayAt(block,0,1.55,.751,2.137,.739,t=>'pH '+ph(t).toFixed(2),'#9afbe6')
 displayAt(block,0,.861,.728,1.916,.391,t=>time17(i0(t)))
 for(let i=0;i<5;i++)cy(block,i===0?orange:steel,-.75+.377*i,.362,.729,.091,.157,'z')
 tube(platform,black,[[-1.48,2.633,-1.192],[-1.969,3.299,-1.57],[.422,3.553,-1.88],[.88,3.564,-1.14]],.06)
 cy(collector,steel,-.479,1.951,-.619,.083,2.922)
 for(let i=0;i<7;i++){
 let x=-2.321+i*.748,g=group(platform,x,.501,1.957)
 let cup=vial(g,0,.086,0,.283,.89,'plain'),f=fluid(cup,.245,.504,0x2d8cad,.62)
 panel(g,0,.011,.321,String(i+1),navy,.627);cy(g,steel,0,.082,0,.322,.154)
 let active=hoop(g,orange,0,.986,0,.292,.041)
 act(t=>{f.a.visible=i<=i0(t);active.visible=i===i0(t)})
 select(g,'雨样 '+(i+1),'点按定位 '+time17(i)+'，拖动逐次读数。',()=>seek(i/6))
 }
 let drops=seedMesh(o,422,mat(0xc9f7ff,.02,.207,{transparent:true,opacity:.52,depthWrite:false}),new T.CylinderGeometry(.295,1,1,5)),rain=range(422,i=>[rand()*12-6,rand(),rand()*5-2.91])
 act(t=>drops.update(i=>{let [x,f,z]=rain[i],well=Math.hypot(x-3.609,z+.477)<1.811,y=7.572-((f+3*t)%1)*(well?2.45:7);return [x,y,z,.018,.132+.192*f,.018,0,0,.061]}))
 runPart(collector,'集雨器',4.437,0,.6,80,-63)
 select(block,'参照标尺','点按切换到 pH 5.60 的参照系列。')
 focus('取样与读数',[2.36,2.243,.15],.487,-.133,.293)
 extra.diagram=t=>[i0(t),ph(t),time17(i0(t)),ph(t)<5.6?'酸雨':'在界限上']
 extra.rows=t=>[['采样时间',time17(i0(t))],['pH',ph(t).toFixed(2)],['与 5.60 比较',ph(t)<5.6?'低于 · 酸雨':'等于 · 非酸雨']]
 extra.note=t=>v?'参照系列为固定的 5.60，用于核对判断界限。':i0(t)===0?'在固定地点每隔五分钟取一份雨样。':'比前一次'+(rain17[i0(t)]===rain17[i0(t)-1]?'持平。':'低 '+(rain17[i0(t)-1]-rain17[i0(t)]).toFixed(2)+'。')+'整体 pH 下降，酸性增强。'
}
