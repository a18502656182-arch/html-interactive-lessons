// Side-by-side view of three final mobile screen captures, no added promotional elements.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:1194,height:844}})
 await p.context().setOffline(true)
 const src=['01-首页','地理-02-配对','生物-06-投放'].map(s=>fs.readFileSync(path.join('验收','390x844',s+'.jpg')).toString('base64'))
 await p.setContent('<body style="margin:0;display:flex;gap:12px;background:#041418">'+src.map(s=>'<img width="390" height="844" src="data:image/jpeg;base64,'+s+'">').join(''))
 await p.screenshot({path:'验收/手机三屏预览.jpg',quality:95})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
