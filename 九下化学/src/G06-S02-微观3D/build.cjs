const fs=require('node:fs'), path=require('node:path'), z=require('node:zlib'), es=require('esbuild')
const root=path.resolve(__dirname,'../..'), motor=root+'/core/', three=root+'/node_modules/three/', harbor=__dirname+'/'
const read=f=>fs.readFileSync(f,'utf8'), b64=f=>fs.readFileSync(f).toString('base64')
process.chdir(__dirname)
for(let j of ['S02']){
let original=motor+'original/'+j+'.html',title=j==='S01'?'侯氏制碱法':'废旧电路板金属回收'
let lib=read(motor+'engine.js').replace('new RoundedBoxGeometry(w,h,d,3,r)','new RoundedBoxGeometry(w,h,d,2,r)').replace('host.appendChild(R.domElement)','host.prepend(R.domElement)')
let imports=lib.slice(0,lib.indexOf("const $="));lib=lib.slice(imports.length);let src=imports+'import {createTeaching} from '+JSON.stringify(harbor+'kit/faculty.js')+';const course="'+j+'",book='+read(j+'/data.json')+';\n'+"if(!document.createElement('canvas').getContext('webgl2')){"+read('fallback.js')+"}else{\n"+lib+'\n'+['studio',...(j==='S01'?['S01/设备原稿']:[]),j+'/model','micro','app'].map(x=>read(x+'.js')).join('\n')+'\n}'
let js=es.buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,minify:true,legalComments:'inline',target:'chrome110',charset:'utf8',write:false}).outputFiles[0].text
let cover=[],fallback={}
for(let [i,a] of JSON.parse(read(j+'/data.json')).entries()){
let file=j+'/stills/'+i+'-0.jpg';if(fs.existsSync(file))cover[i]=b64(file)
a.opts.forEach((v,k)=>{let f=j+'/stills/'+i+'-'+k+'.jpg';if(fs.existsSync(f))fallback[i+'-'+k]=b64(f)})}
let page=read('shell.html').replace('@section',j==='S01'?'联合制碱　/　工业专题':'城市矿山　/　虚拟回收').replace('@more',j==='S01'?'原课 ↗':'路线图').replace('@works',b64('forge.png.webp')).replaceAll('@title',title).replaceAll('@j',j).replace('@css',()=>read(harbor+'kit/faculty.css')+read('ui.css')).replace('@wall',()=>b64('lab.png.webp')).replace('@env',()=>b64(motor+'env.hdr')).replace('@orig',()=>j==='S01'?z.gzipSync(fs.readFileSync(original)).toString('base64'):'').replace('@stills',()=>JSON.stringify(fallback)).replace('@bundle',()=>('/* '+read(three+'LICENSE')+'\n'+read(harbor+'LUCIDE-LICENSE.txt')+'\nLocal HDR environment from motor classroom. */\n'+js).replace(/<\/script/ig,'<\\/script'))
const folder=path.join(root,'dist',j)
fs.mkdirSync(folder,{recursive:true})
fs.writeFileSync(path.join(folder,'lesson.html'),page)
console.log(j,title,page.length)
}
