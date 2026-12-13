const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), root=$('#app'),modal=$('#modal')
const {packs,elements:E,substances:S,ions:I}=BANK, modes=packs.flatMap(p=>p.modes)
const lookup=id=>modes.find(m=>m.id===id),vals=Object.fromEntries(BANK.valences.map(q=>[q.id,q])),aliases=Object.fromEntries(BANK.aliases.map(q=>[q.id,q.f]))
const store=BANK.brand.store,fresh=()=>({pack:1,stars:{},wrong:[],sound:true})
let db=fresh(),local=true,G=null,dialog='',context,canvasLine,flashTimer
try{const s=JSON.parse(localStorage.getItem(store));if(s&&packs[s.pack]&&s.stars&&Array.isArray(s.wrong))db=s}catch{local=false}
function save(){try{localStorage.setItem(store,JSON.stringify(db))}catch{if(local)message('浏览器禁止存档，本次进度仅临时保留');local=false}}
function message(s){let o=$('#toast');o.textContent=s;o.hidden=false;clearTimeout(flashTimer);flashTimer=setTimeout(()=>o.hidden=true,2150)}
const icons={
audio:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m-6 0 6-6',
book:'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 16q0-2 2-2h14M8 3v10l3-2 3 2V3',
next:'M5 12h14m-6-6 6 6-6 6',back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14m0-14L5 19',
pause:'M8 5v14m8-14v14',check:'m4 12 5 5L20 6',star:'M12 2l3 6.4 7 1-5 4.9 1.2 7L12 18l-6.2 3.3L7 14.3 2 9.4l7-1Z',
lock:'M6 10h12v10H6z M8 10V7a4 4 0 1 1 8 0v3',time:'M9 2h6M12 7v6l3 2M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
cube:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5M12 12v10',info:'M12 11v6m0-10v.3M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
lab:'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8'}
const icon=k=>`<svg class="ico ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`
function btn(a,t,c='',off=false,label=''){return `<button data-a="${a}" class="${c}" ${off?'disabled':''} ${label?'aria-label="'+label+'" title="'+label+'"':''}>${t}</button>`}
const orb=(a,k,l)=>btn(a,icon(k),'orb',false,l),art=(k,c='')=>`<i aria-hidden="true" class="art ${k} ${c}"></i>`
function sfx(type='tap'){
 if(!db.sound)return
 try{
 context??=new AudioContext();if(context.state==='suspended')context.resume()
 const notes=({ok:[572,858,1144],no:[293,221],join:[356,534,712,1068],win:[523,659,784,1046],tap:[624]})[type]
 notes.forEach((f,j)=>{
  let o=context.createOscillator(),g=context.createGain(),t=context.currentTime+.078*j,d=type==='tap'?.075:.245
  o.type=type==='tap'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(type==='no'?.83:1.02),t+d)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(type==='tap'?.06:.113,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+d)
 })
 }catch{}
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const num=n=>String(n).padStart(2,'0'), time=t=>num(Math.floor(t/60))+':'+num(Math.floor(t)%60)
const chem=s=>'<span class="chem">'+s.replace(/\d+/g,n=>'<sub>'+n+'</sub>')+'</span>'
const charge=i=>chem(i.body)+'<sup>'+(Math.abs(i.value)===1?'':Math.abs(i.value))+(i.value>0?'+':'−')+'</sup>'
const sign=n=>n>0?'+'+n:String(n).replace('-','−')
function unitText(i,n){return (n>1&&i.group?'('+i.body+')':i.body)+(n>1?n:'')}
function ratio(f){const [p,n]=S[f].pair.map(k=>I[k].value),gcd=(a,b)=>b?gcd(b,a%b):a;let d=gcd(p,-n);return [-n/d,p/d]}
const stars=n=>'<span class="stars">'+[1,2,3].map(x=>'<i class="'+(x<=n?'lit':'')+'">'+icon('star')+'</i>').join('')+'</span>'
const key=(m,i)=>m.id+'-'+i,earned=(m,i)=>db.stars[key(m,i)]||0,unlocked=(m,i)=>!i||!!earned(m,i-1)
const completed=m=>m.levels.filter((_,i)=>earned(m,i)).length,audio=()=>orb('sound',db.sound?'audio':'mute',db.sound?'关闭音效':'开启音效')
function mark(){return '<div class="brand"><span>'+icon('lab')+'</span>轨道实验室<i>LAB 09</i></div>'}
function clearPage(){
 stopView();refreshView=()=>{};clearTimeout(timer);if(modal.open)modal.close();dialog='';modal.innerHTML=''
}
function openBox(id,title,content){
 dialog=id
 modal.innerHTML=`<div class="boxHead"><h2>${title}</h2>${orb('close','close','关闭')}</div>${content}`
 if(!modal.open)modal.showModal()
 refreshView()
}
function home(){
 clearPage();G=null;root.className='home'
 const ms=packs[db.pack].modes
 const total=modes.reduce((n,m)=>n+m.levels.length*3,0)
 root.innerHTML=`<header>${mark()}<div class="tools"><span class="score">${icon('star')} ${Object.values(db.stars).reduce((a,b)=>a+b,0)}<small>/ ${total}</small></span>${btn('wrong',icon('book')+'错题本'+(db.wrong.length?'<em>'+db.wrong.length+'</em>':''),'bookBtn')}${audio()}</div></header>
 <section class="hero">
 <div class="brandTitle"><div class="eyebrow">${BANK.brand.tagline} <span></span> ${BANK.brand.theme}</div><h1>${BANK.brand.title.slice(0,2)}<span>${BANK.brand.title.slice(2)}</span></h1><div class="latin">${BANK.brand.latin}</div></div>
 <div class="robot">${art('dock')}<i class="beam"></i>${art('bot')}</div>
 </section>
 <section class="menu"><nav>${packs.map((p,i)=>btn('pack:'+i,'<small>0'+(i+1)+'</small>'+p.title,i===db.pack?'active':'')).join('')}</nav>
 <div class="deck">${ms.map((m,i)=>btn('levels:'+m.id,`<span class="obj">${art(m.img)}</span><div class="meta"><span class="micro">任务 0${i+1}</span><h2>${m.title}</h2><p>${m.desc}</p><div class="mini"><i><b style="width:${completed(m)/m.levels.length*100}%"></b></i>${completed(m)} / ${m.levels.length} 关</div></div><span class="arrow">${icon('next')}</span>`,'mission '+(!i?'primary':''))).join('')}</div></section>
 <footer><span class="status">${local?'本机自动存档':'仅临时保存'}</span>${btn('help',icon('info')+'玩法说明','link')}</footer>`
}
function levels(m){
 if(m.id==='model')prime()
 openBox('levels',m.title,`<p class="muted">${m.desc}${m.seconds?' · 每题 '+m.seconds+' 秒':''}。获一星解锁下一关。</p><div class="levelList">${m.levels.map((a,i)=>btn('go:'+m.id+':'+i,`<strong>${unlocked(m,i)?num(i+1):icon('lock')}</strong>${stars(earned(m,i))}<small>${a.length} ${m.id==='pair'?'组':'题'}</small>`,'level',!unlocked(m,i))).join('')}</div>`)
}
function wrongBook(){
 let content=modes.map(m=>{
 let l=db.wrong.filter(x=>x.m===m.id);if(!l.length)return ''
 return `<section><div class="row"><b>${m.title} · ${l.length}</b>${btn('review:'+m.id,'重练 '+icon('next'),'light')}</div><div class="errors">${l.map(q=>'<span>'+label(m.id,q.id)+'</span>').join('')}</div></section>`
 }).join('')
 openBox('wrong','错题本',content?'<p class="muted">按任务重练。独立答对后自动移出。</p><div class="history">'+content+'</div>':art('vial','empty')+'<p class="center muted">还没有错题，继续保持！</p>')
}
function label(m,id){
 if(m==='pair'||m==='symbol')return chem(id)+'　'+E[id].name
 if(m==='value')return vals[id].prompt+'　'+sign(vals[id].value)
 if(m==='alias')return id+'　'+chem(aliases[id])
 return S[id].name+'　'+chem(id)
}
let timer
function start(m,level=0,review=null){
 clearPage()
 let ids=review||m.levels[level]
 if(!ids.length)return wrongBook()
 G={m,level,review,ids:[...ids],n:0,hits:0,wrong:[],elapsed:0,then:performance.now(),paused:false,done:false,locked:false}
 root.className='play '+m.id
 root.innerHTML=`<header>${orb('pause','back','退出或暂停')}<div class="missionTitle"><span>${m.title}</span><small>${review?'错题重练':'第 '+num(level+1)+' 关'}</small></div><div class="tools"><span class="watch">${icon('time')}<b id="elapsed">00:00</b></span>${audio()}${orb('pause','pause','暂停')}</div></header>
 <section class="arena"><div class="tracker"><b id="counter"></b><div class="track"><i></i></div><span id="hits"></span></div><main></main></section>`
 next();tick()
}
function updateProgress(){
 $('#counter').textContent=num(Math.min(G.n+1,G.ids.length))+' / '+num(G.ids.length)
 $('#hits').innerHTML=icon('check')+' '+G.hits
 $('.track i').style.transform='scaleX('+Math.min(1,(G.n+(G.locked?1:0))/G.ids.length)+')'
}
function updateClock(){
 if(!G||G.done||G.paused||G.locked)return
 const t=performance.now(),dt=(t-G.then)/1000;G.then=t;G.elapsed+=dt
 const text=time(G.elapsed)
 if($('#elapsed').textContent!==text)$('#elapsed').textContent=text
 if(G.m.seconds){
 const left=G.m.seconds-(G.elapsed-G.begin)
 $('#left').textContent=Math.max(0,Math.ceil(left))+' s'
 $('.limit i').style.transform='scaleX('+Math.max(0,left/G.m.seconds)+')'
 if(left<=0)judge(false,'时间到')
 }
}
function tick(){clearTimeout(timer);if(!G||G.done||G.paused)return;updateClock();timer=setTimeout(tick,75)}
function pause(){
 if(!G||G.done||G.paused)return
 updateClock();G.paused=true;clearTimeout(timer)
 openBox('pause','实验暂停',`<p class="muted">已记录已答题目的错题。现在离开不结算本关星级。</p><div class="actions">${btn('home','返回首页','secondary')}${btn('close','继续实验','cta')}</div>`)
}
function close(){
 if(modal.open)modal.close()
 dialog='';modal.innerHTML=''
 if(G?.paused){G.paused=false;G.then=performance.now();tick();refreshView()}
}
function record(id,ok){
 const m=G.m.id,idx=db.wrong.findIndex(x=>x.m===m&&x.id===id)
 if(ok){G.hits++;if(idx>=0&&G.review)db.wrong.splice(idx,1)}
 else{if(idx<0)db.wrong.push({m,id});G.wrong.push(id)}
 save()
}
function finish(){
 clearPage();G.done=true
 const m=G.m,rate=Math.round(G.hits/G.ids.length*100),n=[60,80,100].filter(x=>rate>=x).length
 if(!G.review){db.stars[key(m,G.level)]=Math.max(earned(m,G.level),n);save()}
 const hasNext=!G.review&&n&&G.level<m.levels.length-1
 root.className='result'
 root.innerHTML=`<header>${mark()}${audio()}</header><section class="summary"><div class="medal">${art('bot')}${stars(n)}</div><div class="report"><div class="eyebrow">${m.title} / ${G.review?'错题重练':'第 '+num(G.level+1)+' 关'}</div><h2>${n===3?'完美通过':n?'实验完成':'再接再厉'}</h2>
 <div class="points"><div><strong>${rate}%</strong>正确率</div><div><strong>${G.hits}/${G.ids.length}</strong>答对</div><div><strong>${time(G.elapsed)}</strong>作答用时</div></div>
 ${G.wrong.length?'<div class="errors">'+G.wrong.map(id=>'<span>'+label(m.id,id)+'</span>').join('')+'</div>':'<p class="perfect">'+icon('check')+' 本轮全部正确</p>'}
 <div class="actions">${btn('home','首页','secondary')}${btn('again','再来一次','secondary')}${G.wrong.length?btn('retry','错题重练','cta'):hasNext?btn('advance','下一关','cta'):btn('switch','切换内容包','cta')}</div></div></section>`
 sfx('win')
}

