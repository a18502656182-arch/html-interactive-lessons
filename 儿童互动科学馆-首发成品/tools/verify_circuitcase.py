"""电路探案《谁关了另一盏灯》独立核对（路径枚举，不用游戏的节点电压法）
K1：规格 B4 表——主案连接片坏、复验电池坏，单独替换每一件后的亮灭。
暗盒案：每种候选接法都符合现场记录（单凭记录分不出）；孩子能做的单步测试能排除所有其他候选（含总控换边）；
        B5 主案丙（左总控）、复验右总控与规格表一致；修复目标（两路独立）能做到 10/01/11；候选顺序两版不同。"""
import json, os, sys, itertools, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, '电路探案-谁关了另一盏灯'); D = json.load(open(os.path.join(P, 'data/content.json')))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
def lit(c):
    devs, E = c['devices'], [(w['a'], w['b'], None) for w in c.get('wires', [])]
    for d in devs:
        t, i = d['type'], d['id']
        if t == 'switch' and d.get('closed'): E.append((i + '.a', i + '.b', None))
        if t == 'link' and not d.get('faulty'): E.append((i + '.a', i + '.b', None))
        if t == 'lamp' and not d.get('faulty') and not d.get('removed'): E.append((i + '.a', i + '.b', i))
    bat = next(d for d in devs if d['type'] == 'battery')
    if bat.get('faulty'): return {d['id']: 0 for d in devs if d['type'] == 'lamp'}
    adj = {}
    for k, (a, b, l) in enumerate(E): adj.setdefault(a, []).append((b, k)); adj.setdefault(b, []).append((a, k))
    on, s, g = set(), bat['id'] + '.+', bat['id'] + '.-'
    def dfs(u, vis, used):
        if u == g: on.update(E[k][2] for k in used if E[k][2]); return
        for v, k in adj.get(u, []):
            if v not in vis: dfs(v, vis | {v}, used + [k])
    dfs(s, {s}, []); return {d['id']: int(d['id'] in on) for d in devs if d['type'] == 'lamp'}
def code(c, lamps): r = lit(c); return ''.join(str(r[l]) for l in lamps)
def act(c, a):
    c = json.loads(json.dumps(c))
    if a[0] == 'open': next(d for d in c['devices'] if d['id'] == a[1])['closed'] = False
    if a[0] == 'remove': next(d for d in c['devices'] if d['id'] == a[1])['removed'] = True
    if a[0] == 'allopen':
        for d in c['devices']:
            if d['type'] == 'switch': d['closed'] = False
    return c
checks, probes = [], []
def check(n, ok, d=''): checks.append((n, bool(ok), d)); print(('✓ ' if ok else '✗ ') + n + (f'  {d}' if d else ''))
cases = {c['id']: c for c in D['cases']}
# K1
k1 = cases['K1']; SPEC = {'K': {'B': '0', 'La': '0', 'K': '1'}, 'B': {'B': '1', 'La': '0', 'K': '0'}}
for v, V in k1['versions'].items():
    f = V['faulty']; base = json.loads(json.dumps(k1['c'])); next(d for d in base['devices'] if d['id'] == f)['faulty'] = True
    check(f'K1/{v} 原装置不亮', code(base, ['La']) == '0'); probes.append(base)
    for p in k1['parts']:
        s = json.loads(json.dumps(base)); d = next(x for x in s['devices'] if x['id'] == p); d['part'] = 'spare'; d['faulty'] = False
        check(f'K1/{v} 只换{p}：{"亮" if SPEC[f][p] == "1" else "不亮"}（规格 B4 表）', code(s, ['La']) == SPEC[f][p]); probes.append(s)
    check(f'K1/{v} 现场给出的“只换灯泡”分不出电池和连接片', SPEC[f]['La'] == '0')
