const works=new T.TextureLoader().load('data:image/webp;base64,'+id('works').textContent,()=>dirty=true);works.colorSpace=T.SRGBColorSpace
const red=paint(0xbd3826),teal=paint(0x00756d),blue=paint(0x265582),orange=paint(0xe38a1e),al=metal(0xe4e8f4,.46,.74),rust=mat(0x9e3711,.11,.83,{bumpMap:rough,bumpScale:.08}),coal=mat(0x211f23,.2,.63,{bumpMap:rough,bumpScale:.09}),brick=paint(0xa85435)
for(let x of [red,teal,blue,orange,al,rust,coal,brick,oak,cordB,cordR,graphite,yellow,wine])keep.add(x)
const palette={Cu:cu,Ag:chrome,Zn:iron,Al:al,Fe:steel,Mg:al,Au:gold,Sn:steel},cn={Cu:'铜',Ag:'银',Zn:'锌',Al:'铝',Fe:'铁',Mg:'镁',Au:'金',Sn:'锡'}
function setScene(style,w,h,y,a=-.23,b=.32,x=0,z=0){
 let o=sceneRoot;wide=w;span=h;aim=[x,y,z];az=a;alt=b
 desk(style===4?3:style)
 if(style===4){scene.background=works;extra.dark=true;box(o,mat(0x20282f,.08,.78,{bumpMap:rough,bumpScale:.004}),0,-.153,5,42,.32,26,.05)}
 let d=current();extra.quiz=[d.test,d.yes,d.no,d.why];extra.duration=d.duration||5.9;extra.more=d.help
 extra.rows=t=>[['条件',opt()],['进度',round(t*100)+'%']]
 return o
}
function focus(title,xyz,zz=.51,a=-.18,b=.29){extra.close=title;extra.near=()=>[...xyz,zz,a,b]}
function select(o,name,hint,fn=()=>setOption((v+1)%current().opts.length),slide=true){return hotspot(o,name,hint,fn,slide)}
function tag(o,n,y=0,x=0,z=0,dx=60,dy=-54,fn=start){pin(o,n,x,y,z,dx,dy,fn,true)}
function runPart(o,n,y=0,x=0,z=0,dx=60,dy=-54){select(o,n,'点按播放或暂停，拖动回看过程。',start);tag(o,n,y,x,z,dx,dy)}
function panel(o,x,y,z,s,m=navy,w=1.72){box(o,m,x,y,z,w,.39,.12,.045);card(o,x,y,z+.062,w*.94,.307,s,m===teal?'#066c64':'#183744','#fff6de',.72)}
function pipe(o,m,pts,r=.09){let g=group(o);for(let i=1;i<pts.length;i++){rod(g,m,pts[i-1],pts[i],r);ball(g,m,...pts[i],r)}return g}
function disk(o,x,y,z,r,m=steel){let a=group(o,x,y,z);cy(a,m,0,0,0,r,.099,'z');ring(a,chrome,0,0,.05,r*.91,.022);for(let j=0;j<6;j++)screw(a,.73*r*cos(j*pi/3),.73*r*sin(j*pi/3),.045,.034,'z');return a}
function glow(c,power=1){return mat(c,.19,.25,{emissive:c,emissiveIntensity:power})}
function flow(o,pts,m,n=20,r=.056,speed=2){
 let path=new T.CatmullRomCurve3(pts.map(x=>V(...x))),b=seedMesh(o,n,m,ballG)
 act(t=>b.update(i=>[...path.getPoint((t*speed+i/n)%1).toArray(),r*(.83+.17*sin(25*t+i))]));return b.b
}
function rail(o,x,y,z,len,num=8){
 for(let a of [.29,.58])cy(o,orange,x,y+a,z,.035,len,'x')
 for(let i=0;i<=num;i++)cy(o,orange,x-len/2+i*len/num,y+.3,z,.031,.61)
}
function belt(o,x,y,z,len,w,m=green){
 let a=group(o,x,y,z)
 for(let s of [-1,1]){box(a,m,0,-.15,s*w/2,len,.32,.12,.032)
 for(let f of [-1,1]){box(a,iron,f*(len/2-.37),-y/2,s*w*.42,.14,y,.15);nut(a,f*(len/2-.37),-.16,s*(w/2+.06),.09,brass,'z')}}
 for(let i=0;i<len/.34;i++){let b=cy(a,steel,-len/2+.15+i*.34,-.145,0,.14,w,'z');act(t=>b.rotation.y=-t*13)}
 box(a,rubber,0,-.01,0,len,.035,w*.9)
 let n=round(len/.6);for(let i=0;i<n;i++){let l=box(a,iron,0,.012,0,.03,.009,w*.88);act(t=>l.position.x=((t+i/n)%1-.5)*len)}
 return a
}
function lamp(o,x,z){
 let g=group(o,x,0,z);lathe(g,glassMat(.28),0,0,0,[[0,0],[.65,0],[.83,.17],[.94,.64],[.77,.95],[.37,1.13],[.37,1.32]])
 cy(g,glassMat(.43,0xe6f4ee),0,.39,0,.789,.62);cy(g,ivory,0,1.28,0,.34,.35,'y',.46);cy(g,graphite,0,1.52,0,.094,.25)
 let f=group(g,0,1.56,0)
 for(let i=0;i<2;i++){let m=glow(i?0xffb00f:0x3178ed);m.transparent=true;m.opacity=i?.86:.47;m.depthWrite=false;lathe(f,m,0,0,0,[[0,0],[.27-i*.08,.23],[.31-i*.09,.46],[.23-i*.076,.69],[0,1.49-.38*i]])}
 put(f,new T.PointLight(0xff8c28,4,3),0,.89,0);act(t=>{f.scale.y=.97+.09*sin(t*107);f.rotation.z=.073*sin(89*t)});return f
}
