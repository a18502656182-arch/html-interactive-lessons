import {specimen,plinth,contact} from './minerals.js'
import {T,mesh,pack,mat,noise,V} from './mesh.js'
export const ores=[
 ['赤铁矿','Fe₂O₃','金、银可呈单质。多数金属以化合物形式存在。看这块红褐色矿石，铁藏在哪种化合物里？','Fe'],
 ['磁铁矿','Fe₃O₄','观察深灰黑色的八面体晶体。它也含铁，但氧化物中铁、氧原子个数比变了。','Fe'],
 ['铝土矿','Al₂O₃','看浅褐色基底里的豆状颗粒。按教材简化，铝土矿的主要成分用氧化铝表示。','Al'],
 ['赤铜矿','Cu₂O','红色晶体里含的是铜元素。只看颜色，能断定一块红色矿石含铁吗？','Cu'],
 ['金红石','TiO₂','金棕色针状晶体成束生长。读一读化学式，这种矿物能提供哪种金属元素？','Ti'],
 ['软锰矿','MnO₂','观察深灰色、带金属光泽的柱状集合体。它的主要成分是二氧化锰。','Mn']
]
function cluster(i){
 let seed=18199*i,r=()=>((seed=seed*16807%2147483647)/2147483647)
 const g=new T.Group(),stone=new T.SphereGeometry(1,180,96),p=stone.attributes.position
 const scale=[1,1,1.28,.79,.67,.74][i],cols=[],ground=[0,0,0x88512d,0x4f2624,0x474246,0x34333b][i]
 const S=Math.sin,C=Math.cos
 function shape(x,y,z){
  let n=1
  for(let a=1;a<90;a*=2)n+=.125*S((x*4+z*1.1+i)*a)*C((z*6.1+y*7)*a)*S((y*3.1-x*2)*a)/a**.74
  return V(x*2.23*n,Math.max(.01,scale*(.86+y*n)-.17*x),1.48*z*n)
 }
 for(let j=0;j<p.count;j++){
  let {x,y,z}=shape(p.getX(j),p.getY(j),p.getZ(j))
  p.setXYZ(j,x,y,z)
  cols.push(...new T.Color(ground).multiplyScalar(.33+r()*.7+.48*S(x*8+y*11)*C(z*5-y)).toArray().map(a=>Math.max(.01,a)))
 }
 stone.computeVertexNormals();stone.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 mesh(g,stone,mat(0xffffff,.09,.87,{vertexColors:true,bumpMap:noise(),bumpScale:.085}))
 let grains=[],a=[],geo=i===2?new T.IcosahedronGeometry(1,1):i===3?new T.OctahedronGeometry(1):new T.CylinderGeometry(i===5?.24:.71,1,2,i===5?6:4)
 for(let j=0;j<1900;j++){
  let y=r()*1.7-.7,d=Math.sqrt(1-y*y),angle=r()*6.283,x=C(angle)*d,z=S(angle)*d
  let v=shape(x,y,z),h=.012+.05*r()**3
  if(v.y<.09)continue
  grains.push([...v.toArray(),h,h,h,r(),r(),r(),new T.Color(ground).multiplyScalar(r()*2.4)])
  if(y<.05||r()<.38)continue
  let big=r()**3,R=[0,0,.04+.14*big,.055+.31*big,.024+.053*big,.016+.093*big][i],l=i<4?R*(i===2?.43:1):i===5?.18+big*.72:.21+big*.85
  let c=new T.Color([0,0,r()<.24?0xb98c5a:0x7e4227,0x73070d,0xe39a32,0x525463][i]).multiplyScalar(.27+r()*1.4)
  let rx=.72*z+.42*r(),rz=-.67*x+.48*(r()-.5)+(i===5?.6*Math.sin(x*5+z*3):0)
  let u=V(0,l*.8,0).applyEuler(new T.Euler(rx,0,rz))
  if(i>3)v.add(u)
  a.push([...v.toArray(),R,l,R,rx,i<4?r()*4:0,rz,c])
 }
 pack(g,new T.IcosahedronGeometry(1,0),mat(0xffffff,.16,.76),grains)
 pack(g,geo,mat(0xffffff,i===2?.05:.57,i===2?.94:.38,{flatShading:i!==2,bumpMap:noise(),bumpScale:.015}),a)
 contact(g);return g
}
export function create({root,hit}){
 const base=new T.Group();root.add(base);plinth(base);base.scale.set(.91,.64,.89)
 let cache=[],now=-1
 let views=ores.map(([name],i)=>({name,target:[0,[1.47,1.86,1.15,1.04,1.45,1.44][i],0],height:[5.16,6.32,5.36,5.18,5.92,6.08][i],yaw:.11,pitch:.173,pins:[
 [['片状晶簇',.96,2.42,.84,'light'],['红褐色断面',-1.54,.96,1.06,'light']],
 [['八面体',-.36,3.13,.49,'light'],['伴生岩石',1.89,.73,.76,'light']],
 [['豆状颗粒',.48,1.94,1.27,'light']],
 [['红色晶面',1.02,1.09,1.34,'light']],
 [['针状晶体',1.06,1.75,.99,'light']],
 [['柱状晶体',1.21,1.5,.95,'light']]
 ][i]}))
 return {base,views,update({v}){
  if(now===v)return
  if(cache[now])cache[now].visible=false
  if(!cache[v]){
   let stone=v<2?specimen(v):cluster(v)
   root.add(stone);cache[v]=stone;hit(stone,ores[v][0],ores[v][2],'light')
  }
  cache[v].visible=true;now=v
 }}
}
