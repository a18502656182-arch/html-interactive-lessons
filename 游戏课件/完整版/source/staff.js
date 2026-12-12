const ranges=[[[28,32],[28,35],[30,38],[26,42]],[[21,25],[21,28],[18,26],[16,30]]],names=['CDEFGAB'.split(''),'do re mi fa sol la si'.split(' '),'1234567'.split('')]
const pitch=d=>names[0][d%7]+Math.floor(d/7), midi=d=>12*(1+Math.floor(d/7))+[0,2,4,5,7,9,11][d%7]
const label=id=>pitch(+id.slice(1)),cid=id=>Number(id[0]),num=id=>Number(id.slice(1))
const base=c=>c?18:30, ypos=(c,d)=>232-(d-base(c))*15
function staff(c,w){
 let path='M8 112V232'
 for(let i=0;i<5;i++)path+='M8 '+(112+i*30)+'H'+(w-8)
 return `<path d="${path}" fill="none" stroke="currentColor" stroke-width="2.9"/><g transform="translate(${c?35:16} -8) scale(3)"><use href="#${c?'f':'g'}clef"/></g>`
}
function note(id,x,cls=''){
 const c=cid(id),d=num(id),y=ypos(c,d),b=base(c),up=d<b+4
 let lines=''
 for(let l=b-2;l>=d;l-=2)lines+='M-32 '+ypos(c,l)+'h64'
 for(let l=b+10;l<=d;l+=2)lines+='M-32 '+ypos(c,l)+'h64'
 return `<g class="${cls}" transform="translate(${x} 0)"><path d="${lines}" stroke="currentColor" stroke-width="3.4"/><path d="M${up?18:-18} ${y}v${up?-97:97}" stroke="currentColor" stroke-width="4.6"/><ellipse cx="0" cy="${y}" rx="21.3" ry="14.5" transform="rotate(-19 0 ${y})" fill="currentColor"/></g>`
}
