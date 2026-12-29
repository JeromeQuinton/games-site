// The Emergency Auction, everything it is heard by: a flourish, a glass dome, paper, a price that climbs the scale, a gavel, a crowd, and an auctioneer who never quite says anything.
// Joined to Effects as a building nobody can visit, so nothing else changes. Every note comes from the tune that is playing. If this file is missing, the game carries on without a sound.
Effects.join(function (K) {
  const { made, dice, tone, air, struck, say, buf, many, tuned, turn, num, clamp, WOOD, N } = K, GLASS = [[1, 1, .5], [2.32, .3, .26], [4.25, .12, .12]], BLOCK = [[1, 1, .1], [1.72, .6, .07], [2.9, .4, .045], [4.7, .2, .025]], BRASS = [[1, 1, .42], [2.01, .5, .3], [3.02, .35, .2], [4.6, .14, .1]];
  const noises = {
    'au-dome': () => made(.9, .55, x => { air(x, 0, .5, 1300, 3000, .28, { att: .16, q: 1.6, curve: 2 }); struck(x, .01, 1568, GLASS, .5, .25); [2093, 2637, 3136, 3520].forEach((f, i) => struck(x, .2 + i * .065, f, GLASS, .5 - i * .08, .05)); }), // up it goes, and what is under it catches the lamp
    'au-paper': i => () => made(.24, .5, x => { const r = dice(41 + i); for (let k = 0; k < 6; k++) air(x, k * .032 + r() * .012, .04, 2100 + r() * 1100, 2900, .5 + r() * .4, { q: .9, att: .006, curve: 3, seed: i * 9 + k + 2 }); }), // paddles being gathered up
    'au-gavel': () => made(.24, .8, x => { struck(x, 0, 720, BLOCK, 1, .9); struck(x, .006, 1180, WOOD, .35); tone(x, 0, .07, 430, 260, .5, { shape: 1, curve: 5 }); }),
    'au-bang': () => made(.6, .92, x => { struck(x, 0, 520, BLOCK.map(([m, a, d]) => [m, a, d * 1.9]), 1, 1); struck(x, .004, 940, WOOD, .6, .5); tone(x, 0, .2, 360, 120, .9, { shape: 1, curve: 4 }); struck(x, .13, 610, BLOCK, .16); struck(x, .2, 610, BLOCK, .08); }), // the big one, and the block jumping
    'au-crowd': () => made(1.5, .6, x => { const r = dice(58); for (let i = 0; i < 9; i++) { const f = 130 + r() * 170; say(x, r() * .75, .35 + r() * .3, [[0, f], [.4, f * 1.18], [1, f * .8]], [[0, 'm'], [.5, i % 2 ? 'o' : 'uh'], [1, 'm']], 1, { breath: .35, att: .1, size: .9 + r() * .25, seed: i + 70 }); } for (let i = 0; i < 46; i++) { const t = r() * 1.36; air(x, t, .022, 950 + r() * 700, 850, (.5 + r() * .4) * Math.min(1, t * 5 + .3) * (1 - t * .45), { q: 1.3, seed: i + 90 }); } }), // gloved hands, and "mm, very nice"
    'au-gasp': () => made(.6, .75, x => { for (const [t, f, z] of [[0, 240, .95], [.02, 340, 1.1], [.045, 190, .86], [.03, 440, 1.22]]) say(x, t, .46, [[0, f], [.7, f * 1.6], [1, f * 1.5]], [[0, 'uh'], [.5, 'a'], [1, 'a']], 1.7, { breath: 1.2, att: .07, size: z, seed: f + 2 }); }),
    'au-bell': () => made(.6, .7, x => { struck(x, 0, 1046.5, BRASS, 1, .35); struck(x, .012, 1050, BRASS, .25); }), // one stroke of a handbell, a high C
    'au-mum': i => () => made(.13, .6, x => say(x, 0, .125, [[0, 220], [.4, 227], [1, 214]], [[[0, 'b'], [.3, 'U'], [1, 'm']], [[0, 'd'], [.35, 'i'], [1, 'n']], [[0, 'm'], [.4, 'a'], [1, 'b']], [[0, 'g'], [.3, 'o'], [1, 'l']]][i], 2, { att: .01, breath: .05, size: 1.02, seed: i + 5 })) // a scrap of patter on the A below middle C
  };
  const SONG = [[0, 0, 1, 0, 2, 1, 0], [2, 2, 1, 2, 0, 0, 1], [0, 1, 2, 2, 3, 2, 1]]; // how he runs up and down the scale, one line at a time
  const tap = (S, o, at, vol, rate = 1) => buf(S, 'au-gavel', o, vol, { at, rate, wet: .22 });
  const fx = {
    'au-call': (S, o) => { S.duck(.3, .55); [0, 2, 4].forEach((k, i) => S.note('mute', S.scale(k), [0, .1, .2][i], i < 2 ? .08 : .34, .17 + i * .03, { wet: .3 })); S.note('glock', S.scale(7), .2, .4, .15, { wet: .35 }); }, // ta-ta-taa: next lot
    'au-open': (S, o) => { S.duck(.3, .6); buf(S, 'au-dome', o, .25, { wet: .4 }); [5, 7, 9].forEach((k, i) => S.note('celesta', S.scale(k), .16 + i * .07, .45, .17, { wet: .45 })); },
    'au-twitch': (S, o) => many(S, 'au-paper', 3, o, .3, { wet: .12 }),
    'au-bid': (S, o) => { const k = 3 + clamp(Math.round(o.bids || 1), 1, 5); S.note('glock', S.scale(k), 0, .45, .34, { wet: .28 }); S.note('vibes', S.scale(k) - 12, 0, .35, .22, { wet: .25 }); }, // one step of the scale for each bid, so the price can be heard
    'au-once': (S, o) => { S.duck(.35, .5); tap(S, o, 0, .74); S.note('strings', S.scale(3), .05, .6, .1, { wet: .3 }); S.note('timp', S.chord[0] - 12, 0, .3, .2); },
    'au-twice': (S, o) => { S.duck(.5, .75); tap(S, o, 0, .66, 1.06); tap(S, o, .17, .78, 1.12); for (const m of [S.scale(3), S.scale(5)]) S.note('strings', m, .1, .68, .12, { slide: 1, wet: .3 }); for (let i = 0; i < 5; i++) S.note('timp', S.chord[0] - 12, .17 + i * .12, .12, .13 + i * .03); }, // held, and creeping upwards
    'au-sold': (S, o) => { S.duck(.5, .8); buf(S, 'au-bang', o, .72, { wet: .3 }); S.note('timp', S.chord[0] - 12, 0, .5, .36); S.note('brass', S.chord[0], .02, .22, .14, { wet: .3 }); buf(S, 'au-crowd', o, .3, { at: .26, wet: .35 }); },
    'au-snatch': (S, o) => { S.duck(o.star ? .6 : .45, o.star ? 1.2 : .7); buf(S, 'au-gasp', o, o.star ? .66 : .46, { at: .04, wet: .3 });
      if (o.star) { buf(S, 'au-dome', o, .3, { at: .22, wet: .5 }); [5, 7, 9, 10, 12, 14].forEach((k, i) => S.note(i % 2 ? 'glock' : 'celesta', S.scale(k), .2 + i * .07, .5, .2, { wet: .45 })); S.chord.forEach(m => S.note('brass', m + 12, .62, .45, .12, { wet: .35 })); }
      if (o.late) { tap(S, o, .3, .4, 1.25); tap(S, o, .4, .24, 1.45); tap(S, o, .47, .14, 1.6); S.note('xylo', S.scale(7), .34, .09, .2, { wet: .2 }); S.note('xylo', S.scale(9), .43, .14, .22, { wet: .2 }); } }, // on the last knock: he has dropped the gavel
    'au-over': (S, o) => { S.duck(.45, 1.1); const c = S.chord, up = m => { while (m < 79) m += 12; return m; }; for (let i = 0; i < 6; i++) tuned(S, 'au-bell', 84, up(c[i % 2 ? 2 : 0]), i * .16, .34 - (i % 2) * .06, .35); },
    'au-lights': (S, o) => { S.duck(.5, 1); for (let i = 0; i < 6; i++) { const m = S.scale(i % 2 ? 4 : 2); S.note('mute', m, i * .13, .11, .17 + i * .012, { wet: .25 }); S.note('strings', m, i * .13, .13, .1, { wet: .3 }); } S.chord.forEach(m => S.note('brass', m + 12, .8, .3, .11, { wet: .3 })); S.note('timp', S.chord[0] - 12, .8, .5, .36); }, // up, down, up, down: heads turning, chairs going back
    // One breath of patter, quicker as the hammer gets nearer (k from 0 to 1).
    'au-patter': (S, o) => { const k = clamp(o.k || 0, 0, 1), gap = .125 - .045 * k, n = 5 + Math.round(2 * k), line = SONG[turn('au-patter', 3)]; for (let i = 0; i < n; i++) tuned(S, 'au-mum' + (i * 3 + line[1]) % 4, 57, S.scale(line[i % 7] - 4 + Math.round(k)), i * gap, (i ? .1 : .125) * (o.near ?? 1), .2); }
  };

  /* ---------- the events themselves ---------- */
  const three = ['au-paper'], four = ['au-mum'], one = ['au-dome', 'au-gavel', 'au-gasp', 'au-bang', 'au-crowd', 'au-bell'], list = [...one.map(k => [k, noises[k]]), ...four.flatMap(k => [0, 1, 2, 3].map(i => [k + i, noises[k](i)])), ...three.flatMap(k => [0, 1, 2].map(i => [k + i, noises[k](i)]))];
  for (let i = 0; i < 4; i++) noises['au-mum' + i] = noises['au-mum'](i); // each by its own name, for tuned
  const E = Effects, was = E.event, need = E.needs, follow = E.follow; let wait = 0, left = 0, sale = null;
  if (was) E.event = (Music, e, run, thief) => { const k = e && typeof e.type === 'string' && e.type.startsWith('au-') ? e.type : ''; if (!k) return was(Music, e, run, thief); if (!fx[k] || k === 'au-patter') return;
    try { const w = [e, run].find(p => p && num(p.x)), l = e.lot || {}; if (k !== 'au-bid' && k !== 'au-twitch' && k !== 'au-open') hush(Music); Music.play(k, { who: thief, ...(w ? { x: w.x } : {}), ...(num(l.bids) ? { bids: l.bids } : {}), star: !!l.star, late: !!e.late }); } catch { /* a missing sound must never stop the game */ } };
  if (need) E.needs = (p, thief) => { const l = need(p, thief); return p === 'museum' && l.length ? [...l, ...list] : l; }; // only the museum has a sale, and it comes after everything the museum itself needs
  // The auctioneer. He talks while there are bids to be had, a breath at a time, and stops in the middle of one if the lot goes, the game pauses or the run is over.
  const hush = Music => { if (left > 0 && Music.drop) Music.drop(); left = 0; };
  if (follow) E.follow = (Music, run, mode, thief, dt) => { follow(Music, run, mode, thief, dt); try {
    const S = run && run.floor && run.floor.sale, on = !!S && mode === 'play' && !run.over && !run.atStairs && S.phase === 'bid', d = dt > 0 && dt < 1 ? dt : 0; if (!on || S !== sale) { hush(Music); sale = S || null; wait = .55; if (!on) return; } left -= d; // the dome has its say first
    if ((wait -= d) > 0) return; const k = clamp(num(S.k) ? S.k : 0, 0, 1), long = (5 + Math.round(2 * k)) * (.125 - .045 * k); wait = long + .22 - .12 * k; if ((num(S.left) ? S.left : 9) < 1.7 + long) return; left = long + .05;
    const b = S.boss || {}, far = num(b.x) && num(b.y) && num(run.y) ? Math.hypot(b.x - run.x, b.y - run.y) : 0; Music.play('au-patter', { ...(num(b.x) ? { x: b.x } : {}), k: +k.toFixed(2), near: +(1 - .35 * clamp(far / 480, 0, 1)).toFixed(2), hold: true });
  } catch { /* nor a missing auctioneer */ } };
  return { id: 'auction', noises, fx, early: ['au-gavel'], matter: { salestar: 'glass' } };
});
