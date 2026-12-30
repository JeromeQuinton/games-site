// All music and sounds are made here; there are no audio files. 128 beats a minute, the same beat the rules use.
// Instruments are carved once into short buffers and then only played back, which is lighter on a phone than live oscillators.
(function (root) {
let ac, master, out, musicBus, under, final, hush, left, right, echo, noise, timer, on = true, level = 0, next = 0, n = 0, run = null, ends = 10, asleep = false, apart = false;
const BEAT = 60 / 128, S16 = BEAT / 4, REST = .17, RATE = 24000, hz = m => 440 * 2 ** ((m - 69) / 12), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- instruments ----------
const fill = (sec, f) => { const a = new Float32Array(Math.ceil(sec * RATE)); f(a); return a; };
// Struck wood and metal: a few ringing notes that each fade at their own pace, plus the knock of the stick.
const struck = (sec, modes, knock = .1) => f => fill(sec, a => {
  for (const [ratio, amp, fade] of modes) { const w = 2 * Math.PI * f * ratio / RATE; if (w > 2.9) continue; const c = 2 * Math.cos(w), d = Math.exp(-1 / (fade * RATE)); let p = 0, q = Math.sin(w), e = amp; for (let i = 1; i < a.length; i++) { a[i] += q * e; const r = c * q - p; p = q; q = r; e *= d; } }
  let low = 0; for (let i = 0; i < RATE * .012; i++) { low += ((Math.random() * 2 - 1) - low) * .5; a[i] += low * knock * (1 - i / (RATE * .012)); }
});
// Plucked string: a burst of noise going round a loop. It reports the pitch it really has.
const plucked = (sec, keep, soft) => f => { const P = Math.max(2, Math.floor(RATE / f - .5)); const a = fill(sec, a => { let low = 0; for (let i = 0; i <= P; i++) { low += ((Math.random() * 2 - 1) - low) * soft; a[i] = low; } let mean = 0; for (let i = 0; i <= P; i++) mean += a[i] / (P + 1); for (let i = 0; i <= P; i++) a[i] -= mean; for (let i = P + 1; i < a.length; i++) a[i] = keep * .5 * (a[i - P] + a[i - P - 1]); }); a.f = RATE / (P + .5); return a; };
// Blown, squeezed and bowed: one wave shape read over and over with a slow wobble and a little breath.
const held = (parts, { wob = .004, speed = 5.2, breath = 0, rise = .04, pair = 0 } = {}) => f => fill(1.9, a => {
  const N = 1024, w = new Float32Array(N + 1); parts.forEach((v, k) => { if (f * (k + 1) < RATE * .45) for (let i = 0; i <= N; i++) w[i] += v * Math.sin(2 * Math.PI * (k + 1) * i / N); });
  let p = 0, q = 300, low = 0; const at = p => { const i = p | 0; return w[i] + (w[i + 1] - w[i]) * (p - i); };
  let s = 0, puff = 0; for (let i = 0; i < a.length; i++) { if (i % 48 === 0) { const t = i / RATE; s = f * N / RATE * (1 + wob * Math.min(1, t * 3) * Math.sin(2 * Math.PI * speed * t)); puff = breath * (1 + 2 * Math.exp(-t * 18)); } p += s; if (p >= N) p -= N; let y = at(p); if (pair) { q += s * (1 + pair); if (q >= N) q -= N; y = (y + at(q)) * .6; } if (breath) { low += (Math.random() * 2 - 1 - low) * .35; y += low * puff; } a[i] = i < rise * RATE ? y * i / (rise * RATE) : y; }
});
// Drums. "m" 60 plays them as carved.
const drum = (sec, from, to, drop, body, grit, colour = .3) => () => fill(sec, a => { let p = 0, low = 0; for (let i = 0; i < a.length; i++) { const t = i / RATE; p += 2 * Math.PI * (to + (from - to) * Math.exp(-t / drop)) / RATE; low += ((Math.random() * 2 - 1) - low) * colour; a[i] = Math.sin(p) * Math.exp(-t / body) + low * grit * Math.exp(-t / .018); } });
const dust = (sec, fade, sharp, rise = .001) => () => fill(sec, a => { let was = 0; for (let i = 0; i < a.length; i++) { const t = i / RATE, r = Math.random() * 2 - 1; a[i] = (r - was * sharp) * Math.exp(-t / fade) * Math.min(1, t / rise); was = r; } });
const MAKE = {
  marimba: struck(1, [[1, 1, .3], [3.93, .25, .08], [9.2, .08, .025]], .25), xylo: struck(.5, [[1, 1, .15], [3, .45, .07], [6.1, .2, .03]], .5), kalimba: struck(1.2, [[1, 1, .45], [2.01, .1, .3], [5.6, .28, .07], [8.9, .1, .04]], .2), box: struck(1.5, [[1, 1, .5], [2.01, .2, .32], [5.9, .22, .13]], .06), bell: struck(2.2, [[.5, .35, .8], [1, .9, .7], [1.2, .22, .4], [1.5, .3, .4], [2, .45, .35], [2.74, .22, .2], [4.1, .1, .1]], .3),
  pluck: plucked(1.1, .992, .6), bass: plucked(1.1, .994, .16),
  flute: held([1, .2, .1, .03], { breath: .22, rise: .035 }), squeeze: held([1, .55, .6, .3, .34, .16, .2, .1, .1, .05], { wob: .001, pair: .006, rise: .025 }), bow: held([1, .62, .5, .34, .28, .2, .15, .12, .08, .06], { wob: .006, speed: 5.8, rise: .06, breath: .05 }), horn: held([1, .85, .55, .3, .16, .08, .04], { wob: .002, rise: .05 }), hum: held([1, .6, .16, .22, .07, .03], { wob: .003, speed: 3.6, pair: .004, rise: .09, breath: .06 }),
  stomp: drum(.4, 190, 52, .028, .12, .5, .2), log: drum(.35, 300, 205, .02, .09, .3, .4), skin: drum(.3, 260, 130, .03, .07, .5, .5), block: struck(.14, [[4, 1, .022], [6.7, .5, .012]], .5), tock: struck(.18, [[2.6, 1, .03], [4.1, .4, .015]], .5), lid: struck(.7, [[3.1, .7, .16], [4.7, .6, .12], [7.4, .5, .09], [10.3, .3, .06]], .8),
  shake: dust(.09, .018, .85, .004), brush: dust(.24, .06, .5, .02), sleigh: () => fill(.3, a => { const f = [5200, 6350, 7480, 8900]; for (let i = 0; i < a.length; i++) { const t = i / RATE; a[i] = f.reduce((s, x, k) => s + Math.sin(2 * Math.PI * x * t + k), 0) * .25 * Math.exp(-t / .055) * (.6 + .4 * Math.sin(2 * Math.PI * 34 * t)); } }), snap: dust(.12, .022, .2)
};
const DRUM = new Set(['stomp', 'log', 'skin', 'block', 'tock', 'lid', 'shake', 'brush', 'sleigh', 'snap']), made = {}, HELD = new Set(['flute', 'squeeze', 'bow', 'horn', 'hum']);
const TRIM = { marimba: .9, xylo: .75, kalimba: .85, box: .8, bell: .7, pluck: 1, bass: 1.1, flute: .5, squeeze: .36, bow: .36, horn: .42, hum: .5, stomp: 1.1, log: .8, skin: .8, block: .5, tock: .6, lid: .35, shake: .5, brush: .5, sleigh: .4, snap: .6 };
const base = (k, m) => DRUM.has(k) ? 60 : Math.round(m / 4) * 4;
function buffer(k, m) {
  const b = base(k, m), id = k + b; if (made[id]) return made[id]; const a = MAKE[k](hz(b)); let top = 0; for (const v of a) if (Math.abs(v) > top) top = Math.abs(v); const e = Math.min(400, a.length); for (let i = 0; i < a.length; i++) a[i] *= .9 / top * Math.min(1, (a.length - i) / e);
  const buf = ac.createBuffer(1, a.length, RATE); buf.getChannelData(0).set(a); return made[id] = { buf, f: a.f || hz(b) };
}
// One note. Held instruments stop after "len"; struck ones ring out by themselves. "to" bends the pitch, in half steps.
function note(k, m, t, v, len = 9, bus = out, to = 0) {
  const { buf, f } = buffer(k, m), s = ac.createBufferSource(), a = ac.createGain(), r = hz(m) / f, full = buf.duration / r, stop = Math.min(len, full); v *= TRIM[k] * volume;
  s.buffer = buf; s.start(t); s.playbackRate.setValueAtTime(r, t); if (to) s.playbackRate.exponentialRampToValueAtTime(r * 2 ** (to / 12), t + stop); a.gain.setValueAtTime(v, t); if (stop < full) { a.gain.setValueAtTime(v, Math.max(t, t + stop - .05)); a.gain.linearRampToValueAtTime(0, t + stop + .04); s.stop(t + stop + .06); }
  s.connect(a); a.connect(bus);
}
function tone(bus, type, f, t, len, vol, f2, cut) {
  const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
  a.gain.setValueAtTime(.0001, t); vol *= volume; a.gain.linearRampToValueAtTime(vol, t + .005); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); q.connect(a); } else o.connect(a); a.connect(bus); o.start(t); o.stop(t + len + .02);
}
function hiss(bus, t, len, vol, cut, type = 'highpass', cut2) { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; s.loop = len > .5; q.type = type; q.frequency.setValueAtTime(cut, t); if (cut2) q.frequency.exponentialRampToValueAtTime(cut2, t + len); a.gain.setValueAtTime(vol * volume, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q); q.connect(a); a.connect(bus); s.start(t, Math.random() * .4); s.stop(t + len + .05); }

// Stone, ice and air from grit.js. "rate" makes a thing smaller (over 1) or bigger; "len" lets go of it early. The different carvings of one kind take turns, so a run of hits never repeats itself.
// They share a bus that steps back while a warning is heard.
const cut = {}, took = {}; let rock, block;   // block: the piece now being carved, a little at a time
function quarry(k, i, ms = Infinity) { const id = k + i; if (cut[id]) return cut[id]; const part = block && block.id === id ? block : { id, ...root.Grit.carve(k) }; if (ms < Infinity) block = part; if (!part.work(ms)) return; if (part === block) block = null; const [L, R] = part.out, buf = ac.createBuffer(2, L.length, root.Grit.RATE); buf.getChannelData(0).set(L); buf.getChannelData(1).set(R); if (root.Grit.KINDS[k][0] === 2) { const b = cut[k + 1] = ac.createBuffer(2, L.length, root.Grit.RATE); b.getChannelData(0).set(R); b.getChannelData(1).set(L); } return cut[id] = buf; }   // the second of a pair is the first with its sides swapped, which costs nothing to make
// Nothing is carved in the middle of a fight: until a piece is ready (the first seconds after sound starts) a short rush of noise stands in, and that piece is carved next.
function carved(k, t, v, rate = 1, len = 9) {
  const G = root.Grit; if (!G) return; const many = G.KINDS[k][0]; let i = ((took[k] ?? -1) + 1) % many; for (let j = 0; j < many && !cut[k + i]; j++) i = (i + 1) % many; if (!cut[k + i]) { hiss(out, t, Math.min(.25, len), v * .5, 1500 * rate, 'bandpass', 500 * rate); const at = (stones || []).findIndex(q => q[0] === k); if (at > 0) stones.splice(block ? 1 : 0, 0, ...stones.splice(at, 1)); return; } took[k] = i; const s = ac.createBufferSource(), a = ac.createGain(), full = cut[k + i].duration / rate, r = rate * (k === 'gong' ? 1 : .94 + Math.random() * .12); v *= volume;
  s.buffer = cut[k + i]; s.playbackRate.setValueAtTime(r, t); a.gain.setValueAtTime(v, t); if (len < full) { a.gain.setValueAtTime(v, t + len * .4); a.gain.linearRampToValueAtTime(0, t + len); } s.connect(a); a.connect(rock); s.start(t); if (len < full) s.stop(t + len + .02);
}
// ---------- tunes ----------
// Written as "note octave : sixteenths". Everything is in D minor or F major and moved by "key", so the sounds can follow it.
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const read = s => { const at = {}; let i = 0; for (const w of s.trim().split(/\s+/)) { const [p, l] = w.split(':'); if (p !== 'r') at[i] = [STEP[p[0]] + (p[1] === '#' ? 1 : p[1] === 'b' ? -1 : 0) + 12 * (+p.at(-1) + 1), +l]; i += +l; } return { at, len: i }; };
const CHORD = { Dm: [50, 53, 57], Bb: [46, 50, 53], F: [53, 57, 60], C: [48, 52, 55], Gm: [55, 58, 62], A: [45, 49, 52], Am: [57, 60, 64], Eb: [51, 55, 58] };
const song = (chords, bars, dark) => ({ chords: chords.split(' ').map(c => CHORD[c]), dark: dark && dark.split(' ').map(c => CHORD[c]), lead: read(bars.join(' ')), bars: bars.length });
const T1 = 'd5:3 f5:3 e5:2 d5:2 c5:2 a4:4', T2 = 'bb4:3 d5:3 c5:2 bb4:2 a4:2 f4:2 g4:2', S1 = 'c5:3 f5:3 a5:4 g5:2 f5:4', K1 = 'd5:2 d5:1 f5:2 d5:2 a5:2 g5:2 f5:2 d5:3', K2 = 'bb4:2 bb4:1 d5:2 f5:2 bb5:2 a5:2 f5:2 d5:3', K3 = 'c#5:2 c#5:1 e5:2 a5:2 g5:2 e5:2 c#5:2 a4:3', W1 = 'a4:2 d5:3 e5:1 f5:3 e5:2 d5:3 c5:2', W2 = 'bb4:2 d5:3 e5:1 f5:3 bb5:2 a5:3 f5:2';
const SONGS = {
  temple: song('Dm Bb F C Dm Bb C Dm Gm Dm Bb A Dm Bb C Dm', [T1, T2, 'a4:3 c5:3 f5:2 e5:2 f5:2 a5:4', 'g5:3 e5:3 c5:2 e5:2 g5:2 e5:2 c5:2', T1, T2, 'g4:3 c5:3 e5:2 d5:2 e5:2 g5:4', 'f5:3 e5:3 c5:2 d5:8',
    'bb5:4 a5:2 g5:2 d5:4 g5:4', 'a5:4 g5:2 f5:2 d5:6 r:2', 'f5:3 g5:3 f5:2 d5:4 bb4:4', 'c#5:4 e5:4 a5:8', T1, T2, 'g4:2 c5:2 e5:2 g5:2 e5:2 c5:2 e5:2 g5:2', 'd5:12 r:4']),
  summit: song('F C Dm Bb F C Bb F Dm Am Bb C F C Bb F', [S1, 'g5:6 e5:2 c5:8', 'd5:3 f5:3 a5:4 c6:2 a5:4', 'bb5:4 a5:2 f5:2 d5:8', S1, 'g5:3 a5:3 g5:2 e5:4 c5:4', 'd5:3 f5:3 bb5:4 a5:2 g5:4', 'f5:12 r:4',
    'a5:6 f5:2 d5:4 f5:4', 'e5:6 c5:2 e5:8', 'd5:4 f5:4 bb5:4 d6:4', 'c6:6 bb5:2 g5:8', S1, 'g5:3 e5:3 c5:2 g5:8', 'bb5:3 a5:3 g5:2 f5:4 d5:4', 'f5:12 r:4'], 'Dm Am Bb Gm Dm Am Gm Dm Bb Am Gm C Dm Am Bb Dm'),
  kettle: song('Dm Bb F A Dm Bb A Dm Gm Gm Dm A Dm Bb A Dm', [K1, K2, 'c5:2 c5:1 f5:2 a5:2 c6:2 a5:2 f5:2 e5:3', 'e5:2 g5:2 e5:2 c#5:2 g5:1 a5:1 g5:1 e5:2 c#5:3', K1, K2, K3, 'd5:2 a4:2 d5:2 f5:2 d5:5 r:3',
    'g5:2 g5:1 bb5:2 g5:2 d5:2 g5:2 bb5:2 g5:3', 'a5:1 bb5:1 a5:2 g5:2 f5:2 g5:4 d5:4', 'f5:2 f5:1 a5:2 f5:2 d5:2 f5:2 a5:2 f5:3', 'e5:1 f5:1 e5:2 d5:2 c#5:2 e5:4 a5:4', K1, K2, K3, 'd5:2 f5:2 a5:2 d6:4 r:6']),
  wood: song('Dm Bb F A Dm Bb Gm Dm Eb Dm Eb A Dm Bb A Dm', [W1, W2, 'c5:2 f5:3 g5:1 a5:3 c6:2 a5:3 g5:2', 'e5:2 g5:3 a5:1 g5:2 e5:2 c#5:2 e5:4', W1, W2, 'bb5:2 a5:3 g5:1 f5:3 d5:2 g5:3 f5:2', 'f5:2 e5:3 c#5:1 d5:10',
    'bb5:3 g5:3 eb5:2 g5:3 bb5:3 g5:2', 'a5:3 f5:3 d5:2 a4:8', 'eb5:3 g5:3 bb5:2 c6:3 bb5:3 g5:2', 'a5:3 g5:3 e5:2 c#5:8', W1, W2, 'e5:2 g5:3 a5:1 g5:2 e5:2 c#5:2 a4:4', 'd5:12 r:4']),
  // The Hollow Mountain: the valley's own tune, remembered slowly inside the rock. It is written in pairs of bars, so half of it can be left out in the dark.
  hollow: song('Dm Bb Gm A Dm F C Dm Bb F Gm A Dm Bb C Dm', ['d5:4 f5:4 a5:6 g5:2', 'f5:4 d5:4 bb5:8', 'bb5:4 a5:2 g5:2 d5:8', 'c#5:4 e5:4 a5:8', 'd5:4 f5:4 a5:6 c6:2', 'c6:4 a5:4 f5:8', 'g5:4 e5:2 g5:2 c6:6 bb5:2', 'a5:4 f5:4 d5:8',
    'd6:6 c6:2 bb5:4 f5:4', 'c6:6 bb5:2 a5:4 f5:4', 'bb5:6 a5:2 g5:4 d5:4', 'e5:4 g5:4 a5:8', 'd5:4 f5:4 a5:6 g5:2', 'f5:4 g5:2 a5:2 bb5:8', 'e5:4 g5:4 c6:4 bb5:2 a5:2', 'd5:12 r:4']),
  home: song('F C Dm Bb F C Bb F', ['a4:4 c5:4 f5:6 e5:2', 'g5:4 e5:4 c5:8', 'd5:4 f5:4 a5:6 g5:2', 'f5:4 d5:4 bb4:8', 'a4:4 c5:4 f5:6 g5:2', 'e5:6 g5:2 c5:8', 'd5:3 f5:3 g5:2 f5:4 d5:4', 'f5:12 r:4']),
  // Bosses. Stonegaze is a slow stone choir, Brumble a cross lullaby, Grumblepot a gallop, Loomlegs a crawl.
  B: song('Dm Dm Eb Dm Gm Dm Eb A', ['d5:6 eb5:2 d5:4 a4:4', 'd5:6 f5:2 d5:8', 'eb5:6 g5:2 eb5:4 bb4:4', 'd5:12 r:4', 'g5:6 a5:2 bb5:4 g5:4', 'a5:6 f5:2 d5:8', 'eb5:4 g5:4 bb5:4 g5:4', 'a5:4 g5:2 e5:2 c#5:8']),
  Y: song('Dm F Gm A Bb F Gm A', ['a5:6 f5:2 a5:6 f5:2', 'a5:4 c6:4 a5:8', 'bb5:6 g5:2 d5:6 g5:2', 'e5:4 g5:4 a5:8', 'd5:6 f5:2 bb5:6 a5:2', 'a5:4 f5:4 c5:8', 'g5:4 f5:4 d5:4 bb4:4', 'c#5:6 d5:2 e5:8']),
  Z: song('Dm Dm Gm A Bb C Dm A', ['d5:2 a4:1 d5:1 f5:2 d5:2 a5:2 f5:2 d5:4', 'd5:2 a4:1 d5:1 f5:2 a5:2 d6:4 a5:4', 'bb5:2 g5:1 bb5:1 a5:2 g5:2 d5:2 g5:2 bb5:4', 'a5:2 e5:1 a5:1 g5:2 e5:2 c#5:4 a4:4', 'd5:2 d5:1 f5:1 bb5:4 a5:2 g5:2 f5:4', 'e5:2 e5:1 g5:1 c6:4 bb5:2 a5:2 g5:4', 'f5:2 a5:2 d6:2 a5:2 f5:2 a5:2 d5:4', 'c#5:2 e5:2 g5:2 a5:2 c#6:4 a5:4']),
  W: song('Dm Eb Dm A Gm Eb Dm A', ['d5:1 r:2 eb5:1 r:2 e5:1 r:1 f5:3 e5:3 d5:2', 'eb5:3 g5:3 bb5:2 g5:3 eb5:3 bb4:2', 'a5:1 r:2 g#5:1 r:2 g5:1 r:1 f5:3 d5:3 a4:2', 'c#5:3 e5:3 g5:2 bb5:4 a5:4', 'bb5:3 a5:3 g5:2 d5:3 g5:3 bb5:2', 'g5:3 bb5:3 eb6:2 d6:4 bb5:4', 'a5:1 r:2 bb5:1 r:2 b5:1 r:1 c6:3 b5:3 bb5:2', 'a5:3 g5:3 e5:2 c#5:8']) };
