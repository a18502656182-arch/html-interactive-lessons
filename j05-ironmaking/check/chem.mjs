import {mass} from '../src/chem.js'
import assert from "node:assert/strict"
for(const [w,g,p,y] of [[1000,80,96,'583.3'],[5000,76,98,'2714.3'],[1000,90,96,'656.3']]){
 let m=mass({weight:w,grade:g,purity:p})
 assert.equal(m.pig.toFixed(1),y);console.log(w,g,p,m)
}
for(let weight=100;weight<=5000;weight+=100)for(let grade=0;grade<=100;grade++)for(let purity=94;purity<=98;purity++){
 let m=mass({weight,grade,purity})
 assert(Math.abs(m.pig*purity/100-weight*grade/100*.7)<1e-8)
 assert(Math.abs(m.iron+m.oxygen+m.gangue-weight)<1e-8)
}
function sum(side){let out={};for(let [n,f] of side)for(let [,k,count] of f.matchAll(/([A-Z][a-z]?)(\d*)/g))out[k]=(out[k]||0)+n*(Number(count)||1);return out}
for(let [a,b] of [[[[1,'C'],[1,'O2']],[[1,'CO2']]],[[[1,'CO2'],[1,'C']],[[2,'CO']]],[[[1,'Fe2O3'],[3,'CO']],[[2,'Fe'],[3,'CO2']]],[[[1,'CO2'],[1,'CaO2H2']],[[1,'CaCO3'],[1,'H2O']]]]){assert.deepEqual(sum(a),sum(b));console.log(sum(a))}
console.log('25,250 组质量守恒、4 式原子守恒通过')
