function generator(){
stand(-1.94,7.58,3.28);let poles=[],w=[],frame=group(stageG),lines=group(stageG),arrows=[];
for(let s of [-1,1]){
block(s*2.65,-1.76,0,1.34,.27,2.28,enamel);
block(s*2.78,-.1,0,1.01,3.11,2.09,steel);
block(s*2.79,.06,0,1.055,2.54,2.16,dark);
poles.push(block(s*2.25,.08,0,.87,2.55,2.21,s<0?red:blue));
block(s*1.81,.08,0,.059,2.56,2.23,steel);
for(let x of [-.26,.26])for(let z of [-.69,.69])cyl(s*2.78+x,1.486,z,.081,.052,brass)}
cyl(0,-1.806,0,.7,.22,enamel);cyl(0,-1.654,0,.45,.15,steel);cyl(0,0,0,.088,3.54,steel,frame);
for(let y of [-1.52,-1.38,1.48,1.62])cyl(0,y,0,.21,.104,brass,frame).userData.description='滑环 · 随转轴转动';
for(let i=0;i<8;i++){
let x=.076*(i-3.5),pts=[];
for(let j=0;j<4;j++){let a=(j+.5)*PI/2,y=1.06*Math.sign(cos(a)),z=.935*Math.sign(sin(a));for(let k=0;k<=8;k++){let t=j*PI/2+k*PI/16;pts.push([x,y+.159*cos(t),z+.159*sin(t)])}}
w.push(solid(M.tube(pts,.036,true),cu,frame))}
for(let z of [-1.095,1.095])for(let y of [-.76,.76])block(0,y,z,.614,.14,.087,enamel,frame);
for(let y of [-.88,0,.88])for(let z of [-.79,.79])arrows.push([pointer(lines,C.c2,.019),y,z]);
const letters=poles.map((o,i)=>{let c=el('canvas',{width:128,height:128}),g=c.getContext('2d'),tex=new THREE.CanvasTexture(c);let a=mount(new THREE.PlaneGeometry(.71,.71),new THREE.MeshBasicMaterial({map:tex,transparent:true}),i?2.25:-2.25,.4,1.18);return n=>{if(a.name===n)return;a.name=n;g.clearRect(0,0,128,128);g.fillStyle='#fff';g.font='bold 109px Arial';g.fillText(n,23,105);tex.needsUpdate=true}});
for(let s of [-1,1]){let y=1.55+s*.07;block(.34*s,y,0,.26,.087,.16,dark).userData.description='电刷 · 与滑环滑动接触';block(.51*s,y,0,.11,.09,.17,cu);solid(M.tube([[.22*s,1.22,0],[.16*s,1.32,0],[.16*s,y,0]],.03),cu,frame)}
let flow=group(frame),tips=[-1,1].map(s=>pointer(flow,C.c1,.065));
let normal=pointer(lines,C.c3,.053),dot=F.ball([0,1.21,1.0],.071,C.c3,frame);
return {dot,face:ring(dot,.15,C.c3),hits:w,extra:poles,layers:[lines,flow],labels:[label('磁极',v(-2.4,.66,1.1),'l',C.c1),label('线圈',()=>frame.localToWorld(v(0,1.21,.9)),'r',C.c3)],update(r){letters.forEach((fn,j)=>fn(j===r.o?'N':'S'));frame.rotation.y=r.q;normal.traverse(m=>{if(m.material){m.renderOrder=11;m.material.depthTest=false}});normal.to([.16*cos(r.q)+.57*sin(r.q),.48,-.16*sin(r.q)+.57*cos(r.q)],[1.62*cos(r.q)+.57*sin(r.q),.48,-1.62*sin(r.q)+.57*cos(r.q)]);flow.visible=abs(r.b)>1e-6;tips.forEach((a,j)=>{let s=j?1:-1,h=s*Math.sign(r.b);a.to([0,.49*h,s*1.19],[0,-.49*h,s*1.19])});arrows.forEach(([a,y,z])=>a.to([-1.8*r.s,y,z],[1.78*r.s,y,z]));if(poles[0].userData.ref!==r.o){poles[0].userData.ref=r.o;poles[0].material=r.o?blue:red;poles[1].material=r.o?red:blue}}}}
function eddy(){
stand(-2.36,6.18,2.48);let hits=[],extra=[],mag=[],tubes=[],lines=group(stageG),marks=[];
for(let s of [-1,1]){
let x=s*1.57,g=group(stageG);g.position.x=x;
cyl(0,-2.295,0,.96,.14,steel,g);cyl(0,-2.198,0,.86,.096,dark,g);
for(let gap of s<0?[.78]:[0,2.16]){
let body=group(g);tubes.push(body);
let slice=(y,h,r,R,m)=>{let o=M.revolve([[r,y],[R-.013,y],[R,y+.012],[R,y+h-.012],[R-.013,y+h],[r,y+h]],{axis:'y',from:-PI/2+.29+gap/2,ang:TAU-gap});
let mesh=solid(o.wall,m,body);if(o.caps)solid(o.caps,al,body);return mesh};
hits.push(slice(-2.16,4.44,.637,.745,M.copper()));
for(let y of [-2.14,-1.92,2,2.17])slice(y,.086,.726,.796,y===2||y===-1.92?brass:steel)}
let ball=group(g);mag.push(ball);
for(let j of [-1,1]){extra.push(cyl(0,.205*j,0,.482,.393,j<0?red:blue,ball));cyl(0,.404*j,0,.478,.051,steel,ball)}
cyl(0,0,0,.488,.041,brass,ball);
cyl(.94*s,0,-.04,.027,3.83,steel,g);for(let i=0;i<=12;i++){let x=.94*s;solid(M.rod([x,1.8-.3*i,-.04],[x+s*(i%3?.11:.224),1.8-.3*i,-.04],.018),i%3?al:brass,g)}
marks.push(F.ball([x+s*.94,0,-.04],.062,C.c3,stageG))}
let currents=[];
for(let j of [-1,1]){
let c=group(lines);c.position.x=1.57;currents.push(c);
let pt=t=>[.774*cos(t),0,-.774*sin(t)];
F.path(seq(100,i=>pt(TAU*i/100)),C.c1,{closed:true,par:c,k:1.58,w:3.25});
for(let k=0;k<3;k++){let a=TAU*k/3-1.5;pointer(c,C.c3,.049).to(pt(a+j*.19),pt(a-j*.19))}}
let dot=F.ball([2.21,1.18,.4],.07,C.c3,stageG);
return {dot,face:ring(dot,.14,C.c3),hits,extra,layers:[lines],labels:[label('开槽管',v(-2.3,.85,0),'l',C.c2),label('完整铜管',v(2.23,1.19,.38),'r',C.c1)],update(r){tubes[1].visible=!r.o;tubes[2].visible=!!r.o;for(let j of [0,1]){marks[j].position.y=mag[j].position.y=1.76-3*(j?r.b:r.a);let c=currents[j];c.position.y=mag[1].position.y+(j?.596:-.596);c.visible=!!r.o&&r.vs>.01&&abs(c.position.y)<2.14}}}}
shop.push(rings,mutual,rails,generator,eddy)

