// Delayed visuals belong to one match. Returning home mid-effect must not touch a new round.
function later(fn,ms){const current=G;setTimeout(()=>{if(current&&G===current)fn()},ms)}
function shake(){
 $('#scene').animate([{transform:'translate(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:160})
}
function impact(x,y,label){
 shake()
 let pop=document.createElement('div');pop.className='plus';pop.textContent=label
 const unit=parseFloat(getComputedStyle(document.documentElement).fontSize)
 pop.style.left=Math.max(65*unit,Math.min(innerWidth-65*unit,x))+'px'
 pop.style.top=Math.max(110*unit,y-50*unit)+'px';document.body.append(pop);setTimeout(()=>pop.remove(),820)
}
function celebrate(){
 $('#rTop').insertAdjacentHTML('afterbegin','/*CHEST*/')
 const scores=[...document.querySelectorAll('.rs b')].map(b=>[b,b.innerHTML]).filter(([,s])=>/^×?\d+%?$/.test(s))
 let then=performance.now()
 function roll(t){
  const pct=Math.min(1,(t-then)/650)
  scores.forEach(([b,s])=>b.textContent=pct>=1?s:s.replace(/\d+/,x=>Math.floor(+x*(1-(1-pct)**3))))
  if(pct<1&&!$('#result').hidden)requestAnimationFrame(roll)
 }
 requestAnimationFrame(roll)
}
function fitWord(w){
 $('#target').style.setProperty('--len',Math.max(3,w.length))
}

function starburst(x,y){
 const a=document.createElement('div');a.className='burstRing';a.style.left=x+'px';a.style.top=y+'px'
 a.innerHTML='<svg viewBox="-130 -130 260 260">'+Array.from({length:16},(_,i)=>'<path transform="rotate('+i*22.5+')" d="M-7 -27L0 -'+(i%2?78:124)+'L7 -27" fill="'+(i%2?'#F79021':'#FDC025')+'" stroke="#FFFABB" stroke-width="3"/>').join('')+'</svg>'
 document.body.append(a);setTimeout(()=>a.remove(),590)
}

// Sample the existing game clock. Avoid switching quality during a short isolated hit.
let windowStart=0, framesSeen=0
function pace(t){
 if(document.body.classList.contains('lite'))return
 if(!windowStart||document.hidden||t-windowStart>2700){framesSeen=0;windowStart=t;return}
 framesSeen++
 if(t-windowStart<2200)return
 if(framesSeen*1000 < 46*(t-windowStart)){
   document.body.classList.add('lite')
   sizeFx()
 }
 framesSeen=0;windowStart=t
}
