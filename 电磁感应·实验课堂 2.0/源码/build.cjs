process.chdir(__dirname);
const fs=require('fs'),dir='../',out=require('./lesson.json').out;
require('child_process').execFileSync(process.execPath,[dir+'build.cjs','.']);
let src=fs.readFileSync(out,'utf8').replace("default-src 'none';","default-src 'none';frame-src 'self' about:;").replace('<script>','<script type="application/json" id="config">{}</script>\n<script>').replace('</head>','<!--'+fs.readFileSync(dir+'底座/THREE-LICENSE.txt','utf8')+'-->\n</head>');
let top=JSON.stringify(src.slice(0,src.indexOf('<script type="application/json"')));
src=src.replace('const src=document.currentScript.textContent',()=> 'const templateHead='+top+',src=document.currentScript.textContent');fs.writeFileSync(out,src);console.log('HTML',src.length)
