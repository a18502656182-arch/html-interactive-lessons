// Independent DOM solver. Match the visible prompt to the source JSON, not game state.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const packs=['geo','bio'].map(name=>JSON.parse(fs.readFileSync(path.join(__dirname,name+'.json'),'utf8')))
const url=pathToFileURL(path.resolve(__dirname,'../极境科考.html')).href
async function setup(p,problems,seed=742){
 await p.context().setOffline(true)
 p.on('pageerror',e=>{problems.push(e.message.slice(0,180));console.log(e.message.slice(0,120))})
 p.on('console',e=>{if(e.type()==='error')problems.push(e.text().slice(0,170))})
 p.on('request',r=>{if(!/^(file|data):/.test(r.url()))problems.push(r.url().slice(0,80))})
 await p.addInitScript(({packs,seed})=>{
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const txt=s=>document.querySelector(s)?.textContent,click=a=>{
 const e=document.querySelector('[data-act="'+a+'"]')
 if(!e||e.disabled||e.closest('[inert]'))throw Error('action unavailable '+a)
 e.click()
 }
 window.clickAct=click
 window.expected=(bad=false)=>{
 const P=packs.find(t=>txt('.stats b').startsWith(t.title))
 const mode=document.querySelector('#task').className
 const d=P.items
 if(mode==='mode0'){
 let a=[...document.querySelectorAll('.pairs>div:first-child button')],i=a.findIndex(t=>!t.disabled)
 let x=d.find(r=>r.name===a[i].querySelector('span').textContent)
 let right=[...document.querySelectorAll('.pairs>div:nth-child(2) button')]
 let j=right.findIndex(t=>!t.disabled&&x.values.includes(t.querySelector('span').textContent)!==bad)
 if(j<0)throw Error('No corresponding pair: '+x.name)
 return ['pair:0:'+i,'pair:1:'+j]
 }
 if(mode==='mode2'){
 const x=d.find(x=>x.name===txt('.fact h2'))
 const good=[...x.values,P.categories[x.group]].includes(txt('.fact h3'))
 return ['answer:'+Number(good!==bad)]
 }
 let n=txt('#sample h2'),x=d.find(r=>r.name===n||n.endsWith(' · '+r.values[0]))
 let a=[...document.querySelectorAll('.bin span')]
 let j=a.findIndex(b=>[...x.values,P.categories[x.group]].includes(b.textContent)!==bad)
 if(j===-1)throw Error('No correct choice for '+n)
 return ['answer:'+j]
 }
 window.solve=(bad=false)=>expected(bad).forEach(click)
 window.fast=()=>{
 let n=0
 while(document.body.className==='play'&&n++<60){
 if(document.querySelector('#response').hidden)solve()
 if(document.querySelector('#response').className!=='success')throw Error('Unexpected fail at '+n)
 click('advance')
 }
 return document.querySelector('.metrics')?.innerText
 }
 },{packs,seed})
}
module.exports={url,packs,setup}
