const fs=require("fs"),es=require("esbuild"),read=f=>fs.readFileSync("src/"+f,"utf8")
const js=es.buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,charset:"utf8",nodePaths:require('module').globalPaths,loader:{'.webp':'dataurl'}}).outputFiles[0].text
let page=read('page.html').replace('/*STYLE*/',()=>read('style.css')+read('lens.css')).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!-- '+read('THREE-LICENSE.txt')+' -->'
fs.writeFileSync('J05.html',page.replace(/\r/g,'').replace(/[ \t]+$/gm,'').trimEnd()+'\n')
