// The Grand Library's sounds: its tune, two instruments, footsteps, clock, dog, voices, and a noise for everything that happens there.
// Loaded straight after music.js. Effects.join in effects.js says what each part is for. The function is also sent to the helper thread as text, so it uses nothing from outside but K.
// Everything it adds to the shared lists starts with lib-, so no other building can trip over it. Nothing here is needed to play.
Effects.join(function (K) {
'use strict';
const id = 'library', { SR, TAU, dice, tone, air, struck, bubble, string, blown, level, ends, pad, made, say, loop, breeze, WOOD, TIN, line, INST, FX } = K;

// ---- the tune: somebody creeping up a bookcase and tumbling off it, twice, then a music box. Every fourth bar stops to listen, and only the finger clicks go on.
const song = { bpm: 116, hot: 172, key: 50, minor: true, top: 'TATB', form: 'AABACCBA', calm: 2, low: 2.5, full: 1.15, wet: .15,
  band: { tune: 'lib-pizz', solo: 'celesta', answer: 'clarinet', comp: 'lib-pizz', way: 'stride', bass: 'lib-reed', lead: 'clarinet', second: 'lib-pizz', section: 'strings', lean: .8, stab: 'brass',
    // Clicks on two and four, brushes round them. More of both as you climb.
    drums: ({ drum, step, bar, t, w, hot, level, stage }) => {
      if (hot) { if (step % 3 === 0) drum('kick', t, .42); if (step === 3 || step === 9) drum('snare', t, .3, .15); if (step % 3 !== 1) drum('ride', t, step % 3 ? .1 : .15, .3);
        if (step === 3 || step === 9) drum('snap', t, .3, -.3); if (step % 3 !== 1) drum('brush', t, step % 3 ? .1 : .07, .3, 1.2); return; }
      const soft = stage < 2 && level < 2; // so few are playing down here that the clicks and brushes come forward
      if (step === 3 || step === 9 || bar === 3 && step === 11) drum('snap', t, soft ? .55 : stage > 3 ? .34 : .25, -.25);
      if (level >= 2 && (step === 0 || step === 6)) drum('kick', t, .3);
      if (step === 0 || step === 6) drum('sweep', t, soft ? .17 : .08 * w, .2); if (step === 5 || step === 11) drum('brush', t, soft ? .2 : .09 * w, .25, 1.15);
      if (stage > 1 && step % 3 === 2 && bar % 2) drum('block2', t, .05 * w, .4, 1.3); if (level >= 2 && step % 3 === 2) drum('ride', t, .05, .3);
    } },
  A: { ch: [[0, 3, 7, 9], [5, 9, 12, 15], [8, 12, 15, 18], [7, 11, 14, 17]], bass: [[12, 7, 9, 7], [5, 9, 12, 9], [8, 15, 12, 10], [7, 14, 11, 7]], tune: ['d.fg.h..j...', 'm..j.h..f...', 'i.km.o..p...', 'o..l..h.....'], hot: ['d.fg.hj.hm..', 'p.mj.hf.hj..', 'i.km.op.os..', 'r.ol.or.tl..'] },
  B: { ch: [[5, 8, 12, 15], [10, 14, 17, 20], [3, 7, 10, 14], [7, 11, 14, 17]], bass: [[5, 12, 8, 5], [10, 17, 14, 10], [3, 10, 7, 5], [7, 14, 11, 7]], tune: ['r..r.pm..p..', 'r..r.ok..o..', 'o..o.mk..h..', 'l.no..l.....'], hot: ['r.pm.pr.up..', 'r.ok.or.wr..', 'o.mk.mo.to..', 'l.no.rt.rl..'] },
  C: { tune: ['p.mp..j..m..', 'p.mp..r..p..', 's.ps..m..p..', 'r.or..l.....'] },
  T: { ch: [[0, 3, 7, 12], [8, 12, 15, 18], [1, 5, 8, 13], [7, 11, 14, 17]], bass: [[12, 12, 7, 12], [8, 8, 15, 8], [13, 13, 8, 13], [7, 7, 14, 11]], tune: ['h..m..p..m..', 'p..s..u..p..', 'n..r..u..r..', 't..r..o.....'], hot: ['m.pt.pm.hd..', 'p.su.sp.mi..', 'n.ru.rn.im..', 'l.or.tr.ol..'] } };

// ---- voices. The guards whisper, crossly: nearly all breath. The cat is a cat. The professor is tiny and speaks to the back of the hall.
const guard = { f: 192, z: 1.12, q: .1, v: 'ei', c: 'h', breath: 1.5, rough: .2, spot: ['hi2*.6 hi5*.6 he9>13*1.7!', 'he8>11*1.1! hU4*.6 hi11>6*1.3', 'hi0*.5 hi0*.5 he5*.6 hi12>8*1.9!'], hear: ['hi0>6*1.4', 'he-1*.7 hi1>8*1.5', 'hm0>7*1.8'] };
const voices = {
  owners: ['novelist', 'cat', 'professor'], folk: 'librarian', lines: [['novelist', 'idea'], ['cat', 'play']], rules: { idea: [2, 1, .42, .3], play: [2, 1, .7, .2], hmph: [2, 2, .5, 1] },
  cast: {
    [id]: guard, [id + '-chief']: { f: 128, z: .9, q: .115, breath: .9, rough: .28, roll: .5 }, [id + '-dozy']: { f: 236, z: 1.3, breath: 1.1 },
    novelist: { f: 212, z: .92, q: .2, v: 'aoU', c: 'w', breath: .16, wob: .012, wake: ['ao2>11*2! wU5*.7 wo4>-3*2', 'wa7>12*1.6! mU3*.7 ao9>1*2.4!', 'uo0>9*1.6 _*.3 ao12>4*2.6!'], idea: ['o2>9*1.8', 'a0*.6 ao5>11*1.7'] },
    cat: { f: 300, z: 1.06, q: .25, v: 'ia', c: 'm', wake: ['mi1>8*.8 ao8>-4*2.6!', 'r-6>-1*1 mia5>9*1 ao9>-2*2.2!', 'mie3>10*1.1! mao7>-6*2.4!'], play: ['mr-3>8*1.4', 'r-5>2*.8 i6>11*.7'] },
    professor: { f: 122, z: .84, q: .12, v: 'oa', c: 'bd', wob: .018, wr: 5.4, roll: .4, wake: ['ho0*.8 ha4*.8 da7*.7 bo2>5*1 a9>2*2.6!', 'bo5>2*1.5! da0*.7 do4*.7 ra7>10*2.4!', 'hr-3>1*1 a7*.9! do3*.7 da7*.7 oa10>0*2.4!'] },
    librarian: { f: 372, z: 1.25, q: .14, v: 'iu', c: 'dh', breath: .22, stub: true, hello: ['hm4>-2*2', 'di5*.5 _*.4 di5*.5 _*.4 hu3>-2*1.6'] }
  },
  cue: (name, { ask, me, x, by, who }) => {
    if (name === 'lib-squeezed' || name === 'lib-bitten' || name === 'lib-pressed') return ask(me, 'hurt', { x, after: .04 });
    if (name === 'lib-filed' || name === 'lib-wormed') return by && !by.dog ? ask(who, 'hit', { x, after: .06 }) : null;
    if (name === 'lib-idea') return ask('novelist', 'idea', { x, after: .06 }); if (name === 'lib-pounce') return ask('cat', 'play', { x }); if (name === 'lib-shh') return ask('librarian', 'hello', { x, after: 1.15 }, 'hmph'); // and that's that
  }
};

// A book landing: a flat thud and its pages.
const book = (x, t, v, i = 0) => { tone(x, t, .11, 300 + i * 23 % 90, 120, v * .7, { shape: 1, curve: 4 }); struck(x, t, 330 + i * 67 % 170, WOOD, v * .6, .6); air(x, t, .08, 1000 + i * 131 % 500, 600, v * .7, { q: .8, curve: 4, seed: i + 5 }); air(x, t + .03, .07, 2300, 1500, v * .2, { q: .8, seed: i + 9 }); };
const rustle = (x, t, len, n, v, seed) => { const r = dice(seed); for (let i = 0; i < n; i++) air(x, t + i * len / n + r() * .02, .05, 1700 + r() * 1300, 2500, v * (.4 + r() * .6), { q: .8, att: .008, seed: i + seed }); };
const swell = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / x.length, i / SR); };
const soften = (x, k) => { let y = 0; for (let i = 0; i < x.length; i++) x[i] = y += k * (x[i] - y); }; // takes the hiss off the top
Object.assign(INST, {
  'lib-pizz': { at: [52, 59, 66, 73, 80, 87], make: f => { const x = string(pad(.7), 0, f, 1, { len: .7, ring: .6, soft: .34, pick: .24 }); tone(x, 0, .2, f, f, .35, { curve: 4 }); struck(x, 0, 380, [[1, .12, .04], [2.1, .08, .03]], 1); return { x: level(ends(x, .001, .1), 1.7) }; } }, // violins plucked, not bowed
  'lib-reed': { at: [29, 36, 43, 50], make: f => { const n = blown(f, .75, { colour: (k, h, u) => (k % 2 ? 1 : .16) / k ** (.7 - u * .2) / (1 + (h / 2100) ** 2), open: .05, att: .016, breath: .02, fade: 2 }); level(n.x, .4); return n; } } // a bass clarinet on tiptoe
});

