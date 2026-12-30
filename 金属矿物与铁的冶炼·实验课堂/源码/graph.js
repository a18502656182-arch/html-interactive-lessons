const WHY={'起始铁层':'同速排放且未触及余量时，初始多出的铁仍留在炉内。','炉渣厚度':'出铁时熔渣不流出，改变其厚度只改变上表面位置。','出铁速率':'同一时间内流出的铁越多，剩余铁层越薄，最低保留 15 格。','矿石质量':'成分不变，产量与矿石质量正相关。','氧化铁含量':'含量越高，同量矿石能提供的铁越多。','生铁含铁量':'铁的质量固定，折算的生铁质量与含铁量成反比。','样品含铁量':'同种氧化物的含铁比例固定。','高温':'没有高温，本模型不发生还原。','CO 个数':'每份氧化铁完全还原需要三份 CO。','主成分占比':'铁元素的质量分数等于主成分占比乘以该成分中铁的质量分数。'};
const GRAPH={
 init(){
 $('#gRec').onclick=()=>REC.add();$('#gBase').onclick=()=>{let p=APP.pane;p.base=p.base?null:clone(p.S);this.reset()};
 $('#gSweep').onclick=()=>{let p=APP.pane;p.sweep=!p.sweep;this.reset()};
 $('#dialBox').onclick=()=>this.zoom();
 let c=$('#graph'),move=e=>{let p=APP.pane,d=this.axis(p),r=c.getBoundingClientRect(),u=PH.clamp((e.clientX-r.x-39)/(r.width-50),0,1);p.playing=false;
 if(!d)APP.setT(u*p.dur);else p.set({[d.k]:Math.round((d.a+(d.b-d.a)*u)/d.s)*d.s})};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);move(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))move(e)}
 },
 axis(p){return p.sweep&&p.les.params(p.S).find(q=>q.k===p.les.plot[5])},
 reset(){let p=APP.pane,[u,a,n,b,n2]=p.les.plot,d=this.axis(p);$('.gname').textContent=n+' / '+u;$('.legend').innerHTML='<span style="--c:#ba5522">'+n2+'</span>'+(p.base?'<span class="d">基准</span>':'');$('#gSweep').textContent=d?'看时间':'看'+(p.les.params(p.S).find(q=>q.k===p.les.plot[5])?.n||'条件');$('#gSweep').hidden=!p.les.plot[5];$('#gBase').textContent=p.base?'清基准':'设基准';this.dirty=true},
 draw(c=$('#graph'),p=APP.pane,opt){
 let [x,w,h]=opt?.ctx||fit(c);if(!w||!h)return;
 const [u,a,n,b,n2,key,scale]=p.les.plot, d=opt?null:this.axis(p),m=p.m(),ink=opt?.ink||css('--ink2'),col=['#19988d','#d77834'];
 if(!opt){this.dial($('#dial'),p);if($('#meterLarge'))this.dial($('#meterLarge'),p,true);if(APP.mask)return}
 const lo=d?d.a:0,hi=d?d.b:p.dur,now=d?p.S[d.k]:p.t,px=v=>39+(w-51)*(v-lo)/(hi-lo);
 let max=1,data=[p.S,...(p.base?[p.base]:[])].map(s=>Array.from({length:81},(_,i)=>{let k=lo+(hi-lo)*i/80,v=p.les.meas(d?{...s,[d.k]:Math.round(k/d.s)*d.s}:s,d?p.t:k);max=Math.max(max,v[a],v[b]);return [k,v[a],v[b]]}));
 max=Math.ceil(max/Math.pow(10,Math.floor(Math.log10(max)))*2)/2*Math.pow(10,Math.floor(Math.log10(max)));
 let py=v=>h-24-(h-45)*v/max;
 x.font=(opt?.fs||11)+'px KS, sans-serif';x.lineWidth=1;x.fillStyle=ink;
 for(let i=0;i<=4;i++){let v=max*i/4,y=py(v);x.strokeStyle=opt?.line||css('--line');x.beginPath();x.moveTo(39,y);x.lineTo(w-12,y);x.stroke();x.textAlign='right';x.fillText(F(v,2),35,y+4,33)}
 x.textAlign='left';x.fillText(n+'、'+n2+' / '+u,4,12,w*.56);x.textAlign='right';x.textAlign="center";x.fillText(d?d.n+' / '+d.u:'演示时间 / s',w/2,h-5,w*.52);x.textAlign="right";x.fillText(F(hi),w-5,h-11);
 x.textAlign='left';x.fillText(F(lo),35,h-9);
 data.forEach((arr,i)=>[1,2].forEach(j=>{x.beginPath();x.lineWidth=i?1.4:2.3;x.strokeStyle=col[j-1];x.setLineDash(i?[5,4]:[]);arr.forEach(([k,...v])=>x.lineTo(px(k),py(v[j-1])));x.stroke()}));
 x.setLineDash([]);x.strokeStyle=ink;x.lineWidth=1;x.beginPath();x.moveTo(px(now),18);x.lineTo(px(now),h-22);x.stroke();
 [a,b].forEach((k,j)=>{x.fillStyle=col[j];x.beginPath();x.arc(px(now),py(m[k]),4,0,TA);x.fill()});
 x.textAlign='right';x.fillStyle=ink;x.fillText(F(m[a],2)+' / '+F(m[b],2),w-6,12,w*.4)
 },
 dial(c,p,big=false){
 let [x,w,h]=fit(c);if(!w||!h)return;
 let [unit,key,name,,,,max]=p.les.plot,v=big&&this.hold!=null?this.hold:p.m()[key],over=v>max;
 if(!big){$('#dialT').textContent=name+' · 放大';$('#dialV').textContent=APP.mask?'？':(over?'超量程 ':'')+F(v,2)+' '+unit}
 if(APP.mask)return;
 let r=Math.min(w/2.13,h/1.23);x.save();x.translate(w/2,h*.87);x.scale(r,r);
 let grad=x.createLinearGradient(0,-1,0,.12);['#5e6973','#252e36','#9ca3a3','#363d45'].forEach((c,i)=>grad.addColorStop(i/3,c));
 x.fillStyle=grad;x.beginPath();x.roundRect(-1.05,-1.04,2.1,1.17,.09);x.fill();
 x.fillStyle='#f6f1db';x.beginPath();x.roundRect(-.976,-.97,1.952,1.014,.054);x.fill();
 for(let i=0;i<=20;i++){let a=PI*(1.07+.86*i/20);x.lineWidth=i%5?.01:.02;x.strokeStyle=i>=19?'#ad3623':'#273943';x.beginPath();x.moveTo(.88*cos(a),.88*sin(a));x.lineTo((i%5?.81:.76)*cos(a),(i%5?.81:.76)*sin(a));x.stroke();if(!(i%5)){x.font='bold .145px Arial';x.textAlign='center';x.fillStyle='#283738';x.fillText(F(max*i/20,2),.62*cos(a),.62*sin(a)+.03,.39)}}
 let a=PI*(1.07+.86*PH.clamp(v/max,0,1));x.strokeStyle='#c8331c';x.lineWidth=.026;x.beginPath();x.moveTo(0,0);x.lineTo(.87*cos(a),.87*sin(a));x.stroke();x.beginPath();x.arc(0,0,.081,0,TA);x.fill();x.restore();
 if(big)$('#meterText').textContent=(this.hold!=null?'定格 · ':'实时 · ')+name+' '+F(v,2)+' '+unit+'　量程 0–'+max+'，每小格 '+F(max/20,2)+' '+unit+(over?' · 超量程':'')
 },
 zoom(){if(APP.mask)return;this.hold=null;let w=E('div','', '<canvas id="meterLarge" style="width:100%;height:240px"></canvas><p id="meterText"></p><p>模型计算值，刻度顺时针增大。</p><div class="presets"></div>');for(let n of ['定格读数','记录现场','恢复全景']){let b=E('button','b',n);b.onclick=()=>{let p=APP.pane;if(n==='记录现场')REC.add();else if(n==='恢复全景'){MODAL.close();p.go('全景')}else{p.playing=false;this.hold=this.hold==null?p.m()[p.les.plot[1]]:null;b.textContent=this.hold==null?n:'解除定格'}};$('.presets',w).append(b)}MODAL.show('模型仪表',w)}
};
