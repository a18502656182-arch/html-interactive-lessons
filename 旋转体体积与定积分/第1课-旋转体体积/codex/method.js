(() => {
 const {V3,store,seg,btn,h2,kv,p,tip,fx,int,lerp}=K;
 const {mat,group,drop,graph,num,bar,dot,point,animate}=Lab;
 const problems=[
   ['sqrt','x',0,'√x 下方，绕 x 轴',0,'区域紧贴着轴，中间没有空。','4','πx','8π'],
   ['sin','y',0,'sin x 下方，绕 y 轴',2,'横着切要把 x 用 y 表示，得解出两个 arcsin。竖着切，半径就是 x，高就是 sin x。','π','2πx sin x','2π²'],
   ['leaf','x',0,'√x 与 x/2 之间，绕 x 轴',1,'区域和轴之间有空隙，切出来是垫圈。','4','π(x−x²/4)','8π/3'],
   ['leaf','x',-1,'√x 与 x/2 之间，绕 y=−1',1,'轴离区域有距离，内外半径都要加 1。','4','π[(√x+1)²−(x/2+1)²]','16π/3'],
   ['sqrt','y',0,'√x 下方，绕 y 轴',2,'两种都写写看。横切时外半径 4、内半径 y²，竖切时半径 x、高 √x。','2','π(16−y⁴)','128π/5']
 ];
 const horizontal={a:0,b:2,g:y=>y*y,f:()=>4};
 const choices=['圆片','垫圈','圆筒'],q5=['只能垫圈','只能圆筒','两种都行'];
 let S,g,stage,wrong=null,vol;
 const current=()=>problems[S.index],passed=()=>S.ok[S.index],save=()=>store.set('method',S);
 const isShell=()=>S.index===1||S.index===4&&S.method==='shell';
 const methodName=()=>S.index===4?isShell()?'圆筒法':'垫圈法':choices[current()[4]]+'法';
 function scene(reveal=false){
   K.stop();drop(g);g=group(stage);
   const [id,axis,k]=current(),s=Vol.SH[id],vertical=axis==='y',solved=passed();
   const useShell=isShell(),flat=vertical&&!useShell,unit=vertical?3.68/s.b:k===-1?1.03:1.48;
   vol=useShell?Vol.shell(s):Vol.washer(flat?horizontal:s,k);
   const base=group(g);base.scale.setScalar(unit);
   let marks=[],list=[],h,tg;
   if(!vertical){
     base.rotation.y=1.19;const len=solved?4*unit+3.4:4*unit;
     M.axis([-(len/2+.89)/unit,0,0],[(len/2+.89)/unit,0,0],mat.gold,base,.034/unit);
     h=3.98;tg=-.1;
   }else{
     base.position.y=solved?-1.85:-.89;
     M.axis([0,0,0],[0,(solved?4.79:3.58)/unit,0],mat.gold,base,.034/unit);
     h=solved?4.42:3.72;tg=solved?-.10:.24;
   }
   K.floor.position.y=(vertical?base.position.y:-(2-k)*unit)-.02;
   if(!solved){
     const poly=Vol.poly(s,66).map(([x,y])=>vertical?[x,y]:[x-2,y-k]);
     Lab.lathe(base,poly,{axis,seg:112});
     marks.push({side:'l',t:'转轴 <b>'+(k?'y = −1':axis)+'</b>',p:()=>vertical?point(base,0,3.38/unit,0):point(base,-2-.76/unit,0,0)});
   }else if(useShell){
     const n=10;
     for(let i=0;i<n;i++){
       const q=Lab.shellSample(s,n,i),hot=i===4,o=Lab.shellPiece(q,base,hot);
       if(hot){
         list.push(t=>o.position.y=q.y+2.43*t/unit);
         marks.push({side:'l',t:'半径 <b>x</b>',p:()=>point(base,-q.x,o.position.y+q.h,0)},
           {side:'r',t:'高 <b>f(x)</b>',p:()=>point(base,q.x1,o.position.y+q.h*.5,0)});
       }
     }
   }else{
     const n=8,mid=flat?7:4;
     for(let i=0;i<n;i++){
       const q=Vol.cut(flat?horizontal:s,n,i),[r,R]=Vol.radii(flat?horizontal:s,q.x,k);
       const o=Lab.sliced(base,r,R,q.d,i===mid);
       if(flat){
         o.rotation.z=Math.PI/2;
         list.push(t=>o.position.y=q.x0+t*(i<mid?i*.055:1.78));
       }else{
         list.push(t=>o.position.x=q.x0-2+t*((i-3.5)*.07+(i<mid?-1.45:i===mid?.86:1.46))/unit);
       }
       if(i===mid){
         const start=new V3(-.018,0,0),outer=new V3(-.018,.96*R,.28*R),inner=new V3(-.018,-.6*r,.8*r);
         if(flat){start.x=outer.x=inner.x=q.d+.018;outer.y=-R*.81;outer.z=R*.586;inner.y=.6*r}
         bar(o,start,outer,.020/unit,mat.cream);dot(o,outer,.042/unit,mat.cream);
         marks.push({side:flat?'r':'l',t:'外半径 <b>R</b>',p:()=>o.localToWorld(outer.clone())});
         if(r>0){bar(o,start,inner,.027/unit,mat.blue);dot(o,inner,.05/unit,mat.blue);marks.push({side:flat?'l':'r',t:'内半径 <b>r</b>',c:Lab.blue,p:()=>o.localToWorld(inner.clone())})}
       }
     }
   }
   K.labels(marks);
   K.view({th:.50,ph:vertical?.97:1.18,tg:[0,tg,0],r:h,w:vertical?4.75:solved?5.75:4.62},!reveal);
   const update=t=>{list.forEach(f=>f(t));K.touch()};
   if(reveal){update(0);animate(.8,update)}else update(1);
 }
 function go(i){
   if(i<0||i>4||i>0&&!S.ok[i-1])return;
   S.index=i;wrong=null;save();scene();K.build();K.$('#panel').scrollTop=0;Lab.enter(g);
 }
 function answer(i){
   if(passed())return;
   if(i!==current()[4]){wrong=i;K.build();K.toast('再看切片与转轴的方向');return}
   S.ok[S.index]=true;wrong=null;save();scene(true);K.build();K.$('#panel').scrollTop=0;
 }
 function switchTo(v){
   if(v===S.method)return;
   S.method=v;save();scene(true);K.build();
 }
 function restart(){S.ok=[false,false,false,false,false];S.method='washer';go(0)}
 Lab.pages.method={
   t:'该用哪种切法',
   init(){S={index:0,method:'washer',ok:Array(5).fill(false),...store.get('method')};stage=group();g=null;wrong=null;scene()},
   pick(){
     const nav=seg(problems.map((q,i)=>[i,''+(i+1)]),S.index,go,'qstep');
     [...nav.children].forEach((b,i)=>{b.disabled=i>0&&!S.ok[i-1];b.classList.toggle('ok',!!S.ok[i]);if(b.disabled)b.style.opacity='.48'});return nav;
   },
   tools(){
     if(!passed()){
       const ops=seg((S.index===4?q5:choices).map((s,i)=>[i,s]),-1,answer,'answer');
       if(wrong!==null){ops.children[wrong].style.color=Lab.red;ops.children[wrong].style.background='#ffe3dc'}
       return [ops];
     }
     return [S.index===4?seg([['washer','垫圈法'],['shell','圆筒法']],S.method,switchTo,'compare'):btn('下一题',()=>go(S.index+1),'pri','next-problem')];
   },
   panel(){
     const [id,axis,k,title,a,hint,stop,f,exact]=current(),last=S.index===4,done=passed();
     return [h2('05','该用哪种切法'),p('第 '+(S.index+1)+' / 5 题　<b>'+title+'</b>'),graph(Vol.SH[id],{axis,k,H:143}),
       done?[tip('<b>答对了</b>　'+(last?'两种方法得到相同体积。':hint),'ok'),
         fx(int('0',stop,f+' d'+(last?'y':'x'))+' = '+exact,'s'),
         last?fx(int('0','4','2πx√x dx')+' = 128π/5','s'):null,
         kv([[methodName()+' · 体积',()=>num(vol),'hl']]),
         last?btn('再做一轮',restart,'','retry'):null]:
       [tip(wrong===null?'观察转轴和区域，在画面下方选择切法。':hint,wrong===null?'':'no'),p('垂直于轴切，得到圆片或垫圈。平行于轴切，得到圆筒。选半径和高更容易表达的方法。')]];
   }
 };
})();
