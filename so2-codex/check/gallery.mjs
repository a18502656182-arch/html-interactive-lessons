import {CH} from '../lesson/content.js'
import {mkdirSync,copyFileSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const source='check/out/',dir='验收/'
mkdirSync(dir,{recursive:true})
const sha=createHash('sha256').update(readFileSync('硫和二氧化硫.html')).digest('hex')
const stages=['讲解开头','动手一半','动手结束']
const samples=readFileSync(source+'evidence.txt','utf8').split(/\r?\n/)
const sections=CH.map((q,i)=>{
 const n=String(i+1).padStart(2,'0')
 const figures=['a','b','c'].map((v,j)=>{
  const f=n+v+'.jpg'
  const t=Number(samples.find(s=>s.startsWith(f))?.match(/'([0-9.]+)' \]/)?.[1])
  const stamp=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const label=i===11?['讲解开头','讲解中段','自测界面'][j]:stages[j]
  if(!Number.isFinite(t))throw new Error(f)
  copyFileSync(source+'验收/'+f,dir+f)
  return '<figure><a href="'+f+'"><img loading="lazy" width="1600" height="900" src="'+f+'" alt="'+q.title+' · '+label+'"></a><figcaption>'+label+'　'+stamp+'</figcaption></figure>'
 }).join('')
 return '<section id="s'+n+'"><h2><b>'+n+'</b>'+q.title+'</h2><div>'+figures+'</div></section>'
}).join('\n')
writeFileSync(dir+'截图索引.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>硫和二氧化硫 · 36 张实机截图</title>
<style>body{background:#f6f4ef;color:#26302f;font:16px/1.7 system-ui,sans-serif;margin:4vw auto;width:min(94%,1640px)}h1{margin-bottom:0;font-size:clamp(23px,3vw,42px)}p,figcaption{color:#53615d}section{margin:2em auto;border-top:1px solid #bcc4bf}h2{font-size:21px}b{font:600 18px monospace;color:#ab2651;margin-right:1em}div{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25vw}figure{margin:0}img{width:100%;height:auto;display:block;box-shadow:0 2px 7px #1821211c}figcaption{font-size:14px;margin:.6em 0}a{cursor:zoom-in}code{overflow-wrap:anywhere}@media(max-width:880px){div{grid-template-columns:1fr}}</style>
<h1>硫和二氧化硫 · 课堂画面</h1><p>12 步　/　36 张截图　/　1600 × 900　/　离线 Chromium<br>点击图片查看原图。时间取自课件时间轴，最后一步没有动手段。</p>${sections}<p>成品 SHA-256　<code>${sha}</code></p></html>`)
for(const f of ['part1.txt','part2.txt','part3.txt','part4.txt','chem.txt','flow.txt','metrics.json','phone.txt','evidence.txt'])if(existsSync(source+f))copyFileSync(source+f,dir+f)

