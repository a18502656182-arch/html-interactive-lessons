const pointer=(g,c=C.c2,r=.025)=>F.arrow([0,0,0],[1,0,0],c,{r,par:g,k:1.26}),cyl=(x,y,z,r,h,m,g)=>mount(new THREE.CylinderGeometry(r,r,h,48),m,x,y,z,g);
function stand(y,w,d){
K.floor.position.y=y-.32;block(0,y-.2,0,w,.2,d,wood);block(0,y-.07,0,w-.12,.08,d-.12,dark);
for(let x of [-1,1])for(let z of [-1,1])cyl(x*(w/2-.26),y-.024,z*(d/2-.26),.062,.022,steel)}
function rings(){
stand(-1.78,7.6,2.48);
let lines=group(stageG),hits=[],extra=[],bridge,vec=[],arcs=[];
for(let x of [-1.86,1.86]){
let g=group(stageG);g.position.x=x;
block(0,-1.67,0,1.4,.19,1.2,enamel,g);
for(let s of [-1,1]){cyl(s*.47,-1.425,0,.094,.37,brass,g);cyl(s*.47,-1.54,0,.145,.09,steel,g)}
const tor=(from,span,m)=>{let q=mount(new THREE.TorusGeometry(1.32,.145,32,160,span),m,0,0,0,g);q.rotation.z=from;return q};
let loop=tor(PI/2+.246,TAU-.492,M.copper());(x>0?hits:extra).push(loop);
{if(x>0){bridge=tor(PI/2-.25,.5,al);bridge.userData.description='跨接片 · 闭合右环';}for(let s of [-1,1]){let q=tube(-.06,.0,.18,.12,brass,g);q.position.set(s*.31,1.28,0);q.rotation.z=-s*.24;(x>0?hits:extra).push(q)}}
for(let [a,b] of [[0,0],[0,-.71],[0,.71],[-.68,0],[.68,0]])vec.push([pointer(lines,C.c2,.021),x+a,b]);
let fg=group(lines);fg.position.x=x;let path=t=>[1.32*cos(t),1.32*sin(t),.167];
F.path(seq(128,i=>path(x<0?PI/2+.246+(TAU-.492)*i/127:TAU*i/128)),C.c1,{par:fg,w:2.6,k:1.56,closed:x>0});
let A=seq(3,j=>pointer(fg,C.c3,.046));arcs.push((I)=>{fg.visible=abs(I)>1e-5;A.forEach((a,j)=>{let t=j*TAU/3+.52;a.to(path(t-.124*Math.sign(I)),path(t+.124*Math.sign(I)))})})}
let dot=F.ball([1.86,1.31,.15],.066,C.c3,stageG);
return {dot,face:ring(dot,.147,C.c3),hits,extra,layers:[lines],labels:[label('闭合铜环',v(-3.18,0,0),'l',C.c1),label('缺口',v(2.15,1.28,0),'r',C.c3)],update(r){bridge.visible=!!r.o;vec.forEach(([a,x,y])=>a.to([x,y,-1.3*r.B/r.z],[x,y,1.3*r.B/r.z]));arcs[0](r.a);arcs[1](r.b)}}}
function mutual(){
stand(-1.58,7.68,2.6);let w=[],posts=[];
tube(-3.38,0,.43,6.76,steel).userData.description='铁芯 · 引导两绕组间的磁通';
for(let s of [-1,1]){
let g=group(stageG);g.position.x=1.5*s;
tube(-1.02,.44,.845,2.04,dark,g);
for(let i of [-1,1]){
tube(i*1.08-.087,.45,1.145,.174,enamel,g);tube(i*1.174-.018,.57,1.11,.036,brass,g);tube(i*1.196-.01,.69,1.04,.02,dark,g);
for(let k=0;k<6;k++){let a=k*PI/3+.26;mount(M.washer(0,.051,.032,18),steel,i*1.216-.016,.91*cos(a),.91*sin(a),g)}
block(i*1.06,-1.235,0,.29,.66,1.15,steel,g);block(i*1.06,-1.49,0,.52,.17,1.56,dark,g);
let x=i*.78;cyl(x,-1.428,.99,.113,.33,brass,g);let end=cyl(x,-1.24,.99,.104,.093,i>0?red:blue,g);posts.push(end);
solid(M.tube([[i*.93,-.9,0],[x,-1.3,.25],[x,-1.3,.97]],.043),cu,g)}
let pts=seq(761,i=>{let t=i/760;return v(1.89*(t-.5),-.909*cos(TAU*19*t),.909*sin(TAU*19*t))});
w.push(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),912,.049,10,false),M.copper(),g))}
let lines=group(stageG),B=group(lines),arr=pointer(lines,C.c1,.04);
let src=v(3.14,0,0),snk=v(-3.14,0,0);
let field=q=>{let a=q.clone().sub(src),b=q.clone().sub(snk);return a.multiplyScalar(a.length()**-3).sub(b.multiplyScalar(b.length()**-3))};
let curves=[];
for(let h of [1.38,1.85,2.45]){let path=F.trace(field,[0,h,0],{h:.042,n:310,stop:p=>p.distanceTo(src)<.1||p.distanceTo(snk)<.1});
for(let j of [-1.33,-.62,0,.68,1.39,2.03,-2.03])curves.push({p:path.map(q=>[q.x,q.y*cos(j),q.y*sin(j)]),c:t=>'#'+F.ramp(t,[C.c1,C.mid,C.c2]).getHexString()})}
let fieldSet=F.lines(curves,{par:B,w:1.54,k:1,op:.8});
let pipe=group(B);for(let z of [-.23,0,.23]){let a=F.path([[-3.23,0,z],[3.23,0,z]],C.c3,{w:2.3,front:true,par:pipe});a.renderOrder=10}
let dot=F.ball([1.54,.44,.81],.071,C.c2,stageG);
return {dot,face:ring(dot),hits:w,extra:posts,layers:[lines],labels:[label('原线圈 I₁',v(-2.21,.65,.64),'l',C.c1),label('副线圈 ℰ₂',v(1.96,.6,.67),'r',C.c2)],update(r){B.visible=r.a>.001;pipe.children.forEach(a=>{a.material.uniforms.k.value=.4+.62*r.a;a.material.uniforms.op.value=Math.min(1,.65*r.a);a.material.depthTest=false});let u=fieldSet.material?.uniforms;if(u?.k)u.k.value=.25+r.a*.52;let a=r.b/(r.p*PI/.8*r.z/4);arr.to([1.5-.84*a,-1.18,1.12],[1.5+.84*a,-1.18,1.12]);posts[2].material=r.o?red:blue;posts[3].material=r.o?blue:red}}}
function rails(){
stand(-.53,7.35,3.52);
let g=group(stageG),lines=group(stageG),extra=[];
for(let z of [-1,1]){
for(let x of [-3.01,3.01]){cyl(x,-.34,z,.15,.4,brass);cyl(x,-.5,z,.21,.07,steel);cyl(x,-.146,z,.13,.15,enamel)}
solid(M.rod([-3.16,0,z],[3.16,0,z],.088),al).userData.description='导轨 · 保持滑动电接触';
for(let x of [-2.8,2.8])cyl(x,0,z,.125,.32,brass)}
let contact=solid(M.rod([-2.8,0,.47],[-2.8,0,.71],.055),steel);solid(M.rod([-2.8,0,-1],[-2.8,0,-.45],.055),steel);
extra.push(solid(M.rod([-2.8,0,-.5],[-2.8,0,.5],.18),M.porcelain()));
for(let i=-3;i<=3;i++)solid(M.rod([-2.8,0,i*.13-.03],[-2.8,0,i*.13+.03],.189),i===3?brass:dark);
let stick=solid(M.rod([0,.21,-1.36],[0,.21,1.36],.132),M.copper(),g);
for(let z of [-1,1]){solid(M.rod([0,.21,z*1.24],[0,.21,z*1.42],.147),brass,g);block(0,.126,z,.36,.077,.27,steel,g)}
for(let i=0;i<=20;i++)block(-2+.2*i,-.54,1.4,.017,.014,i%5?.116:.238,i%5?steel:brass);
for(let x of [-2.16,-1.08,0,1.08,2.16])for(let z of [-.72,0,.72])pointer(lines,C.c2,.019).to([x,-.46,z],[x,.95,z]);
let face=mount(new THREE.PlaneGeometry(1,2),new THREE.MeshBasicMaterial({color:C.c2,side:THREE.DoubleSide,transparent:true,opacity:.16,depthWrite:false}),0,.012,0,lines);face.rotation.x=-PI/2;
let force=pointer(lines,C.c1,.048),current=pointer(lines,C.c3,.035),dot=F.ball([0,.21,1.44],.071,C.c3,g);
return {dot,face:ring(dot,.15,C.c3),hits:[stick],extra,layers:[lines],labels:[label('负载 R',v(-2.8,.18,0),'l',C.c1),label('滑动棒',()=>v(g.position.x,.23,1.24),'r',C.c3),label('磁场 B',v(2.16,.96,-.72),'r',C.c2,1)],update(r){let x=g.position.x=-2+4*r.h;face.position.x=(x-2.8)/2;face.scale.x=x+2.8;contact.visible=!r.o;force.to([x,.7,0],[x+.016*r.b/r.z,.7,0]);current.to([x,.4,.0115*r.b/r.z],[x,.4,-.0115*r.b/r.z])}}}

