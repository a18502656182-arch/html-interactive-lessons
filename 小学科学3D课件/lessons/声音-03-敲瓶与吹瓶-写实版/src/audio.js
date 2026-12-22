/* 现场合成的声音：敲（瓶壁的几个振动分音 + 木锤触碰声）、吹（气流噪声 + 共鸣音）、倒水 */
"use strict";
const SND = (function () {
  let c = null, out = null, rev = null, noise = null, pour = null;
  const S = { log: [] };
  function init() {
    if (c) { if (c.state === 'suspended') c.resume(); return c; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    try { c = new A(); } catch (e) { return null; }
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(c.destination);
    out = c.createGain(); out.gain.value = .9; out.connect(comp);
    const n = c.sampleRate * 1.5 | 0, ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    rev = c.createConvolver(); rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .16; rev.connect(rg); rg.connect(comp);
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return c;
  }
  S.unlock = init;
  function part(f, amp, att, dec, t, pan) {
    const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dec);
    o.connect(g); g.connect(pan); o.start(t); o.stop(t + att + dec + .05);
  }
  function panner(x) { const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = Math.max(-.6, Math.min(.6, x)); p.connect(out); p.connect(rev); return p; }
  S.tap = function (f, force = .7, x = 0, delay = 0) {
    S.log.push({ kind: 'tap', f, force }); if (K.Sound.muted || !init()) return;
    const t = c.currentTime + delay + .005, p = panner(x), a = .05 + force * .3;
    part(f, a, .002, 1.5, t, p); part(f * 2.83, a * .32 * force, .001, .5, t, p); part(f * 5.42, a * .14 * force, .001, .18, t, p);
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = 2600; b.Q.value = 1.2;
    g.gain.setValueAtTime(.25 * force, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03); s.connect(b); b.connect(g); g.connect(p); s.start(t); s.stop(t + .05);
  };
  S.blow = function (f, force = .7, x = 0, delay = 0, dur = 1.15) {
    S.log.push({ kind: 'blow', f, force }); if (K.Sound.muted || !init()) return;
    const t = c.currentTime + delay + .005, p = panner(x), a = .08 + force * .34, g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .11); g.gain.setValueAtTime(1, t + dur - .3); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(p);
    [[1, 1], [2, .16], [3, .1], [4, .03]].forEach(([k, w]) => { const o = c.createOscillator(), q = c.createGain(); o.frequency.setValueAtTime(f * k * .985, t); o.frequency.linearRampToValueAtTime(f * k, t + .12); q.gain.value = a * w; o.connect(q); q.connect(g); o.start(t); o.stop(t + dur + .05); });
    [[f, 14, 1.5], [2400, .6, .045]].forEach(([fr, q, w]) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), n = c.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; n.gain.value = a * w; s.connect(b); b.connect(n); n.connect(g); s.start(t, Math.random()); s.stop(t + dur + .05); });
  };
  /* 倒水声：水花的宽带噪声 + 瓶里空气共鸣，音高随水面实时上升 */
  S.pourOn = function (f) {
    if (K.Sound.muted || !init()) return;
    if (!pour) { const s = c.createBufferSource(), b = c.createBiquadFilter(), w = c.createBiquadFilter(), g = c.createGain(), g1 = c.createGain(), g2 = c.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 16; w.type = 'bandpass'; w.frequency.value = 1900; w.Q.value = .5; g1.gain.value = 2.2; g2.gain.value = .07; g.gain.value = 0; s.connect(b); s.connect(w); b.connect(g1); w.connect(g2); g1.connect(g); g2.connect(g); g.connect(out); g.connect(rev); s.start(); pour = { s, b, g }; }
    pour.b.frequency.setTargetAtTime(f, c.currentTime, .03); pour.g.gain.setTargetAtTime(.5, c.currentTime, .05);
  };
  S.pourOff = function () { if (pour) { pour.g.gain.setTargetAtTime(0, c.currentTime, .08); } };
  return S;
})();
