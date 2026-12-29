function explore(){
 let o=setScene(4,14.91,8.455,3.193,.21,.233)
 let sugar=dial('40% 糖浆',10,150,65,' g',5),goal=[.10,.15,.2][v],s=t=>sugar()*ease(t,.04,.46),water=t=>(200-sugar())*ease(t,.377,.773)
 extra.inherit=true
 plate(o,0,-.674,12.729,4.776,navy)
 let targetMat=mat(0x198459,.12,.361),tank=group(o,0,.29,.24)
 for(let d of [-1,1]){
 let f=d<0?s:water,c=d<0?orange:aqua,m=d<0?0xf3b344:0x6ecce8,x=d*4.639
 let src=group(o,x,.29,-1.017)
 for(let z of [-.87,.87])for(let h of [-1,1]){cy(src,steel,h*.849,1.3,z,.062,2.46);cy(src,c,h*.849,.22,z,.119,.22)}
 cy(src,c,0,2.133,0,.238,1.026,'y',1.296)
 let body=vial(src,0,2.569,0,1.244,2.901,'plain')
 waterFill(body,1.194,2.579,t=>(200-f(t))/200,m,.667)
 for(let y of [2.66,5.398])cy(src,steel,0,y,0,1.345,.193)
 ball(src,c,0,5.526,0,1.276,.39,1.25);grip(src,0,5.968,0,.43,.272,steel)
 panel(src,0,4.581,1.268,d<0?'40% 糖浆':'纯水',navy,2.005)
 displayAt(src,0,1.633,1.264,2.197,.509,t=>'已投 '+grams(f(t)))
 let tube0=[[x,1.951,-1],[x,1.03,-.94],[x*.66,1.033,-.941],[x*.651,4.623,-.888],[d*.983,4.624,.12],[d*.983,3.871,.12]]
 pathWater(o,tube0,t=>d<0?ease(t,.04,.46):ease(t,.377,.773),m,.139)
 cy(src,steel,0,.624,1.057,.128,.91,'z')
 let knob=valve(src,0,.745,1.591,.476,t=>d<0?sugar()/150:1-sugar()/200,c)
 if(d<0)guided(knob,'糖浆投料',sugar,' g',5);else select(knob,'补水阀','切换目标，水量补足至 200 g。')
 for(let i=1;i<=9;i++)box(src,navy,-.637,2.782+i*.248,1.109,i%3?.16:.36,.022,.027)}
 let b=vial(tank,0,.503,0,1.867,3.54,'plain')
 cy(tank,steel,0,.392,0,1.977,.388);hoop(tank,chrome,0,3.96,0,1.892,.046)
 let l=waterFill(b,1.783,2.998,t=>(s(t)+water(t))/200,0xfbebb2,.399)
 let frame0=suspended(tank,0,-.56,5.212,2.155);box(tank,teal,0,5.251,0,1.086,.869,1.231,.09)
 for(let i=-3;i<=3;i++)box(tank,iron,i*.121,5.215,.641,.041,.617,.079)
 let mix=group(tank);cy(mix,steel,0,2.841,0,.089,4.372)
 for(let j=0;j<3;j++){let a=group(mix);a.rotation.y=j*TAU/3;box(a,teal,.736,.947,0,1.324,.376,.094,.039).rotation.x=.424}
 act(t=>{mix.rotation.y=42*ease(t,.21,1);l.m.color.set(0xf7c15a).lerp(col(0xe0f1eb),ease(t,.4,.96))})
 displayAt(tank,0,1.432,1.967,3.231,.543,t=>s(t)?'糖 '+grams(.4*s(t))+' / '+grams(s(t)+water(t)):'空罐')
 let meter=group(o,0,.342,2.469)
 box(meter,navy,0,.45,0,5.39,.857,.252,.057)
 for(let j=0;j<=12;j++){box(meter,ivory,-2.4+j*.4,.272,.139,.023,j%2?.069:.139,.024)}
 let fill=box(meter,orange,0,.491,.147,1,.234,.082)
 let target=box(meter,paper,-2.4+goal*12,.498,.229,.057,.592,.089)
 act(t=>{let width=12*.4*s(t)/max(.001,s(t)+water(t));fill.scale.x=max(.002,width);fill.position.x=-2.4+width*.5;fill.material=abs(width-goal*12)<.0001?targetMat:orange})
 runPart(mix,'搅拌',1.131,0,.35,56,-66)
 select(b,'混合罐','点按切换订单。');runPart(meter,'目标线',.54,goal*12-2.4,.221,-66,48);focus('配比尺',[0,.941,1.817],.439,.035,.119)
 extra.diagram=t=>[s(t),water(t),goal,sugar()];extra.rows=t=>[['糖浆 / 水',num(s(t))+' / '+grams(water(t))],['蔗糖',grams(.4*s(t))],['质量分数',s(t)?percent(.4*s(t)/(s(t)+water(t))):'—'],['判定',t<.81?'调配中':abs(sugar()*.4-200*goal)<.01?'达标':sugar()*.4>200*goal?'减少糖浆':'增加糖浆']]
 extra.note=t=>'前方配比尺从 0 到 40%，白线代表目标。拖左阀改变糖浆量，保持每批 200 g，观察混合后能否对齐。'
}
