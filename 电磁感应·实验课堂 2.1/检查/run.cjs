const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const url=pathToFileURL(path.resolve('../源码',require('../源码/lesson.json').out)).href;
(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({viewport:{width:1366,height:768},offline:true,acceptDownloads:true});p.on('pageerror',e=>console.log('ERR',e.stack?.slice(0,550)));p.on('console',e=>{if(e.type()==='error')console.log('ERR',e.text().slice(-350))});p.setDefaultTimeout(3500);
let ready=async()=>{await p.waitForFunction(()=>window.__K?.frames>4);await p.waitForTimeout(720)},loc=k=>p.locator('[data-k="'+k+'"]'),click=k=>loc(k).click(),shot=async(n,d=420)=>{await p.waitForTimeout(d);await p.screenshot({path:n+'.png'})},size=(width,height)=>p.setViewportSize({width,height}),delay=t=>p.waitForTimeout(t);
await p.addInitScript(day=>{localStorage.clear();if(day)localStorage.setItem("kj.light","1")},process.argv.includes("day"));await p.goto(url);await ready();if(process.argv[2]?.endsWith('.js'))await eval('(async()=>{'+fs.readFileSync(process.argv[2],'utf8')+'})()');else for(let i of process.argv.slice(2)){await click('catalog');await click('go'+i);await shot('p'+i,825)}
}finally{await b.close()}})()
