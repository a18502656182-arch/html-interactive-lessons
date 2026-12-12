// Shared shell. Only one active round and at most one sheet at a time.
const storeKey='classroom.v3.'+title,teamNames=['红队','蓝队','绿队','紫队'],teamColors=['#c93a38','#1261ba','#087359','#7836a4']
let db,G=null,page='home',sheet='',editMode,draft,chapter=0,lessonPage=0,fromLevel=-1,tab=0,raf=0,activePointer=new Map()
const C=()=>db.classes[db.current],tally=()=>C().stars.reduce((a,b)=>a+b,0)
const teamCount=()=>[1,2,2,3,4][db.team]
const teamModes=['单人','双人同屏','两队轮流','三队轮流','四队轮流']
const players=()=>choose('team',teamModes,db.team)
const newClass=(name='体验班',names=[])=>({name,names,student:-1,seats:[-1,-1,-1,-1],drawn:[],totals:[0,0,0,0],points:0,wear:-1,pet:-1,stars:Array(chapters.length*4).fill(0),history:[],best:[0,0]})
function fresh(){return {version:3,game:title,current:0,vol:75,last:75,team:0,lastMode:0,teacher:false,repeat:false,settings:copy(defaults),classes:[newClass()]}}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(db))}catch{showToast('无法写入本机，请及时导出存档')}}
function boot(){
 db=fresh();try{const v=localStorage.getItem(storeKey);if(v)db=validate(JSON.parse(v))}catch{showToast('未能读取本机记录，已使用临时课堂')}
 window.classroomState=()=>({db,G,page,sheet})
 home()
}
function closeSheet(){
 over.hidden=true;over.replaceChildren();sheet='';app.inert=false
}
function modal(id,t,content,footer='',cls=''){
 sheet=id;app.inert=true
 over.innerHTML=`<section class="panel ${cls}" role="dialog" aria-label="${E(t)}"><header><h2>${t}</h2>${orb('close','close','关闭')}</header><div class="inside">${content}</div>${footer?'<footer>'+footer+'</footer>':''}</section>`
 over.hidden=false
}
function screen(id,html){
 closeSheet();page=id;app.className=id;app.innerHTML=html
}
function topTools(){return orb('volume',db.vol?'sound':'mute','音量')+orb('full','full','全屏')+orb('help','help','快捷键与玩法')}
const header=(name,end='')=>`<div class="header">${b('home','首页','mini','home')}<h2>${name}</h2><div class="flex">${end}</div></div>`
function home(){
 stopRound();G=null;stopSound()
 screen('home',`<div class="homeTop"><div class="flex">${b('class',E(C().name),'name','duo')}${b('collect',art(3,1)+C().points,'points')}</div><div class="flex">${topTools()}</div></div>
 ${hero('homeHero') }${music?(C().pet<0?art(1,4,'homePet'):suit(8+C().pet,'homePet')):(C().pet<0?art(2,4,'homePet'):suit(8+C().pet,'homePet'))}
 <div class="landing"><div class="brand">${music?'CLOUD CONCERT':'MOLE CREW'}</div>
 <h1>${Array.from(title,c=>`<b data-t="${c}"><i>${c}</i></b>`).join('')}</h1>
 <div class="tag">${music?'五线谱识音':'短元音自然拼读'}　·　${chapters.length} 章 ${chapters.length*4} 关</div>
 <div class="startrow">${b('modes','自由练习','gold','play')}${b('pk','双人 PK','','duo')}</div>
 <div class="startrow sub">${b('map','闯关地图','','map')}${b('lessons','知识卡','','book')}${b('settings','教学设置','','settings')}</div></div>
 <div class="dock">${b('class','班级点名','','duo')}${b('collect','图鉴换装','','star')}${b('stats','学情打印','','bars')}${b('storage','我的存档','','settings')}</div>`)
}
function modes(){
 screen('modes',header('自由练习',b('class',E(C().name),'name','duo')+orb('help','help','玩法说明'))+
 `<div class="modesBody"><div class="teams">${players()}</div>
 <div class="modeGrid">${modesList.map(([t,d],i)=>`<button data-a="mode:${i}" class="modeCard">${i===0?hero('modeArt'):i===1?art(music?1:2,4,'modeArt'):i===4?art(3,music?2:0,'modeArt'):i===5?art(3,3,'modeArt'):suit(i+7,'modeArt')}<strong>${t}</strong><small>${d}</small><em>0${i+1}</em></button>`).join('')}</div>
 <div class="flex center">${b('map','闯关地图','mini','map')}${b('lessons','知识卡','mini','book')}${b('stats','学情与复练','mini','bars')}</div></div>`)
}
function config(m,reset=true){
 const y=reset?0:$('.inside')?.scrollTop||0
 editMode=m;if(reset)draft=copy(db.settings)
 modal('config',modesList[m][0],`<p class="notice">${instructions[m]}</p>`+row('参与方式',players())+options(m)+
 (music&&m===1&&draft.track?'<p>本局按整曲练习</p>':m!==5?row('每局',choose('length',['5 题','10 题','15 题','20 题','60 秒','90 秒','120 秒'],draft.length)):row('挑战',choose('rush',['限时 60 秒','无尽 · 3 次失误'],draft.rush))+`<p>本班最佳　${C().best[draft.rush]} 分</p>`),
 b('close','返回')+b('start','开始游戏','gold','play'),'wide')
 $('.inside').scrollTop=y
}
function allowed(n){return db.teacher||!n||C().stars[n-1]>0||C().stars[n]>0}
function map(){
 screen('map',`<div class="island"></div>`+header('闯关地图',`<div class="tag">${ico('star')} ${tally()} / ${chapters.length*12}</div>`+b('teacher','老师模式 '+(db.teacher?'开':'关'),'mini '+(db.teacher?'gold':'')))+
 chapters.map((ch,i)=>{
 const [x,y]=pins[i];let total=C().stars.slice(i*4,i*4+4).reduce((a,b)=>a+b)
 return `<button class="pin ${allowed(i*4)?'':'locked'}" style="left:${x}%;top:${y}%" data-a="chapter:${i}"><b>${allowed(i*4)?i+1:ico('lock')}</b><span>${ch}<small>${total} / 12 星</small></span></button>`}).join(''))
}
function levelSheet(n){
 chapter=n
 modal('chapter',`第 ${n+1} 章　${chapters[n]}`,row('参与方式',players())+`<div class="levelGrid">${times(4,j=>{
 const ix=n*4+j,m=routes[n][j]
 return `<button class="level" data-a="level:${ix}" ${allowed(ix)?'':'disabled'}><b>${allowed(ix)?'0'+(j+1):ico('lock')}</b>${modesList[m][0]}${stars(C().stars[ix])}</button>`
 })}</div><p>完整挑战 5 题。正确率达到 60%、80%、100% 可获对应星数，至少 1 星解锁下一关。跳过或查看答案计为未答对。</p>`,
 b('knowledge:'+n,'本章知识卡','','book')+b('teacher','老师模式 '+(db.teacher?'开':'关'),db.teacher?'gold':''),'wide')
}
function level(n){
 if(!allowed(n))return showToast('先在上一关获得一颗星')
 if(n%4===0&&!C().stars[n]&&!db.teacher){lesson(Math.floor(n/4),0,n);return}
 startLevel(n)
}
function startLevel(n){
 const m=routes[Math.floor(n/4)][n%4]
 start(m,{...defaults,...chapterConfig(Math.floor(n/4),m),length:0},n)
}
const costumeNames=['初始装扮','绯红斗篷','星夜法师','远航船长','庆典王冠','太空探索','晴空飞行','甜品大师','太阳礼装']
const petNames=['海浪','蜜糖','樱花','青叶','弯月','火花']
function petOpen(i){return C().stars.slice(i*4,i*4+4).some(Boolean)}
function collect(){
 const c=C()
 screen('collect',header('图鉴与换装',b('map','闯关地图','mini','map'))+`<section class="shelf"><aside>${hero('model')}<h3>${costumeNames[c.wear+1]}</h3><div class="tag">${ico('star')} ${c.points} 积分</div><p>积分累计解锁，换装不扣分。</p></aside><div class="catalog">
 <div class="flex">${b('tab:0','主角衣橱',tab?'':'gold')}${b('tab:1',music?'音符精灵':'地鼠伙伴',tab?'gold':'')}</div>
 <div class="clothes">${times(tab?chapters.length+1:9,j=>{
 const i=j-1,can=tab?(!j||petOpen(i)):c.points>=j*30,active=i===(tab?c.pet:c.wear),pic=j?suit(tab?8+i:i):art(tab?(music?1:2):(music?0:2),tab?4:0)
 return `<button class="item ${active?'equipped':''}" data-a="equip:${i}" ${can?'':'disabled'}>${pic}<div>${tab?(j?petNames[i]:'初始伙伴'):costumeNames[j]}<small>${active?'使用中':can?'点击使用':tab?'第 '+j+' 章获星':j*30+' 分'}</small></div></button>`})}</div></div></section>`)
}
function settingsChange(k,v){
 if(k==='team'){db.team=v;save();if(sheet==='chapter')levelSheet(chapter);else if(sheet==='config')config(editMode,false);else if(sheet==='class')classroom();else modes();return}
 draft[k]=v;adjust(k);config(editMode,false)
}
function closeDialog(){
 if(sheet==='pause'||(G&&G.running&&G.paused)){resume();return}
 if(sheet==='result'){home();return}
 if(sheet==='draw'||sheet==='newclass'||sheet==='reset'){classroom();return}
 if(sheet==='preview'){closeSheet();stats();return}
 if(sheet==='confirm'){vault();return}
 if(['class','storage'].includes(sheet)){if(page==='home')return home();if(page==='stats')return stats();if(page==='modes')return modes()}
 if(sheet==='config'){draft=null}
 closeSheet()
}
function volume(){
 freeze()
 modal('volume','课堂音量',`<div class="volume">${ico('mute')}<input id="volume" type="range" min="0" max="100" value="${db.vol}"><b id="percent">${db.vol}%</b></div>`,b('mute',db.vol?'静音':'恢复声音')+b('close','完成','gold'))
}
function help(){
 freeze()
 modal('help','快捷键与玩法',`<div class="help"><p>${G?.running?instructions[G.m]:'从自由练习选择玩法。进入班级可粘贴名单、分配队员或随机点名。'}</p><p>${keysHelp}</p><p>按 ? 查看说明。Esc 暂停或继续，空格重听，S 跳过，H 查看答案。知识卡使用左右键或翻页键。</p><p>双人同屏各有一组按键。轮流模式每题换队，使用单人按键。每次结算积分计入班级。</p>${!music?'<p>按住 Shift 或「看词」供老师备读。没有本机英语语音时请老师领读。</p>':''}</div>`,b('close','知道了','gold'))
}
function dispatch(a){
 let [k,arg,arg2]=a.split(':'),v=Number(arg)
 switch(k){
 case 'home':home();break
 case 'close':closeDialog();break
 case 'pk':db.team=1;save();modes();break
 case 'modes':modes();break
 case 'mode':config(v);break
 case 'settings':config(db.lastMode);break
 case 'set':settingsChange(arg,+arg2);break
 case 'start':if(validateOptions()){if(music&&editMode===1&&draft.track)draft.length=1;db.lastMode=editMode;db.settings=copy(draft);save();start(editMode,copy(draft))}break
 case 'map':map();break
 case 'chapter':levelSheet(v);break
 case 'level':level(v);break
 case 'teacher':db.teacher=!db.teacher;save();if(sheet==='chapter'){map();levelSheet(chapter)}else map();break
 case 'collect':collect();break
 case 'tab':tab=v;collect();break
 case 'equip':C()[tab?'pet':'wear']=v;save();ding();collect();break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>showToast('请使用浏览器全屏'));else showToast('请使用浏览器全屏');break
 case 'help':help();break
 case 'volume':volume();break
 case 'mute':if(db.vol){db.last=db.vol;db.vol=0;stopSound()}else db.vol=db.last||75;volumeChanged();volume();break
 default:if(!classAction(k,v,arg)&&!gameAction(k,v,arg)&&!learnAction(k,v,arg))specific(k,v,arg)
 }
}
function volumeChanged(){
 save();if(master)master.gain.value=db.vol/100
 $$('[data-a="volume"]').forEach(el=>el.innerHTML=ico(db.vol?'sound':'mute'))
 if(!db.vol&&!music)stopVoice()
}
document.addEventListener('input',e=>{if(e.target.id==='volume'){db.vol=+e.target.value;$('#percent').textContent=db.vol+'%';volumeChanged();$('[data-a=mute]').textContent=db.vol?'静音':'恢复声音'}if(e.target.id==='custom'){draft.custom=e.target.value;$('#valid').textContent=parseWords(draft).length}})
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]')
 if(!t||t.disabled||t.closest('[inert]'))return
 if(!t.dataset.a.startsWith('mute'))au()
 dispatch(t.dataset.a)
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing)return
 if(e.key==='Escape'){if(sheet)closeDialog();else if(page==='play')pause();else if(page!=='home')home();return}
 if(e.target.closest('textarea,input,select'))return
 if(e.key==='?'||e.key==='？'){if(!sheet)help();return}
 if(sheet)return
 if(page==='lesson'){if(['PageDown','ArrowRight',' '].includes(e.key)){e.preventDefault();turnCard(1)}else if(['PageUp','ArrowLeft'].includes(e.key)){e.preventDefault();turnCard(-1)}return}
 if(page!=='play'||!G?.running)return
 e.preventDefault()
 const key=e.key.toLowerCase()
 if(key==='s')skip();else if(key==='h')showAnswer();else if(key===' ')replay();else inputKey(key)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G?.running&&!G.paused)pause()})
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()})