function next(){
 stopView();refreshView=()=>{}
 if(G.n>=G.ids.length)return finish()
 G.id=G.ids[G.n];G.locked=false;G.then=performance.now();G.begin=G.elapsed
 updateProgress()
 const m=G.m.id
 if(m==='pair')pairPage()
 else if(m==='build')assemble()
 else quiz()
}
const feed=()=>'<div class="feedback" hidden></div>'
function burst(){
 let host=$('.arena');if(!host)return
 let s=document.createElement('div');s.className='burst'
 for(let j=0;j<16;j++){let el=document.createElement('i');el.style.cssText='--r:'+j*22.5+'deg;--h:'+(68+Math.random()*78)+'px';s.append(el)}
 host.append(s);setTimeout(()=>s.remove(),620)
}
function feedback(ok,title,detail,last){
 let el=$('.feedback');el.hidden=false;el.className='feedback '+(ok?'yes':'no')
 el.innerHTML=`<div><strong>${icon(ok?'check':'info')}${title}</strong><p>${detail}</p></div>${btn('next',last?'结算':'继续','cta')}`
 if(ok)burst()
 sfx(ok?G.m.id==='build'?'join':'ok':'no')
}
function pairPage(){
 let pool=G.ids.slice(G.n,G.n+4)
 G.set=pool;G.left=null;G.used=[]
 let right=shuffle(pool)
 if(pool.length>1&&right.every((x,i)=>x===pool[i]))right.push(right.shift())
 G.right=right
 const side=(a,k)=>a.map((x,j)=>btn(k+':'+j,`<kbd>${(k==='left'?'1234':'QWER')[j]}</kbd>${k==='left'?chem(x):E[x].name}`,'piece')).join('')
 $('main').innerHTML=`<section class="pairs"><h2>找到对应的元素</h2><p>先点符号，再选中文名称</p><div id="links"><svg preserveAspectRatio="none" viewBox="0 0 100 100"></svg><div>${side(pool,'left')}</div><div>${side(right,'right')}</div></div>${feed()}</section>`
}
function pair(k,j){
 if(G.locked||G.used.includes(k==='left'?G.set[j]:G.right[j]))return
 if(k==='left'){
 G.left=j;all('#links button').forEach((b,i)=>b.classList.toggle('chosen',i===j));return
 }
 if(G.left===null)return message('先选择左侧元素符号')
 let id=G.set[G.left],i=G.right.indexOf(id),ok=i===j,total=G.set.length
 const btns=all('#links button')
 G.id=id;G.used.push(id);G.locked=true;record(id,ok)
 btns[G.left].className=btns[total+i].className='piece '+(ok?'matched':'repair')
 btns[G.left].disabled=btns[total+i].disabled=true
 if(!ok)btns[total+j].classList.add('bad')
 $('#links svg').insertAdjacentHTML('beforeend',`<line x1="30" x2="70" y1="${(G.left+.5)*100/total}" y2="${(i+.5)*100/total}" stroke="${ok?'#49edd2':'#ffac68'}" stroke-width="3" vector-effect="non-scaling-stroke"/>`)
 updateProgress()
 feedback(ok,ok?'连接正确':'配对有误',ok?label('pair',id):chem(id)+' 是'+E[id].name+'，'+E[G.right[j]].name+'应为 '+chem(G.right[j]),G.n===G.ids.length-1)
}
function assemble(){
 let f=G.id,[a,b]=G.ions=S[f].pair.map(k=>I[k])
 G.subs=[0,0];G.focus=0
 const brick=(i,j)=>`<div class="brick ion${j}">${art(j?'neg':'tile')}<div>${charge(i)}</div><b id="mult${j}"></b></div>`
 const group=(i,j)=>`<div class="selectGroup"><div class="row"><strong>${chem(i.body)} ${i.group?'整组的下标':'的下标'}</strong><em>${sign(i.value)} 价</em></div><div class="digits">${[1,2,3].map(n=>btn('num:'+j+':'+n,n)).join('')}</div></div>`
 $('main').innerHTML=`<section class="chamber"><div class="eyebrow">组装目标</div><h2>${S[f].name}</h2>
 <div class="rig">${art('dock')}${brick(a,0)}<span class="connector">+</span>${brick(b,1)}</div>
 <div class="display"><small>待选下标</small><strong id="preview"></strong></div></section>
 <section class="controls"><div class="guide">${icon('cube')}选择两种离子的个数比</div>${group(a,0)+group(b,1)}
 <div class="meter" aria-hidden="true"><i></i><i></i></div><div class="balance"></div>${btn('submit','启动拼装 '+icon('next'),'cta submit')}${feed()}<p class="shortcuts">方向键切换积木　1–3 选下标　Enter 确认</p></section>`
 renderRatio()
}
function renderRatio(){
 const [x,y]=G.subs,[a,b]=G.ions
 const ready=x&&y
 $('.display small').textContent=ready?'组合预览':'选择下标'
 $('#preview').innerHTML=ready?chem(unitText(a,x)+unitText(b,y)):G.ions.map((ion,i)=>chem(!G.subs[i]&&ion.group?'('+ion.body+')':unitText(ion,G.subs[i]))+(G.subs[i]?'':'<sub class="hole">?</sub>')).join('')
 $('.submit').disabled=!ready
 all('.selectGroup').forEach((el,j)=>{
 el.classList.toggle('focus',G.focus===j)
 ;[...el.querySelectorAll('button')].forEach((b,i)=>{b.classList.toggle('picked',G.subs[j]===i+1);b.setAttribute('aria-pressed',G.subs[j]===i+1)})
 $('#mult'+j).textContent='×'+(G.subs[j]||'?')
 })
 all('.meter i').forEach((el,j)=>{const v=G.subs[j]*Math.abs(G.ions[j].value);el.style.transform='scaleX('+(v/Math.max(3,x*a.value,-y*b.value))+')'})
 if(!ready){$('.balance').innerHTML='<span>化合价代数和</span><b>目标为 0</b>';return}
 const v=a.value*x+b.value*y
 $('.balance').innerHTML=`<span>化合价代数和</span><b>${x}×(${sign(a.value)}) + ${y}×(${sign(b.value)}) = <em>${sign(v)}</em></b>`
}
function submit(){
 if(G.subs.includes(0))return message('请分别选定两个下标')
 const [x,y]=G.subs,[a,b]=G.ions,[r,s]=ratio(G.id),v=a.value*x+b.value*y,ok=x===r&&y===s
 let info=v?'代数和为 '+sign(v)+'，正负价未抵消':ok?'电荷平衡 · 最简比':'电荷已平衡，还需约成最简比'
 let tail=(r>1&&a.group||s>1&&b.group)?'，重复的原子团要加括号。':'，下标为 1 时省略。'
 G.locked=true;record(G.id,ok);updateProgress()
 all('.digits button').forEach(el=>el.disabled=true)
 $('.submit').hidden=true;$('.shortcuts').hidden=true
 $('.rig').classList.add(ok?'fuse':'rebound')
 $('.display small').textContent=ok?'组装成功':'正确写法'
 $('#preview').innerHTML=chem(G.id);$('#preview').classList.add('rise')
 $('.display').classList.add(ok?'joined':'fix')
 if(ok)for(let j=0;j<2;j++)for(let i=1;i<G.subs[j];i++){
 const echo=$('.ion'+j+' .art').cloneNode();echo.classList.add('echo')
 echo.style.setProperty('--offset',((j?1:-1)*i*25)+'%')
 $('.ion'+j).prepend(echo)
 }
 feedback(ok,info,'正确比 '+r+'∶'+s+tail,G.n===G.ids.length-1)
}
function quiz(){
 let m=G.m.id,id=G.id,title,tip,answer,opts,model=m==='model'
 if(m==='symbol'){title=E[id].name;tip='选择元素符号';answer=id;opts=Object.keys(E)}
 if(m==='alias'){title=id;tip='选择对应的化学式';answer=aliases[id];opts=[...new Set(Object.values(aliases))]}
 if(m==='value'){
 const q=vals[id];title=q.prompt;tip='判断化合物中的常见价';answer=q.value;opts=[-3,-2,-1,1,2,3,4]
 }
 if(model){answer=id;title=S[id].name;tip='观察模型，选出化学式';opts=Object.keys(S).filter(f=>S[f].model)}
 G.options=shuffle([answer,...shuffle(opts.filter(x=>x!==answer)).slice(0,3)]);G.answer=answer
 const q=vals[id],obj=model?S[id].model:null
 const center=model?`<div id="globe"></div><div class="legend">${[...new Set(obj.atoms)].map(s=>'<span><i style="background:'+pigment[s]+'"></i>'+s+'</span>').join('')}</div><small id="drag">拖动旋转 · 方向键微调</small>`:
 `<div class="target">${m==='value'?'<div class="val"><i>?</i>'+chem(q.symbol)+'</div>':''}<h2>${title}</h2></div>${art('dock')}`
 const option=o=>m==='value'?sign(o):chem(o)
 $('main').innerHTML=`<section class="chamber"><div class="eyebrow">${tip}</div>${model?'<h2>'+title+'</h2>':''}${center}
 ${G.m.seconds?'<div class="count"><div class="limit"><i></i></div><b id="left"></b></div>':''}</section>
 <section class="controls"><div class="guide">${icon(model?'cube':'lab')}${m==='value'?'选择化合价':m==='symbol'?'元素符号':'化学式'}</div>
 <div class="options">${G.options.map((o,i)=>btn('answer:'+i,'<kbd>'+(i+1)+'</kbd>'+option(o),'option')).join('')}</div>${feed()}<p class="shortcuts">数字键 1–4 作答　Enter 继续</p></section>`
 if(model)mountModel(obj)
}
function judge(ok,why='',index=-1){
 const {m:{id:m},id,answer}=G
 G.locked=true;record(id,ok);updateProgress()
 all('.option').forEach((b,i)=>{
 b.disabled=true
 b.classList.toggle('right',G.options[i]===answer);b.classList.toggle('bad',!ok&&i===index)
 })
 let d=label(m,id)
 if(m==='model'){const q=S[id].model;d+=' · '+q.shape+(q.angle?' · '+(q.angle===180?'':'约 ')+Number(q.angle.toFixed(1))+'°':'')}
 if(m==='value')$('.val i').textContent=sign(answer)
 if(m==='alias'){d=(S[answer].aliasName||S[answer].name)+'　'+chem(answer)}
 feedback(ok,ok?'判断正确':why||'再记一次',d,G.n===G.ids.length-1)
}
function proceed(){
 if(!G.locked)return
 G.n++
 if(G.m.id==='pair'&&G.n<G.ids.length&&G.used.length<G.set.length){
 G.left=null;G.locked=false;G.then=performance.now();$('.feedback').hidden=true;all('.bad').forEach(e=>e.classList.remove('bad'));updateProgress()
 }else next()
}

