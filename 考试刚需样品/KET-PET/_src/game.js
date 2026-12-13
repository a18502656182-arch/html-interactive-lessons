const $=q=>document.querySelector(q),app=$('#app'),overlay=$('#overlay')
const icon={
 back:'M14 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',close:'M5 5l14 14M19 5L5 19',pause:'M8 5v14M16 5v14',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 book:'M5 4q0-2 2-2h12v16H7q-2 0-2 2zM5 20q0 2 2 2h12M10 7h5m-5 4h3',map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 star:'M12 2l3 6.4 7 1-5 5 .9 7L12 18 6 21.4l1-7-5-5 7-1Z',tick:'M4 12l5 5L20 6',again:'M3 10a9 9 0 1 1 1 7M3 3v7h7',
 pin:'M12 22C9 19 4 14 4 10a8 8 0 1 1 16 0c0 4-5 9-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 play:'M7 4l13 8-13 8z',erase:'M2 12l6-8h14v16H8zM11 9l6 6m0-6-6 6',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v6l4 2',home:'M2 11L12 3l10 8M5 9v12h5v-7h4v7h5V9',
 match:'M3 7h17l-4-4m5 14H4l4 4',listen:'M3 16v-5a9 9 0 0 1 18 0v5M3 14h5v7H5q-2 0-2-2zM21 14h-5v7h3q2 0 2-2z',
 pen:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M4 16l4 4',plane:'M10 14L2 10l20-8-8 20-4-8 12-12',
 full:'M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5',help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1'
}
const I=(n,fill=false)=>`<svg viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${n==='pause'?4:2.25}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon[n]}"/></svg>`
const B=(a,v,cls='',title='',extra='')=>`<button class="${cls}" data-action="${a}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${extra}>${v}</button>`
const orb=(a,n,t)=>B(a,I(n),'orb',t)
const art=(n,cls='')=>`<img alt="" draggable="false" class="${cls}" src="${assets[n]}">`
const modes=['词义速配','听音拼写','例句补空'],icons=['match','listen','pen'],letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const starRow=n=>'<span class="stars">'+[1,2,3].map(i=>'<i class="'+(i<=n?'lit':'')+'">'+I('star',true)+'</i>').join('')+'</span>'
const mm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const key='wordflight.1',initial={pack:0,region:[0,0],stars:{},mistakes:{},sound:true,adult:false,best:{}}
let db=initial,pkg,area,topic,screen='',sheet='',game=null,ac,failVoice=false,tipTimer,ticker,token=0
try{let s=JSON.parse(localStorage.getItem(key));if(s?.stars&&s?.region&&s?.mistakes&&packs[s.pack])db={...initial,...s}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{toast('无法保存，请在普通窗口中打开')}}
function sync(){pkg=packs[db.pack];area=db.region[db.pack];topic=pkg.regions[area]}
const track=()=>pkg.id+'.'+topic.id,stars=(r=topic)=>db.stars[pkg.id+'.'+r.id]||[0,0,0],passed=r=>stars(r).every(Boolean)
const errors=()=>Object.values(db.mistakes).filter(e=>e.p===db.pack).sort((a,b)=>b.at-a.at)
function toast(a){const t=$('#toast');clearTimeout(tipTimer);t.textContent=a;t.hidden=false;tipTimer=setTimeout(()=>t.hidden=true,2200)}
function tone(f,d=.095,delay=0,vol=.063){
 if(!db.sound)return
 try{
 ac??=new (window.AudioContext||window.webkitAudioContext)()
 if(ac.state==='suspended')ac.resume()
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.98,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)
 }catch{}
}
function audio(ok){(ok?[587,740,880]:[392,294]).forEach((f,i)=>tone(f,.194,i*.069))}
function voice(){
 try{const v=window.speechSynthesis?.getVoices().filter(x=>x.localService&&/^en([-_]|$)/i.test(x.lang))||[];return v.find(x=>/^en-GB/i.test(x.lang))||v.find(x=>/^en-US/i.test(x.lang))||v[0]}catch{return null}
}
function stop(){token++;try{window.speechSynthesis?.cancel()}catch{}}
function adult(){return db.adult||failVoice||!voice()}
function speak(w,force=false){
 stop()
 if(!voice()||failVoice||(!force&&db.adult)){if(force)toast('没有可用的本机英语语音，请家长领读');return}
 let id=token,failed=()=>{if(id===token){failVoice=true;toast('发音不可用，已切换老师 / 家长读');if(screen==='play'&&game.mode===1&&!game.done&&!sheet)listenTools()}}
 try{
 const u=new SpeechSynthesisUtterance(w),v=voice()
 u.voice=v;u.lang=v.lang;u.rate=.82;u.onerror=failed
 window.speechSynthesis.speak(u)
 }catch{failed()}
}
function bursts(el,n=16){
 for(let i=0;i<n;i++){
 const p=document.createElement('i'),x=i*2.4
 p.className='spark';p.style.cssText='--dx:'+Math.cos(x)*(78+i*4)+'px;--dy:'+Math.sin(x)*(60+i*3)+'px;--color:'+['#ffc22f','#05bca0','#ff7051','#76d8ff'][i%4]
 el.append(p);setTimeout(()=>p.remove(),650)
 }
}
function close(){overlay.replaceChildren();overlay.hidden=true;app.inert=false;sheet=''}
function modal(id,t,body){
 sheet=id;app.inert=true;overlay.hidden=false;overlay.innerHTML=`<section class="pop ${id}" role="dialog" aria-label="${t}"><header><h2>${t}</h2>${orb('close','close','关闭')}</header>${body}</section>`
}
function view(id,html){
 close();stop();screen=id;app.className=id;app.innerHTML=html;document.body.dataset.view=id
}
function tools(){let n=errors().length
 return `<div class="tools">${orb('full','full','全屏')+orb('audio',db.sound?'sound':'mute','音效与领读')+B('errors',I('book')+(n?'<sup>'+n+'</sup>':''),'orb','错题本')}</div>`}
