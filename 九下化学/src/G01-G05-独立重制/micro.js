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

const coords={}
const types={
 W:['H₂O','水分子','红色为氧，白色为氢。',.72],
 G:['CO₂','二氧化碳','一个碳原子连接两个氧原子。',1],
 O2:['O₂','氧气','由两个氧原子构成。',.84],
 H2:['H₂','氢气','由两个氢原子构成。',.74],
 CO:['CO','一氧化碳','一个碳原子和一个氧原子。',.85],
 E:['e⁻','电子','定向移动形成电流。',.19]
}
const pigments={Cu:0xe77939,Ag:0xf4f3fc,Al:0xccd8fa,Mg:0xb597fc,Zn:0x73b1cc,Fe:0x8c96a6,Sn:0x80b5bc,Au:0xffba22,C:0x434855,O:0xf2393c,H:0xfdefff,CuI:0x168bff,AgI:0xf3e6bf,AlI:0xd5adff,MgI:0xbba4fb,ZnI:0x62ead1,FeI:0x91e197,HI:0xffffee,E:0xffe355,bond:0xb2c9db}
const colors=pigments,matMap={}
for(const [i,n] of Object.entries({Cu:'铜',Ag:'银',Mg:'镁',Al:'铝',Fe:'铁',Sn:'锡',Zn:'锌',Au:'金',C:'碳',O:'氧',H:'氢'})){
 types[i]=[i,n+'原子','以单个球标出'+n+'元素的位置。',.46]
 if(colors[i+'I'])types[i+'I']=[i+(i==='Al'?'³':i==='Ag'||i==='H'?'':'²')+'⁺',i==='Fe'?'亚铁离子':n+'离子','只表示离子种类与电荷，省略溶剂化结构。',.4]
}
for(const [a,c] of Object.entries(colors)){
 const metal=['Cu','Au','Sn','Fe','Zn'].includes(a)
 matMap[a]=new T.MeshPhysicalMaterial({color:c,roughness:a==='Mud'?.86:a==='Oil'?.12:.235,metalness:metal?.78:.095,clearcoat:a==='Mud'?0:.42,clearcoatRoughness:.2,envMapIntensity:metal?1.38:.86})
}
const sphere=new T.SphereGeometry(1,32,20),stone=new T.DodecahedronGeometry(1,0)
function molecule(key){
 let g=new T.Group()
 function atom(a,x,y,z,r){let b=mesh(g,a==='Mud'?stone:sphere,matMap[a],x,y,z);b.scale.setScalar(r);return [x,y,z]}
 function link(a,b=[0,0,0],r=.088){rod(g,matMap.bond,a,b,r)}
 if(['O2','CO','H2'].includes(key)){let h=key==='H2',r=h?.29:.39;link(atom(key[0],-r,0,0,r),atom(key==='CO'?'O':key[0],r,0,0,r))}
 else if(key==='W'){atom('O',0,0,0,.367);for(let s of [-1,1])link(atom('H',s*.438,-.34,0,.231))}
 else if(key==='G'){atom('C',0,0,0,.35);for(let s of [-1,1])link(atom('O',s*.71,0,0,.332))}
 else atom(key,0,0,0,types[key][3])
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
 let {title,text,wet,keys,particles}=extra.micro(t)
 topic=title;msg=text;water.visible=!!wet&&!solo
 keys.forEach((s,i)=>slots[s]=[[.18,.82,.18,.82,.5,.5][i],i===2||i===3||i===5?1:0,i])
 particles.forEach((q,i)=>add(i,...q))
 filter.visible=false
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
 const pending="请换一粒追踪"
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

