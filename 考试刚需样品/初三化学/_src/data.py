import math,json
from pathlib import Path
data={'sources':{
'standard':'教育部《义务教育化学课程标准（2022年版）》主题 3 物质的组成与结构、主题 2 物质的性质与应用。要求理解符号与组成、常见化合价等，未据此声称全部表项必须背诵。https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020230605524875861384.pdf',
'text':'人民教育出版社、课程教材研究所编著《义务教育教科书 化学 九年级》按2022课标修订。上、下均指印刷页码。核对本链接 https://github.com/NBrangerF/China-Textbook-New/tree/main/初中/化学/人教版',
'E':'上74 表3-3 符号与名称','V':'上98–100 表4-3 常见元素和根的化合价、化合价代数和及化学式推求；上67、70 离子；上96 离子化合物的化学式表示最简比','M':'上96–98 物质组成的表示。键角为拓展观察，不作中考考点要求。','G':'https://openstax.org/books/chemistry-atoms-first/pages/4-6-molecular-structure-and-polarity','A':'https://chem.libretexts.org/Courses/Bennington_College/Chemistry_-_An_Integrated_Approach_%28Bullock%29/04%3A_Elements_and_Compounds_%28or_Twenty_Million_Dishes_%28and_Counting%29_from_Only_Ninety_Ingredients_%29/4.6%3A_Interpreting_Electron_Dot_Structures'},
'elements':{},'ions':{},'substances':{},'packs':[]}
for s in 'H氢 O氧 C碳 N氮 Na钠 Mg镁 Al铝 Ca钙 K钾 Cl氯 S硫 Fe铁 Cu铜 Ag银 Zn锌 Ba钡 P磷 Si硅 Mn锰 Hg汞 F氟 I碘 He氦 Ne氖 Ar氩 Li锂 Be铍 B硼 Ni镍 Sn锡 Pt铂 Au金 Pb铅'.split():
 data['elements'][s[:-1]]={'name':s[-1],'ref':'E'}
for sym,n,v in [('Na','钠',1),('K','钾',1),('Mg','镁',2),('Ca','钙',2),('Zn','锌',2),('Cu','铜',2),('Ba','钡',2),('Al','铝',3),('Fe','铁',3),('FeII','亚铁',2),('O','氧',-2),('Cl','氯',-1),('OH','氢氧根',-1),('NO3','硝酸根',-1),('SO4','硫酸根',-2),('CO3','碳酸根',-2),('NH4','铵根',1)]:
 data['ions'][sym]=dict(name=n,body=sym.replace('II',''),value=v,group=len(n)>2 or n=='铵根',ref='V')
S=data['substances']
for row in '''Ca(OH)2 氢氧化钙 Ca OH 下72、75 熟石灰 消石灰
NaCl 氯化钠 Na Cl 上97
MgCl2 氯化镁 Mg Cl 下12
CaO 氧化钙 Ca O 上121 生石灰
NaOH 氢氧化钠 Na OH 下71、73 烧碱 火碱 苛性钠
CaCl2 氯化钙 Ca Cl 下75
Na2CO3 碳酸钠 Na CO3 下78–79 纯碱 苏打
KNO3 硝酸钾 K NO3 下40
Na2SO4 硫酸钠 Na SO4 下75
CaCO3 碳酸钙 Ca CO3 下78
Mg(OH)2 氢氧化镁 Mg OH 下77
NH4Cl 氯化铵 NH4 Cl 下78
(NH4)2SO4 硫酸铵 NH4 SO4 上102
Al2O3 氧化铝 Al O 下10
FeCl3 氯化铁 Fe Cl 下69
FeCl2 氯化亚铁 FeII Cl 下12
BaSO4 硫酸钡 Ba SO4 下81
CuSO4 硫酸铜 Cu SO4 上119'''.splitlines():
 f,name,x,y,ref,*aliases=row.split()
 S[f]={'name':name,'pair':[x,y],'ref':[ref,'V'],'aliases':aliases}
assembly=list(S)
S['NaHCO3']=dict(name='碳酸氢钠',states=[1,1,4,-2],ref=['下78–80','V'],aliases=['小苏打'])
def model(f,n,states,ref,shape,sites,bonds,angle=None):
 S[f]=dict(name=n,states=states,ref=[ref,'M','G','A'],aliases=[],model=dict(shape=shape,sites=sites,bonds=bonds,angle=angle))
