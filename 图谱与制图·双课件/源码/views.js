const {parts,multi}=D.db,names=['切角滑块','支架','开槽圆筒','轴承座'],ks=['V','H','W'],vn=['主视图','俯视图','左视图'],ink='#1d2931',rust='#c33326',colors=['#338cdb','#db6938','#199e7e']
let part=parts['p'+(S.part+1)],X,Y,Z,fold=0,body,base,front,wing,paper=[],actual,root,mid,large,select=-1
const metalVS=`varying vec3 p,n; void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`
const metalFS=`
varying vec3 p,n;uniform vec3 size;uniform float type,wood,high;uniform sampler2D tex;uniform vec3 eye;
vec3 noise3(vec3 q){return texture2D(tex,(q.xy+q.z*vec2(.36,.71))/256.).rgb+texture2D(tex,(q.yz-q.x*.4)/256.).rgb-1.;}
void main(){
 vec3 N=normalize(n),V=normalize(eye),l=normalize(vec3(-.62,1.,.38));
 vec3 g=noise3(p*62.)*.58+noise3(p*23.)*.29+noise3(p*5.)*.16;
 vec3 c;float occ=.72+.28*smoothstep(0.,2.1,p.y);
 if(wood>.5){
 float t=length(vec2(p.y-.12+.035*sin(6.*p.x+p.z),p.z+2.09+wood*.5))+g.r*.012;
 float age=sin(145.*t+2.*sin(17.*t)+wood*3.);
 c=mix(vec3(.68,.37,.14),vec3(.97,.77,.51),.64+age*.08+.19*g.b+wood*.033)*(.75+.28*dot(N,l));
 }else{
 vec2 xy=p.xy-vec2(4.,5.2);float r=length(xy);
 float b=min(length(p.xz-vec2(type==4.?1.2:1.5,3.4)),length(p.xz-vec2(type==4.?6.8:6.5,3.4)));
 bool ring=type==4. && (abs(p.z-4.6)<.002||p.z<.002)&&r<2.11;
 bool bore=(type==4. && r<1.32&&p.y>3.8 && abs(N.z)<.1)||(type==2.&&length(p.xy-vec2(4.,4.4))<1.36&&abs(N.z)<.1);
 bool drill=(type==2.||type==4.)&&b<(type==2.?.73:.63)&&p.y<1.501&&abs(N.y)<.1;
 drill=drill||(type==3.&&length(p.xz-3.)<1.51&&abs(N.y)<.1);
 bool seat=(type==2.||type==4.)&&abs(p.y-(type==2.?1.5:1.4))<.002&&b<.95;
 bool lathe=(type==1.&&N.y>.99)||(type==3.&&abs(N.y)>.9)||(type==2.&&p.y>2.96&&p.z>1.599&&abs(N.z)>.99);
 if(bore||drill||ring||seat||lathe){
 float u=bore?p.z:drill?p.y:ring?r:seat?b:length(p.xz-3.);
 float a=bore?atan(N.y,N.x):drill?atan(N.z,N.x):atan(xy.y,xy.x);
 float m=pow(abs(cos(2.*a-.7+V.x)),9.);
 float lum=(bore||drill)?.32+.43*m+.24*abs(sin(a+.3)):.73+.22*m;
 if(bore)lum*=.48+.52*smoothstep(.2,type==4.?4.6:1.6,p.z);
 if(drill)lum*=.52+.48*smoothstep(.3,type==3.?5.9:1.4,p.y);
 c=vec3(.96,.98,1.)*(lum+sin(u*96.)*.014+g.g*.071);
 }else{
 N=normalize(N+g*.41);
 float d=dot(N,l),f=max(0.,dot(N,normalize(l+V)));
 c=vec3(.42,.47,.49)*(.86+.48*d+.12*N.y+.34*g.x)+.16*pow(f,9.)+.19*pow(1.-max(dot(N,V),0.),4.);
 if(type==4. && p.y>1.399&&p.y<3.2)occ*=.73+.27*smoothstep(.2,1.8,abs(p.x-4.)+max(0.,p.z-4.6));
 c*=occ;
 }}
 gl_FragColor=vec4(mix(c,c*.24+vec3(.85,.73,.03),high),1.);}`
