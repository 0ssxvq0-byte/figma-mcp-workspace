'use strict';
// ====================================================================================================
// AUDIO: tiny synthesised sound effects so the animations can be judged with sound too.
// (In Roblox these become Sound objects; every call below is one named cue.)
// ====================================================================================================
const Snd = (() => {
  let ctx = null, master = null;
  const init = () => {
    if (ctx) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  };
  function ready() { if (!S.sound) return null; const c = init(); if (!c) return null; if (c.state === 'suspended') c.resume(); return c; }
  function tone(f, d, type = 'square', v = .12, o = {}) {
    const c = ready(); if (!c) return;
    const t = c.currentTime + (o.at || 0) / 1000, osc = c.createOscillator(), g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * S.volume * 2), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + d + .03);
  }
  function noise(d, v = .1, f = 1200, o = {}) {
    const c = ready(); if (!c) return;
    const t = c.currentTime + (o.at || 0) / 1000, n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = o.type || 'bandpass'; flt.frequency.setValueAtTime(f, t); if (o.f2) flt.frequency.exponentialRampToValueAtTime(o.f2, t + d); flt.Q.value = o.q || 1.2;
    const g = c.createGain(); g.gain.value = v * S.volume * 2;
    src.connect(flt); flt.connect(g); g.connect(master); src.start(t);
  }
  const arp = (notes, step = 70, type = 'square', v = .1, d = .14) => notes.forEach((f, i) => tone(f, d, type, v, { at: i * step }));
  return {
    unlock: init, tone, noise,
    hover() { tone(1250, .035, 'triangle', .035); },
    click() { tone(660, .05, 'square', .07, { f2: 380 }); tone(990, .04, 'triangle', .05, { at: 20 }); },
    tab() { tone(780, .05, 'triangle', .07, { f2: 1040 }); },
    open() { noise(.16, .07, 500, { f2: 2600, type: 'bandpass' }); tone(300, .12, 'sine', .06, { f2: 560 }); },
    close() { noise(.1, .05, 2400, { f2: 500 }); tone(520, .08, 'sine', .05, { f2: 260 }); },
    pop() { tone(440, .08, 'sine', .12, { f2: 900 }); },
    coin() { tone(1320, .07, 'square', .06); tone(1760, .12, 'square', .06, { at: 55 }); },
    coins(n = 4) { for (let i = 0; i < n; i++) { tone(1200 + rnd(0, 700), .06, 'square', .05, { at: i * 55 }); } },
    buy() { tone(523, .07, 'square', .08); tone(784, .07, 'square', .08, { at: 60 }); tone(1047, .16, 'square', .08, { at: 120 }); },
    error() { tone(220, .14, 'sawtooth', .09, { f2: 150 }); tone(165, .18, 'sawtooth', .09, { at: 90, f2: 110 }); },
    toast() { tone(880, .06, 'triangle', .08); tone(1320, .1, 'triangle', .07, { at: 70 }); },
    claim() { arp([523, 659, 784, 1047, 1319], 60, 'square', .08, .16); },
    tick(p = 0) { tone(300 + p * 700, .035, 'square', .05); },
    whoosh() { noise(.28, .09, 400, { f2: 3200 }); },
    thud() { tone(120, .16, 'sine', .22, { f2: 45 }); noise(.08, .08, 300, { type: 'lowpass' }); },
    stamp() { tone(90, .18, 'sine', .28, { f2: 40 }); noise(.1, .1, 500, { type: 'lowpass' }); },
    shake(p = .5) { tone(80 + p * 120, .05, 'sawtooth', .04 + p * .04); },
    crack() { noise(.07, .16, 3000, { type: 'highpass' }); tone(160, .05, 'square', .08, { f2: 90 }); },
    flash() { noise(.5, .12, 6000, { f2: 800, type: 'highpass' }); tone(220, .5, 'sine', .1, { f2: 880 }); },
    boom() { tone(90, .5, 'sine', .3, { f2: 30 }); noise(.4, .14, 900, { f2: 150, type: 'lowpass' }); },
    shimmer(r = 0) { arp([1568, 1976, 2349, 2637, 3136].slice(0, 3 + r), 55, 'sine', .06, .3); },
    fanfare(r = 0) {
      const sets = [[523, 659, 784], [587, 740, 880, 1175], [659, 831, 988, 1319], [698, 880, 1047, 1397, 1760], [784, 988, 1175, 1568, 1976, 2349], [880, 1109, 1319, 1760, 2217, 2637, 3520]];
      arp(sets[Math.min(5, r)], 85, 'square', .08, .22); tone(sets[Math.min(5, r)][0] / 2, .6, 'triangle', .1, { at: 0 });
    },
    release() { tone(392, .12, 'triangle', .1); tone(523, .12, 'triangle', .1, { at: 90 }); tone(784, .3, 'sine', .12, { at: 180, f2: 1568 }); noise(.4, .06, 3000, { f2: 6000, type: 'highpass', at: 180 }); },
  };
})();

// sound is switched off for now: every effect is a silent no-op (the calls stay in place, so re-enabling is one line)
for (const k in Snd) if (typeof Snd[k] === 'function') Snd[k] = () => {};
