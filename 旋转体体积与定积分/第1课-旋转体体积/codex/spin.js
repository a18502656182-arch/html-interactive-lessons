(() => {
  const {V3,TAU,clamp,store,h2,seg,p,tip,kv,slider,btn,fx,L}=K;
  const {mat,group,drop,num,point,lathe,graph,bar,dot,line,ball,animate}=Lab;
  const names={sqrt:['8π','128π/5','一头圆的子弹头','中间挖出尖底坑的圆柱'],sin:['π²/2','2π²','两头尖的橄榄','中间凹下去的面包圈'],leaf:['8π/3','64π/15','空心漏斗','浅浅的漏斗盘'],ring:['','6π²','','游泳圈']};
  const hidden= M.ink('#705f51'); hidden.depthWrite=false; hidden.depthFunc=THREE.GreaterDepth;
  let S,stage,base,solid,guide,contact,track,control,volume,scale,phi;
  const save=()=>store.set('spin',S),shape=()=>Vol.SH[S.id],vertical=()=>S.axis==='y';
  const angle=()=>S.deg*TAU/360;
  function xyz(x,y,a){
    return vertical()?new V3(x*Math.cos(a),y,-x*Math.sin(a)):new V3(x,y*Math.cos(a),y*Math.sin(a));
  }
  const radius=()=>Math.abs(S.at[vertical()?0:1]);
  function trace(){
    drop(track);track=group(base);
    const [x,y]=S.at,rad=radius(),at=xyz(x,y,phi),center=vertical()?new V3(0,y,0):new V3(x,0,0);
    if(rad>.001){
      const circle=Array.from({length:96},(_,j)=>xyz(x,y,phi+TAU*j/96));
      M.mesh(M.tube(circle,.014/scale,true),mat.ink,track);
      const dash=M.tube(circle,.009/scale,true);
      dash.setIndex(Array.from(dash.index.array).filter((_,i)=>Math.floor(i/48)%6<3));
      M.mesh(dash,hidden,track).renderOrder=8;
      bar(track,center,at,.015/scale,mat.cream);
    }
    dot(track,at,.077/scale,mat.gold);
    K.touch();
  }
  function rotate(){
    drop(solid);solid=group(base);
    const a=angle(),s=shape(),poly=Vol.poly(s,54);
    phi=(vertical()?-1.07:.68)+(TAU-a)*.5;
    if(!S.deg){
      contact=M.mesh(M.plate(poly,.016),mat.red,solid);
      if(vertical())contact.rotation.y=phi;else contact.rotation.x=phi;
    }else{
      const q=lathe(solid,poly,{axis:S.axis,ang:a,from:phi,seg:108});
      contact=q.caps;
    }
    trace();
  }
  function setAngle(n){
    S.deg=n;control?.set(n);rotate();K.refresh();K.touch();
  }
  function sweep(){
    stage.scale.setScalar(1);stage.rotation.y=0;animate(1,t=>setAngle(t*360),()=>{S.deg=360;save();K.refresh()});
  }
  function mount(){
    drop(base);base=group(stage);
    const y=vertical(),s=shape(),isRing=S.id==='ring',factor=y?3.53/s.b:S.id==='sin'?2.18:1.58;
    scale=factor;base.scale.setScalar(factor);
    volume=y?Vol.shell(s):Vol.washer(s);
    if(y){
      base.position.y=isRing?0:S.id==='sin'?-.53:-.9;
      M.axis([0,isRing?-1:-.03,0],[0,isRing?2.42:(S.id==='sin'?2.76:3.92),0],mat.gold,base,.037/factor);
      K.floor.position.y=base.position.y-(isRing?factor:0)-.025;
    }else{
      base.rotation.y=1.13;base.position.x=-Math.cos(1.13)*s.b*factor*.5;
      base.position.z=Math.sin(1.13)*s.b*factor*.5;
      M.axis([-1.15/factor,0,0],[s.b+1/factor,0,0],mat.gold,base,.038/factor);
      K.floor.position.y=-(S.id==='sin'?1:2)*factor-.02;
    }
    rotate();
  }
  function resetPoint(){
    const s=shape(),x=s.a+(s.b-s.a)*.68;
    S.at=[x,K.lerp(s.g(x),s.f(x),.70)];
  }
  function camera(snap=false){
    const y=vertical();
    K.view({th:.48,ph:y?1.02:1.19,tg:[0,y?.42:0,0],r:y?3.52:S.id==='sin'?3.35:4.14,w:y?4.42:4.97},snap);
  }
  function change(id,axis){
    if(S.id===id&&S.axis===axis)return;
    S.id=id;S.axis=id==='ring'?'y':axis;resetPoint();
    save();mount();labels();camera();K.build();
    animate(.6,t=>{stage.scale.setScalar(.78+.22*t);stage.rotation.y=-.32*(1-t)});
  }
  function choose(x,y){
    const s=shape();x=clamp(x,s.a,s.b);
    S.at=[x,clamp(y,s.g(x),s.f(x))];trace();K.refresh();save();
  }
  function chart(){
    return graph(shape(),{axis:S.axis,H:167,select:choose,paint(c,{X,Y}){
      const [x,y]=S.at;
      line(c,X(x),Y(y),X(vertical()?0:x),Y(vertical()?y:0),Lab.ink,1.6);ball(c,X(x),Y(y));
    }});
  }
  function labels(){
      K.labels([
        {side:vertical()?'r':'l',txt:()=>'半径 <b>'+num(radius(),2)+'</b><em>点到转轴的距离</em>',p:()=>base.localToWorld(xyz(...S.at,phi))},
        {side:vertical()?'l':'r',t:'平面区域',p:()=>{const s=shape(),x=s.b*.85;return base.localToWorld(xyz(x,K.lerp(s.g(x),s.f(x),.8),angle()+phi))},on:()=>S.deg>0&&S.deg<360},
        {side:'l',txt:()=>'<b>'+S.axis+'</b> 轴',p:()=>vertical()?point(base,0,S.id==='ring'?2.3:S.id==='sin'?2.65:3.72,0):point(base,-.9/scale,0,0),pri:1}
      ]);
  }
  Lab.pages.spin={
    t:'转出一个体',
    init(){
      S={id:'ring',axis:'y',deg:267,...store.get('spin')};
      if(!S.at)resetPoint();stage=group();base=solid=track=null;mount();
      labels();      camera(true);
    },
    tap(e){
      if(!contact)return;
      const h=K.pick(e,[contact])[0];if(!h)return;
      const q=base.worldToLocal(h.point.clone());
      if(vertical())choose(Math.hypot(q.x,q.z),q.y);else choose(q.x,Math.hypot(q.y,q.z));
    },
    pick:()=>seg([['sqrt','√x'],['sin','sin x'],['leaf','√x 与 x/2'],['ring','圆']],S.id,id=>change(id,S.axis),'area'),
    tools:()=>[control=slider({id:'angle',label:'转角',min:0,max:360,step:1,value:S.deg,fmt:x=>Math.round(x)+'°',c:Lab.red,on:x=>{K.stop();stage.scale.setScalar(1);stage.rotation.y=0;setAngle(x);save()}}),btn('转一圈',sweep,'pri','sweep')],
    play:sweep,
    panel(){
      const y=+vertical(),n=names[S.id],axes=seg([['x','绕 x 轴'],['y','绕 y 轴']],S.axis,a=>change(S.id,a),'axis');
      axes.firstChild.disabled=S.id==='ring';
      return [h2('01','转出一个体'),p('拖动转角，观察朱红区域绕金色轴扫过的空间。'),axes,chart(),
        fx(S.id==='ring'?'(x − 3)² + y² = 1':S.id==='leaf'?'x/2 ≤ y ≤ √x':shape().name),
        kv([['点到轴的距离',()=>num(radius())],['旋转进度',()=>Math.round(S.deg)+'° / 360°'],['完整体积',()=>S.deg>=360?n[y]+' ≈ '+num(volume):'转满后显示','hl']]),
        tip('点二维图或朱红截面上的一点，看看它转出的圆。转满后，形状像<b>'+n[y+2]+'</b>。','no')];
    }
  };
})();
