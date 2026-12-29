// The Television Studio's sound: a bright light-entertainment band with a signature tune, a short tune for each show, and the clock that runs them. See Effects.join in effects.js.
Effects.join(function (K) {
'use strict';
const { TAU, SR, clamp, tone, air, struck, bubble, scaleT, WOOD, TIN, IRON, GLINT, N, FX, made, turn, buf, many, hurt, loop, breeze, say, num, near } = K;

// ---- the band. The clock's three counts are three beats at 120, and a six second show is three bars, so everything here keeps strict time.
const shuffle = ({ drum, step, bar, t, hot, w, level, stage }) => {
  const three = step % 3 === 0, back = step === 3 || step === 9, off = step % 3 === 2;
  if (hot) { if (three) drum('kick', t, .4); if (back) drum('snare', t, .3, .15); if (three || off) drum('hat', t, off ? .16 : .1, .3); if (step === 5 || step === 11) drum('kick', t, .24); if (bar % 2 && step > 8) drum('tom', t, .16, -.3, 1 + (step - 9) * .14); return; }
  if (three || off) drum('hat', t, (off ? .1 : .055) * w, .3); if (back) drum('snap', t, .13 * w, .15); if (back && stage > 1) drum('brush', t, .12 * w, .2); if (bar === 3 && step > 8) drum('tom', t, .11 * w, -.25, 1 + (step - 9) * .14); if (level >= 2 && (step === 0 || step === 6)) drum('kick', t, .3);
};
const chank = ({ chop, mus, low, step, bar, t, d, hot, v, stage }) => {
  if (hot) { if (step === 0 || step === 5 || (bar % 2 && step === 8)) low.forEach((m, i) => mus('brass', m, t, d * (step ? 1.3 : 2.4), [0, .08, .1, .105, .11][stage], (i - 1) * .3)); if ((step === 3 || step === 9) && stage > 1) chop(d * 1.4, .15); return; }
  if (step === 3 || step === 9) chop(d * 1.1, .15 * v); if (step === 11 && bar % 2 === 0) chop(d * .9, .1 * v); if (step === 0) chop(d * 2.4, .08 * v);
};
const plunk = o => { if (o.hot) return chank(o); if (o.step === 3 || o.step === 9) o.chop(o.d * 1.7, .2 * o.v / (o.stage > 1 ? 1.3 : 1)); if (o.step === 6) o.chop(o.d, .09 * o.v); }; // a banjo in the kitchen
const pans = ({ drum, step, bar, t, hot, w, level }) => { const three = step % 3 === 0; if (hot && three) drum('kick', t, .4); if (three) drum(step % 6 ? 'block2' : 'block', t, .13 * w, .3, step === 9 ? 1.3 : 1); if (step % 3 === 2) drum('shoe', t, .07 * w, -.3, 1.4); if (step === 11 && bar % 2) drum('tri', t, .06 * w, .4); if (level >= 2 && !hot && step % 6 === 0) drum('kick', t, .28); if (hot && step % 6 === 3) drum('snare', t, .28); };
const ticking = ({ drum, step, t, hot, w, level }) => { const three = step % 3 === 0; if (three) drum(step % 6 ? 'block2' : 'block', t, .15 * w, .25, 1.35); if (step % 3 === 2) drum('hat', t, .05 * w, -.3); if (hot && three) drum('kick', t, .4); if (hot && step % 6 === 3) drum('snare', t, .28); if (level >= 2 && !hot && step % 6 === 0) drum('kick', t, .28); };
const A = { ch: [[0, 4, 7, 9], [2, 6, 9, 12], [5, 9, 12, 14], [7, 11, 14, 17]], bass: [[0, 7, 9, 7], [2, 9, 6, 9], [5, 12, 9, 5], [7, 5, 2, -1]], tune: ['h.jm..j.h.e.', 'g.jo..m.j...', 'm..j.f.j.mo.', 'o..lh...l.o.'], hot: ['m.mq.m..jm..', 'o.os.o..mo..', 'r.rm.j..mr..', 'l.lo.r..ro..'] },
  T = { ch: [[0, 4, 7, 12], [4, 8, 11, 14], [5, 9, 12, 17], [7, 11, 14, 17]], bass: [[0, 7, 4, 7], [4, 11, 8, 4], [5, 12, 9, 5], [7, 2, 7, 11]], tune: ['m..h.m..q...', 'q..o..l.i...', 'r..m..j.m.r.', 'o.l.o.r..l..'], hot: ['m.qt.q..mq..', 'q.oq.u..qo..', 'r.vr.m..rv..', 't.rt.o..rl..'] },
  B = { ch: [[4, 7, 11, 14], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], bass: [[4, 11, 7, 4], [9, 4, 12, 4], [2, 9, 5, 9], [7, 2, 11, 2]], tune: ['l..hl..o.l..', 'm.jm..q...m.', 'o..m.j.f.j..', 'h.lo..r.o.l.'], hot: ['l.oq.l..ol..', 'm.qt.q..mj..', 'r.om.o..rj..', 't.ro.l..or..'] },
  C = { tune: ['q..m..j.m...', 's..o..m.j.o.', 'r..o.m..j...', 'o.r.o.l..h..'] };
const theme = form => ({ bpm: 120, hot: 172, key: 54, top: 'TATB', form, steady: true, calm: 1.1, full: 1.05, wet: .14, band: { tune: 'brass', solo: 'sax', answer: 'sax', comp: 'guitar', way: chank, bass: 'bass', drums: shuffle, lead: 'brass', second: 'clarinet', section: 'sax', lean: .7, stab: 'brass' }, A, T, B, C });
const short = (calm, full, band, A, more) => ({ bpm: 120, hot: 168, key: 54, form: 'AAAA', top: 'AAAA', steady: true, calm, full, wet: .14, band: { stab: 'brass', ...band }, A, ...more }), five = [7, 11, 14, 17], b5 = [7, 2, 7, 11];
const songs = {
  'studio-two': theme('BACCBAAB'), 'studio-three': theme('CBAABACB'), // the signature tune, begun somewhere else after each break
  // Too Many Puddings: pans, a tuba and somebody in a hurry
  'studio-cook': short(2.3, 1.12, { tune: 'xylo', solo: 'clarinet', answer: 'clarinet', comp: 'banjo', way: plunk, bass: 'tuba', drums: pans, lead: 'clarinet', second: 'xylo', section: 'clarinet', lean: .6 }, { ch: [[0, 4, 7, 12], five, [0, 4, 7, 12], five], bass: [[0, 7, 4, 7], b5, [0, 7, 4, 0], b5], tune: ['m..hih..m.q.', 'o..lkl..r.o.', 'q.mh.jl.m...', 'h.l.o.r.o.l.'], hot: ['m.hm.q..hm..', 'o.lo.r..lo..', 'q.mq.h..lm..', 'h.lo.r..ol..'] }),
  // Wrong Answer!: a ticking clock that climbs, and stops on the question
  'studio-quiz': short(1, 1.03, { tune: 'vibes', solo: 'piano', answer: 'mute', comp: 'piano', way: 'charleston', bass: 'bass', drums: ticking, lead: 'mute', second: 'glock', section: 'strings', lean: .7 }, { ch: [[0, 4, 7, 12], [2, 6, 9, 12], five, five], bass: [[0, 0, 0, 4], [2, 2, 2, 6], [7, 7, 5, 2], b5], tune: ['m...m...h.m.', 'o...o...j.o.', 'r..o..l.h.l.', 'o.....l.....'], hot: ['m.mh.m..qm..', 'o.oj.o..so..', 'r.ro.l..or..', 'o.ol.h..lo..'] }),
  // Mostly Wind: a tune that keeps being blown up the scale and floating down
  'studio-weather': short(.97, .85, { tune: 'oboe', solo: 'vibes', answer: 'clarinet', comp: 'guitar', way: 'roll', bass: 'bass', drums: 'brush', lead: 'clarinet', second: 'oboe', section: 'strings', lean: .7 }, { ch: [[0, 4, 7, 14], [9, 12, 16, 19], [5, 9, 12, 17], five], bass: [[0, 7, 4, 7], [9, 4, 12, 4], [5, 0, 9, 5], b5], tune: ['h.jo..q..o..', 'm..q..t..q..', 'r..o..m.j.m.', 'o.....l..h..'], hot: ['h.jo.q..oh..', 'm.qt.q..mj..', 'r.mr.j..mr..', 'o.lo.r..ol..'] }),
  // Tears at Bedtime: nobody in it has ever been happy
  'studio-soap': short(.92, .96, { tune: 'sax', solo: 'oboe', answer: 'oboe', comp: 'piano', way: 'ballad', bass: 'bass', drums: 'brush', lead: 'sax', second: 'oboe', section: 'strings', lean: .8 }, { ch: [[0, 3, 7, 12], [5, 8, 12, 15], five, [0, 3, 7, 12]], bass: [[0, 0, 7, 3], [5, 5, 12, 8], [7, 7, 2, 5], [0, 7, 3, 0]], tune: ['h.....m..p..', 'p..m..i...h.', 'l..o..r..o..', 'm.....h.....'], hot: ['m.pm.h..mp..', 'r.pm.i..mp..', 'r.ol.h..lo..', 'm.hm.p..mh..'] }, { minor: true }),
  // Prize Night: a strut for keeping behind the scenery
  'studio-prize': { bpm: 134, hot: 176, key: 52, form: 'AABA', top: 'AABA', calm: 1.15, full: 1.38, wet: .18, band: { tune: 'sax', solo: 'xylo', answer: 'mute', comp: 'banjo', way: 'rumba', bass: 'tuba', drums: 'tap', lead: 'mute', second: 'sax', section: 'clarinet', lean: .7, stab: 'brass' },
    A: { ch: [[0, 4, 7, 12], [5, 9, 12, 17], [10, 14, 17, 20], five], bass: [[0, 7, 0, 4], [5, 0, 5, 9], [10, 5, 10, 14], b5], tune: ['m..h..j.m...', 'r..m..o.r...', 'u..r..o.k...', 't..o..l.o...'], hot: ['m.mo.q..mh..', 'r.rt.v..rm..', 'u.ur.o..ru..', 't.to.l..or..'] },
    B: { ch: [[9, 12, 16, 19], [2, 6, 9, 12], [5, 9, 12, 14], five], bass: [[9, 4, 9, 12], [2, 9, 2, 6], [5, 0, 5, 9], b5], tune: ['q.m.j.m.q...', 's.o.m.o.s...', 'r.o.m.j.m...', 't.....r.o.l.'], hot: ['q.qm.t..qm..', 's.so.v..so..', 'r.ro.m..oj..', 't.tr.o..rl..'] } }
};

// ---- where the broadcast has got to: the rules' own clock, or, if it can't be reached, the phase they write down in the floor
const PHASE = { off: 1, ready: 1, live: 1 };
function airAt(F) { if (!F || !F.air) return null; try { const P = K.plug && K.plug('studio'), a = P && P.airAt && P.airAt(F); if (a && PHASE[a.phase]) return a; } catch { /* half built */ } return PHASE[F.air.phase] ? { phase: F.air.phase } : null; }
const SHOWS = { cook: 1, quiz: 1, weather: 1, soap: 1 }, OUT = { stairs: 1, end: 1, ditch: 1, ride: 1 }, THEMES = ['', 'studio-two', 'studio-three']; let on = { F: null, n: 0, was: '', id: '' };
const hunted = F => !!(F.alarm || F.ride > 0 || F.boss && F.boss.mode !== 'sleep' || Array.isArray(F.guards) && F.guards.some(g => g && g.mode === 'chase' && !(g.dizzy > 0)));
function tune(run, mode) { // the show's own tune while it is live, the signature tune between, and no change in the middle of a chase
  const F = run && run.floor; if (!F || OUT[mode] || F.lift) return ''; if (F.show === 'prize' || F.crane) return 'studio-prize'; const a = airAt(F); if (!a) return '';
  if (on.F !== F) on = { F, n: 0, was: a.phase, id: '' }; if (on.was === 'live' && a.phase !== 'live') on.n++; on.was = a.phase; const rest = THEMES[on.n % 3];
  if (hunted(F)) return on.id = THEMES.includes(on.id) ? on.id : rest; return on.id = a.phase === 'live' && SHOWS[F.air.show] ? 'studio-' + F.air.show : rest;
}

// ---- noises
const noises = {
  'st-klaxon': () => made(.46, .6, x => { for (const t of [0, .22]) for (const [f, v] of [[392, .8], [494, .5]]) tone(x, t, .19, f, f * .985, v, { shape: 2, att: .012, curve: .7 }); }), // the studio's buzzer
  'st-relay': () => made(.2, .7, x => { struck(x, 0, 880, TIN, .7, .7); struck(x, .06, 640, WOOD, .8, .5); }),
  'st-lamp': () => made(.9, .75, x => { struck(x, 0, 460, IRON, .9, .9); tone(x, 0, .14, 330, 150, .6, { shape: 1 }); tone(x, .04, .8, 370, 554, .3, { shape: 1, att: .12, curve: 1.6 }); for (let i = 0; i < 5; i++) struck(x, .05 + i * .035, 1900 + i * 240, GLINT, .18); }), // a very big lamp coming on, and its bulbs after it
  'st-rundown': () => made(1.1, .6, x => { tone(x, 0, 1.05, 620, 105, .8, { shape: 1, curve: 1.3, glide: 1.4, wob: .03, wr: 7 }); for (let i = 0, t = 0; i < 10; i++) { struck(x, t, 900 - i * 45, WOOD, .5 - i * .035, .3); t += .05 + i * .013; } }), // a tape machine giving up
  'st-board': () => made(.32, .85, x => { struck(x, 0, 930, scaleT(WOOD, 1.3), 1, 1); struck(x, .007, 1420, WOOD, .8, .9); air(x, 0, .05, 2600, 1400, .9, { q: .7 }); struck(x, .1, 1100, WOOD, .2, .3); }),
  'st-sizzle': () => made(1.2, .6, x => { air(x, 0, 1.18, 2300, 4200, .7, { att: .5, q: .7, curve: .4 }); for (let i = 0; i < 18; i++) air(x, .12 + Math.sqrt(i / 18), .014, 1800 + (i * 577) % 1700, 2300, .5 + i * .025, { seed: i + 2 }); }),
  'st-fwoomp': () => made(1.4, .8, x => { tone(x, 0, .3, 290, 85, .9, { shape: 1, curve: 3 }); air(x, 0, 1.38, 1300, 420, 1.1, { att: .03, q: .5, curve: 2.4 }); air(x, .1, 1.2, 3600, 2200, .3, { att: .2, curve: 1.6 }); }),
  'st-tank': () => made(1, .7, x => { for (let i = 0; i < 9; i++) { const t = .94 * (i / 9) ** .82; struck(x, t, 520 + i * 42, IRON, .3 + i * .05, .3); bubble(x, t + .04, 340 + i * 55, .5, .07); } tone(x, 0, .98, 260, 560, .35, { shape: 1, att: .1, wob: .05, wr: 9, curve: .5 }); }),
  'st-glop': () => made(.9, .85, x => { tone(x, 0, .26, 300, 95, 1, { shape: 1, curve: 3 }); air(x, 0, .3, 1100, 420, 1.3, { q: 1, curve: 3 }); for (let i = 0; i < 7; i++) bubble(x, .16 + i * .09, 430 - i * 32, .55 - i * .06, .09); }),
  'st-fan': () => made(1.45, .65, x => { tone(x, 0, 1.43, 130, 430, .5, { shape: 2, att: .2, curve: .5, wob: .02, wr: 19 }); air(x, 0, 1.43, 420, 1500, .9, { att: .7, q: .8, curve: .5 }); }),
  'st-gust': () => made(1.45, .65, x => { air(x, 0, 1.44, 900, 1350, 1, { att: .35, q: 1.5, curve: .7, seed: 5 }); air(x, .3, 1.1, 1900, 1200, .4, { att: .4, q: 3, curve: 1, seed: 9 }); }),
  'st-sob': () => made(1.1, .7, x => { for (const [t, f] of [[0, 330], [.16, 350], [.32, 375]]) say(x, t, .12, [[0, f], [1, f * .86]], [[0, 'uh'], [1, 'a']], 5, { breath: .6, att: .02 }); say(x, .5, .56, [[0, 420], [.3, 460], [1, 235]], [[0, 'a'], [.5, 'uh'], [1, 'u']], 5, { breath: .3, att: .03, wob: .03, wr: 9 }); }),
  'st-door': () => made(1.2, .7, x => { for (let i = 0; i < 13; i++) { const t = i * .09; struck(x, t, i % 2 ? 430 : 350, WOOD, .35 + i * .05, .6); tone(x, t, .08, 210 + i * 14, 260 + i * 18, .3, { shape: 1 }); } }),
  'st-roar': () => made(1.2, .8, x => { say(x, 0, 1.18, [[0, 78], [.7, 175], [1, 120]], [[0, 'o'], [.35, 'a'], [.8, 'a'], [1, 'r']], 7, { rough: .45, breath: .8, trem: 19, att: .12, size: .82 }); tone(x, .1, 1, 240, 520, .3, { shape: 1, att: .2, wob: .12, wr: 13, curve: 1 }); }),
  'st-squelch': i => () => made(.26, .75, x => { const f = [250, 215, 280][i]; tone(x, 0, .12, f, f * .5, .9, { shape: 1, curve: 3 }); air(x, 0, .1, 800, 500, .8, { q: 1.2 }); tone(x, .1, .14, f * 1.7, f * 3.1, .4, { shape: 1, att: .02, wob: .06, wr: 33, curve: 2 }); }), // big rubber feet
  'st-squeeze': () => made(.75, .7, x => { tone(x, 0, .3, 760, 1350, .6, { shape: 1, att: .03, wob: .06, wr: 41, curve: .8 }); tone(x, .32, .4, 1200, 360, .7, { shape: 1, att: .02, wob: .09, wr: 29, curve: 1.4 }); air(x, 0, .3, 500, 900, .5, { att: .08 }); }),
  'st-ratchet': () => made(1, .65, x => { for (let i = 0; i < 12; i++) struck(x, i * .082, 560 + i * 46, [[1, .8, .035], [2.3, .5, .02]], .4 + i * .05, .5); }),
  'st-roll': () => made(1.45, .7, x => { air(x, 0, 1.3, 520, 700, 1, { att: .15, q: 1.1, curve: .8 }); for (let i = 0; i < 11; i++) struck(x, .04 + i * .115, i % 2 ? 390 : 450, WOOD, .3, .4); struck(x, 1.3, 330, WOOD, 1, .9); tone(x, 1.3, .12, 250, 130, .6, { shape: 1 }); }),
  'st-servo': () => made(.7, .6, x => { tone(x, 0, .68, 430, 760, .7, { shape: 2, att: .06, curve: .7, wob: .01, wr: 31 }); tone(x, 0, .68, 645, 1140, .25, { att: .06, curve: .7 }); struck(x, .62, 1500, TIN, .4, .5); }),
  'st-zoom': () => made(.55, .6, x => { tone(x, 0, .54, 560, 1650, .8, { shape: 1, att: .02, curve: .4, glide: 1.3 }); for (let i = 0; i < 7; i++) struck(x, i * .075, 1500 + i * 130, GLINT, .22 + i * .04); }),
  'st-ooh': () => made(1.1, .7, x => { for (const [t, f, z] of [[0, 230, 1], [.04, 310, 1.12], [.02, 175, .9], [.06, 415, 1.22], [.03, 265, 1.05]]) say(x, t, .95, [[0, f], [.45, f * 1.45], [1, f * 1.12]], [[0, 'u'], [.5, 'o'], [1, 'u']], 1.7, { breath: .35, att: .09, size: z, seed: f }); }),
  'st-cheer': () => made(1.4, .65, x => { for (let i = 0; i < 7; i++) say(x, i * .035, 1.1, [[0, 190 + i * 47], [.4, 300 + i * 52], [1, 210 + i * 38]], [[0, 'e'], [.4, 'a'], [1, 'e']], 1, { breath: .6, att: .12, size: .9 + i * .06, seed: i + 3 }); for (let i = 0; i < 40; i++) air(x, .1 + (i * .377 % 1.2), .018, 1100 + (i * 331) % 1100, 1000, .5, { q: 1.6, seed: i + 1 }); }),
  'st-notes': () => made(1.4, .65, x => { for (let i = 0; i < 26; i++) air(x, i * .619 % 1.3, .05, 2400 + (i * 431) % 1700, 3300, .5 - i * .008, { q: .9, att: .008, seed: i + 4 }); }),
  'st-splot': () => made(.4, .75, x => { air(x, 0, .24, 700, 2300, .8, { att: .09, q: 1.4, curve: 1.6 }); tone(x, .02, .3, 420, 700, .3, { shape: 1, att: .1, wob: .05, wr: 14, curve: 1.6 }); })
};

// ---- effects
const tonic = (S, show) => [0, show === 'soap' ? 3 : 4, 7].map(k => S.scale(0) + k), held = (S, key, at, vol, rate = 1) => S.buf(key, N[key], at, vol, { wet: .15, rate }); // every tune here begins on this chord
const climb = (S, inst, ks, gap, len, vol) => ks.forEach((k, i) => S.note(inst, S.scale(k), i * gap, len, vol * (.75 + .25 * i / (ks.length - 1)), { wet: .2 })), dropped = (S, o) => { if (o.lost) [2, 1, 0].forEach((k, i) => S.note('mute', S.scale(k), .42 + i * .14, .16, .18, { wet: .25 })); };
const TELL = { // what the wheel has stopped on
  gunge: (S, o) => { buf(S, 'st-tank', o, .62); climb(S, 'xylo', [2, 4, 5, 7, 9], .22, .22, .44); },
  wind: S => { held(S, 'st-fan', 0, .5, 1.15); climb(S, 'oboe', [2, 3, 4, 5, 7], .22, .24, .28); },
  pies: S => { for (let i = 0; i < 8; i++) S.hit('snare', i * .145, .12 + i * .045); climb(S, 'brass', [1, 3, 5, 7], .3, .2, .36); },
  cash: (S, o) => { climb(S, 'glock', [3, 5, 7, 8, 10, 12], .1, .3, .26); for (let i = 0; i < 4; i++) many(S, 'coin', 3, o, .22, { at: .08 + i * .13, rate: .9 + i * .08 }); }
}, ACTION = {
  wind: (S, o) => { held(S, 'st-gust', 0, .55); held(S, 'st-gust', 1.15, .5, 1.1); for (let i = 0; i < 5; i++) buf(S, 'rubber', o, .2, { at: .1 + i * .42, rate: .55 + (i % 2) * .06 }); }, // and two foam boulders
  pies: (S, o) => { for (let i = 0; i < 4; i++) buf(S, 'st-splot', o, .42 - i * .04, { at: i * .24, rate: 1.1 - i * .06 }); S.note('tuba', S.scale(0) - 24, 0, .3, .4); },
  cash: (S, o) => { S.duck(.2, 1.2); buf(S, 'st-notes', o, .5); buf(S, 'st-cheer', o, .3); }
};
const fx = {
  // the clock
  'st-ready': (S, o) => { buf(S, 'st-relay', o, .4); if (o.gust) held(S, 'st-fan', .05, .3); },
  'st-count': (S, o) => { const k = clamp(o.k || 0, 0, 2); S.duck(.5, .25); S.hit('block2', 0, .4, { rate: 1 + k * .16 }); S.note('glock', S.scale(5 + k * 2), 0, .3, .5, { wet: .2 }); S.note('brass', S.scale(k * 2), 0, .18, .32 + k * .03, { wet: .15 }); }, // three, two, one, each a step higher
  'st-live': (S, o) => { const c = tonic(S, o.show); S.duck(.5, .6); buf(S, 'st-lamp', o, .5, { wet: .25 }); [...c, c[0] + 12].forEach((m, i) => { S.note('brass', m, i * .035, .07, .2); S.note('brass', m, .14, .5, .24, { wet: .3, pan: (i - 1.5) * .25 }); }); S.hit('crash', .14, .26, { wet: .2 }); S.hit('kick', .14, .4); S.note('timp', c[0] - 24, .14, .5, .35); },
  'st-wrap': (S, o) => { const k = clamp(o.k || 0, 0, 2); S.duck(.45 + k * .12, .32); if (!k) { if (o.show === 'cook') buf(S, 'st-sizzle', o, .3); if (o.show === 'soap') many(S, 'sniff', 3, o, .3); } S.hit('shoe', 0, .26 + k * .05, { rate: 1 + k * .12 }); S.hit('block2', 0, .4 + k * .06, { rate: 1.25 + k * .15 }); S.note('xylo', S.scale(5 + k * 2), 0, .22, .46 + k * .13, { wet: .15 }); S.note('glock', S.scale(5 + k * 2), .01, .2, .2 + k * .12); }, // nearly over
  'st-off': (S, o) => { S.duck(.45, .8); buf(S, 'st-rundown', o, .46, { wet: .2 }); S.note('clarinet', S.scale(3), .02, .8, .28, { slide: -14, wet: .25 }); buf(S, 'st-relay', o, .3, { at: .75, rate: .8 }); if (!o.plain) buf(S, 'claps', o, .14, { at: .1, wet: .4 }); },
  // what each show leaves behind
  'st-burnt': (S, o) => { buf(S, 'st-fwoomp', o, .5, { wet: .25 }); S.note('tuba', S.scale(0) - 24, .05, .5, .32, { slide: -3 }); },
  'st-wobbly': (S, o) => { S.duck(.45, 1.05); buf(S, 'st-tank', o, .7); climb(S, 'xylo', [2, 4, 5, 7, 9], .19, .2, .42); },
  'st-gunge': (S, o) => { buf(S, 'st-glop', o, .62, { rate: [1, .92, 1.07, .86][turn('st-glop', 4)], wet: .15 }); S.note('timp', S.chord[0] - 12, 0, .4, .3); },
  'st-weepie': (S, o) => { S.duck(.2, 1.4); buf(S, 'st-sob', o, .42, { rate: .8, wet: .2 }); buf(S, 'st-sob', o, .3, { at: 1.05, rate: 1.12, wet: .25 }); buf(S, 'st-sob', o, .2, { at: 2, rate: .92, wet: .3 }); S.note('mute', S.scale(2), .1, .8, .16, { slide: -4, wet: .3 }); },
  'st-blow': S => { held(S, 'st-gust', .1, .34); held(S, 'st-gust', 1.4, .3, .93); held(S, 'st-gust', 2.75, .32, 1.05); held(S, 'st-gust', 4.05, .26, .97); }, // the wind machine, cut off when the show is
  // being on television
  'st-lens': (S, o) => { S.duck(.3, .4); buf(S, 'st-zoom', o, .42); S.note('oboe', S.scale(5), 0, .5, .2, { slide: 7 }); },
  'st-televised': (S, o) => { const m = S.scale(0); S.duck(.5, .8); buf(S, 'st-ooh', o, .5, { wet: .3 }); S.hit('choke', 0, .3); S.note('brass', m, 0, .16, .3, { wet: .2 }); S.note('brass', m - 1, .18, .5, .3, { wet: .3, slide: -1 }); },
  'st-fans': (S, o) => { buf(S, 'claps', o, .24, { at: .55, wet: .3 }); climb(S, 'glock', [5, 7, 9], .08, .35, .26); buf(S, 'paper', o, .2, { at: .3 }); },
  'st-shh': (S, o) => buf(S, 'shh', o, .3, { rate: 1.25 }),
  // people
  'st-clapper': (S, o) => { S.duck(.4, .3); buf(S, 'st-board', o, .72, { wet: .3 }); }, 'st-swoon': (S, o) => { [7, 5, 4, 2].forEach((k, i) => S.note('celesta', S.scale(k), i * .12, .35, .2, { wet: .35 })); S.note('strings', S.scale(4), 0, .7, .14, { slide: -5, wet: .4 }); },
  'st-monster': (S, o) => { S.duck(.4, 1.2); buf(S, 'st-door', o, .5); buf(S, 'st-roar', o, .62, { wet: .3 }); for (let i = 0; i < 4; i++) S.note('timp', S.chord[0] - 12 + i, .3 * i, .3, .22 + i * .05); climb(S, 'oboe', [1, 2, 3, 4], .3, .2, .22); },
  'st-stomp': (S, o) => { S.note('timp', S.chord[0] - 12, 0, .5, .4); S.note('tuba', S.scale(0) - 24, 0, .3, .36); buf(S, 'plaster', o, .22); }, 'st-feet': (S, o) => many(S, 'st-squelch', 3, o, .4 * (o.near ?? 1)),
  'st-hugged': (S, o) => { S.duck(.35, .7); buf(S, 'st-squeeze', o, .32); S.note('accordion', S.scale(2), .05, .45, .15, { slide: -4, wet: .2 }); },
  'st-faint': (S, o) => { S.note('clarinet', S.scale(6), 0, .4, .22, { slide: -15, wet: .2 }); buf(S, 'thump', o, .4, { at: .38, rate: .85 }); }, 'st-dizzy': (S, o) => { buf(S, 'bonk', o, .22, { rate: 1.1 }); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), .25 + i * .11, .2, .13, { wet: .3 })); },
  // Prize Night
  'st-flatsoon': (S, o) => { const v = .6 + .4 * (o.near ?? 1); S.duck(.55 * v, 1.05); buf(S, 'st-ratchet', o, .6 * v, { rate: [1, 1.08, .94][turn('st-flat', 3)] }); [2, 4, 5, 7].forEach((k, i) => S.note('xylo', S.scale(k + 2), i * .25, .2, (.34 + i * .05) * v, { wet: .2 })); }, 'st-flats': (S, o) => buf(S, 'st-roll', o, .58 * (o.near ?? 1), { rate: [1, .95, 1.05][turn('st-roll', 3)] }),
  'st-beam': (S, o) => { buf(S, 'st-servo', o, .34); S.note('clarinet', S.scale(2), 0, .5, .18, { slide: 5 }); },
  'st-applause': (S, o) => { S.duck(.3, .9); buf(S, 'st-cheer', o, .4, { wet: .3 }); buf(S, 'st-servo', o, .5, { at: .5 }); climb(S, 'brass', [0, 2, 4], .16, .13, .22); }, // everybody claps, and the camera turns to see why
  // the Grand Final
  'st-lights': (S, o) => { const c = tonic(S); S.duck(.6, 1.2); buf(S, 'st-lamp', o, .5, { rate: .8 }); buf(S, 'st-lamp', o, .4, { at: .25, rate: .95 }); for (let i = 0; i < 8; i++) S.hit('snare', .1 + i * .05, .07 + i * .02); S.note('timp', c[0] - 24, .5, .9, .45); c.forEach(m => S.note('brass', m, .5, .6, .2, { wet: .4 })); S.hit('crash', .5, .28); buf(S, 'st-cheer', o, .4, { at: .5, wet: .3 }); },
  'st-spin': S => { S.duck(.25, .9); for (let i = 0; i < 13; i++) { const t = .95 * (i / 12) ** 1.7; S.hit(i % 2 ? 'block' : 'block2', t, .3, { rate: 1.45 - i * .03 }); if (i % 2 === 0) S.note('toy', S.scale(8 - i / 2), t, .08, .2); } }, // the pegs go by slower and slower
  'st-tell': (S, o) => { S.duck(.5, 1.15); (TELL[o.act] || TELL.cash)(S, o); }, 'st-do': (S, o) => { (ACTION[o.act] || ACTION.pies)(S, o); },
  'st-note': (S, o) => { many(S, 'coin', 3, o, .26, { rate: 1.1 }); S.note('glock', S.scale(5 + turn('st-note', 7)), .03, .25, .22, { wet: .25 }); },
  'st-gunged': (S, o) => { hurt(S, o); S.note('clarinet', S.scale(5), .05, .4, .24, { slide: -12 }); dropped(S, o); }, 'st-pied': (S, o) => { hurt(S, o); buf(S, 'creampie', o, .5); dropped(S, o); }, 'st-bowled': (S, o) => { hurt(S, o); buf(S, 'rubber', o, .5, { rate: .7 }); dropped(S, o); }
};

