const icons={
play:'<path d="M7 3L21 12 7 21Z" fill="currentColor"/>',pause:'<path d="M8 5V19M16 5V19" stroke-width="5"/>',
full:'<path d="M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15"/>',
sound:'<path d="M3 9H6L12 4V20L6 15H3Z" fill="currentColor"/><path d="M16 9Q19 12 16 15M19 5Q26 12 19 19"/>',
mute:'<path d="M3 9H6L12 4V20L6 15H3Z" fill="currentColor"/><path d="M16 10L21 15M21 10L16 15"/>',
duo:'<circle cx="8" cy="7" r="3.3"/><path d="M2 20V18Q2 13 8 13T14 18V20ZM15 4Q20 7 15 10M17 13Q22 14 22 20H18"/>',
settings:'<path d="M3 7H8M14 7H21M3 17H11M17 17H21"/><circle cx="11" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9 9C9 4 18 6 14 10L12 12V13M12 17V17.3"/>',
back:'<path d="M8 4L2 10L8 16M2 10H15C24 10 24 21 15 21H10"/>',
star:'<path d="M12 1L15.2 8 23 9 17.3 14.5 18.8 22 12 18.3 5.2 22 6.7 14.5 1 9 8.8 8Z" stroke-width="1.2" fill="currentColor"/>',
time:'<circle cx="12" cy="13.5" r="8.6"/><path d="M12 9V14L15 16M9 1.7H15"/>',
again:'<path d="M3 5V11H9M3 11A9 9 0 1 1 5 18"/>',close:'<path d="M5 5L19 19M19 5L5 19"/>',
note:'<path fill="currentColor" d="M9 16V5L21 2V15H19V7L11 9V16Z"/><ellipse cx="7" cy="17.5" rx="3.7" ry="2.75" fill="currentColor"/><ellipse cx="17" cy="15" rx="3.7" ry="2.75" fill="currentColor"/>',
bolt:'<path d="M14 1L3 14H11L10 23L21 9H13Z" fill="currentColor"/>'
}
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

Object.assign(icons,{
 map:'<path d="M2 6L9 3L16 6L22 3V18L16 21L9 18L2 21ZM9 3V18M16 6V21"/>',
 book:'<path d="M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 21Q7 18 2 20ZM12 6V21"/>',
 bars:'<path d="M4 19V12M12 19V4M20 19V9" stroke-width="4"/>',
 next:'<path d="M5 5L14 12L5 19ZM19 5V19" stroke-width="3"/>',
 eye:'<path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="4"/>',
 tick:'<path d="M3 12L9 18L21 5" stroke-width="4"/>',
 home:'<path d="M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7A5 5 0 0 1 17 7V10"/>',
 print:'<path d="M6 8V2H18V8M6 18H2V8H22V18H18M6 14H18V22H6Z"/>',
})
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),app=$('#app'),over=$('#overlay')
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const opt=(arr,n)=>arr.map((x,i)=>`<option value="${i}" ${i===n?'selected':''}>${E(x)}</option>`).join('')
const b=(a,t,c='',icon='',dis=false)=>`<button type="button" class="btn ${c}" data-a="${a}" ${dis?'disabled':''}>${icon?ico(icon):''}${t}</button>`
const orb=(a,k,t)=>`<button class="btn orb" aria-label="${t}" title="${t}" data-a="${a}">${ico(k)}</button>`
const art=(r,j,c='')=>{
 const y=(music?[0,278,555,833,1122]:[0,305,555,835,1122]),h=y[r+1]-y[r]
 return `<i class="art ${c}"><i class="face" style="width:${Math.min(100,280/h*100)}%;height:${Math.min(100,h/280*100)}%;background-size:500% ${1122/h*100}%;background-position:${25*j}% ${100*y[r]/(1122-h)}%"></i></i>`
}
const suit=(n,c='')=>`<i class="skin ${c}" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></i>`
const hero=(c='',m=0)=>C().wear<0?art(music?0:2,m,c):suit(C().wear,c)
const stars=n=>`<span class="stars">${times(3,i=>`<i class="${i<n?'lit':''}" style="--i:${i}">${ico('star')}</i>`)}</span>`
const choose=(key,arr,n)=>arr.map((a,i)=>b('set:'+key+':'+i,a,'choice '+(i===n?'on':''))).join('')
const row=(name,stuff)=>`<div class="row"><strong>${name}</strong><div>${stuff}</div></div>`
const random=a=>a[Math.floor(Math.random()*a.length)]
const pct=(a,n)=>Math.round(100*a/(n||1))
const mmss=n=>Math.floor(n/60)+':'+('0'+n%60).slice(-2)
const copy=x=>JSON.parse(JSON.stringify(x))
const showToast=t=>{const a=$('#toast');clearTimeout(toastTimer);a.textContent=t;a.classList.add('visible');toastTimer=setTimeout(()=>a.classList.remove('visible'),2100)}
let toastTimer,master
function ding(ok=true){if(ok){tone(660,0,.12,.1);tone(990,.075,.23,.11)}else tone(245,0,.25,.15,'triangle',95)}
function stopSound(){
 if(!music)stopVoice()
 if(ac&&master){master.disconnect();master=ac.createGain();master.gain.value=db.vol/100;master.connect(ac.destination)}
}