const eye=v()
function geom(m){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setIndex(m.t);g=g.toNonIndexed();g.computeVertexNormals()
 let n=g.attributes.normal,idx=m.t,map=new Map()
 for(let i=0;i<idx.length;i++){let a=v().fromBufferAttribute(n,i);if(!map.has(idx[i]))map.set(idx[i],[]);map.get(idx[i]).push(a)}
 for(let i=0;i<idx.length;i++){let a=v().fromBufferAttribute(n,i),sum=v();for(let b of map.get(idx[i]))if(a.dot(b)>.95)sum.add(b);sum.normalize();n.setXYZ(i,sum.x,sum.y,sum.z)}
 return g
}
function metal(type=S.part+1,wood=0){return new T.ShaderMaterial({vertexShader:metalVS,fragmentShader:metalFS,uniforms:{type:{value:type},wood:{value:wood},tex:{value:grain},eye:{value:eye},high:{value:0},size:{value:v(X,Y,Z)}}})}
function make(m,edge,par=body,type=S.part+1){
 let obj=new T.Mesh(geom(m),metal(type));par.add(obj)
 if(edge?.length){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(edge,3));let e=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.42}));obj.add(e)}
 return obj
}
function sheet(a,b,par,x,y){
 let c=document.createElement('canvas'),scale=72;c.width=round(a*scale);c.height=round(b*scale)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
 let obj=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));obj.position.set(x+a/2,y+b/2,0);par.add(obj)
 let o={a,b,x,y,obj,c,ctx:c.getContext('2d'),scale,t};paper.push(o);return o
}
function line(c,l,col=ink,width=.056,d=[]){c.strokeStyle=col;c.lineWidth=width;c.setLineDash(d);c.beginPath();for(let [x,y,u,v] of l){c.moveTo(x,y);c.lineTo(u,v)}c.stroke();c.setLineDash([])}
function plot(c,k,data=part.views[k],axes=part.axes){
 for(let [axis,a,b,start,end,r] of axes){
 let L=[]
 if(axis==='z')L=k==='V'?[[a-r-.32,b,a+r+.32,b],[a,b-r-.32,a,b+r+.32]]:k==='H'?[[a,-start+.35,a,-end-.35]]:[[start-.35,b,end+.35,b]]
 else L=k==='H'?[[a-r-.32,-b,a+r+.32,-b],[a,-b-r-.32,a,-b+r+.32]]:[[k==='V'?a:b,start-.35,k==='V'?a:b,end+.35]]
 line(c,L,'#ad6853',.022,[.52,.095,.06,.095])
 }
 line(c,data.h,ink,.033,[.22,.12]);line(c,data.v,ink,.067)
}
function textAt(c,s,x,y,sz=.4,col=ink,bold=false){c.save();c.translate(x,y);c.scale(1,-1);c.fillStyle=col;c.font=(bold?'bold ':'')+sz+'px Microsoft YaHei';c.fillText(s,0,0);c.restore()}
function paint(){
 paper.forEach(({a,b,x,y,ctx:c,scale,t},i)=>{
 c.setTransform(scale,0,0,-scale,-x*scale,(b+y)*scale);c.fillStyle=['#f5f3eb','#faf8f2','#f6f5ef','#f4f1e9','#f6f4ec'][i];c.fillRect(x,y,a,b)
 c.lineWidth=.012;c.strokeStyle='#59798d16';c.beginPath()
 for(let j=0;j<a;j+=.5){c.moveTo(x+j,y);c.lineTo(x+j,y+b)}for(let j=0;j<b;j+=.5){c.moveTo(x,y+j);c.lineTo(x+a,y+j)}c.stroke()
 c.lineWidth=.032;c.strokeStyle='#35444e';c.strokeRect(x+.31,y+.31,a-.62,b-.62)
 if(i<3){let k=ks[i];c.save();c.translate(i===2?1.15:1.46,i===1?-1.15:1.44)
 drawLines(c,k,i)
 textAt(c,vn[i],0,i===1?-Z-.91:Y+.61,.43,ink,true)
 textAt(c,['V','H','W'][i],(i===2?Z:X)-.28,i===1?-Z-.91:Y+.61,.41,'#657787')
 c.restore()}else if(i===4){c.save();c.translate(x,0);legend(c,a,b);c.restore()}else{c.save();c.translate(x,y)
 textAt(c,'制图  /  '+(page===5?'积木':page===4?'形体辨认':names[S.part]),.67,.78,.45,ink,true);textAt(c,'NO. '+num(S.part+1),a-2.7,.78,.42);c.restore()
 }
 t.needsUpdate=true})
}
function shadow(m,par){
 let c=document.createElement('canvas');c.width=c.height=768;let ctx=c.getContext('2d'),{p,t}=m
 for(let [slant,blur,alpha] of [[.64,8,.29],[.12,19,.3],[.012,5,.48]]){
 let q=document.createElement('canvas');q.width=q.height=768;let o=q.getContext('2d');o.setTransform(38.4,0,0,38.4,(10-X/2)*38.4,(10-Z/2)*38.4)
 o.fillStyle='#10191f';o.beginPath()
 for(let i=0;i<t.length;i+=3){for(let j=0;j<3;j++){let k=t[i+j]*3;o[j?'lineTo':'moveTo'](p[k]+p[k+1]*slant,p[k+2]-p[k+1]*slant*.55)}o.closePath();o.fill();o.beginPath()}
 o.fill('nonzero');o.strokeStyle='#10191f';o.lineWidth=.025;o.stroke()
 ctx.filter='blur('+blur+'px)';ctx.globalAlpha=alpha;ctx.drawImage(q,0,0)}
 let tex=new T.CanvasTexture(c),mesh=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 mesh.rotation.x=-pi/2;mesh.position.set(X/2,-.004,Z/2);par.add(mesh);return mesh
}
function G(par){let g=new T.Group();par.add(g);return g}
const types={front:['正平面','实形','线','线'],level:['水平面','线','实形','线'],side:['侧平面','线','线','实形'],Vperp:['正垂面','线','类似形','类似形'],Wperp:['侧垂面','类似形','类似形','线'],cz:['圆柱面 · 前后轴','圆或圆弧','矩形线框','矩形线框'],cy:['圆柱面 · 竖直轴','矩形线框','圆或圆弧','矩形线框']}
let targetFold=0,projected=3,point=null,projLines,beams=[true,true,true],beamMode=0,beamClock=0,shoot=false,progress=0,solved=false,choice=0,reveal=false,correct=false,trials=[],grid,undo=[],tool=0,blocks=[],hint=-1,score=0,flying,flyT=0,frozen=false,sheets=true
const mult=i=>Object.values(multi)[i],options=['台阶','斜面','内凹圆弧','外凸圆弧']
function uv(k,x,y,z){return k==='V'?[x,y]:k==='H'?[x,-z]:[z,y]}
function legend(c,a,b){
 const y=-b*.31
 textAt(c,page===2?'反推进度  '+part.steps[progress].pct+'%':page===5?'对图  '+round(score*100)+'%':page===4?'特征视图':'第一角投影',.84,y,.53,ink,true)
 let list=page===2?['已解释','待解释','多余']:page===5?['吻合','还缺','多出']:['可见轮廓','不可见轮廓','轴线']
 list.forEach((s,i)=>{let z=y-1.1-i*.85,cmp=page===2||page===5
 line(c,[[.86,z,2.34,z]],cmp?[ink,rust,'#3183a1'][i]:i===2?'#ad6853':ink,i===0?.062:.041,cmp?[]:[[],[.21,.14],[.45,.11,.06,.11]][i]);textAt(c,s,2.7,z-.15,.4)})
}
function drawLines(c,k,i){
 if(page===0&&i>=projected||page===4&&i===2&&!reveal){textAt(c,'待投影',.45,1,.57,'#a7a9a5');return}
 if(page===2||page===5){
 let cmp=page===2?part.steps[progress].cmp[k]:voxCmp(k)
 plot(c,k,{v:[],h:[]},page===2?part.axes:[])
 for(let f of [1,0])for(let [j,key] of ['extra','miss','ok'].entries())line(c,cmp[key][f],['#3088aa',rust,ink][j],f?.04:.077,f?[.2,.115]:[])
 return}
 if(page===3&&select>=0){
 let {p,t}=part.mesh;c.fillStyle='#ffe348';c.beginPath()
 for(let j=0;j<t.length;j+=3)if(part.face.gid[j/3]===select){
 for(let f=0;f<3;f++){let a=t[j+f]*3;c[f?'lineTo':'moveTo'](...uv(k,p[a],p[a+1],p[a+2]))}c.closePath()}
 c.fill();let l=part.face.list[select].e,q=[]
 for(let j=0;j<l.length;j+=6)q.push([...uv(k,...l.slice(j,j+3)),...uv(k,...l.slice(j+3,j+6))])
 line(c,q,'#edb009',.22)
 }
 if(page===4){c.save();c.scale(1.5,1.5);plot(c,k,mult(trials[0]).views[k],[]);c.restore()}
 else plot(c,k)
 if(page===0&&point){let [x,y]=uv(k,...point.toArray());c.fillStyle=rust;c.beginPath();c.arc(x,y,.156,0,2*pi);c.fill()}
}
function dispose(g){
 g.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
 g.removeFromParent()
}
function setup(){
 if(root)dispose(root)
 actual=null;flying=null;paper=[];projLines=null;blocks=[]
 ;[X,Y,Z]=page===4?[7.5,6,6]:page===5?[6,6,6]:part.size
 root=G(scene);body=G(root);front=G(root);base=G(root);wing=G(front)
 mid=X+2.91;large=mid+Z+2.35
 wing.position.x=mid;base.rotation.x=-pi/2
 sheet(mid,Y+3,front,0,0);sheet(mid,Z+2.65,base,0,-Z-2.65);sheet(Z+2.35,Y+3,wing,0,0)
 sheet(X+4.3,Y+Z+5.65,base,large,-Z-2.65);sheet(Z+2.35,Z+2.65,base,mid,-Z-2.65)
 rebuild();paint()
}
function rebuild(){
 while(body.children.length)dispose(body.children[0])
 flying=null
 if(page===5){woodBuild();return}
 if(page===4){
 blocks=[]
 for(let i=0;i<4;i++){
 let obj=G(body),x=i%2*6.25-1.24,z=Math.floor(i/2)*6.3-2.6;obj.position.set(x,0,z);obj.scale.setScalar(.85)
 let m=make(mult(i).m,mult(i).e,obj,0);m.userData.i=i;blocks.push(m);if(i===choice)m.material.uniforms.high.value=.7;shadow(mult(i).m,obj)}
 return}
 if(page===1&&beamMode===1){make(part.hull.m,part.hull.e,body,0);shadow(part.hull.m,body);return}
 let step=part.steps[progress],m=page===2?step.m:part.mesh
 actual=make(m,page===2?step.e:part.edge,body,page!==2||progress===part.steps.length-1?S.part+1:0)
 shadow(m,body)
 if(page===1){
 if(beamMode===2&&part.extra?.m?.t.length){let e=new T.Mesh(geom(part.extra.m),new T.MeshBasicMaterial({color:0xff9033,transparent:true,opacity:.82}));body.add(e)}
 if(beamMode===0){
 actual.material=new T.MeshBasicMaterial({color:0x283845,transparent:true,opacity:.14,depthWrite:false})
 ks.forEach((k,i)=>{if(!beams[i])return
 let group=G(body),obj=new T.Mesh(geom(part.beam[k]),new T.MeshBasicMaterial({color:colors[i],side:T.DoubleSide,transparent:true,opacity:.285,depthWrite:false}));group.add(obj)
 obj.add(new T.LineSegments(new T.EdgesGeometry(obj.geometry,27),new T.LineBasicMaterial({color:colors[i],transparent:true,opacity:.73})))
 group.userData.beam=i})
 }}
 if(page===2&&flyT>0&&step.q?.m?.t?.length){flying=new T.Mesh(geom(step.q.m),new T.MeshBasicMaterial({color:step.op==='+'?0x33a47f:0xe77636,transparent:true,opacity:.6}));body.add(flying)}
 if(page===3)markFace()
}
function markFace(){
 if(actual.children.length>1)dispose(actual.children.at(-1))
 let {p,t}=part.mesh,q=t.filter((a,i)=>part.face.gid[Math.floor(i/3)]===select)
 let face=new T.Mesh(geom({p,t:q}),new T.MeshBasicMaterial({color:0xffda21,transparent:true,opacity:.83,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide}))
 actual.add(face)
}
function resetPoint(p){
 if(projLines)dispose(projLines);projLines=null;point=p
 if(p){
 projLines=G(root);for(let i=0;i<4;i++)projLines.add(new T.Mesh(new T.SphereGeometry(.15,16,10),new T.MeshBasicMaterial({color:i===3?rust:colors[i],depthTest:false,transparent:true})))
 projLines.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3)),new T.LineDashedMaterial({color:0xc44b31,dashSize:.24,gapSize:.12,depthTest:false,transparent:true})))}
 paint()
}
function projUpdate(){
 if(!projLines)return
 root.updateMatrixWorld(true)
 let {x,y,z}=point,l=projLines.children[4],arr=l.geometry.attributes.position
 let loc=[front.localToWorld(v(1.46+x,1.44+y,.04)),base.localToWorld(v(1.46+x,-1.15-z,.04)),wing.localToWorld(v(1.15+z,1.44+y,.04)),body.localToWorld(point.clone())]
 loc.forEach((p,i)=>{projLines.children[i].position.copy(p);projLines.children[i].visible=i<projected||i===3;if(i<3){arr.setXYZ(i*2,...loc[3].toArray());arr.setXYZ(i*2+1,...(i<projected?p:loc[3]).toArray())}})
 arr.needsUpdate=true;l.frustumCulled=false;l.computeLineDistances()
}
function home(init=false){look(mix(-.145,-.61,targetFold),mix(.98,.44,targetFold),1,init);sheets=true}
function setFold(x,immediate=false){targetFold=x;if(immediate||reduced)fold=x;home(immediate);html('foldBtn',x>.5?'摊平图纸':'立起图纸');$('fold').value=x*100;S.fold=x}
function tap(e){
 if(page===5||page===4){let hit=pick(e,blocks);if(!hit)return;let i=hit.object.userData.i
 if(page===4)guess(i);else cutBlock(i,hit.face.normal);return}
 if(![0,3].includes(page))return
 let hit=pick(e,[actual]);if(!hit)return
 if(page===0){projected=3;resetPoint(point?null:body.worldToLocal(hit.point));html('proj','重新投影')}
 else chooseFace(part.face.gid[hit.faceIndex/1])
}
function draw(){
 front.rotation.x=-pi/2*(1-fold);wing.rotation.y=-pi/2*fold
 body.position.set(mix(large+1.65,1.46,fold),mix(.02,1.44,fold),mix(-Z*.5-.1,1.15,fold))
 paper[3].obj.visible=paper[4].obj.visible=fold<.015&&sheets
 front.visible=base.visible=sheets
 if(page===1)for(let g of body.children){let i=g.userData.beam;if(i==null)continue
 let k=shoot?clamp(beamClock*1.5-i*.85,.01,1):1,dim=[Z,Y,X][i],axis=['z','y','x'][i]
 g.scale[axis]=k*1.79;g.position[axis]=dim*(i===2?-.395:1.395-g.scale[axis])}
 projUpdate()
 let pts=[]
 function add(x,y,z,o){pts.push(o.localToWorld(v(x,y,z)))}
 root.updateMatrixWorld(true)
 if(sheets)paper.forEach(({x,y,a,b,obj})=>{if(obj.visible)for(let dx of [-1,1])for(let dy of [-1,1])add(dx*a/2,dy*b/2,0,obj)})
 let pad=page===1?2.65:page===4?1.6:0
 for(let x of [-pad,X+pad])for(let y of [-pad,Y+pad])for(let z of [-pad,Z+pad])add(x,y,z,body)
 ctr.set(0,0,0);camera()
 let box=new T.Box3().setFromPoints(pts.map(p=>p.applyMatrix4(cam.matrixWorldInverse)))
 ctr.copy(box.getCenter(v()).applyMatrix4(cam.matrixWorld))
 let s=box.getSize(v());span=Math.max(s.x*h/w,s.y)*1.065
 camera();eye.copy(cam.position).sub(ctr).normalize()
 if(page===4)html('labels',blocks.map((o,i)=>{let [x,y]=xy(o.localToWorld(v(2.5,.07,4.42)));return '<b class="tag" style="left:'+x+'px;top:'+y+'px">'+'ABCD'[i]+'</b>'}).join(''))
 R.render(scene,cam)
}
function update(dt){
 if(frozen)return false
 let change=false
 if(Math.abs(fold-targetFold)>.0001){fold+=clamp(targetFold-fold,-dt*.85,dt*.85);$('fold').value=fold*100;change=true}
 if(shoot){beamClock+=dt;if(beamClock>=1.83)shoot=false;change=true}
 if(flying&&flyT>0){flyT=Math.max(0,flyT-dt*1.35);flying.material.opacity=.72*flyT;flying.position.y=(part.steps[progress].op==='+'?flyT:1-flyT)*2.65;change=true}
 return change
}
function play(){if(page===0&&fold===targetFold){frozen=false;setFold(fold>.5?0:1)}else if(shoot||fold!==targetFold||flyT>0)frozen=!frozen;else if(page===1&&!auto)fire();else{auto=!auto;active('orbit',auto)}}
function about(){return note('主视、俯视、左视会单独放大实物。点复位回到整张图纸。第一角投影。俯视图在主视图下方，左视图在主视图右方。俯视图下边与左视图右边都是零件前面。')+note('实线表示可见轮廓，虚线表示被遮挡的轮廓，点画线表示轴线。重合时以实线为准，相切处不画线。')+note('图线、面组与切削体取自随附零件数据。材质、阴影、光束与木块为教学表现，图纸未标注加工尺寸。')}

