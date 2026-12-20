"""光影探案 · 独立核对（不调用游戏代码的判定，用直线求交重新算）
每个案件、每个版本核对：
 1. 两种说法的真实现场在记录仪上一模一样（只看合并轮廓）——第一张记录确实分不出；
 2. 记录员做那一次测试后，两种说法结果不同，且记录与答案说法一致；
 3. 两个复原台在合法刻度内都能复原现场，并且都能执行同一次测试；
 4. 在复原台上做测试的结果，与“隐藏现场做测试”的结果一致（答案台对得上、另一台对不上）；
 5. 复验的答案与主案不同，照抄主案答案会错。
最后把复原状态交给 model.js 计算，两边的轮廓必须一致。"""
import json, os, sys, itertools, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, '光影探案-影子会说谎吗'); D = json.load(open(os.path.join(P, 'data/content.json')))
SCREEN = 12.0
near = lambda a, b: abs(a - b) < 0.011
def edges(sc):
    out = []
    for l in sc['lamps']:
        if not l.get('on') or l.get('covered'): continue
        for p in sc['props']:
            t = SCREEN / p['d']
            a = l['x'] + (p['x'] - p['w'] / 2 - l['x']) * t; b = l['x'] + (p['x'] + p['w'] / 2 - l['x']) * t
            out.append((a, b))
    return out
def outlines(sc):
    iv = sorted(edges(sc)); m = []
    for a, b in iv:
        if m and a <= m[-1][1] + 1e-9: m[-1][1] = max(m[-1][1], b)
        else: m.append([a, b])
    return [(round((a + b) / 2, 3), round(b - a, 3)) for a, b in m]
def same(o1, o2): return len(o1) == len(o2) and all(near(a[0], b[0]) and near(a[1], b[1]) for a, b in zip(o1, o2))
def apply(sc, t):
    s = json.loads(json.dumps(sc))
    if t['kind'] == 'lamp-move': next(l for l in s['lamps'] if l['id'] == t['id'])['x'] += t['delta']
    if t['kind'] == 'cover': next(l for l in s['lamps'] if l['id'] == t['id'])['covered'] = True
    if t['kind'] == 'prop-depth': next(p for p in s['props'] if p['id'] == t['id'])['d'] = t['to']
    return s
def grid(r):
    v, out = r[0], []
    while v <= r[1] + 1e-9: out.append(round(v, 2)); v += .5
    return out
def variants(B):
    keys = [(oid, ax, grid(r)) for oid, e in B['edit'].items() for ax, r in e.items()]
    sizes = B.get('sizes') or [None]
    for w in sizes:
        for combo in itertools.product(*[k[2] for k in keys]):
            s = json.loads(json.dumps(B['scene']))
            if w: s['props'][0]['w'] = w
            for (oid, ax, _), v in zip(keys, combo): next(q for q in s['lamps'] + s['props'] if q['id'] == oid)[ax] = v
            yield s
def reproduced(c, s):
    if any(l.get('covered') for l in s['lamps']): return False
    o = outlines(s); t = [(x['center'], x['width']) for x in c['repro']['outlines']]
    if not same(o, t): return False
    return all(near(next(l for l in s['lamps'] if l['id'] == k)['x'], x) for k, x in (c['repro'].get('lamps') or {}).items())
checks = []
def check(n, ok, d=''): checks.append((n, bool(ok), d)); print(('✓ ' if ok else '✗ ') + n + (f'  {d}' if d else ''))
probe = []
for c in D['cases']:
    hyps = [h[0] for h in c['hyps']]
    check(f"{c['id']} 两种说法的现场轮廓一样", same(outlines(c['truth'][hyps[0]]), outlines(c['truth'][hyps[1]])), outlines(c['truth'][hyps[0]]))
    check(f"{c['id']} 真实现场就是“复原到现场”的状态", all(reproduced(c, c['truth'][h]) for h in hyps))
    if c.get('rehearsal'): check(f"{c['id']} 彩排和演出不一样", not same(outlines(c['rehearsal']), outlines(c['truth'][hyps[0]])))
    check(f"{c['id']} 复验答案和主案不同", c['versions']['main']['answer'] != c['versions']['retest']['answer'])
    for v, V in c['versions'].items():
        t, ans = V['test'], V['answer']; other = [h for h in hyps if h != ans][0]
        ra, ro = outlines(apply(c['truth'][ans], t)), outlines(apply(c['truth'][other], t))
        check(f"{c['id']}/{v} 测试后两种说法结果不同", not same(ra, ro), f'{ans}:{ra} {other}:{ro}')
        for b, B in c['benches'].items():
            sols = [s for s in variants(B) if reproduced(c, s)]
            check(f"{c['id']}/{v} 复原台{B['short']}能复原现场", len(sols) > 0, f'{len(sols)} 种')
            ok_exec, match = True, None
            for s in sols:
                ids = [l['id'] for l in s['lamps']] + [p['id'] for p in s['props']]
                if t['id'] not in ids: ok_exec = False; break
                if t['kind'] == 'lamp-move':
                    e = B['edit'].get(t['id'], {}).get('x')
                    nx = next(l for l in s['lamps'] if l['id'] == t['id'])['x'] + t['delta']
                    if not e or not (e[0] - 1e-9 <= nx <= e[1] + 1e-9): ok_exec = False; break
                if t['kind'] == 'prop-depth':
                    e = B['edit'].get(t['id'], {}).get('d')
                    if not e or not (e[0] <= t['to'] <= e[1]): ok_exec = False; break
                if t['kind'] == 'cover' and t['id'] not in (B.get('toggles') or []): ok_exec = False; break
                r = outlines(apply(s, t)); m = same(r, ra)
                if match is None: match = m
                elif match != m: match = 'mixed'
                probe.append(apply(s, t))
            check(f"{c['id']}/{v} 复原台{B['short']}能做同一次测试", ok_exec)
            check(f"{c['id']}/{v} 复原台{B['short']}测试结果{'对得上' if b == ans else '对不上'}记录", match == (b == ans), match)
js = "const S=require(process.argv[1]);const ps=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(ps.map(p=>S.observe(p).outlines.map(o=>[o.center,o.width]))))"
out = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'shared/light/model.js')], input=json.dumps(probe), capture_output=True, text=True).stdout)
bad = sum(1 for s, m in zip(probe, out) if not same(outlines(s), [tuple(x) for x in m]))
check(f'model.js 与独立求交在 {len(probe)} 个测试后状态上一致', bad == 0, f'不一致 {bad}')
n = sum(1 for x in checks if x[1]); print(f'\n{n}/{len(checks)} 通过')
json.dump([dict(name=a, ok=b, detail=str(d)) for a, b, d in checks], open(os.path.join(P, 'tests/verify-results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(checks) else 1)
