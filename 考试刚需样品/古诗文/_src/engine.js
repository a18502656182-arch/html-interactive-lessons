// Pure question construction, shared by browser and build tests. All randomness is in display order.
function createBank(poems,words){
 const modes=['fill','order','pair','flower'], bank={},paths={}
 const line=s=>s.slice(0,-1), rows=poems.items.flatMap(p=>p.lines.map(line))
 const register=(m,p,k,title,q)=>{
  const id=m+'-'+p.id,level=m+'-'+k
  paths[level]??={id:level,mode:m,k,title,ids:[]}
  paths[level].ids.push(id)
  bank[id]={...q,id,m,p,level}
 }
 poems.items.forEach((p,i)=>{
  const k=Math.floor(i/poems.size), add=(m,q)=>register(m,p,k,poems.chapters[k],q)
  const ls=p.lines.map(line),at=ls.findIndex(l=>l.includes(p.blank)),start=at-at%2
  add('fill',{start,at,answer:p.blank,options:[p.blank,...p.foils]})
  add('order',{options:ls,answer:ls})
  function distract(target,test){
   const a=[target]
   for(let n=0;n<rows.length&&a.length<4;n++){
    const s=rows[(i*11+7+n)%rows.length]
    if(!ls.includes(s)&&s.length===target.length&&!a.includes(s)&&test(s))a.push(s)
   }
   return a
  }
  const j=(i%4),dest=j%2?j-1:j+1
  add('pair',{from:j,to:dest,answer:ls[dest],options:distract(ls[dest],()=>true)})
  // Prefer a concrete image recurring in this anthology.
  const key=p.flower||p.blank, good=ls.find(s=>s.includes(key))
  add('flower',{key,answer:good,options:distract(good,s=>!s.includes(key))})
 })
 const keys=[...new Set(words.items.map(p=>p.key))]
 words.items.forEach(p=>register('sense',p,keys.indexOf(p.key),p.key,{answer:p.answer,options:[p.answer,...p.foils]}))
 return {bank,paths,modes,keys}
}
if(typeof module!=='undefined')module.exports=createBank
