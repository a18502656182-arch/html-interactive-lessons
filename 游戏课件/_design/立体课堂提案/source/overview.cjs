// Compose from live board DOM, keeping type and note vectors sharp until capture.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const root=path.resolve(__dirname,'..')
const boards=fs.readdirSync(root).filter(f=>f.endsWith('.html')).sort()
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:2376,height:2490}})
 const urls=boards.map(f=>pathToFileURL(path.join(root,f)).href)
 await p.goto(urls[0])
 const source=boards.map(f=>fs.readFileSync(path.join(root,f),'utf8'))
 await p.evaluate(async arr=>{
 const rows=arr.map((html,i)=>{
 const doc=new DOMParser().parseFromString(html,'text/html')
 const scenes=doc.querySelectorAll('.shot .frame')
 const scope=doc.body.className
 const style=doc.querySelector('style').textContent.replace(':root{','.'+scope+'{').replaceAll('.art>i{background-image:', '.'+scope+' .art>i{background-image:').replaceAll('.music .scene{background-image:', '.'+scope+' .music .scene{background-image:').replaceAll('.words .scene{background-image:', '.'+scope+' .words .scene{background-image:')
 const type=doc.querySelector('.intro h3').textContent.split(' · ')
 return '<style>'+style+'</style><div class="compare '+scope+'"><aside><span>0'+(i+1)+'</span><h2>'+doc.querySelector('h1').textContent+'</h2><div class="kind">'+type.join('<br>')+'</div><div class="swatches">'+[...doc.querySelectorAll('.palette i')].map(n=>n.outerHTML).join('')+'</div></aside>'+scenes[4].outerHTML+scenes[3].outerHTML+'</div>'
 })
 document.body.className=''
 const defs=document.querySelector('.defs').outerHTML
 document.body.innerHTML=defs+'<div class="compare-title"><b>立体课堂</b><p>云端音乐厅<small>节奏演奏　/　命中 G</small></p><p>地鼠拼装队<small>补元音　/　cat</small></p></div>'+rows.join('')+'<div class="tail">四组风格提案　·　第一阶段<span>01 — 04</span></div>'
 await document.fonts.ready
 },source)
 await p.addStyleTag({content:`body{padding:0 52px;color:#172134;background:#f7f6f0}.compare,.compare-title{display:grid;grid-template-columns:306px 960px 960px;gap:23px;align-items:center}.compare{padding:19px 0;border-bottom:2px solid #c6c4bb}.compare-title{height:139px;border-bottom:3px solid #182331}.compare-title p{font-size:42px;font-weight:860;display:flex;align-items:baseline;gap:27px}.compare-title small{font-weight:610;font-size:25px;color:#59616c}.compare-title b{font-weight:920;font-size:53px;letter-spacing:3px}.compare .frame{border-radius:16px}.compare aside>span{font-family:F;display:block;font-weight:700;font-size:103px;line-height:1.1;color:var(--main)}.compare h2{font-size:48px;font-weight:900;letter-spacing:-1px}.kind{font-size:29px;font-weight:590;color:#384459}.swatches{display:flex;gap:3px;margin-top:26px}.swatches i{display:block;width:38px;height:41px;border-radius:4px;box-shadow:inset 0 0 0 1px #0002}.tail{font-size:24px;display:flex;justify-content:space-between;align-items:center;height:88px;color:#525866;letter-spacing:3px;font-weight:680}`})
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(650)
 await p.screenshot({path:path.join(root,'00-四套风格总览.jpg'),quality:95,fullPage:true})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
