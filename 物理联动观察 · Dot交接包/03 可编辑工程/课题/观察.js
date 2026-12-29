// 本例只用实体局部相机。若要展示不可直接观察的现象，自行实现独立的解释性视图并声明假设。
const num=(x,n=2)=>Number(x.toFixed(n)).toString()
function resetMicro(){}
function nextMicro(){}
function microDraw(){}
function microStatus(){return {mode:'局部相机'}}