// How each place plays its tune. "arp" picks chord notes, "bass" is step:chord note, drum lanes are sixteen steps, louder when capital.
// "beat" plays in every wave, "more" when the wall fills up, "full" when it is nearly lost.
const BAND = {
  temple: { arp: ['marimba', '0.2.1.3.2.1.3.2.', '0213213203213123'], pad: 'hum', lead: ['flute', 'kalimba', 'marimba'], calm: 'kalimba', second: 'horn', bass: '0:0 6:0 8:2 11:0 14:1', beat: { stomp: 'X.....x.X.......', log: '...x..x....x..x.' }, more: { shake: 'x.xXx.xXx.xXx.xX', block: '....X.......X...' }, full: { skin: 'x.xxx.xxx.xxx.xX', stomp: 'X...X...X...X...' } },
  summit: { arp: ['box', '0..2..3.4..2..3.', '0243243242342312'], pad: 'horn', lead: ['bow', 'box', 'flute'], calm: 'box', second: 'horn', bass: '0:0 6:2 8:0 14:2', beat: { stomp: 'X.......X.x.....', sleigh: 'X.x.X.x.X.x.X.x.' }, more: { skin: '....X..x....X.xx', tock: '..x..x....x..x..' }, full: { sleigh: 'XxxxXxxxXxxxXxxx', stomp: 'X...X...X...X...' } },
  kettle: { mix: 1.2, arp: ['squeeze', '..1...1...1...1.', '..1...1...1...1.'], chop: true, pad: 0, lead: ['squeeze', 'xylo', 'pluck'], calm: 'xylo', second: 'bow', bass: '0:0 4:2 8:0 12:2', beat: { stomp: 'X...x...X...x...', lid: '..x...x...x...x.', block: '...x......x..x..' }, more: { snap: '....X.......X...', shake: 'xxXxxxXxxxXxxxXx' }, full: { skin: 'X.xxX.xxX.xxX.xx', lid: 'x.X.x.X.x.X.x.X.' } },
  wood: { arp: ['pluck', '0.23.23.0.23.32.', '0230231202302324'], pad: 'bow', lead: ['pluck', 'bow', 'kalimba'], calm: 'kalimba', second: 'bow', bass: '0:0 5:0 8:2 14:0', beat: { stomp: 'X.......X....x..', tock: 'x..x..x.x..x..x.' }, more: { block: 'x.xx.xx.x.xx.xx.', snap: '....X.......X...' }, full: { skin: 'x..x..x.x..x..xX', stomp: 'X...X...X...X...' } },
  hollow: { arp: ['box', '0..2..3...4.3.2.', '0.2.3.4.2.3.4.5.'], pad: 'hum', lead: ['kalimba', 'flute', 'horn'], calm: 'kalimba', second: 'horn', bass: '0:0 6:2 8:0 14:1', beat: { stomp: 'X.......X.....x.', log: '....x.....x.....' }, more: { shake: 'x.xXx.xXx.xXx.xX', tock: '..x..x....x..x..' }, full: { skin: 'x.xxx.xxx.xxx.xX', stomp: 'X...X...X...X...' } },
  home: { arp: ['marimba', '0...2...3...2...', '0.2.3.2.4.3.2.1.'], pad: 'hum', lead: ['kalimba', 'flute', 'marimba', 'box'], calm: 'kalimba', second: 'horn', bass: '0:0 8:2', beat: {}, more: {}, full: {} },
  // The Trickster Tower: the snow band on tiptoe. Plucks that land off the beat, a squeezebox tune, and a knock where nobody expects one.
  tricks: { mix: 1.2, arp: ['pluck', '0..2..0...3.2...', '0..2.03..2.3.02.'], pad: 'hum', lead: ['squeeze', 'xylo', 'flute'], calm: 'xylo', second: 'pluck', bass: '0:0 3:2 8:0 11:2', beat: { stomp: 'X.......X.......', block: '..x..x....x..x..' }, more: { snap: '....X.......X..x', tock: '.x....x..x....x.' }, full: { skin: 'x..xx..xx..xx.xX', lid: '......X.......X.' } },
  B: { arp: ['marimba', '0..0..0.0..0..1.', '00.00.00.00.00.1'], low: true, pad: 'hum', lead: ['hum', 'horn'], second: 'horn', bass: '0:0 3:0 6:0 8:0 11:0 14:1', beat: { stomp: 'X.......X.......', log: 'x..x..x.x..x..xx' }, more: { skin: '....X.......X...', shake: '..x...x...x...x.' }, full: { stomp: 'X...X...X...X.X.', shake: 'x.xXx.xXx.xXx.xX', block: 'X.xxX.xxX.xxX.xx' } },
  Y: { arp: ['box', '0.2.3.2.0.2.3.2.', '0.2.3.2.4.2.3.2.'], pad: 'horn', lead: ['box', 'bow'], second: 'horn', bass: '0:0 4:2 8:0 12:2', beat: { stomp: 'X.....X.X.....X.', sleigh: '..x...x...x...x.' }, more: { skin: 'x.x.X.x.x.x.X.x.', brush: 'X.......X.......' }, full: { stomp: 'X...X...X...X...', sleigh: 'XxxxXxxxXxxxXxxx' } },
  Z: { mix: .78, arp: ['squeeze', '..1...1...1...1.', '..11..11..11..11'], chop: true, pad: 0, lead: ['squeeze', 'flute'], second: 'xylo', bass: '0:0 2:0 3:0 4:2 6:2 7:2 8:0 10:0 11:0 12:2 14:1 15:1', beat: { stomp: 'X.xxX.xxX.xxX.xx', lid: '....X.......X...' }, more: { block: 'x.xxx.xxx.xxx.xx', snap: '....X.......X...' }, full: { skin: 'X.xxX.xxX.xxX.xX', lid: '..X...X...X...X.', shake: 'XxXxXxXxXxXxXxXx' } },
  W: { arp: ['pluck', '0.10.12.0.10.12.', '0123210102321012'], low: true, pad: 'bow', lead: ['bow', 'pluck'], second: 'pluck', bass: '0:0 3:0 6:0 8:0 11:0 14:0', beat: { tock: 'xxXxxXxXxxXxxXxX', stomp: 'X.......X.......' }, more: { block: 'x..x..x.x..x..x.', snap: '....X.......X...' }, full: { skin: 'XxxXxxXxXxxXxxXx', stomp: 'X...X...X...X...' } } };
// The map plays one gentle tune, and each land plays it with its own band and in its own key. "shift" is that key in half steps; "beat" is very soft here.
Object.assign(BAND, {
  home1: { arp: ['box', '0.....2.....4...', '0...2...4...3...'], pad: 'bow', lead: ['box', 'flute', 'kalimba'], calm: 'box', second: 'horn', bass: '0:0 10:2', beat: { sleigh: 'x.......x.......' }, more: {}, full: {}, shift: 2 },
  home2: { arp: ['squeeze', '....1.......1...', '....1.1.....1...'], chop: true, pad: 0, lead: ['xylo', 'squeeze', 'marimba'], calm: 'xylo', second: 'bow', bass: '0:0 6:2 8:0 14:2', beat: { lid: '......x.......x.', block: '...x............' }, more: {}, full: {}, shift: -2 },
  home3: { arp: ['pluck', '0..2..3.........', '0..2..3...2..3..'], pad: 'hum', lead: ['flute', 'pluck', 'bow'], calm: 'pluck', second: 'bow', bass: '0:0 5:0', beat: { tock: 'x.....x.........' }, more: {}, full: {}, shift: -4 },
  // Second forms of the bosses, met on Heroic 2 and 3. The tune is the boss's own, but every phrase is answered an octave away by another instrument, the drums change and the key moves.
  B2: { ...BAND.B, arp: ['marimba', '0.10.10.0.10.12.', '01001001001001.1'], lead: ['horn', 'hum'], answer: ['bell', 12], shift: 1, beat: { stomp: 'X.X.....X.X.....', log: 'x..x..x.x..x..xx' } },
  Y2: { ...BAND.Y, arp: ['box', '0.2.4.3.0.2.4.3.', '0234323402343234'], pad: 'bow', lead: ['bow', 'box'], answer: ['flute', 12], shift: 3, beat: { stomp: 'X..X....X..X....', sleigh: 'x.xxx.xxx.xxx.xx' } },
  Z2: { ...BAND.Z, arp: ['squeeze', '..1..1..1..1..1.', '..11..11..11..11'], lead: ['horn', 'squeeze'], answer: ['xylo', 12], shift: 2, beat: { stomp: 'X.xxX.xxX.xxX.xx', brush: '..X...X...X...X.', lid: '....X.......X...' } },
  W2: { ...BAND.W, arp: ['pluck', '0.24.20.0.24.20.', '0242024202420242'], lead: ['pluck', 'bow'], answer: ['kalimba', 12], shift: -2, beat: { tock: 'x.xXx.xXx.xXx.xX', stomp: 'X.....X.....X...' } }
});
// The other pages of the menu keep the land's band and let something small be busy: drumming on Team, tapping on Workshop, nothing in the Book.
const PAGES = { team: { skin: 'x...x.x...x.....', shake: '....x.......x...' }, workshop: { log: 'x.....x...x.....', tock: '...x.......x.x..' }, book: {}, won: { shake: '..x...x...x...x.', skin: 'x.......x.x.....' }, lost: {} };
for (const b of Object.values(BAND)) if (typeof b.bass === 'string') { b.bass = Object.fromEntries(b.bass.split(' ').map(s => s.split(':').map(Number))); }
// Each tower keeps its land's tune and has its own hour: a key, a leading instrument, and darker chords at night.
const PLACES = [['temple', 0], ['temple', -2, 1], ['temple', -4, 2], ['summit', 2], ['summit', 0, 2, 1], ['summit', -2, 1, 1], ['kettle', -2], ['kettle', 0, 2], ['kettle', 1, 1], ['wood', 2], ['hollow', -3]], BOSS = 'BYZW';
// Special battles that change the band: a dark one keeps the drums back and the notes low, a march marches.
const TWIST = { dark: { key: -3, hush: true, lanes: { tock: 'x.......x..x....' } }, march: { lanes: { skin: 'X.x.X.x.X.x.X.xx', snap: '....X.......X...' } }, nap: { lanes: { tock: 'x...x...x...x...' } }, tricks: { band: 'tricks', lanes: {} }, crackers: { lanes: { snap: 'x..x..x...x.x...' } }, giants: { lanes: { stomp: 'X.......X.......', log: 'X.......X.......' } } };
let page = 'map', land = 0, idle = 0, second = false, twist = null, place = PLACES[0], tune = 'home', key = 0, volume = 1, chord = CHORD.Dm, heat = 0, energy = 0, empty = 0, boss = null, known = null, fresh = {};
const home = () => tune === 'home', bandNow = () => BAND[home() ? land ? 'home' + land : 'home' : second && BAND[tune + 2] ? tune + 2 : twist && twist.band && tune === place[0] ? twist.band : tune], chordNote = (i, up = 0) => chord[((i % 3) + 3) % 3] + 12 * (Math.floor(i / 3) + up) + key;

// ---------- following the battle ----------
// Reads the run a few times a second and changes nothing in it. How high, how many and how few lanterns decide how hard the band plays.
function look() {
  const g = run; if (!g || g.over || level < 2) { heat = 0; boss = null; return; }
  let top = 0, many = 0, big = null; for (const k of g.critters) { if (k.giant && k.fall && !fresh['g' + k.id]) { fresh['g' + k.id] = 1; Sound.play('burst'); } if (k.fall) continue; many++; if (k.y > top) top = k.y; if (BOSS.includes(k.type)) { if (!big || k.y + (k.type === boss ? 2 : 0) > big.y + (big.type === boss ? 2 : 0)) big = k; if (!fresh[k.id]) { fresh[k.id] = 1; if (known) Sound.play('boss', k.type, !!k.second); } } }
  known = true; const want = clamp(clamp((top - 1) / 4.6) * .7 + clamp(many / 16) * .45 + (g.lights === 1 && g.full > 1 && many ? .15 : 0)); heat += (want - heat) * (want > heat ? .22 : .03); if (big && !boss) second = !!big.second; boss = big && big.type; if (big) second = !!big.second;
}
// The breath after a cleared wave: for a few seconds one soft instrument plays alone and coins hold back. Not when the next wave brings a boss, whose call has to be heard.
let paid = null, breath = 0;
function breathe() {
  const g = run, t = ac.currentTime, clear = g && !g.over && level > 1 && !(g.queue && g.queue.length) && !g.critters.some(k => !k.fall);
  if (clear && g.wave && g.paid === g.wave && paid !== g.paid) { if (paid !== null && !ahead(g)) { breath = t + 6; energy = 0; hush.gain.setTargetAtTime(.42, t, .1); } paid = g.paid; }
  if (g && paid === null) paid = g.paid || 0; if (breath && (!clear || t > breath)) { breath = 0; hush.gain.setTargetAtTime(1, t, .08); }
}
function mood() {
  const g = run; if (level < 2 || home()) return 0; if (g && g.over) return 0; if (!g) return Math.min(3, level - 1); if (g.drive > 0) return 3; const climbing = g.critters.some(k => !k.fall); if (!climbing && !(g.queue && g.queue.length)) return 0;
  const last = level > 3; return Math.max(boss || last ? 2 : 1, heat > .72 ? 3 : heat > .42 ? 2 : 1);
}
function bar() { // songs, keys and bosses change only at the start of a bar, so nothing jumps
  const g = run, was = tune, final = g && !g.over && !g.endless && level > 3 && g.wave >= ends; tune = level < 2 && (!g || g.over) ? 'home' : boss || place[0]; if (!boss) second = false; if (g && g.over && page !== g.over) { page = g.over; idle = 0; } if (tune !== was) n = 0; idle = level < 2 ? idle + 1 : 0; key = home() ? BAND[land ? 'home' + land : 'home'].shift || 0 : (second && BAND[tune + 2] ? BAND[tune + 2].shift : 0) + place[1] + (twist && twist.key || 0) + (final ? place[1] < 2 ? 2 : 1 : 0);
}
const FRONT = 2.4;   // the tune and the bass stand in front of the band
const loud = c => c === '.' ? 0 : c === c.toLowerCase() && c !== c.toUpperCase() ? .5 : 1;
function drums(lanes, s, t, v) { for (const k in lanes) { const x = loud(lanes[k][s]); if (x) note(k, 60 + (s % 8 === 3 || s % 8 === 6 ? 2 : 0), t, v * x * (k === 'stomp' ? 1.5 : 1) * (.92 + Math.random() * .16), 9, k === 'log' || k === 'tock' ? left : k === 'shake' || k === 'sleigh' || k === 'block' ? right : musicBus); } }
// ---------- who is coming ----------
// Each boss has a one-bar call from the opening of its own tune, heard before it is on the wall: softly in the calm, then nearer and with its own low drum.
// "say" is step:chord notes above the middle:sixteenths, and "+1" adds a half step in passing. The four differ in instrument, height and rhythm.
const MOTIF = {
  B: { k: 'hum', mid: 50, v: 3.2, say: '0:0:7 8:0:4 12:-1:4', drum: ['stomp', 52, 'X.......X...X...'] }, Y: { k: 'box', mid: 88, v: .9, say: '2:-1:2 4:0:6 10:-1:2 12:0:4', drum: ['skin', 50, '..x.X.....x.X...'] },
  Z: { k: 'squeeze', mid: 70, v: 2.7, say: '4:0:2 6:-1:1 7:0:1 8:1:2 10:0:2 12:2:4', drum: ['log', 48, 'X.xxX.xxX.xxX.xx'] }, W: { k: 'bow', mid: 60, v: 2.4, say: '0:0:1 3:0+1:1 6:0+2:1 8:1:4', drum: ['tock', 46, 'X..x..x.X..x..x.'] } };