const packBtn=()=>B('packs','<b>'+pkg.id+'</b><span>'+pkg.level+'</span>'+I('down'),'pack','切换内容包')
function home(){
 sync();game=null;clearInterval(ticker)
 const island=art(topic.id,'island'),n=stars().filter(Boolean).length
 view('home',`<header>${packBtn()}${tools()}</header>
 <section class="poster"><div class="logo"><div class="flightLine">${I('plane',true)} WORLD EXPLORER</div>
 <h1>词旅<span>飞行</span>社</h1><p>环游世界 · 词汇大冒险</p></div>
 <div class="stage">${island}${art('bird','bird')}<div class="orbit">${art('jet')}</div></div></section>
 <section class="boarding ticket">
 <div class="spread"><strong class="cap">${I('pin')} 第 ${area+1} 站 / 共 ${pkg.regions.length} 站</strong>${starRow(n)}</div>
 <div class="where"><h2>${topic.region}</h2><span>${topic.topic} · ${topic.words.length} 词</span></div>
 <div class="flightbar">${modes.map((m,i)=>'<span class="'+(stars()[i]?'on':'')+'">'+(stars()[i]?I('tick'):I(icons[i]))+m+'</span>').join('')}</div>
 <div class="tear"></div>
 ${B('port',I('play',true)+(n===3?'重游本站':n?'继续探险':'开始探险'),'prime')}
 <div class="pair">${B('map',I('map')+'航线地图','sub')+B('errors',I('book')+'错题本','sub')}</div>
 </section><footer>${pkg.exam}　·　备考练习，非官方</footer>`)
}
function choose(){
 modal('choose','切换内容包',packs.map((p,i)=>B('pack:'+i,`${art(p.regions[0].id)}<div><strong>${p.id} · ${p.exam}</strong><small>${p.regions.length} 个话题　${p.regions.reduce((s,r)=>s+r.words.length,0)} 词</small></div>${I(db.pack===i?'tick':'next')}`,'entry '+(i===db.pack?'active':''))).join('')+'<p>进度分别保存在本机，随时可以切换。</p>')
}
function sound(){
 const available=voice()&&!failVoice
 modal('sound','声音设置',B('mute','按钮和答题音效 <b>'+(db.sound?'开':'关')+'</b>','setting')+B('adult','听写读音 <b>'+(adult()?'老师 / 家长读':'本机英语')+'</b>','setting')+
 '<p>'+(available?'仅使用本机英语语音。点上方听写读音可切换领读方式。':'未找到本机英语语音。听写时请孩子先看向别处，老师或家长按住查看单词并朗读。')+'</p>'+B('close','完成','prime'))
}
function map(lit=-1){
 game=null;sync()
 const single=pkg.regions.length===1
 const points=single?[[50,46]]:[[26,81],[71,60],[27,35],[72,15]]
 view('map',`<header>${orb('home','home','首页')}<h2>航线地图</h2>${packBtn()}</header>
 <div class="mapTitle">${I('star',true)} 已点亮 ${pkg.regions.filter(passed).length} / ${pkg.regions.length} 座岛屿</div>
 <section class="atlas ${single?'solo':''}">
 ${single?'':'<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="route"><path d="M26 81 C62 82 48 50 71 60 C54 46 52 30 27 35 C54 35 48 7 72 15" /></svg>'}
 ${pkg.regions.map((r,i)=>B('region:'+i,`<div class="land">${art(r.id)}${passed(r)?'<i>'+I('star',true)+'</i>':''}</div><span>${i+1}　${r.region} ${passed(r)?I('tick'):''}</span><small>${r.topic} · ${stars(r).filter(Boolean).length}/3</small>`,'pin '+(passed(r)?'lit ':'')+(lit===i?'lighting':''),r.topic,`style="left:${points[i][0]}%;top:${points[i][1]}%"`)).join('')}
 ${art('jet','mapJet')}</section><div class="mapHint">点选岛屿，三个关卡各获星即可点亮</div>`)
 if(lit>=0){bursts($('.lighting .land'),24);[523,659,784,1047].forEach((f,i)=>tone(f,.29,i*.105))}
}
function slice(r,m){let n=r.words.length;return r.words.slice(Math.ceil(m*n/3),Math.ceil((m+1)*n/3))}
function port(practice=false){
 sync()
 modal('port',topic.region,`<div class="tabs">${['话题闯关','整组练习'].map((n,i)=>B('tab:'+i,n,!!i===practice?'active':'')).join('')}</div>
 <p>${practice?'每次练完本站所有词，不改变闯关星级。':'每关答对至少 60% 获星。完成三关点亮岛屿。'}</p>
 ${modes.map((m,i)=>B('run:'+i+':'+(+practice),`<i>${I(icons[i])}</i><div><strong>${m}</strong><small>${[ '双向配对','听读写词','语境选词'][i]} · ${practice?topic.words.length:slice(topic,i).length} 题</small></div>${practice?I('next'):starRow(stars()[i])}`,'entry '+(i===stars().findIndex(n=>!n)&&!practice?'active':''))).join('')}
 ${B('map',I('map')+'选择其他地区','sub')}`)
}
function find(e){const r=pkg.regions.find(r=>r.id===e.r);return {r,w:r.words.find(w=>w.word===e.word),mode:e.mode}}
function errorsView(){
 const a=errors()
 view('errors',`<header>${orb('home','back','返回首页')}<h2>错题本</h2>${packBtn()}</header>
 <section class="log ticket"><div class="spread"><h3>${a.length} 个待复习单词</h3>${I('book')}</div>
 <div class="list">${a.length?a.map((e,i)=>{const {w,r}=find(e);return B('say:'+i,`<div><strong>${w.word}</strong><small>${w.pos}. ${w.zh} · ${r.topic}</small></div><span>错 ${e.n} 次</span>${I('sound')}`,'item')}).join(''):art('bird')+'<h3>暂时没有错题</h3><p>答错的词会自动放进这里。</p>'}</div>
 <p>按上次出错的玩法复练，答对后自动移出。</p>
 ${B(a.length?'review':'port',a.length?'错题重练':'开始探险','prime')}</section>`)
}

