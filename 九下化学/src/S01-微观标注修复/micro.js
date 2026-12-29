// S01 | The entire model is a function of the same lesson time p.
const scope3D=(()=>{
const canvas=id('atoms'), overlay=id('calls'), panel=id('scope'), ctx=overlay.getContext('2d')
const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
gl.toneMapping=T.ACESFilmicToneMapping; gl.toneMappingExposure=1.04
const world=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,100), root=group(world),beads=group(root),water=group(root),filter=group(root),picker=new T.Raycaster()
world.environment=env;world.environmentIntensity=.47
put(world,new T.HemisphereLight(0xe1f6ff,0x6783ae,1.14))
put(world,new T.DirectionalLight(0xfff7e7,2.05),-4,7,4)
put(world,new T.DirectionalLight(0x7acfff,4.35),3,1,-5)
const types={
 Na:['Na⁺','钠离子','紫色球代表钠离子，带一个单位正电荷。',.57],
 Cl:['Cl⁻','氯离子','绿色球代表氯离子，带一个单位负电荷。',.66],
 G:['CO₂','二氧化碳分子','一个碳原子和两个氧原子排成一条直线。',1.02],
 A:['NH₃','氨分子','一个氮原子与三个氢原子相连，呈三角锥形。',.83],
 Am:['NH₄⁺','铵根离子','四个氢原子围绕中心的氮原子，整体带一个单位正电荷。',.84],
 Bc:['HCO₃⁻','碳酸氢根离子','三个氧原子与碳相连，其中一个氧还连着氢。',1.09],
 Car:['CO₃²⁻','碳酸根离子','三个氧原子围绕碳原子，整体带两个单位负电荷。',1.02],
 W:['H₂O','水分子','一个氧原子与两个氢原子相连，呈折线形。',.73]}
const materials={},colors={Na:0x9566fa,Cl:0x29c779,H:0xf5fbff,C:0x404857,O:0xeb4049,N:0x3179eb,bond:0xd4ecf4}
for(let [a,c] of Object.entries(colors))materials[a]=new T.MeshPhysicalMaterial({color:c,roughness:.24,metalness:.11,clearcoat:.47,clearcoatRoughness:.17,envMapIntensity:.89})
const sphere=new T.SphereGeometry(1,48,32)
function molecule(key){
 let g=new T.Group()
 function atom(a,x,y,z,r){let b=mesh(g,sphere,materials[a],x,y,z);b.scale.setScalar(r);return [x,y,z]}
 function link(q,d=[0,0,0]){rod(g,materials.bond,d,q,.099)}
 if(key==='Na'||key==='Cl')atom(key,0,0,0,types[key][3])
 else if(key==='G'){atom('C',0,0,0,.367);for(let s of [-1,1])link(atom('O',s*.718,0,0,.337))}
 else if(key==='W'){atom('O',0,0,0,.367);for(let s of [-1,1])link(atom('H',s*.438,-.34,0,.231))}
 else if(key==='A'||key==='Am'){
 atom('N',0,0,0,.408)
 for(let n=0;n<3;n++){let a=TAU*n/3;link(atom('H',.568*sin(a),-.213,.568*cos(a),.238))}
 if(key==='Am')link(atom('H',0,.604,0,.238))
 }else{
 atom('C',0,0,0,.358)
 for(let n=0;n<3;n++){let a=TAU*n/3,ox=atom('O',.67*sin(a),.67*cos(a),0,.327);link(ox)
 if(n===0&&key==='Bc')link(atom('H',.51,.836,0,.217),ox)}
 }
 return g
}
const models=Object.fromEntries(Object.keys(types).map(key=>[key,molecule(key)]))
const dim={};for(let a of ["H","O","bond"]){dim[a]=materials[a].clone();dim[a].transparent=true;dim[a].opacity=.37;dim[a].depthWrite=false}
const ambient=range(22,i=>{let a=models.W.clone();water.add(a);a.traverse(b=>{if(b.isMesh)b.material=dim[b.material===materials.H?'H':b.material===materials.O?'O':'bond']});a.scale.setScalar(.17+.11*(i%4)/3);return a})
const wire=new T.MeshStandardMaterial({color:0x8eb6c7,metalness:.74,roughness:.3})
let middle=group(filter)
for(let [l,r,part] of [[-4.95,-1.31,filter],[-1.31,1.31,middle],[1.31,4.95,filter]]){
 for(let i=0;i<8;i++)box(part,wire,(l+r)/2,-.07,-1.56+i*.445,r-l,.068,.067)
 for(let x=l;x<r;x+=.286)box(part,wire,x,-.053,0,.053,.052,3.22)
 for(let z of [-1.64,1.64])box(part,wire,(r+l)/2,-.06,z,r-l,.155,.12)
}
let yaw=0,pitch=0,mag=1,solo=false,parts=[],active=[],W=0,H=0,scale=1,msg='',hover=-1,focusId=0
function state(){return {yaw,pitch,mag,solo,focusId,time:canvas.dataset.time,parts:parts.map(o=>[o.i,o.key,...o.at.toArray()]),width:W,height:H}}
function resetPose(){yaw=pitch=0;mag=1;dirty=true}
function reset(){resetPose();solo=false;hover=-1;show('atomTip',false)}
function next(){let index=parts.findIndex(o=>o.i===track);if(parts.length)track=parts[(index+1)%parts.length].i;dirty=true}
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
 filter.visible=k===3&&!solo;middle.visible=!v
 water.visible=!solo&&k<4&&!(k===0&&!v&&t>.72)
 ambient.forEach((b,i)=>{let a=i*5.174;b.position.set(-5.24+(i*3.39%10.8)+.32*sin(a+t*5),-3.2+(i*1.41%6.5)+.21*cos(t*6+a),-2.3-(i%4)*.27);b.rotation.set(a+t*3,a*.7,t*4+i)})
 if(k===0&&v){
 let f=ease(t,.12,.35),g=ease(t,.69,.97)
 for(let i=0;i<3;i++){
 let x=(i-1)*3.07
 add(i*2,t<.275?'A':'Am',lerp(x-.36,x*.55,g),lerp(1.36-.48*f,.67,g),.55*sin(i+1)*(1-g),.97,1-g,0,1-g)
 add(i*2+1,'Cl',lerp(x+.34,x*.55,g),lerp(-1.56,-.77,g),cos(i)*(1-g),1,1-g)
 }
 msg=t<.275?'追踪氨中的氮，观察它进入哪种离子。':t<.69?'铵根和氯离子随母液流出。':'母液经进一步处理，析出氯化铵晶体。'
 }else if(k===1){
 for(let i=0;i<4;i++)add(i,i%2?'Cl':'Na',(i%2?1:-1)*3.18*(i<2?1:.77),i<2?1.3:-1.42,i===1||i===2?.44:-.59,1,1)
 if(!v)for(let i=0;i<3;i++){
 let u=ease(t,.126+i*.082,.581+i*.127)
 add(4+i,'A',lerp([-1.75,1.85,.13][i],[-1.08,1.35,-.14][i],u),lerp(2.38,[.64,.38,-1.83][i],u),sin(i*4)*.83,.96*ease(u,0,.16),1)}
 msg=v?'阀门关闭，盐水中没有新通入的氨。':t<.13?'氯化钠已饱和，盐水还能吸收氨吗？':'氨分子进入盐水并分散，省略部分反应。'
 }else if(k===2){
 let g=v?0:ease(t,.38,.73)
 for(let i=0;i<2;i++){
 let s=i?1:-1,u=v?0:ease(t,.12+.07*i,.48+.06*i),formed=u>.8
 add(i*4,'Na',...mix([s*3.46,-1.26,.55*s],[s*2.01,-1.43,.1],g),.96,1-g)
 add(i*4+1,formed?'Am':'A',...mix([s*1.46,1.42,-.51*s],[s*.98,1.31,.53*s],g),.99,1)
 add(i*4+2,'Cl',s*3.41,1.22,-.36*s,1,1)
 if(u>0)add(i*4+3,formed?'Bc':'G',s*lerp(1.24,.815,g),lerp(-2.43,-.43,u)-g*1.01,.45*s*(1-g),.835*ease(u,0,.15),1-g,-.4*s,1-g)
 }
 msg=v?'没有通入 CO₂，不能生成碳酸氢钠。':t<.38?'CO₂ 进入氨盐水，水也参与反应。':'Na⁺、HCO₃⁻ 析晶，NH₄⁺、Cl⁻ 留在溶液中。'
 }else if(k===3){
 let f=ease(t,.08,.59),g=v?0:ease(t,.79,.99)
 for(let i=0;i<3;i++){
 let leak=v&&i===1?ease(t,.17,.72):0,x=(i-1)*3.01,y=lerp(1.96,.85,f)-2.31*leak
 add(i*4,'Na',x-.66,y,.11,.82,0,0,0)
 add(i*4+1,'Bc',x+.52,y,.08,.717,0,-.33,0)
 for(let j=0;j<2;j++){
 let a=ease(t,.04+i*.062+j*.045,.556+j*.064+i*.076)
 add(i*4+2+j,j?'Cl':'Am',lerp(x+(j?.78:-.72),x*.76+(j?.61:-.61),g),lerp(.8,-1.63,a)+.36*sin(i*4+j)*(1-g),lerp(j?-1.24:1.31,.06,g),.685,1-g,0,1-g)}
 }
 msg=v?'滤层破损，部分晶粒也从破口漏下。':t<.79?'滤层截留晶粒，溶解的离子随液体通过。':'滤液另经处理，可析出氯化铵。'
 }else{
 decomposition(t)
 }
}


