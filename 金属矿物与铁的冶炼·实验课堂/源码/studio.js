const T=THREE,PI=Math.PI,TA=2*PI,{sin,cos}=Math;
const GFX={canvas:$('#gl'),uDark:{value:0},Cam};
const renderer=GFX.R=new T.WebGLRenderer({canvas:GFX.canvas,antialias:true,alpha:false,preserveDrawingBuffer:true});
renderer.outputEncoding=T.sRGBEncoding;renderer.autoClear=false;renderer.setScissorTest(true);
function rand(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function tex(n,paint){const e=document.createElement('canvas');e.width=e.height=n;paint(e.getContext('2d'),n);const t=new T.CanvasTexture(e);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const dust=tex(512,(c,n)=>{let r=rand(11);c.fillStyle='#eee';c.fillRect(0,0,n,n);
 for(let i=4;i<=512;i*=2){let a=document.createElement('canvas');a.width=a.height=i;let b=a.getContext('2d'),d=b.createImageData(i,i);for(let j=0;j<d.data.length;j+=4){let x=r()*250;d.data.set([x,x,x,255],j)}b.putImageData(d,0,0);c.globalAlpha=.22;c.drawImage(a,0,0,n,n)}
 c.globalAlpha=.18;for(let i=0;i<2400;i++){c.fillStyle=r()<.3?'#693519':'#f3eee5';c.fillRect(r()*n,r()*n,r()*2,.2+r()**6*110)}});
const maps={};function pano(id){if(!maps[id]){let t=new T.TextureLoader().load('data:image/webp;base64,'+ASSET[id],()=>GFX.epoch=(GFX.epoch||0)+1);t.encoding=T.sRGBEncoding;t.mapping=T.EquirectangularReflectionMapping;maps[id]=t}return maps[id]}
const pinGeo=new T.SphereGeometry(1,8,6);const materials={};function metal(c,rough=.48,m=.52){let k=[c,rough,m].join();return materials[k]??=new T.MeshStandardMaterial({color:c,metalness:m,roughness:rough,map:dust,bumpMap:dust,bumpScale:.009,side:T.DoubleSide})}
function flat(c){return materials['b'+c]??=new T.MeshBasicMaterial({color:c,side:T.DoubleSide})}
const steel=metal(0x8391a1),rim=metal(0xd3dce5,.29,.76),coal=metal(0x292f39),rust=metal(0x9f4f30),brass=metal(0xe6a643),brick=metal(0xb0825c,.88,.05);
const cube=new T.BoxGeometry(),tubeG=new T.CylinderGeometry(1,1,1,24),ballG=new T.SphereGeometry(1,32,20);
function obj(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
function group(g,...v){return obj(g,new T.Group(),...v)}
function mesh(g,geo,m,...v){return obj(g,new T.Mesh(geo,m),...v)}
function box(g,m,x,y,z,w,h,d){let o=mesh(g,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function cyl(g,m,x,y,z,r,h,b=r,seg=48,start=0,arc=TA,open=false){
 let o;if(r===b&&arc===TA&&!open&&seg===48){o=mesh(g,tubeG,m,x,y,z);o.scale.set(r,h,r)}
 else o=mesh(g,new T.CylinderGeometry(r,b,h,seg,1,open,start,arc),m,x,y,z);return o}
function ball(g,m,x,y,z,r){let o=mesh(g,r<.14?pinGeo:ballG,m,x,y,z);o.scale.setScalar(r);return o}
function bar(g,m,a,b,r,square=false){let p=V3(...a),q=V3(...b),mid=p.clone().lerp(q,.5),l=p.distanceTo(q),o=square?box(g,m,...mid.toArray(),r,l,r):cyl(g,m,...mid.toArray(),r,l);o.quaternion.setFromUnitVectors(V3(0,1,0),q.sub(p).normalize());return o}
function pipe(g,m,points,r){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V3(...v))),Math.max(16,points.length*8),r,16,false),m)}
function ring(g,m,x,y,z,r,b){let o=mesh(g,new T.TorusGeometry(r,b,10,56),m,x,y,z);o.rotation.x=PI/2;return o}
function batch(g){let a={};for(let o of g.children)if(o.isMesh&&!o.isInstancedMesh){let k=o.geometry.id+'-'+o.material.id;(a[k]??=[]).push(o)}
 for(let arr of Object.values(a)){if(arr.length<3)continue;let i=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);arr.forEach((o,j)=>{o.updateMatrix();i.setMatrixAt(j,o.matrix);g.remove(o)});g.add(i)}}
