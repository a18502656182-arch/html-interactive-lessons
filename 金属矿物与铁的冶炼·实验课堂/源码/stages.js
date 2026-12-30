// 矿物样品采用可复现的分形位移与局部解理面，非教材图片。
const rocks=[],powder=new T.IcosahedronGeometry(.195,1),chunks=new T.DodecahedronGeometry(1);
function rock(k){
 if(rocks[k])return rocks[k].clone();
 const root=new T.Group(),r=rand(427+k*1223),c0=new T.Color([0x843523,0x242833,0xc0895f,0x830e1d,0xbd7131,0x464054][k]),c1=new T.Color([0x382b2b,0x84909a,0xffd49d,0xe43925,0xf9db81,0x242233][k]);
 let geo=new T.IcosahedronGeometry(1,24),p=geo.attributes.position,v=V3(),cs=[];
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);let {x,y,z}=v;
  let h=0;for(let f of [3,6,13,26,51,98])h+=sin(x*f+cos(z*f)*.95+k)*cos(y*f-z*2)*sin(z*f+.4)*.197/(f/3)**1.04;
  let d=1+h+.063*sin(x*5+z*4+y*7);v.multiplyScalar(d);
  p.setXYZ(i,v.x*1.23,Math.max(-.682,v.y*.92+.08*x),v.z);
  let f=PH.clamp(.45+sin(h*18+4*x+y*3)*.42+(r()-.5)*.45,0,1);
  let c=c0.clone().lerp(c1,f).multiplyScalar(.44+.35*(v.y+.61));if(r()<.04)c.lerp(new T.Color(0xf4d393),.3);
  cs.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
 mesh(root,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:k===1?.34:.7,metalness:k===1?.64:.18,flatShading:true}));
 const crystals=group(root);let shape=k===1||k===0?new T.OctahedronGeometry(1):k===3?new T.DodecahedronGeometry(1):new T.IcosahedronGeometry(1,1);
 const mats=Array.from({length:5},(_,i)=>metal(c0.clone().lerp(c1,i/4).getHex(),k===1||k===3?.26:.47,k===1?.65:.27));
 for(let i=0;i<490;i++){
 let u=r()*TA,y=r()*1.58-.59,a=Math.sqrt(1-y*y),size=(.024+r()**4*(k===1?.245:.058));
 let o=mesh(crystals,shape,mats[~~(r()*5)],cos(u)*a*1.13,y*.89,sin(u)*a*.93);
 o.scale.set(size,size*(k===4||k===5?4.3:1),size*.86);o.rotation.set(r()*.8,k+u,r()-.42);if(k===4||k===5)o.rotation.z=sin(u)*1.4;
 }
 batch(crystals);rocks[k]=root;return root.clone()
}
function table(g){
 const mat=metal(0xe6bc8c,.57,.06).clone();mat.map=new T.TextureLoader().load('data:image/webp;base64,'+ASSET.veneer);mat.map.encoding=T.sRGBEncoding;
 box(g,mat,0,-.24,0,27,.48,12);let a=group(g);
 box(a,metal(0x39424a,.64,.17),0,.101,0,12.58,.2,5.37);
 for(let x of [-6.22,6.22])box(a,rim,x,.223,0,.13,.06,5.38);
 for(let z of [-2.61,2.61])box(a,brass,0,.226,z,12.38,.05,.066);
 for(let x of [-5.91,5.91])for(let z of [-2.34,2.34]){cyl(a,rim,x,.218,z,.086,.03);box(a,coal,x,.236,z,.103,.01,.014).rotation.y=x*z}
 batch(a)
}
function base(g,x,z,r){
 let a=group(g,x,.205,z);shadow(a,0,.005,0,r*2.9,r*2.9);
 for(let [y,m,w,h]of[[.1,coal,1,.2],[.16,brass,1.016,.04],[.24,steel,.99,.12],[.31,coal,.96,.03]])cyl(a,m,0,y,0,w*r,h,w*r,72);
 for(let i=0;i<64;i++){let t=i*TA/64;box(a,rim,Math.sin(t)*r*.915,.328,Math.cos(t)*r*.915,.012,.008,i%4?.048:.103).rotation.y=t}
 batch(a);return a}
