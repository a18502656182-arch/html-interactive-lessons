import {icons,markup,toolHints} from './faculty.bits.js'
export function createTeaching({clearHint=()=>{},modelRegion}={}){
 const {abs,min,max,atan2,PI}=Math,clamp=(v,l,h)=>min(h,max(l,v)),TAU=2*PI
 const $=s=>document.querySelector(s),app=$('#app'),open=$('#focusBtn')
 document.body.insertAdjacentHTML('beforeend',markup)
 const layer=$('#blackout'),pad=$('#inkpad'),brushes=[...$('#brushes').children],deck=$('#magDeck')
 const colors=['#ef4b28','#ffc332','#1286de','#ffffff']
 let tool=0,marks=[],pendingMark=null,pointer=null,centerPt=[0,0],focusRadius=145,tint=0,toolFrame=0,locked=false,heldState=false,penWidth=4,magZoom=2,dim=.7
 const txt=(c,t,x,y,size,color)=>{c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='600 '+size+'px "Microsoft YaHei UI",sans-serif';c.fillText(t,x,y)}
 const kit=$('#kit'),stage=$('#stage'),iron=false
 const brand=$('.brand'),head=app.querySelector('header')
 const atName=(b,n,t)=>{b.innerHTML=icons[n]+(t?'<span>'+t+'</span>':'')}
 const label=(s,t)=>{
   let n=s==='#flipKit'?(t==='移到底部'?'PanelBottom':'PanelTop'):s==='#hold'?(t==='冻结'?'Snowflake':'Play'):'Lightbulb'
   atName($(s),n,t);if(s!=='#focusTip')$(s).title=t
 }
 const palette=getComputedStyle(app)
 layer.style.setProperty('--tone',palette.getPropertyValue('--ink').trim()||'#125e89')
 layer.style.setProperty('--pale',palette.getPropertyValue('--soft').trim()||'#e5f1fa')
 layer.classList.toggle('iron-kit',iron)
 let ink,headerH,tipTimer
 function arrange(){
   if(layer.hidden)return
   const low=layer.classList.contains('low')
   headerH=head.getBoundingClientRect().height
   layer.style.setProperty('--head',headerH+'px')
   const width=kit.getBoundingClientRect().width, wide=width+brand.getBoundingClientRect().right+innerWidth*.0235+14>innerWidth||kit.offsetHeight>headerH+1
   layer.classList.toggle('wide-kit',wide)
   app.classList.toggle('tools-open',!low)
   app.classList.toggle('tools-wide',wide&&!low)
 }
 function skin(){
   const dark=iron||stage.matches('.dark,.studio,.space,.factory')
   layer.classList.toggle('night-kit',dark)
   const styles=getComputedStyle(layer)
   ink={};for(const key of ['ring','rim','shade','mark','picked','lit'])ink[key]=styles.getPropertyValue('--'+key).trim()
   arrange()
 }
 const watch=new MutationObserver(()=>{if(!layer.hidden){skin();paintKit()}})
 watch.observe(stage,{attributeFilter:['class']})
 const align=new ResizeObserver(arrange);align.observe(kit);align.observe(head)
 brushes.forEach((b,i)=>atName(b,['ScanEye','ZoomIn','SquareDashed','Pencil','ArrowUpRight','MousePointer2'][i],b.textContent))
 for(let [id,n] of Object.entries({hold:'Snowflake',undo:'Undo2',erase:'Eraser',flipKit:'PanelBottom',less:'Minus',more:'Plus',closeKit:'X'})){
   let b=$('#'+id), name=b.getAttribute('aria-label')||b.innerText||b.textContent
   b.title=name;atName(b,n,['less','more','closeKit'].includes(id)?'':b.textContent)
 }
 function fitCanvas(can){
   const w=can.clientWidth,h=can.clientHeight,d=min(2,devicePixelRatio*1.5),width=Math.round(w*d),height=Math.round(h*d)
   if(can.width!==width||can.height!==height){can.width=width;can.height=height}
   const c=can.getContext('2d');c.setTransform(d,0,0,d,0,0);return [c,w,h]
 }
 function focusCenter(){
   let host=modelRegion?.()||$('#bench')||$('#scene')||$('#stage'),b=host.getBoundingClientRect()
   if(b.width<3||b.height<3||b.top>=innerHeight||b.bottom<0)b=$('#stage').getBoundingClientRect()
   centerPt=[(max(0,b.left)+min(innerWidth,b.right))*.5,(max(b.top,0)+min(b.bottom,innerHeight))*.5]
 }
 function openKit(){
   if(!layer.hidden||$('dialog[open]'))return
   clearHint();open.setAttribute('aria-expanded','true');layer.hidden=false;layer.classList.remove('low');label('#flipKit','移到底部')
   skin();focusCenter();focusRadius=min(innerWidth*.26,innerHeight*.19);marks=[];setTool(0)
 }
 function quitKit(){
   if(heldState)freezeLesson()
   app.classList.remove('tools-open','tools-wide');app.inert=false;layer.hidden=true;clearTimeout(tipTimer);cancelAnimationFrame(toolFrame);pointer=null;marks=[];pendingMark=null
   stopLens();open.setAttribute('aria-expanded','false');open.focus({preventScroll:true})
 }
 function freezeLesson(){
   heldState=!heldState
   document.documentElement.toggleAttribute('data-still',heldState)
   if(heldState&&tool===5)setTool(0)
   brushes[5].disabled=heldState;label('#hold',heldState?'解冻':'冻结')
   $('#hold').classList.toggle('on',heldState);$('#hold').setAttribute('aria-pressed',String(heldState));paintKit()
 }
 function setTool(i){
   tool=i;locked=false;pointer=null;pendingMark=null
   layer.classList.toggle('operate',i===5);app.inert=i!==5
   pad.style.pointerEvents=i===5?'none':'auto'
   pad.style.cursor=i===5?'default':i<2?'none':'crosshair'
   brushes.forEach((b,n)=>{b.classList.toggle('on',i===n);b.setAttribute('aria-pressed',String(i===n))})
   label('#focusTip',toolHints[i]);$('#focusTip').hidden=i===5;clearTimeout(tipTimer);layer.classList.remove('hint-done');tipTimer=setTimeout(()=>layer.classList.add('hint-done'),4000)
   $('#pigment').style.background=colors[tint];$('#pigment').hidden=i!==3&&i!==4
   $('#less').hidden=$('#more').hidden=i===2||i===5
   arrange();if(i===1){focusCenter();startLens()}else stopLens()
   paintKit()
 }
 function changeSize(d){
   if(tool===0)focusRadius=clamp(focusRadius+d*17,48,min(innerWidth,innerHeight)*.64)
   if(tool===1)magZoom=clamp(magZoom+d*.25,1.25,4)
   if(tool===3||tool===4)penWidth=clamp(penWidth+d,2,13)
   paintKit()
 }
 // A clipped copy of the lesson keeps glass, the generated backdrop, labels and the small particle window aligned.
 const shadow=deck.attachShadow({mode:'closed'}),css=document.createElement('style')
 css.textContent=$('head style').textContent+'\n#app{position:absolute!important;top:0;left:0;width:100vw!important;transform-origin:0 0;pointer-events:none}*{transition:none!important;animation-play-state:paused!important}'
 shadow.appendChild(css)
 let mirror,canvases=[],observer
 function startLens(){
   stopLens()
   mirror=app.cloneNode(true);mirror.inert=true;shadow.append(mirror);deck.hidden=false
   const map=new WeakMap()
   const pair=(a,b)=>{map.set(a,b);if(a.nodeType===1&&a.tagName==='CANVAS')canvases.push([a,b,b.getContext('2d')]);for(let j=0;j<a.childNodes.length;j++)pair(a.childNodes[j],b.childNodes[j])}
   pair(app,mirror)
   observer=new MutationObserver(changes=>{
     for(let e of changes){
       let a=e.target,b=map.get(a)
       if(!b||a===app||!a.isConnected)continue
       if(e.type==='attributes'){
         let n=e.attributeName;if(n==='data-html')continue
         if(a.hasAttribute(n))b.setAttribute(n,a.getAttribute(n));else b.removeAttribute(n)
       }else if(e.type==='characterData')b.data=a.data
       else if(e.type==='childList'){
         for(let n of e.removedNodes)map.get(n)?.remove()
         for(let n of e.addedNodes){let copy=n.cloneNode(true),next=map.get(e.nextSibling);b.insertBefore(copy,next?.parentNode===b?next:null);pair(n,copy)}
       }
     }
   })
   observer.observe(app,{attributes:true,childList:true,characterData:true,subtree:true})
   for(let a of [$('#stage'),$('#board'),$('#side')])if(a&&map.has(a))map.get(a).scrollTop=a.scrollTop
 }
 function stopLens(){
   deck.hidden=true;observer?.disconnect();observer=null;mirror?.remove();mirror=null;canvases=[]
 }
 function paintLens(x,y,r){
   const z=magZoom
   deck.style.cssText='width:'+2*r+'px;height:'+2*r+'px;left:'+(x-r)+'px;top:'+(y-r)+'px'
   mirror.style.transform='translate('+(r-x*z)+'px,'+(r-y*z)+'px) scale('+z+')'
   for(let [src,dst,ctx] of canvases){
     const b=src.getBoundingClientRect()
     if(!b.width||!b.height||!src.width||!src.height)continue
     let sx=src.width/b.width,sy=src.height/b.height,r0=r/z+3,
        l=max(0,Math.floor((x-b.left-r0)*sx)),t=max(0,Math.floor((y-b.top-r0)*sy)),
        w=min(src.width-l,Math.ceil(2*r0*sx+1)),h=min(src.height-t,Math.ceil(2*r0*sy+1))
     if(w<=0||h<=0||x+r0<b.left||y+r0<b.top)continue
     ctx.clearRect(l,t,w,h);ctx.drawImage(src,l,t,w,h,l,t,w,h)
   }
   for(let a of app.querySelectorAll('input[type=range]')){let el=shadow.getElementById(a.id);if(el&&el.value!==a.value)el.value=a.value}
 }
 function paintKit(){
   cancelAnimationFrame(toolFrame)
   if(layer.hidden)return
   let [c,w,h]=fitCanvas(pad),[x,y]=centerPt,r=focusRadius
   c.clearRect(0,0,w,h)
   if(tool===0||tool===1){
     if(tool===0){
       let fade=c.createRadialGradient(x,y,r*.94,x,y,r+11)
       fade.addColorStop(0,'#06142000');fade.addColorStop(1,'rgba(5,18,30,'+dim+')');c.fillStyle=fade;let edge=layer.classList.contains('low')?0:headerH;c.fillRect(0,edge,w,h-edge)
     }else{
       r=min(focusRadius,innerWidth*.34)
       paintLens(x,y,r)
       if(!heldState)toolFrame=requestAnimationFrame(paintKit)
     }
     c.beginPath();c.arc(x,y,r,0,TAU);c.save();c.lineWidth=6;c.shadowColor='#03182c60';c.shadowBlur=10;c.strokeStyle=ink.rim;c.stroke();c.shadowBlur=0;c.lineWidth=2.8;c.strokeStyle=ink.ring;c.stroke();c.restore()
     let tag=tool===1?Number(magZoom.toFixed(2))+'×':locked?'已固定':''
     if(tag){let tx=clamp(x,35,w-35),ty=y+r+16<h?y+r-1:max(18,y-r+4);c.fillStyle=ink.picked;c.beginPath();c.roundRect(tx-34,ty-15,68,30,9);c.fill();txt(c,tag,tx,ty,14,ink.lit)}
   }
   for(let m of pendingMark?[...marks,pendingMark]:marks){
let p=m.pts[0],q=m.pts[m.pts.length-1]
c.save();c.strokeStyle=m.color;c.lineWidth=m.width;c.lineCap='round';c.lineJoin='round'
if(m.i===2){
let a=min(p[0],q[0]),b=min(p[1],q[1]),W=abs(p[0]-q[0]),H=abs(p[1]-q[1])
c.beginPath();c.roundRect(a,b,W,H,9);c.shadowColor='#07162544';c.shadowBlur=9;c.shadowOffsetY=3;c.fillStyle=ink.shade;c.fill();c.shadowColor='transparent';c.clip()
c.lineWidth=1.4;c.strokeStyle=ink.mark;c.setLineDash([5,5]);c.strokeRect(a+5,b+5,W-10,H-10)
if(W>38&&H>21)txt(c,W>125?'点击揭晓  '+(marks.filter(o=>o.i===2).indexOf(m)+1||''):'？',a+W/2,b+H/2,min(18,H*.42),ink.mark)
}else{
c.shadowColor='#26130577';c.shadowBlur=3;c.beginPath();m.pts.forEach(([a,b])=>c.lineTo(a,b));c.stroke()
if(m.i===4){c.translate(...q);c.rotate(atan2(q[1]-p[1],q[0]-p[0]));let l=12+m.width*2;c.beginPath();c.moveTo(2,0);c.lineTo(-l,-l*.49);c.lineTo(-l*.72,0);c.lineTo(-l,l*.49);c.fillStyle=m.color;c.fill()}}
c.restore()
}

   $('#erase').disabled=$('#undo').disabled=!marks.length
 }
 brushes.forEach((b,i)=>b.onclick=()=>setTool(i))
 open.onclick=()=>layer.hidden?openKit():quitKit();$('#closeKit').onclick=quitKit
 $('#less').onclick=()=>changeSize(-1);$('#more').onclick=()=>changeSize(1)
 $('#pigment').onclick=()=>{tint=(tint+1)%colors.length;$('#pigment').style.background=colors[tint]}
 $('#hold').onclick=freezeLesson
 $('#undo').onclick=()=>{marks.pop();paintKit()};$('#erase').onclick=()=>{marks=[];paintKit()}
 $('#flipKit').onclick=()=>{label('#flipKit',layer.classList.toggle('low')?'移到顶部':'移到底部');arrange();paintKit()}
 pad.onwheel=e=>{e.preventDefault();changeSize(e.deltaY<0?1:-1)}
 function maskAt(x,y){return marks.slice().reverse().find(m=>m.i===2&&(x-m.pts[0][0])*(x-m.pts[1][0])<=0&&(y-m.pts[0][1])*(y-m.pts[1][1])<=0)}
pad.onpointerdown=e=>{
let x=e.clientX,y=e.clientY
pad.setPointerCapture(e.pointerId)
let box=tool===2&&maskAt(x,y)
pointer={x,y,box,copy:box?box.pts.map(a=>[...a]):[],moved:false}
if(tool<2)centerPt=[x,y]
else if(!box)pendingMark={i:tool,width:penWidth,color:colors[tint],pts:[[x,y],[x,y]]}
paintKit()
}
pad.onpointermove=e=>{
let x=e.clientX,y=e.clientY
if(tool<2&&(!locked||pointer))centerPt=[x,y]
if(tool===2)pad.style.cursor=maskAt(x,y)?'pointer':'crosshair'
if(pointer){
let dx=x-pointer.x,dy=y-pointer.y
if(Math.hypot(dx,dy)>5)pointer.moved=true
if(pointer.box)pointer.box.pts=pointer.copy.map(([a,b])=>[a+dx,b+dy])
else if(pendingMark){
if(tool===3)pendingMark.pts.push([x,y])
else pendingMark.pts[1]=[x,y]
}}
paintKit()
}
pad.onpointerup=e=>{
if(!pointer)return
if(tool<2)locked=pointer.moved?true:!locked
else if(pointer.box){if(!pointer.moved)marks.splice(marks.indexOf(pointer.box),1)}
else if(pendingMark&&pointer.moved&&(tool!==2||abs(e.clientX-pointer.x)>15&&abs(e.clientY-pointer.y)>15))marks.push(pendingMark)
pointer=null;pendingMark=null;paintKit()
}
pad.onpointercancel=()=>{pendingMark=null;pointer=null;paintKit()}

 function keys(e){
   if(document.querySelector('dialog[open]')||e.isComposing)return
   const key=e.code==='KeyF'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey
   if(layer.hidden&&(!key||/INPUT|TEXTAREA/.test(e.target.tagName)))return
   if(key||e.key==='Escape'){
     if(!e.repeat)layer.hidden?openKit():quitKit()
   }else if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ')$('#undo').click()
   else if(e.key==='Tab'||e.target.closest?.('#kit')&&['Enter',' '].includes(e.key))return
   else if(tool===5)return
   else if(!['ArrowRight','ArrowLeft',' ','1','2','3','4','5','6','Enter'].includes(e.key))return
   e.preventDefault();e.stopImmediatePropagation()
 }
 document.addEventListener('keydown',keys,true)
 let size=[innerWidth,innerHeight]
 window.addEventListener('resize',()=>{
   let sx=innerWidth/size[0],sy=innerHeight/size[1];size=[innerWidth,innerHeight]
   if(layer.hidden)return
   centerPt=[centerPt[0]*sx,centerPt[1]*sy]
   for(let m of marks)m.pts=m.pts.map(([x,y])=>[x*sx,y*sy])
   focusRadius=clamp(focusRadius*min(sx,sy),48,min(innerWidth,innerHeight)*.64)
   arrange();if(tool===1)startLens();paintKit()
 })
 return {isOpen:()=>!layer.hidden&&tool!==5,open:openKit,close:quitKit}
}
