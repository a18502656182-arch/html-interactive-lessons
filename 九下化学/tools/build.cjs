// Build in isolated child processes because each batch has its own assembly code.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const root = path.resolve(__dirname, '..')
const lessons = require('../lessons.json')
const args = process.argv.slice(2)
const check = args.includes('--verify')
const selected = new Set(args.filter(x => x !== '--verify'))
for (const id of selected) {
  if (!lessons.some(l => l.code === id)) throw Error('Unknown lesson ' + id)
}
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const errors = []
let count=0
for (const l of lessons) {
  if (selected.size && !selected.has(l.code)) continue
  const script = ['J09','J10'].includes(l.code) ? 'g-build.cjs' : 'build.cjs'
  const dir = path.join(root,'src',l.source)
  execFileSync(process.execPath, [path.join(dir,script), l.code], {cwd:dir,stdio:'inherit'})
  count++
  if (check) {
    for (const file of [path.join(root,'dist',l.code,'lesson.html'), path.join(root,'成品',l.filename)]) {
      if (hash(file) !== l.sha) errors.push(path.relative(root,file))
    }
  }
}
if(errors.length) throw Error('Byte mismatch: ' + errors.join(', '))
console.log(check ? 'SHA-256 verified' : 'Built', count)

