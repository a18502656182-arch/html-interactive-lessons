const saltNames=['NaCl','KCl','NH₄Cl','KNO₃','Na₂CO₃'],tints=['#fca94d','#66d295','#b7a1ff','#68dcff','#70d4f8']
const curves=[[35.7,35.8,36,36.3,36.6,37,37.3,37.8,38.4,39,39.8],[27.6,31,34,37,40,42.6,45.5,48.3,51.1,54,56.7],[29.4,33.3,37.2,41.4,45.8,50.4,55.2,60.2,65.6,71.3,77.3],[13.3,20.9,31.6,45.8,63.9,85.5,110,138,169,202,246],[7,12,21,37,49,47]]
const sol=(i,t)=>{let a=curves[i],j=clamp(floor(t/10),0,a.length-2);return lerp(a[j],a[j+1],clamp(t/10-j))},num=(a,d=2)=>Number(a.toFixed(d)),grams=x=>num(x)+' g',percent=x=>num(x*100)+'%',ratio=(s,w)=>percent(s/(s+w))
function dial(name,lo,hi,init,unit='',step=1){
 let lab=el('label',name,id('extra'));lab.className='reg'
 let a=el('input','',lab);a.type='range';a.min=lo;a.max=hi;a.step=step;a.value=init
 let b=el('output',init+unit,lab);if(!extra.slides){extra.slides=[];choice=[]
 extra.restore=arr=>{if(!Array.isArray(arr))return;extra.slides.forEach((s,i)=>{if(arr[i]!=null)s.set(arr[i])})}}
 let i=extra.slides.length
 function set(n){
   a.value=n
   b.textContent=a.value+unit
   choice=choice.slice()
   choice[i]=+a.value
   extra.onDial?.()
   dirty=true
 }
 a.oninput=()=>{halt();set(+a.value)}
 extra.slides.push({set});set(init)
 let get=()=>+a.value;get.input=a;get.set=set;return get
}
function stages(t,list){let n=list.length-1,u=t*n,i=min(n-1,floor(u));return lerp(list[i],list[i+1],ease(u-i))}
function crystals(a,r,y,fn,needle=false,m=snow,n=163){
 let seeds=range(n,i=>[rand(),rand(),rand(),rand(),rand()]),b=seedMesh(a,n,m,needle?new T.CylinderGeometry(.38,.53,1,6):new T.BoxGeometry())
 b.b.castShadow=true
 act(t=>{let f=clamp(fn(t));b.update(i=>{let [s,u,v,z,h]=seeds[i],x=sqrt(s)*r,u0=u*TAU,l=ease(f,v*.72,min(.999,.18+v*.82)),w=(.092+.16*z)*l
 return [x*sin(u0),y+.04+w*(needle?1.46:.48)+f*(1-s)*h*.45,x*cos(u0),w*(needle?.41:1),w*(needle?4:.93),w*(needle?.5:1),needle?z*.94:h*3,u0,needle?2*h-1:s*3]})})
 return b.b
}
function falling(a,x,y,z,down,fn,m=snow,width=.41){
 let b=seedMesh(a,87,m,cube),seeds=range(87,i=>[rand(),rand(),rand(),rand()])
 act(t=>b.update(i=>{let [r,w,h,d]=seeds[i],f=fn(t),u=(f*3.7+r)%1,s=(f>0&&f<1)?.046+.055*d:0;return [x+(w-.5)*width,y-down*u*u,z+(h-.5)*width,s,s,s,u,d,w*3]}))
}
function stream(a,pts,fn,m=glassMat(.53,0xbbe8fc),r=.069){
 let g=group(a),q=tube(g,m,pts,r,48);q.renderOrder=12
 let path=new T.CatmullRomCurve3(pts.map(q=>V(...q))),b=seedMesh(g,16,glassMat(.49),ballG);b.b.renderOrder=13
 act(t=>{let f=fn(t);g.visible=f>.001&&f<.999;b.update(i=>[...path.getPoint((f*3+i/16)%1).toArray(),r*1.18])});return g
}
function vapor(a,y,r,fn,n=68){
 let seeds=range(n,()=>[rand(),rand(),rand(),rand()]),m=mat(0xfbffff,.01,.69,{transparent:true,opacity:.14,depthWrite:false})
 let b=seedMesh(a,n,m,ballG);b.b.renderOrder=18
 act(t=>{let f=fn(t);b.update(i=>{let [s,x,z,l]=seeds[i],u=(s+3*t)%1,w=f*(.08+.106*l)*sin(pi*u);return [r*(x-.5)*1.75+.17*sin(14*t+i),y+u*1.59,(z-.5)*r*1.42,w,w*1.71,w]})})
}
function stir(a,r,h,prog=t=>t){
 let pivot=group(a,0,.215,0),rod0=stirred(pivot,r*.44,0,0,h);rod0.rotation.z=-.139
 act(t=>pivot.rotation.y=TAU*(.16+prog(t)*3.47));return rod0
}
function waterFill(a,r,height,fn,tint=0xaadbec,op=.31,baseY=.135){
 let li=fluid(a,r,height,tint,op,baseY)
 act(t=>{let f=fn(t);li.a.visible=f>.001;li.a.scale.y=max(.001,f)})
 return li
}
function spatula(o,x,y,z,fn,len=2.91,m=powder){
 let g=group(o,x,y,z);ball(g,chrome,0,0,0,.68,.128,.425);cy(g,steel,len*.41,0,0,.067,len*.59,'x');grip(g,len*.87,0,0,.141,len*.51,green).rotation.z=-pi/2
 let load=bed(g,.388,.113,63,m,.084);act(t=>{let u=fn(t);g.rotation.x=u*1.07;load.scale.setScalar(max(.001,1-u))})
 return g
}
function tempProbe(a,x,y,z,len,get){
 let g=group(a,x,y,z);cy(g,glassMat(.37),0,len*.5,0,.102,len);ball(g,red,0,.061,0,.131,.168,.131)
 let bar=cy(g,red,0,.1,0,.05,1);box(g,ivory,0,len*.55,-.101,.31,len*.87,.027)
 for(let i=0;i<=20;i++)box(g,black,.107,len*(.13+i*.041),.016,i%5?.048:.107,.013,.014)
 act(t=>{bar.scale.y=len*(.13+.0082*get(t));bar.position.y=bar.scale.y*.5})
 return g
}
function flask(o,x,y,z,r,h){
 let g=group(o,x,y,z)
 lathe(g,glassMat(.15),0,0,0,[[0,0],[r*.86,0],[r,.09],[r,.24],[r*.329,h*.709],[r*.327,h],[r*.369,h+.04],[r*.279,h+.04]]).renderOrder=10
 hoop(g,glassMat(.51),0,h,0,r*.333,.044);hoop(g,glassMat(.38),0,.081,0,r*.972,.047)
 contact(g,0,.011,0,r*3.2,r*3.2);return g
}
function solutionMicro(kind,get,mode='分散',size=8){
 extra.micro=t=>{
 let a=kind==='K'?'K':kind==='Cu'?'Cu':'Na',b=a==='K'?'N3':a==='Cu'?'S4':'Cl',particles=[],u=clamp(get(t))
 for(let j=0;j<size;j++)for(let d=0;d<2;d++){
 let i=2*j+d,col=i%4,row=floor(i/4),q=ease(u,j/size,(j+1)/size),s=(col+row)%2?b:a,theta=i*2.4
 let x=(col-1.5)*.86,y=(row-(size/4-.5))*.86
 particles.push([s,lerp(x,(i%5-2)*1.62+.34*sin(theta+6*t),q),lerp(y,(floor(i/5)-1.34)*1.19+.32*cos(theta+t*7),q),lerp(-.21,.91*sin(theta+4*t),q),s==='N3'||s==='S4'?.68:.94,q*.94,theta,q*.68])
 }
 return {title:mode,text:u<.02?'正负离子有序排列。':u<.98?'同时观察晶体与分散在水中的离子。':'离子分散在水中，水分子淡色显示。',wet:true,keys:[a,b],particles}
 }
}
function curveBoard(o,x,y,z,w,h,which,readT,top=250,limit=100,plot=false){
 let box0=group(o,x,y,z);box(box0,navy,0,0,0,w+.24,h+.24,.173,.099)
 let c=cvs(1120,710),ctx=c.getContext('2d'),q=decal(box0,c,0,0,.091,w,h)
 for(let d of [-1,1])for(let s of [-1,1])screw(box0,d*(w*.5+.04),s*(h*.5+.04),.095,.04,'z')
 let last=''
 act(t=>{let temp=readT(t),kk=temp+'-'+only;if(last===kk)return;last=kk
 let g=ctx;g.fillStyle='#0d2637';g.fillRect(0,0,1120,710);g.lineWidth=2;g.strokeStyle='#34505e';g.font='bold 32px Arial, Microsoft YaHei';g.textAlign='center'
 let X=x=>100+9.44*100*x/limit,Y=y=>607-486*y/top
 for(let i=0;i<=5;i++){
 let a=X(limit*i/5),b=Y(top*i/5);g.strokeStyle='#406073';g.lineWidth=2;g.beginPath();g.moveTo(a,114);g.lineTo(a,607);g.moveTo(100,b);g.lineTo(1044,b);g.stroke()
 g.fillStyle='#cdf1f5';g.fillText(num(i*top/5,2),50,b+10);g.fillText(i*limit/5,a,652)}
 g.fillText('温度 / ℃',951,694);g.fillText('溶解度 / g',141,63)
 for(let [idx,n] of which.entries()){
 g.fillStyle=g.strokeStyle=tints[n];g.lineWidth=7;g.fillText(saltNames[n],368+idx*189,65)
 g.beginPath();let end=plot?temp:limit
 for(let i=0;i<=end;i++)g.lineTo(X(i),Y(sol(n,i)));g.lineTo(X(end),Y(sol(n,end)));g.stroke()
 for(let i=0;i<=end;i+=10){g.beginPath();g.arc(X(i),Y(sol(n,i)),6,0,TAU);g.fill()}
 g.beginPath();g.arc(X(temp),Y(sol(n,temp)),12,0,TAU);g.fill()
 }
 g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.moveTo(X(temp),115);g.lineTo(X(temp),608);g.stroke();g.setLineDash([]);q.material.map.needsUpdate=true})
 return box0
}
function seascape(w,h,y,az0,alt0,dusk=false){
 let o=sceneRoot;wide=w;span=h;aim=[0,y,0];az=az0;alt=alt0;extra.quiz=[current().test,current().yes,current().no,current().why];extra.duration=7.4
 let sky=inkTex(1600,800,(c,W,H)=>{
 let b=c.createLinearGradient(0,0,0,H)
 ;(dusk?['#305782','#aad4de','#ecddd4','#4d8299']:['#317da1','#acddec','#e7e9c8','#33798e']).forEach((q,i)=>b.addColorStop([0,.27,.43,1][i],q))
 c.fillStyle=b;c.fillRect(0,0,W,H)
 for(let i=0;i<240;i++){let x=rand()*W,y=rand()*250,g=c.createRadialGradient(x,y,1,x,y,86);g.addColorStop(0,'#fffde725');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-90,y-90,180,180)}})
 scene.background=sky;extra.sky=sky;scene.environmentIntensity=.81;R.toneMappingExposure=.94;key.position.set(-7,11,4);key.intensity=2.76
 let waterMat=mat(dusk?0x3b8091:0x107686,.19,.355,{bumpScale:.026,bumpMap:rough,side:T.DoubleSide})
 let g=new T.PlaneGeometry(100,96,168,148);g.rotateX(-pi/2)
 let sea=mesh(o,g,waterMat,0,-.16,0);sea.castShadow=false;let a=g.attributes.position
 act(t=>{for(let i=0;i<a.count;i++){let x=a.getX(i),z=a.getZ(i);a.setY(i,.056*sin(x*2+z*2.16+2*sin(z*.79+x*1.12+7*t)-19*t)+.046*cos(z*4.7+24*t+x*2.5+1.7*cos(x*2.22-z*.19))+.024*sin(x*8-z*5+33*t))}a.needsUpdate=true;g.computeVertexNormals()})
 for(let i=0;i<42;i++){let x=i*2.36-50,h=1.1+2.6*rand();let hill=mesh(o,new T.DodecahedronGeometry(1,2),mtl(i%2?0x4f797a:0x305865),x,-.66,-17-8*rand());hill.scale.set(2+rand()*4,h*.87,4.61);hill.rotation.y=rand()*3;hill.rotation.z=.44*rand()-.22}
 return o
}
function building(o,x,y,z,w,h,d,m=milk,roof=teal){
 let b=group(o,x,y,z);box(b,m,0,h*.5,0,w,h,d,.028)
 for(let i of [-1,1]){
 box(b,roof,0,h+d*.091,i*d*.251,w+.16,.092,d*.59,.011).rotation.x=i*.315
 for(let j=0;j<4;j++){box(b,navy,(j-1.5)*w/4,h*.58,i*(d/2+.012),w*.169,h*.34,.03);box(b,paper,(j-1.5)*w/4,h*.58,i*(d/2+.034),.018,h*.352,.022)}}
 box(b,iron,w/2+.01,h*.37,0,.029,h*.74,d*.53)
 for(let i=-3;i<=3;i++)box(b,brass,w/2+.03,h*(.4+i*.08),0,.018,.021,d*.53)
 return b
}
function basin(o,x,y,z,w,d,clr,level,solid,m=snow){
 let a=group(o,x,y,z);box(a,mtl(0xb8bbac),0,-.07,0,w,.155,d)
 let l=box(a,mat(clr,.23,.22,{roughnessMap:rough}),0,.084,0,w-.11,.14,d-.11)
 for(let s of [-1,1]){box(a,ivory,0,.147,s*d*.5,w+.114,.31,.13,.022);box(a,ivory,s*w*.5,.147,0,.137,.31,d,.022)}
 let data=range(275,()=>[rand(),rand(),rand(),rand()]),salt=seedMesh(a,275,m,cube)
 act(t=>{let f=clamp(solid(t));l.position.y=.164*level(t)-.045
 salt.update(i=>{let [r,z,h,b]=data[i],s=ease(f,h*.76,.23+.76*h)*(.12+.156*b)
 return [(r-.5)*(w-.3),.039+.139*f+b*.12,(z-.5)*(d-.3),s,s*.79,s,h,b*2,r]})})
 return a
}
function turbine(o,x,y,z,speed=1){
 let a=group(o,x,y,z);cy(a,orange,0,.36,0,.232,.77);cy(a,paper,0,1.93,0,.149,3.24,'y',.084);box(a,ivory,0,3.61,0,.38,.29,.67,.081)
 let rotor=group(a,0,3.61,.397);ball(rotor,milk,0,0,.038,.176,.176,.241)
 for(let j=0;j<3;j++){let g=group(rotor);g.rotation.z=j*TAU/3;rod(g,paper,[0,.088,0],[.073,.51,0],.044,.119);rod(g,paper,[.073,.51,0],[-.041,1.59,0],.119,.021);rod(g,red,[-.041,1.59,0],[-.059,1.7,0],.024,.018)}
 act(t=>rotor.rotation.z=-t*speed*TAU*1.63);return a
}
function truck(o,x,y,z){
 let g=group(o,x,y,z);box(g,graphite,0,.205,0,1.51,.173,.66,.028);box(g,orange,.5,.48,0,.48,.55,.69,.067);box(g,navy,.506,.58,0,.5,.223,.703,.047)
 for(let d of [-1,1]){
 for(let i of [-1,1]){cy(g,rubber,i*.48,.166,d*.32,.174,.122,'z');cy(g,steel,i*.48,.166,d*.389,.082,.031,'z')}
 box(g,teal,-.251,.431,d*.331,.953,.332,.046)}
 for(let i of [-1,1])box(g,teal,-.251+i*.466,.431,0,.046,.332,.653)
 bed(g,.289,.556,57,snow,.071);return g
}

