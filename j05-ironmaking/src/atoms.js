import {T,V,cl,smooth,group,mesh,mat,halo,rand,tau,tex} from './mesh.js'
export function create({root,hit}){
 let orbit=group(root),mol=group(root)
 const g=new T.SphereGeometry(1,60,48)
 const atoms=[], links=[],traces=[],rides=[]
 const radii=[.62,.43,.46],symbols=['Fe','O','C'],colors=[0x3589b7,0xd61f0a,0x202932]
 function sphere(k,i,from){
  let r=radii[k],unit=group(mol),color=colors[k],o=mesh(unit,g,new T.MeshPhysicalMaterial({metalness:k===0?.47:.18,roughness:.21,clearcoat:.63,clearcoatRoughness:.13,color,emissive:color,emissiveIntensity:.075}))
  o.scale.setScalar(r);halo(unit,0,0,-.12,r*3.6,color,.33)
  const name=['铁','氧','碳'][k]+'原子  '+symbols[k]
  hit(o,name,k===0?'反应前属氧化铁，反应后成为铁单质中的铁。':k===2?'每个 CO 中的碳原子都留在对应的 CO₂ 分子中。':from?'这是从氧化铁转移过来的第 '+(i+1)+' 个氧。点击切换单个氧的追踪。':'这是 CO 原有的氧，仍留在生成的 CO₂ 中。',from?10+i:k===0?undefined:10+i)
  let ring=mesh(unit,new T.TorusGeometry(r+.085,.015,10,90),new T.MeshBasicMaterial({color:0xffcd6b}))
  const glyph=tex((q)=>{q.font='bold 94px Georgia';q.textAlign='center';q.textBaseline='middle';q.shadowColor='#000e';q.shadowBlur=6;q.lineWidth=6;q.strokeStyle="#12161b77";q.strokeText(symbols[k],128,131);q.fillStyle='#fff';q.fillText(symbols[k],128,131)})
  let label=new T.Sprite(new T.SpriteMaterial({map:glyph,depthTest:true,depthWrite:false,transparent:true}));unit.add(label);label.scale.setScalar(r*2.05)
  atoms.push({unit,from,i,ring,label,r});return unit
 }
 function link(a,b,thin=false){
 const o=mesh(mol,new T.CylinderGeometry(thin?.057:.115,thin?.057:.115,1,28),mat(0xc7d8e8,.73,.23))
 links.push({o,a,b,thin})}
 let Fe=[sphere(0,0),sphere(0,1)]
 const points=[[-2.22,1.31,.08],[-1.23,-.08,.74],[-2.27,-1.25,-.08]]
 const cb=[]
 for(let i=0;i<3;i++){
 let o=sphere(1,i,true),c=sphere(2,i),pair=sphere(1,i),y=(1-i)*1.66,z=[-.29,.52,-.19][i],dx=[.03,-.08,.07][i]
 let u=V(.99,dx,.13).normalize(),b=V(2.32,y,z)
 pair.position.copy(b).addScaledVector(u,.97);c.position.copy(b)
 const path=new T.CubicBezierCurve3(V(...points[i]),V(-.9,1.95*(1-i),.8+i*.25),V(.28,1.7*(1-i),1.5-i*.4),b.clone().addScaledVector(u,-.97))
 const line=new T.Line(new T.BufferGeometry().setFromPoints(path.getPoints(90)),new T.LineDashedMaterial({color:0xffdf95,transparent:true,opacity:.7,dashSize:.065,gapSize:.06}))
 line.computeLineDistances();orbit.add(line)
 const trace=mesh(orbit,new T.TubeGeometry(path,90,.026,1*9),new T.MeshBasicMaterial({color:0xffae3a,transparent:true,opacity:.85}));halo(o,0,0,0,2,0xff7636,.32)
 link(c,pair);link(o,c);cb.push([o,c,pair]);rides.push({o,path,trace,line})
 }
 const dust=new T.BufferGeometry().setFromPoints(Array.from({length:1450},()=>V((rand()-.5)*21,(rand()-.5)*12,(rand()-.74)*11)))
 let stars=new T.Points(dust,new T.PointsMaterial({size:.022,color:0x92cfff,transparent:true,opacity:.4,depthWrite:false}));root.add(stars)
 const pinsets=[[['氧化铁',-2.6,2.13,.1],['一氧化碳',2.8,2.4,-.3]],[['铁',-2.62,1.41,.12],['二氧化碳',2.68,2.37,-.3]]]
 const views=[{name:'原子追踪',target:[0,0,0],height:6.55,yaw:.025,pitch:.13,pins:[]}]
 return {views,atoms,rides,update(s){
 const p=s.p;views[0].pins=[]
 stars.rotation.y=.18*s.p
 Fe.forEach((a,i)=>{let f=smooth(p,.25,.73); a.position.set(-2.97+(i?1:-1)*(.58-.018*f),i?.19:-.16,i?.07:-.22)})
 rides.forEach(({o,path,trace,line},i)=>{let u=smooth(p,.17+i*.1,.64+i*.1);o.position.copy(path.getPointAt(u));line.visible=trace.visible=s.flow&&(s.which==null||s.which===i);trace.geometry.setDrawRange(0,Math.floor(u*90)*54)})
 for(let {a,b,o} of links){let d=V().subVectors(a.position,b.position),l=d.length();o.visible=l<1.4;o.scale.y=l;o.position.lerpVectors(a.position,b.position,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 atoms.forEach(({unit,label,r,ring,from,i})=>{ring.visible=!!from&&(s.which==null||s.which===i);let dir=(s.cam||V(0,0,12)).clone().sub(unit.position).normalize();ring.quaternion.setFromUnitVectors(V(0,0,1),dir);label.visible=s.labels!==false;label.position.copy(dir.multiplyScalar(r*1.085))})
 }}
}
