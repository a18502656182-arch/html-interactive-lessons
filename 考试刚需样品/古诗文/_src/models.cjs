// Dev-time only. Run beside assets, using three@0.172 and Playwright.
const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
await page.addScriptTag({content:"var exports={};"+fs.readFileSync(require.resolve('three'),'utf8')})
const imgs=await page.evaluate(()=>{
const T=exports,r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),V=(...a)=>new T.Vector3(...a)
r.setSize(640,640);const s=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,80)
cam.position.z=20
s.add(new T.HemisphereLight(0xfff6df,0xe5b697,1.42))
for(const [x,y,z,i] of [[-4,6,4,2.6],[3,4,-2,2.1],[-3,1,0,.5]]){
 const L=new T.DirectionalLight(0xfff8ed,i);L.position.set(x,y,z);s.add(L)
}
let root=new T.Group();s.add(root)
const mat=(color,shine=38)=>new T.MeshPhongMaterial({color,shininess:shine,specular:shine>60?0xb59968:0x353634,side:T.DoubleSide})
const j=mat(0x187064,80),ink=mat(0x163b37),gold=mat(0xd29a48,89),rust=mat(0xa7301c),red=mat(0xd34a27,52),paper=mat(0xffe5ad),wood=mat(0x642c1d)
function mesh(geo,ma,x=0,y=0,z=0){const obj=new T.Mesh(geo,ma);obj.position.set(x,y,z);root.add(obj);return obj}
function bar(rad,y,h,m,x=0,z=0,t=rad){return mesh(new T.CylinderGeometry(t,rad,h,64),m,x,y,z)}
function ball(x,y,z,a,b,c,m){mesh(new T.SphereGeometry(1,56,36),m,x,y,z).scale.set(a,b,c)}
function wire(pts,rad,m){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),42,rad,8),m)}
const out={}
function snap(n,x,y,z){
 root.rotation.set(x,y,z,'ZXY')
 const b=new T.Box3().setFromObject(root,true),dim=b.getSize(V()),sc=3.72/Math.max(dim.x,dim.y)
 root.scale.setScalar(sc);root.position.copy(b.getCenter(V()).multiplyScalar(-sc));r.render(s,cam)
 out[n]=r.domElement.toDataURL('image/webp',.97).split(',')[1];s.remove(root);root=new T.Group();s.add(root)
}
bar(.15,.49,3.35,j);bar(.19,-.91,.58,ink);bar(.17,1.98,.41,wood)
for(let [y,h] of [[-1.2,.1],[-1.08,.035],[-.67,.08],[-.55,.02],[1.765,.06],[1.855,.025],[2.15,.09]])bar(.195,y,h,gold)
ball(0,2.2,0,.16,.12,.16,ink)
wire([[0,2.25,0],[.16,2.6,0],[0,2.84,0],[-.16,2.6,0],[0,2.25,0]],.035,rust)
for(let i=0;i<18;i++){let t=i*.35;wire([[.147*Math.cos(t),-.52,.147*Math.sin(t)],[.152*Math.cos(t+.5),.2,.152*Math.sin(t+.5)],[.148*Math.cos(t),1.78,.148*Math.sin(t)]],.005,gold)}
let p=[[0,-2.71],[.09,-2.45],[.172,-2.19],[.212,-1.87],[.205,-1.63],[.18,-1.24],[0,-1.24]],geo=new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),96)
let a=geo.attributes.position,colors=[]
for(let i=0;i<a.count;i++){let y=a.getY(i),c=new T.Color(0x102528).lerp(new T.Color(0xf8dba4),Math.min(1,Math.max(0,(y+2.08)*1.85+.035*Math.sin(i*56))));a.setX(i,a.getX(i)-Math.max(-y-2,0)**2*.6);colors.push(c.r,c.g,c.b)}
geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();mesh(geo,new T.MeshPhongMaterial({vertexColors:true}))
snap('brush',.25,.05,-.82)
for(const x of [-1.26,1.26]){
 bar(.145,0,3,wood,x);bar(.31,0,2.39,j,x)
 for(const sign of [-1,1]){
 bar(.3,sign*1.203,.05,paper,x);bar(.186,sign*1.42,.14,gold,x)
 for(const k of [1.13,.98,.93])bar(.318,sign*k,.035,gold,x)
 }}
mesh(new T.BoxGeometry(2.55,2.32,.06),paper,0,0,-.02)
for(const sign of [-1,1]){mesh(new T.BoxGeometry(2.52,.17,.06),ink,0,sign*1.09,0);mesh(new T.BoxGeometry(2.49,.025,.06),gold,0,sign*.91,0)}
for(let x=-.7;x<.9;x+=.29)for(let t=.67;t>-.65+.3*Math.sin(x*100);t-=.19){
 const v=.065+.055*Math.abs(Math.cos(78*x+t*9));mesh(new T.BoxGeometry(v,.105,.02),ink,x,t,.02).rotation.z=.16*Math.sin(t*37)
}
mesh(new T.BoxGeometry(.2,.23,.02),red,-.7,-.64,.02)
snap('scroll',.56,-.44,-.3)
for(let k of [-1,1]){
 bar(.57,k*1.02,.23,ink);bar(.62,k*.93,.07,gold);bar(.5,k*1.16,.07,gold)
 bar(.283,k*1.24,.15,rust);ball(0,k*1.4,0,.155,.17,.155,j)}
ball(0,0,0,1.22,1.04,1.22,red)
for(let i=0;i<16;i++){let t=i*Math.PI/8;wire(Array.from({length:17},(_,k)=>{let y=k*.115-.92,d=1.229*Math.sqrt(1-(y/1.04)**2);return [Math.cos(t)*d,y,Math.sin(t)*d]}),.019,gold)}
for(let i=-8;i<=8;i++)wire([[0,-1.42,0],[i*.011,-1.76,0],[i*.027+.12,-2.34+.05*Math.sin(i),.04*Math.cos(i)]],.028,i%4?rust:gold)
bar(.125,-1.675,.145,gold)
wire([[0,1.49,0],[-.15,1.71,0],[0,1.93,0],[.15,1.71,0],[0,1.49,0]],.036,rust)
snap('lantern',.24,0,-.17)
function block(w,y,h,m){let sh=new T.Shape(),l=w/2;sh.moveTo(-l,-l);sh.lineTo(l,-l);sh.lineTo(l,l);sh.lineTo(-l,l);sh.closePath()
mesh(new T.ExtrudeGeometry(sh,{depth:h,bevelThickness:.045,bevelSize:.042,bevelSegments:6}),m,0,y,0).rotation.x=-Math.PI/2}
block(1.94,-1,1.42,j);block(1.96,-.98,.11,rust);block(1.96,.12,.014,gold);block(1.87,.48,.07,ink);block(1.82,.565,.06,gold)
bar(.67,.72,.18,ink,0,0,.53);bar(.56,.83,.11,gold)
mesh(new T.TorusGeometry(.5,.188,40,80),j,0,1.28,0)
for(let i=-3;i<4;i++){wire([[i*.17,-.7,1.03],[i*.17+.23,-.42+.15*Math.cos(i*2),1.03],[i*.17+.36,-.6,1.03]],.017,gold)}
ball(-.36,-.213,1.024,.12,.12,.028,gold)
snap('seal',.46,-.53,-.11)
return out
})
for(const [k,v] of Object.entries(imgs))fs.writeFileSync('assets/'+k+'.webp',Buffer.from(v,'base64'))
}finally{await browser.close()}
})()