// ---- every event the rules send
const mid = { x: 180 }, extra = (run, show) => { const A = run && run.floor && run.floor.air; return !!A && A.show === show && (A.extra ?? run.f > 2); }, windy = run => extra(run, 'weather') && !!run.floor.air.gust;
const hit = name => (e, run, o) => [name, { ...o, lost: !!e.lost }], act = name => (e, run, o) => [name, { ...o, ...mid, act: e.act }];
const flat = name => (e, run, o) => { let best = 999, x = 180; for (const w of run && run.floor && run.floor.walls || []) if (w && w.flat && num(w.x) && num(w.y)) { const d = Math.hypot(w.x - run.x, w.y - run.y); if (d < best) { best = d; x = w.x; } } return [name, { ...o, x: Math.round(x), near: +clamp(1.25 - best / 260, .35, 1).toFixed(2) }]; }; // from the nearest piece of scenery
const events = {
  standby: (e, run, o) => ['st-ready', { ...o, ...mid, gust: windy(run) }], count: (e, run, o) => ['st-count', { ...o, ...mid, k: 3 - (e.n || 3) }], onair: (e, run, o) => ['st-live', { ...o, ...mid, show: e.show }], offair: (e, run, o) => ['st-off', { ...o, ...mid, show: e.show, plain: extra(run, 'soap') }],
  televised: 'st-televised', cue: 'st-clapper', burnt: (e, run, o) => ['st-burnt', { ...o, ...mid }], wobbly: 'st-wobbly', gunge: 'st-gunge', gunged: hit('st-gunged'), weepie: 'st-weepie', shh: 'st-shh', applause: 'st-applause', swoon: 'st-swoon', roar: 'st-monster', stomp: 'st-stomp', hugged: 'st-hugged',
  flatsoon: flat('st-flatsoon'), flats: flat('st-flats'), boss: 'st-lights', spin: act('st-spin'), act: act('st-tell'), action: (e, run, o) => ACTION[e.act] ? ['st-do', { ...o, ...mid, act: e.act }] : null, pied: hit('st-pied'), bowled: hit('st-bowled'), // gunge has a splat of its own for every drop
  tip: (e, run, o) => e.why === 'fans' ? ['st-fans', o] : e.why === 'cash' ? ['st-note', o] : undefined,
  bonk: (e, run, o) => { const s = run && run.floor && run.floor.stunt; return e.telly ? ['st-dizzy', o] : s && s.id === 'monster' && s.mode === 'go' && e.g && Math.abs(e.g.x - s.x) < 40 && Math.abs(e.g.y - s.y) < 30 ? ['st-faint', o] : undefined; }
};

