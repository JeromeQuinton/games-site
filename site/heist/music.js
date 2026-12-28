// All music and sound, made from plain waves. One tune for each building, in layers that join as trouble builds.
(function (root) {
  let ac = null, out, bus, echo, noise, timer = 0, on = true, place = 'hotel', want = 1, level = 1, still = false, next = 0, n = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // Bars have twelve steps, three to a beat, so everything swings. Chords are [bass, ...notes]; riffs are one letter a step, a = the key note.
  const SONGS = {
    hotel: { bpm: 122, hot: 168, key: 57, bars: [[0, 3, 7, 10], [0, 3, 7, 10], [5, 8, 12, 15], [7, 11, 14, 17]], walk: [[0, 3, 7, 9], [12, 10, 7, 3], [5, 8, 12, 9], [7, 5, 4, 2]], riff: ['....a.d..c..', 'a..........a', '....f.h..f..', 'g.....e.....'], lead: ['a..d..h.gh..', 'k..h..g.dc..', 'f..i..m.ki..', 'l..k..i.h.e.'], voice: 'triangle' },
    museum: { bpm: 100, hot: 156, key: 53, bars: [[0, 3, 7, 12], [1, 5, 8, 13], [0, 3, 7, 15], [6, 10, 13, 18]], walk: [[0, 0, 7, 0], [1, 1, 8, 1], [0, 0, 3, 0], [6, 6, 1, 6]], riff: ['m..h..d..h..', 'n.....i.....', 'm..p..o..m..', 's.....n..g..'], lead: ['m..p..m.op..', 'n..i..n.pq..', 'm..h..k.mp..', 's..q..n.k.g.'], voice: 'sine' },
    factory: { bpm: 132, hot: 176, key: 60, bars: [[0, 4, 7, 12], [9, 12, 16, 19], [5, 9, 12, 17], [7, 11, 14, 17]], walk: [[0, 7, 0, 7], [9, 4, 9, 4], [5, 0, 5, 9], [7, 2, 7, 11]], riff: ['m.e.h.m.q.h.', 'j...m...q...', 'r.q.m.j.m.r.', 't...r..q.o..'], lead: ['m.mq.qt.tq..', 'y.xv.tq.qm..', 'r.rv.vy.yv..', 'x.vt.rq.oh..'], voice: 'square' },
    ship: { bpm: 118, hot: 172, key: 55, bars: [[0, 3, 7, 12], [-2, 5, 10, 14], [0, 3, 7, 15], [7, 10, 14, 17]], walk: [[0, 7, 3, 7], [-2, 5, 2, 5], [0, 3, 7, 3], [7, 5, 3, 2]], riff: ['h..m.m.o.p..', 'k..o.m.k.h..', 'h..m.m.o.p.r', 't.r.p.o.k...'], lead: ['m.mp.ot.tp..', 'k.ko.mr.ro..', 'm.mp.ot.tw..', 'v.tr.po.oh..'], voice: 'triangle' },
    theatre: { bpm: 126, hot: 174, key: 58, bars: [[0, 4, 9, 12], [9, 13, 16, 19], [2, 5, 9, 14], [7, 11, 14, 17]], walk: [[0, 4, 7, 4], [9, 7, 4, 1], [2, 5, 9, 5], [7, 5, 2, 11]], riff: ['m.mq.t..v.t.', 'v..t..q.n...', 'o.or.v..y.v.', 'x.v.t.r.o...'], lead: ['t.tv.ty.yv..', 'z.yv.tv.qn..', 'v.vy.vA.yv..', 'x.xv.tr.ot..'], voice: 'square' }
  };
  function tone(to, f, t, len, type = 'triangle', vol = 0.12, end = 0, cut = 0, att = 0.004) {
    const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (end) o.frequency.exponentialRampToValueAtTime(end, t + len);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(vol, t + att); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(Math.max(150, cut * 0.4), t + len); o.connect(q).connect(a); } else o.connect(a);
    a.connect(to); o.start(t); o.stop(t + len + 0.02); return a;
  }
  function hiss(to, t, len, vol, cut, type = 'highpass') { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = cut; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(q).connect(a).connect(to); s.start(t, Math.random() * 0.3, len + 0.02); }
  const snap = (t, v = 0.2) => { hiss(bus, t, 0.05, v, 2400, 'bandpass'); hiss(echo, t, 0.03, v * 0.5, 3000, 'bandpass'); }, kick = (t, v = 0.5) => tone(bus, 145, t, 0.18, 'sine', v, 44), snare = (t, v = 0.2) => { hiss(bus, t, 0.13, v, 1700, 'bandpass'); tone(bus, 215, t, 0.07, 'triangle', v * 0.7, 130); }, ride = (t, v = 0.05) => hiss(bus, t, 0.07, v, 7500);
  function beat(S, step, bar, t, d) {
    const three = step % 3 === 0, b = step / 3, c = S.bars[bar], at = (row, up) => { const ch = row[step]; return ch && ch !== '.' ? hz(S.key + ch.charCodeAt(0) - 97 + up) : 0; };
    if (level < 1) { if (three && b % 2 === 0) tone(bus, hz(S.key - 24 + S.walk[bar][b]), t, d * 4, 'triangle', 0.2, 0, 500); if (step === 3 || step === 9) snap(t, 0.12); return; }
    const hot = level >= 3;
    if (three) tone(bus, hz(S.key - 24 + S.walk[bar][b]), t, d * 2.6, 'triangle', 0.34, 0, 900); if (hot && step % 3 === 2) tone(bus, hz(S.key - 12 + S.walk[bar][Math.floor(b)]), t, d * 1.2, 'sawtooth', 0.12, 0, 700);
    if (step === 3 || step === 9) hot ? snare(t) : snap(t);
    if (level >= 2 || step === 0) if (three && (hot || b % 2 === 0)) kick(t, hot ? 0.55 : 0.34);
    if (three || step % 3 === 2 && (level >= 2 || step > 6)) ride(t, three ? 0.045 : 0.03);
    if (!hot) { const f = at(S.riff[bar], 12); if (f && (level >= 2 || n % 96 < 48 || place !== 'hotel')) { const a = tone(bus, f, t, 0.5, S.voice === 'square' ? 'triangle' : S.voice, 0.13); a.connect(echo); tone(echo, f * 4, t, 0.12, 'sine', 0.03); } if (step === 0) for (const k of c.slice(1)) tone(bus, hz(S.key + k), t, d * 11, 'triangle', 0.028, 0, 900, 0.1); }
    else {
      const f = at(S.lead[bar], 12); if (f) { tone(bus, f, t, d * 2.4, 'sawtooth', 0.075, 0, 2600).connect(echo); tone(bus, f * 1.004, t, d * 2.2, 'square', 0.03, 0, 2200); }
      if (step === 0 || step === 5 || (bar % 2 && step === 8)) for (const k of c.slice(1)) tone(bus, hz(S.key + k), t, d * (step ? 1.6 : 2.4), 'sawtooth', 0.05, 0, 2400, 0.01);
      if (level >= 4 && step % 2 === 0) tone(bus, hz(S.key + 24 + c[1 + (step / 2) % 3]), t, d * 1.5, 'triangle', 0.05);
      if (bar === 3 && step > 7) snare(t, 0.07 + (step - 8) * 0.03);
    }
  }
  function schedule(until) { while (next < until) { const S = SONGS[place], step = n % 12, bar = Math.floor(n / 12) % 4; if (step % 3 === 0 && (want > level || step === 0)) level = want; const d = 60 / (level >= 3 ? S.hot : S.bpm) / 3; if (level >= 0 && !still) beat(S, step, bar, next, d); n++; next += d; } }
  function setup(ctx) {
    ac = ctx; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; out = ac.createGain(); out.gain.value = on ? 0.85 : 0; bus = ac.createGain(); bus.gain.value = 0.95; bus.connect(out); out.connect(lim).connect(ac.destination);
    echo = ac.createGain(); echo.gain.value = 0.3; const dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); dl.delayTime.value = 0.31; fb.gain.value = 0.35; lp.type = 'lowpass'; lp.frequency.value = 2600; echo.connect(dl).connect(lp).connect(fb).connect(dl); lp.connect(bus);
    noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const ready = () => ac && on && ac.state === 'running';
  root.Music = {
    wake() { try { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; setup(new A()); timer = setInterval(() => { if (!ready()) return; if (next < ac.currentTime) next = ac.currentTime + 0.05; schedule(ac.currentTime + 0.16); }, 40); } if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch { ac = null; } },
    sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
    set(p, v) { if (p !== place && SONGS[p]) { place = p; n = 0; } want = v; }, get level() { return want; },
    // The theatre's rule: everything stops, tails and all, then starts again on the first beat.
    hush(v) { if (v === still) return; still = v; if (!v) n = 0; if (bus) { bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(v ? 0 : 0.95, ac.currentTime, v ? 0.03 : 0.01); } },
    toggle(v) { on = v; if (out) out.gain.value = v ? 0.85 : 0; },
    tone(f, len, type, vol, to = f, at = 0) { if (ready()) tone(out, f, ac.currentTime + at, len, type, vol, to === f ? 0 : to); },
    hiss(len, vol, cut, type, at = 0) { if (ready()) hiss(out, ac.currentTime + at, len, vol, cut, type); },
    // Tests render a few seconds without a loudspeaker.
    async render(p, v, secs) { const c = new OfflineAudioContext(1, 44100 * secs, 44100), keep = [ac, out, bus, echo, noise, next, n, level, want, place]; setup(c); place = p; want = level = v; next = 0.05; n = 0; schedule(secs); const b = (await c.startRendering()).getChannelData(0); [ac, out, bus, echo, noise, next, n, level, want, place] = keep; return b; }
  };
})(globalThis);
