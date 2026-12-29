
let atlasSmall=false, atlasOff=false,cardSamples=new Map(),illustrating=false
const atlasWide=()=>innerWidth>=1110&&innerHeight>=660&&innerWidth/innerHeight>=10/11
const atlasDock=()=>atlasWide()&&!id('atlas').hidden
function arrangeAtlas(){
 show('atlas',!only&&!pure&&(atlasWide()?!atlasOff:atlasSmall)&&!id('scope').classList.contains('pop'))
}
function drawAtlas(){
 if(id('atlas').hidden)return
 let c=id('illustration'),[title,summary,stats]=diagram(c)
 c.setAttribute('aria-valuenow',round(100*p))
 txt('motto',summary)
 let h=$('#plhead b');if(h.textContent!==title)h.textContent=title
 $('#dragline i').style.width=p*100+'%'
 let content=stats.map(([key,val,f,n],i)=>'<div class="'+(i===1?'amber':'')+'"><span>'+key+'</span><b>'+val+'</b></div>'+(f==null?'':'<s><i style="width:'+100*clamp(f)+'%"></i>'+(n!=null?'<em style="left:'+100*clamp(n)+'%"></em>':'')+'</s>')).join('')
 if(id('facts').innerHTML!==content)id('facts').innerHTML=content
 let memo=cardSamples.get(k)
 show('retained',!!memo)
 if(memo){
 let im=$('#photo img');if(im.src!==memo.pic)im.src=memo.pic
 $('#photo span').textContent='A  ·  '+round(memo.at*100)+'%\n'+memo.opt
 }
 txt('pinA',memo?'重新留样':'留作对照');txt('inspectAB',memo?'对比 A / B':'放大图解')
}
function captureCard(){
 halt()
 hideTip()
 const wasSplit=split
 split=false
 render()
 split=wasSplit
 dirty=wasSplit
 let t=document.createElement('canvas');t.width=880;t.height=510
 let g=t.getContext('2d'),b=R.domElement,r=rect,s=b.width/innerWidth,scale=min(t.width/r.w,t.height/r.h)
 g.fillStyle='#112e40';g.fillRect(0,0,t.width,t.height)
 g.drawImage(b,r.x*s,r.y*s,r.w*s,r.h*s,(880-r.w*scale)/2,(510-r.h*scale)/2,r.w*scale,r.h*scale)
 return {
   pic:t.toDataURL('image/jpeg',.9),
   art:id('illustration').toDataURL('image/png'),
   at:p,opt:opt(),value:v,settings:choice,
   slides:[...$$('#extra label.reg')].map(l=>l.textContent.trim()),
   stat:extra.rows(p),detail:id('caption').textContent
 }
}
function compareCards(showArt=false){
 let m=cardSamples.get(k)
 if(!m){
 halt();render()
 let a=modal($('#plhead b').textContent,'<canvas id="bigArt" width="600" height="456"></canvas><p><b>'+id('motto').textContent+'</b></p><p>'+current().why+'</p>')
 id('bigArt').getContext('2d').drawImage(id('illustration'),0,0)
 btn(a,'返回实验',close);return
 }
 let n=captureCard(),a=modal(current().name+'　对照观察','<div class="pairMode"></div><div class="ab"></div>'),wrap=$('.ab')
 const bar=$('.pairMode'), samples=[m,n]
 const modeButton=btn(bar,'',()=>display(!showArt))
 modeButton.id='swapEvidence'
 if(abs(n.at-m.at)>.00001){
   btn(bar,'把 B 调到 A 的进度',()=>{
     close()
     seek(m.at)
     compareCards(showArt)
   }).id='alignProgress'
 }else el('span','两组进度相同',bar)
 samples.forEach((item,i)=>{
 let col=el('section','',wrap)
 el('b',(i?'B　当前':'A　留样')+'　'+item.opt+'　进度 '+num(item.at*100,1)+'%',col)
 el('img','',col)
 if(item.slides.length)el('small',item.slides.join('　'),col)
 for(let [j,[key,val]] of item.stat.entries()){
 let row=el('div','',col);el('span',key,row);el('b',val,row)
 if(m.stat[j]?.[1]!==n.stat[j]?.[1])row.className='change'
 }
 el('p',item.detail,col)
 })
 function display(art){
   showArt=art
   wrap.classList.toggle('showDiagrams',art)
   modeButton.textContent=art?'看两组实景':'看两组图解'
   wrap.querySelectorAll('img').forEach((img,i)=>{
     img.src=art?samples[i].art:samples[i].pic
     img.alt=samples[i].opt+(art?'的同步图解':'的实验实景')
   })
 }
 display(showArt)
 let foot=el('small','浅橙色表示两组读数有差异。',a);foot.style.display='block'
 btn(a,'还原 A 条件',()=>{close();enter(k,m.value,m.at);extra.restore?.(m.settings);dirty=true}).id='restoreA'
 btn(a,'清除留样',()=>{cardSamples.delete(k);close();dirty=true}).id='clearA'
 btn(a,'继续观察 B',close)
}
function prepareAtlas(){
 let a=id('illustration')
 on('atlasBtn',()=>{if(atlasWide())atlasOff=false;else atlasSmall=true;dirty=true})
 on('plclose',()=>{if(atlasWide())atlasOff=true;atlasSmall=false;dirty=true})
 on('pinA',()=>{cardSamples.set(k,captureCard());dirty=true;toast('已保留 A 组，改变条件后点「对比 A / B」')})
 on('inspectAB',()=>compareCards());on('photo',()=>compareCards())
 function follow(e){let r=viewBox(a);seek((e.clientX-r.x)/r.width)}
 a.onpointerdown=e=>{a.setPointerCapture(e.pointerId);illustrating=true;follow(e)}
 a.onpointermove=e=>{if(illustrating)follow(e)}
 a.onlostpointercapture=()=>illustrating=false
 a.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(p+(e.key==='ArrowRight'?.025:-.025))}else if(e.code==='Space'){e.preventDefault();toggle()}}
}


function attachMeters(){
 function tagValue(name,y,dx,dy,fn,index=0){
 let h=hits.filter(o=>o.userData.hot?.name===name)[index];if(!h)return
 let bt=pin(h,name,0,y,0,dx,dy,()=>h.userData.hot.fn())
 bt.className='meter';bt.title=h.userData.hot.hint
 pins[pins.length-1].value=()=>fn(...extra.diagram(p))
 }
 let mark=tagValue
 switch(10*Number(course.slice(1))+k){
 /*LESSON_METER*/
 }
}
