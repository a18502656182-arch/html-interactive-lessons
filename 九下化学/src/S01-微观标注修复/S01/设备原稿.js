function presets(k,v){return ({
'碳化析晶':[['布气环',-.42,1.93,2.4,.18,.27,0],['结晶区',-.38,3.65,2.1,-.25,.14,.27],['送滤',2.94,1.56,2.16,.31,.38,0]],
'制碱全景':[['双塔',-2.2,2.2,1.52,.23,.33,0],['分流',.72,1.51,1.99,-.2,.49,.52],['回气',1.4,2.85,1.4,.21,.53,-.32]],
'盐水吸氨':[['进气口',-.52,1.35,2.14,-.11,.31,.12],['吸收区',-.44,2.5,1.94,.33,.2,.18]],
'过滤分流':[['滤层',-.29,2.56,2.36,.12,.034,.28],['母液',0,1.27,2.4,.23,.18,.17],['结晶槽',3.16,1.36,2.22,.12,.48,0]],
'煅烧制碱':[['料床',-.52,2.26,1.93,-.16,.13,.48],['出料',3.04,1.31,2.14,.49,.28,0],['回气口',1.69,3.94,2.06,-.43,.2,0]],
'回用核算':[['小苏打',-3,1,2.25,-.28,.35,0],['纯碱',0,1,2.25,.16,.37,0],['回收',3,1.4,2.04,.27,.22,0]]
})[current().name]||[]}
function buildScene(k,v){
let home,spanX,basePitch,baseYaw;const model=sceneRoot,animate=[],sun=key,fillL=scene.children.filter(x=>x.isDirectionalLight)[1];const {box,rod,ring,lathe,mesh,hit}=plantTools();
const {sin,cos,PI,sqrt,max,min,abs}=Math,U=ease,root=model
scene.environmentIntensity=.76;sun.intensity=1.87;fillL.intensity=1.49;const grain=spriteTex(256,512,(q,w,h)=>{q.fillStyle='#e1e4e6';q.fillRect(0,0,w,h);for(let i=0;i<5100;i++){let g=97+rnd()*155;q.fillStyle='rgba('+g+','+g+','+g+',.19)';q.fillRect(rnd()*360-122,rnd()*h,13+rnd()*210,1)}})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,3)
const noise=M.noise(),br=(c,m=.83,r=.3)=>M.mat(c,m,r,{map:grain,bumpMap:noise,bumpScale:.002,envMapIntensity:1.4}),steel=br(0xc7d3df),shine=br(0xf7fcff,.86,.19),dark=br(0x35485c,.66,.39),base=br(0x61788a,.57,.48),black=solid(0x101c29,.44,.23),aqua=br(0x08adac,.43),blue=br(0x2279b9,.49),gold=br(0xffa729,.33),red=br(0xd44824,.38),ice=solid(0xb3c0cb,.66,.08),cream=solid(0xc6c2b8,.66)
const light=(color,alpha=1)=>new T.MeshBasicMaterial({color,transparent:alpha<1,depthWrite:alpha===1,opacity:alpha,side:T.DoubleSide}),led=light(0x7dfff3),amber=light(0xffda85),water=(opacity=.28)=>new T.MeshPhongMaterial({color:0x299eaf,opacity,transparent:true,depthWrite:false,shininess:96,specular:0x91eef8,side:T.DoubleSide})
const B=(p,x,y,z,w,h,d,m=steel,r=.028)=>M.box(p,m,x,y,z,w,h,d,r),D=(p,x,y,z,r,h,m,n=48,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z),R=(p,x,y,z,r,t,m)=>{let o=ring(p,r,y,t,m,0);o.position.set(x,y,z);return o}
const path=pts=>{const a=pts.map(p=>V(...p)),g=new T.CurvePath();let start=a[0];for(let i=1;i<a.length-1;i++){const p=a[i],r=min(.235,p.distanceTo(a[i-1])*.43,p.distanceTo(a[i+1])*.43),b=p.clone().lerp(a[i-1],r/p.distanceTo(a[i-1])),e=p.clone().lerp(a[i+1],r/p.distanceTo(a[i+1]));g.add(new T.LineCurve3(start,b));g.add(new T.QuadraticBezierCurve3(b,p,e));start=e}g.add(new T.LineCurve3(start,a.at(-1)));return g}
function pipework(p,pts,r,m,flow,col=0xc3ffff){
 const g=path(pts),o=curve(p,g,r,m,0)
 for(let i of [.04,.96]){let u=g.getPoint(i),f=group(p,...u.toArray());f.quaternion.setFromUnitVectors(V(0,1,0),g.getTangent(i));D(f,0,0,0,r*1.36,r*.66,steel,20);D(f,0,0,0,r*1.39,r*.15,black,20)}
 if(flow){const n=Math.ceil(g.getLength()/.53),beads=M.pack(p,new T.CylinderGeometry(.96,1.22,1,14),light(col),Array(n).fill([0,0,0,0])),dummy=new T.Object3D()
 animate.push(s=>{let f=flow(s);beads.visible=f>0;if(!beads.visible)return
 for(let i=0;i<n;i++){let t=(i+f*n)%n/n;dummy.position.copy(g.getPoint(t));dummy.quaternion.setFromUnitVectors(V(0,1,0),g.getTangent(t));dummy.scale.set(r*1.38,t<f&&t>.015&&t<.985?.105:0,r*1.38);if(t>f||t<.015||t>.985)dummy.scale.setScalar(0);dummy.updateMatrix();beads.setMatrixAt(i,dummy.matrix)}beads.instanceMatrix.needsUpdate=true})}
 return o
}
function plaque(p,x,y,z,w,h,str,bg='#0c4557',fs=105){
 const map=spriteTex(768,192,(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.strokeStyle='#e8f3ffb0';q.lineWidth=5;q.strokeRect(10,10,W-20,H-20);q.fillStyle='#fff';q.font='bold '+fs+'px "Microsoft YaHei"';q.textAlign='center';q.textBaseline='middle';q.fillText(str,W/2,H*.51,W*.93)})
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
function bolts(p,y,r,n=24,t=.038,m=shine){return M.pack(p,new T.CylinderGeometry(1,1,1,6),m,Array.from({length:n},(_,i)=>[r*sin(TAU*i/n),y,r*cos(TAU*i/n),t,t*1.36,t]))}
function flange(p,y,r,h=.105){D(p,0,y,0,r,h,steel);D(p,0,y,0,r+.004,h*.22,black);bolts(p,y+h*.61,r*.92,24,r*.031)}
function deck(w,d){
 let p=root
 B(p,0,-.02,0,w,.22,d,dark,.075);B(p,0,.102,0,w+.04,.075,d+.04,steel);B(p,0,.16,0,w-.1,.06,d-.12,base)
 shadow(p,w*.34,0,-.262,0);const bars=[],lines=[],feet=[]
 for(let x=-w/2+.08;x<w/2-.06;x+=.093)bars.push([x,.197,0,.014,.013,d-.11])
 for(let z=-d/2+.1;z<d/2;z+=.31)bars.push([0,.201,z,w-.12,.014,.019])
 for(let x=-w/2+.18;x<w/2-.14;x+=.34)lines.push([x,-.014,d/2+.004,.147,.155,.014,0,0,-.58])
 for(let x of [-w*.42,w*.42])for(let z of [-d*.38,d*.38]){feet.push([x,-.185,z,.59,.14,.51]);shadow(p,.45,x,-.257,z)}
 for(let [m,l] of [[dark,bars],[gold,lines],[black,feet]])M.pack(p,new T.BoxGeometry(),m,l)
}
function wheel(p,x,y,z,r=.28,m=red){
 let g=group(p,x,y,z);rod(g,[0,0,-.31],[0,0,0],r*.24,steel);R(g,0,0,0,r,.039,m).rotation.x=0
 for(let i=0;i<3;i++){let a=i*PI/3;rod(g,[-r*cos(a),-r*sin(a),0],[r*cos(a),r*sin(a),0],.023,m)}
 D(g,0,0,.035,.079,.09,shine,6).rotation.x=PI/2;return g
}
function vessel(p,x,z,y,r,h,m,name){
 let g=group(p,x,y,z);shadow(g,r,0,.014,0)
 D(g,0,h/2,0,r,h,steel);D(g,0,h*.56,0,r+.009,h*.31,m)
 let cap=mesh(g,new T.SphereGeometry(r,48,24),steel,0,h,0);cap.scale.y=.47
 for(let a of [.06,.33,.75,.94])R(g,0,h*a,0,r,.033,dark)
 flange(g,h,r+.062);D(g,0,h+r*.42,0,.29,.14,base);flange(g,h+r*.5,.29,.06)
 D(g,0,.06,0,r+.057,.12,black);if(name)plaque(g,0,h*.56,r+.03,r*1.44,r*.42,name,m===gold?'#91470d':'#07425b')
 return g
}
function rail(p,r,y,from=.86,len=TAU-1.72,h=.51){
 for(let b of [h,h*.53]){let o=mesh(p,new T.TorusGeometry(r,.018,7,80,len),gold,0,y+b,0);o.rotation.order='YXZ';o.rotation.x=PI/2;o.rotation.y=from+len-PI/2}
 for(let j=0;j<=16;j++){let a=from+len*j/16;D(p,sin(a)*r,y+h*.5,cos(a)*r,.018,h,gold,7)}
}
function grains(p,n,m=ice){let g=new T.DodecahedronGeometry(1,0);return M.pack(p,g,m,Array.from({length:n},()=>[0,0,0,0]))}
function heap(p,x,y,z,r,h,n=960,mt=ice){
 let g=group(p,x,y,z),o=grains(g,n,mt),powder=D(g,0,h*.44,0,r*.14,h*.88,mt,53,r*.96)
 for(let i=0;i<n;i++){let a=rnd()*TAU,d=sqrt(rnd()),s=r*(.019+rnd()*.043);o.set(i,[r*d*cos(a),h*(1-d)*(.94+.1*rnd())+.018,r*d*sin(a),s,s*.68,s*1.4,a,d*10,rnd()*4,[0xd5e1e7,0xffffff,0xe9f3fc,0xfcf9ef][i%4]])}
 return g
}
function bubbles(p,y,h,r,n,fn){
 const o=M.pack(p,new T.SphereGeometry(1,9,7),new T.ShaderMaterial({vertexShader:bubbleVS,fragmentShader:bubbleFS,transparent:true,depthWrite:false}),Array(n).fill([0,0,0,0]))
 o.renderOrder=4;let arr=Array.from({length:n},(_,i)=>[i%16*TAU/16,rnd(),rnd(),rnd()])
 animate.push(s=>{let f=fn(s);o.visible=f>0;if(!o.visible)return;arr.forEach(([a,b,c,e],i)=>{let t=(b+f*(4+2*c))%1,d=r*(.58+sin(t*15+a)*.1*t+(e-.5)*t*.55),u=(.017+.049*e)*U(t,0,.072)*(1-U(t,.83,1))*(t<f*4?1:0)
 o.set(i,[sin(a)*d,y+h*t,cos(a)*d,u,u*(1.3-.5*c),u])});o.instanceMatrix.needsUpdate=true})
}
function shell(p,y,h,r,m){
 let g=group(p,0,y,0),sides=[]
 for(let [rad,mat]of [[r,m],[r-.085,dark]]){let a=new T.CylinderGeometry(rad,rad,h,120,1,true);mat.side=T.DoubleSide;let t=mesh(g,a,mat);sides.push(t)}
 let lips=[-1,1].map(i=>{let u=group(g);box(u,0,0,r-.043,.038,h,.093,steel);box(u,0,0,r+.008,.026,h,.008,amber);return u})
 animate.push(s=>{let n=Math.round(26*s.cut);for(let t of sides)t.geometry.setDrawRange(n*6,(120-2*n)*6)
 lips.forEach((x,i)=>{x.visible=n>0;x.rotation.y=(i?1:-1)*n*TAU/120})})
 return g
}
function glassbody(p,r,h,y=0){let g=group(p,0,y);lathe(g,[[.001,.015],[r-.08,.015],[r,.063],[r,h],[r-.032,h],[r-.036,.1],[.001,.1]],glass(0,.47));for(let a of [.057,h])ring(g,r,a,.03,glass(0,1.35));return g}
function gauge(p,x,y,z,r=.328){
 let a=group(p,x,y,z);D(a,0,-r,0,.047,.5,steel,12)
 for(let [u,t,m] of [[0,r,black],[.04,r*.94,shine],[.069,r*.84,ice]])D(a,0,0,u,t,.063,m).rotation.x=PI/2
 for(let i=0;i<21;i++){let t=(i-10)*.22;box(a,sin(t)*r*.66,cos(t)*r*.66,.104,.018,r*(i%5?.12:.24),.009,i>16?red:black).rotation.z=-t}
 let needle=group(a);rod(needle,[0,-r*.14,.124],[0,r*.61,.124],.012,red)
 D(a,0,0,.131,.036,.028,black).rotation.x=PI/2
 return needle
}
function manifold(g,y,r){
 R(g,0,y,0,r*.58,.076,shine)
 for(let i=0;i<16;i++){let a=i*TAU/16;D(g,r*.58*sin(a),y+.075,r*.58*cos(a),.044,.092,dark,10)}
}
function cage(g,r,h){
 for(let y of [1.32,h-1.35]){let o=mesh(g,new T.RingGeometry(r,r+.61,84,1,-.55,PI+1.1),base,0,y,0);o.rotation.x=-PI/2;o.material.side=T.DoubleSide;rail(g,r+.58,y,PI/2-.55,PI+1.10,.45)
 for(let i=-1;i<=1;i+=2)B(g,i*(r+.29),y-.047,0,.71,.08,.21,dark)}
 for(let x of [-r-.36,-r-.68])D(g,x,h/2,-.16,.029,h,steel,10)
 for(let i=.24;i<h;i+=.24)rod(g,[-r-.36,i,-.16],[-r-.68,i,-.16],.018,shine)
}



function tower(){
 home=2.94;span=7.76;spanX=10.24;basePitch=.165;baseYaw=.08;deck(8.53,3.44)
 const g=group(root,-.42,.2);shadow(g,1.32,0,.016);shadow(root,.92,2.67,.217,.38);let dial=gauge(g,0,6.04,0,.285);animate.push(s=>dial.rotation.z=s.variant?1.2:1.2-1.8*U(s.p,.12,.39));const datum=0,r=1.18,H=5.36
 D(g,0,.41,0,r,.82,dark);flange(g,.12,1.38,.15);flange(g,.88,1.32,.15)
 plaque(g,0,.52,1.2,1.44,.34,'C – 02   碳化塔')
 shell(g,3.02,4.19,1.26,steel);cage(g,1.25,5.63)
 const cap=mesh(g,new T.SphereGeometry(1.24,64,24),steel,0,5.15,0);cap.scale.y=.43
 flange(g,5.15,1.34,.17);flange(g,5.71,.49);D(g,0,5.73,0,.34,.22,dark)
 for(let i of [-1,1]){let x=i*1.62;D(g,x,2.5,.35,.091,4.65,steel);for(let j=0;j<4;j++)D(g,x,1.04+j*1.06,.35,.127,.10,black);B(g,x,.116,.35,.38,.2,.38,base);B(g,x*.925,5,.35,.56,.21,.21,base)}
 let pool=D(g,0,2.7,0,1.143,3.49,water(.29),92);pool.renderOrder=3
 R(g,0,4.446,0,1.135,.018,led)
 D(g,0,2.66,0,1.15,3.61,water(.055),72).renderOrder=2
 const valve=wheel(root,-2.54,1.45,.38)
 hit(valve,'CO₂ 阀门','点手轮切换通气状态。','valve',[0,0,.04,-.45,.98])
 animate.push(s=>valve.rotation.z=s.variant?1.3:0)
 const feed=vessel(root,-3.52,0,.2,.54,2.84,blue,'CO₂');hit(feed,'二氧化碳','点选供气罐切换气源。','valve')
 pipework(root,[[-3.52,3.38,0],[-3.52,3.78,0],[-2.54,3.78,0],[-2.54,1.45,0],[-1.1,1.45,0]],.102,blue,s=>!s.variant?U(s.p,.07,.19)+s.p*.91*(s.p>.19):0)
 D(root,-2.54,1.45,0,.173,.39,base)
 manifold(g,1.25,1.13)
 const dist=R(g,0,1.25,0,.66,.085,steel)
 hit(dist,'布气环','近看气泡离开布气环。','shot1',[.36,.53,0,.84,-.69])
 bubbles(g,1.35,3.1,1.13,300,s=>s.variant?0:C((s.p-.12)/.83))
 let inlet=pipework(root,[[.68,4.93,0],[2.23,4.93,0],[2.23,5.71,0],[3.61,5.71,0],[3.61,.24,0]],.12,aqua)
 hit(inlet,'氨盐水入口','点此观察塔内结晶区域。','shot2',[2.25,5.28,0,.74,.27])
 flange(group(root,3.61,0,0),.27,.24);D(root,3.61,4.1,0,.16,.37,steel)
 const field=grains(g,1660),ar=Array.from({length:1660},()=>[rnd()*TAU,sqrt(rnd())*1.025,rnd(),rnd(),rnd()])
 const bed=heap(g,0,.966,0,1.075,.52,1140)
 animate.push(s=>{let t=s.variant?0:s.p,amount=U(t,.39,.72);field.visible=t>.36;bed.visible=t>.43;bed.scale.y=max(.01,U(t,.44,.74)*(1-.7*U(t,.74,1)));pool.material.opacity=.29+.09*amount
 if(t<=.36)return
 ar.forEach(([a,d,l,u,e],i)=>{let q=(t-.367)-l*.245,b=U(q,0,.103),h=1.1+u*3.16-(q*(1.95+2.83*e)),z=b*(.009+.038*e)*C((h-1)/.1),angle=a+q*1.5
 field.set(i,[d*cos(angle),max(h,1.02),d*sin(angle),z,z*.72,z*1.44,angle,8*q,8*l])});field.instanceMatrix.needsUpdate=true})
 hit(field,'结晶区','点此近看上浮的气泡和下沉的晶体。','shot2',[-.89,3.58,.65,-1,.69])
 const fl=group(root,2.67,.2,.38);D(fl,0,.12,0,.903,.23,dark);flange(fl,.21,.94)
 glassbody(fl,.79,1.8,.19);let liq=D(fl,0,.29,0,.738,1,water(.6))
 flange(fl,1.05,.84,.077);flange(fl,2,.86);D(fl,0,2.105,0,.54,.17,steel,48,.79)
 let cake=heap(fl,0,1.09,0,.735,.39)
 const hose=pipework(root,[[.49,1.23,.38],[1.49,1.23,.38],[1.49,2.76,.38],[2.67,2.76,.38],[2.67,2.37,.38]],.135,gold,s=>s.variant?0:C((s.p-.71)/.1)+max(s.p-.81,0)*4,0xffffff)
 let dust=grains(fl,110)
 animate.push(s=>{let t=s.variant?0:s.p,y=U(t,.81,1);liq.visible=t>.81;liq.position.y=.31+y*.34;liq.scale.y=.68*y+.001;cake.visible=t>.8;cake.scale.y=y+.005;dust.visible=t>.795&&t<1;for(let i=0;i<110;i++){let a=i*3.672,u=(t*25+i*.37719+i*i*.001324)%1;dust.set(i,[(.085+.24*u)*sin(a),2-u*.83,(.085+.24*u)*cos(a),.033,.041,.033,a,u])}dust.instanceMatrix.needsUpdate=true})
 hit(fl,'过滤器','观察固体停留在哪一侧。','shot3',[.7,1.2,.17,.5,-.56])
 for(let j=0;j<7;j++){let a=j*PI/6+PI/2;let x=1.31*sin(a),z=1.31*cos(a);D(g,x,3,z,.027,4,base,9)}
 for(let j=0;j<3;j++){let y=1.9+1.23*j;for(let a of [-1.34,1.34]){let b=group(g);b.rotation.y=a;B(b,0,y,1.24,.17,.32,.13,dark);for(let dy of [-.09,.09])D(b,0,y+dy,1.32,.044,.048,shine,6).rotation.x=PI/2}}
 for(let i=0;i<3;i++)pipework(root,[[-2+i*.16,.21,-1.22],[-2+i*.16,5.85+i*.12,-1.22],[.11,5.85+i*.12,-1.22],[.11,5.52,-.58]],.052,i===1?gold:steel)
}

function world(){
 home=1.69;span=7.96;spanX=13.32;basePitch=.434;baseYaw=.124
 const g=root
 B(g,0,-.19,0,11.86,.39,6.34,dark,.18);B(g,0,.022,0,11.81,.092,6.26,base,.08);B(g,0,.092,0,11.48,.06,5.93,black)
 B(g,0,.15,.05,10.12,.095,4.31,solid(0x748493,.88));shadow(g,3.77,0,-.42)
 let grass=solid(0x477757,.78),lines=[],win=[],ribs=[],trees=[],trunks=[],lamps=[]
 for(let i=-5.48;i<5.6;i+=.41)for(let z of [-2.5,2.56])lines.push([i,.133,z,.193,.012,.024])
 for(let z of [-2.94,2.99]){box(g,0,.136,z,11.53,.045,.34,grass)
 for(let i=-5.58;i<5.73;i+=.28){let h=.14+rnd()*.47;trunks.push([i,.206,z,.035,h*.53,.035]);trees.push([i,.26+h*.35,z,.114,h*.45,.112,0,rnd(),0,[0x17624e,0x50904e,0x769f58][i%1>.5?0:rnd()>.5?1:2]])}}
 for(let i=0;i<2;i++)for(let j=0;j<6;j++){let x=j*1.83-4.57,z=i?-2.77:2.76;D(g,x,.52,z,.014,.79,steel,8);B(g,x,.916,z,.105,.04,.105,amber,0)}
 function hall(x,z,w,d,h,txt,c){
 let u=group(g,x,.206,z)
 B(u,0,h/2,0,w,h,d,solid(0xb6c3c3),.012);B(u,0,h,0,w+.13,.08,d+.12,c,.022);B(u,0,.1,0,w+.02,.2,d+.024,base)
 for(let a=-w/2+.04;a<w/2;a+=.103)ribs.push([x+a,h+.262,z,.027,.023,d+.12])
 for(let y=.43;y<h-.05;y+=.4)for(let i=-w/2+.16;i<w*.46;i+=.24)win.push([x+i,y+.2,z+d/2+.01,.174,.18,.025])
 plaque(u,0,h*.74,d*.5+.038,min(w*.94,1.21),.316,txt)
 shadow(u,w*.51,0,.004,0);return u
 }
 hall(-3.62,-1.18,2.58,1.36,1.07,'原料车间',aqua)
 hall(3.96,-1.36,1.78,1.13,1.37,'纯碱车间',blue)
 for(let i=0;i<3;i++){let x=-4.66+.47*i;D(g,x,1.95,-1.5,.133,1.48,steel,24,.176);for(let a of [2.24,2.51])D(g,x,a,-1.5,.151,.148,red,24);D(g,x,2.69,-1.5,.112,.015,black)}
 for(let i=0;i<3;i++){let x=1.45+i*.53;vessel(g,x,-1.49,.2,.223,1.12,steel,'')}
 const t1=vessel(g,-3.55,.68,.2,.653,2.45,aqua,'01   吸氨'),t2=vessel(g,-1.36,.11,.2,.824,3.93,blue,'02   碳化'),f=vessel(g,.69,.38,.2,.624,1.67,dark,'03   过滤')
 for(let [x,z,r,h]of [[-1.36,.11,.85,4.1],[-3.55,.68,.68,2.59],[.69,.38,.64,1.81]]){
 let u=group(g,x,0,z)
 for(let y of [h*.29,h*.84]){D(u,0,y,0,r+.13,.052,base);rail(u,r+.125,y,.21,TAU-.42,.235)}
 for(let b of [r+.04,r+.25])D(u,-b,h*.49+.2,0,.019,h,shine,8)
 for(let y=.28;y<h+.1;y+=.17)rod(u,[-r-.04,y,0],[-r-.25,y,0],.014,shine)
 }
 let kiln=group(g,2.33,1.16,-.38);kiln.rotation.z=PI/2;D(kiln,0,0,0,.605,1.83,steel)
 for(let a of [-.74,-.47,.47,.74])D(kiln,0,a,0,.678,.126,a<0?dark:gold)
 for(let x of [1.68,2.99])B(g,x,.43,-.38,.36,.48,1.23,dark)
 plaque(g,2.34,1.16,.26,.91,.25,'04   煅烧','#95411a')
 let u=group(g,2.23,.22,1.48)
 D(u,0,.35,0,.556,.69,steel);flange(u,.68,.589,.058);D(u,0,.718,0,.507,.031,aqua)
 plaque(u,0,.35,.561,.94,.26,'05   结晶')
 for(let z of [-.45,1.46]){
 let n=Number(z>0),x=4.12
 B(g,x,.41,z,1.35,.41,1.06,dark)
 for(let a of [-1,1]){B(g,x+a*.67,.69,z,.04,.19,1.08,steel);B(g,x,.69,z+a*.52,1.4,.19,.043,steel)}
 plaque(g,x,.477,z+.552,1.22,.34,n?'NH₄Cl  氮肥':'Na₂CO₃  纯碱',n?'#125e94':'#9e4813',92)
 let heap1=heap(g,x,.617,z,.566,.39,430)
 animate.push(s=>{let y=U(s.p,.78,.993);heap1.scale.y=.01+y;heap1.visible=y>.001})}
 for(let x of [-4.8,-2.23,.22,1.42,3.01,4.32])shadow(g,.796,x,.216,.222)
 for(let z of [1.85,-1.96])for(let x=-4.59;x<-1.03;x+=.31){D(g,x,.39,z,.024,.359,steel,7)}
 for(let z of [1.85,-1.96])rod(g,[-4.6,.562,z],[-1.05,.562,z],.022,gold)
 for(let i=0;i<2;i++){let h=group(g,-2.1+i*5,.137,2.44)
 B(h,0,.17,0,.74,.26,.316,ice);B(h,.511,.156,0,.246,.256,.34,i?gold:blue);B(h,.631,.193,0,.017,.11,.31,black,0)
 for(let x of [-.22,.44])for(let z of [-.149,.149])D(h,x,.068,z,.073,.043,black,12).rotation.x=PI/2}
 let racks=[]
 for(let i=0;i<14;i++){let x=-4.9+i*.61
 if(x>-2.9&&x<-.41)continue
 racks.push([x,.48,-1.91,.05,.59,.053])
 }
 for(let y of [.59,.74])racks.push([-1,.01+y,-1.91,8.3,.052,.062])
 M.pack(g,new T.BoxGeometry(),steel,racks)
 const route=(pts,mat,a,b,n=-1)=>pipework(g,pts,.087,mat,s=>n>=0&&s.variant!==n?0:C((s.p-a)/(b-a))+max(0,s.p-b)*2.44,mat===gold?0xfff399:0x64ffff)
 route([[-3.5,1.26,-1.22],[-3.5,3.4,-1.22],[-3.55,3.4,.68],[-3.55,2.95,.68]],aqua,0,.13)
 route([[-3.13,1.67,.68],[-2.54,1.67,.68],[-2.54,3.58,.68],[-1.95,3.58,.11]],aqua,.13,.24)
 route([[-.74,.68,.11],[-.06,.68,.11],[-.06,2.73,.38],[.69,2.73,.38],[.69,2.13,.38]],aqua,.37,.51)
 route([[1,1.41,.19],[1.34,1.41,-.38],[1.57,1.41,-.38]],gold,.51,.68,0)
 route([[3.14,1.1,-.38],[3.64,1.1,-.38],[3.98,.85,-.38]],gold,.73,.83,0)
 route([[.68,.77,.79],[.68,.77,1.48],[1.47,.77,1.48],[1.47,1.33,1.48],[2.23,1.33,1.48],[2.23,.95,1.48]],blue,.51,.68,1)
 route([[2.71,.66,1.48],[3.21,.66,1.48],[3.21,1.13,1.48],[3.98,1.13,1.48],[3.98,.85,1.48]],blue,.74,.87,1)
 // An illuminated collar marks the unit currently carrying the chosen material.
 const locator=group(g),glint=light(v?0x62faff:0xffda65)
 const collar=R(locator,0,0,0,1,.044,glint),halo=R(locator,0,.095,0,1,.019,glint)
 const stations=[[-3.55,1.54,.68,.84],[-1.36,2.28,.11,1.04],[.69,1.17,.38,.78],v?[2.23,.67,1.48,.7]:[2.33,1.34,-.38,1.13],[4.12,.88,v?1.46:-.45,.86]]
 animate.push(s=>{let t=s.p,l=t<.22?0:t<.48?1:t<.62?2:t<.82?3:4,[x,y,z,r]=stations[l]
 locator.position.set(x,y+.12*sin(t*48),z);locator.scale.setScalar(r*(1.025+.05*sin(t*52)))})
 let gas=route([[2.48,1.71,-.38],[2.48,2.92,-.38],[2.48,2.92,-1.62],[-1.36,2.92,-1.62],[-1.36,1.28,-1.62],[-1.36,1.28,-.63]],red,.71,.99,0)
 for(let x of [.15,1.22,2.56]){D(g,x,1.52,-1.74,.041,2.69,steel,8);B(g,x,2.815,-1.64,.11,.11,.45,dark)}
 for(let x of [-.11,.65,1.41])for(let j=0;j<3;j++)pipework(g,[[x,.2,-1.26+.12*j],[x,1.37,-1.26+.12*j],[x+.29,1.37,-1.26+.12*j],[x+.29,.21,-1.26+.12*j]],.032,j===1?gold:steel)
 for(let [m,l]of [[ice,lines],[black,win],[steel,ribs],[dark,trunks]])M.pack(g,new T.BoxGeometry(),m,l)
 M.pack(g,new T.IcosahedronGeometry(1,0),ice,trees)
 hit(t1,'吸氨塔','看盐水吸收氨的起点。','shot1',[-.3,2,.53,-.7,-.53])
 hit(t2,'碳化塔','查看连接两座塔的氨盐水管线。','shot1',[.47,3.51,.37,.6,-.53])
 hit(f,'过滤器','看固体和母液分别走哪条路。','shot2',[.21,1.21,.58,-.45,1.32])
 hit(gas,'CO₂ 回用','放大回气管，追到碳化塔。','shot3',[1.65,2.92,-1.62,.66,-.68])
 hit(kiln,'煅烧炉','点此追踪回收路线。','shot3',[0,-.64,.57,.82,-1.62])
 hit(u,'母液结晶槽','点此选择氮肥路线。','v1',[.22,.63,.35,-.39,.99])
}
function absorb(){
 home=2.58;span=6.83;spanX=9.65;basePitch=.142;baseYaw=-.093;deck(7.94,3.08)
 const g=group(root,-.52,.215)
 for(let x of [-1.41,1.41]){D(g,x,2.31,-.4,.068,4.56,steel);B(g,x,.1,-.4,.44,.21,.46,dark);for(let a of [1,3.54])B(g,x*.85,a,-.4,.56,.186,.22,base)}
 let body=glassbody(g,1.15,4.05,.31);D(g,0,.23,0,1.17,.43,dark);flange(g,.38,1.27);flange(g,4.32,1.27);D(g,0,4.48,0,.99,.24,base,56,1.19)
 shadow(g,1.25,0,.01);plaque(g,0,.21,1.19,1.57,.33,'A – 01   吸收器')
 for(let y of [1,3.54])R(g,0,y,0,1.16,.053,steel)
 let liquid=D(g,0,1.93,0,1.105,2.919,water(.38));liquid.renderOrder=1
 R(g,0,3.392,0,1.09,.017,light(0xddfaff));D(g,0,3.391,0,1.08,.009,water(.41))
 for(let i=0;i<27;i++){let t=group(g);t.rotation.y=.78;box(t,0,.78+i*.108,1.155,i%5?.093:.19,.018,.01,dark)}
 manifold(g,.91,1)
 let cyl=vessel(root,-3.29,0,.214,.508,2.79,gold,'NH₃')
 let feed=pipework(root,[[-3.29,3.32,0],[-3.29,4.02,0],[-2.61,4.02,0],[-2.61,1.124,0],[-1.097,1.124,0]],.093,gold,s=>s.variant?0:U(s.p,.02,.146)+max(s.p-.146,0)*2.3,0xffed91)
 let gate=wheel(root,-2.61,2.34,.34,.311);D(root,-2.61,2.34,0,.154,.33,base)
 animate.push(s=>gate.rotation.z=s.variant?1.4:0)
 hit(gate,'氨气阀','开关手轮对比通气前后。','valve',[0,0,.09,-.98,.38])
 let p=pipework(root,[[2.61,.36,0],[2.61,5.34,0],[-.52,5.34,0],[-.52,4.63,0]],.126,blue)
 flange(group(root,2.61,0,0),.3,.26);D(root,2.61,2.13,0,.182,.38,steel);wheel(root,2.61,2.13,.32,.234,dark)
 let a=gauge(g,.61,4.87,.06,.31)
 animate.push(s=>a.rotation.z=1.04-1.26*(s.variant?0:U(s.p,.12,.38)))
 hit(p,'饱和食盐水','吸收器内预先装有饱和食盐水。','shot2',[2.61,4.64,0,.42,-.66])
 hit(body,'吸收区','点此观察上升的气泡。','shot2',[.96,2.62,.48,.78,.38])
 let t=group(g);hit(t,'分布器','气泡从分布器的小孔冒出。','shot1',[-.33,.98,.43,-.68,-.92])
 bubbles(g,1,2.34,1,283,s=>s.variant?0:C(s.p-.135))
 let mist=grains(g,104);mist.material=light(0xadeae5,.64)
 animate.push(s=>{mist.visible=!s.variant&&s.p>.21;for(let i=0;i<104;i++){let a=i*11.04,f=(s.p*3+i*.351)%1,r=.58+f*.4;mist.set(i,[r*sin(a),1.23+1.91*((i*.732)%1),r*cos(a),.017*U(s.p,.21,.76)*sin(PI*f)])}mist.instanceMatrix.needsUpdate=true})
}


function split(){
 home=2.42;span=6.94;spanX=10.86;basePitch=.18;baseYaw=.12
 deck(9.35,3.76)
 const g=group(root,-.29,.215);shadow(g,1.59,0,.015)
 for(let x of [-1.75,1.75]){
 B(g,x,2.07,-.51,.135,4.08,.215,base)
 B(g,x,.086,-.51,.47,.18,.58,dark)
 for(let y of [2.32,3.88])B(g,x*.925,y,-.52,.43,.175,.29,steel)}
 D(g,0,.16,0,1.39,.31,dark);flange(g,.29,1.51)
 let h=glassbody(g,1.389,3.64,.28);flange(g,3.96,1.52,.14)
 D(g,0,4.112,0,.81,.235,steel,64,1.36)
 flange(g,4.29,.345,.103)
 pipework(g,[[0,4.29,0],[0,4.75,0],[-3.5,4.75,0],[-3.5,2.88,0]],.134,gold)
 vessel(g,-3.5,0,0,.59,2.55,gold,'晶 浆')
 for(let j=0;j<2;j++)R(g,0,2.28+j*.178,0,1.4,.055,steel)
 const sieve=group(g,0,2.372),hole=group(sieve),pl=[],wire=[]
 for(let i=-15;i<=15;i++){let x=i*.087,r=sqrt(1.345**2-x*x)
 for(let z of [-1,1]){let opening=abs(i)<4?.286:0
 for(let j of [false,true]){let u=(r+opening)*.5*z
 wire.push([j?u:x,0,j?x:u,j?r-opening:.027,.059,j?.027:r-opening])}}}
 M.pack(sieve,new T.BoxGeometry(),shine,wire)
 for(let i=-3;i<=3;i++){box(hole,i*.087,0,0,.027,.059,.572,shine);box(hole,0,0,i*.087,.572,.058,.027,shine)}
 let rim=R(sieve,0,.024,0,.328,.034,red)
 hit(sieve,'滤层截面','点此观察滤层。切换条件后对比中央破口。','shot1',[-1.05,.04,.84,-.69,-.62])
 let top=D(g,0,2.9,0,1.33,1,water(.4)),lower=D(g,0,1.19,0,1.33,1,water(.41))
 let gran=grains(g,1320),particles=Array.from({length:1320},()=>[rnd()*TAU,1.24*sqrt(rnd()),rnd(),rnd(),rnd()])
 let drops=M.pack(g,new T.SphereGeometry(1,8,6),water(.78),Array(117).fill([0,0,0,0]))
 let side=group(g,3.42,0,.03)
 glassbody(side,1,1.61,.16);shadow(side,1,0,.012)
 D(side,0,.16,0,1.096,.316,base);D(side,0,.332,0,.982,.016,dark);flange(side,.31,1.09);R(side,0,1.76,0,1.015,.043,shine)
 let ml=D(side,0,.3,0,.94,1,water(.5)),bag=heap(side,0,.345,0,.91,.77,1290,cream)
 plaque(side,0,.186,1.11,1.51,.322,'NH₄Cl   结晶槽')
 pipework(g,[[1,.75,.52],[2.12,.75,.52],[2.12,2.33,.52],[3.42,2.33,.52],[3.42,1.85,.52]],.115,blue,s=>s.variant?0:U(s.p,.47,.575)+U(s.p,.58,.812))
 let jet=D(side,0,1,0,.075,1,water(.83));jet.position.z=.49
 let control=wheel(g,2.12,1.4,.88,.256);hit(control,'出液阀','破损时停止向结晶槽送液。','valve')
 hit(side,'结晶槽','看母液经进一步处理后的晶体。','shot3',[.63,1.32,.39,.46,.62])
 let pick=group(g);hit(pick,'母液','澄清的滤液仍含溶质。','shot2',[-1.26,1.25,.46,-.76,.61])
 hit(h,'含晶浆液','上下拖动容器，回看过滤进程。','drag',[.83,3.34,.92,.79,.5])
 animate.push(s=>{
 let t=s.p,f=U(t,.07,.68),u=s.variant?0:U(t,.585,.812),h=1.34-f*(s.variant?1.12:.93),y=f*.93-u*.67
 top.scale.y=h;top.position.y=2.411+h*.5;lower.scale.y=.002+y;lower.position.y=.401+y*.5
 ml.scale.y=.001+u*1.15;ml.position.y=.352+u*.575;jet.visible=u>.001&&u<1;jet.scale.y=1.52-u*1.15;jet.position.y=1.85-jet.scale.y*.5
 bag.scale.y=.003+U(t,.78,.999);bag.visible=!s.variant&&t>.78;rim.visible=!!s.variant;hole.visible=!s.variant;control.rotation.z=s.variant?0:1.38*U(t,.47,.59)
 particles.forEach(([a,d,q,l,e],i)=>{let z=.047+.043*l,b=s.variant&&i%4===0,pass=U(t,.16+q*.33,.43+q*.43),r=b?d*(1-.879*U(t,.08,.18+q*.31)+.87*U(pass,.46,1)):d
 let alt=b?lerp(2.501+q*(h-.064),.54+e*.6,pass):2.466+q*(h-.088)*(1-f)+f*e*(s.variant?.055:.247)
 if(s.variant&&!b&&r<.35)r+=.36
 gran.set(i,[r*sin(a),alt,r*cos(a),z,z*.75,z*1.17,a,l+f,q*6,[0xe8f8ff,0xffffff,0xc6d8e1][i%3]])})
 gran.instanceMatrix.needsUpdate=true
 drops.visible=f>.01&&f<.997
 for(let i=0;i<117;i++){let a=i*12.308,j=(i*.76325+t*6)%1,r=.44+.76*((i*.371)%1);drops.set(i,[r*cos(a),2.32-j*(1.9-y),r*sin(a),.027,.068,.027])}drops.instanceMatrix.needsUpdate=true
 })
}
function fire(){
 home=2.22;span=6.69;spanX=11.22;baseYaw=-.176;basePitch=.21;deck(9.59,3.69)
 let g=group(root,0,2.44),f=group(g);f.rotation.z=-PI/2
 shell(f,0,5.37,1.135,steel)
 for(let x of [-2.74,2.74]){
 flange(f,x,1.263,.225);D(f,0,x,0,1.106,.22,base);B(root,x,.708,0,.485,.98,1.49,dark);B(root,x,.31,0,.824,.214,1.931,steel);shadow(root,1,x,.213,0)
 for(let z of [-.65,.65])D(root,x,1.31,z,.218,.578,steel,24).rotation.z=PI/2
 }
 let hot=solid(0x442013,.64,.2),brick=solid(0x462c1f,.65)
 let tubes=[]
 for(let i=0;i<14;i++){let a=i*PI/13;rod(g,[-2.63,.967*cos(a),-.967*sin(a)],[2.63,.967*cos(a),-.967*sin(a)],.069,brick)}
 for(let i=-13;i<=13;i++){let coil=mesh(g,new T.TorusGeometry(.994,.043,8,54,PI*.95),hot,i*.182,0,0);coil.rotation.order='YXZ';coil.rotation.y=PI/2;coil.rotation.z=-PI*.48}
 let pan=B(g,0,-.617,0,5.36,.122,1.662,base)
 hit(pan,'料床','沿料床水平拖动，回看物料变化。','scratch',[.46,0,.55,.38,-1.33])
 let glow=M.halo(g,0,-.32,.01,4.75,0xff6714,.34)
 let stuff=grains(g,1900),grainset=Array.from({length:1900},()=>[rnd(),rnd(),rnd(),rnd()])
 let left=group(root,-3.695,0)
 D(left,0,3.348,0,.794,.97,steel,52,.209);D(left,0,4.137,0,.797,.625,dark);flange(left,4.45,.85)
 for(let x of [-.55,.55])D(left,x,1.97,-.18,.053,3.55,steel,12)
 let pile=heap(left,0,4.5,0,.773,.318,930)
 plaque(left,0,4.12,.814,1.41,.36,'NaHCO₃')
 pipework(root,[[-3.69,2.91,0],[-3.69,2.23,0],[-2.74,2.23,0]],.196,gold,s=>U(s.p,.02,.146))
 let out=pipework(root,[[2.69,2.22,0],[3.616,2.22,0],[3.616,1.51,0]],.254,dark)
 let bin=group(root,3.62,.22,0);D(bin,0,.305,0,.778,.61,steel);flange(bin,.603,.837)
 let product=heap(bin,0,.656,0,.743,.397,840)
 let drop=grains(bin,128)
 hit(bin,'接收槽','查看收集到的固体。','shot2',[.67,.64,.12,.45,-.35])
 let gas=pipework(root,[[1.432,3.39,0],[1.432,4.575,0],[3.38,4.575,-.42]],.13,aqua,s=>s.variant?0:U(s.p,.42,.606)+max(0,s.p-.61)*3)
 let sep=vessel(root,3.47,-.42,3.46,.497,1.01,aqua,'分水')
 for(let x of [3.13,3.77])D(root,x,1.85,-.68,.061,3.36,steel,12)
 pipework(root,[[3.47,4.7,-.42],[3.47,5.186,-.42],[-1.73,5.186,-.42],[-1.73,4.674,-.42]],.11,blue,s=>s.variant?0:U(s.p,.57,.78)+max(s.p-.78,0)*3)
 plaque(root,-1.72,4.56,-.23,1.98,.423,'CO₂  至碳化塔')
 hit(gas,'回气管','查看分水后回用的 CO₂ 路线。','shot3',[1.432,4.12,0,-.91,.1])
 let heater=group(root);B(heater,0,.84,0,4.271,.85,1.398,dark)
 for(let x of [-1.82,1.82])B(heater,x,.36,0,.32,.33,1.01,base)
 for(let i=-10;i<=10;i++)B(heater,i*.18,.83,.72,.073,.52,.032,hot)
 hit(heater,'加热区','点此切换是否供热。','valve',[-1.74,.788,.73,-.69,-.59])
 let vap=M.pack(g,new T.SphereGeometry(1,7,5),light(0xb5fcff,.54),Array(163).fill([0,0,0,0]))
 animate.push(s=>{let f=s.p,heat=s.variant?0:U(f,.16,.41),deg=s.variant?0:U(f,.37,.76),y=U(f,.675,.999)
 pile.scale.y=1-.98*U(f,.03,.67);product.visible=f>.672;product.scale.y=y+.01
 hot.emissive.setRGB(heat*.98,.149*heat,.016*heat);brick.emissive.setRGB(heat*.24,.035*heat,.01*heat);glow.material.opacity=heat*.43
 grainset.forEach(([x,d,u,c],i)=>{let t=f*1.64-x*.64,a=t*5.4-2.7,q=(.043+c*.054)*(1-deg*.129);if(t<0||t>1)q=0
 stuff.set(i,[a,-.508+d*.36+abs(sin(f*47+u*50))*.074,(u-.5)*1.38,q,q*.84,q*1.27,u+f*17,c*7,x*15,[0xe9edf4,0xd6dbea,0xffffff][i%3]])})
 stuff.instanceMatrix.needsUpdate=true
 drop.visible=y>0&&y<1;for(let i=0;i<128;i++){let t=(f*14+i*.637)%1;drop.set(i,[.18*sin(i),1.31-t*(.64-.34*y),.17*cos(i),.05,.046,.068,i,t,t*8])}drop.instanceMatrix.needsUpdate=true
 vap.visible=deg>0&&deg<1;for(let i=0;i<163;i++){let t=(f*5+i*.739+i*i*.00737)%1,q=sin(t*PI)*.038;vap.set(i,[lerp(-.99+2.62*((i*.782)%1),1.43,t*t),-.071+t*1.18,.4*sin(i)*(1-t),q,q*1.5,q])}vap.instanceMatrix.needsUpdate=true
 })
}
function account(){
 home=1.52;span=5.64;spanX=10.27;baseYaw=.018;basePitch=.262
 let piles=[]
 for(let i=0;i<3;i++){let x=(i-1)*3,g=group(root,x,.17)
 shadow(g,1.34,0,-.186);D(g,0,.02,0,1.327,.331,dark);flange(g,.199,1.34,.075);D(g,0,.291,0,1.248,.12,base)
 R(g,0,.114,0,1.332,.026,i===0?amber:led)
 plaque(g,0,.073,1.342,1.63,.318,['NaHCO₃','Na₂CO₃','CO₂'][i],['#a15720','#006d74','#24588a'][i])
 if(i!==2){D(g,0,.391,0,1.19,.107,steel,64,1.049);R(g,0,.46,0,1.18,.039,shine)
 piles.push(heap(g,0,.465,0,1.101,1.121,1384))
 }else{let tank=group(g,0,.341);glassbody(tank,.84,1.93);flange(tank,.133,.93);flange(tank,1.966,.93)
 D(tank,0,2.071,0,.55,.165,steel,48,.851)
 let piston=D(tank,0,.2,0,.792,.122,aqua),bar=D(tank,0,2,0,.091,1,steel)
 let chamber=D(tank,0,.14,0,.766,1,water(.36))
 for(let j=0;j<13;j++)box(tank,-.41,.32+.119*j,.756,j%3?.118:.212,.016,.012,black)
 let track=pipework(root,[[3,2.593,-.41],[3,3.79,-.41],[-2.987,3.79,-.41],[-2.987,3.31,-.41]],.087,aqua,s=>s.variant?0:U(s.p,.61,.99))
 plaque(root,-2.98,3.185,-.28,1.78,.409,'返回碳化工序')
 animate.push(s=>{let h=.025+1.41*(s.mass/336)*U(s.p,.11,.68);chamber.position.y=.213+h*.5;chamber.scale.y=h;piston.position.y=.238+h;bar.position.y=1.197+h*.5;bar.scale.y=1.95-h;track.material=s.variant?dark:aqua})
 }
 hit(g,['投料','纯碱','CO₂ 计量'][i],['查看反应前的干料。','近看生成的纯碱。','查看等温等压下的气体收集示意。'][i],'shot'+(i+1),[0,i===2?1.93:1.21,.73,i===2?.54:-.51,.8])
 }
 animate.push(s=>{let f=U(s.p,.11,.68),w=s.mass/168
 piles[0].scale.setScalar(Math.cbrt(w*(1-f))*.78);piles[1].scale.setScalar(Math.cbrt(w*f*106/168)*.78)})
}

;({碳化析晶:tower,制碱全景:world,盐水吸氨:absorb,过滤分流:split,煅烧制碱:fire,回用核算:account})[current().name]()
 aim=[0,home,0];wide=spanX;az=baseYaw;alt=basePitch;act(t=>animate.forEach(f=>f({p:t,variant:v,cut,mass})))
}