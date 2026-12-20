"""电路实验《点亮小灯泡》独立核对
独立算法：在端点图上枚举“电池正极→负极”的全部简单路径，灯在某条路径上就亮（与游戏里的节点电压法完全不同）。
核对：规格 05 节真值表、每关起点未达标、参考解达标、两种算法在所有开关组合上一致、参考解不短路不绕灯。"""
import json, os, sys, itertools, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, '电路实验-点亮小灯泡'); D = json.load(open(os.path.join(P, 'data/content.json')))
COND = {'metal': 1, 'copper': 1, 'foil': 1, 'plastic': 0, 'rubber': 0}
def lit(c):
    devs, E = c['devices'], [(w['a'], w['b'], None) for w in c.get('wires', [])]
    for d in devs:
        t, i = d['type'], d['id']
        if t == 'switch' and d.get('closed'): E.append((i + '.a', i + '.b', None))
        if t == 'link' and not d.get('faulty'): E.append((i + '.a', i + '.b', None))
        if t == 'slot' and COND.get(d.get('material'), 0): E.append((i + '.a', i + '.b', None))
        if t == 'lamp' and not d.get('faulty') and not d.get('removed'): E.append((i + '.a', i + '.b', i))
    bat = next(d for d in devs if d['type'] == 'battery'); adj = {}
    for k, (a, b, l) in enumerate(E): adj.setdefault(a, []).append((b, k)); adj.setdefault(b, []).append((a, k))
    on, s, g = set(), bat['id'] + '.+', bat['id'] + '.-'
    def dfs(u, vis, used):
        if u == g: on.update(E[k][2] for k in used if E[k][2]); return
        for v, k in adj.get(u, []):
            if v not in vis: dfs(v, vis | {v}, used + [k])
    dfs(s, {s}, [])
    return {d['id']: int(d['id'] in on) for d in devs if d['type'] == 'lamp'}
def setsw(c, ids, code):
    c = json.loads(json.dumps(c))
    for i, b in zip(ids, code): next(d for d in c['devices'] if d['id'] == i)['closed'] = b == '1'
    return c
def table(c, sw, lamps): return {''.join(x): ''.join(str(lit(setsw(c, sw, ''.join(x)))[l]) for l in lamps) for x in itertools.product('10', repeat=len(sw))}
def addw(c, *pairs, drop=()):
    c = json.loads(json.dumps(c)); c['wires'] = [w for w in c['wires'] if (w['a'], w['b']) not in drop] + [{'id': f'v{i}', 'a': a, 'b': b} for i, (a, b) in enumerate(pairs)]; return c
checks, probes = [], []
def check(n, ok, d=''): checks.append((n, bool(ok), d)); print(('✓ ' if ok else '✗ ') + n + (f'  {d}' if d else ''))
ch = {c['id']: c for c in D['challenges']}
pre = {p['id']: p['c'] for p in D['lab']['presets']}
SPEC = {'series': {'00': '00', '01': '00', '10': '00', '11': '11'}, 'parallel': {'00': '00', '01': '01', '10': '10', '11': '11'}, 'master': {'00': '00', '01': '00', '10': '10', '11': '11'}}
for k, t in SPEC.items():
    got = table(pre[k], ['SL', 'SR'], ['LL', 'LR']); check(f'自由台“{k}”接法符合规格 05 节真值表', got == t, got); probes.append(pre[k])
# c1
c = ch['c1']['c']; check('c1 起点：只接一头，灯不亮', lit(c)['La'] == 0)
s = addw(c, ('La.b', 'B.-')); check('c1 参考解：接回负极灯亮；只断开关就灭', lit(s)['La'] == 1 and lit(setsw(s, ['S'], '0'))['La'] == 0); probes += [c, s]
# c2
c = ch['c2']['c']; s = addw(c, ('La.b', 'B.-')); want = ch['c2']['check']['table']
check('c2 起点：接线不全，四种拨法都不亮', set(table(c, ['S1', 'S2'], ['La']).values()) == {'0'})
check('c2 参考解：两个开关串联＝都合上才亮', table(s, ['S1', 'S2'], ['La']) == want, table(s, ['S1', 'S2'], ['La'])); probes += [c, s]
# c3
for m, e in [('metal', 1), ('copper', 1), ('foil', 1), ('plastic', 0), ('rubber', 0)]:
    cc = json.loads(json.dumps(ch['c3']['c'])); next(d for d in cc['devices'] if d['id'] == 'K')['material'] = m
    check(f'c3 缺口放{m}：灯{"亮" if e else "不亮"}', lit(cc)['La'] == e); probes.append(cc)