function scales(o,x,y,z,amt,goal,material=snow){
 let g=group(o,x,y,z);plate(g,0,0,7.89,2.55,teal)
 box(g,ivory,0,.449,0,6.94,.392,1.88,.186)
 for(let d of [-1,1]){grip(g,d*2.91,.239,.94,.152,.32,iron).rotation.x=pi/2;cy(g,steel,d*.45,1.35,0,.078,1.56)}
 box(g,navy,0,1.36,0,.56,1.6,.56,.12);disk(g,0,2.1,.07,.257)
 let beam=group(g,0,2.13,0)
 for(let dy of [-.14,.1])box(beam,brass,0,dy,0,6.39,.119,.22,.047)
 for(let i=-6;i<=6;i++)box(beam,steel,i*.456,-.012,0,.063,.276,.22,.021)
 for(let d of [-1,1]){cy(beam,steel,d*3.26,0,0,.065,.98,'x');grip(beam,d*3.58,0,0,.148,.239,iron).rotation.z=pi/2}
 let gauge=group(g,0,2.18,.216)
 for(let n=0;n<35;n++){let u=(n-17)*.014;box(gauge,navy,sin(u)*1.56,cos(u)*1.56,0,.023,n%5===2?.186:.102,.032).rotation.z=-u}
 let face=mesh(gauge,new T.RingGeometry(1.42,1.71,80,1,pi*.41,pi*.18),ivory,0,0,-.034)
 box(beam,red,0,.763,.276,.044,1.618,.045)
 // The pointer is attached to the beam. Magnify a small imbalance for projection.
 let angle=t=>.113*clamp((amt(t)-goal)/.62,-1,1)
 act(t=>beam.rotation.z=angle(t))
 for(let d of [-1,1]){
 let a=group(g,d*2.39,2.11,0);cy(a,chrome,0,.32,0,.119,.64)
 lathe(a,steel,0,.636,0,[[0,0],[.78,0],[1.198,.26],[1.198,.308],[.78,.044],[0,.044]])
 hoop(a,chrome,0,.919,0,1.19,.03);box(a,paper,0,.737,0,1.66,.019,1.33,.009)
 if(d<0){let b=bed(a,.617,.751,188,material,.088);act(t=>b.scale.setScalar(Math.cbrt(max(.000001,amt(t)/goal))))
 runPart(a,'左物',1,0,0,-72,-52)}
 else{let weight=cy(a,brass,0,1.02,0,.469,.532);grip(a,0,1.38,0,.209,.228,brass);hoop(a,chrome,0,1.236,0,.473,.024)
 label(a,grams(goal),0,1,.481,.649,.197,'#1b3842');select(weight,'右盘砝码','点按改变称量目标条件。')}
 act(t=>a.position.y=2.13+d*2.39*sin(angle(t)))
 }
 let slide=group(g,0,.751,1.06);box(slide,steel,0,0,0,3.76,.269,.172,.03)
 for(let i=0;i<=40;i++)box(slide,black,-1.66+i*.083,.04,.097,.012,i%5?.075:.178,.011)
 box(slide,navy,-1.66,0,.107,.136,.38,.084,.029)
 return g
}
function graduate(o,x,y,z,r,h,capacity,get,m=0x73bad7){
 let a=group(o,x,y,z);cy(a,glassMat(.59),0,.114,0,r*1.71,.229,'y',r*1.71,6);cy(a,teal,0,.231,0,r*1.27,.068)
 let body=vial(a,0,.249,0,r,h,'plain'),len=h*.839
 let li=waterFill(body,r*.946,len,t=>get(t)/capacity,m,.49)
 curved(body,r+.012,.16+len*.5,len,r*1.84,(c,W,H)=>{
 let step=capacity===50?50:25;c.fillStyle='#112d3a';c.strokeStyle='white';c.lineWidth=9
 for(let i=1;i<=step;i++){let y=H-(H-12)*i/step;c.fillRect(76,y,i%5?211:411,7)
 if(i%5===0){c.font='bold 171px Arial';c.strokeText(''+i*capacity/step,518,max(145,y+52));c.fillText(''+i*capacity/step,518,max(145,y+52))}}
 c.font='bold 124px Arial';c.fillText('mL',556,H*.977)},-.167)
 let target=group(body);hoop(target,red,0,0,0,r+.021,.018);act(t=>{target.position.y=.135+len*get(t)/capacity;target.visible=!only})
 return a
}
function weighPaper(a,x,y,z,f){
 let g=group(a,x,y,z);box(g,paper,0,0,0,1.56,.032,1.11,.013)
 for(let d of [-1,1])box(g,paper,0,.072,d*.64,1.56,.027,.241,.01).rotation.x=-d*.67
 let pile=bed(g,.442,.063,65,snow,.071)
 act(t=>{g.rotation.z=f(t);pile.scale.setScalar(max(.001,1-f(t)))})
 return g
}
function saltBowl(o,x,y,z,r,water,m=snow,qty=t=>1){
 let a=group(o,x,y,z)
 let wall=lathe(a,ivory,0,0,0,[[0,0],[r*.45,0],[r*.66,.138],[r*.83,.333],[r,.766],[r,.822],[r*.94,.822],[r*.78,.386],[r*.59,.194],[0,.106]])
 hoop(a,milk,0,.822,0,r*.983,.049);contact(a,0,.005,0,r*3,r*2.7)
 let fill=cy(a,glassMat(.49,0xb6e7ee),0,.333,0,r*.73,.41)
 act(t=>{let u=clamp(water(t));fill.visible=u>.01;fill.position.y=.198+.509*u;fill.scale.set(.83+.44*u,.25,.83+.44*u)})
 crystals(a,r*.55,.15,qty,false,m);return a
}
function fineFilter(o,x,y,z,r=1){
 let a=group(o,x,y,z);lathe(a,glassMat(.27),0,0,0,[[.076,-1.21],[.124,-1.21],[.124,0],[1.41,1.75],[1.339,1.75],[.082,0]])
 hoop(a,glassMat(.57),0,1.76,0,1.384,.046);lathe(a,paper,0,0,0,[[.05,.14],[1.236,1.631],[1.194,1.637],[.04,.189]]).material.side=T.DoubleSide
 hoop(a,iron,0,1.347,0,1.135,.046);cy(a,chrome,1.489,1.347,0,.066,.753,'x');grip(a,1.897,1.34,0,.156,.369,navy)
 a.scale.setScalar(r);return a
}

