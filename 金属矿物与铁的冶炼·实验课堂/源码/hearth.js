// 炉缸剖面。液体材质在世界坐标中采样，剖面和顶面连续。
function melt(slag=false){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{noiseMap:{value:dust},time:{value:0},slag:{value:+slag}},
 vertexShader:'varying vec3 p;varying vec3 n;void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;varying vec3 n;uniform sampler2D noiseMap;uniform float time,slag;
 void main(){
 vec2 a=vec2(p.x+p.z*.34,p.y*2.3+p.z)+vec2(-time*.09,time*.013);
 float v=texture2D(noiseMap,a*.14).r;
 float b=texture2D(noiseMap,a*.063+vec2(v*.09,.015*time)).r;
 float x=clamp((v*.45+b*.55-.525)*4.4+.34,0.,1.);
 vec3 iron=mix(vec3(1.,.32,.02),vec3(1.,.95,.48),x);
 vec3 crust=mix(vec3(.20,.068,.043),vec3(1.,.51,.082),smoothstep(.3,.9,x));
 gl_FragColor=vec4(mix(iron,crust,slag),1.);}`})
}
function liquid(g,m,x,y,r){let a=group(g,x,y,0);cyl(a,m,0,.5,0,r,1,r,80,PI/2,PI);box(a,m,0,.5,0,2*r,1,.01);return a}
function ladle(g,x,y,z,r=1){
 const a=group(g,x,y,z);let h=1.45*r;
 cyl(a,metal(0x736d68),0,h/2,0,r,h,.79*r,64,0,TA,true);cyl(a,coal,0,.05,0,.81*r,.13);
 for(let f of [.08,.22,.72,.91,1]){let rr=r*(.8+.21*f);cyl(a,f===1?rim:steel,0,h*f,0,rr+.035,.064,rr+.035,64,0,TA,true);ring(a,rust,0,h*f-.029,0,rr+.03,.018)}
 for(let i=0;i<32;i++){let q=i*TA/32;for(let f of [.22,.72,.91])ball(a,coal,r*(.84+.21*f)*cos(q),h*f,r*(.84+.21*f)*sin(q),.036)}
 for(let i of [-1,1]){bar(a,steel,[i*.86*r,h*.57,0],[i*1.26*r,h*.57,0],.23*r);bar(a,rim,[i*1.21*r,h*.57,0],[i*1.28*r,h*.57,0],.255*r)}
 plaque(a,'BF  •  05',0,h*.48,r*.925,r*.72,r*.232);batch(a);shadow(a,0,.006,0,3*r,2.8*r);return a}
function glow(g,x,y,z,size,color=0xff6b13){
 let o=obj(g,new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,color,transparent:true,depthWrite:false,opacity:.52})),x,y,z);o.scale.setScalar(size);return o}
const halo=tex(128,(c,n)=>{let a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.3,'#fff6');a.addColorStop(1,'#fff0');c.fillStyle=a;c.fillRect(0,0,n,n)});
class Hearth extends Stage{
 constructor(){super();const g=this.scene,d=group(g),x=-1.66,R=2.34;this.x=x;
 this.views={全景:[.057,1.315,14.5,.08,1,.03],正视:[0,1.45,15.6,0,1,0],出铁口:[.22,1.24,9.45,2.25,.28,.38],俯视:[.04,.64,15,0,.35,-.5]};
 deck(g,-1.42);shadow(g,x,-1.4,0,8,6);
 cyl(d,coal,x,-.73,0,2.94,1.32,2.94,80);for(let y of [-1.28,-.91,-.34,-.09])cyl(d,steel,x,y,0,3,.106,3,80)
 for(let i=0;i<46;i++){let a=TA*i/46;let o=box(d,rust,x+2.94*sin(a),-.62,2.94*cos(a),.085,1.1,.14);o.rotation.y=a;for(let y of [-.92,-.34])ball(d,rim,x+3.02*sin(a),y,3.02*cos(a),.043)}
 const r=rand(56);
 for(let j=0;j<15;j++){
 let y=.114+j*.245;
 for(let i=0;i<28;i++){let a=(i+.5)*PI/28+PI/2;box(d,metal([0xa36647,0xbb7c54,0x90513c,0xaa7458][Math.floor(r()*4)],.9,.05),x+2.54*sin(a),y,2.54*cos(a),.282,.236,.434).rotation.y=a}
 for(let k of [-1,1]){box(d,coal,x+k*2.81,y,0,.115,.244,.22);if(!(j%2))ball(d,rim,x+k*2.81,y,.115,.048)}
 }
 cyl(d,steel,x,1.84,0,2.85,3.68,2.85,80,PI/2,PI,true);
 for(let y of [.09,.99,2.05,3.13,3.62]){cyl(d,coal,x,y,0,2.94,.134,2.94,64,PI/2,PI,true);
 for(let k of [-1,1])box(d,steel,x+k*2.84,y,0,.23,.15,.26)}
 for(let k of [-1,1]){
 const u=x+k*3.11;box(d,steel,u,1.39,-.86,.28,5.58,.39);
 for(let y of [-1,.37,1.87,3.36])box(d,coal,u,y,-.86,.44,.13,.51);
 pipe(d,rust,[[u,4,-1.25],[u,2.82,-1.25],[u,2.62,-.7],[u-.53*k,2.62,-.62]],.158)
 }
 // 炉缸边缘的相对刻度
 box(d,coal,x-2.48,1.49,.165,.33,3.1,.052);
 for(let i=0;i<=100;i+=5){let y=i*.029;box(d,rim,x-2.417,y,.195,i%10?.08:.17,.015,.02);if(i%20===0)plaque(d,String(i),x-2.56,y,.205,.17,.18)}
 this.iron=melt();this.crust=melt(true);
 this.fe=liquid(g,this.iron,x,0,R);this.slag=liquid(g,this.crust,x,0,R);
 this.mark=box(g,flat(0xffefa8),x,1,.024,4.64,.016,.02);
 this.start=group(g);for(let i=0;i<21;i++)box(this.start,flat(0xf4f7ff),x-2.22+i*.222,0,.049,.118,.023,.02);batch(this.start);
 let a=ladle(g,3.56,-1.4,.52,.97);this.pool=cyl(a,this.iron,0,.16,0,.84,.07,.84,64);
 for(let z of [-.06,.63])box(d,brick,1.91,.21,z,2.32,.235,.14).rotation.z=-.062
 box(d,coal,1.9,.089,.28,2.4,.18,.79).rotation.z=-.062;
 for(let j=0;j<6;j++)box(d,steel,1+j*.36,.12-.02*j,.718,.062,.3,.055)
 this.stream=group(g);box(this.stream,this.iron,1.875,.273,.29,2.41,.094,.59).rotation.z=-.062;
 this.jet=pipe(this.stream,this.iron,[[3,.209,.29],[3.22,.158,.32],[3.48,-.131,.38],[3.68,-.73,.44],[3.75,-1.31,.51]],.108);
 this.light=obj(g,new T.PointLight(0xff6308,4.5,6),x,.75,1);this.pour=obj(this.stream,new T.PointLight(0xff6309,2.3,3),3.21,.41,.58);
 this.flare=glow(this.stream,3.45,.03,.6,2);this.spark=[];for(let i=0;i<58;i++)this.spark.push([box(this.stream,flat(i%2?0xffd460:0xff7324),0,0,0,.012,.045,.012),r(),r(),r()]);
 for(let j=0;j<3;j++){let z=1+j*.4;bar(d,steel,[1.71,-1.3,z-1.21],[1.71,.03,z-1.21],.077)}
 for(let side of [-1,1]){
 let u=x+side*3.11;bar(d,rim,[u,3.93,-1.25],[u,4.09,-1.25],.238);
 bar(d,rust,[u,4,-1.25],[u,9,-1.25],.158);
 bar(d,steel,[u,3.7,-.8],[u,9,-.8],.167);
 for(let j=0;j<7;j++)box(d,coal,u,j*.64-.35,-1.03,.46,.074,.9);
 }
 for(let i=0;i<40;i++){let a=(i+.5)*PI/40-PI/2;box(d,coal,x+2.89*sin(a),-.04,2.89*cos(a),.217,.122,.19).rotation.y=a}
 for(let j=0;j<3;j++){let u=1.18+j*.77;box(d,coal,u,-.71,.28,.15,1.37,.69);box(d,rust,u,-1.32,.28,.42,.17,.81)}
 glow(g,x,.65,.35,4.3).material.opacity=.27;
 batch(d);this.frame({stock:75,rate:5,slag:18},4,{})}
 frame(s,t,l){
 const m=PH.solve('tap',s,t),y=m.left*.029,h=m.slag*.029,x=this.x;
 this.fe.scale.y=y;this.slag.position.y=y;this.slag.scale.y=h;this.mark.position.y=y;
 this.start.visible=!!l.guide;this.start.position.y=m.stock*.029;
 this.stream.visible=m.flow;this.pool.visible=m.out>0;this.pool.position.y=.14+1.14*m.out/75;this.pool.scale.x=this.pool.scale.z=.94+.18*m.out/75;
 this.iron.uniforms.time.value=t;this.crust.uniforms.time.value=t*.4;this.light.position.y=y;
 this.spark.forEach(([o,k,v,w],i)=>{let u=(t*1.5+k)%1;o.visible=!APP.low&&i<s.rate*6;o.position.set(3.29+(v-.46)*u*1.79,.07+(w*2.6+.7)*u-3*u*u,.53+(k-.4)*u);o.rotation.z=(.5-v)*2});
 this.pins=[this.pin('slag','炉渣  ↕',[x-.66,y+h*.5,.14],'',25),this.pin('fe','铁水  ↕',[x+.48,y*.48,.19],'c2'),this.pin('port',m.flow?'出铁口  ↔':'出铁口',[1.83,.88,.63],'',36)];
 }
 drag(id,q,s,h,dx,dy){return id==='slag'?{slag:PH.clamp(Math.round((q.y/.029-this.fe.scale.y/.029)*2),10,24)}:id==='fe'?{stock:PH.clamp(Math.round(s.stock+q.y/.029-this.fe.scale.y/.029*.48),40,85)}:{rate:PH.clamp(Math.round((h.startRate??=s.rate)+(q.x-1.83)*5),0,10)}}
}
STAGES.tap=Hearth;
