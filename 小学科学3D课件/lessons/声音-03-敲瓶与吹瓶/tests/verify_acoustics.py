#!/usr/bin/env python3
"""独立核对：不用课件里的公式写法，改用数值积分与逐点扫描，确认课件给孩子看的每条结论。"""
import math, json, subprocess, os
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = "const M=require(process.argv[1]);const X=[...Array(47)].map((_,i)=>.04+i*.02);console.log(JSON.stringify({X,tap:X.map(M.tap),blow:X.map(M.blow),P:M.PRESET,N:M.NOTE,SLOW:M.SLOW}))"
D = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(B, 'src/model.js')]))
C = json.load(open(os.path.join(B, 'data/lesson.json'), encoding='utf-8')); n = [0, 0]
def ck(name, ok, info=''):
    n[0 if ok else 1] += 1; print(('  ✓ ' if ok else '  ✗ ') + name, info)
R, H, SH, wall, rho = .03, .144, .179, .0025, 2500.
def tap(x):   # 能量法：弯曲刚度不变，动能 = 玻璃 + 随壁振动的水（逐层积分振型平方）
    N = 4000; dz = SH / N; g = w = 0
    for i in range(N):
        z = (i + .5) * dz; s = math.sin(math.pi * z / SH) ** 2 * dz; g += rho * wall * 1.25 * s
        if z < x * H: w += 1000 * R / 2 * s
    return 1590 * math.sqrt(g / (g + w))
def blow(x):  # 弹簧振子法：瓶颈空气当质量，瓶身空气当弹簧
    c, d = 343., 1.2; A = math.pi * .012 ** 2; Leff = .04 + 1.4 * .012; N = 4000; V = math.pi * R * R * H * (1 - x)
    for i in range(N): r = R + (.012 - R) * (i + .5) / N; V += math.pi * r * r * .035 / N
    return math.sqrt(d * c * c * A * A / V / (d * A * Leff)) / 2 / math.pi
et = max(abs(tap(x) / f - 1) for x, f in zip(D['X'], D['tap'])); eb = max(abs(blow(x) / f - 1) for x, f in zip(D['X'], D['blow']))
ck('敲：能量法与课件一致', et < .002, f'最大偏差 {et:.2%}'); ck('吹：弹簧振子法与课件一致', eb < .002, f'最大偏差 {eb:.2%}')
ck('敲：水越多声音越低（全程单调）', all(a > b for a, b in zip(D['tap'], D['tap'][1:]))); ck('吹：水越多声音越高（全程单调）', all(a < b for a, b in zip(D['blow'], D['blow'][1:])))
S = D['P']['stairs']; T = [tap(x) for x in S]; W = [blow(x) for x in S]; st = {s['id']: s for s in C['steps']}
ck('猜敲答案', st['guess-tap']['answer'] == T.index(max(T))); ck('猜吹答案', (st['guess-blow']['answer'] == 1) == (W.index(max(W)) == 4))
ck('两种顺序正好相反', sorted(range(5), key=lambda i: -T[i]) == sorted(range(5), key=lambda i: W[i]))
gap = lambda a: min(abs(1200 * math.log2(p / q)) for p, q in zip(a, a[1:])); ck('相邻瓶子听得出差别（≥100 音分）', gap(T) >= 100 and gap(W) >= 100, f'敲 {gap(T):.0f}，吹 {gap(W):.0f}')
ck('敲的音阶准（±5 音分）', all(abs(1200 * math.log2(tap(x) / D['N'][str(5 - i)])) < 5 for i, x in enumerate(D['P']['scale'])))
ck('吹的音阶准（±5 音分）', all(abs(1200 * math.log2(blow(x) / f)) < 5 for x, f in zip(D['P']['blowScale'], [261.63, 293.66, 329.63, 349.23, 392])))
sc = D['P']['scale']; m = C['tune']['notes']; a = [tap(sc[5 - k]) for k in m]; b = [blow(sc[5 - k]) for k in m]; sg = lambda u: [(q > p) - (q < p) for p, q in zip(u, u[1:])]
ck('同一水位换成吹，旋律走向处处相反', sg(a) == [-x for x in sg(b)]); ck('曲谱与节拍等长', len(m) == len(C['tune']['beats']))
f = [x / D['SLOW'] for x in (T[0], T[4], W[0], W[4])]; ck('慢动作肉眼跟得上，不构成闪烁（≤4 次/秒）', max(f) <= 4, ' '.join(f'{x:.2f}' for x in f))
ck('倒水：瓶里共鸣音升高', blow(.92) > blow(.08), f'{blow(.08):.0f} → {blow(.92):.0f}'); print(f'声学核对：{n[0]} 通过，{n[1]} 失败'); raise SystemExit(n[1] > 0)
