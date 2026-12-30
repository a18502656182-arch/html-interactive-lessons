import {mass} from './chem.js'
export const rangeTitle={cut:'剖开炉身',p:'演示位置',weight:'矿石质量',grade:'矿石中氧化铁',purity:'生铁中铁'}
export const condition=[[1000,80,96],[5000,76,98],[1000,90,96]]
export function calc(s){
 const {oxide,iron,pig}=mass(s),n=x=>Math.round(x*1000)/1000
 return ['折算氧化铁　'+n(oxide)+' t','理论得铁　'+n(iron)+' t','折合生铁　'+pig.toFixed(1)+' t'][s.row]+'<br>'+[
 s.weight+' × '+s.grade+'% = '+n(oxide),
 n(oxide)+' × 112 / 160 = '+n(iron),
 n(iron)+' ÷ '+s.purity+'% ≈ '+pig.toFixed(1)][s.row]+'（t）'
}
export function process(s,id){
 const p=s.p
 if(id===2)return [p<.17?'氧在谁身上？':p<.84?'跟着氧原子走':'氧到了哪里？','金环标出氧化铁中的氧。'+(p<.17?'点选一个，再拖动下方滑杆，看看它会和谁结合。':p<.84?'每个 CO 各得到一个氧。沿轨迹回拖，检查它的来源。':'3 个氧分别进入 3 个 CO₂。铁原子仍有 2 个，反应前后氧原子总数都是 6 个。'),'Fe₂O₃ + 3CO ⟶ 2Fe + 3CO₂<br>高温　·　蓝 Fe　红 O　灰 C']
 let cold=!s.heat
 let d=p<.2?['先通入 CO','先排尽装置内的空气，避免 CO 与空气混合后遇热发生爆炸。']:p<.75?(cold?['只通气，不加热','气泡表明气体通过。常温下没有明显反应，粉末仍为红棕色，石灰水保持澄清。']:p<.31?['高温加热','气体持续通过，氧化铁开始被还原。比较接下来粉末和石灰水的变化。']:['两处现象','红棕色粉末逐渐变黑，生成的 CO₂ 使澄清石灰水变浑浊。仅凭黑色不能认定产物是纯铁。']):p<.976?(cold?['对照组继续通气','在相同演示位置比较两组，气泡能否证明一定生成了 CO₂？']:['停热，继续通气','冷却过程中继续通 CO，防止灼热的铁重新被氧化。']):['停止通气',cold?'对照组中粉末和石灰水都无明显变化，尾气仍需处理。':'冷却后再停止通 CO。黑色粉末和浑浊的石灰水保留下来。']
 if(s.v===3)d=['尾气去了哪里？','石灰水不能除去 CO。未反应的 CO 有毒且可燃，须密闭收集并交专业人员处理。']
 d[2]=s.v===3?'收集剩余 CO，防止污染空气':cold?'常温对照　·　仅通 CO':s.v===2?'CO₂ + Ca(OH)₂ ⟶ CaCO₃↓ + H₂O':'Fe₂O₃ + 3CO ⟶ 2Fe + 3CO₂<br>反应条件为高温'
 return d
}
