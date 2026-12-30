"""python3 build.py [字体目录] —— 取字体子集并拼成单文件。字体子集已存于 字体/，用字没有新增时可不带参数。"""
import sys, os, base64, re, io, json
D = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: open(os.path.join(D, f), encoding='utf8').read()
JS = ['phys.js', 'gfx.js', 'stages.js', 'lessons.js', 'app.js', 'panels.js', 'learn.js', 'boot.js']
if len(sys.argv) > 1:
    from fontTools import subset; from fontTools.ttLib import TTFont, TTCollection; from fontTools.merge import Merger
    S = sys.argv[1]; chars = set(''.join(rd(f) for f in JS + ['shell.html', 'style.css'])) | set(map(chr, range(32, 127))) | set('αβγθλφωΔπ°′″·—–…‘’“”、。，；：？！（）《》〈〉【】％＋－×÷±≤≥≈≠∞√∑→←↑↓↔⇕↻✓✕●▶◀①②③④⑤⑥⑦⑧⑨₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹−∶½　')
    chars |= set('的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严')
    chars = {c for c in chars if ord(c) > 31}; os.makedirs(D + '/字体', exist_ok=True)
    def sub(font, out):
        o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'tnum']; o.hinting = False; o.name_IDs = [0, 1, 2, 13, 14]; s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(font); font.flavor = 'woff2'; font.save(D + '/字体/' + out); print(out, os.path.getsize(D + '/字体/' + out) // 1024, 'KB', len(font.getBestCmap()))
    for w in ('Regular', 'Bold'): sub(TTCollection(f'/usr/share/fonts/opentype/noto/NotoSansCJK-{w}.ttc').fonts[2], f'KS-{w}.woff2')
    P = S + '/wk/package/'; tmp = []; need = {ord(c) for c in chars}
    for b in re.findall(r"@font-face \{(.*?)\}", open(P + 'lxgwwenkaiscreen.css').read(), re.S):
        u = re.search(r'unicode-range: (.*)', b).group(1); r = [(int(a, 16), int(z or a, 16)) for a, z in re.findall(r'U\+([0-9a-f]+)(?:-([0-9a-f]+))?', u, re.I)]; q = [c for c in need if any(a <= c <= z for a, z in r)]
        if not q: continue
        f = TTFont(P + re.search(r"url\('\./(.*?)'", b).group(1)); o = subset.Options(); o.hinting = False; o.layout_features = []; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'STAT', 'BASE']; o.notdef_outline = True; s = subset.Subsetter(o); s.populate(unicodes=q); s.subset(f); f.flavor = None; n = f'{S}/_t{len(tmp)}.ttf'; f.save(n); tmp.append(n)
    m = Merger().merge(tmp); sub(m, 'WK.woff2'); [os.remove(t) for t in tmp]
b64 = lambda f: base64.b64encode(open(D + '/字体/' + f, 'rb').read()).decode()
face = lambda n, f, w: f"@font-face{{font-family:{n};font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(f)})}}"
fonts = face('KS', 'KS-Regular.woff2', 400) + face('KS', 'KS-Bold.woff2', 700) + face('WK', 'WK.woff2', '400 700')
A = os.path.join(D, '素材'); bb = lambda f: base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
asset = 'const ASSET=' + json.dumps({'mesh': bb('mesh.bin'), 'meta': json.load(open(os.path.join(A, 'mesh.json'))), 'img': {f[:-5]: bb(f) for f in sorted(os.listdir(A)) if f.endswith('.webp')}}, separators=(',', ':')) + ';\n'
libs = '<script>' + rd('three.min.js') + '</script>\n<script>' + asset + '\n;\n'.join(rd(f) for f in JS) + '</script>'
assert not re.search(r'</script', libs.replace('</script>\n<script>', '').removesuffix('</script>').replace("(<\\/script>)", ''), re.I), '脚本内不能出现 </script'
h = rd('shell.html').replace('{{css}}', rd('style.css').replace('{{fonts}}', fonts))
h = h.replace('{{libs}}', libs); assert not re.search(r'(src|href)=["\']https?:', h); out = os.path.join(D, '..', '波的干涉.html'); open(out, 'w', encoding='utf8').write(h); print(os.path.normpath(out), len(h.encode()) // 1024, 'KB')
