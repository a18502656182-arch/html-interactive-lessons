const P=require('./chem.js'),a=require('node:assert/strict'),s=P.solve;
let count=0;function eq(x,y){a(Math.abs(x-y)<1e-7,x+' ≠ '+y);count++}
let m=P.mass(1000,80,96);eq(m.oxide,800);eq(m.fe,560);eq(+m.pig.toFixed(1),583.3);
eq(+P.mass(5000,76,98).pig.toFixed(1),2714.3);eq(P.mass(108,80,96).pig,63);
eq(s('assay',{kind:0,iron:63},8).purity,90);a(!s('assay',{kind:0,iron:71},8).valid);
for(let i=0;i<=100;i++){
 for(let kind=0;kind<6;kind++)eq(s('ore',{kind,purity:i},8).sample,P.ores[kind][2]*i)
 for(let hot of [0,1])for(let co=0;co<=6;co++){
 let v=s('atom',{co,hot},i/10);eq(v.ox*2+v.iron,2);eq(v.co+v.gas,co);eq(v.ox*3+v.co+v.gas*2,co+3);eq(v.n,+(hot&&co>=3&&i>=70))}
 for(let rate of [0,1,5,10]){let v=s('tap',{rate,stock:75,slag:20},i*.12);eq(v.top-v.left,20);eq(v.left+v.out,75);a(v.left>=15)}
 let u=P.mass(1000,i,97);eq(u.pig*.97,u.fe);eq(u.gangue+u.oxide,1000)
}
for(let air of [0,1])for(let coke of [0,1])for(let oreOn of [0,1])eq(s('kiln',{air,coke,oreOn},12).ratio,air*coke*oreOn);
let l={items:Array.from({length:6},(_,k)=>({k,id:k,tons:1000,pct:80})),edges:[[0,4],[1,4],[2,4],[3,4],[4,5]],grade:96};eq(s('line',l,12).out,m.pig);l.items[0].k=6;eq(s('line',l,12).fe,800*168/232);l.edges.pop();eq(s('line',l,12).out,0)
console.log('断言通过',count,'教材 p.18 / p.23，守恒、边界、连接与反例')
