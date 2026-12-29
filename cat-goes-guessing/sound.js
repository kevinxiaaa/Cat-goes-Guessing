/* An original, calm fishing tune and the sound effects, all made in the browser. Nothing here is sampled. */
const Sound = (() => {
  let ac, out, bus, timer, step = 0, next = 0, on = true; const strings = new Map();
  try { on = localStorage.getItem('cgg-sound') !== 'off'; } catch {}
  const hz = m => 440 * 2 ** ((m - 69) / 12), BEAT = 60 / 76 / 2; // eighth notes at 76 bpm
  // A: warm and settled. B: a little wistful. Each bar is a bass note and four chord tones.
  const BARS = [[41, 57, 60, 64, 67], [45, 57, 60, 64, 69], [46, 58, 62, 65, 69], [48, 58, 60, 64, 67], [41, 57, 60, 65, 69], [50, 57, 62, 65, 69], [43, 58, 62, 65, 70], [48, 55, 60, 64, 70],
    [50, 57, 62, 65, 69], [45, 57, 60, 64, 67], [46, 58, 62, 65, 70], [41, 57, 60, 65, 69], [43, 58, 62, 65, 67], [50, 57, 62, 65, 69], [46, 58, 62, 65, 67], [48, 58, 60, 64, 67]];
  const PICK = [1, 3, 2, 4, 3, 2, 4, 2];
  // melody per bar: [eighth, midi, length]
  const TUNE = [[[0, 72, 3], [3, 74, 1], [4, 77, 3]], [[0, 76, 2], [2, 72, 5]], [[0, 74, 3], [3, 77, 1], [4, 81, 3]], [[0, 79, 6]], [[1, 77, 2], [3, 79, 1], [4, 81, 3]], [[0, 77, 2], [2, 74, 5]], [[0, 74, 2], [2, 72, 2], [4, 70, 3]], [[0, 72, 6]],
    [[0, 81, 3], [4, 77, 3]], [[0, 79, 2], [2, 76, 5]], [[0, 77, 3], [4, 74, 3]], [[0, 72, 6]], [[1, 70, 2], [3, 72, 1], [4, 74, 3]], [[0, 77, 4], [5, 76, 2]], [[0, 74, 3], [3, 72, 1], [4, 70, 3]], [[0, 72, 7]]];
  function pluck(m, t, v, to = bus) { // a plucked string (Karplus-Strong)
    let b = strings.get(m);
    if (!b) { const r = ac.sampleRate, n = Math.round(r / hz(m)), len = Math.floor(r * 2.2), d = (b = ac.createBuffer(1, len, r)).getChannelData(0); let p = 0;
      for (let i = 0; i < n; i++) d[i] = p = p * .55 + (Math.random() * 2 - 1) * .45; for (let i = n; i < len; i++) d[i] = (d[i - n] * .5 + d[i - n + 1] * .5) * .996; for (let i = 0; i < 900; i++) d[len - 1 - i] *= i / 900; strings.set(m, b); }
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(to); s.start(t);
  }
  function tone(f, t, len, v, type = 'sine', to = bus, f2) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.07, len / 4)); g.gain.setValueAtTime(v, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + .02); return o;
  }
  function noise(t, len, v, f1, f2, to = out) {
    const n = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f1, t); q.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .3); g.gain.linearRampToValueAtTime(0, t + len); s.connect(q).connect(g).connect(to); s.start(t);
  }
  function tick() {
    if (next < ac.currentTime) next = ac.currentTime + .1;
    while (next < ac.currentTime + .5) {
      const bar = Math.floor(step / 8), b = bar % 16, e = step % 8, c = BARS[b], pass = Math.floor(bar / 16) % 3, sw = e % 2 ? .035 : 0;
      pluck(c[PICK[e]], next + sw, .2 + (e % 4 ? 0 : .06));
      if (e === 0) { tone(hz(c[0]), next, BEAT * 5, .17, 'triangle'); for (const m of c.slice(1)) tone(hz(m), next, BEAT * 8.4, .013, 'sawtooth', soft); }
      if (e === 5) tone(hz(c[0] + (b % 2 ? 7 : 12)), next, BEAT * 2.4, .08, 'triangle');
      if (pass !== 2) for (const [at, m, len] of TUNE[b]) if (at === e) { const o = tone(hz(m), next + sw, BEAT * len, .075, 'sine'); tone(hz(m + 12), next + sw, BEAT * len * .7, .012); const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = 5; a.gain.value = hz(m) * .006; l.connect(a).connect(o.frequency); l.start(next); l.stop(next + BEAT * len + .1); }
      if (step % 32 === 0) noise(next, 5.5, .035, 380, 700, bus); // a slow wave
      step++; next += BEAT;
    }
  }
  let soft;
  function start() {
    if (!on || document.hidden) return;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination); bus = ac.createGain(); bus.gain.value = .75; bus.connect(out);
        soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 700; soft.connect(bus);
        const d = ac.createDelay(1), f = ac.createGain(), w = ac.createGain(); d.delayTime.value = BEAT * 1.5; f.gain.value = .3; w.gain.value = .22; bus.connect(d); d.connect(f).connect(d); d.connect(w).connect(out); }
      ac.resume(); if (!timer) { tick(); timer = setInterval(tick, 120); }
    } catch {}
  }
  const stop = () => { clearInterval(timer); timer = 0; ac?.suspend(); };
  for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (!timer) start(); }); // browsers only allow sound after a click or key
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : ac && start());
  const fx = f => (...a) => { if (on && ac && ac.state === 'running') try { f(ac.currentTime + .01, ...a); } catch {} };
  return {
    get on() { return on; },
    set(v) { on = v; try { localStorage.setItem('cgg-sound', v ? 'on' : 'off'); } catch {} v ? start() : stop(); },
    engine: fx((t, s) => { noise(t, s, .16, 160, 210); for (let i = 0; i < s * 9; i++) tone(62 + i % 2 * 6, t + i / 9, .09, .1, 'triangle', out); }),
    cast: fx(t => { noise(t + .3, .35, .22, 700, 2600); tone(620, t + .72, .13, .22, 'sine', out, 170); noise(t + .74, .3, .1, 900, 400); }),
    yes: fx(t => [65, 69, 72, 77].forEach((m, i) => pluck(m, t + i * .09, .4, out))),
    nope: fx(t => { tone(247, t, .2, .14, 'triangle', out, 220); tone(196, t + .24, .4, .14, 'triangle', out, 155); }),
    win: fx(t => [65, 69, 72, 77, 81, 84, 81, 84].forEach((m, i) => { pluck(m, t + i * .12, .5, out); if (i === 7) [65, 69, 72, 77].forEach(c => pluck(c, t + i * .12, .35, out)); }))
  };
})();
