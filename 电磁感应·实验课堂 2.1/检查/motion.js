let go=async i=>{await click('catalog');await click('go'+i);await click('guess1');await click('predict')},results=[];
let set=(k,x)=>loc(k).evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('input'))},x);
for(let [i,values] of [[0,[2,8]],[3,[.2,1]]]){
 await go(i);
 for(let val of values){await set('param',val);await set('time',0);let sample=await p.evaluate(async()=>{let btn=document.querySelector('[data-k=run]');btn.click();let now=performance.now();await new Promise(r=>setTimeout(r,900));btn.click();return [performance.now()-now,+document.querySelector('[data-k=time]').value,document.querySelector('.time').textContent]});results.push([i,val,...sample])}
if(i===0){await set('param',4);await set('time',.28);await delay(550);
let points=await p.evaluate(()=>{let c=document.querySelector('#gl'),out=[];for(let x=480;x<640;x+=7)for(let y=275;y<395;y+=8){c.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y}));if(c.style.cursor==='ew-resize')out.push([x,y])}return out});
let [x,y]=points[Math.floor(points.length/2)];await p.mouse.move(x,y);await p.mouse.down();await delay(221);await p.mouse.move(x+48,y);await delay(55);let read=()=>p.locator('.stats b').allTextContents(),z=await read();await p.mouse.up();await delay(360);results.push(['drag',x,y,z,await read()])}}
console.log(results);fs.writeFileSync('motion.json',JSON.stringify(results,null,2))