for (const M of Object.values(MOTIF)) M.say = M.say.split(' ').map(w => { const [s, c, l] = w.split(':'), [i, up] = c.split('+'); return [+s, +i, +(up || 0), +l]; });
let cue = null, told = {};
// The next boss, how near it is (0 to 1) and how many bars lie between calls. Late critters may still climb while the next wave is about to start.
const formed = (g, b) => !!(root.Rules && root.Rules.doubled && root.Rules.doubled(g, b));
function ahead(g) {
  if (!g || g.over || g.hold || level < 2) return null; const line = g.queue || [], q = line.filter(k => k && MOTIF[k.type]).sort((a, b) => a.at - b.at)[0];
  if (q) { const d = Math.max(0, q.at - g.time) || 0; if (d < 1.3 || boss && d > 9) return null; return { who: q.type, hunt: true, near: clamp(1 - d / 20), every: d > 14 ? 3 : d > 7 ? 2 : 1 }; }
  if (boss || line.length || g.lesson || !root.Rules || g.critters.some(k => !k.fall) && !(g.gap < 8)) return null; const own = BOSS[(root.Rules.STAGES[g.stage] || {}).map], wave = g.endless ? g.wave % 5 === 4 && { who: [[g.wave === 9 ? own === 'B' ? 'Y' : 'B' : own]] } : root.Rules.coming(g)[0], k = wave && wave.who.find(([t]) => MOTIF[t]); return k ? { who: k[0], hunt: false, near: 0, every: 4 } : null;
}
// Fits the call to this bar: notes of the chord, never a half step from what the lead is playing, and still moving where the call moves.
function fitted(M, S, b) {
  const all = []; for (let o = -1; o < 5; o++) for (const m of chord) all.push(m + 12 * o + key); const near = (list, m) => list.reduce((a, c) => Math.abs(c - m) < Math.abs(a - m) ? c : a), mid = all.indexOf(near(all, M.mid)), lead = []; for (let i = 0; i < 16; i++) { const L = S.lead.at[b * 16 + i]; lead[i] = L ? L[0] + key : lead[i - 1]; }
  let want, got; return Object.fromEntries(M.say.map(([s, i, up, l]) => { const over = lead.slice(s, s + l), m = all[mid + i] + up, free = c => !(c === got && m !== want) && over.every(x => x === undefined || ![1, 11].includes(Math.abs(x - c) % 12)); got = free(m) ? m : near(all.filter(free), m); want = m; return [s, [got, l]]; }));
}
function tell(s, S, b, t) {
  try {
    if (cue && (boss !== cue.wall || cue.g !== run || run.over || level < 2)) { const p = cue.bus.gain, now = ac.currentTime; p.setValueAtTime(1, now); p.linearRampToValueAtTime(0, now + .06); cue = null; }
    if (s === 0) { cue = null; const a = ahead(run); if (!a) { told = {}; return; } if (told.who !== a.who || told.g !== run) told = { who: a.who, g: run, bars: 9 }; if (++told.bars < a.every) return; told.bars = 0; const M = MOTIF[a.who], bus = ac.createGain(); bus.connect(musicBus); cue = { ...a, g: run, wall: boss, k: M.k, twice: formed(run, a.who), at: fitted(M, S, b), v: M.v * [.2, .24, .3, .36][energy] * (a.hunt ? 1 + .5 * a.near : 1.15) * (boss ? 2 : 1) * FRONT, bus }; }
    if (!cue) return; const c = cue.at[s], [k, m, lane] = MOTIF[cue.who].drum, x = cue.hunt ? loud(lane[s]) : 0; if (c && cue.twice) note(cue.k, c[0], t + S16 * 2, cue.v * .6, S16 * (c[1] + (HELD.has(cue.k) ? -.1 : 2)), cue.bus); if (c) note(cue.k, c[0], t, cue.v, S16 * (c[1] + (HELD.has(cue.k) ? -.1 : 2)), cue.bus); if (x) note(k, m, t, x * (.35 + .35 * cue.near), S16 * 1.5, cue.bus);
  } catch (e) { cue = null; oops(e); }
}
// ---------- the changing sky ----------
// In an ordinary run the light turns to a second sky (sky.js), and one more colour joins the tune as it does. "say" is two bars of step:chord note:sixteenths, "drum" two bars of low drums.
// In STAGES order. A new tower without an entry simply keeps its tune.
const LIGHT = [
  { k: 'flute', v: 1.05, say: '2:4:2 4:5:3 / 10:5:2 12:4:3' }, { k: 'kalimba', v: .74, say: '3:6:4 11:5:4 / 6:7:6' }, { k: 'horn', v: .9, say: '0:3:12 / 0:4:7 8:5:7' },
  { k: 'kalimba', v: .64, say: '2:5:2 4:6:2 6:7:4 / 10:6:4' }, { k: 'flute', v: .55, say: '0:5:14 / 0:4:14' }, { k: 'bell', v: .85, say: '0:5:8 10:6:6 / 4:7:8 12:5:4' },
  { k: 'horn', v: .85, say: '4:3:3 8:4:7 / 4:4:3 8:3:7' }, { k: 'hum', v: 1.6, say: '0:0:7 8:1:7 / 0:0:15' }, { k: 'horn', v: 1.2, say: '/ 8:3:7', low: 1.05, drum: { skin: ['X.....X...X.....', 'X.....X...X.X.X.'], log: ['X.........X.....', 'X.........X...X.'] } }, { k: 'box', v: .42, say: '3:7:3 9:6:3 / 1:8:3 7:7:3 14:6:3' }, { k: 'bell', v: .6, say: '2:7:3 10:6:4 / 6:5:4 14:6:3' }];
for (const L of LIGHT) { L.at = L.say.split('/').map(b => Object.fromEntries(b.trim().split(' ').filter(Boolean).map(w => { const [s, c, l] = w.split(':').map(Number); return [s, [c, l]]; }))); }
let shine = 0; const plain = g => !!g && !g.endless && !g.trial && !g.special && !g.lesson && !g.fest;
// How far the light has turned, from 0 to 1: what is on the screen, or what the run says while the picture is still being painted.
function turned(g) { const K = root.Sky; if (g && place[0] === 'hollow') return plain(g) ? glow : 0; if (!K || !plain(g) || !LIGHT[g.stage]) return 0; const a = K.ready && K.shown ? K.shown : K.aim(g, g.stage); return clamp(a[0] || 0); }
// Plays its part of this sixteenth and says whether it did, so that the running notes can make room.
function light(s, S, b, at, t) {
  if (s === 0) { let u = 0; try { u = turned(run); } catch (e) { oops(e); } shine = u < .3 ? 0 : .55 + .45 * clamp((u - .3) / .58); } if (!shine || boss || cue || home() || !run || run.over) return false;
  const L = LIGHT[run.stage], v = shine * [.75, .8, 1, 1.15][energy]; if (L.drum && energy) for (const k in L.drum) { const x = loud(L.drum[k][b % 2][s]); if (x) note(k, k === 'skin' ? 50 : 45, t, L.low * x * v, 9, musicBus); }
  const N = L.at[b % 2][s]; if (!N) return false; let m = chordNote(N[0], 0), lead; for (let i = at; i > at - 8 && !lead; i--) lead = S.lead.at[i]; if (lead && [1, 11].includes(Math.abs(lead[0] + key - m) % 12)) m = chordNote(N[0] - 1, 0);
  note(L.k, m, t, L.v * v, HELD.has(L.k) ? S16 * N[1] : 9, b % 2 ? left : right); if (N[1] > 2) note(L.k, m, t, L.v * v * .4, HELD.has(L.k) ? S16 * N[1] : 9, echo); return true;
}
// The last win of an ordinary run: the tower's own colour swells under the fanfare as the light breaks through.
function sunrise(t) {
  if (!root.Sky || !plain(run) || !LIGHT[run.stage]) return; const k = LIGHT[run.stage].k, bus = ac.createGain(), p = bus.gain; bus.connect(out); p.setValueAtTime(.05, t); p.exponentialRampToValueAtTime(1, t + 1.25); p.setValueAtTime(1, t + 1.7); p.exponentialRampToValueAtTime(.001, t + 3);
  [50, 57, 62, 66].forEach(m => note('horn', m + key, t, .42, 2.9, bus)); [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => note(k === 'hum' || k === 'horn' ? 'bell' : k, m + key, t + .42 + i * .12, .48, HELD.has(k) ? .4 : 9, bus)); hiss(bus, t + .1, 1.6, .05, 900, 'bandpass', 5200);
}
// ---------- inside the mountain ----------
// In the Hollow Mountain the band follows the light: a drip, a footstep and scraps of the tune in the dark, then the running notes, the bass and the drums as stone lights the wall. The game keeps the dark waves silent (Sound.still), so in an ordinary run this is the last wave, before and after its boss.
// No double beat here: that belongs to the mountain's heart and to the last lantern. The drums of a wall nearly lost play in the dark too.
let glow = 0;
// Counted in glowing stones: about 4 to 12 stand in the last wave, while the share of the wall in light (Rules.hollow.share) is nearly full by then and would never change. A stone resting after a slam is dim, so a big slam thins the band too.
// The last wave never goes quite dark, and the glow of the mountain's heart brings everyone in.
function lighten() {
  const g = run, H = root.Rules && root.Rules.hollow; let want = .5; if (g && H && H.lights) want = H.bright && H.bright(g) ? 1 : clamp((H.lights(g).filter(l => l[3] === 'stone' && l[2] > 1).length - 2) / 9); if (g && !g.endless && g.wave >= ends) want = Math.max(.25, want);
  glow = glow < 0 ? want : glow + (want - glow) * (want > glow ? .6 : .35);
}
function cave(s, S, B, b, at, t, pass) {
  const e = energy, u = glow, lit = light(s, S, b, at, t), bright = e ? 1 : .8;
  if (s === 0) (u < .3 ? [chord[0], chord[2]] : chord).forEach((m, i) => note('hum', m + key + (m + key < 50 ? 12 : 0), t, .13 + .03 * u, S16 * 15.5, i === 1 ? left : i ? right : musicBus));
  if (u < .6) { const v = .3 * (1 - u) * bright, d = b % 2 ? 11 : 5; if (s === d) note('box', chordNote(b % 4 < 2 ? 8 : 7, 0), t, v, 9, b % 2 ? left : right); if (s === d + 1) note('box', chordNote(b % 4 < 2 ? 7 : 6, 0), t, v * .5, 9, echo); if (s === (b % 2 ? 2 : 10)) { note('tock', 56 + b % 4, t, v * .9, 9, b % 2 ? right : left); note('log', 48, t, v * .7, 9, echo); } }
  const A = u < .2 ? '.' : u < .45 ? '0.......3.......'[s] : u < .7 ? '0...3...2...4...'[s] : B.arp[e > 1 ? 2 : 1][s]; if (!lit && A !== '.') note(B.arp[0], chordNote(+A, 1), t, (s % 4 ? .13 : .18) * [.9, .95, 1.1, 1.35][e], 9, s % 4 === 2 ? left : s % 4 ? right : musicBus);
  if (B.bass[s] !== undefined && (s === 0 || u > .3 && (s === 8 || e && u > .5))) { let m = chord[B.bass[s]] + key; while (m > 50) m -= 12; while (m < 36) m += 12; note('bass', m, t, [.28, .36, .46, .54][e] * FRONT, S16 * (u > .5 ? 3.4 : 7), musicBus); }
  if (e && (u > .4 || e > 2)) drums(B.beat, s, t, .2 + e * .05); if (e > 1 && (u > .6 || e > 2)) drums(B.more, s, t, .28); if (e === 2 && u <= .4) drums({ stomp: B.beat.stomp }, s, t, .26); if (e > 2) drums(B.full, s, t, .3);
  const L = S.lead.at[at]; if (!L || u < .25 && b % 4 > 1 || u > .25 && pass % 3 === 2 && b < S.bars / 2) return;
  const [m, l] = L, who = u < .4 || !e ? B.calm : B.lead[pass % B.lead.length], long = Math.max(S16 * .9, S16 * l * .96), v = [.19, .21, .27, .34][e] * (.8 + .2 * u) * (cue ? cue.k === who ? .2 : .5 : 1); note(who, m + key, t, v * FRONT, long, musicBus); note(who, m + key, t, v * (.6 - .25 * u), long, echo);
  if (e > 1 && u > .5 && l > 1) { const under = [...chord, ...chord.map(c => c + 12), ...chord.map(c => c + 24)].map(c => c + key).filter(c => c < m + key - 2).sort((a, b) => b - a)[0]; if (under) note(B.second, under, t, .1 + e * .03, long, left); }
  if (e > 2 && l > 1 && m + key <= 84) note('xylo', m + key + 12, t, .1, 9, right);
}
function play16(t) {
  const s = n % 16; if (s === 0) bar(); if (s % 4 === 0) { const want = mood(); empty = want ? 0 : empty + 1; if (want > energy) energy = want; else if (want < energy && s === 0 && (want || empty > 4 || !energy || level < 2)) energy = level < 2 ? want : energy - 1; }
  const S = SONGS[tune], B = bandNow(), front = (k, m, t, v, len) => note(k, m, t, v * FRONT, len, musicBus), at = n % (S.bars * 16), b = at >> 4, pass = Math.floor(n / (S.bars * 16)), dark = place[3] && S.dark && !home(), e = energy, chill = level < 2; chord = (dark ? S.dark : S.chords)[b];
  if (breath) { const L = S.lead.at[at]; if (L) note(B.calm || B.lead[0], L[0] + key, t, .2 * FRONT, Math.max(S16 * .9, S16 * L[1] * .96), musicBus); return; }
  if (tune === 'hollow') { if (s === 0) lighten(); tell(s, S, b, t); if (run && !run.over && run.lights === 1 && run.full > 1 && e && (s === 0 || s === 3)) front('stomp', 55, t, s ? .3 : .45); cave(s, S, B, b, at, t, pass); return; }
  tell(s, S, b, t); const lit = light(s, S, b, at, t);
  if (s === 0 && B.pad) chord.forEach((m, i) => note(B.pad, m + key + (m < 50 ? 12 : 0), t, (e ? .1 : .14) * (i ? .8 : 1), S16 * 15.5, i === 1 ? left : i ? right : musicBus));
  const A = B.arp[e > 1 || home() && pass % 4 > 1 ? 2 : 1][s]; if (!lit && A !== '.' && A !== undefined) { const lift = B.low ? 0 : 1; if (B.chop) for (const i of [0, 1, 2]) note(B.arp[0], chordNote(i, lift), t, [.1, .1, .12, .15][e], S16 * .9, i & 1 ? left : right); else note(B.arp[0], chordNote(+A, lift), t, (s % 4 ? .13 : .18) * [1, .9, 1.1, 1.4][e], 9, s % 4 === 2 ? left : s % 4 ? right : musicBus); }
  if (B.bass[s] !== undefined && (e || s % 8 === 0)) { let m = chord[B.bass[s]] + key; while (m > 50) m -= 12; while (m < 36) m += 12; front('bass', m, t, [.3, .4, .48, .55][e], S16 * 3.4); }
  if (e > 2 && s % 2 === 0 && B.bass[s] === undefined) { let m = chord[0] + key; while (m > 50) m -= 12; front('bass', m, t, .32, S16 * 1.8); }
  if (home()) { drums(B.beat, s, t, .07); drums(PAGES[page] || PAGES.book, s, t, page === 'won' ? .16 : .11); }
  if (e && twist && !home()) drums(twist.lanes, s, t, .3); if (e && !(twist && twist.hush && e < 2)) drums(B.beat, s, t, .22 + e * .05); if (e > 1) drums(B.more, s, t, .28); if (e > 2) drums(B.full, s, t, .3);
  if (run && !run.over && run.lights === 1 && run.full > 1 && e && (s === 0 || s === 3)) front('stomp', 55, t, s ? .3 : .45);   // the last lantern: a heartbeat
  // The tune rests for the first half of every third time round, and changes hands each time.
  const L = S.lead.at[at], tired = home() && (idle > 72 ? Math.floor(idle / 8) % 4 > 0 : idle > 24 && Math.floor(idle / 8) % 2 > 0);   // a long stay in the menu: the tune comes back less and less often
  if (L && !tired && !(pass % 3 === 2 && b < S.bars / 2)) {
    const [m, l] = L, who = e || !B.calm || home() ? B.lead[(pass + (boss || home() ? 0 : place[2] || 0)) % B.lead.length] : B.calm, long = Math.max(S16 * .9, S16 * l * .96), v = [.2, .21, .27, .34][e] * (chill ? page === 'map' || page === 'won' ? .8 : .6 : 1) * (cue ? cue.k === who ? .2 : .5 : 1); front(who, m + key, t, v, long); note(who, m + key, t, v * .35, long, echo); if (B.answer && l > 2) note(B.answer[0], m + key + (m + key > 74 ? 0 : B.answer[1]), t + S16 * 2, v * .7, S16 * Math.min(3, l - 2), right);
    if (e > 1) { const under = [...chord, ...chord.map(c => c + 12), ...chord.map(c => c + 24)].map(c => c + key).filter(c => c < m + key - 2).sort((a, b) => b - a)[0]; if (l > 1 && under) note(B.second, under, t, .1 + e * .03, long, left); }
    if (e > 2 && l > 1 && m + key <= 84) note('xylo', m + key + 12, t, .1, 9, right);
  }
}
// These six are the easiest to lose in a crowd, so they play a little louder when they act.
const FAINT = new Set(['triple', 'ropes', 'wide4', 'wide', 'lamps', 'twin']), wanted = new Set(), crowned = new Set();
function chosen() {
  if (!wanted.size) return; const t = ac.currentTime, looks = [...wanted], best = new Set(crowned); wanted.clear(); crowned.clear(); if (t - choiceAt < .3) return; let n = 0, many = 0; if (run) { for (const row of run.cells || []) for (const q of row) if (q && q.mate && q.mate.level === 3) n++; for (const c of run.critters) if (!c.fall) many++; }
  const last = k => heardAt[k] ?? -99, look = looks.filter(k => t - last(k) >= (OFTEN.has(k) ? 2.6 : 1.2) + n * .3).sort((a, b) => last(a) - last(b))[0]; if (!look) return;
  heardAt[look] = choiceAt = t; Sound.play(best.has(look) ? 'feat' : 'skill', LOOKS.indexOf(look), (breath ? .25 : many > 14 ? .6 : many > 7 ? .75 : .9) * (FAINT.has(look) ? 1.4 : 1));
}
// ---------- the Festival of Thunder ----------
// One tune of about three minutes that speeds up and fills out. Its beats and strikes come from thunder.js, so the game can keep time with it.
const FEAST = {
  A: song('Dm F Gm A Dm Bb C Dm', ['d5:3 d5:1 f5:2 a5:2 g5:3 f5:1 g5:4', 'f5:3 f5:1 a5:2 c6:2 bb5:4 a5:4', 'bb5:3 a5:1 g5:2 f5:2 d5:4 g5:4', 'a5:6 e5:2 c#5:4 e5:4', 'd5:3 d5:1 f5:2 a5:2 d6:3 c6:1 a5:4', 'bb5:3 a5:1 bb5:2 d6:2 c6:4 bb5:4', 'a5:2 g5:2 f5:2 e5:2 g5:4 e5:4', 'd5:10 r:6']),
  B: song('Dm Gm C F Bb Gm A A', ['d6:2 c6:2 a5:2 f5:2 d6:2 c6:2 a5:2 c6:2', 'bb5:2 a5:2 g5:2 d5:2 bb5:2 a5:2 g5:2 a5:2', 'c6:2 bb5:2 g5:2 e5:2 c6:2 bb5:2 g5:2 bb5:2', 'a5:3 f5:3 c5:2 f5:4 a5:4', 'bb5:3 d6:3 bb5:2 a5:3 f5:3 d5:2', 'g5:3 bb5:3 g5:2 f5:3 d5:3 bb4:2', 'e5:2 a5:2 c#6:2 e6:2 d6:2 c#6:2 a5:2 g5:2', 'a5:4 g5:4 e5:4 c#5:4']) };
