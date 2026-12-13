// Original model kit for the floating postcard archipelago. Y up, front is +Z.
import * as T from 'three'
import {RoundedBoxGeometry} from './round.js'
const PI=Math.PI,cream=0xfff4d6,ivory=0xfffcf6,red=0xff5132,rust=0xc43729,gold=0xffb220,lemon=0xffdc49,navy=0x153651,ink=0x10283b,glass=0x16749a,sky=0x47c7ed,sea=0x049caa,mint=0x3bcb98,leaf=0x15966a,lime=0x94d742,lawn=0x83d755,bark=0x94502e,rock=0xd58a46,beige=0xffce82
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
let S,P
const material=new Map()
function solid(geo,c,x,y,z,rot=[0,0,0]){
 if(!material.has(c))material.set(c,new T.MeshStandardMaterial({color:c,roughness:c===glass?.22:.62}))
 const a=new T.Mesh(geo,material.get(c));a.position.set(x,y,z);a.rotation.set(...rot);a.castShadow=true;a.receiveShadow=true;P.add(a);return a
}
const box=(c,x,y,z,w,h,d,b=.06,rot)=>solid(new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,b)),c,x,y,z,rot)
function oval(c,x,y,z,w,h=w,d=w,rot){let a=solid(new T.SphereGeometry(1,36,24),c,x,y,z,rot);a.scale.set(w,h,d);return a}
const cyl=(c,x,y,z,r,h,t=r,n=48,rot)=>solid(new T.CylinderGeometry(t,r,h,n),c,x,y,z,rot)
const wheel=(c,x,y,z,r,d)=>cyl(c,x,y,z,r,d,r,48,[PI/2,0,0])
const ring=(c,x,y,z,r,t,rot)=>solid(new T.TorusGeometry(r,t,14,64),c,x,y,z,rot)
const line=(c,r,...pts)=>solid(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),16,r,9),c,0,0,0)
function group(x,y,z,rot,k,build){
 const old=P;P=new T.Group();old.add(P);P.position.set(x,y,z);P.rotation.set(...rot);P.scale.setScalar(k);build();P=old
}
function soft(x,y,z,w,d,o=.39){
 const a=new T.Mesh(new T.PlaneGeometry(2*w,2*d),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:o}},vertexShader:'varying vec2 v;void main(){v=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 v;uniform float opacity;void main(){gl_FragColor=vec4(.04,.15,.19,opacity*pow(max(0.0,1.0-dot(v,v)),2.0));}'}))
 a.position.set(x,y+.012,z);a.rotation.x=-PI/2;P.add(a)
}
function bird(){
 // Puffin courier Nori, backpack, glider wings, striped neckerchief, goggles.
 for(let s of [-1,1]){
 oval(0xe46a13,.34*s,-.9,.1,.138,.33,.143)
 oval(0xff9711,.34*s,-1.12,.27,.29,.138,.39,[0,s*.14,0])
 for(let j=-1;j<=1;j++)oval(gold,.34*s+j*.126,-1.13,.49,.108,.098,.21)
 }
 box(bark,0,-.13,-.52,1.33,1.35,.79,.23);box(rock,0,.25,-.54,1.48,.55,.89,.16)
 box(gold,.72,.13,-.48,.1,.18,.38,.04)
 oval(navy,0,-.1,0,.79,.93,.7);oval(cream,0,-.13,.36,.66,.78,.46)
 for(let s of [-1,1]){
 line(rock,.082,[s*.44,.55,.56],[s*.55,.12,.63],[s*.61,-.37,.47]);box(gold,s*.56,.03,.67,.19,.16,.06,.025,[0,s*.24,0])
 }
 group(-.63,.21,0,[.1,-.18,-.55],1,()=>{
 oval(navy,-.45,0,0,.62,.265,.285)
 for(let i=0;i<3;i++)oval(i===0?glass:navy,-.85,i*.122-.14,.075,.37-i*.041,.12,.19,[0,0,-.07+i*.21])
 })
 oval(navy,.76,-.14,.04,.295,.64,.29,[-.38,.22,.4])
 oval(red,0,.395,.04,.86,.255,.81)
 box(red,.91,.23,.18,.96,.31,.13,.06,[.14,0,.34]);box(lemon,1.22,.335,.19,.1,.32,.14,.025,[.14,0,.34])
 oval(rust,.69,.32,.44,.26,.24,.2)
 oval(navy,0,1.155,0,1.04,.97,.945)
 for(let s of [-1,1]){
 oval(ivory,s*.37,1.045,.56,.58,.66,.5,[0,0,s*.25])
 oval(ink,s*.417,1.11,1.043,.102,.158,.072)
 oval(ivory,s*.417-.028,1.172,1.107,.034,.043,.02)
 oval(0xff967c,s*.638,.9,.973,.13,.057,.04,[0,s*.47,0])
 }
 oval(0xef6721,0,.831,1.08,.25,.102,.23)
 oval(0xffaf17,0,.936,1.115,.297,.149,.3)
 oval(lemon,-.06,1.027,1.23,.135,.047,.125)
 // pilot cap
 oval(0xe27513,0,1.765,-.045,1.012,.61,.91)
 oval(gold,0,1.88,-.029,1.006,.56,.901)
 oval(0xff9415,0,1.79,.52,.94,.106,.65)
 oval(red,0,2.44,-.027,.132,.08,.132)
 for(let s of [-1,1]){
 oval(bark,s*.986,1.38,.018,.144,.397,.31)
 oval(gold,s*1.057,1.389,.03,.116,.27,.235)
 group(s*.397,2.064,.8,[-.37,.32*s,0],1,()=>{
 wheel(navy,0,0,0,.344,.205);wheel(0x08cddb,0,0,.13,.28,.065);ring(cream,0,0,.157,.284,.041)
 oval(glass,0,0,.153,.245,.245,.1)
 oval(sky,-.087,.085,.238,.13,.045,.021,[0,0,.71]);oval(ivory,-.124,.12,.231,.05)
 })
 }
 box(bark,0,2.064,.83,.24,.101,.093)
}
function jet(){
 oval(ivory,0,0,0,.43,.425,1.66)
 oval(sky,0,.1,1.124,.36,.293,.34)
 oval(ivory,0,-.038,1.05,.415,.319,.61)
 oval(red,0,-.013,1.619,.19,.143,.105)
 for(const s of [-1,1]){
 box(red,.924*s,-.08,-.04,1.948,.127,.614,.06,[0,.29*s,.078*s])
 box(red,.4*s,.083,-1.252,.821,.1,.362,.044,[0,.32*s,.12*s])
 box(lemon,s*1.697,-.024,-.269,.134,.13,.62,.027,[0,.29*s,.078*s])
 oval(cream,s*.935,-.257,.15,.18,.18,.41)
 wheel(navy,s*.935,-.25,.51,.13,.042)
 for(let j=-2;j<=2;j++)oval(glass,s*.412,.103,j*.275,.038,.078,.073)
 }
 box(red,0,.356,-1.387,.128,.778,.463,.058,[-.46,0,0])
 box(gold,0,.581,-1.494,.146,.12,.466,.034,[-.46,0,0])
}
function island(){
 const strata=[[rock,-.945,2.48,.39,3.16],[0xf2a452,-.63,3.12,.38,3.49],[beige,-.37,3.47,.16,3.55],[leaf,-.227,3.56,.17,3.66],[lawn,-.085,3.66,.17,3.62]]
 for(let [c,y,r,h,t] of strata)cyl(c,0,y,0,r,h,t,32)
 for(let i=0;i<36;i++){
 let a=i*PI/18,x=Math.sin(a),z=Math.cos(a)
 if(i%5===0)oval(rock,x*2.89,-.8,z*2.89,.283,.49,.297)
 if(i%6<3)oval(i%2?leaf:lime,x*3.51,-.083,z*3.51,.22,i%2?.28:.18,.209)
 }
 for(let i=0;i<34;i++){
 let a=i*2.399, r=2.85+(i%7)*.066
 oval(i%4===0?cream:lemon,r*Math.sin(a),.043,r*Math.cos(a),.054)
 }
}
function tree(x,z,k=1,pine=false,c=leaf){
 group(x,0,z,[0,0,0],k,()=>{
 soft(0,0,0,.88,.78);cyl(bark,0,.54,0,.105,1,.074,9)
 if(!pine){oval(c,0,1.19,0,.5,.77,.47);oval(lime,-.19,1.465,.14,.32,.381,.294)}
 else for(let j=0;j<3;j++)cyl([0x127964,c,mint][j],0,.71+.44*j,0,.62-j*.112,1,.035,10)
 })
}
function bush(x,z,k=1){
 soft(x,0,z,.8*k,.64*k)
 for(let i=0;i<3;i++)oval([leaf,lime,mint][i],x+(.26*i-.28)*k,.16*k,z+(i===2?.1:0),.29*k,(i===1?.392:.27)*k,.29*k)
}
function cloudbase(){
 island();tree(-2.67,-.59,1.16);tree(-2.73,.5,.73,true);tree(2.42,-1.33,1.02,true);tree(2.95,-.28,.83)
 for(let [x,z] of [[-2.74,1.19],[2.8,.81],[2.24,1.83],[-1.92,2.27],[.83,-2.74]])bush(x,z)
}
function panes(x,y,z,n,w,h){
 for(let j=0;j<n;j++){
 const a=x+(j-(n-1)/2)*w
 box(glass,a,y,z,w*.86,h,.087,.038);box(sky,a,y+.064,z+.032,w*.815,h*.59,.044,.026)
 box(cream,a,y-h/2,z,w*.97,.08,.15,.035)
 }
}
function airport(){
 cloudbase()
 // apron and runway
 box(0x789ba8,0,.018,1.31,5.76,.063,1.38,.03)
 for(let i=-4;i<=4;i++)box(cream,i*.6,.058,1.63,.36,.025,.056,.009)
 for(let j of [-1,1])for(let i=0;i<5;i++)box(cream,j*2.55,.059,.833+i*.234,.31,.023,.118,.006)
 soft(0,0,-.545,3.4,1.9)
 box(cream,-.37,.587,-.46,3.76,1.19,1.38,.13)
 panes(-.36,.662,.23,8,.431,.807)
 box(sea,-.35,1.21,-.42,4.12,.21,1.65,.105)
 box(ivory,-.35,1.327,-.42,3.99,.15,1.57)
 for(let j=0;j<5;j++)box(glass,-1.76+j*.497,1.414,-.461,.426,.08,.841,.03)
 group(1.382,0,-.655,[0,0,0],1,()=>{
 cyl(ivory,0,1.4,0,.483,2.796,.32,12)
 for(let j=0;j<3;j++)cyl(red,0,1.257+j*.484,0,.424-.024*j,.213,.411-.024*j,12)
 cyl(navy,0,2.57,0,.72,.18,.736,12);cyl(glass,0,2.97,0,.565,.692,.839,12)
 for(let j=0;j<12;j++){let a=j*PI/6;line(cream,.034,[.561*Math.sin(a),2.633,.561*Math.cos(a)],[.852*Math.sin(a),3.313,.852*Math.cos(a)])}
 cyl(ivory,0,3.357,0,.921,.159,.906,24);cyl(red,0,3.524,0,.848,.225,.408)
 cyl(navy,0,3.867,0,.042,.617);oval(gold,0,4.184,0,.111)
 })
 group(-2.23,.2,-1,[0,0,0],1,()=>{
 cyl(cream,0,1.22,0,.049,2.49)
 for(let j=0;j<5;j++)cyl(j%2?ivory:red,.18+j*.196,2.393-.049*j,0,.196-.023*j,.21,.177-.023*j,18,[0,0,-1.804])
 })
 group(-.48,.43,1.1,[.025,-.933,.04],.79,jet)
}

