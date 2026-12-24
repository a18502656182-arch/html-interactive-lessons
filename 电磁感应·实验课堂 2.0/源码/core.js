const {V3:V,TAU,C,el,h2,sec,p,tip,fx,kv,btn,slider,chart,clamp,tween,lerp,root}=K;
const {sin,cos,sqrt,PI,exp,abs}=Math,seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),v=(...x)=>new V(...x), group=(parent=root)=>{const g=new THREE.Group();parent.add(g);return g};
const fmt=(x,n=2)=>(abs(x)<.5*10**(-n)?0:x).toFixed(n),pct=x=>fmt(x*100,1)+'%',pick=(e,objs)=>K.pick(e,objs)[0]?.object;
const glow=(obj,on)=>{let m=obj.material,u=m.uniforms;if(u?.k){if(!m.userData.k)m.userData.k=u.k.value;u.k.value=m.userData.k*(on&&K.dark?1.34:1)}if(u?.w){if(!m.userData.w)m.userData.w=u.w.value;u.w.value=m.userData.w*(on?1.5:1)}if(m.emissive)m.emissive.copy(F.col(C.c1)).multiplyScalar(on?.19:0);K.wake()};
function hint(s){const n=K.$('#gl');n.style.cursor=s?'pointer':'grab';if(s)K.toast(s);else K.$('#toast').classList.remove('show')}
function setHover(fn){let last=null;const f=e=>{let next=e?fn(e):null;if(next!==last){if(last)last.light(false);last=next;if(last)last.light(true);hint(last?.text);if(last&&e&&innerWidth>650){let n=K.$('#toast');n.style.width='max-content';n.style.transitionProperty='opacity';n.style.left=clamp(e.clientX,n.offsetWidth/2+12,innerWidth-n.offsetWidth/2-12)+'px';n.style.top=clamp(e.clientY+28,68,innerHeight-100)+'px'}}};K.$('#gl').onpointerleave=()=>f(null);return f}
function scrub(a,b,fn,done,d=.86){K.stop();tween(d,t=>fn(lerp(a,b,t)),done)}
function course(page,q,about='',credit=''){
K.start({key:'univ.preview.v2.'+K.theme,about:'<p>拖动空白区域旋转，滚轮或双指缩放。单击底部课题名可复位。</p>'+about,credit,pages:{main:page},quiz:[{q:q[0],o:q[1],a:0,go:'main',e:q[2]}]})}
function stroke(g,a,c,w=1.4){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function disk(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
function ring(o,r=.148,c=C.c1){let a=F.path(seq(48,i=>[r*cos(TAU*i/48),r*sin(TAU*i/48),0]),c,{closed:true,k:1,w:1.6,par:o});return ()=>a.quaternion.copy(o.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(K.camera.quaternion)}
function label(t,point,side,c,pri=0){return {t,p:point,side,c,pri}}
