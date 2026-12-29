// The Showstopper's sound: one tune that the whole stage moves to, and what the stage does between its beats. See Effects.join in effects.js and Music.lead in music.js. It belongs to the theatre, which keeps everything else it had.
Effects.join(function (K) {
'use strict';
const { clamp, tone, air, struck, scaleT, WOOD, IRON, GLINT, N, FX, Voices, made, buf, num, hurt } = K;

// ---- the band. Three steps to a beat. Beat 0 of each bar is strong and low, beat 2 strong and a fifth higher: the two chandeliers. Bars 1 and 2 the reeds or strings, bars 3 and 4 the brass; in bar 4 the band stops chattering and a run turns the page.
const at = c => c === '.' || !c ? null : c >= 'a' ? c.charCodeAt(0) - 97 : c.charCodeAt(0) - 39, fold = (m, lo, hi) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
const LEADS = { A: ['clarinet', .22, 1.5, 12], D: ['clarinet', .21, 1.5, 12], B: ['strings', .24, 5.8, 12], C: ['sax', .25, 1.4, 0] }; // who has the tune, how loud, the longest note in steps, and how high
const RUNS = { A: 'ghijkl', D: 'tsrqpn', B: 'lnoqrt', C: 'hjlnop' }; // each lands on the next phrase
function play({ mus, drum, tense, S, letter, step, bar, whole, t, d, K: key, chord, c, near, big }) {
  if (whole < -1) return; const three = step % 3 === 0, beat = step / 3 | 0, thin = bar === 3, u = big ? 1 : 0, soft = thin ? .55 : 1;
  if (whole < 0) { // the drum roll, while nothing moves
    for (let j = 0; j < 3; j++) { const v = (step + j / 3) / 12; drum('snare', t + j * d / 3, .025 + .17 * v * v, .1); } if (step % 2 === 0) mus('timp', fold(key, 38, 49), t, d * 2, .06 + .012 * step);
    if (step > 5) mus('clarinet', key + 12 + at(RUNS.A[step - 6]), t, d * .8, .1 + .015 * (step - 6), .1); return;
  }
  const phrase = whole >> 2, lo = fold(key - 24 + c[0], 29, 40), row = S[letter].tune[bar], m = at(row[step]), side = ((phrase % 2 ? 1 : -1) * (.8 - (bar * 4 + beat) * .107)), hold = () => { let k = 1; while (step + k < 12 && row[step + k] === '.') k++; return k; };
  if (step === 0) { mus('bass', lo, t, d * 2.8, .52); mus('tuba', lo + 12, t, d * 1.8, .3); drum('kick', t, .5); mus('timp', lo + 12, t, .6, .26); for (const [i, k] of chord.entries()) mus('piano', fold(k, 48, 59), t, d * 2, (.15 + .03 * u) * soft, (i - 1) * .2); }
  if (step === 6) { mus('bass', lo + 7, t, d * 2.8, .48); mus('tuba', lo + 19, t, d * 1.5, .24); drum('kick', t, .26); drum('snare', t, (.17 + .05 * u) * soft, .1); mus('timp', lo + 19, t, .5, .2); for (const [i, k] of chord.entries()) mus('piano', fold(k, 60, 71), t, d * 1.8, (.14 + .03 * u) * soft, (i - 1) * .2); }
  if (!thin) {
    if (step === 3 || step === 9) { drum('brush', t, .09 + .05 * u, .2); mus('bass', lo + (beat === 1 ? 12 : 4 + (c[1] - c[0] === 3 ? -1 : 0)), t, d * 1.2, .16); if (letter !== 'B') chord.forEach((k, i) => mus('banjo', k, t + i * .006, d, .055 + .02 * u, -.3)); }
    if (step % 3 === 2) drum(big ? 'ride' : 'hat', t, .045 + .02 * u, .3); if (three) drum('shoe', t, .07, side); // the dancers cross once a phrase, one step a beat
    if (near > .02 && step % 2 === 0) mus('strings', chord[chord.length - 1] + 12, t, d * 1.4, .36, .45, { to: tense, tag: 't', att: .02 }); // somebody is close: a shiver, never in the thin bar
  }
  if (step === 0 && (bar === 2 || bar === 0 && (big || phrase % 4 === 0))) drum('crash', t, bar ? .13 : .16 + .06 * u, -.3);
  const under = (x, n = 1) => { while (n--) do x--; while (!chord.some(k => (x - k) % 12 === 0)); return x; };
  if (bar < 2) {
    if (m === null) return; const [who, v, most, up] = LEADS[letter], x = key + up + m, len = Math.min(most, hold() * .95) * d; mus(who, x, t, len, v, who === 'strings' ? -.2 : -.1, who === 'strings' ? { att: .04 } : {});
    if (letter === 'D' || letter === 'B' || big) mus(letter === 'B' ? 'clarinet' : 'sax', fold(under(x), 50, 74), t, len, .09 + .03 * u, .3); if (letter === 'C') mus('mute', x, t, len, .06, .3); if (phrase % 4 === 1 || big) mus('glock', x + (x < 80 ? 12 : 0), t, .4, .045 + .02 * u, .2);
    if (big && letter !== 'B') mus('strings', x, t, Math.max(len, d * 1.6), .1, -.4, { att: .03 }); return;
  }
  if (m !== null && !(thin && step > 6)) { // the brass
    const x = key + m, len = Math.min(thin ? 2.6 : 4, hold() * .92) * d, k = (thin ? .72 : 1) * (1 + .12 * u); mus('brass', x, t, len, .38 * k, .1); mus('brass', under(x), t, len, .17 * k, .35); mus('brass', under(x, 2), t, len, .13 * k, -.3); if (big) mus('mute', x + 12, t, len, .12 * k, .2);
  }
  if (thin && step > 5) { const r = key + 12 + at(RUNS[letter][step - 6]), v = step < 9 ? .4 : .62; mus('clarinet', r, t, d * .85, .16 * v, -.2); mus('xylo', r, t, .2, .16 * v, .2); if (big) mus('glock', r, t, .3, .05 * v, .3); }
}
const five = [7, 11, 14, 17], A = { ch: [[0, 4, 7, 12], [8, 12, 15, 18], [0, 4, 7, 9], five], bass: [[0, 0, 7, 4], [8, 8, 15, 12], [0, 0, 7, 4], [7, 7, 14, 14]], tune: ['m.hj.hm...q.', 'p.mo.mp...s.', 't..t.vt.qm..', 'o..l..h.....'] };
const songs = { 'theatre-finale': { bpm: 108, hot: 126, key: 53, form: 'ADBACDBA', top: 'ADBACDBA', steady: true, calm: 1, full: 1.2, wet: .18, play, A,
  D: { ch: [[0, 4, 7, 12], [8, 12, 15, 18], [2, 6, 9, 12], five], bass: A.bass, tune: ['m.hj.hm..qtq', 'p.mo.mp..sus', 's..s.qo.sv..', 't..r.ol.....'] },
  B: { ch: [[5, 9, 12, 16], [5, 8, 12, 15], [2, 5, 9, 12], five], bass: [[5, 5, 12, 9], [5, 5, 12, 8], [2, 2, 9, 5], [7, 7, 14, 14]], tune: ['q..r.qj.....', 'p..r.pi.....', 'j.jj.lm..o..', 'r..o..l.....'] },
  C: { ch: [[9, 12, 16, 19], [4, 8, 11, 14], [9, 12, 16, 19], five], bass: [[9, 9, 16, 12], [4, 4, 11, 8], [9, 9, 16, 12], [7, 7, 14, 14]], tune: ['j.jk.jq..m..', 'i.ij.iq..l..', 'v..v.tq.tv..', 'x..v.rt.....'] },
  band: { tune: 'clarinet', solo: 'sax', answer: 'mute', comp: 'piano', way: 'stride', bass: 'bass', drums: 'tap', lead: 'tuba', second: 'glock', section: 'banjo', stab: 'brass' } } };

// ---- noises
const noises = {
  'mu-jingle': () => made(.6, .6, x => { for (let i = 0; i < 11; i++) { const t = .5 * (i / 11) ** .75; struck(x, t, 2900 + (i * 797) % 1700 + i * 70, scaleT(GLINT, .8), .3 + i * .05, .15); } }), // crystals knocking faster and faster
  'mu-sweep': () => made(.8, .55, x => { air(x, 0, .4, 340, 950, 1, { att: .16, q: 1.1, curve: 1 }); air(x, .3, .48, 950, 380, .9, { att: .06, q: 1.1, curve: 2 }); for (let i = 0; i < 6; i++) struck(x, .1 + i * .1, 3300 + (i * 613) % 1300, GLINT, .1); }),
  'mu-smash': () => made(1, .85, x => { tone(x, 0, .2, 260, 80, 1, { shape: 1, curve: 3 }); struck(x, 0, 392, IRON, .5, .7); air(x, 0, .2, 2600, 1500, .5, { curve: 4 }); for (let i = 0; i < 22; i++) struck(x, .02 + .7 * (i / 22) ** 1.7, 2100 + (i * 991) % 2900, GLINT, .34 - i * .012, .1); }),
  'mu-rails': () => made(.85, .6, x => { air(x, 0, .8, 260, 420, 1, { att: .06, q: .9, curve: .8 }); for (let i = 0; i < 9; i++) struck(x, .03 + i * .078, i % 2 ? 330 : 390, WOOD, .5, .4); struck(x, .78, 270, WOOD, 1, .6); }),
  'mu-winch': () => made(.8, .55, x => { tone(x, 0, .78, 520, 260, .6, { shape: 1, att: .05, curve: .6, wob: .015, wr: 14 }); for (let i = 0; i < 10; i++) struck(x, i * .075, 900 - i * 30, [[1, .8, .03], [2.3, .4, .02]], .35, .4); }),
  'mu-bulb': () => made(.1, .6, x => { struck(x, 0, 1750, WOOD, .7, .8); struck(x, .012, 2600, GLINT, .3); }),
  'mu-skirts': () => made(.5, .5, x => { for (const t of [0, .16, .3]) air(x, t, .18, 1500 + t * 1800, 2900, .8 - t, { att: .05, q: .7, curve: 2 }); }),
  'mu-spin': () => made(.6, .65, x => { for (let i = 0; i < 4; i++) air(x, i * .13, .16, 700 + i * 160, 1500 + i * 220, 1 - i * .18, { att: .05, q: 1.3, curve: 1.5 }); tone(x, 0, .5, 420, 980, .3, { shape: 1, att: .05, curve: 1.2, wob: .09, wr: 8 }); })
};

// ---- effects. All but the hits happen every bar or every phrase, so they are small, in the chord, and leave the beat to the band.
const rest = (o, most) => clamp((num(o.till) ? o.till : .5) - .24, .04, most); // how long the band may dip and still be back for the next strong beat
const fx = {
  'mu-lean': (S, o) => { const hi = o.i ? 1 : 0, s = clamp(num(o.secs) ? o.secs : .55, .3, .8), top = S.chord.length - 1, v = hi ? .56 : .8; buf(S, 'mu-jingle', o, .5 * v, { rate: (hi ? 1.18 : .92) * .55 / s, wet: .15 }); [0, 1, 2].forEach(k => S.note('glock', S.chord[Math.min(top, k)] + (hi ? 36 : 24), k * s / 3, .2, (.1 + k * .04) * v, { wet: .15 })); },
  'mu-swing': (S, o) => buf(S, 'mu-sweep', o, .2, { rate: o.i ? 1.15 : .92, wet: .2 }),
  'mu-lamp-on': (S, o) => { buf(S, 'mu-bulb', o, .16); S.note('celesta', S.chord[(o.k & 3) % S.chord.length] + ((o.k & 3) > 2 ? 24 : 12), 0, .5, .15, { wet: .25 }); },
  'mu-lamp-off': (S, o) => { buf(S, 'mu-bulb', o, .1, { rate: .75 }); S.note('celesta', S.chord[(3 - (o.k & 3)) % S.chord.length] + ((o.k & 3) < 1 ? 24 : 12), 0, .3, .1, { wet: .25 }); },
  'mu-curtain': (S, o) => buf(S, 'mu-skirts', o, .16, { rate: .6, wet: .3 }),
  'mu-stairs': (S, o) => buf(S, 'mu-rails', o, .24, { wet: .2 }),
  'mu-sink': (S, o) => buf(S, 'mu-winch', o, .16, { wet: .2 }),
  'mu-rise': (S, o) => { S.buf('mu-winch', N['mu-winch'], 0, .14, { rate: 1.35, wet: .2, slide: 5 }); },
  'mu-dancers': (S, o) => buf(S, 'mu-skirts', o, .15, { wet: .15 }),
  'mu-encore': (S, o) => { [0, 1, 2, 3, 4, 5].forEach(k => S.note('glock', S.chord[k % S.chord.length] + 12 + 12 * Math.floor(k / S.chord.length), k * .053, .4, .13 + k * .015, { wet: .3 })); S.hit('tri', .02, .16); },
  'mu-lamp': (S, o) => { S.duck(.5, rest(o, .3)); buf(S, 'mu-smash', o, .95, { wet: .2 }); S.hit('snare', 0, .3); S.hit('crash', .02, .22); S.note('tuba', S.chord[0] - 12, .02, .35, .5, { slide: -5 }); if (o.lost) [2, 1, 0].forEach((k, i) => S.note('mute', S.scale(k), .42 + i * .14, .16, .16, { wet: .25 })); },
  'mu-twirl': (S, o) => { S.duck(.25, rest(o, .2)); buf(S, 'mu-spin', o, .34); [0, 1, 2, 1, 2].forEach((k, i) => S.note('clarinet', S.chord[k % S.chord.length] + 12, i * .07, .07, .13, { wet: .2 })); },
  'mu-flat': (S, o) => { FX.bonk(S, o); buf(S, 'mu-smash', o, .34, { rate: 1.12, wet: .2 }); },
  'mu-ready': (S, o) => { for (const i of [0, 1]) { const k = Object.keys(noises)[(o.k & 3) * 2 + i]; S.buf(k, N[k], i * .2, .05, { wet: .4 }); } } // the stage hands try everything once, softly, while the drums roll: so every noise is made before it is wanted
};

// ---- the stage's own count, for what comes a beat ahead
const view = F => { try { const v = typeof Musical === 'undefined' ? null : Musical.view(F); return v && num(v.beat) && Math.abs(v.beat) < 1e6 ? v : null; } catch { return null; } }; // no such floor, or half built
const mod = (a, n) => ((a % n) + n) % n, till = F => { const v = view(F); return v ? (2 - mod(v.beat, 2)) * 60 / (v.bpm > 40 ? v.bpm : 108) : .5; };
let was = { F: null, k: 0 };
function follow(Music, run, mode) {
  const F = run && run.floor, v = F && mode === 'play' ? view(F) : null; if (!v) return; const bpm = v.bpm > 40 && v.bpm < 240 ? v.bpm : v.encore ? 126 : 108, sec = 60 / bpm, k = Math.floor(v.beat + .1 / sec); // a tenth of a second ahead, so each lands on its beat however slow the phone
  if (was.F !== F || k < was.k - 1 || k > was.k + 2) was = { F, k: Math.floor(v.beat) - (mod(v.beat, 1) < .3 ? 1 : 0) }; if (k <= was.k) return; was.k = k; const wait = Math.max(0, (k - v.beat) * sec); if (v.beat - k > .3) return;
  if (k < 0) { if (k > -5) Music.play('mu-ready', { k: k + 4 }); if (k < -1) return; }
  const q = mod(k, 4), bar = Math.floor(k / 4), big = !!v.encore && bpm > 115, extra = big && mod(Math.floor((k + 1) / 4), 2) === 0, at = v.lamps && v.lamps[0] && v.lamps[1] ? v.lamps.map(l => l.next) : [], lean = (i, x) => Music.play(i ? 'mu-lean' : 'mu-lean-low', { i, at: +wait.toFixed(3), secs: +sec.toFixed(3), x });
  for (const i of [0, 1]) if (num(at[i]) ? at[i] === k + 1 : q === (i ? 1 : 3) || extra && q === (i ? 3 : 1)) lean(i, i ? 260 : 100); // the stage says when each swings next; if it doesn't, the count does
  const p = mod(k, 16); if (k >= 0 && !v.encore && !v.waiting && !(v.lift && v.lift.got)) { /* once the star is taken the four stay lit */ if (p >= 4 && p < 8) Music.play('mu-lamp-on', { k: p - 4, at: +wait.toFixed(3), x: 180 }); if (p > 11) Music.play('mu-lamp-off', { k: p - 12, at: +wait.toFixed(3), x: 180 }); }
}
fx['mu-lean-low'] = (S, o) => fx['mu-lean'](S, { ...o, i: 0 }); // both can lean at once
const events = {
  mroll: 'mu-curtain', mbar: null, mswing: (e, run, o) => ['mu-swing', { ...o, i: e.i ? 1 : 0 }], mstairs: 'mu-stairs', mbrass: 'mu-sink', mrise: 'mu-rise', mencore: 'mu-encore', mdance: (e, run, o) => ['mu-dancers', { ...o, x: e.way < 0 ? 330 : 30 }],
  mlamp: (e, run, o) => ['mu-lamp', { ...o, lost: !!(e.item || e.lost), till: till(run.floor) }], mtwirl: (e, run, o) => ['mu-twirl', { ...o, till: till(run.floor) }], bonk: (e, run, o) => e.lamp ? ['mu-flat', o] : undefined
};
// the theatre's people, dog, floor and echo exactly as they were
return { id: 'theatre', hall: [1.1, .5], floor: ['board', 'board'], dog: [560, 1.45], early: ['shh', 'claps', 'boo'], songs, halls: { 'theatre-finale': [.9, .55] }, noises, fx, events, follow,
  voices: { owners: Voices.OWNERS.theatre, folk: 'understudy', cue: (name, q) => name === 'mu-lamp' ? q.ask(q.me, 'hurt', { x: q.x, after: .04 }) : name === 'mu-flat' ? q.ask(q.who, 'hit', { x: q.x, after: .06 }) : undefined } };
});
