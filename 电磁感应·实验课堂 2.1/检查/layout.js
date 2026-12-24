const viewport=+process.argv[3]||1366,W=viewport,H=W===390?844:W===1366?768:1080,day=process.argv.includes('day'),id=W+(day?'light':'dark'),out=[];
await size(W,H);await delay(480);
const check=async(i,step,save=false)=>{
let state=await p.evaluate(()=>{let panel=document.getElementById('panel'),rect=n=>n.getBoundingClientRect(),vis=n=>{let r=rect(n);return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(n).visibility!=='hidden'},arr=[...document.querySelectorAll('button,input,select,textarea,canvas.ch')].filter(vis),errors=[],keys=[];
for(let a of arr){let {x,y,width,height}=rect(a);if(panel.contains(a)&&y>=rect(panel).bottom)continue;let key=a.dataset.k||a.tagName;keys.push(key);let t=document.elementFromPoint(x+width/2,y+height/2);if(!a.disabled&&(!panel.contains(a)||y+height/2<=rect(panel).bottom)&&!a.contains(t))errors.push('blocked '+key);if(x<0||x+width>innerWidth+1)errors.push('out '+key)}
for(let a of document.querySelectorAll('#tools *,#panel *,#nav *,#top *')){if(!vis(a))continue;if(a.scrollWidth>a.clientWidth+3&&!a.closest('.fraction')&&!a.matches('.chalk')&&a.clientWidth>0&&a.tagName!=='INPUT'&&a.tagName!=='SELECT')errors.push('wide '+a.className+':'+(a.scrollWidth-a.clientWidth))}
let board=document.querySelector('.chalk');if(board&&innerWidth<600&&[...board.querySelectorAll('.chalkLine')].filter(vis).length!==1)errors.push('multi step');if(vis(document.querySelector('#tools'))&&innerWidth<600&&rect(document.querySelector('#tools')).bottom>rect(panel).top+1)errors.push('tool overlap');
return {keys,n:keys.length,scroll:panel.scrollHeight-panel.clientHeight,errors}});out.push({i,step,...state});
if(save)await shot(id+'-'+i+'-'+step,670);
if(state.scroll>0&&W<600){let ok=await p.evaluate(()=>{let a=document.querySelector('#panel');a.scrollTop=a.scrollHeight;let b=a.lastElementChild.getBoundingClientRect();return b.bottom<=a.getBoundingClientRect().bottom+1});if(!ok)state.errors.push('end clipped')}}
for(let i=0;i<6;i++){
await click('catalog');await click('go'+i);await check(i,'guess',true);
await click('guess1');await click('predict');await check(i,'do',true);await click('skip');await check(i,'see',true);await click('board');for(let j=0;j<3;j++){await check(i,'board'+(j+1),false);await click('reveal')}await check(i,'teach',true);await click('reveal');await check(i,'practice',true);fs.writeFileSync(id+'.json',JSON.stringify(out,null,2))}
console.log(id,out.filter(x=>x.errors.length||(x.scroll>4&&W>400)).map(x=>[x.i,x.step,x.scroll,x.errors]))
