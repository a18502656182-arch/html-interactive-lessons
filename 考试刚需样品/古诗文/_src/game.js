'use strict'
const {poems,words}=DATA,{bank,paths,modes,keys}=createBank(poems,words)
const names={fill:'补字填空',order:'诗句排序',pair:'上下句接龙',flower:'飞花令',sense:'义项判断'}
const ico={
 book:'M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 6V21',
 save:'M6 3H18Q19 3 19 5V21L12 17L5 21V5Q5 3 6 3ZM9 8H15M9 12H13',
 sound:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 10L22 15M22 10L17 15',
 sl:'M3 7H8M12 7H21M3 17H13M17 17H21M12 7A2.3 2.3 0 1 1 7.4 7A2.3 2.3 0 1 1 12 7M17 17A2.3 2.3 0 1 1 12.4 17A2.3 2.3 0 1 1 17 17',
 back:'M21 12H3M11 4L3 12L11 20',right:'M3 12H21M13 4L21 12L13 20',close:'M5 5L19 19M19 5L5 19',
 star:'M12 2L15 8.5L22 9.6L17 14.8L18 22L12 18.5L6 22L7 14.8L2 9.6L9 8.5Z',
 time:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L16 14',ok:'M4 12L10 18L21 6',
 list:'M4 6H5M4 12H5M4 18H5M9 6H21M9 12H21M9 18H21',
 repeat:'M4 10A8 8 0 1 1 5 17M3 5L4 11L10 9',
 down:'M5 9L12 16L19 9',pause:'M8 5V19M16 5V19',play:'M6 4L20 12L6 20Z'
}
const icon=(k,cl='')=>'<svg class="icon '+cl+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ico[k]+'"/></svg>'
const $=s=>document.querySelector(s),app=$('#app'),sheet=$('#sheet'),key='shidu-1'
const btn=(a,txt,cl='',title='')=>'<button type="button" data-do="'+a+'" class="'+cl+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+txt+'</button>'
const circle=(a,k,label)=>btn(a,icon(k),'round',label)
const prop=n=>'<img alt="" draggable="false" src="'+art[n]+'">'
const num=n=>String(n).padStart(2,'0'), cn=n=>'一二三四五六七八九十'[n], time=s=>num(Math.floor(s/60))+':'+num(Math.floor(s%60))
let localOK=true,state={mode:'fill',levels:{},best:{},miss:{},fx:true,read:false,paused:null}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{localOK=false}
let toastTimer
function msg(s){clearTimeout(toastTimer);$('#alert').textContent=s;toastTimer=setTimeout(()=>$('#alert').textContent='',2600)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{localOK=false;msg('存储不可用，本次进度只在当前页面保留')}}
let ac
function fx(kind='tap'){
 if(!state.fx)return
 try{
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
 const tones={tap:[660],yes:[587,880,1175],no:[392,330],end:[440,587,740,880,1175],pick:[494,740]}
 tones[kind].forEach((hz,i)=>{
 const t=ac.currentTime+.092*i,d=kind==='tap'?.13:.44
 for(const h of [1,2.01]){
 const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz*h
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(h===1?.078:.013,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.015)
 }})
 }catch{}
}
const synth=window.speechSynthesis
function voice(){return synth?.getVoices().find(v=>v.localService&&/^(zh|cmn)/i.test(v.lang)&&!/HK|TW|yue/i.test(v.lang))}
function stop(){if(synth?.speaking||synth?.pending)synth.cancel()}
function speak(s){
 const v=voice()
 if(!v){msg('未检测到本地普通话语音，可在系统中安装');return}
 stop();const u=new SpeechSynthesisUtterance(s);u.lang=v.lang;u.voice=v;u.rate=.86
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))msg('朗读未完成，请检查本地语音')}
 synth.speak(u)
}
voice()
const star=n=>'<span class="stars">'+[1,2,3].map(i=>icon('star',i<=n?'lit':'')).join('')+'</span>'
const list=m=>Object.values(paths).filter(p=>p.mode===m)
const path=m=>list(m)[state.levels[m]||0]||list(m)[0]
const total=m=>list(m).reduce((a,p)=>a+(state.best[p.id]||0),0)
const miss=()=>Object.keys(state.miss).filter(k=>bank[k])
const info=p=>p.work?'《'+p.work.replace('《论语》','〈论语〉')+'》':'《'+p.title+'》'
const byline=p=>p.work?info(p):info(p)+'　'+p.dynasty+' · '+p.author
const lines=p=>'<div class="full">'+(p.quote||p.lines.map(s=>'<div>'+s+'</div>').join(''))+'</div>'
const where=p=>p.source.book[0]+'年级'+p.source.book[1]+'册'
let run=null,at=0,currentView='',modal='',shelfWord=false
function main(view,html){
 currentView=view;document.body.dataset.page=view;app.innerHTML=html;window.scrollTo(0,0)
}
function gear(){return circle('settings','sl','设置')}
function home(){
 stop();run=null
 const m=state.mode,word=m==='sense',p=path(m)
 const resume=state.paused&&state.paused.level===p.id
 main('home','<div class="frame home"><nav><div>'+btn('shelf',icon('book')+'诗文集','tool')+btn('errors',icon('save')+'错题本'+(miss().length?'<i>'+miss().length+'</i>':''),'tool')+'</div><div>'+circle('sound',state.fx?'sound':'mute',state.fx?'关闭音效':'开启音效')+gear()+'</div></nav>'+
 '<header><div class="logo">诗渡<span>古诗文</span></div><div class="motto">读 诗 入 画　拾 句 成 章</div></header>'+
 '<section class="desk"><div class="tabs">'+[poems.title,words.title].map((n,i)=>btn('tab:'+i,n+'<small>'+(i?keys.length+' 字':poems.items.length+' 首')+'</small>',+word===i?'active':'')).join('')+'</div>'+
 '<div class="linehead"><b>'+(word?'义项判断':'选择玩法')+'</b><span>'+(word?'选一个虚词，辨析句中义':'每关 '+poems.size+' 题')+'</span></div>'+
 (word?'<div class="glyphs">'+list(m).map(o=>btn('glyph:'+o.k,'<strong>'+o.title+'</strong>'+star(state.best[o.id]||0),p.id===o.id?'on':'')).join('')+'</div>':
 '<div class="modes">'+modes.map((mode,i)=>btn('mode:'+mode,prop(['brush','scroll','seal','lantern'][i])+'<div><b>'+names[mode]+'</b><small>'+icon('star','lit')+total(mode)+' / '+list(mode).length*3+'</small></div>',mode===m?'on':'')).join('')+'</div>')+
 '<div class="gate">'+btn('levels',icon('list')+'<span>第'+cn(p.k)+'关　'+p.title+(word?' · '+p.ids.length+' 题':'')+'</span>'+icon('down'),'select')+
 btn('start',(resume?'继续闯关':'开始闯关')+icon('right'),'primary')+'</div>'+
 (state.paused&&!resume?btn('resume','继续上次 · '+(state.paused.level?names[paths[state.paused.level].mode]:'错题重练'),'resume'):'')+
 '</section></div>')
 save()
}
function dialog(title,html,type){
 modal=type
 sheet.innerHTML='<div class="paneltop"><h2>'+title+'</h2>'+circle('close','close','关闭')+'</div><div class="scroll">'+html+'</div>'
 if(!sheet.open)sheet.showModal()
 sheet.querySelector('.scroll').scrollTop=0
}
function close(){if(sheet.open)sheet.close();modal='';stop()}
function settings(){
 dialog('偏好设置',[['fx','答题与按键音效'],['read','自动朗读题干']].map(([k,s])=>btn('set:'+k,s+'<span class="toggle '+(state[k]?'on':'')+'"></span>','switch')).join('')+
 '<p>只调用本机普通话语音。'+(voice()?'已找到可用语音。':'尚未检测到可用语音。')+' 填空处读作“空格”，排序题读打乱后的诗句。</p><p>键盘操作　数字 1 – 4 选择，回车确认或继续，退格撤销排序，Esc 返回。也可以用 Tab 和空格选择按钮。</p><p>'+(localOK?'进度存于本机当前浏览器。':'本地存储不可用，关闭后将丢失进度。')+'</p>','settings')
}
function library(w){
 shelfWord=w
 dialog('诗文集','<div class="tabs">'+[poems.title,words.title].map((s,i)=>btn('switch:'+i,s,+w===i?'active':'')).join('')+'</div>'+
 (w?words:poems).items.map(p=>btn('open:'+p.id,'<span>'+(w?p.key+' · '+p.quote:info(p))+'</span><small>'+(w?'':p.author)+icon('right')+'</small>','entry')).join(''),'shelf')
}
function detail(id){
 const p=[...poems.items,...words.items].find(v=>v.id===id)
 dialog('赏读', '<div class="details"><h3>'+byline(p)+'</h3>'+lines(p)+btn('speak:'+p.id,icon('sound')+'朗读原文','light')+'</div><p>'+(p.why?p.key+' · '+p.answer+'<br>'+p.why+'<br>句意　'+p.translation:p.note)+'</p><p>'+where(p)+(p.variant?'　'+p.variant:'')+'</p>'+btn('shelfback',icon('back')+'返回诗文集','light'),'detail')
}
function errors(){
 dialog('错题本 · '+miss().length,(miss().length?'<p>重新答对后移出错题本。可单练，也可集中练习。</p>'+btn('review','重练全部'+icon('right'),'primary wide')+miss().map(k=>{const q=bank[k];return btn('one:'+k,'<span>'+names[q.m]+' · '+(q.p.quote||info(q.p))+'</span>'+icon('repeat'),'entry')}).join(''):'<div class="empty">'+prop('scroll')+'暂无错题<br>答错的题目会自动收录在这里。</div>'),'errors')
}
function levels(){
 dialog(names[state.mode],'<p>各关可自由选择，保留最高星级。答对至少六成得一星，八成得两星，全对得三星。</p>'+list(state.mode).map(o=>btn('level:'+o.k,'<span>第'+cn(o.k)+'关　'+o.title+'</span>'+star(state.best[o.id]||0),'entry '+(o.k===path(state.mode).k?'sel':''))).join(''),'levels')
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){let r=Math.floor(Math.random()*(i+1));[a[i],a[r]]=[a[r],a[i]]}return a}
const qnow=()=>bank[run.ids[run.index]]
function fresh(level,ids){
 close();run={ids,level,index:0,wrong:[],seconds:0,done:false};prepare()
}
function begin(level,ids){
 if(state.paused){
 if(level&&state.paused.level===level)return resume()
 return dialog('已有未完成的练习','<p>开始新一轮会替换上次未完成的题目。星级和错题都会保留。</p>'+btn('replace:'+ (level||ids.join(',')),'开始新练习','primary wide')+btn('resume','继续上次','light wide'),'replace')
 }
 fresh(level,ids)
}
function resume(){close();run=state.paused;play()}
function prepare(){
 const q=qnow();run.order=shuffle(q.options)
 if(q.m==='order'&&run.order.join('')===q.answer.join(''))run.order.reverse()
 run.selected=[];run.done=false;play()
}
function elapsed(){return run.seconds+(at?(performance.now()-at)/1000:0)}
function freeze(){if(at&&run){run.seconds=elapsed();at=0}}
function tick(){if(at&&$('#clock'))$('#clock').textContent=time(elapsed())}
setInterval(tick,400)
function checkpoint(){state.paused=run;save()}
function pause(){
 freeze();checkpoint();stop()
 dialog('已暂停','<p>用时和答题进度已保留。</p>'+btn('unpause',icon('play')+'继续答题','primary wide')+btn('quit','回到首页','light wide'),'pause')
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&currentView==='play'&&!sheet.open)pause()
})
window.addEventListener('pagehide',()=>{if(currentView==='play'){freeze();checkpoint()}})
function prompt(q,raw=false){
 const p=q.p,join=a=>a.join(raw?'':'<br>')
 if(q.m==='fill')return join(p.lines.slice(q.start,q.start+2)).replace(q.answer,raw?'空格':'<span class="hole"></span>')
 if(q.m==='order')return raw?run.order.join('。'):info(p)
 if(q.m==='pair')return p.lines[q.from]
 if(q.m==='flower')return raw?'找出含有'+q.key+'字的诗句':'<span class="flower">'+q.key+'</span>'
 return raw?p.quote:p.quote.replace(p.key,'<em>'+p.key+'</em>').replace(/([，；])/g,'$1<wbr>')
}
function task(q){return {fill:'选一个字，补全诗句',order:'按原诗顺序，依次点选',pair:q.from%2?'接出上一句':'接出下一句',flower:'找出含此字的诗句',sense:'选出朱色字在句中的意思'}[q.m]}
function play(){
 stop();const q=qnow(),p=q.p,len=run.ids.length,k=run.index,order=q.m==='order'
 main('play','<div class="frame play"><nav><div>'+circle('pause','back','暂停并返回')+'<b>'+(run.level?names[q.m]:'错题重练')+'</b></div><div><span class="timer">'+icon('time')+'<span id="clock">'+time(elapsed())+'</span></span>'+circle('pause','pause','暂停')+'</div></nav>'+
 '<div class="playbody"><div class="track"><b>'+(run.level?'第'+cn(paths[run.level].k)+'关 · '+paths[run.level].title:names[q.m])+'</b><div>'+run.ids.map((id,i)=>'<i class="'+(i<k?run.wrong.includes(id)?'err':'clear':i===k?'here':'')+'"></i>').join('')+'</div><b>'+num(k+1)+' / '+num(len)+'</b></div>'+
 '<section class="paper '+q.m+'"><div class="instruction">'+task(q)+'</div>'+circle('listen','sound','朗读题干')+
 '<div class="question"><div>'+prompt(q)+'</div></div><div class="author">'+(q.m==='flower'?'飞 花 令':order?p.dynasty+' · '+p.author:byline(p))+'</div></section>'+
 '<div class="lower"></div></div></div>')
 if(run.done){feedback();return}
 if(!at)at=performance.now()
 choices();checkpoint()
 if(state.read){if(voice())speak(prompt(q,true));else{state.read=false;save();msg('未找到本地普通话语音，已关闭自动朗读')}}
}
function choices(){
 const q=qnow(),order=q.m==='order'
 $('.lower').innerHTML='<div class="opts '+q.m+'">'+run.order.map((s,i)=>{const rank=run.selected.indexOf(i)
 return btn('pick:'+i,'<small>'+(rank<0?i+1:cn(rank))+'</small><span>'+s+'</span>',rank<0?'':'chosen')}).join('')+'</div>'+
 (order?'<div class="actions">'+btn('undo',icon('repeat')+'撤销','light')+btn('confirm',run.selected.length===4?'确认顺序':'已选 '+run.selected.length+' / 4','primary').replace('<button',run.selected.length===4?'<button':'<button disabled')+'</div>':'')
}
function pick(i){
 if(run.done||sheet.open)return
 const q=qnow()
 if(q.m!=='order')return judge(run.order[i]===q.answer)
 const n=run.selected.indexOf(i)
 if(n<0)run.selected.push(i);else run.selected.splice(n,1)
 fx('pick');choices();checkpoint()
}
function judge(ok){
 freeze();stop();const q=qnow()
 run.done=true;run.ok=ok
 if(ok)delete state.miss[q.id];else{run.wrong.push(q.id);state.miss[q.id]=true}
 checkpoint();feedback();fx(ok?'yes':'no')
}
function feedback(){
 const q=qnow(),p=q.p,last=run.index===run.ids.length-1
 const answer=q.m==='order'?p.lines.join(''):q.m==='fill'?'「'+q.answer+'」':q.answer
 if(q.m==='fill')$('.hole').outerHTML='<em class="bloom">'+q.answer+'</em>'
 $('.lower').innerHTML='<section class="feedback '+(run.ok?'yes':'no')+'" role="status"><div class="mark">'+(run.ok?'正解':'再思')+'</div><div class="explain"><b>'+(run.ok?'答对了':'正确答案')+'　'+(q.m==='order'?'原诗如下':answer)+'</b>'+
 (q.m==='order'?'<div class="correctpoem">'+p.lines.map(v=>'<span>'+v+'</span>').join('')+'</div>':'<p>'+(p.why?p.why+'<br>句意　'+p.translation:(q.m==='flower'?byline(p)+'　':'')+p.note)+'</p>')+'</div></section>'+
 '<div class="actions">'+btn('original',icon('book')+'原文','light')+btn('next',(last?'查看结算':'下一题')+icon('right'),'primary')+'</div>'
}
function next(){
 if(!run.done)return
 if(run.index+1<run.ids.length){run.index++;prepare();return}
 const l=paths[run.level],n=run.ids.length,good=n-run.wrong.length,rate=good/n
 const score=good===n?3:rate>=.8?2:rate>=.6?1:0
 const after=l&&list(l.mode)[l.k+1]
 if(l){state.best[l.id]=Math.max(score,state.best[l.id]||0)
 if(score&&after)state.levels[l.mode]=after.k}
 state.paused=null;save();fx('end')
 main('result','<div class="result paper"><div class="sealart">'+prop('seal')+'</div><div class="instruction">'+(l?names[l.mode]+' · '+l.title:'错题重练')+'</div><h1>'+(['再接再厉','初得诗意','渐入佳境','满卷生辉'][score])+'</h1>'+star(score)+
 '<div class="stats"><div><b>'+good+' / '+n+'</b>答对</div><div><b>'+Math.round(rate*100)+'%</b>正确率</div><div><b>'+time(run.seconds)+'</b>用时</div></div>'+
 '<p>'+(run.wrong.length?'本轮错了 '+run.wrong.length+' 题，已收入错题本。':'本轮全部答对。')+'</p>'+
 (run.wrong.length?btn('retry',icon('repeat')+'本轮错题重练','primary wide'):'')+
 (after&&score?btn('after','下一关 · '+after.title+icon('right'),(run.wrong.length?'light':'primary')+' wide'):'')+
 '<div class="actions">'+btn('quit','回到首页','light')+btn('again','再来一次','light')+'</div></div>')
}
function dismiss(){if(modal==='pause')return action('unpause');close()}
function action(cmd){
 let [a,v]=cmd.split(':'),i=+v
 if(a!=='pick'&&a!=='next'&&a!=='confirm')fx()
 switch(a){
 case 'tab':state.mode=i?'sense':(state.lastPoem||'fill');home();break
 case 'mode':state.lastPoem=state.mode=v;home();break
 case 'glyph':state.levels.sense=i;home();break
 case 'levels':levels();break
 case 'level':state.levels[state.mode]=i;close();home();break
 case 'sound':state.fx=!state.fx;if(state.fx)fx();home();msg(state.fx?'音效已开启':'音效已关闭');break
 case 'settings':settings();break
 case 'set':if(v==='read'&&!state.read&&!voice()){msg('请先安装本地普通话语音');$('dialog p').textContent='没有可用的本地普通话语音，自动朗读保持关闭。';break}
 state[v]=!state[v];save();if(!state.read)stop();settings();if(v==='fx')$('nav .round').outerHTML=circle('sound',state.fx?'sound':'mute',state.fx?'关闭音效':'开启音效');break
 case 'shelf':library(state.mode==='sense');break
 case 'switch':library(!!i);break
 case 'shelfback':stop();library(shelfWord);break
 case 'open':detail(v);break
 case 'speak':{const p=[...poems.items,...words.items].find(o=>o.id===v);speak(p.quote||p.lines.join(''));break}
 case 'errors':errors();break
 case 'close':dismiss();break
 case 'review':begin(null,miss());break
 case 'one':begin(null,[v]);break
 case 'start':{let l=path(state.mode);begin(l.id,l.ids);break}
 case 'resume':resume();break
 case 'replace':fresh(paths[v]?v:null,paths[v]?.ids||v.split(','));break
 case 'pause':pause();break
 case 'unpause':close();if(!run.done)at=performance.now();break
 case 'quit':close();home();break
 case 'listen':speak(run.done?(qnow().p.quote||qnow().p.lines.join('')):prompt(qnow(),true));break
 case 'pick':pick(i);break
 case 'undo':run.selected.pop();choices();checkpoint();break
 case 'confirm':if(run.selected.length===4)judge(run.selected.every((idx,j)=>run.order[idx]===qnow().answer[j]));break
 case 'original':{const p=qnow().p;dialog('原文','<div class="details"><h3>'+byline(p)+'</h3>'+lines(p)+btn('speak:'+p.id,icon('sound')+'朗读原文','light')+'</div><p>'+where(p)+'　'+(p.variant||'')+'</p>','original');break}
 case 'next':fx();next();break
 case 'retry':fresh(null,run.wrong);break
 case 'again':fresh(run.level,run.ids);break
 case 'after':{const p=path(state.mode);fresh(p.id,p.ids);break}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(b&&!b.disabled)action(b.dataset.do)
})
sheet.oncancel=e=>{e.preventDefault();dismiss()}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||sheet.open)return
 const k=e.key
 if(k==='Escape'&&currentView==='play'){pause();return}
 if(k==='Enter'&&(!document.activeElement.matches('button')||document.activeElement.matches('[data-do=listen]'))){
 const b=$('[data-do=next],[data-do=start],[data-do=confirm],[data-do=retry],[data-do=after],[data-do=again]')
 if(b){e.preventDefault();b.click()}return}
 if(currentView==='play'&&!run.done){
 if(/^[1-4]$/.test(k)){e.preventDefault();pick(+k-1)}
 if(k==='Backspace'&&qnow().m==='order'){e.preventDefault();action('undo')}
 }
})
home()
if(!localOK)msg('存储不可用，本次进度只在当前页面保留')
