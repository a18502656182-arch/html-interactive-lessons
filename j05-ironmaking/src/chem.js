// Dimensionless demonstration timeline, no measured kinetic data.
export function reaction({p,heat}){
 const step=(a,b)=>{let u=Math.max(0,Math.min(1,(p-a)/(b-a)));return u*u*(3-2*u)}
 return heat?{heat:step(.2,.215)*(1-step(.741,.75)),red:step(.227,.704),cloud:step(.31,.735)}:{heat:0,red:0,cloud:0}
}
export const trackingPosition=r=>.17+.67*r.red
export function mass({weight,grade,purity}){
 const oxide=weight*grade/100,iron=oxide*112/160,pig=iron*100/purity
 return {oxide,iron,pig,other:pig-iron,gangue:weight-oxide,oxygen:oxide-iron}
}
export const stages=['全景','装料','鼓风','还原','分层']
export const furnace=[
 ['高炉里的两股流','炉料从上往下走，热气从下往上升。沿着两条路线，找一找铁水在哪里出现。',''],
 ['三种炉料','铁矿石提供铁元素，焦炭供热并参与生成 CO，石灰石帮助把二氧化硅等杂质转成炉渣。','红褐色矿石　黑色焦炭　浅色石灰石'],
 ['热风送入炉内','热空气中的氧气使焦炭燃烧放热。二氧化碳再与炽热的碳反应，生成一氧化碳。','C + O₂ ⟶ CO₂　（点燃）<br>CO₂ + C ⟶ 2CO　（高温）'],
 ['氧化铁失去氧','上升的 CO 在高温下把铁从氧化铁里还原出来。铁吸收碳等元素，熔融后向下滴落。','Fe₂O₃ + 3CO  ⟶  2Fe + 3CO₂<br>反应条件为高温'],
 ['渣铁为何分层？','熔融炉渣和铁水难以互溶。炉渣密度较小，浮在铁水上方。分别查看两个出口，哪一个通向铁水包？','']
]
