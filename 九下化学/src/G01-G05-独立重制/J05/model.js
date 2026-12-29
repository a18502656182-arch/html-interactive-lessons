function model(){[furnace,mine,reactor,weigh][k]()}
function furnace(){
 let o=setScene(4,11.8,7.55,3.14,-.24,.19),a=group(o,-.53,0,0),open=v!==1,hot=v!==2
 let fire=glow(0xff5308),melt=glow(0xffb100,1.42)
 box(o,graphite,0,.01,0,11,.2,4.9,.1)
 for(let x of [-4.8,4.8])for(let z of [-2,2])box(o,yellow,x,.118,z,1.1,.014,.17)
 let profile=[[1.04,.3],[1.04,1.36],[1.48,2.46],[1.46,3.04],[.89,5.42],[.89,5.8],[.44,6.19]]
 function shell(m,dr,pr=profile,start=0,len=TAU){let b=mesh(a,new T.LatheGeometry(pr.map(([r,y])=>new T.Vector2(r+dr,y)),72,start,len),m);b.material.side=T.DoubleSide;return b}
 let cut=open?1.04:0
 let outer=shell(metal(0x526878,.52,.68),0,profile,cut,TAU-2*cut)
 shell(brick,-.13,profile,cut,TAU-2*cut)
 for(let [r,y] of profile){hoop(a,steel,0,y,0,r+.01,.051)}
 if(open)for(let d of [-1,1]){let b=group(a);b.rotation.y=d*cut;for(let i=1;i<profile.length;i++){let [r,y]=profile[i],[R,Y]=profile[i-1];rod(b,brick,[0,y,r-.066],[0,Y,R-.066],.083)}}
 for(let i=0;i<12;i++){
 let u=i*TAU/12,g=group(a);g.rotation.y=u
 if(abs(u-pi)<2.1)rod(g,steel,[0,3.05,1.46],[0,5.41,.89],.043)
 cy(g,cu,0,1.52,1.34,.098,.66,'z');cy(g,brass,0,1.52,1.49,.14,.17,'z')
 if(i%3===0){box(g,iron,0,1.16,1.54,.16,2.14,.17);box(g,steel,0,.18,1.54,.42,.14,.4)}
 }
 hoop(a,copper,0,1.52,0,1.58,.146)
 for(let y of [2.82,5.55]){let r=y>4?1.19:1.72
 hoop(a,iron,0,y,0,r,.112);hoop(a,orange,0,y+.38,0,r,.027)
 for(let i=0;i<20;i++)cy(a,orange,r*sin(i*pi/10),y+.2,r*cos(i*pi/10),.017,.41)}
 for(let [j,m] of [rust,coal,ivory].entries()){
 let seeds=range(155,i=>[rand(),rand()*6.28,rand(),rand()]),b=seedMesh(a,155,m,new T.DodecahedronGeometry(1))
 act(t=>b.update(i=>{let [r,u,h,q]=seeds[i],y=2.05+((h-t*.57+1)%1)*3.64,d=sqrt(r)*min(1.21,2.45-.316*y),s=(.074+.105*q)*(j===2?.7:1)
 return [d*sin(u),y,d*cos(u),s,s*.86,s,q,u,0]}))}
 for(let i=0;i<4;i++){let g=cy(a,hot?[melt,fire,glow(0xa0310d),glow(0x661705)][i]:iron,0,.68+.41*i,0,.87+.045*i,i===0?.64:.42,'y',.91+.084*i);act(t=>g.scale.y=.97+.065*sin(19*t+i))}
 if(hot){put(a,new T.PointLight(0xff580b,12,4),0,1.32,1.04);for(let i of [-1,1])flow(a,[[.71*i,1.57,.65],[i*.49,2.5,1.09],[i*.47,3.52,1],[i*.31,5.5,.68]],melt,13,.047)}
 cy(a,steel,0,6.28,0,.46,.31);pipe(a,iron,[[0,6.4,0],[0,6.92,0],[2.6,6.92,0],[2.6,4.9,0]],.188)
 for(let x of [2.07,3.09,4.11]){
 cy(a,metal(0x9c6752,.55),x,2.45,-.79,.456,4.5);ball(a,iron,x,4.68,-.79,.458,.38,.458)
 for(let i=0;i<9;i++)hoop(a,iron,x,.49+.49*i,-.79,.46,.026)
 pipe(a,steel,[[x,4.8,-.79],[x,5.3,-.79],[2.55,5.3,0]],.108)
 pipe(a,copper,[[x,.58,-.79],[x,.58,.25],[x,1.52,.25],[1.53,1.52,.25]],.12)}
 panel(a,3.09,2.45,-.19,'热风炉',navy,2.11)
 for(let z of [-.58,.58]){rod(a,steel,[-5,.23,z],[-.31,6.64,z],.095)
 for(let i=0;i<7;i++)box(a,teal,-4.8+i*.61,.28+i*.416,z,.105,.38+i*.83,.111)}
 let cart=group(a);box(cart,orange,0,.21,0,1,.56,1.08,.06);bed(cart,.44,.5,40,coal,.105);act(t=>{let u=ease(t,0,.57);cart.position.set(-4.8+4.15*u,.56+5.69*u,0);cart.rotation.z=-1.4*ease(t,.57,.72)})
 for(let i=0;i<2;i++){let b=group(a,0,.67+i*.43,.84);b.rotation.y=i?1.05:-1.1
 for(let x of [-.21,.21])box(b,iron,x,0,1.15,.075,.23,2.36)
 box(b,graphite,0,-.103,1.15,.44,.06,2.4)
 let l=box(b,i?fire:melt,0,-.015,0,.35,.11,2.32);act(t=>{let u=hot?ease(t,.38+i*.09,.84):0;l.scale.z=2.32*u;l.position.z=u*1.16;l.visible=u>.01})
 let fall=cy(b,i?fire:melt,0,-.08-i*.22,2.32,.085,.22+i*.44);act(t=>fall.visible=hot&&t>.839)
 let pot=group(b,0,-.57-i*.43,2.56);lathe(pot,iron,0,0,0,[[0,0],[.52,0],[.65,.46],[.59,.46],[.46,.06],[0,.06]]);hoop(pot,chrome,0,.46,0,.63,.044);let pool=cy(pot,i?fire:melt,0,.47,0,.565,.04);act(t=>pool.visible=hot&&t>.81)
 if(!i)runPart(b,'出铁口',0,0,1.91,-50,-50)}
 select(outer,'炉壳','切换外观与内部结构。',()=>setOption(open?1:0));tag(a,open?'合上炉壳':'剖开炉身',4,.74,.63,87,-32,()=>setOption(open?1:0))
 runPart(cart,'料车',.35,0,0,-67,-52);focus('看风口',[0,1.55,.82],.48,-.45,.24)
 extra.more='高温下，Fe₂O₃ + 3CO → 2Fe + 3CO₂。成分复杂的炉渣与铁水分层。';reduction(t=>hot?t:0);extra.rows=t=>[['炉顶','矿石 · 焦炭 · 石灰石'],['炉腰',hot?'高温 · CO 还原氧化铁':'供热不足'],['下部',hot?t>.55?'渣在上，铁在下':'热风鼓入':'暂停出铁']]
}
function ore(o,m,x,y,z,r){
 let a=group(o,x,y,z)
 let g=new T.IcosahedronGeometry(1,5),pos=g.attributes.position
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),s=.83+.08*sin(x*7+y*3)*cos(8*z+y)+.12*sin(x*4+z*2)+.045*cos(y*31-x*11)
 pos.setXYZ(i,r*x*s,r*max(-.37,y*s*.81+.12),r*z*s*.89)}
 g.computeVertexNormals();let rock=mesh(a,g,m);rock.castShadow=true
 for(let i=0;i<180;i++){let q=floor(rand()*pos.count);if(pos.getY(q)<-.25*r)continue
 let b=mesh(a,new T.OctahedronGeometry(1),i%11?m:graphite,pos.getX(q),pos.getY(q),pos.getZ(q));b.scale.set(r*.091,r*(.04+rand()*.15),r*.08);b.rotation.set(rand(),rand(),rand())}
 return a
}
function mine(){
 let o=setScene(1,9,5,1.66,-.17,.36),mats=[rust,coal,mat(0xd7b398),brick,metal(0x363447),graphite],f=['Fe₂O₃','Fe₃O₄','Al₂O₃','Cu₂O','FeTiO₃','MnO₂']
 for(let i of [-1,0,1]){let j=(v+i+6)%6,r=i?.99:1.76,b=pedestal(o,i*3.23,abs(i)*-.27,r,optAt(j),!i),g=ore(b,mats[j],0,.33+r*.37,0,r)
 function optAt(j){return current().opts[j]+'   '+f[j]}
 select(g,optAt(j),'切换展位或旋转标本。',i?()=>setOption(j):start)
 if(!i){runPart(g,'翻看晶面',.92);act(t=>g.rotation.y=t*TAU)}
 else act(t=>g.rotation.y=-t*2)}
 focus('晶面',[0,1.32,0]);extra.rows=t=>[['矿样',opt()],['主要成分',f[v]],['主样转角',round(360*t)+'°']]
}
function reactor(){
 let o=setScene(0,10.6,5.65,2.23,-.13,.22),a=group(o,-1,3,0)
 plate(o,-1,0,6.2,2.28)
 for(let x of [-3.38,1.3]){cy(o,steel,x,1.88,-.53,.072,3.32);ring(o,brass,x,3,0,.494,.052,'x');grip(o,x,3,-.53,.158,.27,navy)}
 cy(a,glassMat(.14),0,0,0,.464,5.9,'x');for(let x of [-2.86,2.86])cy(a,rubber,x,0,0,.45,.32,'x')
 box(a,ivory,0,-.25,0,2.84,.12,.52,.055);let m=rust.clone();bed(a,.42,-.17,179,m,.075).scale.set(3,.94,.53)
 let b=group(o,-1,.29,0);box(b,navy,0,.42,0,3.44,.82,1.83,.096);panel(b,0,.41,.921,v?'停止供热':'电热炉');for(let i=-4;i<=4;i++)cy(b,v?iron:glow(0xff4410),i*.32,1.03,0,.117,1.42,'z')
 let pt=[[-5,1.16,0],[-4.76,2.99,0],[-3.64,3,0],[1.92,3,0],[3.03,3,0],[3.21,.37,0]]
 tube(o,glassMat(.46),pt,.094);flow(o,pt,teal,23,.054)
 let jar=vial(o,3.48,0,0,1,2.38),li=fluid(jar,.944,1.45)
 tube(o,glassMat(.5),[[3.85,1.91,0],[3.85,2.96,0],[4.96,2.94,0],[4.96,1.73,0]],.093)
 cy(jar,rubber,0,2.34,0,.978,.15);cy(o,iron,4.96,1.06,0,.38,1.49);panel(o,4.85,1,.47,'尾气处理',navy,1.31)
 act(t=>{let u=v?0:ease(t,.2,.74);m.color.copy(rust.color).lerp(black.color,u);li.m.opacity=.23+.62*u;li.m.color.set(0xaddbe4).lerp(paper.color,u)})
 runPart(a,'反应管',0,0,.38);tag(jar,'石灰水',1.25);select(b,'加热器','切换供热条件。')
 focus('看粉末',[-1,2.94,0],.4,-.07,.19);reduction(t=>v?0:t);extra.rows=t=>[['固体',v||t<.28?'红棕色':t<.67?'逐渐变黑':'黑色'],['石灰水',v||t<.34?'澄清':'出现浑浊']]
}
function weigh(){
 let o=setScene(4,10.3,5.37,2.05,-.19,.22),m=v===1?640:800,f=.7*m,r=f/(v===2?.98:.96)
 for(let i=0;i<3;i++){let x=(i-1)*3.16,a=group(o,x,0,0)
 plate(a,0,0,2.95,2.76);for(let z of [-1,1])for(let d of [-1,1])cy(a,steel,d*.97,1,z,.063,1.52)
 cy(a,iron,0,1.18,0,.37,1.05,'y',1.19);cy(a,glassMat(.15),0,2.91,0,1.19,2.4)
 for(let y of [1.73,4.1])hoop(a,brass,0,y,0,1.2,.055)
 let b=group(a,0,1.74,0);cy(b,[rust,black,steel][i],0,1,0,1.11,2);bed(b,1.06,2,137,[rust,black,steel][i],.11)
 let mass=[m,f,r][i];act(t=>b.scale.y=max(.001,mass/870*ease(t,i*.32,i*.32+.32)))
 panel(a,0,.84,1.19,['氧化铁','纯铁','生铁'][i],navy,2.45);select(a,'计量仓','定位换算完成时刻。',()=>seek((i+1)*.32))}
 focus('读仓',[0,2.2,0]);extra.rows=t=>[['氧化铁',t>=.32?m+' t':'1000 t × 品位'],['纯铁',t>=.64?f+' t':'再乘 70%'],['生铁',t>=.96?r.toFixed(1)+' t':'除以含铁量']]
}
