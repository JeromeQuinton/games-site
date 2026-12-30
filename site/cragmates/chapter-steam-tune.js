// The music and noises of Grumblepot Lets Off Steam, on the same clock as its pictures.
(function (root) {
const S = root.Sound, { MAKE, SONGS } = S._;   // the game's own music is hushed by chapters.js while this plays
// When each cue comes: one row a page, [first timing, seconds after the page opens], straight between the points.
const CUES = [[[0, 0], [5.45, 4.91], [9.3, 8.26], [29.3, 28.26]], [[0, 0], [0.4, 0.53], [3.82, 4.2], [5.0, 5.21], [25.0, 25.21]], [[0, 0], [4.25, 4.48], [5.9, 6.47], [10.8, 9.47], [30.8, 29.47]], [[0, 0], [3.05, 3.68], [4.55, 5.11], [8.7, 8.61], [28.7, 28.61]], [[0, 0], [0.5, 1.09], [3.42, 2.8], [4.22, 3.7], [8.35, 7.86], [9.6, 9.78], [29.6, 29.78]], [[0, 0], [3.75, 4.77], [6.1, 7.25], [8.5, 8.76], [28.5, 28.76]], [[0, 0], [3.05, 3.57], [8.72, 8.13], [11.35, 10.87], [31.35, 30.87]], [[0, 0], [0.75, 1.52], [2.8, 3.41], [4.85, 4.84], [6.3, 7.32], [8.7, 8.77], [12.2, 12.26], [13.9, 13.79], [14.6, 15.45], [34.6, 35.45]], [[0, 0], [0.55, 0.54], [3.75, 3.64], [6.9, 6.43], [10.45, 9.13], [11.6, 10.83], [31.6, 30.83]]];
const pacing = (p, x) => { const c = CUES[p]; if (!c) return x; let i = 1; while (i < c.length - 1 && x > c[i][0]) i++; const [a, b] = c[i - 1], [d, e] = c[i]; return b + (x - a) * (e - b) / (d - a); };
let pace = null; const when = T => pace ? pace.at + pacing(pace.i, T - pace.at) : T, free = f => { const p = pace; pace = null; f(); pace = p; };
const RATE = 24000, hz = m => 440 * 2 ** ((m - 69) / 12), DRUMS = new Set(['stomp', 'log', 'skin', 'block', 'tock', 'lid', 'shake', 'brush', 'sleigh', 'snap']);
const TRIM = { marimba: .9, kalimba: .85, box: .8, bell: .6, pluck: .9, bass: 1.1, flute: .42, bow: .3, horn: .36, hum: .42, stomp: 1.1, log: .8, skin: .7, block: .45, tock: .5, lid: .3, shake: .4, brush: .5, sleigh: .35, snap: .5 };
let ac, out, bus, room, timer, lead = null, muted = false, held = false, made = {}, hiss;
const data = {};
function buffer(k, m) { const b = DRUMS.has(k) ? 60 : Math.round(m / 4) * 4, id = k + b; if (!data[id]) { const a = MAKE[k](hz(b)); let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); const e = Math.min(400, a.length); for (let i = 0; i < a.length; i++) a[i] *= .9 / top * Math.min(1, (a.length - i) / e); data[id] = { a, f: a.f || hz(b) }; } if (!made[id]) { const q = ac.createBuffer(1, data[id].a.length, RATE); q.getChannelData(0).set(data[id].a); made[id] = q; } return [made[id], data[id].f]; }
function note(k, m, T, v, len = 9, to = bus, wet = .2) { const t = when(T), [b, f] = buffer(k, m), s = ac.createBufferSource(), a = ac.createGain(), r = hz(m) / f, full = b.duration / r, stop = Math.min(len, full); s.buffer = b; s.playbackRate.value = r; v *= TRIM[k] * .34; s.start(t); a.gain.setValueAtTime(v, t); if (stop < full) { a.gain.setValueAtTime(v, t + Math.max(.01, stop - .08)); a.gain.linearRampToValueAtTime(0, t + stop + .06); s.stop(t + stop + .08); } s.connect(a); a.connect(to); if (wet) { const w = ac.createGain(); w.gain.value = wet; a.connect(w); w.connect(room); } }
// wind, grinding stone and snow: one noise through a moving filter
function rush(T, len, v, f0, f1, type = 'bandpass', q = 1, to = bus) { const t = when(T), s = ac.createBufferSource(), a = ac.createGain(), c = ac.createBiquadFilter(); s.buffer = hiss; s.loop = true; c.type = type; c.Q.value = q; c.frequency.setValueAtTime(f0, t); c.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + Math.min(.25, len * .3)); a.gain.linearRampToValueAtTime(0, t + len); s.connect(c); c.connect(a); a.connect(to); s.start(t, (t * 7.3) % 1.5); s.stop(t + len + .05); }
const slide = (T, a, b, len, v, to = bus) => { const t = when(T), o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz(a), t); o.frequency.exponentialRampToValueAtTime(hz(b), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + .02); };