class Minerals extends Stage{
 constructor(){super(false);let g=this.scene;table(g);this.views={全景:[.045,1.14,13.7,0,1.4,0],晶面:[.32,1.27,7.7,0,1.65,0],俯视:[0,.48,14,0,.72,0]};
 this.samples=[];this.set=[];let d=group(g);
 for(let i=0;i<6;i++){
 let side=i<3?-1:1,j=i%3,x=side*(3.27+.84*j),y=.438+j*.76,z=1.44-j*1.55;
 let a=group(d,x,y,z);
 box(a,metal(0x674031,.58,.13),0,-j*.38-.095,0,2.81,j*.76+.29,1.55);box(a,coal,0,.067,0,2.71,.038,1.48);
 plaque(a,'0'+(i+1)+'   '+PH.ores[i][0],side*.61,-.071,.792,1.42,.32);
 let sample=obj(a,rock(i),0,.515,0);sample.scale.setScalar(.63);shadow(a,0,.094,0,2.2,1.46);
 this.samples.push({sample,p:[x,y+.5,z],edge:box(a,brass,0,.092,.723,2.74,.04,.062)});
 let big=obj(g,rock(i),0,1.53,0);big.scale.setScalar(1.47);this.set.push(big)
 }
 let plate=base(g,0,0,2.15);shadow(plate,0,.332,0,4,3);
 for(let k of [-1,1]){let u=k*2.45;bar(d,brass,[u,.22,-1.99],[u,3.25,-1.99],.041);cyl(d,steel,u,.31,-1.99,.22,.17);pipe(d,brass,[[u,3.14,-1.99],[u,3.48,-1.89],[u*.75,3.57,-1.28],[u*.7,3.49,-1.16]],.046);
 let a=group(d,u*.7,3.41,-1.15);a.rotation.z=-k*.61;a.rotation.x=-.49;cyl(a,coal,0,0,0,.125,.39,.333,48);cyl(a,brass,0,-.193,0,.34,.052);cyl(a,flat(0xfff2ce),0,-.226,0,.307,.026);
 obj(g,new T.PointLight(0xffe3b2,1.9,3.7),u*.63,3.06,-.85)}
 this.rule=box(d,coal,0,.36,2.27,3.6,.27,.17);this.fill=box(g,brass,0,.36,2.361,1,.161,.02);
 for(let i=0;i<=20;i++)box(d,rim,-1.7+i*.17,.235,2.371,.011,i%5?.045:.1,.02);batch(d)
 }
 frame(s,t,l){let m=PH.solve('ore',s,t);this.set.forEach((o,i)=>{o.visible=s.kind===i;o.rotation.y=s.turn*PI/180+t*TA/8});
 this.fill.visible=l.guide&&m.sample>0;this.fill.scale.x=3.4*m.sample/100;this.fill.position.x=-1.7+this.fill.scale.x/2;
 this.pins=[this.pin('sample',m.name+'  ↔',[0,2.91,0],'',74),this.pin('fraction','铁含量  '+F(m.sample)+'%',[0,.8,2.2],'c2')];
 this.samples.forEach(({edge,p},i)=>{edge.visible=s.kind===i;this.pins.push(this.pin('o'+i,PH.ores[i][0],p,'',43))})}
 labels(s,t,l){return l.labels?this.pins.slice(0,l.guide?2:1):[]}
 tap(p,id){if(/^o\d/.test(id)){p.set({kind:+id[1]});APP.pickLabel(p,'sample')}}
 drag(id,q,s,h,dx){if(id==='sample')return {turn:PH.clamp(Math.round(s.turn+dx),-180,180)};if(id==='fraction')return {purity:PH.clamp(Math.round((q.x+1.7)*100/3.4),1,100)};return {}}
}
STAGES.ore=Minerals;
class Atoms extends Stage{
 constructor(){super(false);let g=this.scene;table(g);
 this.views={全景:[.03,1.45,15.7,0,2.52,0],氧原子:[.1,1.41,10.3,0,2.48,.1],侧视:[.64,1.21,16,0,2.37,0]};
 let d=group(g);box(d,metal(0x121e2c,.84,.04),0,2.55,-1.39,12.24,4.74,.15);
 for(let x of [-6,6]){bar(d,rim,[x,.2,-1.26],[x,5,-1.26],.08);cyl(d,coal,x,.39,-1.26,.24,.38)}
 for(let y of [.33,4.93])bar(d,brass,[-6,y,-1.31],[6,y,-1.31],.049);
 for(let i=0;i<3;i++)plaque(d,['Fe   铁','O   氧','C   碳'][i],(i-1)*1.68,.49,-1.23,1.43,.34,['#9bcaff','#ff8f7b','#ededed'][i]);
 this.oxygen=[];this.pairs=[];this.target=[];this.traces=[];
 let atom=(g,k,x,y,z)=>{let o=group(g,x,y,z),r=[.58,.369,.326][k];ball(o,metal([0x518cd5,0xe43c23,0x353946][k],.22,.31),0,0,0,r);
 let a=plaque(o,['Fe','O','C'][k],0,0,r+.004,r*.92,r*.71,'#ffffff',['#366db4','#ba2b16','#252933'][k]);return o};
 this.fe=[atom(g,0,-2.86,3.1,0),atom(g,0,-2.86,1.86,0)];
 for(let j=0;j<6;j++){let y=3.71-(j%3)*1.18,x=j<3?1.5:4.08;
 let o=group(g,x,y,0);atom(o,2,0,0,0);atom(o,1,.69,0,0);this.pairs.push(o);
 if(j<3){this.oxygen.push(atom(g,1,-1.86,y,0));let a=ring(g,flat(0xffcf53),0,y,0,.471,.024);a.rotation.x=0;this.target.push(a);let l=group(g);for(let i=0;i<18;i++)box(l,brass,-1.49+i*.131,y,-.02,.068,.021,.024);batch(l);this.traces.push(l)}}
 batch(d)
 }
 frame(s,t,l){let m=PH.solve('atom',s,t);this.pins=[];
 this.oxygen.forEach((o,i)=>{let x=-1.86+2.67*m.k;o.position.x=x;this.target[i].visible=i===s.track;this.target[i].position.x=x;this.traces[i].visible=l.guide&&m.ok;
 this.pins.push(this.pin('ox'+i,'氧 '+(i+1),[x,o.position.y,0],'',24))});
 this.pairs.forEach((o,i)=>o.visible=i<s.co);
 this.pins.push(this.pin('source',m.n?'2 Fe':'Fe₂O₃',[-3.63,4.07,0]),this.pin('gas',m.k>0&&!m.n?'氧转移中':m.gas?'3 CO₂':s.co+' CO',[1.74,4.48,.1]),this.pin('heat',s.hot?'高温':'未加热',[-4.42,1.16,0],'c2'));
 }
 labels(s,t,l){return l.labels?this.pins.slice(3):[]}
 tap(p,id){if(id.startsWith('ox'))p.set({track:+id[2]});if(id==='heat')p.set({hot:!p.S.hot})}
 drag(id,q,s,h,dx,dy){if(id==='gas')return {co:PH.clamp(Math.round((h.co??=s.co)+q.x-1.74),0,6)};if(id.startsWith('ox')){let p=this.pane;p.playing=false;APP.setT(PH.clamp(p.t+dx*.046,0,8));return {track:+id[2]}}return {}}
}
STAGES.atom=Atoms;
// 逆流高炉。沿高度采样炉型，前半壳绕轴向后收起，不影响物料状态。
class Kiln extends Stage{
 constructor(){super();let g=this.scene;deck(g,0);
 this.views={全景:[.055,1.402,22,0,4.87,0],炉顶:[-.27,1.24,11,0,8.21,0],风口:[.27,1.3,10,0,2.23,0],还原带:[.14,1.39,10,0,5.31,0]};
 let d=group(g),r=rand(231),profile=[[0,1.93],[.37,1.93],[1.94,1.81],[3.28,2.25],[4.21,2.25],[8.19,1.38],[8.86,1.02]];
 shadow(g,0,.016,0,6,5);
 this.shell=[group(g),group(g)];this.fire=melt();this.pool=liquid(g,this.fire,0,.38,1.54);this.slag=liquid(g,melt(true),0,1.02,1.54);
 for(let j=1;j<profile.length;j++){
 let [y0,r0]=profile[j-1],[y1,r1]=profile[j],mid=(y1+y0)/2;
 cyl(d,steel,0,mid,0,r1,y1-y0,r0,64,PI/2,PI,true);
 for(let [i,k] of [-1,1].entries()){
 let a=this.shell[i],theta=i?0:-PI/2;
 cyl(a,metal(j%2?0x657387:0x79665a),0,mid,0,r1+.01,y1-y0,r0+.01,48,theta,PI/2,true);
 for(let f=0;f<y1-y0;f+=.48){
 let rr=r0+(r1-r0)*f/(y1-y0);cyl(a,coal,0,y0+f,0,rr+.058,.079,rr+.058,32,theta,PI/2,true);
 for(let t=0;t<10;t++){let b=theta+.157*t+.06;ball(a,rim,(rr+.073)*sin(b),y0+f,(rr+.073)*cos(b),.029)}}
 for(let z=0;z<y1-y0;z+=.217){let rad=r0+(r1-r0)*(z+.1)/(y1-y0);
 box(d,brick,k*(rad-.133),y0+z+.103,0,.267,.207,.28);box(d,steel,k*rad,y0+z+.103,0,.062,.216,.31)}
 }
 }
 this.shell.forEach(batch);
 this.beds=[];
 let shapes=[0x3b3231,0x9b4127,0xb3a18b].map(c=>metal(c,.86,.04));
 this.blocks=[[],[],[]];let rockGeo=new T.DodecahedronGeometry(1);
 for(let j=0;j<24;j++){
 let y=2.29+j*.255,R=Math.min(1.96,1.96-.21*(y-4.16),1.63+.34*(y-2.26)),k=j%2,bed=group(g,0,y,0);this.beds.push(bed);
 for(let i=0;i<Math.floor(R*22);i++){let x=(r()*2-1)*(R-.104),z=-r()*.47;
 let type=k&&i%7===0?2:k,o=mesh(bed,rockGeo,shapes[type],x,(r()-.5)*.13,z);o.rotation.set(r(),r(),r());o.scale.set(.119+r()*.118,.124+r()*.05,.17);this.blocks[type].push(o)}
 batch(bed)}
 cyl(d,coal,0,.181,0,1.96,.36,1.96,60);ring(d,rim,0,.31,0,1.932,.047);
 for(let j=0;j<3;j++){let x=-5.65+j*1.58;bar(d,steel,[x,.2,.22],[x,6.5+j*1.16,.22],.084,true);bar(d,steel,[x,5.24+j*.86,.23],[x+1.54,7.46+j*1.08,.23],.091,true)}
 this.fuel=obj(g,new T.PointLight(0xff4409,14,5),0,2.38,.96);
 this.hot=group(g);for(let i=0;i<11;i++){let x=-1.46+.292*i;glow(this.hot,x,2.13,.23,1.6);let o=ball(this.hot,this.fire,x,2.038,-.13,.31);o.scale.y=.24+r()*.23}
 this.vanes=[];for(let k of [-1,1]){
 let x=2.84*k;box(d,steel,x,4.61,-.87,.22,9.22,.27);
 for(let y of [1.8,4.06,6.66,8.71]){box(d,coal,x,y,-.82,.42,.14,.45);bar(d,rust,[x,y,-.87],[k*1.1,y,-.89],.086,true);bar(d,steel,[x,y-1.39,-.87],[k*1.46,y,-.95],.075,true)}
 pipe(d,rust,[[k*5.5,3.43,-1.08],[k*3.31,3.43,-1.08],[k*2.95,3.22,.02],[k*2.72,2.16,.12],[k*1.72,2.13,.08]],.19);
 bar(d,rim,[k*2.19,2.12,.1],[k*2.32,2.12,.1],.256);
 for(let i=0;i<2;i++){let q=k*(4.38+i*1.26),h=5.92+i*.92;
 cyl(d,steel,q,h*.5,-1.05,.558,h,.558,64);
 ball(d,steel,q,h,-1.05,.559);for(let j=0;j<7;j++)cyl(d,coal,q,.26+j*h/7,-1.05,.59,.068);
 pipe(d,steel,[[q,h+.3,-1.05],[q,h+.95,-1.05],[k*3.43,h+1.12,-1.42],[k*3.39,8.98,-1.31],[k*.6,8.98,-.48]],.147);
 for(let j=0;j<2;j++)bar(d,rim,[q+.27*j-.135,.29,-.477],[q+.27*j-.135,h,-.477],.022);
 for(let j=.34;j<h;j+=.27)bar(d,brass,[q-.13,j,-.474],[q+.13,j,-.474],.018)}
 for(let y of [1,4.7]){box(d,coal,k*5.05,y,-.17,3.53,.16,.54);rail(d,k*5.05-1.72,y+.09,.072,3.44)}
 for(let j=0;j<12;j++){
 let a=group(g),up=k===1;let o=mesh(a,new T.ConeGeometry(.085,.21,10),flat(up?0x64ecff:0xffde62));o.rotation.z=up?0:PI;
 this.vanes.push({a,k,j})}
 }
 cyl(d,steel,0,8.85,0,1.08,.36);cyl(d,rust,0,9.33,0,1.34,.68,.67,64,0,TA,true);ring(d,brass,0,9.66,0,1.36,.061);
 for(let i=0;i<20;i++){box(d,rim,-5.77+i*.25,6.39+i*.182,.22,.32,.126,.62).rotation.z=.627;bar(d,coal,[-5.77+i*.25,6.39+i*.182,.22],[-5.77+i*.25,6.98+i*.182,.22],.025)}
 bar(d,brass,[-5.86,7,.22],[-.91,10.55,.22],.034);
 this.loads=Array.from({length:24},(_,j)=>mesh(g,rockGeo,shapes[j%3]));
 this.ports=[];for(let k of [-1,1]){let h=k<0?1.1:.63;bar(d,coal,[k*1.7,h,.19],[k*3.19,h-.28,.53],.139);let c=bar(g,k<0?this.slag.children[0].material:this.fire,[k*1.73,h+.104,.19],[k*3.2,h-.17,.53],.077);this.ports.push(c);ladle(g,k*3.38,.006,.56,.485)}
 batch(d)
 }
 frame(s,t,l){let m=PH.solve('kiln',s,t);this.shell.forEach((o,i)=>o.rotation.y=(i?1:-1)*s.cut*.015708);
 this.fuel.intensity=m.hot?12+sin(t*9):0;this.hot.visible=m.hot;this.fire.uniforms.time.value=t;
 this.beds.forEach((a,j)=>{a.visible=j%2?s.oreOn||s.lime:s.coke;a.position.y=2.29+j*.255-(m.hot?t*.16% .25:0);a.children.forEach(o=>{let c=o.material.color.getHex();o.visible=c===0xb3a18b?s.lime:c===0x9b4127?s.oreOn:s.coke})});
 this.loads.forEach((o,j)=>{let u=(j/24+(m.hot?t/8:0))%1;o.visible=[s.coke,s.oreOn,s.lime][j%3];o.scale.set(.136,.105,.129);o.rotation.y=j;o.position.set(-5.76+5.3*u,6.61+3.83*u-Math.max(0,u-.86)**2*47,.19)});
 this.pool.visible=m.ratio>0;this.pool.scale.y=.65*m.ratio;this.slag.visible=m.slag&&m.ratio>0;this.slag.scale.y=.36*m.ratio;this.slag.position.y=.38+.65*m.ratio;
 this.ports.forEach((o,i)=>o.visible=m.ratio>.91&&(i||m.slag));
 this.vanes.forEach(({a,k,j})=>{a.visible=l.guide&&m.hot&&s.cut>44;let f=(j/12+t/5)%1;a.position.set(k*.81,2.51+5.42*(k===1?f:1-f),.29)});
 this.pins=[this.pin('feed','炉料  ↓',[-1.78,8.14,.41]),this.pin('wind',s.air?'热风  开':'热风  关',[-3.38,2.21,.39]),this.pin('reduce',m.hot?'CO  ↑':'未供 CO',[.76,5.49,.58],'c2'),this.pin('shell','剖开 '+s.cut+'%  ↔',[2.6,6.85,.62])]}
 tap(p,id){if(id==='wind')p.set({air:!p.S.air});if(id==='shell')p.set({cut:p.S.cut>50?0:100});if(id==='feed')p.set({oreOn:!p.S.oreOn});if(id==='reduce')p.set({coke:!p.S.coke})}
 drag(id,q,s,h,dx){return {cut:PH.clamp(Math.round(s.cut+dx*.7),0,100)}}
}
STAGES.kiln=Kiln;
function ingot(g,x,y,z){let o=cyl(g,rim,x,y,z,.395,.236,.478,4);o.rotation.y=PI/4;o.scale.x=1.66;o.scale.z=.71;return o}
class Yield extends Stage{
 constructor(){super(false);let g=this.scene;table(g);this.views={全景:[.04,1.24,13.4,0,1.37,0],矿料:[-.24,1.13,8,-3.74,1.16,0],成品:[.36,1.19,8.5,3.76,1.28,0],俯视:[0,.48,14,0,1,0]};
 this.bins=[];let d=group(g);
 for(let i=0;i<3;i++){
 let x=(i-1)*3.87;let a=base(g,x,0,1.65),b=group(g,x,.548,0);this.bins.push(b);
 let r=rand(751);
 if(i<2){for(let j=0;j<(i?232:118);j++){
 let u=r()*TA,R=Math.sqrt(r())*1.14;
 let o=mesh(b,i?powder:chunks,metal((i?[0xb34120,0x962816,0x923e25]:[0x913b2a,0x512f26,0x78352a])[j%3],.92,.03));
 o.position.set(cos(u)*R,(1-R/1.3)*1.52+.1,sin(u)*R);o.rotation.y=u;
 if(!i)o.scale.setScalar(.187+r()*.182);o.rotation.x=u;
 }
 let fill=cyl(b,metal(i?0x942d1e:0x773320),0,.655,0,.097,1.31,1.22,72);batch(b);
 }else{for(let j=0;j<5;j++)for(let z=0;z<4-j*.42;z++)for(let k of [-1,1])ingot(b,k*(.575-j*.035),j*.24+.12,(z-1.5+Math.floor(j*.42)/2)*.504)}
 shadow(a,0,.337,0,2.94,2.94);
 box(d,coal,x,.47,1.67,2.88,.77,.29);box(d,brass,x,.797,1.828,2.81,.045,.015);
 plaque(d,['赤铁矿石','氧化铁','生铁'][i],x,.59,1.826,2.06,.34);
 for(let j=0;j<=20;j++)box(d,rim,x-1.23+j*.123,.249,1.821,.012,.07,.064);
 }
 batch(d);this.bars=[-3.87,0,3.87].map(x=>box(g,flat(0xffb445),x,.35,1.852,1,.108,.033))
 }
 frame(s,t,l){
 let m=PH.solve('yield',s,t);let vals=[m.ore,m.oxide,m.batch];
 this.bins.forEach((a,i)=>{a.visible=vals[i]>0;a.scale.setScalar(Math.min(1.03,(vals[i]/1950)**(1/3)));let f=vals[i]/m.ore;this.bars[i].visible=l.guide&&vals[i]>0;this.bars[i].scale.x=f*2.43;this.bars[i].position.x=a.position.x-1.215*(1-f)});
 this.pins=vals.map((v,i)=>this.pin(['ore','oxide','pig'][i],F(v)+' t  ↕',[(i-1)*3.87,2.47,0],i===2?'c2':'',68))}
 drag(id,q,s,h,dx,dy){return id==='ore'?{ore:PH.clamp(s.ore-Math.round(dy)*20,1,5000)}:id==='oxide'?{purity:PH.clamp(s.purity-Math.round(dy),0,100)}:{grade:PH.clamp(s.grade-Math.round(dy*.23),90,99)}}
}
STAGES.yield=Yield;
class Assay extends Stage{
 constructor(){super(false);let g=this.scene;table(g);
 this.views={全景:[.055,1.346,14.7,0,1.94,0],刻度:[0,1.45,10.39,1.37,2.06,0],样品:[-.29,1.24,8.75,-3.88,1.44,0]};
 let d=group(g);base(d,-3.99,0,1.66);this.pieces=[0,1].map(k=>obj(g,rock(k),-3.99,1.23,0));
 box(d,steel,1.57,1.98,0,7.38,3.58,.43);box(d,coal,1.57,2,.24,7.16,3.34,.12);
 for(let i of [-1,1]){box(d,coal,1.59+i*3,.37,0,.64,.324,1.8);for(let k of [.6,3.46])ball(d,rim,1.59+i*3.4,k,.32,.055)}
 for(let j=0;j<=50;j++){let x=-1.41+j*.119;box(d,rim,x,2.19,.329,.012,j%5?.126:.254,.024);if(j%5===0)plaque(d,(j*2)+'',x,1.89,.336,.412,.256)}
 for(let y of [1.39,2.66])box(d,steel,1.565,y,.337,6.04,.41,.064);
 plaque(d,'实测含铁量（题设） %',1.56,3.31,.332,3.9,.412);plaque(d,'反推主成分占比  %',1.56,.782,.333,3.62,.38);
 this.f1=box(g,brass,0,2.66,.4,1,.288,.08);this.f2=box(g,steel,0,1.39,.4,1,.288,.08);
 this.stop=box(g,flat(0xff7a55),0,2.61,.516,.037,.88,.035);this.knob=cyl(g,rim,0,2.68,.547,.191,.25);this.knob.rotation.x=PI/2;batch(d)
 }
 frame(s,t,l){let m=PH.solve('assay',s,t);this.pieces.forEach((o,i)=>{o.visible=i===s.kind;o.rotation.y=.14*t});
 this.stop.position.x=-1.41+m.max*.0595;this.stop.visible=l.guide;this.knob.position.x=-1.41+m.iron*.0595;
 [m.iron,m.estimate].forEach((v,i)=>{let a=i?this.f2:this.f1;a.scale.x=.0595*Math.min(100,v);a.position.x=-1.41+a.scale.x/2;a.visible=v>0;a.material=i?(m.valid?metal(0x56c3b8):rust):brass});
 this.pins=[this.pin('mineral',PH.ores[s.kind][0],[-4,2.86,0]),this.pin('test',F(s.iron)+'% ↔',[this.knob.position.x,3.08,.73],'c2',43),this.pin('result',m.valid?F(m.estimate)+'%':'超出上限',[1.45,1.39,.51])]
 }
 tap(p,id){if(id==='mineral')p.set({kind:1-p.S.kind})}
 drag(id,q){return {iron:PH.clamp(Math.round((q.x+1.41)/.0595),0,80)}}
}
STAGES.assay=Assay;
// 自由工作台。位置、选中的部件和连线均在条件中。
const Work={
 positions:[[-4.55,1.06],[-4.55,-1.06],[-1.83,1.75],[-1.83,-1.75],[1.31,0],[4.55,0],[4.55,-1.58],[4.55,1.62]],
 item(k,id,x,z){return {id,k,x,z,tons:1000,pct:80}},
 example(){return {items:this.positions.slice(0,6).map(([x,z],k)=>this.item(k,k+1,x,z)),edges:[[1,5],[2,5],[3,5],[4,5],[5,6]],sel:1,grade:96,linking:false}},
 valid(a,b){return a.k===4?b.k===5:a.k!==5&&b.k===4},
 choose(p,id){let s=p.S,a=s.items.find(i=>i.id===s.sel),b=s.items.find(i=>i.id===id);
 if(s.linking&&a&&b&&a!==b){
 if(!this.valid(a,b))return toast('从原料接到高炉，再从高炉接到铁水包');
 let edges=s.edges.filter(e=>!(e[0]===a.id&&e[1]===id));if(edges.length===s.edges.length)edges.push([a.id,id]);p.set({edges,linking:false});return}
 p.set({sel:id,linking:false})},
 move(s,o,x,z){
 x=PH.clamp(Math.round(x*20)/20,-5.05,5.05);z=PH.clamp(Math.round(z*20)/20,-1.76,1.76);
 if(s.items.some(i=>i!==o&&Math.hypot(x-i.x,z-i.z)<1.82))return {};
 return {items:s.items.map(a=>a.id===o.id?{...a,x,z}:a),sel:o.id}},
 ui(p,b){
 let s=p.S,a=s.items.find(o=>o.id===s.sel);
 const row=()=>{let r=E('div','presets kitrow');b.append(r);return r},button=(r,n,f)=>{let c=E('button','b',n);c.onclick=f;r.append(c);return c},r=row();
 PH.parts.forEach((name,k)=>button(r,'＋'+name,()=>{
 if(s.items.length>=8)return toast('最多 8 件，请先拆除');
 if(k>=4&&k<=5&&s.items.some(j=>j.k===k))return toast('仅支持一座高炉和一个铁水包');
 let pos=[this.positions[k===6?0:k],...this.positions].find(([x,z])=>s.items.every(o=>Math.hypot(o.x-x,o.z-z)>=1.82));
 if(!pos)return toast('请移开占用放置区的部件');
 let id=1+Math.max(0,...s.items.map(o=>o.id));p.set({items:[...s.items,this.item(k,id,...pos)],sel:id,linking:false})}));
 const v=row();
 if(a){
 let c=button(v,s.linking?'取消连线':'连接 / 断开',()=>p.set({linking:!s.linking}));c.classList.toggle('on',s.linking);
 button(v,'拆除',()=>p.set({items:s.items.filter(o=>o!==a),sel:null,edges:s.edges.filter(e=>!e.includes(a.id)),linking:false}));
 if([0,6].includes(a.k))button(v,'换矿种',()=>p.set({items:s.items.map(o=>o===a?{...o,k:o.k===0?6:0}:o)}));
 v.append(E('span','tip','已选 '+PH.parts[a.k]));
 }
 if(s.edges.length)button(v,'清空连接',()=>p.set({edges:[],linking:false}));
 b.append(E('div','tip diag',this.diag(p)));
 },
 diag(p){let s=p.S,m=p.m(),a=s.items.find(o=>o.id===s.sel);return s.linking?'点亮色目标建立或移除连接':m.errors.length?m.errors.join(' · '):'连接完成，可播放或提交。'},
 params(s){let a=s.items.find(o=>o.id===s.sel),r=[];
 if(a){let get=k=>s=>s.items.find(i=>i.id===a.id)?.[k]??0;
 if(a.k===0||a.k===6)for(let [k,n,hi,u] of [['tons','矿料质量',2000,'t'],['pct','主成分占比',100,'%']])r.push({...num(k,n,1,hi,u),get:get(k),set:(v,s)=>({items:s.items.map(i=>i.id===a.id?{...i,[k]:v}:i)})});
 for(let k of ['x','z'])r.push({...num(k,'位置 '+k,k==='x'?-5:-1.7,k==='x'?5:1.7,'格',.1),get:get(k),set:(v,s)=>{let o=s.items.find(i=>i.id===a.id);return Work.move(s,o,k==='x'?v:o.x,k==='z'?v:o.z)}})}
 r.push(num('grade','生铁含铁量',90,99));return r}
};
class Line extends Stage{
 constructor(){super(false);let g=this.scene;table(g);this.views={全景:[.025,.964,15.78,0,1.18,0],俯视:[0,.18,15.6,0,.4,0],炉前:[.24,1.29,10.5,1.88,1.34,0]};
 this.parts=new Map();this.links=[];this.edgeMat=metal(0x27867b);this.guide=group(g);
 for(let [x,z]of Work.positions){ring(this.guide,steel,x,.225,z,.72,.012);box(this.guide,rim,x,.231,z,.22,.012,.018);box(this.guide,rim,x,.23,z,.018,.012,.22)}
 }
 part(k){let a=group(this.scene),b=group(a);shadow(a,0,.01,0,2.25,2.25);cyl(b,coal,0,.061,0,.847,.122);
 if([0,1,3,6].includes(k)){
 cyl(b,steel,0,.366,0,.748,.46,.652,48,0,TA,true);ring(b,rim,0,.597,0,.75,.037);
 let r=rand(12+k),geo=new T.DodecahedronGeometry(.184);
 for(let j=0;j<57;j++){let t=j*2.4,R=Math.sqrt(r())*.56;
 let o=mesh(b,geo,metal([0x85311f,0x242322,0,0xded6be,0,0,0x384451][k],.73,.13),R*cos(t),.48+.5*(.63-R)+r()*.13,R*sin(t));o.rotation.set(r(),r(),r())}
 }else if(k===4){
 for(let [y,h,r,b0,c]of[[.57,.92,.67,.59,steel],[1.67,1.29,.4,.67,rust],[2.4,.21,.53,.32,steel]])cyl(b,c,0,y,0,r,h,b0,48);
 for(let i=0;i<8;i++){let y=.24+i*.29;ring(b,coal,0,y,0,y<1?.62+y*.052:.67-(y-1)*.202,.047)}
 for(let k of [-1,1])bar(b,rim,[k*.74,.14,0],[k*.74,2.32,0],.046);
 a.fire=glow(a,0,.57,.64,1.27);
 }else if(k===5){ladle(b,0,.15,0,.61);a.pool=cyl(a,melt(),0,.2,0,.489,.05)}
 else {box(b,steel,0,.58,0,1.08,.91,.68);bar(b,coal,[0,.61,.31],[0,.61,.59],.461);let t=group(b,0,.61,.622);for(let i=0;i<8;i++)box(t,rim,.219*cos(i*PI/4),.219*sin(i*PI/4),0,.31,.109,.04).rotation.z=i*PI/4+.38;ball(b,brass,0,.61,.69,.108);a.fan=t}
 batch(b);a.edge=ring(a,brass,0,.134,0,.841,.043);return a}
 frame(s,t,l){let m=PH.solve('line',s,t),selected=s.items.find(o=>o.id===s.sel);this.pins=[];this.guide.visible=l.guide;
 this.parts.forEach(o=>o.visible=false);
 s.items.forEach((o,i)=>{let key=i+'_'+o.k;if(!this.parts.has(key))this.parts.set(key,this.part(o.k));
 let a=this.parts.get(key);a.visible=true;a.position.set(o.x,.221,o.z);let good=s.linking&&selected&&Work.valid(selected,o);a.edge.visible=good||o===selected;
 if(a.fire)a.fire.visible=!m.errors.length;if(a.pool){a.pool.visible=m.out>0;a.pool.position.y=.23+.757*m.out/1700}if(a.fan)a.fan.rotation.z=m.errors.length?0:t*4;
 this.pins.push({...this.pin('p'+o.id,(good?'接至 ':'')+PH.parts[o.k],[o.x,o.k===4?3.04:1.57,o.z],o===selected?'c2':'',43),v:false,y:.22})});
 this.links.forEach(a=>a.visible=false);
 s.edges.forEach(([i,j],idx)=>{let a=s.items.find(o=>o.id===i),b=s.items.find(o=>o.id===j),v=V3(a.x,.43,a.z),w=V3(b.x,.43,b.z),d=w.clone().sub(v),n=d.length(),u=d.normalize();
 let o=this.links[idx];if(!o){o=group(this.scene);this.links[idx]=o;o.pipe=cyl(o,this.edgeMat,0,0,0,.083,1);o.bit=mesh(o,new T.ConeGeometry(.184,.352,12),flat(0xffbc41))}
 o.visible=true;o.position.copy(v);o.quaternion.setFromUnitVectors(V3(0,1,0),u);o.pipe.position.y=n/2;o.pipe.scale.y=n;o.bit.position.y=.81+(n-1.62)*(m.errors.length?.51:t%2/2)
 })
 }
 tap(p,id){Work.choose(p,+id.slice(1))}
 drag(id,q,s){let o=s.items.find(i=>i.id===+id.slice(1));return o?Work.move(s,o,q.x,q.z):{}}
}
STAGES.line=Line;