function play(m,all=false,again=null){
 stop();clearInterval(ticker)
 let queue=again|| (m===3?errors().map(find):shuffle(all?topic.words:slice(topic,m)).map(w=>({r:topic,w,mode:m})))
 if(!queue.length)return errorsView()
 game={m,all,queue,n:0,wrong:[],score:0,since:performance.now(),pauseAt:null,done:false}
 ticker=setInterval(()=>{if(!sheet&&$('#elapsed'))$('#elapsed').textContent=mm(elapsed())},250)
 nextQuestion()
}
const elapsed=()=>((game.pauseAt??performance.now())-game.since)/1000
function nextQuestion(){
 const g=game
 if(g.n===g.queue.length)return finish()
 const {r,w,mode}=g.queue[g.n]
 Object.assign(g,{r,w,mode,done:false,input:'',reverse:g.n%2===1})
 let body=''
 if(mode===1){
 body=`<div class="earTools"></div><div class="slots" style="--len:${w.word.length}"></div><div class="kb">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map((line,i)=>'<div>'+Array.from(line,c=>B('letter:'+c,c,'letter')).join('')+(i===2?B('del',I('erase'),'letter erase','退格'):'')+'</div>').join('')}</div>${B('send','确认拼写 '+I('next'),'prime','提交拼写','disabled')}`
 }else{
 const cue=mode===2?w.example.replace('_','<b class="gap"></b>'):g.reverse?w.zh:w.word
 const options=mode===2?[w.word,...w.distractors]:[w,...shuffle(r.words.filter(x=>x!==w)).slice(0,3)].map(x=>g.reverse?x.word:x.zh)
 g.options=shuffle(options);g.correct=g.options.indexOf(options[0])
 body=`<div class="prompt ${mode===2?'sentence':g.reverse?'chinese':''}" style="--n:${cue.length}"><div>${cue}</div>${mode===0&&!g.reverse?orb('listen','sound','朗读单词'):''}</div><div class="options">${g.options.map((t,j)=>B('pick:'+j,'<i>'+('ABCD'[j])+'</i><span>'+t+'</span>',t.length>9?'long':'')).join('')}</div>`
 }
 const reuse=screen==='play'&&$('.vista')?.dataset.site===r.id&&$('.quiz')?.classList.contains('m'+mode)
 if(reuse){
 stop();$('.vista').classList.remove('cheer','think');$('#reply').hidden=true;$('#reply').replaceChildren()
 $('.counter span').firstChild.nodeValue=g.n+1
 $('.quiz').inert=false
 $('.quiz').innerHTML=`<div class="quizhead"><strong>${I(icons[mode])}${modes[mode]}</strong><small>${mode===0?(g.reverse?'选择英文':'选择中文'):mode===1?'听清后拼出单词':'选词完成句子'}</small></div>${body}`
 }else view('play',`<header>${orb('pause','pause','暂停')}<div class="counter"><span>${g.n+1}<small> / ${g.queue.length}</small></span><i><b style="width:${g.n/g.queue.length*100}%"></b></i></div><div class="timer">${I('clock')}<b id="elapsed">${mm(elapsed())}</b></div></header>
 <section class="vista" data-site="${r.id}"><div class="stop">${I('pin')}${r.region}</div>${art(r.id,'island')}${art('bird','bird')}</section>
 <section class="quiz ticket m${mode}"><div class="quizhead"><strong>${I(icons[mode])}${modes[mode]}</strong><small>${mode===0?(g.reverse?'选择英文':'选择中文'):mode===1?'听清后拼出单词':'选词完成句子'}</small></div>${body}</section>
 <div id="reply" hidden></div>`)
 if(mode===1){
 listenTools();type()
 if(!adult())speak(w.word)
 }
}
function listenTools(){
 if(!$('.earTools'))return
 $('.earTools').innerHTML=adult()?`<small>${db.adult?'':'无本机英语语音 · '}请老师 / 家长读</small>${B('hold',I('eye')+'按住看词','sub','按住查看领读词')}`:`${B('listen',I('sound')+'再听一次','sub')+B('manual','家长读','minor')}`
}
function type(k){
 const g=game
 if(k==='del')g.input=g.input.slice(0,-1)
 else if(k&&g.input.length<g.w.word.length)g.input+=k.toLowerCase()
 $('.slots').innerHTML=Array.from(g.w.word,(_,i)=>'<i class="'+(g.input[i]?'typed':i===g.input.length?'caret':'')+'">'+(g.input[i]||'')+'</i>').join('')
 $('[data-action="send"]').disabled=g.input.length!==g.w.word.length
}
function peek(on){
 if(!$('.slots')||game.done||sheet)return
 if(on)$('.slots').innerHTML='<strong>'+game.w.word+'</strong>'
 else type()
}
function submit(j){
 const g=game
 if(g.done||sheet||g.mode===1&&g.input.length!==g.w.word.length)return
 const w=g.w,ok=g.mode===1?g.input===w.word:j===g.correct
 g.done=true;stop();audio(ok);$('.vista').classList.add(ok?'cheer':'think')
 const id=[pkg.id,g.r.id,w.word].join('.')
 if(ok){g.score++;if(g.m===3)delete db.mistakes[id]}
 else{
 db.mistakes[id]={p:db.pack,r:g.r.id,word:w.word,mode:g.mode,at:Date.now(),n:(db.mistakes[id]?.n||0)+1}
 g.wrong.push(g.queue[g.n])
 }
 save()
 if(g.mode!==1){
 const a=$('.options').children
 a[g.correct].classList.add('good')
 if(!ok)a[j].classList.add('bad')
 }
 if(g.mode===2)$('.gap').outerHTML='<em>'+w.word+'</em>'
 $('.counter b').style.width=(g.n+1)/g.queue.length*100+'%'
 $('.quiz').inert=true
 const reply=$('#reply');reply.className=ok?'yes':'no';reply.hidden=false
 reply.innerHTML=`<div class="response"><div class="evaluation">${I(ok?'tick':'again')}<b>${ok?'答对了！':'正确答案'}</b><strong>${g.mode===0&&!g.reverse?w.zh:w.word}</strong>${orb('read','sound','试听')}</div><div class="meaning">${g.mode===0&&!g.reverse?w.word+' · '+w.pos+'.':w.pos+'. '+w.zh}${!ok?'<span>你答了 '+(g.mode===1?g.input:g.options[j])+'</span>':''}</div>${g.mode===1?'<div class="example">'+w.example.replace('_','<em>'+w.word+'</em>')+'</div>':''}${B('next',g.n===g.queue.length-1?'查看成绩':'下一题 '+I('next'),'prime')}</div>`
 if(ok)bursts($('.evaluation'))
}
function next(){if(!game?.done||screen!=='play')return;game.n++;nextQuestion()}
function finish(){
 clearInterval(ticker);stop()
 const g=game,n=g.queue.length,rate=Math.round(g.score*100/n),v=[60,80,100].filter(t=>rate>=t).length,t=mm(elapsed())
 const had=passed(topic),isStage=g.m<3&&!g.all
 if(isStage){
 let a=stars();a[g.m]=Math.max(v,a[g.m]);db.stars[track()]=a
 }
 const unlocked=isStage&&passed(topic)&&!had
 save()
 const title=g.m===3?'复习完成':unlocked?'岛屿已点亮':isStage?(v?'闯关成功':'再接再厉'):'练习完成'
 const nextMode=stars().findIndex(s=>!s)
 view('result',`<header>${orb('home','home','首页')}<h2>飞行报告</h2>${orb('map','map','航线地图')}</header>
 <section class="report ticket">
 <div class="award">${art('bird')}${starRow(v)}</div>
 <h2>${title}</h2><p>${g.m===3?pkg.id+' · 错题本':topic.region+' · '+modes[g.m]}</p>
 <div class="numbers">${[[rate+'%','正确率'],[g.score+'/'+n,'答对'],[t,'用时']].map(([a,b])=>'<div><strong>'+a+'</strong><small>'+b+'</small></div>').join('')}</div>
 <div class="miss">${g.wrong.length?'本局错词　'+g.wrong.map(t=>t.w.word).join(' · '):'全部答对，漂亮！'}</div>
 ${B(unlocked?'light':g.wrong.length?'redo':isStage&&nextMode>=0?'run:'+nextMode+':0':'map',unlocked?'查看点亮动画':g.wrong.length?'重练本局错词':isStage&&nextMode>=0?'下一关 · '+modes[nextMode]:'查看航线地图','prime')}
 <div class="pair">${B('again',I('again')+'再来一轮','sub')+B(unlocked&&g.wrong.length?'redo':'port',unlocked&&g.wrong.length?'重练错词':'选择玩法','sub')}</div>
 </section>`)
 if(v){bursts($('.award'));[523,659,784].slice(0,v).forEach((f,i)=>tone(f,.23,.123*i))}else tone(330)
}
function pause(){
 if(sheet||screen!=='play')return
 if(game.mode===1)peek(false)
 game.pauseAt=performance.now();stop()
 modal('pause','休息一下',`<p>${game.r.region} · ${modes[game.mode]}　${game.n+1} / ${game.queue.length}</p><p>退出会保留错词，本局不计星级。</p>
 ${B('close',I('play',true)+'继续','prime')+B('home','退出本局','sub')}`)
}
function dismiss(){
 const p=sheet==='pause';close()
 if(p){
 game.since+=performance.now()-game.pauseAt;game.pauseAt=null
 if(game.mode===1&&!game.done&&!adult())speak(game.w.word)
 }
}
function act(a){
 const [k,arg,opt]=a.split(':'),j=+arg
 if(k!=='hold'&&k!=='listen')tone(k==='letter'?486:592,.061,0,.042)
 switch(k){
 case 'home':home();break
 case 'packs':choose();break
 case 'pack':db.pack=j;save();home();break
 case 'map':map();break
 case 'light':map(area);break
 case 'region':db.region[db.pack]=j;save();port();break
 case 'port':port();break
 case 'tab':port(!!j);break
 case 'errors':errorsView();break
 case 'review':play(3);break
 case 'say':speak(errors()[j].word,true);break
 case 'close':dismiss();break
 case 'audio':sound();break
 case 'adult':db.adult=!adult();failVoice=false;save();sound();break
 case 'manual':stop();db.adult=true;save();listenTools();break
 case 'mute':db.sound=!db.sound;save();sound();break
 case 'pause':pause();break
 case 'run':play(j,!!+opt);break
 case 'again':play(game.m,game.all,game.m===3?shuffle(game.queue):null);break
 case 'redo':play(3,false,shuffle(game.wrong));break
 case 'pick':submit(j);break
 case 'letter':type(arg);break
 case 'del':type('del');break
 case 'send':submit();break
 case 'next':next();break
 case 'read':case 'listen':speak(game.w.word,true);break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('请用浏览器菜单切换全屏'));else toast('请用浏览器菜单切换全屏');break
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button')
 if(b&&!b.disabled&&!b.closest('[inert]'))act(b.dataset.action)
})
document.addEventListener('pointerdown',e=>{
 let b=e.target.closest('[data-action="hold"]')
 if(b){b.setPointerCapture(e.pointerId);tone(510);peek(true)}
})
for(let ev of ['pointerup','lostpointercapture','pointercancel'])document.addEventListener(ev,e=>{if(e.target.closest?.('[data-action="hold"]'))peek(false)})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat)return
 if(e.key==='Escape'){if(sheet)dismiss();else if(screen==='play')pause();else home();return}
 if(sheet||screen!=='play'||e.key==='Tab')return
 const k=e.key.toUpperCase(),g=game
 if(e.target.matches?.('button:focus-visible')&&e.key==='Enter'&&!g.done&&g.mode!==1)return
 e.preventDefault()
 if(g.done){if(k==='ENTER'||k===' ')act('next');return}
 if(k===' '){if(g.mode===1&&adult())peek(true);else if(g.mode===1||g.mode===0&&!g.reverse)act('listen');return}
 if(g.mode===1){
 if(/^[A-Z]$/.test(k))act('letter:'+k)
 else if(k==='BACKSPACE')act('del')
 else if(k==='ENTER')act('send')
 }else if(/^[A-D1-4]$/.test(k))act('pick:'+('ABCD1234'.indexOf(k)%4))
})
window.addEventListener('keyup',e=>{if(e.key===' '&&screen==='play'&&game.mode===1)peek(false)})
window.addEventListener('blur',()=>{if(screen==='play'&&game.mode===1)peek(false)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('contextmenu',e=>e.preventDefault())

function background(){
 const cloud=`<svg viewBox="0 0 300 110"><path fill="#d2f4ff" d="M20 103a19 19 0 0 1 0-38q15-44 59-28c22-49 96-49 113 5q48-9 62 26c55-6 56 35 19 35Q241 98 198 99Q140 111 83 100Q45 109 20 103Z"/><path fill="#fff" d="M15 96q-28-24 10-33 17-42 55-26c23-48 94-46 110 6q45-10 65 26c24-3 44 12 35 23-6-12-32-17-51-8q-24-42-72-22-10-39-60-26-22 6-27 30-34-14-65 30Z"/></svg>`
 $('#sky').innerHTML=`<div class="sun"></div><div class="ocean"></div><div class="banks"></div>${[0,1,2,3,4,5].map(n=>'<div class="cloud c'+n+'">'+cloud+'</div>').join('')}
 <svg viewBox="0 0 1000 650" preserveAspectRatio="none" class="trail"><path d="M-20 480C91 430 54 231 159 247S178 411 51 348 34 98 368 128 700 537 889 208Q924 138 1010 182"/></svg>
 <div class="glints">${Array.from({length:28},(_,n)=>'<i style="left:'+((n*61)%100)+'%;top:'+((n*37)%97)+'%;animation-delay:-'+n*.278+'s"></i>').join('')}</div>`
}
background();home()
if(matchMedia('(pointer:fine)').matches){
 let queued=false,x=0,y=0
 window.addEventListener('pointermove',e=>{
 x=(e.clientX/innerWidth-.5)*16;y=(e.clientY/innerHeight-.5)*10
 if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;$('.glints').style.transform='translate('+x+'px,'+y+'px)';$('.banks').style.transform='translate('+(-x/2)+'px,'+(-y/2)+'px)'})}
 })
}
