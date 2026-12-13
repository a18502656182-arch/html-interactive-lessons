const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
const round=process.argv[2]||'3',dir='../验收/第'+round+'轮'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
 try{for(let [width,height] of [[390,844],[1366,768],[1920,1080],...(round==='3'?[[768,1024]]:[])]){
 let page=await browser.newPage({viewport:{width,height},hasTouch:width<900,isMobile:width<900})
 page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(-180))})
 page.on('pageerror',console.log)
 const snap=async n=>{await page.waitForTimeout(500);await page.screenshot({path:dir+'/'+width+'-'+n+'.jpg',type:'jpeg',quality:90})
 const b=await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]);if(b[1]>height||b[0]>width)console.log(n,b)}
 const click=(a)=>page.locator('[data-do="'+a+'"]').first().click({timeout:3000})
 await page.goto(pathToFileURL(path.resolve('../诗渡.html')).href);await page.evaluate(()=>document.fonts.ready)
 await snap('首页');await click('start');await snap('补字')
 if(round!=='1'){
 const ans=async ok=>{let i=await page.evaluate(ok=>run.order.findIndex(a=>(qnow().answer===a)===ok),ok);await click('pick:'+i)}
 await ans(false);await snap('答错');await click('next');await ans(true);await snap('答对')
 await click('next');for(let i=0;i<3;i++){await ans(true);await click('next')}
 await snap('结算');await click('quit');await click('errors');await snap('错题本');await click('close')
 for(let m of ['order','pair','flower','sense']){
 if(m==='sense'){await click('tab:1');await snap('虚词包')}else await click('mode:'+m)
 await click('start');if(await page.locator('[data-do^="replace:"]').count())await page.locator('[data-do^="replace:"]').click()
 if(m==='order'){await click('pick:0');await click('pick:2')}
 await snap(m)
 await click('pause');await click('quit')
 }
 }
 await page.close()
 }}finally{await browser.close()}
})()
