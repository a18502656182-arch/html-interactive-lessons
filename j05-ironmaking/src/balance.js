import {T,mat,mesh,box,group,tex,noise,cyl} from './mesh.js'
import {mass} from './chem.js'
// 同一基准下的三条质量尺。刻线只用于对齐，不代表实物体积。
export function create({root,hit}){
 let plate=mat(0x122327,.61,.48,{bumpMap:noise(),bumpScale:.015})
 let trim=mat(0xa98556,.76,.3),edge=mat(0x69838b,.92,.34)
 let panels=[],last=''
 const mats=[0xc65631,0x9d9384,0xc3dbe4,0x3f8f96,0xe6ae54].map((color,i)=>{
  const m=mat(color,[.15,.14,.8,.3,.57][i],i===2?.29:.58,{bumpMap:noise(),bumpScale:i<2?.05:.015})
  let map=tex((q,w,h)=>{
   let seed=7201
   function r(){return (seed=seed*16807%2147483647)/2147483647}
   q.fillStyle='#999';q.fillRect(0,0,w,h)
   for(let j=0;j<34000;j++){
    let k=80+r()*175
    q.fillStyle='rgb('+k+','+k+','+k+')'
    let x=w*r(),y=h*r(),s=.4+r()**4*11
    if(i<2){q.beginPath();q.moveTo(x,y);q.lineTo(x+s*1.3,y-s*.6);q.lineTo(x+s*2,y+s);q.lineTo(x+s*.4,y+s*1.3);q.fill()}
    else q.fillRect(x,y,r()*164+.1,.22+r()*.7)
   }
  },1024,128)
  m.map=map;return m
 })
 for(let j=0;j<3;j++){
  let g=group(root,0,2.42*(1-j),0)
  box(g,edge,0,0,-.21,11.3,2.18,.28,.12)
  box(g,plate,0,0,-.096,11.24,2.12,.24,.1)
  box(g,mat(0x091013),0,-.23,.028,10.6,.77,.11,.05)
  for(let x of [-5.4,5.4])for(let y of [-.83,.83]){
   let b=cyl(g,trim,x,y,.028,.072,.067);b.rotation.x=Math.PI/2
   box(g,plate,x,y,.064,.085,.015,.012,.002).rotation.z=.72*x
  }
  for(let k=0;k<=50;k++)box(g,k%5?edge:trim,-5.2+.208*k,-.728,.055,.017,k%5?.085:.191,.03,0)
  let bars=[0,1].map(k=>box(g,mats[[[0,1],[2,3],[2,4]][j][k]],0,-.226,.157,1,.596,.18,.026))
  let map=tex(()=>{},1536,110)
  map.colorSpace=T.SRGBColorSpace
  let label=mesh(g,new T.PlaneGeometry(10.48,.75),new T.MeshBasicMaterial({map,transparent:true}),0,.568,.033)
  panels.push({bars,map,label,g})
  hit(g,['矿石','氧化铁','生铁'][j],'点按突出这一行的换算','row'+j)
 }
 let views=[{target:[0,0,0],height:9.34,pitch:0,yaw:0,pins:[]}]
 return {views,panels,update(s){
  let {oxide,iron,pig,gangue,other,oxygen}=mass(s)
  let key=[oxide,iron,pig,s.weight,s.row,s.labels].join()
  if(last===key)return;last=key
  panels.forEach(({bars,map,label,g},j)=>{
   g.children[0].material=s.row===j?trim:edge
   label.visible=s.labels
   let left=-5.2
   let q=map.image.getContext('2d');q.clearRect(0,0,1536,110);q.font='bold 49px Microsoft YaHei';q.fillStyle='#ffdb95'
   q.fillText(['矿石','氧化铁','生铁'][j]+'   '+[s.weight,oxide,pig][j].toFixed(1)+' t',0,76)
   bars.forEach((b,k)=>{
    let n=[[oxide,gangue],[iron,oxygen],[iron,other]][j][k]
    let w=n/s.weight*10.4
    b.visible=w>0;b.scale.x=w;b.position.x=left+w/2;left+=w
    q.fillStyle=k?['#c4b9a8','#70d8dd','#ffd38a'][j]:j?'#c7e9ff':'#ff8d62'
    q.fillText([['氧化铁','杂质'],['铁','氧'],['铁','其他成分']][j][k]+'  '+n.toFixed(1)+' t',548+k*480,76)
   })
   map.needsUpdate=true
  })
 }}
}
