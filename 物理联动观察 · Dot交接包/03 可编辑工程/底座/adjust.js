function dial(name,lo,hi,init,unit='',step=1){
 let lab=el('label',name,id('extra'));lab.className='reg'
 let a=el('input','',lab);a.type='range';a.min=lo;a.max=hi;a.step=step;a.value=init
 let b=el('output',init+unit,lab);if(!extra.slides){extra.slides=[];choice=[]
 extra.restore=arr=>{if(!Array.isArray(arr))return;extra.slides.forEach((s,i)=>{if(arr[i]!=null)s.set(arr[i])})}}
 let i=extra.slides.length
 function set(n){
   a.value=n
   b.textContent=a.value+unit
   choice=choice.slice()
   choice[i]=+a.value
   extra.onDial?.()
   dirty=true
 }
 a.oninput=()=>{halt();set(+a.value)}
 extra.slides.push({set});set(init)
 let get=()=>+a.value;get.input=a;get.set=set;return get
}
function stages(t,list){let n=list.length-1,u=t*n,i=min(n-1,floor(u));return lerp(list[i],list[i+1],ease(u-i))}
