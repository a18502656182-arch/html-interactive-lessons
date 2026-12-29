const paperLayer=id('mark'),ctx=paperLayer.getContext('2d'),ray=new T.Raycaster(),mid=()=>current().marks,steps=[0,.32,.65,1]
function hideTip(){show('tip',false)}
function toast(t){txt('toast',t);show('toast',true);clearTimeout(stamp);stamp=setTimeout(()=>show('toast',false),2050)}
function halt(){run=false;dirty=true}
function seek(f){halt();p=clamp(f);hideTip()}
function toggle(){if(!run&&p>=.999)p=0;run=!run;dirty=true;hideTip()}
function setOption(n){if(v===n){dirty=true;return}let z=p,chosen=choice,cam0=[view,zoom,cx,cy0,cz,camPose],m=scope&&!!extra.micro;let prev=!!extra.micro;enter(k,n,z);if(extra.inherit)extra.restore?.(chosen);if(prev&&extra.micro)scope=m;if(cam0[0]===1)home(1);else [view,zoom,cx,cy0,cz,camPose]=cam0}
function enter(n,a,t){spinning=false;
 if(id('lens'))show('lens',false);
 halt();hideTip();k=n;v=a??0;p=t??current().at
 choice=0;track=0;resetMicro();split=false;lens=false;fraction=.49;labels=true;scope=true;drag=null;id('scope').classList.remove('pop')
 let d=current();txt('kicker',String(k+1).padStart(2,'0')+'　/　'+d.name+'　 ·　'+d.exp);$('h2').textContent=d.q;txt('tipbar',d.help+'　 ·　拖空白旋转')
 ;['options','anchors','extra'].forEach(o=>id(o).replaceChildren())
 d.opts.forEach((s,i)=>btn(id('options'),s,()=>setOption(i)).classList.toggle('on',i===v))
 mid().forEach((s,i)=>btn(id('anchors'),s,()=>seek(steps[i])))
 $$('nav button').forEach((b,i)=>lit(b.id,i===n));$('aside').scrollTop=0
 resetStage();attachMeters();id("tab"+n)?.scrollIntoView({block:"nearest",inline:"nearest"});scope=!!extra.micro;show("micro",scope);txt('closeup',extra.close||'特写');txt('pair',extra.wipe?'热像分界':'前后对照');txt('pick',extra.pick||'换一粒')
}
function info(){
 let d=current(),rows=extra.rows?.(p)||[],c=extra.note?.(p)||d.step[p<.21?0:p<.8?1:2]
 drawAtlas();if(only)rows=[]
 let html=rows.map(([a,b])=>'<div><span>'+a+'</span><b>'+b+'</b></div>').join('')
 if(html!==id('read').innerHTML)id('read').innerHTML=html
 txt('caption',c);txt('play',run?'Ⅱ　暂停':p>=1?'↻　重播':'▶　播放');id('seek').value=round(1000*p);txt('rate',rate+'×')
 $$('[id=anchors] button').forEach((b,i)=>b.classList.toggle('live',p>=steps[i]&&p<(steps[i+1]??1.1)))
 for(let [n,a] of Object.entries({micro:scope&&!only,tag:labels,glass:lens,spin:spinning,blind:only,closeup:view===1,over:view===2,home:view===0,pair:extra.wipe||split}))lit(n,!!a)
 txt('blind',only?'讲解':'观察');show('scope',scope&&!only)
 if(scope&&!only&&!pure)microDraw()
 let local=!extra.micro&&!only&&!pure
 show('detailView',local)
 if(local){
 let a=extra.near?.()||[...aim,.6,az,alt],b=$('#detailView canvas'),c=b.getContext('2d'),c2=cam.clone(),w=640,h=346
 $('#detailView b').textContent='局部观察　/　'+(extra.close||'近景')
 let [x,y,z,f,angle,elevation]=a
 c2.clearViewOffset();c2.aspect=w/h;c2.position.set(x,y,z).add(V(sin(angle)*cos(elevation),sin(elevation),cos(angle)*cos(elevation)).multiplyScalar(max(span,wide*h/w)*f/.49865))
 c2.lookAt(x,y,z);c2.updateProjectionMatrix()
 let ratio=R.getPixelRatio(),tw=min(w,innerWidth*ratio),th=tw*h/w
 R.setViewport(0,0,tw/ratio,th/ratio);R.setScissor(0,0,tw/ratio,th/ratio);R.setScissorTest(true);R.render(scene,c2);c.drawImage(R.domElement,0,R.domElement.height-th,tw,th,0,0,w,h)
 R.setViewport(0,0,innerWidth,innerHeight);R.setScissorTest(false);window.paintScene()
 }
}
function overlay(){
 let c=ctx,W=innerWidth,H=innerHeight,cut=rect.x+fraction*rect.w,compare=split||extra.wipe
 c.clearRect(0,0,W,H);show('divider',!!compare);id('divider').style.left=cut+'px'
 const r=rect,used=[]
 if(compare&&!pure){
 c.fillStyle='#fffbe8';c.fillRect(cut,r.y,2,r.h);if(extra.wipe){let g=c.createLinearGradient(cut+10,0,cut+86,0);['#2d33b9','#06c7f2','#8df090','#ffcd2e','#ed4b17'].forEach((z,i)=>g.addColorStop(i/4,z));c.fillStyle=g;c.fillRect(cut+10,r.y+r.h-36,76,6)}
 let words=extra.wipe?['内部剖面','蓝冷 · 红暖']:['初始','当前']
 c.font='bold 13px Microsoft YaHei';c.textAlign='center'
 for(let i=0;i<2;i++){let x=clamp(cut+(i?49:-49),r.x+40,r.x+r.w-40),y=r.y+r.h-.5*32;c.fillStyle='#133345e8';c.fillRect(x-39,y-14,78,25);c.fillStyle='white';c.fillText(words[i],x,y+3)}
 }
 for(let a of pins){
 let q=a.o.localToWorld(a.loc.clone()).project(cam),x=(1+q.x)*W/2,y=(1-q.y)*H/2,b=a.b
 if(a.value){if(atlasDock()&&view===0&&labels&&!split&&!spinning&&!lens){let s=a.value();if(s!==b.textContent)b.textContent=s}else {b.hidden=true;continue}}
 b.hidden=!labels||only||pure||!a.o.visible||x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h||q.z>1||split&&x<cut
 if(b.hidden)continue
 let hw=b.offsetWidth/2,hh=b.offsetHeight/2,sc=min(W/1440,H/810),X=clamp(x+a.dx*sc,r.x+hw,r.x+r.w-hw),Y=clamp(y+a.dy*sc,r.y+hh+10,r.y+r.h-hh-5)
 if(viewBox($('.brand')).bottom>Y-hh&&X-hw<viewBox($('.brand')).right)Y=viewBox($('.brand')).bottom+hh+3
 for(let i=0;i<6&&used.some(([a,b,w])=>abs(a-X)<w+hw+4&&abs(b-Y)<2*hh+4);i++)Y+=2*hh+4
 if(Y>r.y+r.h-hh){b.hidden=true;continue}
 used.push([X,Y,hw]);b.style.left=X+'px';b.style.top=Y+'px'
 c.strokeStyle='#102c40bc';c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.strokeStyle='#fff9df';c.lineWidth=1;c.stroke();c.beginPath();c.arc(x,y,3.3,0,TAU);c.fillStyle='#075e6b';c.fill();c.stroke()
 }
}
function render(){
 show('scope',scope&&!only);arrangeAtlas();refreshCamera();let W=innerWidth,H=innerHeight,xx=round(rect.x+rect.w*fraction)
 function state(t,other=false){acts.forEach(f=>f(t,other));R.render(scene,cam)}
 function paintScene(){if((split||extra.wipe)&&!pure){
 R.setScissorTest(true);R.setScissor(0,0,max(1,xx),H);state(split?0:p,false)
 R.setScissor(xx,0,max(1,W-xx),H);state(p,!!extra.wipe);R.setScissorTest(false)
 }else state(p,false)
 } window.paintScene=paintScene;if(extra.micro||only||pure)paintScene();else acts.forEach(f=>f(p,false));overlay();info();if(lens&&!id('lens').hidden)showLens(...lensPoint);dirty=false
}
function resize(){let d=min(2,max(devicePixelRatio,1.25));R.setPixelRatio(d);R.setSize(innerWidth,innerHeight,false);paperLayer.width=innerWidth*d;paperLayer.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);dirty=true;hideTip()}
function frame(t){
 let dt=min(.09,(t-lastTime)/1000);lastTime=t
 if(!old&&!document.hidden&&!document.documentElement.hasAttribute('data-still')){
 if(run){p=min(1,p+dt*rate/(extra.duration||6.3));if(p===1)run=false;dirty=true}
 if(spinning){camPose[0]+=dt*.41;dirty=true}
 if(dirty)render()
 }requestAnimationFrame(frame)
}
function hit(x,y){
 if(split&&x<rect.x+rect.w*fraction)return null
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 for(let hit of ray.intersectObjects(hits,true)){let a=hit.object,what=null,valid=true
 while(a){if(!a.visible){valid=false;break}if(!what&&a.userData.hot)what=a.userData.hot;a=a.parent}
 if(valid&&what)return what}
}
function hint(q,x,y){
 hideTip();if(!q||!labels||run||only||pure||lens||spinning)return
 let e=id('tip');e.innerHTML='<b>'+q.name+'</b>　'+q.hint;e.hidden=false
 let w=e.offsetWidth,h=e.offsetHeight,r=rect
 for(let [X,Y] of [[x+19,y-h-12],[x-w-19,y-h-12],[x+16,y+19],[x-w-17,y+19],[x-w*.5,y+25],[x-w*.5,y-h-25]]){
 X=clamp(X,r.x,r.x+r.w-w)
 if(Y<r.y||Y+h>r.y+r.h||X<x+5&&X+w>x-5&&Y<y+5&&Y+h>y-5)continue
 if([$('.brand'),...$$('#hot button:not([hidden]),#divider:not([hidden])')].some(b=>{let z=viewBox(b);return X<z.right&&X+w>z.left&&Y<z.bottom&&Y+h>z.top}))continue
 e.style.left=X+'px';e.style.top=Y+'px';return}
 hideTip()
}
const pts=new Map();let pinch,lensPoint
function showLens(x,y,touch){
 lensPoint=[x,y,touch]
 let l=id('lens'),c=l.getContext('2d'),src=R.domElement,f=src.width/innerWidth
 l.hidden=false
 let w=l.offsetWidth,h=l.offsetHeight,top=y-h/2
 if(touch)top=y-h-18>=0?y-h-18:y+18
 l.style.left=clamp(x-w/2,0,innerWidth-w)+'px'
 l.style.top=clamp(top,0,innerHeight-h)+'px'
 c.clearRect(0,0,440,440)
 c.drawImage(src,(x-52)*f,(y-52)*f,104*f,104*f,0,0,440,440)
}
function zoomBy(n){zoom=clamp(n,.29,1.9);dirty=true;hideTip()}
host.onpointerdown=e=>{
 let x=e.clientX,y=e.clientY;hideTip();pts.set(e.pointerId,[x,y]);host.setPointerCapture(e.pointerId)
 if(pts.size>1){let [a,b]=[...pts.values()];pinch=[zoom,Math.hypot(a[0]-b[0],a[1]-b[1])];drag=null;show('lens',false);return}
 if(lens){drag=null;if(dirty)render();showLens(x,y,e.pointerType==='touch');return}
 let pin=pins.find(a=>a.b===e.target);let part=pin?.value?pin.o.userData.hot:pin?{name:pin.name,fn:()=>pin.b.click(),slide:true}:hit(x,y)
 drag={x,y,p,from:part?.knob?.(),part,div:e.target===id('divider'),pose:camPose.slice(),pan:e.shiftKey||e.button===2,cx,cy0}
}
host.onpointermove=e=>{
 let x=e.clientX,y=e.clientY
 if(pts.has(e.pointerId))pts.set(e.pointerId,[x,y])
 if(pinch&&pts.size===2){let [a,b]=[...pts.values()];zoomBy(pinch[0]*pinch[1]/max(1,Math.hypot(a[0]-b[0],a[1]-b[1])));return}
 if(drag){let d=drag,dx=x-d.x,dy=y-d.y
 if(!d.moved&&Math.hypot(dx,dy)<4)return
 d.moved=true;spinning=false
 if(d.div)fraction=clamp((x-rect.x)/rect.w,.016,.984)
 else if(d.pan){cx=d.cx-dx*zoom*wide/rect.w;cy0=d.cy0+dy*zoom*span/rect.h}
 else if(d.part?.knob){let n=d.part.knob,u=n.input;halt();n.set(d.from+(d.part.vertical?dy:dx-dy)*((+u.max)-(+u.min))/(rect.w*.46))}
 else if(d.part?.slide){let val=abs(dx)>abs(dy)?dx:(extra.down?dy:-dy);seek(d.p+val/(rect.h*.62))}
 else camPose=[d.pose[0]-dx*.008,clamp(d.pose[1]+dy*.006,.012,1.48)]
 dirty=true;return}
 if(lens){showLens(x,y,e.pointerType==='touch');return}
 let a=hit(x,y);host.style.cursor=a?'pointer':'grab';if(!e.target.closest('button')&&e.pointerType!=='touch')hint(a,x,y);else hideTip()
}
host.onpointerup=e=>{pts.delete(e.pointerId);pinch=null;let d=drag;drag=null;if(!d||d.moved||d.div)return;d.part?.fn?.();if(e.pointerType==='touch'&&d.part?.hint)hint(d.part,e.clientX,e.clientY)}
host.onpointercancel=()=>{pts.clear();pinch=drag=null;show('lens',false)};host.onpointerleave=()=>{hideTip();show('lens',false)}
host.onwheel=e=>{e.preventDefault();zoomBy(zoom*Math.exp(e.deltaY*.00095))};host.oncontextmenu=e=>e.preventDefault()
function mode(n){scope=n;dirty=true;if(!n)id('scope').classList.remove('pop')}
function modal(title,html){
 halt();let a=$('article');a.innerHTML='<h2>'+title+'</h2>'+html;$('dialog').showModal();return a
}
function close(){$('dialog').close()}
function clean(a){pure=a;lens=false;show('lens',false);id('app').classList.toggle('pure',a);show('restore',a);hideTip();dirty=true}
function init(){
 prepareAtlas()
 book.forEach((d,i)=>{let b=btn($('nav'),'',()=>enter(i));b.id='tab'+i;let f=stills[i+'-0'];b.innerHTML=(f?'<img alt="" src="data:image/jpeg;base64,'+f+'">':'')+'<i>'+String(i+1).padStart(2,'0')+'</i>'+d.name})
 id('detailView').onclick=()=>home(view===1?0:1);on('play',toggle);on('reset',()=>enter(k,v,0));on('next',()=>seek(p+.025));on('back',()=>seek(p-.025));on('rate',()=>{rate=rate===1?.5:rate===.5?.25:rate===.25?2:1;dirty=true})
 id('seek').oninput=e=>seek(e.target.value*.001)
 for(let [i,n] of ['home','closeup','over'].entries())on(n,()=>home(i))
 on('plus',()=>zoomBy(zoom*.81));on('minus',()=>zoomBy(zoom/.81));on('spin',()=>{spinning=!spinning;hideTip();dirty=true});on('tag',()=>{labels=!labels;hideTip();dirty=true})
 on('glass',()=>{lens=!lens;show('lens',false);dirty=true;hideTip()})
 on('micro',()=>{if(only){id('blind').click();mode(true)}else mode(!scope)})
 on('blind',()=>{only=!only;id('app').classList.toggle('blind',only);hideTip();dirty=true})
 on('pair',()=>{split=!split;fraction=.5;dirty=true})
 on('clean',()=>clean(true));on('restore',()=>clean(false));on('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>toast('请按 F11 切换全屏')))
 on('large',()=>{id('scope').classList.toggle('pop');dirty=true});on('pick',nextMicro)
 on('explain',()=>{let a=modal(current().name,'<b>@edition · '+current().page+'　'+current().exp+'</b><p>'+current().why+'</p><p>'+ (extra.more||'')+'</p><hr><small>动画按教学节奏播放。以标注的模型时间和单位为准。空白处拖动旋转，Shift 拖动平移，滚轮或双指缩放。空格播放，方向键逐步，F 教师工具。</small>');btn(a,'回到关键时刻',()=>{close();seek(.65)})})
 on('quiz',()=>{let [q,yes,no,why]=extra.quiz,a=modal('课堂判断','<p>'+q+'</p>'),info=el('p','',a);for(let s of ((k+v)%2?[yes,no]:[no,yes]))btn(a,s,()=>{info.textContent=(s===yes?'判断正确。':'再想想。')+why});btn(a,'播放验证',()=>{close();seek(0);toggle()})})
 on('save',()=>{notes.unshift({k,v,p,choice,track,text:current().name+' · '+opt()+' · '+round(p*100)+'%',r:id('read').innerText});notes.length=min(notes.length,32);txt('list','对照簿 '+notes.length);toast('已记录本次课堂的条件和读数')})
 on('list',()=>{let a=modal('课堂记录',notes.length?'':'点「＋ 记录」保存条件和读数。');for(let row of notes){el('b',row.text,a);el('p',row.r.replaceAll('\n','　'),a);btn(a,'复现',()=>{close();enter(row.k,row.v,row.p);choice=row.choice;extra.restore?.(choice);track=row.track});el('hr','',a)}})
 on('exit',close)
 document.addEventListener('keydown',e=>{if(kit.isOpen()||old||$('dialog').open)return;if(e.key==='Escape'){if(id('scope').classList.contains('pop')){id('scope').classList.remove('pop');dirty=true;return}clean(false);home();return}if(e.target===id('illustration'))return;if(e.target.tagName==='INPUT')return;if(e.code==='Space'){e.preventDefault();toggle()}if(e.key==='ArrowLeft')seek(p-.025);if(e.key==='ArrowRight')seek(p+.025)})
 addEventListener('resize',resize);kit=createTeaching({clearHint:()=>{hideTip();lens=false;show('lens',false);dirty=true},modelRegion:()=>R.domElement})
 addEventListener('hashchange',()=>{if($('dialog').open)close();enter(requestedScene())})
 resize();enter(requestedScene());render();window.lesson={enter,seek,get state(){return {micro:microStatus(),k,v,p,run,choice,track,zoom,scope,only,split,fraction,camPose,steps:R.info.render,mem:R.info.memory}}};requestAnimationFrame(frame)
}
init()
