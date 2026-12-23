let pts=new Map(),moved=0,pinch=0
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;aim=null;auto=false;active('orbit',false);pinch=0}
canvas.onpointermove=e=>{
 let o=pts.get(e.pointerId);if(!o)return
 let dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.hypot(dx,dy)
 if(pts.size===2){let [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom=clamp(zoom*d/pinch,.48,3.4);pinch=d;moved=99}
 else{yaw-=dx*.007;pitch=clamp(pitch+dy*.007,-1.56,1.569)}
 dirty=true
}
canvas.onpointerup=e=>{if(pts.size===1&&moved<6)tap(e);pts.delete(e.pointerId);dirty=true;save()}
canvas.onpointercancel=e=>pts.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();aim=null;zoom=clamp(zoom*Math.exp(-e.deltaY*.0011),.48,3.4);dirty=true}
function size(){document.body.classList.toggle('big',S.big);active('big',S.big);resize()}
function pure(){document.body.classList.toggle('pure');window.scrollTo(0,0);resize()}
on('big',()=>{S.big=!S.big;size()});on('pure',pure);on('return',pure);on('close',()=>$('modal').close())
on('info',()=>modal('<h2>操作与说明</h2>'+note('拖动旋转，滚轮或双指缩放，点复位回到默认视角。左右键或翻页笔切页，空格播放或暂停，Esc 退出纯画面。进度和设置只保存在本机。')+about()))
function quiz(i=0,answers=[]){
 let q=D.quiz[i]
 if(!q){let bad=answers.flatMap((a,i)=>a===D.quiz[i].answer?[]:[i+1]);modal('<h2>随堂自测 · '+(6-bad.length)+' / 6</h2>'+note(bad.length?'建议回顾第 '+bad.join('、')+' 题。':'六道题全部答对。')+row(btn('redo','再做一次','primary')+btn('back','返回课件')));on('redo',()=>quiz());on('back',()=>$('modal').close());return}
 modal('<strong>随堂自测　'+(i+1)+' / 6</strong><h3>'+q.q+'</h3>'+(isH?'':quizPic(i))+q.op.map((s,j)=>btn('qa'+j,'ABCD'[j]+'　'+s,'choice')).join('')+'<div id="why"></div>')
 each('qa',4,j=>{answers.push(j);for(let k=0;k<4;k++)$('qa'+k).disabled=true;$('qa'+j).classList.add('wrong');$('qa'+q.answer).className='choice correct';html('why',hd((j===q.answer?'答对了':'正确答案为 '+'ABCD'[q.answer]))+note(q.exp)+'<br>'+btn('qn',i===5?'看成绩':'下一题','primary'));on('qn',()=>quiz(i+1,answers));$('qn').scrollIntoView({block:'nearest'})})
}
on('quiz',()=>quiz());each('page',pages.length,go)
window.onkeydown=e=>{
 if($('modal').open)return
 if(e.key==='Escape'&&document.body.classList.contains('pure'))pure()
 if(e.target.matches('select,input,[role=slider]')&&e.key.startsWith('Arrow'))return
 let i=['ArrowLeft','PageUp','ArrowRight','PageDown'].indexOf(e.key)
 if(i>=0){e.preventDefault();go(page+(i>1?1:-1))}
 if(e.code==='Space'){e.preventDefault();play();dirty=true}
}
function frame(t){
 let dt=Math.min(.12,(t-last)/1000);last=t
 if(auto)yaw+=dt*.32
 if(aim){let k=1-Math.exp(-dt*9);yaw=mix(yaw,aim.y,k);pitch=mix(pitch,aim.x,k);zoom=mix(zoom,aim.z,k);dirty=true;if(Math.abs(yaw-aim.y)+Math.abs(pitch-aim.x)+Math.abs(zoom-aim.z)<.001)aim=null}
 if(update(dt)||dirty||auto){if(dt>.047&&!document.hidden&&++slow>30&&quality>.65){quality*=.8;slow=0;resize()}dirty=false;draw()}
 requestAnimationFrame(frame)
}
new ResizeObserver(resize).observe(view);size();go(page,true);requestAnimationFrame(frame)