// ---- what only shows in the state: the wind machine, the end of a show drawing near, the lens finding you, the monster's feet and the crane swinging your way
let was = {}, room = 0;
function follow(Music, run, mode, thief, dt) {
  const F = run.floor; if (was.F !== F) { if (was.blow && Music.drop) Music.drop(); was = { F, lit: 0, beam: 0, step: 0, next: 0 }; } if (F.lift || mode !== 'play') return 0;
  let most = 0; const A = F.air, a = airAt(F), S = F.stunt, c = F.crane; if ((room -= dt) <= 0) { room = 1; Music.room({ dark: .35, hush: .3 }[F.rule] || 1, 'studio'); } // the hum goes on whichever tune is playing
  if (a) {
    if (a.phase !== was.phase) { if (was.blow) { was.blow = 0; if (Music.drop) Music.drop(); } if (a.phase === 'live') { was.k = -1; if (windy(run)) { was.blow = 1; Music.play('st-blow', { hold: true, v: num(A.gust.y) ? +clamp(1.1 - Math.abs(A.gust.y - run.y) / 420, .45, 1).toFixed(2) : .8 }); } } was.phase = a.phase; }
    if (a.phase === 'live' && a.left < 1.2) { const k = Math.min(2, Math.floor((1.2 - a.left) / .4)); if (k !== was.k) { was.k = k; Music.play('st-wrap', { k, show: extra(run, A.show) ? A.show : '' }); } }
  }
  was.next -= dt; const lit = num(run.lit) ? run.lit : 0; if ((A || c) && lit > .04 && lit > was.lit) { most = clamp(.4 + lit * .6, 0, 1); if (was.next <= 0) { was.next = 2.5; Music.play('st-lens', { x: Math.round(run.x) }); } } was.lit = lit;
  if (S && S.id === 'monster' && S.mode === 'go' && num(S.x) && num(S.y)) { const d = Math.hypot(S.x - run.x, S.y - run.y); most = Math.max(most, near(d) * .7); if ((was.step -= dt) <= 0 && !(S.hug > 0)) { was.step = .34; Music.play('st-feet', { x: Math.round(S.x), near: +clamp(1.15 - d / 300, .25, 1).toFixed(2) }); } }
  if (c && num(c.x) && num(c.y) && num(c.dir)) { const g = Math.atan2(run.y - c.y, run.x - c.x) - c.dir, off = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) - (num(c.half) ? c.half : .2); was.beam -= dt; if (was.beam <= 0 && off < was.off - 1e-4 && off > 0 && off < .3 && Math.hypot(run.x - c.x, run.y - c.y) < (c.far || 330)) { was.beam = 12; Music.play('st-beam', { x: Math.round(run.x) }); } was.off = off; }
  return most;
}