const CHORDS = SONGS.temple.chords, HOME = SONGS.home;
// a stretch of a song, "s" seconds a sixteenth
const sing = (song, from, bars, k, up, t, s, v, wet) => laid || free(() => { for (let i = 0; i < bars * 16; i++) { const n = song.lead.at[from * 16 + i]; if (n) note(k, n[0] + up, t + i * s, v, n[1] * s * .96, bus, wet); } });
// PAGES
const c4_K = SONGS.kettle, c4_Z = SONGS.Z || SONGS.kettle;
const c4_thud = (T, v = 1) => { note('stomp', 60, T, v); note('skin', 60, T, .7 * v); rush(T, .4, .13 * v, 220, 80, 'lowpass', 2); };
const c4_pop = (T, m = 64, v = 1) => { slide(T, m, m + 12, .09, .07 * v); note('block', 60, T + .07, .3 * v); };
const c4_ring = (T, ms, k = 'box', v = .3, gap = .1) => ms.forEach((m, i) => note(k, m, T + i * gap, v, 9, bus, .6));
const c4_clank = (T, v = 1) => { note('lid', 60, T, .5 * v); note('block', 60, T + .05, .25 * v); note('lid', 60, T + .13, .25 * v); };
const c4_hiss = (T, len, v, a = 900, b = 3200) => rush(T, len, v, a, b, 'bandpass', .9);
// the mountain, very slowly
const c4_lub = (T, v = 1) => { note('stomp', 60, T, .8 * v); note('bass', 26, T, .8 * v, .5); note('skin', 60, T + .34, .4 * v); note('bass', 29, T + .34, .5 * v, .6); };
const c4_run4 = (c, t, s, v = 1, up = 12) => [0, 2, 1, 2, 0, 2, 1, 2].forEach((j, i) => note('marimba', c[j] + up, t + i * 2 * s, (i % 4 ? .2 : .32) * v));
const PAGE = [
  // 1. off the snow, on tiptoe, over something that gurgles
  { s: .15, bar(n, t, s) { const c = c4_K.chords[n % 8]; if (n < 2) { [0, 6, 12].forEach((i, k) => note('box', c[k] + 24, t + i * s, .24, 9, bus, .6)); note('hum', c[0], t, .24, 15 * s); return; } if (n < 4) { [0, 4, 8, 12].forEach((i, k) => note('pluck', c[[0, 1, 2, 1][k]] + 12, t + i * s, .4, 1.2 * s)); [2, 6, 10, 14].forEach(i => note('tock', 60, t + i * s, .16)); return; } const h = HOME.chords[(n - 4) % 8]; note('bass', h[0] - 12, t, .6, 6 * s); note('bass', h[2] - 12, t + 8 * s, .45, 6 * s); c4_run4(h, t, s, 1.1); for (const i of [0, 4, 8, 12]) note(i % 8 ? 'snap' : 'log', 60, t + i * s, .4); note('horn', h[1], t, .28, 14 * s); }, once(t, secs) {
    rush(t, 4.6, .05, 700, 380, 'bandpass', 1.5); [4.9, 5.12, 5.9, 6.4, 6.62, 7.1, 7.6, 8.25, 8.9, 10, 10.9, 11.7, 12.6].forEach((d, i) => c4_pop(t + d, 50 + i * 5 % 13, .8)); rush(t + 4.7, 2.6, .1, 130, 240, 'lowpass', 4);
    c4_thud(t + 5.45, .6); c4_hiss(t + 5.45, .7, .12); c4_pop(t + 5.45, 45, 1.6); note('bell', 86, t + 5.9, .2, 9, bus, .5);
    sing(HOME, 0, 3, 'horn', 0, t + 9.6, .15, .5, .3); c4_hiss(t + 9.3, .5, .07, 500, 1800); c4_ring(t + 11.45, [77, 81, 84, 89], 'kalimba', .4, .09); } },
  // 2. whoosh, whoosh, whoosh; clunk; oh dear
  { silent: true, once(t, secs) {
    [[.4, 0], [.9, 2], [1.45, 4]].forEach(([d, k], i) => { c4_hiss(t + d, .9, .2, 500 + i * 200, 3400); note('stomp', 60, t + d, .5); note('horn', 50 + [0, 3, 7][i], t + d, .44, .7); note('marimba', 62 + [0, 3, 7][i], t + d, .4); }); c4_hiss(t + .5, 3.2, .06, 1800, 2400);
    note('bow', 50, t + 2.5, .24, 1.2); note('bow', 56, t + 2.9, .2, .85); note('block', 60, t + 3.82, .8); c4_thud(t + 3.82, .8); note('bell', 62, t + 3.84, .24, .3); c4_clank(t + 3.98, .7);
    rush(t + 4.8, 1.5, .16, 240, 2600, 'bandpass', 3); for (let i = 0; i < 9; i++) { note('marimba', 62 + i, t + 4.95 + i * .15, .2 + i * .03); note('lid', 60, t + 5.05 + i * .15, .1 + i * .02); } [5.3, 5.62, 5.9].forEach((d, i) => slide(t + d, 74 + i * 2, 82 + i * 2, .14, .05));
    c4_pop(t + 6.3, 57, 1.8); c4_hiss(t + 6.3, 1, .15, 3000, 700); note('snap', 60, t + 6.3, .5); [0, 1, 2].forEach(i => slide(t + 6.72 + i * .17, 76 + i * 3, 71 + i * 3, .15, .05)); c4_ring(t + 7.1, [69, 74, 77, 81], 'kalimba', .4, .12); note('hum', 50, t + 7, .3, 1.5); note('pluck', 62, t + 7.75, .4); note('pluck', 50, t + 7.95, .4); } },
  // 3. Grumblepot's own tune, with its lid banging
  { s: .128, bar(n, t, s) { const c = c4_K.chords[n % 8], k = Math.min(1, .55 + n * .09); note('bass', c[0] - 12, t, .6 * k, 3 * s); note('bass', c[0] - 12, t + 6 * s, .4 * k, 2 * s); note('bass', c[2] - 12, t + 8 * s, .5 * k, 3 * s); for (const i of [0, 8]) note('stomp', 60, t + i * s, .5 * k); for (const i of [4, 7, 12, 15]) note('lid', 60, t + i * s, .3 * k); if (n > 1) c4_run4(c, t, s, k, 0); if (n > 3) c.forEach(m => note('horn', m - (n > 5 ? 0 : 12), t, .26, 3 * s)); if (n > 4) for (let i = 1; i < 16; i += 2) note('shake', 60, t + i * s, .3); }, once(t, secs) {
    sing(c4_Z, 0, 3, 'marimba', -12, t, .128, .55, .2); sing(c4_K, 3, 4, 'horn', -12, t + 6.144, .128, .5, .3); rush(t, secs - .4, .06, 300, 900, 'bandpass', 1.4);
    [4.25, 4.75, 5.2].forEach((d, i) => { c4_hiss(t + d, .22, .2, 2600, 1100); slide(t + d, 66 + i * 3, 54, .1, .06); }); [5.95, 6.45, 6.95, 7.45].forEach((d, i) => { rush(t + d, .4, .08, 150, 330 + i * 40, 'lowpass', 6); c4_clank(t + d + .34, .9); }); rush(t + 8.2, 4.2, .1, 400, 2600, 'bandpass', 3);
    [9.6, 10.8].forEach(d => { c4_thud(t + d, 1); c4_clank(t + d + .08); }); for (let i = 0; i < 8; i++) note('bow', 50 + i, t + 8.4 + i * .5, .2, .55); c4_clank(t + 12.35, 1); c4_hiss(t + 12.3, 1, .15); } },
  // 4. push, bang, and then somebody asks
  { silent: true, once(t, secs) {
    const s = .13; [0, 1].forEach(b => { const c = c4_K.chords[b * 3], T = t + .15 + b * 11 * s; for (let i = 0; i < 11; i++) { note('marimba', c[i % 3] + i % 2 * 12, T + i * s, .3); if (i % 3 === 0) { note('log', 60, T + i * s, .5); note('bass', c[0] - 12, T + i * s, .5, .3); } } }); [.8, 1.25, 1.7, 2.15].forEach((d, i) => { rush(t + d, .35, .09, 160, 320, 'lowpass', 5); note('horn', 45 + i, t + d, .4, .35); }); rush(t + 1.7, 1.35, .2, 300, 3000, 'bandpass', 2.5); for (let i = 0; i < 10; i++) note('lid', 60, t + 1.8 + i * .125, .14 + i * .03);
    c4_thud(t + 3.05, 1.2); c4_hiss(t + 3.05, 1.1, .26, 3400, 500); slide(t + 3.07, 60, 84, .28, .05); slide(t + 3.34, 84, 55, .28, .05); c4_thud(t + 3.67, 1); [3.72, 3.84, 3.95, 4.1].forEach((d, i) => note(i % 2 ? 'block' : 'tock', 60, t + d, .45 - i * .06)); c4_clank(t + 3.9, .8);
    // hush. Small bronze steps
    c4_hiss(t + 4.2, 4, .035, 1200, 800); [4.6, 5, 5.4, 5.8, 6.2, 6.55].forEach((d, i) => { note('tock', 60, t + d, .24); note('kalimba', [62, 65, 69, 65, 69, 74][i], t + d, .34, 9, bus, .5); }); note('hum', 50, t + 4.7, .3, 3.6); note('hum', 57, t + 5.6, .22, 2.8); note('bell', 69, t + 6.62, .45, 9, bus, .8);
    [46, 53, 58].forEach(m => note('hum', m, t + 8.3, .28, 1.7)); [[8.75, 70], [9.1, 72], [9.45, 74], [9.85, 77]].forEach(([d, m]) => note('box', m, t + d, .4, 9, bus, .7)); note('hum', 48, t + 10.05, .28, 1.3); note('kalimba', 76, t + 10.05, .36, 9, bus, .7); [10.35, 10.85].forEach(d => { note('block', 60, t + d, .32); note('lid', 60, t + d + .02, .12); }); if (secs > 12) { note('pluck', 65, t + 11.5, .34); note('pluck', 69, t + 11.72, .3); } } },
  // 5. up, off, out; and then hardly anything at all
  { silent: true, once(t, secs) {
    rush(t, 3.4, .06, 300, 700, 'bandpass', 2); [[.5, 50], [1, 53], [1.25, 57], [1.8, 62]].forEach(([d, m], i) => { note('marimba', m, t + d, .4); note('bass', m - 12, t + d, .4, .3); if (i % 2) c4_thud(t + d, .6); }); note('block', 60, t + 2.05, .4);
    rush(t + 2.25, 1.2, .16, 200, 1600, 'bandpass', 3); for (let i = 0; i < 8; i++) note('lid', 60, t + 2.35 + i * .135, .12 + i * .03); [50, 56, 57].forEach((m, i) => note('bow', m, t + 2.3 + i * .3, .28, 1.15 - i * .3)); c4_pop(t + 3.42, 50, 2); note('snap', 60, t + 3.44, .6); c4_clank(t + 3.6, .5);
    // the longest whistle anybody had ever heard
    c4_thud(t + 4.22, 1.1); rush(t + 4.2, 3.7, .22, 1300, 4200, 'bandpass', .7); [[4.22, 74, 89, .5], [4.68, 89, 88, .8], [5.44, 88, 93, .55], [5.95, 93, 91, 1.05], [6.96, 91, 74, .95]].forEach(([d, a, b, l]) => { slide(t + d, a, b, l + .06, .075); slide(t + d, a + .12, b + .12, l + .06, .045); });
    [41, 53, 57, 60, 65].forEach((m, i) => note('horn', m, t + 4.24, .4, 1.55)); [46, 53, 58, 62].forEach(m => note('horn', m, t + 5.9, .38, 1.4)); for (let i = 0; i < 18; i++) note('marimba', [65, 69, 72, 77][i % 4] + (i > 9 ? (i % 4 === 1 ? 1 : 0) : 0), t + 4.3 + i * .17, .3); c4_ring(t + 4.4, [77, 81, 84, 89, 93, 96], 'bell', .22, .22);
    c4_ring(t + 7.7, [84, 81, 77, 74, 72], 'box', .24, .14); c4_pop(t + 8.35, 70, .8); c4_hiss(t + 8.35, .35, .08, 1800, 2600); note('lid', 60, t + 8.42, .1);
    // and a very small sigh
    slide(t + 9.6, 77, 65, .95, .05); rush(t + 9.6, 1.1, .06, 1300, 500, 'bandpass', 1.5); [41, 53, 57, 60].forEach(m => note('hum', m, t + 9.9, .28, secs - 10.4)); note('kalimba', 69, t + 10.5, .4, 9, bus, .7); note('kalimba', 77, t + 10.9, .36, 9, bus, .7); } },
  // 6. everybody in
  { s: .132, bar(n, t, s) { const c = HOME.chords[n % 8]; note('bass', c[0] - 12, t, .55, 6 * s); note('bass', c[2] - 12, t + 8 * s, .45, 6 * s); c4_run4(c, t, s, n > 2 ? 1.1 : .8); c.forEach(m => note('hum', m, t, .17, 15 * s)); if (n > 0) for (const i of [4, 12]) note('shake', 60, t + i * s, .3); if (n > 2) { note('horn', c[1], t, .28, 15 * s); for (const i of [0, 6, 8, 14]) note('log', 60, t + i * s, .42); for (const i of [4, 12]) note('snap', 60, t + i * s, .3); } }, once(t, secs) {
    sing(HOME, 0, 4, 'kalimba', 0, t, .132, .6, .4); sing(HOME, 4, 2, 'flute', 12, t + 4 * 16 * .132, .132, .7, .4); sing(HOME, 4, 2, 'marimba', 0, t + 4 * 16 * .132, .132, .4, .4); c4_hiss(t, secs - .4, .035, 900, 1500);
    [.7, 1.6, 2.5, 3.6, 4.4, 5.3, 6.1, 6.3, 6.5, 7.2, 8, 9.1, 10.2, 11.3].forEach((d, i) => c4_pop(t + d, 58 + i * 7 % 15, .65)); [2.1, 4.9, 7.6].forEach(d => rush(t + d, .4, .07, 500, 1300, 'bandpass', 2)); c4_ring(t + 6.1, [77, 81, 84], 'bell', .22, .1); c4_hiss(t + 8.5, 2, .06, 1800, 2800); } },
  // 7. night; and there it is
  { silent: true, once(t, secs) {
    rush(t, secs - .4, .025, 320, 420, 'bandpass', 2); note('hum', 50, t + .2, .3, 3.6); note('hum', 57, t + .5, .22, 3.3); sing(c4_K, 0, 2, 'kalimba', 0, t + .3, .23, .42, .6); note('hum', 46, t + 4, .28, 3.4); note('hum', 53, t + 4.2, .2, 3.2);
    [3.4, 3.68, 3.96, 4.24, 4.52, 4.78].forEach((d, i) => { note('tock', 60, t + d, .22); rush(t + d, .16, .05, 400, 220, 'lowpass'); }); note('box', 81, t + 5.6, .2, 9, bus, .8); [1.4, 5.4].forEach(d => rush(t + d, 1.6, .03, 220, 420, 'bandpass', 3));
    for (let i = 0; 8.72 + i * 2 < secs - .5; i++) c4_lub(t + 8.72 + i * 2, 1.15); note('hum', 38, t + 8.7, .3, secs - 9.2); note('hum', 45, t + 10.7, .2, secs - 11.2); note('box', 86, t + 9.6, .22, 9, bus, .9);
    [[11.45, 62], [11.75, 65], [12.1, 61]].forEach(([d, m]) => note('pluck', m, t + d, .28)); if (secs > 13.8) note('tock', 60, t + 13.4, .3); } },
  // 8. how the lights went out, and what comes down to them
  { silent: true, once(t, secs) {
    [.42, 2.42].forEach((d, i) => c4_lub(t + d, .7)); note('hum', 41, t + .1, .32, 3.2); note('hum', 48, t + .2, .24, 3.1); [[.4, 81], [.85, 77], [1.3, 74], [1.8, 72]].forEach(([d, m]) => note('box', m, t + d, .32, 9, bus, .7)); rush(t + 2.35, 1.3, .13, 420, 110, 'lowpass', 3); note('stomp', 60, t + 2.4, .4); [2.5, 2.75, 3.05].forEach(d => note('block', 60, t + d, .2));
    slide(t + 3, 62, 50, 1.3, .035); note('hum', 38, t + 3.4, .32, 5); note('hum', 41, t + 4, .2, 4.3); for (let u = 4.55; u < 11.6; u += 2.9) c4_lub(t + u, .38);
    [[4.85, 81], [5.2, 77], [5.75, 74], [6.05, 69]].forEach(([d, m]) => { note('tock', 60, t + d, .34); note('bell', m, t + d, .24, .7, bus, .5); rush(t + d, .3, .05, 1500, 500); });
    rush(t + 6.2, 2.6, .11, 420, 760, 'bandpass', 2.2); for (let i = 0; i < 11; i++) note('tock', 60, t + 6.55 + i * .115, .1); note('bow', 50, t + 6.4, .2, 2); note('bow', 53, t + 6.9, .16, 1.6);
    [8.75, 9.1, 9.45, 9.8, 10.15, 10.5, 10.85].forEach((d, i) => { note('pluck', [50, 53, 57, 58, 57, 62, 65][i], t + d, .3); note('tock', 60, t + d + .05, .14); }); note('hum', 46, t + 8.7, .28, 2.9); note('hum', 53, t + 9.4, .2, 2.2);
    // one, and one, and one
    [[12.2, 65], [12.62, 69], [13.04, 72], [13.46, 77], [13.88, 81]].forEach(([d, m], i) => { note('bell', m, t + d, .36, 9, bus, .8); note('box', m + 12, t + d + .04, .22, 9, bus, .8); slide(t + d + .2, m + 7, m - 5, .9, .018); note('horn', [41, 48, 53, 57, 60][i], t + d, .3, 15.2 - d); }); note('bass', 29, t + 12.2, .5, 2.8);
    [46, 53, 58, 62].forEach(m => { note('hum', m, t + 14.4, .28, 1.5); note('horn', m, t + 14.6, .24, 1.3); }); const s = .19; sing(HOME, 0, 1, 'kalimba', 0, t + 15.95, s, .5, .6); [41, 53, 57, 60].forEach(m => { note('hum', m, t + 15.95, .3, secs - 16.4); note('horn', m, t + 15.95, .28, 2.6); }); note('bass', 29, t + 15.95, .6, 3); [15.2, 15.4, 15.7, 15.9].forEach((d, i) => note('bell', [84, 89, 93, 96][i], t + d, .2, 9, bus, .8)); [16, 18.25].forEach(d => c4_lub(t + d, .8)); } },
  // 9. nine, and one, and soup
  { silent: true, once(t, secs) {
    const s = .14, bars = (T, a, b, v) => { for (let n = a; n < b; n++) { const c = HOME.chords[n % 8], U = T + (n - a) * 16 * s; note('bass', c[0] - 12, U, .5 * v, 7 * s); note('bass', c[2] - 12, U + 8 * s, .4 * v, 6 * s); c4_run4(c, U, s, v); c.forEach(m => note('hum', m, U, .18 * v, 15 * s)); } };
    note('hum', 41, t + .1, .3, 3.4); note('hum', 53, t + .1, .24, 3.4); note('hum', 57, t + 1.5, .2, 2); [65, 69, 72, 77, 81, 84, 89, 93, 96].forEach((m, i) => { note('bell', m, t + .55 + i * .28, .3, 9, bus, .7); note('kalimba', m - 12, t + .55 + i * .28, .36, 9, bus, .5); });
    rush(t + 3.6, 3, .1, 380, 620, 'bandpass', 2.2); [38, 45, 50].forEach((m, i) => note('hum', m, t + 3.75 + i * .15, .3, 2.7)); [[4.1, 74], [4.7, 73], [5.4, 69]].forEach(([d, m]) => note('box', m, t + d, .28, 9, bus, .8)); [4.4, 4.8, 5.2].forEach(d => note('tock', 60, t + d, .2)); slide(t + 5.6, 65, 62, .5, .03);
    note('stomp', 60, t + 6.95, .4); note('pluck', 53, t + 6.95, .5); note('pluck', 48, t + 7.22, .45); [7.25, 7.95].forEach(d => slide(t + d, 62, 74, .16, .04)); note('block', 60, t + 8.1, .3); bars(t + 8.6, 0, 1, .8); [9.35, 9.5].forEach((d, i) => note('lid', 60, t + d, .24)); note('horn', 41, t + 10.5, .4, .35); note('horn', 53, t + 10.68, .4, .5);
    for (let i = 0; i < 6; i++) note('tock', 60, t + 10.9 + i * .075, .3 - i * .03); slide(t + 10.9, 65, 84, .35, .05); for (let i = 0; i < 6; i++) { note('log', 60, t + 11.62 + i * .14, .3 + i * .04); note('marimba', [41, 45, 48, 53, 57, 60][i] + 12, t + 11.62 + i * .14, .36); } c4_thud(t + 12.45, 1); c4_clank(t + 12.47, 1.1); slide(t + 12.5, 60, 68, .12, .06);
    [41, 53, 57, 60, 65].forEach((m, i) => note(i < 2 ? 'horn' : 'marimba', m, t + 12.6 + i * .06, .46, 1.7, bus, .6)); note('bass', 29, t + 12.6, .7, 1.6); c4_ring(t + 12.9, [77, 81, 84, 89], 'box', .36, .13); note('bell', 77, t + 12.62, .34, 9, bus, .7); } }];


