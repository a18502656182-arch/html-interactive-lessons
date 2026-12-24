const fs=require('fs'),assert=require('assert'),txt=fs.readFileSync('physics.js','utf8');
const {abs,sin,cos,sqrt,PI,exp}=Math,TAU=PI*2,lerp=(a,b,t)=>a+(b-a)*t,f=(a,d=2)=>a.toFixed(d);
let {calc,def,aux}=eval('(()=>{'+txt.slice(txt.indexOf('const N='))+';return {calc,def,aux}})()');
let checked=0,max=0;
for(let i=0;i<6;i++){let [,,lo,hi,step]=def[i].param;for(let k=0;k<=Math.round((hi-lo)/step);k++)for(let z of [aux[i][2],aux[i][3],aux[i][5]])for(let o of [0,1])for(let j=0;j<=200;j++){
let p=lo+k*step,u=j/200,r=calc(i,u,p,o,z);for(let v of Object.values(r))assert(Number.isFinite(v));
if(j===0||j===200||[80,120].includes(j))continue;
let t=1e-6,prev=calc(i,u-t,p,o,z),next=calc(i,u+t,p,o,z),slope=k=>(next[k]-prev[k])/(2*t*r.T);
function near(x,y){max=Math.max(max,Math.abs(x-y));assert(Math.abs(x-y)<1e-5);checked++}
if(i===0||i===4)near(-slope('a'),r.b);
if(i===1){near(-10*slope('B')/p,r.a);near(o*r.a,r.b)}
if(i===2)near(-r.s*p*slope('a'),r.b);
if(i===3){near(-200*z*slope('pos'),r.a);near(2*r.b*r.b,(o?0:r.a*r.b))}
if(i===5){near(slope('b'),r.vs);near(slope('a'),r.vf);if(r.b<1.2)near(z*slope('vs'),z*9.81-r.vs*p)}
}
}
console.log('crosschecks',checked,'max error',max);
