const Extras={
 tools(p){
 let e=p.el,r=$('.rail',e);if(!r){r=E('div','rail');e.append(r);let b=(n,t,f)=>{let a=E('button','b',n);a.title=t;a.ariaLabel=t;a.onclick=()=>{APP.activate(p);f(a)};r.append(a)};
 b('＋','放大',()=>p.cam.zoom(.8));b('−','缩小',()=>p.cam.zoom(1.25));b('◎','局部放大镜',a=>{p.lens=!p.lens;a.classList.toggle('on',p.lens);$('.lens',e).hidden=!p.lens});
 b('↻','自动旋转',a=>{p.auto=!p.auto;a.classList.toggle('on',p.auto)});b('⌂','复位视角',()=>{p.auto=false;r.children[3].classList.remove('on');p.go(p.les.view)});
 let lens=E('canvas','lens');lens.width=lens.height=240;lens.hidden=true;e.append(lens);
 let tip=E('div','objTip');tip.hidden=true;e.append(tip);
 e.addEventListener('pointermove',ev=>{let rect=e.getBoundingClientRect(),x=ev.clientX-rect.left,y=ev.clientY-rect.top;p.xy=[x,y];let h=p.near(x,y,rect);
 tip.hidden=!!(ev.buttons||!h||APP.mask||!p.L.labels||p.lens||ev.target.closest('.tools,.rail,.phead'));
 if(!tip.hidden){tip.textContent=h.t+' · '+(p.sk==='line'?'点选或拖动部件':p.sk==='ore'&&h.id[0]==='o'?'点击换样':p.sk==='kiln'?'点击切换，左右拖动剖面':'点击定位，拖动观察');
 tip.style.left=PH.clamp(x+12,6,rect.width-tip.offsetWidth-6)+'px';tip.style.top=(y<100?y+31:y-62)+'px'}});
 e.onpointerleave=e.onpointerdown=()=>tip.hidden=true;
 }
 $('.hint',e).textContent={tap:'等截面模型 · 虚线为初始界面',atom:'模型，非真实比例 · 拖动氧原子',ore:'点击两侧标本换样 · 拖动中央标本旋转',kiln:'黄箭头为炉料，蓝箭头为炉气 · 进度示意',yield:'料台为示意 · 拖动调节条件',assay:'红线为含铁上限 · 拖动上方滑钮',line:'先添加部件，再选起点连接'}[p.sk];
 },
 magnify(p,r){
 if(!p.lens)return;
 let c=$('.lens',p.el),x=c.getContext('2d'),[u,v]=p.xy||[r.width/2,r.height/2],k=GFX.canvas.width/innerWidth;
 c.style.left=PH.clamp(u-63,0,r.width-126)+'px';c.style.top=PH.clamp(v-63,0,r.height-126)+'px';
 x.drawImage(GFX.canvas,(r.x+u-32)*k,(r.y+v-32)*k,k*64,k*64,0,0,240,240)
 },
 reset(){let id=APP.pane.les.id;delete APP.prog[id];APP.pane.load(id);APP.renderAll();TABS.go('board')},
 sketch(w,q,done){
 let c=E('canvas','sketch');c.width=320;c.height=180;let x=c.getContext('2d'),pts=[],b=E('button','b pri','提交趋势图');
 const reset=()=>{pts=[];x.fillStyle='#fff';x.fillRect(0,0,320,180);x.strokeStyle='#acc0c1';for(let i=0;i<6;i++)x.strokeRect(0,i*30,320,30);x.fillStyle='#283d46';x.font='14px sans-serif';x.fillText('铁层厚度 ↑',6,18);x.fillText('时间 →',260,173);x.lineWidth=3;x.strokeStyle='#218573';x.beginPath()};
 reset();let move=e=>{if(!c.hasPointerCapture(e.pointerId))return;let r=c.getBoundingClientRect(),u=(e.clientX-r.x)*320/r.width,v=(e.clientY-r.y)*180/r.height;pts.push([u,v]);x.lineTo(u,v);x.stroke()};
 c.onpointerdown=e=>{reset();c.setPointerCapture(e.pointerId);move(e)};c.onpointermove=move;b.onclick=()=>{let a=pts[0],z=pts.at(-1),min=181;let good=pts.length>3&&z[0]-a[0]>153&&z[1]-a[1]>=54&&pts.every(([u,v],i)=>{min=i?Math.max(min,v):v;return (i===0||u>=pts[i-1][0]-5)&&v>=min-14.4});done(good,good?q.w:'从左向右画过半幅图，检查下降幅度和局部回升。')};w.append(c,b)
 }
};
