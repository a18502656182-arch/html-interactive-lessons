const q=s=>document.querySelector(s), dlg=q('dialog'), frames=[...document.querySelectorAll('.shot')];let index=0
function show(n){
 index=(n+frames.length)%frames.length
 const current=frames[index];q('#full').replaceChildren(current.querySelector('.frame').cloneNode(true))
 q('#label').textContent=(index+1)+' / 6　'+current.dataset.name
 if(!dlg.open)dlg.showModal()
}
frames.forEach((btn,i)=>btn.onclick=()=>show(i))
q('#prev').onclick=()=>show(index-1)
q('#next').onclick=()=>show(index+1)
q('#close').onclick=()=>dlg.close()
dlg.onkeydown=e=>{if(e.key==='ArrowRight')show(index+1);if(e.key==='ArrowLeft')show(index-1)}
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('#full'))dlg.close()}
