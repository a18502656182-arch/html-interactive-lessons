const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],view=$('#screen'),dlg=$('#dialog')
const paths={
 peak:'M2 19 10 5l4 7 2-3 6 10z M7 11l3 2 3-2',
 pulse:'M3 12h4l3-8 4 16 3-8h4M4 5h2M18 19h2',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 back:'M19 12H5m7-7-7 7 7 7',next:'M9 5l7 7-7 7',go:'M4 12h16m-7-7 7 7-7 7',
 help:'M9 8a3.1 3.1 0 1 1 5 2.6Q12 12 12 14m0 3v.2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 ok:'M4 12l5 5L20 6',no:'M5 5l14 14M19 5 5 19',
 star:'M12 2l3 6.3 7 .9-5.1 5 1.2 7L12 18l-6.1 3.2 1.2-7-5.1-5 7-.9z',
 pause:'M8 5v14M16 5v14',time:'M20.5 14a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M12 9v5l3 1M9 2h6M19 7l1.5-2',
 book:'M6 3h14v18H6a2 2 0 0 1-2-2V5q0-2 2-2M4 19q0-2 2-2h14M12 7v3m0 3v.2',
 cards:'M7 7h14v14H7z M3 16V3h14M11 12h6m-6 4h4',
 rotate:'M5 9a8 8 0 0 1 14-2l2 3m0-6v6h-6M19 15a8 8 0 0 1-14 2l-2-3m0 6v-6h6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 route:'M5 16V5m0 1 13-3-2 4 3 2-14 3M2 21h20',
 pair:'M3 5h7v5H3zM14 14h7v5h-7zM15 7h4v3M5 14v3h4',
 sort:'M3 13v7h18v-7M12 3v12M7 10l5 5 5-5',bolt:'M13 2 4 14h7l-1 8 10-13h-8z'
}
const icon=k=>`<svg class="ic ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const art=(name,cl='')=>`<i class="asset a-${name} ${cl}" aria-hidden="true"></i>`
const btn=(id,html,cl='',label='',off=false)=>`<button data-act="${id}" class="${cl}" ${label?'aria-label="'+label+'" title="'+label+'"':''} ${off?'disabled':''}>${html}</button>`
const orb=(a,k,title)=>btn(a,icon(k),'orb',title)
const N=n=>String(n).padStart(2,'0'),now=()=>performance.now(),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=a=>a[Math.floor(Math.random()*a.length)]
const modes=['快速配对','分类投放','判断冲刺'],tools=['compass','case','radio'],symbols=['pair','sort','bolt'],levels=['雪线营地','松林前哨','冰川观测站','岩脊营地','风口哨站','极光峰顶']
const hints=['选左侧条目，再点右侧对应项。也可反向配对。每组错选后会展示正确的一对。','将样本拖到对应类别，或直接点选类别。','每题 8 秒。判断陈述是否正确，超时将记入错题。']
let store={pack:0,sound:true,files:{}},persist=true,page='',M=0,L=0,G=null,P,S,modal='',timer=0,ac,frameId=0,drag,reviewList=[],cardIndex=0,flipped=false,filter=false
const saveKey='ice.survey.v1'
try{let obj=JSON.parse(localStorage.getItem(saveKey));if(obj&&obj.files&&packs[obj.pack])store=obj}catch{persist=false}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(store))}catch{if(persist)toast('无法写入本机，本次进度仅临时保留');persist=false}}
function choosePack(i){
 store.pack=i;P=packs[i];S=store.files[P.id]??={stars:[{},{},{}],mistakes:{},learned:[],mode:0}
 M=S.mode;save()
}
function sound(type='tap'){
 if(!store.sound)return
 try{
 ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume()
 const notes=({tap:[523],hit:[659,988,1318],miss:[330,247],end:[523,659,784,1046],flip:[466,698]})[type]
 notes.forEach((hz,i)=>{
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.081*i,d=type==='tap'?.052:.216
 o.type=type==='miss'?'triangle':'sine';o.frequency.value=hz
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(type==='tap'?.042:.093,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.01)
 })
 }catch{}
}
function toast(t){const x=$('#notice');x.textContent=t;x.hidden=false;clearTimeout(timer);timer=setTimeout(()=>x.hidden=true,1850)}
const packBar=()=>`<div class="switch">${packs.map((p,i)=>btn('pack:'+i,icon(p.icon)+p.title,store.pack===i?'selected':'')).join('')}</div>`
const audio=()=>orb('sound',store.sound?'sound':'mute',store.sound?'关闭声音':'打开声音')
const star=n=>`<span class="stars">${[1,2,3].map(i=>`<i class="${i<=n?'lit':''}">${icon('star')}</i>`).join('')}</span>`
const group=x=>P.categories[x.group],misses=()=>Object.values(S.mistakes).sort((a,b)=>b.times-a.times)
const item=id=>P.items.find(x=>x.id===id),stageCount=()=>Math.ceil(P.items.length/6)
const medal=m=>Object.values(S.stars[m]).reduce((a,b)=>a+b,0)
const next=m=>Math.min(Object.keys(S.stars[m]).length,stageCount()-1)
function header(t,back='home',end=audio()){
 return `<header>${orb(back,'back','返回')}<h2>${t}</h2><div>${end}</div></header>`
}
function screen(k,html){
 close();page=k;document.body.className=k;view.className='enter';view.innerHTML=html
 $('#notice').hidden=true;view.scrollTop=0
}
function home(){
 G=null;cancelAnimationFrame(frameId)
 screen('home',`<header><div class="brand"><i>${icon('peak')}</i>八年级 · 生地会考</div><div>${audio()}${orb('help','help','玩法说明')}</div></header>
 <section class="wordmark"><small>POLAR　/　QUEST</small><h1>极境<span>科考</span></h1><i></i></section>
 <section class="base">
 ${packBar()}
 <div class="topic"><h2>${P.topic}</h2><span>${icon('star')}${modes.reduce((s,_,i)=>s+medal(i),0)} <i>/ ${stageCount()*9}</i></span></div>
 <div class="modes">${modes.map((t,i)=>btn('mode:'+i,art(tools[i])+`<span><b>${t}</b><small>${['连接对应线索','拖放归类','每题 8 秒'][i]}</small></span><span class="levelmark">${Object.keys(S.stars[i]).length===stageCount()?'已通关':'第 '+N(next(i)+1)+' 关'}</span>`+icon('next'),'launch '+(!i?'gold':''))).join('')}</div>
 <footer>${btn('cards',icon('cards')+'<span>考前速记卡<small>掌握 '+S.learned.length+' / '+P.items.length+'</small></span>')}${btn('errors',icon('book')+'<span>错题本<small>待练 '+misses().length+' 题</small></span>')}</footer>
 </section>`)
 if(!persist)toast('当前浏览器不能保存记录')
}
function routes(m){
 M=m;S.mode=m;save()
 screen('routes',header(modes[m])+`<section class="content"><div class="overview">${art(tools[m])}<div><small>${P.title}　/　${P.topic}</small><h2>${modes[m]}</h2><p>${hints[m]}</p></div></div>
 <div class="topic"><h3>科考路线</h3><span>${icon('star')}${medal(M)} / ${stageCount()*3}</span></div>
 <div class="list stages">${Array.from({length:stageCount()},(_,i)=>{
 const lock=i>next(m),n=S.stars[m][i]||0
 return btn('start:'+i,`<b>${N(i+1)}</b><span>${levels[i]||'科考站'}</span>${lock?icon('lock'):star(n)+icon('next')}`,'step '+(i===next(m)&&!n?'active':''),'',lock)
 }).join('')}</div>
 ${btn('all',icon('bolt')+'全库挑战 · '+P.items.length+' 题','gold wide')}</section>`)
}
function close(){modal='';dlg.hidden=true;dlg.innerHTML='';view.inert=false}
function popup(k,title,text,buttons){
 modal=k;view.inert=true
 dlg.innerHTML=`<article role="dialog" aria-label="${title}"><h2>${title}</h2>${text}<div class="actions">${buttons}</div></article>`;dlg.hidden=false
}
function help(){
 popup('help','科考手册',`<div class="manual">${modes.map((m,i)=>`<h3>${icon(symbols[i])}${m}</h3><p>${hints[i]}${['键盘左列 1–3，右列 J K L。','键盘按数字 1–4。','键盘 ← 正确，→ 错误。'][i]}</p>`).join('')}<p>答对一半得一星，达到 80% 得两星，全对得三星。一星开启下一关。全库和错题练习单独结算。</p><p>Esc 暂停或返回。进度只存本机浏览器，隐私模式或移动文件后可能丢失。</p></div>`,btn('close','知道了','gold wide'))
}
function start(l,practice=null){
 L=l
 const rows=shuffle(l<0?P.items:P.items.slice(l*6,l*6+6))
 G={l,mode:practice?3:M,wrong:{},right:0,n:0,combo:0,peak:0,elapsed:0,paused:false,phase:'play',items:rows,review:practice,total:practice?practice.length:rows.length,last:now(),batch:0,startField:Math.floor(Math.random()*P.fields.length)}
 screen('play',header(G.mode===3?'错题重练':modes[M],'backPlay',audio()+orb('pause','pause','暂停'))+`<div class="content"><div class="stats"><b>${P.title} <small>/ ${practice?'复练':l<0?'全库':'第 '+N(l+1)+' 关'}</small></b><span id="combo"></span><strong id="stat"></strong></div><div class="rail"><i></i></div>
 <div id="task"></div><aside id="response" hidden></aside></div>`)
 question();G.last=now();frameId=requestAnimationFrame(frame)
}
function progress(){
 $('#stat').innerHTML=N(G.n)+' <small>/ '+N(G.total)+'</small>'
 $('#combo').textContent=G.combo>=2?'连对 × '+G.combo:''
 $('.rail i').style.transform='scaleX('+G.n/G.total+')'
}
function frame(t){
 if(!G||page!=='play'||G.paused)return
 const dt=Math.max(0,t-G.last);G.last=t
 if(G.phase==='play'){
 G.elapsed+=dt
 if(G.mode===2){
 G.left=Math.max(0,G.left-dt)
 $('#clock').textContent=(G.left/1000).toFixed(1)+' s'
 $('#clock').classList.toggle('urgent',G.left<2400)
 $('.countdown i').style.transform='scaleX('+G.left/8000+')'
 if(G.left<=0)judge(false,'时间到')
 }
 }else if(G.phase==='feedback'&&G.auto){
 G.auto-=dt;if(G.auto<=0)advance()
 }
 if(page==='play'&&!G.paused)frameId=requestAnimationFrame(frame)
}
function pause(){
 if(!G||page!=='play'||modal)return
 clearDrag();cancelAnimationFrame(frameId);G.paused=true
 popup('pause','科考暂停',`<p>${G.mode===3?'选择正确答案，答对即可从错题本移除。':hints[M]}</p><p>已记录的错题会保留，退出本局不计星。</p>`,btn('home','退出本局')+btn('resume','继续','gold'))
}
function resume(){close();G.paused=false;G.last=now();frameId=requestAnimationFrame(frame)}
const field=(x,f)=>f<0?group(x):x.values[f]
const clue=(x,f)=>f===-1&&P.clue!=null?P.fields[P.clue]+' · '+x.values[P.clue]:x.name
const fName=f=>f<0?P.sort:P.fields[f]
const qtitle=(label,copy='')=>`<div class="prompt"><small>${icon(symbols[G.mode]||'book')}${label}</small>${copy?'<h2>'+copy+'</h2>':''}</div>`
function question(){
 G.phase='play';G.auto=0;G.pair=null;G.left=8000
 $('#response').hidden=true;progress()
 const task=$('#task');task.className='mode'+G.mode
 if(G.mode===0){
 const n=G.total-G.n
 const a=G.items.slice(G.n,G.n+(n===4?2:Math.min(3,n)))
 G.f=(G.batch++ +G.startField)%P.fields.length
 G.cols=[a,shuffle(a)];G.done=[]
 if(G.cols[1].every((x,i)=>x===a[i]))G.cols[1].push(G.cols[1].shift())
 G.sel=[null,null]
 task.innerHTML=qtitle('连接线索',P.entity+' <i>↔</i> '+fName(G.f))+`<div class="pairs">${G.cols.map((arr,c)=>`<div>${arr.map((x,i)=>btn('pair:'+c+':'+i,`<em>${c?'JKL'[i]:i+1}</em>${c||P.fields.length>1?'':art(x.image)}<span>${c?field(x,G.f):x.name}</span><i class="stamp"></i>`,'pairTile')).join('')}</div>`).join('')}<svg id="wires"></svg></div><p class="tip">左右各选一张，匹配对应的线索</p>`
 }else{
 const entry=G.review?.[G.n],x=G.x=entry?item(entry.id):G.items[G.n]
 const f=G.f=entry?entry.f:G.mode===1?-1:pick(P.clue==null?[...P.fields.keys(),-1]:[...P.fields.keys()])
 if(G.mode===2){
 const truth=G.truth=Math.random()<.5
 const val=truth?field(x,f):field(pick(P.items.filter(r=>field(r,f)!==field(x,f))),f)
 G.proposed=val
 task.innerHTML=`<div class="count">${icon('time')}<div class="countdown"><i></i></div><b id="clock">8.0 s</b></div>
 <section class="fact">${art(x.image)}<div><small>这组信息是否正确？</small><h2>${x.name}</h2><p>${fName(f)}</p><h3>${val}</h3></div></section>
 <div class="binary">${btn('answer:1',icon('ok')+'正确<em>←</em>','true')+btn('answer:0',icon('no')+'错误<em>→</em>','false')}</div>`
 }else{
 const val=field(x,f),choices=f<0?P.categories:P.items.map(r=>field(r,f))
 G.opts=shuffle([val,...shuffle(choices.filter(k=>k!==val)).slice(0,3)])
 task.innerHTML=qtitle(G.mode===1?'拖动样本或点击选项':'找出正确答案',fName(f))+`<section class="target"><div id="sample" class="${G.mode===1?'grab':''}">${art(x.image)}<h2>${clue(x,f)}</h2></div></section>
 <div class="bins">${G.opts.map((k,i)=>btn('answer:'+i,`<em>${i+1}</em><span>${k}</span>`,'bin')).join('')}</div>`
 }
 }
 task.animate([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:251,easing:'ease-out'})
}
function pair(c,i){
 if(!ready()||G.mode!==0)return
 const x=G.cols[c][i]
 if(!x||G.done.includes(x))return
 if(G.sel[c]!=null)tile(c,G.sel[c]).classList.remove('picked')
 G.sel[c]=i;tile(c,i).classList.add('picked')
 if(G.sel.every(n=>n!=null)){
 G.x=G.cols[0][G.sel[0]];const y=G.cols[1][G.sel[1]]
 G.pair=G.cols[1].indexOf(G.x)
 G.done.push(G.x);judge(y===G.x)
 }
}
const tile=(c,i)=>$('[data-act="pair:'+c+':'+i+'"]')
function wires(){
 if(!$('#wires')||!G?.cols)return
 const box=$('.pairs').getBoundingClientRect()
 $('#wires').innerHTML=G.done.map(x=>{
 const a=tile(0,G.cols[0].indexOf(x)).getBoundingClientRect(),b=tile(1,G.cols[1].indexOf(x)).getBoundingClientRect(),d=box.width/2
 return `<path d="M${a.right-box.left-a.width*.04} ${a.y+a.height/2-box.y} C${d} ${a.y+a.height/2-box.y},${d} ${b.y+b.height/2-box.y},${b.left-box.left+b.width*.04} ${b.y+b.height/2-box.y}"/>`
 }).join('')
}
function ready(){return page==='play'&&!modal&&G.phase==='play'}
function answer(j){
 if(!ready()||G.mode===0)return
 if(G.mode===2&&[0,1].includes(j))judge(!!j===G.truth,'',j)
 else if(G.mode!==2&&G.opts[j])judge(G.opts[j]===field(G.x,G.f),'',j)
}

function judge(ok,reason='',which=-1){
 if(!ready())return
 clearDrag();G.phase='feedback'
 const x=G.x,f=G.f,id=x.id+':'+f,expected=field(x,f)
 G.n++;G.combo=ok?G.combo+1:0;G.peak=Math.max(G.peak,G.combo)
 if(ok){
 G.right++;if(G.review)delete S.mistakes[id]
 }else{
 const record={id:x.id,f,times:(S.mistakes[id]?.times||0)+1}
 S.mistakes[id]=record;G.wrong[id]=record
 }
 save();progress();sound(ok?'hit':'miss')
 if(G.mode===0){
 const [l,r]=G.sel
 if(!ok)tile(1,r).classList.add('bad')
 for(let b of [tile(0,l),tile(1,G.pair)]){b.disabled=true;b.classList.remove('picked');b.classList.add('good')}
 wires()
 }else{
 const j=G.mode===2?Number(G.truth):G.opts.indexOf(expected)
 $('[data-act="answer:'+j+'"]').classList.add('good')
 if(which>=0&&!ok)$('[data-act="answer:'+which+'"]').classList.add('bad')
 }
 const box=$('#response')
 $('#task').classList.add('graded');box.hidden=false;box.className=ok?'success':'fail'
 const caption=G.mode===2&&!G.truth?(ok?'判断正确 · 原信息有误':'原信息有误，正确对应为'):ok?(G.combo>1?'连续答对 '+G.combo+' 题':'回答正确'):'正确答案'
 box.innerHTML=`<div><strong>${icon(ok?'ok':'no')}${reason||caption}</strong><p>${f===-1&&P.clue!=null?x.values[P.clue]+' · ':''}${x.name} · ${expected}</p></div>${btn('advance',ok?icon('next'):'继续'+icon('next'),'continue','下一题')}`
 if(ok){
 G.auto=G.mode===2&&!G.truth?1260:740
 for(let k=0;k<10;k++){
 let p=document.createElement('i');p.className='spark';box.append(p)
 const a=k*pi2/10
 p.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translate('+Math.round(Math.cos(a)*100)+'px,'+Math.round(Math.sin(a)*68)+'px) scale(.2)'}],{duration:500,fill:'forwards'})
 }
 }
}
const pi2=2*Math.PI
function advance(){
 if(G?.phase!=='feedback'||modal||page!=='play')return
 G.auto=0;$('#response').hidden=true;$('#task').classList.remove('graded')
 if(G.n===G.total){finish();return}
 if(G.mode===0&&G.done.length<G.cols[0].length){
 $$('.pairTile').forEach(x=>x.classList.remove('picked','bad'))
 G.phase='play';G.sel=[null,null]
 }else question()
 G.last=now()
}
function finish(){
 cancelAnimationFrame(frameId);G.phase='result';sound('end')
 const v=G.right/G.total,n=[.5,.8,1].filter(r=>v>=r).length
 if(L>=0&&n){S.stars[M][L]=Math.max(n,S.stars[M][L]||0);save()}
 const count=Object.keys(G.wrong).length,after=L>=0&&n&&L+1<stageCount()
 screen('result',header('科考报告')+`<section class="content">
 <div class="trophy">${art(count?'compass':'case')}${star(n)}<h2>${n===3?'全对达成':L>=0&&!n?'再挑战一次':L>=0?'关卡完成':'练习完成'}</h2><p>${P.title}　/　${L>=0?'第 '+N(L+1)+' 关　·　':''}${G.mode===3?'错题重练':modes[M]}</p></div>
 <div class="metrics"><div><b>${Math.round(v*100)}%</b>正确率</div><div><b>${G.right}/${G.total}</b>答对</div><div><b>${(G.elapsed/1000).toFixed(1)}s</b>作答用时</div></div>
 <p class="resultLine">最高连对 ${G.peak} 题　·　${count?'本局错题 '+count+' 道':'本局无错题'}</p>
 <div class="actions">${btn('home','回基地')}${btn('again','再来一局')}${count?btn('retry','错题重练','gold'):after?btn('start:'+(L+1),'下一关','gold'):''}</div>
 ${count&&after?btn('start:'+(L+1),'进入下一关'+icon('go'),'textBtn'):''}</section>`)
}
function errors(){
 const a=misses()
 screen('errors',header('错题本')+`<section class="content">${packBar()}<div class="topic"><h2>${P.topic}</h2><span>${a.length} 题</span></div>
 <div class="list logs">${a.length?a.map((r,j)=>{
 const x=item(r.id)
 return btn('single:'+j,art(x.image)+`<span><b>${clue(x,r.f)} · ${fName(r.f)}</b><small>${r.f<0&&P.clue!=null?x.name+' · ':''}${field(x,r.f)}　/　错 ${r.times} 次</small></span>`+icon('next'),'log')
 }).join(''):`<div class="empty">${art('case')}<h2>暂无错题</h2><p>答错或超时的知识点会收集在这里。</p></div>`}</div>
 <p class="tip">重练答对后，该知识点会自动移出错题本。</p>${btn(a.length?'review':'home',a.length?'全部重练':'返回基地','gold wide')}</section>`)
}
function cards(reset=true){
 if(reset){reviewList=P.items.filter(x=>!filter||!S.learned.includes(x.id));cardIndex=0}
 const x=reviewList[cardIndex];flipped=false
 const mastered=x&&S.learned.includes(x.id)
 screen('cardsPage',header('考前速记卡')+`<section class="content"><div class="topic"><b>${P.title}　${x?cardIndex+1:0} / ${reviewList.length}</b>${btn('filter',filter?'查看全部':'只看未掌握','chip')}</div>
 ${x?btn('flip',`<div class="side front">${art(x.image)}<h2>${x.name}</h2><p>${P.fields.join(' · ')} · ${P.sort}</p><small>${icon('rotate')}点击翻面</small></div>
 <div class="side reverse">${art(x.image)}<h2>${x.name}</h2>${x.values.map((s,j)=>`<p>${P.fields[j]}<b>${s}</b></p>`).join('')}<p>${P.sort}<b>${group(x)}</b></p>${P.functions?'<small class="systemRole">'+P.functions[x.group]+'</small>':''}${x.note?'<small>'+x.note+'</small>':''}</div>`,'card','翻卡'):`<div class="empty">${art('compass')}<h2>这组已全部掌握</h2></div>`}
 ${x?`<div class="controls">${orb('prev','back','上一张')}${btn('master',icon('ok')+(mastered?'已掌握 · 撤销':'标记已掌握'),mastered?'marked':'gold')}${orb('next','go','下一张')}</div>`:''}
 <p class="tip">已掌握 ${S.learned.length} / ${P.items.length}　·　← → 切换　空格翻面</p></section>`)
}
function nav(n){
 if(!reviewList.length)return
 cardIndex=(cardIndex+n+reviewList.length)%reviewList.length;cards(false)
}
function dispatch(a){
 const [k,b,c]=a.split(':'),i=Number(b)
 switch(k){
 case 'home':home();break
 case 'pack':choosePack(i);page==='errors'?errors():home();break
 case 'mode':routes(i);break
 case 'start':start(i);break
 case 'all':start(-1);break
 case 'backPlay':case 'pause':pause();break
 case 'resume':resume();break
 case 'again':start(G.l,G.review);break
 case 'sound':store.sound=!store.sound;save();$('[data-act=sound]').outerHTML=audio();if(store.sound)sound();break
 case 'close':close();break
 case 'help':help();break
 case 'answer':answer(i);break
 case 'pair':pair(i,+c);break
 case 'advance':advance();break
 case 'cards':filter=false;cards();break
 case 'filter':filter=!filter;cards();break
 case 'prev':nav(-1);break
 case 'next':nav(1);break
 case 'master':{
 const x=reviewList[cardIndex];if(!x)return
 if(S.learned.includes(x.id))S.learned=S.learned.filter(id=>id!==x.id)
 else S.learned.push(x.id)
 save()
 if(filter){reviewList.splice(cardIndex,1);cardIndex=Math.min(cardIndex,Math.max(0,reviewList.length-1))}
 cards(false);break}
 case 'flip':flipped=!flipped;$('.card')?.classList.toggle('turned',flipped);break
 case 'errors':errors();break
 case 'review':start(-2,misses());break
 case 'single':start(-2,[misses()[i]]);break
 case 'retry':start(-2,Object.values(G.wrong));break
 }
}
function run(a){if(a!=='sound')sound(a==='flip'?'flip':'tap');dispatch(a)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b&&!b.disabled&&!b.closest('[inert]'))run(b.dataset.act)
})
function clearDrag(){
 drag?.el.remove();drag=null;$$('.hover,.held').forEach(e=>e.classList.remove('hover','held'))
}
document.addEventListener('pointerdown',e=>{
 const target=e.target.closest('#sample.grab')
 if(!target||!ready()||e.button!==0||drag)return
 target.setPointerCapture(e.pointerId);sound();target.classList.add('held')
 const el=document.createElement('div');el.className='cargo';el.innerHTML=art(G.x.image)+G.x.name
 document.body.append(el);drag={id:e.pointerId,el};carry(e)
})
function carry(e){
 if(!drag||e.pointerId!==drag.id)return
 const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.bin')
 drag.el.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-85%) rotate(-5deg)`
 $$('.bin').forEach(b=>b.classList.toggle('hover',b===cell))
}
document.addEventListener('pointermove',carry)
for(let name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{
 if(!drag||e.pointerId!==drag.id)return
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.bin')
 clearDrag()
 if(b&&name==='pointerup')run(b.dataset.act)
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
 const key=e.key.toLowerCase(),index='1234'.indexOf(key),letter='jkl'.indexOf(key)
 let action=''
 if(key==='escape')action=modal?(modal==='pause'?'resume':'close'):page==='play'?'pause':'home'
 else if(!modal){
 if(page==='play'){
 if(G.phase==='feedback'&&['enter',' '].includes(key))action='advance'
 if(G.phase==='play'){
 if(G.mode===0){if(index>=0)action='pair:0:'+index;if(letter>=0)action='pair:1:'+letter}
 else if(G.mode===2){if(['arrowleft','1'].includes(key))action='answer:1';if(['arrowright','2'].includes(key))action='answer:0'}
 else if(index>=0)action='answer:'+index
 }
 }else if(page==='cardsPage'){
 if(key==='arrowleft')action='prev';if(key==='arrowright')action='next';if(key===' ')action='flip';if(key==='m')action='master'
 }else if(page==='home'&&index>=0)action=index===3?'cards':'mode:'+index
 else if(page==='routes'&&index>=0&&index<=next(M))action='start:'+index
 }
 if(action){e.preventDefault();run(action)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('resize',()=>requestAnimationFrame(wires))
let shift=0
document.addEventListener('pointermove',e=>{
 if(page!=='home'||shift||e.pointerType!=='mouse')return
 shift=requestAnimationFrame(()=>{const x=e.clientX/innerWidth-.5
 $('#world').style.setProperty('--dx',x*13+'px');shift=0})
})
$('#snow').innerHTML=Array.from({length:22},(_,i)=>`<i style="left:${(i*29)%100}%;top:${(i*23)%70}%;animation-delay:-${i*.71}s;animation-duration:${4+i%6}s"></i>`).join('')
choosePack(store.pack);home()