# c4
c = ch['c4']['c']; check('c4 起点：灯不亮', lit(c)['La'] == 0)
check('c4 只合上开关还不亮（两处断点）', lit(setsw(c, ['S'], '1'))['La'] == 0)
s = setsw(addw(c, ('J.p', 'B.-')), ['S'], '1'); check('c4 参考解：合上开关 + 接线柱接回负极，灯亮', lit(s)['La'] == 1); probes += [c, s]
# c5
c = ch['c5']['c']; s = addw(c, ('LL.b', 'LR.a'), ('LR.b', 'B.-'))
check('c5 起点：两盏都不亮', lit(c) == {'LL': 0, 'LR': 0})
rm = json.loads(json.dumps(s)); next(d for d in rm['devices'] if d['id'] == 'LL')['removed'] = True
check('c5 参考解（一条路）：两盏都亮；拧下左灯两盏都灭', lit(s) == {'LL': 1, 'LR': 1} and lit(rm) == {'LL': 0, 'LR': 0})
par = addw(c, ('LL.b', 'B.-'), ('S.b', 'LR.a'), ('LR.b', 'B.-')); rp = json.loads(json.dumps(par)); next(d for d in rp['devices'] if d['id'] == 'LL')['removed'] = True
check('c5 判定能分开：两条路时拧下左灯，右灯还亮', lit(rp)['LR'] == 1); probes += [c, s, rm, par, rp]
# c6
c = ch['c6']['c']; st = set(table(c, ['SL', 'SR'], ['LL', 'LR']).values())
check('c6 起点（共用一条路）做不到单独亮', '10' not in st and '01' not in st, st)
st2 = set(table(pre['parallel'], ['SL', 'SR'], ['LL', 'LR']).values()); check('c6 参考解（两条路）能做到 10、01、11', {'10', '01', '11'} <= st2, st2)
# c7
c = ch['c7']['c']; want = ch['c7']['check']['table']
check('c7 起点（两条独立路）不符合总控表', table(c, ['SL', 'SR'], ['LL', 'LR']) != want)
check('c7 参考解（左总控）符合目标表', table(pre['master'], ['SL', 'SR'], ['LL', 'LR']) == want)
# c8
c = ch['c8']['c']; want = ch['c8']['check']['table']; s = addw(c, ('J1.p', 'S2.a'), ('S2.b', 'J2.p'))
check('c8 起点：开关乙没接上，只合乙灯不亮', table(c, ['S1', 'S2'], ['La'])['01'] == '0')
check('c8 参考解：两个开关并排＝合上任一个就亮', table(s, ['S1', 'S2'], ['La']) == want, table(s, ['S1', 'S2'], ['La'])); probes += [c, s]
for p in D['puzzlePresets']: probes.append(p['c'])
# 与游戏模型逐项比对（所有开关组合）
allp = []
for c in probes:
    sw = [d['id'] for d in c['devices'] if d['type'] == 'switch']
    for x in itertools.product('10', repeat=len(sw)): allp.append(setsw(c, sw, ''.join(x)))
js = "const C=require(process.argv[1]);const ps=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(ps.map(p=>{const r=C.solve(p);const k=C.check(p);return {lit:r.lit,ok:k.ok}})))"
out = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'shared/circuit/model.js')], input=json.dumps(allp), capture_output=True, text=True).stdout)
bad = sum(1 for c, o in zip(allp, out) if {k: int(v) for k, v in o['lit'].items()} != lit(c))
check(f'游戏模型（节点电压法）与独立路径枚举在 {len(allp)} 个状态上一致', bad == 0, f'不一致 {bad}')
check('所有起点和参考解都不短路、不绕过灯', all(o['ok'] for o in out))
n = sum(1 for x in checks if x[1]); print(f'\n{n}/{len(checks)} 通过')
json.dump([dict(name=a, ok=b, detail=str(d)) for a, b, d in checks], open(os.path.join(P, 'tests/verify-results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(checks) else 1)
