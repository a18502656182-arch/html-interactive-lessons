// Exercise only the Web Speech selection and fallback paths. No real speech is recorded.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert').strict
;(async()=>{
 const browser=await chromium.launch(),errors=[]
 try{
 for(let mode of ['remote','local','rejected','teacher']){
 const p=await browser.newPage({viewport:{width:1024,height:768}})
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,100))})
 await p.addInitScript(mode=>{
 const mock={
 getVoices(){return [{lang:'en-US',localService:false},{lang:'zh-CN',localService:true},...(mode==='remote'?[]:[{lang:'en-GB',localService:true},{lang:'en-US',localService:true}])]},
 speak(u){window.calls.push([u.text,u.lang,u.voice.localService]);if(mode==='rejected')u.onerror();else u.onend()},
 cancel(){}
 }
 window.calls=[]
 Object.defineProperty(window,'speechSynthesis',{value:mock})
 Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(t){this.text=t}}})
 },mode)
 await p.goto(pathToFileURL(path.resolve('地鼠拼装队.html')).href)
 await p.evaluate(mode=>{
 const act=k=>document.querySelector('[data-a="'+k+'"]').click()
 act('modes');act(mode==='local'?'mode:3':'mode:2');if(mode==='teacher')act('set:voice:1')
 act('start')
 },mode)
 await p.waitForSelector('#voiceLabel',{timeout:6500})
 if(mode==='local')await p.waitForFunction(()=>calls.length>0,null,{timeout:4000})
 const {calls,label,id}=await p.evaluate(()=>({calls,label:document.getElementById('voiceLabel').textContent,id:classroomState().G.id}))
 assert.equal(label,mode==='local'?'重听':'老师领读')
 assert.deepEqual(calls,['remote','teacher'].includes(mode)?[]:[[id,'en-US',true]])
 console.log('Simulated speech:',mode,label,'OK')
 await p.close()
 }
 assert(!errors.length,JSON.stringify(errors))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
