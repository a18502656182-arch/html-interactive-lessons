"""光影实验 3D 样板 · 独立科学核对
不用 model.js 的放大倍数公式，改用“灯→道具边缘→幕布”的直线求交，逐关穷举 0.5 格网格上所有可达摆法，
核对：起始状态未达标、目标可达、解与内容文案一致；再把解交给 model.js 计算，两边结果必须一致。"""
import json, subprocess, itertools, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, '光影实验-影子变变变')
D = json.load(open(os.path.join(P, 'data/content.json')))
SCREEN = 12.0
def hit(lx, ly, px, py, pd):            # 从灯 (lx,ly,0) 经过点 (px,py,pd) 的直线，与 z=12 平面交点
    t = SCREEN / pd
    return lx + (px - lx) * t, ly + (py - ly) * t
def shadows(sc):
    out = []
    for l in sc['lamps']:
        if not l.get('on') or l.get('covered'): continue
        for p in sc['props']:
            a, _ = hit(l['x'], l.get('y', 0), p['x'] - p['w'] / 2, 0, p['d']); b, _ = hit(l['x'], l.get('y', 0), p['x'] + p['w'] / 2, 0, p['d'])
            _, cy = hit(l['x'], l.get('y', 0), p['x'], 0, p['d'])
            out.append(dict(lamp=l['id'], prop=p['id'], left=a, right=b, width=b - a, center=(a + b) / 2, cy=cy))
    return out
def dark(sc):
    ss = shadows(sc)
    if len({s['lamp'] for s in ss}) < 2: return None   # 与模型约定一致：少于两盏亮灯时不谈“最黑一块”
    lo = max(s['left'] for s in ss); hi = min(s['right'] for s in ss)
    return max(0.0, hi - lo)
near = lambda a, b: abs(a - b) < 0.011
def grid(r): 
    v = r[0]; out = []
    while v <= r[1] + 1e-9: out.append(round(v, 2)); v += 0.5
    return out
def variants(C):
    keys = []
    for oid, e in C['edit'].items():
        for ax, r in e.items(): keys.append((oid, ax, grid(r)))
    for combo in itertools.product(*[k[2] for k in keys]):
        sc = json.loads(json.dumps(C['scene']))
        for (oid, ax, _), v in zip(keys, combo):
            o = next((q for q in sc['lamps'] + sc['props'] if q['id'] == oid))
            o[ax] = v
        yield sc, dict(((k[0] + '.' + k[1]), v) for k, v in zip(keys, combo))
def ok(C, sc, frozen=None):
    c = C['check']; ss = shadows(sc)
    if c['type'] == 'width': return len(ss) == 1 and near(ss[0]['width'], c['width'])
    if c['type'] == 'center': return len(ss) == 1 and near(ss[0]['width'], c['width']) and near(ss[0]['center'], c['center'])
    if c['type'] == 'height': return near(ss[0]['cy'], c['cy'])
    if c['type'] == 'dark': return near(dark(sc) or 0, c['width'])
    if c['type'] == 'each': return all(near(s['width'], c['width']) for s in ss)
    return None
checks = []
def check(name, cond, detail=''):
    checks.append((name, bool(cond), detail)); print(('✓ ' if cond else '✗ ') + name + ('  ' + str(detail) if detail else ''))
for C in D['challenges']:
    t = C['check']['type']
    if t in ('width', 'center', 'height', 'dark', 'each'):
        check(f"{C['id']} 起始状态未达标", not ok(C, C['scene']))
        sols = [v for sc, v in variants(C) if ok(C, sc)]
        check(f"{C['id']} 目标可达", len(sols) > 0, sols[:6])
        if C['id'] in ('c1', 'c2', 'c3', 'c5', 'c8'): check(f"{C['id']} 解唯一", len(sols) == 1, sols)
        if C.get('target'):
            sc0 = next(sc for sc, v in variants(C) if ok(C, sc)); ss = shadows(sc0)
            for tg in C['target']:
                m = [s for s in ss if near(s['width'], tg['width']) and near(s['center'], tg['center']) and ('cy' not in tg or near(s['cy'], tg['cy']))]
                check(f"{C['id']} 幕布目标框与解一致 {tg}", len(m) == 1)
    elif t == 'lampShift':
        found = []
        for d in grid(C['edit']['P']['d']):
            sc = json.loads(json.dumps(C['scene'])); sc['props'][0]['d'] = d
            a = shadows(sc)[0]['center']; sc['lamps'][0]['x'] += 1; b = shadows(sc)[0]['center']
            if near(abs(b - a), C['check']['shadow']): found.append(d)
        check('c4 灯走 1 格影子跑 3 格：只有小兔离灯 3 格可以', found == [3.0], found)
        sc = json.loads(json.dumps(C['scene'])); a = shadows(sc)[0]['center']; sc['lamps'][0]['x'] += 1
        check('c4 起始（离灯 6）灯走 1 格影子只跑 1 格', near(abs(shadows(sc)[0]['center'] - a), 1))
    elif t == 'steps':
        sols = [v for sc, v in variants(C) if (lambda ss: len(ss) == 2 and sorted(round(s['center'], 2) for s in ss) == [-3, 3])(shadows(dict(sc, lamps=[dict(l, on=True) for l in sc['lamps']])))]
        check('c6 两道影子分到 −3/+3 的摆法', sols == [{'L.x': -3.0, 'R.x': 3.0}], sols)
        sc = dict(C['scene'], lamps=[dict(C['scene']['lamps'][0], x=-3), dict(C['scene']['lamps'][1], x=3, on=True)])
        sL = next(s for s in shadows(sc) if s['lamp'] == 'L')
        check('c6 左灯照出的是右边那道影子（遮左灯→右边消失）', near(sL['center'], 3))
# c2 附加说明：最远 9 格时 2.67
sc = json.loads(json.dumps(D['challenges'][1]['scene'])); sc['props'][0]['d'] = 9
check('c2 附加说明：离灯 9 格时影子 2.67 格', near(round(shadows(sc)[0]['width'], 2), 2.67), shadows(sc)[0]['width'])
# 与 model.js 对比
probe = []
for C in D['challenges']:
    for sc, v in list(variants(C))[::7]: probe.append(sc)
js = "const S=require(process.argv[1]);const ps=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(ps.map(p=>({sh:S.compute(p).shadows.map(s=>[s.left,s.right,s.cy]),dark:S.compute(p).darkWidth}))))"
out = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'shared/light/model.js')], input=json.dumps(probe), capture_output=True, text=True).stdout)
bad = 0
for sc, m in zip(probe, out):
    mine = shadows(sc)
    if len(mine) != len(m['sh']) or any(not (near(a['left'], b[0]) and near(a['right'], b[1]) and near(a['cy'], b[2])) for a, b in zip(mine, m['sh'])): bad += 1
    dk = dark(sc)
    if (dk is None) != (m['dark'] is None) or (dk is not None and not near(dk, m['dark'])): bad += 1
check(f'model.js 与独立求交在 {len(probe)} 个摆法上一致', bad == 0, f'不一致 {bad}')
n = sum(1 for c in checks if c[1]); print(f'\n{n}/{len(checks)} 通过')
json.dump([dict(name=a, ok=b, detail=str(c)) for a, b, c in checks], open(os.path.join(P, 'tests/verify-results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(checks) else 1)
