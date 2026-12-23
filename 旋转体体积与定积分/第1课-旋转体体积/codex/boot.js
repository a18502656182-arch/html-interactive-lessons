(()=>{
 const list=['spin','disc','wash','shell','method','cup'];
 const pages=Object.fromEntries(list.filter(id=>Lab.pages[id]).map(id=>[id,Lab.pages[id]]));
 const quiz=[
 {q:'y = √x、x 轴、x = 4 围成的区域绕 x 轴转一圈，体积是：',o:['4π','8π','16π','16π/3'],a:1,go:'disc',e:'每片是半径 √x 的圆，面积 πx，从 0 到 4 积分得 8π。'},
 {q:'切出来是垫圈，外半径 R、内半径 r，截面积是：',o:['π(R−r)²','π(R²−r²)','2π(R−r)','π(R+r)²'],a:1,go:'wash',e:'大圆面积减小圆面积。先减再平方，算的是另一个小圆。'},
 {q:'同一块区域，把转轴从 y=0 移到 y=−1（区域在 x 轴上方），R 和 r 会：',o:['都不变','都增加 1','只有 R 增加 1','都减少 1'],a:1,go:'wash',e:'R 和 r 都是到轴的距离，轴往下挪 1，距离都多 1。'},
 {q:'用圆筒法求 y=f(x) 下方区域绕 y 轴的体积，被积函数是：',o:['πf(x)²','2πf(x)','2πx·f(x)','πx²·f(x)'],a:2,go:'shell',e:'圆筒摊平是薄板，长 2πx，高 f(x)，厚 dx。'},
 {q:'y=sin x（0 到 π）下方区域绕 y 轴，为什么圆筒法更省事？',o:['圆片法算出来是错的','横着切要反解出 x，左右两边都是反三角函数','圆筒法不用积分','这个体没有对称轴'],a:1,go:'method',e:'横切需要 x=arcsin y 和 x=π−arcsin y，能算但麻烦。竖切直接用 x 和 sin x。'},
 {q:'圆锥形杯子里的水到杯高的一半，水量是满杯的：',o:['1/2','1/3','1/4','1/8'],a:3,go:'cup',e:'高减半，水面半径也减半，体积是 (1/2)³=1/8。'}
 ];
 // 底座对聚焦中的 range 默认保留方向键。统一让左右键、翻页笔走导航。
 window.addEventListener('keydown',e=>{
   if(K.$('#ov').classList.contains('show')||e.altKey||e.ctrlKey||e.metaKey)return;
   const ids=Object.keys(pages),keys=['ArrowLeft','PageUp','ArrowRight','PageDown'],i=keys.indexOf(e.key);
   if(i!==-1){
     e.preventDefault();e.stopImmediatePropagation();
     const to=ids[ids.indexOf(K.page)+(i<2?-1:1)];if(to)K.go(to);
   }else if(['ArrowUp','ArrowDown'].includes(e.key)&&pages[K.page]?.step){
     e.preventDefault();e.stopImmediatePropagation();pages[K.page].step(e.key==='ArrowUp'?1:-1);
   }
 },true);
 K.start({key:'codex.calc.volume.v1',pages,quiz,credit:'',
 about:'<p>把区间等分，圆片近似体积是底面积乘厚度。片数趋向无穷，圆片之和的极限就是定积分。</p>'+K.fx('V = '+K.int('a','b','π[f(x)]² dx')).outerHTML+
 '<p>拖动旋转，滚轮或双指缩放，右键平移。左右键和翻页笔换页，上下键选片或选筒，H 切换纯画面。点二维图也可选片。片间距离不计入体积。</p><p>体积由程序按定积分现算，并用解析结果核对过。瓷器、水和木转盘是画出来的示意。用于教学，没有经过高校数学教师审稿。</p>'});
})();
