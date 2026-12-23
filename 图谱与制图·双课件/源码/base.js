const T=THREE, $=id=>document.getElementById(id), v=(...a)=>new T.Vector3(...a),pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,t)=>a+(b-a)*t,round=Math.round
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,key=isH?'codex.heart.real.v1':'codex.views.real.v1'
let S={page:0,big:false,part:3,speed:.2,split:50,rate:75,steps:[0,0,0,0],level:0,done:[],found:[],p:{},marks:[],preset:'normal',flow:true,labels:true,veins:true}
try{Object.assign(S,JSON.parse(localStorage.getItem(key))||{})}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{}}
const pages=isH?['一次心跳','瓣膜听谁的','压力容积环','心电与心音','哪里出了问题']:['三个影子','三束光求交','一步步反推','线框找面','两张图够吗','动手切一个']
let page=S.page, dirty=true,auto=false,zoom=1,yaw=0,pitch=0,aim=null,span=16,ctr=v(),w,h,quality=1,last=0,slow=0
const btn=(id,t,cls='')=>'<button id="'+id+'" class="'+cls+'">'+t+'</button>', row=(s,c='')=>'<div class="row '+c+'">'+s+'</div>', group=(id,a,k=-1)=>row(a.map((x,i)=>btn(id+i,x,k===i?'on':'')).join(''),'segments'),note=s=>'<p>'+s+'</p>',hd=s=>'<h3>'+s+'</h3>',slider=(id,x,a,b,s=1)=>'<input aria-label="'+id+'" type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+s+'" value="'+x+'">',num=i=>String(i).padStart(2,'0')
function on(id,fn,ev='click'){if($(id))$(id)['on'+ev]=e=>{fn(e.target.value,e);dirty=true;save()}}
const each=(id,n,f)=>{for(let i=0;i<n;i++)on(id+i,()=>f(i))}
function html(id,s){if($(id)&&$(id).innerHTML!==String(s))$(id).innerHTML=s}
function active(id,x){$(id)?.classList.toggle('on',!!x)}
document.body.insertAdjacentHTML('afterbegin',`<header><div class="brand"><div class="emblem"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round">${isH?'<path d="M20 35C-12 16 11 -2 20 10C30 -2 51 16 20 35Z"/><path d="M1 20h11l4-7 5 14 4-8h14"/>':'<path d="M20 2 37 11 37 29 20 38 3 29 3 11Z M3 11 20 20 37 11 M20 20V38 M11 6.6 28 15.3V24L37 19"/>'}</svg></div><div><h1>${isH?'心动周期':'三视图反推'}</h1><small>${isH?'CARDIAC CYCLE':'ORTHOGRAPHIC VIEWS'}</small></div></div><div id="switches"></div><div class="row actions">${btn('big','大字')+btn('pure','纯画面')+btn('info','说明')+btn('quiz','自测','primary')}</div></header>
<main><section id="stage"><div id="view"><div id="labels"></div><div id="overlay"></div></div><div id="tools"></div></section>
<aside id="panel"></aside></main>
<nav>${pages.map((name,i)=>btn('page'+i,'<i>'+num(i+1)+'</i>'+name)).join('')}</nav>
<dialog id="modal"><div id="content"></div>${btn('close','×')}</dialog><div id="toast"></div>${btn('return','退出纯画面')}`)
const view=$('view'),panel=$('panel'),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,180),R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true}),canvas=R.domElement
view.prepend(canvas);canvas.setAttribute('aria-label','三维场景 · 拖动旋转，滚轮缩放')
const heads=(s='')=>'<div class="chapter"><span>'+num(page+1)+'</span><h2>'+pages[page]+'</h2>'+s+'</div>'
function resize(){w=view.clientWidth;h=view.clientHeight;R.setPixelRatio(Math.max(.85,Math.min(2,devicePixelRatio)*quality));R.setSize(w,h,false);dirty=true}
function look(y=0,x=0,z=1,quick=false){aim={y:y+2*pi*round((yaw-y)/(2*pi)),x,z};if(quick||reduced){yaw=y;pitch=x;zoom=z;aim=null}auto=false;dirty=true}
function camera(){
 let r=span/zoom/2;cam.left=-r*w/h;cam.right=-cam.left;cam.top=r;cam.bottom=-r
 cam.position.setFromSphericalCoords(65,pi/2-pitch,yaw).add(ctr);cam.lookAt(ctr);cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function xy(p){let a=p.clone().project(cam);return [(1+a.x)*w*.5,(1-a.y)*h*.5]}
function pick(e,objects){let b=canvas.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam);return rc.intersectObjects(objects,false)[0]}
let ttl
function toast(s){html('toast',s);$('toast').classList.add('show');clearTimeout(ttl);ttl=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function modal(s){html('content',s);$('modal').showModal();$('modal').scrollTop=0}
function go(i,init=false){page=S.page=(i+pages.length)%pages.length;document.body.dataset.page=page;auto=false;aim=null;panel.scrollTop=0
 pages.forEach((p,k)=>active('page'+k,k===page));$('page'+page).scrollIntoView({block:'nearest',inline:'nearest'});html('labels','');html('overlay','');build(init);resize();save();window.scrollTo(0,0)}
function toolCam(labels,angles){
 html('tools',$('tools').innerHTML+group('cam',labels)+btn('orbit','环绕'))
 each('cam',labels.length,i=>{if(i===0)home();else look(...angles[i-1]);active('orbit',false)})
 on('orbit',()=>{aim=null;auto=!auto;active('orbit',auto)})
}
function noiseTex(){
 let a=new Uint8Array(256*256*4),seed=79;for(let i=0;i<a.length;i++){seed=Math.imul(1664525,seed)+1013904223|0;a[i]=seed>>>24}
 let t=new T.DataTexture(a,256,256);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const grain=noiseTex()

