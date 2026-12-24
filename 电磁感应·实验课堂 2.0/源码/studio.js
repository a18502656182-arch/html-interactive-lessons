const toggles={meter:true,field:true,vectors:true,current:true,area:true,trace:true,notes:true};
function modelText(i,z){return def[i].model.replace(['±24','0.10 cos','升至 2','B = 0.50','0.20 T','0.050 kg'][i],['±'+z,z+' cos','升至 '+z,'B = '+z,z+' T',z+' kg'][i])}
let lastHand=0,idleHand,lastPos;
function handMove(h,tm,forward){
let x=lerp(far,near,h),du=tm-lastHand,dx=x-(lastPos??get().x);S.manual=true;S.dragV=du<160&&du>0?dx*1000/Math.max(10,du):0;lastHand=tm;lastPos=x;let u=.4*Math.acos(1-2*h)/PI;S.u=forward?u:1-u;paint();clearTimeout(idleHand);let r=S;idleHand=setTimeout(()=>{if(S===r&&S.manual){S.dragV=0;paint()}},105)}
function extraControls(){
let [label,u,min,max,step]=aux[idx];let a=slider({id:'secondary',label,min,max,step,value:S.z,fmt:n=>+n.toFixed(3)+' '+u,on:x=>adjust('z',x)});
if(idx)return a;
let pos=slider({id:'pos',label:'中心距',min:8.72,max:17.60,step:.01,value:(get().x-mid)*4,fmt:n=>f(n,2)+' cm',on:n=>{halt();let h=clamp((far-mid-n/4)/(far-near),0,1);handMove(h,performance.now(),h>get().h)}});
pos.id='distance';return el('div',{},a,pos,sec('磁通链与中心距'),chart(108,(g,w,H)=>{let X=x=>30+(w-54)*(x-near)/(far-near),Y=x=>H-22-(H-40)*flux(x)/flux(near),r=get();stroke(g,[[30,8],[30,H-22],[w-13,H-22]],C.line);stroke(g,seq(101,i=>{let x=lerp(near,far,i/100);return [X(x),Y(x)]}),C.c2,2);disk(g,X(r.x),Y(r.x),4,C.c1);g.fillStyle=C.mid;g.font='12px Consolas';g.fillText('8.72',22,H-4);g.fillText('17.60 cm',w-68,H-4);g.fillText('Ψ / μWb   '+f(r.a),64,14)}))}
function meterFace(range,unit){
let c=el('canvas',{width:960,height:576}),g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,576);bg.addColorStop(0,'#a3957c');bg.addColorStop(.13,'#f0e9d4');bg.addColorStop(.86,'#dfd8c2');bg.addColorStop(1,'#ae9f86');g.fillStyle=bg;g.fillRect(0,0,960,576);
g.save();g.translate(480,504);let xy=(r,t)=>[r*sin(t),-r*cos(t)];for(let j=0;j<2;j++){g.beginPath();g.arc(0,0,363-j*16,-PI/2-1,-PI/2+1);g.strokeStyle=j?'#a24425':'#191e23';g.lineWidth=j?3:6;g.stroke()}
for(let j=-20;j<=20;j++){let t=j/20;stroke(g,[xy(362,t),xy(j%5?384:405,t)],'#17191b',j%5?3:6);if(j%5===0){g.save();g.rotate(t);g.textAlign='center';g.fillStyle='#181c1f';g.font='bold 41px Arial';g.fillText(String(j/20*range),0,-416);g.restore()}}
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
return {m,dial,front,show(n){needle.rotation.z=-clamp(n/range,-1,1)},range,unit}}
function addInstrument(i,obj){
let scales=[400,40,160,120,6000,2],units=['μV','mA','mV','mA','mV','m'],t=instrument(stageG,scales[i],units[i]);obj.meter=t;
let g=t.m;g.rotation.y=i===3?.42:.55;let floor=K.floor.position.y,at=[[-2.72,2.95,.99],[-3,2.24,.68],[-2.68,2.32,.72],[-2.85,2.74,.62],[-2.73,2.56,.73],[-2.2,1.97,.61]][i];g.scale.setScalar(at[2]);g.position.set(at[0],floor+1.22*at[2],at[1]);t.cables=group(stageG);
if(!i)for(let s of [-1,1]){let a=t.front.localToWorld(v(s*.925,-.793,.46)),x=mid+s*(L/2+.36);let pts=[a,a.clone().add(v(.18,-.12,.29)),v(a.x+.42,floor+.051,a.z+.36),v(a.x+.95,floor+.055,a.z-.1),v(x+.13,floor+.055,2.21),v(x+.13,-1.3,1.54),v(x,-1.19,1.22),v(x,-1.28,1.04)];solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),68,.039,12,false),M.glaze(s===1?'#b53016':'#192027'),t.cables)}
}
function updateStudio(r){
let a=sceneObj.meter;if(a){a.m.visible=a.cables.visible=toggles.meter;a.show(r.b)}
let d=$('#distance');if(d&&idx===0)d.set((r.x-mid)*4);
if(typeof syncExtra==='function')syncExtra(r);
}
function followNotes(){if(typeof projectNotes==='function')projectNotes()}
const topics=['法拉第电磁感应定律','闭合回路与感应电流','互感电动势','动生电动势与功率','交流发电与相位','涡流与阻尼运动'];
const qline=[
['取正向','求磁通','看斜率','判极性'],['定面积','看外场','求电势','判通断'],['定极性','看斜率','算磁链','求电压'],['定方向','求变化率','算电势','验功率'],['算角度','求磁链','取导数','看峰值'],['列受力','求常量','看速度','比落距']];
const eqs=['ℰ = −dΨ/dt','ℰ = −S dB/dt','ℰ₂ = −M dI₁/dt','ℰ = −BLv','ℰ = NBSω sin θ','mg − kv = m dv/dt'];
function fraction(a,b){return '<span class="fraction"><span>'+a+'</span><span>'+b+'</span></span>'}
function mathInk(t){for(let x of ['dΨ','dΦ','dB','dI₁','dv'])t=t.replace(x+'/dt',fraction(x,'dt'));return t}
function locate(j){return [[0,.5,.28,.72],[0,.5,.25,.25],[0,.2,.5,.8],[0,.2,.8,.2],[0,.5,.25,.75],[.08,.15,.28,.39]][idx][j]}
function jumpLine(j){setBoard(j);if(j>=0)seek(locate(j),true)}
function boardPage(){
let open=S.open??3;
let slate=el('div',{class:'chalk'},el('div',{class:'writing'},el('div',{class:'chalkTitle',text:topics[idx]}),
el('div',{class:'lawEq',html:mathInk(idx===2&&S.o?'ℰ₂ = +M dI₁/dt':eqs[idx])}),
...board(get()).map(([t],j)=>el('button',{class:'chalkLine '+(S.step===j?'chosen ':'')+(j>open?'locked':''),'data-k':'line'+j,onclick:()=>jumpLine(j)},el('i',{text:j+1}),el('div',{},el('b',{text:t}),j<=open?el('strong',{},K.L(()=>mathInk(board(get())[j][1]))):el('small',{text:'点击揭晓'}),j<=open?el('small',{},K.L(()=>board(get())[j][2])):null))),
el('div',{class:'chalkTray',html:'<i></i><i></i><i></i><s></s>'})));
return [slate,el('div',{class:'boardTools'},act('清板',()=>setBoard(-1),'hide'),act('上一步',()=>{S.open=Math.max(-1,S.step-1);jumpLine(S.open)},'bstep'),btn(S.step===3?'从头讲':'下一步',()=>{S.open=(S.step+1)%4;jumpLine(S.open)},'pri','reveal'),act('全部',()=>{S.open=3;setBoard(3)},'showall'),act('写板书',pen,'ink')),two(act('本步讲稿',guideView,'guide'),act('调实验条件',()=>showTab(0),'conditions')),...paramsUI(),extraControls(),tip(params().law),p(modelText(idx,S.z))]}
function side(){let n=seg([[1,'课堂板书'],[0,'实验数据'],[2,'随堂练习']],tab,showTab,'tab');return [n,el('div',{class:'topicQ',text:info().title}),...(tab===1?boardPage():tab===0?explain():task())]}
function topTools(){return el('div',{class:'headtools'},act('分屏对照',()=>splitLab(),'split'),act('自由搭建',()=>workshop(),'workshop'),act('图层',()=>layerMenu(),'layers'),act(focus?'全景':'特写',()=>{focus=!focus;cam();build()},'zoom'),act('视图',viewOptions,'view'),act('画笔',pen,'pen'))}
function startStudio(){document.body.classList.toggle('day',!K.dark);find('teacher').textContent='备课';find('cine').textContent='纯演示';find('about').textContent='帮助';if(typeof enrich==='function')enrich();if(!embedded){let jump=()=>{let m=location.hash.match(/^#lab([0-5])(?:-(board|exp|task))?/);if(m&&edits.order.includes(+m[1])){K.go('lab'+m[1]);showTab(m[2]==='task'?2:m[2]==='exp'?0:1)}};jump();addEventListener('hashchange',jump)}}


function flipMagnet(){halt();let start=arc(S.u),end=start>.5?0:1;S.manual=false;S.u=(end?0:1)+(end?1:-1)*.4*Math.acos(1-2*start)/PI;seek(end?.4:1,true)}
function feedback(r){return [
()=>r.h<.999?'磁铁尚未到最近处。':'已靠近，还要使电动势归零。',
()=>!r.o?'右环还没有接通。':'右环已接通，现在电流为 '+f(r.b)+' mA，目标为 '+f(10*r.z*PI/r.p)+' mA。',
()=>r.o?'当前参考方向相反。':r.a<.001?'当前原电流为零。':'原电流为 '+f(r.a)+' A，检查曲线是否水平。',
()=>r.o?'回路仍然断开。':'读数与目标相差 '+f(abs(r.b+25),2)+' mA。',
()=>r.o?'请先恢复正向磁场。':('当前转角 '+f(r.u*360,1)+'°。'+(r.b<0?'电动势在负半周。':'')),
()=>r.a<1.2?'两块磁铁都在下落。':'两块磁铁都已落底。'][idx]()}

