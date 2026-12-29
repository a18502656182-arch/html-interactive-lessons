// One browser, one page. Load local HTML with all network requests disabled.
const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname,'..')
const lessons = require('../lessons.json')
const ids = process.argv.slice(2)
const out = path.join(root,'checks')
fs.mkdirSync(out,{recursive:true})
for (const id of ids) assert(lessons.some(l => l.code === id), id)
async function run() {
  const browser = await chromium.launch({
    executablePath:process.env.CHROME_PATH || undefined,
    args:process.platform === 'win32' ? ['--enable-gpu','--use-angle=d3d11'] : ['--enable-gpu']
  })
  const errors = []
  try {
    const p = await browser.newPage({viewport:{width:1280,height:800},offline:true})
    p.on('pageerror',e => errors.push(e.message))
    p.on('request',r => {if (/^https?:/.test(r.url())) errors.push(r.url())})
    p.setDefaultTimeout(18000)
    const go = file => p.goto(pathToFileURL(file).href)
    await go(path.join(root,'总清单.html'))
    const entries = await p.$$eval('.lesson',ls=>ls.map(l=>l.href))
    assert.equal(entries.length,lessons.length)
    assert(await p.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>1)))
    for (const [idx,l] of lessons.entries()) {
      if (ids.length && !ids.includes(l.code)) continue
      const file = path.join(root,'dist',l.code,'lesson.html')
      const entry = path.join(root,'成品',l.filename)
      assert.equal(decodeURI(entries[idx]),decodeURI(pathToFileURL(entry).href))
      await go(fs.existsSync(file)?file:entry)
      await p.waitForFunction(()=>window.lesson?.state?.steps?.calls>0)
      const testFile=path.join(root,'src',l.source,l.code,'tests.json')
      const tests=fs.existsSync(testFile)?JSON.parse(fs.readFileSync(testFile,'utf8').replace(/^\uFEFF/,'')):[]
      // J18 and J20 append the same gas drying model and share its test cases.
      if(l.code==='J20' && !tests.some(t=>t.i===5)){
        tests.push(...require(path.join(root,'src',l.source,'J18','tests.json')).filter(t=>t.i===5))
      }
      const results=[]
      for (let i=0;i<l.scenes.length;i++) {
        const points=tests.filter(t=>t.i===i)
        if(tests.length) assert(points.length,l.code+' missing test for scene '+i)
        if(!points.length) points.push({i,v:0,p:0.5,includes:[]})
        for(const point of points){
          const result=await p.evaluate(async({i,v=0,p,slides=[]})=>{
            lesson.enter(i,v,p)
            document.querySelectorAll('#extra input[type=range]').forEach((el,index)=>{
              if(slides[index]!=null){el.value=slides[index];el.dispatchEvent(new Event('input'))}
            })
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
            const {k,steps}=lesson.state
            return {k,calls:steps.calls,t:lesson.state.p,read:document.querySelector('#read')?.textContent.replace(/\s/g,'')||''}
          },point)
          assert.equal(result.k,i)
          assert(result.calls>0)
          if(tests.length){
            assert(Math.abs(result.t-point.p)<1e-5)
            for(const term of point.includes) assert(result.read.includes(String(term).replace(/\s/g,'')),JSON.stringify({id:l.code,point,result}))
          }
          results.push(result)
        }
        if(process.env.CAPTURE==='1') await p.screenshot({path:path.join(out,l.code+'-'+(i+1)+'.jpg'),quality:90})
      }
      assert.deepEqual(errors,[])
      fs.writeFileSync(path.join(out,l.code+'.json'),JSON.stringify(results,null,2))
      console.log(l.code,l.scenes.length,'scenes',tests.length,'numeric cases')
    }
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