const noises = {
  stamp: () => made(.8, .75, x => { for (const [t, v] of [[0, .7], [.13, 1]]) { struck(x, t, 410, WOOD, v, .9); tone(x, t, .08, 300, 140, v * .7, { shape: 1 }); struck(x, t + .035, 1150, TIN, v * .2, .3); } for (const t of [.26, .4]) struck(x, t, 1568, [[1, 1, .3], [2.7, .3, .12]], .95, .3); }), // the date stamp, twice, and two taps of its bell
  glide: () => made(.42, .7, x => { air(x, 0, .4, 520, 820, 1, { att: .1, q: 1, curve: 1.6 }); for (let i = 0; i < 6; i++) struck(x, .03 + i * .055, 430 + i * 22, WOOD, .16, .1); }),
  thunk: () => made(.2, .75, x => { struck(x, 0, 290, WOOD, 1, .4); tone(x, 0, .14, 230, 115, .9, { shape: 1, curve: 4 }); }),
  books: () => made(.85, .75, x => { [0, .07, .13, .22, .29, .4, .56].forEach((t, i) => book(x, t, 1 - i * .09, i)); rustle(x, .3, .45, 9, .3, 12); }),
  rails: () => made(.9, .6, x => { air(x, 0, .88, 430, 620, 1, { att: .12, q: .7, curve: 1 }); for (let i = 0; i < 9; i++) struck(x, .04 + i * .085, i % 2 ? 380 : 450, WOOD, .35, .3); struck(x, .82, 300, WOOD, .8, .4); }),
  squash: () => made(.5, .7, x => { tone(x, .02, .4, 640, 300, .6, { shape: 1, att: .02, wob: .06, wr: 27, curve: 1.6 }); struck(x, 0, 360, WOOD, 1, .5); struck(x, .06, 300, WOOD, .7, .4); air(x, .03, .3, 1500, 700, .3, { att: .04, curve: 2 }); }),
  yawn: () => made(1.15, .75, x => { say(x, 0, 1.12, [[0, 82], [.35, 138], [.6, 128], [1, 74]], [[0, 'm'], [.2, 'o'], [.5, 'a'], [.85, 'u'], [1, 'm']], 6, { rough: .12, breath: .35, size: .72, att: .12 }); air(x, .1, .9, 420, 300, .5, { att: .2, q: .7, curve: 1.6 }); }),
  dig: () => made(.75, .7, x => { air(x, 0, .72, 620, 300, 1, { att: .03, q: .6, curve: 2 }); const r = dice(24); for (let i = 0; i < 14; i++) struck(x, r() * .55, 340 + r() * 420, WOOD, .5 - i * .025, .5); }),
  mm: () => made(.36, .7, x => { say(x, 0, .35, [[0, 104], [.4, 112], [1, 182]], [[0, 'm'], [.6, 'U'], [1, 'm']], 6, { breath: .15, size: .78, att: .03 }); }),
  heave: () => made(.78, .7, x => { air(x, 0, .76, 300, 760, 1, { att: .55, q: .7, curve: .4 }); for (let i = 0; i < 15; i++) { const u = i / 15; struck(x, .7 * u ** .75, 360 + u * 420, WOOD, .15 + u * .6, .6); } }), // the floor cracking, faster and faster
  prise: () => made(.76, .8, x => { // boards prised up: a creak that climbs and quickens, tears, and gives way as the teeth arrive
    for (let t = 0, i = 0; t < .7; i++) { const u = t / .7; struck(x, t, 760 * 2.9 ** u * (i % 2 ? 1 : 1.06), [[1, 1, .04], [1.52, .6, .028], [2.3, .25, .015]], .55 + .45 * u, .25); t += .03 - .017 * u; }
    for (let i = 0; i < 9; i++) air(x, .34 + i * .04, .038, 1300 + i * 130, 1700 + i * 130, .4 + i * .06, { q: 1.1, curve: 2, seed: i + 3 }); struck(x, .7, 820, WOOD, 1.2, 1); }),
  heel: () => made(.1, .7, x => { tone(x, 0, .09, 330, 180, 1, { shape: 1, curve: 4 }); air(x, 0, .06, 620, 420, .6, { q: .8, curve: 4 }); }),
  crunch: () => made(.13, .7, x => { const d = dice(15); for (let i = 0; i < 9; i++) air(x, i * .011 + d() * .006, .012, 1500 + d() * 1900, 1400, .5 + d() * .5, { q: 1.1, seed: i + 4 }); }),
  chomp: () => made(.42, .8, x => { for (const [t, f] of [[0, 640], [.11, 500]]) { struck(x, t, f, WOOD, 1, .9); tone(x, t, .1, 360, 130, .7, { shape: 1, curve: 4 }); } air(x, .12, .22, 1500, 700, .7, { q: .8, curve: 3 }); }),
  gulp: () => made(.46, .75, x => { tone(x, 0, .2, 560, 170, .9, { shape: 1, att: .02, curve: 1.6 }); bubble(x, .21, 230, 1, .13); bubble(x, .33, 330, .4, .07); }),
  burp: () => made(1.05, .8, x => { bubble(x, 0, 210, .5, .09); say(x, .09, .84, [[0, 88], [.25, 122], [.7, 96], [1, 142]], [[0, 'u'], [.2, 'o'], [.6, 'a'], [1, 'e']], 7, { rough: .75, breath: .5, trem: 31, att: .03, size: .8 }); bubble(x, .95, 420, .3, .06); }),
  inhale: () => made(.8, .65, x => { air(x, 0, .79, 620, 2100, 1, { att: .6, q: .9, curve: .3 }); air(x, .05, .7, 1500, 3000, .35, { att: .5, q: 1, curve: .3 }); soften(x, .55); }),
  hush: () => made(1, .75, x => { air(x, 0, .98, 1700, 2200, 1, { q: 1.6, att: .05, curve: 1.8 }); air(x, 0, .9, 2900, 2600, .3, { q: 1.5, att: .05, curve: 2.4, seed: 4 }); air(x, 0, .6, 950, 1250, .5, { q: .8, att: .06, curve: 2, seed: 9 }); soften(x, .5); }),
  curling: () => made(.46, .6, x => { for (let i = 0; i < 13; i++) { const u = i / 12; air(x, .4 * u ** .8, .04, 1100 + u * 1200, 1900, .3 + u * .6, { q: 1, seed: i + 3 }); } tone(x, .04, .38, 260, 470, .25, { shape: 1, att: .08, wob: .04, wr: 33, curve: .8 }); }),
  page: () => made(.52, .7, x => { air(x, 0, .5, 480, 1700, 1, { att: .16, q: .7, curve: 1.8 }); rustle(x, .02, .4, 9, .35, 71); swell(x, (u, t) => .75 + .25 * Math.sin(TAU * 17 * t)); }), // a sheet the size of a carpet
  flop: () => made(.36, .8, x => { air(x, 0, .16, 1100, 480, 1.2, { q: .7, curve: 4 }); tone(x, 0, .16, 280, 110, .9, { shape: 1, curve: 4 }); air(x, .05, .26, 1800, 900, .3, { att: .03, curve: 3 }); }),
  scribble: () => made(.5, .55, x => { for (let i = 0; i < 9; i++) air(x, i * .05, .042, i % 2 ? 2500 : 1800, i % 2 ? 1900 : 2600, .6 + (i % 3) * .15, { att: .01, q: 1.3, curve: 1.6, seed: i + 2 }); }),
  purr: () => made(1.5, .6, x => { for (const [t, l, f] of [[0, .72, 820], [.78, .7, 640]]) { air(x, t, l, f, f * 1.15, 1, { att: .12, q: .6, curve: .6 }); tone(x, t, l, f / 5, f / 5.3, .5, { shape: 2, att: .12, curve: .6 }); } swell(x, (u, t) => Math.max(0, Math.sin(TAU * 25 * t)) ** 1.5); }),
  typing: () => made(.5, .6, x => { [0, .09, .16, .3].forEach((t, i) => struck(x, t, 900 + i * 170 % 400, TIN, .7, .6)); })
};
// This building's own noises go by lib- names in the shared list; anything else is the noise all buildings have.
const mine = k => 'lib-' + k, buf = (S, k, o, vol, more) => K.buf(S, noises[k] ? mine(k) : k, o, vol, more), named = list => Object.fromEntries(Object.entries(list).map(([k, f]) => [mine(k), f]));
// Something of yours goes: the thump, then three sad notes as it leaves the bag.
const hurt = (S, o) => { K.hurt(S, o); line(S, 'mute', [S.scale(2), S.scale(1), S.scale(0)], .14, .16, .18, {}, { at: .42 }); };

