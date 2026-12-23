const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,''), json=JSON.stringify
for(const heart of [true,false]){
 const doc=read(fs.readdirSync('.').find(x=>x.startsWith(heart?'01-':'02-'))).replaceAll('**','')
 const quiz=doc.split('## 自测题')[1].split('\n##')[0].trim().split(/\n\n+/).map(block=>{
  let [q,...op]=block.split('\n').map(l=>l.replace(/^(\d+\. |   - [A-D]\. |   - 解析：)/,''))
  const exp=op.pop(),answer=op.findIndex(s=>s.includes('✓'))
  if(answer<0||op.length!==4)throw Error(block)
  return {q:q.split('（配图')[0],op:op.map(s=>s.replace('✓','').trim()),answer,exp}
 })
 const data={quiz}
 if(heart){
  data.phase=doc.split('\n').filter(x=>/^\| \d /.test(x)).slice(-7).map(x=>x.split('|').slice(1,-1).map(y=>y.trim().replace(/^\d /,'')))
  data.notes=doc.split('每期讲解')[1].split('##')[0].split('\n').filter(x=>/^\d/.test(x)).map(s=>s.split('：').slice(1).join('：'))
  data.cases=doc.split('## 第 5 页')[1].split('\n').filter(x=>x.startsWith('- ')).map(x=>x.split('：').slice(1).join('：'))
  data.anat=require('./资料/心动周期/解剖定位.json');data.mesh=require('./mesh.json'); data.bin=fs.readFileSync('mesh.bin').toString('base64')
 }else{
  data.db=require('./资料/三视图反推/零件数据.json')
  data.steps=doc.split('## 四个零件')[1].split('## 面的投影')[0].split('### ').slice(1).map(b=>b.trim().split(/\n\d+\. /).slice(1).map(s=>{
   const [title,...lines]=s.split('\n').filter(Boolean),op=lines.filter(l=>/ - [ABC]\./.test(l))
   return {name:title.split('（')[0],view:title.split('看').pop().replace('）',''),q:lines.find(l=>l.includes('问：'))?.split('问：')[1],exp:lines.at(-1).split('讲解：')[1].replace('黄线','红线'),answer:op.findIndex(l=>l.includes('✓')),op:op.map(l=>l.split('. ')[1].replace('✓','').trim())}
  }))
 }
 let file=heart?'心动周期-对照版-codex':'三视图反推-实物版-codex'
 let src=['/*'+read('THREE-LICENSE.txt')+'*/',read('three.js'),';(()=>{','const isH='+heart+', D='+json(data)+';', read(heart?'资料/心动周期/循环模型.js':'资料/三视图反推/积木投影.js'), read('base.js'),read(heart?'heart.js':'views.js'),read('events.js'), '})();'].join('\n')
 const out='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>'+file.split('-')[0]+' · 互动图谱</title><style>'+read('style.css')+'</style><body class="'+(heart?'heart':'draft')+'"><script>'+src.replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
 fs.writeFileSync('../'+file+'.html',out)
 console.log(file,Buffer.byteLength(out),data.quiz.length,data.steps?.map(l=>l.map(t=>t.answer)),data.phase?.length)
}
