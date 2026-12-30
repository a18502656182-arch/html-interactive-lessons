// 操作记录是带父指针的快照。拖动取样只保存活动窗差异，不生成独立步骤。
const Timeline={
 db:LS.get('timeline',{rows:[],index:-1}),playing:false,gesture:null,
 state(){
 return clone({ps:APP.panes.map(p=>({id:p.les.id,S:p.S,L:p.L,t:p.t,view:p.view,speed:p.speed,loop:p.loop,playing:p.playing,title:p.title,cam:p.cam.to,base:p.base,sweep:p.sweep,auto:p.auto,lens:p.lens,xy:p.lens?p.xy:null})),cur:APP.cur||0,prog:APP.prog,spot:APP.spot,focus:APP.focus,dark:APP.dark,mask:!!APP.mask,sync:APP.sync,link:APP.link,locks:[...APP.locks],ink:INK.S,follow:INK.follow,collapsed:document.body.classList.contains('nodock')})
 },
 apply(s,paused=false){
 s=clone(s);APP.layout(s.ps.length);APP.cur=s.cur;APP.prog=s.prog;APP.spot=s.spot;APP.focus=s.focus;APP.link=s.link;APP.sync=s.sync;APP.locks=new Set(s.locks);APP.mask=s.mask;APP.setDark(s.dark);
 document.body.classList.toggle('masked',s.mask);$('#bf').classList.toggle('on',s.mask);document.body.classList.toggle('nodock',!!s.collapsed);
 INK.S=s.ink;INK.follow=s.follow;INK.undoL=[];
 s.ps.forEach((a,i)=>{let p=APP.panes[i];p.title=a.title;p.load(a.id,a);p.cam.to=clone(a.cam);p.cam.tick(2,1.6);p.loop=a.loop;p.base=a.base;p.sweep=a.sweep;p.auto=!!a.auto&&!paused;p.lens=!!a.lens;p.xy=a.xy;$('.lens',p.el).hidden=!p.lens;$('.rail',p.el).children[2].classList.toggle('on',p.lens);$('.rail',p.el).children[3].classList.toggle('on',p.auto);if(paused)p.playing=false;p.el.classList.toggle('act',s.ps.length>1&&i===s.cur)});
 APP.renderAll();INK.resize();if(APP.tab==='cmp')TABS.go('cmp')
 },
 desc(a,b,n){
 let x=a.ps[a.cur],y=b.ps[b.cur],l=by(y.id),name=l.name;
 if(a.ps.length!==b.ps.length)return ['','返回课堂','双窗对照','三态并排'][b.ps.length]+' · '+name;
 if(x.id!==y.id)return '切换到「'+name+'」';
 if(a.cur!==b.cur)return '选中'+('甲乙丙'[b.cur])+'窗';
 const diff=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
 if(y.id==='line'){
 if(diff(x.S.edges,y.S.edges))return y.S.edges.length>x.S.edges.length?'连接部件 · '+y.S.edges.length+' 条':'断开连接 · 余 '+y.S.edges.length+' 条';
 let m=x.S.items.length,o=y.S.items.length;if(o!==m)return o>m?'添加'+PH.parts[y.S.items.at(-1).k]:'拆除部件 · 余 '+o+' 件';
 if(y.S.sel!==x.S.sel)return '选中'+(PH.parts[y.S.items.find(i=>i.id===y.S.sel)?.k]||'工作台');
 }
 for(let d of l.params(y.S)){let v=d.get?d.get(x.S):x.S[d.k],w=d.get?d.get(y.S):y.S[d.k];if(v!==w){let f=u=>d.bool?(u?'开':'关'):d.sel?d.sel.find(s=>s[0]===u)?.[1]:u+(d.u||'');return d.n+'　'+f(v)+' → '+f(w)}}
 if(y.id==='ore'&&x.S.kind!==y.S.kind)return '换成'+PH.ores[y.S.kind][0];
 if(x.auto!==y.auto)return y.auto?'自动旋转':'停止旋转';if(x.lens!==y.lens)return y.lens?'打开放大镜':'关闭放大镜';if(x.view!==y.view)return name+' · '+y.view;
 if(diff(x.L,y.L)){let k=Object.keys(y.L).find(k=>x.L[k]!==y.L[k]);return (y.L[k]?'显示':'隐藏')+l.layers.find(d=>d[0]===k)?.[1]}
 if(diff(x.cam,y.cam))return name+' · 调整观察角度';
 if(x.playing!==y.playing)return (y.playing?'播放':'暂停')+' · '+F(y.t)+' s';
 if(x.speed!==y.speed)return '调整为 '+y.speed+' 倍速';
 if(x.loop!==y.loop)return (y.loop?'开启':'关闭')+'循环';
 if(a.mask!==b.mask)return b.mask?'遮住答案':'显示答案';
 if(a.dark!==b.dark)return b.dark?'进入暗室':'回到白天';
 if(diff(a.prog,b.prog))return '板书 · '+(l.board[b.prog[y.id].cur]?.h||'清板');
 if(diff(a.ink,b.ink)||diff(a.follow,b.follow))return '修改批注';
 if(Math.abs(x.t-y.t)>.001)return name+' · 定位到 '+F(y.t,2)+' s';
 if(diff(a,b))return name+' · '+(n||'修改条件')
 },
 save(){LS.set('timeline',this.db)},
 add(s,text,trail=[]){
 let d=this.db,i=d.index,branch=i!==d.rows.length-1;
 let part=branch?(d.rows.at(-1)?.part||1)+1:(d.rows[i]?.part||1);
 this.target=null;d.rows.push({s,text,trail,parent:i,part});d.index=d.rows.length-1;
 while(d.rows.length>160||JSON.stringify(d).length>1650000&&d.rows.length>2){d.rows.shift();d.index--;for(let o of d.rows)o.parent=Math.max(-1,o.parent-1)}
 this.save();if(APP.tab==='hist')this.ui()
 },
 begin(e){
 if(!window.__ready||e.target.closest?.('#history,#bh,#tabs,#mov,#modal,#task,.mx')||MOVIE.on)return;
 if(this.playing)this.stop();
 if(this.gesture)this.end();
 this.gesture={s:this.state(),trail:[],n:e.target.closest?.('button')?.textContent.trim().slice(0,14),last:0}
 },
 sample(){let g=this.gesture;if(!g||performance.now()-g.last<40)return;g.last=performance.now();let p=APP.pane;
 g.trail.push(clone({S:p.S,t:p.t,cam:p.cam.to}));if(g.trail.length>48)g.trail=g.trail.filter((_,i)=>i%2===0)},
 end(){
 const g=this.gesture;this.gesture=null;if(!g||this.playing||MOVIE.on)return;
 let s=this.state(),label=this.desc(g.s,s,g.n);
 if(!label)return;
 const d=this.db;if(!d.rows.length)this.add(g.s,'开始课堂');
 else if(this.startNew){d.index=-1;this.add(g.s,'重新打开课堂');this.startNew=false}
 this.add(s,label,g.trail.length>1&&s.ps[s.cur].id===g.s.ps[g.s.cur].id?g.trail:[])
 },
 go(i){let d=this.db;if(!d.rows[i])return;this.startNew=false;this.playing=false;this.gesture=null;this.target=i;d.index=i;this.apply(d.rows[i].s,true);this.save();this.ui()},
 undo(){this.go(this.db.rows[this.db.index]?.parent)},
 redo(){let d=this.db;this.go(d.rows.findLastIndex(r=>r.parent===d.index))},
 play(){let d=this.db;if(!d.rows.length)return;let i=this.target??(d.rows.length-1);if(this.target!=null){let child;while((child=d.rows.findLastIndex(r=>r.parent===i))>i)i=child}this.path=[];while(i>=0){this.path.unshift(i);i=d.rows[i].parent}
 this.at=0;this.elapsed=0;this.playing=true;this.gesture=null;this.startNew=false;this.showStep()},
 showStep(){let d=this.db;d.index=this.path[this.at];this.apply(d.rows[d.index].s,true);this.ui()},
 tick(dt){
 if(!this.playing)return;
 this.elapsed+=dt;let d=this.db,next=d.rows[this.path[this.at+1]],p=APP.pane;
 if(!next){this.stop();return}
 let f=PH.clamp(this.elapsed/(next.trail.length?1.28:.7),0,1);
 if(next.trail.length&&p.les.id===next.s.ps[next.s.cur].id){let q=next.trail[Math.min(next.trail.length-1,Math.floor(f*next.trail.length))];p.S=clone(q.S);p.t=q.t;p.cam.to=clone(q.cam);PARAM.sync()}
 else if(d.rows[d.index].s.ps[APP.cur||0].playing&&next.s.ps[next.s.cur].id===p.les.id)p.t=d.rows[d.index].s.ps[APP.cur||0].t*(1-f)+next.s.ps[next.s.cur].t*f;
 if(f>=1){this.at++;this.elapsed=0;this.showStep()}
 },
 stop(){this.playing=false;this.save();if(APP.tab==='hist')this.ui()},
 ui(){
 let b=$('#history'),d=this.db;b.innerHTML='';let r=E('div','presets'),button=(n,f)=>{let c=E('button','b',n);r.append(c);c.onclick=f;return c};
 button('撤销',()=>this.undo()).disabled=!(d.rows[d.index]?.parent>=0);button('重做',()=>this.redo()).disabled=!d.rows.some(o=>o.parent===d.index);
 button(this.playing?'停在这里':'连续重放',()=>this.playing?this.stop():this.play()).classList.add('pri');
 button('清空',()=>{if(confirm('清空本机的操作时间线？')){this.playing=false;this.db={rows:[],index:-1};this.startNew=false;this.target=null;this.save();this.ui()}});
 b.append(r,E('p','tip','只保存在本机浏览器。点任一步复原并暂停，继续操作会保留旧记录、另起一段。保留最近 160 步，较大的操作会提前滚动清理。'));
 if(!d.rows.length)b.append(E('p','empty','切换场景、拖动模型或调节条件后，这里就会出现记录。'));
 let list=E('div','historyList');b.append(list);
 d.rows.forEach((o,i)=>{let x=E('button','rec'+(i===d.index?' on':''));x.textContent=(i+1)+'　'+o.text;x.onclick=()=>this.go(i);if(o.part!==d.rows[i-1]?.part)list.append(E('h4','','第 '+o.part+' 段'+(o.parent>=0?' · 接第 '+(o.parent+1)+' 步':'')));list.append(x)});
 list.querySelector('.on')?.scrollIntoView({block:'nearest'})
 },
 init(){
 this.startNew=!!this.db.rows.length;
 addEventListener('pointerdown',e=>this.begin(e),true);
 addEventListener('pointermove',()=>this.sample());addEventListener('pointerup',()=>setTimeout(()=>this.end(),60));addEventListener('pointercancel',()=>this.end());
 addEventListener('click',()=>this.end());addEventListener('keydown',e=>{if(!e.repeat)this.begin(e)},true);addEventListener('keyup',()=>this.end());
 addEventListener('wheel',e=>{if(e.target.closest('.pane')){if(!this.gesture)this.begin(e);this.sample();clearTimeout(this.w);this.w=setTimeout(()=>this.end(),160)}},true);
 addEventListener('pagehide',()=>this.end());
 document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(APP.raf);APP.raf=0;if(!document.hidden){APP.last=performance.now();APP.raf=requestAnimationFrame(()=>APP.loop())}else this.end()})
 }
};
Timeline.init();
