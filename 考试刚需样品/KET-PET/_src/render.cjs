// Offline modelling workstation. Install three@0.172.0 and playwright, then run from the product directory.
const http=require('http'),fs=require('fs'),{chromium}=require('playwright'),path=require('path')
const root=path.resolve(__dirname,'..'),three=path.resolve(require.resolve('three'), '../../')
const files={'/model.js':__dirname+'/model.js','/three.js':three+'/build/three.module.js','/three.core.js':three+'/build/three.core.js','/round.js':three+'/examples/jsm/geometries/RoundedBoxGeometry.js','/utils.js':three+'/examples/jsm/utils/BufferGeometryUtils.js'}
const server=http.createServer((req,res)=>{
 if(req.url==='/')return res.end('<script type=importmap>{"imports":{"three":"/three.js","../utils/BufferGeometryUtils.js":"/utils.js"}}</script><script type=module src="/model.js"></script>')
 if(!files[req.url]){res.writeHead(404);return res.end()}
 res.setHeader('content-type','text/javascript');res.end(fs.readFileSync(files[req.url]))
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));p.on('console',m=>console.log(m.text().slice(0,160)))
 await p.goto('http://127.0.0.1:'+server.address().port+'/')
 await p.waitForFunction(()=>window.renderModel,null,{timeout:7000})
 if(process.env.DUMP)await p.evaluate(()=>window.dump=true)
 for(let name of (process.argv.length>2?process.argv.slice(2):['bird','air','school','market','city','wild','jet'])){
 let img=await p.evaluate(n=>window.renderModel(n),name)
 if(process.env.DUMP){fs.writeFileSync(path.resolve(root,'.work',name+'.json'),img);continue}
 fs.writeFileSync(path.resolve(root,'_src/assets',name+'.webp'),Buffer.from(img.split(',')[1],'base64'))
 console.log(name,img.length)
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1})
