// The found gadgets, everything they are heard by.
// Joined to Effects as a building nobody can visit, so nothing else changes. If this file is missing, the game carries on without a sound.
Effects.join(function (K) {
  const { made, struck, tone, air, bubble, dice, scaleT, breeze, loop, say, WOOD, TIN, GLINT, N, ROOMS, turn, buf, many, num } = K;
  const GLASS = [[1, 1, .7], [2.32, .3, .35], [4.25, .12, .16]];
  // One mew. Pitch leaps up, hangs, and falls; the mouth opens from "mi" to "a" and shuts on "u".
  const mew = (x, t, len, f, v, o = {}) => say(x, t, len, [[0, f * .82], [.2, f * 1.25], [.55, f * 1.12], [1, f * (o.end || .74)]], [[0, 'i'], [.38, 'a'], [1, 'u']], v, { breath: .12, att: .035, size: 1.75, ...o });
  const noises = {
    'fd-crate': () => made(.42, .75, x => { struck(x, 0, 410, WOOD, 1, .7); struck(x, .07, 560, WOOD, .6, .5); air(x, .05, .3, 1500, 2700, .45, { att: .05, q: .8, curve: 2.4 }); }),
    'fd-shut': () => made(.3, .75, x => { struck(x, 0, 350, WOOD, 1, .9); struck(x, .06, 520, WOOD, .4, .5); tone(x, 0, .1, 240, 130, .4, { shape: 1 }); }),
    'fd-wheel': () => made(1.45, .7, x => { tone(x, .03, 1.38, 520, 1080, .42, { shape: 2, att: .08, wob: .018, wr: 31, curve: .7, glide: .8 }); air(x, 0, 1.42, 1100, 2700, .6, { att: .18, q: 1.7, curve: .9, seed: 3 }); for (let k = 0, t = .02; t < 1.36; k++) { struck(x, t, 1450 + (k % 2) * 210, TIN, .2, .2); t += .085 - .05 * Math.min(1, t); } }), // a coat hanger's wheel, going faster and faster
    'fd-creak': () => made(.62, .65, x => { for (let k = 0; k < 14; k++) struck(x, k * .04 + (k * k % 5) * .003, 300 + Math.sin(k * .4) * 90 - k * 5, [[1, .7, .05], [2.6, .45, .03], [4.1, .2, .02]], .5 + .4 * Math.sin(k / 14 * Math.PI)); }),
    'fd-boo': () => made(.62, .8, x => { [[0, 1], [.012, 1.49]].forEach(([t, k], i) => say(x, t, .56, [[0, 170 * k], [.18, 265 * k], [1, 150 * k]], [[0, 'u'], [.3, 'u'], [1, 'u']], 4 - i, { breath: .35, att: .012, size: 1.05, seed: 3 + i })); air(x, 0, .16, 900, 2300, .5, { q: .8, curve: 3 }); }),
    'fd-swoon': i => () => made(.95, .75, x => { const f = [470, 540, 420][i]; say(x, 0, .5, [[0, f * .8], [.25, f * 1.35], [.6, f * 1.2], [1, f * .5]], [[0, 'uh'], [.3, 'a'], [1, 'u']], 5, { breath: .5, att: .03, size: 1, seed: 9 + i }); struck(x, .56, 420, WOOD, .55, .5); tone(x, .56, .2, 290, 120, .75, { shape: 1, curve: 4 }); air(x, .56, .12, 1100, 600, .6, { q: .8, curve: 3 }); struck(x, .72, 520, WOOD, .3, .3); }), // "oh, I say", and down he goes
    'fd-prrt': i => () => made(.36, .7, x => { const f = [430, 480, 395][i]; say(x, 0, .33, [[0, f], [.7, f * 1.45], [1, f * 1.6]], [[0, 'm'], [.4, 'r'], [1, 'i']], 4, { trem: 27, breath: .25, att: .02, size: 1.6, seed: 4 + i }); }),
    'fd-mew': i => () => made([.52, .46, .6][i], .75, x => mew(x, 0, [.5, .44, .58][i], [610, 690, 560][i], 5, { seed: 6 + i })),
    'fd-proud': i => () => made(.62, .7, x => { mew(x, 0, .3, [560, 600, 530][i], 4, { end: 1.15, seed: 11 + i }); say(x, .29, .31, [[0, 150], [.5, 172], [1, 140]], [[0, 'm'], [1, 'm']], 3, { trem: 24, breath: .7, att: .04, size: 1.4, seed: 2 + i }); }), // "mrow?", and a purr
  };
  const run4 = (S, inst, ks, t, gap, len, v, o) => ks.forEach((k, i) => S.note(inst, S.scale(k), t + i * gap, len, v, o));
  const fx = {
    'fd-find': (S, o) => { S.duck(.5, 1); S.buf('fd-crate', N['fd-crate'], 0, .42, { wet: .15 }); run4(S, 'glock', [0, 2, 4, 7], .1, .075, .35, .24, { wet: .3 }); S.chord.forEach(m => S.note('mute', m + 12, .42, .4, .17, { wet: .3 })); S.buf('fd-shut', N['fd-shut'], .36, .4, { wet: .2 }); if (o.id === 'cat') many(S, 'fd-mew', 3, o, .3, { at: .62 }); else if (o.id === 'sheet') S.note('ghost', S.scale(4), .55, .5, .2, { slide: 5, wet: .45 }); else S.hit('tri', .62, .2, { wet: .35 }); }, // the last note is the gadget's own; the other lid shuts under it
    'fd-ready': (S, o) => { S.hit('block2', 0, .16, { rate: 1.1 }); S.note('glock', S.scale(4), .02, .25, .12, { wet: .3 }); },
    'fd-zip': (S, o) => { S.duck(.35, 1.3); buf(S, 'click', o, .3, { rate: .8 }); S.buf('fd-wheel', N['fd-wheel'], .03, .36, { wet: .2 }); S.note('clarinet', S.scale(1), .05, 1.1, .17, { slide: 12, wet: .25 }); },
    'fd-zipoff': (S, o) => { S.hit('bell', 0, .1, { rate: 1.5, wet: .3 }); buf(S, 'thump', o, .4, { at: .02 }); S.note('xylo', S.scale(4), .03, .12, .26, { wet: .2 }); S.note('xylo', S.scale(7), .13, .25, .28, { wet: .2 }); },
    'fd-heavy': (S, o) => { S.buf('fd-creak', N['fd-creak'], 0, .42, { wet: .15 }); S.note('mute', S.scale(2), .12, .2, .22, { slide: -1, wet: .2 }); S.note('mute', S.scale(0), .36, .45, .23, { slide: -3, wet: .2 }); },
    'fd-booh': (S, o) => { S.duck(.55, 1); S.buf('fd-boo', N['fd-boo'], 0, .5, { wet: .35 }); S.note('ghost', S.scale(7), .02, .45, .16, { slide: -5, wet: .45 }); many(S, 'fd-swoon', 3, o, .42, { at: .3, wet: .2 }); S.note('xylo', S.scale(4), .98, .1, .17, { wet: .2 }); S.note('xylo', S.scale(1), 1.08, .25, .18, { wet: .2 }); },
    'fd-catgo': (S, o) => { many(S, 'fd-prrt', 3, o, .4); for (let i = 0; i < 4; i++) S.hit('block2', .22 + i * .075, .11 - i * .015, { rate: 1.35 + (i % 2) * .15 }); },
    'fd-catgrab': (S, o) => { S.duck(.35, .55); many(S, 'fd-mew', 3, o, .5, { wet: .15 }); S.note('glock', S.scale(5), .02, .25, .16, { wet: .3 }); },
    'fd-catback': (S, o) => { many(S, 'fd-proud', 3, o, .36, { wet: .12 }); S.note('clarinet', S.scale(4), .1, .1, .16, { wet: .2 }); S.note('clarinet', S.scale(5), .22, .1, .16, { wet: .2 }); S.note('clarinet', S.scale(7), .34, .3, .18, { wet: .2 }); },
  };
  /* ---------- the events themselves, whichever building they happen in ---------- */
  const NAMES = { find: 'fd-find', findNear: 'fd-ready', zipOn: 'fd-zip', zipOff: 'fd-zipoff', zipHeavy: 'fd-heavy', boo: 'fd-booh', catGo: 'fd-catgo', catGrab: 'fd-catgrab', catBack: 'fd-catback' };
  const three = ['fd-swoon', 'fd-prrt', 'fd-mew', 'fd-proud'], one = ['fd-crate', 'fd-shut', 'fd-wheel', 'fd-creak', 'fd-boo'], E = Effects, was = E.event, need = E.needs;
  if (was) E.event = (Music, e, run, thief) => { const k = e && typeof e.type === 'string' && Object.hasOwn(NAMES, e.type) ? NAMES[e.type] : null; if (!k) return was(Music, e, run, thief); try { const w = [e, e.g, run].find(p => p && num(p.x)); Music.play(k, { who: thief, ...(w ? { x: w.x } : {}), ...(e.id ? { id: e.id } : {}) }); } catch { /* a missing sound must never stop the game */ } };
  if (need) E.needs = (p, thief) => { const l = need(p, thief); return l.length ? [...l, ...three.flatMap(k => [0, 1, 2].map(i => [k + i, noises[k](i)])), ...one.map(k => [k, noises[k]])] : l; }; // after everything the building itself needs
  return { id: 'found', noises, fx };
});