function action(code){
 const [a,b,c]=code.split(':'),j=Number(b)
 if(a==='sound'){
 db.sound=!db.sound;save();$('.tools [data-a=sound],header [data-a=sound]').outerHTML=audio()
 if(db.sound)sfx();return
 }
 sfx()
 switch(a){
 case 'home':home();return
 case 'pack':db.pack=j;save();home();return
 case 'switch':db.pack=1-db.pack;save();home();return
 case 'levels':levels(lookup(b));return
 case 'go':if(unlocked(lookup(b),+c))start(lookup(b),+c);return
 case 'pause':pause();return
 case 'close':close();return
 case 'wrong':wrongBook();return
 case 'help':openBox('help','实验手册',`<div class="manual"><p><b>上手</b>　切换内容包，打开任务选择关卡。正确率达到 60%、80%、100% 分别获得一、二、三星，按最佳成绩保存。</p><p><b>离子拼装</b>　先看右上角电荷。用方向键切换积木，按 1–3 调整个数，Enter 提交。须满足正负价抵消、个数比最简。积木是离子示意。</p><p><b>配对和速答</b>　左列按 1–4，右列按 Q W E R。四选一按 1–4。速答超时会显示正确答案。</p><p><b>分子观测</b>　拖动或方向键旋转，颜色对应元素。比例为示意，构型作拓展了解。</p><p><b>进度</b>　Enter 继续，Esc 暂停。错题在重练答对后移除。浏览器清理数据或移动文件可能导致记录丢失。</p></div>`);return
 case 'review':start(lookup(b),0,db.wrong.filter(q=>q.m===b).map(q=>q.id));return
 case 'again':start(G.m,G.level,G.review);return
 case 'retry':start(G.m,G.level,G.wrong);return
 case 'advance':start(G.m,G.level+1);return
 }
 if(!G||G.done||G.paused)return
 if(a==='next'){proceed();return}
 if(G.locked)return
 updateClock();if(G.locked)return
 if(a==='left'||a==='right')pair(a,j)
 if(a==='answer')judge(G.options[j]===G.answer,'',j)
 if(a==='submit')submit()
 if(a==='num'){G.subs[j]=+c;G.focus=!G.subs[1-j]?1-j:j;renderRatio();$('.ion'+j).animate([{scale:1},{scale:1.07},{scale:1}],220)}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)action(b.dataset.a)})
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
 const k=e.key.toLowerCase()
 if(modal.open){
 if(k==='escape'){e.preventDefault();close()}
 return
 }
 if(!G||G.done)return
 const m=G.m.id,j='1234'.indexOf(k),r='qwer'.indexOf(k)
 if(k==='tab')return
 if(k==='escape'){e.preventDefault();pause();return}
 if(m==='model'&&k.startsWith('arrow')){e.preventDefault();rotate((k==='arrowdown')*.2-(k==='arrowup')*.2,(k==='arrowright')*.2-(k==='arrowleft')*.2);return}
 if(k==='enter'){e.preventDefault();if(G.locked)action('next');else if(m==='build')action('submit');else if(document.activeElement?.dataset?.a)document.activeElement.click();return}
 if(G.locked)return
 if(m==='build'&&k.startsWith('arrow')){e.preventDefault();G.focus=+(k==='arrowright'||k==='arrowdown');renderRatio();sfx();return}
 let code=m==='pair'?(j>=0?'left:'+j:r>=0?'right:'+r:''):j<0?'':m==='build'?(j<3?'num:'+G.focus+':'+(j+1):''):'answer:'+j
 if(code)$('[data-a="'+code+'"]')?.click()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',()=>{if(G&&!G.done)pause()})
home()
