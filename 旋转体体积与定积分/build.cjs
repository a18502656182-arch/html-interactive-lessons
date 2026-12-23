/* 打包：node build.cjs <课程目录>   → 课程目录里 lesson.json 的 out 指定的单文件 HTML（离线可用） */
const fs = require('fs'), path = require('path'), dir = path.resolve(process.argv[2] || '.'), B = path.join(__dirname, '底座'), rd = f => fs.readFileSync(f, 'utf8'), c = JSON.parse(rd(path.join(dir, 'lesson.json')));
const js = ['three.min.js', 'base.js', 'mats.js'].map(f => rd(path.join(B, f))).concat(c.js.map(f => rd(path.join(dir, f)))).join('\n;\n'); if (/<\/script/i.test(js)) throw Error('脚本里不能出现 </script');
const css = rd(path.join(B, 'base.css')) + (fs.existsSync(path.join(dir, 'style.css')) ? rd(path.join(dir, 'style.css')) : ''), rep = { title: c.title, h1: c.h1, sub: c.sub, icon: c.icon, css, js }; const html = rd(path.join(B, 'shell.html')).replace(/\{\{(\w+)\}\}/g, (_, k) => rep[k] ?? ''); if (/(src|href)=["']https?:/.test(html)) throw Error('不能有外部链接');
const out = path.join(dir, c.out); fs.writeFileSync(out, html); console.log(out, Math.round(Buffer.byteLength(html) / 1024) + ' KB');
