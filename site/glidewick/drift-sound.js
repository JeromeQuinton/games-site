// Sounds of the drift roads: water that falls upwards, water slides, bridges that drop, islands that move. Load it right after music.js.
// Sound.drift(name) plays one effect. Sound.flow(v) is rushing water, 0 to 1, called every frame. Sound.over(on) turns the music dreamy while the world is upside down.
// Effects go where the game's own effects go, and pitched ones take their notes from the chord of the moment. Nothing is made before it is needed.
// Sound.over needs the one-line change in sound-edits.md (Sound.tap). Without it, it does nothing.
(function (root) {
const Sound = root.Sound; if (!Sound || Sound.drift) return;
const K = Sound.kit, lim = (v, a, b) => v < a ? a : v > b ? b : v;
let ac = null, out = null, noise = null, trim = 1;
// Each effect's level, set by measuring them beside the game's own stick, launch, gust and light.
const LEVEL = { turn: .52, turnback: .62, splash: .57, chute: .7, bridgefall: .57, islerise: .7, isledock: .57, isleup: .68, islesink: .57 };
// Sound is there, awake and switched on. Switching off sets the output's volume to 0.
const ready = () => { if (!K || !K.out || Sound.state !== 'running') return false; out = K.out(); if (!out || !(out.gain.value > 0)) return false; ac = out.context; return true; };
const G = v => { const a = ac.createGain(); a.gain.value = v; return a; }, filter = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
const hush = () => { if (!noise || noise.sampleRate !== ac.sampleRate) { const n = ac.sampleRate * 2.3 | 0, d = (noise = ac.createBuffer(1, n, ac.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return noise; };

// --- Voices ---
// Every one rises for `up` seconds, then falls away and is silent at the end. shape(a, ...) draws that.
const shape = (a, t, len, vol, up) => { vol *= trim; a.gain.value = 0; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + up); a.gain.setValueAtTime(vol, t + up); a.gain.setTargetAtTime(0, t + up, (len - up) / 5); a.gain.linearRampToValueAtTime(0, t + len + .05); };
// Water, air or grit: noise through a filter that moves through the frequencies fs.
function rush(t, len, vol, up, fs, q = .8, type = 'bandpass') {
  const s = ac.createBufferSource(), b = filter(type, fs[0], q), a = ac.createGain(); s.buffer = hush(); s.loop = true; b.frequency.setValueAtTime(fs[0], t); fs.forEach((f, i) => { if (i) b.frequency.exponentialRampToValueAtTime(f, t + len * i / (fs.length - 1)); });
  shape(a, t, len, vol, up); s.connect(b); b.connect(a); a.connect(out); s.onended = () => { s.disconnect(); b.disconnect(); a.disconnect(); }; s.start(t, Math.random() * 2); s.stop(t + len + .06);
}
// A note that slides from f to f2 in the first `slide` seconds.
function glide(type, f, f2, t, len, vol, up, slide = len, cut = 0) {
  const o = ac.createOscillator(), a = ac.createGain(), b = cut ? filter('lowpass', cut, .5) : null; o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + slide);
  shape(a, t, len, vol, up); if (b) { o.connect(b); b.connect(a); } else o.connect(a); a.connect(out); o.onended = () => { o.disconnect(); a.disconnect(); if (b) b.disconnect(); }; o.start(t); o.stop(t + len + .06);
}
// The i-th note of the chord, brought down until a small speaker plays it sweetly.
const note = (i, t, most = 3200) => { let f = K.cn(i, t); while (f > most) f /= 2; return f; };
// A bubble: a short round note that flips upwards, or down.
const bubble = (f, t, vol, bend = 1.7, len = .07) => glide('sine', f, f * bend, t, len, vol, .006);
const chime = (f, t, len, vol) => { glide('sine', f, f, t, len, vol, .003); glide('sine', f * 2.76, f * 2.76, t, len * .3, vol * .22, .002); };
// A plank: two short wooden notes, the knock that starts them, and a little body.
const plank = (t, f, vol) => { glide('sine', f, f * .93, t, .11, vol, .002); glide('sine', f * 2.63, f * 2.5, t, .05, vol * .5, .001); glide('triangle', f * .52, f * .42, t, .09, vol * .55, .002); rush(t, .03, vol * .9, .001, [1900, 1300], 1.2); };
// A stone finding its place.
const stone = (t, f, vol) => { glide('triangle', f, f * .62, t, .15, vol, .003); rush(t, .1, vol * 1.3, .002, [f * 3.4, f * 1.7], 1.1); };

const FX = {
  // The world turns over. Water and a note sweep up together, bubbles overtake them, and the chime settles on the beat.
  turn(t) {
    const w = K.grid(t + .34, 2); rush(t, .52, .5, .3, [420, 1500, 5200], 1.1); glide('sine', note(1, t) / 2, note(4, t), t, .46, .16, .2, .36); glide('triangle', note(0, t) / 2, note(3, t), t, .44, .09, .18, .36);
    for (let i = 0; i < 5; i++) bubble(note(1 + i, t), t + .06 + i * .055, .07 + i * .008); [[4, 0], [6, .05], [8, .1]].forEach(([c, d], i) => chime(note(c, w), w + d, .32 + i * .03, .16 - i * .022)); rush(w, .3, .06, .01, [6500, 8000], .7);
  },
  // Back the right way up: the same thing falling, on to something soft.
  turnback(t) {
    const w = K.grid(t + .34, 2); rush(t, .5, .4, .1, [4600, 1500, 420], 1.1); glide('sine', note(4, t), note(1, t) / 2, t, .46, .15, .06, .36); glide('triangle', note(3, t), note(0, t) / 2, t, .44, .08, .06, .36);
    for (let i = 0; i < 5; i++) bubble(note(5 - i, t), t + .05 + i * .055, .07 - i * .006, .62); [[4, 0], [2, .05], [0, .1]].forEach(([c, d], i) => glide('triangle', note(c, w), note(c, w), w + d, .38, .1 - i * .012, .012)); glide('triangle', 380, 190, w, .16, .1, .006); rush(w, .2, .1, .01, [900, 420], .7);
  },
  splash(t) {
    rush(t, .34, .5, .004, [2600, 1300], .5); rush(t, .5, .16, .02, [5200, 7000], .6); rush(t, .22, .4, .006, [700, 380], .8); glide('triangle', 420, 170, t, .14, .15, .004);
    for (let i = 0; i < 7; i++) bubble(note(3 + (i * 5) % 7, t, 2600), t + .09 + i * .047 + Math.random() * .015, .08 - i * .007, i % 2 ? 1.5 : .75, .055);
  },
  chute(t) {
    rush(t, .9, .42, .3, [500, 2300, 1100], .8); rush(t, .8, .12, .22, [3800, 6200, 3600], .7); glide('triangle', note(0, t) / 2, note(3, t) / 2, t, .7, .13, .12, .55); glide('sine', note(2, t), note(4, t), t + .08, .5, .06, .1, .4);
    for (let i = 0; i < 9; i++) bubble(note(1 + (i * 2) % 5, t), t + .1 + i * .08 + Math.random() * .025, .09 - Math.abs(i - 3) * .008, 1.6, .06);
  },
  bridgefall(t) {
    [[0, 610, .24], [.1, 480, .21], [.19, 700, .19], [.33, 540, .2], [.52, 400, .17]].forEach(([d, f, v]) => plank(t + d + Math.random() * .012, f * (.97 + Math.random() * .06), v));
    [[.06, 900], [.26, 820], [.43, 760], [.6, 640], [.67, 560]].forEach(([d, f]) => plank(t + d, f, .055)); rush(t, .3, .1, .01, [900, 500], .8);
  },
  // Low enough to feel on headphones; the grit and the stones carry it on a phone.
  islerise(t) {
    rush(t, 1.2, .34, .5, [190, 320, 240], .7, 'lowpass'); rush(t, 1.1, .5, .5, [420, 760, 560], 1); for (let i = 0; i < 9; i++) rush(t + .05 + i * .085, .1, .1 + .012 * i, .02, [700 + (i % 3) * 260, 520], 1.6);
    glide('triangle', note(0, t) / 4, note(0, t) / 2, t, 1.05, .15, .55, .9); glide('sawtooth', note(2, t) / 4, note(2, t) / 2, t, 1, .05, .5, .9, 1400);
    [[.62, 430, .15], [.76, 520, .12], [.88, 360, .17], [1.02, 330, .2]].forEach(([d, f, v]) => stone(t + d, f, v)); const w = t + 1.02; [0, 2, 4].forEach(c => glide('triangle', note(c, w) / 2, note(c, w) / 2, w, .3, .05, .02));
  },
  // The thunk is 0.9 seconds after the call.
  isledock(t) {
    rush(t, .95, .16, .4, [900, 620, 340], .9); glide('sine', note(2, t), note(1, t) / 2 * 1.0001, t, .95, .07, .3, .85); const w = t + .9;
    plank(w, 410, .2); glide('triangle', 340, 170, w, .2, .26, .004); rush(w, .16, .22, .004, [950, 380], .7); [0, 2].forEach(c => glide('triangle', note(c, w) / 2, note(c, w) / 2, w, .32, .07, .012)); plank(w + .11, 520, .05);
  },
  isleup(t) {
    rush(t, 1.5, .2, .9, [420, 900, 1900], .9); [[0, 0], [2, .16], [3, .34], [4, .54], [6, .76]].forEach(([c, d], i) => { const f = note(c, t + d); glide('triangle', f * .94, f, t + d, 1.45 - d, .085, .8 - d * .6, .3); glide('sine', f * 1.004, f * 1.004, t + d, 1.45 - d, .05, .85 - d * .6); });
  },
  islesink(t) {
    const f = note(2, t) / 2, g = note(0, t) / 2; glide('triangle', f, g * .75, t, .7, .24, .09, .62); glide('sawtooth', f * 1.006, g * .752, t, .66, .1, .11, .62, 1100); glide('sine', f * 2, g * 1.5, t, .5, .07, .08, .5); rush(t, .65, .24, .12, [620, 330], 1.2);
  }
};
const recent = {};
Sound.drift = name => { if (!Object.prototype.hasOwnProperty.call(FX, name) || !ready()) return; const t = ac.currentTime; if (t - (recent[name] === undefined ? -1 : recent[name]) < .05) return; recent[name] = t; trim = LEVEL[name]; FX[name](t); };

// --- Rushing water ---
// One noise, heard three ways: a low push, a body that wanders as water does, and spray that comes in with speed. Volumes move only when v has really changed.
let F = null, was = 0;
function spring() {
  const s = ac.createBufferSource(), low = filter('bandpass', 380, .7), mid = filter('bandpass', 900, .8), top = filter('highpass', 3600, .5), a = G(.5), b = G(1), c = G(0), all = G(0), l1 = ac.createOscillator(), l2 = ac.createOscillator(), d1 = G(230), d2 = G(.16); s.buffer = hush(); s.loop = true;
  s.connect(low); low.connect(a); a.connect(all); s.connect(mid); mid.connect(b); b.connect(all); s.connect(top); top.connect(c); c.connect(all); all.connect(out);
  l1.frequency.value = .83; l2.frequency.value = 2.3; l1.connect(d1); d1.connect(mid.frequency); l2.connect(d2); d2.connect(b.gain); const nodes = [s, low, mid, top, a, b, c, all, l1, l2, d1, d2]; s.onended = () => { for (const n of nodes) n.disconnect(); };
  s.start(ac.currentTime, Math.random() * 2); l1.start(); l2.start(); return { s, l1, l2, mid, c, all };
}
function dry() { const f = F, t = f.all.context.currentTime; F = null; was = 0; f.all.gain.cancelScheduledValues(t); f.all.gain.setTargetAtTime(0, t, .06); f.s.stop(t + .8); f.l1.stop(t + .8); f.l2.stop(t + .8); }
Sound.flow = v => {
  v = v > 0 ? v < 1 ? +v : 1 : 0; if (v < .01) { if (F) dry(); return; } if (!ready()) { if (F) dry(); return; }
  if (F && F.all.context !== ac) F = null; if (!F) { F = spring(); was = 0; } if (v - was < .02 && was - v < .02) return; was = v; const t = ac.currentTime;
  F.all.gain.setTargetAtTime(.135 * Math.pow(v, .8), t, .08); F.mid.frequency.setTargetAtTime(700 + 900 * v, t, .12); F.c.gain.setTargetAtTime(.32 * v, t, .1);
};

// --- Upside-down music ---
// The music's own path is never cut. While it is on, this adds the music's exact opposite, which cancels it, and a changed copy in its place: lighter below, slowly turning, a little out of tune with itself, and echoing. At volume 0 nothing is left of it.
let O = null; const FADE = .4;
function flip(from) {
  const t = ac.currentTime, all = G(0), inv = G(-1), shelf = filter('lowshelf', 260, 1), straight = G(.55), turned = G(.5), wob = ac.createDelay(.1), wobG = G(.42), dl = ac.createDelay(1), fb = G(.38), lp = filter('lowpass', 2800, .3), hp = filter('highpass', 420, .3), wet = G(.34), l1 = ac.createOscillator(), l2 = ac.createOscillator(), d1 = G(420), d2 = G(.0024), ring = [];
  shelf.gain.value = -5; from.connect(inv); inv.connect(all); from.connect(shelf); shelf.connect(straight); straight.connect(all); let at = shelf; for (let i = 0; i < 4; i++) { const p = filter('allpass', 850, .6); at.connect(p); d1.connect(p.frequency); ring.push(p); at = p; } at.connect(turned); turned.connect(all);
  wob.delayTime.value = .019; shelf.connect(wob); wob.connect(wobG); wobG.connect(all); dl.delayTime.value = .29; wob.connect(hp); hp.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(all); all.connect(out);
  l1.frequency.value = .31; l2.frequency.value = .74; l1.connect(d1); l2.connect(d2); d2.connect(wob.delayTime); l1.start(t); l2.start(t); all.gain.setValueAtTime(0, t); all.gain.linearRampToValueAtTime(1, t + FADE);
  const nodes = [all, inv, shelf, straight, turned, wob, wobG, dl, fb, lp, hp, wet, l1, l2, d1, d2, ...ring]; l1.onended = () => { for (const n of [inv, shelf]) try { from.disconnect(n); } catch (e) { } for (const n of nodes) n.disconnect(); }; return { all, l1, l2, t };
}
Sound.over = on => {
  if (!on) { if (!O) return; const o = O, t = o.all.context.currentTime, g = o.all.gain; O = null; g.cancelScheduledValues(t); g.setValueAtTime(lim((t - o.t) / FADE, 0, 1), t); g.linearRampToValueAtTime(0, t + FADE); o.l1.stop(t + FADE + .1); o.l2.stop(t + FADE + .1); return; }
  if (O || typeof Sound.tap !== 'function' || !ready()) return; const from = Sound.tap(); if (from) O = flip(from);
};
})(globalThis);
