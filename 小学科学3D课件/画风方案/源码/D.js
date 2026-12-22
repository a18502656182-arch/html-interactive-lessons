/* D 光影纸雕：层层镂空的纸，背后透光 */
STY.D=function(){const E=B.init(),sc=B.scene;sc.background=C(0x0a1028);
 const pt=R3D.ctex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=rnd(95,160)|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,2));}for(let i=0;i<900;i++){g.strokeStyle=`rgba(${rnd()>.5?'200,200,200':'70,70,70'},.12)`;g.beginPath();const x=rnd(0,w),y=rnd(0,h);g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-20,20),y+rnd(-20,20),x+rnd(-30,30),y+rnd(-30,30));g.stroke();}},false);pt.wrapS=pt.wrapT=THREE.RepeatWrapping;pt.repeat.set(.6,.6);
 const paper=(c,e=0,ec)=>B.std(c,.95,0,{bumpMap:pt,bumpScale:.012,side:2,emissive:C(ec||c),emissiveIntensity:e});
 const ext=(s,d)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:40});return g;};
 const ring=(cx,cy,r,amp,n,ph)=>{const p=new THREE.Path();for(let i=0;i<=220;i++){const a=i/220*TAU,q=r+amp*Math.sin(a*n+ph)+amp*.5*Math.sin(a*(n*2+1)+ph*2);const x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;i?p.lineTo(x,y):p.moveTo(x,y);}return p;};
 /* 声波隧道：从发声的瓶子向外一层层展开，越远越深 */
 const cx=BX(1),cy=2.45,cols=[0xffd57a,0xffb45c,0xff8d58,0xf2685f,0xd64a73,0xa83b86,0x72379a,0x46349a,0x2a3390,0x1a2870,0x111b50];
 const N=11;for(let k=0;k<N;k++){const s=new THREE.Shape();s.moveTo(-16,-7);s.lineTo(16,-7);s.lineTo(16,13);s.lineTo(-16,13);s.closePath();const r=1.0+k*.80;s.holes.push(ring(cx,cy,r,.045+.012*k,9+k*2,k*1.3));const m=B.mesh(ext(s,.05),paper(cols[k],.10+.16*Math.max(0,1-k/6)),[0,0,-5.6+k*.40]);}
 B.mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:C(0xffe2a0).multiplyScalar(2.2)}),[cx,cy,-5.9],null,false);
 for(let k=0;k<N;k+=2)B.pt([cx,cy+.2,-5.35+k*.40],cols[Math.max(0,k-1)],13-.8*k,6.5);
 /* 纸云、纸星、纸月 */
 const cl=(x,y,z,s,c)=>{const p=new THREE.Shape();p.moveTo(-1.1,0);p.bezierCurveTo(-1.35,.02,-1.35,.38,-1.0,.36);p.bezierCurveTo(-.98,.72,-.48,.78,-.36,.52);p.bezierCurveTo(-.2,.95,.45,.92,.48,.5);p.bezierCurveTo(.75,.66,1.08,.42,.92,.22);p.bezierCurveTo(1.25,.2,1.2,0,1.0,0);p.closePath();const m=B.mesh(ext(p,.05),paper(c,.12),[x,y,z]);m.scale.setScalar(s);return m;};
 cl(-5.2,5.35,-.9,.95,0xfff3dc);cl(-4.5,5.0,-.55,.62,0xffe0c2);cl(3.7,5.35,-1.0,.85,0xcfd6ff);cl(6.0,5.3,-.7,.72,0xaeb9f2);cl(1.5,6.05,-1.3,.66,0xffd4cf);
 const str=[];for(let k=0;k<26;k++){const s=new THREE.Shape(),R=rnd(.05,.13);for(let i=0;i<8;i++){const a=i/8*TAU,q=i%2?R*.32:R;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q);}const m=B.mesh(ext(s,.02),paper(0xfff0c0,.9),[rnd(-7.5,7.5),rnd(5.0,7.4),rnd(-1.6,-1.0)]);m.rotation.z=rnd(0,1);}
 {const s=new THREE.Shape();s.absarc(0,0,.72,.6,TAU-.6+.0,false);s.absarc(.42,0,.50,TAU-1.0,1.0,true);const m=B.mesh(ext(s,.06),paper(0xfff1c4,.75),[5.3,6.35,-1.15]);m.rotation.z=2.7;B.halo([5.1,6.35,-1.3],3,0xffdf95,.35);}
 /* 瓶：白纸瓶框 + 硫酸纸 + 一层层纸浪 */
 const pf=[[.66,0],[.66,2.9],[.62,3.2],[.44,3.5],[.31,3.75],[.29,4.3],[.37,4.36],[.37,4.58]];
 const frame=(d)=>{const mk=d=>{const f=pf.map(([x,y],i)=>[x-d,y]);const L=new THREE.CatmullRomCurve3(f.slice(1,6).map(p=>new V3(p[0],p[1],0))).getPoints(40);return[[f[0][0]-.08,d],[f[0][0],d+.08],...L.map(p=>[p.x,p.y]),[f[6][0],f[6][1]],[f[7][0],f[7][1]]];};const o=mk(0),n=mk(d),s=new THREE.Shape();s.moveTo(-o[0][0],o[0][1]);o.forEach(p=>s.lineTo(p[0],p[1]));n.slice().reverse().forEach(p=>s.lineTo(p[0],p[1]));n.forEach(p=>s.lineTo(-p[0],p[1]));o.slice().reverse().forEach(p=>s.lineTo(-p[0],p[1]));s.closePath();return s;};
 const outline=(sh,d)=>{const f=[];pf.forEach(([x,y],i)=>f.push([x-d,i==0?d:(i==7?y+ (d>0?.1:0):y)]));const L=new THREE.CatmullRomCurve3(f.slice(1,6).map(p=>new V3(p[0],p[1],0))).getPoints(40);const R=[[.0+f[0][0]-.08,f[0][1]],[f[0][0],f[0][1]+.08],...L.map(p=>[p.x,p.y]),f[6],f[7]];sh.moveTo(-R[0][0],R[0][1]);R.forEach(p=>sh.lineTo(p[0],p[1]));R.slice().reverse().forEach(p=>sh.lineTo(-p[0],p[1]));};
 const wW=y=>y<2.95?.60:.60-(y-2.95)*.62;
 for(let i=0;i<5;i++){const g=new THREE.Group();g.position.set(BX(i),.14,.35);sc.add(g);B.hide.push(g);const act=i===1;
  const o=frame(.075);
  [[.52,0xffffff],[-.52,0xe9e2f5]].forEach(([z,c])=>B.mesh(ext(o,.07),paper(c,.10),[0,0,z-.035],g));
  const o2=frame(.05);[.26,0,-.26].forEach(z=>B.mesh(ext(o2,.04),paper(0xf6eefc,.08),[0,0,z],g));
  /* 硫酸纸背板：柔光 */
  const v=new THREE.Shape();outline(v,.05);const vm=B.mesh(new THREE.ShapeGeometry(v),new THREE.MeshBasicMaterial({color:C(act?0xffd58c:0xbfc6ff).multiplyScalar(act?.8:.30),transparent:true,opacity:act?.62:.34,side:2,depthWrite:false}),[0,0,-.44],g,false);vm.scale.y=.965;
  const H=.10+LV[i]*2.9;const wc=[0x9fe6f2,0x4fc0e6,0x1f8fd4,0x135fb4,0x0c3f92];for(let k=0;k<5;k++){const z=-.36+k*.17,hh=H-k*.085,s=new THREE.Shape(),W=.585;s.moveTo(-W,.09);s.lineTo(W,.09);for(let q=0;q<=70;q++){const x=W-2*W*q/70;s.lineTo(x,Math.max(.12,hh+.045*Math.sin(x*11+k*2.2+i)+.02*Math.sin(x*23+k)));}s.closePath();B.mesh(ext(s,.035),paper(wc[k],.20),[0,0,z],g);}
  /* 水里的纸鱼 */
  if(H>1){for(let k=0;k<Math.floor(H/1.0);k++){const f=new THREE.Shape();f.moveTo(.15,0);f.quadraticCurveTo(.02,.11,-.10,.015);f.lineTo(-.2,.075);f.lineTo(-.18,0);f.lineTo(-.2,-.075);f.lineTo(-.10,-.015);f.quadraticCurveTo(.02,-.11,.15,0);const m=B.mesh(ext(f,.02),paper([0xff8a5c,0xffd166,0xff6f91][(i+k)%3],.35),[(k%2?-.18:.16),.45+k*.72,.40],g);m.scale.set(k%2?-1:1,1,1);m.rotation.z=.12*(k%2?1:-1);}}
  B.pt([BX(i),.14+Math.min(3.6,H+.7),.35],act?0xffc56b:0xaab4ff,act?6:1.6,2.6);
  /* 纸台阶底座 */
  [[1.02,.10,0x2c2a6e],[.88,.10,0x4a3f9a]].forEach(([w,t,c],k)=>B.mesh(new THREE.BoxGeometry(w*1.85,.07,1.5-k*.16),paper(c,.05),[0,-.105+k*.07,0],g));}
 /* 前景：纸浪地面 */
 const gc=[0x3a2f86,0x2a2670,0x1b1c58,0x10143f];for(let k=0;k<4;k++){const s=new THREE.Shape();s.moveTo(-12,-5);s.lineTo(12,-5);for(let q=0;q<=200;q++){const x=12-24*q/200;s.lineTo(x,-.06-k*.17+.10*Math.sin(x*1.15+k*1.7)+.05*Math.sin(x*2.7+k));}s.closePath();B.mesh(ext(s,.06),paper(gc[k],.10),[0,0,1.25+k*.38]);}
 const fl=B.mesh(new THREE.BoxGeometry(24,.05,3.2),paper(0x433a95,.05),[0,-.03,-.1]);
 /* 纸花草 */
 const leaf=(x,z,s,c,n=7)=>{for(let k=0;k<n;k++){const p=new THREE.Shape();p.moveTo(0,0);p.quadraticCurveTo(.16,.5,0,1.15);p.quadraticCurveTo(-.16,.5,0,0);const m=B.mesh(ext(p,.02),paper(c,.12),[x+(k-(n-1)/2)*.06*s,-.35,z+k*.03]);m.scale.setScalar(s*(1-.10*Math.abs(k-(n-1)/2)));m.rotation.z=-(k-(n-1)/2)*.26;}};
 leaf(-6.1,1.9,1.5,0x2f9c95);leaf(-5.3,2.3,1.05,0xe2607a,6);leaf(6.0,1.9,1.55,0x3a7fd0);leaf(5.2,2.35,1.0,0xf0a050,6);
 /* 纸锤 */
 const mg=new THREE.Group();sc.add(mg);const st=B.mesh(new THREE.BoxGeometry(2.1,.10,.10),paper(0xfff1dc,.15),[1.1,-.35,0],mg);st.rotation.z=-.3;const hd=B.mesh(new THREE.CylinderGeometry(.21,.21,.36,8),paper(0xff6a4d,.2),[0,0,0],mg);hd.rotation.z=Math.PI/2-.3;mg.position.set(BX(1)+.96,2.45,1.15);mg.rotation.y=-.3;
 sc.add(new THREE.HemisphereLight(0xb9b8ff,0x2a1d55,.62));B.spot([-5,9.5,9],[.5,1.6,-1],0xfff0da,230,.55,1,7);B.spot([8,6,7],[0,2,0],0x8f9bff,110,.7,1,0);
 B.done();B.look={vig:.8,exp:.80,sat:1.25,con:1.10,bs:.32,bt:1.05};B.shot({x:0,y:3.2,z:0,yaw:.06,pitch:.05,w:11.4,h:7.3});};
