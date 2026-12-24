let stageG,idx=0,S,sceneObj,run=false,tab=0,layer=true,focus=false,rate=1,cinematic=false,looping=false,guide=false,hovering=null;
let defaultsM=()=>({cu:M.copper(),steel:M.steel(),dark:M.ink('#222931'),brass:M.gold(),wood:M.wood(),enamel:M.glaze('#343b41'),al:M.steel('#d4dde4'),blue:M.glaze('#144f81'),red:M.glaze('#a53519')});
const {cu,steel,dark,brass,wood,enamel,al,blue,red}=defaultsM(),solid=(g,m,P=stageG)=>M.mesh(g,m,P);
const mount=(geom,m,a,b,c,parent=stageG)=>{let mesh=M.mesh(geom,m,parent);mesh.position.set(a,b,c);return mesh},tube=(a,r,R,w,m,P=stageG)=>mount(M.washer(r,R,w),m,a,0,0,P);
const block=(x,y,z,w,h,d,m,P=stageG)=>{let X=w/2,Z=d/2,r=Math.min(.075,h*.2),s=new THREE.Shape();s.moveTo(-X+r,-Z);s.lineTo(X-r,-Z);s.quadraticCurveTo(X,-Z,X,-Z+r);s.lineTo(X,Z-r);s.quadraticCurveTo(X,Z,X-r,Z);s.lineTo(-X+r,Z);s.quadraticCurveTo(-X,Z,-X,Z-r);s.lineTo(-X,-Z+r);s.quadraticCurveTo(-X,-Z,-X+r,-Z);let geo=new THREE.ExtrudeGeometry(s,{depth:h-2*r,bevelThickness:r,bevelSize:r,bevelSegments:4});geo.rotateX(-PI/2);return mount(geo,m,x,y-h/2+r,z,P)};

function fields(mag){
let A=v(-D,0,0),B=v(D,0,0),field=q=>{let a=q.clone().sub(A),b=q.clone().sub(B);return a.multiplyScalar(a.length()**-3).sub(b.multiplyScalar(b.length()**-3))},paths=[];
for(let r of [.72,1.18,1.84,2.64,4.94]){
let q=F.trace(field,[0,r,0],{h:.04,n:260,stop:p=>p.distanceTo(A)<.1||p.distanceTo(B)<.1});
for(let j=0;j<9;j++){let a=TAU*(j+.6)/9;if(r<=3&&r*cos(a)<-1.48||r>3&&j!==6)continue;
let pts=q.map(b=>[b.x,b.y*cos(a),b.y*sin(a)]);for(let P of (r<3?[pts]:[pts])){if(P.length>4)paths.push({p:P,c:t=>"#"+F.ramp(.98-.96*t,[C.c2,C.c2,C.mid,C.c1,C.c1]).getHexString()})}}}
return F.lines(paths,{par:mag,w:innerWidth<600?1.12:1.59,k:1.03,op:K.dark?.84:.97,persp:1,deco:1})}

function makeMagnet(){
K.floor.position.y=y0-.01;let mag=group(stageG);
block(.22,y0+.115,0,7.99,.23,2.75,wood);block(.22,y0+.255,0,7.83,.055,2.56,dark);
for(let z of [-.48,.48])solid(M.rod([-3.52,y0+.36,z],[4,y0+.36,z],.063),steel);
for(let side of [-1,1]){
let k=mid+side*(L/2+.09);tube(k-.095,.975,1.36,.19,enamel);tube(k+side*.098-.015,1.04,1.32,.03,brass);
tube(k+side*.118-.01,1.13,1.26,.02,dark);
for(let i=0;i<8;i++){let a=TAU*(i+.5)/8;mount(M.washer(0,.046,.053,20),steel,k+side*.132-.026,1.2*cos(a),1.2*sin(a))}
block(k,-1.36,0,.28,.46,1.64,dark);block(k,-1.49,0,.36,.08,1.76,steel);
let u=k+side*.27;
mount(new THREE.CylinderGeometry(.10,.11,.23,32),brass,u,-1.45,1.04);
solid(M.tube([[k-side*.09,-1.16,0],[k-side*.1,-1.31,.16],[u,-1.31,.74],[u,-1.34,1.04]],.033),cu)}
tube(mid-L/2,.993,1.11,L,enamel);
let helix=seq(N*42+1,i=>{let t=i/(N*42);return v(mid+L*(t-.5),-R*cos(TAU*N*t),R*sin(TAU*N*t))});
let wind=solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix),N*54,.039,10,false),cu);
let red=M.glaze('#b63617'),blue=M.glaze('#185692');
let parts=[tube(-1.22,0,.457,1.21,red,mag),tube(.01,0,.457,1.21,blue,mag)];tube(-.038,0,.466,.076,steel,mag);
for(let s of [-1,1]){
tube(1.22*s-.044,0,.447,.088,steel,mag);tube(1.11*s-.015,.454,.465,.03,brass,mag);
const x=s*.61;
const strokes=s<0?[[[-.105,-.136],[-.105,.136],[.105,-.136],[.105,.136]]]:[[[.10,.101],[.044,.135],[-.06,.13],[-.111,.084],[-.086,.022],[.078,-.035],[.103,-.105],[.039,-.142],[-.068,-.134],[-.114,-.09]]];
let ink=M.porcelain();for(let side of [-1,1])for(let pts of strokes)for(let j=1;j<pts.length;j++){let f=([a,b])=>[x+a*side,.462*sin(.017+b/.462),side*.462*cos(.017+b/.462)];solid(M.rod(f(pts[j-1]),f(pts[j]),.021),ink,mag)}}
block(.08,-1.42,0,.88,.17,1.33,steel,mag);block(.08,-1.29,0,.69,.12,1.14,dark,mag);
mount(new THREE.CylinderGeometry(.115,.115,.87,36),steel,.08,-.87,0,mag);
mount(new THREE.CylinderGeometry(.2,.2,.09,36),brass,.08,-1.19,0,mag);
let dot=F.ball([1.275,0,0],.07,C.c2,mag)
let face=ring(dot,.141,C.c2),B=fields(mag);
const marker=F.arrow(v(),v(-1,0,0),C.c3,{r:.029,k:1.1,par:mag});
const poles=parts.map(o=>o.material);
return {dot,face,hits:parts,extra:[wind],layers:[B,marker],labels:[label('铜线圈',v(-2.45,.86,.6),'l',C.c1),label('磁铁',()=>v(mag.position.x+1.27,0,0),'r',C.c2)],update(r){
mag.position.x=r.x;
if(mag.userData.pole!==r.o){mag.userData.pole=r.o;mag.rotation.y=r.o?PI:0;dot.position.x=r.s*1.275;marker.to(v(-1.29,0,0),v(-1.95,0,0))}
},zoom:[mag,wind,mag,wind]}
}
const shop=[makeMagnet];

