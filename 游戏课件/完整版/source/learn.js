// Chapter cards and print layout share the exact screen pitch and word representations.
function lessons(){
 screen('lessons',header('知识卡',b('map','闯关地图','mini','map'))+`<div class="library">${chapters.map((n,i)=>`<button data-a="knowledge:${i}">${suit(8+i)}<span><small>第 ${i+1} 章</small>${n}</span>${ico('play')}</button>`).join('')}</div>`)
}
function notationCard(ch,j){
 const lessons=[
 [['认识线和间','从下往上数五条线，线与线之间有四个间。符头中心决定它在哪一线或哪一间。',['030','031','032','033','034']],['中央 C 在哪里','高音谱号下加一线是中央 C。向上走到下加一间是 D，第一线是 E。',['028','029','030']],['上行和下行','从中央 C 向上唱 do、re、mi、fa、sol，再沿原路返回。',['028','029','030','031','032']]],
 [['高音谱表的五条线','从下往上记 E、G、B、D、F。先认第二线的 G，再隔一个间找邻近的线。',['030','032','034','036','038']],['四个间排成 FACE','从下往上依次是 F、A、C、E，连起来恰好是 FACE。',['031','033','035','037']],['对照相邻的音','从第一间 F 往上一步是第二线 G，接着是第二间 A。',['031','032','033']]],
 [['谱表下面也能写音','下加一线 C 再往下依次为 B、A。加线只在符头附近画。',['028','027','026']],['向上加线','第五线 F 再往上是 G。上加一线是 A，上加二线是 C。',['038','039','040','041','042']],['加线之间也有间','从上加二线 C 向下看，B 在间里，A 在上加一线上。',['042','041','040']]],
 [['低音谱号的锚点','低音谱号两个点夹住第四线，这条线是 F。上下相邻的间分别是 G 和 E。',['122','123','124','125','126']],['低音五线与四间','五条线从下往上是 G、B、D、F、A。四个间是 A、C、E、G。',['118','120','122','124','126']],['低音谱表上的中央 C','第五线是 A，往上一步是 B，再往上到上加一线就是中央 C。',['126','127','128']]],
 [['先看谱号','同样是第二线，高音谱号读 G，低音谱号读 B。每次切换先找定位音。',['032','120']],['两种写法，一个中央 C','左边高音谱表下加一线，右边低音谱表上加一线。两者都弹 C4。',['028','128']],['对比八度','高音谱表第三间是 C5，低音谱表第二间是 C3，两个音相隔两个八度。',['035','121']]]
 ]
 let [t,d,ids]=lessons[ch][j]

 return {t,d,html:`<div class="lessonNotes">${ids.map((id,n)=>`<button data-a="listen:${id}" style="--n:${n}">${mini(id)}<b>${label(id)}</b></button>`).join('')}</div>`,ids}
}
function wordCard(ch,j){
 const i=ch===5?[0,2,4][j]:ch,v=vowels[i],w=rhyme[i][0],ipa=shortIPA[i]
 const actions=['嘴巴张开，舌尖靠下，舌前部放低。','嘴巴半开，舌前部略抬，嘴角自然。','嘴角放松，舌前部抬高一点，声音短促。','按常见美式读法张口，舌位靠后，嘴唇放松。','嘴唇放松，嘴巴稍张，舌头在口腔中央。']
 const t=ch===5?['听辨五个短元音','先找中间的音','换开头，保留韵尾'][j]:['认识短元音 '+v,'从三个字母到一个词','押韵的小伙伴'][j]
 if(ch===5&&j===0)return {t,d:'依次听五个例词，留意中间的元音。这里采用常见美式音标。',html:`<div class="lessonNotes">${rhyme.map(([w],n)=>`<button data-a="listen:${w}" style="--n:${n}">${itemPic(w)}<b>${glyph(w)}</b><small>/${shortIPA[n]}/</small></button>`).join('')}</div>`,ids:rhyme.map(a=>a[0])}
 if(j===2)return {t,d:'听每个词的末尾。它们的韵尾都是 -'+w.slice(1)+'，开头的辅音不同。',html:`<div class="lessonNotes">${rhyme[i].slice(0,4).map((x,n)=>`<button data-a="listen:${x}" style="--n:${n}">${itemPic(x)}<b>${glyph(x)}</b></button>`).join('')}</div>`,ids:rhyme[i].slice(0,4)}
 return {t,d:!j?'短元音 /'+ipa+'/　'+actions[i]:'指着每个字母读 /'+parts(w).join('/、/')+'/。逐步缩短停顿，最后一口气读出 '+w+'。',w,html:`<div class="example">${itemPic(w)}<div class="lessonSlide">${[...w].map((x,n)=>`<b class="brick" style="--n:${n}">${glyph(x)}</b>`).join('')}</div></div>`}
}
let currentLesson=null
function lesson(ch,j=0,origin=-1){
 stopSound();chapter=ch;lessonPage=j;fromLevel=origin
 const card=currentLesson=music?notationCard(ch,j):wordCard(ch,j)
 screen('lesson',header(chapters[ch]+'　'+(j+1)+' / 3',b('lessons','目录','mini','book')+orb('volume',db.vol?'sound':'mute','音量'))+
 `<div class="lecture"><h2>${card.t}</h2>${card.html}<p>${card.d}</p></div>
 <div class="pages">${b('prevCard','上一页','','back',j===0)}${b('demo',!music&&teacher()?'老师示范':'播放示范','','sound')}${b('nextCard',j<2?'下一页':origin>=0?'进入关卡':'章节练习','gold','play')}</div>`)
}
function turnCard(step){
 const j=lessonPage+step;if(j<0)return
 if(j<3)lesson(chapter,j,fromLevel)
 else if(fromLevel>=0)startLevel(fromLevel)
 else {map();levelSheet(chapter)}
}
function demo(){
 const card=currentLesson
 stopSound()
 if(card.w){slideWord(card.w,'.lessonSlide');return}
 const g=++demoToken
 card.ids.forEach((id,n)=>setTimeout(()=>{
 if(g!==demoToken||page!=='lesson'||currentLesson!==card)return
 const btn=$$('.lessonNotes button')[n];btn.animate([{transform:'translateY(-17rem)'},{transform:'none'}],540)
 if(music)listenItem(id);else speak(id)
 },n*(music?740:1250)))
}
let demoToken=0,paperData=null
const meanings=['猫','蝙蝠','帽子','地图','包','厢式车','罐头','鸭舌帽','老鼠','公羊','平底锅','男人','难过','标签','垫子','床','母鸡','笔','网','喷气机','蛛网','腿','十','红色','湿的','宠物','兽医','男人们','夹子','是的','猪','别针','嘴唇','拉链','六','鱼鳍','垃圾桶','孩子','假发','挖','修理','大的','坐下','击打','混合','狗','原木','狐狸','盒子','锅','热的','陀螺','拖把','单脚跳','杆','圆点','工作','爆开','小床','点头','太阳','公交车','杯子','小虫','马克杯','坚果','地毯','拥抱','口香糖','浴缸','幼崽','幼犬','跑','壶','泥巴']
function paper(){
 let weak=records().filter(a=>a.bad).map(a=>a.id)
 const pool=music?['028','030','031','032','034','035','037','040','118','120','121','123','124','126','128']:dictionary
 const all=[...new Set([...weak,...shuffle(pool)])]
 paperData=music?all.slice(0,12):[...all.filter(w=>dictionary.includes(w)).slice(0,8),...[...new Set([...weak,...dictionary])].filter(w=>w.length<=6).slice(0,4)]
 const make=ans=>{
 let content=''
 const seq=paperData
 if(music){
 const ids=seq.slice(8),mix=[ids[2],ids[0],ids[3],ids[1]]
 content=`<h3>一　看谱写音名（标出八度）</h3><div class="paperGrid">${seq.slice(0,4).map(x=>`<div>${mini(x)}<b>${ans?label(x):'________'}</b></div>`).join('')}</div>
 <h3>二　在对应谱表上画出音符，留意加线</h3><div class="paperGrid">${seq.slice(4,8).map(x=>`<div><b>${label(x)}</b>${mini(x,!ans)}</div>`).join('')}</div>
 <h3>三　将谱例连到右侧的音名</h3><div class="match">${ids.map((x,j)=>`<div><span>${j+1}</span>${mini(x)}<b>${ans?'连接 '+('ABCD'[mix.indexOf(x)]):'·'}</b><span>·　${'ABCD'[j]}　${label(mix[j])}</span></div>`).join('')}</div>`
 }else{
 content=['一　看图补元音','二　看图写单词','三　描红并抄写'].map((h,j)=>`<h3>${h}</h3><div class="paperGrid">${seq.slice(4*j,4*j+4).map(w=>`<div>${j<2?itemPic(w)+'<small>'+meanings[dictionary.indexOf(w)]+'</small>':''}<b class="${j===2&&!ans?'trace':''}">${ans||j===2?w:!j?w[0]+' _ '+w[2]:'______'}</b>${j===2?'<b>______</b>':''}</div>`).join('')}</div>`).join('')
 }
 return `<section class="a4"><header><h2>${title} · ${ans?'参考答案':'课堂练习'}</h2><strong>${E(C().name)}</strong></header><p>姓名　${viewStudent<0?'____________':E(C().names[viewStudent])}　　　　　日期　____________</p>${content}<footer>立体课堂　/　${ans?'教师用页　2':'学生用页　1'}</footer></section>`
 }
 $('#print').innerHTML=make(false)+make(true)
 modal('preview','A4 练习单与答案',`<p>共两页。第 1 页给学生，第 2 页是答案。已优先选择薄弱项。${music?'':'看图题只用内置词，较短的自定义词可用于描红。'}</p><div class="proof">${$('#print').innerHTML}</div>`,b('paper','换一份','','again')+b('print','打印或存为 PDF','gold','print'),'wide')
}
function learnAction(k,v){
 switch(k){
 case 'lessons':lessons();break
 case 'knowledge':lesson(v);break
 case 'nextCard':turnCard(1);break
 case 'prevCard':turnCard(-1);break
 case 'demo':demo();break
 case 'paper':paper();break
 case 'print':window.print();break
 default:return false
 }return true
}
