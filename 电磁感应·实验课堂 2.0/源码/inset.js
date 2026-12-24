function overview(){
let mini=el('canvas',{width:442,height:212,id:'inset','aria-label':'特写时的整体位置示意图'}),g=mini.getContext('2d');document.body.append(mini);
let last;
return function(r){
const on=focus&&!shotMode&&innerWidth>=980&&innerHeight>620&&K.labelsOn;mini.style.display=on?'block':'none';if(!on)return;
let snap=idx+':'+r.u+':'+r.o+':'+r.p;if(snap===last)return;last=snap;
g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,221,106);
g.font='12px "Microsoft YaHei"';g.fillStyle=C.mid;g.fillText('全景示意 · '+['磁铁位置','两环通断','原电流与副电压','回路面积','俯视线圈','两侧落距'][idx],13,20);
let ln=(a,b,c=C.mid,z=1.7)=>stroke(g,[a,b],c,z),rect=(x,y,w,h,c,fill)=>{if(fill){g.fillStyle=c;g.fillRect(x,y,w,h)}else{g.strokeStyle=c;g.lineWidth=1.5;g.strokeRect(x,y,w,h)}};
if(idx===0){ln([14,88],[205,88]);for(let j=0;j<13;j++)ln([42+j*3,40],[42+j*3,78],C.c1);let x=111+r.x*21;rect(x-25,50,25,17,r.o?C.c2:C.c1,1);rect(x,50,25,17,r.o?C.c1:C.c2,1);disk(g,x,58,2.6,C.txt)}
if(idx===1){for(let j=0;j<2;j++){let gap=(!r.o&&j===1)?.25:0;g.beginPath();g.arc(j*100+60,63,26,-PI/2+gap,1.5*PI-gap);g.strokeStyle=j&&!r.o?C.mid:C.c1;g.lineWidth=3;g.stroke();if(!j||r.o)disk(g,60+j*100,63,abs(r.a)*r.p*1.8,C.c2)}}
if(idx===2){ln([16,64],[204,64],C.mid,12);for(let j=0;j<2;j++){let q=j?r.b/(r.p*PI/.8/2):r.a/2,x=58+j*100,c=j?C.c1:C.c2;for(let k=-6;k<=6;k++)ln([x+k*4,48],[x+k*4,79],c,2.6);ln([x,37],[x+31*q,37],c,2);disk(g,x+31*q,37,2.8,c)}}
if(idx===3){for(let y of [41,86])ln([20,y],[199,y]);ln([26,41],[26,r.o?65:86],C.mid,3);let x=52+130*r.h;rect(26,41,x-26,45,K.dark?'#4fb8ff44':'#1f62c932',1);ln([x,35],[x,93],C.c1,4)}
if(idx===4){for(let s of [-1,1])rect(99+74*s,36,22,55,s*r.s<0?C.c1:C.c2,1);ln([110-30*sin(r.q),63-30*cos(r.q)],[110+30*sin(r.q),63+30*cos(r.q)],C.c1,4);ln([110,63],[110+30*cos(r.q),63-30*sin(r.q)],C.c3,2);disk(g,110,63,3,C.txt)}
if(idx===5)for(let j of [0,1]){let x=62+97*j;rect(x-14,33,28,63,C.mid);rect(x-9,36+40*(j?r.b:r.a),18,9,j?C.c1:C.c2,1)}
}}
const drawInset=overview();