function wire(ctx) { ac = ctx; made = {}; out = ac.createGain(); const press = ac.createDynamicsCompressor(); press.threshold.value = -15; press.ratio.value = 5; press.attack.value = .004; press.release.value = .2; const last = ac.createGain(); last.gain.value = .62; out.connect(press); press.connect(last); last.connect(Teller.tail(ac)); hiss = ac.createBuffer(1, RATE * 2, RATE); const d = hiss.getChannelData(0); let seed = 7; for (let i = 0; i < d.length; i++) { seed = seed * 16807 % 2147483647; d[i] = seed / 1073741823.5 - 1; }
  room = ac.createGain(); const L = ac.createDelay(1), R = ac.createDelay(1), f = ac.createGain(), lp = ac.createBiquadFilter(); L.delayTime.value = .19; R.delayTime.value = .27; f.gain.value = .42; lp.frequency.value = 2400; room.connect(L); L.connect(lp); lp.connect(R); R.connect(f); f.connect(L); L.connect(out); R.connect(out); }
function open(i, t, secs = 0) { const old = bus; if (old) { old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => old.disconnect(), 1600); } bus = ac.createGain(); bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + .03); bus.connect(out); if (i) { rush(t, .5, .13, 240, 130, 'lowpass', 2, out); note('stomp', 60, t + .5, .5, 9, out); note('log', 60, t + .51, .4, 9, out); } lead = { i, at: t, n: 0 }; under(true); pace = { i, at: t }; PAGE[i].once(t, secs); pace = null; }
// lay down bars a little before they are due
// The recorded bed (reel.js) plays under every page that isn't scored for silence, in place of its tune. The tune written here plays if the file is missing or late.
const bed = root.Reels && root.Reels.story; if (bed) bed.load(); let laid = false; const BED = .32;
const under = want => laid = !!bed && bed.want(ac, out, want && !!lead && !PAGE[lead.i].silent, BED);
function feed(upto) { if (!lead) return; const p = PAGE[lead.i]; under(true); if (p.silent) return; const long = 16 * p.s; while (lead.at + lead.n * long < upto && !(p.last && lead.n >= p.last)) { if (!laid) p.bar(lead.n, lead.at + lead.n * long, p.s); lead.n++; } }
const fade = (v, len) => { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(v, t + len); };
let nap;
const Tune = {
  start() { try { if (bed) bed.reset(); if (!ac) wire(new (root.AudioContext || root.webkitAudioContext)()); bus = null; held = false; clearTimeout(nap); ac.resume(); out.gain.cancelScheduledValues(0); out.gain.value = muted ? 0 : 1; clearInterval(timer); timer = setInterval(() => { if (!held) feed(ac.currentTime + .5); }, 120); } catch (e) { ac = null; } },
  page(i, secs) { if (ac) { open(i, ac.currentTime + .03, secs); feed(ac.currentTime + .5); } },
  hold(v) { if (!ac || held === v) return; held = v; clearTimeout(nap); if (v) { fade(0, .08); nap = setTimeout(() => ac.suspend(), 110); } else { ac.resume(); fade(muted ? 0 : 1, .12); } },
  mute(v) { muted = v; if (ac && !held) fade(v ? 0 : 1, .1); },
  stop() { if (!ac) return; clearInterval(timer); under(false); lead = null; fade(0, .3); clearTimeout(nap); const b = bus; bus = null; nap = setTimeout(() => { if (b) b.disconnect(); ac.suspend(); }, 420); },
  end() { under(false); lead = null; clearInterval(timer); },
  // for tests: the whole story as numbers, given the length of each page
  async render(secs) { const keep = [ac, out, bus, room, made, hiss, lead], all = secs.reduce((a, b) => a + b, 0) + 4, o = new OfflineAudioContext(1, Math.ceil(all * 44100), 44100); wire(o); bus = null; let t = 0; secs.forEach((s, i) => { if (bus) { bus.gain.setValueAtTime(1, t); bus.gain.linearRampToValueAtTime(0, t + .5); } bus = o.createGain(); bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(1, t + .03); bus.connect(out); PAGE[i].once(t, s); lead = { i, at: t, n: 0 }; feed(t + s); t += s; }); const r = await o.startRendering(); [ac, out, bus, room, made, hiss, lead] = keep; return r.getChannelData(0); },
  get _() { return { ac, out, held }; }
};
Tune.pace = pacing; root.SteamTune = Tune;
})(globalThis);
