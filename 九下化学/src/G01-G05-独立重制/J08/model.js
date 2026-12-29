function model(){[sortGame,survey,magnet,lunch][k]()}
let bins=['可回收物','厨余垃圾','有害垃圾','其他垃圾'],counts=[[0,0,0,0],[0,0,0,0]],miss=[0,0]
function plaza(o){
 box(o,mat(0x9ba2ab,.04,.68),0,.017,0,16,.038,9)
 for(let i=-6;i<7;i++)box(o,iron,i,.04,0,.014,.008,9)
 for(let i=-4;i<5;i++)box(o,iron,0,.04,i,16,.009,.012)
 for(let x of [-5.1,5.1]){box(o,navy,x,2.64,-1.28,.21,5.18,.23,.037);box(o,iron,x,.29,-1.28,.48,.48,.53,.036)}
 box(o,teal,0,5.22,-.19,11.42,.19,3.36,.054);box(o,oak,0,3.96,-1.39,10.13,2.29,.15,.05)
 for(let i=0;i<23;i++)box(o,oak,(i-11)*.44,1.41,-1.41,.386,2.89,.11,.026)
 for(let x of [-6.11,6.11]){box(o,ivory,x,.5,-.36,1.34,1.01,3.75,.11)
 for(let i=0;i<84;i++)ball(o,i%2?green:teal,x+.46*sin(i*3),1.02+rand()*.68,1.48*sin(i*.9)-.36,.25,.41,.27)}
}
function bin(o,i,fn){
 let x=(i-1.5)*2.37,a=group(o,x,.24,.22),m=[blue,green,red,graphite][i]
 for(let d of [-1,1]){cy(a,rubber,d*.82,.06,-.62,.27,.19,'x');box(a,m,d*.937,1.167,0,.128,2.335,1.76,.057);box(a,m,0,1.16,d*.85,1.86,2.34,.13,.046)}
 box(a,m,0,.074,0,1.89,.14,1.8);box(a,black,0,.032,0,1.534,.125,1.28)
 let lid=group(a,0,2.36,-.86);box(lid,m,0,.05,.87,2.13,.159,2.06,.079);box(lid,chrome,0,.102,1.86,.76,.115,.24,.041)
 panel(a,0,1.04,.936,bins[i],navy,1.69);label(a,['♻','叶','!','…'][i],0,1.73,.93,.74,.72)
 select(a,bins[i],'点此桶记录选择。',fn);return lid
}
function sortGame(){
 let o=setScene(2,12.48,6.9,2.42,-.144,.332);plaza(o);choice=-1
 let obj=group(o)
 if(v===0)can(obj,0,0,0,orange)
 if(v===1)for(let i=0;i<7;i++)ball(obj,i%2?green:teal,.33*cos(i),.41,.32*sin(i),.31,.59,.15).rotation.z=sin(i)
 if(v===2)bottle(obj,0,0,0,.489,1.41,'过期','药品',0x804b21,ivory)
 if(v===3)for(let i=0;i<14;i++)mesh(obj,new T.DodecahedronGeometry(.28),i%4?ivory:soil,.31*cos(i),.46+rand()*.37,.28*sin(i))
 for(let i=0;i<4;i++){let l=bin(o,i,()=>{choice=i;seek(0);toggle()});act(t=>l.rotation.x=i===(choice<0?v:choice)?-1.245*(ease(t,0,.31)-ease(t,.77,1)):0)}
 act(t=>obj.position.set(((choice<0?v:choice)-1.5)*2.37*ease(t,0,.39),.74+2.58*ease(t,0,.31)-2.88*ease(t,.44,.7),2.84-2.62*ease(t,0,.42)))
 runPart(obj,'投放',.8);focus('看桶口',[0,2.53,0],.79,.1,.76)
 extra.rows=t=>[['物品',opt()],['选择',choice<0?(t<.71?'请点桶':'自动示范'):bins[choice]],['复核',t<.71?'点桶投放':choice<0?bins[v]:choice===v?'分类正确':'再试试'+bins[v]]]
}
function survey(){
 let o=setScene(2,13.61,7.8,2.24,.24,.41);plaza(o)
 let total=j=>counts[j].reduce((a,b)=>a+b,0),stacks=[]
 for(let i=0;i<4;i++){
 let l=bin(o,i,()=>{counts[v][i]++;dirty=true}),x=(i-1.5)*2.37
 let b=group(o,x,.05,2.23);box(b,[blue,green,red,graphite][i],0,.5,0,1.33,1,.74,.068)
 act(t=>{l.rotation.x=-1.19*sin(pi*clamp((t-i*.17)/.48));b.scale.y=.023+min(2.82,counts[v][i]*.11)})}
 panel(o,0,4.49,-1.18,opt(),navy,3.55);extra.more='调查数据保存在本页，关闭后清除。选中点位再录入，四类件数按实际投放的桶统计。柱高只示意数量，最多展示 26 件，统计按输入值计算。'
 let inp=el('div','',id('extra'));inp.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:.5em;width:100%;font-size:14px'
 for(let i=0;i<5;i++){let lab=el('label',bins[i]||'错投件数',inp),a=el('input','',lab);a.type='number';a.min='0';a.max='9999';a.style.cssText='display:block;width:87%;padding:.36em;border:1px solid #a2b3b1;border-radius:6px';a.oninput=()=>{let n=clamp(floor(+a.value||0),0,9999);if(i<4)counts[v][i]=n;else miss[v]=n;dirty=true}
 act(()=>{if(document.activeElement!==a)a.value=i<4?counts[v][i]:miss[v]})}
 focus('看投放点',[0,1.54,1.86],.74,0,.67)
 extra.rows=t=>[0,1].map(j=>[current().opts[j],total(j)<miss[j]?'错投数超出总数':total(j)?total(j)+' 件 · 错投 '+(100*miss[j]/total(j)).toFixed(1)+'%':'待录入'])
}
function magnet(){
 let o=setScene(4,12.6,6.8,2.25,-.39,.36);belt(o,-1.8,1.74,0,6.61,2.51)
 for(let d of [-1,1]){box(o,teal,d*1.74,2.12,-1.72,.37,4.24,.52,.057);disk(o,d*1.74,3.27,-1.39,.19)}
 let b=group(o,0,3.85,-.47);box(b,orange,0,0,0,3.81,.92,1.68,.135);for(let i=-8;i<=8;i++)box(b,iron,i*.19,0,.849,.085,.65,.088)
 panel(b,0,0,.934,v?'磁选关闭':'电磁分离');select(b,'电磁铁','切换磁选。')
 for(let i=0;i<2;i++){let a=group(o,3.54,0,i?-1.56:1.51)
 for(let d of [-1,1]){box(a,i?green:blue,0,.59,d*1.32,2.91,1.16,.14,.041);box(a,i?green:blue,d*1.36,.59,0,.133,1.16,2.64,.041)}
 panel(a,0,.59,1.43,i?'铁磁性物料':'其余物料',navy,2.31)}
 for(let i=0;i<4;i++){let a=group(o),iron0=i%2===0,mag=iron0&&!v
 cy(a,iron0?iron:al,0,0,0,.424,1.076,'z');for(let d of [-1,1])ring(a,chrome,0,0,d*.531,.414,.03)
 label(a,iron0?'Fe':'Al',0,0,.542,.46,.333);act(t=>{let u=clamp(t*1.41-i*.145);a.position.set(-4.61+8.06*u+(i%2-.5)*.68,2.19+(mag?.73*sin(pi*ease(u,.36,.87)):0)-1.63*ease(u,.74,.96),(mag?-1.61:1.41)*ease(u,.5,.88)+(i-1.5)*.299);a.rotation.z=-u*5.43})
 if(!i)runPart(a,'铁罐',.34)}
 focus('看分流',[1.25,2.22,0],.59,.13,.68)
 extra.rows=t=>[['铁罐',v?'随铝罐同路':'受磁力分出'],['铝罐','沿输送方向落下']]
}
function lunch(){
 let o=setScene(1,9.41,5.3,.98,-.22,.62)
 linen(o,-.81,0,6.61,4.25,0x185862,.075)
 let a=group(o,-.81,.23,0)
 for(let x of [-1.42,1.42]){let b=group(a,x,.13,0),m=x<0||v===2?ivory:steel
 box(b,m,0,.13,0,2.58,.37,3.47,.135)
 for(let z of [-.79,.79]){box(b,graphite,0,.331,z,2.27,.035,1.36,.017);box(b,m,0,.369,z,2.19,.05,1.28,.02)
 for(let i=0;i<75;i++)ball(b,z>0?snow:i%2?orange:green,1.01*sin(i*3.45),.41+rand()*.14,z+.5*cos(i),.117,.097,.11)}
 let lid=group(b,0,.41,-1.74);box(lid,m,0,0,1.74,2.6,.16,3.48,.079);box(lid,teal,0,.086,1.74,1.33,.058,.42,.028)
 act(t=>lid.rotation.x=-1.26*sin(t*pi));select(lid,'餐盒盖','点按改变替换比例。');panel(b,0,.144,1.748,m===steel?'可重复':'一次性')}
 for(let i of [-1,1])cy(o,oak,2.62+i*.121,.107,0,.066,4.1,'z',.032)
 vial(o,3.45,0,-1.17,.66,1.97,'cup');focus('餐盒结构',[.64,.94,0],.49,.48,.96)
 extra.rows=t=>[['每周午餐','200 份'],['少用餐盒',[200,100,0][v]+' 个'],['仍需一次性',[0,100,200][v]+' 个']]
}
