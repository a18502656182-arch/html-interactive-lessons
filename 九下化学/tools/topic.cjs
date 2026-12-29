// Read-only lookup for the current distribution sheet. No dependencies needed.
const fs = require('node:fs')
const path = require('node:path')
const topics = require('../选题/全册分配.json').课题
const input = process.argv.slice(2).join('').normalize('NFKC').trim().toUpperCase()
const match = /^([GJRS])(\d{1,2})$/.exec(input)
const code = match && match[1] + match[2].padStart(2,'0')
const selected = Object.entries(topics).filter(([id,t])=>id===code || t.分组===code)
if (!selected.length) {
  console.error('请用现行课号查询，例如 node tools/topic.cjs S3。范围为 G01–G20、J01–J30、R01–R05、S01–S06。')
  process.exitCode = 1
}
for (const [id] of selected) {
  console.log(fs.readFileSync(path.join(__dirname,'..','选题',id+'.md'),'utf8'))
}
