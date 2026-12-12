// Classroom ownership: student indices are stable, names append only.
let pending=null,viewStudent=-1,rolling=0
function classroom(){
 const c=C()
 modal('class','班级与点名',`<div class="between"><select aria-label="当前班级" id="classSelect">${opt(db.classes.map(a=>a.name),db.current)}</select>${b('newclass','添加班级','mini','duo')}${b('append','添加学生','mini')}</div>
 ${row('参与方式',players())}
 <div class="between"><select aria-label="当前学生" id="who">${opt(['全班共同作答',...c.names],c.student+1)}</select>${b('repeat',db.repeat?'允许重复':'不重复','mini')}${b('redraw','重置抽签','mini')}${b('draw','随机点名','mini gold','star')}</div>
 <p>名单共 ${c.names.length} 人，已点 ${c.drawn.length} 人。单人记录归当前学生，多队记录归各队代表。</p>
 <div class="teamList">${times(4,i=>`<div style="--t:${teamColors[i]}">${suit(8+i)}<div><b>${teamNames[i]}　${c.totals[i]} 分</b><select aria-label="${teamNames[i]}代表" data-seat="${i}">${opt(['整队作答',...c.names],c.seats[i]+1)}</select></div></div>`)}</div>`,
 b('reset','清零队分','mini')+b('storage','存档','mini')+b('modes','进入练习','gold','play'),'wide')
}
function editClass(append){
 modal('newclass',append?'为本班添加学生':'建立新班级',`${append?'':'<input id="className" placeholder="班级名称" maxlength="16">'}<textarea id="roster" placeholder="粘贴姓名，按行、空格或逗号分隔。同名请加编号。" maxlength="4200"></textarea><p>名单存在本机浏览器。可使用代号，导出文件也包含名单，请妥善保管。</p>`,b('class','返回')+b(append?'saveadd':'saveclass','保存','gold'))
}
function saveClass(append){
 const n=append?C().name:$('#className').value.trim(),names=$('#roster').value.trim().split(/[\s,，;；、]+/).filter(Boolean)
 if(!n||(!append&&db.classes.some(a=>a.name===n)))return showToast('请填写不重复的班级名')
 const list=append?[...C().names,...names]:names
 if(new Set(list).size!==list.length||list.some(x=>x.length>20)||list.length>300)return showToast('请检查同名或过长姓名，单班最多 300 人')
 if(append)C().names=list
 else {db.classes.push(newClass(n,list));db.current=db.classes.length-1}
 save();classroom()
}
function draw(){
 const c=C(),bag=c.names.map((_,i)=>i).filter(i=>db.repeat||!c.drawn.includes(i))
 if(!bag.length)return showToast(c.names.length?'全班已点过，请先重置抽签':'请先添加学生')
 const i=random(bag)
 if(!c.drawn.includes(i))c.drawn.push(i)
 c.student=i;save()
 modal('draw','这次请谁来？',`<div class="roll">${art(3,1)}<h3 id="picked"></h3></div>`,b('class','返回班级')+b('draw','再抽一次')+b('solo','开始单人','gold'))
 clearInterval(rolling);let j=0
 const roll=()=>{if(sheet!=='draw'){clearInterval(rolling);return}if(++j>=12){clearInterval(rolling);$('#picked').textContent=c.names[i];ding();return}$('#picked').textContent=c.names[random(bag)];tone(420+j*19,0,.046,.06)}
 rolling=setInterval(roll,75);roll()
}
function logMark(id,player,ok){
 const c=C(),s=G.count===1?c.student:c.seats[player]
 let r=c.history.find(x=>x.s===s&&x.id===id)
 if(!r){r={id,s,ok:0,bad:0};c.history.push(r)}
 r[ok?'ok':'bad']++
}
function records(){
 const a=new Map()
 for(const r of C().history)if(viewStudent<0||viewStudent===r.s){
 const x=a.get(r.id)||{id:r.id,bad:0,ok:0};x.bad+=r.bad;x.ok+=r.ok;a.set(x.id,x)
 }
 return [...a.values()].sort((p,q)=>q.bad/(q.bad+q.ok)-p.bad/(p.bad+p.ok)||q.bad-p.bad)
}
function stats(reset=true){
 if(reset)viewStudent=-1
 const c=C(),rows=records(),bad=rows.filter(x=>x.bad),sum=rows.reduce((s,a)=>s+a.ok+a.bad,0),miss=rows.reduce((s,a)=>s+a.bad,0)
 screen('stats',header('学情与打印',b('class',E(c.name),'name','duo'))+
 `<div class="reportBody"><div class="between"><select id="reportWho" aria-label="统计对象">${opt(['全班汇总',...c.names],viewStudent+1)}</select><span>作答 ${sum} 次　正确率 ${sum?pct(sum-miss,sum)+'%':'—'}</span>${b('review','薄弱复练','mini','again',!miss)}${b('paper','A4 练习单','mini gold','print')}</div>
 <div class="chart"><div class="between"><h3>${music?'音高':'单词'} · 按错误率排序</h3><small>点击条目试听　　错误次数 / 总次数</small></div>
 ${rows.map(r=>`<button class="barRow" data-a="listen:${r.id}"><b>${itemLabel(r.id)}</b><span class="track"><i style="width:${pct(r.bad,r.ok+r.bad)}%"></i></span><span>${pct(r.bad,r.ok+r.bad)}%</span><span>${r.bad} / ${r.ok+r.bad}</span></button>`).join('')||'<p class="empty">这里还没有答题记录。可先生成基础练习单。</p>'}</div></div>`)
}
function vault(){
 modal('storage','我的存档',`<p>当前有 ${db.classes.length} 个班级。本机存档包括名单、积分、学情、地图、装扮与设置。换电脑前请导出。</p><div class="vault">${b('export','导出 JSON','gold')}${b('import','导入 JSON')}</div><p>同一游戏可恢复完整存档。另一款游戏的文件只导入班级和名单，并保留本地记录。导出文件含学生信息，请勿公开分享。</p>`,b('close','完成'))
}
function validate(o,namesOnly=false){
 const ok=v=>{if(!v)throw Error('invalid')},str=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n,integer=(v,max=1e9,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max
 ok(o?.version===3&&['云端音乐厅','地鼠拼装队'].includes(o.game)&&Array.isArray(o.classes)&&o.classes.length>0)
 const out=fresh()
 out.classes=o.classes.map(c=>{
 ok(str(c.name,16)&&Array.isArray(c.names)&&c.names.every(n=>str(n,20))&&c.names.length<=300&&new Set(c.names).size===c.names.length)
 const a=newClass(c.name,c.names)
 if(namesOnly)return a
 let seat=v=>integer(v,c.names.length-1,-1)
 ok(seat(c.student)&&integer(c.points)&&integer(c.wear,7,-1)&&integer(c.pet,chapters.length-1,-1))
 for(const [key,size,t] of [['seats',4,seat],['totals',4,v=>integer(v)],['stars',a.stars.length,v=>integer(v,3)],['best',2,v=>integer(v)],['drawn',c.drawn?.length,v=>seat(v)&&v>=0]]){
 ok(Array.isArray(c[key])&&c[key].length===size&&c[key].every(t));a[key]=c[key]
 }
 ok(Array.isArray(c.history));a.history=c.history.map(({id,s,ok:hit,bad})=>{ok(validId(id)&&seat(s)&&integer(hit)&&integer(bad)&&hit+bad>0);return {id,s,ok:hit,bad}})
 return {...a,student:c.student,points:c.points,wear:c.wear,pet:c.pet}
 })
 if(namesOnly)return out
 ok(integer(o.current,out.classes.length-1)&&integer(o.vol,100)&&integer(o.last,100)&&integer(o.team,4))
 for(const k of Object.keys(defaults)){
 const v=o.settings[k]
 if(k==='custom')ok(typeof v==='string'&&v.length<=4200)
 else if(k==='picks')ok(v===null||(Array.isArray(v)&&v.length>0&&v.length<=32&&v.every(validId)))
 else ok(integer(v,maxima[k]))
 out.settings[k]=v
 }
 return {...out,current:o.current,lastMode:integer(o.lastMode,5)?o.lastMode:0,vol:o.vol,last:o.last,team:o.team,teacher:o.teacher===true,repeat:o.repeat===true}
}
$('#load').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>12000000)throw Error()
 const raw=JSON.parse(await f.text()),listOnly=raw.game!==title
 pending={value:validate(raw,listOnly),listOnly}
 modal('confirm','确认导入',`<p>已读取 ${pending.value.classes.length} 个班级。${listOnly?'这是另一款游戏的存档，只追加名单，已存在的同名班级会跳过。':'导入将替换当前游戏的全部存档，请先备份。'}</p>`,b('storage','取消')+b('accept','确认导入','gold'))
 }catch{pending=null;showToast('无法识别该存档，本机数据没有改变')}finally{e.target.value=''}
}
document.addEventListener('change',e=>{
 let t=e.target,i=+t.value
 if(t.id==='classSelect'){db.current=i;save();classroom()}
 if(t.id==='who'){C().student=i-1;save()}
 if(t.dataset.seat!==undefined){C().seats[+t.dataset.seat]=i-1;save()}
 if(t.id==='reportWho'){viewStudent=i-1;stats(false)}
})
function classAction(k,v,arg){
 switch(k){
 case 'class':classroom();break
 case 'newclass':case 'append':editClass(k==='append');break
 case 'saveadd':case 'saveclass':saveClass(k==='saveadd');break
 case 'repeat':db.repeat=!db.repeat;save();classroom();break
 case 'redraw':C().drawn=[];save();classroom();break
 case 'draw':draw();break
 case 'solo':db.team=0;save();modes();break
 case 'reset':modal('reset','清零四队积分','<p>仅清零本班的队伍积分。历史错题、换装和星数不变。</p>',b('class','取消')+b('yesreset','确认清零','gold'));break
 case 'yesreset':C().totals.fill(0);save();classroom();break
 case 'stats':stats();break
 case 'review':C().student=viewStudent;db.team=0;save();start(music?0:retryMode(0,records().filter(x=>x.bad).map(x=>x.id)),{...defaults,...reviewConfig(records().filter(x=>x.bad).map(x=>x.id))},-1,records().filter(x=>x.bad).map(x=>x.id));break
 case 'storage':vault();break
 case 'export':{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));link.download=title+'-课堂存档.json';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break}
 case 'import':$('#load').click();break
 case 'accept':if(pending){if(pending.listOnly){for(let c of pending.value.classes)if(!db.classes.some(x=>x.name===c.name))db.classes.push(c)}else db=pending.value;pending=null;save();home();showToast('导入完成')}break
 case 'listen':listenItem(arg);break
 default:return false
 }return true
}
