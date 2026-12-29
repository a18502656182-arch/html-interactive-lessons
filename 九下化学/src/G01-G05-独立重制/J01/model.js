function model(){[kitchen,()=>polish(setScene(1,8.2,5,1,-.21,.72),['Cu','Fe','Al','Mg']),()=>circuit(setScene(0,9.4,5.4,1.44,-.22,.38)),conduct,press][k]()}
function kitchen(){
 let o=setScene(1,9.8,5.85,1.97,-.22,.38)
 linen(o,-3.85,0,2.16,4.32,0x236351)
 let cook=plate(o,0,0,5.54,5.23,black)
 for(let i=0;i<4;i++)hoop(o,i===1?glow(0xc94508):steel,0,.287,0,1.98+.115*i,.022)
 for(let i=-2;i<3;i++)label(o,i===0?'◉':i<0?'−':'+',i*.48,.289,2.39,.23,.21,'white',true)
 let a=cooker(o,0,.31,0,1.934,cu,!v);fluid(a,1.793,.93)
 let lid=group(a,0,1.72,0);ball(lid,glassMat(.18),0,0,0,1.93,.44,1.93);hoop(lid,steel,0,0,0,1.92,.067);cy(lid,chrome,0,.475,0,.27,.115);ball(lid,black,0,.68,0,.49,.228,.37)
 act(t=>{lid.position.y=1.69+1.56*ease(t,.04,.65);lid.rotation.z=.16*ease(t,.03,.6)})
 let m=glow(0xf34b0c);for(let i=0;i<3;i++){let band=hoop(a,m,0,.28+.19*i,0,1.94,.024);act(t=>band.visible=t>i*.16)}
 let dot=ball(a,m,2.71,1.46,0,.106);act(t=>dot.visible=v&&t>.55)
 let b=seedMesh(a,85,glassMat(.57),ballG);act(t=>b.update(i=>[1.48*sin(17*i)*cos(i),.24+(i*.34+t*3)%.8,1.33*cos(i*.8),ease(t,.14,.82)*(.032+.025*cos(i))]))
 bottle(o,3.59,0,-1.49,.58,3.17,'橄榄油','OLIVE OIL',0x465421,green)
 for(let i=0;i<3;i++){let l=group(o,-3.78+i*.27,.33,.32*i);l.rotation.y=-.42;ball(l,i===1?oak:steel,0,0,-.91,.29,.106,.46);cy(l,i===1?oak:chrome,0,0,.34,.068,2.07,'z')}
 select(a,'锅身与把手','点击改变把手材质。');runPart(lid,'揭盖',.49);tag(a,'换把手',1.3,2.56,0,46,-74,()=>setOption(1-v));focus('握把',[2.21,1.59,0],.45,.59,.55);lattice('Cu',null,'传热');extra.rows=t=>[['热源','锅底加热'],['握把',t<.55?'观察传热':v?'升温较快':'升温较慢'],['橙色环','传热区域示意']]
}
function conduct(){
 let o=setScene(0,9.8,5.44,1.66,-.26,.26)
 let heat=group(o,-3.49,0,0);plate(heat,0,0,1.73,2.31);box(heat,navy,0,1.08,0,1.28,1.56,1.39,.15)
 let core=cy(heat,glow(0xe95213),0,2.32,0,.59,1.3);for(let i=0;i<10;i++)hoop(heat,cu,0,1.81+i*.12,0,.61,.045)
 for(let x of [-2.1,3.65]){plate(o,x,0,1.29,2.1);cy(o,chrome,x,1.21,0,.08,1.96);cy(o,brass,x,2.39,0,.262,.28,'x')}
 let bar=cy(o,v?steel:cu,.28,2.39,0,.184,7.84,'x')
 for(let i=0;i<5;i++){
 let x=-1.41+i*1.07,b=ball(o,ivory,x,2.11,0,.176,.22,.18);act(t=>{let u=ease(t,.17+i*.148+v*.33,.25+i*.148+v*.33);b.position.y=2.11-1.87*u;b.scale.y=.22-.16*u})
 if(i===0)runPart(b,'蜡珠',0,0,0,0,62)}
 select(bar,'试棒','更换试棒材料。');tag(heat,'热源',2.93);lattice(v?'Fe':'Cu',null,'传热');let f=extra.micro;extra.micro=t=>f(t*(v?.61:1));focus('看蜡珠',[.2,2,0],.53);extra.rows=t=>[['试棒',opt()],['脱落',range(5,i=>t>=.25+i*.148+v*.33).filter(Boolean).length+' / 5']]
}
function press(){
 let o=setScene(4,10.36,5.6,1.9,-.22,.39);plate(o,0,0,9.69,3.64)
 for(let z of [-1.22,1.22])cy(o,steel,0,.84,z,.112,8.68,'x')
 let stock=v?box(o,al,0,0,0,1,1,1):cy(o,cu,0,1.56,0,.462,1,'x')
 for(let d of [-1,1]){let jaw=group(o);box(jaw,teal,0,.94,0,.71,1.34,2.96,.099);for(let z of [-1.23,1.23])cy(jaw,brass,0,.84,z,.192,.99,'x')
 for(let i of [-1,1])box(jaw,steel,0,1.56+i*.43,0,.81,.29,1.84,.043)
 runPart(jaw,'夹爪',1.92);act(t=>jaw.position.x=d*(1.44+2.47*t))}
 if(v){for(let d of [-1,1]){let b=box(o,iron,0,0,0,7,.38,2.34,.045);act(t=>b.position.y=1.56+d*(.19+.43/(1+2.28*t)))}}
 act(t=>{let l=2.16+4.94*t;if(v){stock.position.y=1.56;stock.scale.set(l,1.86/l,1.41)}else stock.scale.set(sqrt(2.16/l),l,sqrt(2.16/l))})
 focus('看截面',[1.83,1.55,0],.47,.57,.47);extra.rows=t=>[['长度比',((2.16+4.94*t)/2.16).toFixed(2)],['截面积比',(2.16/(2.16+4.94*t)).toFixed(2)]]
}
