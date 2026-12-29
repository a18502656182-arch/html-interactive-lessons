const id=n=>document.getElementById(n),el=(t,s='',par)=>{let b=document.createElement(t);b.textContent=s;par?.append(b);return b},btn=(par,t,f)=>{let b=el('button',t,par);b.onclick=f;return b},on=(n,f)=>id(n).onclick=f,txt=(n,t)=>{if(id(n).textContent!==t)id(n).textContent=t},show=(n,a)=>id(n).hidden=!a,lit=(n,a)=>id(n).classList.toggle('on',a),viewBox=o=>o.getBoundingClientRect()
const stills=JSON.parse(id('stills').textContent),smooth=x=>clamp(x)**2*(3-2*clamp(x)),ease=(x,a=0,b=1)=>smooth((x-a)/(b-a)),range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),col=(c)=>new T.Color(c)
let k=0,v=0,p=0,run=false,rate=1,dirty=true,sceneRoot,acts=[],pins=[],hits=[],aim,span,wide,az,alt,cx,cy0,cz,zoom,view=0,labels=true,only=false,scope=true,pure=false,lens=false,spinning=false,split=false,fraction=.5,choice=0,track=0,notes=[],drag=null,kit,stamp=0,saved,old=false,ready=false,sideW,rect,phase=0,camPose,extra={},lastTime=performance.now()
const current=()=>book[k],opt=()=>extra.option?.()??current().opts[v],act=f=>acts.push(f), hotspot=(o,name,hint,fn,slide=false)=>{o.userData.hot={name,hint,fn,slide};hits.push(o);return o}
function pin(o,name,x,y,z,dx,dy,fn,sel=false){
 let b=btn(id('hot'),name,()=>{if(!b.shifted)fn()});b.classList.toggle('sel',sel);b.setAttribute('aria-label',name)
 pins.push({o,name,b,loc:V(x,y,z),dx,dy})
 return b
}
const wine=paint(0x982521),mtl=(c,r=.46)=>mat(c,.04,r),milk=paint(0xf3eee0),navy=paint(0x183944),green=paint(0x126458),copper=metal(0xce7944,.28),aqua=paint(0x238cb0),paper=mtl(0xf6f5eb),snow=mat(0xfffef7,.02,.59,{roughnessMap:rough,bumpMap:rough,bumpScale:.006}),powder=mat(0xfffcf1,.09,.327,{roughnessMap:rough}),soil=mat(0x654331,.02,.84,{bumpMap:rough,bumpScale:.043}),dropGold=new T.MeshPhysicalMaterial({color:0xffad14,roughness:.15,metalness:.25,clearcoat:1,transparent:true,opacity:.84,envMapIntensity:1.45})
let keep=new Set([cube,ballG,rough,brush,env,ao,ao.map,oak,oak.map,...[steel,chrome,iron,gold,brass,cu,cud,black,base,rubber,ivory,navy,green,milk,copper,aqua,paper,snow,powder,soil,dropGold]])
function dispose(){
 if(!sceneRoot)return
 if(extra.sky)extra.sky.dispose();scene.remove(sceneRoot)
 let done=new Set()
 sceneRoot.traverse(o=>{if(o.isInstancedMesh)o.dispose();for(let a of [o.geometry,o.material?.map,o.material])if(a&&!keep.has(a)&&!done.has(a)){a.dispose();done.add(a)}})
 geo.clear()
}
function lathe(o,m,x,y,z,pts,n=96){
 return mesh(o,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),n),m,x,y,z)
}
function hoop(o,m,x,y,z,r,d){return ring(o,m,x,y,z,r,d,'y')}
function inkTex(w,h,draw){let a=cvs(w,h),ct=a.getContext('2d');draw(ct,w,h);let t=tex(a);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
function card(o,x,y,z,w,h,str,bg='#f7f4e9',fg='#173341',size=.54){
 let m=inkTex(1024,round(1024*h/w),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold '+H*size+'px Arial,Microsoft YaHei';c.fillText(str,W/2,H*.54,W*.93)})
 return mesh(o,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,transparent:true,toneMapped:false}),x,y,z)
}
function curved(o,r,y,h,w,fn,rot=0){
 let t=inkTex(1024,max(128,round(h/w*1024)),fn),m=mat(0xffffff,.02,.5,{transparent:true,map:t,side:T.FrontSide,alphaTest:.3})
 let a=mesh(o,new T.CylinderGeometry(r,r,h,96,1,true,rot-w/(2*r),w/r),m,0,y,0)
 a.renderOrder=14;return a
}
function plate(o,x,z,w,d,clr=navy,y=0){
 let a=group(o,x,y,z)
 for(let b of [-1,1])for(let e of [-1,1]){cy(a,rubber,b*(w*.5-.23),.065,e*(d*.5-.19),.144,.123);screw(a,b*(w*.5-.215),.265,e*(d*.5-.184),.068)}
 box(a,clr,0,.184,0,w,.198,d,.07);box(a,brass,0,.147,0,w+.004,.028,d+.004,.014)
 contact(a,0,.007,0,w*1.4,d*1.66);return a
}
function seedMesh(o,n,mat0,form,gen){
 let b=new T.InstancedMesh(form,mat0,n),obj=new T.Object3D();b.frustumCulled=false;put(o,b)
 function set(i,x,y,z,r,h=r,d=r,a=0,t=0,l=0){obj.position.set(x,y,z);obj.rotation.set(a,t,l);obj.scale.set(r,h,d);obj.updateMatrix();b.setMatrixAt(i,obj.matrix)}
 function update(f){for(let i=0;i<n;i++)set(i,...f(i));b.instanceMatrix.needsUpdate=true}
 if(gen)update(gen);return {b,update}
}
function glassMat(op=.18,tint=0xe6fbff,edge=.68){
 let m=new T.MeshPhysicalMaterial({color:tint,roughness:.086,metalness:.46,clearcoat:1,clearcoatRoughness:.04,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.56})
 m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.3);
 diffuseColor.a=clamp(diffuseColor.a+${edge.toFixed(3)}*rim+max(0.,max(outgoingLight.r,outgoingLight.b)-1.)*.26,0.,.96);
 outgoingLight=mix(outgoingLight,vec3(.068,.18,.208),rim*.57);
 #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>String(edge);return m
}
function vial(o,x,y,z,r,h,kind='beaker',title=''){
 let a=group(o,x,y,z),test=kind==='tube',cup=kind==='cup',g=glassMat(cup?.119:.14),rim=glassMat(.56),dy=test?r*.94:.105
 let prof=test?range(14,i=>[r*sin(i*pi/26),r*(1-cos(i*pi/26))]):[[0,0],[r*.9,0],[r*.971,.014],[r,.066],[r,.105]]
 prof.push([r,h-.08],[r*1.01,h-.054],[r*1.04,h-.033],[r*1.04,h],[r*.974,h+.017],[r*.95,h-.029])
 let walls=lathe(a,g,0,0,0,prof);walls.renderOrder=10;walls.castShadow=false
 hoop(a,rim,0,h,0,r*1.008,.036).renderOrder=11
 if(!test){cy(a,rim,0,.072,0,r*.986,.136).renderOrder=3;hoop(a,rim,0,.032,0,r*.954,.038).renderOrder=11;contact(a,0,.008,0,r*3.2,r*3.15)}
 if(cup){
 for(let i=0;i<42;i++){let u=i*TAU/42;let rib=cy(a,glassMat(.21),r*sin(u),.25,r*cos(u),.035,.32);rib.renderOrder=11}
 for(let q of [h-.076,.17,.44])hoop(a,brass,0,q,0,r+.009,q>.5?.027:.014)
 let hdl=tube(a,glassMat(.52),[[r-.05,h*.82,0],[r+.545,h*.85,0],[r+.885,h*.695,0],[r+.81,h*.45,0],[r+.44,h*.302,0],[r-.05,h*.237,0]],.137,100);hdl.renderOrder=8
 for(let f of [.82,.237])cy(a,brass,r+.012,h*f,0,.181,.145,'x')
 }else if(kind!=='plain'&&!test){
 let unit=test?1.045:1.24
 curved(a,r*1.013,h*.52,h*.73,r*unit,(c,W,H)=>{
 c.textBaseline='middle';c.fillStyle='#173b49';c.strokeStyle='#ffffff';c.lineWidth=7
 for(let i=0;i<=20;i++){let Y=H*(test?(.94-i*.042):(.96-i*.036)),big=i%5===0;c.fillRect(35,Y,big?300:140,big?13:7)
 if(big&&i){c.font='bold 105px Arial';let n=(test?5:title==='20'?20:100)*i/20;c.strokeText(String(+n.toFixed(1)),390,Y);c.fillText(String(+n.toFixed(1)),390,Y)}}
 c.font='bold 88px Arial';c.fillText('mL',405,H*.96)},-.69)
 if(!test){let sp=group(a);sp.rotation.y=-1.58;tube(sp,glassMat(.53),[[-.29,h-.004,r-.032],[0,h+.008,r+.195],[.29,h-.004,r-.032]],.029)}
 }
 return a
}
function fluid(o,r,h,color=0xa6e0ed,alpha=.32,start=.138,test=false){
 let a=group(o,0,start,0),m=glassMat(alpha,color,.31);m.metalness=.14;m.roughness=.19;m.envMapIntensity=.78;m.clearcoat=.24
 let prof=test?range(15,i=>[r*sin(pi/28*i),r*(1-cos(pi/28*i))]):[[0,0],[r,0]]
 prof.push([r,h-.03],[r*.976,h],[r*.925,h-.028],[0,h-.028])
 let liquid=lathe(a,m,0,0,0,prof);liquid.renderOrder=5
 let rim=hoop(a,glassMat(.47,color),0,h-.012,0,r*.986,.017);rim.renderOrder=7
 let top=cy(a,glassMat(.228,color),0,h-.02,0,r*.991,.016);top.renderOrder=6
 return {a,m,rim,top,liquid}
}
function bed(o,r,y,n=150,tint=snow,grain=.062){
 let g=group(o,0,y,0)
 let inst=seedMesh(g,n,tint,new T.DodecahedronGeometry(1),()=>{let a=rand()*TAU,d=r*sqrt(rand()),s=grain*(.44+rand());return [d*sin(a),grain*.38+rand()*(1-d/r)*.28,d*cos(a),s,s*.84,s*1.05,a,rand()*6,rand()*6]})
 inst.b.castShadow=true;return g
}
function bottle(o,x,y,z,r,h,title,sub,color=0x683216,cap=navy){
 let a=group(o,x,y,z),skin=new T.MeshPhysicalMaterial({color,metalness:.18,roughness:.18,clearcoat:1,clearcoatRoughness:.11})
 lathe(a,skin,0,0,0,[[0,0],[r*.87,0],[r,.067],[r,.66*h],[r*.97,.703*h],[r*.84,.74*h],[r*.52,.795*h],[r*.46,.82*h],[r*.46,.94*h],[0,.94*h]])
 contact(a,0,.008,0,r*3.6,r*3.6)
 let head=grip(a,0,h*.923,0,r*.553,h*.149,cap);hoop(a,brass,0,h*.84,0,r*.5,.019)
 let bottleLabel=curved(a,r+.006,h*.394,h*.414,r*3.56,(c,W,H)=>{
 c.fillStyle='#fff9e7';c.fillRect(0,0,W,H);c.fillStyle='#17444a';c.fillRect(0,0,W,H*.194);c.fillRect(0,H*.92,W,H*.019);c.textAlign='center';c.font='bold '+H*.083+'px Arial';c.fillStyle='#fff';c.fillText('C H E M I S T R Y     /     0 9',512,H*.13)
 c.fillStyle='#143342';c.font='bold '+H*.245+'px Microsoft YaHei';c.fillText(title,512,H*.56,W*.73);c.font='bold '+H*.112+'px Arial,Microsoft YaHei';c.fillText(sub,512,H*.8,W*.68)})
 bottleLabel.material.transparent=false;bottleLabel.renderOrder=0
 return a
}
const labScene=new T.TextureLoader().load('data:image/webp;base64,'+id('wall').textContent,()=>dirty=true);labScene.colorSpace=T.SRGBColorSpace
const warmScene=new T.TextureLoader().load('data:image/webp;base64,'+id('warm').textContent,()=>dirty=true);warmScene.colorSpace=T.SRGBColorSpace
function desk(style=0){
 scene.background=style===0||style===3?labScene:warmScene;scene.backgroundRotation.y=style===1?-.6:-.84;scene.backgroundBlurriness=.088;scene.backgroundIntensity=.96;scene.environmentIntensity=.82;R.toneMappingExposure=.91
 key.position.set(-5.4,9.3,3.5);key.intensity=2.68
 let tex0=inkTex(1536,1024,(c,w,h)=>{
 c.fillStyle=['#9eacb9','#aa7952','#cdcabe','#a6b8c4'][style];c.fillRect(0,0,w,h)
 for(let i=0;i<(style===1?8000:35000);i++){let x=rand()*w,y=rand()*h;c.fillStyle=rand()>.5?'#fffbeb3a':'#35291620';c.fillRect(x,y,style===1?rand()*565:rand()*2.2,rand()*1.5)}
 if(style===1)for(let i=0;i<5;i++){c.fillStyle='#38241144';c.fillRect(0,h*i/5,w,3)}
 })
 tex0.wrapS=tex0.wrapT=T.RepeatWrapping;tex0.repeat.set(4,3)
 box(sceneRoot,mat(0xffffff,.12,.417,{map:tex0,bumpMap:tex0,bumpScale:.018}),0,-.195,6,58,.39,29,.09)
}
function linen(o,x,z,w,d,color=0x204e59,angle=-.3){
 let g=group(o,x,0,z);g.rotation.y=angle
 let top=mat(color,.02,.91,{bumpMap:rough,bumpScale:.012})
 for(let i=0;i<3;i++)box(g,top,i*.024,.038+.056*i,0,w,.08,d,.039)
 for(let a of [-1,1])for(let f of [.12,.2,.33])box(g,paper,a*(w/2-f),.192,0,.034,.008,d-.084)
 for(let i=0;i<64;i++)cy(g,top,(i/64-.49)*(w-.16),.129,d/2+.039,.014,.14+rand()*.058,'z',.012,6)
 return g
}
function resetStage(){
 dispose();randSeed=5633;sceneRoot=group(scene);acts=[];hits=[];pins=[];id('hot').replaceChildren();extra={};aim=[0,2,0];wide=9;span=6;az=-.18;alt=.25;model();
 sceneRoot.traverse(obj=>{
  let m=obj.material
  if(obj.isMesh&&obj.castShadow&&m&&!m.transparent&&!m.alphaTest&&!m.alphaMap&&!m.alphaHash&&obj.onBeforeShadow===T.Object3D.prototype.onBeforeShadow)
   obj.onBeforeShadow=(_r,_o,_c,_l,_g,depth)=>{if(depth?.isMeshDepthMaterial)depth.map=null}
 });id('stage').classList.toggle('marine',extra.dark);home();dirty=true
}
function home(n=0){
 view=n;lens=false;show('lens',false);let a=n===1?extra.near?.():null;[cx,cy0,cz]=a?a.slice(0,3):aim;zoom=a?a[3]:1
 camPose=[n===2?.015:a?.[4]??az,n===2?1.175:a?.[5]??alt];spinning=false;dirty=true;hideTip()
}
function refreshCamera(){
 let bg=scene.background
 if(bg===warmScene||bg===labScene||bg===works){
 let u=innerWidth*9/(16*innerHeight),u1=min(1,u),v1=min(1,1/u)
 bg.repeat.set(u1,v1);bg.offset.set((1-u1)*.5,(1-v1)*.5)
 }
 let W=innerWidth,H=innerHeight,portrait=W/H<.91,stem=viewBox(id('rail')),low=viewBox(id('view')).top
 rect=pure?{x:0,y:0,w:W,h:H}:{x:W*.02,y:H*(portrait?.084:.098),w:stem.left-W*.032,h:low-H*(portrait?.09:.153)}
 if(atlasDock()){
 let inset=viewBox(id('atlas')).right+W*.012-rect.x;rect.x+=inset;rect.w-=inset
 }
 let zlen=max(span/rect.h,wide/rect.w)*H/.49865*zoom
 let [a,b]=camPose,t=V(cx,cy0,cz)
 cam.position.copy(t).add(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)).multiplyScalar(zlen));cam.lookAt(t);cam.clearViewOffset();cam.setViewOffset(W,H,W/2-rect.x-rect.w/2,H/2-rect.y-rect.h/2,W,H)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function pedestal(o,x,z,r,word,selected=false){
 let a=group(o,x,0,z),m=selected?green:navy
 cy(a,black,0,.057,0,r,.102);cy(a,m,0,.19,0,r,.23);hoop(a,brass,0,.279,0,r,.016)
 box(a,m,0,.181,r-.055,r*1.43,.334,.2,.034);card(a,0,.188,r+.05,r*1.335,.279,word,selected?'#046755':'#122e40','#fff9e8')
 contact(a,0,.004,0,r*3.55,r*3.55);return a
}
function pipette(o,x,y,z,len=0){
 let a=group(o,x,y,z)
 lathe(a,glassMat(.36),0,0,0,[[.039,0],[.044,.19],[.096,.486],[.098,1.45+len],[.108,1.48+len],[.108,1.54+len],[.085,1.57+len]])
 cy(a,chrome,0,1.55+len,0,.117,.121);ball(a,wine,0,1.895+len,0,.177,.427,.177)
 for(let i=0;i<9;i++)hoop(a,navy,0,.54+i*.097,0,.1,.006)
 return a
}
function phaseGrains(o,n,r,top,tint=snow,bt=.18){
 let list=range(n,()=>[rand(),rand()*6.28,rand(),rand()]),b=seedMesh(o,n,tint,new T.DodecahedronGeometry(1))
 return (t,fast=false)=>b.update(i=>{
 let [a,s,z,m]=list[i],q=ease(t,.04+.16*m,.28+.13*m),d=r*sqrt(a)*q,prog=ease(t,.38,.78)
 let X=d*cos(s+prog*5),Y=lerp(top+.37*(z-.5),bt+.164*z*(1-a),q)+sin(prog*pi)*m*1.32,Z=d*sin(s+prog*5)
 let rr=(.033+.047*m)*(1-ease(t,.392+.36*z,fast?.842:.96))
 return [X,Y,Z,rr,rr,rr,s,m,z]})
}
function stirred(o,x,y,z,len=4){
 let g=group(o,x,y,z);let a=cy(g,glassMat(.53),0,len*.5,0,.064,len);a.renderOrder=9
 for(let q of [0,len])ball(g,glassMat(.58),0,q,0,.064)
 return g
}
const descSugar=['sugar','金色代表蔗糖分子　·　蓝色代表水'],descSalt=[['Na⁺','Cl⁻'],'紫色 Na⁺　绿色 Cl⁻　·　蓝色代表水']
function controls(arr,func,active=0){let a=arr.map((name,n)=>btn(id('extra'),name,()=>{func(n);dirty=true}));return n=>a.forEach((b,i)=>b.classList.toggle('on',i===n))}
function start(){if(p>=.999)p=0;toggle()}


