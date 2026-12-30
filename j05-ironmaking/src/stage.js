import * as T from 'three'
export const V=(...args)=>new T.Vector3(...args)
function studio(){
 const w=512,h=256,arr=new Uint16Array(w*h*4)
 for(let i=0;i<w*h;i++){
 let x=(i%w)/w,y=Math.floor(i/w)/h
 let b=0.04+Math.pow(y,3)*.9+Math.exp(-Math.pow((y-.54)/.025,2))*.5,r=b*.9,g=b,a=b*1.2
 for(const [u,v,dx,dy,k,j,l] of [[.1,.62,.034,.16,5,.97,.92],[.19,.66,.006,.2,4,1,1],[.25,.74,.091,.045,3,1,1],[.45,.59,.038,.16,5,1,1],[.73,.63,.05,.18,4,1.1,1.3],[.91,.54,.02,.13,4,1.1,1.2],[.61,.81,.12,.05,4,.94,.9],[.62,.4,.09,.02,1.3,.88,.78]]){
 if(Math.abs(x-u)<dx&&Math.abs(y-v)<dy)r+=k,g+=k*j,a+=k*l}
 for(let [j,c] of [r,g,a,1].entries())arr[i*4+j]=T.DataUtils.toHalfFloat(c)
 }
 let map=new T.DataTexture(arr,w,h,T.RGBAFormat,T.HalfFloatType);map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;return map
}
export function setup(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
 const camera=new T.PerspectiveCamera(32,1.5,.04,200), scene=new T.Scene()
 let root=new T.Group(),key=new T.DirectionalLight(0xffeedc,2),rim=new T.DirectionalLight(0xc9e4ff,2.2)
 key.position.set(-4,7,5);rim.position.set(4,4,-4)
 scene.environment=studio();scene.add(root,new T.HemisphereLight(0xffffff,0x8192ae,1.5),key,rim)
 let textures={},targets=[]
 const tex=k=>{if(textures[k])return textures[k];let t=new T.TextureLoader().load(AS[k]);t.colorSpace=T.SRGBColorSpace;return textures[k]=t}
 const hit=(obj,title,text,action)=>{obj.userData.hit={title,text,action};targets.push(obj)}
 function render(v,{x=0,y=0}={}){
 let {height,yaw=0,pitch=.12,target}=v,d=height/(2*Math.tan(Math.PI*16/180)),c=Math.cos(pitch)
 camera.position.set(Math.sin(yaw)*d*c,d*Math.sin(pitch),Math.cos(yaw)*d*c).add(V(...target));camera.lookAt(...target)
 camera.setViewOffset(canvas.width,canvas.height,-x*canvas.width,-y*canvas.height,canvas.width,canvas.height)
 renderer.render(scene,camera)
 }
 return {root,scene,camera,renderer,hit,targets,tex,render}
}