const fx = {
  slide: (S, o) => { buf(S, 'glide', o, .3, { wet: .15 }); S.note('lib-pizz', S.scale(3), 0, .2, .085, { wet: .2 }); S.note('lib-pizz', S.scale(5), .1, .3, .085, { wet: .2 }); },
  shelfshut: (S, o) => { buf(S, 'thunk', o, o.me ? .42 : .24, { wet: .2 }); if (o.me) S.note('lib-pizz', S.scale(0), .06, .3, .18, { wet: .2 }); },
  filed: (S, o) => { S.duck(.35, .6); buf(S, 'books', o, .66, { wet: .15 }); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), .62 + i * .11, .2, .11, { wet: .3 })); },
  bookcase: (S, o) => { S.duck(.45, .8); buf(S, 'crash', o, .38, { wet: .2 }); buf(S, 'books', o, .5, { at: .1, wet: .2 }); },
  stackwarn: (S, o) => { S.duck(.35, .6); for (let i = 0; i < 3; i++) { S.note('celesta', S.scale(i % 2 ? 6 : 7), i * .16, .14, .27, { wet: .2 }); S.hit('block2', i * .16, .18 + i * .04, { rate: 1.1 }); } },
  stackmove: (S, o) => buf(S, 'rails', o, .47, { wet: .2 }),
  stacks: (S, o) => { S.duck(.65, 1.5); buf(S, 'stamp', o, .4); buf(S, 'rails', o, .4, { at: .2, rate: 1.2, wet: .3 }); const c = S.chord; [0, .13, .26].forEach((t, i) => S.note('brass', c[i % c.length] + 12, t, .1, .24, { wet: .3 })); c.forEach(m => S.note('brass', m + 12, .4, .7, .16, { wet: .35 })); S.hit('crash', .4, .22); for (let i = 0; i < 8; i++) S.note('celesta', S.scale(i % 2 ? 9 : 7), .45 + i * .08, .12, .16, { wet: .3 }); S.note('timp', c[0] - 12, .4, .8, .35); },
  squeezed: (S, o) => { hurt(S, o); buf(S, 'squash', o, .45); S.note('clarinet', S.scale(6), .1, .3, .16, { slide: 5 }); },
  // the Bookworm: very large, very polite
  worm: (S, o) => { S.duck(.6, 1.4); buf(S, 'yawn', o, .6, { wet: .35 }); S.note('timp', S.chord[0] - 12, 0, 1, .45); [0, 1, 2].forEach(i => S.note('lib-reed', S.chord[0] - 12 + i, .3 + i * .22, .2, .5, { wet: .3 })); S.note('oboe', S.scale(2), .95, .3, .16, { slide: 1, wet: .3 }); },
  dive: (S, o) => { S.duck(.3, .6); buf(S, 'dig', o, .48, { wet: .15 }); S.note('lib-reed', S.scale(0) - 12, 0, .4, .45, { slide: -7 }); },
  wormhear: (S, o) => { buf(S, 'mm', o, .5, { wet: .25 }); S.note('lib-pizz', S.scale(4), .3, .2, .16, { wet: .2 }); },
  chomp: (S, o) => { S.duck(.45, .5); buf(S, 'chomp', o, .8, { wet: .2 }); S.note('timp', S.chord[0] - 12, 0, .4, .3); },
  bitten: (S, o) => { hurt(S, o); S.note('clarinet', S.scale(4), .06, .28, .22, { slide: 9 }); },
  wormed: (S, o) => { buf(S, 'bonk', o, .35, { wet: .15 }); buf(S, 'rip', o, .42, { at: .12 }); S.note('clarinet', S.scale(7), .2, .3, .18, { slide: -9 }); }, // there go the trousers
  gulp: (S, o) => { S.duck(.25, .4); buf(S, 'gulp', o, .5, { wet: .15 }); },
  burp: (S, o) => { S.duck(.5, 1.1); buf(S, 'burp', o, .6, { wet: .3 }); S.note('celesta', S.scale(7), 1.08, .16, .18, { wet: .3 }); S.note('celesta', S.scale(5), 1.24, .4, .18, { wet: .3 }); }, // and begs your pardon
  // the Head Librarian
  breath: (S, o) => { S.duck(.35, .8); buf(S, 'inhale', o, .34, { wet: .2 }); [0, 1, 2, 3].forEach(i => S.note('lib-pizz', S.scale(i + 2), i * .18, .14, .07 + i * .02, { wet: .2 })); },
  shh: (S, o) => { S.duck(.9, 1.3); buf(S, 'hush', o, .55, { wet: .35 }); },
  // the pop-up book
  curl: (S, o) => { S.duck(.25, .45); buf(S, 'curling', o, .4); [0, 2, 4].forEach((k, i) => S.note('lib-pizz', S.scale(k + 1), i * .13, .14, .15 + i * .03, { wet: .2 })); },
  pageturn: (S, o) => buf(S, 'page', o, .5, { wet: .2 }), pagedown: (S, o) => buf(S, 'flop', o, .64, { wet: .2 }),
  flung: (S, o) => { S.duck(.3, .8); buf(S, 'whoosh', o, .4); S.note('clarinet', S.scale(1), 0, .5, .2, { slide: 17, wet: .2 }); line(S, 'celesta', [5, 7, 9, 10].map(k => S.scale(k)), .07, .25, .13, {}, { at: .3, wet: .35 }); },
  pressed: (S, o) => { hurt(S, o); buf(S, 'boing', o, .24, { at: .08, rate: .75 }); }, // the page itself is pagedown
  theend: (S, o) => { S.duck(.5, 1.4); buf(S, 'flop', o, .6, { rate: .75, wet: .35 }); const k = S.key + 12; [[7, .25], [11, .4], [12, .62]].forEach(([n, t], i) => { S.note('mute', k + n, t, i > 1 ? .7 : .12, .2, { wet: .35 }); S.note('celesta', k + n + 12, t, .6, .14, { wet: .4 }); }); [0, S.minor ? 3 : 4, 7].forEach(n => S.note('strings', k + n, .62, .8, .08, { wet: .4 })); },
  // owners
  idea: (S, o) => { S.hit('tri', 0, .1, { wet: .4 }); S.note('celesta', S.scale(9), 0, .4, .15, { wet: .3 }); buf(S, 'scribble', o, .3, { at: .3 }); buf(S, 'scribble', o, .26, { at: .75, rate: 1.12 }); },
  pounce: (S, o) => { for (let i = 0; i < 5; i++) S.note('lib-pizz', S.scale(i + 2), .2 + i * .055, .1, .12 + i * .015, { wet: .15 }); },
  // the floor cracks for exactly as long as it bulges
  'worm-aim': (S, o) => { S.duck(.5, .72); buf(S, 'prise', o, .6, { wet: .1 }); buf(S, 'heave', o, .42, { wet: .15 }); [0, 1, 2, 3].forEach(i => S.note('lib-reed', S.chord[0] - 12 + i, i * .17, .14, .4 + i * .07)); }
};
// What is underfoot now. The reading rooms and the top floor have carpet, the moving stacks and the rest have boards. The game reads this same list at every step.
const floor = ['lib-parquet', 'lib-carpet']; let plush = false, crisps = false;
const follow = (Music, run) => { const F = run.floor || {}; plush = !F.lift && F.show !== 'stacks' && (F.show === 'top' || F.f > 3 && F.f < 7); floor[0] = floor[1] = plush ? 'lib-carpet' : 'lib-parquet'; crisps = (run.load || []).some(l => l && l.kind === 'crisps'); };
// Effects every building has, with something of this one added.
const { step, snore, settle, getaway } = FX, shared = {
  step: (S, o) => { step(S, o); if (S.place !== id) return; const v = o.soft ?? 1; if (plush && v > .8) buf(S, 'heel', o, .2 * (v - .5), { wet: .05 }); if (crisps) buf(S, 'crunch', o, .13 * v, { wet: .05, rate: .92 + K.turn('lib-crunch', 3) * .1 }); }, // running thuds through the carpet, and a bag of crisps tells on you
  snore: (S, o) => { if (o.who === 'cat') return buf(S, 'purr', o, .66 * (o.near ?? 1)); snore(S, o); if (o.who === 'novelist') buf(S, 'typing', o, .12 * (o.near ?? 1), { at: .5 }); }, // a nose on the keys
  settle: (S, o) => { if (o.who !== 'cat') return settle(S, o); S.note('clarinet', S.scale(3), 0, .3, .24, { slide: -3, wet: .25 }); buf(S, 'purr', o, .45, { at: .3 }); },
  getaway: (S, o) => { if ((o.place || S.place) !== id) return getaway(S, o); getaway(S, { ...o, place: 'museum' }); buf(S, 'stamp', o, .2, { at: 1.95, wet: .4 }); buf(S, 'hush', o, .13, { at: 2.6, wet: .5, rate: 1.1 }); } // the clock strikes one, your loan is stamped, and somebody shushes the car
};
// Which effect answers which event. The rest are the usual ones.
const events = Object.fromEntries('slide stackwarn stackmove stacks squeezed dive wormhear chomp bitten gulp burp breath shh curl pageturn flung pagedown pressed theend idea pounce'.split(' ').map(t => [t, mine(t)]));
Object.assign(events, {
  bonk: e => e.filed ? mine('filed') : e.worm ? mine('wormed') : undefined, smash: e => e.books ? mine('bookcase') : undefined, shelfshut: (e, run, o) => [mine('shelfshut'), { ...o, me: !!e.me }],
  boss: e => e.o && e.o.id === 'worm' ? mine('worm') : undefined, aim: e => e.o && e.o.id === 'worm' ? mine('worm-aim') : undefined
});

