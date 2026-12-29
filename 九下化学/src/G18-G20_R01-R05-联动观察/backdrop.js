
window.drawShelves=(warm)=>{
 dispose();sceneRoot=group(scene);acts=[];extra={};randSeed=915;
 let o=sceneRoot;scene.background=warm?env:labScene;scene.backgroundBlurriness=.08;scene.backgroundIntensity=1.14
 let base0=warm?oak:ivory
 for(let i=-2;i<3;i++){
 let x=i*8.12+1.7
 for(let j of [-1,1]){box(o,steel,x,0,j*1.1,.139,18,.147,.03);box(o,ivory,x+.159,0,j*1.11,.092,18,.092)}
 }
 for(let h=0;h<3;h++){
 let y=-2.77+h*3.27
 box(o,base0,0,y-.126,0,34,.25,2.77,.06);box(o,steel,0,y-.204,1.39,34,.063,.042)
 for(let j=0;j<2;j++)cy(o,al,0,y+.16+j*.33,1.256,.024,34,'x')
 for(let n=-10;n<=10;n++){
 let x=n*1.398+.727;if(abs(x+3)<2||abs(x-6)<1.5)continue
 let z=rand()*.55-.3,b=rand()
 if(b<.47){let i=(n+19+h)%4;let a=bottle(o,x,y,z,.45+rand()*.101,1.65+rand()*.78,['氯化钠','硝酸钾','氯化钾','蒸馏水'][i],['NaCl','KNO₃','KCl','H₂O'][i],i===3?0x2d6768:0x7f410f,i%2?teal:navy);a.rotation.y=rand()-.52}
 else if(b<.75){let a=vial(o,x,y,z,.565,1.59+rand()*.718,'beaker','250');fluid(a,.491,rand()*.438+.32,0xd6fbff,.33)}
 else{let a=group(o,x,y,z);lathe(a,glassMat(.42),0,0,0,[[0,.025],[.521,.025],[.56,.104],[.55,.227],[.203,1.23],[.197,2.194],[.23,2.239],[.234,2.29]]);hoop(a,glassMat(.73),0,2.291,0,.226,.039);cy(a,rubber,0,2.336,0,.192,.247);hoop(a,teal,0,1.915,0,.204,.018)}
 }}
 let c2=cam.clone();c2.clearViewOffset();c2.aspect=16/9;c2.position.set(warm?4.1:-3.8,1.05,27);c2.lookAt(0,-2.81,0);c2.updateProjectionMatrix();R.render(scene,c2)
 let result=document.createElement('canvas');result.width=1600;result.height=900
 let c=result.getContext('2d');c.filter='blur(4.5px) saturate(.74)';c.drawImage(R.domElement,-15,-15,1630,930)
 c.fillStyle=warm?'#fff3db46':'#dceef948';c.fillRect(0,0,1600,900)
 return result.toDataURL('image/webp',.91).split(',')[1]
}

