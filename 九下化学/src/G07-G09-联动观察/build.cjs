const fs=require('node:fs'), path=require('node:path'), z=require('node:zlib'), es=require('esbuild')
const root=path.resolve(__dirname,'../..'), motor=root+'/core/', three=root+'/node_modules/three/', harbor=__dirname+'/'
const read=f=>fs.readFileSync(f,'utf8'), b64=f=>fs.readFileSync(f).toString('base64')
process.chdir(__dirname)
for(let j of process.argv.length>2?process.argv.slice(2):fs.readdirSync('.').filter(n=>/^J1[1-6]$/.test(n))){
let {title,unit}=JSON.parse(read(j+'/title.json'))
let lib=read(motor+'engine.js').replace('new RoundedBoxGeometry(w,h,d,3,r)','new RoundedBoxGeometry(w,h,d,2,r)').replace('host.appendChild(R.domElement)','host.prepend(R.domElement)')
let imports=lib.slice(0,lib.indexOf("const $="));lib=lib.slice(imports.length)
let src=imports+'import {createTeaching} from '+JSON.stringify(harbor+'kit/faculty.js')+';const course="'+j+'",book='+read(j+'/data.json')+';\n'
src+='function requestedScene(){const n=Number(new URLSearchParams(location.hash.slice(1)).get("scene"));return Number.isInteger(n)&&n>=1&&n<=book.length?n-1:0}\n'
src+="if(!document.createElement('canvas').getContext('webgl2')){"+read('g-fallback.js')+"}else{\n"+lib+'\n'+['g-studio','studio','solution','evidence',j+'/model',j+'/explore','micro','diagrams','atlas','g-app'].map(x=>read(x+'.js')).join('\n')+'\n}'
let js=es.buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,minify:true,legalComments:'inline',target:'chrome110',charset:'utf8',write:false}).outputFiles[0].text
let guard=read('visibility.js').replace(/^\uFEFF/,'');js=guard+'\n'+js+'\n})();';let cover=[],fallback={}
for(let [i,a] of JSON.parse(read(j+'/data.json')).entries()){
let file=j+'/stills/'+i+'-0.jpg';if(fs.existsSync(file))cover[i]=b64(file)
a.opts.forEach((v,k)=>{let f=j+'/stills/'+i+'-'+k+'.jpg';if(fs.existsSync(f))fallback[i+'-'+k]=b64(f)})}
let page=read('g-shell.html').replace('<title>@j · @title','<title>@j · @title · 联动观察版').replaceAll('@title',title).replaceAll('@j',j).replace('@css',()=>read(harbor+'kit/faculty.css')+read('ui.css')+read('maps.css')).replace('@wall',()=>b64('shelf0.webp')).replace('@warm',()=>b64('shelf1.webp')).replace('@env',()=>b64(motor+'env.hdr')).replace('@unit',unit).replace('@works',()=>b64('forge.png.webp')).replace('@stills',()=>JSON.stringify(fallback)).replace('@bundle',()=>('/* '+read(three+'LICENSE')+'\n'+read(harbor+'LUCIDE-LICENSE.txt')+'\nLocal HDR environment from motor classroom. */\n'+js).replace(/<\/script/ig,'<\\/script'))
const folder=path.join(root,'dist',j)
fs.mkdirSync(folder,{recursive:true})
fs.writeFileSync(path.join(folder,'lesson.html'),page)
console.log(j,title,page.length)
}
