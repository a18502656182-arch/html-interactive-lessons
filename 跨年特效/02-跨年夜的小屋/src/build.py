# 打包：把 three.min.js 内联进 HTML，生成可离线打开的单文件
import pathlib
d = pathlib.Path(__file__).parent
src = (d / 'house.src.html').read_text(encoding='utf-8')
three = (d / 'three.min.js').read_text(encoding='utf-8')
assert '</script' not in three.lower()
out = src.replace('/*__THREE__*/', three, 1)
(d.parent / '跨年夜的小屋.html').write_text(out, encoding='utf-8')
print('ok', len(out) // 1024, 'KB')
