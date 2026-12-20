#!/usr/bin/env python3
"""B 款独立验算：在端点图上枚举“电池正极→负极”的全部简单路径，
灯在某条路径上（且没有被短接）就算亮。与游戏里的节点电压法逐项比对，并对照规格真值表。"""
import json, subprocess, os, sys, itertools
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(ROOT, 'B-电力实验室/data/content.json'), encoding='utf-8'))
COND = {'metal': 1, 'copper': 1, 'foil': 1, 'plastic': 0, 'rubber': 0}
def lit(devs, wires):
    E = [(a, b, None) for a, b in wires]
    for d in devs:
        t, i = d['type'], d['id']
        if t == 'switch' and d.get('closed'): E.append((i + '.a', i + '.b', None))
        if t == 'link' and not d.get('faulty'): E.append((i + '.a', i + '.b', None))
        if t == 'slot' and COND.get(d.get('material'), 0): E.append((i + '.a', i + '.b', None))
        if t == 'lamp' and not d.get('faulty'): E.append((i + '.a', i + '.b', i))
    bat = next(d for d in devs if d['type'] == 'battery')
    if bat.get('faulty'): return {d['id']: 0 for d in devs if d['type'] == 'lamp'}
    adj = {}
    for k, (a, b, l) in enumerate(E): adj.setdefault(a, []).append((b, k)); adj.setdefault(b, []).append((a, k))
    on = set(); s, g = bat['id'] + '.+', bat['id'] + '.-'
    def dfs(u, vis, used):
        if u == g:
            for k in used:
                if E[k][2]: on.add(E[k][2])
            return
        for v, k in adj.get(u, []):
            if v not in vis: dfs(v, vis | {v}, used + [k])
    dfs(s, {s}, [])
    return {d['id']: int(d['id'] in on) for d in devs if d['type'] == 'lamp'}
def board(name, **over):
    ds = json.loads(json.dumps(C['boards'][name]))
    for d in ds:
        if d['id'] in over: d.update(over[d['id']])
    return ds
W = C['wirings']
tests = {}
# 规格 05 节的双灯真值表：开关(左,右) → 灯(左,右)
TT = {'series': {'00': '00', '01': '00', '10': '00', '11': '11'},
      'parallel': {'00': '00', '01': '01', '10': '10', '11': '11'},
      'leftMaster': {'00': '00', '01': '00', '10': '10', '11': '11'},
      'rightMaster': {'00': '00', '01': '01', '10': '00', '11': '11'}}
for wname, table in TT.items():
    for sw, expect in table.items():
        ds = board('double', SL={'closed': sw[0] == '1'}, SR={'closed': sw[1] == '1'})
        tests[f'双灯 {wname} 开关{sw}'] = (ds, W[wname], expect, ['LL', 'LR'])
# B1：只接一头不亮；接回后亮；开关断开不亮
tests['B1 只接一头'] = (board('b1'), W['b1'], '0', ['La'])
tests['B1 接回负极'] = (board('b1'), W['b1'] + [['La.b', 'B.-']], '1', ['La'])
tests['B1 开关断开'] = (board('b1', S={'closed': False}), W['b1'] + [['La.b', 'B.-']], '0', ['La'])
# B2：四种材料
for m, e in [('metal', '1'), ('copper', '1'), ('foil', '1'), ('plastic', '0'), ('rubber', '0')]:
    tests[f'B2 缺口={m}'] = (board('single', K={'material': m}), W['singleLoop'], e, ['La'])
# B4：主案连接片坏、复验电池坏；单独替换一件后的亮灭（规格表）
B4 = {'K': {'B': '0', 'La': '0', 'K': '1'}, 'B': {'B': '1', 'La': '0', 'K': '0'}}
for faulty, table in B4.items():
    for rep, e in table.items():
        ov = {faulty: {'faulty': True}}
        ov[rep] = dict(ov.get(rep, {}), faulty=False, part='spare')
        tests[f'B4 坏={faulty} 只换{rep}'] = (board('b4', **ov), W['singleLoop'], e, ['La'])
    tests[f'B4 坏={faulty} 原装置'] = (board('b4', **{faulty: {'faulty': True}}), W['singleLoop'], '0', ['La'])
js = """const M=require(process.argv[1]);const c=JSON.parse(require('fs').readFileSync(0,'utf8'));const r={};
for(const k in c){const t=c[k];const circ={devices:t.d,wires:t.w.map((x,i)=>({id:'w'+i,a:x[0],b:x[1]}))};r[k]=M.litCode(circ,t.ids);}console.log(JSON.stringify(r));"""
inp = json.dumps({k: {'d': v[0], 'w': v[1], 'ids': v[3]} for k, v in tests.items()})
game = json.loads(subprocess.run(['node', '-e', js, os.path.join(ROOT, 'B-电力实验室/src/model.js')], input=inp, capture_output=True, text=True, check=True).stdout)
bad = 0
for k, (ds, ws, expect, ids) in tests.items():
    mine = ''.join(str(lit(ds, ws)[i]) for i in ids)
    ok = mine == expect == game[k]
    bad += not ok
    print('通过' if ok else '不符', k, '规格预期', expect, '路径枚举', mine, '游戏模型', game[k])
# B5 唯一性：两次单开关测试能把候选区分开
def code(wn, sw):
    return ''.join(str(lit(board('double', SL={'closed': sw[0] == '1'}, SR={'closed': sw[1] == '1'}), W[wn])[i]) for i in ['LL', 'LR'])
for ver, truth in [('主案', 'leftMaster'), ('复验', 'rightMaster')]:
    rec = (code(truth, '01'), code(truth, '10'))
    match = [w for w in TT if (code(w, '01'), code(w, '10')) == rec]
    first = [w for w in TT if code(w, '01' if truth == 'leftMaster' else '10') == (rec[0] if truth == 'leftMaster' else rec[1])]
    print(f'B5 {ver}：只看现场那一条记录时说得通的接法 {first}；两条记录都对得上的只有 {match}', '通过' if match == [truth] and len(first) >= 2 else '不符')
    bad += not (match == [truth] and len(first) >= 2)
print('总计：', '全部通过' if not bad else f'{bad} 项不符'); sys.exit(1 if bad else 0)
