const pw = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const out = path.resolve(__dirname, '../..')
fs.mkdirSync(path.join(__dirname,'results'), {recursive: true})
const url = i => pathToFileURL(path.join(out, i ? '三视图反推-实物版-codex.html' : '心动周期-对照版-codex.html')).href
const launch = () => pw.chromium.launch({
  ...process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {},
  args: ['--enable-unsafe-swiftshader']
})
module.exports = {launch, url, out}
