(() => {
  const {store,V3,seg,btn,slider,tip,p,fx,h2,kv,clamp,lerp}=K;
  const {mat,num,point,bar,dot,group,drop,animate,lathe}=Lab;
  const levels=['水杯','小口大肚','半杯水'],start=[2,2.3,2.5,2.6,2.8],heights=[0,2.5,5,7.5,10];
  const reward=['半径每大一点，容积按平方涨。所以粗的地方最“值钱”。','形状完全不同，容积可以一样。定积分只关心每个高度上的截面积。','水面在 7.94 cm 高，不是 5 cm。水到一半高时只有 1/8 杯，因为体积按高度的立方涨。'];
  const cone=h=>.4*h;
  const sv=.623,face=.095,from=-.96,ang=K.TAU-1.13;
  let S,stage,parent,body,water,handles,sliders,profile,capacity,total,won,drag,focus,fill;
  const conic=()=>S.level===2,rs=()=>S.r[S.level],save=()=>store.set('cup',S);
  const coord=(r,y,theta=face)=>new V3(r*Math.cos(theta),y,-r*Math.sin(theta));
  const local=v=>parent.localToWorld(v);
  function compute(){
    profile=conic()?cone:Vol.profile(rs(),10);
    total=Vol.capacity(profile,10);
    capacity=conic()?Vol.capacity(profile,S.h):total;
    won=conic()?S.reveal&&Math.abs(capacity/total-.5)<=.01+1e-12:
      S.level===0?Math.abs(capacity-250)<=5&&rs()[4]>=2.5:
      Math.abs(capacity-300)<=6&&Math.max(...rs().slice(1,4))-rs()[4]>=.6-1e-10;
    if(won)S.done[S.level]=true;
  }
  function platform(){
    const foot=M.mesh(M.washer(0,5.9,.42,112),mat.wood,parent);
    foot.rotation.z=Math.PI/2;foot.position.y=-1.02;
    const base=M.mesh(M.washer(0,5.48,.16,112),mat.ink,parent);
    base.rotation.z=Math.PI/2;base.position.y=-1.18;
    K.floor.position.y=-1.18*sv-.02;
  }
  // 半径函数只描述内腔。底板从 -0.6 到 0，外壁各高度处径向外移 0.3 cm。
  function form(){
    drop(body);body=group(parent);
    const r0=profile(0),r1=profile(10),outer=r0+.3;
    const poly=[[0,-.6],[outer-.09,-.6],[outer,-.51]];
    for(let j=0;j<=44;j++){const h=j*10/44;poly.push([profile(h)+.3,h]);}
    poly.splice(-1,1,[profile(9.94)+.3,9.94],[r1+.234,10],[r1+.066,10],[profile(9.94),9.94]);
    for(let j=43;j>=0;j--){const h=j*10/44;poly.push([profile(h),h])}
    if(r0>0)poly.push([0,0]);
    lathe(body,poly,{axis:'y',ang,from,seg:104});
    handles=[];
    if(!conic()){
      rs().forEach((r,i)=>{
        const a=coord(r+.32,heights[i]);
        const o=dot(body,a,.218,mat.rim);o.name='radius-'+i;o.userData.control=i;
        dot(body,a.clone().add(new V3(.04,.04,.144)),.092,mat.cream);
        handles.push(o);
      });
      const path=[];
      for(let i=0;i<=60;i++){let h=i/6;path.push(coord(profile(h)+.312,h))}
      M.mesh(M.tube(path,.028),mat.rim,body);
    }
    K.touch();
  }
  function liquid(h){
    fill=h;drop(water);water=group(parent);
    if(h>.015){
      const outline=[[0,.005]];
      const n=conic()?2:40;
      for(let i=0;i<=n;i++){
        const y=.008+(h-.008)*i/n;
        const r=profile(y)-.012;
        if(r>0)outline.push([r,y]);
      }
      outline.push([0,h]);
      const w=lathe(water,outline,{axis:'y',from:from+.003,ang:ang-.006,seg:88},mat.water,mat.water);
      w.body.renderOrder=1;if(w.caps)w.caps.renderOrder=2;
      const pts=Array.from({length:75},(_,j)=>coord(Math.max(.003,profile(h)-.023),h,from+ang*j/74));
      if(h>.15)M.mesh(M.tube(pts,.024),mat.blue,water);
    }
    if(conic()){
      const a=coord(profile(h)+.03,h,from);
      const knob=dot(water,a,.205,mat.blue);knob.name='water-handle';
      handles=[knob];
      bar(water,coord(.005,h,from),a,.025,mat.blue);
    }
    K.touch();
  }
  function draw(){
    compute();form();liquid(conic()?S.h:won?9.988:0);
  }
  function labels(){
    K.labels([
      {side:'r',txt:()=>conic()?'杯口半径 <b>4 cm</b>':'杯口 <b>'+num(rs()[4],2)+'</b><em>内半径 / cm</em>',p:()=>local(coord(profile(10)+.28,10))},
      {side:'l',txt:()=>conic()?'水高 <b>'+num(S.h,2)+'</b><em>cm</em>':'杯壁 <b>0.3 cm</b>',p:()=>local(conic()?coord(profile(S.h)+.03,S.h,from):coord(profile(6.7)+.16,6.7,from+ang))},
      {side:'r',txt:()=>conic()?'内高 <b>10 cm</b>':'半径 <b>'+num(rs()[focus],2)+'</b><em>高 '+heights[focus]+' cm 处</em>',p:()=>local(conic()?coord(profile(4.3)+.3,4.3):coord(profile(heights[focus])+.32,heights[focus])),pri:1},
      {side:'l',t:'杯底 <b>0.6 cm</b>',p:()=>local(coord(conic()?.15:profile(0)*.66,-.31,from+ang)),pri:1}
    ]);
  }
  function change(i){
    if(i===S.level)return;
    K.stop();S.level=i;focus=2;drag=null;draw();labels();save();K.build();K.$('#panel').scrollTop=0;
    Lab.enter(stage);
  }
  function reset(){
    if(conic()){S.h=5;S.reveal=false;S.response=null}
    else S.r[S.level]=start.slice();
    K.stop();stage.rotation.y=0;stage.scale.setScalar(1);focus=2;
    save();draw();K.build();Lab.enter(stage);
  }
  const nextTitle=()=>!won?'调整中':!conic()?'下一关':S.done.every(Boolean)?'完成三关':'继续闯关';
  function update(i,v,manual=false){
    const prev=won;
    if(conic()){if(!S.reveal)return;S.h=clamp(Math.round(v*100)/100,0,10)}
    else{rs()[i]=clamp(Math.round(v*100)/100,1.2,5);if(i!==4)focus=i}
    compute();
    if(!conic())form();
    if(conic())liquid(S.h);
    else if(prev!==won){
      const a=fill,b=won?9.988:0;
      K.stop();stage.scale.setScalar(1);stage.rotation.y=0;
      animate(.72,t=>liquid(lerp(a,b,t)));
    }else if(won||fill>0)liquid(fill);
    if(manual)sliders[i]?.set(conic()?S.h:rs()[i]);
    save();K.refresh();K.touch();
    if(won&&!prev)K.toast('第 '+(S.level+1)+' 关通过');
    const next=K.$('[data-k=cup-next]');
    if(next){next.disabled=!won;next.textContent=nextTitle()}
    const badge=K.$('[data-k=level-'+S.level+']');
    if(badge)badge.classList.toggle('ok',S.done[S.level]);
  }
  function reveal(i){
    S.response=i;S.reveal=true;save();K.build();K.touch();
  }
  function handleInput(i){
    return slider({id:conic()?'water':'r'+i,label:conic()?'水高 h':(i===0?'杯底':i===4?'杯口':'高 '+heights[i]+' cm')+' · 半径',min:conic()?0:1.2,max:conic()?10:5,step:.01,
      value:conic()?S.h:rs()[i],fmt:x=>num(x,2)+' cm',c:conic()?Lab.blue:Lab.red,on:v=>update(i,v)});
  }
  const status=()=>K.L(()=>won?'<b>已通过</b>　'+reward[S.level]:conic()?'拖动蓝点，让水量达到满杯的 50% ± 1 个百分点。':S.level?'中段最大半径 − 杯口半径 = '+num(Math.max(...rs().slice(1,4))-rs()[4],2)+' cm。':'杯口半径不小于 2.5 cm。');
  function message(){return K.el('div',{class:'tip no'},status())}
  const screen=p=>K.project(local(p));
  function cursor(e){const r=K.$('#gl').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  function handleXY(i,t){return screen(conic()?coord(cone(t)+.03,t,from):coord(t+.32,heights[i]))}
  Lab.pages.cup={
    t:'拉一只杯子',
    init(){
      S={level:0,r:[start.slice(),start.slice()],done:[false,false,false],h:5,reveal:false,response:null,...store.get('cup')};
      focus=2;drag=null;body=null;water=null;stage=group();parent=group(stage);parent.scale.setScalar(sv);platform();draw();labels();
      K.view({th:.48,ph:1.25,tg:[0,2.62,0],r:4.98,w:4.37},true);
    },
    pick(){
      const a=seg(levels.map((s,i)=>[i,s]),S.level,change,'level');
      [...a.children].forEach((b,i)=>b.classList.toggle('ok',S.done[i]));return a;
    },
    down(e){
      if(conic()&&!S.reveal)return false;
      const [x,y]=cursor(e);
      const d=handles.map(o=>{const p=K.project(o.getWorldPosition(new V3()));return Math.hypot(p.x-x,p.y-y)});
      const i=d.indexOf(Math.min(...d));if(i<0||d[i]>(e.pointerType==='touch'?24:17))return false;
      K.spin=false;
      const start=conic()?S.h:rs()[i],a=handleXY(i,start);
      drag={i,dx:x-a.x,dy:y-a.y};return true;
    },
    move(e){
      if(!drag)return;
      const {i,dx,dy}=drag,[xx,yy]=cursor(e),x=xx-dx,y=yy-dy;
      // 对透视投影后的控制轨迹二分，镜头旋转或缩放后仍然跟手。
      let lo=conic()?0:1.2,hi=conic()?10:5;
      const a=handleXY(i,lo),b=handleXY(i,hi);
      for(let j=0;j<15;j++){
        const mid=(lo+hi)*.5,m=handleXY(i,mid);
        if((x-m.x)*(b.x-a.x)+(y-m.y)*(b.y-a.y)>0)lo=mid;else hi=mid;
      }
      update(i,(lo+hi)*.5,true);
    },
    up(){drag=null;save()},
    tools(){
      const next=btn(nextTitle(),()=>{
        if(!won)return;
        if(!conic())change(S.level+1);else{
          const miss=S.done.indexOf(false);
          if(miss>=0)change(miss);else K.modal(K.el('h3',{text:'三关全部完成'}),p(reward[2]),btn('回到杯子',K.close,'pri','cup-close'));
        }
      },'pri','cup-next');next.disabled=!won;
      if(conic()&&!S.reveal)return [btn('现在是几分之几杯？',()=>reveal(null),'pri','guess')];
      if(conic())sliders=[handleInput(0)];
      return [conic()?sliders[0]:btn('重置杯形',reset,'','reset-cup'),next];
    },
    panel(){
      const title=h2('06','拉一只杯子');
      if(conic())return [title,p('圆锥杯内高 10 cm，杯口半径 4 cm。内半径随高度变化，r(h) = 0.4h。'),
        fx('V = '+K.int('0','h','π(0.4t)² dt')),
        kv([['满杯容积',()=>num(total,2)+' mL']]),
        !S.reveal?[K.sec('水面在 5 cm 高，现在是几分之几杯？'),seg([['half','1/2'],['quarter','1/4'],['eighth','1/8']],null,reveal,'fraction')]:
        [tip((S.response==='eighth'?'答对了。':'')+'水高一半时只有 1/8 杯。试着倒出半杯水。'),
         kv([['当前水量',()=>num(capacity,2)+' mL'],['占满杯',()=>num(100*capacity/total,2)+' %','hl']]),message(),btn('重新猜一次',reset,'','reset-cone')]];
      sliders=heights.map((_,i)=>handleInput(i));
      return [title,p(S.level?'目标 <b>300 mL ± 2%</b>。中间三个半径的最大值要比杯口至少大 0.6 cm。':'目标 <b>250 mL ± 2%</b>。在杯壁左右拖动红点，改变内半径。'),
        kv([['当前容积',()=>num(capacity,2)+' mL','hl']]),message(),
        ...sliders,p('内高 10 cm。按内壁计算，1 cm³ = 1 mL。')];
    }
  };
})();
