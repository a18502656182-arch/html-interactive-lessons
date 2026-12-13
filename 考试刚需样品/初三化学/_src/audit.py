"""Independent checks on bank.json and on the data embedded in the distributed file."""
import re,math,itertools,json,collections
from pathlib import Path
D=Path(__file__).resolve().parent
B=json.loads((D/'bank.json').read_text('utf8'))
page=(D.parent/'离子工坊.html').read_text('utf8')
assert json.JSONDecoder().raw_decode(page.split('const BANK=',1)[1])[0]==B
E=B['elements'];S=B['substances'];I=B['ions']
pairs='氢H 氦He 锂Li 铍Be 硼B 碳C 氮N 氧O 氟F 氖Ne 钠Na 镁Mg 铝Al 硅Si 磷P 硫S 氯Cl 氩Ar 钾K 钙Ca 锰Mn 铁Fe 镍Ni 铜Cu 锌Zn 银Ag 锡Sn 碘I 钡Ba 铂Pt 金Au 汞Hg 铅Pb'
assert {k:v['name'] for k,v in E.items()}=={v[1:]:v[0] for v in pairs.split()}
values=dict(Na=1,K=1,Mg=2,Ca=2,Ba=2,Zn=2,Cu=2,Al=3,Fe=3,FeII=2,O=-2,Cl=-1,OH=-1,NO3=-1,SO4=-2,CO3=-2,NH4=1,C=4)
for x in B['valences']:assert values[x['id']]==x['value'] and x['ref']
def atoms(f):
 tokens=re.findall(r'[A-Z][a-z]?|[()]|[1-9]\d*',f)
 assert ''.join(tokens)==f
 def parse():
  total=collections.Counter()
  while tokens and tokens[0]!=')':
   key=tokens.pop(0)
   if key=='(':
    qty=parse();assert tokens.pop(0)==')'
   else:
    assert key in E,key
    qty={key:1}
   scale=int(tokens.pop(0)) if tokens and tokens[0].isdigit() else 1
   for k,v in qty.items():total[k]+=v*scale
  return total
 out=parse();assert not tokens;return out
inside={'OH':[-2,1],'NO3':[5,-2],'SO4':[6,-2],'CO3':[4,-2],'NH4':[-3,1]}
def summed(f,states):
 nums=list(atoms(f).values());assert len(nums)==len(states)
 return sum(a*b for a,b in zip(nums,states))
for k,d in I.items():
 assert d['value']==values[k] and d['ref']
 assert d['group']==(k in inside)
 if d['group']:assert summed(d['body'],inside[k])==d['value']
 else:assert d['body'] in E
spec={'H2O':(104.5,'V 形',2),'CO2':(180,'直线形',4),'CH4':(109.47122,'正四面体形',4),'NH3':(107.8,'三角锥形',3),'H2':(None,'双原子分子',1),'O2':(None,'双原子分子',2)}
assert {f for f,s in S.items() if s.get('model')}==set(spec)
for f,d in S.items():
 assert d['ref'] and d['name']
 if d.get('pair'):
  a,b=[I[k] for k in d['pair']]
  i,j=a['value'],b['value'];assert i>0>j
  g=math.gcd(i,j);x,y=-j//g,i//g
  assert max(x,y)<=3 and math.gcd(x,y)==1
  def unit(z,k):return z['body'] if k==1 else ('('+z['body']+')' if z['group'] else z['body'])+str(k)
  assert f==unit(a,x)+unit(b,y),f
  assert not d.get('model')
  total=x*i+y*j
 else:total=summed(f,d['states'])
 assert total==0,f
 line=f'{f:12s}  sum={total}'
 if f in spec:
  deg,shape,n=spec[f];m=d['model'];p=m['sites']
  assert collections.Counter(m['atoms'])==atoms(f) and len(p)==len(m['atoms'])
  assert m['shape']==shape and sum(b[2] for b in m['bonds'])==n
  assert [(a,b) for a,b,_ in m['bonds']]==[(0,k) for k in range(1,len(p))]
  u=[[x-y for x,y in zip(z,p[0])] for z in p[1:]]
  assert max(math.hypot(*a) for a in u)-min(math.hypot(*a) for a in u)<1e-6
  measured=[]
  for a,b in itertools.combinations(u,2):
   t=sum(x*y for x,y in zip(a,b))/math.hypot(*a)/math.hypot(*b)
   angle=math.degrees(math.acos(max(-1,min(t,1))))
   assert abs(angle-deg)<.01 and abs(angle-m['angle'])<.01
   measured.append(round(angle,3))
  if f=='NH3':
   assert max(q[1] for q in p[1:])<p[0][1]
  if f=='CH4':
   assert math.dist(p[0],[sum(v)/4 for v in zip(*p[1:])])<1e-7
  line+=' '+shape+' '+str(measured)
 print(line)
aliases={a['id']:a['f'] for a in B['aliases']}
assert aliases==dict(干冰='CO2',生石灰='CaO',消石灰='Ca(OH)2',熟石灰='Ca(OH)2',烧碱='NaOH',火碱='NaOH',苛性钠='NaOH',纯碱='Na2CO3',苏打='Na2CO3',小苏打='NaHCO3')
sets={'pair':E,'symbol':E,'model':spec,'build':[k for k,v in S.items() if v.get('pair')],'value':[q['id'] for q in B['valences']],'alias':aliases}
levels=0
for pack in B['packs']:
 for mode in pack['modes']:
  levels+=len(mode['levels'])
  assert set(itertools.chain(*mode['levels']))==set(sets[mode['id']])
  assert all(len(set(q))==len(q)>0 for q in mode['levels'])
print('OK',len(S),'neutral formulas,',len(E),'element symbols,',len(I),'ions,',len(aliases),'aliases,',levels,'levels')
