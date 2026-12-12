const defaults={clef:0,range:0,picks:null,mode:0,length:1,speed:1,ear:0,track:0,rush:0},maxima={clef:2,range:3,mode:2,length:6,speed:4,ear:1,track:2,rush:1}
const modesList=[['识音打怪','读谱击退音符精灵'],['节奏演奏','跟拍弹奏连续旋律'],['琴键找音','按准音名和八度'],['听音辨音','听高低或辨认音名'],['音符拼单词','用音名拼出英文词'],['极速挑战','限时赛与无尽模式']]
const instructions=['读出移动音符，按对应音名击退精灵。精灵到达左边界算漏答。','当最左侧音符靠近竖线时弹奏，越接近拍心分数越高。双方独立计时，提交后一起揭晓。','观察谱号和八度，弹出对应白键。黑键可试听，不计分。','先听钢琴。初级选出较高的一声，进阶听完后选音名。点击喇叭重播。','按从左到右的顺序读谱，依次选音名拼出一个单词。','每答一题加快速度。限时赛比单局得分，无尽模式全场累计三次失误结束。']
const keysHelp='单人按 C D E F G A B，简谱按 1–7。双人红队 1–7，蓝队 Z X C V B N M。听高低用前两键。钢琴用屏幕白键或下方标注的键。'
const chapters=['中央 C','五线之内','上下加线','低音谱号','高低混合'],pins=[[50,77],[15,76],[17,36],[51,29],[86,37]],routes=[[0,1,2,3],[0,2,4,1],[0,1,2,3],[0,2,3,1],[0,1,2,4]]
const clefNames=['高音','低音','混合'],songs=['33455432112332233455432112321122312343123432125334554321123211','321233322235532123333223211'],wordNotes=['BAG','CAGE','FACE','CAFE','BAD','BED','BEE','DAD','EGG','CAB','FEED','DEAF','FADE','EDGE','ADD','AGED']
const validId=id=>typeof id==='string'&&/^[01]\d\d$/.test(id)&&num(id)>=ranges[cid(id)][3][0]&&num(id)<=ranges[cid(id)][3][1]
const itemLabel=id=>(cid(id)?'低音 ':'高音 ')+label(id)
const mini=(id,empty=false)=>`<svg class="miniStaff" viewBox="0 0 322 340">${staff(cid(id),322)}${empty?'':note(id,226)}</svg>`
const itemPic=id=>mini(id),listenItem=id=>piano(midi(num(id)),.33,1.1)
function pool(s){
 if(s.picks?.length)return s.picks
 let a=[]
 for(let c of [0,1])if(s.clef===c||s.clef===2){const [l,h]=ranges[c][s.range];for(let d=l;d<=h;d++)a.push(''+c+d)}
 return a
}
function options(m){
 const s=draft,fixed=m===4||m===1&&s.track>0
 let html=m===1?row('旋律',choose('track',['随机音列','欢乐颂','小羊羔'],s.track)):''
 if(m===3)html+=row('听力',choose('ear',['哪一声高','听音名'],s.ear))
 if(m===0||m===1)html+=row('速度',choose('speed',['慢练','舒缓','轻快','挑战','等我答'],s.speed))
 if(![2,3,4].includes(m))html+=row('标记',choose('mode',['音名','唱名','简谱'],s.mode))
 html+=row('谱号',choose('clef',clefNames,s.clef))
 if(fixed)return html+'<p>固定内容自动安排音域。课堂旋律按每个音一拍简化。</p>'
 const p=pool(s)
 html+=row('音域',choose('range',['入门','一个八度','五线内','含加线'],s.range))+`<div class="between"><strong>自选音 · ${p.length} 个</strong>${b('range','按范围选择','mini')}${b('empty','清空','mini')}</div>`
 for(let c of [0,1])if(s.clef===2||s.clef===c){
 const [l,h]=ranges[c][3]
 html+=row(clefNames[c],times(h-l+1,i=>{const id=''+c+(i+l);return b('pitch:'+id,pitch(l+i),'choice noteOpt '+(p.includes(id)?'on':''))}))
 }
 return html
}
function adjust(k){if(['clef','range'].includes(k))draft.picks=null}
function validateOptions(){
 if(editMode===4||editMode===1&&draft.track)draft.picks=null
 if(draft.picks&&!draft.picks.length){showToast('至少选择一个音');return false}
 if(editMode===3&&!db.vol){showToast('请先在首页打开声音');return false}
 if(editMode===3&&!draft.ear&&new Set(pool(draft).map(num)).size<2){showToast('比较高低至少需要两个不同音高');return false}
 return true
}
function specific(k,v,arg){
 if(k==='empty'||k==='range'||k==='pitch'){
 if(k==='empty')draft.picks=[]
 else if(k==='range')draft.picks=null
 else{const s=new Set(draft.picks||pool(draft));s.has(arg)?s.delete(arg):s.add(arg);draft.picks=[...s];listenItem(arg)}
 config(editMode,false)
 }
}
function chapterConfig(ch,m){
 return {range:[0,2,3,2,3][ch],clef:ch===4?2:ch===3?1:0,ear:ch===0?0:1,speed:ch===0?0:1,picks:ch===2?['026','027','028','029','039','040','041','042']:null}
}
function reviewConfig(a){return {picks:a,track:0,ear:1,speed:4}}
function retryMode(m){return m===4||m===5?0:m}
function prepare(){
 const s=G.s
 G.pool=G.retry||pool(s)
 if(G.m===1){
 const song=songs[s.track-1],seq=[]
 if(song&&!G.retry&&!G.limit)G.total=song.length
 const count=G.total||260
 let bag=[]
 for(let j=0;j<count;j++){
 const c=s.clef===2?Math.floor(j/5)%2:s.clef
 if(song){
 const breaks=s.track===1?[15,30,47]:[7,13,20]
 const clef=s.clef===2?breaks.filter(x=>j>=x).length%2:c
 seq.push(''+clef+((clef?20:27)+Number(song[j%song.length])));continue
 }
 if(G.retry){seq.push(G.retry[j%G.retry.length]);continue}
 const a=G.pool.filter(x=>cid(x)===c)
 if(!bag.length||j%5===0&&s.clef===2)bag=shuffle(a.length?a:G.pool)
 seq.push(bag.shift())
 }
 G.seq=seq
 }

}
function lookup(i){return G.m===4?G.line[Math.min(G.line.length-1,G.teams[i].pos)]:G.id}
function answerText(){
 if(G.m===3&&!G.s.ear)return (G.which?'第二声':'第一声')+'更高'
 if(G.m===4)return G.word
 return label(G.id)
}
function replay(automatic=false){
 if(G.phase!=='answer')return
 if(G.m===3){
 stopSound();if(!db.vol){showToast('听音模式请开启声音');return}
 if(G.s.ear)listenItem(G.id)
 else {listenItem(G.notes[0]);const round=G.round,g=G;clearTimeout(G.replay);G.replay=setTimeout(()=>{if(g===G&&G.running&&!G.paused&&G.phase==='answer'&&round===G.round)listenItem(G.notes[1])},730)}
 }else if(!automatic)listenItem(G.id)
}
function keyMap(i){return G.pk?(i?'zxcvbnm':'1234567'):G.m===3&&!G.s.ear||G.s.mode===2&&![3,4].includes(G.m)?'1234567':'cdefgab'}
const pianoKeys=i=>G.pk&&i?'zxcvbnmadfgjkl,./':'1234567890qwertyu'
function keyboard(i){
 const p=G.teams[i],pk=G.pk
 const staffKeys=G.m===2
 if(staffKeys){
 const wide=pk&&G.high-G.low>=10
 p.offset=G.low
 function octave(lo,hi){
 const n=hi-lo+1
 let html='',blacks=''
 for(let d=lo;d<=hi;d++){
 let x=d-lo,shortcut=pianoKeys(i)[d-G.low]
 html+=`<button class="white" data-i="${i}" data-v="${d}">${pitch(d)}<small>${shortcut?.toUpperCase()||''}</small></button>`
 if(x<n-1&&![2,6].includes(d%7))blacks+=`<button class="black" aria-label="${pitch(d)} 升半音" style="left:${100*(x+1)/n}%;width:${58/n}%" data-black="${midi(d)+1}"></button>`
 }
 return `<div class="pkeys" style="--count:${n}">${html+blacks}</div>`
 }
 if(wide){
 const mid=G.low+Math.ceil((G.high-G.low+1)/2)
 return '<div class="twoRows">'+octave(G.low,mid-1)+octave(mid,G.high)+'</div>'
 }
 return octave(G.low,G.high)
 }
 let arr=G.m===3&&!G.s.ear?['第一声','第二声']:names[G.m===4||G.m===3?0:G.s.mode]
 return `<div class="keys ${arr.length===2?'two':''}">${arr.map((a,j)=>`<button class="ivory ${a.length>1?'sol':''}" data-i="${i}" data-v="${j}">${a}${pk?'<small>'+keyMap(i)[j].toUpperCase()+'</small>':''}</button>`).join('')}</div>`
}
function question(){
 const s=G.s,m=G.m
 if(!G.bag.length)G.bag=shuffle(G.pool)
 G.id=G.bag.shift();G.line=[G.id]
 if(m===0||m===1)G.duration=(m===1?[3200,2050,1280,900,0]:[12000,8500,6000,3800,0])[s.speed]
 if(m===1){
 G.id=G.seq[G.n];G.line=[]
 for(let j=G.n;j<Math.min(G.n+4,G.seq.length)&&cid(G.seq[j])===cid(G.id);j++)G.line.push(G.seq[j])
 }
 if(m===4){
 const c=s.clef===2?G.n%2:s.clef
 if(!G.wordBag?.length)G.wordBag=shuffle(wordNotes)
 G.word=G.wordBag.shift();G.line=Array.from(G.word,ch=>''+c+((c?21:28)+names[0].indexOf(ch)+(!c&&'CD'.includes(ch)?7:0)))
 G.id=G.line[0]
 }
 if(m===3&&!s.ear){
 const other=random(G.pool.filter(id=>num(id)!==num(G.id)))
 G.notes=shuffle([other,G.id]);G.which=num(G.notes[1])>num(G.notes[0])?1:0;G.id=G.notes[G.which]
 }
 if(m===2){
 const ds=G.pool.filter(id=>cid(id)===cid(G.id)).map(num)
 G.low=Math.min(...ds);G.high=Math.max(...ds)
 if(G.high-G.low<6){G.low=Math.max(14,G.low-2);G.high=G.low+6}
 }
 const c=cid(G.id),rh=m===1,march=m===0||m===5
 let content=''
 if(m===3){
 content=`<div class="ear"><div class="wave">${times(21,j=>`<i style="height:${[23,46,64,40,71,87][j%6]}%;animation-delay:-${j/8}s"></i>`)}</div>${b('replay','再听一次','gold','sound')}</div>`
 }else{
 const notes=G.line.map((id,j)=>note(id,(rh?310:march?220:m===4?244:560)+j*(rh?184:200),'toneShape')).join('')
 const band=rh?'<rect x="224" width="172" height="340" rx="14" fill="var(--beat)" opacity=".28"/><path d="M310 0V340" stroke="var(--beat)" stroke-width="5"/>':''
 const monster=march?art(1,0,'enemy'):''
 content=`<div class="paper"><svg viewBox="0 0 1000 340">${band}${staff(c,1000)}</svg><div id="travel">${monster}<svg viewBox="0 0 1000 340">${notes}</svg></div></div>`
 }
 const cap=[clefNames[c]+'谱号 · 识音打怪','节奏演奏 · '+clefNames[c]+'谱号','看谱弹琴 · 注意八度',s.ear?'听音选音名':'哪一声更高？','从左到右拼单词',s.rush?'无尽模式':'限时挑战'][m]
 const hint=['读出音名，击退精灵','对准竖线弹奏','请按下对应的白键','点击喇叭可以重听','按顺序输入音名','越答越快'][m]
 const qclass='arena musicBox '+(G.pk?'double ':'')+'m'+m
 const core=`<div class="folio"><div class="tag label">${cap}</div>${content}${gauge()}</div>`
 const reuse=ui.arena.className===qclass&&(G.pk||G.count===1)&&m!==2&&m!==4&&$('#folioHost')
 if(reuse){
 $('#folioHost').innerHTML=core
 $$('.lane').forEach(el=>{el.classList.remove('cool');el.querySelector('.laneMsg').textContent=''})
 $$('.keys .hit,.keys .no').forEach(el=>el.classList.remove('hit','no'))
 }else{
 ui.arena.className=qclass
 ui.arena.innerHTML=hero('conductor')+(C().pet<0?art(1,4,'buddy'):suit(C().pet+8,'buddy'))+`<div id="folioHost">${core}</div>
 <div class="under tag">${hint}</div><div class="decks">${G.active.map(i=>`<div id="lane${i}" class="lane" style="--team:${G.pk?teamColors[i]:'var(--main)'}">${G.pk?'<div class="side">'+teamNames[i]+'</div>':''}<div class="laneMsg" id="msg${i}"></div>${m===4?'<div class="spelling" id="spell'+i+'">'+'— '.repeat(G.word.length)+'</div>':''}${keyboard(i)}</div>`).join('')}</div>`
 }
 ui.travel=$('#travel');G.ticked=false
 if(m===3)replay(true)
 animateQuestion(0)
}
function animateQuestion(z){
 if(!ui.travel)return
 if(G.m===1){
 const shift=G.duration?9.2-z*18.4:0
 ui.travel.style.transform='translate3d('+shift+'%,0,0)'
 if(z>=.5&&!G.ticked){G.ticked=true;tone(1130,0,.062,.045,'triangle',780)}
 }else if(G.m===0||G.m===5){
 ui.travel.style.transform='translate3d('+(G.duration?64*(1-z):36)+'%,0,0)';drawGauge(z)
 }
}
function settle(){
 let any=false,info=[]
 for(const i of G.active){
 const t=G.teams[i],p=t.pending
 const ok=p&&p.v===num(G.id)%7
 const precision=ok&&G.duration>0&&Math.abs(p.z-.5)<.16
 const val=mark(i,G.id,!!ok,precision)
 if(ok)any=true
 if(p)$('[data-i="'+i+'"][data-v="'+p.v+'"]')?.classList.add(ok?'hit':'no')
 info.push((G.count>1?teamNames[i]+' ':'')+(ok?(precision?'精准':'命中')+' +'+val:p?'弹错':'漏拍'))
 }
 if(any)listenItem(G.id);else ding(false)
 meter()
 const rest=G.duration?Math.max(0,G.duration-(G.t-G.begin)):700
 reveal(any,info.join('　'),rest||1)
}
function musicInput(i,v){
 if(!can(i))return
 const p=G.teams[i],d=num(lookup(i)),m=G.m
 if(m===1){
 p.pending={v,z:G.duration?(G.t-G.begin)/G.duration:.5}
 if(G.active.every(j=>G.teams[j].pending))settle()
 else feedback(i,true,'已提交')
 return
 }
 const target=m===2?d:m===3&&!G.s.ear?G.which:d%7
 if(m!==3)piano(midi(m===2?v:Math.floor(d/7)*7+v),.32,1)
 const key=$('[data-i="'+i+'"][data-v="'+v+'"]')
 key?.classList.add(target===v?'hit':'no')
 if(v!==target){fail(i,lookup(i));if(key)setTimeout(()=>key.classList.remove('no'),440);return}
 if(m===3)listenItem(G.id)
 if(m===4){
 p.pos++
 $('#spell'+i).textContent=G.word.slice(0,p.pos).split('').join(' ')+' —'.repeat(G.word.length-p.pos)
 if(p.pos<G.word.length){logMark(G.line[p.pos-1],i,true);return}
 }
 win(i,lookup(i))
}
function revealQuestion(ok){
 clearTimeout(G.replay)
 if(ui.travel&&ok){ui.travel.querySelector('.toneShape')?.classList.add('struck');$('.enemy')?.classList.add('poof')}
}
function inputKey(key){
 for(const i of G.active){
 let k=G.m===2?pianoKeys(i):keyMap(i),v=k.indexOf(key)
 if(v<0)continue
 if(G.m===2)v+=G.pk?G.teams[i].offset:G.low
 if($('[data-i="'+i+'"][data-v="'+v+'"]'))musicInput(i,v)
 }
}
app.addEventListener('pointerdown',e=>{
 if(page!=='play'||e.button!==0)return
 const k=e.target.closest('button')
 if(k?.dataset.black)piano(+k.dataset.black)
 if(k?.dataset.i!==undefined)musicInput(+k.dataset.i,+k.dataset.v)
})
