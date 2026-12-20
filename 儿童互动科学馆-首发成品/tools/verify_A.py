#!/usr/bin/env python3
"""A 款独立验算：用“过灯和道具边缘的直线与幕布求交点”重新计算，
与游戏里 Shadow 模型（M = D/d 公式）的输出逐项比对。两套写法互不引用。"""
import json, subprocess, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = 12.0
def hit(L, e, d):            # 从 (L,0) 经过 (e,d) 的直线在深度 D 处的横坐标
    return L + (e - L) * D / d
def shadows(scene):
    out = []
    for l in scene['lamps']:
        if not l.get('on') or l.get('covered'): continue
        for p in scene['props']:
            a, b = hit(l['x'], p['x'] - p['w'] / 2, p['d']), hit(l['x'], p['x'] + p['w'] / 2, p['d'])
            out.append({'lamp': l['id'], 'prop': p['id'], 'left': round(a, 4), 'right': round(b, 4), 'width': round(b - a, 4), 'center': round((a + b) / 2, 4)})
    return out
def outlines(scene):
    iv = sorted((s['left'], s['right']) for s in shadows(scene)); res = []
    for a, b in iv:
        if res and a <= res[-1][1] + 1e-9: res[-1][1] = max(res[-1][1], b)
        else: res.append([a, b])
    return [{'width': round(b - a, 4), 'center': round((a + b) / 2, 4)} for a, b in res]
C = json.load(open(os.path.join(ROOT, 'A-光影实验室/data/content.json'), encoding='utf-8'))
def S(lamps, props): return {'lamps': lamps, 'props': props}
lamp = lambda i, x, on=True, cov=False: {'id': i, 'x': x, 'on': on, 'covered': cov}
prop = lambda i, x, d, w: {'id': i, 'x': x, 'd': d, 'w': w}
cases = {
 'A1 起点（距灯6）': (S([lamp('C', 0)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 0}]),
 'A1 目标（距灯3）': (S([lamp('C', 0)], [prop('P', 0, 3, 2)]), [{'width': 8, 'center': 0}]),
 'A1 靠幕布（距灯9）变小': (S([lamp('C', 0)], [prop('P', 0, 9, 2)]), [{'width': 2.6667, 'center': 0}]),
 'A2 灯右移3': (S([lamp('C', 3)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': -3}]),
 'A2 灯左移（错误方向）': (S([lamp('C', -3)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 3}]),
 'A3 起点（右灯灭）': (S([lamp('L', -1), lamp('R', 1, False)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 1}]),
 'A3 分离 ±3': (S([lamp('L', -3), lamp('R', 3)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': -3}, {'width': 4, 'center': 3}]),
 'A3 遮右灯→剩右影': (S([lamp('L', -3), lamp('R', 3, True, True)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 3}]),
 'A4 彩排': (S([lamp('C', 0)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 0}]),
 'A4 甲 演出': (S([lamp('C', 0)], [prop('P', 0, 3, 2)]), [{'width': 8, 'center': 0}]),
 'A4 乙 演出': (S([lamp('C', 0)], [prop('P', 0, 6, 4)]), [{'width': 8, 'center': 0}]),
 'A4 甲 灯右1': (S([lamp('C', 1)], [prop('P', 0, 3, 2)]), [{'width': 8, 'center': -3}]),
 'A4 乙 灯右1': (S([lamp('C', 1)], [prop('P', 0, 6, 4)]), [{'width': 8, 'center': -1}]),
 'A4 复验 甲 灯左1': (S([lamp('C', -1)], [prop('P', 0, 3, 2)]), [{'width': 8, 'center': 3}]),
 'A4 复验 乙 灯左1': (S([lamp('C', -1)], [prop('P', 0, 6, 4)]), [{'width': 8, 'center': 1}]),
 'A5 甲 两道具': (S([lamp('C', 0), lamp('R', 3, False)], [prop('P1', -1.5, 6, 2), prop('P2', 1.5, 6, 2)]), [{'width': 4, 'center': -3}, {'width': 4, 'center': 3}]),
 'A5 甲 遮右灯位': (S([lamp('C', 0), lamp('R', 3, False, True)], [prop('P1', -1.5, 6, 2), prop('P2', 1.5, 6, 2)]), [{'width': 4, 'center': -3}, {'width': 4, 'center': 3}]),
 'A5 乙 两灯': (S([lamp('L', -3), lamp('R', 3)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': -3}, {'width': 4, 'center': 3}]),
 'A5 乙 遮右灯': (S([lamp('L', -3), lamp('R', 3, True, True)], [prop('P', 0, 6, 2)]), [{'width': 4, 'center': 3}]),
 '自由台最外侧（d3, L+3）': (S([lamp('C', 3)], [prop('P', 0, 3, 2)]), [{'width': 8, 'center': -9}]),
}
js = """const S=require(process.argv[1]);const c=JSON.parse(require('fs').readFileSync(0,'utf8'));
const r={};for(const k in c){r[k]=S.observe(c[k]).outlines.map(o=>({width:o.width,center:o.center}));}console.log(JSON.stringify(r));"""
inp = json.dumps({k: v[0] for k, v in cases.items()})
out = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'A-光影实验室/src/model.js')], input=inp, capture_output=True, text=True, check=True).stdout)
bad = 0
for k, (sc, expect) in cases.items():
    mine = outlines(sc); game = out[k]
    ok1 = len(mine) == len(expect) and all(abs(a['width'] - b['width']) < 1e-3 and abs(a['center'] - b['center']) < 1e-3 for a, b in zip(mine, expect))
    ok2 = len(game) == len(mine) and all(abs(a['width'] - b['width']) < 0.011 and abs(a['center'] - b['center']) < 0.011 for a, b in zip(game, mine))
    print(('通过' if ok1 and ok2 else '不符'), k, '规格预期', expect, '独立验算', mine, '游戏模型', game)
    bad += not (ok1 and ok2)
# 外侧范围：自由台 d∈[3,9], L∈[-3,3]（道具居中）时影子不超出 ±13
ext = max(max(abs(s['left']), abs(s['right'])) for d in [3 + i * .5 for i in range(13)] for L in [-3 + i * .5 for i in range(13)] for s in shadows(S([lamp('C', L)], [prop('P', 0, d, 2)])))
print('自由台影子最外侧 |x| =', ext, '（规格要求幕布至少容纳 ±13）', '通过' if ext <= 13 + 1e-9 else '不符')
bad += ext > 13 + 1e-9
print('总计：', '全部通过' if not bad else f'{bad} 项不符'); sys.exit(1 if bad else 0)
