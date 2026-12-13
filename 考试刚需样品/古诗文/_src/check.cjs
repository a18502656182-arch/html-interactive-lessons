const A=require('node:assert/strict'),poems=require('./poems.json'),words=require('./words.json'),books=require('./books.json'),{bank,paths,keys}=require('./engine.js')(poems,words)
A.equal(new Set(poems.items.map(x=>x.id)).size,poems.items.length)
A.equal(new Set(words.items.map(x=>x.id)).size,words.items.length)
A.equal(Object.keys(bank).length,poems.items.length*4+words.items.length)
for(const [id,q] of Object.entries(bank)){
 const {m,p,options,answer}=q
 A.equal(options.length,4,id);A.equal(new Set(options).size,4,id)
 A(books.volumes[p.source.book]&&p.source.pdfPage>0)
 if(m!=='order')A.equal(options.filter(v=>v===answer).length,1)
 if(m==='sense'){
  A.equal(p.quote.split(p.key).length,2,id);A(p.why&&p.translation&&p.work);continue
 }
 const ls=p.lines.map(l=>l.slice(0,-1))
 A.equal(ls.length,4);A(ls.every(s=>/^[一-鿿]{5}$|^[一-鿿]{7}$/u.test(s)&&s.length===ls[0].length))
 if(m==='fill'){
  A.equal(p.lines.join('').split(answer).length,2,id)
  const shown=p.lines.slice(q.start,q.start+2).join(''),cut=shown.replace(answer,'□')
  A(cut.includes('□')&&cut.replace('□',answer)===shown)
  A(options.every(v=>v.length===1))
 }
 if(m==='order'){
  A.deepEqual(answer,ls);A.deepEqual([...options].sort(),[...ls].sort())
  A.equal(answer.map((s,i)=>s+p.lines[i].slice(-1)).join(''),p.lines.join(''))
 }
 if(m==='pair'){A.equal(ls[q.to],answer);A.equal(q.from^1,q.to)}
 if(m==='flower'){A.deepEqual(options.filter(s=>s.includes(q.key)),[answer])}
}
console.log(poems.items.length+' poems x4, '+words.items.length+' sentences, '+keys.length+' particles, '+Object.keys(paths).length+' levels. OK')