// For each part: which bars it plays, who carries the tune, who doubles it, the running notes, the drums, how loud, and any change of key. "|" starts the second half's band.
const FEASTS = {
  gathering: { bars: 'A0 A1 A2 A3 A4 A5 A6 A7', lead: ['flute'], pad: 'hum', arp: ['kalimba', '0...1...2...1...'], beat: { skin: 'X.......X.......', stomp: 'x.......x.......' }, v: .75 },
  drums: { bars: 'A0 A1 A2 A3 A4 A5 A6 A7 A4 A5 A6 A7', lead: ['marimba'], bass: 'x.....x.x.......', arp: ['pluck', '0.2.1.2.0.2.1.2.'], beat: { skin: 'X..x..x.X..x..x.', stomp: 'X.......X.......', log: '....x.......x...' }, v: .85 },
  procession: { bars: 'B4 B5 B2 B3 A0 A1 A2 A3 A4 A5 A6 A7', lead: ['horn'], twin: ['marimba', 0], pad: 'hum', bass: 'x...x...x...x...', arp: ['pluck', '0.2.1.2.0.2.1.2.'], beat: { stomp: 'X.......X.......', skin: 'x.xxX.x.x.xxX.x.', log: '....X.......X..x', shake: '..x...x...x...x.' }, v: .9 },
  clouds: { bars: 'B0 B1 B2 B3 B4 B5 B6 B7 A4 A5 A6 A7', lead: ['bow'], twin: ['pluck', 0], bass: 'x.x.x.x.x.x.x.x.', arp: ['marimba', '0212021202120212'], beat: { stomp: 'X.....X.X.....X.', skin: 'xxXxxxXxxxXxxxXx', log: '....X.......X...', snap: '............x.x.' }, v: 1 },
  hush: { bars: 'A0 A2 A5 A3', lead: ['bell'], beat: { stomp: 'X..x....X..x....' }, v: .7, thin: true },
  storm: { bars: 'A0 A1 A2 A3 A4 A5 A6 A7 B0 B1 B2 B3 B4 B5 B6 B7', lead: ['horn'], twin: ['xylo', 0], pad: 'squeeze', bass: 'x.xxx.x.x.xxx.x.', arp: ['marimba', '0212021202120212'], beat: { stomp: 'X..x..X.X..x..X.', skin: 'X.xxX.xxX.xxX.xx', log: '....X..x....X.xx', snap: '....X.......X...', shake: 'x.x.x.x.x.x.x.x.' }, v: 1.05 },
  wild: { bars: 'B0 B1 B2 B3 B4 B5 B6 B7 A0 A1 A2 A3 A4 A5 A6 B7', lead: ['bow'], twin: ['xylo', 12], pad: 'squeeze', bass: 'x.x.xxx.x.x.xxx.', arp: ['marimba', '0212021202120212'], beat: { stomp: 'X.x.x.x.X.x.x.x.', skin: 'XxxXxxXxXxxXxxXx', log: '....X.x.....X.xx', snap: '....X.......X..x', lid: '..x...x...x...x.', shake: 'xxxxxxxxxxxxxxxx' }, v: 1.1 },
  finish: { bars: 'A0 A1 A2 A3 A4 A5 A6 B7 A4 A5 A6 B7', key: 2, lead: ['horn'], twin: ['bell', 0], third: ['xylo', 12], pad: 'squeeze', bass: 'xxx.xxx.xxx.xxx.', arp: ['marimba', '0212021202120212'], beat: { stomp: 'X.x.x.x.X.x.x.xx', skin: 'XxxXxxXxXxxXXxXx', log: '..x.X.x...x.X.xx', snap: '....X..x....X.xx', lid: 'x...x...x...x...', shake: 'xxxxxxxxxxxxxxxx' }, v: 1.18 },
  end: { bars: 'A7 A7', key: 2, lead: [], v: 1.2 }
};
for (const P of Object.values(FEASTS)) P.bars = P.bars.split(' ').map(w => [w[0], +w[1]]);
// "base" is the moment on the running clock at which the tune began, "still" where it stands while the game waits, "i" the next sixteenth to play.
let feast = null; const Drum = () => root.Thunder, own = () => performance.now() / 1000, running = () => !!ac && ac.state === 'running' && !asleep;
function feastAt() {
  const F = feast, live = running(), now = live ? ac.currentTime : own(), stop = asleep || F.g && F.g.hold;
  if (F.still === null && (stop || live !== F.live)) F.still = F.live ? ac.currentTime - F.base : own() - F.base;
  if (F.still !== null && !stop) { F.base = now - F.still; F.still = null; F.live = live; F.i = Math.max(F.i, Math.ceil(Drum().beatAt(Math.max(0, live ? ac.currentTime - F.base : 0) + .03) * 4 - .01)); }
  return F.still !== null ? F.still : now - F.base;
}
function feastEnd() { if (!feast) return; feast = null; next = 0; n = 0; tune = place[0]; key = place[1]; chord = SONGS[tune].chords[0]; if (ac) { const t = ac.currentTime, p = hush.gain; p.cancelScheduledValues(t); p.setTargetAtTime(0, t, .04); p.setTargetAtTime(1, t + .3, .05); } }
function strike(h, t) {
  const p = h.power; if (h.kind === 'boulder') { note('stomp', 58 - p * 3, t, .5 + p * .4); note('log', 48 - p * 4, t, .6 + p * .3); hiss(out, t, .22, .1 + p * .1, 700, 'lowpass'); splinter(t + .03, 3, .25 + p * .15, .03); return; }
  const end = h.kind === 'final'; hiss(out, t, .07, .25 + p * .2, 1800); hiss(out, t, end ? 2.6 : .7 + p * .5, .3 + p * .3, 900, 'lowpass', 160); tone(out, 'sine', 130, t, end ? 1.6 : .7, .4 + p * .35, 30); note('stomp', 54, t, .6 + p * .4); note('log', 42, t + .02, .5 + p * .3); note('lid', 48, t, .2 + p * .2);
  if (end) { [50, 57, 62, 66, 69, 74].forEach((m, i) => { note('horn', m + key, t, .42, 1.8); note('marimba', m + 12 + key, t + i * .02, .4); }); [62, 69, 74].forEach(m => note('bell', m + key, t, .5)); splinter(t + .1, 12, .4, .07); }
}
function roll(h, i, t) { const w = Drum().WARN[h.kind] * 4, x = 1 - (h.beat * 4 - i) / w; if (h.kind === 'boulder') { if (i % 2 === 0) note('log', 44 + x * 8, t, .2 + x * .3); return; } note('stomp', 62 + x * 3, t, (.12 + x * .4) * (h.kind === 'final' ? 1.2 : 1)); if (i % 4 === 0) hiss(out, t, .3, .05 + x * .1, 420, 'lowpass'); note('tock', 58 + x * 10, t, .08 + x * .2); }
function feast16(i, t) {
  const T = Drum(), b = i / 4, S = T.sectionAt(b), P = FEASTS[S.name], s = i % 16, inBar = Math.floor((b - S.from) / 4), [w, k] = P.bars[Math.min(inBar, P.bars.length - 1)], X = FEAST[w], len = 15 / S.speed, half = inBar >= P.bars.length / 2;
  key = P.key || 0; chord = X.chords[k]; tune = 'festival'; const front = (k, m, v, l, bus = musicBus) => note(k, m, t, v * FRONT, l, bus);
  for (const h of T.HITS) { const d = h.beat * 4 - i; if (d === 0) strike(h, t); else if (d > 0 && d <= T.WARN[h.kind] * 4 && !T.HITS.some(o => o !== h && o.beat * 4 > i && o.beat < h.beat)) roll(h, i, t); }
  // A drum says where critters will come from, one bar ahead: low on the left, high on the right.
  for (const c of feast.calls[i] || []) { duck(t, .5, .16); const v = Math.max(.5, FEASTS[S.name].v || 1); note('skin', 54 + c * 5, t, .8 * v); note('block', 54 + c * 4, t, .7 * v); note('marimba', chordNote(c, 1), t, .75 * v); note('xylo', chordNote(c, 1), t, .8 * v); }
  if (S.name === 'end') return; const grow = P.v * (half ? 1.08 : 1);
  if (P.pad && s % 8 === 0) chord.forEach((m, j) => note(P.pad, m + key + 12, t, (P.pad === 'squeeze' ? .13 : .2) * grow, len * 7.4, j ? j > 1 ? right : left : musicBus));
  if (P.bass) { const x = P.bass[s]; if (x === 'x') { let m = chord[s % 8 === 6 ? 2 : 0] + key; while (m > 50) m -= 12; while (m < 36) m += 12; front('bass', m, .42 * grow, len * 1.8); } }
  if (P.arp && P.arp[1][s] !== '.') note(P.arp[0], chordNote(+P.arp[1][s], 1), t, (s % 4 ? .16 : .24) * grow, 9, s % 4 === 2 ? left : right);
  drums(P.beat || {}, s, t, .34 * grow); if (half && P.beat && !P.thin && s === 14) note('snap', 66, t, .3 * grow, 9, right);
  // The last bar of a part runs up to the next one.
  if (inBar === P.bars.length - 1 && s >= (P.thin ? 0 : 8)) { const x = P.thin ? s / 16 : (s - 8) / 8; note('skin', 58 + x * 9, t, (.2 + x * .5) * grow, 9, musicBus); note('snap', 56 + x * 12, t, (.08 + x * .35) * grow, 9, musicBus); }
  const L = X.lead.at[k * 16 + s]; if (!L) return; const [m, l] = L, long = Math.max(len * .9, len * l * .95), v = .34 * grow; if (P.thin && s % 8) return;
  for (const q of P.lead) front(q, m + key, v, long); if (P.lead[0]) note(P.lead[0], m + key, t, v * .3, long, echo); if (P.twin) front(P.twin[0], m + key + P.twin[1], v * .5, long, left); if (P.third) front(P.third[0], m + key + P.third[1], v * .3, long, right);
  if (half && !P.thin && l > 1 && S.name !== 'gathering') { const under = [...chord, ...chord.map(c => c + 12), ...chord.map(c => c + 24)].map(c => c + key).filter(c => c < m + key - 2).sort((a, b) => b - a)[0]; if (under) front(P.lead[0], under, v * .45, long, right); }
}
function feastPlay() {
  const T = Drum(), g = feast.g; if (g && (g.over || g !== run)) return feastEnd(); feastAt(); if (feast.still !== null || !feast.live) return;
  while (feast.i < T.BEATS * 4) { const t = feast.base + T.secondsAt(feast.i / 4); if (t > ac.currentTime + .2) break; if (t >= ac.currentTime - .02) { volume = .95; try { feast16(feast.i, Math.max(t, ac.currentTime)); } catch (e) { oops(e); } volume = 1; } feast.i++; }
}
// Recorded tunes: the map, each land's battles and the four bosses. While one plays the band rests and the effects take its key. A battle's gets louder as the fight does, by the same steps as the band (measured in LUFS, whole and through a small speaker).
// The band comes back in the calm before a boss, because its call has to be heard. The boss's own recording starts as it lands on the wall, and in its second bar the same call says once more who it is.
// The battles in TWIST keep the band, which plays their twist.
const TONIC = { map: ['F', -4], temple: ['Bb', 0], summit: ['F', -1], kettle: ['Dm', 0], wood: ['Dm', 2], B: ['Dm', 0], Y: ['Dm', 0], Z: ['Dm', 0], W: ['Dm', 0] }, LANDS = ['temple', 'summit', 'kettle', 'wood'], BAR = S16 * 16;
let borrowed = false, reeled = null, beaten = -1, chief = null, said = null; const cleared = g => !g.endless && g.wave >= ends && !(g.queue || []).length && !g.critters.some(k => !k.fall), bossNear = g => !!(boss || ahead(g) || (g.queue || []).some(k => k && MOTIF[k.type]));
function unsay() { if (said) { said.bus.gain.setTargetAtTime(0, ac.currentTime, .03); said = null; } }
// The call over a boss's recording, for one bar from "t": when it lands, and when another boss is on its way.
function callOver(a, t) {
  const M = MOTIF[a.who], bus = ac.createGain(), at = fitted(M, { lead: { at: {} } }, 0), v = M.v * (a.who === 'B' ? .75 : .46) * (a.hunt ? 1 + .5 * a.near : 1.15) * FRONT, long = l => S16 * (l + (HELD.has(M.k) ? -.1 : 2)); bus.connect(musicBus); said = { bus, from: t, end: t + BAR };
  for (let s = 0; s < 16; s++) { const c = at[s], [k, m, lane] = M.drum, x = a.hunt ? loud(lane[s]) : 0, u = t + s * S16; if (c) { note(M.k, c[0], u, v, long(c[1]), bus); if (formed(run, a.who)) note(M.k, c[0], u + S16 * 2, v * .6, long(c[1]), bus); } if (x) note(k, m, u, x * (.35 + .35 * a.near), S16 * 1.5, bus); }
}
function recorded() {
  const g = run, R = root.Reels, still = on && !feast, land1 = place[0], fight = still && level > 1 && !!g && !g.over && !twist, map = still && level === 1 && (!g || !!g.over);
  if (g !== reeled) { if (g) for (const k in R) if (k !== 'map') R[k].reset(); reeled = g; beaten = -1; }
  if (fight) { if (R[land1]) R[land1].load(); for (const k of g.queue || []) if (k && MOTIF[k.type]) { R[k.type].load(); break; } const a = ahead(g); if (a) R[a.who].load(); }
  // A boss gives way to another only at a bar line.
  let who = fight && boss && R[boss] ? boss : null; if (who && chief && who !== chief && R[chief].on && R[chief].at % BAR > .12) who = chief; if (who !== chief) { unsay(); beaten = -1; if (who) R[who].reset(); chief = who; }
  const wall = fight && R[land1] && !boss && !bossNear(g) && (R[land1].on || !cleared(g)), t = ac.currentTime, hot = breath ? .6 : [.65, .95, 1.15, 1.45][mood()], under = said && t > said.from - .1 && t < said.end - .1;   // once the last boss has fallen the run is over in a moment, so the recording doesn't start again for it
  let got = R.map.want(ac, musicBus, map, g ? .6 : page === 'map' ? 1 : .8) ? 'map' : null; if (got && R.map.on) R[LANDS[land] || 'temple'].load();
  for (const k of LANDS) if (R[k].want(ac, musicBus, wall && k === land1, hot)) got = k; for (const k of BOSS) if (R[k].want(ac, musicBus, k === who, under ? hot * .5 : hot)) got = k;
  if (!got) { if (borrowed) { borrowed = false; n = 0; unsay(); } return false; }
  borrowed = true; tune = got === 'map' ? 'home' : got; if (map && g) page = g.over; chord = CHORD[TONIC[got][0]]; key = TONIC[got][1]; n = 0; next = t + .06;
  if (got !== 'map' && R[got].on) {   // on the recording's own bars: the call, and a heartbeat on the last lantern
    const at = R[got].at, k = Math.ceil((at + .03) / BAR), T = t + k * BAR - at; if (k !== beaten && T < t + .2) {
      beaten = k; if (g.lights === 1 && g.full > 1 && !breath && mood()) { note('stomp', 55, T, .45 * FRONT, 9, musicBus); note('stomp', 55, T + S16 * 3, .3 * FRONT, 9, musicBus); }
      if (got === who) { const a = k === 1 ? { who, near: 0 } : ahead(g); if (a) { if (k === 1 || told.who !== a.who || told.g !== g) told = { who: a.who, g, bars: 9 }; if (++told.bars >= (a.every || 1)) { told.bars = 0; callOver(a, T); } } else told = {}; }
    }
  }
  return true;
}
function schedule() {
  if (!ac || ac.state !== 'running') return; if (on) prepare(); try { strained(); look(); breathe(); chosen(); } catch (e) { oops(e); } let reel = false; if (root.Reels) try { reel = recorded(); } catch (e) { oops(e); } if (!on) { if (feast) feastAt(); return; } if (reel) return;
  if (feast) { feastPlay(); if (feast) return; }
  if (next < ac.currentTime) next = ac.currentTime + .06; while (next < ac.currentTime + .2) { if (level) { volume = bandNow().mix || 1; try { play16(next); } catch (e) { oops(e); } volume = 1; n++; } next += S16; }
}
// Carve what this land needs a piece at a time, so the first bar never stutters.
let warm = [], spare = null, stones = null, turn = 0;
// Notes the game's sounds use now and then. Made one at a time once the band's are done, so hardly any is made in the middle of a fight.
const SPARE = { squeeze: [44, 88], hum: [44, 76], bell: [48, 104], kalimba: [52, 100], horn: [68, 84], pluck: [56, 100], box: [68, 104], xylo: [48, 104], marimba: [44, 100], flute: [60, 88], bow: [56, 72], sleigh: [60, 60], stomp: [60, 60], tock: [60, 60], snap: [60, 60], brush: [60, 60], shake: [60, 60] };
function prepare() {
  turn++; if (!stones) stones = root.Grit ? root.Grit.names.slice() : [];
  // On the map there is time to spare, so most of the stone is carved there, in turn with the band's notes. A run that starts sooner gets the rest in crumbs, so that its pictures stay smooth.
  const fight = run && !run.over && !home(); if (stones.length && (!warm.length || !fight && turn % 2)) { if (quarry(...stones[0], fight ? 1.5 : 6)) stones.shift(); return; }
  if (warm.length) { const [k, m] = warm.shift(); buffer(k, m); return; }
  if (turn % 3) return;
  if (!spare) { spare = []; for (const k in SPARE) for (let m = SPARE[k][0]; m <= SPARE[k][1]; m += 4) spare.push([k, m]); }
  while (spare.length) { const [k, m] = spare.shift(); if (!made[k + base(k, m)]) { buffer(k, m); return; } }
}
function ready(list) {
  warm = []; const add = (i, a, b) => { if (i) for (let m = a; m <= b; m += 4) warm.push([i, m]); };
  list.forEach((k, first) => { const B = BAND[k]; if (B.answer) add(B.answer[0], 72, 88); add(B.pad, 48, 64); add('bass', 36, 52); add(B.arp[0], B.low ? 44 : 56, B.low ? 64 : 76); add(B.calm || B.lead[0], 64, 84); if (!first) for (const i of ['stomp', 'tock', 'log', 'block', 'snap', 'skin']) add(i, 60, 60); for (const d of [B.beat, B.more, B.full]) for (const i in d) add(i, 60, 60); for (const i of B.lead) add(i, 64, 88); add(B.second, 56, 80); if (MOTIF[k]) add(MOTIF[k].k, MOTIF[k].mid - 8, MOTIF[k].mid + 8); });
  if (root.Sky && plain(run) && LIGHT[run.stage]) { const L = LIGHT[run.stage]; add(L.k, L.k === 'hum' || L.k === 'horn' ? 48 : 68, L.k === 'hum' || L.k === 'horn' ? 76 : 92); for (const d in L.drum) add(d, 60, 60); }
  add('horn', 40, 64); add('squeeze', 64, 80); add('hum', 48, 64); add('marimba', 52, 96); add('box', 72, 96); add('pluck', 60, 80); add('bell', 60, 80); add('xylo', 76, 96); add('lid', 60, 60); const seen = {}; warm = warm.filter(([k, m]) => { const id = k + base(k, m); return !made[id] && !seen[id] && (seen[id] = 1); });
}

