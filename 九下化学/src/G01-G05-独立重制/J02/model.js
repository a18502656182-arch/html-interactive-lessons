function model(){[()=>{scratch(setScene(0,8.9,5.6,1.36,-.15,.53),v?al:cu,v?steel:brass,v?['铝','硬铝']:['铜','黄铜']);lattice(v?'Al':'Cu',v?'Cu':'Zn')},meltLab,stress,antenna][k]()}
function meltLab(){
 let o=setScene(0,9.6,5,1.12,-.14,.49),m=v?[70,232,271,321,327]:[183,232,327],names=v?['武德合金','锡','铋','镉','铅']:['焊锡','锡','铅']
 plate(o,0,0,9.1,4.29);box(o,ivory,0,.54,0,8.86,.59,4.06,.094)
 for(let i=0;i<m.length;i++){let x=(i-(m.length-1)*.5)*(v?1.71:2.69),a=group(o,x,.85,0)
 cy(a,iron,0,.14,0,.82,.27);for(let j=0;j<3;j++)hoop(a,glow(0xfa4814),0,.29,0,.76-j*.15,.045)
 lathe(a,ivory,0,.32,0,[[0,0],[.51,0],[.738,.43],[.645,.43],[.49,.13],[0,.13]])
 let b=box(a,steel,0,.87,0,.65,.73,.67,.08),l=ball(a,chrome,0,.61,0,.63,.185,.63)
 act(t=>{let u=ease(20+340*t,m[i]-1,m[i]+5);b.scale.setScalar(1-u);b.position.y=.51+.35*(1-u);l.scale.x=l.scale.z=.63*sqrt(u)})
 panel(o,x,.53,2.067,names[i]+' '+m[i]+'℃',navy,1.61);select(a,names[i],'定位该材料熔点。',()=>seek((m[i]-15)/340))}
 let pointer=box(o,red,0,.891,-1.73,.1,.08,.33)
 for(let i=0;i<=34;i++)box(o,iron,i*.237-4.04,.852,-1.72,.018,.04,i%5?.15:.31)
 act(t=>pointer.position.x=-4.03+8.06*t);focus('看相变',[v?-3.42:-2.69,1.34,0],.39,.04,.68);extra.rows=t=>[['温度',round(20+340*t)+' ℃'],['达到熔点',names.filter((a,i)=>20+340*t>=m[i]).join('、')||'暂无']]
}
function stress(){
 let o=setScene(4,9.8,5.89,2.3,-.2,.19);plate(o,0,0,9.13,3.16)
 for(let x of [-3.51,3.51]){box(o,teal,x,2.43,0,.53,4.49,.7,.076);disk(o,x,4.26,.31,.408);for(let z of [-1,1])rod(o,steel,[x,1.82,0],[x,.3,z],.102)}
 let hook=group(o);ring(hook,brass,0,-.43,0,.43,.09);cy(hook,chrome,0,-1,0,.073,.42)
 for(let i=0;i<3;i++){cy(hook,iron,0,-1.27-.26*i,0,1,.25);hoop(hook,brass,0,-1.28-.26*i,0,.988,.032)}
 for(let d of [-1,1]){let a=group(o,d*3.49,4.28,0)
 if(v)box(a,graphite,-d*1.74,0,0,3.48,.28,.42,.03)
 else for(let i=0;i<7;i++)tube(a,steel,range(56,j=>[-d*3.49*j/55,.112*sin(i*.9+j*.54),.112*cos(i*.9+j*.54)]),.053,80)
 act(t=>{let u=sin(t*pi);a.rotation.z=d*(v&&t>.52?.5*ease(t,.52,.82):v?.04*u:.224*u);a.scale.x=v?1:1/cos(a.rotation.z)})}
 act(t=>hook.position.y=4.19-(v?.14*sin(t*pi)+1.81*ease(t,.52,.81):.79*sin(t*pi)))
 runPart(hook,'吊载',-.89);focus('看接头',[-3.07,4.12,.2],.37);extra.rows=t=>[['含碳量',v?'2%～4%':'0.03%～2%'],['试样',v&&t>.52?'脆断':t===1?'卸载':'加载中']]
}
function antenna(){
 let o=setScene(4,9.8,6.3,2.56,-.38,.42);plate(o,0,0,3.49,3.42)
 let a=group(o,0,2.31,0);a.rotation.x=.32
 cy(o,chrome,0,1,0,.39,1.7);for(let i=0;i<6;i++)hoop(o,brass,0,.44+.19*i,0,.4,.032)
 disk(o,0,1.88,.26,.53);cy(a,navy,0,0,0,.63,.43)
 let pts=[]
 for(let i=0;i<30;i++){let b=group(a);b.rotation.y=i*TAU/30;let arm=group(b,0,0,.4)
 for(let j=0;j<6;j++)rod(arm,j%2?brass:steel,[0,j*j*.037,j*.49],[0,(j+1)**2*.037,(j+1)*.49],.037)
 ball(arm,chrome,0,1.332,2.94,.058);pts.push(arm)
 act(t=>arm.rotation.x=-(1-(v?.08:1)*ease(t,.04,.84))*.92)}
 let buf=new T.BufferGeometry(),arr=new Float32Array(30*18*6);buf.setAttribute('position',new T.BufferAttribute(arr,3));a.add(new T.LineSegments(buf,new T.LineBasicMaterial({color:0xd6dedf})))
 act(()=>{let h=0;for(let j=1;j<=18;j++)for(let i=0;i<30;i++)for(let s of [i,i+1]){let u=s*TAU/30,b=V(0,.037*(j/3)**2,j*.49/3).applyAxisAngle(V(1,0,0),pts[0].rotation.x);arr[h++]=(b.z+.4)*sin(u);arr[h++]=b.y;arr[h++]=(b.z+.4)*cos(u)}buf.attributes.position.needsUpdate=true;buf.computeBoundingSphere()})
 for(let i=0;i<3;i++)rod(a,steel,[1.3*sin(i*TAU/3),.13,1.3*cos(i*TAU/3)],[0,2.42,0],.039)
 cy(a,brass,0,2.5,0,.17,.39);runPart(a,'记忆骨架',1,1.16,.72)
 focus('看骨架',[1.15,3,1.21],.56,.38,.36);extra.rows=t=>[['合金','镍钛合金示意'],['状态',v?'保持收拢':t>.83?'恢复曲面':'受热展开']]
}
