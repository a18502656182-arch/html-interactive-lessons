case 170:mark('指示剂',3.19,5,-58,()=>opt());break
case 171:mark('试管架',2.26,0,-94,()=>'每份样品分两管');break
case 172:mark('待测液',1.74,-11,-67,()=>samples17[v]);break
case 173:mark('pH 标度',5.374,24,-54,(a,b)=>b?'pH  '+a.toFixed(1):'等待稳定');break
case 174:mark('食品样品',1.24,-97,-65,(_,i,ok)=>foods17[i]+(ok?'  '+values17[i].toFixed(1):'  待测'),v);break
case 175:mark('参照标尺',2.56,-34,-57,(i,b,c)=>c+' · '+b.toFixed(2));break
