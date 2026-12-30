import {historyUI} from './history.js'
import {create as stones,ores} from './samples.js'
import {create as lab} from './reduction.js'
import {create as atoms} from './atoms.js'
import {create as balance} from './balance.js'
import {rangeTitle,process,calc,condition} from './content.js'
import room from './lab.webp'
import * as T from 'three'
import {setup,V} from './stage.js'
import {create as forge} from './furnace.js'
import plant from './forge.webp'
import {optics,site} from './micro.js'
import {stages,furnace,reaction,trackingPosition} from './chem.js'
const $=s=>document.querySelector(s),cv=$('#world'),main=$('main'),mob=()=>matchMedia('(max-aspect-ratio:5/4)').matches
const names=['矿物辨认','还原实验','氧的去向','高炉炼铁','质量换算']
const factories={0:stones,1:lab,2:atoms,3:forge,4:balance},models={},cl=(x,a,b)=>Math.max(a,Math.min(b,x)),copy=structuredClone
const defaults=()=>({reverse:false,swap:false,dx:0,dy:0,v:0,p:0,t:1.4,cut:1,tap:0,flow:true,play:false,light:false,zoom:1,yaw:0,pitch:0,which:null,heat:true,weight:1000,grade:80,purity:96,row:2,speed:1,loop:false,spin:false})
let state={id:0,lessons:names.map(defaults),clean:false,labels:true,bright:false},s=state.lessons[state.id],id=state.id
state.lessons[3].play=true;state.lessons[1].p=.58
let E=setup(cv),{camera,renderer,scene}=E,model,cam,goal,fly,W,H,raf=0,previous=0,drag,change,review=false
let bounds
const lens=optics(main,point=>{
 const v=V(...point).project(camera)
 return [W*(1+v.x)/2,H*(1-v.y)/2]
})
const button=(action,text,on=false)=>'<button data-a="'+action+'" class="'+(on?'on':'')+'">'+text+'</button>'
const slider=(key,min,max,step,title)=>'<input type="range" aria-label="'+title+'" data-k="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[key]+'">'
const text=(el,value)=>$(el).innerHTML=value
function mount(smooth=false){
 id=state.id;s=state.lessons[id]
 for(let entry of Object.values(models))entry.root.visible=false
 if(!models[id]){
  let root=new T.Group(),targets=[]
  E.root.add(root)
  const hit=(o,title,body,action)=>{o.userData.hit={title,body,action};targets.push(o)}
  models[id]={root,targets,...factories[id]({...E,root,hit,tex:()=>{const t=new T.TextureLoader().load(room,wake);t.colorSpace=T.SRGBColorSpace;return t}})}
 }
 model=models[id];model.root.visible=true
 main.dataset.id=id;document.body.dataset.id=id;main.style.setProperty('--back',id===3?'url('+plant+')':id===1?'url('+room+')':'none')
 scene.children[1].intensity=1.16;scene.children[2].intensity=2.15
 ui();aim(smooth)
}
function massHint(){
 return s.grade===90?'矿石含铁 63%，铁只来自氧化铁。纯氧化铁中铁占 112 / 160 = 70%，故氧化铁占 63% ÷ 70% = 90%。':'假设铁全部来自氧化铁且无损失。先求氧化铁，再按 160 ∶ 112 求铁，最后换算生铁。'
}
function ui(){
 main.classList.toggle('detail',s.zoom>1)
 $('#wide').hidden=s.zoom<=1
 document.body.className=(state.clean?'clean ':'')+(state.bright?'bright':'')
 text('nav',names.map((n,i)=>i in factories?button('scene'+i,'<b>0'+(i+1)+'</b>'+n,id===i):'').join(''))
 let d,tag,options=[],extra='',bar='',hint='',play=button('play',s.play?'Ⅱ　暂停':'▷　运行')
 if(id===0){
  let [title,f,body,metal]=ores[s.v]
  tag='矿物标本　/　图 8-14';d=[title,body,'主要成分　'+f+'<br>金属元素　'+metal]
  bar=ores.map(([n],i)=>button('step'+i,n,s.v===i)).join('')
  extra=button('light',s.light?'恢复顶光':'切换侧光',s.light)+button('spin',s.spin?'停止转台':'转动标本',s.spin)
  hint='形貌示意 · 拖动旋转，滚轮缩放'
 }
 if(id===1||id===2){
  const exp=id===1
  tag=exp?'实验拓展　/　模拟观察':'微观示意　/　原子守恒'
  d=process(s,id)
  if(exp){
   options=['全景','反应管','石灰水','尾气']
   extra=button('heat1','加热',s.heat)+button('heat0','不加热',!s.heat)
  }else extra=['全部','氧 ①','氧 ②','氧 ③'].map((x,i)=>button('oxygen'+i,x,(s.which??-1)===i-1)).join('')
  if(!exp){
    d[2]+='<div class="audit">核对两侧原子数　Fe 2 = 2　C 3 = 3<br>O　3 + 3 × 1 = 3 × 2 = 6</div>'
    if(state.fromLab)extra+=button('backLab','‹ 返回实验')
   }
   hint=exp?'CO 有毒、可燃 · 仅限模拟，严禁自行实验':'只表示原子去向，不代表真实路径或晶体结构'
  bar=button('play',s.play?'Ⅱ 暂停':'▷ 播放')+button('reverse',s.reverse?'倒放':'正放',s.reverse)+slider('p',0,1,.001,'演示位置')+button('speed',s.speed+'×')+button('loop','循环',s.loop)+button('flow',exp?'气流':'轨迹',s.flow)
  bar+='<div class="marks">'+(exp?['排空气','通气反应','停热冷却','结束']:['反应前','转移中','反应后']).map((x,i)=>button('mark'+i,exp&&!s.heat?['排空气','通气','继续通气','结束'][i]:x)).join('')+'</div>'
 }
 if(id===4){
  tag='含杂质计算　/　理论产量'

  d=['能炼多少生铁？',massHint(),calc(s)]
  extra='<div id="ranges">'+['weight','grade','purity'].map((k,i)=>'<label>'+rangeTitle[k]+'<output id="'+k+'">'+s[k]+(i?'%':' t')+'</output>'+slider(k,[100,0,94][i],[5000,100,98][i],[100,1,1][i],rangeTitle[k])+'</label>').join('')+'</div>'
  bar=['例题','练习 8','含铁 63%'].map((x,i)=>button('preset'+i,x,condition[i].join()===[s.weight,s.grade,s.purity].join())).join('')+button('row'+((s.row+1)%3),'下一行 ›')
  hint='横条按质量比例 · 点击任一行查看算式'
 }
 if(id===3){
  tag='工业剖面　/　图 8-16';options=stages;d=[...furnace[s.v]]
  if(s.v===4){
   extra=['两路','高口','低口'].map((x,i)=>button('tap'+i,x,s.tap===i)).join('')
   d[2]=['选择要显示的出料路径','高口连接上层炉渣','低口流出的是生铁，含碳等元素'][s.tap]
  }
  bar=play+'<label>外壳'+slider('cut',0,1,1/24,'剖开炉身')+'剖面</label>'+button('flow','气固流向',s.flow)
  hint='教材简图 · 出料路径与色温为示意'
 }
 text('small',tag);text('h1',d[0]);text('#desc',d[1]);text('#formula',d[2]||'')
 text('section',options.map((x,i)=>button('step'+i,'<b>0'+(i+1)+'</b>'+x,s.v===i)).join(''))
 text('#action',extra);text('footer',bar);text('#note',s.zoom>1?'局部特写 · 拖动画面平移':hint)
 text('#toolbox',[['resetView','复位视角'],['zoomIn','放大 ＋'],['zoomOut','缩小 −'],...(id===0?[]:[['spin','自动旋转',s.spin]]),['labels','标注',state.labels],['clean',state.clean?'恢复解说':'隐藏解说',state.clean],['bright',state.bright?'恢复暗场':'亮场投影',state.bright],['reset','本幕复原']].map(a=>button(...a)).join(''))
}
function resize(){
 W=cv.clientWidth;H=cv.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,Math.max(1,2000/W)));renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix();aim(false)
}
function aim(smooth=true){
 let v=model.views[s.v]||model.views[0],{height:h,target,yaw,pitch}=v
 if(!W)return
 let mobile=mob(),x=.105,y=-.035
 bounds=lens.layout(id,s,mobile,W,H)
 if(id===0){h=Math.max(h,9.12*H/W);y=-.079}
 if(id===1){h=[Math.max(8.23,15.82*H/W),3.15,4.73,5.05][s.v];x=.137;y=s.v?-.072:-.104}
 if(id===2){h=Math.max(5.91,11.42*H/W);x=.138;y=-.057}
 if(id===4){h=Math.max(h,16.23*H/W);x=.125;y=-.054}
 if(id===3){
  h=[12.97,4.96,5.42,5.65,6.7][s.v]
  if(!mobile){y=s.v?-.018:-.059;x=s.v?.137:.105}
  if(s.v===4){target=[.18,1.49,.45];pitch=.21}

 }
 if(mobile){
  const [,top,,height]=bounds
  x=0;y=(top+height/2)/H-.5
  const full=[[4,4,4,4,4,4],[6.1,2.05,3.95,4.2],[4.65],[11.3,3.6,4.1,4.25,5.4],[5.86]][id][s.v]
  const wide=[[6.9,6.9,6.9,6.9,6.9,6.9],[11.9,4.85,4.25,5.3],[8.84],[9.7,6.4,8.1,6.6,9.5],[12.12]][id][s.v]
  h=Math.max(full*H/height,wide*H/W)
 }
 if(s.zoom>1&&!mobile&&!site(id,s.v)){x=0;y=id===4?0:-.054}
 goal=[...target,h/s.zoom,yaw+s.yaw,cl(pitch+s.pitch,-.26,1.08),x+s.dx,y+s.dy]
 fly=smooth&&cam&&goal.some((v,i)=>v!==cam[i])&&!matchMedia('(prefers-reduced-motion: reduce)').matches?{from:cam,f:0}:null
 if(!fly)cam=goal
 wake()
}
function pins(){
 const box=$('#pins')
 if(main.classList.contains('swapped')||!state.labels||state.clean||fly||drag||Math.abs(s.yaw)>(id===0?.42:1.2)||s.spin){box.replaceChildren();return}
 let a=(model.views[s.v]||model.views[0]).pins||[]
 if(id===3&&s.cut<.65)a=[['装料斗',0,9.4,.5,1],['热风管',2.95,2.35,.3,2]]
 if(id===3&&s.v===4&&s.cut>=.65)a=[['出渣口',-2.4,1.65,.75,'tap1'],['炉渣',-.75,1.62,.08,'tap1'],['铁水',.87,1.05,.07,'tap2'],['出铁口',2.49,1.05,.85,'tap2']]
 if(mob()&&id===3&&s.v===4&&s.cut>=.65)a=[a[0],a[3]]
 let labels='',lines='',used=[]
 a.forEach(([name,x,y,z,k],i)=>{
  let v=V(x,y,z).project(camera),u=W*(1+v.x)/2,w=H*(1-v.y)/2,dir=x<0?-1:1
  if(u<0||w<0||u>W||w>H)return
  let width=(name.length+1.7)*(mob()?12:W*.0108),tx=cl(u+dir*(mob()?39:W*.071),width/2+5,W-width/2-5),ty=w+(i%2?1:-1)*(mob()?26:40)
  if(id===0){tx=cl(u+dir*W*.12,width/2+8,W-width/2-8);ty=w+(i?1:-1)*(mob()?42:69)}
  if(id===1&&s.v===0&&i===1)ty=w-(mob()?38:45)
  if(id===3&&s.v===4)ty=w+([-1,-1,1,1][i])*(mob()?47:72)
  if(id===1&&s.v===2&&mob()&&i===0){tx+=30;ty+=26}
  ty=cl(ty,mob()?bounds[1]+17:26,mob()?bounds[1]+bounds[3]-17:H*.858)
  if(!mob()&&s.zoom<=1&&tx-width/2<W*.275){if(id===0&&u>W*.315){tx=bounds[0]+width/2+9;ty=w+65}else if(id===1&&s.v===0){tx=u+6;ty=w-67}else return}
  if(id===0&&u>bounds[0])tx=Math.max(tx,bounds[0]+width/2+6)
  if(tx-width/2<bounds[0]||ty-15<bounds[1]||ty+15>bounds[1]+bounds[3])return
  if(used.some(([xx,yy,b])=>Math.abs(tx-xx)<(b+width)/2&&Math.abs(ty-yy)<38))return
  used.push([tx,ty,width])
  let action=typeof k==='string'?k:'step'+(k??s.v)
  labels+='<button data-a="'+action+'" style="left:'+tx+'px;top:'+ty+'px;transform:translate(-50%,-50%)">'+name+'</button>'
  lines+='<path d="M'+u+' '+w+' L'+tx+' '+ty+'" stroke="#fff2cf" stroke-width="1.2"/><circle cx="'+u+'" cy="'+w+'" r="5" fill="#ffd285" stroke="#512f14" stroke-width="1.5"/>'
 })
 let html='<svg>'+lines+'</svg>'+labels
 if(box.key!==html||!box.children.length){box.innerHTML=html;box.key=html}
}
function draw(){
 if(!cam)return
 scene.children[1].intensity=(id===0?(s.light?.34:.88):1.2)*(state.bright?1.48:1)
 scene.children[2].position.set(s.light?6:-4,s.light?2:7,s.light?1:5)
 scene.children[2].intensity=s.light?3.5:state.bright?2.44:2.1
 if(id===1||id===2){s.t=s.p*15;const d=process(s,id)
  if($('h1').textContent!==d[0]){text('h1',d[0]);text('#desc',d[1]);if(mob())aim(false)}
  $('[data-k=p]').value=s.p
 }
 if(id===4){
  text('#desc',massHint())
  text('#formula',calc(s))
  for(const k of ['weight','grade','purity'])text('#'+k,s[k]+(k==='weight'?' t':'%'))
  const a=$('article')
  if(mob()&&a.offsetHeight&&bounds[1]!==a.offsetTop+a.offsetHeight+7)aim(false)
  condition.forEach((c,i)=>$('[data-a=preset'+i+']').classList.toggle('on',c.join()===[s.weight,s.grade,s.purity].join()))
 }

 const [x,y,z,height,yaw,pitch,dx,dy]=cam
 const d=height/(2*Math.tan(Math.PI*16/180))
 const eye=V(Math.sin(yaw)*d*Math.cos(pitch)+x,d*Math.sin(pitch)+y,Math.cos(yaw)*d*Math.cos(pitch)+z)
 const rx=id===1?reaction(s):null
 model.update({...s,rx,cam:eye,labels:state.labels&&!state.clean})
 E.render({target:[x,y,z],height,yaw,pitch},{x:dx,y:dy})
 pins();lens.draw(s,rx,mob())
}
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(document.hidden)return
 const dt=previous?Math.min(.12,(now-previous)/1000):0;previous=now
 if(!review){
 if(s.play){
   if(id===1||id===2){
    s.p+=dt*s.speed*(s.reverse?-1:1)/(id===1?16:7)
    if(s.reverse?s.p<=0:s.p>=1){if(s.loop)s.p=s.reverse?1:0;else{s.p=s.reverse?0:1;s.play=false;ui();record('演示结束')}}
   }else s.t+=dt*s.speed
  }
 if(s.spin){s.yaw=(s.yaw+dt*.37)%(2*Math.PI);aim(false)}
 }
 if(fly){
  fly.f=Math.min(1,fly.f+dt*1.52);let f=fly.f**2*(3-2*fly.f)
  cam=goal.map((b,i)=>fly.from[i]*(1-f)+b*f);if(fly.f===1)fly=null
 }
 draw()
 if(fly||!review&&(s.play||s.spin))wake();else previous=0
}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=previous=0;if(!document.hidden)wake()})
function resetView(){Object.assign(s,{dx:0,dy:0,zoom:1,yaw:0,pitch:0,spin:false})}
function record(label,frames){log.record(label,frames)}
function act(a,label=a){
 if(a==='track'){
  Object.assign(state.lessons[2],defaults(),{p:trackingPosition(reaction(s)),speed:s.speed})
  state.fromLab=true;state.id=2;label='追踪氧并核对配平';mount()
 }else if(a==='backLab'){state.id=1;state.fromLab=false;mount()}
 else if(a.startsWith('scene')){state.fromLab=false;label='进入'+names[+a.slice(5)];state.id=+a.slice(5);mount()}
 else{
 if(a.startsWith('step')){s.v=+a.slice(4);if(!site(id,s.v))s.swap=false;resetView();if(id===3){s.cut=1;s.tap=0}}
 if(a.startsWith('tap')){s.tap=+a.slice(3);if(s.v!==4)resetView();s.swap=false;s.v=4;s.cut=1}
 if(a.startsWith('heat'))s.heat=a==='heat1'
 if(a.startsWith('oxygen')){s.which=a==='oxygen0'?null:+a.slice(6)-1;label=s.which===null?'追踪全部氧':'追踪氧 '+(s.which+1)}
 if(a.startsWith('mark')){s.p=(id===1?[.1,.61,.83,1]:[0,.51,1])[+a.slice(4)];s.play=false}
 if(a.startsWith('row')){s.row=+a.slice(3);label='查看'+['矿石','氧化铁','生铁'][s.row]+'的换算'}
 if(a.startsWith('preset')){[s.weight,s.grade,s.purity]=condition[+a.slice(6)];s.row=2}
 if(a==='speed')s.speed=s.speed===2?.5:s.speed*2
 if(a==='loop')s.loop=!s.loop
 if(a==='swap'){s.swap=!s.swap;label=s.swap?'放大微观示意':'放大装置'}
 if(a==='reverse'){s.reverse=!s.reverse;label=s.reverse?'切为倒放':'切为正放'}
 if(a==='play'&&!s.play&&(s.reverse?s.p<=0:s.p>=1))s.p=s.reverse?1:0
 if(a==='resetView')resetView()
 if(a==='reset')Object.assign(s,defaults(),{play:id===3,p:id===1?.58:0})
 if(a==='zoomIn'||a==='zoomOut'){
  s.zoom=cl(s.zoom*(a==='zoomIn'?1.25:.8),.72,2.7)
  if(s.zoom<=1)s.dx=s.dy=0
 }
 if(['clean','bright','labels'].includes(a))state[a]=!state[a]
 if(['flow','spin','play','light'].includes(a))s[a]=!s[a]
 ui();aim()
 }
 if(['loop','spin','heat','flow','light','bright','labels','clean'].includes(a))label=((s[a]??state[a])?'开启':'关闭')+({loop:'循环',spin:'旋转',flow:'流向',light:'侧光',bright:'亮场',labels:'标注',clean:'隐藏解说'})[a]
 if(a==='speed')label='调至 '+s.speed+' 倍速'
 record(label)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(b)act(b.dataset.a,b.textContent.trim())
 if(b||!e.target.closest('#view,#toolbox'))$('#toolbox').hidden=true
})
$('#tools').onclick=()=>$('#toolbox').hidden=!$('#toolbox').hidden
document.addEventListener('input',e=>{
 const k=e.target.dataset.k;if(!k)return
 if(!change)change={start:s[k],frames:[copy(state)]}
 if(k==='p'){s.play=false;$('footer button').textContent='▷ 播放'};s[k]=+e.target.value;change.frames.push(copy(state));wake()
})
document.addEventListener('change',e=>{
 if(!change)return
 const k=e.target.dataset.k,unit=k==='weight'?' t':k==='grade'||k==='purity'?'%':''
 const value=n=>k==='cut'?(n<.01?'外壳':n>.99?'全剖面':'部分剖面'):k==='p'?(n<.2?'开始':n<.75?'中段':'末段'):n+unit
 record(rangeTitle[k]+'　'+value(change.start)+' → '+value(s[k]),change.frames);change=null;ui();aim(false)
})
function pick(e){
 const r=cv.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:(e.clientX-r.x)/W*2-1,y:1-(e.clientY-r.y)/H*2},camera)
 for(let a of ray.intersectObjects(model.targets,true)){
  let h,vis=true
  for(let o=a.object;o;o=o.parent){if(!o.visible)vis=false;h=h||o.userData.hit}
  if(vis&&h)return h
 }
}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:s.yaw,b:s.pitch,dx:s.dx,dy:s.dy,pan:s.zoom>1,frames:[copy(state)]}}
cv.onpointermove=e=>{
 if(!drag)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 if(Math.abs(x)+Math.abs(y)<4&&drag.frames.length===1)return
 s.spin=false
 if(drag.pan){s.dx=cl(drag.dx+x/W,-.56,.56);s.dy=cl(drag.dy+y/H,-.55,.55)}
 else{s.yaw=drag.a-x*5/W;s.pitch=cl(drag.b+y*3/H,-.5,.86)}
 aim(false);drag.frames.push(copy(state))
}
cv.onlostpointercapture=e=>{
 if(!drag)return
 let arr=drag.frames;drag=null
 if(arr.length>1){ui();record(s.zoom>1?'平移特写':'转动观察方向',arr)}
 else{
 let h=pick(e)
 if(typeof h?.action==='string')act(h.action,h.title)
 else if(h&&id===2&&h.action>=10)act('oxygen'+(h.action-9),h.title)
 else if(h&&typeof h.action==='number'&&h.action<model.views.length)act(id===3&&h.action===4?(/渣/.test(h.title)?'tap1':'tap2'):'step'+h.action,'观察'+h.title)
 }
 wake()
}
cv.onwheel=e=>{e.preventDefault();act(e.deltaY<0?'zoomIn':'zoomOut','缩放视角')}
window.onresize=resize
mount();resize()
const log=historyUI({read:()=>state,load:(x,smooth)=>{state=x;mount(smooth)},hold:v=>{review=v;previous=0;wake()},describe:()=>names[id]})

window.lesson={log,get state(){return state},get model(){return model},act,draw,get ready(){return !fly&&!!cam},get running(){return !!raf}}
