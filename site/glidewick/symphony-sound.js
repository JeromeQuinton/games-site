// Plays the recorded tune of the Pale Orchard and keeps the ride in step with it. The road never bends: the ride runs up to five parts in a hundred faster or slower until what you see is what you hear, however late the headphones are.
// Without the recording, a plain tune made in code from the same chords plays instead. With no sound at all the ride keeps its own time.
(function (root) {
const Y = root.Symphony, Sound = root.Sound; if (!Y || !Sound) return;
const FILE = 'tune-pale-orchard-63e0c0ee.mp3', REAL = 120.01, GAIN = 1.33, LEADIN = .12, ONSET = .022 /* how far into a beat this recording's drums are struck, measured */, EARLY = 1105, WAIT = 2.5, SEEK = .25, LOST = .7, FULL = Y.BEATS * 60 / Y.BPM;
// The stand-in: chords, a tune and how full the band is, one entry a bar. Its last bar is silence.
const LEAD = ['7...9...', '7...b...', '9...7...', 'b...9...', '7.9.b...', '9.7.9...', '7.9.b.c.', 'b...9...', 'b.b.9.7.', '9.b.c...', 'b.9.7.9.', 'c.b.9...'], full = [1, 1, 1, 2, 2, 2, 3, 3];
const PLAN = Array.from({ length: 40 }, (_, i) => ({ ch: Y.chord(i * 4), lead: i === 39 ? '7.......' : i === 32 ? '7...b...' : LEAD[i % LEAD.length], lv: i === 32 || i === 39 ? 1 : i < 8 ? full[i] : i < 24 ? 3 : 4, roll: i === 31 || i === 38 || i % 8 === 7 ? 1 : 0 })).concat({ ch: 0, lead: '........', lv: 0 }), HOW = PLAN.map(q => q.lv);
Sound.add('symphony', { bpm: Y.BPM, key: 57, sc: [0, 2, 3, 5, 7, 8, 10], voice: 'still', kit: 21, ch: PLAN.slice(8, 16).map(q => q.ch), arp: [0, 4, 7, 9, 7, 4, 2, 4], lead: PLAN.slice(8, 16).map(q => q.lead).join(''), plan: PLAN });
// While the recording plays, the coded tune is counted but not heard, so its beat and chords still guide the lights and the effects.
let muted = null; const mute = v => { if (muted !== v) { muted = v; PLAN.forEach((q, i) => { q.lv = v ? 0 : HOW[i]; }); } };
let gen = 0, buf = null, bad = false, asked = null, skip = 0, live = null, born = -1, rate = 1, off = 0, seeks = 0;
const ctx = () => { const o = Sound.kit.out(); return o ? o.context : null; };
// An MP3's first frame only describes the file, and some players act on it while others don't. Left out, every player starts at the same place.
function first(b) { const i = b[0] === 73 && b[1] === 68 ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, R = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][b[i + 2] >> 4], H = [44100, 48000, 32000][b[i + 2] >> 2 & 3]; if (b[i] !== 255 || !R || !H) throw Error('not a tune'); return [i + Math.floor(144000 * R / H) + (b[i + 2] >> 1 & 1), H]; }
function ready() {
  if (asked) return asked; const mine = gen; bad = false; const O = root.OfflineAudioContext || root.webkitOfflineAudioContext;
  return asked = Promise.resolve().then(() => fetch(FILE)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(a => { const [cut, H] = first(new Uint8Array(a)); skip = LEADIN + EARLY / H + ONSET; return new Promise((ok, no) => { const p = new O(2, 1, H).decodeAudioData(a.slice(cut), ok, no); if (p && p.catch) p.catch(no); }); }).then(b => { if (b.duration < FULL) throw Error('short'); if (mine !== gen) return false; buf = b; return true; }).catch(() => { if (mine === gen) { bad = true; asked = null; } return false; });
}
function stop(tau = .03) { if (!live) return; const { s, g } = live, t = s.context.currentTime; live = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, tau); try { s.stop(t + tau * 6); } catch (e) { } setTimeout(() => { s.disconnect(); g.disconnect(); }, tau * 6000 + 300); }
// at: where the ride is, in seconds. Started ahead by the delay of the headphones, so that it arrives in time.
function play(at) {
  const c = ctx(), t = c.currentTime, zero = t - Sound.lag - at, t0 = Math.max(t + .02, zero), from = t0 - zero; if (from > FULL - .1) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.connect(g); g.connect(Sound.kit.mus()); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(GAIN, t0 + (from > .05 ? .06 : .005)); s.start(t0, skip + from * Y.BPM / REAL); live = { s, g, zero: t0 - from };
}
const heard = () => live ? (ctx().currentTime - live.zero - Sound.lag) : null; // in the ride's seconds: one part in 12,000 off the recording's own, set right each time it starts
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// Once a frame. on: the ride is moving. Returns how fast the ride should run this frame.
function frame(S, C, on, dt = 1 / 60) {
  if (!C || !C.sym || !on) { if (live && !(C && C.sym && S.mode === 'done' && on !== false)) stop(); born = -1; rate = 1; return 1; }
  if (S.mode === 'done') return 1; const c = ctx(), at = (S.x - 1) / Y.V; if (!c || Sound.state !== 'running') { stop(); return rate = 1; } if (born < 0) born = c.currentTime;
  if (!live) { if (!buf) { mute(!bad && c.currentTime - born < WAIT && at < WAIT + 1); if (!asked && !bad) ready(); return rate = 1; } if (muted === false && at > .5 && Y.beatOf(S) % 4 > .4) return rate = 1; /* late, or back from a break: taken up on a bar line */ mute(true); play(at); return rate = 1; }
  mute(true); off = heard() - at; if (off < -SEEK || off > LOST) { seeks++; stop(.015); play(at); off = 0; return rate = 1; } if (off > .045) return rate = 1 + lim(off * .4 / Math.max(dt, .008), .05, 1.4); /* a phone that draws slowly: the ride catches up, so the tune never skips */ return rate = 1 + (Math.abs(off) < .004 ? 0 : lim(off * 1.5, -.05, .05));
}
// The sounds of your own playing, always in the chord underneath. Bells, rings and notes are known a moment ahead, so late headphones hear them on time. A tap can't be known, so with late headphones it is answered by the picture alone.
const hum = (q, len, v, kind = 'triangle') => { if (Sound.state !== 'running') return; const k = Sound.kit, t = Sound.clock, f = 220 * 2 ** ((12 * Math.floor(q / 7) + [0, 2, 3, 5, 7, 8, 10][(q % 7 + 7) % 7]) / 12); k.tone(k.out(), kind, f, t, len, v, 0, 0, .004); };
const bell = o => { const c = Y.chord(o.beat || 0); [c, c + 2, c + 4, c + 7].forEach((q, i) => hum(q + (o.big ? 0 : 7), o.big ? 2.6 : 1.1, .1 - i * .015, i ? 'sine' : 'triangle')); }, ring = o => { const c = Y.chord(o.beat || 0); hum(c + 14, .5, .07, 'sine'); hum(c + 18, .8, .05, 'sine'); };
const soundOf = o => o.t === 'mote' ? Sound.tune(o.note, o.up) : o.t === 'flower' ? bell(o) : o.t === 'hoop' ? ring(o) : 0;
let early = {}; const TOLD = new Set(['mote', 'flower', 'hoop']);
function ahead(S, C, down) {
  const d = Sound.lag; if (d < .03 || Sound.state !== 'running') return; let far = 0; for (const i of near(C, S.x, d)) { const o = C.items[i]; if (!early[i] && !S.got[i] && o.x > S.x && o.x < S.x + C.steady * d) far = Math.max(far, o.x); } if (!far) return;
  const q = Core.copy(S); for (let n = 0; n < 60 && q.x < far + .25 && q.mode === 'run'; n++) { Core.step(q, C, down); q.ev.length = 0; } for (const i of near(C, S.x, d)) if (!early[i] && q.got[i] && !S.got[i] && C.items[i].x <= far) { early[i] = 1; soundOf(C.items[i]); }
}
const near = (C, x, d) => { const l = new Set(); for (let q = x; q <= x + C.steady * d + 8; q += 8) for (const i of Core.near(C, q).items) if (TOLD.has(C.items[i].t)) l.add(i); return l; };
// Everything the rules report. True if the game's own sound should stay out of it.
function on(e, S, C) {
  const [k, a, b] = e; if (k === 'mote' || k === 'bounce') { if (!early[a]) soundOf(C.items[a]); return true; }
  if (k === 'hoop') { const i = Core.near(C, S.x).items.find(i => C.items[i].t === 'hoop' && Math.abs(C.items[i].x - S.x) < .8); if (i != null && !early[i]) ring(C.items[i]); return true; } if (k === 'perfect') { if (Sound.lag < .08) { const c = Y.chord(Y.beatOf(S)); hum(c + 7, .28, .09, 'sawtooth'); hum(c + 11, .3, .07); } return true; }
  return k !== 'fall' && k !== 'stave' ? true : (Sound.lag < .08 && k === 'stave' && hum(Y.chord(Y.beatOf(S)), .5, .06, 'sine'), true);
}
// The unpacked tune is large, so it is let go when the player leaves for the village.
const free = () => { gen++; stop(); buf = null; asked = null; bad = false; };
const begin = () => { stop(); early = {}; born = -1; mute(!bad); ready(); };
root.SymphonySound = { FILE, PLAN, ready, frame, begin, stop, free, ahead, on, heard, get state() { return { live: !!live, bad, ready: !!buf, muted, off, rate, seeks, lag: Sound.lag }; }, get buffer() { return buf && [buf, skip]; }, get landing() { return (156 - Y.END) * 60 / Y.BPM; } };
})(window);
