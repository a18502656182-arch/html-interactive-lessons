// Browser automation uses only rendered questions and vocabulary.json, no game state hooks.
const fs=require('fs'),path=require('path'),assert=require('assert').strict,{pathToFileURL}=require('url')
const packs=JSON.parse(fs.readFileSync(path.join(__dirname,'vocabulary.json'))),url=pathToFileURL(path.resolve('词旅飞行社.html')).href
const errors=[]
async function create(browser,width,height,mock='none'){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:width<600})
 p.setDefaultTimeout(4800);await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))})
 p.on('request',r=>{if(!/^(file|data):/.test(r.url()))errors.push(r.url().slice(0,110))})
 await p.addInitScript(({packs,mock})=>{
 const dict=packs.flatMap(p=>p.regions.flatMap(r=>r.words))
 if(mock!=='native'){
 window.spoken=[]
 Object.defineProperty(window,'speechSynthesis',{value:{
 getVoices:()=>[{lang:'en-US',localService:false},...(mock==='none'?[]:[{lang:'en-GB',localService:true}])],
 speak:u=>{if(!u.voice.localService)throw Error('network voice');spoken.push(u.text);if(mock==='fail')u.onerror()},cancel:()=>{}
 }})
 Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
 }
 window.clickStep=k=>{
 let root=document.querySelector('#overlay').hidden?'#app':'#overlay'
 let b=document.querySelector(root+' [data-action="'+k+'"]')
 if(!b||b.disabled)throw Error('disabled/missing '+k)
 b.click()
 }
 window.pressKey=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))
 window.solution=()=>{
 let q=document.querySelector('.prompt'),m=q?q.classList.contains('sentence')?2:0:1
 let current
 if(m===1){
 if(document.querySelector('[data-action=hold]')){
 pressKey(' ');current=document.querySelector('.slots strong').textContent;window.dispatchEvent(new KeyboardEvent('keyup',{key:' '}))
 }else current=spoken.at(-1)
 return {word:current,keys:[...current,'Enter']}
 }
 const list=Array.from(document.querySelectorAll('.options span'),a=>a.textContent)
 if(m===2){
 let a=q.querySelector('div').cloneNode(true);a.querySelector('.gap').replaceWith('_')
 current=dict.find(w=>w.example===a.textContent).word
 }else{
 const t=q.querySelector('div').textContent,w=dict.find(w=>w.word===t||w.zh===t)
 current=q.classList.contains('chinese')?w.word:w.zh
 }
 const j=list.indexOf(current)
 if(j<0)throw Error('no correct match '+current)
 return {word:current,keys:[String(j+1)]}
 }
 window.solve=(wrong=false)=>{
 const {word,keys}=solution()
 if(wrong)keys[0]=keys.length===1?(keys[0]==='1'?'2':'1'):keys[0]==='a'?'b':'a'
 keys.forEach(pressKey)
 const reply=document.querySelector('#reply')
 if(reply.hidden||reply.classList.contains('yes')===wrong)throw Error('judgement '+word)
 }
 },{packs,mock})
 const steps=(...args)=>p.evaluate(a=>a.forEach(clickStep),args)
 const shot=async(name)=>{
 await p.waitForTimeout(485)
 const dir=(process.argv.includes('final')?'验收':'.work')+'/'+width
 fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:dir+'/'+name+'.jpg',quality:92})
 }
 return {p,steps,shot}
}
module.exports={url,create,errors,packs}
