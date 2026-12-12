# 打包：把 Fredoka 字体（SIL OFL）以 base64 内联进 HTML，生成可离线打开的单文件
import base64, pathlib
d = pathlib.Path(__file__).parent
face = ''
for w in (600, 700):
    b = base64.b64encode((d / 'fonts' / f'fredoka-latin-{w}-normal.woff2').read_bytes()).decode()
    face += "@font-face{font-family:'Fredoka';font-style:normal;font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (w, b)
for src, out in [('piano.src.html', '../钢琴识谱/识谱小勇士.html'), ('phonics.src.html', '../自然拼读/拼读打地鼠.html')]:
    p = d / src
    if not p.exists(): continue
    html = p.read_text(encoding='utf-8').replace('/*__FONT__*/', face, 1)
    (d / out).resolve().write_text(html, encoding='utf-8')
    print('ok', out, len(html) // 1024, 'KB')
