const {V3:V,TAU,C,el,h2,sec,p,tip,btn,slider,chart,clamp,lerp,root}=K;
const {sin,cos,sqrt,PI,exp,abs}=Math,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),v=(...x)=>new V(...x), group=(parent=root)=>{const g=new THREE.Group();parent.add(g);return g};
const fmt=(x,n=2)=>(abs(x)<.5*10**(-n)?0:x).toFixed(n).replace("-","−"),pick=(e,objs)=>K.pick(e,objs)[0]?.object;
const glow=(obj,on)=>{let m=obj.material,u=m.uniforms;if(u?.k){if(!m.userData.k)m.userData.k=u.k.value;u.k.value=m.userData.k*(on&&K.dark?1.34:1)}if(u?.w){if(!m.userData.w)m.userData.w=u.w.value;u.w.value=m.userData.w*(on?1.5:1)}if(m.emissive)m.emissive.copy(F.col(C.c1)).multiplyScalar(on?.19:0);K.wake()};
function stroke(g,a,c,w=1.4){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function disk(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
function ring(o,r=.148,c=C.c1){let a=F.path(seq(48,i=>[r*cos(TAU*i/48),r*sin(TAU*i/48),0]),c,{closed:true,k:1,w:1.6,par:o});return ()=>a.quaternion.copy(o.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(K.camera.quaternion)}
function label(t,point,side,c,pri=0){return {t,p:point,side,c,pri}}
