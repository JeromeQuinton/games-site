// The music and noises of The Guard at the Door, on the same clock as its pictures.
(function (root) {
const S = root.Sound, { MAKE, SONGS } = S._;   // the game's own music is hushed by chapters.js while this plays
// When each cue comes: one row a page, [first timing, seconds after the page opens], straight between the points.
const CUES = [[[0, 0], [1.5, 1.66], [4.62, 4.7], [6.05, 5.58], [6.95, 6.56], [7.85, 7.93], [9.75, 9.18], [13.35, 14.01], [33.35, 34.01]], [[0, 0], [4.8, 3.98], [6.6, 5.61], [8.5, 7.51], [10.35, 9.16], [30.35, 29.16]], [[0, 0], [1.7, 2.47], [4.3, 5.9], [6.75, 7.95], [8.5, 9.11], [28.5, 29.11]], [[0, 0], [4.3, 4.17], [6.95, 6.55], [9.15, 8.19], [10.35, 9.96], [12.65, 11.94], [32.65, 31.94]], [[0, 0], [0.6, 0.54], [3.6, 3.19], [6.93, 5.45], [9.75, 7.66], [29.75, 27.66]], [[0, 0], [4.1, 4.74], [6.9, 6.28], [8.65, 7.41], [11.25, 9.13], [31.25, 29.13]], [[0, 0], [3.95, 3.52], [5.9, 5.29], [7.55, 7.85], [8.9, 9.01], [10.45, 11.41], [30.45, 31.41]], [[0, 0], [1.45, 1.48], [4.7, 3.55], [5.75, 4.35], [7.7, 6.78], [9.9, 8.31], [12.3, 10.51], [32.3, 30.51]]];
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
// noises that come more than once
const stoneUp = (T, v = 1) => { rush(T, .5, .13 * v, 260, 900, 'bandpass', 1.6); [62, 57, 50].forEach((m, i) => note('marimba', m, T + .06 + i * .11, .34 * v)); note('stomp', 60, T + .42, .6 * v); note('block', 60, T + .44, .5 * v); };
const stoneOff = (T, m = 65, v = 1) => { rush(T, .45, .08 * v, 900, 2400, 'bandpass', 1.2); [0, 4, 7].forEach((k, i) => note('kalimba', m + k, T + .1 + i * .09, .34 * v, 9, bus, .4)); note('snap', 60, T + .38, .25 * v); };
const thumpy = (T, v = 1) => { note('stomp', 60, T, 1.1 * v); note('skin', 60, T, .8 * v); note('bass', 26, T, .8 * v, .9); rush(T, .45, .16 * v, 220, 70, 'lowpass', 2); };
const slop = (T, v = 1) => { slide(T, 62, 74, .1, .07 * v); slide(T + .12, 70, 58, .14, .06 * v); };
const twinkle = (T, ms, k = 'box', v = .3, gap = .12) => ms.forEach((m, i) => note(k, m, T + i * gap, v, 9, bus, .6));
const PAGE = [
  // 1. a heartbeat, and a small tune trying to take no notice of it
  { silent: true, once(t, secs) {
    rush(t, secs - .4, .03, 420, 560, 'bandpass', 2); note('hum', 50, t + .1, .28, 4.4); note('hum', 57, t + .2, .2, 4.3); sing(SONGS.temple, 0, 1, 'kalimba', 0, t + .3, .22, .5, .5);
    stoneUp(t + 1.6); [2.8, 3.15, 3.5, 3.85].forEach(d => note('tock', 60, t + d, .22));
    thumpy(t + 4.62, 1); [[4.78, 'lid'], [4.92, 'tock'], [5.02, 'lid']].forEach(([d, k]) => note(k, 60, t + d, .4)); [[4.74, .9], [4.86, 1]].forEach(([d, v]) => slop(t + d, v));
    [[6.05, .8], [6.95, .85], [7.85, .9], [8.22, .7]].forEach(([d, v]) => { thumpy(t + d, v); note('lid', 60, t + d + .13, .24); }); slop(t + 7.02, .7); slop(t + 8, .7); note('bow', 50, t + 5.2, .16, 3.4); note('bow', 51, t + 7.1, .14, 1.6);
    [[8.85, 74], [9.1, 77], [9.35, 73]].forEach(([d, m]) => note('pluck', m, t + d, .34));
    // everyone agrees, a little too quickly
    const s = .15; [0, 1].forEach(b => { const c = HOME.chords[b], T = t + 9.75 + b * 8 * s; note('bass', c[0] - 12, T, .5, 3 * s); note('bass', c[2] - 12, T + 4 * s, .4, 3 * s); [0, 2, 1, 2].forEach((j, i) => note('marimba', c[j] + 12, T + i * 2 * s, i ? .28 : .4)); note('block', 60, T + 4 * s, .28); });
    [10, 10.5, 11].forEach((d, i) => slide(t + d, 57 - i, 53 - i, .16, .05));
    note('pluck', 73, t + 12.25, .4); note('bow', 49, t + 12.3, .2, 1.1); note('tock', 60, t + 13.35, .45);
    // and somebody whistles
    [[13.9, 81], [14.08, 84], [14.26, 82], [14.44, 81]].forEach(([d, m]) => note('flute', m, t + d, .4, .17, bus, .5)); note('stomp', 60, t + 14.78, .7); note('bass', 26, t + 14.78, .7, 1); note('lid', 60, t + 14.98, .16); } },
  // 2. a walking tune; the soup has its own ideas
  { s: .127, bar(n, t, s) { const c = HOME.chords[n % 8], tip = n === 5; for (const i of [0, 8]) note('bass', c[i ? 2 : 0] - 12, t + i * s, .55, 5 * s); if (!tip) { for (const [i, k, v] of [[0, 'log', .5], [4, 'shake', .3], [8, 'log', .4], [12, 'shake', .3], [14, 'block', .2]]) note(k, 60, t + i * s, v); [0, 2, 1, 2, 0, 2, 1, 2].forEach((j, i) => note('marimba', c[j] + 12, t + i * 2 * s, i % 4 ? .22 : .34)); if (n > 1) note('horn', c[0], t, .24, 14 * s); } else [0, 4, 8, 12].forEach(i => note('pluck', c[i / 4 % 3] + 13, t + i * s, .3)); }, once(t, secs) {
    sing(HOME, 0, 5, 'flute', 0, t, .127, .75, .3); rush(t, secs - .4, .025, 700, 1100, 'bandpass', 1.5);
    for (let i = 0; i < 26; i++) if (i < 18 || i > 21) rush(t + .3 + i * .507, .13, .05, 1500, 700, 'bandpass', 1.2);   // boots in snow
    [4.1, 4.6].forEach(d => { note('stomp', 60, t + d, .4); note('block', 60, t + d + .05, .3); }); twinkle(t + 6.1, [89, 93, 96], 'bell', .16, .1);
    slop(t + 9.2); [[10.4, 60, 66], [10.75, 67, 61], [11.1, 60, 67], [11.45, 66, 60]].forEach(([d, a, b]) => slide(t + d, a, b, .3, .06)); slop(t + 10.55, 1.3); slop(t + 11.05, 1.3); note('lid', 60, t + 10.6, .3); note('lid', 60, t + 11.08, .3); rush(t + 11.8, .7, .06, 1500, 600, 'bandpass', 1.4); twinkle(t + 11.85, [77, 81, 84], 'kalimba', .4, .11); } },
  // 3. the tune stops at the door
  { silent: true, once(t, secs) {
    rush(t, secs - .4, .05, 360, 520, 'bandpass', 2); sing(SONGS.temple, 0, 1, 'box', 0, t + .4, .23, .45, .7); note('hum', 50, t + .2, .3, 4);
    [.15, .6, 1.05, 1.5, 1.95, 2.4].forEach((d, i) => { rush(t + d, .15, .06, 1200, 600); note('tock', 60, t + d + .05, .14); });
    [[1.8, 38], [2.7, 45], [3.6, 50]].forEach(([d, m]) => note('horn', m, t + d, .42, 5.4 - d));
    rush(t + 4.3, 2.4, .14, 90, 260, 'lowpass', 3); note('bow', 38, t + 4.4, .34, 4.2); note('bow', 44, t + 5.4, .24, 3.2); note('stomp', 60, t + 5.2, .5); note('stomp', 60, t + 6.3, .7);
    rush(t + 6.75, 1.4, .1, 200, 520, 'bandpass', 4); [50, 56, 62, 68, 74].forEach((m, i) => note('bell', m, t + 6.9 + i * .22, .34, 9, bus, .8)); note('horn', 50, t + 8.05, .5, 1); note('horn', 56, t + 8.05, .45, 1); note('stomp', 60, t + 8.05, .9);
    [8.74, 8.8, 8.88, 8.95].forEach(d => note('tock', 60, t + d, .32)); slide(t + 8.76, 79, 72, .16, .05);
    twinkle(t + 9, [98, 96, 95, 93], 'box', .2, .24); note('box', 91, t + 10.04, .4, 9, bus, .9); [10.9, 11.6].forEach((d, i) => note('pluck', 74 - i, t + d, .32)); note('hum', 38, t + 10.4, .36, secs - 10.9); note('kalimba', 62, t + 12.7, .3, 9, bus, .8); } },
  // 4. a clock, a look, a clunk; and a rest after each
  { silent: true, once(t, secs) {
    const tick = (a, b, gap, v) => { for (let d = a, i = 0; d < b; d += gap, i++) { note('pluck', [50, 57, 53, 57][i % 4], t + d, v); note('tock', 60, t + d + gap / 2, v * .5); } };
    note('horn', 38, t + .3, .4, 2); note('horn', 45, t + .5, .34, 1.9); note('bow', 50, t + .4, .2, 3.4); tick(.4, 4, .45, .4);
    twinkle(t + 2.5, [93, 91, 89, 88, 86, 84], 'box', .2, .3); stoneUp(t + 4, .4); note('block', 60, t + 4.72, .7); note('stomp', 60, t + 4.72, .4);
    [5.6, 5.85, 6.1].forEach(d => slide(t + d, 79, 84, .1, .045)); tick(5.2, 6.8, .4, .36); note('bow', 56, t + 6.15, .3, .9); stoneUp(t + 6.95, 1.1);
    [8, 8.2, 8.4, 8.6, 8.8].forEach((d, i) => { note('kalimba', 74 + i, t + d, .3); note('tock', 60, t + d, .2); }); note('bow', 57, t + 8.35, .32, .85); stoneUp(t + 9.15, 1.1); note('bell', 62, t + 9.56, .3, .25, bus, .2);
    // very slowly
    rush(t + 10.35, 2.3, .11, 110, 200, 'lowpass', 4); for (let i = 0; i < 6; i++) { note('bass', 38 + i, t + 10.4 + i * .4, .5, .35); note('block', 60, t + 10.4 + i * .4, .16 + i * .03); }
    [50, 56, 59].forEach(m => note('bow', m, t + 12.65, .3, 1.8)); rush(t + 12.95, 1.6, .08, 240, 700, 'bandpass', 2); [50, 53, 56, 59].forEach((m, i) => note('marimba', m, t + 13 + i * .36, .3));
    note('tock', 60, t + 13.75, .3); note('pluck', 62, t + 14.6, .5); note('pluck', 50, t + 14.82, .5); if (secs > 15.6) note('block', 60, t + 15.3, .4); } },
  // 5. plain and friendly: two of them on a step
  { s: .16, bar(n, t, s) { const c = HOME.chords[n % 8]; if (n < 2) { note('bass', c[0] - 12, t, .4, 6 * s); note('bass', c[1] - 12, t + 8 * s, .3, 6 * s); [4, 12].forEach(i => note('pluck', c[2] + 12, t + i * s, .28)); return; } note('bass', c[0] - 12, t, .5, 7 * s); note('bass', c[2] - 12, t + 8 * s, .38, 7 * s); [0, 2, 1, 2, 0, 2, 1, 2].forEach((j, i) => note('marimba', c[j] + 12, t + i * 2 * s, i % 4 ? .18 : .28)); c.forEach(m => note('hum', m, t, .2, 15 * s)); if (n > 3) note('horn', c[1], t, .24, 15 * s); }, once(t) {
    sing(HOME, 0, 5, 'kalimba', 0, t, .16, .52, .4); stoneOff(t + .5, 65, .9); [.7, .95, 1.2, 1.5, 1.8, 2.15, 2.5, 3.5, 3.75, 4, 4.3, 4.6].forEach((d, i) => slide(t + d, 45 + i * 5 % 4, 42 + i * 3 % 4, .12, .045));
    slide(t + 6.4, 50, 58, .25, .06); note('stomp', 60, t + 6.93, 1); note('log', 60, t + 6.93, .7); rush(t + 6.93, .5, .15, 600, 160, 'lowpass'); note('lid', 60, t + 7.05, .3); note('lid', 60, t + 7.2, .16);
    twinkle(t + 8.8, [72, 77, 81], 'marimba', .4, .16); note('block', 60, t + 9.76, .4); note('horn', 41, t + 10.3, .34, .5); note('horn', 44, t + 10.85, .3, .5); [11.35, 11.6, 11.85].forEach(d => rush(t + d, .15, .07, 700, 1500, 'bandpass', 2)); twinkle(t + 12.35, [77, 81, 84, 89], 'box', .36, .11); note('hum', 41, t + 12.4, .5, 1.3); } },
  // 6. dark and quiet, one light, and then all of it
  { silent: true, once(t, secs) {
    rush(t, 8.4, .03, 380, 460, 'bandpass', 2); note('hum', 50, t + .2, .28, 3.8); note('hum', 53, t + .4, .2, 3.6); note('hum', 48, t + 4.2, .28, 4); note('hum', 55, t + 4.3, .2, 3.9);
    [[.5, 69], [1.2, 72], [1.9, 74], [2.9, 72], [3.9, 69], [4.8, 67], [5.7, 69]].forEach(([d, m]) => note('kalimba', m, t + d, .44, 9, bus, .6)); rush(t + 2.1, .7, .05, 500, 1100, 'bandpass', 3); note('hum', 41, t + 3, .4, 1);
    [4.3, 4.9, 5.5, 6.1].forEach((d, i) => { note('tock', 60, t + d, .24); slide(t + d, 62 + i * 2, 64 + i * 2, .2, .025); }); note('block', 60, t + 6.75, .5); note('bell', 77, t + 6.78, .3, 9, bus, .7); [7.05, 7.35, 7.65].forEach((d, i) => note('lid', 60, t + d, .16 - i * .04));
    [8.05, 8.3].forEach(d => { note('snap', 60, t + d, .3); rush(t + d, .1, .08, 2400, 4200); });
    // lit
    rush(t + 8.62, 2, .07, 700, 4600, 'bandpass', .8); [53, 60, 65, 69, 72, 77, 81, 84].forEach((m, i) => note('bell', m + 12, t + 8.65 + i * .06, .36, 9, bus, .8)); [41, 53, 57, 60].forEach(m => { note('horn', m, t + 8.68, .46, 2.9); note('hum', m + 12, t + 8.7, .3, 2.9); }); note('bass', 29, t + 8.68, .6, 2.4);
    [[9.3, 77], [9.75, 76], [10.2, 74], [10.65, 72], [11.25, 69], [11.8, 67], [12.3, 65]].forEach(([d, m]) => note('box', m, t + d, .42, 9, bus, .7)); [46, 53, 58].forEach(m => note('hum', m, t + 11.65, .3, .75)); rush(t + 12.1, 1.5, .09, 420, 170, 'lowpass', 2); note('hum', 41, t + 12.15, .5, 1.8); [53, 57, 60].forEach((m, i) => note('marimba', m, t + 12.5 + i * .12, .34, 9, bus, .6)); note('kalimba', 77, t + 13.4, .28, 9, bus, .8); } },
  // 7. what it had been doing all those winters
  { silent: true, once(t, secs) {
    rush(t, 5.2, .15, 380, 800, 'bandpass', 1.8); rush(t + 3.6, 4, .15, 900, 420, 'bandpass', 1.5); note('hum', 38, t + .1, .36, 3.7); note('hum', 45, t + 3.9, .34, 3.5); sing(SONGS.temple, 0, 2, 'flute', 0, t + .3, .2, .5, .6);
    for (let i = 0; i < 9; i++) rush(t + .2 + i * .4, .14, .06, 1000, 550);
    [3.95, 4.45, 4.95, 5.45].forEach((d, i) => { stoneUp(t + d, .55); note('box', [86, 84, 81, 77][i], t + d + .4, .3, 9, bus, .7); }); note('horn', 45, t + 5.75, .34, 1.4); note('horn', 50, t + 5.85, .3, 1.3);
    [[7.55, 0], [8.05, 1], [8.5, 2]].forEach(([d, i]) => { note('snap', 60, t + d, .24); [0, 4, 7].forEach((k, j) => note('bell', 77 + [0, 4, 7][i] + k, t + d + j * .06, .3, 9, bus, .7)); note('horn', [41, 48, 53][i], t + d, .4, 1.1); });
    const s = .17, b = t + 8.95; sing(HOME, 0, 2, 'kalimba', 0, b, s, .5, .5); [0, 1].forEach(n => { const c = HOME.chords[n], T = b + n * 16 * s; if (T - t > secs) return; c.forEach(m => note('hum', m, T, .26, 15 * s)); note('bass', c[0] - 12, T, .5, 14 * s); [0, 2, 1, 2, 0, 2, 1, 2].forEach((j, i) => T + i * 2 * s < t + secs - .3 && note('marimba', c[j] + 12, T + i * 2 * s, .2)); });
    rush(t + 8.95, .8, .07, 400, 180, 'lowpass', 2); note('block', 60, t + 9.62, .24); note('hum', 41, t + 11.2, .4, 1.6); } },
  // 8. good morning, everybody
  { s: .14, last: 6, bar(n, t, s) { const c = HOME.chords[n % 8]; if (n < 1) { c.forEach(m => note('hum', m, t, .22, 15 * s)); return; } note('bass', c[0] - 12, t, .5, 7 * s); note('bass', c[2] - 12, t + 8 * s, .4, 6 * s); [0, 2, 1, 2, 0, 2, 1, 2].forEach((j, i) => note('marimba', c[j] + 12, t + i * 2 * s, i % 4 ? .2 : .32)); if (n > 1) for (const i of [4, 12]) note('shake', 60, t + i * s, .3); if (n > 1) note('horn', c[1], t, .24, 15 * s); if (n > 3) for (const i of [0, 6, 8, 14]) note('log', 60, t + i * s, .4); }, once(t, secs) {
    sing(HOME, 0, 6, 'flute', 0, t, .14, .75, .4); twinkle(t + .3, [89, 93, 91], 'box', .2, .3);
    [[1.45, 72], [1.75, 65], [2.05, 77], [2.35, 69], [2.95, 72], [3.55, 74], [4.15, 77]].forEach(([d, m]) => stoneOff(t + d, m, .65)); note('bell', 74, t + 2.6, .22, 9, bus, .5);
    [0, 1, 2, 3, 4].forEach(i => { slide(t + 5.8 + i * .15, 60 + i * 3, 70 + i * 3, .5, .028); slide(t + 6.4 + i * .15, 70 + i * 3, 57 + i * 3, .7, .028); });
    [[7.75, 72, 77], [8.05, 69, 75], [8.35, 74, 79], [8.65, 71, 77]].forEach(([d, a, b]) => slide(t + d, a, b, .16, .05)); note('kalimba', 84, t + 9.05, .4);
    for (let i = 0; i < 9; i++) { rush(t + 9.95 + i * .16, .1, .07, 1400, 700); note('tock', 60, t + 9.97 + i * .16, .22); } [10.3, 10.75, 11.2].forEach((d, i) => { slide(t + d - .2, 67 + i * 3, 77 + i * 3, .14, .05); note('block', 60, t + d, .35); }); note('bell', 77, t + 11.45, .34, 9, bus, .5); note('stomp', 60, t + 11.45, .4);
    note('lid', 60, t + 12.35, .3); for (let i = 0; i < 4; i++) slide(t + 12.85 + i * .07, 74 - i * 3, 70 - i * 3, .08, .05); note('block', 60, t + 13.5, .3); twinkle(t + 13.6, [77, 81, 84], 'kalimba', .4, .1);
    note('bell', 81, t + 14.2, .4, 9, bus, .7); [41, 53, 57, 60, 65].forEach((m, i) => note(i < 2 ? 'horn' : 'marimba', m, t + 14.05 + i * .07, .42, 2.4, bus, .6)); twinkle(t + 14.5, [77, 81, 84, 89], 'box', .34, .16); } }];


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
Tune.pace = pacing; root.GuardTune = Tune;
})(globalThis);
