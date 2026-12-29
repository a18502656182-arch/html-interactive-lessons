case 20:mark('读图点',0,49,-73,(a,b)=>grams(b));break
case 21:mark('药匙',0,67,-59,(a,b)=>'已加 '+grams(a));break
case 22:mark('控温搅拌台',1.654,-124,-15,(a,b,c)=>'剩 '+grams(c));break
case 23:mark('晶体',1.008,-146,28,(a,b,c)=>'析出 '+grams(c));break
case 24:mark('分母台',1.227+.0217*[131.6,170,100][v],44,-57,(a,b)=>'试选 '+grams(b));break
case 25:mark('量水',4.271,61,-72,(a,b,c,d,e,f)=>f===1?'49 mL':'47 mL');break