return { id, song, hall: [.9, .42], voices, events, noises: named(noises), fx: { ...named(fx), ...shared },
  floor, follow, soles: { 'lib-carpet': i => x => { air(x, 0, .075, 560 + i * 50, 380, 1, { q: .8, att: .004, curve: 4 }); tone(x, 0, .05, 340, 220, .35, { curve: 5 }); soften(x, .16); }, 'lib-parquet': i => x => { struck(x, 0, 520 + i * 50, [[1, 1, .06], [2.2, .5, .035], [3.9, .18, .02]], 1, .55); tone(x, 0, .05, 320, 210, .35); if (i === 1) for (let k = 0; k < 4; k++) struck(x, .05 + k * .014, 640 + k * 30, [[1, .16, .02], [2.4, .1, .012]], 1); } }, // the middle board gives a little
  room: loop(4, x => { breeze(x, 600, .6, 9); for (let i = 0; i < 4; i++) { const f = i % 2 ? 610 : 740; struck(x, i + .03, f, WOOD, .42, .3); struck(x, i + .075, f * 1.5, WOOD, .15, .2); } rustle(x, 1.35, .22, 5, .32, 31); rustle(x, 2.6, .34, 8, .24, 47); }), // the big clock, one tick a second, and somebody turning a page a long way off
  dog: [238, 1.12], snore: { novelist: 1.12, professor: 1.4 }, // a small dog with a long chest
  alarm: (S, o) => buf(S, 'stamp', o, .46, { wet: .25 }),
  early: ['stamp', 'glide', 'thunk', 'books', 'purr', 'inhale', 'hush', 'curling', 'page', 'flop', 'prise', 'heel'].map(mine) }; // the showpiece's and the worm's own noises are quick, and made when first heard
});
