// All music and sounds are made here from plain waves; there are no audio files. 128 beats a minute, four bars, looping.
(function (root) {
let ac, out, musicBus, echo, duckTo = .55, on = true, level = 0, next = 0, n = 0, timer, noise, trend = 0, last = 0, key = 0;
const S16 = 60 / 128 / 4, hz = m => 440 * 2 ** ((m - 69) / 12);
const ROOTS = [38, 34, 41, 36], CHORDS = [[62, 65, 69, 74], [62, 65, 70, 74], [60, 65, 69, 72], [60, 64, 67, 72]], ARP = [0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 2, 1, 3, 1, 2, 3];
const LEAD1 = [74, 0, 0, 77, 0, 0, 76, 0, 74, 0, 72, 0, 69, 0, 0, 0, 70, 0, 0, 74, 0, 0, 72, 0, 70, 0, 69, 0, 65, 0, 67, 0, 69, 0, 0, 72, 0, 0, 77, 0, 76, 0, 77, 0, 81, 0, 0, 0, 79, 0, 0, 76, 0, 0, 72, 0, 76, 0, 79, 0, 76, 0, 72, 0];
// Kettle Peak has its own tune: a busier bass, a skipping beat and a cheekier melody over the same chords.
const LEAD2 = [74, 0, 74, 77, 0, 74, 0, 81, 0, 79, 0, 77, 0, 74, 0, 0, 70, 0, 70, 74, 0, 77, 0, 82, 0, 81, 0, 77, 0, 74, 0, 0, 72, 0, 72, 77, 0, 81, 0, 84, 0, 81, 0, 77, 0, 76, 0, 0, 76, 0, 79, 0, 76, 0, 72, 0, 79, 81, 79, 76, 0, 73, 0, 0], ARP2 = [0, 0, 2, 0, 3, 0, 2, 1, 0, 0, 2, 0, 3, 2, 1, 2]; let song = 0;
// The Webwood: a light, plucked tune that keeps stepping sideways.
const LEAD3 = [69, 0, 74, 0, 0, 76, 77, 0, 0, 76, 0, 74, 0, 0, 72, 0, 70, 0, 74, 0, 0, 76, 77, 0, 0, 82, 0, 81, 0, 0, 77, 0, 72, 0, 77, 0, 0, 79, 81, 0, 0, 84, 0, 81, 0, 0, 79, 0, 76, 0, 79, 0, 0, 81, 79, 0, 76, 0, 73, 0, 76, 0, 0, 0], ARP3 = [0, 2, 3, 0, 2, 3, 1, 2, 0, 2, 3, 0, 2, 3, 2, 1], ARPS = [ARP, ARP2, ARP3], LEADS = [LEAD1, LEAD2, LEAD3];
function tone(bus, type, f, t, len, vol, f2, cut) {
  const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(vol, t + .005); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); q.connect(a); } else o.connect(a); a.connect(bus); o.start(t); o.stop(t + len + .02);
}
function hiss(bus, t, len, vol, cut, type = 'highpass') { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = cut; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q); q.connect(a); a.connect(bus); s.start(t, Math.random() * .4, len + .05); }
function schedule() {
  if (!ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .06;
  while (next < ac.currentTime + .16) {
    const i = n % 64, bar = i >> 4, s = i % 16, b = musicBus, hz = m => 440 * 2 ** ((m + key - 69) / 12);
    if (level) {
      if (s === 0) CHORDS[bar].slice(0, 3).forEach((m, i) => { const o = ac.createOscillator(), a = ac.createGain(), q = ac.createBiquadFilter(); o.type = 'sawtooth'; o.detune.value = (i - 1) * 7; o.frequency.value = hz(m - 12); q.type = 'lowpass'; q.frequency.setValueAtTime(380, next); q.frequency.linearRampToValueAtTime(600 + level * 320, next + S16 * 14); a.gain.setValueAtTime(.0001, next); a.gain.linearRampToValueAtTime(.045, next + .25); a.gain.linearRampToValueAtTime(.0001, next + S16 * 16.5); o.connect(q); q.connect(a); a.connect(b); o.start(next); o.stop(next + S16 * 17); });
      tone(b, 'square', hz(CHORDS[bar][ARPS[song][s]] + (level > 2 && s % 4 === 3 ? 12 : 0)), next, .13, .05, 0, 900 + level * 500);
      if (song === 2 ? s % 8 === 0 || s % 8 === 5 || s === 14 : song ? s % 8 === 0 || s % 8 === 3 || s % 8 === 6 : s % 4 === 2 || (level > 1 && s % 4 === 3)) tone(b, 'sawtooth', hz(ROOTS[bar]), next, .16, .17, 0, 420);
      if (level > 1) { if (s % 4 === 0) tone(b, 'sine', 150, next, .2, .5, 42); if (s % 4 === 2) hiss(b, next, .05, .11, 7000); if (song && (s === 7 || s === 15 || s === 10)) tone(b, 'triangle', 520 - s * 12, next, .07, .12, 300); if (s === 4 || s === 12) hiss(b, next, .14, .16, 1700, 'bandpass'); }
      const LEAD = LEADS[song]; if (level > 2 && LEAD[i]) { tone(b, 'triangle', hz(LEAD[i]), next, .3, .15); tone(echo, 'triangle', hz(LEAD[i]), next, .2, .07); tone(b, 'square', hz(LEAD[i]), next, .16, .035, 0, 2400); }
      if (level > 3) { hiss(b, next, .025, .05, 9000); if (s % 2 === 0) tone(b, 'sawtooth', hz(ROOTS[bar] - 12), next, .1, .15, 0, 700); }
    }
    n++; next += S16;
  }
}
const SCALE = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89];
// Weight: a sub drop, a crunch, and the music ducking out of the way.
const boom = (t, v = .6, len = .5) => { tone(out, 'sine', 150, t, len, v, 28); tone(out, 'triangle', 90, t, len * .6, v * .5, 36); hiss(out, t, len * .7, v * .6, 650, 'lowpass'); hiss(out, t, .05, v * .35, 2600); duck(t, .12, len); };
const duck = (t, to, len) => { const p = musicBus.gain; p.cancelScheduledValues(t); p.setValueAtTime(to, t); p.linearRampToValueAtTime(duckTo, t + len); };
const FX = {
  rush: t => { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; q.type = 'bandpass'; q.frequency.setValueAtTime(260, t); q.frequency.exponentialRampToValueAtTime(3000, t + 3.4); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.16, t + 3.3); a.gain.linearRampToValueAtTime(.0001, t + 3.5); s.connect(q); q.connect(a); a.connect(out); s.start(t); s.stop(t + 3.6); for (let i = 0; i < 14; i++) tone(out, 'sine', 130, t + i * .234, .1, .1 + i * .02, 60); },
  lamp: t => { const m = [69, 72, 74, 77, 81, 84, 86][FX.n++ % 7]; tone(out, 'sine', hz(m), t, .5, .13); tone(echo, 'sine', hz(m), t, .3, .16); }, n: 0,
  place: t => { tone(out, 'sine', 170, t, .16, .55, 45); hiss(out, t, .07, .2, 900, 'lowpass'); tone(out, 'triangle', 587, t, .1, .15, 880); },
  upgrade: t => [62, 69, 74, 81].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .06, .22, .2)),
  tick: t => tone(out, 'triangle', 1100, t, .03, .05, 700), clank: t => tone(out, 'square', 2100, t, .03, .025, 1700),
  thud: t => { tone(out, 'sine', 130, t, .14, .4, 45); hiss(out, t, .06, .14, 700, 'lowpass'); },
  bite: t => hiss(out, t, .035, .07, 1800, 'bandpass'), coin: t => { tone(out, 'square', 1318, t, .05, .035); tone(out, 'square', 1760, t + .05, .12, .035); },
  stone: t => { tone(out, 'sawtooth', 200, t, .35, .22, 55, 900); hiss(out, t, .3, .2, 900, 'lowpass'); tone(out, 'triangle', hz(50), t, .5, .25); },
  smash: t => { hiss(out, t, .3, .35, 1200, 'lowpass'); tone(out, 'sine', 100, t, .25, .4, 35); },
  rockfall: t => { boom(t, .95, .9); [62, 69, 74, 77, 81].forEach((m, i) => tone(echo, 'sawtooth', hz(m), t + i * .05, .35, .07, 0, 2600)); for (let i = 0; i < 7; i++) { hiss(out, t + i * .07, .28, .3, 500 + i * 90, 'lowpass'); tone(out, 'sine', 120 - i * 8, t + i * .07, .25, .35, 32); } },
  bump: t => { tone(out, 'sine', 210, t, .11, .4, 60); tone(out, 'square', 520, t, .05, .06, 240); },
  split: t => { hiss(out, t, .12, .25, 1500, 'bandpass'); tone(out, 'sine', 160, t, .12, .3, 60); }, prick: t => tone(out, 'square', 900, t, .06, .06, 300), chime: t => { tone(out, 'sine', hz(81), t, .7, .16); tone(out, 'sine', hz(81) * 2.76, t, .25, .05); },
  rumble: t => { for (let i = 0; i < 3; i++) { tone(out, 'sine', 95 - i * 12, t + i * .06, .22, .4, 34); hiss(out, t + i * .06, .14, .2, 420, 'lowpass'); } },
  pull: t => { tone(out, 'triangle', 300, t, .16, .22, 900); hiss(out, t, .1, .12, 2400, 'bandpass'); tone(out, 'sine', 420, t + .12, .1, .2, 180); },
  thrum: t => { tone(out, 'sine', 120, t, .13, .3, 60); hiss(out, t, .03, .06, 1200, 'bandpass'); },
  webwarn: t => [81, 82, 84, 85, 87].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .07, .1, .1)), web: t => { hiss(out, t, .3, .14, 3200, 'bandpass'); [74, 81, 86, 93].forEach((m, i) => { tone(out, 'triangle', hz(m), t + i * .035, .5, .12); tone(echo, 'sine', hz(m), t + i * .035, .3, .1); }); },
  torn: t => { hiss(out, t, .22, .3, 2400, 'bandpass'); [93, 86, 81, 74].forEach((m, i) => tone(out, 'square', hz(m), t + i * .03, .08, .05, hz(m - 7))); }, caught: t => { tone(out, 'triangle', 220, t, .28, .3, 110); tone(out, 'sine', 330, t + .06, .2, .16, 200); }, swing: t => tone(out, 'sine', 300, t, .24, .2, 720),
  dangle: t => { tone(out, 'sine', 700, t, .18, .18, 260); tone(out, 'sine', 260, t + .18, .16, .16, 620); }, beam: t => { [86, 93].forEach((m, i) => { tone(out, 'sine', hz(m), t + i * .05, .3, .1); tone(echo, 'sine', hz(m), t + i * .05, .2, .08); }); },
  roll: t => { hiss(out, t, .3, .16, 260, 'lowpass'); tone(out, 'triangle', 105, t, .24, .2, 70); }, shove: t => { hiss(out, t, .32, .4, 500, 'bandpass'); tone(out, 'sine', 120, t + .1, .3, .6, 40); },
  kick: t => { tone(out, 'sine', 240, t, .16, .55, 48); hiss(out, t, .07, .25, 1500, 'bandpass'); tone(out, 'triangle', 330, t + .04, .22, .18, 1100); },
  flood: t => { duck(t, .2, 1); for (let i = 0; i < 6; i++) hiss(out, t + i * .1, .55, .3, 2600 - i * 380, 'bandpass'); hiss(out, t, 1, .3, 500, 'lowpass'); [81, 77, 74, 69, 65, 62].forEach((m, i) => tone(echo, 'sine', hz(m), t + i * .07, .3, .13)); },
  song: t => { boom(t, .8, .8); [38, 45, 50, 57, 62, 65, 69, 74].forEach((m, i) => { tone(out, 'sawtooth', hz(m), t + i * .02, 1.1, .07, 0, 1300); tone(echo, 'triangle', hz(m + 12), t + i * .06, .4, .09); }); },
  steamwarn: t => { for (let i = 0; i < 9; i++) tone(out, 'sine', 170 + i * 22, t + i * .11, .09, .2, 120); tone(out, 'sine', hz(86), t + .3, 1.2, .05, hz(98)); },
  steam: t => { duck(t, .3, .7); hiss(out, t, .55, .5, 2600, 'bandpass'); hiss(out, t, .55, .4, 700, 'lowpass'); tone(out, 'sine', 110, t, .5, .6, 34); [98, 101].forEach(m => tone(out, 'triangle', hz(m), t, .55, .07, hz(m + 5))); },
  cook: t => { hiss(out, t, .5, .3, 5200); [62, 69, 74, 81].forEach((m, i) => tone(echo, 'sawtooth', hz(m), t + i * .04, .3, .07, 0, 2400)); },
  fizz: t => { hiss(out, t, .16, .3, 3400); [93, 98, 101].forEach((m, i) => tone(out, 'square', hz(m), t + i * .03, .08, .05, hz(m - 12))); tone(out, 'sine', 200, t, .16, .35, 50); },
  bug: t => [86, 89, 93, 89, 93, 98].forEach((m, i) => { tone(out, 'triangle', hz(m), t + i * .06, .12, .16); tone(echo, 'sine', hz(m), t + i * .06, .12, .12); }),
  meet: t => [62, 66, 69, 74, 78, 81].forEach((m, i) => { tone(out, 'triangle', hz(m), t + i * .07, .3, .2); tone(echo, 'sine', hz(m), t + i * .07, .2, .1); }),
  ring: t => { tone(out, 'sine', hz(74), t, .9, .2); tone(out, 'sine', hz(74) * 2.76, t, .4, .07); }, leak: t => { tone(out, 'sawtooth', 330, t, .5, .22, 80, 1500); },
  wave: t => [50, 57, 62].forEach((m, i) => tone(out, 'sawtooth', hz(m), t + i * .1, .3, .14, 0, 1400)), clear: t => [69, 72, 77, 81].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .08, .25, .18)),
  slam: t => { boom(t, .85, .6); [38, 50, 57, 62, 69].forEach((m, i) => { tone(out, 'sawtooth', hz(m), t, .5, .09, 0, 1500); tone(echo, 'triangle', hz(m + 12), t + .02 * i, .25, .12); }); }, carve: t => [0, .09, .18].forEach((d, i) => { hiss(out, t + d, .06, .2, 2600, 'bandpass'); tone(out, 'triangle', hz(74 + i * 5), t + d, .16, .18); }),
  windwarn: t => { hiss(out, t, .6, .14, 700, 'bandpass'); tone(out, 'sine', hz(74), t, .5, .1, hz(81)); }, gust: t => { for (let i = 0; i < 4; i++) hiss(out, t + i * .1, .4, .24, 500 + i * 330, 'bandpass'); }, freeze: t => [98, 93, 86].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .04, .2, .12)), thaw: t => { hiss(out, t, .12, .2, 3200); [81, 86, 93].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .04, .16, .14)); },
  drive: t => { for (let i = 0; i < 6; i++) tone(out, 'sawtooth', hz(50 + i * 5), t + i * .045, .16, .13, 0, 2200); }, burn: t => { hiss(out, t, .07, .07, 1300, 'bandpass'); }, mend: t => tone(out, 'sine', hz(86), t, .16, .07, hz(91)), hop: t => tone(out, 'sine', 260, t, .14, .2, 620), breath: t => { hiss(out, t, .7, .35, 1500, 'bandpass'); [93, 86, 81].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .05, .3, .14)); },
  aim: t => tone(out, 'sawtooth', 90, t, 1.2, .16, 420, 1200), won: t => [62, 65, 69, 74, 77, 81, 86].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .1, .5, .22)), lost: t => [62, 58, 55, 50].forEach((m, i) => tone(out, 'triangle', hz(m), t + i * .18, .45, .25)), no: t => tone(out, 'square', 150, t, .1, .06, 110)
};
const recent = {};
root.Sound = {
  wake() { if (!ac) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return; ac = new C(); const lim = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = on ? .8 : 0; musicBus = ac.createGain(); musicBus.gain.value = .55; musicBus.connect(out); echo = ac.createGain(); echo.gain.value = .45; { const d = ac.createDelay(1), f = ac.createGain(), q = ac.createBiquadFilter(); d.delayTime.value = 60 / 128 * .75; f.gain.value = .42; q.type = 'lowpass'; q.frequency.value = 2100; echo.connect(d); d.connect(q); q.connect(f); f.connect(d); q.connect(out); } out.connect(lim); lim.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(schedule, 40); } if (ac.state !== 'running') ac.resume().catch(() => {}); },
  sync() { n = 0; }, sleep() { if (ac) ac.suspend().catch(() => {}); },
  music(v) { level = v; }, tune(v, k = 0) { key = v; song = k; }, get level() { return level; },
  toggle(v) { on = v; if (out) out.gain.value = on ? .8 : 0; },
  play(name, late) { if (!ac || !on) return; if (ac.state !== 'running') { if (!late) ac.resume().then(() => this.play(name, true)).catch(() => {}); return; } const t = ac.currentTime; if (t - (recent[name] || -1) < .045) return; recent[name] = t; FX[name](t); },
  // Each knock-off plays the next note up; a pause of over a second starts again from the bottom.
  off(chain) { if (!ac || ac.state !== 'running' || !on) return; const t = ac.currentTime; trend = t - last > 1.1 ? 0 : Math.min(SCALE.length - 1, trend + 1); last = t; const f = hz(SCALE[trend]); tone(out, 'triangle', f, t, .28, .3); tone(out, 'square', f * 2, t, .1, .04 + .01 * Math.min(5, chain));
    if (chain > 1) { const c = Math.min(6, chain); tone(out, 'sine', 170, t, .2 + c * .03, .3 + c * .05, 38); hiss(out, t, .08 + c * .03, .08 + c * .03, 1400, 'bandpass'); }   // each step of a tumble hits harder
    if (chain > 1) tone(echo, 'triangle', f * 2, t, .16, .06 + .03 * Math.min(5, chain)); if (chain > 3) duck(t, .25, .3);
    if (chain > 2) [0, 4, 7].forEach((k, i) => tone(out, 'sawtooth', hz([62, 65, 67, 69][Math.min(3, chain - 3)] + (k === 4 ? 3 : k)), t + i * .015, .35, .07, 0, 2200)); }
};
})(globalThis);
