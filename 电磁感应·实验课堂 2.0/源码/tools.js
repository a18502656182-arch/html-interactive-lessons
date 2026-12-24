function cats(i,o){let L=o.layers[0],a=L.children.slice();
return [
()=>({field:[L],vectors:[o.layers[1]]}),
()=>({field:a.filter(x=>!x.children.some(p=>p.isFat)),current:a.filter(x=>x.children.some(p=>p.isFat))}),
()=>({field:[a[0]],vectors:[a[1]]}),
()=>({field:a.slice(0,-3),area:[a.at(-3)],vectors:[a.at(-2)],current:[a.at(-1)]}),
()=>({field:a.slice(0,-1),vectors:[a.at(-1)]}),
()=>({current:a})][i]()}
function syncExtra(r){
let o=sceneObj;
if(!o.cats){o.cats=cats(idx,o);for(let [k,ls] of Object.entries(o.cats))for(let m of ls)if(m){let par=m.parent,w=group(par);w.add(m);m.userData.mask=w}}
for(let [k,ls] of Object.entries(o.cats))for(let m of ls)if(m&&m.userData.mask)m.userData.mask.visible=toggles[k]&&layer;
if(idx===3)sceneObj.labels[2].on=()=>toggles.field&&layer;
o.dot.visible=toggles.trace;
let b=$('#dialRead');if(b&&b.isConnected&&$('#ov').classList.contains('show'))updateDial();
let val=$('#indicator');if(val)val.textContent=params().lab[2]+'　'+number(r.b)+' '+params().lab[3]+(Math.abs(r.b)>o.meter.range?' · 超量程':'')
}
function layerMenu(){
halt();let options=[['meter','指针仪表'],['field','磁场'],['vectors',['磁极指向','方向','副边电压','安培力','线圈法线','方向'][idx]],['current',idx===5?'涡流':'电流'],['area','回路面积'],['trace','操作热点'],['notes','保留的笔迹']];
let list=el('div',{class:'layerGrid'});
function refresh(){list.replaceChildren();let toggle=(n,on,fn,k)=>list.append(btn((on?'✓　':'○　')+n,()=>{fn();paint();refresh()},on?'active':'','layer-'+k));
toggle('部件标注',K.labelsOn,()=>K.labelsOn=!K.labelsOn,'tags');
for(let [k,t] of options){if(!['meter','trace','notes'].includes(k)&&!sceneObj.cats[k])continue;toggle(t,toggles[k],()=>{toggles[k]=!toggles[k];if(toggles[k])layer=true},k)}}
refresh();K.modal(title('图层 · '+params().t),list,two(act('仅看器材',()=>{Object.keys(toggles).forEach(k=>toggles[k]=false);K.labelsOn=false;paint();refresh()}),act('全部显示',()=>{Object.keys(toggles).forEach(k=>toggles[k]=true);layer=true;K.labelsOn=true;paint();refresh()})),btn('回到实验',()=>{K.close();build();paint()},'pri','layerClose'))}
let updateDial=()=>{};
function meterView(){
halt();let t=sceneObj.meter,scale=t.range,can=el('canvas',{width:960,height:576,style:{width:'100%',border:'10px solid #333c41',borderRadius:'14px'}}),g=can.getContext('2d'),n=el('div',{id:'dialRead',class:'meterRead'}),source=t.dial.material.map.image;
updateDial=()=>{let b=get().b;g.drawImage(source,0,0);g.save();g.translate(480,504);g.rotate(clamp(b/scale,-1,1));stroke(g,[[0,48],[0,-405]],'#be321e',8);disk(g,0,0,37,'#252629');disk(g,0,0,18,'#af8b49');g.restore();n.textContent=number(b)+' '+t.unit+(abs(b)>scale?'　超量程':'')};
K.modal(title(params().lab[2]+' · 指针读数'),can,n,p('量程 ±'+scale+' '+t.unit+'，每小格 '+scale/20+' '+t.unit+'。正值向右，负值向左。只读第二个物理量，理想化表头不影响被测回路。'),slider({id:'dialT',label:'实验进度',min:0,max:1,step:.0001,value:S.u,fmt:v=>f(v*100,1)+'%',on:x=>seek(x)}),act('返回课堂',K.close,'closeMeter'));updateDial()}
let noteLayer=el('canvas',{id:'notesLayer'}),drawn=def.map(()=>[]),markMode='follow',lastKey='',markColor=C.c1;
function projectNotes(force=false){let a=drawn[idx],tag=[idx,K.frames,innerWidth,innerHeight,toggles.notes,tab].join('/');if(!force&&lastKey===tag)return;lastKey=tag;
if(!a.length||!toggles.notes||workTick||wide){noteLayer.hidden=true;return}
noteLayer.hidden=false;let w=innerWidth,h=innerHeight;if(noteLayer.width!==w*2||noteLayer.height!==h*2){noteLayer.width=w*2;noteLayer.height=h*2;noteLayer.style.width=w+'px';noteLayer.style.height=h+'px'}
let c=noteLayer.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
for(let s of a){let pts;if(s.board){let b=$('.chalk');if(!b)continue;let r=b.getBoundingClientRect();pts=s.pts.map(([x,y])=>[x*r.width+r.left,y*r.height+r.top])}
else if(s.obj){pts=s.pts.map(q=>{let b=K.project(s.obj.localToWorld(q.clone()));return[b.x,b.y]})}
else pts=s.pts.map(([x,y])=>[x*w,y*h]);if(!pts.length)continue;
c.globalCompositeOperation=s.color?'source-over':'destination-out';if(pts.length===1)pts.push([pts[0][0]+.1,pts[0][1]]);stroke(c,pts,s.color||'#000',s.color?3:23)}
}
function pen(){
if(inkMode){$('#ink').remove();$('.inktools').remove();inkMode=false;projectNotes(true);return}
halt();clearHover();inkMode=true;toggles.notes=true;let cvs=el('div',{id:'ink',style:{zIndex:14}}),current;
let mode=act(markMode==='follow'?'跟随物体':'固定屏幕',()=>{markMode=markMode==='follow'?'screen':'follow';mode.textContent=markMode==='follow'?'跟随物体':'固定屏幕'},'inkmode');
function push(e){if(!current)return;let x=e.clientX,y=e.clientY,b=current.board;
if(current.obj){let a=K.onPlane(e,current.n,current.p);if(a)current.pts.push(current.obj.worldToLocal(a.clone()))}
else current.pts.push(b?[(x-b.left)/b.width,(y-b.top)/b.height]:[x/innerWidth,y/innerHeight]);projectNotes(true)}
cvs.onpointerdown=e=>{cvs.setPointerCapture(e.pointerId);let b=$('.chalk')?.getBoundingClientRect(),x=e.clientX,y=e.clientY;
current={pts:[],color:markColor};if(b&&x>b.left&&x<b.right&&y>b.top&&y<b.bottom)current.board=b;
else if(markMode==='follow'&&x<$('#stage').clientWidth){let meshes=[];stageG.traverseVisible(m=>{if(m.isMesh&&!m.isFat&&m.geometry?.attributes.position&&!m.material?.isShaderMaterial)meshes.push(m)});let hit=K.pick(e,meshes)[0];if(hit){current.obj=hit.object;current.p=hit.point;current.n=K.camera.getWorldDirection(v())}}
drawn[idx].push(current);push(e)};
cvs.onpointermove=push;cvs.onpointerup=cvs.onpointercancel=()=>{current=null};
document.body.append(cvs,el('div',{class:'inktools'},mode,...[['橙笔',C.c1],['蓝笔',C.c2],['粉笔','#fff6d4'],['橡皮',null]].map(([t,c])=>act(t,()=>{markColor=c})),act('撤销',()=>{drawn[idx].pop();projectNotes(true)}),act('清空',()=>{drawn[idx]=[];projectNotes(true)}),btn('完成',pen,'pri','exitink')))}
function enrich(){document.body.append(noteLayer);$('#panel').addEventListener('scroll',()=>projectNotes(true));let a=act('',meterView,'dial');a.id='indicator';document.body.append(a);paint();if(!embedded)loadLearner()}

