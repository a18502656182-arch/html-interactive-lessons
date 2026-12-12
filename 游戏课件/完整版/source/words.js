const defaults={group:5,custom:'',length:1,voice:0,delay:1,rush:0},maxima={group:6,length:6,voice:1,delay:2,rush:1}
const modesList=[['字母组装','点击或拖动，按顺序拼装'],['补元音打地鼠','听单词，找中间的元音'],['听音选词','听清相近的短元音'],['拼读滑音','逐音跟读，老师判定'],['押韵配对','翻牌，找到相同的韵尾'],['极速挑战','补元音限时赛与无尽模式']]
const instructions=['听单词，看图片。按顺序点击地鼠，或把字母拖到本队的空格。重复字母需要两张牌。','听单词，选中间的短元音。单人也可直接按 A E I O U。','听完整读音，区分只差一个元音的词。按住看词供老师领读。','先分音再连读。请老师分别判定每位学生。自动分音为合成示范，可改为老师领读。','翻开两张牌，找出韵尾相同的两个词。配成一组就得分。','题目逐渐加速。限时赛比得分，无尽模式全场累计三次失误结束。']
const keysHelp='单人或红队用 1–5，蓝队用 6–0。拼读滑音用各队前两键。按住 Shift 看词，空格重听。'
const chapters=['短元音 a','短元音 e','短元音 i','短元音 o','短元音 u','混合拼读'],pins=[[14,83],[82,72],[57,52],[17,48],[38,28],[81,25]],routes=chapters.map((_,i)=>i===5?[0,2,4,1]:[3,1,0,i%2?2:4])
const vowels='aeiou',dictionary=groups.flat(),cvc=w=>/^[b-df-hj-np-tv-z][aeiou][b-df-hj-np-tv-z]$/.test(w)
const validId=w=>typeof w==='string'&&/^[a-z]{2,12}$/.test(w)
const rhyme=[['cat','bat','hat','rat','mat'],['hen','pen','men','ten'],['pig','big','wig','dig'],['hop','top','mop','pop'],['bug','mug','rug','hug','jug']]
const sets=['cat cut cot','bat bet bit','hat hit hot','bag big bug','cap cup cop','rat rot rut','ram rim rum','pan pen pin','man men','sad sod','tag tug','bed bad bid','net nut not','jet jot','leg log lag','red rid rod','wet wit','pet pit pot','vet vat','peg pig pug','lip lap lop','zip zap','six sax','fin fan fun','bin bun ban','wig wag','dig dog dug','fix fax fox','sit sat set','hit hat hot','mix max','mop map','job jab','pop pup pip','sun sin','tub tab','cub cab','run ran','mud mad mid','ham hem him','pat pet pit pot','hut hat hit hot','bud bed bad bid','hum ham him'].map(s=>s.split(' ')).filter(a=>new Set(a).size===a.length&&a.every(x=>x[0]===a[0][0]&&x[2]===a[0][2]))
const triples=sets.filter(a=>a.length>=3)
const parseWords=s=>[...new Set(s.custom.toLowerCase().split(/[\s,，、;；]+/).filter(w=>editMode===2?validId(w):cvc(w)))]
const glyph=w=>Array.from(w,c=>vowels.includes(c)?'<i>'+c+'</i>':c).join('')
const itemLabel=glyph
function itemPic(w){
 if(w==='cat')return art(3,0,'pic')
 const n=dictionary.indexOf(w);if(n<0)return '<div class="pic novis">'+ico('sound')+'</div>'
 return `<div class="pic ${vowels[Math.floor(n/15)]}" style="background-position:${n%5*25}% ${Math.floor(n%15/5)*50}%"></div>`
}
function options(m){
 const s=draft
 let content=''
 if(m===4)content=row('词族',choose('group',['-at','-en','-ig','-op','-ug','混合'],s.group>5?5:s.group))
 else {
 content=row('词库',choose('group',['短 a','短 e','短 i','短 o','短 u','混合','自定义'],s.group))
 if(s.group===6)content+=`<textarea id="custom" maxlength="4200" placeholder="cat bat hat map">${E(s.custom)}</textarea><p>${m===2?'2–12 个英文字母':'辅音＋元音＋辅音，三字母词'}，至少四词，空格或逗号分隔。有效 <b id="valid">${parseWords(s).length}</b> 词。新词请老师确认发音。</p>`
 if(m===2)content+='<p>内置练习优先选同首尾音的对比组，包含补充词。自定义词不足一组时会从老师词表补充选项。</p>'
 }
 content+=row('发音',choose('voice',['本机英语','老师领读'],s.voice))
 if(![3,5].includes(m))content+=row('每题',choose('delay',['12 秒','20 秒','不限时'],s.delay))
 return content+`<p>${localVoice()?'已找到本机英语语音。':'未找到本机英语语音，将由老师领读。'}不使用联网发音。</p>`
}
function adjust(){}
function validateOptions(){
 if(editMode===4&&draft.group===6)draft.group=5
 if(draft.group===6&&parseWords(draft).length<4){showToast('至少需要四个有效词');return false}
 return true
}
function chapterConfig(ch,m){return {group:ch,voice:db.settings.voice}}
function reviewConfig(){return {delay:2,voice:db.settings.voice}}
function retryMode(m,a){return a.some(w=>!cvc(w))?2:m===5?1:m===4?4:m}
let speaking=false,failed=false,voiceSerial=0,slideSerial=0
function localVoice(){
 const vs=window.speechSynthesis?.getVoices?.().filter(v=>v.localService&&/^en[-_]/i.test(v.lang))||[]
 return vs.find(v=>/^en[-_]US/i.test(v.lang))||vs[0]
}
function teacher(){return !db.vol||failed||(G?.running?G.s:db.settings).voice||!localVoice()}
function stopVoice(){
 voiceSerial++;slideSerial++
 if(speaking)window.speechSynthesis?.cancel()
 speaking=false
}
function speak(w,force=false){
 stopVoice()
 const voice=localVoice()
 if(!db.vol||!voice||!force&&teacher())return false
 const token=voiceSerial
 try{
 const u=new SpeechSynthesisUtterance(w);u.lang=voice.lang;u.voice=voice;u.rate=.82;u.volume=db.vol/100;speaking=true
 u.onend=()=>{if(token===voiceSerial)speaking=false}
 u.onerror=()=>{if(voiceSerial===token){failed=true;speaking=false;voiceText();showToast('系统语音不可用，请老师领读')}}
 window.speechSynthesis.speak(u)
 return true
 }catch{failed=true;voiceText();return false}
}
function listenItem(w){if(!speak(w,true))showToast('请老师领读 '+w)}
function voiceText(){if($('#voiceLabel'))$('#voiceLabel').textContent=teacher()?'老师领读':'重听'}
function prepare(){
 const s=G.s,m=G.m
 G.pool=G.retry||(s.group===6?s.custom.toLowerCase().split(/[\s,，、;；]+/).filter(w=>m===2?validId(w):cvc(w)):s.group===5?dictionary:groups[s.group])
 if(m===2&&!G.retry&&s.group<6)G.pool=[...new Set(triples.flat().filter(w=>dictionary.includes(w)&&(s.group===5||w[1]===vowels[s.group])))]
 if(m===4&&!G.retry)G.pool=s.group<5?rhyme[s.group]:rhyme.flat()
 G.pool=[...new Set(G.pool)]
}
function deck(){
 const w=G.id,m=G.m
 if(m===4)return shuffle(G.match)
 if(m===3)return ['读对了','再练一次']
 if(m===2)return shuffle(G.options)
 if(m!==0)return G.pk?shuffle(vowels):vowels.split('')
 return shuffle([...w,random([...'bcdfghklmnpstvwz'].filter(x=>!w.includes(x))),random([...vowels].filter(x=>x!==w[1]))])
}
function lookup(){return G.id}
function answerText(){return G.m===4?G.match.slice(0,2).join(' · '):G.id}
function slots(i,show=false){
 const m=G.m,p=G.teams[i],w=G.id
 if(m===4)return (show?G.match.slice(0,2):[0,1].map(n=>p.cards[n]==null?null:p.deck[p.cards[n]])).map(x=>'<b class="pair">'+(x?glyph(x):'?')+'</b>').join('')
 if(m===2)return show?`<strong class="solved" style="--l:${w.length}">${glyph(w)}</strong>`:`<div class="wave">${times(17,n=>`<i style="height:${24+n*19%65}%;animation-delay:-${n/9}s"></i>`)}</div>`
 const t=show||m===3?w:m===0?w.slice(0,p.pos).padEnd(3,'_'):w[0]+'_'+w[2]
 return Array.from(t,(c,j)=>`<b class="brick ${c==='_'?'blank':''} ${show?'blend':''}" style="--j:${j}">${c==='_'?'':glyph(c)}</b>`).join('')
}
function question(){
 stopVoice();const s=G.s,m=G.m
 if(m!==5)G.duration=m===3?0:[12000,20000,0][s.delay]
 if(!G.bag.length){G.bag=shuffle(G.pool);if(G.bag[0]===G.id&&G.bag.length>1)G.bag.reverse()}
 const w=G.id=G.bag.shift()
 if(m===4){
 let group=rhyme.find(a=>a.includes(w))
 G.match=[w,random(group.filter(x=>x!==w)),...shuffle(rhyme.filter(a=>a!==group)).slice(0,2).map(a=>random(a))]
 }
 if(m===2){
 const close=triples.find(a=>a.includes(w)),supply=G.s.group===6&&!G.retry?G.pool:dictionary
 G.options=close&&!(s.group===6&&!G.retry)?[w,...shuffle(close.filter(x=>x!==w)).slice(0,2)]:[w,...shuffle(supply.filter(x=>x!==w)).sort((a,b)=>Number(b[0]===w[0]&&b.slice(2)===w.slice(2))-Number(a[0]===w[0]&&a.slice(2)===w.slice(2))).slice(0,2)]
 }
 ui.arena.className='arena wordBox m'+m+(G.pk?' double':'')
 ui.arena.innerHTML=`<div class="console"><div class="tag label">${['听音 · 依次拼装','听单词 · 补元音','听音 · 选出单词','滑音 · 跟我读','翻开两个押韵词',s.rush?'无尽 · 补元音':'限时 · 补元音'][m]}</div>
 <div class="hint">${[2,4].includes(m)?art(3,m===4?3:2):itemPic(w)}</div>
 <div class="slots">${G.active.map(i=>`<div id="slot${i}" class="slot" style="--team:${G.pk?teamColors[i]:'transparent'}">${slots(i)}</div>`).join('')}</div>
 <div class="speakTools">${m===4?art(2,4):b('replay','<small id="voiceLabel"></small>','listen gold','sound')+'<button id="peek">按住看词</button>'}</div>
 <div id="secret" style="--l:${w.length}" hidden>${glyph(w)}</div>${gauge()}</div>
 <div class="benches">${G.active.map(i=>{const p=G.teams[i];p.deck=deck()
 return `<div class="lane" id="lane${i}" style="--team:${G.pk?teamColors[i]:'var(--main)'}">${G.pk?'<div class="side">'+teamNames[i]+'</div>':''}<div class="laneMsg" id="msg${i}"></div><div class="units">${p.deck.map((x,j)=>{
 const shortcut=(j+1+(G.pk?i*5:0))%10
 const helper=j===0&&C().wear>=0?hero('mole'):j===p.deck.length-1&&C().pet>=0?suit(C().pet+8,'mole'):art(2,[0,3,2,0,4][j],'mole')
 if(m===4)return `<button class="flip" data-i="${i}" data-j="${j}">${art(3,1)}<b>${glyph(x)}</b><em>${shortcut}</em></button>`
 return `<button class="unit" data-i="${i}" data-j="${j}" style="--j:${j};--size:${m===3?(G.pk?39:48):Math.min(G.pk?64:98,(G.pk?245:350)/(.79*x.length))}rem"><span class="hole"></span>${helper}<span class="plate"><strong>${glyph(x)}</strong><em>${shortcut}</em></span></button>`
 }).join('')}</div></div>`}).join('')}</div>`
 voiceText();replay(true)
}
function animateQuestion(z){
 drawGauge(z)
 if(G.m===4)for(const i of G.active){const p=G.teams[i];if(!p.lock&&p.cards.length===2){p.cards=[];$('#slot'+i).innerHTML=slots(i);$$('#lane'+i+' .flip').forEach(x=>x.classList.remove('up'))}}
}
function wordInput(i,j){
 if(!can(i))return
 const p=G.teams[i],w=G.id,m=G.m,v=p.deck[j],key=$('[data-i="'+i+'"][data-j="'+j+'"]')
 if(!v||p.used.includes(j))return
 if(m===4){
 if(p.cards.includes(j)||p.cards.length>1)return
 key.classList.add('up');p.cards.push(j);$('#slot'+i).innerHTML=slots(i);speak(v)
 if(p.cards.length===2){
 const [a,b]=p.cards.map(k=>p.deck[k])
 if(a.slice(1)===b.slice(1))win(i,w)
 else fail(i,w)
 }return
 }
 if(m===3&&G.pk){
 p.pending={ok:j===0};feedback(i,true,'已记录')
 if(G.active.every(k=>G.teams[k].pending)){
 const good=G.active.some(k=>G.teams[k].pending.ok)
 const summary=G.active.map(k=>{const ok=G.teams[k].pending.ok,v=mark(k,w,ok);return teamNames[k]+(ok?' +'+v:' 再练')}).join('　')
 meter();ding(good);reveal(good,summary)
 }
 return
 }
 if(m===3){if(!j)win(i,w);else{mark(i,w,false);ding(false);meter();reveal(false,'再练一次')}return}
 if(v!==(m===0?w[p.pos]:m===2?w:w[1])){
 key.animate([-1,1,-1,1,0].map(d=>({transform:'translateX('+d*13+'rem)'})),320)
 fail(i,w);return
 }
 if(!m){
 p.used.push(j);key.classList.add('used');p.pos++
 const slot=$('#slot'+i)
 slot.innerHTML=slots(i)
 slot.children[p.pos-1].animate([{transform:'translateY(62rem) scale(.7)'},{transform:'scale(1.08)'},{transform:'none'}],250)
 tone(340+p.pos*95,0,.12,.12,'triangle')
 if(p.pos<3)return
 }else key.classList.add('winner')
 win(i,w)
}
function revealQuestion(){
 stopVoice();$('#secret').hidden=true
 for(const i of G.active){
 if(G.m===4){$('#slot'+i).innerHTML=slots(i,true);$$('#lane'+i+' .flip').forEach((t,j)=>{t.classList.add('up');if(G.match.slice(0,2).includes(G.teams[i].deck[j]))t.classList.add('matched')})}
 else $('#slot'+i).innerHTML=slots(i,true)
 }
 const g=G,r=G.round
 if(G.m!==4)setTimeout(()=>{if(G===g&&G.running&&!G.paused&&G.round===r)speak(G.id)},250)
}
function peek(on){if($('#secret')&&G?.phase==='answer'&&G.m!==4)$('#secret').hidden=!on}
function replay(auto=false){
 if(G.phase!=='answer'||G.m===4)return
 voiceText()
 if(G.m===3){slideWord(G.id,'.slot');return}
 if(!speak(G.id)&&!auto)showToast('请老师按住看词或 Shift 查看并领读')
}
function inputKey(k){
 if(k==='shift'){peek(true);return}
 if(!G.pk&&G.m===1&&vowels.includes(k)){wordInput(G.p,vowels.indexOf(k));return}
 const n='1234567890'.indexOf(k)
 if(n>=0&&(G.pk||n<5))wordInput(G.pk?Math.floor(n/5):G.p,n%5)
}
window.addEventListener('keyup',e=>{if(e.key==='Shift')peek(false)})
window.addEventListener('blur',()=>peek(false))
app.addEventListener('pointerdown',e=>{
 if(page!=='play'||e.button!==0||G.phase!=='answer')return
 if(e.target.closest('#peek')){$('#peek').setPointerCapture(e.pointerId);peek(true);return}
 const k=e.target.closest('[data-j]');if(!k)return
 let i=+k.dataset.i,j=+k.dataset.j
 if(!can(i)||G.teams[i].used.includes(j))return
 k.setPointerCapture(e.pointerId);activePointer.set(e.pointerId,{x:e.clientX,y:e.clientY,i,j})
})
app.addEventListener('pointermove',e=>{
 const a=activePointer.get(e.pointerId);if(!a||G.m)return
 if(!a.el&&Math.hypot(e.clientX-a.x,e.clientY-a.y)>11){
 a.el=document.createElement('b');a.el.className='brick dragging';a.el.innerHTML=glyph(G.teams[a.i].deck[a.j]);app.append(a.el)
 }
 if(a.el)a.el.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-65%)`
})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(ev,e=>{
 if(e.target.closest('#peek'))peek(false)
 const a=activePointer.get(e.pointerId);if(!a)return
 activePointer.delete(e.pointerId);a.el?.remove()
 if(ev!=='pointerup')return
 if(a.el){const r=$('#slot'+a.i).getBoundingClientRect();if(e.clientX<r.left-18||e.clientX>r.right+18||e.clientY<r.top-35||e.clientY>r.bottom+35)return}
 wordInput(a.i,a.j)
})
function specific(){}


// Local articulatory cues. No letter-name TTS and no third-party phoneme recordings.
const shortIPA=['æ','ɛ','ɪ','ɑ','ʌ'],symbols={a:'æ',e:'ɛ',i:'ɪ',o:'ɑ',u:'ʌ',c:'k',x:'ks',j:'dʒ',y:'j',r:'ɹ',g:'ɡ'}
function soundOf(w,k){return w==='yes'&&k===0?'y':w[k]}
function parts(w){return [...w].map((c,j)=>symbols[soundOf(w,j)]||c)}
function phoneme(ch){
 const a=au();if(!a)return
 if(ch==='x'){noise(0,.075,1700,.32);noise(.066,.31,6700,.25);return}
 const vowelsF={a:[830,1730,2480],e:[610,1890,2550],i:[415,2070,2700],o:[765,1160,2510],u:[610,1200,2460],r:[405,1230,1610],l:[370,1120,2700],n:[265,1670,2490],m:[250,1000,2200],y:[285,2220,3000],w:[280,650,2270]}
 const stop='ptkcbgd'.includes(ch),buzz='szfvjh'.includes(ch)
 const f={p:1100,b:800,t:4200,d:3600,k:1950,c:1950,g:1610,s:7000,z:5900,f:5200,v:4600,j:2810,h:1050}[ch]||1600
 if(stop||buzz){if(ch==='j')noise(0,.058,3200,.24);noise(ch==='j'?.042:0,stop?.113:.39,f,stop?.48:.34)}
 if(!vowelsF[ch]&&!'bdgzvj'.includes(ch))return
 const t=a.currentTime,d=stop?.108:.385
 const o=a.createOscillator(),g=a.createGain()
 o.type='sawtooth';o.frequency.value=156;o.frequency.linearRampToValueAtTime(140,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.145,t+.023);g.gain.setValueAtTime(.128,t+d*.64);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);(vowelsF[ch]||[250,650]).forEach((hz,i)=>{
 const f=a.createBiquadFilter(),out=a.createGain()
 f.type='bandpass';f.Q.value=i?9:5;f.frequency.value=hz
 if('yw'.includes(ch))f.frequency.linearRampToValueAtTime([510,1560,2510][i],t+d)
 out.gain.value=[2.1,1.5,.93][i];g.connect(f);f.connect(out);out.connect(master)
 })
 o.start();o.stop(t+d+.01)
}
function slideWord(w,selector){
 stopVoice()
 const serial=slideSerial
 for(let j=0;j<4;j++)setTimeout(()=>{
 if(serial!==slideSerial||G?.paused&&page==='play')return
 $$(selector).forEach(slot=>Array.from(slot.children).forEach((tile,i)=>tile.classList.toggle('voiced',j===i||j===3)))
 if(j===3){speak(w);return}
 if(!teacher())phoneme(soundOf(w,j))
 },j*630)
}
