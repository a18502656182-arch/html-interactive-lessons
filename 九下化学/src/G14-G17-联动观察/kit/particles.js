// Coordinates are in model space. The camera looks down -z. Atom materials
// are shaded on a unit sphere once, then instanced as projected impostors.
export const MP={
 Fe:['铁',[132,162,191],.423],Cu:['铜',[236,102,47],.418],Al:['铝',[195,209,232],.416],Zn:['锌',[149,128,214],.436],Mg:['镁',[121,221,190],.421],S:['硫',[255,195,23],.395],Au:['金',[255,177,19],.434],Si:['硅',[206,166,96],.4],Cr:['铬',[74,177,156],.422],Bi:['铋',[232,135,213],.462],Sn:['锡',[177,199,222],.412],Film:['保护层',[236,187,75],.21],e:['电子',[255,219,96],.083],
  C:['碳',[44,54,68],.405], O:['氧',[236,27,26],.341],
  H:['氢',[228,243,251],.211], N:['氮',[34,109,235],.35],
  Ca:['钙',[154,97,243],.39]
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(v,a,b)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const {PI,sin,cos,sqrt,hypot,exp}=Math;
const TAU=PI*2;
function litOrbs(){
  const m=196, types=Object.keys(MP);
  const sprites={}, pixels={}, contexts={};
  for(const el of types){
    let s=sprites[el]=document.createElement('canvas'); s.width=s.height=m;
    let c=contexts[el]=s.getContext('2d');pixels[el]=c.createImageData(m,m);
  }
  const box=(a,b,k)=>clamp((1-Math.max(Math.abs(a),Math.abs(b)))*k+.5);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){
    const x=(i+.5)*2/m-1, y=1-(j+.5)*2/m, n=x*x+y*y;
    if(n>=1)continue;
    const z=sqrt(1-n), at=(i+j*m)*4;
    const top=clamp(.56*y+.53*z-.55*x), glancing=(1-z)**3;
    const soft=exp(-((x+.35)**2*5+(y-.51)**2*7));
    const fill=.38+.58*top+.19*soft-.16*exp(-4*(y+.52)**2);
    // Reflected softboxes, silver rim, a thin strip of bounced light below
    // the equator and a second cool light on the opposite edge.
    const sx=x+.255, sy=y-.505, ax=sx*.94+sy*.34, ay=-sx*.34+sy*.94;
    const spec=.53*box(ax/.247,ay/.085,2.2)*(.75+.25*cos(ax*12))+
      .86*exp(-145*(ax*ax+ay*ay))+.16*exp(-27*(ax*ax+ay*ay))+
      .13*box((ax+.01)/.22,(ay-.14)/.03,1.9);
    const side=.74*exp(-(((z-.50)*24)**2+((x-.81)*7)**2+((y-.33)*3.1)**2))+
      .27*exp(-((z-.4)**2*300+(x+.94)**2*13+y*y*5))+
      .38*exp(-((z-.29)**2*230+(y+.91)**2*40+x*x*6));
    const env=26*soft+4*top+9*smooth(y,-.04,.1);
    const sky=glancing*.95+side+.24*exp(-90*(y-.14)**2)*n;
    const a=clamp((1-n)*m*.29)*255;
    for(const el of types){
      const b=MP[el][1], data=pixels[el].data;
      const val=fill+(el==='H'?.055:0);
      data[at]=b[0]*val+env*.80+sky*130+spec*252;
      data[at+1]=b[1]*val+env+sky*210+spec*265;
      data[at+2]=b[2]*val+env*1.22+sky*248+spec*271;
      data[at+3]=a;
    }
  }
  for(const el of types)contexts[el].putImageData(pixels[el],0,0);
  const bead=sprites.bubble=document.createElement('canvas');
  bead.width=bead.height=80;
  let c=bead.getContext('2d'),g=c.createRadialGradient(40,40,0,40,40,39);
  [[0,'#59aff000'],[.58,'#238acf10'],[.8,'#c6f6ff21'],[.92,'#c6f6ffad'],[1,'#2369a166']].forEach(a=>g.addColorStop(...a));
  c.fillStyle=g;c.fillRect(0,0,80,80);
  c.strokeStyle='#fff';c.lineCap='round';c.lineWidth=5;c.beginPath();c.arc(40,40,29,3.75,4.48);c.stroke();
  c.lineWidth=3;c.beginPath();c.arc(40,40,33,.55,1.73);c.stroke();
  for(const key of [...types,'bubble']){
    const blur=sprites[key+'D']=document.createElement('canvas');
    blur.width=blur.height=80;const d=blur.getContext('2d');
    d.filter='blur(3px)';d.drawImage(sprites[key],10,10,60,60);
  }
  return sprites;
}
const item=(title,key,els,hint)=>[title,key,els,hint]
export function views(k,v){
 const a=COURSE.stations[k];return a.opts[v].modes||a.modes||[]
}
let materialCache;
export function createMicro(host,onTip=()=>{},custom){
  const mat=materialCache||(materialCache=litOrbs());
  const cv=document.createElement('canvas'), c=cv.getContext('2d');
  cv.style.cssText='display:block;width:100%;height:100%;touch-action:none;user-select:none;cursor:grab';
  cv.tabIndex=0;cv.setAttribute('aria-label','粒子模型。拖动旋转，滚轮缩放，双击复位。方向键可旋转，回车追踪主粒子。');
  host.appendChild(cv);
  let W=0,H=0,dpr=1,F=0,cx,cy,s={mode:0,station:2,variant:0,p:.38,playing:false,labels:true,track:false};
  let yaw=0,pitch=0,roll=0,zoom=1,t=0,prev=0,dirty=true,items=[],labels=[],hits=[],hover=null,chosen=null,hero;
  const pointers=new Map();let down=null,gap=0;
  const dotCloud=Array.from({length:127},(_,i)=>[i*.61803399%1, i*.37513%1, .5+.5*sin(i*217.192), i*.038641%1]);
  const resize=()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h){W=H=0;return}
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=w;H=h;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingEnabled=true;
    cx=W*.50;cy=H*.5;F=Math.min(W/5.20,H/3.18);dirty=true;
  };
  const ro=new ResizeObserver(resize);ro.observe(host);resize();
  function project(x,y,z){
    let f=F*8.5/(8.5-z);
    return {x:cx+f*x,y:cy-f*y,z,f};
  }
  function local(x,y,z,rx=0,ry=0,rz=0,k=1){
    const a=cos(rz),b=sin(rz),d=cos(ry),e=sin(ry),h=cos(rx),l=sin(rx);
    return (i=0,j=0,m=0)=>{
      const q=i*d+m*e,w=m*d-i*e,v=j*h-w*l;
      return project(x+k*(q*a-v*b),y+k*(q*b+v*a),z+k*(w*h+j*l));
    };
  }
  function atom(id,el,kind,p,k,a=1){
    const r=MP[el][2]*k*p.f;
    const q={...p,r,id,el,kind,a};
    if(a>.005)items.push(q);
    return q;
  }
  function bond(u,v,k,multi=1,fade=1){
    const a=Math.min(u.a,v.a)*fade;
    if(a<.015)return;
    items.push({u,v,k,multi,a,z:Math.min(u.z,v.z)-.007});
  }
  function mol(id,kind,origin,k=1,al=1,phi=0,theta=0,beta=0){
    const f=local(...origin,beta,theta,phi,k);
    const add=(n,el,x=0,y=0,z=0)=>atom(id+n,el,kind,f(x,y,z),k,al);
    const p=add(0,kind==='nit'?'N':kind==='cal'?'Ca':kind==='h'?'H':kind==='co'||kind==='carbonate'?'C':'O');
    if(kind==='water'||kind==='oh'){
      if(kind==='water')bond(p,add(1,'H',-.475,-.367),k);
      bond(p,add(2,'H',.475,-.367),k);
    }else if(kind==='co'){
      bond(p,add(1,'O',-.94),k,2);bond(p,add(2,'O',.94),k,2);
    }else if(kind==='carbonate'){
      for(let i=0;i<3;i++)bond(p,add(i+1,'O',cos(i*TAU/3)*.88,sin(i*TAU/3)*.88),k);
    }else if(kind==='ox'||kind==='nit')bond(p,add(1,p.el,.90),k,kind==='nit'?3:2);
    return p;
  }
  function call(p,txt,dx,dy,force=false,ink='#e3faff'){
    if(p && p.a>.35 && (s.labels||force))labels.push({p,txt,dx,dy,ink});
  }
  function drawLabel({p,txt,dx,dy,ink}){
    if(p.x<0||p.x>W||p.y<0||p.y>H)return;
    const fs=clamp(Math.round(F*.176),13,20);
    // Some local whiteboard fonts lack subscript digits and ion charges.
    const parts=Array.from(txt).map(t=>{
      const sym='₁₂₃₄₅²⁺⁻'.indexOf(t),tiny=sym>=0;
      const char=tiny?'123452+−'[sym]:t;
      const font='600 '+(tiny?fs*.72:fs)+'px "Microsoft YaHei UI","PingFang SC",sans-serif';
      c.font=font;
      return {char,font,offset:tiny?(sym<5?.23:-.35)*fs:0,width:c.measureText(char).width};
    });
    const w=parts.reduce((num,p)=>num+p.width,0);
    const left=dx<0, pad=7;
    const x=clamp(p.x+F*dx, left?w+pad+7:6, left?W-6:W-w-pad-7);
    const y=clamp(p.y+F*dy,fs,H-fs);
    const nx=x+(left?1:-1)*F*.15,dist=hypot(nx-p.x,y-p.y);
    if(dist<p.r+6)return;
    c.save();c.lineWidth=1.1;c.strokeStyle=ink;c.globalAlpha=.8;
    c.shadowBlur=5;c.shadowColor='#001834';c.beginPath();
    c.moveTo(p.x+(nx-p.x)*p.r/dist,p.y+(y-p.y)*p.r/dist);
    c.lineTo(nx,y);c.lineTo(x,y);c.stroke();
    c.fillStyle=ink;c.globalAlpha=1;c.textBaseline='middle';c.textAlign='left';
    let pen=x+(left?-w-5:5);
    for(const glyph of parts){c.font=glyph.font;c.fillText(glyph.char,pen,y+glyph.offset);pen+=glyph.width}
    c.restore();
  }
  function drawBond({u,v,k,multi}){
    const dx=v.x-u.x,dy=v.y-u.y,d=hypot(dx,dy);
    const width=(multi===3?.063:multi===2?.083:.13)*k*(u.f+v.f)*.5;
    if(d<width)return;
    c.save();c.translate(u.x,u.y);c.rotate(Math.atan2(dy,dx));
    let a=Math.max(0,u.r*.83),b=Math.min(d,d-v.r*.83);
    if(b>a){
      for(let j=0;j<multi;j++){
        let y=(j-(multi-1)*.5)*width*1.92-width*.5;
        let g=c.createLinearGradient(0,y,0,y+width);
        const stops=['#6f96ac','#faffff','#bcdcea','#507a9f','#183c63','#8ab3cc'];
        if(dx<0)stops.reverse();
        for(let j=0;j<6;j++)g.addColorStop(j*.2,stops[j]);
        c.fillStyle=g;c.fillRect(a,y,b-a,width);
        if(width>3){
          let l=c.createLinearGradient(a,0,b,0);
          l.addColorStop(0,'#071327db');l.addColorStop(.33,'#12386700');l.addColorStop(.67,'#21496300');l.addColorStop(1,'#031d48cf');
          c.fillStyle=l;c.fillRect(a,y,b-a,width);
        }
      }
    }
    c.restore();
  }
  function ring(p,selected){
    const ringR=p.r+4+(selected?1:0);
    c.save();c.shadowBlur=7;c.shadowColor=selected?'#ffc142':'#89ffff';
    c.lineWidth=1.6;c.strokeStyle=selected?'#ffdc74':'#daffff';
    c.beginPath();c.arc(p.x,p.y,ringR,0,TAU);c.stroke();
    if(selected){
      c.lineWidth=2.1;
      for(let j=0;j<2;j++){
        c.beginPath();c.arc(p.x,p.y,ringR+4,t*.52+j*PI,t*.52+j*PI+.56);c.stroke();
      }
    }
    c.restore();
  }
  function reveal(p){
    if(!p||!W||W<154)return;
    const title=MP[p.el][0]+' · '+p.el,detail=chosen===p.id?'再次点击取消追踪':'点击追踪';
    c.save();
    const fs=clamp(F*.136,12,17);
    c.font='600 '+fs+'px "Microsoft YaHei UI","PingFang SC",sans-serif';
    const a=c.measureText(title).width,w=a+c.measureText(detail).width+36,h=fs+16;
    const x=clamp(p.x-w*.5,3,W-w-3),y=p.y-p.r-h>11?p.y-p.r-h-9:clamp(p.y+p.r+9,3,H-h-3);
    c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,7);
    else c.rect(x,y,w,h);
    c.fillStyle='#011735eb';c.fill();c.strokeStyle='#bcfaff8f';c.lineWidth=1;c.stroke();
    c.textBaseline='middle';c.fillStyle='#fafcff';c.fillText(title,x+11,y+h*.5);
    c.fillStyle='#94e7ff';c.fillText(detail,x+25+a,y+h*.5);c.restore();
  }
  function atmosphere(liquid) {
    for(let i=0;i<dotCloud.length;i++){
      const [x,y,z,b]=dotCloud[i],r=Math.max(.6,F*(i<19&&liquid?.008+.057*z*z:.003+.014*z*z*z));
      const xx=x*W+sin(t*.16+z*18)*F*.05,yy=((y+1000-t*(.01+.04*b)*(i<19?2:.47))%1)*(H+20)-10;
      if(i<19&&liquid){
        c.globalAlpha=.26+.53*b;c.drawImage(mat.bubble,xx-r,yy-r,r*2,r*2);
      }else{
        c.globalAlpha=(liquid?.12:.075)+(.24+.16*sin(3*t*b+i))*z;
        c.fillStyle='#a9ecff';c.beginPath();c.arc(xx,yy,r,0,TAU);c.fill();
      }
    }
    if(liquid)for(let i=0;i<6;i++){
      const x=(i%2?.945:.066)*W+F*.087*sin(.44*t+4*i);
      const y=H*((i*.185+1000.11-t*.032)%1);
      const r=F*(.064+dotCloud[i][2]*.107);
      c.globalAlpha=.42;c.drawImage(mat.bubbleD,x-r,y-r,r*2,r*2);
    }
    c.globalAlpha=1;
  }
  // Out-of-focus water around the selected portion of the liquid. The
  // surrounding molecules are context, not a second stoichiometric model.
  function solvent(fewer=false){
    const sites=[[-2.12,.71,.45],[1.74,.79,.4],[-1.72,-.84,.43],[2.08,-.42,.26],[.05,1.3,.25],[-2.15,-.17,.225],[2.37,1.16,.19],[-1.55,.81,.175],[.43,-1.32,.195],[-.88,-.89,.18],[1.92,.10,.185]];
    for(let i=0;i<sites.length;i++){
      if(fewer&&(i===1||i===3||i===4||i===7))continue;
      const [x,y,k]=sites[i],z=i<4?-.32:-1.18;
      mol('w'+i,'water',[x+.08*sin(.64*t+i*2),y+.1*cos(i+.42*t),z+.22*cos(t*.3+i)],k,i<4?.85:.38,i*2+.28*t,.45*sin(i+t*.27),.4*cos(i-.4*t));
    }
  }

  function precip(p,rx,ry){
    const d=smooth(p,.13,.56);
    const k=zoom*.82,base=local(-.16,.18-.47*d,0,rx,ry,.1+roll,k);
    const typ=d<.5?'co':'carbonate';
    const carbon=hero=atom('C','C',typ,base(),k);
    for(let i of [-1,1]){
      const m=i*.95*cos(PI*d/6),n=.95*sin(PI*d/6);
      const o=atom('O'+i,'O',typ,base(m,n),k);bond(carbon,o,k,d<.5?2:1);
    }
    const partner=atom('Ca','Ca','cal',base(1.98-.74*d,-.96+.22*d),k);
    const b=atom('third','O',d>.55?'carbonate':'oh',base(-1.55*(1-d),-1.32+.38*d),k);
    bond(carbon,b,k,1,d);
    const g=atom('h0','H',d>.55?'water':'oh',base(-.96+1.90*d,-1.32+.30*d+2.12*d*d),k*(1-.27*d));
    bond(b,g,k,1,1-d);
    const waterO=atom('w0','O',d>.55?'water':'oh',base(.19+d*1.08,1.17+.25*d),k*(1-.27*d));
    bond(waterO,g,k,1,d);
    const g1=atom('h1','H',d>.55?'water':'oh',base(.76+d*.86,1.01+.13*d),k*(1-.27*d));
    bond(waterO,g1,k);
    if(d<.09){
      call(waterO,'OH⁻',.56,.32);call(partner,'Ca²⁺',.47,.38);
      call(b,'OH⁻',-.55,.28);
    }
    if(d>.64){call(carbon,'CO₃²⁻',-.77,.05);call(partner,'Ca²⁺',.59,.19);call(waterO,'H₂O',.6,.05)}
    if(d>0){
      const grad=c.createRadialGradient(W*.5,H*.77,0,W*.5,H*.77,Math.min(W*.48,H*.245));grad.addColorStop(0,'#daeeff8a');grad.addColorStop(1,'#bdecff00');
      c.fillStyle=grad;c.globalAlpha=d*.52;c.fillRect(0,0,W,H);c.globalAlpha=1;
      for(let i=0;i<9;i++){
        let level=smooth(p,.19+.064*i,.45+.051*i),pos=-2.1+i*.54;
        if(level===0)continue;
        mol('prec'+i,'carbonate',[pos,-.13-level*1.34,-1],.194,level*.87,i*.6,ry*.6,rx);
        mol('ca'+i,'cal',[pos+.26,-.27-level*1.2,-1],.31,level*.87);
      }
    }
  }
  function dissolving(p,rx,ry){
    let d=smooth(p,.12,.72),k=.94*zoom;
    const f=local(0,-.10,0,rx,ry,.23*(1-d)+roll,k);
    const kind=d<.5?'co':'acid';
    const carbon=hero=atom('C','C',kind,f(),k);
    let angle=.52*d;
    const oxy=atom('o1','O',kind,f(.96*cos(angle),-.96*sin(angle)),k);
    const oxy2=atom('o2','O',kind,f(-.96*cos(angle),-.96*sin(angle)),k);
    const oxy3=atom('o3','O',d<.5?'water':'acid',f(.72*(1-d),1.05-.09*d),k*(.67+.33*d));
    const h1=atom('h1','H',d<.5?'water':'acid',f(1.04+.27*d,.8-.83*d),k*(.67+.33*d));
    const h2=atom('h2','H',d<.5?'water':'acid',f(.4-1.71*d,.8-.83*d),k*(.67+.33*d));
    bond(carbon,oxy,k,d<.42?2:1);bond(carbon,oxy2,k,d<.42?2:1);bond(carbon,oxy3,k,2,d);
    bond(oxy3,h1,k,1,1-d);bond(oxy3,h2,k,1,1-d);
    bond(oxy,h1,k,1,d);bond(oxy2,h2,k,1,d);
    const other=mol('other','co',[-1.62,.84,-.22],.42,.95,.49,ry-.2,.5);
    mol('otherB','co',[1.68,-.98,-.5],.34,.9,-.67,ry+.6,.3);
    if(d>.91){
      call(carbon,'H₂CO₃',-.37,.87);call(other,'CO₂',-.42,-.45);
    }else if(d<.12){
      call(carbon,'CO₂',-.61,-.71);call(oxy3,'H₂O',.67,-.15);
    }
  }
  function illustrate(p,rx,ry){
 const [title,key]=views(s.station,s.variant)[s.mode]||views(s.station,s.variant)[0]
 const [typ,a,b]=key.split(':'),v=s.variant,k=s.station,curr=COURSE.code
 const D=smooth(p,.17,.67),M=(x,y,d=D)=>x+(y-x)*d,low=zoom*.84
 const group=local(0,-.04,0,rx-.104,ry,.105+roll,low)
 const ball=(id,e,x,y,z=0,r=1,alpha=1)=>atom(id,e,e,group(x,y,z),low*r,alpha)
 const link=(one,two,n=1,f=1)=>bond(one,two,low,n,f)
 const at=(u,str,x=-.6,y=-.55)=>call(u,str,x,y)
 if(custom){
 const result=custom({key,state:s,p,t,ball,link,at,mol,local,atom,group,rx,ry,zoom})
 if(result){hero=result;return}
 }
 const haze=(types=['co','water'])=>{for(let i=0;i<12;i++){
 let angle=i*TAU/12+.062*t,x=2.42*Math.cos(angle),y=1.32*Math.sin(angle)
 if(Math.abs(x)<.82)continue
 mol('rim'+i,types[i%types.length],[x,y,-1.93+.28*sin(i+2*t)],.185+.149*dotCloud[i][2],.39+.43*dotCloud[i][3],i+.16*t,i,.36*sin(t+i))}}
 atmosphere(['acid','precip','water','leach','swap','dissolve','same'].includes(typ))
 if(typ==='seaZone'){
 const q=group(0,.22,0).y,g=c.createLinearGradient(0,q,0,H)
 g.addColorStop(0,'#3bf2ff3b');g.addColorStop(1,'#3083cb00');c.fillStyle=g;c.fillRect(0,q,W,H-q)
 c.save();c.setLineDash([4,6]);c.beginPath();c.moveTo(0,q);c.lineTo(W,q);c.strokeStyle='#b8fffc88';c.lineWidth=1.45;c.stroke();c.restore()
 for(let i=0;i<12;i++){
 let x=-2.21+.82*(i%6),y=-1.17+Math.floor(i/6)*.65+.087*sin(t+i)
 mol('pool'+i,'water',[x,y,-1.34],.345,.78,i+t*.33,ry,rx)}
 for(let i=0;i<5;i++){let f=(p+i*.23)%1,dir=(v===2?-1:1)*(i===4?-1:1)
 const x=(i%2?1:-1)*(1.42+i*.173),y=dir*(1-2*f)*1.17
 mol('moving'+i,'co',[x,y,-.43],.344,.86,i+t*.13,ry,rx)}
 let py=(v===2?1:-1)*(.91*(2*D-1)),m=hero=mol('carbon','co',[0,py,0],.788*zoom,1,roll+.19,ry,rx)
 at(m,'CO₂',-.53,py>.51?.54:-.5);return
 }
 if(typ==='airloss'){
 const disappear=v===0?D:v===1?D*.18:0
 for(let i=0;i<20;i++){
 const ox=i%5===0,j=(i%5+(Math.floor(i/5)*2+1))%5
 const u=mol('mix'+i,ox?'ox':'nit',[-2.06+j*.944+.134*sin(t*.76+i*2),1.03-Math.floor(i/5)*.73+.12*cos(t+i),-.14+.45*sin(i*7+t*.32)],ox?.536:.433,ox?1-disappear*(i===0?.36:1):.95,i+t*.34,ry+i,rx)
 if(i===0){hero=u;at(u,'O₂',-.34,-.37)}
 if(i===1)at(u,'N₂',.42,-.4)}
 return
 }
 if(typ==='exchange'){
 const c0=hero=ball('carbon','C',0,.03,0,1.38),o=ball('orig','O',1.28,.03,0,1.34)
 link(c0,o,D>.62?2:3)
 const sent=ball('trav','O',-2.58+1.37*D,.23-.2*D,.17*sin(D*PI),1.32)
 link(sent,c0,2,D)
 at(sent,'来自氧化铁',.38,.91);at(c0,D>.59?'CO₂':'CO',.53,-.79)
 return
 }
 if(typ==='loss'||typ==='fraction'){
 const r=typ==='fraction',d=r?.11:D
 let fe=hero=ball('f1','Fe',-1.08-.37*d,.58,0,1.34),f2=ball('f2','Fe',-1.08-.37*d,-.58,0,1.34)
 at(fe,r?'Fe × 2':'Fe',-.35,-.8)
 for(let i=0;i<3;i++){const ox=ball('m'+i,'O',.41+1.51*d+.18*sin(i),.96-i*.92,0,1.19)
 if(i===1)at(ox,r?'O × 3':'移向 CO',.83,.24)}
 if(r){at(f2,'112 / 160',-.11,.83);const y=H*.90
 c.fillStyle='#95c6e2';c.fillRect(W*.47,y,W*.38*.7,5);c.fillStyle='#ee6252';c.fillRect(W*.47+W*.38*.7,y,W*.38*.3,5)}
 return
 }
 if(typ==='layers'){
 for(let i=0;i<2;i++){
 const offset=(i?1:-1)*1.39
 const m=i?'Al':'Fe'
 for(let l=0;l<2;l++)for(let j=0;j<3;j++){let q=ball('met'+i+l+j,m,offset+(j-1)*.69+.07*l,-1.05+l*.61,0,.86)
 if(!l&&j===1){at(q,m,i?.58:-.6,.18);if(!i)hero=q}}
 for(let j=0;j<6;j++)for(let l=0;l<2;l++){
 if(!i&&(j===2||j===3&&l))continue
 const w=i?0:.12*sin(j*5+l)
 ball('ox'+i+j+l,(j+l)%3?'O':m,offset+(j-2.5)*.33,.12+l*.34+w,.08,.502,i?.94:.43+.57*D)}
 const u=mol('oxy'+i,'ox',[offset-.23,i?.98:1.09-.83*D,.04],.48,.96,roll+.26,ry,rx)
 at(u,i?'受阻':'可进入',i?.53:-.54,-.25)
 }return
 }


 if(typ==='dissolve'){solvent(true);dissolving(p,rx,ry);return}
 if(typ==='precip'){precip(p,rx,ry);return}
 if(typ==='metal'||typ==='wire'||typ==='rust'||typ==='film'||typ==='barrier'||typ==='glass'){
 const surface=['rust','film','barrier'].includes(typ),wire=typ==='wire',base=typ==='film'?'Al':a||(typ==='glass'?'Si':'Fe')
 const alt=typ==='glass'?'O':b,scar=typ==='barrier'&&v===3
 const shift=surface?-.69:wire?-.14:0
 const order=local(0,shift,0,rx-.26,ry+.29,roll+.052,low)
 const metalBall=(id,e,i,j,z,r=1,alpha=1)=>atom(id,e,e,order(i,j,z),low*r,alpha)
 let left,right
 for(let l=0;l<3;l++)for(let j=0;j<(surface?2:3);j++)for(let i=0;i<6;i++){
 let isB=!!alt&&(i+j*6+l*4)%5===1
 let pos=(i-2.59)*.745+(j%2)*.262
 if(typ==='metal'&&COURSE.stations[k].deform&&j===2)pos+=(v===0?.37:.07)*D
 if(typ==='glass')pos+=.205*Math.sin(i*3+l*j)
 const el=isB?alt:base,at=metalBall('m'+l+j+i,el,pos,(j-(surface?.5:1))*.648+(isB?.05:0),(.96-l)*.69,isB&&alt==='C'?.57:.91)
 if(l===0&&j===(surface?1:2)&&i===1)left=at
 if(l===0&&isB)right=at
 }
 hero=left
 if(surface){
 const al=typ==='film',block=typ==='barrier',photo=curr==='6.3'&&k===1
 const r=al?.52+.48*D:block&&!scar?0:photo&&v===3?smooth(p,.06,.61):smooth(p,.145,.87)
 for(let l=0;l<2;l++)for(let j=0;j<2;j++)for(let i=0;i<13;i++){
 if(photo&&(v===1||v===2)&&i<6)continue
 let u=(i-6)*.34,breach=scar&&Math.abs(u)<.48,seed=dotCloud[21*l+j*11+i][2]
 if(block&&!breach){
 if(!j){let piece=metalBall('coat'+i+l,'Film',u,.97,-l*.49,.98);if(i===10&&!l)at(piece,'保护层',.39,-.35)}
 continue}
 if(al||seed<r*.76&&r>.11){
 const el=(j+i+l)%3===0?base:'O'
 const q=metalBall('top'+i+j*13+l*42,el,u+.05*j,.89+j*.356+(al?0:.44*seed*r),-l*.55,.578,al?.95:.91)
 if(!j&&!l&&i===3&&al)at(q,'氧化铝膜',-.12,-.62)
 }
 }
 for(let i=0;i<4;i++){
 let x=-1.8+1.13*i,d=.27*Math.sin(t*1.33+i)
 let isH=photo&&i<2&&(v===1||v===2)?v===2:i%2===1, molecule=mol('ab'+i,isH?'water':'ox',[x,.88+d*.33+Math.cos(i*7)*.11,-.54],.433,.98,i+t*.26,rx,ry)
 if(i===0||i===3)at(molecule,photo&&i===0&&v===1?'缺水':photo&&i===0&&v===2?'少氧':isH?'H₂O':'O₂',i<1?-.35:.39,-.31)
 }
 at(left,al?'Al':'Fe',-1.06,.13)
 }else{
 at(left,base,-.62,-.38)
 if(right)at(right,alt,.59,.39)
 if(wire){
 for(let i=0;i<13;i++){let x=(i*.612+Math.max(p-.421,0)*1.73+.04*sin(p*11+i))%1
 let e=metalBall('e'+i,'e',2.49-4.95*x,1.23+.156*sin(i-p*33),.28*sin(i*4),1);if(i===1)at(e,'e⁻',.41,-.25)}
 }}
 return
 }
 if(typ==='ore'){
 const arr={'Fe₂O₃':['Fe','Fe','O','O','O'],'Fe₃O₄':['Fe','Fe','Fe','O','O','O','O'],'FeS₂':['Fe','S','S'],'Cu₂(OH)₂CO₃':['Cu','Cu','O','O','H','H','C','O','O','O'],'Al₂O₃':['Al','Al','O','O','O'],'CuO':['Cu','O'],'MgO':['Mg','O']}[a]
 let count={}
 arr.forEach((el,i)=>{let j=count[el]||0;count[el]=j+1})
 let ix=0
 for(let [n,[e,len]] of Object.entries(count).entries()){
 for(let j=0;j<len;j++){
 const x=(ix+(j%3)*.91)-(Object.values(count).reduce((a,l)=>a+Math.min(l,3),0)*.91+Object.keys(count).length*.32)/2+.54
 const factor=arr.length>8?.649:arr.length>5?.85:1.05
 const q=ball(e+j,e,x*factor,(Math.floor(j/3)-.32)*.92+.17+.077*sin(t+j),.12*Math.cos(j),factor*1.09)
 if(!n&&!j)hero=q
 if(j===0)at(q,len+' '+e,n%2?.34:-.4,n%2?.68:-.69)}
 ix+=Math.min(len,3)*.91+.32
 }
 return
 }
 if(typ==='acid'||typ==='swap'||typ==='same'||typ==='leach'){
 const acid=typ==='acid',leach=typ==='leach',cu=typ==='same',m=a||'Cu',ok=!(acid&&m==='Cu'||cu),d=ok?smooth(p,.165,.625):0
 for(let i=0;i<11;i++)mol('bg'+i,'water',[(i*.552%1-.5)*5.3,(i*.236%1-.35)*2.27,-1.8+sin(i)*.36],.257,.56,i+t*.46,rx,ry)
 if(!leach)for(let i=0;i<14;i++){let j=i%7;const q=ball('base'+i,m,(j-3)*.739-(i>6?.19:0),-1.15,i>6?-.582:.086,.91);if(j===1&&i<7)at(q,m,-.45,.39)}
 const main=hero=ball('main',m,-.66-.52*d,leach?.13+.49*d:-.42+1.31*d,.11,1.05)
 at(main,d>.45?m+'²⁺':m,-.52,-.53)
 if(acid||leach){
 const A=ball('h1','H',M(.18,.77,d),M(.74,.82,d),0,1.38)
 const B=ball('h2','H',M(1.72,1.34,d),M(.11,.84,d),.12,1.38)
 if(leach){let O=ball('oo','O',M(.083,1.05,d),M(.1,.35,d),0,1.07);link(O,A,1,d);link(O,B,1,d);at(O,d>.57?'H₂O':'O²⁻',.45,.59)}
 else link(A,B,1,d)
 if(d<.45){at(A,'H⁺',.35,-.38);at(B,'H⁺',.49,-.36)}
 else if(!leach)at(B,'H₂',.52,-.48)
 }else{
 const atomCu=ball('copper','Cu',1.04-.23*d,.84-1.24*d,.03,1.06);at(atomCu,d>.6?'Cu':'Cu²⁺',.61,-.37)
 }return
 }
 if(typ==='reduce'){
 const f=smooth(p,.12,.82)
 for(let i of [-1,1]){let q=ball('Fe'+i,'Fe',-1.65+(1-f)*.12,i*.51,.16,1.19);if(i===1)at(q,f>.67?'Fe':'Fe₂O₃',-.31,-.74)}
 for(let i=0;i<3;i++){
 const d=smooth(p,.11+i*.13,.5+i*.127)
 const py=(1-i)*.946,ax=ball('C'+i,'C',1.21+.056*Math.sin(t+i),py,0,.888),ox=ball('O'+i,'O',1.98,py,.08,.895)
 link(ax,ox,d>.6?2:3)
 let moving=ball('move'+i,'O',M(-.85,.46,d),py+(i%2?1:-1)*.21*sin(d*PI),.26*sin(d*PI),.9)
 link(ax,moving,2,d)
 if(i===1){hero=moving;at(moving,'O',-.44,.48)}
 if(i===0)at(ox,d>.6?'CO₂':'CO',.42,-.36)
 }return
 }
 if(typ==='burn'||typ==='coke'){
 let d=smooth(p,.14,.73),burn=typ==='burn'
 let one=hero=ball('C','C',M(-1.72,burn?0:-1,d),0,0,1.25),ox1=ball('oa','O',M(.47,burn?-1:-1.92,d),0),ox2=ball('ob','O',M(burn?1.32:2,1.99-(burn?1:0),d),0)
 if(burn){link(ox1,ox2,2,1-d);link(one,ox1,2,d);link(one,ox2,2,d)}else{let c2=ball('C2','C',1.13,0);link(c2,ox1,2,1-d);link(c2,ox2,d>.5?3:2);link(one,ox1,3,d)}
 at(one,d>.68?burn?'CO₂':'CO':'C');at(ox2,d>.68?burn?'O':'CO':burn?'O₂':'CO₂',.44,.61);return
 }
 if(typ==='urea'){
 let d=smooth(p,.12,.85)
 let c0=hero=ball('c','C',-.41,-.04),o=ball('o','O',-.41,.87)
 link(c0,o,2)
 const ow=ball('ow','O',-.41+2.26*d,-.94+1.11*d)
 link(c0,ow,2,1-d)
 for(let j of [-1,1]){let n=ball('n'+j,'N',-.36+j*(1.72-.79*d),-.4,.03)
 link(c0,n,1,d)
 for(let i=0;i<3;i++){
 let h=ball('h'+j+i,'H',i===2?M(-.32+j*1.7,1.85+j*.44,d):-.36+j*(1.72-.79*d+.48-i*.384),i===2?M(.27,-.23,d):-.24-i*.77,i===2?.33*(1-d):i===0?.29:-.19)
 link(n,h,1,i===2?1-d:1);if(i===2)link(ow,h,1,d)
 }
 if(j===-1&&d<.28)at(n,'NH₃',-.23,-.72)}
 at(c0,d>.76?'尿素':'C',-.79,-.74);if(d>.8)at(ow,'H₂O',.32,-.61);return
 }
 if(typ==='leaf'){
 const night=v===2,step=smooth(p,.30,.68),d=night?1-step:step
 const org=smooth(d,.46,.93),gas=1-smooth(d,.08,.54)
 const C0=hero=ball('carbon','C',0,.034,0,1.25)
 for(let j of [-1,1]){let O=ball('gas'+j,'O',j*(1.17+.35*(1-gas)),0,0,1.18,gas);link(C0,O,2,gas)}
 const end=ball('cEnd','C',1.02,-.42,-.22,1.09,org)
 const start=ball('cStart','C',-1.02,-.42,.24,1.09,org)
 const oh=ball('OH','O',.19,.96,.27,1.025,org)
 const oxygenH=ball('ohH','H',.77,1.17,.35,1.03,org)
 const ch=ball('CH','H',0,-.32,-.78,1.15,org)
 link(C0,end);link(C0,start);link(C0,ch);link(C0,oh);link(oh,oxygenH)
 for(let j of [-1,1]){let q=j<0?start:end,ex=ball('more'+j,'C',1.94*j,.03,-.08*j,.83,org*.74)
 let h=ball('satellite'+j,'H',1.14*j,-1.04,.41*j,1.02,org)
 let o=ball('back'+j,'O',1.23*j,-.85,-.76*j,.852,org)
 link(q,h);link(q,o);link(q,ex)}
 if(org>.7)at(C0,'有机物片段',-.85,-.92);else at(C0,gas>.55?'CO₂':'追踪碳',-.62,-.86)
 haze(['co','water']);return
 }
 if(typ==='gases'){
 for(let i=0;i<21;i++){let j=i%7,l=Math.floor(i/7),isC=i%4===1&&!(k===3&&v===2)
 let z=.33*sin(i*2+t*.56)
 let q=mol('at'+i,isC?'co':i%3?'nit':'ox',[-2.3+j*.73+.11*sin(i+t),.87-.88*l+.13*sin(i*2+t),z],.375+.041*sin(i),.94,i+.44*t,ry,.21)
 if(i===9){hero=q;at(q,isC?'CO₂':i%3?'N₂':'O₂',.2,-.46)}}
 return}
 haze(typ==='water'?['water']:typ==='co'||typ==='vibrate'?['co','ox']:['nit','ox'])
 if(typ==='water'||typ==='ox'){hero=mol('big',typ,[-.27,0,0],zoom*1.34,1,.34+roll,ry,rx);at(hero,typ==='ox'?'O₂':'H₂O',-.77,-.62);return}
 if(typ==='hyd'||typ==='mono'){
 let q=hero=ball('left',typ==='hyd'?'H':'C',-.63,-.18,0,typ==='hyd'?2.28:1.51),w=ball('right',typ==='hyd'?'H':'O',.63,.18,0,typ==='hyd'?2.28:1.6)
 link(q,w,typ==='mono'?3:1);at(q,typ==='hyd'?'H₂':'CO',-.44,-.85);return
 }
 if(typ==='nh'){
 const n=hero=ball('N','N',0,.465,0,1.43)
 for(let i=0;i<3;i++){let a=i*TAU/3;link(n,ball('h'+i,'H',sin(a)*1.03,-.32,cos(a)*1.03,1.6))}
 at(n,'NH₃',.68,-.62);return
 }
 let bend=typ==='vibrate'?.36*sin(t*10+6*p):0
 const cx=hero=ball('carbon','C',0,-bend*.3,0,1.36)
 for(let i of [-1,1])link(cx,ball('o'+i,'O',1.25*i,bend,0,1.25),2)
 at(cx,'CO₂',-.64,-.72)
}


  function paint(){
    if(!W||!H)return;
    t=s.p*(COURSE.stations[s.station].duration||10);
    items=[];labels=[];hits=[];hero=null;
    c.clearRect(0,0,W,H);
    const rx=pitch+.115*sin(.38*t),ry=yaw+.19*cos(t*.37);
    const p=clamp(s.p);
    illustrate(p,rx,ry);
    items.sort((a,b)=>a.z-b.z);
    for(let o of items){
      c.globalAlpha=o.a;
      if(o.u){drawBond(o);continue}
      let {x,y,r,el}=o;
      if(x+r<0||x-r>W||y+r<0||y-r>H)continue;
      const far=o.z<-.89&&r<13;
      if(far)r*=1.33;
      c.drawImage(mat[el+(far?'D':'')],x-r,y-r,r*2,r*2);
      if(o.a>.46)hits.push(o);
    }
    c.globalAlpha=1;
    for(let o of labels)drawLabel(o);
    const focus=hits.find(r=>r.id===chosen);
    if(focus)ring(focus,true);
    else if(s.track&&hero){
      ring(hero,true);
      const txt='追踪 '+MP[hero.el][0];
      if(!s.labels)drawLabel({p:hero,txt,dx:-.68,dy:.65,ink:'#ffe095'});
    }
    const hot=hits.find(r=>r.id===hover);
    if(hot&&hot!==focus)ring(hot,false);
    if(hot&&!pointers.size)reveal(hot);
  }
  function tip(q){
    if(!q){chosen=null;dirty=true;return}
    chosen=chosen===q.id?null:q.id;
    dirty=true;
    const view=views(s.station,s.variant)[s.mode];onTip(MP[q.el][0]+' · '+view[0],view[3])
  }
  function reset(){
    roll=yaw=pitch=0;zoom=1;hover=chosen=null;dirty=true;
  }
  function get(e){
    let b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;
    for(let i=hits.length-1;i>=0;i--){
      const p=hits[i];if(hypot(x-p.x,y-p.y)<Math.max(p.r+3,9))return p;
    }
  }
  const dist=()=>{let [a,b]=[...pointers.values()];return Math.max(5,hypot(a.x-b.x,a.y-b.y))};
  cv.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    down=pointers.size===1?{x:e.clientX,y:e.clientY,hit:get(e)}:null;cv.style.cursor='grabbing';dirty=true;
    if(pointers.size===2)gap=dist();
  });
  cv.addEventListener('pointermove',e=>{
    let p=pointers.get(e.pointerId);
    if(!p){
      const q=get(e);if(hover!==q?.id){hover=q?.id;cv.style.cursor=q?'pointer':'grab';dirty=true}
      return;
    }
    let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pointers.size>=2){let d=dist();zoom=clamp(zoom*d/gap,.63,1.85);gap=d}
    else{
      yaw+=dx*1.16/F;pitch+=dy*.82/F;roll-=dy*.62/F;
      if(down&&hypot(e.clientX-down.x,e.clientY-down.y)>4)down=null;
    }
    dirty=true;
  });
  function end(e){
    if(down&&e.type==='pointerup'&&pointers.has(e.pointerId))tip(down.hit);
    pointers.delete(e.pointerId);down=null;hover=null;cv.style.cursor='grab';dirty=true;
  }
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('pointerleave',()=>{hover=null;dirty=true});
  cv.addEventListener('wheel',e=>{
    e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.63,1.85);dirty=true;
  },{passive:false});
  cv.addEventListener('dblclick',reset);
  cv.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')yaw-=.16;
    else if(e.key==='ArrowRight')yaw+=.16;
    else if(e.key==='ArrowUp'){pitch-=.16;roll+=.12}
    else if(e.key==='ArrowDown'){pitch+=.16;roll-=.12}
    else if(e.key==='Enter')tip(hero);
    else if(e.key==='Home')reset();
    else return;
    e.preventDefault();e.stopPropagation();dirty=true;
  });
  let live=true;
  function loop(ms){
    if(!live)return;
    const run=s.playing&&!s.clamped&&!document.documentElement.hasAttribute('data-still');
    if(dirty||(run&&ms-prev>28)){
      if(run)t+=Math.min(.074,(ms-prev)/1000)*(s.speed||1);
      prev=ms;paint();dirty=false;
    }else if(!run)prev=ms;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return {
    update(next){
      if(next.mode!==undefined&&next.mode!==s.mode||next.station!==undefined&&next.station!==s.station||next.variant!==s.variant)reset();
      if(next.track!==undefined&&next.track!==s.track)chosen=null;
      for(let k of ['mode','station','variant','p','playing','labels','track','clamped','speed','value']){
        if(k in next&&s[k]!==next[k]){dirty=true;s[k]=next[k]}
      }
    },get status(){return {mode:s.mode,variant:s.variant,p:s.p,chosen,hero:hero?.id,selectedVisible:hits.some(x=>x.id===chosen),count:hits.length,zoom,yaw,t,targets:hits.map(o=>[o.id,o.x/W,o.y/H])}},reset,destroy(){live=false;ro.disconnect();cv.remove()}
  };
}
