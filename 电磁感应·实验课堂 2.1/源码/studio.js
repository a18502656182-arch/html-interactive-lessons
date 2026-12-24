const toggles={meter:true,field:true,vectors:true,current:true,area:true,trace:true,notes:true};
function modelText(i,z){return def[i].model.replace(['±96','0.10 cos','升至 2','B = 0.50','0.20 T','0.050 kg'][i],['±'+z,z+' cos','升至 '+z,'B = '+z,z+' T',z+' kg'][i])}
function meterFace(range,unit){
let c=el('canvas',{width:960,height:576}),g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,576);bg.addColorStop(0,'#a3957c');bg.addColorStop(.13,'#f0e9d4');bg.addColorStop(.86,'#dfd8c2');bg.addColorStop(1,'#ae9f86');g.fillStyle=bg;g.fillRect(0,0,960,576);
g.save();g.translate(480,504);let xy=(r,t)=>[r*sin(t),-r*cos(t)];for(let j=0;j<2;j++){g.beginPath();g.arc(0,0,363-j*16,-PI/2-1,-PI/2+1);g.strokeStyle=j?'#a24425':'#191e23';g.lineWidth=j?3:6;g.stroke()}
for(let j=-20;j<=20;j++){let t=j/20;stroke(g,[xy(362,t),xy(j%5?384:405,t)],'#17191b',j%5?3:6);if(j%5===0){g.save();g.rotate(t);g.textAlign='center';g.fillStyle='#181c1f';g.font='bold 41px Arial';g.fillText(String(j/20*range).replace('-','−'),0,-416);g.restore()}}
g.textAlign='center';g.font='bold 88px Georgia';g.fillStyle='#18232a';g.fillText(unit,0,-187);g.font='29px Arial';g.fillText('⎓     1.5     ⊥',0,-122);g.restore();
for(let j of [50,910]){disk(g,j,516,22,'#776f61');disk(g,j,516,17,'#b7ad96');stroke(g,[[j-11,506],[j+11,526]],'#3b3832',4)}
let tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;return tex}
function instrument(parent,range,unit){
let m=group(parent),rubber=M.ink('#191f25'),rim=M.ink('#363e45'),front=group(m);front.rotation.x=-.18;
block(0,0,-.18,2.73,2.25,.71,rubber,front);block(0,.23,.18,2.56,1.635,.10,steel,front);block(0,.23,.245,2.48,1.56,.09,rim,front);
let dial=mount(new THREE.PlaneGeometry(2.365,1.42),new THREE.MeshBasicMaterial({map:meterFace(range,unit)}),0,.23,.381,front);
let needle=group(front);needle.position.set(0,-.303,.419);
solid(M.rod([0,-.135,0],[0,.97,0],.014),new THREE.MeshBasicMaterial({color:'#ae210f'}),needle);
for(let [z,r,mat] of [[.428,.117,dark],[.454,.082,brass],[.48,.047,steel]])mount(new THREE.CylinderGeometry(r,r,.025,40),mat,0,-.303,z,front).rotation.x=PI/2;
for(let s of [-1,1]){for(let [z,r,l,mat] of [[.21,.18,.12,brass],[.326,.151,.15,s<0?dark:red],[.425,.088,.08,brass],[.47,.047,.04,dark]])mount(new THREE.CylinderGeometry(r,r,l,36),mat,s*.925,-.793,z,front).rotation.x=PI/2;block(.94*s,-1.154,-.16,.41,.12,.61,rubber,m)}
for(let [r,z,mat] of [[.18,.22,steel],[.132,.278,rubber]])mount(new THREE.CylinderGeometry(r,r,.071,40),mat,0,-.79,z,front).rotation.x=PI/2;
solid(M.rod([-.06,-.86,.318],[.06,-.72,.318],.017),brass,front);
return {m,dial,front,needle,show(n){needle.rotation.z=-clamp(n/range,-1,1)},range,unit}}
const topics=['法拉第电磁感应定律','闭合回路与感应电流','互感电动势','动生电动势与功率','交流发电与相位','涡流与阻尼运动'];
const eqs=['ℰ = −dΨ/dt','ℰ = −S dB/dt','ℰ₂ = −M dI₁/dt','ℰ = −BLv','ℰ = NBSω sin θ','mg − kv = m dv/dt'];
function fraction(a,b){return '<span class="fraction"><span>'+a+'</span><span>'+b+'</span></span>'}
function mathInk(t){for(let x of ['dΨ','dΦ','dB','dI₁','dv'])t=t.replace(x+'/dt',fraction(x,'dt'));return t}
const specs=[
[['b',14,'mV',-2.85,2.58,.76,'线圈电压']],
[['a',8,'mA',-2.15,2.25,.63,'左环电流'],['gap',4,'mV',1.65,2.25,.63,'右环缺口电压']],
[['b',20,'mV',-2.63,2.53,.7,'副边电压']],
[['b',36,'mA',-2.67,2.62,.61,'回路电流']],
[['b',900,'mV',-2.8,2.57,.7,'输出电压']],[]];
function addInstrument(i,obj){
obj.meters=specs[i].map(([key,range,unit,x,z,k,name],j)=>{
let t=instrument(stageG,range,unit),floor=K.floor.position.y;t.m.rotation.y=[.51,.29,.55,.4,.5][i];t.m.position.set(x,floor+1.22*k,z);t.m.scale.setScalar(k);t.cables=group(stageG);
for(let s of [-1,1]){
let a=t.front.localToWorld(v(s*.925,-.793,.49)),y=floor+.145,xx=(j?1.86:-1.86)+s*.31;
let bends=[
()=>[[s*1.18,y,1.93],[s*1.18,-1.14,1.5],[s*1.18,-1.33,1.04]],
()=>[[xx+s*.35,y,1.65],[xx+s*.51,-1.1,.61],[xx+s*.55,1.25,.51],[xx+s*.19,1.61,.22],[xx,1.28,0]],
()=>[[1.5+s*.78,y,1.86],[1.5+s*.78,-1.15,1.53],[1.5+s*.78,-1.24,.99]],
()=>[[-3+s*.27,y,1.91],[-3.26+s*.29,.05,1.45],[-2.8,0,s<0?.71:1]],
()=>[[s*.66,y,2.02],[s*.64,-1.09,1.55],[s*.59,1.16,1.48],[s*.61,1.55+s*.07,.69],[s*.51,1.55+s*.07,0]]
][i]();
let pts=[a,a.clone().add(v(.12,-.056,.22)),v(a.x+.48,y+.08,a.z+.38),...bends.map(q=>v(...q))];
solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),88,.036,10,false),M.glaze(s>0?'#b53016':'#222933'),t.cables)}
t.cables.children.forEach(m=>m.userData.description=name+'表 · 仪表引线');return Object.assign(t,{name,key})})}
function boardPage(){
let b=S.snap;
return el('div',{class:'chalk'},el('div',{class:'writing'},el('div',{class:'chalkTitle',text:topics[idx]}),
el('div',{class:'lawEq',html:idx===5?'磁通变化 → 涡流 → 制动':mathInk(idx===2&&b.o?'ℰ₂ = +M dI₁/dt':eqs[idx])}),
...board(b).slice(0,S.step+1).map(([t,m,a],j)=>el('div',{class:'chalkLine '+(S.step===j?'chosen':''), 'data-line':j},el('i',{text:j+1}),el('div',{},el('b',{text:t}),el('strong',{html:mathInk(m)}),el('small',{text:a})))),
el('div',{class:'chalkTray',html:'<i></i><i></i><i></i><s></s>'})))}
function compareFrames(){
let a=(idx===0?[['靠近',.25],['停住',.50],['远离',.75]]:params().st.slice(1)).map(([name,u])=>[name,calc(idx,u,S.snap.p,S.snap.o,S.snap.z)]),d=idx===1?['左环电流','mA','缺口电压','mV']:params().lab;
return el('div',{class:'frames'},...a.map(([n,r])=>el('div',{},el('b',{text:n+' · '+f(r.t)+' s'}),...[0,1].map(j=>el('span',{text:d[j*2]+' '+(abs(S.snap.t-r.t)<.000001&&!S.manual&&sceneObj.meters.some(m=>m.key===(j?idx===1?'gap':'b':'a'))?'同定格':number(j?idx===1?r.gap:r.b:r.a)+' '+d[2*j+1])})))))}
