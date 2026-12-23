/* 第 02 页 · 切成圆片
 * 坐标约定：局部 x 与图中的 x 同向。为了露出横截面，从较小的一端观察。
 * 片间留白只参与展示坐标，取样半径、厚度和体积均基于未分开的区间。
 */
(() => {
  const {V3, clamp, lerp, h2, p, tip, fx, int, kv, btn, seg, slider, tween} = K;
  const mat = {
    white: M.porcelain(), selected: M.cut('#bc321c'), glaze: M.glaze('#bd311c'),
    axis: M.gold(), mark: M.porcelain('#fff1da')
  };
  // 圆片、转轴和刻线均为封闭几何，只需绘制表面向外的一侧。
  for (const m of Object.values(mat)) m.side=THREE.FrontSide;
  const ink='#1c2326', vermilion='#c93f28', gold='#9a6b10';
  const state = {shape:'sqrt', n:8, mode:'r', i:4, apart:true};
  const S = state;
  let assembly, stack, axle, pointer, rings, data, exact, approximation, focus, gap;
  let transition=0, geometryVersion=0;
  const save=()=>K.store.set('disc',{...S});
  const shape=()=>Vol.SH[S.shape];
  const fixed=x=>x.toFixed(3);
  const thickness=()=>data[S.i].d;
  const radius=()=>data[S.i].r;
  const zero=i=>data[i].r<1e-8;
  const fmtDiff=()=>{
    const delta=(approximation/exact-1)*100;
    return (Math.abs(delta)<.0000001?'0.00':(delta>0?'+':'−')+Math.abs(delta).toFixed(2))+' %';
  };
  function measure(){
    const s=shape();
    data=Array.from({length:S.n},(_,i)=>{
      const c=Vol.cut(s,S.n,i,S.mode);
      return {...c,r:Vol.radii(s,c.x,0)[1]};
    });
    approximation=Vol.sumWasher(s,S.n,0,S.mode);
    exact=Vol.washer(s);
  }
  function discard(o){
    if(!o)return;
    K.disposeAll(o);
    o.removeFromParent();
  }
  function group(parent){
    const g=new THREE.Group();parent.add(g);return g;
  }
  // M.washer 的轮廓中，第一和最后两组顶点围合实心圆面。单独给中段挂朱红釉。
  function finish(o,hot){
    if(o.userData.hot===hot)return;
    o.userData.hot=hot;
    const g=o.geometry;g.clearGroups();
    if(!hot){o.material=mat.white;return;}
    const size=g.index.count/5;
    g.addGroup(0,size,0);g.addGroup(size,size*3,1);g.addGroup(size*4,size,0);
    o.material=[mat.selected,mat.glaze];
  }
  function newStack(){
    discard(stack);stack=group(assembly);geometryVersion++;
    rings=data.map((c,i)=>{
      const R=Math.max(.04,c.r*factor()),D=c.d*factor();
      const o=M.mesh(M.washer(0,R,D,S.n>48?56:96),mat.white,stack);
      o.userData={i, R, D};finish(o,i===S.i);return o;
    });
  }
  function factor(){return S.shape==='sqrt'?1.30:1.83;}
  // 以总间隙控制展开幅度，100 片时也不会把图形撑出视口。
  function positions(){
    const d=thickness()*factor(), sep=gap*(S.n===4?.17:Math.min(.105,.84/(S.n-1)));
    const front=gap*1.96,back=gap*.43;
    const bias=i=>i<S.i?-front:i>S.i?back:0;
    const center=(bias(0)+bias(S.n-1))*.5;
    return data.map((c,i)=>({
      x:(i-(S.n-1)/2)*(d+sep)+bias(i)-center,
      d,r:c.r*factor()
    }));
  }
  function install(){
    const shaft=M.mesh(M.rod([-.5,0,0],[.5,0,0],.038),mat.axis,axle);
    const cap=M.mesh(M.washer(0,.063,.105,48),mat.axis,axle);
    const arrow=M.mesh(new THREE.ConeGeometry(.103,.32,48),mat.axis,axle);
    arrow.rotation.z=-Math.PI/2;
    const bar=M.mesh(M.rod([0,0,0],[0,1,0],.014),mat.mark,pointer);
    const endpoint=M.mesh(new THREE.SphereGeometry(.033,20,12),mat.mark,pointer);
    const guide=M.mesh(M.rod([0,0,0],[1,0,0],.011),mat.mark,pointer);
    return {shaft,cap,arrow,bar,endpoint,guide};
  }
  function position(list){
    let maxR=0;
    for(let i=0;i<list.length;i++){
      const o=rings[i],q=list[i],r=Math.max(q.r,.00001);
      o.position.x=q.x-q.d/2;
      o.scale.set(q.d/o.userData.D,r/o.userData.R,r/o.userData.R);
      o.visible=q.r>1e-7;
      maxR=Math.max(maxR,q.r);
    }
    const end=list.at(-1),left=list[0].x-list[0].d/2-.89,right=end.x+end.d/2+.85;
    const {shaft,cap,arrow,bar,endpoint,guide}=pointer.userData;
    shaft.scale.x=right-left;shaft.position.x=(left+right)*.5;
    cap.position.x=left-.017;arrow.position.x=right+.149;
    focus=list[S.i];
    const {x,d,r}=focus;
    // 正视切面上的半径刻线和圆周上的轴向厚度刻线。
    const start=x-d*.5,ang=.12,top=Math.max(.01,r-.05);
    bar.position.set(start-.012,.035*Math.cos(ang),.035*Math.sin(ang));
    bar.rotation.x=ang;bar.scale.y=Math.max(.001,top-.035);
    endpoint.position.set(start-.012,top*Math.cos(ang),top*Math.sin(ang));
    guide.position.set(start+d*.12,-.47*(r+.008),Math.sqrt(1-.47**2)*(r+.008));
    guide.scale.x=d*.76;
    guide.visible=d>.135;pointer.visible=r>.11;
    K.floor.position.y=-maxR-.02;
    K.touch();
  }
  function updateLabels(){
    const anchor=(x,y,z)=>assembly.localToWorld(new V3(x,y,z));
    const main=()=>zero(S.i)?'半径 <b>0</b>':'半径 <b>f(x)</b>';
    K.labels([
      {side:'l',txt:()=>main()+'<em>'+shape().ftxt+' = '+fixed(radius())+'</em>',
       p:()=>anchor(focus.x-focus.d/2-.012,Math.max(0,focus.r-.05)*Math.cos(.12),Math.max(0,focus.r-.05)*Math.sin(.12))},
      {side:'r',txt:()=>'厚度 <b>Δx</b><em>'+fixed(thickness())+'</em>',
       p:()=>anchor(focus.x,-.47*focus.r,Math.sqrt(1-.47**2)*focus.r)},
      {side:'l',pri:1,t:'转轴 <b>x</b>',p:()=>anchor(pointer.userData.cap.position.x+.15,0,0)}
    ]);
  }
  function home(snap=false){
    const sin=S.shape==='sin';
    K.view({th:.46,ph:1.16,tg:[0,sin?.02:-.09,0],r:sin?3.28:3.70,w:sin?5.59:5.37},snap);
  }
  function moveTo(from,sec=.68){
    const to=positions(),token=++transition,version=geometryVersion;
    tween(sec,t=>{
      if(transition!==token||version!==geometryVersion)return;
      position(to.map((q,i)=>({x:lerp(from[i].x,q.x,t),d:lerp(from[i].d,q.d,t),r:lerp(from[i].r,q.r,t)})));
    });
  }
  function capture(){
    return rings.map(o=>{
      const d=o.scale.x*o.userData.D;
      return {x:o.position.x+d/2,d,r:o.visible?o.scale.y*o.userData.R:0};
    });
  }
  function select(i){
    i=clamp(i,0,S.n-1);
    if(i===S.i)return;
    const from=capture();finish(rings[S.i],false);S.i=i;finish(rings[S.i],true);
    moveTo(from,.52);save();K.refresh();K.wake();
    if(zero(i))K.toast('取样点在转轴上，这一片半径为 0。');
  }
  function change(k,v){
    if(S[k]===v)return;
    const from=capture();S[k]=v;
    if(k==='apart')gap=v?1:0;
    else{
      measure();
      if(zero(S.i)) S.i=S.i===0?1:S.n-2;
      newStack();
    }
    moveTo(from);save();K.build();
    if(k==='shape')home();
  }
  function setN(n){
    if(n===S.n)return;
    const ratio=(S.i+.5)/S.n;
    S.i=clamp(Math.floor(ratio*n),0,n-1);S.n=n;measure();
    if(zero(S.i))S.i=S.i===0?1:n-2;
    ++transition;newStack();position(positions());save();K.refresh();
  }
  function graph(){
    const H=148;
    const plot=K.chart(H,(g,w,h)=>{
      const s=shape(),L=23,R=w-17,B=h-30,T=18;
      const X=x=>L+(R-L)*(x-s.a)/(s.b-s.a);
      const Y=y=>B-(B-T)*y/(S.shape==='sin'?1:2);
      const line=(x0,y0,x1,y1,col,width=1)=>{
        g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);
        g.strokeStyle=col;g.lineWidth=width;g.stroke();
      };
      g.fillStyle='rgba(201,63,40,.075)';g.beginPath();g.moveTo(L,B);
      for(let j=0;j<=180;j++){const x=s.b*j/180;g.lineTo(X(x),Y(s.f(x)));}
      g.lineTo(R,B);g.closePath();g.fill();
      for(const [i,c] of data.entries()){
        const l=X(c.x0),r=X(c.x1),top=Y(c.r);
        if(S.i===i){
          g.fillStyle='rgba(201,63,40,.72)';g.fillRect(l,top,r-l,B-top);
          g.strokeStyle=vermilion;g.lineWidth=1.6;g.strokeRect(l,top,r-l,B-top);
        }else{
          g.strokeStyle='rgba(28,35,38,.28)';g.lineWidth=S.n>40?.55:1;
          g.strokeRect(l,top,r-l,B-top);
        }
      }
      line(L-5,B,R+9,B,gold,1.45);line(L,B+4,L,6,ink);
      line(R+5,B-3,R+9,B,gold);line(R+5,B+3,R+9,B,gold);
      g.strokeStyle=ink;g.lineWidth=2.1;g.beginPath();
      for(let j=0;j<=240;j++){const x=s.b*j/240;g.lineTo(X(x),Y(s.f(x)));}
      g.stroke();
      const c=data[S.i],l=X(c.x0),r=X(c.x1),x=X(c.x),top=Y(c.r);
      line(x,B,x,top,vermilion,1.6);
      g.beginPath();g.arc(x,top,4.25,0,K.TAU);g.fillStyle=vermilion;g.fill();
      g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();
      line(l,B+6,r,B+6,vermilion,1.3);for(const a of [l,r])line(a,B+3,a,B+9,vermilion,1.3);
      g.fillStyle=ink;g.textAlign='right';g.fillText('0',L-6,B+14);
      g.fillText(S.shape==='sin'?'1':'2',L-6,T+4);
      g.fillStyle=gold;g.fillText('x',R+13,B-7);
      g.fillStyle=ink;g.textAlign='left';g.fillText(S.shape==='sin'?'π':'4',R+3,B+15);
      g.fillStyle=vermilion;g.textAlign='center';g.fillText('Δx',clamp((l+r)/2,L+10,R-10),h-6);
      g.fillStyle=ink;g.textAlign='left';g.fillText('第 '+(S.i+1)+' / '+S.n+' 片',L+7,14);
    });
    function point(e){
      const rect=plot.getBoundingClientRect();
      select(Math.floor((e.clientX-rect.left-23)/(rect.width-40)*S.n));
    }
    plot.setAttribute('aria-label','取样矩形与函数图像，点选或拖动窄条');
    plot.style.cursor='crosshair';
    plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);point(e);};
    plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))point(e);};
    return plot;
  }
  function panel(){
    const root=S.shape==='sqrt';
    const hint=root?'取左端偏小，右端偏大。取<b>中点</b>时，[f(x)]² = x 是直线，多与少恰好抵消，切几片都是 8π。':
      '这里等分 [0, π]，三种取样的体积和都恰好等于 π²/2。换回 <b>√x</b>，再比较左、右端的误差。';
    return [
      h2('02','切成圆片'),
      p('垂直于 <b>x 轴</b>切开，每片近似一个圆柱。片数趋于无穷时，体积之和趋于定积分。'),
      graph(),
      seg([['l','左端'],['m','中点'],['r','右端']],S.mode,m=>change('mode',m),'sample'),
      fx('Δ<em>V</em> ≈ π<span class="c1">[<em>f</em>(<em>x</em>)]²</span> Δ<em>x</em>'),
      kv([['圆片体积之和',()=>fixed(approximation),'hl'],['真实体积',()=>fixed(exact)],['相对误差',fmtDiff]]),
      fx('<em>V</em> = '+int('0',root?'4':'π',root?'π<em>x</em> d<em>x</em> = 8π':'π sin²<em>x</em> d<em>x</em> = '+K.frac('π²','2'))),
      tip(hint,'no')
    ];
  }
  const disc={
    t:'切成圆片',
    init(){
      const old=K.store.get('disc')||{};
      S.n=Number.isInteger(old.n)?clamp(old.n,4,100):8;
      S.shape=old.shape==='sin'?'sin':'sqrt';
      S.mode=['l','m','r'].includes(old.mode)?old.mode:'r';
      S.i=Number.isInteger(old.i)?clamp(old.i,0,S.n-1):4;
      S.apart=old.apart!==false;gap=+S.apart;
      assembly=group(K.root);assembly.rotation.y=1.10;
      stack=null;axle=group(assembly);pointer=group(assembly);
      pointer.userData=install();
      measure();newStack();position(positions());updateLabels();home(true);
    },
    pick:()=>seg([['sqrt','y = √x'],['sin','y = sin x']],S.shape,v=>change('shape',v),'shape'),
    tools:()=>[
      slider({id:'n',label:'片数 <i>n</i>',min:4,max:100,step:1,value:S.n,c:vermilion,on:setN}),
      btn(S.apart?'合拢':'拉开看',()=>change('apart',!S.apart),'pri','gap')
    ],
    panel,
    tap(e){
      const hit=K.pick(e,rings.filter(o=>o.visible))[0];
      if(hit)select(hit.object.userData.i);
    },
    key(dir){select((S.i+dir+S.n)%S.n);return true;},
    play(){change('apart',!S.apart);}
  };
  K.start({
    key:'codex.calc.volume.v1', pages:{disc},
    about:'<p>把区间等分，取每片的半径 f(x)，以底面积乘厚度。片数趋向无穷时，圆片之和的极限就是定积分。</p>'+
      fx('<em>V</em> = '+int('a','b','π [f(x)]² dx')).outerHTML+
      '<p>拖动旋转，滚轮或双指缩放。点实体、点二维图或用左右键选片。空格合拢或拉开。拉开只改变片间距离，不改变体积。</p>'+
      '<p>体积由程序按定积分现算，并用解析结果核对过。瓷器、水和木转盘是画出来的示意。用于教学，没有经过高校数学教师审稿。</p>',
    credit:'',
    quiz:[{q:'y = √x、x 轴、x = 4 围成的区域绕 x 轴转一圈，体积是：',o:['4π','8π','16π','16π/3'],a:1,go:'disc',e:'每片是半径 √x 的圆，面积 πx，从 0 到 4 积分得 8π。'}]
  });
  K.$('#nav [data-k="p-disc"] i').textContent='02';
})();
