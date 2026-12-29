// Receives viewport coordinates. The model viewport, not the entire document,
// is the usable area. Mark live readout/critical detail with data-hint-avoid.
export function createLocalHint(bench,box){
  let current,point,frame=0,lastAnchor,rect
  const controls='header,#nav,#board,#rail,#angleRail,#views,#controls,#kit,#tools,[data-hint-avoid]'
  const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden'
  const hide=()=>{current=lastAnchor=rect=null;box.hidden=true;cancelAnimationFrame(frame);frame=0}
  const clip=(v,a,b)=>Math.max(a,Math.min(v,b))
  const overlaps=(a,b,p=5)=>a.left<b.right+p&&a.right>b.left-p&&a.top<b.bottom+p&&a.bottom>b.top-p
  const guard=(x,y,r)=>({left:x-r,right:x+r,top:y-r,bottom:y+r})
  function layout(){
    frame=0
    if(!point||!current||!visible(bench))return hide()
    const b=bench.getBoundingClientRect(),{x,y,pin}=point
    const L=Math.max(0,b.left)+7,T=Math.max(0,b.top)+7,R=Math.min(innerWidth,b.right)-7,B=Math.min(innerHeight,b.bottom)-7
    const avoid=[...document.querySelectorAll(controls)].filter(visible).map(e=>e.getBoundingClientRect())
    if(visible(pin))avoid.push((pin.querySelector('b')||pin).getBoundingClientRect(),pin.getBoundingClientRect())
    avoid.push(guard(x,y,point.touch?25:14))
    const tags=[...bench.querySelectorAll('.pin b')].filter(visible).map(e=>e.getBoundingClientRect())
    if(R-L<80||B-T<36)return hide()
    box.hidden=false
    box.style.visibility='hidden'
    const body=box.lastElementChild
    body.hidden=false
    for(const width of [Math.min(R-L,294),Math.min(R-L,195),0]){
      body.hidden=width===0
      box.style.maxWidth=(width||R-L)+'px'
      const {width:w,height:h}=box.getBoundingClientRect()
      if(w>R-L||h>B-T)continue
      const xs=[x+28,x-w-28,x-w/2,L,R-w],ys=[y-h/2,y+28,y-h-28,T,B-h]
      for(const e of avoid){xs.push(e.right+6,e.left-w-6);ys.push(e.bottom+6,e.top-h-6)}
      let best=null
      for(const a of xs)for(const c of ys){
        const left=clip(a,L,R-w),top=clip(c,T,B-h),right=left+w,bottom=top+h
        const r={left,top,right,bottom}
        if(avoid.some(e=>overlaps(r,e)))continue
        const cost=Math.hypot(left+w/2-x,top+h/2-y)+tags.filter(e=>overlaps(r,e,2)).length*75+
          (top<=y&&bottom>=y?0:56)
        if(!best||cost<best.cost)best={cost,...r}
      }
      if(!best)continue
      rect=best;lastAnchor=point
      // Compensate for transformed ancestors which change fixed positioning.
      box.style.left='0px';box.style.top='0px'
      const origin=box.getBoundingClientRect()
      box.style.left=(best.left-origin.left)+'px';box.style.top=(best.top-origin.top)+'px'
      box.style.visibility='visible'
      return
    }
    hide()
  }
  function track(e){
    point={x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',pin:e.target.closest?.('.pin')}
    if(!frame&&current&&lastAnchor&&(Math.hypot(point.x-lastAnchor.x,point.y-lastAnchor.y)>54||
        overlaps(rect,guard(point.x,point.y,12))))frame=requestAnimationFrame(layout)
  }
  for(const ev of ['pointerover','pointermove','pointerdown','pointerup'])bench.addEventListener(ev,track,true)
  bench.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')hide()})
  bench.addEventListener('pointercancel',hide)
  bench.addEventListener('focusin',e=>{
    const pin=e.target.closest?.('.pin')
    if(!pin)return
    const b=(pin.querySelector('b')||pin).getBoundingClientRect()
    point={pin,x:b.left+b.width/2,y:b.top+b.height/2}
  },true)
  bench.addEventListener('focusout',hide)
  window.addEventListener('pointerdown',hide,true)
  window.addEventListener('blur',hide)
  for(const ev of ['resize','scroll','wheel'])window.addEventListener(ev,hide,true)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
  box.setAttribute('role','tooltip')
  return function show(info){
    if(!info||!point)return hide()
    if(current===info&&!box.hidden)return
    current=info
    const title=document.createElement('b'),body=document.createElement('span')
    title.textContent=info.key;body.textContent=info.body||''
    box.replaceChildren(title,body)
    layout()
  }
}


