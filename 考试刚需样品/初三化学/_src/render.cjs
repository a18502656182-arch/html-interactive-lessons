// Build-time renderer. Run with Playwright and three@0.171.0 available.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage()
const lib=process.env.THREE_BUILD||path.dirname(require.resolve('three'))
await p.route('http://render.local/**',r=>{
 const name=r.request().url().split('/').pop()
 if(!name)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8">'})
 const file=name==='studio.mjs'?path.join(__dirname,name):path.join(lib,path.basename(name))
 return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(file)})
})
await p.goto('http://render.local/')
p.on('pageerror',e=>console.log(e.message))
await p.evaluate(async()=>{window.run=(await import('/studio.mjs')).run})
for(let name of process.argv.length>2?process.argv.slice(2):['bot','lab','dock','rack','cubes','vial','clock','pair','atom','tile','neg']){
 const data=await p.evaluate(n=>run(n),name)
 const bytes=Buffer.from(data.split(',')[1],'base64')
 fs.writeFileSync(path.join(__dirname,'assets',name+'.webp'),bytes);console.log(name,bytes.length)
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
