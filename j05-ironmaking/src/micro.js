import {smooth} from './mesh.js'
export const site=(id,v)=>id===1?['tube','tube','lime'][v]:id===3?[,, 'blast','ore'][v]:null
const points={tube:[-1.53,3.32,.09],lime:[1.72,1.03,.24],blast:[.95,2.39,.32],ore:[0,5.67,.34]}
const palette={
 Fe:['#c5f9ff','#329ecf','#0e426e','#57bfe9'],
 C:['#e0eaf0','#50606c','#121925','#899faa'],
 O:['#ffcec0','#f64626','#740a0a','#ff8166'],
 Ca:['#ebffac','#70aa56','#295136','#adf588'],
 H:['#fff','#eefcff','#7896ac','#fff']
}
const gold='#ffd282',mix=(a,b,u)=>a+(b-a)*u
export function optics(main,project){
 const el=n=>main.querySelector('#'+n),lens=el('micro'),canvas=el('particles'),g=canvas.getContext('2d')
 const leader=el('leader'),back=el('swap'),cv=el('world')
 let last,small,big,scale,dx,dy,kind
 const write=(n,t)=>{if(el(n).textContent!==t)el(n).textContent=t}
 function layout(id,s,mobile,w,h){
  kind=site(id,s.v)
  const swap=kind&&s.swap
  main.classList.toggle('linked',!!kind)
  main.classList.toggle('swapped',!!swap)
  el('track').hidden=id!==1
  lens.hidden=!kind;back.hidden=!swap;leader.style.display=kind?'':'none'
  const article=main.querySelector('article'),foot=main.querySelector('footer')
  const top=article.offsetHeight?article.offsetTop+article.offsetHeight+7:0
  const bottom=foot.offsetTop-8
  const split=mobile?Math.round(bottom-(bottom-top)*(swap?.31:.416)):0
  const left=mobile||s.zoom>1&&!kind?0:Math.round(w*(kind?.277:.28))
  const y=mobile?top:0,base=mobile?(kind?split-7:Math.max(y+80,bottom-38)):h
  big=[left,y,w-left,base-y]
  small=mobile?[9,split,w-18,bottom-split]:[w*.018,Math.max(top,h*.437),w*.254,h*.915-Math.max(top,h*.437)]
  let region=big
  scale=1;dx=dy=0
  if(kind){
   let [x,y,a,b]=big
   if(!mobile){y=h*.025;b=bottom-y;a-=w*.016}
   const place=(node,[x,y,a,b])=>Object.assign(node.style,{left:x+'px',top:y+'px',width:a+'px',height:b+'px'})
   place(lens,swap?[x,y,a,b]:small)
   if(swap){
    if(!mobile)region=[left,0,w-left,bottom]
    let [X,Y,A,B]=small
    scale=Math.min(A/region[2],B/region[3])
    dx=X+(A-scale*region[2])/2-region[0]*scale
    dy=Y+(B-scale*region[3])/2-region[1]*scale
    place(back,small)
   }
   const r=Math.min(2.5,Math.max(1.5,devicePixelRatio)),cw=Math.round(canvas.clientWidth*r),ch=Math.round(canvas.clientHeight*r)
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;last=null}
  }
  cv.style.transform=swap?'translate('+dx+'px,'+dy+'px) scale('+scale+')':''
  const clip='inset('+region[1]+'px 0 '+(h-region[1]-region[3])+'px '+region[0]+'px)'
  cv.style.clipPath=el('pins').style.clipPath=clip
  return big
 }
 function connect(mobile,swap){
  const [x,y]=project(points[kind]),[l,t,w,h]=big
  if(x<l||x>l+w||y<t||y>t+h){leader.style.visibility='hidden';return}
  leader.style.visibility=''
  const a=x*scale+dx,b=y*scale+dy,r=Math.max(8,Math.min(w,h)*.052*scale)
  const u=mobile?a:lens.offsetLeft+(swap?0:lens.offsetWidth)
  const v=mobile?lens.offsetTop+(swap?lens.offsetHeight:0):Math.min(lens.offsetTop+lens.offsetHeight-20,Math.max(lens.offsetTop+24,b))
  const angle=Math.atan2(v-b,u-a)
  let str=[a,b,r,u,v].join()
  if(str===leader.key)return
  leader.key=str
  leader.innerHTML='<path d="M'+(a+r*Math.cos(angle))+' '+(b+r*Math.sin(angle))+' L'+u+' '+v+'"/><circle cx="'+a+'" cy="'+b+'" r="'+r+'"/><circle cx="'+u+'" cy="'+v+'" r="3" fill="currentColor"/>'
 }
 function circle(x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2)}
 function ball(k,x,y,r,ring=false,label=k){
  const c=palette[k]
  g.save();g.translate(x,y)
  if(ring){g.strokeStyle=gold;g.lineWidth=1.9;g.shadowColor='#ffa520';g.shadowBlur=9;circle(0,0,r+4);g.stroke()}
  g.shadowColor='#00111e';g.shadowBlur=6;g.shadowOffsetY=3
  let light=g.createRadialGradient(-r*.39,-r*.54,0,0,0,r)
  ;[0,.41,.86,1].forEach((p,i)=>light.addColorStop(p,c[i]))
  g.fillStyle=light;circle(0,0,r);g.fill()
  g.shadowBlur=0;g.shadowOffsetY=0
  g.fillStyle='#fff9';g.beginPath();g.ellipse(-r*.37,-r*.61,r*.29,r*.093,-.53,0,7);g.fill()
  g.font='bold '+r*(label.length>2?.78:1.07)+'px Georgia'
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=k==='H'?'#102433':'white';g.shadowBlur=3
  g.fillText(label,0,r*.09);g.restore()
 }
 function line(x,y,X,Y,dash=false){
  g.save();g.beginPath();g.moveTo(x,y);g.lineTo(X,Y)
  if(dash)g.setLineDash([4,5])
  g.strokeStyle=dash?'#ffd282b0':'#c1dfef';g.lineWidth=dash?1.6:7;g.stroke();g.restore()
 }
 function transfer(p,feed){
  for(const i of [0,1,2]){
   let y=32+i*67,x=i===1?136:96,u=smooth(p,.17+.1*i,.64+.1*i)
   g.save();g.globalAlpha=feed;line(x,y,260,y,true);line(300,y,341,y)
   if(u>.945)line(260,y,300,y)
   ball('C',300,y,20);ball('O',341,y,18);g.restore()
   ball('O',mix(x,260,u),y,18,true)
  }
  ball('Fe',56,73,25);ball('Fe',74,128,25)
 }
 function blast(p){
  let first=smooth(p,.08,.38),second=smooth(p,.55,.88)
  let x=mix(160,92,second),y=mix(100,64,second),X=mix(304,262,second),Y=mix(100,136,second)
  let ox=mix(110,116,first)-68*second,oy=mix(42,100,first)-36*second
  let px=mix(154,204,first)+14*second,py=mix(42,100,first)+36*second
  if(first<.19)line(ox,oy,px,py)
  if(first>.9){line(ox,oy,x,y);if(second<.13)line(x,y,px,py)}
  if(second>.82)line(px,py,X,Y)
  ball('C',x,y,22);ball('C',X,Y,22);ball('O',ox,oy,20);ball('O',px,py,20,true)
 }
 function lime(p,arrived,gas){
  // Overall atom accounting, not a reaction mechanism.
  const u=smooth(p,0,.88),y=72+smooth(p,.33,1)*48
  const C=[mix(76,127,u),y],A=[mix(76,105,u),mix(36,y-32,u)],B=[mix(76,105,u),mix(108,y+32,u)]
  let O=[mix(190,165,u),mix(71,y,u)],H=[mix(218,267,u),mix(60,58,u)]
  let D=[mix(316,296,u),mix(138,81,u)],F=[mix(344,325,u),mix(126,58,u)]
  if(p>0){
   g.save();g.globalAlpha=Math.min(1,p*1.9)
   for(let i=0;i<54;i++){
    let a=i*2.4,r=52+i%6*4
    g.fillStyle='rgba(219,249,255,'+(.17+i%4*.065)+')'
    circle(112+Math.cos(a)*r,y+Math.sin(a)*r*.92,2+i%4);g.fill()
   }
   g.restore()
  }
  if(gas){
   g.save();g.globalAlpha=.8;line(46,96,86,96);ball('C',46,96,20);ball('O',86,96,18);g.restore()
  }
  if(arrived){line(...A,...C);line(...B,...C);if(u>.86)line(...C,...O)
   ball('O',...A,17);ball('O',...B,17);ball('C',...C,18)}
  if(u<.19)line(...O,...H)
  if(u>.8)line(...D,...H)
  line(...D,...F)
  ball('Ca',mix(33,51,u),mix(167,y,u),25,false,u===0?'Ca²⁺':'Ca')
  ball('O',...O,18);ball('H',...H,12)
  ball('O',...D,18);ball('H',...F,12)
  if(u===0){g.fillStyle='white';g.font='bold 18px Arial';g.fillText('−',231,47);g.fillText('−',357,114)}
 }
 function draw(s,rx,mobile){
  if(!kind)return
  connect(mobile,s.swap)
  let p=kind==='lime'?rx.cloud:kind==='tube'?rx.red:(s.t%8)/8
  const arrived=kind==='lime'&&s.heat&&s.p>=.31
  const feed=kind==='tube'?smooth(s.p,0,.09):1
  const gas=kind==='lime'&&!arrived&&s.p>.1&&s.p<.976
  let key=[kind,p,arrived,s.heat,s.swap,feed,gas].join()
  if(last===key)return
  last=key
  let title,formula
  if(kind==='blast'){
   title=p<.5?'焦炭燃烧放热':'高温下生成 CO'
   formula=p<.5?'C + O₂ → CO₂  （点燃）':'CO₂ + C → 2CO  （高温）'
  }else if(kind==='lime'){
   title=gas?'CO 通过 · 仍澄清':!arrived?'澄清 · 未检出 CO₂':p<1?'生成白色沉淀':'碳酸钙使水浑浊'
   formula=arrived?'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O':'石灰水中有 Ca²⁺ 和 OH⁻'
  }else{
   title=kind==='tube'&&!s.heat?'常温 · 氧未转移':p===0?'氧仍在氧化铁中':p===1?'氧进入了 CO₂':'金环标出转移的氧'
   formula=kind==='tube'&&!s.heat?'Fe₂O₃ 与 CO 无明显反应':'Fe₂O₃ + 3CO → 2Fe + 3CO₂  （高温）'
  }
  write('phase',title);write('reaction',formula);write('magnify',s.swap?'↙ 看装置':'↗ 放大')
  lens.dataset.site=kind;lens.dataset.extent=p
  const w=canvas.width,h=canvas.height,k=Math.min(w/388,h/198)
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h)
  g.setTransform(k,0,0,k,w/2-k*194,h/2-k*99)
  if(kind==='lime')lime(p,arrived,gas)
  else if(kind==='blast')blast(p)
  else transfer(.17+.67*p,feed)
 }
 return {layout,draw}
}
