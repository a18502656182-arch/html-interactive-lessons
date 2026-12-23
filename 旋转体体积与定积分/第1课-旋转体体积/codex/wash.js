(() => {
  const {V3,store,lerp,clamp,h2,p,seg,btn,fx,int,kv,tip}=K;
  const {mat,point,group,drop,bar,dot,num,sliced,graph,line,red,blue,animate}=Lab;
  const shape=Vol.SH.leaf,N=8,axes=[0,-1,2,3];
  const formula=[['√x','x/2'],['√x + 1','x/2 + 1'],['2 − x/2','2 − √x'],['3 − x/2','3 − √x']];
  const redMark=M.glaze('#dd321e');
  let S,parent,stack,selected,rings,volume,wrong,actual;
  const save=()=>store.set('wash',S);
  function target(){
    const k=axes[S.axis],b=(S.axis%2?3:2),scale=2.72/b;
    volume=Vol.washer(shape,k);wrong=Vol.wrong(shape,k);
    return Array.from({length:N},(_,j)=>{
      const c=Vol.cut(shape,N,j),[r,R]=Vol.radii(shape,c.x,k);
      const gap=j<S.i?-3.36:j>S.i?.39:0;
      const off=(S.i===0?.39:S.i===N-1?-3.36:-2.97)/2;
      return {x:(j-3.5)*.67+gap-off,r:r*scale,R:R*scale};
    });
  }
  function draw(data){
    actual=data;drop(stack);stack=group(parent);rings=[];
    data.forEach(({x,r,R},i)=>{
      const o=sliced(stack,r,R,.60,i===S.i,88);
      o.position.x=x-.30;o.userData.i=i;rings.push(o);
    });
    const {x,r,R}=data[S.i],a=x-.334,center=new V3(a,0,0);
    const far=new V3(a,.96*R,.28*R),near=new V3(a,-.6*r,.8*r);
    bar(stack,center,far,.025,redMark);bar(stack,center,near,.028,mat.blue);
    dot(stack,far,.049,redMark);dot(stack,near,.052,mat.blue);
    selected={far,near,center};
    M.axis([data[0].x-1.12,0,0],[data.at(-1).x+.85,0,0],mat.gold,stack,.028);
    K.floor.position.y= -Math.max(...data.map(q=>q.R))-.02;K.touch();
  }
  const radii=()=>Vol.radii(shape,Vol.cut(shape,N,S.i).x,axes[S.axis]);
  function choose(i,a=S.axis){
    i=clamp(i,0,N-1);if(i===S.i&&a===S.axis)return;
    const from=actual;S.i=i;S.axis=a;save();const to=target();
    animate(.63,t=>draw(to.map((q,j)=>({x:lerp(from[j].x,q.x,t),r:lerp(from[j].r,q.r,t),R:lerp(from[j].R,q.R,t)}))));
    K.refresh();
  }
  function chart(){
    return graph(shape,{H:145,k:axes[S.axis],select:x=>choose(Math.floor(x*N/4)),paint(c,{X,Y}){
      const {x,x0,x1}=Vol.cut(shape,N,S.i),k=axes[S.axis],y1=shape.f(x),y2=shape.g(x),inv=k>=2;
      c.fillStyle='rgba(201,63,40,.55)';c.fillRect(X(x0),Y(y1),X(x1)-X(x0),Y(y2)-Y(y1));
      const a=X(x)-3,b=X(x)+3;
      line(c,a,Y(k),a,Y(inv?y2:y1),red,2.8);line(c,b,Y(k),b,Y(inv?y1:y2),blue,2.8);
      Lab.ball(c,a,Y(inv?y2:y1),red);Lab.ball(c,b,Y(inv?y1:y2),blue);
    }});
  }
  function compare(){
    return K.chart(121,(c,w,h)=>{
      const [r,R]=radii(),s=36/R;
      function disc(x,rad,col){c.fillStyle=col;c.beginPath();c.arc(x,39,rad,0,K.TAU);c.fill()}
      c.textAlign='center';disc(w*.25,36,red);disc(w*.25,r*s,'#e3e3db');
      c.strokeStyle=blue;c.lineWidth=1.6;c.stroke();disc(w*.75,(R-r)*s,red);
      c.fillStyle=Lab.ink;c.fillText('垫圈  π(R²−r²)',w*.25,93);c.fillText('小圆  π(R−r)²',w*.75,93);
      c.fillText(num(volume),w*.25,114);c.fillText(num(wrong),w*.75,114);
    });
  }
  Lab.pages.wash={
    t:'挖掉中间',
    init(){
      S={axis:0,i:4,wrong:false,...store.get('wash')};
      parent=group();parent.rotation.y=1.24;stack=null;
      draw(target());
      K.labels([
        {side:'l',c:red,txt:()=>'外半径 <b>R</b><em>'+num(radii()[1])+'</em>',p:()=>parent.localToWorld(selected.far.clone())},
        {side:'r',c:blue,txt:()=>'内半径 <b>r</b><em>'+num(radii()[0])+'</em>',p:()=>parent.localToWorld(selected.near.clone())},
        {side:'l',pri:1,txt:()=>'转轴 <b>y = '+axes[S.axis]+'</b>',p:()=>point(parent,actual[0].x-.94,0,0)}
      ]);
      K.view({th:.54,ph:1.23,tg:[0,-.06,0],r:3.68,w:5.65},true);
    },
    tools:()=>[seg(axes.map((a,i)=>[i,'y = '+(a===-1?'−1':a)]),S.axis,i=>{choose(S.i,i);K.build()},'axis')],
    tap(e){const h=K.pick(e,rings)[0];if(h)choose(h.object.userData.i)},
    step:dir=>choose((S.i+dir+N)%N),
    panel(){
      const [R,r]=formula[S.axis];
      return [h2('03','挖掉中间'),p('外、内半径都是到转轴的距离。移动转轴，比较同一片的两个半径。'),chart(),
        fx('<span class="c1">R = '+R+'</span>　<span class="c2">r = '+r+'</span>','s'),
        fx('V = '+int('0','4','π(<span class="c1">R²</span> − <span class="c2">r²</span>) dx')),
        kv([['垫圈法体积',()=>(S.axis%2?'16π/3':'8π/3')+' ≈ '+num(volume),'hl']]),
        btn(S.wrong?'收起对比':'常见错误　π(R−r)²',()=>{S.wrong=!S.wrong;save();K.build();if(S.wrong)K.$('#panel').scrollTop=K.$('#panel').scrollHeight},'','wrong'),
        S.wrong?[compare(),p('先减再平方得到半径 R−r 的实心小圆。四根轴都算出 8π/15 ≈ '+num(wrong)+'，漏掉了转轴位置的影响。')]:null,
        tip('y=0 和 y=2 算出来一样大，是这个区域的巧合，不是规律。','no')];
    }
  };
})();
