// Unit-space atom positions and bond orders are supplied by the bank.
// One indexed surface per model, one rotation uniform per frame.
const pigment={O:'#fa594b',C:'#495a72',H:'#e2eef4',N:'#428cff'},radii={H:.26,C:.395,N:.384,O:.385}
const plus=(u,v)=>u.map((a,i)=>a+v[i]),scale=(u,s)=>u.map(a=>a*s)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=v=>scale(v,1/Math.hypot(...v))
const shift=(a,b)=>plus(a,scale(b,-1))
function structure(m){
 const balls=m.sites.map((v,i)=>({v,r:radii[m.atoms[i]],col:pigment[m.atoms[i]]})),rods=[]
 for(const [a,b,n] of m.bonds){
 const axis=unit(shift(m.sites[a],m.sites[b])),side=unit(cross(axis,Math.abs(axis[2])<.8?[0,0,1]:[1,0,0]))
 for(let i=0;i<n;i++){
 const s=scale(side,(i-(n-1)/2)*.211)
 rods.push([plus(m.sites[a],s),plus(m.sites[b],s),n===1?.094:.064])
 }
 }
 return {balls,rods}
}
function orientation(x,y){
 const a=Math.sin(y),b=Math.cos(y),c=Math.sin(x),d=Math.cos(x)
 return [b,c*a,-a*d,0,d,c,a,-c*b,d*b]
}
function staticView(m){
 const {balls,rods}=structure(m),mat=orientation(.27,.45),project=v=>[0,1,2].map(i=>v[0]*mat[i]+v[1]*mat[i+3]+v[2]*mat[i+6])
 const pts=balls.map(b=>({...b,v:project(b.v)})).sort((a,b)=>a.v[2]-b.v[2])
 return '<svg class="still" viewBox="-1.93 -1.62 3.86 3.24"><defs>'+pts.map(({col},i)=>'<radialGradient id="s'+i+'" cx=".32" cy=".24" r=".79"><stop stop-color="#fff"/><stop offset=".28" stop-color="'+col+'"/><stop offset=".68" stop-color="'+col+'"/><stop offset="1" stop-color="#102941"/></radialGradient>').join('')+'</defs>'+rods.map(([a,b,r])=>{let [x,y]=project(a),[u,v]=project(b);return `<path d="M${x} ${-y}L${u} ${-v}" stroke="#96b7cc" stroke-width="${r*2}"/>`}).join('')+pts.map(({v,r},i)=>`<circle cx="${v[0]}" cy="${-v[1]}" r="${r}" fill="url(#s${i})"/>`).join('')+'</svg>'
}
function geo(m){
 const {balls,rods}=structure(m),v=[],ix=[]
 function surface(lon,lat,col,fn){
 const offset=v.length/9,rgb=col.match(/[0-9a-f]{2}/gi).map(x=>parseInt(x,16)/255)
 for(let j=0;j<=lat;j++)for(let i=0;i<=lon;i++){
 const [p,n]=fn(i/lon*2*Math.PI,j/lat)
 v.push(...p,...n,...rgb)
 const k=offset+j*(lon+1)+i
 if(i<lon&&j<lat)ix.push(k,k+1,k+lon+1,k+lon+1,k+1,k+lon+2)
 }
 }
 for(let {v:p,r,col} of balls)surface(32,20,col,(a,t)=>{
 let b=t*Math.PI,n=[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)]
 return [plus(p,scale(n,r)),n]
 })
 for(let [p,q,r] of rods){
 let d=shift(q,p),z=unit(d),x=unit(cross(z,Math.abs(z[1])<.9?[0,1,0]:[0,0,1])),y=cross(z,x)
 surface(16,1,'#859eae',(a,t)=>{
 const n=plus(scale(x,Math.cos(a)),scale(y,Math.sin(a)))
 return [plus(plus(p,scale(d,t)),scale(n,r)),n]
 })
 }
 return [new Float32Array(v),new Uint16Array(ix)]
}
function newRenderer(){
 let canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 if(!gl)return null
 let p=gl.createProgram()
 function shader(t,s){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('shader');gl.attachShader(p,sh)}
 shader(gl.VERTEX_SHADER,`attribute vec3 pos,nor,tint;uniform mat3 rot;uniform vec2 fit;varying vec3 n,v;
 void main(){vec3 a=rot*pos;n=rot*nor;v=tint;gl_Position=vec4(a.xy*fit,-a.z*.32,1.);}`)
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 n,v;
 void main(){
 vec3 u=normalize(n);vec3 l=normalize(vec3(-.56,.78,.64));
 float d=max(dot(l,u),0.),a=pow(1.-max(0.,u.z),3.);
 float spec=pow(max(dot(u,normalize(l+vec3(0.,0.,1.))),.0),48.);
 vec3 rgb=v*(.43+.65*d)+vec3(.87,.99,1.)*spec*.9+vec3(.05,.69,.86)*a*.75;
 rgb+=vec3(.04,.13,.22)*max(-u.y,.0);gl_FragColor=vec4(rgb,1.); }`)
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null
 gl.useProgram(p);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 ;['pos','nor','tint'].forEach((k,i)=>{let a=gl.getAttribLocation(p,k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)})
 const rot=gl.getUniformLocation(p,'rot'),fit=gl.getUniformLocation(p,'fit')
 let len,bound
 return {canvas,
 load(m){bound=Math.max(...m.sites.map((p,i)=>Math.hypot(...p)+radii[m.atoms[i]]))+.06;if(!surfaces.has(m))surfaces.set(m,geo(m));let [v,i]=surfaces.get(m);len=i.length;gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW)},
 draw(x,y){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 let a=Math.min(devicePixelRatio,1.5,420/w,332/h),W=Math.round(w*a),H=Math.round(h*a)
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
 let k=Math.min(W,H)/bound
 gl.uniform2f(fit,k/W,k/H);gl.uniformMatrix3fv(rot,false,orientation(x,y))
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,len,gl.UNSIGNED_SHORT,0)
 }}
}
const surfaces=new WeakMap()
let renderer,stopView=()=>{},rotate=()=>{},frames=0
function prime(){if(renderer!==undefined)return;try{renderer=newRenderer()}catch{renderer=null}}
function mountModel(m){
 const box=$('#globe')
 function still(){stopView();box.innerHTML=staticView(m);$('#drag').textContent='静态示意 · 球棍模型'}
 try{
 if(renderer===undefined)renderer=newRenderer()
 if(!renderer||renderer.canvas.getContext('webgl').isContextLost())return still()
 let {canvas}=renderer
 box.replaceChildren(canvas);renderer.load(m)
 let x=m.atoms==='NHHH'?.49:.16,y=.21,drag=null,id=0,last=0,visible=true,wait=0
 const on=()=>!document.hidden&&visible&&!modal.open&&box.isConnected
 function spin(t){
 id=0;if(!on())return
 if(!drag&&t>wait)y+=Math.min(40,t-last)*.00029
 last=t;renderer.draw(x,y);frames++
 id=requestAnimationFrame(spin)
 }
 function update(){cancelAnimationFrame(id);id=0;if(on()){last=performance.now();id=requestAnimationFrame(spin)}}
 const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()})
 obs.observe(box);document.addEventListener('visibilitychange',update)
 const lost=e=>{e.preventDefault();renderer=null;still()}
 canvas.addEventListener('webglcontextlost',lost)
 rotate=(a,b)=>{x+=a;y+=b;wait=performance.now()+2800}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag){rotate((e.clientY-drag[1])*.015,(e.clientX-drag[0])*.015);drag=[e.clientX,e.clientY]}}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null
 stopView=()=>{visible=false;cancelAnimationFrame(id);obs.disconnect();document.removeEventListener('visibilitychange',update);canvas.removeEventListener('webglcontextlost',lost);rotate=()=>{};stopView=()=>{}}
 refreshView=update;update()
 }catch{renderer=null;still()}
}
let refreshView=()=>{}