// ---------- sounds ----------
// The music steps back and returns. "to" is how much of it stays. A short dip never cuts a longer one off.
let dip = { from: 0, end: 0, to: 1 }; const duck = (t, to, len) => { const now = t >= dip.end ? 1 : dip.to + (1 - dip.to) * (t - dip.from) / (dip.end - dip.from); if (t + len < dip.end) { if (now <= to) return; len = dip.end - t; } dip = { from: t, end: t + len, to }; const p = musicBus.gain; p.cancelScheduledValues(t); p.setValueAtTime(REST * to, t); p.linearRampToValueAtTime(REST, t + len); };
// Weight: a low drop, a crunch of splinters, and the music stepping out of the way.
const VOICE = 1;   // how loud the storyteller is
const boom = (t, v = .6, len = .5) => { tone(out, 'sine', 150, t, len, v * .42, 28); note('stomp', 56, t, v * .4); carved('boulder', t, v * 1.7, 1.12 - len * .28); duck(t, .22, len); };
// What the land itself adds to a great blow: ringing stone, ice, the kettle's lid, a taut thread, or the hall of the mountain.
const landing = (t, v) => { const L = place[0]; if (L === 'summit') carved('ice', t + .03, v * .55, .9); else if (L === 'kettle') { note('lid', 50, t + .02, v * 1.3); note('lid', 57, t + .09, v * .8); } else if (L === 'wood') { note('pluck', chordNote(0, 1), t + .02, v * .8, .5, out, -5); note('pluck', chordNote(2, 1), t + .06, v * .6, .5, out, -5); } else if (L === 'hollow') carved('gong', t + .02, v * .3, 2 ** (key / 12), 1.8); else note('marimba', chordNote(0, 1), t + .02, v * .5); };
const knock = (t, v = .5, m = 60) => { note('log', m, t, v); note('tock', m, t, v * .5); };
const snapped = (t, f, v) => { hiss(out, t, .022, v, f, 'bandpass'); hiss(out, t, .009, v * .7, f * 1.7); };   // one dry snap
// The Nudgeling's voice: a rubbery slide that ends on an upward flick. A giant one is lower, longer and doubled by a squeezebox, so a small speaker still has it.
const imp = (bus, t, from, to, len, v, big) => { if (big) v *= 1.45; const k = big ? .56 : 1, l = len * (big ? 1.45 : 1); tone(bus, 'triangle', from * k, t, l, v, to * k, 3400); tone(bus, 'sine', from * k * 2.02, t, l * .7, v * .35, to * k * 2.02); if (big) note('squeeze', 69 + 12 * Math.log2(from * k * 2 / 440), t, v * 1.6, l * .7, bus, 12 * Math.log2(to / from)); };
// While one pushes it strains, faster and higher until the stone goes. The strain stops the moment it lets go, however that happens. At most two are heard.
let strains = []; function strained(all) { if (!strains.length) return; const now = ac.currentTime; strains = strains.filter(o => { if (now > o.end) return false; const k = !all && run && !run.over && run.critters.find(k => k.id === o.id); if (k && k.shove && !k.fall) return true; const p = o.bus.gain; p.cancelScheduledValues(now); p.setValueAtTime(1, now); p.linearRampToValueAtTime(0, now + .05); return false; }); }
// Air pushed aside by something heavy: it grows to "peak" and dies away by "len", and its colour rises and falls with it.
const swell = (t, peak, len, v, cut, cut2, type = 'bandpass') => { const s = ac.createBufferSource(), a = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; q.type = type; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(cut2, t + peak); q.frequency.exponentialRampToValueAtTime(cut, t + len); a.gain.setValueAtTime(.004, t); a.gain.exponentialRampToValueAtTime(v * volume, t + peak); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(q); q.connect(a); a.connect(out); s.start(t, Math.random() * .4); s.stop(t + len + .02); };
const splinter = (t, k = 5, v = .3, gap = .04) => { for (let i = 0; i < k; i++) note(i % 2 ? 'block' : 'tock', 52 + Math.random() * 16, t + i * gap * (.7 + Math.random() * .6), v * (1 - i / k * .6)); };
const run3 = (k, list, t, gap, v, up = 1, len = 9, bus = out) => list.forEach((i, j) => note(k, chordNote(i, up), t + j * gap, v, len, bus));
// Every mate is a carved instrument: what it plays when picked up, set down, made stronger and turned to stone.
const MATE = [{ v: 1.2, k: 'marimba', n: [0, 0, 2], up: 0, gap: .09 }, { v: 0.8, k: 'marimba', n: [1, 2, 3], up: 1, gap: .06 }, { v: 1, k: 'pluck', n: [2, 4], up: 1, gap: .06 }, { v: 0.5, k: 'kalimba', n: [0, 2, 3], up: 2, gap: .06 }, { v: 0.8, k: 'bell', n: [2, 0], up: 1, gap: .12 }, { v: 1.7, k: 'squeeze', n: [0, 1, 2], up: 1, gap: .05, len: .12 }, { v: 0.8, k: 'pluck', n: [0, 1, 2, 3], up: 1, gap: .035 }, { v: 1.5, k: 'skin', n: [0, 0, 0, 0], beat: [60, 60, 65, 60], gap: .07 }, { v: 1.8, k: 'horn', n: [0, 2], up: 0, gap: .09, len: .14 }, { v: 1.6, k: 'log', n: [0, 0, 0], beat: [50, 55, 60], gap: .075 }, { v: 0.45, k: 'box', n: [3, 5, 4], up: 2, gap: .06 }];
const sign = (i, t, v, more = 0, bend = 0, gap = 1) => { const M = MATE[i] || MATE[0]; M.n.concat(more ? [M.n.at(-1) + 1, M.n.at(-1) + 2].slice(0, more) : []).forEach((c, j) => note(M.k, M.beat ? (M.beat[j] || 67) : chordNote(c, M.up), t + j * M.gap * gap, v * M.v, M.len || 9, out, bend)); };
// Little voices for critters as they fall.
const CRY = { n: [620, 280, .13, 'triangle'], s: [980, 1500, .07, 'triangle'], h: [240, 120, .16, 'triangle'], r: [210, 95, .28, 'sawtooth'], m: [760, 1180, .16, 'sine'], d: [520, 390, .24, 'sine'], j: [240, 900, .16, 'sine'], p: [420, 150, .24, 'sine'], i: [1500, 900, .1, 'triangle'], x: [1700, 1200, .06, 'triangle'], f: [700, 1700, .09, 'triangle'], o: [300, 160, .2, 'sawtooth'], t: [560, 840, .16, 'triangle'], c: [1250, 700, .12, 'triangle'] };
const LADDER = [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89];
// How each boss arrives, makes a move, and goes home.
const BOSSY = {
  B: { in: t => { boom(t, .8, 1); [0, .25, .5].forEach((d, i) => { note('hum', [38, 39, 38][i] + 12 + key, t + d, .7, i < 2 ? .24 : 1.2); note('horn', [38, 39, 38][i] + 24 + key, t + d, .5, i < 2 ? .24 : 1.2); note('squeeze', [38, 39, 38][i] + 36 + key, t + d, .45, i < 2 ? .22 : 1); }); hiss(out, t, 1.1, .2, 300, 'lowpass'); }, aim: t => { note('hum', 50 + key, t, .6, 1.2, out, 7); note('hum', 57 + key, t, .4, 1.2, out, 7); for (let i = 0; i < 6; i++) note('tock', 50 + i * 2, t + i * .18, .2 + i * .03); }, out: t => { carved('shatter', t + .05, .7, .8); carved('boulder', t + .32, .5, 1); } },
  Y: { in: t => { boom(t, .7, .9); note('horn', 57 + key, t, .8, 1.3, out, -7); note('squeeze', 69 + key, t, .35, 1.2, out, -7); note('hum', 50 + key, t + .1, .5, 1.1, out, -9); hiss(out, t + .2, 1, .16, 500, 'bandpass', 1800); }, aim: t => { hiss(out, t, 1.1, .22, 400, 'bandpass', 2600); note('horn', 43 + key, t, .5, 1.1, out, 5); }, out: t => { carved('ice', t + .05, .6, .85); note('flute', 74 + key, t + .3, .5, 1.1, out, -14); note('hum', 57 + key, t + .3, .5, 1.1, out, -10); } },
  Z: { in: t => { boom(t, .7, .7); for (let i = 0; i < 7; i++) note('lid', 48 + (i * 5) % 9, t + i * .075, .7); for (let i = 0; i < 8; i++) tone(out, 'sine', 150 + i * 30, t + .3 + i * .08, .08, .2, 90 + i * 20); note('flute', 86 + key, t + .5, .3, .7, out, 6); }, aim: t => { for (let i = 0; i < 9; i++) tone(out, 'sine', 510 + i * 72, t + i * .12, .09, .3, 360); note('lid', 55, t + .5, .3); note('lid', 57, t + .9, .4); }, out: t => { carved('boil', t, .6, .9); hiss(out, t, 1.1, .25, 3200, 'bandpass', 700); for (let i = 0; i < 6; i++) note('lid', 60 - i * 2, t + .15 + i * i * .035, .6 - i * .07); } },
  W: { in: t => { boom(t, .5, .6); for (let i = 0; i < 16; i++) note('tock', 58 + (i % 4) * 2, t + i * .055, .2 + i * .022); for (const [i, m] of [62, 63, 68, 69].entries()) note('bow', m + key, t + i * .1, .4, 1.1 - i * .1); }, aim: t => { for (let i = 0; i < 8; i++) note('pluck', 74 + i + key, t + i * .11, .35); }, out: t => { for (let i = 0; i < 12; i++) note('pluck', 86 - i * 2 + key, t + i * .05, .4); } } };
