// Local apparatus. Use the scene timeline for every readout, including paired views.
function displayAt(o,x,y,z,w,h,fn,clr='#ffeaac',base0=navy){
 let g=group(o,x,y,z);box(g,base0,0,0,0,w,h,.124,.044)
 let c=cvs(736,round(736*h/w)),ctx0=c.getContext('2d'),last='',q=decal(g,c,0,0,.067,w*.937,h*.822)
 act(t=>{let s=only?'—':fn(t);if(last===s)return;last=s;let a=ctx0
 a.fillStyle='#0c2531';a.fillRect(0,0,c.width,c.height);a.font='600 '+c.height*.714+'px Arial,Microsoft YaHei';a.textBaseline='middle';a.textAlign='center';a.fillStyle=clr;a.fillText(s,368,c.height*.529,701);q.material.map.needsUpdate=true})
 return g
}
function valve(o,x,y,z,r,fn,tint=red){
 let a=group(o,x,y,z)
 cy(a,brass,0,0,-r*.51,r*.336,r*1.22,'z');ring(a,tint,0,0,0,r,.104*r)
 for(let j=0;j<5;j++){let b=group(a);b.rotation.z=j*TAU/5;cy(b,tint,0,r*.523,0,.077*r,r)}
 cy(a,steel,0,0,.074,r*.216,.154,'z',r*.216,6);ball(a,ivory,0,r,r*.075,r*.122)
 act(t=>a.rotation.z=-fn(t)*TAU*.84);return a
}
function guided(o,name,get,unit,step=1){
 select(o,name,'左右拖动调节'+name+'，点按切换档位。',()=>{halt();get.set(get()+step>+get.input.max?+get.input.min:get()+step)})
 o.userData.hot.knob=get
 return o
}
function pathWater(o,pts,fn,tint=0x34bdda,r=.102){
 let a=group(o)
 pipe(a,glassMat(.251,0xb7dce5),pts,r*1.33)
 let path=new T.CatmullRomCurve3(pts.map(s=>V(...s))),m=mat(tint,.14,.192,{transparent:true,opacity:.73})
 let l=tube(a,m,pts,r*.71,54),f=seedMesh(a,19,ivory,ballG)
 act(t=>{let v0=fn(t);l.visible=f.b.visible=v0>.001&&v0<.999;if(l.visible)f.update(i=>[...path.getPoint((i/19+v0*2.313)%1).toArray(),r*.46])})
 for(let q of [pts[0],pts.at(-1)])ball(a,brass,...q,r*1.52)
 return a
}
function bowlScale(o,x,z,rad,get,title,m=snow,qty=t=>0,bg=teal){
 let g=group(o,x,0,z)
 plate(g,0,0,rad*2.451,rad*2.557,bg)
 box(g,ivory,0,.471,0,rad*2.217,.417,rad*2.314,.08)
 displayAt(g,0,.485,rad*1.17,rad*1.892,.39,t=>title+' '+get(t))
 cy(g,chrome,0,.74,0,rad*.954,.127);cy(g,graphite,0,.831,0,rad,.098)
 crystals(g,rad*.785,.886,qty,false,m,118)
 return g
}
function suspended(o,x,z,h,r,m=teal){
 let a=group(o,x,0,z)
 for(let d of [-1,1]){
 cy(a,steel,r*d,h/2,0,.065,h)
 cy(a,brass,r*d,.123,0,.161,.227)
 grip(a,r*d,h-.12,0,.119,.401,m)}
 cy(a,chrome,0,h,0,.068,r*2+.36,'x')
 return a
}
function dropPath(o,pts,get,m=snow,n=51){
 let a=seedMesh(o,n,m,cube),route=new T.CatmullRomCurve3(pts.map(x=>V(...x)))
 act(t=>{let u=get(t);a.b.visible=u>.001&&u<.999;if(a.b.visible)a.update(i=>{let b=(i/n+u*2.371)%1,q=route.getPoint(b);return [q.x+.079*cos(i*2),q.y,q.z+.084*sin(i),.049+.035*cos(i)**2,.075,.09,i+3*b,i,i*2]})});return a.b
}
function flaskRack(o,x,z,rows0,s=1){
 let a=group(o,x,0,z);a.scale.setScalar(s)
 let w=rows0.length*1.209+.57
 plate(a,0,0,w,1.674,navy);for(let d of [-1,1]){cy(a,brass,d*(w/2-.141),1.257,0,.053,2.218);cy(a,oak,0,1.61,d*.539,.082,w-.15,'x')}
 let jars=[]
 rows0.forEach(([name,fn,clr,m,f],i)=>{
 let j=vial(a,(i-(rows0.length-1)*.5)*1.209,.286,0,.513,2.19,'plain')
 waterFill(j,.457,1.936,fn,clr,.522)
 if(f)crystals(j,.33,.149,f,false,m,34)
 hoop(a,brass,j.position.x,1.632,0,.541,.032)
 panel(a,j.position.x,.44,.788,name,teal,1.14);jars.push(j)})
 return {a,jars}
}