window.renderModel=name=>{
 S=new T.Scene(); P=S
 S.add(new T.HemisphereLight(0xfffcf0,0xcddafa,1.693))
 const sun=new T.DirectionalLight(0xffefdb,2.36);sun.position.set(-5,9,5);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.2,far:27});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.021;S.add(sun)
 const rim=new T.DirectionalLight(0xc4f9ff,1.3);rim.position.set(3,4,-6);S.add(rim)
 let w=1400,h=1120,angle=.391,tilt=.431
 if(name==='bird'){angle=.267;tilt=.164;w=h=944;bird()}
 else if(name==='jet'){angle=.83;tilt=.46;w=882;h=670;group(0,0,0,[.12,0,-.216],1,jet)}
 else if(name==='air')airport()
 else ({school,market,city,wild})[name]()
 S.updateMatrixWorld()
 const C=new T.OrthographicCamera(-1,1,1,-1,.1,100)
 C.position.set(16*Math.sin(angle),16*Math.tan(tilt),16*Math.cos(angle));C.lookAt(0,0,0);C.updateMatrixWorld()
 let b=new T.Box3(),v=new T.Vector3()
 S.traverse(o=>{if(o.geometry&&!o.material.transparent){let attr=o.geometry.attributes.position;for(let j=0;j<attr.count;j++)b.expandByPoint(v.fromBufferAttribute(attr,j).applyMatrix4(o.matrixWorld).applyMatrix4(C.matrixWorldInverse))}})
 let dim=b.getSize(v).clone(),m=b.getCenter(v),half=Math.max(dim.x,dim.y*w/h)*.526
 Object.assign(C,{left:m.x-half,right:m.x+half,top:m.y+half*h/w,bottom:m.y-half*h/w});C.updateProjectionMatrix()
 if(window.dump){
  const objects=[]
  S.traverse(o=>{
   if(!o.geometry||o.material.transparent)return
   const geo=o.geometry,attr=geo.attributes, positions=Array.from(attr.position.array)
   objects.push({positions,normals:Array.from(attr.normal.array),indices:geo.index?Array.from(geo.index.array):null,world:o.matrixWorld.toArray(),color:o.material.color.toArray(),rough:o.material.roughness})
  })
  return JSON.stringify({w,h,objects,cam:C.matrixWorld.toArray(),center:[m.x,m.y],size:half*2},(k,v)=>typeof v==='number'?+v.toFixed(6):v)
 }
 R.setSize(w,h);R.render(S,C);const out=R.domElement.toDataURL('image/webp',.939)
 S.traverse(o=>o.geometry?.dispose());sun.shadow.dispose()
 return out
}
function clock(x,y,z,r){
 wheel(navy,x,y,z,r,.11);wheel(cream,x,y,z+.068,r*.866,.052)
 for(let j=0;j<12;j++)oval(navy,x+Math.sin(j*PI/6)*r*.717,y+Math.cos(j*PI/6)*r*.717,z+.094,r*.043)
 line(navy,.032,[x,y+r*.58,z+.104],[x,y,z+.104],[x+r*.35,y-.03,z+.104])
}
function school(){
 cloudbase()
 box(beige,0,.017,1.77,1.46,.072,3.24);soft(0,0,0,3.28,2.36)
 for(let s of [-1,1]){
 box(0xffa641,s*1.383,1.039,-.44,1.815,2.078,1.588,.09)
 for(let j=0;j<2;j++){panes(s*1.453,.586+.932*j,.355,3,.473,.627);box(cream,s*1.45,.131+.946*j,-.43,1.789,.153,1.695)}
 box(rust,s*1.39,2.07,-.423,2.086,.13,1.92)
 for(let q of [-1,1])box(red,s*1.38,2.32,-.429+q*.485,2.092,.187,1.212,.04,[q*.56,0,0])
 }
 box(cream,0,1.51,-.203,1.605,3.02,1.83)
 for(let i=0;i<3;i++)box(0xffd3a1,0,.055+i*.116,1.29-i*.19,1.922,.127,.6)
 box(sea,0,.839,.715,.955,1.17,.177);box(navy,0,.824,.814,.053,1.084,.021)
 box(rust,0,1.49,.88,1.587,.17,.732);clock(0,2.302,.773,.541)
 box(rust,0,3.04,-.209,1.85,.146,2.058)
 cyl(red,0,3.488,-.193,1.413,.906,.24,4,[0,PI/4,0])
 cyl(cream,0,4.157,-.19,.047,.935)
 box(gold,.391,4.438,-.19,.729,.395,.087,.033)
 for(let s of [-1,1]){tree(s*1.65,1.38,.677);bush(s*1.082,2.707,.804)}
}
function market(){
 cloudbase()
 for(let i=-1;i<=1;i++){
 let x=1.54*i
 box([0xffb548,cream,0x55d5c2][i+1],x,1.168,-.65,1.524,2.298,1.881)
 panes(x,1.824,.313,2,.58,.593)
 box([sea,red,gold][i+1],x,2.291,-.64,1.603,.194,2.096)
 box(cream,x,.63,.317,1.471,1.238,.612)
 for(let j=0;j<5;j++){
 let u=x+(j-2)*.299,c=j%2?cream:[sea,red,gold][i+1]
 box(c,u,1.257,.809,.314,.179,1.173,.045,[.367,0,0]);oval(c,u,1.036,1.343,.154,.184,.086)
 }
 box(bark,x,.37,1.042,1.385,.568,.62)
 for(let j=0;j<3;j++)box(rock,x,.18+.18*j,1.374,1.382,.141,.062)
 for(let k=0;k<8;k++)oval([gold,red,lime][i+1],x+(k%4-1.5)*.304,.718,1+(k<4?-.103:.158),.161)
 }
 // giant orange shop sign
 oval(gold,0,2.877,-.3,.77,.69,.737);oval(leaf,.331,3.643,-.26,.437,.1,.216,[0,0,.39])
 cyl(bark,0,3.544,-.3,.049,.379)
 for(let s of [-1,1]){cyl(cream,2.29*s,1.37,1.55,.047,2.74);oval(gold,2.29*s,2.745,1.55,.096)}
 line(navy,.018,[-2.29,2.735,1.55],[0,2.33,1.55],[2.29,2.735,1.55])
 for(let j=-4;j<=4;j++)cyl([lemon,red,sea][(j+6)%3],j*.479,2.19+.018*j*j,1.55,.005,.37,.217,3,[0,0,0])
 group(-.32,0,2.292,[0,-.314,0],.8,()=>{
 wheel(navy,0,.32,.192,.324,.111);wheel(cream,0,.32,.259,.189,.038);box(sea,0,.688,0,1.52,.523,.433)
 for(let j=-1;j<=1;j++)oval([rust,lime,gold][j+1],j*.479,1.005,0,.285)
 })
}
function city(){
 cloudbase()
 box(0x657c89,0,.022,1.334,5.667,.05,1.153)
 for(let i=-4;i<=4;i++)box(cream,i*.59,.057,1.56,.327,.015,.059)
 for(let i=0;i<4;i++){
 let x=(i-1.5)*1.154,h=[3,2,4,3][i]
 box([0xffb754,cream,0x3bafbf,0xfc714a][i],x,h*.449,-.64,1.121,h*.898,1.896)
 for(let j=0;j<h;j++){panes(x,j*.874+.534,.333,2,.436,.539)
 for(let k=-1;k<=1;k++)box(glass,x+.569,j*.874+.535,-.658+k*.534,.045,.547,.332)}
 box(cream,x,h*.893,-.638,1.234,.167,2.046);box(navy,x,h*.893+.171,-.61,.93,.258,1.47)
 }
 cyl(cream,.57,4.011,-.638,.058,1.089);oval(red,.57,4.583,-.638,.134)
 group(.119,0,1.476,[0,.077,0],.952,()=>{
 soft(0,0,0,1.8,.586);box(red,0,.744,0,2.448,1.28,.834,.184)
 for(let j=0;j<2;j++){panes(-.027,.672+j*.442,.388,5,.44,.324);box(glass,1.219,.675+.442*j,0,.043,.319,.626)}
 box(cream,0,1.371,0,2.238,.096,.804)
 for(let s of [-1,1]){wheel(navy,s*.758,.238,.361,.266,.173);wheel(cream,s*.758,.238,.461,.125,.037)}
 })
 tree(-2.47,1.647,.85);tree(1.971,2.15,.665)
}
function wild(){
 island()
 for(let [x,z,k] of [[-1.353,-.579,.702],[.128,-1.044,1],[1.46,-.759,.613]]){
 group(x,0,z,[0,.177,0],k,()=>{
 cyl(0x51838b,0,1.92,0,1.804,3.93,.039,7)
 cyl(0xc4eef7,0,3.213,0,.699,1.439,.048,7)
 cyl(ivory,0,3.492,0,.452,1.022,.069,7)
 })
 }
 for(let i=0;i<4;i++)oval([sky,sea,sky,0x0ebcda][i],.163+.43*Math.sin(i*2),.043,1.05+i*.63,.836+i*.078,.091,.752)
 for(let [x,z,k] of [[-2.43,-.445,1.25],[-2.343,1.11,.833],[-1.7,1.939,.58],[2.398,-.633,1.19],[2.668,.729,1],[1.893,1.848,.712],[1.462,2.58,.398]])tree(x,z,k,true)
 group(-1.2,.052,.619,[0,.28,0],.738,()=>{
 box(rock,0,.453,0,1.513,.914,1.266)
 for(let s of [-1,1])box(red,s*.479,1.029,0,1.38,.139,1.664,.055,[0,0,-s*.788])
 box(navy,0,.345,.667,.416,.675,.101)
 })
 group(1.27,0,.785,[0,.249,0],1,()=>{
 cyl(cream,0,1.29,0,.157,2.595,.077)
 for(let j=0;j<3;j++)group(0,2.58,.158,[0,0,.152+j*PI*2/3],1,()=>{
 box(ivory,0,.6,0,.13,1.226,.082)
 box(red,0,1.123,0,.137,.141,.1)
 })
 oval(red,0,2.58,.256,.165)
 })
 for(let i=0;i<5;i++)box(bark,-.48+i*.292,.292,2.37,.279,.11,.63)
 for(let x of [-.994,1.052])bush(x,2.6,.717)
}
