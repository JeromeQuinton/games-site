// The Royal Palace, everything it is heard by: a march with a very high opinion of itself, a band of fifes and drums that walks through the rooms in time with it, guards of honour, the Herald, corgis and a crown.
Effects.join(function (K) {
  const { INST } = K.Band, { made, struck, tone, air, blown, dice, WOOD, Voices, N, turn, buf, many, hurt, loop, breeze, say, num } = K, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  INST.fife = { at: [74, 81, 88], make: f => blown(f, .9, { colour: (k, h, u) => [0, 1, .3, .16, .05][k] * (k === 1 ? 1 : u) || 0, open: .05, att: .012, scoop: .02, vib: .005, breath: .05, fade: .8 }) };

  /* ---------- the marching band: played by the tune's own rhythm section, on its beat and its chords, as near as the column is ---------- */
  // Four bars, twelve steps each. Digits climb the notes of whatever chord the tune is on, so it always fits; an x is a snare stroke, X a hard one.
  const MARCH = { fife: ['2..1.23..2..', '4..3.21.....', '2..1.23..4..', '5.43.21..0..'], snare: ['X..x.xX.xx.x', 'X..x.xXxxxxx'] }, NONE = { near: 0, pan: 0, fast: false, along: false };
  let walk = NONE, crowned = false, hit = null, pos = 0, ready = false;
  const base = low => { const l = low.map(m => m % 12), has = (r, k) => l.includes((r + k) % 12), root = l.find(r => has(r, 7) && (has(r, 4) || has(r, 3))) ?? (l.find(r => has(r, 3) && has(r, 6)) ?? l[0]) + 8; let m = 24 + root % 12; while (m < 34) m += 12; return m; }; // a chord that leaves its root to the bass is a seventh
  function tramp(q, t, d, low, mus) { // the far-off band is fifes and drums; the brass and bells come clear as it nears
    const step = q % 12, bar = (q / 12 | 0) % 4, row = MARCH.fife[bar], g = row[step], v = walk.near, p = walk.pan * (walk.along ? .3 : 1), loud = .15 + .49 * v ** 1.4, close = clamp((v - .25) / .4, 0, 1), up = i => low[i % low.length] + 12 + 12 * Math.floor(i / low.length), tap = (k, vol, rate) => hit(k, t, vol * loud, p, rate), blow = (i, m, at, len, vol) => vol * loud > .002 && mus(i, m, at, len, vol * loud, p);
    if (g !== '.') { const hold = [...row.slice(step + 1)].findIndex(x => x !== '.'), len = Math.min(.6, d * (hold < 0 ? 12 - step : hold + 1) * .8), m = up(+g), late = step % 6 ? 0 : .035; if (late) blow('fife', m - 1, t, .035, .14); blow('fife', m, t + late, len, .26); if (walk.along) blow('fife', up(+g + 1), t + .01, len, .13); if (step % 3 === 0) blow('glock', m, t, .4, .13 * close); }
    if (step % 6 === 0) { const r = base(low); blow('tuba', step ? r + (r > 38 ? -5 : 7) : r, t, d * 2, .3 * (.4 + .6 * close)); tap('kick', .3, .9); } if (step % 6 === 3) for (const m of low) blow('brass', m, t, d * 1.2, .06 * close);
    const s = MARCH.snare[bar === 3 ? 1 : 0][step]; if (s !== '.') tap('snare', s === 'X' ? .2 : .1, 1.25); if (step === 0 && bar % 2 === 0) tap('choke', .16, .9); if (step % 3 === 0) tap('shoe', .16, step % 6 ? .5 : .44); // and all their boots
  }
  const strut = ({ chop, mus, low, step, bar, t, d, hot, v, stage }) => {
    if (hot) { if (step === 0 || step === 5 || bar % 2 && step === 8) low.forEach((m, i) => mus('brass', m, t, d * (step ? 1.3 : 2.4), [0, .08, .1, .105, .11][stage], (i - 1) * .3)); if ((step === 3 || step === 9) && stage > 1) chop(d * 1.6, .13); }
    else { if (step === 3 || step === 9) chop(d * 1.4, .115 * v); if (step === 11 && bar % 2) chop(d * .7, .06 * v); }
    if (crowned) { if (step % 6 === 0) mus('strings', low[2] + 12, t, d * 5.5, .1, .35, { att: .05 }); if (step % 3 === 0) mus('celesta', low[[0, 1, 2, 1][step / 3]] + 24, t, d * 2.6, .12, -.35); } // a stroll with the Crown on
    pos = (pos + 1) % 96; if (pos % 48 !== bar * 12 + step) pos = bar * 12 + step; if (!walk.near || !hit) { ready = false; return; }
    if (!ready) { ready = true; for (const m of INST.fife.at) mus('fife', m, t, .02, .0001); } // too soft to hear: it has the fifes made while the column is still far off
    const pace = (hot ? .5 : 1) * (walk.fast ? 2 : 1), p = pos * pace; for (let q = Math.ceil(p); q < p + pace; q++) tramp(q % 48, t + (q - p) / pace * d, d / pace, low, mus); // in a chase it strolls at half the pace, quite unmoved; lift its carriage and it goes twice as fast
  };
  const guard = ({ drum, step, bar, t, hot, w, level }) => {
    hit = drum; const three = step % 3 === 0, back = step === 3 || step === 9;
    if (hot ? step % 3 === 2 || bar === 3 && step === 7 : [3, 5, 9, 11].includes(step)) drum('snare', t, hot ? .08 : (back ? .1 : .045) * w, .25, 1.15);
    if (hot) { if (three) drum('kick', t, .42); if (back) drum('snare', t, .3, .15); if (step % 3 !== 1) drum('ride', t, three ? .15 : .1, .3); return; }
    if (step === 0 || step === 6) { drum('tom', t, .15 * w, -.2, .7); if (level >= 2) drum('kick', t, .3); } if (three) drum('brush', t, .07 * w, -.2, .8);
  };
  // It leaps, sneers at the note below, and takes the long way home by a chord it has no right to.
  const song = { bpm: 108, hot: 164, key: 51, top: 'TATB', form: 'AABACABA', calm: 1.57, full: 1.8, wet: .18, band: { tune: 'mute', solo: 'oboe', answer: 'clarinet', comp: 'piano', way: strut, bass: 'tuba', drums: guard, lead: 'brass', second: 'glock', section: 'brass', lean: .6, stab: 'brass' },
    A: { ch: [[0, 4, 7, 12], [5, 9, 12, 17], [8, 12, 15, 20], [7, 11, 14, 17]], bass: [[0, 7, 0, 4], [5, 0, 5, 9], [8, 3, 8, 12], [7, 2, 7, 11]], tune: ['h..m.lm..t..', 'r..q.pq..m..', 'u..u.tu..p..', 't.r.o.l..h..'], hot: ['h..mlm..qt..', 'r.qr.pq.mj..', 'u..utu..pt..', 't.rt.or.lh..'] },
    T: { ch: [[0, 4, 7, 12], [3, 7, 10, 15], [8, 12, 15, 20], [7, 11, 14, 17]], bass: [[0, 0, 7, 4], [3, 3, 10, 7], [8, 8, 3, 12], [7, 7, 2, 11]], tune: ['t..t.qt..v..', 'p..p.op..t..', 'u.....t.r.p.', 'o..r..t..r..'], hot: ['t.qt.mt.tv..', 'p.op.mp.pt..', 'u.tu.pu.ru..', 't.rt.or.ol..'] },
    B: { ch: [[9, 12, 16, 19], [4, 8, 11, 14], [10, 14, 17, 20], [7, 11, 14, 17]], bass: [[9, 4, 9, 12], [4, 11, 4, 8], [10, 5, 10, 14], [7, 2, 7, 11]], tune: ['v..v.uv..q..', 'u..u.tq..l..', 'r..r.qr..u..', 't..r.o..l..o'], hot: ['q.qv.tv.tq..', 'u..tqu..ql..', 'r.qr.or.ru..', 't.st.or.tl..'] },
    C: { tune: ['q.......o.m.', 'r.....q.o.m.', 'p..m..k..i..', 'h..l..o..r..'] } };

  /* ---------- small noises ---------- */
  const bark = () => made(.26, .8, x => { for (const t of [0, .12]) say(x, t, .1, [[0, 400 * .8], [.3, 400 * (t ? 1.6 : 1.35)], [1, 400 * .6]], [[0, 'r'], [.3, 'a'], [1, 'o']], 7, { rough: .3, breath: .45, size: 1.02 }); }), woof = (S, at, v, o) => S.buf('bark-palace', bark, at, v, o);
  const noises = {
    'pa-boot': () => made(.82, .7, x => { for (let i = 0, t = 0; i < 15; i++) { const u = i / 14; struck(x, t, 420 + 620 * u, [[1, 1, .04], [2.3, .5, .025], [4.1, .2, .012]], .3 + .7 * u, .3); t += .085 - .05 * u; } tone(x, .02, .78, 230, 560, .3, { shape: 2, att: .5, curve: .3, wob: .03, wr: 21 }); }),
    'pa-heels': () => made(.3, .8, x => { for (const [t, v] of [[0, .7], [.13, 1]]) { struck(x, t, 640, WOOD, v, .9); struck(x, t + .003, 1500, [[1, .4, .02]], v); tone(x, t, .09, 300, 130, .7 * v, { shape: 1, curve: 4 }); } }),
    'pa-inhale': () => made(1.05, .7, x => { for (const [f, v] of [[.7, 1], [1, .7], [1.45, .4]]) air(x, 0, 1.02, 800 * f, 2300 * f, v, { att: .8, q: 1.7, curve: .12, seed: 5 + f * 9 }); tone(x, .1, .9, 310, 760, .16, { shape: 1, att: .7, curve: .1, wob: .02, wr: 23 }); }),
    'pa-stuffed': () => made(.85, .75, x => { tone(x, 0, .13, 430, 350, .6, { shape: 1, curve: 1.2, wob: .04, wr: 40 }); tone(x, .16, .52, 330, 175, .8, { shape: 1, att: .02, curve: .9, wob: .1, wr: 27 }); air(x, .16, .5, 700, 420, .5, { att: .03, q: .9, curve: 1 }); tone(x, .66, .16, 900, 1700, .8, { shape: 1, att: .01, wob: .05, wr: 45, curve: 1.6 }); }),
    'pa-unroll': () => made(1.4, .75, x => { air(x, 0, 1.36, 520, 1700, .9, { att: .08, q: .7, curve: 1.1 }); for (let i = 0, t = .02; t < 1.25; i++) { struck(x, t, 300 + i * 9, [[1, .7, .05], [2.2, .3, .03]], .55, .5); t += .1 - Math.min(.055, i * .004); } }),
    'pa-flop': () => made(.5, .8, x => { air(x, 0, .3, 900, 380, 1, { q: .6, curve: 3 }); tone(x, 0, .2, 260, 95, .8, { shape: 1, curve: 4 }); air(x, .2, .2, 700, 380, .5, { q: .6, curve: 3, seed: 4 }); }),
    'pa-claws': () => made(.62, .7, x => { const r = dice(71); for (let i = 0; i < 17; i++) struck(x, i * .034 + r() * .008, 1500 + (i * 317) % 520, WOOD, .5 + (i % 4 === 0 ? .4 : 0), .4); }),
    'pa-ring': () => made(1, .6, x => { for (let i = 0, t = 0; i < 12; i++) { struck(x, t, i % 2 ? 1180 : 1110, [[1, 1, .22], [2.71, .45, .1], [5.2, .15, .05]], .9 - i * .06, .3); t += .15 * .84 ** i; } }),
    'pa-slide': () => made(.62, .75, x => { air(x, 0, .1, 700, 420, .8, { q: .8, curve: 4 }); air(x, .08, .52, 900, 2100, 1, { att: .1, q: .9, curve: 1.2, seed: 6 }); tone(x, .1, .48, 420, 690, .12, { shape: 1, att: .1, curve: 1, wob: .02, wr: 19 }); }) // the Queen's slippers, once they have started
  };
  const soles = { parquet: i => x => { struck(x, 0, 850 + i * 65, [[1, 1, .05], [2.05, .5, .03], [3.4, .25, .02]], 1, .8); tone(x, 0, .04, 330, 220, .25); air(x, .025, .035, 1500 + i * 200, 2100, .14, { q: 2 }); } };
  const room = loop(4, x => { breeze(x, 620, .8, 9, 4); for (let i = 0; i < 16; i++) struck(x, i * .25 + .02, i % 2 ? 1720 : 1950, WOOD, .06, .1); for (const [t, f] of [[.9, 1290], [1.02, 1220], [1.14, 1290], [3.05, 980], [3.17, 1030]]) struck(x, t, f, [[1, 1, .2], [2.6, .3, .08]], .07); for (const t of [2.1, 2.42, 2.74]) air(x, t, .2, 1300, 2000, .22, { att: .09, q: 1, curve: 2, seed: t * 9 | 0 }); }); // a very small gold clock in a very large hall, a servant's bell on its spring, somebody polishing
  const bugle = (S, notes, up, vol, mute, wet) => notes.forEach(([t, k, l]) => { S.note('brass', S.chord[k] + up, t, l, vol, { wet }); if (mute) S.note('mute', S.chord[k] + 12, t, l, mute, { wet }); });

  /* ---------- effects. The warnings (itch, breath) climb for as long as the picture's; what they warn of lands low ---------- */
  const fx = {
    'pa-itch': (S, o) => { const v = o.near ?? 1; S.duck(.55 * v, .8); buf(S, 'pa-boot', o, .95 * v, { wet: .15 }); [0, 1, 2, 3, 4, 5, 6].forEach(i => S.note('oboe', S.scale(i + 1), i * .19, .1, (.29 + i * .03) * v, { wet: .2 })); },
    'pa-bolt': (S, o) => { S.duck(.4, .5); buf(S, 'pa-heels', o, .85, { rate: .85 }); S.note('timp', S.chord[0] - 12, .1, .6, .42); S.note('brass', S.chord[0] - 12, .1, .32, .4, { slide: -2, wet: .2 }); S.note('mute', S.chord[0], .1, .3, .26, { slide: -2, wet: .2 }); for (let i = 0; i < 4; i++) S.hit('block', .2 + i * .075, .2 - i * .025, { rate: .7 }); },
    'pa-skid': (S, o) => { const v = o.near ?? 1; buf(S, 'skid', o, .34 * v, { rate: .82 }); buf(S, 'pa-heels', o, .2 * v, { at: .3, rate: 1.1 }); S.buf('cloth0', N.cloth(0), .55, .16 * v); S.note('clarinet', S.scale(3), .5, .22, .13 * v, { slide: -4, wet: .2 }); }, // and the hat put straight
    'pa-heel': (S, o) => buf(S, 'pa-heels', o, .64 * (o.near ?? 1), { rate: 1 - turn('pa-heel', 3) * .04 }),
    'pa-salute': (S, o) => { S.buf('cloth1', N.cloth(1), 0, .24, { rate: 1.2 }); buf(S, 'pa-heels', o, .34, { at: .08, rate: 1.15 }); S.note('mute', S.scale(4), .22, .08, .2, { wet: .3 }); S.note('mute', S.scale(7), .32, .3, .2, { wet: .3 }); },
    'pa-collide': (S, o) => { S.duck(.4, .6); buf(S, 'bonk', o, .5, { rate: .85 }); buf(S, 'clank', o, .34, { at: .03, rate: 1.2 }); S.hit('choke', .02, .24); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), .32 + i * .1, .2, .12, { wet: .3 })); buf(S, 'pa-ring', o, .1, { at: .35, rate: 1.3 }); },
    'pa-marched': (S, o) => { hurt(S, o); S.hit('choke', .02, .28); S.note('tuba', S.chord[0] - 12, .05, .4, .3, { slide: -5 }); S.note('fife', S.scale(8), .1, .35, .2, { slide: -9, wet: .2 }); },
    'pa-instep': S => { [0, .16, .32].forEach(t => S.hit('shoe', t, .12, { rate: .6 })); S.chord.forEach((m, i) => S.note('vibes', m + 12, .05 + i * .07, .7, .19, { wet: .4 })); S.note('fife', S.chord[2] + 12, .3, .3, .13, { wet: .3 }); }, // safe among friends
    'pa-outstep': S => { S.note('vibes', S.scale(4), 0, .2, .17, { wet: .3 }); S.note('vibes', S.scale(1), .11, .35, .15, { wet: .3 }); },
    'pa-breath': (S, o) => { const v = .8 * (o.near ?? 1); S.duck(.55 * v, 1.05); buf(S, 'pa-inhale', o, .85 * v, { wet: .15 }); [0, 1, 2, 4].forEach((k, i) => S.note('mute', S.scale(k + 1), .08 + i * .22, .08, (.18 + i * .055) * v, { wet: .2 })); },
    'pa-announce': (S, o) => { S.duck(.6, 1.6); const c = S.chord; [[0, 0, .09], [.12, 0, .09], [.24, 1, .09], [.36, 2, .34]].forEach(([t, k, l]) => { S.note('brass', c[k], t, l, .32, { wet: .3 }); S.note('mute', c[k] + 12, t, l, .22, { wet: .3 }); }); S.note('timp', c[0] - 12, .36, .7, .32); },
    'pa-stuffed': (S, o) => { S.duck(.35, .8); buf(S, 'pa-stuffed', o, .5); buf(S, 'pop', o, .3, { at: .02 }); S.note('clarinet', S.scale(1), .2, .4, .16, { slide: -5, wet: .2 }); },
    'pa-corgis': (S, o) => { S.duck(.45, 1.3); many(S, 'sniff', 3, o, .34); for (let i = 0; i < 3; i++) woof(S, .38 + i * .13 + (i * i % 3) * .015, .2 + i * .03, { wet: .2, rate: .82 + i * .09 }); buf(S, 'pa-claws', o, .3, { at: 1.1 }); [0, 1, 2, 4].forEach((k, i) => S.note('clarinet', S.scale(k + 1), .3 + i * .2, .12, .15, { wet: .2 })); }, // the first of seven; the rest say so one by one
    'pa-yap': (S, o) => { const v = o.near ?? 1, k = turn('pa-yap', 4); woof(S, 0, .44 * v, { wet: .2, rate: [1.12, .96, 1.24, 1.04][k] }); if (k % 2) woof(S, .27, .22 * v, { wet: .3, rate: 1.36 }); },
    'pa-snatch': (S, o) => { if (o.floor) { const v = o.near ?? 1; woof(S, 0, .3 * v, { rate: 1.2 }); buf(S, 'pa-ring', o, .24 * v, { at: .06, rate: 1.2 }); buf(S, 'pa-claws', o, .3 * v, { at: .2 }); return; } S.duck(.5, .8); woof(S, 0, .4, { rate: 1.3 }); buf(S, 'pa-ring', o, .34, { at: .05, rate: 1.2 }); buf(S, 'pa-claws', o, .42, { at: .22 }); buf(S, 'pa-claws', o, .24, { at: .75, rate: 1.15 }); S.note('mute', S.scale(4), .08, .2, .26, { slide: -2, wet: .2 }); S.note('mute', S.scale(1), .34, .55, .26, { slide: -5, wet: .3 }); },
    'pa-crowndrop': (S, o) => { buf(S, 'pa-ring', o, .4, { wet: .3 }); S.note('glock', S.scale(5), 0, .4, .2, { wet: .4 }); },
    'pa-crownup': S => { S.duck(.6, 1.5); const c = S.chord; [[0, .1], [.15, .1], [.3, .85]].forEach(([t, l], i) => c.forEach((m, j) => { if (i > 1 || j < 2) S.note('brass', m + (i > 1 ? 12 : 0), t, l, .2, { wet: .35 }); })); c.forEach((m, j) => S.note('strings', m + 12, .3, 1.1, .07, { wet: .5 })); [0, 1, 2, 3].forEach(i => S.note('celesta', c[i % 3] + 24 + (i > 2 ? 12 : 0), .42 + i * .1, .7, .2, { wet: .5 })); S.hit('tri', .3, .3, { wet: .5 }); S.hit('crash', .3, .2); },
    'pa-crownback': (S, o) => { S.duck(.45, .9); buf(S, 'pa-ring', o, .22, { rate: 1.25 }); const c = S.chord; [c[0], c[1], c[2], c[0] + 12].forEach((m, i) => S.note('brass', m + 12, i * .08, i > 2 ? .45 : .07, .24, { wet: .3 })); S.hit('tri', .24, .24, { wet: .4 }); },
    'pa-crownout': S => { S.duck(.6, 1.6); const c = S.chord; for (let i = 0; i < 8; i++) S.hit('snare', i * .04, .05 + i * .015); [[.32, 0], [.46, 1], [.6, 2]].forEach(([t, k]) => S.note('brass', c[k] + 12, t, .1, .28, { wet: .3 })); c.forEach(m => { S.note('brass', m + 12, .76, .9, .2, { wet: .4 }); S.note('fife', m + 24, .76, .7, .08, { wet: .4 }); }); S.hit('crash', .76, .3); S.note('timp', c[0] - 12, .76, .8, .38); },
    'pa-bowing': (S, o) => { S.buf('cloth2', N.cloth(2), 0, .3, { rate: .7 }); buf(S, 'pa-heels', o, .16, { rate: 1.2 }); S.note('vibes', S.scale(4), .06, .3, .17, { wet: .35 }); S.note('vibes', S.scale(2), .2, .5, .17, { wet: .35 }); },
    'pa-unroll': (S, o) => { S.duck(.35, 1); buf(S, 'pa-unroll', o, .55); S.note('timp', S.chord[0] - 12, 0, .4, .3); [0, 1, 2, 3, 4, 5, 7].forEach((k, i) => S.note('clarinet', S.scale(k), .08 + i * .13, .11, .15, { wet: .2 })); S.note('fife', S.scale(3), .3, .5, .18, { slide: 9, wet: .25 }); }, // and somebody on it
    'pa-flipped': (S, o) => { const k = Math.min(6, o.k || 0); buf(S, 'whoosh', o, .34, { rate: 1.2 + k * .06 }); S.note('xylo', S.scale(k + 3), .02, .3, .26, { slide: 7, wet: .2 }); buf(S, 'thump', o, .4, { at: .46, rate: 1 + k * .04 }); }, // each one a step higher
    'pa-carpetend': (S, o) => { buf(S, 'pa-flop', o, .5); S.note('tuba', S.chord[0] - 12, .02, .35, .26); S.note('mute', S.scale(7), .2, .3, .2, { wet: .3 }); },
    'pa-trod': S => { S.note('clarinet', S.scale(2), 0, .07, .1, { wet: .2 }); S.note('clarinet', S.scale(4), .13, .12, .1, { wet: .2 }); }, // got away with it
    'pa-double': S => { S.duck(.4, .7); for (let i = 0; i < 9; i++) S.hit('snare', i * .05, .08 + i * .02, { rate: 1.25 }); [0, 1, 2, 3, 4, 5].forEach((k, i) => S.note('fife', S.scale(k + 3), .05 + i * .075, .06, .16, { wet: .25 })); bugle(S, [[.5, 0, .06], [.6, 0, .06], [.7, 2, .3]], 12, .24, .14, .3); }, // the band has noticed
    'pa-cuffed': (S, o) => { hurt(S, o); buf(S, 'splat', o, .3, { rate: 1.3 }); S.note('mute', S.scale(3), .06, .35, .22, { slide: -4, wet: .2 }); },
    'pa-phew': (S, o) => { const v = o.near ?? 1; S.buf('cloth0', N.cloth(0), 0, .2 * v, { rate: .6 }); S.note('mute', S.scale(2), 0, .5, .14 * v, { slide: -5, wet: .2 }); }, // all that breath, and nobody to spend it on
    'pa-slippers': (S, o) => buf(S, 'pa-slide', o, .42 * (o.near ?? 1), { rate: 1 + turn('pa-slide', 3) * .07 }),
    'pa-protocol': (S, o) => { S.buf('cloth1', N.cloth(1), 0, .3, { rate: .65 }); buf(S, 'pa-heels', o, .22, { rate: .95 }); S.chord.forEach((m, i) => { S.note('oboe', m, .08 + i * .01, .28, .08, { wet: .3 }); S.note('oboe', m + (i ? 0 : 12), .42 + i * .01, .5, .08, { wet: .3 }); }); }, // a very low bow
    'pa-taste': (S, o) => { buf(S, 'munch', o, .34 * (o.near ?? 1)); S.note('oboe', S.scale(1), .62, .14, .13, { slide: 2, wet: .2 }); S.note('oboe', S.scale(3), .84, .35, .14, { wet: .3 }); }, // not poisoned
    'pa-chew': (S, o) => { const v = o.near ?? 1; for (const t of [0, .62]) buf(S, 'munch', o, .3 * v, { at: t, rate: .72 }); buf(S, 'pa-ring', o, .1 * v, { at: .1, rate: 1.5 }); S.note('clarinet', S.scale(1), .1, .5, .12 * v, { slide: -2, wet: .2 }); }, // it lies down, and it has the Crown
    'pa-fetch': (S, o) => { woof(S, 0, .32, { rate: 1.3 }); woof(S, .16, .24, { rate: 1.12 }); buf(S, 'pa-claws', o, .4, { at: .1, rate: 1.1 }); S.note('clarinet', S.scale(2), .08, .4, .17, { slide: 12, wet: .2 }); }
  };

  /* ---------- what the game says, and what is heard by watching. If both tell of one thing, whichever comes first is played and the other keeps quiet ---------- */
  let clock = 0, ids = 0, yap = 0, owed = false, tipped = 0; const told = {}, badge = new WeakMap(), was = new WeakMap(), name = g => badge.get(g) || (badge.set(g, ++ids), ids), past = (o, now) => { const p = was.get(o); was.set(o, now); return p || now; }, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), nearly = d => +(.45 + .55 * clamp(1.25 - d / 260, 0, 1)).toFixed(2), there = o => !!o && num(o.x) && num(o.y), worn = run => (run.load || []).some(l => l && l.worn);
  function fresh(what, g, gap = .3) { const one = g ? what + name(g) : what + '*', t = Math.max(told[one] ?? -99, told[what + (g ? '*' : '')] ?? -99); if (clock - t < gap) return false; told[one] = told[what] = clock; return true; }
  const tell = (what, gap, more) => (e, run, o) => { if (!fresh(what, e.g || e.o || e.c, gap)) return null; if (e.lost ?? /^(trodden|cuffed)$/.test(e.type)) owed = true; const x = [e, e.g, e.o, e.c].find(there); return [what, { ...o, near: x && there(run) ? nearly(far(x, run)) : 1, ...(more ? more(e, run) : {}) }]; };
  const events = {
    itch: tell('pa-itch'), bolt: tell('pa-bolt'), attention: tell('pa-heel'), trod: tell('pa-trod'), salute: tell('pa-salute', 1), skid: (e, ...a) => e.g && e.g.post ? tell('pa-skid')(e, ...a) : undefined,
    bonk: (e, ...a) => e.honour ? tell('pa-collide', .3, () => ({ k: e.g && e.g.post ? 1 : 0 }))(e, ...a) : e.stunt === 'carpet' ? tell('pa-flipped', .05, () => ({ k: tipped++ }))(e, ...a) : undefined,
    ranks: tell('pa-instep', 6), double: tell('pa-double'), trodden: tell('pa-marched'), cuffed: tell('pa-cuffed'), breath: tell('pa-breath'), announce: tell('pa-announce'), phew: tell('pa-phew'), stuffed: tell('pa-stuffed'), unroll: tell('pa-unroll'), ta: tell('pa-carpetend'), slippers: tell('pa-slippers'), protocol: tell('pa-protocol'), taste: tell('pa-taste'),
    boss: (e, ...a) => e.o && e.o.id === 'crown' ? tell('pa-crownup', 1)(e, ...a) : undefined, yap: (e, run, o) => { yap = 5; if (fresh('pa-corgis', null, 30)) return ['pa-corgis', o]; return ['pa-yap', { ...o, near: there(e.c) && there(run) ? nearly(far(e.c, run)) : 1 }]; }, fetch: tell('pa-fetch'), snatch: tell('pa-snatch', .3, e => ({ floor: !!e.floor })), chew: tell('pa-chew', 1), recrown: tell('pa-crownback'), bow: (e, run, o) => fresh('pa-bowing', null, 5) ? ['pa-bowing', o] : null,
    stairs: (e, run) => worn(run) ? ['pa-crownout', {}] : undefined };
  function follow(Music, run, mode, thief, dt) {
    if (dt > 0 && dt < 1) clock += dt; const F = run.floor || {}, guards = (F.guards || []).filter(there); let most = 0;
    const court = (what, o, g, gap) => { if (!fresh(what, g, gap)) return; Music.play(what, o); const v = Voices.cue(what, o, g ? { g } : {}, run, thief); if (v) Music.play('voice', v); }, x = o => Math.round(o.x);
    if (owed) { owed = false; Music.play('lost', { at: .28 }); }
    crowned = !!run.crown;
    // the column: the nearer the louder, and heard where it is
    const P = F.parade, men = P ? (P.men || []).filter(there) : []; if (!men.length) walk = NONE; else {
      const p = was.get(P) || { along: false, t: 0 }; was.set(P, p); let best = 1e9, sx = 0, sw = 0; for (const m of men) { const d = far(m, run), w = 1 / (900 + d * d); best = Math.min(best, d); sx += m.x * w; sw += w; }
      walk = { near: clamp(1.05 - best / 400, .12, 1), pan: clamp((sx / sw - 180) / 190, -1, 1), fast: !!P.quick, along: !!run.ranks }; p.t += dt || 0; // the spaces go by all the time: only staying in one, or leaving it after a while, says anything
      if (walk.along !== p.along) { if (p.along && p.t > 1 && p.said) court('pa-outstep', {}, null, 6); p.along = walk.along; p.t = 0; p.said = false; } if (p.along && !p.said && p.t > .25) { p.said = true; court('pa-instep', {}, null, 6); }
    }
    if (mode !== 'play') return 0;
    for (const g of guards) {
      const d = far(g, run), close = clamp((190 - d) / 165, 0, 1), hi = g.salute > 0, now = { mode: g.post && g.mode === 'chase' ? 'bolt' : g.mode, dizzy: g.dizzy > 0, hi, bow: !!g.bow }, p = past(g, now), o = { x: x(g), near: nearly(d) };
      if (now.bow && !p.bow) court('pa-bowing', { x: o.x }, null, 5); if (!g.post) continue;
      if (now.mode === 'itch') most = Math.max(most, .5, close); if (hi && !p.hi) court('pa-salute', o, g, 1); if (now.dizzy && !p.dizzy && p.mode === 'bolt' && guards.some(q => q !== g && q.post && q.dizzy > 0 && far(q, g) < 60)) court('pa-collide', { ...o, k: 1 }, null, 1);
      if (now.mode === p.mode) continue;
      if (now.mode === 'itch') court('pa-itch', o, g); else if (now.mode === 'bolt') court('pa-bolt', o, g);
      else if (p.mode === 'bolt' && !now.dizzy && !p.dizzy) court('pa-skid', o, g); else if (p.mode === 'march' && now.mode === 'post') court('pa-heel', o, g);
    }
    const h = F.folk; if (h && h.id === 'herald' && there(h)) { const p = past(h, { m: h.mode }).m, what = { breath: 'pa-breath', blow: 'pa-announce', stuffed: 'pa-stuffed' }[h.mode]; if (h.mode !== p && what) court(what, { x: x(h), near: nearly(far(h, run)) }, h); }
    const C = F.stunt; if (C && C.id === 'carpet' && num(C.x)) { const p = past(C, C.mode); if (p !== C.mode && C.mode === 'go') { tipped = 0; court('pa-unroll', { x: x(C) }); } if (p !== C.mode && C.mode === 'done') court('pa-carpetend', { x: x(C) }); }
    const pack = (F.corgis || []).filter(there); if (!pack.length) return most;
    const up = pack.filter(c => c.mode && c.mode !== 'sleep'), who = pack.find(c => c.has), now = { up: up.length > 0, who }, p = past(F.corgis, now);
    if (now.up && !p.up) { court('pa-corgis', { x: x(up[0]) }, null, 30); yap = 5; } if (who && who !== p.who) court('pa-snatch', { x: x(who), near: nearly(far(who, run)), floor: !!p.who }, who); if (!who && p.who) { if (worn(run)) court('pa-crownback', { x: x(p.who) }); else if (p.who.mode === 'sit') court('pa-chew', { x: x(p.who), near: nearly(far(p.who, run)) }, p.who, 1); else court('pa-crowndrop', { x: x(p.who), near: nearly(far(p.who, run)) }); }
    if (now.up && (yap -= dt) <= 0) { const c = up.filter(c => c !== who || up.length < 2).reduce((a, b) => far(b, run) < far(a, run) ? b : a), d = far(c, run); yap = 3.4 + Math.round(c.x) % 7 * .4 + (d > 160 ? 1.5 : 0); court('pa-yap', { x: x(c), near: nearly(d) }); }
    return most;
  }

  return { id: 'palace', song, hall: [1.35, .55], tune: run => { if (!run.floor || !run.floor.parade) walk = NONE; if (!run.crown) crowned = false; return ''; }, floor: ['parquet', 'marble'], soles, bark, growl: 1.4, noises, room, fx, events, follow, snore: { queen: 1.6, ambassador: .85, taster: .72 },
    alarm: S => bugle(S, [[0, 0, .07], [.1, 0, .07], [.2, 2, .26]], 12, .24, .12, .3), away: S => bugle(S, [[1.8, 0, .1], [1.94, 0, .1], [2.08, 2, .5]], 12, .13, 0, .7),
    early: ['pa-boot', 'pa-heels', 'skid', 'pa-inhale', 'pa-stuffed', 'pop', 'pa-unroll', 'pa-flop', 'pa-claws', 'pa-ring', 'pa-slide', 'munch', 'splat'],
    voices: { owners: ['queen', 'ambassador', 'taster'], folk: 'herald', rules: { cry: [4, 1, 1, .6], gag: [3, 1, .86, .4] }, lines: [['herald', 'cry', 'gag']],
      cast: {
        palace: { f: 142, z: 1.16, q: .19, v: 'aU', c: 'h', stub: true, span: .7, breath: .05 }, // jaw clenched, chin up
        queen: { f: 452, z: 1.18, q: .15, v: 'ie', c: 'hw', wob: .03, wr: 7.5, stub: true, wake: ['u9>6*1.2 hi4*.7 we12>2*2.6!', 'we7*.7! we7*.7! wi11>3*2.4', 'i2>9*1.2 hu9*.7 e14>3*2.4!'] }, // tiny, and used to being obeyed
        ambassador: { f: 104, z: .92, q: .2, v: 'oa', c: 'mr', breath: .08, roll: .5, wake: ['mr0>5*1.4 o7>0*2.4', 'ao6>9*1.2 rU2*.8 o0>-5*2.2', 'mo0*.9 ra4*.9 ao9>1*2.4!'] },
        taster: { f: 206, z: .8, q: .105, v: 'mUo', c: 'bm', breath: .07, wake: ['m0>4*1.6 bo7>2*1.4! mU0*.9 m-2*1.4', 'bU4*.8 bU4*.8 mo9>0*2.4! m0', 'mo2*.8 m5*.8 mo2*.8 bo10>1*2.2!'] }, // all with his mouth full
        herald: { f: 272, z: .88, q: .13, v: 'oea', c: 'r', wob: .02, wr: 6.4, roll: .6, span: 1.25, cry: ['ho0*.9 ho0*.9 ra9*.8! e7>12*2.8!', 'o5>7*1.6 rie7*.8 ra12*.9! a9>3*2.6!', 'ro0>4*1.2 _*.3 ho7*.8 rea12>7*3!'], gag: ['m4>9*1.4! mU2*.8 m0>-4*1.6', 'mU7*.7 mU7*.7 m10>2*2.2!'] }, // every syllable has its own carpet
      },
      cue: (what, { ask, me, x, who, o }) => { switch (what) { case 'pa-bolt': return ask(who || 'palace', 'spot', { x, after: .25 }); case 'pa-announce': return ask('herald', 'cry', { x, after: .62 }); case 'pa-stuffed': return ask('herald', 'gag', { x, after: .45 }); case 'pa-crownback': return ask(me, 'prize', { x, after: .3 }); case 'pa-crownout': return ask(me, 'away', { after: 1 }); case 'pa-snatch': return o && o.floor ? null : ask(me, 'hurt', { x, after: .04 }); case 'pa-marched': case 'pa-cuffed': return ask(me, 'hurt', { x, after: .04 }); case 'pa-collide': case 'pa-flipped': return ask(who || 'palace', 'hit', { x, after: .06 }); } if (what.startsWith('pa-')) return null; } } };
});
