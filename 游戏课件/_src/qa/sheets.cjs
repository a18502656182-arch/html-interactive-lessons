const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
const r=+process.argv[2],dst=path.join(__dirname,'.work')
;(async()=>{
const b=await chromium.launch()
try{
 for(let n of ['piano','phonics']){
 const a=path.resolve(dst,r===3?'../../..'+'/_design/screenshots':'r'+r,n)
 const pics=['1600x900','1024x768','1366x768','1920x1080'].map(size=>['home','play','hit','miss','pk','cooldown','result'].map(s=>size+'-'+s+'.png'))
 const file=path.join(dst,n+r+'.html')
 fs.writeFileSync(file,'<!doctype html><style>body{margin:0;background:#333}div{display:flex;align-items:center}img{width:14.2857%}</style>'+pics.map(row=>'<div>'+row.map(img=>'<img src="'+pathToFileURL(path.join(a,img)).href+'">').join('')+'</div>').join(''))
 const p=await b.newPage({viewport:{width:1540,height:416}})
 await p.goto(pathToFileURL(file).href)
 await p.screenshot({path:path.join(dst,n+r+'.jpg'),fullPage:true,quality:93})
 await p.evaluate(()=>document.body.style.filter='grayscale(1)')
 await p.screenshot({path:path.join(dst,n+r+'gray.jpg'),fullPage:true,quality:92})
 await p.close()
 }
}finally{await b.close()}
})()