function build(init){
 part=Object.values(parts)[S.part];progress=S.steps[S.part];solved=false;select=[4,10,3,18][S.part];point=null;fold=targetFold=page===0?S.fold||0:0;projected=3;beamMode=0;shoot=false;flyT=0;frozen=false;beams=[true,true,true];sheets=true
 if(page===4){reveal=false;correct=false;choice=-1;trials=[(S.found.length+1)%4]}
 if(page===5)resetGrid(true)
 home(true);setup();html('switches',page<4?group('part',names,S.part):'')
 each('part',4,i=>{S.part=i;go(page)})
 html('tools','');toolCam(['复位','主视','俯视','左视'],[[0,0],[0,1.569],[-pi/2,0]])
 for(let i=1;i<=3;i++){let fn=$('cam'+i).onclick;$('cam'+i).onclick=e=>{sheets=false;fn(e)}}
 if(page===0){
 panel.innerHTML=heads()+hd('一件实物，三个方向')+note('立起图纸，从正面、上方和左侧依次投影。')+row(btn('foldBtn',fold>.5?'摊平图纸':'立起图纸','primary')+btn('proj','重新投影'),'segments')+slider('fold',fold*100,0,100)+
 '<div class="pair mut"><span>平铺</span><span>立体</span></div>'+hd('三等关系')+
 ['长对正　主、俯视图左右对齐','高平齐　主、左视图上下对齐','宽相等　俯、左视图前后等宽'].map((x,i)=>'<div class="rel"><b>'+x.slice(0,3)+'</b>'+x.slice(4)+'</div>').join('')+note('点零件任意一点，追踪三个投影。再点清除。')+note('俯视图的下边、左视图的右边，都对应零件前面。')
 on('foldBtn',()=>{frozen=false;setFold(targetFold>.5?0:1)})
 on('fold',x=>setFold(x/100,true),'input')
 on('proj',()=>{if(projected===3){setFold(1);projected=0}projected++;paint();html('proj',projected===3?'重新投影':'投影到'+vn[projected]);toast('已投影到'+vn[projected-1])})
 }else if(page===1){
 let extra=part.hullVol-part.vol
 panel.innerHTML=heads()+hd('外轮廓能还原多少？')+note('把三个外轮廓拉成长束，留下共同覆盖的部分。')+btn('fire','重新发射三束光','primary wide')+group('beam',['正面','上方','左侧'])+group('compare',['三束光','交集','对比实物'],0)+
 '<div class="rule">'+[['包围盒',part.boxVol],['三束交集',part.hullVol],['真实零件',part.vol],['多出的体积',extra.toFixed(3)]].map(([s,n])=>'<div class="pair metric">'+s+'<b>'+n+'</b></div>').join('')+'<small>同一体积单位</small></div>'+note(extra>.002?'交集比零件多 '+(extra/part.vol*100).toFixed(1)+'%。点「对比实物」看橙色余料。只有读懂内部图线，才能把它去掉。':'这个零件只靠外轮廓就能还原，换支架或轴承座试试。')
 on('fire',fire);each('beam',3,i=>{shoot=false;beamMode=0;beams[i]=!beams[i];refreshBeam()})
 each('compare',3,i=>{shoot=false;beamMode=i;refreshBeam()});refreshBeam()
 }else if(page===2)stepPanel()
 else if(page===3)chooseFace(select)
 else if(page===4)multiPanel()
 else gridPanel()
}
function refreshBeam(){for(let i=0;i<3;i++){active('compare'+i,i===beamMode);$('beam'+i).style.background=beams[i]&&!beamMode?colors[i]:''}rebuild()}
function fire(){beamMode=0;beams=[true,true,true];beamClock=0;shoot=!reduced;frozen=false;refreshBeam()}
function stepPanel(){
 let a=D.steps[S.part],cur=a[progress],next=a[progress+1],finish=!next
 panel.innerHTML=heads()+'<div class="pair"><span>图纸吻合度</span><strong class="large">'+part.steps[progress].pct+'%</strong></div><progress max="100" value="'+part.steps[progress].pct+'"></progress>'+hd((progress+1)+' / '+a.length+'　'+cur.name)+note(cur.exp)+
 (finish?hd('全部线条已解释')+btn('nextPart','换下一个零件','primary'):solved?btn('cont','继续看下一条线','primary'):('<div class="rule"><strong>观察'+next.view+'</strong></div>'+hd(next.q)+next.op.map((s,i)=>btn('op'+i,'ABC'[i]+'　'+s,'choice')).join('')+'<div id="warn"></div>'))+
 row(btn('prev','退一步')+btn('reset','重新推理'))
 $('prev').disabled=progress===0
 function advance(i){progress=S.steps[S.part]=i;rebuild();paint();stepPanel()}
 each('op',3,i=>{if(i!==next.answer){$('op'+i).classList.add('wrong');html('warn','再看看'+next.view+'上的红线。');return}
 solved=true;flyT=reduced?0:1;frozen=false;advance(progress+1);toast('正确 · '+(part.steps[progress].op==='+'?'加料':'切除'))})
 on('cont',()=>{solved=false;stepPanel()});on('reset',()=>{solved=false;advance(0)});on('prev',()=>{solved=false;advance(progress-1)});on('nextPart',()=>{S.part=(S.part+1)%4;go(2)})
}
function chooseFace(i){
 select=i;markFace();paint()
 let l=part.face.list,f=l[i],a=types[f.type]
 panel.innerHTML=heads()+hd('点选零件上的面')+note('黄色标记跟随同一个面。转动零件，或从列表选择背面的面。')+
 '<select id="face" aria-label="选择面" class="wide">'+l.map((o,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+num(j+1)+'　'+types[o.type][0]+'</option>').join('')+'</select>'+
 vn.map((n,j)=>'<div class="pair metric"><span>'+n+'</span><strong>'+a[j+1]+'</strong></div>').join('')+
 note('平行面有一个实形框、两条直线。垂直面有一条斜线、两个类似形。')+note('圆柱面顺着轴线看是圆或圆弧，另外两个方向看轮廓。')
 on('face',n=>{chooseFace(+n);if(sheets&&!l[n].type.startsWith('c')){let [x,y,z]=l[n].n;if(y<-.5||z<-.5){sheets=false;look(Math.atan2(x,z)+.18,clamp(Math.asin(y)+.32,-1.25,1.25));toast('已转到背面，点复位回到图纸')}else look(-.22,.81)}},'change')
}
function multiPanel(){
 panel.innerHTML=heads()+hd('同样的主视图和俯视图')+note('横线只告诉你这里有转折。转折的形状，要从哪个方向看？')+btn('reveal',correct?'换一个左视图':reveal?'收起左视图':'亮出左视图','primary wide')+
 (reveal?group('option',['A','B','C','D'],choice)+note(correct?'答对了。'+['台阶由两个面垂直相交形成。','斜线来自切角留下的侧垂面。','内凹圆弧来自向内切去的圆柱面。','外凸圆弧是一段保留的圆柱面。'][choice]:choice>=0?'再看一次左视图中的转折。':'看左视图，点选对应的零件。'):'')+
 hd('已认出 '+S.found.length+' / 4')+note(S.found.length===4?'四种外形都已认出。两张图不能唯一确定形体。':'先找最能说明形状的特征视图。')
 on('reveal',()=>{if(correct){trials[0]=(trials[0]+1)%4;correct=false;reveal=true}else reveal=!reveal;choice=-1;paint();rebuild();multiPanel()});each('option',4,guess)
}
function guess(i){if(!reveal)return toast('先亮出左视图');if(correct)return;choice=i;correct=i===trials[0];if(correct&&!S.found.includes(i))S.found.push(i);rebuild();multiPanel()}
function resetGrid(load){grid=load&&S.grid?Uint8Array.from(S.grid):new Uint8Array(27).fill(1);hint=-1;tool=0;undo=[]}
const target=()=>Vox.LV[S.level]
function voxCmp(k){
 let a=Vox.views(grid),b=Vox.views(target().g),o={ok:[],miss:[],extra:[]}
 for(let t of ['v','h']){let m=a[k][t],n=b[k][t]
 for(let [name,vals] of [['ok',[...m].filter(s=>n.has(s))],['miss',[...n].filter(s=>!m.has(s))],['extra',[...m].filter(s=>!n.has(s))]])o[name].push(Vox.lines(vals,k,2))}
 return o
}
function woodBuild(){
 blocks=[];let pts=[],tri=[]
 for(let i=0;i<27;i++){
 let x=i%3*2+1,y=Math.floor(i/3)%3*2+1,z=Math.floor(i/9)*2+1
 if(!grid[i]&&hint!==i)continue
 let obj=new T.Mesh(new T.RoundedBoxGeometry(1.975,1.975,1.975,3,.085),grid[i]?metal(0,1+i%4):new T.MeshBasicMaterial({wireframe:true,color:0xf59f2a}))
 if(i===hint&&grid[i])obj.material=new T.MeshBasicMaterial({color:0xffbd16})
 obj.position.set(x,y,z);obj.userData.i=i;body.add(obj);blocks.push(obj)
 if(grid[i]){let j=pts.length/3;pts.push(x-1,y+1,z-1,x+1,y+1,z-1,x+1,y+1,z+1,x-1,y+1,z+1);tri.push(j,j+1,j+2,j,j+2,j+3)}
 }
 shadow({p:pts,t:tri},body)
 score=Vox.score(Vox.views(grid),Vox.views(target().g))
 if(score===1&&!S.done.includes(S.level))S.done.push(S.level)
}
function cutBlock(i,n){
 if(tool===1&&grid[i]){let p=[i%3,Math.floor(i/3)%3,Math.floor(i/9)].map((x,j)=>x+round(n.toArray()[j]));if(p.some(x=>x<0||x>2))return toast('点缺口内侧的相邻面补回');i=Vox.id(...p)}
 if(grid[i]===tool)return
 undo.push(grid.slice());grid[i]=tool;hint=-1;gridUpdate()
}
function gridUpdate(){S.grid=Array.from(grid);rebuild();paint();gridPanel()}
function gridPanel(){
 panel.innerHTML=heads()+group('lv',Vox.LV.map((x,i)=>(S.done.includes(i)?'✓ ':'')+(i+1)),S.level)+hd(target().n)+'<div class="pair"><span>三视图吻合度</span><strong class="large">'+round(score*100)+'%</strong></div>'+note(score===1?'三个视图的实线和虚线全部吻合。':hint>=0?target().tip+' 看黄色位置。':'黑线已吻合，红线是目标还缺的线，蓝线是多出的线。')+group('tool',['切掉','补回来'],tool)+note(tool?'点缺口内侧相邻面，向外补一块。':(S.level>=3?'先切上层，再点下方「左视」，从侧面逐块打通横槽。':'点木块切掉它，拖动可查看背面。'))+row(btn('hint','提示')+btn('undo','撤销')+btn('reset','重来'))+(score===1?btn('nextLv',S.level===4?'回到第一关':'下一关','primary'):'')
 $('undo').disabled=!undo.length
 function level(i){S.level=i;resetGrid(false);gridUpdate();home()}
 each('lv',5,level);each('tool',2,i=>{tool=i;gridPanel()})
 on('hint',()=>{if(score===1)return;let arr=Array.from(grid.keys()).filter(i=>grid[i]!==target().g[i]);hint=arr.find(i=>!grid[i]||[i+1,i-1,i+3,i-3,i+9,i-9].some(j=>!grid[j]))??arr[0];tool=target().g[hint];gridUpdate()})
 on('undo',()=>{grid=undo.pop();hint=-1;gridUpdate()});on('reset',()=>level(S.level));on('nextLv',()=>level((S.level+1)%5))
}
function quizPic(i){
 if(![2,4,5].includes(i))return ''
 let c=document.createElement('canvas');c.width=860;c.height=430;let ctx=c.getContext('2d'),p=i===2?parts.p1:i===4?parts.p4:multi.a
 for(let [j,k] of ['V',i===5?'H':'W'].entries()){
 ctx.setTransform(44,0,0,-44,42+430*j,k==='H'?94:378);plot(ctx,k,p.views[k],p.axes||[]);textAt(ctx,vn[ks.indexOf(k)],0,k==='H'?1:7.95,.54)}
 return '<img class="wide" alt="题目配图" src="'+c.toDataURL()+'">'
}
