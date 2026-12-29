case 0:{
 for(let i=0;i<=4;i++){
   let x=38+i*35, y=119-i*23
   pen(x,27,x,119,'#ffffff25');pen(38,y,178,y,'#ffffff25')
   note(x,130,(i*.5).toFixed(1),S,10)
   note(22,y,(i*.3).toFixed(1),S,10)
 }
 pen(38,16,38,119,W,1.4);pen(38,119,188,119,W,1.4)
 note(36,8,'x / m',W,11);note(174,144,'t / s',W,11)
 let X=38+a*70,Y=119-92*b/1.2
 pen(38,119,X,Y,A,2.8);pen(X,Y,X,119,B,1)
 for(let i=0;i<=4;i++)if(i*.5<=a)orb(38+i*35,119-i*.5*c*92/1.2,3,A)
 orb(X,Y,4.6,B)
 return report('位置与时间','图线越陡，向右运动越快。',['模型时间',a.toFixed(2)+' s',a/2],['位置',b.toFixed(2)+' m',b/1.2])
}
