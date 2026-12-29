const bubbleVS=`varying vec3 N,P;void main(){N=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);P=v.xyz;gl_Position=projectionMatrix*v;}`
const bubbleFS=`varying vec3 N,P;void main(){vec3 n=normalize(N);float d=dot(n,normalize(-P));float f=pow(1.-max(d,0.),1.25);float s=pow(max(dot(n,normalize(vec3(-.42,.58,.7))),0.),22.)+pow(max(dot(n,normalize(vec3(.25,-.84,.53))),0.),8.)*.91;float k=smoothstep(-.17,.73,-n.y);vec3 color=mix(vec3(.035,.135,.24),vec3(.73,.96,1.),k);color=mix(color,vec3(1.),min(1.,s*2.+f*.55));gl_FragColor=vec4(color,clamp(.06+f*1.3+s*1.75,0.,1.));}`
const C=clamp,rnd=rand,spriteTex=inkTex,solid=(c,r=.4,m=.1)=>mat(c,m,r),glass=(t,s=1)=>glassMat(.107*s,0xb7e9f2,.51*s),shadow=(o,r,x=0,y=.006,z=0)=>contact(o,x,y,z,3.4*r,3.2*r)
function curve(o,path,r,m,n=5){let b=mesh(o,new T.TubeGeometry(path,83,r,14),m);b.renderOrder=n;b.path=path;return b}
const M={mat,noise:()=>rough,box:(o,m,x,y,z,w,h,d,r)=>box(o,m,x,y,z,w,h,d,r),
 pack(o,geo,m,L){
 let inst=seedMesh(o,L.length,m,geo),a=inst.b
 a.set=(i,[x,y,z,r,h=r,d=r,u=0,t=0,q=0,c])=>{inst.set(i,x,y,z,r,h,d,u,t,q);if(c!==undefined)a.setColorAt(i,new T.Color(c))}
 L.forEach((e,i)=>a.set(i,e));a.instanceMatrix.needsUpdate=true;return a},
 halo(o,x,y,z,w,c,alpha){let s=new T.Sprite(new T.SpriteMaterial({map:ao.map,color:c,opacity:alpha,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(w,w*.57,1);return put(o,s,x,y,z)}
}
function plantTools(){
 return {box:(o,x,y,z,w,h,d,m)=>box(o,m,x,y,z,w,h,d),
 mesh:(p,g,m,x=0,y=0,z=0,n=0)=>{let a=mesh(p,g,m,x,y,z);a.renderOrder=n;return a},
 lathe:(p,pts,m,n=5)=>{let a=lathe(p,m,0,0,0,pts);a.renderOrder=n;return a},
 rod:(p,a,b,r,m)=>rod(p,m,a,b,r),ring:(p,r,y,d,m,n=6)=>{let a=hoop(p,m,0,y,0,r,d);a.renderOrder=n;return a},
 hit:(o,name,hint,code,tag)=>{
 const fn=()=>{if(code==='valve')setOption(1-v);else if(code==='v1')setOption(1);else if(code.startsWith('shot')){peek=+code.slice(4)-1;home(1)}else start()}
 hotspot(o,name,hint,fn,true)
 if(tag)pin(o,name,...tag.slice(0,3),tag[3]*83,-tag[4]*67,fn,['阀门','手轮','料床','滤层截面','CO₂ 回用','结晶区','吸收区','纯碱'].some(x=>name.includes(x)))
 }}
}
function overview(){}
function model(){
 showWorks();buildScene(k,v);let d=current(),a=presets(k,v)
 if(k===0){aim[1]=1.82;alt=.49;az=.19}
 if(k===5&&p>.66)peek=1
 let ref=[['为何叫纯碱却归入盐？','由 Na⁺ 和 CO₃²⁻ 构成','溶液呈碱性就属于碱','物质分类看组成。碳酸钠属于盐。'],['先通入什么气体？','NH₃','CO₂','氨易溶于水，所得碱性环境有利于继续吸收二氧化碳。'],['塔内白色晶粒是哪一种盐？','NaHCO₃','Na₂CO₃','此处刚刚析出碳酸氢钠，还未煅烧。'],['澄清的母液还含有氯化铵吗？','含有','不含','过滤截留晶粒，溶解的离子可随液体通过滤层。'],['能回到碳化塔的气体是什么？','CO₂','NH₃','煅烧产生的二氧化碳可回用，水蒸气经冷却分离。'],['全部回用 CO₂ 就不需要补气吗？','还需补气','不用再补气','投入的部分碳保留在纯碱中。理想等量生产时仍要补充一半。']][k]
 let equation=d.eq[v].replace(/<br>/g,'').replace(/<span[^>]+>=<\/span>/g,' ─加热→ ')
 let stage=t=>d.times.reduce((u,r,i)=>t>=r?i:u,0),word=t=>d.steps[v][stage(t)].split('|')
 let rows=t=>{if(k===5){let w=mass/168,f=ease(t,.11,.68),g=n=>round(n*10)/10+' g'
 return [['剩余干料',g(mass*(1-f))],['纯碱 / 水',g(w*106*f)+' / '+g(w*18*f)],['产生 CO₂',g(w*44*f)],['下批需气 / 外补',t<.94?'待核算':g(88*w)+' / '+g((v?88:44)*w)]]}
 return [['当前',word(t)[0]],['物料线索',k===0?(v?'氮 → 氯化铵':'钠 → 纯碱'):k===1?(v?'饱和食盐水':'NH₃ → 氨盐水'):k===2?(v?'无新增晶体':'NaHCO₃ ↓'):k===3?(v?'晶体穿漏':'母液含 NH₄Cl'):v?'保留 NaHCO₃':'Na₂CO₃ ＋ H₂O ＋ CO₂']]}
 extra={duration:7.4,near:()=>{let [n,x,y,m,az,alt,z]=a[peek%a.length];return [x,y,z,1/m,az,alt]},close:'特写',rows,note:t=>word(t)[1],quiz:ref,more:equation+'<br>'+d.more+'<br>课件依据　跨学科实践活动 8 第 33 张。微观符号按局部变化示意，隐藏部分溶剂和旁观离子。'}
 if(k===0){routeButton('进入过滤器',()=>enter(3));routeButton(v?'看母液结晶':'进入煅烧炉',()=>v?enter(3,0,.96):enter(4))}
 if(k===1)routeButton('开关氨气手轮',()=>setOption(1-v))
 if(k===3){routeButton('选滤饼 → 煅烧',()=>{if(v)toast('滤层已破损，先恢复完整滤层');else enter(4)});routeButton('选母液 → 结晶',()=>{if(v)toast('晶粒漏入母液，暂停输送');else {seek(.97);peek=2;home(1)}})}
 if([2,4,5].includes(k)){
 let b=k===5,lab=el('b',b?'干料':'外壳',id('route')),x=el('input','',id('route')),out=el('b',b?mass+' g':'剖面',id('route'))
 Object.assign(x,{id:b?'mass':'sectionCut',type:'range',min:b?84:0,max:b?336:100,value:b?mass:100*cut,step:b?84:1});x.setAttribute('aria-label',b?'投料质量':'打开剖面')
 x.oninput=()=>{if(b){mass=+x.value;out.textContent=mass+' g'}else cut=x.value/100;dirty=true}}
 if(k===5)extra.note=t=>t<.94?'理想干料模型，水和气体也计入总质量。':'每 168 g 小苏打可得 106 g 纯碱。'+(v?'不回用，外补全部所需气体。':'回用后仍需补一半 CO₂。')
 
 for(let [i,r] of a.entries()){let b=btn(id('extra'),r[0],()=>{peek=i;home(1)})}
}

