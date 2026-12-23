const A=D.anat,buf=Uint8Array.from(atob(D.bin),c=>c.charCodeAt(0)).buffer
const norm=Heart.solve({}),P=Heart.PRESET
function solve(p){let m=Heart.solve(p);m.cut=m.cut.map((x,i,a)=>Math.max(...a.slice(0,i+1)));return m}
let b=norm,time=.422,run=!reduced,lock=-1,side=0,section=0,depth=0,glass=false,elec=false,cut=true,split=S.split
let muscles={},u={noiseMap:{value:grain},motion:{value:new T.Vector4()},slice:{value:new T.Vector4()},mode:{value:0},wave:{value:-4},alpha:{value:1}}
const deformGL=`
uniform vec4 motion;
vec3 warp(vec3 p){
 vec3 axis=normalize(vec3(.553,-.401,.731)),base=vec3(.51,.06,-2.39),r=p-base;
 float s=dot(axis,r);
 vec3 radial=r-s*axis;
 float k=smoothstep(-1.3,4.,s)*(1.-smoothstep(4.,8.,length(radial)));
 float inner=1.-smoothstep(1.1,3.6,length(radial));
 float l=mix(motion.y,motion.x,smoothstep(-3.,1.,p.x));
 vec3 shift=-radial*(.115+.218*inner)*l+cross(axis,radial)*.102*l-axis*(s*.106*l);
 vec3 c=mix(vec3(-3.931,.206,.607),vec3(-.559,1.875,-3.03),smoothstep(-3.,-1.,p.x));
 return p+k*shift-(1.-k)*(p-c)*motion.z*(1.-smoothstep(1.8,4.2,distance(p,c)));
}`
const hvs=deformGL+`
attribute vec3 field;
varying vec3 nor,rest,pos;
varying vec2 attr;
void main(){rest=position;pos=warp(position);nor=normalMatrix*normal;attr=field.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`
const hfs=`
varying vec3 nor,rest,pos;varying vec2 attr;
uniform vec3 pigment,diagram;uniform float kind,mode,alpha,wave;
uniform vec4 slice;uniform sampler2D noiseMap;
vec3 noise3(vec3 p){return (texture2D(noiseMap,(p.xy+p.z*vec2(.37,.23))/256.).rgb+texture2D(noiseMap,(p.yz-p.x*.36)/256.).rgb)-1.;}
void main(){
 float plane=dot(pos,slice.xyz)-slice.w;
 if(mode>.5 && plane>0.)discard;
 vec3 n=normalize(nor);if(!gl_FrontFacing)n=-n;
 vec3 l=normalize(vec3(-.47,.64,.68)),view=vec3(0,0,1);
 float ao=attr.x; vec3 c;
 if(mode<.5){
 vec3 p=rest;
 vec3 rough=noise3(p*32.);
 vec3 cloud=noise3(p*2.9);
 vec3 str=noise3(vec3((p.x-.73*p.y+.3*sin(p.z*2.)+.08*sin(p.y*2.))*58.,p.y*7.,p.z*29.));
 float fat=(1.-smoothstep(.11,.46,attr.y+cloud.r*.25+rough.r*.21))*step(kind,.5);
 vec3 grain=.39*rough+.45*str+.13*cloud;
 n=normalize(n+grain*(kind==0.? .39:.16)+rough*fat*.16);
 float d=dot(n,l),rim=1.-max(0.,n.z);
 vec3 h=normalize(l+view);
 float glint=max(0.,dot(n,h));
 float spec=.38*pow(glint,67.)+.145*pow(glint,13.)+.31*pow(max(0.,dot(n,normalize(vec3(.64,.16,.75)))),42.);
 vec3 base=mix(pigment,vec3(.96,.74,.366),fat);
 base*=1.+grain.x*.25+.1*cloud.z;
 c=base*(.58+.49*d+.26*pow(rim,2.))+vec3(.12,.042,.026)*(1.-d)*.64;
 c+=vec3(.88,.94,1.)*(spec+pow(rim,4.)*.24);
 c*=ao;
 }else{
 float df=dot(n,l);c=diagram*(.62+.36*df)*ao+vec3(.17,.18,.23)*pow(1.-abs(n.z),3.);
 if(!gl_FrontFacing)c=diagram*1.04+vec3(.075);
 float aa=max(.013,fwidth(plane));c=mix(c,vec3(1.,.96,.92),1.-smoothstep(.022,.039+aa,abs(plane)));
 }
 if(wave>-.5&&kind<.5){
 float s=rest.y+rest.x*.17;
 float t=rest.y>-.48&&rest.x<.8?length(rest-vec3(-4.69,2.54,-1.55))*.045:.39+(s+5.5)*.046;
 c=mix(c,vec3(1.,.79,.17),.93*(1.-smoothstep(.014,.083,abs(t-wave))));
 }
 gl_FragColor=vec4(c,alpha);
}`
let colors={lv:[0,'b64037','d73d59'],rv:[0,'b1423a','377ac1'],sep:[0,'9c3536','b55372'],la:[0,'ac413c','f16d78'],ra:[0,'ac423f','599bdd'],ao:[1,'e8b89f','ed5f67'],pa:[1,'f1c4b0','528fca'],pv:[1,'975d67','ea7981'],vc:[1,'84607b','5687ca'],cor:[2,'aa3024','eec482'],pap:[0,'bd5143','bc5560']}
const rgb=x=>new T.Color('#'+x).convertLinearToSRGB()
for(let [k,[offset,n,count]] of Object.entries(D.mesh)){
 let g=new T.BufferGeometry(),[kind,c,t]=colors[k]
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(buf,offset,n*3),a=>a/2000),3))
 g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,offset+6*n,n*3),3,true))
 g.setAttribute('field',new T.BufferAttribute(new Uint8Array(buf,offset+9*n,n*3),3,true))
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset+12*n,count),1))
 let m=new T.ShaderMaterial({vertexShader:hvs,fragmentShader:hfs,uniforms:{...u,pigment:{value:rgb(c)},diagram:{value:rgb(t)},kind:{value:kind}},side:T.DoubleSide})
 scene.add(muscles[k]=new T.Mesh(g,m))
}
const sample=k=>Heart.sample(b,k,time),phase=()=>clamp(b.cut.findLastIndex(x=>time>=x),0,6)
function home(init=false){let n=planeN();look(section===0?-.41:Math.atan2(n.x,n.z),section===0?-.048:Math.asin(n.y),section?1.06:1,init)}
function tap(e){if(!pick(e,Object.values(muscles).filter(o=>o.visible)))return;play()}
function update(dt){if(run){advance(dt);return true}return false}
function draw(){
 span=Math.max(18.1,15*h/w);ctr.set(-.22,1,0);camera()
 let l=(128-sample('lvv'))/74,r=(135-sample('rvv'))/75
 u.motion.value.set(l,r,(49-sample('lav'))*.005,0)
 let N=planeN(),dist=section===0?.25:N.dot(v(...A.rings[side?'tv':'mv'].c))+.18
 u.slice.value.set(...N.toArray(),!cut||glass?30:dist+depth);u.wave.value=elec?excitation():-4;pose();
 R.setScissorTest(true)
 for(let m=0;m<2;m++){
  let x=round(w*split/100);if(m?x===w:x===0)continue
  R.setScissor(m?x:0,0,m?w-x:x,h);u.mode.value=m;muscles.cor.visible=!m;inside.visible=!!m;for(let [k,o] of Object.entries(muscles)){o.visible=k==='cor'?!m:(!['vc','ao','pa','pv'].includes(k)||S.veins);o.material.transparent=!!m&&glass;o.material.depthWrite=!o.material.transparent;o.material.forceSinglePass=true}u.alpha.value=m&&glass?.23:1;R.render(scene,cam)
 }
 R.setScissorTest(false);annotate();valveDetail();sync()
}
function divider(){
 html('overlay','<div id="split" tabindex="0" role="slider" aria-label="真实与示意分界"><span>❮　❯</span></div>')
 $('overlay').insertAdjacentHTML('beforeend','<div id="valveDetail" hidden></div>');let el=$('split')
 const set=x=>{split=clamp(x,0,100);if(page===0)S.split=split;for(let i=0;i<3;i++)active('mode'+i,i===(split===0?2:split===100?0:1));el.style.left=split+'%';el.setAttribute('aria-valuenow',round(split));dirty=true}
 set(split);each('mode',3,i=>{set([100,50,0][i]);if(i===2){glass=false;cut=true;active('glass',false)}});el.onpointerdown=e=>{el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))set((e.clientX-view.getBoundingClientRect().left)/w*100)}
 el.onpointerup=save;el.onkeydown=e=>{if(e.key.startsWith('Arrow'))set(split+(e.key==='ArrowLeft'?-4:4))}
}
const inside=new T.Group(),valves={},rings=A.rings
scene.add(inside)
function planeN(){
 if(!section)return v(-.51,-.3,.805).normalize()
 let a=v(...rings[side?'tv':'mv'].c),z=v(...rings[side?'pv':'av'].c).sub(a)
 let n=(side?v(-.55,-2.5,3.22):v(...A.axis.apex)).sub(a).cross(z).normalize()
 if(n.z<0)n.negate();return n
}
function warpedMaterial(col,blood=false){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{motion:u.motion,col:{value:rgb(col)},slice:u.slice},
 vertexShader:deformGL+`
 varying vec3 n,pos;
 void main(){vec3 p=position;vec3 a=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;
 a=mat3(instanceMatrix)*a;
 #endif
 pos=warp(p);n=normalMatrix*a;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:`uniform vec3 col;uniform vec4 slice; varying vec3 n,pos;void main(){
 if(dot(pos,slice.xyz)>slice.w+.018)discard;
 vec3 N=normalize(n);float d=abs(dot(N,normalize(vec3(-.22,.66,.81))));
 gl_FragColor=vec4(col*(.55+.46*d)+pow(d,12.)*.29,1.);}`})
}
function basis(n){let a=v(0,1,0).cross(n).normalize();return [a,n.clone().cross(a)]}
for(let [k,{c,n,r}] of Object.entries(rings)){
 let N=v(...n),[a,d]=basis(N),g=new T.BufferGeometry(),arr=new Float32Array(3*6*48*4)
 g.setAttribute('position',new T.BufferAttribute(arr,3))
 let obj=new T.Mesh(g,warpedMaterial('fff0c8'));obj.frustumCulled=false;inside.add(obj)
 valves[k]={a,d,g,N,r,C:v(...c)}
}
function aperture(k){
 let z=sample('z'+k),i=phase(),inlet=k==='mv'||k==='tv'
 if(i===0||i===3||inlet&&(i===1||i===2)||!inlet&&i>3)z=0
 if(inlet&&i===5)z=.36+.22*z
 if(!inlet&&(i===1||i===2))z=Math.max(z,.055)
 return Math.sqrt((k==='av'?b.p.asA:1)*z+(k==='mv'?b.p.mrA*.55*(1-z):0))
}
function leaves(){
 for(let [k,{a,d,g,N,C,r}] of Object.entries(valves)){
 let j=0,z=aperture(k),n=k==='mv'?2:3
 function pt(i,l){
 let t=i*pi/24,q=l/4,f=Math.sin(t*n*.5)**2
 let rr=r*mix(.93,.67*z,q),h=r*q*(.09+.54*z)*(.4+.6*f)
 let p=C.clone().addScaledVector(a,rr*Math.cos(t)).addScaledVector(d,rr*Math.sin(t)).addScaledVector(N,h)
 g.attributes.position.setXYZ(j++,p.x,p.y,p.z)
 }
 for(let i=0;i<48;i++)for(let l=0;l<4;l++){pt(i,l);pt(i+1,l);pt(i+1,l+1);pt(i,l);pt(i+1,l+1);pt(i,l+1)}
 g.attributes.position.needsUpdate=true;g.computeVertexNormals()
 }
}
const red=new T.InstancedMesh(new T.SphereGeometry(1,9,6),warpedMaterial('ff7893'),720),blue=new T.InstancedMesh(red.geometry,warpedMaterial('61c9ff'),720),arrows=new T.InstancedMesh(new T.ConeGeometry(1,2.65,14),warpedMaterial('fff8cf'),30)
for(let m of [red,blue,arrows]){inside.add(m);m.frustumCulled=false}
const paths=Object.values(A.paths).map(path=>({...path,p:path.r.map((r,i)=>v(...path.q.slice(3*i,3*i+3)))}))
const tmp=new T.Object3D()
function place(mesh,p,s,dir=null){
 tmp.position.copy(p);tmp.scale.setScalar(s);tmp.quaternion.identity()
 if(dir)tmp.quaternion.setFromUnitVectors(v(0,1,0),dir)
 tmp.updateMatrix();mesh.setMatrixAt(mesh.count++,tmp.matrix)
}
function pose(){
 leaves();red.count=blue.count=arrows.count=0
 if(S.flow){
 for(let right=0;right<2;right++){
 let path=paths[right?0:2],{p,r,ia,ib}=path,mesh=right?blue:red
 let inlet=right?'tv':'mv',outlet=right?'pv':'av',i=phase(),qin=sample('q'+inlet),qout=sample('q'+outlet)
 let reg=!right&&b.p.mrA&&qin<0
 let filling=i>=4&&qin>0,eject=(i===1||i===2)&&qout>0
 function stream(start,end,flow,count,seed,still=false){
 let dir=Math.sign(end-start),mag=Math.min(1,Math.abs(flow)/480)
 let shift=0;for(let a=Math.ceil(b.cut[i]*b.N/b.T);a<time*b.N/b.T;a++)shift+=b.T/b.N*(.7+Math.abs(b.D['q'+(reg&&seed===.11||seed===.03?inlet:outlet)][a])*.009)
 for(let j=0;j<count;j++){
 let t=(j*.6180339887+seed+(still?0:shift))%1
 let x=mix(start,end,t),m=Math.floor(x),q=p[m].clone().lerp(p[m+1],x-m)
 let n=p[m+1].clone().sub(p[m]).normalize(),[a,d]=basis(n),f=(j*1.769+seed)*pi,lim=Math.min(r[m],r[m+1])
 for(let [idx,k] of [[ia,inlet],[ib,outlet]])lim*=mix(aperture(k)*.64,1,clamp((Math.abs(x-idx)-1)/7,0,1))
 let radius=Math.min(.105,lim*.23),amp=Math.sqrt((j*.2143+seed)%1)*lim*.74
 if(radius<.025)continue
 q.addScaledVector(a,Math.cos(f)*amp).addScaledVector(d,Math.sin(f)*amp)
 place(mesh,q,radius*(.7+.3*((j*7)%13)/13))
 }
 if(!still&&mag>.04)for(let j=0;j<3;j++){
 let x=mix(start,end,(.14+j*.28+shift*.36)%1),m=Math.floor(x)
 let n=p[m+1].clone().sub(p[m]).normalize().multiplyScalar(dir)
 if(Math.min(Math.abs(x-ia),Math.abs(x-ib))>2)place(arrows,p[m],Math.min(.21,r[m]*.4),n)
 }
 }
 let mid=round((ia+ib)*.5)
 if(filling)stream(Math.max(2,ia-20),mid,qin,246,.03)
 if(eject)stream(mid,ib+18,qout,155,.7)
 if(reg)stream(mid-3,ia-13,qin,118,.11)
 stream(ia+6,ib-8,0,round(1.64*sample(right?'rvv':'lvv')),.4,true)
 }
 }
 for(let m of [red,blue,arrows])m.instanceMatrix.needsUpdate=true
}
function warp(p){
 let axis=v(.553,-.401,.731).normalize(),r=p.clone().sub(v(.51,.06,-2.39)),s=axis.dot(r),rad=r.addScaledVector(axis,-s),sm=T.MathUtils.smoothstep
 let k=sm(s,-1.3,4)*(1-sm(rad.length(),4,8)),inner=1-sm(rad.length(),1.1,3.6),q=u.motion.value,l=mix(q.y,q.x,sm(p.x,-3,1))
 let c=v(-3.931,.206,.607).lerp(v(-.559,1.875,-3.03),sm(p.x,-3,-1))
 return p.clone().addScaledVector(rad,-k*(.115+.218*inner)*l).addScaledVector(axis.clone().cross(rad),k*.102*l).addScaledVector(axis,-k*s*.106*l).addScaledVector(p.clone().sub(c),-(1-k)*q.z*(1-sm(c.distanceTo(p),1.8,4.2)))
}
const anchors={}
function nearest(k,pt){
 let key=k+pt.join();if(anchors[key])return anchors[key]
 let att=muscles[k].geometry.attributes.position,m=999,best,t=v(...pt)
 for(let i=0;i<att.count;i++){let q=v().fromBufferAttribute(att,i),d=q.distanceToSquared(t);if(d<m){best=q;m=d}}
 return anchors[key]=best
}
function annotate(){
 let out='',W=w<560
 if(!S.labels||auto||aim||section&&cam.position.clone().sub(ctr).normalize().dot(planeN())<.83||zoom>1.39||w<320||h<225||!section&&(Math.abs(Math.sin(yaw+.34))>.32||Math.cos(yaw)<0||Math.abs(pitch)>.35))return html('labels','')
 let labels=section?[[side?'三尖瓣':'二尖瓣',null,rings[side?'tv':'mv'].c,0,.53],[side?'肺动脉瓣':'主动脉瓣',null,rings[side?'pv':'av'].c,1,.29]]:
 [['主动脉','ao',[-1.8,6.48,.25],0,.18],['上腔静脉','vc',[-4.91,5.06,-.62],0,.34],['冠状血管','cor',[-2.53,-1.34,3.43],0,.59],['右心室','rv',[-1.88,-2.46,3.48],0,.77],['肺动脉','pa',[.9,4.4,-.14],1,.27],['左心室腔',null,[3.14,-1.71,.85],1,.53],['左心室壁','lv',[5.38,-3.45,1.8],1,.74]]
 let fs=clamp(w*.017,10,S.big?23:18)*(S.big?1.13:1)
 for(let [s,k,p,r,f] of labels){
 if(W&&['上腔静脉','冠状血管','肺动脉'].includes(s)||!S.veins&&['ao','vc','pa'].includes(k))continue
 let [x,y]=xy(warp(k?nearest(k,p):v(...p)))
 if((k==='rv'&&x>split*w/100)||(s==='左心室腔'&&(!cut||Math.abs(depth)>.85))||(!k&&x<split*w/100)||k==='cor'&&x>split*w/100||x<0||y<0||x>w||y>h)continue
 let tx=r?w*.96:w*.04,ty=f*h,dx=r?-1:1,l=tx+dx*(s.length*fs+6)
 if((x-l)*dx<5)continue
 out+='<path d="M'+l+' '+ty+' h'+(dx*Math.min(29,w*.035))+' L'+x+' '+y+'" stroke="#334759ad" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="2.5"/><text x="'+tx+'" y="'+(ty+fs*.33)+'" text-anchor="'+(r?'end':'start')+'" font-size="'+fs+'" font-weight="600">'+s+'</text>'
 }
 html('labels','<svg width="100%" height="100%" fill="#243841">'+out+'</svg>')
}

const ms=t=>round(t*1000),pct=x=>(100*x).toFixed(1)+'%',phaseNames=D.phase.map(x=>x[0]),credit='心脏外形：HuBMAP 人类参考图谱（Kristen Browne 等，CC BY 4.0），已修改',notice='教学用，不用于诊断'
let audio,sound=false,master,ref=norm,challenge=0,custom=S.p,taskPass=false,soundCase='normal',overlayRef=true,taskDone=false
function about(){return hd(notice)+note(credit)+note('心脏与血管模型由 Kristen Browne、Heidi Schlehlein 提供。已裁剪、合并、量化，并加入表面材质、剖切及动态形变。')+note('压力、容积、流量来自随附循环模型。解剖定位来自模型几何。剖面着色、瓣叶、血流微粒、电传播、心电及心音为同步教学示意。')+note('红色为左心系统，蓝色为右心系统。心率决定生理周期，播放倍率只改变演示速度。关闭不全时的前向搏出量剔除了反流。')+note('左心长轴、右心切面可在观察设置里切换。点选时期可循环观察，再点一次解除。')}
function audioOn(){
 if(sound){silence();return}
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)}
 audio.resume();master.gain.value=.48;sound=true;run=true;lock=-1;time=0;syncSound()
}
function syncSound(){html('sound',sound?'停止听诊':'开始听诊');active('sound',sound)}
function silence(){if(master)master.gain.value=0;sound=false;syncSound()}
function thump(n){
 if(!sound||!audio)return
 let start=audio.currentTime
 function tone(f,d,vol,delay){
 let o=audio.createOscillator(),g=audio.createGain(),t=start+delay;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.57,t+d)
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.011);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.01)}
 tone(n?114:78,n?.122:.18,.72,0);tone(n?155:96,.102,.35,.028)
}
let murmur
function soundFlow(){
 if(!sound)return
 if(!murmur){
 let buf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let src=audio.createBufferSource(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=355;f.Q.value=.86
 src.buffer=buf;src.loop=true;src.connect(f);murmur=audio.createGain();f.connect(murmur);murmur.connect(master);murmur.gain.value=0;src.start()
 }
 let ratio=clamp((time-b.ev.mc)/(b.ev.ac-b.ev.mc),0,1)
 murmur.gain.setTargetAtTime(run&&ratio>0&&ratio<1?(b.p.asA<1?1.3*Math.sin(pi*ratio):b.p.mrA?.79:0):0,audio.currentTime,.015)
}
function advance(dt){
 let prev=time,lo=lock<0?0:b.cut[lock],hi=lock<0?b.T:b.cut[lock+1]
 time+=dt*S.speed
 if(time>=hi)time=lo+(time-lo)%Math.max(.0001,hi-lo)
 if(sound){for(let [i,t] of [b.ev.mc,b.ev.ac].entries())if(time<prev?((t>prev&&t<hi)||(t>=lo&&t<=time)):prev<t&&time>=t)thump(i);soundFlow()}
}
function play(){run=!run;soundFlow();save()}
function phaseAt(i){if(b.cut[i+1]<=b.cut[i]){lock=-1;toast('这一期已并入相邻时期，调低心率后再观察');return}lock=i;time=b.cut[i]+.38*(b.cut[i+1]-b.cut[i]);run=!reduced;dirty=true}
function calc(p){
 let ratio=time/b.T;b=solve(p);time=Math.min(.99999,ratio)*b.T
 if(lock>=0&&b.cut[lock+1]<=b.cut[lock])lock=-1
 if(lock>=0)time=b.cut[lock]+.34*(b.cut[lock+1]-b.cut[lock])
 dirty=true;sync();save()
}
function ecg(t){let g=(x,w)=>Math.exp(-((t-x)**2)/(2*w*w))
 return .2*g(b.ta-.025,.017)-.21*g(.001,.006)+1.16*g(.014,.007)-.32*g(.032,.007)+.31*g(b.ev.ac*.81,.036)}
function excitation(){return time>b.ta-.039?(time-b.ta+.039)/(b.T-b.ta+.039)*.39:time<.112?.39+time*4.55:-4}
function pcg(t){
 let q=t-b.ev.mc,r=t-b.ev.ac,k=(x,f)=>x<0?0:Math.sin(x*f)*Math.exp(-x*32)
 let ratio=clamp(q/(b.ev.ac-b.ev.mc),0,1)
 return k(q,412)+k(r,555)*.78+(ratio>0&&ratio<1?(b.p.asA<1?.52*Math.sin(ratio*pi):b.p.mrA?.37:0)*(Math.sin(t*793)+Math.cos(t*453)):0)
}
function chart(id='trace',cls=''){return '<canvas class="chart '+cls+'" id="'+id+'" aria-label="拖动查看时刻"></canvas>'}
function chartDrag(id){
 let c=$(id);if(!c)return
 function seek(e){
 let box=c.getBoundingClientRect(),frac=clamp(((e.clientX-box.left)/box.width*420-35)/371,0,.99999)
 if(id==='loop'){
 let d=1e9;for(let j=0;j<b.N;j++){let [x,y]=mapPV(b.D.lvv[j],b.D.lvp[j]),s=(x-(e.clientX-box.left)*420/box.width)**2+(y-(e.clientY-box.top)*203/box.height)**2;if(s<d){d=s;frac=j/b.N}}
 }
 time=frac*b.T;run=false;soundFlow();lock=-1;dirty=true}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);seek(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))seek(e)}
}
function ctxFor(id,H){
 let c=$(id);if(!c)return
 if(c.width!==840||c.height!==H*2){c.width=840;c.height=H*2}
 let a=c.getContext('2d');a.setTransform(2,0,0,2,0,0);a.clearRect(0,0,420,H);a.font='14px Microsoft YaHei';a.fillStyle='#506573';a.lineJoin='round';return a
}
function curve(c,n,f,color,width=2,dash=[]){
 c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath()
 for(let i=0;i<=n;i++){let [x,y]=f(i);c[i?'lineTo':'moveTo'](x,y)}
 c.stroke();c.setLineDash([])
}
const redC='#ba3348',blueC='#286691',amber='#af660c',green='#00877c'
function traces(){
 let audioPage=page===3,H=page===4?122:page===1?151:204,c=ctxFor('trace',H);if(!c)return
 let keys=side?['rvp','pap','rap']:['lvp','aop','lap'],hi=Math.ceil((side?Math.max(b.RVSP,b.PASP):Math.max(b.LVSP,b.SBP))/20)*20
 let x=t=>35+t/b.T*371,q=phase(),base=H-22
 c.fillStyle='#b4394810';c.fillRect(x(b.cut[q]),4,x(b.cut[q+1])-x(b.cut[q]),base-4)
 for(let t of b.cut)curve(c,1,i=>[x(t),i?base:5],'#9dafb866',1)
 if(audioPage){
 for(let [idx,fn] of [ecg,pcg].entries()){
 let y=idx?139:60;curve(c,1,i=>[35+i*371,y],'#96acb9',1)
 curve(c,680,i=>[x(b.T*i/680),y-fn(b.T*i/680)*(idx?39:44)],idx?redC:green,2)
 c.fillStyle='#354654';c.fillText(idx?'心音':'心电',0,y)}
 c.fillText('S₁',38,97);c.fillText('S₂',x(b.ev.ac),97);c.fillText('P',x(b.ta)-15,39);c.fillText('T',x(b.ev.ac*.81),33)
 }else{
 let y0=page===0?111:base
 for(let j=0;j<=2;j++){
 let y=y0-(y0-13)*j/2;curve(c,1,i=>[35+i*371,y],'#9dafb888',1);c.fillStyle='#5d7280';c.fillText(hi*j/2,1,y+4)}
 keys.forEach((k,j)=>curve(c,b.N,i=>[x(b.D.t[i]),y0-(y0-13)*b.D[k][i]/hi],[redC,blueC,amber][j],j===0?2.9:2))
 if(page===0){curve(c,b.N,i=>[x(b.D.t[i]),base-46*(b.D.lvv[i]-b.ESV)/b.SV],green,2.4);c.fillText('mL',0,158)}
 }
 c.fillStyle='#496476';c.fillText('0',31,H-4);c.fillText(ms(b.T)+' ms',352,H-4)
 curve(c,1,i=>[x(time),i?base:5],'#1c3443',1.6)
 c.fillStyle='#1c3443';c.beginPath();c.arc(x(time),6,4.4,0,2*pi);c.fill()
}
let vmax,pmax
function mapPV(vol,pr){return [37+363*vol/vmax,173-154*pr/pmax]}
function pvLoop(){
 let c=ctxFor('loop',203);if(!c)return
 vmax=Math.max(170,b.EDV+14,ref.EDV+14);pmax=Math.ceil(Math.max(b.LVSP,ref.LVSP,140)/40)*40
 for(let j=0;j<=4;j++){
 let y=173-j*38.5;curve(c,1,i=>[37+363*i,y],'#7792a44d',1);c.fillText(pmax*j/4,1,y+4)}
 c.fillText('0',31,194);c.fillText(round(vmax)+' mL',355,194);c.fillText('左室压 / mmHg',273,14)
 if(page===2){for(let [f,col] of [[x=>Heart.espvr(x,b.p.con),amber],[Heart.edpvr,blueC]]){c.save();c.beginPath();c.rect(37,10,363,163);c.clip();curve(c,170,i=>mapPV(i,f(i)),col,1.8,[4,3]);c.restore()}}
 for(let a of [ref,b]){
 if(a===ref&&!overlayRef)continue
 curve(c,a.N,i=>mapPV(a.D.lvv[i],a.D.lvp[i]),a===b?redC:'#748592',a===b?3:2,a===b?[]:[6,4]);if(a===b){c.fillStyle='#c547591d';c.fill()}}
 c.fillStyle=redC;c.beginPath();c.arc(...mapPV(sample('lvv'),sample('lvp')),5,0,2*pi);c.fill()
}
function bars(arr){return arr.map(([name,id,x,a,b,step])=>'<label class="bar"><span>'+name+'</span>'+slider(id,x,a,b,step)+'<b id="'+id+'Val">'+x+(id==='hr'?'':'%')+'</b></label>').join('')}
const hrControl=()=>bars([['心率','hr',b.p.hr,45,160,1]])
function setHR(x){S.rate=+x;html('hrVal',x);calc({...b.p,hr:+x})}
function metrics(a=norm){
 return [a.FSV.toFixed(1),pct(a.EF),a.CO.toFixed(2),a.LVSP.toFixed(1),a.LAPmean.toFixed(1),a.EDV.toFixed(1)]
}
function compare(){
 let a=metrics(ref),x=metrics(b)
 return '<div class="values"><b>指标</b><b>'+(page===4?'正常':'对照')+'</b><strong>当前</strong>'+['前向搏出量 mL','射血分数','心输出量 L/min','左室收缩压 mmHg','左房平均压 mmHg','舒张末容积 mL'].map((s,i)=>'<span>'+s+'</span><span>'+a[i]+'</span><b>'+x[i]+'</b>').join('')+'</div>'
}

const legend='<div class="keys"><span>心室压</span><span>动脉压</span><span>心房压</span><small>mmHg</small></div>'
const dataLine=(a,b)=>'<div class="pair"><span>'+a+'</span><b>'+b+'</b></div>'
const tasks=[
 ['只动一个滑块，让搏出量比正常少 12 mL 以上，射血分数低于 47%。','提高后负荷，或降低收缩能力，都能做到。前者左室压更高，后者更低。'],
 ['收缩能力调到 50% 以下，让心输出量回到 4.8 L/min 以上。','这是心衰的代偿。多留水、加快心率、扩张血管。代价可以看左房压。'],
 ['每搏功超过 1.5 J，搏出量不超过 90 mL。','高后负荷下，心脏做了很多功，却没多射多少血。这就是长期高血压让心肌变厚的原因。']]
function checkTask(){
 let n=['hr','pre','svr','con'].filter(k=>b.p[k]!==norm.p[k]).length
 taskPass=[n===1&&norm.SV-b.SV>=12&&b.EF<.47,b.p.con<.5&&b.CO>=4.8,b.SW>1.5&&b.SV<=90][challenge]
 if(taskPass&&!S.marks.includes(challenge)){S.marks.push(challenge);save()}
 html('task',taskPass?'<strong>已达成</strong>　'+tasks[challenge][1]:tasks[challenge][0])
 for(let i=0;i<3;i++){html('task'+i,(S.marks.includes(i)?'✓ ':'')+'挑战 '+(i+1));active('task'+i,i===challenge)}
}
function valvePanel(){
 let pre=side?'右':'左',vents=side?['三尖瓣','肺动脉瓣']:['二尖瓣','主动脉瓣']
 panel.innerHTML=heads()+group('side',['左心 · 体循环','右心 · 肺循环'],side)+note('瓣膜由压差推动。顺着血流方向推开，反向推关。')+legend+chart()+ '<div id="dp"></div>'+hd('四个开关瞬间')+group('jump',['房室瓣关','半月瓣开','半月瓣关','房室瓣开'])+'<div id="whyValve"></div>'+hrControl()
 each('side',2,i=>{side=i;section=i+1;S.side=i;home();valvePanel()})
 each('jump',4,i=>{
 let t=Object.values(b.ev)[i]
 if(side){let key=['rvp','qpv','qpv','qtv'][i],m=b.D[key].findIndex((x,j)=>i===0?x>b.D.rap[j]:i===1?x>8:i===2?b.D.t[j]>.15&&x<=0&&b.D.qpv[j-1]>0:b.D.t[j]>.21&&x>8&&b.D.rap[j]>b.D.rvp[j]-1);if(m>=0)t=b.D.t[m]}
 time=t;run=false;lock=-1;for(let j=0;j<4;j++)active('jump'+j,j===i)
 html('whyValve','<strong>'+[vents[0]+'关闭 · 第一心音',vents[1]+'开放 · 射血开始',vents[1]+'关闭 · 第二心音',vents[0]+'开放 · 充盈开始'][i]+'</strong>')
 })
 on('hr',setHR,'input');chartDrag('trace')
}
function loopPanel(){
 panel.innerHTML=heads()+chart('loop')+'<div class="pair"><span>灰虚线为对照</span><b id="work"></b></div>'+
 bars([['前负荷','pre',round(b.p.pre*100),70,165,5],['后负荷','svr',round(b.p.svr*100),45,210,5],['收缩能力','con',round(b.p.con*100),35,185,5],['心率','hr',b.p.hr,45,160,1]])+
 row(btn('record','记下这一圈')+btn('reset','恢复正常'),'segments')+'<div id="data"></div>'+group('task',['挑战 1','挑战 2','挑战 3'],challenge)+'<p id="task"></p><p id="tip"></p>'
 for(let k of ['pre','svr','con','hr'])on(k,x=>{S.p={...S.p,[k]:k==='hr'?+x:+x/100};html(k+'Val',x+(k==='hr'?'':'%'));calc(S.p)
 html('tip',{pre:'前负荷主要移动环的右边。装得多，射得也多。',svr:'后负荷主要改变左边和高度。阻力增大，射出的血变少。',con:'收缩能力改变收缩末压力容积线的坡度，观察橙色虚线。',hr:'心率加快，留给充盈的时间减少。'}[k])},'input')
 function reset(){S.p={};b=norm;time=.12;loopPanel();sync()}
 each('task',3,i=>{challenge=i;reset()})
 on('record',()=>{ref=b===norm?Heart.solve({}):b;toast('已记下对照，调整滑块看变化')});on('reset',reset);chartDrag('loop')
}
function listenPanel(){
 panel.innerHTML=heads()+row(btn('sound','开始听诊','primary')+btn('slow','放慢观察'),'segments')+
 group('case',['正常','主动脉瓣狭窄','二尖瓣关闭不全'],['normal','as','mr'].indexOf(soundCase))+chart()+'<div id="soundStat"></div>'+hrControl()+hd('电兴奋先于收缩')+note('金色波从窦房结扫过心房，在房室交界停顿，沿室间隔下传到心尖，再向上包住心室。')+
 note('“咚”是房室瓣关闭，第一心音。 “嗒”是半月瓣关闭，第二心音。')+note(({normal:'心率加快时，舒张期缩短得比收缩期多。',as:'狭窄瓣口让血流加速。杂音在两声之间，中间最响。',mr:'二尖瓣关不严，血液倒流。整个收缩期都能听见杂音。'})[soundCase])
 each('case',3,i=>{soundCase=['normal','as','mr'][i];calc({...P[soundCase].p,hr:b.p.hr});listenPanel()})
 on('sound',audioOn);syncSound();on('slow',()=>{S.speed=.15;run=true});on('hr',setHR,'input');chartDrag('trace')
}
function casePanel(){
 let k=S.preset
 panel.innerHTML=heads()+group('case',Object.values(P).map(q=>q.name),Object.keys(P).indexOf(k))+chart('loop','mini')+legend+chart()+'<div id="data"></div>'+
 '<p>'+D.cases[Object.keys(P).indexOf(k)]+'</p>'+row(btn('sound','开始听诊')+btn('five','五条曲线')+btn('custom','自定义'))
 each('case',6,i=>{S.preset=Object.keys(P)[i];section=i>=4?1:0;side=0;home();calc(P[S.preset].p);time=b.T*(S.preset==='mr'?.143:.21);casePanel()})
 on('sound',audioOn);syncSound();on('five',()=>{modal(hd('压力、容积、心电与心音')+legend+chart('wideTrace')+chart('wideAudio')+note('青色为左室容积与心电，底部为合成心音。'));extraCharts()})
 on('custom',()=>{S.p={hr:b.p.hr,pre:b.p.pre,svr:b.p.svr,con:b.p.con};go(2)})
 chartDrag('loop');chartDrag('trace')
}
function extraCharts(){
 let q=page,c=$('trace');c.id='temp';for(let [id,j] of [['wideTrace',0],['wideAudio',3]]){page=j;$(id).id='trace';traces();$('trace').id=id}page=q;c.id='trace'
}
function sync(){
 let i=phase(),a=D.phase[i],tm=ms(time)
 phaseDial();html('play',run?'Ⅱ　暂停':'▶　播放');html('speed',S.speed+'×');html('phaseName',a[0]);html('timer',tm+' / '+ms(b.T)+' ms')
 if($('scrub'))$('scrub').value=time/b.T*1000
 if(page===0){
 for(let j=0;j<7;j++){active('ph'+j,j===i);$('ph'+j).classList.toggle('locked',j===lock)}
 html('fact',a[6]);html('press',a[2]);html('valve',a[3]);html('volume',a[5]+' · '+round(sample('lvv'))+' mL')
 html('explain',D.notes[i]);html('flowDir',a[4]);html('phaseLen',(ms(b.cut[i+1])-ms(b.cut[i]))+' ms')
 html('summary',dataLine('搏出量 / 射血分数',round(b.SV)+' mL　'+round(b.EF*100)+'%')+dataLine('心输出量 / 血压',b.CO.toFixed(1)+' L/min　'+round(b.SBP)+'/'+round(b.DBP)))
 html('lockInfo',lock<0?'点选时期单独循环':'已锁定 · 再点解锁')
 }else if(page===1){
 let [a,x,d]=(side?['rap','rvp','pap']:['lap','lvp','aop']).map(k=>sample(k))
 html('dp',dataLine('心房 → 心室　'+(side?'三尖瓣':'二尖瓣'),a.toFixed(1)+' → '+x.toFixed(1))+dataLine('心室 → 动脉　'+(side?'肺动脉瓣':'主动脉瓣'),x.toFixed(1)+' → '+d.toFixed(1))+note(i===2?'室压已略低于动脉压，惯性让血液继续射出。':D.phase[i][6]))
 }else if(page===2||page===4){
 html('work','每搏功 '+b.SW.toFixed(2)+' J')
 html('data',compare()+(page===2?note('收缩末容积 '+b.ESV.toFixed(1)+' mL　血压 '+round(b.SBP)+'/'+round(b.DBP)):b.p.asA<1?'<strong>最大跨瓣压差 '+round(b.grad)+' mmHg</strong>':b.p.mrA?'<strong>反流 '+b.REG.toFixed(1)+' mL · 总射出 '+b.SV.toFixed(1)+' mL</strong>':''))
 if(page===2)checkTask()
 }else html('soundStat',dataLine('收缩期 / 舒张期',ms(b.ev.ac-b.ev.mc)+' / '+ms(b.T-b.ev.ac+b.ev.mc)+' ms'))
 if($('trace'))traces();if($('loop'))pvLoop()
}
function observation(){
 modal(hd('观察设置')+group('sec',['冠状切面','左心长轴','右心切面'],section)+note('前后移动剖切位置')+slider('depth',depth,-4,4,.05)+row(['血流','标注','大血管','电兴奋','透视','剖开'].map((s,i)=>btn('opt'+i,s,[S.flow,S.labels,S.veins,elec,glass,cut][i]?'on':'')).join(''))+note('透视和剖开作用于示意侧。三种切面均可旋转。瓣口小图为沿血流方向观察的示意。')+btn('ok','完成','primary')+note(credit)+note(notice))
 each('sec',3,i=>{section=i;side=i===2?1:0;depth=0;glass=false;cut=true;split=0;divider();home();if(page===1)valvePanel();$('modal').close()})
 on('depth',x=>{depth=+x;glass=false;cut=true},'input')
 each('opt',6,i=>{if(i<3){let k=['flow','labels','veins'][i];S[k]=!S[k]}else if(i===3)elec=!elec;else if(i===4)glass=!glass;else{cut=!cut;glass=false}
 active('opt'+i,[S.flow,S.labels,S.veins,elec,glass,cut][i]);active('opt4',glass)})
 on('ok',()=>$('modal').close())
}
function build(init){
 silence();section=side=0;depth=0;glass=false;cut=true;elec=page===3;ref=norm;run=!reduced;lock=-1;time=.426
 split=page===0?S.split:page===3?100:0
 if(page===1){side=S.side||0;section=side+1}
 if(page===4){b=solve(P[S.preset].p);if(['as','mr'].includes(S.preset))section=1}
 else if(page===2)b=solve(S.p)
 else b=solve({hr:S.rate,...(page===3?P[soundCase].p:{})})
 time=page===4?b.T*.17:page===3?b.T*.92:page===1?b.T*.14:b.T*.54
 home(init);html('switches',group('mode',['真实外观','对照','示意剖面']))
 divider()
 html('tools','<div class="transport">'+btn('prev','‹')+btn('play','▶　播放','primary')+btn('next','›')+'<canvas id="dial" title="拖动相位环" width="128" height="128"></canvas><b id="phaseName"></b>'+slider('scrub',500,0,1000)+'<span id="timer"></span>'+btn('speed',S.speed+'×')+'</div>'+btn('observe','观察设置')+'')
 toolCam(['复位','正面','左侧','俯视'],[[0,0],[pi/2,0],[0,1.55]])
 $('tools').insertAdjacentHTML('beforeend','<small class="credit">'+credit+'　'+notice+'</small>')
 bindDial();on('play',play);on('prev',()=>phaseAt((phase()+6)%7));on('next',()=>phaseAt((phase()+1)%7))
 on('speed',()=>{let a=[.1,.2,.5,1];S.speed=a[(a.indexOf(S.speed)+1)%4]})
 on('scrub',x=>{time=Math.min(.99999,+x/1000)*b.T;run=false;soundFlow();lock=-1},'input');on('observe',observation)
 if(page===0){
 panel.innerHTML=heads()+'<div class="pair"><small id="lockInfo"></small><b id="phaseLen"></b></div>'+group('ph',phaseNames)+'<h3 id="fact"></h3>'+legend+chart()+
 '<div class="readings">'+[['压力','press'],['瓣膜','valve'],['血流','flowDir'],['容积','volume']].map(([a,k])=>dataLine(a,'<span id="'+k+'"></span>')).join('')+'</div>'+hrControl()+'<div id="summary" class="rule"></div><details><summary>本期详解</summary><p id="explain"></p></details>'
 each('ph',7,i=>{if(lock===i){lock=-1;run=!reduced}else phaseAt(i)})
 chartDrag('trace');on('hr',setHR,'input')
 }else if(page===1)valvePanel();else if(page===2)loopPanel();else if(page===3)listenPanel();else casePanel()
 sync()
}
// Front view of the two active orifices. Its radius follows model opening area.
function valveDetail(){
 let el=$('valveDetail')
 if(!el)return
 el.hidden=!(page===1||page===4&&['as','mr'].includes(S.preset))||zoom>1.32||!!auto
 if(el.hidden)return
 let arr=side?['tv','pv']:['mv','av']
 html('valveDetail',arr.map((k,i)=>{
 let q=sample('q'+k),z=aperture(k),a=k==='mv'?2:3,r=18*z
 let name=({mv:'二尖瓣',av:'主动脉瓣',tv:'三尖瓣',pv:'肺动脉瓣'})[k]
 let st=(k==='mv'&&q<-1&&b.p.mrA)?'反流 ↑':z<.025?'关闭':i&&k==='av'&&b.p.asA<1?'狭窄':i?'射血 ↑':'充盈 ↓'
 let leaf=''
 for(let j=0;j<a;j++)leaf+='<path d="M '+(25+r)+' 25 Q 41 19 46 25" fill="none" stroke="#a77c62" stroke-width="1.3" transform="rotate('+360*j/a+' 25 25)"/>'
 return '<div><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="22" fill="#fff0d7" stroke="#a98978" stroke-width="2"/>'+leaf+'<circle cx="25" cy="25" r="'+r+'" fill="'+(side?'#246699':'#a62041')+'"/></svg><b>'+name+'</b><span>'+st+'</span></div>'
 }).join(''))
}
function phaseDial(){
 let c=$('dial');if(!c)return
 let q=c.getContext('2d'),ang=t=>t/b.T*pi*2-pi/2
 q.clearRect(0,0,128,128)
 for(let j=0;j<7;j++){
 let a=ang(b.cut[j]),e=ang(b.cut[j+1])
 if(e-a<.023)continue
 q.strokeStyle=j===phase()?'#a63746':j<3?'#cf9295':'#90b2c6';q.lineWidth=j===phase()?18:12
 q.beginPath();q.arc(64,64,48,a+.012,e-.012);q.stroke()
 }
 q.fillStyle='#203744';q.font='bold 48px Arial';q.textAlign='center';q.fillText(phase()+1,64,81)
 q.beginPath();q.arc(64+Math.cos(ang(time))*48,64+Math.sin(ang(time))*48,7,0,2*pi);q.fill()
}
function bindDial(){
 let el=$('dial')
 function seek(e){let r=el.getBoundingClientRect(),a=Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)
 time=((a/pi*.5+1.25)%1)*b.T;lock=-1;run=false;soundFlow();dirty=true}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);seek(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))seek(e)}
}
