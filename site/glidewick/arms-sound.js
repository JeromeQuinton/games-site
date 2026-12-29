// Sounds of the weapons and shadows. Load it right after music.js. Sound.arms(name, n) plays one; Sound.blaze(on) is the Starfire's roar, called every frame.
// Pitched ones take their notes from the chord of the moment, so a string of hits plays a tune.
(function (root) {
const Sound = root.Sound; if (!Sound || Sound.arms) return; const K = Sound.kit; let ac = null, out = null, noise = null, trim = 1;
const LEVEL = { take1: .36, take2: .36, take3: .32, shoot: .3, drop: .36, thunder: .27, free: .38, struck: .42, glance: .42, burnt: .4, lost: .5, out: .4, lamp: .32 };
const ready = () => { if (!K || !K.out || Sound.state !== 'running') return false; out = K.out(); if (!out || !(out.gain.value > 0)) return false; ac = out.context; return true; };
const filter = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
const hiss = () => { if (!noise || noise.sampleRate !== ac.sampleRate) { const n = ac.sampleRate * 1.7 | 0, d = (noise = ac.createBuffer(1, n, ac.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return noise; };
const shape = (a, t, len, vol, up) => { vol *= trim; a.gain.value = 0; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + up); a.gain.setTargetAtTime(0, t + up, (len - up) / 5); a.gain.linearRampToValueAtTime(0, t + len + .05); };
function rush(t, len, vol, up, fs, q = .8, type = 'bandpass') { const s = ac.createBufferSource(), b = filter(type, fs[0], q), a = ac.createGain(); s.buffer = hiss(); s.loop = true; b.frequency.setValueAtTime(fs[0], t); fs.forEach((f, i) => { if (i) b.frequency.exponentialRampToValueAtTime(f, t + len * i / (fs.length - 1)); }); shape(a, t, len, vol, up); s.connect(b); b.connect(a); a.connect(out); s.onended = () => { s.disconnect(); b.disconnect(); a.disconnect(); }; s.start(t, Math.random()); s.stop(t + len + .06); }
function glide(type, f, f2, t, len, vol, up, slide = len, cut = 0) { const o = ac.createOscillator(), a = ac.createGain(), b = cut ? filter('lowpass', cut, .5) : null; o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + slide); shape(a, t, len, vol, up); if (b) { o.connect(b); b.connect(a); } else o.connect(a); a.connect(out); o.onended = () => { o.disconnect(); a.disconnect(); if (b) b.disconnect(); }; o.start(t); o.stop(t + len + .06); }
const note = (i, t, most = 3200) => { let f = K.cn(i, t); while (f > most) f /= 2; return f; }, chime = (f, t, len, vol) => { glide('sine', f, f, t, len, vol, .003); glide('sine', f * 2.76, f * 2.76, t, len * .3, vol * .22, .002); };
const rise = (t, from) => { [0, 1, 2, 4].forEach((c, i) => chime(note(c + from, t), t + i * .06, .5, .2 - i * .02)); rush(t, .4, .16, .2, [900, 5200], .7); };
const FX = {
  take1(t) { rise(t, 3); }, take2(t) { rise(t, 2); rush(t, .6, .3, .2, [300, 1400], .7); }, take3(t) { rise(t, 1); chime(note(0, t) / 2, t + .2, 1.1, .3); },
  shoot(t) { glide('triangle', 880, 240, t, .16, .34, .002, .1); rush(t, .22, .36, .003, [5200, 1600], 1.1); glide('sine', note(4, t), note(4, t), t, .2, .09, .003); },
  drop(t) { glide('sine', 900, 180, t, .22, .2, .02); rush(t, .22, .2, .1, [2600, 700], .8); },
  thunder(t) { glide('sine', 150, 46, t, .5, .75, .002, .25); rush(t, .45, .6, .002, [1600, 260], .6); rush(t + .03, .7, .28, .01, [420, 160], .7); const f = note(0, t) / 2; [[1, .3], [2.4, .16], [3.9, .09]].forEach(([m, v]) => glide('sine', f * m, f * m, t, 1.2 / m + .3, v, .002)); },
  free(t, n) { chime(note(2 + n, t), t, .34, .26); chime(note(4 + n, t), t + .055, .3, .16); rush(t, .18, .26, .002, [900, 3400], .9); glide('triangle', 260, 520, t, .1, .2, .002); },
  struck(t) { glide('square', 320, 130, t, .13, .16, .002, .1, 1500); rush(t, .13, .4, .001, [1800, 500], .9); },
  glance(t) { chime(2350, t, .2, .14); chime(3170, t + .015, .16, .1); rush(t, .06, .2, .001, [5200, 3800], 1.4); },
  burnt(t) { rush(t, .24, .4, .004, [2200, 600], .8); for (let i = 0; i < 4; i++) rush(t + i * .035, .03, .24, .001, [3800 - i * 500, 1800], 1.8); },
  lost(t) { [3, 2, 0].forEach((c, i) => glide('triangle', note(c, t) / 2, note(c, t) / 2 * .94, t + i * .08, .3, .24, .004)); rush(t, .3, .4, .002, [3200, 700], .8); chime(1900, t, .3, .1); },
  out(t) { glide('sine', note(2, t), note(0, t), t, .35, .2, .01, .3); rush(t, .4, .1, .04, [1400, 500], .7); },
  lamp(t, n) { const w = K.grid(t, 2); FX.thunder(t); for (let i = 0; i < 4 + n * 2; i++) chime(note(i, w), w + i * .055, .7, .22 - i * .012); glide('sawtooth', 260, 70, t, .8, .12, .03, .7, 900); } };
Sound.armsKit = { FX, LEVEL, chime, note, glide, rush, rise };
const recent = {};
Sound.arms = (name, n = 1) => { if (!Object.prototype.hasOwnProperty.call(FX, name) || !ready()) return; const t = ac.currentTime; if (t - (recent[name] || -1) < .045) return; recent[name] = t; trim = LEVEL[name]; FX[name](t, n); };
let F = null; Sound.blaze = on => {
  if (!on) { if (F) { const f = F, t = f.a.context.currentTime; F = null; f.a.gain.setTargetAtTime(0, t, .05); f.s.stop(t + .4); f.l.stop(t + .4); } return; } if (F || !ready()) return;
  const s = ac.createBufferSource(), low = filter('lowpass', 620, .6), hi = filter('bandpass', 2600, .7), a = ac.createGain(), h = ac.createGain(), l = ac.createOscillator(), d = ac.createGain(); s.buffer = hiss(); s.loop = true; h.gain.value = .3; a.gain.value = 0; l.frequency.value = 13; d.gain.value = 190; l.connect(d); d.connect(low.frequency); s.connect(low); low.connect(a); s.connect(hi); hi.connect(h); h.connect(a); a.connect(out); a.gain.setTargetAtTime(.2, ac.currentTime, .04); s.onended = () => { for (const n of [s, low, hi, a, h, l, d]) n.disconnect(); }; s.start(); l.start(); F = { a, s, l }; };
})(globalThis);
