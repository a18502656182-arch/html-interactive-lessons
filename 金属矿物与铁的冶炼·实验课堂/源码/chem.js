/* 质量以 t、百分数以 0–100、时间以演示秒计。除显示外不舍入。 */
const PH=(()=>{
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), smooth=(a,b,x)=>{let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const ores=[['赤铁矿','Fe₂O₃',112/160,'铁'],['磁铁矿','Fe₃O₄',168/232,'铁'],['铝土矿','Al₂O₃',0,'铝'],['赤铜矿','Cu₂O',0,'铜'],['金红石','TiO₂',0,'钛'],['软锰矿','MnO₂',0,'锰']];
const mass=(ore,purity,grade)=>{const oxide=ore*purity/100,fe=oxide*ores[0][2];return {ore,oxide,fe,pig:fe*100/grade,grade,purity,gangue:ore-oxide}};
const parts=['赤铁矿','焦炭','热风','石灰石','高炉','铁水包','磁铁矿'];
function plant(s,t){
 const items=s.items,edges=s.edges, at=id=>items.find(o=>o.id===id), furnace=items.find(o=>o.k===4);
 const feed=items.filter(o=>edges.some(([a,b])=>a===o.id&&b===furnace?.id)),has=k=>feed.some(o=>o.k===k);
 const errors=[];if(!furnace)errors.push('添加高炉');if(!has(0)&&!has(6))errors.push('矿料接高炉');
 if(!has(1))errors.push('接入焦炭');if(!has(2))errors.push('接入热风');if(!has(3))errors.push('接入石灰石造渣');
 if(!edges.some(([a,b])=>a===furnace?.id&&at(b)?.k===5))errors.push('高炉接铁水包');
 let ore=0,fe=0;for(const o of feed)if([0,6].includes(o.k)){ore+=o.tons;fe+=o.tons*o.pct/100*ores[o.k===6?1:0][2]}
 if(ore>2000)errors.push('本批超出 2 000 t');if(ore&&!fe)errors.push('矿料不含有效成分');
 let pig=errors.length?0:fe*100/s.grade;
 return {ore,fe,pig,out:pig*smooth(3,12,t),errors,feed}
}
function solve(id,s,t){
 switch(id){
 case 'ore':{const [name,formula,f,metal]=ores[s.kind],total=s.purity*f;return {name,formula,metal,total,sample:total*smooth(0,8,t),purity:s.purity}}
 case 'atom':{const ok=s.hot&&s.co>=3,k=ok?smooth(2,7,t):0,n=+(k===1);return {ok,k,n,iron:2*n,gas:3*n,co:s.co-3*n,O:s.co+3,C:s.co,Fe:2,ox:1-n}}
 case 'kiln':{const hot=s.air&&s.coke,run=hot&&s.oreOn;return {hot,run,co:hot?smooth(0,3,t):0,ratio:run?smooth(3,10,t):0,slag:run&&s.lime,cut:s.cut}}
 case 'tap':{
 // 等截面、无补料、匀速排放，触及安全余量即停。相对高度为教学刻度。
 let out=Math.min(s.stock-15,s.rate*clamp(t-1,0,10)),left=s.stock-out;
 return {out,left,top:left+s.slag,slag:s.slag,flow:t>=1&&t<11&&s.rate>0&&left>15,stock:s.stock}}
 case 'yield':{let m=mass(s.ore,s.purity,s.grade);return {...m,batch:m.pig*smooth(0,10,t)}}
 case 'assay':{const max=ores[s.kind][2]*100,purity=s.iron/max*100,valid=purity<=100+1e-8;
 return {max,purity,valid,iron:s.iron,estimate:purity*smooth(0,8,t),formula:ores[s.kind][1]}}
 case 'line':return plant(s,t)
 }}
return {solve,ores,parts,mass,clamp,smooth}
})();
if(typeof module!=='undefined')module.exports=PH;
