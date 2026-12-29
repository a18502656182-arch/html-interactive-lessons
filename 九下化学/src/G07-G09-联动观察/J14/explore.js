function explore(){
 let o=setScene(0,12.847,7.475,2.827,-.196,.237)
 let salt=dial('补盐',0,.9,0,' g',.1),water=dial('补水',0,10,0,' g',.1)
 let s=t=>(v===0?2.7:3)+salt()*ease(t,.062,.393),w=t=>(v===1?42:47)+water()*ease(t,.389,.77),pct=t=>s(t)/(s(t)+w(t))
 let support=plate(o,0,0,11.475,4.456,teal)
 let tray=group(support,0,.294,0);box(tray,ivory,0,.361,0,4.611,.723,3.989,.18)
 cy(tray,chrome,0,.786,0,1.96,.142)
 let a=vial(tray,0,.872,0,1.816,3.231,'plain')
 waterFill(a,1.739,2.748,t=>(s(t)+w(t))/60,0x73cde6,.448)
 crystals(a,1.246,.15,t=>salt()*.714*ease(t,.06,.39)*(1-ease(t,.45,.842)))
 let stir0=stir(a,1.297,3.916,t=>ease(t,.195,.958));runPart(stir0,'复核',1.65)
 for(let d of [-1,1]){
 let x=d*4.164,source=group(o,x,.303,-.544),qty=d<0?salt:water,tint=d<0?orange:blue,m=d<0?ivory:aqua
 cy(source,steel,0,2.443,0,.096,4.856)
 cy(source,chrome,0,.186,0,.573,.378);cy(source,tint,0,.365,0,.436,.141)
 cy(source,chrome,-d*.788,4.626,0,.066,1.698,'x');grip(source,0,4.626,0,.154,.358,tint)
 let feeder=group(source,-1.857*d,3.871,0)
 cy(feeder,tint,0,.374,0,.124,.661,'y',.734)
 let reservoir=vial(feeder,0,.669,0,.733,1.493,'plain');cy(feeder,tint,0,2.193,0,.764,.137)
 let speed=t=>d<0?ease(t,.062,.393):ease(t,.389,.77)
 if(d<0){crystals(reservoir,.574,.169,t=>1-salt()*speed(t))
 dropPath(o,[[d*.938,4.187,-.416],[d*.936,4.012,-.416],[d*.931,3.854,-.401],[d*.848,1.381,-.142]],t=>salt()>0?speed(t):0)
 }else{waterFill(reservoir,.69,1.205,t=>1-water()*.068*speed(t));stream(o,[[d*.938,4.187,-.416],[d*.89,3.995,-.397],[d*.824,3.094,-.31]],t=>water()?speed(t):0)}
 pipe(o,steel,[[x-1.857*d,4.383,-.544],[d*2.097,4.304,-.54],[d*.938,4.187,-.416]],.09)
 box(source,tint,0,1.725,.251,2.044,1.946,1.432,.114)
 let hand=valve(source,0,1.577,1.126,.553,t=>qty()/(d<0?.9:10),d<0?teal:orange)
 displayAt(source,0,2.326,1,1.88,.437,t=>(d<0?'补盐 ':'补水 ')+grams(qty()))
 guided(hand,d<0?'补盐':'补水',qty,' g',d<0?.1:.5)
 }
 displayAt(tray,0,.382,2.018,3.879,.529,t=>grams(s(t)+w(t))+'   /   '+percent(pct(t)))
 let needle=group(o,0,.396,2.365)
 for(let i=-5;i<=5;i++)box(needle,i===0?teal:navy,i*.185,.038,0,.033,i?.147:.228,.089)
 let slider=box(needle,red,0,.051,.052,.073,.324,.079)
 act(t=>slider.position.x=clamp((pct(t)-.06)*62,-.923,.923))
 runPart(needle,'浓度偏差',.03,0,0,-94,-49);select(a,'样品','切换待校正的样品。')
 focus('核对读数',[0,.796,1.919],.43,.023,.068)
 extra.diagram=t=>[s(t),w(t)];extra.rows=t=>[['盐 / 水',num(s(t))+' / '+grams(w(t))],['总量',grams(s(t)+w(t))],['质量分数',percent(pct(t))],['检查',abs(pct(t)-.06)>.000001?pct(t)>.06?'偏浓':'偏稀':abs(s(t)+w(t)-50)<.0001?'两项达标':'浓度对 · 总量错']]
 extra.note=t=>'左阀补盐，右阀补水。细针偏左表示偏稀，偏右表示偏浓。达到目标后，再想一想还能不能同时补盐和水。'
}
