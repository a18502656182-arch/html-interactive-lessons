function model(){[()=>acids(setScene(0,9.33,5.65,2.14,-.14,.19)),()=>oxidize(setScene(0,9.17,5.56,2,.24,.39),true,['Cu','Mg','Au'][v]),gas,swap][k]()}
function gas(){
 let o=setScene(0,11.22,6.39,2.52,-.12,.22),ms=['Mg','Zn','Fe'],limit=i=>v?10:650/[24,65,56][i],f=(t,i)=>min(limit(i),t*[90,41,14][i])
 for(let i=0;i<3;i++){let x=-4.13+i*1.91,a=vial(o,x,.27,0,.809,2.18,'plain');plate(o,x,0,1.87,2.13)
 fluid(a,.75,.97);bed(a,.48,.14,30,palette[ms[i]],.13);fizz(a,1.09,t=>f(t,i)/limit(i))
 cy(a,rubber,0,2.17,0,.799,.18);cy(a,brass,0,2.39,0,.166,.32)
 cy(a,glassMat(.17),0,3.58,0,.54,2.31);hoop(a,steel,0,4.73,0,.54,.034)
 let piston=group(a);cy(piston,navy,0,0,0,.517,.13);cy(piston,steel,0,.34,0,.091,.68);cy(piston,brass,0,.69,0,.306,.083)
 for(let j=0;j<11;j++)box(a,navy,-.15,2.55+j*.189,.532,j%5?.134:.31,.02,.012)
 panel(a,0,.38,.845,cn[ms[i]]+' '+ms[i],navy,1.61)
 act(t=>piston.position.y=2.57+f(t,i)/30*1.89);runPart(piston,cn[ms[i]],0,0,0,-39,-36)}
 let g=chart(o,3,2.48,-.16,4.25,3.03,ms,(t,i)=>f(t,i)/30,'氢气 / 0–30 mmol');select(g,'集气曲线','点按改变限量物质。')
 for(let d of [-1,1])cy(o,steel,3+d*1.54,.5,-.16,.13,1)
 focus('读活塞',[-2.31,3.77,0],.56,.04,.14);extra.rows=t=>ms.map((s,i)=>[cn[s],f(t,i).toFixed(2)+' mmol']);extra.note=t=>v?'盐酸等量且完全反应，三条线最后重合在 10 mmol。':'各取 0.65 g 金属。先看快慢，再比较终值，铁的产氢量会超过锌。'
}
function swap(){
 let o=setScene(0,9,5.6,1.97,-.28,.32)
 if(v===1){metalBath(o,'Fe','Cu',true);extra.more='Fe + CuSO₄ → FeSO₄ + Cu';return}
 let a=vial(o,-1,0,0,1.7,3.48);fluid(a,1.632,2.17)
 let slab=box(a,v?cu:iron,0,1.71,0,.93,2.98,.216,.06);fizz(a,2.26,t=>v?0:t,85,1.45)
 act(t=>{slab.rotation.z=.31;slab.position.y=1.76+.8*(1-ease(t,0,.18));slab.scale.x=v?1:1-.6*t})
 select(bottle(o,2.51,0,0,1.01,3.8,'稀盐酸','HCl'),'试剂','换一组反应。');runPart(slab,'浸入',1.3);exchange(v?'Cu':'Zn','H',t=>v?0:t);focus('看表面',[-1,1.84,0],.47);extra.rows=t=>[['金属',v?'铜':'锌'],['结果',v?'不反应':t>.11?'Zn + 2HCl → ZnCl₂ + H₂↑':'观察气泡']]
}
