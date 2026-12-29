// The moonlit floor, everything it is heard by. It is quiet: a clock far off, wind at a tall window, and small glassy things.
// Joined to Effects as a building nobody can visit, so nothing else changes. If this file is missing, the game carries on without a sound.
Effects.join(function (K) {
  const { made, struck, air, scaleT, breeze, loop, WOOD, GLINT, N, ROOMS, many, num } = K;
  const GLASS = [[1, 1, .7], [2.32, .3, .35], [4.25, .12, .16]];
  const noises = {
    'mn-shimmer': () => made(1.7, .6, x => { [1318.5, 1760, 2093, 2637, 3136].forEach((f, i) => struck(x, .02 + i * .085, f, GLASS, .75 - i * .09, .06)); air(x, .1, 1.3, 3600, 4700, .07, { att: .4, q: 1.4, curve: 1.6 }); }),
    'mn-pass': i => () => made(.75, .6, x => { air(x, 0, .72, [620, 700, 560][i], [1500, 1350, 1650][i], 1, { att: .3, q: 1, curve: 1.3, seed: 5 + i }); }), // a lantern going by, and a breath let out
    'mn-clock': () => made(1.1, .5, x => { struck(x, 0, 880, [[1, 1, .5], [2.4, .4, .3], [3.9, .15, .15]], .8, .1); })
  };
  // The room with the power out. A tall clock two rooms away, wind that comes and goes, and once a pane that ticks as it cools.
  const room = () => loop(6, x => { breeze(x, 620, .8, 9, 6); air(x, .4, 2.5, 640, 980, .13, { att: 1.1, q: 2.6, curve: 1.1, seed: 3 }); for (let i = 0; i < 6; i++) struck(x, i + .05, i % 2 ? 700 : 880, scaleT(WOOD, 1.3), .2, .1); struck(x, 4.32, 2350, GLINT, .035); }, .42)();
  ROOMS['mn-room'] = ROOMS['mn-room'] || room;
  const fx = {
    'mn-moonrise': (S, o) => { S.duck(.75, 2); S.buf('mn-shimmer', N['mn-shimmer'], 0, .34, { wet: .55 }); [0, 2, 4, 7].forEach((k, i) => S.note('celesta', S.scale(k + 3), .1 + i * .16, .8, .13, { wet: .55 })); S.chord.forEach((m, i) => S.note('vibes', m + 12, .75 + i * .05, 1.2, .1, { wet: .5 })); },
    'mn-slip': (S, o) => { many(S, 'mn-pass', 3, o, .3, { wet: .35 }); S.note('vibes', S.scale(4), .3, .35, .22, { wet: .4 }); S.note('vibes', S.scale(7), .42, .7, .24, { wet: .45 }); many(S, 'coin', 3, o, .13, { at: .46 }); },
    'mn-glow': (S, o) => { S.duck(.35, .7); S.note('glock', S.scale(6), 0, .35, .22, { wet: .4 }); S.note('glock', S.scale(6) + 1, .15, .5, .22, { wet: .4 }); S.note('clarinet', S.scale(1), .1, .45, .2, { slide: 3, wet: .25 }); }, // two notes that don't agree: somebody has seen the shine
    'mn-strike': (S, o) => S.buf('mn-clock', N['mn-clock'], 0, o.v2 || .1, { wet: .75 }) // once in a while the far clock, by itself
  };
  /* ---------- the events themselves, whichever building they happen in ---------- */
  const NAMES = { moonrise: 'mn-moonrise', slip: 'mn-slip', glow: 'mn-glow' };
  const three = ['mn-pass'], one = ['mn-shimmer', 'mn-clock'], E = Effects, was = E.event, need = E.needs, follow = E.follow; let quiet = false, wait = 9;
  if (was) E.event = (Music, e, run, thief) => { const k = e && typeof e.type === 'string' && Object.hasOwn(NAMES, e.type) ? NAMES[e.type] : null; if (!k) return was(Music, e, run, thief); try { const w = [e, e.g, run].find(p => p && num(p.x)); Music.play(k, { who: thief, ...(w ? { x: w.x } : {}) }); } catch { /* a missing sound must never stop the game */ } };
  if (need) E.needs = (p, thief) => { const l = need(p, thief); return l.length ? [...l, ...three.flatMap(k => [0, 1, 2].map(i => [k + i, noises[k](i)])), ...one.map(k => [k, noises[k]])] : l; }; // after everything the building itself needs
  // On the moonlit floor the building's own hum gives way to the dark room, and goes back as you leave.
  if (follow) E.follow = (Music, run, mode, thief, dt) => { follow(Music, run, mode, thief, dt); try { const on = !!(run && run.floor && run.floor.moon) && (mode === 'play' || mode === 'out'); if (on !== quiet) { quiet = on; if (on) { Music.room(1, 'mn-room'); wait = 7; } else if (run && run.floor && !run.floor.lift && mode !== 'end') Music.room(mode === 'play' || mode === 'out' ? { dark: .35, hush: .3 }[run.floor.rule] || 1 : .4, ''); } if (on && mode === 'play' && !run.hunted && (wait -= dt) < 0) { wait = 16; Music.play('mn-strike', { x: 40 }); } } catch { /* nor a missing hum */ } };
  return { id: 'moonlight', noises, fx, early: ['mn-shimmer'] };
});
