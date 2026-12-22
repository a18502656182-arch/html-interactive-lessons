#!/usr/bin/env python3
"""把一款作品打包成单个离线 HTML。用法：python3 tools/build.py lessons/声音-03-敲瓶与吹瓶"""
import json, sys, os, re, hashlib, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def build(pdir):
    base = os.path.join(ROOT, pdir)
    cfg = json.load(open(os.path.join(base, 'build.json'), encoding='utf-8'))
    css = '\n'.join(open(os.path.join(base, f), encoding='utf-8').read() for f in cfg['css'])
    parts = []
    for f in cfg['js']:
        if f.startswith('!'):   # 图片素材：内嵌成 data URL，放进 ASSETS
            import base64, mimetypes
            fp = os.path.join(base, f[1:]); mt = mimetypes.guess_type(fp)[0]
            parts.append('ASSETS[%s] = "data:%s;base64,%s";' % (json.dumps(os.path.basename(fp)), mt, base64.b64encode(open(fp, 'rb').read()).decode()))
            continue
        if f.startswith('@'):
            data = json.load(open(os.path.join(base, f[1:]), encoding='utf-8'))
            parts.append('const DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';')
        else:
            parts.append('/* ---- %s ---- */\n' % f + open(os.path.join(base, f), encoding='utf-8').read())
    if any(f.startswith('!') for f in cfg['js']): parts.insert(0, 'const ASSETS = {};')
    js = '\n'.join(parts).replace('</script', '<\\/script')
    csp = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
           "img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'")
    html = f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="theme-color" content="{cfg['theme']}">
<title>{cfg['title']}</title>
<style>
{css}
</style>
</head>
<body>
<div id="app" aria-live="off"></div>
<noscript>请在浏览器里打开这个文件，并允许运行脚本。</noscript>
<script>
{js}
</script>
</body>
</html>
'''
    # 离线检查：不允许出现外部地址
    ext = re.findall(r'(?:src|href)\s*=\s*["\']https?://', html) + re.findall(r'url\(\s*["\']?https?://', html) + re.findall(r'@import', html)
    if ext:
        raise SystemExit('发现外部引用：%r' % ext[:5])
    out = os.path.join(base, cfg['out'])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(html)
    size = os.path.getsize(out)
    print('%s  %.1f KB  sha256:%s' % (os.path.relpath(out, ROOT), size / 1024, hashlib.sha256(html.encode()).hexdigest()[:12]))

if __name__ == '__main__':
    for p in (sys.argv[1:] or ['lessons/声音-03-敲瓶与吹瓶']):
        build(p)