check('K1 主案和复验坏的不是同一件', k1['versions']['main']['faulty'] != k1['versions']['retest']['faulty'])
# 暗盒
def cands(c):
    out = {}
    for cd in c['candidates']:
        if 'sides' in cd:
            for s, w in cd['sides'].items(): out[cd['id'] + ':' + s] = w
        else: out[cd['id']] = cd['wires']
    return out
for cid in ['K2', 'K3', 'K4']:
    c = cases[cid]; allc = cands(c); lamps = c['lamps']
    for v, V in c['versions'].items():
        tkey = V['truth'] + (':' + V['side'] if V.get('side') else '')
        given = [['none']] + ([V['given']] if V.get('given') else [['allopen']])
        def build(w): return {'devices': c['board'], 'wires': w}
        truth = build(allc[tkey]); rec = {tuple(g): code(act(truth, g), lamps) for g in given}
        fit = [k for k, w in allc.items() if all(code(act(build(w), g), lamps) == rec[tuple(g)] for g in given)]
        check(f'{cid}/{v} 现场记录能被多种接法解释（{len(fit)} 种）', len(fit) >= 2 and tkey in fit, fit)
        res = {k: tuple(code(act(build(w), a), lamps) for a in c['acts']) for k, w in allc.items()}
        others = [k for k in allc if k != tkey]
        check(f'{cid}/{v} 单步测试能排除所有其他接法', all(res[k] != res[tkey] for k in others), res)
        if cid == 'K2': check(f'{cid}/{v} 需要两次不同的测试（单靠一次排除不完）', not any(all(res[k][i] != res[tkey][i] for k in others) for i in range(len(c['acts']))))
        for k, w in allc.items():
            for a in [['none']] + c['acts'] + [['allopen']]: probes.append(act(build(w), a))
    check(f'{cid} 两个版本候选顺序不同', c['versions']['main']['order'] != c['versions']['retest']['order'])
    check(f'{cid} 两个版本真相不同（照抄答案会错）', (c['versions']['main']['truth'], c['versions']['main'].get('side')) != (c['versions']['retest']['truth'], c['versions']['retest'].get('side')))
# B5 规格表
k2 = cases['K2']; b = lambda w: {'devices': k2['board'], 'wires': w}; W2 = cands(k2)
SPEC5 = {'shared': ('00', '00'), 'indep': ('01', '10'), 'master:left': ('00', '10'), 'master:right': ('01', '00')}
for k, (l, r) in SPEC5.items():
    got = (code(act(b(W2[k]), ['open', 'SL']), ['LL', 'LR']), code(act(b(W2[k]), ['open', 'SR']), ['LL', 'LR']))
    check(f'K2 候选“{k}”只断左/只断右的结果符合规格 B5 表', got == (l, r), got)
st = set()
for x in itertools.product([True, False], repeat=2):
    cc = b(W2['indep']); cc = json.loads(json.dumps(cc))
    for d, cl in zip([d for d in cc['devices'] if d['type'] == 'switch'], x): d['closed'] = cl
    st.add(code(cc, ['LL', 'LR'])); probes.append(cc)
check('K2 修复目标（两路独立）能做到只亮左、只亮右、两盏一起亮', {'10', '01', '11'} <= st, st)
js = "const C=require(process.argv[1]);const ps=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(ps.map(p=>{const r=C.solve(p);return {lit:r.lit,ok:C.check(p).ok}})))"
out = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'shared/circuit/model.js')], input=json.dumps(probes), capture_output=True, text=True).stdout)
bad = sum(1 for c, o in zip(probes, out) if {k: int(v) for k, v in o['lit'].items()} != lit(c))
check(f'游戏模型与独立路径枚举在 {len(probes)} 个状态上一致', bad == 0, f'不一致 {bad}')
check('所有候选接法都不短路、不绕过灯', all(o['ok'] for o in out))
n = sum(1 for x in checks if x[1]); print(f'\n{n}/{len(checks)} 通过')
json.dump([dict(name=a, ok=b2, detail=str(d)) for a, b2, d in checks], open(os.path.join(P, 'tests/verify-results.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(checks) else 1)