// The two level 3 choices of each mate. One short figure each, in the order of the mates: heard in full when chosen, then softly now and again as that mate acts.
const SKILL = [
  [t => { note('log', 57, t, .6); note('log', 63, t + .07, .45); note('log', 50, t + .13, .5); }, t => { tone(out, 'sine', 120, t, .42, .5, 34); note('stomp', 50, t, .8); note('log', 42, t + .02, .7); note('block', 47, t, 1); note('tock', 50, t + .03, .8); note('squeeze', chordNote(0, 1), t, .4, .2, out, -12); }],
  [t => { note('flute', chordNote(1, 1), t, .4, .26, out, 2); note('shake', 58, t, .4); note('shake', 62, t + .1, .3); }, t => { note('snap', 72, t, .5); note('brush', 74, t + .02, .4); note('xylo', chordNote(4, 1), t + .05, .3); note('snap', 78, t + .1, .4); }],
  [t => { for (let i = 0; i < 3; i++) { note('tock', 60 + i * 5, t + i * .05, .6); note('xylo', chordNote(3 + i, 1), t + i * .05, .25); } }, t => { note('pluck', chordNote(0, 1), t, .6, .18, out, 12); note('block', 46, t + .13, .7); }],
  [t => { [2, 3, 5, 6].forEach((c, i) => note('kalimba', chordNote(c, 1), t + i * .045, .4)); note('lid', 78, t + .14, .25); }, t => { note('hum', chordNote(0, 1), t, .6, .34, out, 12); note('box', chordNote(6, 1), t + .26, .4); }],
  [t => { note('log', 46, t, .7); note('block', 52, t, .7); note('bell', chordNote(1, 1), t, .6, .4, out, -7); }, t => { note('bell', chordNote(2, 1), t, .45); note('bell', chordNote(2, 1), t, .5, 9, echo); note('bell', chordNote(4, 1), t + .12, .3); }],
  [t => { hiss(out, t, .32, .3, 500, 'bandpass', 1900); [0, .05, .12, .17].forEach((d, i) => note('snap', 62 + i * 4, t + d, .5)); }, t => { hiss(out, t, .5, .16, 900, 'bandpass', 500); note('snap', 57, t + .08, .35); note('snap', 60, t + .31, .3); note('hum', chordNote(0, 0) + 12, t, .3, .4, out, -2); }],
  [t => [0, 1, 2].forEach(i => note('pluck', chordNote(i + 1, 1), t + i * .055, .5, .22, out, 5)), t => { note('squeeze', chordNote(1, 1), t, .5, .16, out, -4); note('pluck', chordNote(0, 1), t + .1, .5, .12, out, -3); note('tock', 54, t + .2, .7); }],
  [t => { note('skin', 51, t, .8); note('skin', 51, t, .6, 9, echo); note('skin', 55, t + .1, .5); note('tock', 53, t, .8); note('tock', 57, t + .1, .5); }, t => { note('stomp', 66, t, .7); note('skin', 66, t, .6); note('skin', 66, t + .075, .5); note('block', 62, t + .15, .6); }],
  [t => { [0, .1].forEach((d, i) => { note('stomp', 64 + i * 4, t + d, .8); note('snap', 58 + i * 6, t + d, .7); note('block', 54 + i * 5, t + d, .7); }); }, t => { note('stomp', 57, t, .9); note('snap', 54, t, .5); note('lid', 50, t + .04, .4); for (let i = 0; i < 4; i++) note(i % 2 ? 'block' : 'log', 62 - i * 3, t + .05 + i * .045, .5 - i * .07); }],
  [t => { for (let i = 0; i < 6; i++) note('log', (i % 2 ? 60 : 49) + i / 2, t + i * .05, .5 - i * .05); }, t => { note('stomp', 49, t, .9); note('log', 40, t + .03, .8, 9, out, 3); hiss(out, t, .3, .3, 340, 'lowpass', 900); note('horn', chordNote(0, 1), t, .5, .28); note('block', 50, t + .06, .6); }],
  [t => { [[5, 0], [7, .02], [6, .13], [8, .15]].forEach(([c, d]) => note('box', chordNote(c, 1), t + d, .4)); }, t => { note('box', chordNote(6, 1), t, .4); note('kalimba', chordNote(5, 1), t + .08, .4); note('lid', 80, t + .08, .3); note('kalimba', chordNote(7, 1), t + .15, .4); }]
], LEVELS = [[1.51, 1.84], [1.15, 0.92], [0.71, 0.68], [0.34, 0.48], [1.33, 0.92], [1.7, 1.84], [0.54, 0.78], [1.8, 2.09], [2.32, 2.07], [1.97, 2.4], [0.31, 0.35]];
// The names the drawings use, in the same order.
const LOOKS = ['wide', 'big', 'bloom', 'thorn', 'triple', 'far', 'harvest', 'spark', 'shove', 'wide4', 'bonfire', 'slow', 'ropes', 'knots', 'drum', 'beat', 'boots', 'wreck', 'twin', 'plough', 'lamps', 'bounty'], OFTEN = new Set(['bloom', 'thorn', 'triple', 'far', 'bonfire', 'slow', 'drum', 'beat']); let heardAt = {}, choiceAt = 0;
const skill = (t, i, p, v) => { const S = SKILL[i]; if (!S) return; const was = volume; volume *= v * LEVELS[i][p ? 1 : 0]; S[p ? 1 : 0](t); volume = was; };
const bossNow = () => boss || (run && run.critters.find(k => BOSS.includes(k.type)) || {}).type;
// A phone can't play the 92 a second underneath, so a skin drum and two higher tones carry the beat there.
// When the mountain's heart is heard in its story pictures, in seconds. Each entry is a double beat, in time with the drawing.
const THUMP = { beat: [1.9, 3.9], slept: [2, 4], wake: [0] };
const FX = {
  // Menus and the start of a run.
  tick: t => note('tock', 64, t, .3), no: t => { note('log', 48, t, .45); note('log', 45, t + .09, .45); }, meet: t => { run3('marimba', [0, 1, 2, 3, 4, 5], t, .07, .5); run3('kalimba', [3, 4, 5, 6], t + .28, .07, .4); },
  tale: (t, id) => { note('brush', 60, t, .5); for (const [i, n] of (THUMP[id] || []).entries()) for (const [d, v] of [[.12, 1], [.46, .7]]) { const a = t + n + d, k = v * (1 - i * .15); tone(out, 'sine', 92, a, .34, .5 * k, 40); note('stomp', 50, a, .6 * k); note('log', 41, a, .4 * k); note('skin', 53, a, .8 * k); tone(out, 'triangle', 520, a, .2, .72 * k, 210); tone(out, 'sine', 250, a, .26, .5 * k, 125); } if (SONGS[id] && BOSS.includes(id)) { duck(t, .27, 3.4); [[0, 0], [1, .24], [2, .48], [3, .84]].forEach(([i, d]) => { const m = [65, 69, 72, 77][i] + key; note(BAND[id].lead[0], m, t + d, .4, i < 3 ? .3 : 1.1); note('kalimba', m - 12, t + d, .35); }); BOSSY[id].out(t + 1.3); } else run3('kalimba', [0, 2, 3, 4], t + .08, .1, .4); },
  rush: t => { for (let i = 0; i < 15; i++) note('stomp', 58 + (i % 2) * 3, t + i * BEAT / 2, .22 + i * .03); for (let i = 0; i < 28; i++) note('tock', 56 + (i * 7) % 12, t + i * BEAT / 4, .08 + i * .009); note('horn', 50 + key, t, .3, 2); hiss(out, t, 3.4, .05, 260, 'bandpass', 2400); },
  lamp: (t, i = FX.lamps++) => { note('snap', 64, t, .2); note('box', LADDER[4 + i % 7] + key, t, .45); note('box', LADDER[4 + i % 7] + key, t, .3, 9, echo); }, lamps: 0,
  pick: (t, i) => { note('tock', 66, t, .3); sign(i, t + .02, .22); },
  place: (t, i) => { carved('setting', t, .3, 1.35, .5); carved('pebble', t, 1.1, .85); note('stomp', 62, t, .25); if (i !== undefined) sign(i, t + .07, .5); },
  upgrade: (t, i, lv = 2) => { carved('crackle', t, .7, 1.15); carved('ice', t + .1, .16, 1.25); run3('xylo', [2, 4, 6], t + .04, .05, .3); if (i === undefined) return run3('marimba', [0, 2, 3, 5], t, .06, .5); const M = MATE[i] || MATE[0]; sign(i, t + .12, .55, 1); sign(i, t + .12 + (M.n.length + 1) * M.gap, .55, lv > 2 ? 2 : 1); if (lv > 2) run3('box', [3, 4, 5, 6, 8], t + .3, .06, .4, 1); },
  master: (t, i, p) => { FX.upgrade(t, i, 3); skill(t + .62, i, p, 1); }, skill: (t, k, v = .5) => skill(t, k >> 1, k & 1, v),
  stone: (t, i) => { carved('setting', t, .8, 1); note('stomp', 56, t + .225, .4); if (i !== undefined) sign(i, t + .26, .4, 0, -7, 1.7); },
  carve: t => { [0, .11, .22].forEach((d, i) => { carved('crackle', t + d, .4, 1 + i * .12, .12); note('marimba', chordNote(i, 1), t + d, .4); }); carved('ice', t + .24, .1, 1.3); },
  // Building work on the map: 1 is repairs, 2 carved stonework, 3 golden lantern tops. Stone is chiselled in time; gold is a short tap, then the lanterns ring one after another and shine.
  finer: (t, grade = 1) => {
    const chip = (d, m, v) => { note('snap', m, t + d, v); note('tock', m - 4, t + d, v * .9); }; if (grade < 3) { const l = grade < 2 ? [0, .14, .28] : [0, .12, .24, .48, .6, .72, .96]; l.forEach((d, i) => { chip(d, 60 + i % 3 * 4, i % 3 ? .4 : .6); note('marimba', chordNote(i % 3 + Math.floor(i / 3), 1), t + d, .38); }); if (grade > 1) { const e = 1.2; note('stomp', 56, t + e, .55); note('log', 47, t + e, .5); [0, 1, 2, 3].forEach(i => note('marimba', chordNote(i, 1), t + e, .4)); hiss(out, t + e, .3, .1, 900, 'lowpass'); } return; }
    duck(t, .3, 2.6); [0, .1].forEach((d, i) => chip(d, 64 + i * 4, .4)); [0, 1, 2, 3, 4, 6].forEach((c, i) => { const d = .26 + i * .15; note('bell', chordNote(c, 1), t + d, .5); note('kalimba', chordNote(c, 1), t + d, .45); note('box', chordNote(c + 3, 1), t + d + .05, .22, 9, echo); }); const e = 1.3; [0, 1, 2, 3].forEach(i => { note('horn', chordNote(i, 0), t + e, .45, 1.1); note('bell', chordNote(i + 3, 1), t + e, .42); }); note('stomp', 56, t + e, .6); for (let i = 0; i < 6; i++) note('sleigh', 60 + i, t + e + i * .09, .3 - i * .035); hiss(out, t + .3, 1.1, .05, 1800, 'bandpass', 6000);
  },
  // Ladders and rams: wood creaking up and knocking home, a log's slow swing, its blow, and the long clatter of a sweep.
  ladderset: t => { [0, .34, .62, .86, 1.06, 1.22, 1.36].forEach((d, i) => { note('block', 57 + i * 2, t + d, .2 + i * .03); hiss(out, t + d, .07, .07, 700 + i * 130, 'bandpass'); }); },
  ladderup: t => { knock(t, .55, 57); knock(t + .11, .4, 62); note('marimba', chordNote(2, 0), t, .3); },
  logset: t => { hiss(out, t, .5, .1, 380, 'bandpass'); [0, .4, .8].forEach((d, i) => note('skin', 48 + i * 2, t + d, .34 + i * .08)); swell(t + .9, .85, 1, .2, 240, 1100); },
  rammed: t => { boom(t, .6, .4); splinter(t + .02, 5, .4, .035); }, thrown: t => { boom(t, .4, .3); [0, 2, 4].forEach((c, i) => note('bell', chordNote(c, 1), t + .03 + i * .07, .45)); note('log', 60, t + .1, .5, 9, out, -9); },
  timber: (t, n = 1) => { swell(t, .3, .55, .2 + Math.min(6, n) * .025, 500, 1900); for (let i = 0; i < 3 + Math.min(6, n); i++) note(i % 2 ? 'log' : 'block', 66 - i * 3, t + .03 + i * .055, .4 - i * .02); },
  sweptout: (t, n = 1) => { knock(t, .6, 48); splinter(t + .03, 6, .4, .05); note('stomp', 54, t, .5); if (n > 2) run3('marimba', [0, 2, 4, 6].slice(0, 2 + Math.min(2, n - 2)), t + .12, .07, .4); },
  // The Nudgeling. "big" is a giant one, and "id" says whose strain it is.
  nudging: (t, big, id) => { strained(); if (strains.length > 1) return; const bus = ac.createGain(); bus.connect(out); strains.push({ id, bus, end: t + 2.7 }); [0, .5, .94, 1.32, 1.65, 1.93, 2.17, 2.38].forEach((d, i) => { const f = 560 + i * 46; imp(bus, t + d, f, f * 1.32, .15 + (i % 2) * .05, .13 + i * .012, big); if (big && i % 2 === 0) note('skin', 52 + i, t + d, .35, 9, bus); }); },
  nudged: (t, big) => { [0, .13, .26, .43].forEach((d, i) => { const f = [980, 1120, 980, 1310][i]; imp(out, t + (big ? d * 1.35 : d), f * .8, f, .1, .2, big); }); if (!big) note('pluck', 72, t + .02, .35, .3, out, 7); },
  startled: (t, big) => { note('snap', 68, t, .5); imp(out, t, 620, 1720, .16, .28, big); [0, .09, .18].forEach((d, i) => imp(out, t + .2 + d, 1300 - i * 190, 900 - i * 150, .1, .17, big)); },
  foiled: (t, big) => { imp(out, t, 760, 520, .16, .2, big); imp(out, t + .2, 640, 330, .3, .2, big); },
  smash: t => { duck(t, .45, .4); carved('shatter', t, .95); note('stomp', 55, t, .5); },
  // Stone wearing out: a dry crack at each of three steps, a grind each time it rocks, and its pieces knocking on the ledges below. "n" is the step, or how often the piece has landed.
  // A stone lights up in the Hollow Mountain, after its thud: two soft notes, a step higher for each stone already glowing. Not more than once in a second and a half, and softer in a busy moment.
  lit: (t, n = 1) => { if (t - litAt < 1.5 && t >= litAt) return; const v = t - litAt < 6 ? .6 : 1, c = 3 + (Math.max(1, n | 0) - 1) % 5; litAt = t; note('kalimba', chordNote(c, 1), t + .22, .34 * v); note('bell', chordNote(c + 2, 1), t + .34, .2 * v); note('box', chordNote(c + 2, 1), t + .34, .16 * v, 9, echo); },
  crack: (t, n = 1) => { carved('crackle', t, .14 + n * .08, 1.3 - n * .16); if (n > 2) carved('shatter', t + .07, .1, 1.35, .5); },
  grind: t => { carved('drag', t, .6); note('log', 42, t + .1, .2, 9, out, -2); },
  chunk: (t, n = 1) => { carved('pebble', t, [.55, .55, .34, .42][n] || .34, .8 + Math.random() * .3 - (n === 3 ? .15 : 0)); },
  // What mates do. Quick ones stay short and quiet, because there may be dozens.
  thud: t => { carved('pebble', t, .5, .92 + Math.random() * .2); }, rumble: t => { carved('rubble', t, .5, .8, .5); note('stomp', 55, t, .4); },
  prick: t => { note('xylo', chordNote(4, 2), t, .3); note('brush', 72, t, .25); }, tick2: t => note('block', 60 + Math.random() * 6, t, .24), clank: t => { note('block', 48, t, .3); note('lid', 72, t, .12); },
  coin: t => { note('kalimba', chordNote(3, 2), t, .3); note('kalimba', chordNote(5, 2), t + .06, .3); }, ring: t => { note('bell', chordNote(3, 1), t, .5); note('tock', 58, t, .25); }, chime: t => note('bell', chordNote(5, 1), t, .3),
  burn: t => { note('snap', 60 + Math.random() * 9, t, .22); hiss(out, t, .07, .05, 1300, 'bandpass'); }, pull: t => { note('pluck', chordNote(0, 1), t, .55, .3, out, 7); note('pluck', chordNote(2, 1), t + .09, .45, .3, out, -5); note('brush', 66, t, .2); }, thrum: t => { note('skin', 60, t, .4); note('skin', 65, t + BEAT / 4, .2); },
  kick: t => { carved('whoosh', t, .35, 1.7); carved('pebble', t, .8, .7); note('stomp', 62, t, .5); note('flute', 70 + key, t + .03, .32, .3, out, 12); }, roll: t => { carved('rubble', t, .3, 1.1, .35); }, shove: t => { carved('drag', t, .6, .9); carved('boulder', t + .12, .55, 1.15, .6); note('stomp', 55, t + .12, .5); },
  beam: t => { note('box', chordNote(6, 1), t, .4); note('box', chordNote(8, 1), t + .05, .35); note('box', chordNote(8, 1), t + .05, .3, 9, echo); }, spring: t => { note('pluck', chordNote(0, 1), t, .5, .25, out, 14); note('tock', 60, t, .3); }, snare: t => { note('pluck', chordNote(3, 1), t, .5, .2, out, -8); note('brush', 70, t, .3); },
  // What critters do.
  bite: t => note('tock', 72 + Math.random() * 5, t, .2), bump: t => { carved('pebble', t, .6, .85); note('block', 55, t, .2); }, split: t => { carved('shatter', t, .42, 1.35, .6); }, mend: t => { note('flute', chordNote(4, 1), t, .2, .16, out, 5); }, hop: t => { tone(out, 'sine', 250, t, .15, .18, 640); note('tock', 58, t, .25); },
  leak: t => { duck(t, .36, .9); note('box', 74 + key, t, .5, .5, out, -12); note('snap', 50, t, .5); hiss(out, t, .4, .25, 1800, 'bandpass', 300); note('horn', 50 + key, t + .12, .55, .6, out, -5); note('stomp', 54, t + .12, .8); },
  dangle: t => { note('pluck', 74 + key, t, .45, .18, out, -8); note('pluck', 62 + key, t + .17, .45, .2, out, 10); }, fizz: t => { note('snap', 66, t, .6); hiss(out, t, .16, .22, 3400); run3('xylo', [6, 5, 4], t, .03, .3); note('stomp', 66, t, .5); },
  scald: t => { hiss(out, t, .2, .1, 3000, 'bandpass'); note('tock', 50, t, .2); },
  // Waves, prizes and powers.
  wave: (t, last) => { duck(t, .35, .8); note('stomp', 58, t, .8); note('stomp', 58, t + BEAT / 2, .6); [0, 1, 2].forEach(i => { const d = i * BEAT / 4; const m = chordNote(i, 0) + (chord[0] < 50 ? 12 : 0); note('horn', m, t + d, .5, (last ? 1 : .5) - d); note('squeeze', m + 12, t + d, .4, (last ? 1 : .5) - d); }); if (last) { run3('marimba', [0, 1, 2, 3, 4, 5], t, .05, .45); for (let i = 0; i < 8; i++) note('skin', 60 + i % 2 * 3, t + i * .06, .2 + i * .04); } },
  // Hollow Mountain: the low double beat that warns of the glow, the glow itself, the quiet beat under a wave, and water somewhere in the dark
  heartsoon: t => { duck(t, .3, 1.9); for (const u of [0, .9]) for (const [d, v] of [[0, 1], [.3, .75]]) { tone(out, 'sine', 88, t + u + d, .34, .35 * v, 40); note('stomp', 50, t + u + d, .35 * v); tone(out, 'triangle', 520, t + u + d, .24, 1.1 * v, 230); note('log', 56, t + u + d, 1 * v); } }, heart: t => { duck(t, .3, 1); boom(t, .7, .6); note('bell', 62, t + .05, .4); note('bell', 69, t + .16, .3); }, pulse: t => { tone(out, 'sine', 70, t, .22, .5, 38); tone(out, 'sine', 62, t + .28, .3, .38, 34); tone(out, 'triangle', 430, t, .16, .16, 190); tone(out, 'triangle', 390, t + .28, .18, .11, 170); }, drip: t => { note('xylo', 86, t + .7, .22, 9, echo); note('xylo', 79, t + .78, .14, 9, echo); },
  clear: t => { run3('marimba', [0, 1, 2, 3], t, .06, .5); run3('kalimba', [3, 4, 5], t + .18, .06, .4); note('shake', 60, t + .3, .4); },
  bug: t => { [6, 7, 8, 7, 8, 9].forEach((i, j) => { note('xylo', chordNote(i, 1), t + j * .06, .35); note('xylo', chordNote(i, 1), t + j * .06, .2, 9, echo); }); }, tap: (t, i = 0) => { note('xylo', LADDER[5 + i % 6] + key, t, .5); note('lid', 72, t, .2); },
  // Coins poured into the power: it climbs from how full it was to how full it is now, both 0 to 1, and leaves the top for the ready sound.
  fill: (t, from = 0, to = 1) => { const a = Math.max(0, Math.min(1, +from || 0)), b = Math.max(a, Math.min(1, +to || 0)), k = 3 + Math.round((b - a) * 4); for (let i = 0; i < k; i++) { const at = a + (b - a) * i / (k - 1), d = i * .055; note('skin', 58 + at * 9, t + d, .3 + at * .25); note('kalimba', LADDER[2 + Math.round(at * 6)] + key, t + d, .3 + at * .15); } note('lid', 72, t, .15); },
  // One level 3 mate is made the champion: open fifths in the land's key, so it fits every tune, with the mate's own instrument on top.
  champion: (t, i = 0) => { duck(t, .3, .9); boom(t, .5, .5); [[62, 0, .1], [69, .13, .1], [74, .26, .5]].forEach(([m, d, l]) => { note('horn', m + key, t + d, .55, l); note('squeeze', m + key, t + d, .3, l); note('marimba', m + key, t + d, .5); note('skin', 60 + d * 20, t + d, .5); }); note('horn', 69 + key, t + .26, .35, .5); note('bell', 74 + key, t + .26, .35); sign(i, t + .3, .5, 1); },
  // The champion's attack: the same figure as skill, a little louder, with weight under it.
  feat: (t, k, v = .5) => { skill(t, k >> 1, k & 1, v * 1.3); note('stomp', 55, t, v * .8); note('log', 45, t, v * .7); note('horn', chordNote(0, 1), t, v * .34, .16); note('marimba', chordNote(2, 1), t + .02, v * .36); },
  // A slam or the power lands on a big beat of the festival. It climbs with every one in a row.
  onbeat: (t, streak = 1) => { const c = 3 + Math.min(6, Math.max(0, (streak | 0) - 1)); note('bell', chordNote(c, 1), t, .35); note('xylo', chordNote(c, 1), t, .5); note('box', chordNote(c + 2, 1), t + .05, .35); note('snap', 66, t, .3); },
  // The festival's thunder marks a column, then lands. The tune plays the roll and the great drum itself, so these only add the spark.
  marked: t => { note('box', chordNote(5, 1), t, .3); note('box', chordNote(4, 1), t + .08, .25); hiss(out, t, .25, .05, 2600, 'bandpass', 1400); },
  bolt: t => { carved('crackle', t, .8, 1.1); hiss(out, t + .02, .16, .12, 1600, 'bandpass', 600); },
  // The power is full: a short lift of a fifth.
  ready: t => { note('skin', 62, t, .4); note('skin', 66, t + .09, .5); note('marimba', 69 + key, t, .45); note('marimba', 74 + key, t + .09, .5); note('horn', 74 + key, t + .09, .3, .3); note('bell', 81 + key, t + .09, .25); },
  // The wrecking stone on its rope. "n" is how many this swing has struck so far: each hit is one step further up the chord and lands a little harder. A web already has "swing", so the stone's is "ropeswing".
  ropeout: t => { tone(out, 'sawtooth', 62, t, .3, .3, 118, 1100); hiss(out, t, .26, .22, 620, 'bandpass', 1050); note('log', 58, t, .4); for (let i = 0; i < 6; i++) note('tock', 55 + i, t + .05 + i * .042, .34 - i * .02); },
  ropeswing: t => { carved('whoosh', t, .85, .72); swell(t, .3, .68, .4, 170, 520, 'lowpass'); note('log', 47, t, .25); },
  wreck: (t, n = 1) => { const i = Math.min(12, Math.max(1, n | 0)) - 1, v = .62 + i * .035; carved('boulder', t, v * .85, 1.2 + i * .012, .42); note('stomp', 57 - i * .4, t, v * .4, .24); note('marimba', chordNote(i, 1), t, v * (.8 - i * .06), .3); note('xylo', chordNote(i, 0), t, v * (.4 - i * .02), .2); if (i > 2) note('horn', chordNote(i, 0), t, v * .22, .12); if (i % 3 === 0) { duck(t, .4, .3); carved('shatter', t + .02, .12 + i * .02, 1.3, .5); } },
  ropeready: t => { note('tock', 56, t, .3); note('tock', 59, t + .09, .3); note('kalimba', chordNote(0, 1), t + .18, .4, .5); note('marimba', chordNote(0, 1), t + .18, .25, .5); },
  slam: (t, why, hit) => { if (why) { note('stomp', 60, t, .6); splinter(t, 4, .4, .03); run3(why === 'echo' ? 'bell' : 'horn', [3, 2], t, .1, .4, 0, .2); return; } const k = Math.min(1, Math.max(0, (hit || 0) - 1) / 7); boom(t, .34 + k * .62, .5 + k * .6); if (k > .2) carved('rubble', t + .06, .15 + k * .45, 1.05 - k * .15, .6 + k); if (k > .4) landing(t, .4 + k * .4); [0, 2, 3, 5].slice(0, 2 + Math.round(k * 2)).forEach(i => note('marimba', chordNote(i, 1), t, .3)); note('horn', chordNote(0, 0), t, .4 + k * .2, .35 + k * .4); },
  // A slam running along touching stone: one step up the chord for each stone further away, harder each time. With five or more, the last one lands low and wide.
  answer: (t, far = 1) => { const i = Math.min(8, far), v = Math.min(1, .55 + i * .08); carved('boulder', t, v * 1.0, .95 + i * .045, .6); note('stomp', 64 - i, t, v * .4); note('marimba', chordNote(i, 1), t, v * .6); if (i > 2) note('horn', chordNote(i - 1, 0), t, v * .3, .16); },
  deep: (t, n = 5) => { const v = Math.min(1, .7 + n * .04); duck(t, .3, 1); boom(t + .1, v * .7, .8); [0, 1, 2, 3].forEach(i => { note('horn', chordNote(i, 0), t + .1 + i * .015, v * .4, .75); note('marimba', chordNote(i, 0), t + .1 + i * .02, v * .5); }); landing(t + .1, v * .8); carved('rubble', t + .2, .4, .85, 1.5); },
  rockfall: t => { boom(t, .8, .9); [[.1, .45, 1.25], [.21, .6, .95], [.36, .4, 1.15], [.52, .3, 1.3]].forEach(([d, v, r]) => carved('boulder', t + d, v, r, .7)); carved('rubble', t + .08, .6, .9); landing(t + .21, .6); run3('horn', [0, 2, 3, 5], t, .02, .4, 1, .9); run3('marimba', [6, 5, 4, 3, 2, 1, 0], t + .05, .07, .4); },
  flood: t => { duck(t, .36, 1.1); carved('boil', t, .4, 1.2); hiss(out, t, 1.1, .5, 2800, 'bandpass', 420); hiss(out, t, 1, .3, 500, 'lowpass'); for (let i = 0; i < 9; i++) tone(out, 'sine', 700 - i * 40 + Math.random() * 200, t + i * .09, .07, .13, 1100 - i * 50); for (let i = 0; i < 9; i++) note('marimba', chordNote(8 - i, 1), t + i * .055, .4); },
  song: t => { boom(t, .8, .8); [0, 1, 2, 3, 4].forEach(i => { note('hum', chordNote(i, 0), t + i * .03, .55, 1.4); note('horn', chordNote(i, 0), t + i * .03, .2, 1.1); }); run3('bell', [3, 5], t + .1, .16, .4); }, drive: t => { for (let i = 0; i < 10; i++) note('skin', 58 + i, t + i * .045, .25 + i * .045); run3('squeeze', [0, 1, 2, 3, 4, 5], t, .06, .35, 1, .1); note('stomp', 60, t + .46, .6); carved('whoosh', t + .1, .5, 1); carved('boulder', t + .46, .5, 1.1, .6); },
  // Weather and traps.
  windwarn: t => { duck(t, .4, 1.2); hiss(out, t, 1, .14, 420, 'bandpass', 1300); note('flute', 74 + key, t, .3, .8, out, 5); note('sleigh', 60, t + .1, .4); note('sleigh', 60, t + .4, .4); }, gust: t => { carved('whoosh', t, .26, .62); carved('slide', t + .1, .07, 1.6, .8); hiss(out, t, .9, .36, 420, 'bandpass', 2300); hiss(out, t + .15, .7, .16, 1400, 'bandpass', 500); for (let i = 0; i < 5; i++) note('sleigh', 60 + i, t + i * .09, .4); }, freeze: t => { carved('ice', t, .22, 1.5, .5); run3('box', [8, 7, 6], t, .045, .35, 1); note('block', 72, t, .3); }, thaw: t => { carved('ice', t, .5); run3('box', [5, 6, 8], t, .045, .4, 1); note('tock', 66, t, .4); },
  breath: t => { hiss(out, t, .9, .3, 700, 'bandpass', 2600); carved('whoosh', t, .6, .55); carved('ice', t + .35, .2, 1.2); note('horn', 45 + key, t, .6, .8, out, -3); run3('box', [9, 8, 7, 6], t + .1, .06, .35, 1); }, steamwarn: t => { duck(t, .4, 1.2); for (let i = 0; i < 9; i++) tone(out, 'sine', 510 + i * 66, t + i * .11, .09, .2, 360); [0, .33, .6, .8].forEach(d => note('lid', 60, t + d, .3)); note('flute', 84 + key, t + .3, .22, 1, out, 10); }, steam: t => { duck(t, .54, .7); hiss(out, t, .6, .45, 2600, 'bandpass'); hiss(out, t, .55, .3, 700, 'lowpass'); note('stomp', 54, t, .8); note('lid', 50, t, .7); note('lid', 57, t + .12, .5); note('flute', 86 + key, t, .3, .5, out, 5); }, cook: t => { hiss(out, t, .5, .2, 5200); note('lid', 53, t, .7); run3('xylo', [2, 3, 4, 5], t, .04, .4); },
  webwarn: t => { duck(t, .45, .7); [81, 82, 84, 85, 87].forEach((m, i) => note('pluck', m + key, t + i * .07, .3)); }, web: t => { note('brush', 66, t, .4); [3, 5, 6, 8].forEach((c, i) => { note('pluck', chordNote(c, 1), t + i * .035, .5); note('pluck', chordNote(c, 1), t + i * .035, .3, 9, echo); }); }, torn: t => { note('snap', 62, t, .7); [8, 6, 5, 3].forEach((c, i) => note('pluck', chordNote(c, 1), t + i * .03, .5, .2, out, -6)); }, caught: t => { note('pluck', 57 + key, t, .6, .4, out, -5); note('log', 50, t, .4); }, swing: t => { note('pluck', 62 + key, t, .4, .3, out, 9); note('brush', 58, t, .3); }, aim: (t, b) => { duck(t, .4, 1.4); BOSSY[b || bossNow() || 'B'].aim(t); },
  boss: (t, b, two) => { BOSSY[b].in(t); duck(t, .15, two ? 2.4 : 1.8); note('snap', 48, t, .8); if (two) [0, 1, 2].forEach(i => { const m = [62, 65, 69][i] + key + BAND[b + 2].shift; note('horn', m, t + .9 + i * .14, .6, i < 2 ? .16 : .8); note('bell', m + 12, t + .9 + i * .14, .4); }); }, fell: (t, b) => { boom(t, .85, 1.1); carved('rubble', t + .15, .4, .8); duck(t, .11, 2.2); BOSSY[b].out(t); [0, 1, 2, 3, 4].forEach(i => { const m = [62, 66, 69, 74, 78][i] + key; note('marimba', m, t + .5 + i * .1, .55); note('horn', m - 12, t + .5 + i * .1, .3, 1.2 - i * .1); }); },
  // Newer moments: a free mate, a critter blown into stone, a boss calling for help, and the coin thief.
  slide: t => { carved('shatter', t, .7, .85); carved('rubble', t + .06, .75, .9); tone(out, 'sine', 140, t, .5, .35, 34); duck(t, .3, .7); }, saved: t => { [6, 5, 4, 5, 6, 8].forEach((c, i) => note('kalimba', chordNote(c, 1), t + i * .055, .3)); note('lid', 72, t + .3, .25); note('tock', 56, t, .4); },
  burst: t => { carved('boulder', t, .5, 1.25, .5); note('stomp', 57, t, .4); note('squeeze', chordNote(0, 1), t, .5, .3, out, -14); [0, 1, 2].forEach(i => tone(out, 'triangle', 620 + i * 130, t + .14 + i * .06, .1, .12, 300, 2600)); },
  gift: (t, i) => { FX.place(t, i); run3('kalimba', [3, 4, 5, 6], t + .12, .06, .35); }, crash: t => { carved('shatter', t, .5, 1.25, .7); carved('pebble', t, .7, .7); note('stomp', 62, t, .3); },
  call: (t, b) => { duck(t, .4, .9); const k = { Y: 'horn', Z: 'squeeze', W: 'bow' }[b] || 'horn'; [[0, .16], [.18, .16], [.36, .6]].forEach(([d, l], j) => { note(k, chordNote(j, 1), t + d, .7, l); note('hum', chordNote(j, 0), t + d, .5, l); note('skin', 58 + j * 2, t + d, .5); }); },
  pinch: (t, n) => { note('kalimba', chordNote(5, 1), t, .3); note('kalimba', chordNote(3, 1), t + .06, .3); note('tock', 70, t + .1, .25); }, sack: t => { note('stomp', 63, t, .5); for (let i = 0; i < 8; i++) note('lid', 74 + (i * 5) % 9, t + i * .045, .3 - i * .02); run3('kalimba', [2, 3, 5, 6], t + .05, .06, .4); }, fled: t => { [4, 3, 1].forEach((c, i) => note('xylo', chordNote(c, 1), t + i * .1, .5)); note('squeeze', chordNote(0, 1), t + .32, .4, .4, out, -4); },
  // The great bell, the snow on the summit and the boiling pot.
  show: (t, k) => { if (k === 'bell') { note('bell', 50 + key, t, .5); note('log', 50, t, .4); } else if (k === 'snow') { hiss(out, t, .8, .16, 900, 'lowpass'); run3('box', [5, 4, 3], t, .12, .35, 1); } else { for (let i = 0; i < 6; i++) tone(out, 'sine', 140 + i * 18, t + i * .1, .1, .22, 90); note('lid', 52, t + .3, .4); } },
  loosen: (t, k, left = 1) => { note('log', 47, t, .7); const v = .7 - left * .12; if (k === 'bell') note('bell', 50 + key + (3 - left) * 2, t, v); else if (k === 'snow') { carved('slide', t, .5, 1.3, .7); note('box', LADDER[8 - left] + key, t, v); } else { note('lid', 58 - left * 3, t, v + .1); note('lid', 60 - left * 3, t + .09, v); carved('boil', t, .35, 1.2, .5); } if (!left) run3('marimba', [0, 2, 3, 5], t + .15, .07, .5); },
  bring: (t, k) => { for (let i = 0; i < 6; i++) { note('skin', 58 + i, t + i * .06, .3 + i * .07); note('tock', 52 + i * 2, t + i * .06, .3); } if (k === 'bell') note('squeeze', 45 + key, t, .3, .45, out, -4); },
  showfall: (t, k) => { boom(t, .9, 1.2); if (k === 'bell') { const r = 2 ** (key / 12); carved('gong', t, .9, r); carved('gong', t + .01, .5, r / 2); note('bell', 74 + key, t + .02, .35); carved('gong', t + .62, .3, r); carved('rubble', t + .15, .4, .9); }
    else if (k === 'snow') { carved('slide', t, 1, .85); carved('ice', t + .1, .45, .8); carved('ice', t + .55, .3, 1.1); for (let i = 0; i < 9; i++) note('box', LADDER[11 - i] + key, t + i * .06, .35); } else { carved('boil', t, .9, .85); carved('boil', t + .35, .5, 1.1); hiss(out, t, 1.3, .35, 2400, 'bandpass', 600); [48, 53, 50, 57, 46].forEach((m, i) => note('lid', m, t + i * .11, .9 - i * .1)); note('flute', 86 + key, t, .35, .8, out, 7); } },
  // The end of a run.
  won: t => { sunrise(t); duck(t, .09, 2.6); note('stomp', 58, t, .8); [[62, 0, 1], [66, .12, 1], [69, .24, 1], [74, .36, 3], [73, .84, 1], [74, .96, 9]].forEach(([m, d, l]) => { note('marimba', m + key, t + d, .55); note('horn', m - 12 + key, t + d, .45, l * .12 + .06); }); [50, 57, 62, 66, 69].forEach(m => note('hum', m + key, t + .96, .3, 1)); for (let i = 0; i < 8; i++) note('skin', 60 + i % 3, t + .5 + i * .06, .2 + i * .04); note('stomp', 58, t + .96, .9); },
  flare: (t, i, of = 5) => { const l = [62, 66, 69, 74, 78, 81, 86], m = l[Math.min(6, i + Math.max(0, 7 - of))] + 12 + key; note('snap', 62, t, .4); note('bell', m - 12, t, .3); note('box', m, t, .5); note('box', m, t, .3, 9, echo); },
  // Two steps down, then up and home: not this time, but go again.
  lost: t => { duck(t, .09, 2.4); [62, 58].forEach((m, i) => { note('horn', m + key, t + i * .26, .4, .28); note('marimba', m + key, t + i * .26, .45); }); note('stomp', 54, t + .26, .5); [57, 60, 65, 69].forEach((m, i) => { note('marimba', m + key, t + .72 + i * .15, .45); note('kalimba', m + 12 + key, t + .72 + i * .15, .4, 9); }); [53, 60, 65].forEach(m => note('hum', m + key, t + 1.17, .3, .9)); note('lid', 78, t + 1.17, .2); }
};
// Set by measurement, so that big moments stand out and the ones that repeat stay in the background.
let litAt = -9;
const WARNS = new Set(['windwarn', 'steamwarn', 'webwarn', 'heartsoon', 'aim', 'leak']);
const VOLUME = { aim: 1.5, fill: .55, ready: .8, answer: .75, deep: 1.7, coin: .3, prick: .5, chime: .6, beam: .4, freeze: .45, thaw: .45, breath: .8, flare: .6, bug: .6, clear: .65, meet: .7, gift: .8, sack: .7, pinch: .5, call: 1.3, slide: 1.6, burst: 1.7, cook: .7, leak: 1.4, no: 1.7, gust: 1.8, rumble: 1.5, smash: 1.5, slam: 1.35, rockfall: 1.4, finer: .85, shove: 1.4, thud: .8, tale: .8, rush: 1.3, steamwarn: 1.7, windwarn: 1.9, webwarn: 2.1, grind: .9, wave: 1.8, boss: 1.7, spring: .8, ropeout: .8, ropeswing: 1, wreck: .9, ropeready: .25 };
// Sound must never stop play, so a fault is noted once and the game goes on.
let noted = false; const oops = e => { if (!noted) { noted = true; console.warn('Sound:', e && e.message); } };
const recent = {}, busy = {}, SMALL = new Set(['tick2', 'clank', 'bite', 'burn', 'thud', 'thrum', 'coin', 'prick', 'roll', 'scald', 'chunk', 'grind']); let runOf = 0, small = 0, smallAt = 0, trend = 0, last = 0;
// Repeats get quieter and the smallest sounds drop out in a crowd, so the important ones stay clear.
// Breaking stone: at most three of these are heard at once, and they step back while a warning has the music down.
const STONE = { crack: .22, grind: .42, chunk: .16 }; let grit = []; function buried(name, t) { const len = STONE[name]; if (!len) return false; grit = grit.filter(o => o.end > t); if (asleep || run && run.over || grit.length > 2 || grit.some(o => o.name === name && t - o.at < (name === 'chunk' ? .06 : .09))) return true; grit.push({ name, at: t, end: t + len }); return false; }
// A small sound that keeps coming back fast gets softer, down to about half, and recovers in a few seconds of rest.
const patter = {}; function tired(name, t) { if (!SMALL.has(name)) return 1; const h = patter[name] || (patter[name] = { n: 0, t }); h.n = h.n * Math.exp(-Math.max(0, t - h.t) / 2) + 1; h.t = t; return Math.max(.55, 1 - Math.max(0, h.n - 3) * (name === 'thud' ? .045 : .03)); }
function crowded(name, t) { if (!SMALL.has(name)) return false; small = Math.max(0, small - (t - smallAt) * 11); smallAt = t; if (small > 4.5) return true; small++; return false; }
function open() {
  if (ac) return; const C = root.AudioContext || root.webkitAudioContext; if (!C) return; ac = new C(); const lim = ac.createDynamicsCompressor(), side = v => { const g = ac.createGain(); if (!ac.createStereoPanner) { g.connect(musicBus); return g; } const p = ac.createStereoPanner(); p.pan.value = v; g.connect(p); p.connect(musicBus); return g; };
  lim.threshold.value = -12; lim.knee.value = 8; lim.ratio.value = 10; lim.attack.value = .002; lim.release.value = .14; master = ac.createGain(); master.gain.value = on ? 1 : 0; out = ac.createGain(); out.gain.value = .42; out.connect(master); rock = ac.createGain(); rock.connect(out); musicBus = ac.createGain(); musicBus.gain.value = REST; hush = ac.createGain(); musicBus.connect(hush); under = ac.createGain(); under.gain.value = apart ? 0 : 1; hush.connect(under); under.connect(master); left = side(-.45); right = side(.45); echo = ac.createGain(); echo.gain.value = .2;
  { const d = ac.createDelay(1), f = ac.createGain(), q = ac.createBiquadFilter(); d.delayTime.value = BEAT * .75; f.gain.value = .4; q.type = 'lowpass'; q.frequency.value = 2300; echo.connect(d); d.connect(q); q.connect(f); f.connect(d); q.connect(master); }
  const top = ac.createGain(); top.gain.value = .62; master.connect(lim); lim.connect(top); top.connect(ac.destination); final = top; noise = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; if (!warm.length) ready(['home', place[0]]); timer = setInterval(schedule, 40);
}
const Sound = root.Sound = {
  wake() {
    asleep = false; try { open(); } catch (e) { ac = null; oops(e); } if (ac && ac.state !== 'running') ac.resume().catch(() => {});
  },
  sync() { n = 0; }, sleep() { asleep = true; if (ac) ac.suspend().catch(() => {}); },
  music(v) { level = root.Sound.still && v > 1 && root.Sound.still() ? 0 : v; }, tune(v, k = 0) { if (!run) { place = PLACES[[v === 3 ? 3 : 0, 6, 9][k]] || PLACES[0]; } }, get level() { return level; },
  // Give it the run and the music follows it from then on. "last" is the final wave. home() goes back to the map's tune.
  // Starts the Festival of Thunder for this run, or takes it up again from "seconds" in. It stops by itself when the run is over.
  festival(g = run, seconds = 0) {
    if (!root.Thunder) return false; const list = [], calls = {}; for (const a of root.Festival && root.Festival.ARRIVALS || []) { const i = Math.round((a.beat - 4) * 4), c = Math.max(0, Math.min(4, a.c | 0)); if (i >= 0 && !(calls[i] ||= []).includes(c)) calls[i].push(c); } for (const P of Object.values(FEASTS)) { for (const [k] of [P.lead, P.twin, P.third].filter(x => x && x[0]).map(x => [x[0]])) for (let m = 72; m <= 88; m += 4) list.push([k, m]); if (P.arp) for (let m = 56; m <= 76; m += 4) list.push([P.arp[0], m]); if (P.pad) for (let m = 56; m <= 72; m += 4) list.push([P.pad, m]); for (const d in P.beat) list.push([d, 60]); }
    for (let m = 36; m <= 52; m += 4) list.push(['bass', m]); const seen = {}; warm = [...list.filter(([k, m]) => { const id = k + base(k, m); return !made[id] && !seen[id] && (seen[id] = 1); })];
    feast = { g, base: (running() ? ac.currentTime : own()) + .1 - seconds, live: running(), still: null, calls, i: Math.max(0, Math.ceil((root.Thunder.beatAt(Math.max(0, seconds)) - .001) * 4)) }; return true;
  },
  // Takes the tune up from another place, with a short dip so the join isn't a click.
  seek(seconds) {
    if (!feast || !root.Thunder || !(seconds >= 0)) return false; feastAt(); if (feast.still !== null) feast.still = seconds; else { const now = feast.live ? ac.currentTime : own(); feast.base = now - seconds; if (feast.live) { const p = hush.gain; p.cancelScheduledValues(now); p.setValueAtTime(0, now + .001); p.setTargetAtTime(1, now + .06, .04); } }
    feast.i = Math.max(0, Math.ceil((root.Thunder.beatAt(seconds + .05) - .001) * 4)); feast.shown = undefined; return true;
  },
  // What is being heard at this moment. "phase" runs from 0 to 1 within the beat, and "live" is false when there is no sound to follow. Null when no festival is on.
  beat() {
    if (!feast) return null; const T = Drum(), at = feastAt(), late = feast.live ? Math.min(.4, ac.outputLatency || ac.baseLatency || 0) : 0; let s = at - late;
    if (feast.still === null && feast.live) { const p = own(), guess = feast.shown === undefined ? s : feast.shown + (p - feast.seen); s = Math.abs(guess - s) > .08 ? s : guess + (s - guess) * .1; feast.shown = s; feast.seen = p; } else feast.shown = undefined;
    const beat = Math.max(0, T.beatAt(Math.max(0, s))); return { seconds: s, beat, phase: beat % 1, bar: Math.floor(beat / 4), section: T.sectionAt(beat).name, live: feast.live && on, done: beat >= T.BEATS };
  },
  follow(g, last = 10) {
    if (feast && feast.g !== g) feastEnd();
    run = g; ends = last; place = PLACES[g.stage] || PLACES[0]; tune = place[0]; key = place[1]; chord = SONGS[tune].chords[0]; heat = shine = 0; glow = -1; litAt = -9; boss = known = paid = null; fresh = {}; FX.lamps = 0; heardAt = {}; choiceAt = 0;
    const special = g.special && (root.Rules ? root.Rules.plan(g) : root.Battles && root.Battles.SPECIALS[g.stage]), S = special || root.Rules && (g.long ? root.Rules.plan(g) : root.Rules.STAGES[g.stage]); twist = special ? TWIST[special.id.replace(/2$/, '')] || null : null;
    const waves = !S ? '' : g.endless ? 'BY' + BOSS[S.map] : S.waves.join('').replace(/b/g, 'B'); land = Math.max(0, ['temple', 'summit', 'kettle', 'wood'].indexOf(place[0])); page = 'run'; second = false; ready([twist && twist.band || tune, ...[...BOSS].filter(b => waves.includes(b)).map(b => formed(g, b) ? b + 2 : b)]);
  },
// The map. "stage" is the tower picked there, whose instruments are carved while the player looks around.
  home(stage, tab = 'map') { if (feast) feastEnd(); const p = PLACES[stage], was = land; if (run || tab !== page) idle = 0; run = twist = null; level = 1; page = tab; if (p) land = Math.max(0, ['temple', 'summit', 'kettle', 'wood'].indexOf(p[0])); if (land !== was) idle = 0; const h = land ? 'home' + land : 'home'; ready(p ? [h, p[0]] : [h]); if (asleep && ac) this.wake(); },
  // The storyteller, over the music, which steps back until the voice has finished. Gives back a way to stop it.
  decode(b) { try { open(); } catch (e) { oops(e); } return ac ? ac.decodeAudioData(b.slice(0)) : Promise.resolve(null); },
  speak(b, call) {
    const s = ac.createBufferSource(), v = ac.createGain(), t = ac.currentTime, low = call ? .6 : .32; let over = false; s.buffer = b; v.gain.value = VOICE; s.connect(v); v.connect(master); under.gain.cancelScheduledValues(t); under.gain.setTargetAtTime(apart ? 0 : low, t, .08); s.start(t + .02);
    const end = () => { if (over) return; over = true; const n = ac.currentTime; under.gain.cancelScheduledValues(n); under.gain.setTargetAtTime(apart ? 0 : 1, n, .25); }; s.onended = end;
    return () => { if (over) return; v.gain.setTargetAtTime(0, ac.currentTime, .03); try { s.stop(ac.currentTime + .2); } catch { } end(); };
  },
  // Hushes the game's own music while a story chapter plays its own.
  aside(v) { apart = v; if (ac) { under.gain.cancelScheduledValues(ac.currentTime); under.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, v ? .1 : .4); } },
  toggle(v) { on = v; if (master) master.gain.value = on ? 1 : 0; },
  play(name, a, b, late) { if (!ac || !on || asleep && STONE[name]) return; if (ac.state !== 'running') { if (!late) ac.resume().then(() => this.play(name, a, b, true)).catch(() => {}); return; } if (name === 'tick' && level > 1 && run && !run.over) name = 'tick2'; const t = ac.currentTime, f = FX[name]; if (!f || t - (recent[name] ?? -1) < (name === 'thud' ? .15 : name === 'wreck' ? .02 : name === 'coin' && breath ? 2.2 : .045) || buried(name, t) || crowded(name, t)) return; recent[name] = t; if (WARNS.has(name)) { const p = rock.gain; p.cancelScheduledValues(t); p.setTargetAtTime(.4, t, .02); p.setTargetAtTime(1, t + .9, .15); } volume = (VOLUME[name] || 1) * tired(name, t) * (STONE[name] && t < dip.end ? .5 : 1) * (breath && name === 'coin' ? .3 : 1); try { f(t + .003, a, b); } catch (e) { oops(e); } volume = 1; },
  // A slam sets off "total" touching stones, then each answers: "far" is how many steps away it is, "n" how many have answered so far. Stones that answer together make one sound.
  run(total) { runOf = total; }, answer(far, n) { this.play('answer', far); if (n === runOf && n > 4) this.play('deep', n); },
  // A level 3 choice has just been drawn. The more level 3 mates there are, the longer each one waits before it is heard again, and a full wall makes them softer.
  // Of those drawn in the same moment, the one that has been silent longest is heard.
  choice(look, champion) { if (LOOKS.includes(look) && ac && on) { wanted.add(look); if (champion) crowned.add(look); } },
  // Each knock-off plays the next note up; a pause of over a second starts again from the bottom. "type" is who fell.
  off(chain, type, big) { try { this.fall(chain, type, big); } catch (e) { oops(e); } },
  fall(chain, type, big) {
    if (!ac || ac.state !== 'running' || !on) return; const t = ac.currentTime + .003; trend = t - last > 1.1 ? 0 : Math.min(LADDER.length - 1, trend + 1); last = t; const step = LADDER[trend], m = step + key + (step % 12 === 0 && chord.some(c => c % 12 === 1) ? 1 : 0); note('marimba', m, t, .45); note('xylo', m + 12, t, .3 + .03 * Math.min(5, chain)); tone(out, 'sine', 480, t, .06, .5, 1500);
    if (type && BOSS.includes(type)) return this.play('fell', type); const c = CRY[type]; if (type === 'q' && t - (busy.cry || -1) > .07) { busy.cry = t; const j = .94 + Math.random() * .12; imp(out, t, 700 * j, 1240 * j, .11, .12, big); imp(out, t + .12, 1240 * j, 460 * j, .24, .12, big); } else if (c && t - (busy.cry || -1) > .07) { busy.cry = t; const j = .92 + Math.random() * .16; tone(out, c[3], c[0] * j, t, c[2], .09, c[1] * j, 2600); }
    if (chain > 1) { const c = Math.min(6, chain); note('stomp', 64 - c, t, .2 + c * .05); carved('boulder', t, .16 + c * .06, 1.35 - c * .05, .3 + c * .06); note('marimba', m + 12, t, .1 + .04 * c, 9, echo); }   // each step of a tumble hits harder
    if (chain > 3) duck(t, .45, .3); if (chain > 2) { const r = Math.min(4, chain - 3); [0, 1, 2].forEach(i => note('horn', chordNote(i + r, 0) + (chord[0] < 50 ? 12 : 0), t + i * .012, .22, .3)); }
  },
  _: { kit: { tone, hiss, swell, boom, knock, splinter, run3, duck, chordNote, carved, get out() { return out; }, get key() { return key; } }, get ac() { return ac; }, get under() { return under; }, get last() { return final; }, LIGHT, turned, get glow() { return glow; }, set glow(v) { glow = v; }, get shine() { return shine; }, PAGES, FEAST, FEASTS, get feast() { return feast; }, SKILL, LOOKS, SONGS, BAND, FX, PLACES, MAKE, buffer, note, carved, cut, hew() { for (const q of root.Grit ? root.Grit.names : []) quarry(...q); }, MOTIF, ahead, get cue() { return cue; }, get now() { return { tune, key, energy, heat, boss, bar: n >> 4, page, land, idle, second }; } }
};
// Browsers start sound only from a touch, so the first touch anywhere does it. A paused run stays quiet.
if (root.Reels && root.addEventListener) root.addEventListener('load', () => { if (on) root.Reels.map.load(); });
if (root.document) for (const e of ['pointerdown', 'pointerup', 'click']) root.document.addEventListener(e, () => { if (!(asleep && run && !run.over)) Sound.wake(); }, true);
})(globalThis);