function decomposition(t){
 const overview=k===0,off=k===4&&v,start=overview?.71:k===4?.37:.11,end=overview?.93:k===4?.76:.68
 const f=off?0:ease(t,start,end),g=overview?ease(t,.22,.495):1,hot=off?0:ease(t,overview?.67:k===4?.16:.065,start+.11)
 const formed=f>.22,back=k===5&&!v?ease(t,.61,.99):0
 for(let i=0;i<2;i++){
 let s=i?1:-1
 let a=mix([s*3.23,-1,.42*s],[s*2.36,-.72,.22*s],g)
 add(i*2,'Na',...mix(a,[s*1.52,-1.28,.06],f),1,1-g+.35*hot*(1-f))
 let b=mix([s*1.15,1.18,-.39*s],[s*.97,-.72,.03],g)
 let target=i?[lerp(2.39,-2.07,back),1.34+1.05*sin(pi*back),.42]:[0,-1.19,.13]
 add(i*2+1,overview&&t<.265?'G':!formed?'Bc':i?'G':'Car',...mix(b,target,ease(f,.14,1)),.96,1-g+.4*hot*(1-f),s*.37,i?f:1-g)
 }
 if(formed)add(4,'W',lerp(-.28,-2.21,ease(f,.21,1))+4.64*back,lerp(.33,.98,ease(f,.21,1))-.75*sin(pi*back),.05,1.09*ease(f,.21,.48),1,.52)
 if(overview)msg=t<.265?'追踪钠和碳，省略氨、水及旁观离子。':!formed?'钠离子和碳酸氢根进入晶体。':'煅烧后，钠留在纯碱中，一部分碳随 CO₂ 离开。'
 else if(off)msg='没有加热，碳酸氢钠保持原样。'
 else if(k===5&&t>=.94)msg=(v?'未回收，下一批需外补 ':'回收一半的碳，下一批仍需外补 ')+(mass*88/168*(v?1:.5))+' g CO₂。'
 else msg=!formed?'观察两个碳酸氢根中的碳分别去了哪里。':'一个碳进入碳酸根，另一个随 CO₂ 逸出。'
}
function project(q){let a=q.clone().project(camera);return [(a.x+1)*W/2,(1-a.y)*H/2,a.z]}
// Formula locations belong to the lesson stage. Only the leader ends and rings follow the particles.
// [fraction of width, vertical edge, representative particle id]. Keep both species during transitions.
const productSlots={Na:[.134,1,0],Bc:[.814,1,3],Car:[.724,1,1],G:[.786,0,3],W:[.191,0,4]}
const slots=[
 [productSlots,{A:[.14,0,0],Am:[.14,0,0],Cl:[.854,1,5]}],
 {Na:[.104,0,0],Cl:[.898,0,1],A:[.50,0,4]},
 {Cl:[.095,0,2],Am:[.352,0,1],A:[.676,0,5],Na:[.096,1,0],G:[.863,1,7],Bc:[.444,1,3]},
 {Na:[.082,0,0],Bc:[.902,0,9],Am:[.135,1,2],Cl:[.885,1,11]},
 productSlots,productSlots
]
function labels(current){
 const c=ctx,zoom=scale*mag,fs=round(clamp(min(H*.069,W*.045),13,panel.classList.contains('pop')?33:22))
 c.clearRect(0,0,W,H)
 c.lineJoin=c.lineCap='round';c.font='bold '+fs+'px Arial,Microsoft YaHei';c.textAlign='center';c.textBaseline='middle'
 const points=active.map(b=>{const [x,y]=project(b.obj.getWorldPosition(V()))
 return {x,y,r:zoom*types[b.key][3]*b.obj.scale.x,b}})
 if(!solo)for(const a of points){
 if(a.b!==current&&a.b.i!==hover)continue
 let {x,y,r}=a;r+=fs*.32;c.strokeStyle=a.b===current?'#ffdc76':'#92e8ff';c.lineWidth=fs*.095
 c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()
 c.lineWidth=fs*.175
 for(let j of [0,pi]){c.beginPath();c.arc(x,y,r+fs*.22,j-.41,j+.23);c.stroke()}
 }
 const layout=k===0?slots[0][v]:slots[k],badges=[]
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
 let current=parts.find(a=>a.i===track);focusId=current?.i??-1
 active=solo?(current?[current]:[]):parts
 for(let a of active){
 let b=a.obj;b.visible=true;b.position.copy(solo?V():a.at);b.rotation.set(...a.rot);b.scale.setScalar(solo?1.88/types[a.key][3]:a.size)
 }
 let layout=k===3?10.6:k===4||k===5?8.25:9.63
 scale=solo?min(W/6.1,H/5.53):min(W/layout,H/(k===1?6.38:5.91))
 root.rotation.set(pitch+(k===3&&!solo?.21:0),yaw,0,'YXZ')
 camera.position.z=18
 camera.left=-(camera.right=W/(scale*mag*2));camera.bottom=-(camera.top=H/(scale*mag*2));camera.updateProjectionMatrix()
 gl.render(world,camera);labels(current)
 canvas.dataset.time=String(p);canvas.dataset.focus=current?.key||''
 const pending=k===1?'所选氨尚未进入盐水':k===2?'所选 CO₂ 尚未进入氨盐水':'所选水分子尚未生成'
 if(!current&&solo){ctx.fillStyle='#e1f3ff';ctx.textAlign='center';ctx.font='bold '+clamp(H*.072,14,26)+'px Microsoft YaHei';ctx.fillText(pending,W/2,H/2)}
 lit('molOne',solo);lit('molAll',!solo);txt('molAll',['物料去向','氨的分散','碳化析晶','滤层截留','受热分解','碳的去向'][k])
 txt('key',!current?pending+'，继续播放可跟踪。':solo?types[current.key][2]:msg)
 txt('pick',current?types[current.key][0]+'　⇄':'换一粒');id('pick').title=current?'追踪'+types[current.key][1]+'，点击换一粒':'更换追踪对象'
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