const shade=tex(128,(c,n)=>{let p=c.createRadialGradient(64,64,0,64,64,64);p.addColorStop(0,'#000e');p.addColorStop(.6,'#0009');p.addColorStop(1,'#0000');c.fillStyle=p;c.fillRect(0,0,n,n)});
function shadow(g,x,y,z,w,d){let o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,y,z);o.rotation.x=-PI/2;return o}
function plaque(g,txt,x,y,z,w,h,fg='#fff0c9',bg='#182022'){let a=tex(512,(c,n)=>{c.fillStyle=bg;c.fillRect(0,0,n,n);c.scale(1,w/h);c.font='bold '+(n*h/w*.63)+'px Microsoft YaHei,sans-serif';c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,256,256*h/w,484)});a.encoding=T.sRGBEncoding;return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:a}),x,y,z)}
function rail(g,x,y,z,l){for(let i=0;i<=Math.ceil(l/.65);i++)bar(g,brass,[x+l*i/Math.ceil(l/.65),y,z],[x+l*i/Math.ceil(l/.65),y+.59,z],.018);for(let k of [.27,.59])bar(g,brass,[x,y+k,z],[x+l,y+k,z],.022)}
function deck(g,y){
 let h=group(g);box(h,coal,0,y-.18,0,20,.32,10);
 for(let i=-5;i<5;i++)for(let j=-3;j<3;j++)box(h,metal((i+j)%2?0x596271:0x62646c,.75,.32),i*1.9+.95,y-.016,j*1.58+.79,1.891,.032,1.572);
 for(let i=-8;i<=8;i+=.45)box(h,brass,i,y+.006,4.35,.23,.01,.3).rotation.y=-.4;
 rail(h,-9,y,-3.9,18);
 for(let x of [-7,-5.7,5.7,7]){box(h,steel,x,y+4,-3.6,.31,8,.33);for(let i=0;i<8;i++)box(h,coal,x,y+i,-3.6,.42,.07,.45)}
 for(let i=0;i<5;i++)bar(h,i%2?steel:rust,[-18,y+1.5+i*.46,-4.19],[18,y+1.5+i*.46,-4.19],.15);
 for(let x of [-7,-5.7,5.7,7]){
 for(let i=0;i<5;i++){let z=y+1.5+i*.46;bar(h,coal,[x-.06,z,-4.19],[x+.06,z,-4.19],.212);bar(h,rim,[x,z,-4.19],[x,z,-3.57],.06)}
 for(let j=0;j<4;j++)bar(h,steel,[x,y+j*1.55,-3.3],[x+(Math.abs(x)>6?-1:1)*Math.sign(x)*1.3,y+j*1.55+1.5,-3.3],.091,true)}
 for(let k of [-1,1]){
 let x=k*6.3;box(h,coal,x,y+3.96,-3.21,6.2,.25,1.47);rail(h,x-3.1,y+4.09,-2.5,6.2);
 for(let i=0;i<20;i++){box(h,steel,x-2+i*.201,y+.21*i,-2.02,.24,.065,.97);if(i%4===0)box(h,brass,x-2+i*.201,y+.21*i+.35,-1.57,.041,.73,.041)}
 for(let z of [-1.57,-2.46]){bar(h,coal,[x-2,y-.12,z],[x+2,y+4.05,z],.139,true);bar(h,brass,[x-2,y+.71,z],[x+2,y+4.91,z],.034)}
 for(let j=0;j<4;j++){box(h,flat(0xffefc6),x-2+j,y+3.806,-2.74,.54,.052,.12)}
 }
 batch(h)}
class Stage{
 constructor(factory=true){
 const g=this.scene=new T.Scene();g.background=pano(factory?'hall':'pano_day');g.environment=g.background;
 let a=obj(g,new T.HemisphereLight(0xe5f4ff,0xd89669,.98)),b=obj(g,new T.DirectionalLight(0xffecd3,2.25),3,8,4);obj(g,new T.DirectionalLight(0x9cd6ff,1.6),-5,3,-6);
 if(!factory){
 let globe=mesh(g,new T.SphereGeometry(105,192,48),new T.MeshBasicMaterial({side:T.BackSide,map:pano('pano_day')}));globe.scale.x=-1;globe.rotation.y=-1.7;globe.position.y=-32;
 let uv=globe.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,.326+.124*Math.abs((uv.getX(i)*8+.70)%2-1));this.globe=globe}
 let dark;g.userData.tone=f=>{a.intensity=.85-f*.56;b.intensity=1.82-f*1.31;if(!factory&&dark!==f>.5){dark=f>.5;this.globe.material.map=g.background=pano(dark?'pano_night':'pano_day')}}
 this.views={};this.pins=[]}
 labels(s,t,l){return l.labels?this.pins:[]}
 handles(){return this.pins}
 pin(id,t,p,c='',r=34){return {id,t,p,c:'grab '+c,r,v:true}}
 drag(){return {}}
}
const STAGES={};