return {
  id: 'studio', hall: [.9, .65], song: theme('AABACCBA'), songs, tune, noises, fx, events, follow, growl: 1.35, snore: { quizzer: 1.12, soapstar: 1.38, weatherman: .9 },
  early: ['st-klaxon', 'st-relay', 'st-lamp', 'st-rundown', 'claps', 'st-zoom', 'st-ooh', 'st-board', 'st-sizzle', 'st-fwoomp', 'st-tank', 'st-glop', 'st-fan', 'st-gust', 'st-sob', 'st-door', 'st-roar', 'st-squeeze', 'st-ratchet', 'st-roll', 'st-servo', 'st-cheer', 'st-notes', 'st-splot', 'plaster', 'rubber', ...[0, 1, 2].map(i => 'st-squelch' + i)],
  floor: ['st-lino', 'st-riser'], soles: {
    'st-lino': i => x => { struck(x, 0, 560 + i * 50, [[1, 1, .03], [2.3, .4, .015]], 1, .5); tone(x, .01, .05, 640 + i * 90, 900 + i * 110, .12, { shape: 1, att: .01 }); air(x, 0, .04, 900, 600, .5); }, // rubbery studio floor
    'st-riser': i => x => { struck(x, 0, 420 + i * 40, scaleT(WOOD, 1.3), 1, .6); tone(x, 0, .07, 260, 180, .4); } },
  bark: () => made(.42, .8, x => { struck(x, 0, 1900, TIN, .18, .5); say(x, .02, .34, [[0, 330], [.25, 620], [.6, 540], [1, 300]], [[0, 'u'], [.3, 'a'], [.7, 'a'], [1, 'u']], 7, { rough: .28, breath: .35, size: 1.25 }); struck(x, .37, 1700, TIN, .12, .5); }), // a long bark from a long dog, and the click of a tiny headset
  alarm: (S, o) => buf(S, 'st-klaxon', o, .34, { wet: .2 }), away: (S, o) => { buf(S, 'st-cheer', o, .2, { at: 1.2, wet: .5 }); buf(S, 'st-rundown', o, .2, { at: 1.9, wet: .5 }); },
  room: loop(5, x => { breeze(x, 700, .45, 9, 5); for (let i = 0; i < x.length; i++) x[i] += (Math.sin(TAU * 200 * i / SR) * .02 + Math.sin(TAU * 400 * i / SR) * .012) * (1 + .3 * Math.sin(TAU * i / SR / 2.5)); for (let i = 0; i < 10; i++) struck(x, .1 + i * .5, 1300, [[1, 1, .015]], .05, .2); for (const [t, f] of [[1.2, 210], [1.42, 240], [1.6, 195], [3.7, 260], [3.88, 220]]) say(x, t, .16, [[0, f], [1, f * .9]], [[0, 'm'], [.5, 'uh'], [1, 'n']], .22, { breath: .5, size: 1.4, seed: f }); }), // lamps humming, a tape turning, somebody muttering in a headset
  voices: { owners: ['quizzer', 'soapstar', 'weatherman'], folk: 'manager', rules: { swoon: [3, 3, .8, .3], cuddle: [4, 1, .95, .4], patter: [1, 7, .6, 0], verdict: [2, 4, .72, .2] }, lines: [['soapstar', 'swoon'], ['rubberone', 'cuddle'], ['gamehost', 'patter', 'verdict']],
    cast: {
      studio: { f: 235, z: .8, q: .095, v: 'iu', c: 'nm', breath: .06 }, 'studio-chief': { f: 172, z: .62, q: .15 },
      quizzer: { f: 200, z: 1.45, q: .16, v: 'ea', c: 'd', wob: .02, wr: 7, span: 1.2, wake: ['de0*.7 da4*.7 de7*.7 da12>14*2.6!', 'ha9*.6 ha7*.6 ha9*.6 ha4*.6 de12>7*1.8!', 'da5*.7 da5*.7 de9>12*1.4! ea14>9*2'] },
      soapstar: { f: 405, z: 1.1, q: .3, v: 'oa', c: 'l', breath: .2, wob: .02, wr: 5, wake: ['ao9>3*2.2! lo0>-5*1.8', 'u4>9*1.4 a12>2*2.6!'], swoon: ['a9>-4*2.4 mU-6*1', 'oa7>12*1 ou9>-5*2.4'] },
      weatherman: { f: 188, z: 1.12, q: .23, v: 'ui', c: 'w', wake: ['wu0>7*1.2 wi7>0*1.2 wu0>9*1.6!', 'wi9>2*1.4! wu2>9*1.2 wu5>-3*1.4', 'u7>0*1.2 wu3>10*1.4! wi5>-2*1.2'] },
      manager: { f: 360, z: 1.45, q: .068, v: 'eU', c: 'gd', stub: true, hello: ['ge0 de0 ge0 de5>9*1.6!', 'dU4 ge4 dU2 ge7>4*1.8!', 'ge7 ge5 dU7 de5 gU0*1.4'] },
      rubberone: { f: 62, z: 1.5, q: .26, v: 'uo', c: 'mg', rough: .2, breath: .25, cuddle: ['mu0>7*1.6 mo5>-4*2.4!', 'mo-2>5*1.4 mu4>9*1 mo5>-5*1.8'] },
      gamehost: { f: 146, z: 1.2, q: .1, v: 'ia', c: 'd', wob: .015, roll: .5, span: 1.3, patter: ['da0*.8 di2*.8 da4*.8 di5*.8 da7>10*1.8', 'di4*.7 da4*.7 di5*.7 da7*.7 ra5>12*2'], verdict: ['ia5>12*1.4 da12>7*1.8!', 'di7*.7 di7*.7 a9>14*2!'] }
    },
    cue: (name, { ask, me, x, who }) => name === 'st-clapper' ? ask('manager', 'hello', { x, after: .3 }) : name === 'st-swoon' ? ask('soapstar', 'swoon', { x, after: .1 }) : name === 'st-hugged' ? ask('rubberone', 'cuddle', { x, after: .15 }) : ['st-gunged', 'st-pied', 'st-bowled'].includes(name) ? ask(me, 'hurt', { x, after: .04 }) : name === 'st-faint' || name === 'st-dizzy' ? ask(who, 'hit', { x, after: .06 }) : name === 'st-spin' ? ask('gamehost', 'patter', { x, after: .15 }) : name === 'st-tell' ? ask('gamehost', 'verdict', { x, after: .5 }) : undefined }
};
});