a=math.radians(104.5/2)
model('H2O','水',[1,-2],'上96','V 形',[[0,.23,0],[-math.sin(a),.23-math.cos(a),0],[math.sin(a),.23-math.cos(a),0]],[[0,1,1],[0,2,1]],104.5)
model('CO2','二氧化碳',[4,-2],'上138','直线形',[[0,0,0],[-1.19,0,0],[1.19,0,0]],[[0,1,2],[0,2,2]],180)
S['CO2']['aliases']=['干冰']
model('CH4','甲烷',[-4,1],'上139、171','正四面体形',[[0,0,0]]+[[k*.69 for k in pt] for pt in [(1,1,1),(-1,-1,1),(1,-1,-1),(-1,1,-1)]],[[0,j,1] for j in range(1,5)],109.47)
h=math.sqrt((math.cos(math.radians(107.8))+.5)/1.5);r=math.sqrt(1-h*h)
model('NH3','氨气',[-3,1],'上58、124','三角锥形',[[0,.19,0]]+[[r*math.sin(i*math.tau/3),.19-h,r*math.cos(i*math.tau/3)] for i in range(3)],[[0,j,1] for j in range(1,4)],107.8)
for f,n,order,d in [('H2','氢气',1,.45),('O2','氧气',2,.61)]:model(f,n,[0],'上59–60','双原子分子',[[-d,0,0],[d,0,0]],[[0,1,order]])
for f,atoms in zip(['H2O','CO2','CH4','NH3','H2','O2'],['OHH','COO','CHHHH','NHHH','HH','OO']): S[f]['model']['atoms']=atoms
def mode(kind,label,desc,img,levels,sec=0):
 return dict(id=kind,title=label,desc=desc,img=img,seconds=sec,levels=levels)
def chunk(l,n):return [l[j:j+n] for j in range(0,len(l),n)]
els=list(data['elements'])
data['valences']=[]
for k in ['Na','Mg','Al','Ca','K','Ba','OH','NO3','SO4','CO3','NH4','Zn','FeII','Fe','Cu','Cl','O']:
 q=data['ions'][k]
 hint={'FeII':'氯化亚铁中的铁','Fe':'氯化铁中的铁','Cu':'硫酸铜中的铜','Cl':'氯化钠中的氯','O':'氧化钙中的氧'}.get(k,q['name'])
 data['valences'].append(dict(id=k,prompt=hint,symbol=q['body'],value=q['value'],ref='V'))
data['valences'].append(dict(id='C',prompt='二氧化碳中的碳',symbol='C',value=4,ref='上99、152'))
data['aliases']=[dict(id=n,f=f,ref=s['ref']) for f,s in S.items() for n in s['aliases']]
data['packs']=[
 dict(title='常见元素',modes=[mode('pair','元素配对','连接元素符号与名称','pair',chunk(els[:32],4)+[[els[-1],'Pt','Sn','Ni']]),mode('symbol','符号闪测','识别正确的元素符号','vial',chunk(els,11),10),mode('model','分子观测','旋转球棍，辨认化学式','atom',[['H2O','CO2','O2','H2','CH4','NH3']])]),
 dict(title='化合价与化学式',modes=[mode('build','离子拼装','调节下标，合成化学式','cubes',chunk(assembly,6)),mode('value','化合价扫描','判断元素和原子团的价','vial',chunk([x['id'] for x in data['valences']],6)),mode('alias','俗名速判','限时匹配物质与化学式','clock',chunk([x['id'] for x in data['aliases']],5),8)])]
data['brand']=dict(title='离子工坊',tagline='初三化学',theme='未来实验室',latin='I O N　 F O R G E',store='ion-lab.chem.v1')
S['CO2']['aliasName']='固态二氧化碳'
data['sources']['notes']='化合物中按常见价核算。CH4 中 H 取 +1，按代数和为零得碳为 −4，此处仅做数据校验。单质中各元素为 0 价。原子团的内部代数和为该团的带符号电荷数，不能要求单个离子为零。'
for q in data['valences']:
 if q['id'] in ('FeII','Fe','Cu','Cl','O'):q['ref']='V；'+S[{'FeII':'FeCl2','Fe':'FeCl3','Cu':'CuSO4','Cl':'NaCl','O':'CaO'}[q['id']]]['ref'][0]
Path(__file__).with_name('bank.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n','utf8')
