/* 镜头表。dur 秒；rate 是课件时间相对片子时间的倍数；init 在页面里布置；frame(t, u) 每帧执行 */
const seekAct = (i, dur, u) => `(()=>{const d=APP.at((${i}+.99999)/12)[1];APP.seek(${i},d-${dur}+${u}*${dur})})()`; /* 跳到第 i 步动手段的 u 处 */
const play = `document.querySelector('#pp').click()`;
module.exports = [
  { id: 'a', dur: 3.2, rate: 1, init: `APP.seek(1,11);APP.setV(16);APP.fly([.5,3.2,0,-.14,.14,19.5],.01)`, after: `APP.fly([.5,2.6,.3,.04,.15,16.5],3.6);APP.hold(true)`, cap: ['红色，是慢慢褪掉的吗？', '向滴有酚酞的氢氧化钠溶液中滴入稀盐酸'] },
  { id: 'b', dur: 4.4, rate: 1, init: `APP.seek(1,11);APP.setV(19.95);APP.fly([.7,1.9,.6,.18,.25,17],.01)`, after: `APP.fly([.8,1.6,.9,.26,.26,15.5],4.4)`, at: [[.5, `document.querySelector('#plus').click()`]], cap: ['最后一滴，红色突然消失', '滴到 20.00 mL，酸和碱恰好完全反应', '用量为理论计算值，非实测'] },
  { id: 'c', dur: 3.8, rate: 1, init: `APP.seek(3,2.9);ST.label=0`, after: `APP.dive(1,3.3)`, frame: `ST.label=Math.max(0,Math.min(1,(t-2.5)/.8))`, cap: ["放大一千万倍", "碱溶液里有 Na⁺ 和 OH⁻，酚酞遇 OH⁻ 变红", "粒子为示意，大小与数量不按真实比例"] },
  { id: 'd', dur: 4.4, rate: 1.65, init: `APP.seek(4,5.6)`, after: play, cap: ["H⁺ + OH⁻ = H₂O", "酸中的 H⁺ 和碱中的 OH⁻ 结合成水分子", "粒子为示意，大小与数量不按真实比例"] },
  { id: 'e', dur: 3.2, rate: 1, init: seekAct(2, 13, .93), after: play, at: [[1.6, play]], cap: ["是反应，不是冲淡", "左杯滴盐酸，红色消失；右杯滴水，仍是红色"] },
  { id: 'f', dur: 2.5, rate: 3.4, init: seekAct(8, 13, .05), after: play, cap: ["改良酸性土壤", "撒熟石灰，中和土壤里的酸", "情境示意，时间已压缩"] },
  { id: 'g', dur: 2.3, rate: 1.7, init: seekAct(9, 14, .36), after: play, cap: ["处理酸性废水", "加石灰乳，pH 达标再排放", "情境示意，时间已压缩"] },
  { id: 'h', dur: 2.3, rate: 2.2, init: seekAct(10, 11, .08), after: play + `;APP.fly([0,-3.6,-1,.15,.17,21],.01)`, cap: ["治疗胃酸过多", "抗酸药中和过多的胃酸", "情境示意，不作用药依据"] },
  { id: 'i', dur: 4.4, rate: 1, ui: true, init: `APP.seek(1,12)`, drag: [[.3, .125], [1.3, .20], [2.3, .44], [3.5, .735]], cap: ["拖动进度条<br>回到任意时刻", "画面、粒子、笔记同步变化"] },
];
