let exporting=false;
function exportClip(){
halt();if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){K.modal(title('当前浏览器不支持视频录制'),act('返回',K.close));return}
let format=['video/mp4;codecs=avc1.42001f','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
if(!format)return toast('浏览器没有提供兼容编码');
K.modal(title('导出实验短片'),p('自动演示当前实验的当前条件，保留模型、说明和实时时序曲线。生成一段' + f(get().T*slow[idx])+' 秒的无声 '+(format.includes('mp4')?'MP4':'WebM')+'，录制期间请保持页面在前台。'),two(btn('横版 16∶9',()=>film(false,format),'pri','wideMovie'),act('竖版 9∶16',()=>film(true,format),'tallMovie')),act('返回',K.close))}
function film(vertical,type){
let W=vertical?720:1280,H=vertical?1280:720,c=el('canvas',{width:W,height:H}),g=c.getContext('2d'),stream=c.captureStream(30),rec,bits=[],canceled=false,wait=0;
try{rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5500000})}catch{stream.getTracks().forEach(t=>t.stop());toast('编码器无法启动');return}
K.close();let prev={...S},old=tab;tab=1;S.u=0;S.manual=false;paint();exporting=true;let text=el('span',{text:'准备录制'}),box=el('div',{id:'movie'},c,text,act('取消录制',()=>{canceled=true;finish()},'cancelMovie'));document.body.append(box);
function finish(){if(!exporting)return;exporting=false;if(rec.state!=='inactive')rec.stop();stream.getTracks().forEach(t=>t.stop());box.remove();Object.assign(S,prev);tab=old;renderStep()}
rec.ondataavailable=e=>{if(e.data.size)bits.push(e.data)};rec.onstop=()=>{if(canceled)return;if(!bits.length)return toast('未捕获视频，请使用 Chrome 重试');saveFile(new Blob(bits,{type}),params().t+(vertical?'·竖版':'·横版')+(type.includes('mp4')?'.mp4':'.webm'),type);toast('已生成实验短片')};rec.onerror=()=>{canceled=true;finish();toast('编码失败，请检查浏览器支持')};
let start,gl=$('#gl'),d=params(),A=graphData.now;
function frame(t){if(!exporting)return;if(!start){start=t;rec.start(500)}
let u=S.u=clamp((t-start)/(slow[idx]*get().T*1000),0,1);paint();K.draw();let r=get();g.fillStyle=K.dark?'#0f141b':'#eef1f5';g.fillRect(0,0,W,H);
let sw=vertical?W:846,sh=vertical?540:472,x=vertical?0:18,y=vertical?127:120;
let s=Math.min(sw/gl.width,sh/gl.height);g.drawImage(gl,x+(sw-gl.width*s)/2,y+(sh-gl.height*s)/2,gl.width*s,gl.height*s);
function label(t,x,y,size,color=C.txt){g.fillStyle=color;g.font='600 '+size+'px Microsoft YaHei, sans-serif';g.fillText(t,x,y)}
label('大学物理     /     电磁感应',33,45,22,C.c1);label(d.t,32,104,44);label(statusText(r)+' · '+speedText(idx),32,vertical?730:651,vertical?33:36);label(f(r.t)+' s',W-133,53,22,C.mid);
let gx=vertical?44:900,gy=vertical?817:173,gw=vertical?630:330;for(let j=0;j<2;j++){let yy=gy+j*221,color=j?C.c1:C.c2,k=j?'b':'a',Y=a=>yy+99-68*a[k]/graphData.lim[j];label(d.lab[j*2]+'   '+number(r[k])+' '+d.lab[j*2+1],gx,yy,25,color);
stroke(g,[[gx,yy+99],[gx+gw,yy+99]],C.line,2);stroke(g,A.map(b=>[gx+gw*b.u,Y(b)]),color,3);stroke(g,[[gx+gw*u,yy+26],[gx+gw*u,yy+176]],C.mid,1);disk(g,gx+gw*u,Y(r),7,color);label('0',gx,yy+193,16,C.mid);label(f(r.T)+' s',gx+gw-59,yy+193,16,C.mid)}
text.textContent='正在导出　'+f(u*100,0)+'%';if(u<1)requestAnimationFrame(frame);else setTimeout(finish,180)}
setTimeout(()=>requestAnimationFrame(frame),650)}
addEventListener('keydown',e=>{if(exporting){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')find('cancelMovie')?.click()}},true)

