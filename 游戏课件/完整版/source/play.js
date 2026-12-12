// One frame clock for countdown, timeouts, feedback and teacher-controlled pauses.
let ui={},lastFrame=0
const isTimed=()=>G.m===5&&!G.s.rush
function start(m,s,level=-1,retry=null){
 stopRound();au()
 const count=teamCount(),pk=db.team===1,challenge=m===5
 G={m,s,level,retry,count,pk,t:0,n:0,p:0,round:0,active:[],running:true,paused:false,phase:'ready',misses:0,errors:new Map(),total:retry?retry.length:challenge?0:[5,10,15,20][s.length]||0,
 limit:retry?0:challenge?(s.rush?0:60000):([0,0,0,0,60000,90000,120000][s.length]),teams:Array.from({length:count},()=>({hit:0,miss:0,score:0,chain:0,best:0,perfect:0})),bag:[],stamp:-1,assists:0}
 prepare()
 screen('play',`<div class="hud"><div id="meters"></div><div id="clock" class="tag"></div><div class="flex">${orb('pause','pause','暂停')+orb('reveal','eye','显示答案')+orb('skip','next','跳过')+topTools()}</div></div><div id="arena"></div><div id="feedback" hidden></div><div id="prep"><b>3</b><strong>${modesList[m][0]} · ${teamModes[db.team]}</strong><p>${instructions[m]}</p></div>`)
 ui={arena:$('#arena'),meters:$('#meters'),time:$('#clock'),msg:$('#feedback'),prep:$('#prep'),number:$('#prep b')}
 G.p=0;meter();timeDisplay();G.countdown=3;lastFrame=performance.now();raf=requestAnimationFrame(frame)
}
function stopRound(){
 cancelAnimationFrame(raf);clearDrag()
 if(G)G.running=false
 if(!music)stopVoice()
}
function clearDrag(){for(let a of activePointer.values())a.el?.remove();activePointer.clear()}
function meter(){
 const c=C()
 ui.meters.innerHTML=G.teams.map((t,i)=>{
 const name=G.count===1?c.names[c.student]||'得分':teamNames[i]
 return `<div class="meter ${G.count>1&&!G.pk&&i===G.p?'current':''}" style="--team:${G.count===1?'var(--main)':teamColors[i]}">${G.count===1?art(3,1):suit(8+i)}<span>${E(name)}</span><b>${t.score}</b>${t.chain>=3?' <em>×'+t.chain+'</em>':''}</div>`
 }).join('')
 ui.meters.className='count'+G.count
}
function timeDisplay(){
 const left=G.limit?Math.ceil((G.limit-G.t)/1000):0
 const str=G.limit?mmss(Math.max(0,left)):G.total?(Math.min(G.n+1,G.total)+' / '+G.total):'剩余 '+Math.max(0,3-G.misses)+' 次'
 if(G.stamp!==str){G.stamp=str;ui.time.textContent=str}
}
function frame(now){
 if(!G?.running||G.paused)return
 const dt=Math.max(0,now-lastFrame);lastFrame=now
 if(G.phase==='ready'){
 G.readyT=(G.readyT||0)+dt
 const k=Math.max(0,3-Math.floor(G.readyT/590))
 if(k!==G.countdown){G.countdown=k;ui.number.textContent=k||'GO';tone(k?660:990,0,.15,.09);ui.number.animate([{transform:'scale(.75)'},{transform:'scale(1)'}],250)}
 if(G.readyT>=2080){ui.prep.hidden=true;nextQuestion()}
 }else{
 G.t+=dt;timeDisplay()
 if(G.limit&&G.t>=G.limit){finish();return}
 if(G.phase==='feedback'){
 if(G.t>=G.until)advance()
 else if(music&&G.m===1&&G.duration)animateQuestion(Math.min(1,(G.t-G.begin)/G.duration))
 }else if(G.phase==='answer'){
 for(const i of G.active){const p=G.teams[i];if(p.lock&&G.t>=p.lock){p.lock=0;$('#lane'+i)?.classList.remove('cool');if($('#msg'+i))$('#msg'+i).textContent='' }}
 const z=G.duration?Math.min(1,(G.t-G.begin)/G.duration):0
 animateQuestion(z)
 if(z>=1&&G.phase==='answer')expire()
 }
 }
 if(G?.running&&!G.paused)raf=requestAnimationFrame(frame)
}
function nextQuestion(){
 clearDrag();G.round++;G.phase='answer';G.begin=G.t;G.p=G.n%G.count;G.active=G.pk?[0,1]:[G.p]
 G.judged=false;G.didError=false
 for(const i of G.active)Object.assign(G.teams[i],{lock:0,pending:null,bad:0,pos:0,used:[],cards:[],pairs:[]})
 ui.msg.hidden=true;ui.arena.classList.remove('answered')
 if(G.count>1&&!G.pk)meter()
 G.duration=G.m===5?Math.max(2400,(music?8200:10800)*Math.pow(.94,G.n)):0
 question()
 if(G.count>1&&!G.pk)ui.arena.insertAdjacentHTML('beforeend',`<div class="turn" style="--team:${teamColors[G.p]}">${teamNames[G.p]}作答</div>`)
 ui.gauge=$('#gauge');timeDisplay()
}
function gauge(){return G.duration?'<div class="gauge"><i id="gauge"></i></div>':''}
function drawGauge(z){if(ui.gauge)ui.gauge.style.transform='scaleX('+(1-z)+')'}
function feedback(i,ok,text){
 const lane=$('#lane'+i)
 if(lane){lane.classList.toggle('cool',!ok);if($('#msg'+i))$('#msg'+i).textContent=text}
}
function mark(i,id,ok,precision=false){
 const t=G.teams[i];logMark(id,i,ok)
 if(ok){
 const score=10+Math.min(5,t.chain)+(precision?5:0)
 t.score+=score;t.hit++;t.chain++;if(precision)t.perfect++
 t.best=Math.max(t.best,t.chain);return score
 }
 t.chain=0;t.miss++;t.bad++;G.didError=true;G.errors.set(id,(G.errors.get(id)||0)+1)
 return 0
}
function can(i){
 return !!(G?.running&&!G.paused&&G.phase==='answer'&&G.active.includes(i)&&!G.teams[i].pending&&!G.teams[i].lock)
}
function fail(i,id){
 const t=G.teams[i];mark(i,id,false);ding(false);meter()
 if(G.m===5){G.misses++;if(!G.pk||G.s.rush&&G.misses>=3)return reveal(false,'再试一次')}
 if(!G.pk&&(music||t.bad>=3))return reveal(false,'一起复习')
 t.lock=G.t+(G.pk?1300:620);feedback(i,false,'稍等再试')
}
function win(i,id){
 const value=mark(i,id,true);meter()
 if(!music)ding()
 reveal(true,(G.count>1?teamNames[i]+' ':'')+(music?'答对了':'完成')+' +'+value)
}
function reveal(ok,message,duration=music?980:1510){
 if(G.phase!=='answer')return
 clearDrag();G.phase='feedback';G.until=G.t+duration
 revealQuestion(ok)
 ui.arena.classList.add('answered')
 ui.msg.className=ok?'success':'wrong'
 ui.msg.innerHTML=`<b>${E(message)}</b><span>${E(answerText())}</span>`
 ui.msg.hidden=false
 if(ok){
 const f=document.createDocumentFragment()
 for(let j=0;j<12;j++){const el=document.createElement('i'),a=j*Math.PI/6
 el.style.setProperty('--x',Math.round(Math.cos(a)*250)+'rem');el.style.setProperty('--y',Math.round(Math.sin(a)*117)+'rem');el.style.setProperty('--r',j*70+'deg');f.append(el)}
 ui.msg.append(f)}
}
function advance(){
 G.n++
 if((G.total&&G.n>=G.total)||(G.m===5&&G.s.rush&&G.misses>=3)){finish();return}
 nextQuestion()
}
function expire(){
 if(music&&G.m===1){settle();return}
 for(const i of G.active)mark(i,lookup(i),false)
 if(G.m===5)G.misses++
 meter();ding(false);reveal(false,'时间到')
}
function skip(){if(G?.phase==='feedback')advance();else showAnswer(true)}
function showAnswer(jump=false){
 if(G?.phase!=='answer')return
 G.assists++
 for(const i of G.active)mark(i,lookup(i),false)
 if(G.m===5)G.misses++
 meter();reveal(false,jump?'已跳过':'答案',jump?220:3200)
}
function freeze(){if(G?.running&&!G.paused){G.paused=true;cancelAnimationFrame(raf);stopSound();app.classList.add('paused');clearDrag()}}
function pause(){
 if(!G?.running)return
 freeze()
 modal('pause','已暂停',`<p>${modesList[G.m][0]}　·　${teamModes[db.team]}</p><p>${instructions[G.m]}</p><p>${keysHelp}</p><p>提前结算会保留本局记录，不会获得闯关星。</p>`,b('finish','提前结算')+b('resume','继续游戏','gold','play'))
}
function resume(){
 closeSheet();if(!G?.running||!G.paused)return
 G.paused=false;lastFrame=performance.now();app.classList.remove('paused')
 if(G.phase==='answer')replay(true)
 raf=requestAnimationFrame(frame)
}
function finish(early=false){
 if(!G?.running)return
 stopRound();stopSound()
 let c=C(),sum=0,bad=0,total=0
 G.teams.forEach((p,i)=>{sum+=p.hit;bad+=p.miss;total+=p.score;if(G.count>1)c.totals[i]+=p.score})
 c.points+=total
 const rate=pct(sum,sum+bad),star=[60,80,100].filter(n=>n<=rate).length
 const passed=G.level>=0&&!early&&G.n>=G.total&&star>0
 if(passed)c.stars[G.level]=Math.max(c.stars[G.level],star)
 if(G.m===5&&!early)c.best[G.s.rush]=Math.max(c.best[G.s.rush],...G.teams.map(x=>x.score))
 save()
 const max=Math.max(...G.teams.map(p=>p.score)),best=G.teams.flatMap((p,i)=>p.score===max?[i]:[])
 const titleText=G.count>1?(best.length>1?'并列第一':teamNames[best[0]]+'胜出'):G.level>=0?(passed?'顺利通关':'继续加油'):music?'演奏结束':'任务结束'
 const errors=[...G.errors].sort((a,b)=>b[1]-a[1])
 modal('result',titleText,`<div class="results">${stars(G.level>=0&&early?0:star)}<p>正确率 ${rate}%　·　班级积分 +${total}${G.m===5?'　最佳 '+c.best[G.s.rush]+' 分':''}</p></div>
 ${G.teams.map((p,i)=>`<div class="stat" style="--team:${G.count===1?'var(--main)':teamColors[i]}"><b>${G.count===1?'本局':teamNames[i]}　${p.score} 分</b><span>正确率 ${pct(p.hit,p.hit+p.miss)}%</span><span>答对 ${p.hit}</span><span>连击 ${p.best}</span><span>${G.count===1?(music&&G.m===1?'精准 '+p.perfect:'失误 '+p.miss):'累计 '+c.totals[i]}</span></div>`).join('')}
 <h3>${errors.length?(music?'易错音':'易错词')+' · 点击试听':'本局无错题'}</h3>
 <div class="missed">${errors.map(([id,n])=>`<button class="choice" data-a="listen:${id}">${itemPic(id)}${itemLabel(id)} × ${n}</button>`).join('')}</div>`,
 b('home','首页','mini','home')+(G.level>=0?b('map','地图','mini','map'):'')+b('again','再来一局','mini','again')+(errors.length?b('retry','错题再练','mini gold'):'')+(passed&&G.level+1<c.stars.length?b('level:'+(G.level+1),'下一关','gold mini'):'') ,'wide')
 ;[523,659,784,1046].forEach((f,i)=>tone(f,i*.12,.32,.11))
}
function gameAction(k){
 switch(k){
 case 'pause':pause();break
 case 'resume':resume();break
 case 'reveal':showAnswer();break
 case 'skip':skip();break
 case 'again':start(G.m,G.s,G.level,G.retry);break
 case 'finish':finish(true);break
 case 'retry':{const a=[...G.errors.keys()];start(retryMode(G.m,a),{...G.s,...reviewConfig(a)},-1,a);break}
 case 'replay':replay();break
 default:return false
 }return true
}
