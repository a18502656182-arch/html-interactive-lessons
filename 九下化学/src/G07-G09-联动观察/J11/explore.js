function explore(){
 let o=setScene(1,12.16,7.117,2.725,-.218,.279),ev=dial('蒸发水量',0,40,v?0:19,' g')
 let init=v===2?34.5:36,loss=t=>v===0?ev()*ease(t,.156,.832):0,weight=t=>2+.36*loss(t)-(v===2?1.5*ease(t,.115,.781):0)
 let bath=group(o,-.716,0,.1)
 plate(bath,0,0,5.895,5.088,navy)
 let tank=vial(bath,0,.29,0,2.194,3.536,'plain')
 waterFill(tank,2.121,2.782,t=>1-loss(t)*.0088,0x4282a1,.447)
 if(v){cy(bath,teal,0,3.878,0,2.269,.159);hoop(bath,brass,0,3.93,0,2.145,.033)}
 let gantry=suspended(bath,0,-.036,5.277,2.641)
 for(let z of [-.28,.28])cy(gantry,teal,0,5.284,z,.408,.058,'z')
 cy(gantry,brass,0,5.284,0,.299,.527,'z');cy(gantry,chrome,0,5.284,.427,.074,.45,'z')
 let winch=valve(gantry,0,5.282,.606,.362,t=>ease(t,0,.16)-ease(t,.821,1),orange)
 let seed=group(tank),thread=cy(tank,ivory,0,3,0,.0179,1)
 function facet(g,x,y,z,r){
 let c=group(g,x,y,z)
 let mat0=mat(0xbce9f8,.158,.126,{clearcoat:1,transparent:true,opacity:.826,depthWrite:true})
 let block=box(c,mat0,0,0,0,r,r,r,.024)
 let lines=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(r,r,r)),new T.LineBasicMaterial({color:0xf8fcff,transparent:true,opacity:.768}));c.add(lines)
 for(let j=0;j<4;j++){let w=r*(.84-j*.16);box(c,glassMat(.469,0xe4f6ff),0,0,r*.501+j*.004,w,w,.009)}
 return c}
 facet(seed,0,0,0,1.07)
 for(let j=0;j<10;j++){let x=.472*sin(j*2.371),z=.472*cos(j*2.371),a=facet(seed,x,.42*cos(2.12*j),z,.34+.242*rand());a.rotation.y=.16*cos(j);act(t=>a.scale.setScalar(.39+.516*ease(t,.165,.803)*(v===0?1:0)))}
 act(t=>{let f=ease(t,0,.126)-ease(t,.85,.999),y=v?1.633:3.537-2.184*f;seed.position.y=y;seed.scale.setScalar(Math.cbrt(weight(t)/2)*.861);seed.rotation.set(.392,.624+.381*sin(t*3),-.27);thread.position.y=(4.938+y)/2;thread.scale.y=4.938-y})
 displayAt(bath,0,.487,2.543,3.39,.485,t=>'晶种  '+grams(weight(t)))
 let dial0=group(o,3.624,0,.33)
 plate(dial0,0,0,2.413,2.127,teal)
 box(dial0,ivory,0,1.102,0,2.059,1.704,1.661,.136)
 displayAt(dial0,0,1.556,.872,1.861,.367,t=>v?'密封':grams(loss(t)))
 let wheel=valve(dial0,0,.801,.994,.442,t=>v?0:ev()/40,teal)
 let fan=group(dial0,0,3.271,0);cy(dial0,steel,0,2.454,0,.077,1.1);fan.rotation.y=-1.08
 let rotor=group(fan);for(let j=0;j<5;j++){let r=group(rotor);r.rotation.z=j*TAU/5;ball(r,teal,0,.55,0,.202,.433,.041).rotation.y=.39}
 for(let i=1;i<=7;i++)ring(fan,steel,0,0,.159,i*.151,.017)
 cy(fan,brass,0,0,.21,.16,.16,'z');act(t=>rotor.rotation.z=loss(t)*2)
 let ref=group(o,-4.323,0,.84);plate(ref,0,0,1.519,1.879,teal)
 let cr=facet(ref,0,1.005,0,.921);cr.rotation.set(.39,.621,-.269);panel(ref,0,.46,.898,'初始 2 g',navy,1.428)
 if(!v){guided(wheel,'蒸发水量',ev,' g',5);vapor(tank,3.193,1.82,t=>ev()*.018*ease(t,0,.228)*(1-ease(t,.794,.931)))}
 else {select(wheel,'打开密封','点按进入蒸发组。',()=>setOption(0));id('extra').hidden=false;ev.input.disabled=true}
 select(seed,"晶种","切换生长、平衡与溶解条件。");runPart(tank,'晶种',1.256,-.412,.391,-77,-69);runPart(winch,'提取',0,0,0,72,36)
 focus('看晶面',[-.732,1.875,.174],.483,.051,.258)
 solutionMicro('Na',t=>1-weight(t)/16,'晶体与溶液')
 extra.diagram=t=>[weight(t),loss(t)];extra.rows=t=>[['晶种',grams(weight(t))],['水',grams(100-loss(t))],['已溶盐',grams(init+2-weight(t))],['净变化',grams(weight(t)-2)]]
 extra.note=t=>v?'密封组不损失水。比较晶种和溶液中盐的质量。':'左边保留原晶种大小。析出的盐全部长在中央晶种上，晶形放大。'
}

