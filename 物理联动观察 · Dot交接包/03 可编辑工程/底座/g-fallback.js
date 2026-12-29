let stage=document.getElementById('stage')
stage.innerHTML='<header><div class="brand"><b>@grade</b>　离线静帧 · WebGL 2 不可用</div><div id="tools"><button id="focusBtn">教师工具</button></div></header><div id="scene" style="position:absolute;inset:9% 3% 22%;display:flex;align-items:center;flex-wrap:wrap;overflow:auto"><img style="width:min(760px,100%);max-height:100%;object-fit:contain;flex:2 1 430px"><div style="padding:1.3em;flex:1 1 240px"><h2></h2><div id="options"></div><p>当前仅显示指定条件的代表帧。三维操作和播放需要 WebGL 2。</p><button id="why">显示解释</button><p id="detail" hidden></p></div></div><footer><nav style="height:100%;flex-wrap:wrap"></nav></footer>'
const pics=JSON.parse(document.querySelector('#stills').textContent),id=n=>document.getElementById(n)
function draw(i,v=0){id('detail').hidden=true;id('why').textContent='显示解释';let d=book[i];document.querySelector('img').src='data:image/jpeg;base64,'+pics[i+'-'+v];document.querySelector('h2').textContent=d.q
id('detail').textContent=d.why;id('options').replaceChildren();d.opts.forEach((q,k)=>{let b=document.createElement('button');b.onclick=()=>draw(i,k);b.textContent=q;b.classList.toggle('on',k===v);id('options').append(b)})
document.querySelectorAll('nav button').forEach((b,k)=>b.classList.toggle('on',k===i))}
book.forEach((d,i)=>{let b=document.createElement('button');b.textContent=d.name;b.onclick=()=>draw(i);document.querySelector('nav').append(b)})
id('why').onclick=()=>{id('detail').hidden=!id('detail').hidden;id('why').textContent=id('detail').hidden?'显示解释':'收起解释'}
addEventListener('hashchange',()=>draw(requestedScene()))
draw(requestedScene());createTeaching({modelRegion:()=>document.querySelector('img')})
