// The Wedding Breakfast, everything it is heard by. The band stops for the comedy: a needle scratch, then nothing but slapstick until the last thing has fallen over.
// Every link is one plain effect that can be told apart with the eyes shut, and lives between 500 and 4000 Hz, where a phone speaker does. None of them plays a note of the tune.
Effects.join(function (K) {
  const { SR, TAU, made, level, ends, pad, struck, tone, air, bubble, string, say, dice, hash, scaleT, WOOD, TIN, IRON, GLINT, Voices, N, turn, num, clamp } = K, KINDS = ['chandelier', 'trolley', 'cake', 'champagne', 'screens', 'piano', 'jelly', 'waiter'];
  /* ---------- the props cupboard ---------- */
  const CHINA = [[1, 1, .09], [2.3, .6, .05], [3.7, .35, .03]], GLASS = [[1, 1, .16], [2.32, .4, .08]], LID = [[1, 1, .3], [2.71, .5, .16], [4.9, .22, .08]], PIN = [[1, 1, .07], [1.83, .7, .05], [2.9, .4, .03]];
  // Pressed into a fuller, louder lump, as a crash on film is.
  const fat = (len, peak, drive, f) => { const x = pad(len); f(x); level(x, 1); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * drive); return level(ends(x, .0005, .03), peak); };
  const shards = (x, seed, n, t0, secs, lo, hi, v, parts, knock = 0) => { const r = dice(seed); for (let i = 0; i < n; i++) struck(x, t0 + r() ** 1.7 * secs, lo + r() * (hi - lo), parts, v * (1 - i / n * .6), knock); };
  // Stick and slip: a rope, a hinge or a tall cake makes up its mind. From r0 to r1 slips a second.
  const creak = (x, t, len, r0, r1, f0, f1, v, seed = 3) => { const r = dice(seed); for (let u = 0; u < 1;) { struck(x, t + u * len, f0 * (f1 / f0) ** u * (1 + r() * .05), [[1, 1, .022], [1.87, .7, .016], [3.05, .45, .01]], v * (.55 + .45 * r()) * Math.min(1, .35 + u * 2)); u += (.75 + r() * .5) / (r0 * (r1 / r0) ** u * len); } };
  // A buzz with a mouth: springs, horns and a rude trombone. mouth(u) is where the mouth is, in Hz.
  const buzz = (x, t, len, f0, f1, mouth, v, o = {}) => { const s = Math.floor(t * SR), n = Math.min(Math.floor(len * SR), x.length - s), bw = o.bw || 700; const die = Math.exp(-bw / SR); let p = 0, tau = 0, m = 0, e = 1; for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (f1 / f0) ** u * (1 + (o.wob || 0) * Math.sin(TAU * (o.wr || 6) * i / SR)); if (i % 32 === 0) m = mouth(u); p += f / SR; if (p >= 1) { p -= 1; tau = 0; e = 1; } tau += 1 / SR; e *= die; if (e > .004) x[s + i] += (Math.sin(TAU * m * tau) + .4 * Math.sin(TAU * m * 2.3 * tau)) * e * v * Math.min(1, i / (SR * (o.att || .006))) * Math.exp(-(o.curve ?? 1) * u) * Math.min(1, (n - i) / 400); } };
  const whistle = (x, t, len, f0, f1, v, o = {}) => { tone(x, t, len, f0, f1, v, { att: .02, curve: .25, glide: 1, wob: .012, wr: 7, ...o }); tone(x, t, len, f0 * 2, f1 * 2, v * .16, { att: .02, curve: .5, ...o }); air(x, t, len, f0, f1, v * .22, { q: 6, att: .02, curve: .4 }); }; // a slide whistle, breath and all
  const rest = (x, t, f, n, gap, k, v, parts = LID) => { for (let i = 0; i < n; i++) { struck(x, t, f * (i % 2 ? 1.07 : 1) * (1 + i * .006), scaleT(parts, Math.max(.3, 1 - i / n * .6)), v * (1 - i / n * .75), .25); t += gap * k ** i; } }; // round and round on its rim, faster and lower, and still
  const pop = (x, t, f, v) => { tone(x, t, .07, f, f * 2.1, v, { curve: 3, glide: .7, att: .001 }); air(x, t, .03, 2600, 1300, v * .9, { q: .8, curve: 4 }); };
  const noises = {
    'ch-scratch': () => fat(.27, .85, 1.7, x => { air(x, 0, .07, 700, 3600, 1, { q: 2.2, curve: .3, seed: 3 }); air(x, .07, .06, 3300, 900, 1, { q: 2.2, curve: .3, seed: 4 }); air(x, .13, .13, 1000, 4600, 1.2, { q: 2, curve: 1, seed: 5 }); tone(x, 0, .07, 420, 1500, .5, { shape: 2, curve: .3 }); tone(x, .07, .06, 1400, 380, .5, { shape: 2, curve: .3 }); tone(x, .13, .12, 480, 2300, .5, { shape: 2, curve: 1 }); }),
    // about to go
    'ch-rope': i => () => made(1.12, .85, x => { creak(x, 0, .56, 24, 62, [720, 640][i], [1150, 1050][i], .8, 11 + i); air(x, .6, .05, 3800, 1500, 1.6, { q: .85, curve: 3 }); struck(x, .6, 950, WOOD, 1, 1); string(x, .605, 460, .5, { len: .2, ring: .15, soft: .1 }); whistle(x, .68, .42, 2500, 950, .5, { att: .04 }); }), // creak, snap, and down it comes
    'ch-cutlery': i => () => made(.72, .8, x => { const r = dice(41 + i); for (let k = 0; k < 26; k++) struck(x, k * .026 + r() * .012, 1700 + r() * 2600, [[1, 1, .05], [1.61, .7, .04], [2.6, .4, .025]], .25 + k * .025, .3); }),
    'ch-chinks': i => () => made(.85, .8, x => { let t = 0; for (let k = 0; k < 13; k++) { struck(x, t, [980, 1240][k % 2] * (1 + i * .08) * (1 + k * .012), CHINA, .35 + k * .05, .3); struck(x, t + .012, [2150, 1870][k % 2], CHINA, .2); t += .105 * .92 ** k; } }), // a tall stack of plates, this way and that
    'ch-lean': i => () => made(.95, .8, x => { creak(x, 0, .5, 13, 26, [480, 540][i], 760, .9, 21 + i); creak(x, .52, .4, 30, 74, 700, [1400, 1500][i], .9, 25 + i); }),
    'ch-fizz': i => () => made(.8, .7, x => { air(x, 0, .78, 3000, 4800, .8, { q: 1, att: .3, curve: .1, seed: 5 + i }); const r = dice(31 + i); for (let k = 0; k < 42; k++) bubble(x, r() ** .7 * .74, 1300 + r() * 1900, .3 + r() * .4, .018); tone(x, .3, .48, 1500, 2700, .22, { att: .2, curve: .2, wob: .03, wr: 17 }); }), // shaken, and the cork is squeaking
    'ch-teeter': i => () => made(.6, .8, x => { let t = 0; for (let k = 0; k < 8; k++) { struck(x, t, (k % 2 ? 780 : 930) * (1 + i * .1), WOOD, .5 + k * .06, .5); t += .11 * .88 ** k; } creak(x, .02, .5, 18, 40, 1100, 1500, .35, 7 + i); }),
    'ch-brake': i => () => made(.62, .7, x => { tone(x, 0, .6, [1750, 1600][i], [2350, 2500][i], .8, { shape: 2, att: .04, wob: .025, wr: 31, curve: .5 }); air(x, 0, .6, 2100, 2700, .5, { q: 5, att: .05, curve: .6, seed: 3 + i }); }),
    'ch-wubble': i => () => made(.6, .75, x => { buzz(x, 0, .58, 190 + i * 25, 230, u => 800 + 450 * Math.sin(TAU * 5 * u), 1, { curve: 1.2, wob: .08, wr: 9 }); }),
    // rolling along
    'ch-casters': i => () => made(1.5, .7, x => { air(x, 0, 1.46, 900, 1400, .7, { q: 1, att: .08, curve: .6, seed: 4 + i }); for (let k = 0; k < 8; k++) tone(x, .05 + k * .18, .08, 1900 + i * 160, 2450, .5, { att: .015, curve: 1.5, shape: 1 }); shards(x, 51 + i, 26, 0, 1.4, 1500, 3600, .4, TIN); }), // one wheel squeaks
    'ch-rumble': i => () => fat(2.3, .75, 1.5, x => { air(x, 0, 2.25, 480, 820, 1, { q: 1, att: .12, curve: .4, seed: 6 + i }); const r = dice(9 + i); for (let k = 0; k < 24; k++) struck(x, k * .092 + r() * .02, (k % 2 ? 560 : 690) + r() * 60, WOOD, .8, .7); for (let k = 0; k < 9; k++) struck(x, r() * 2, 500 + r() * 900, [[1, 1, .3], [2.01, .6, .2]], .22); }),
    'ch-hoop': i => () => made(1.1, .7, x => { for (let k = 0, t = 0; t < 1; k++) { struck(x, t, 940 + (k % 3) * 60 + i * 40, IRON, .6 - t * .2, .4); t += .13 - t * .06; } }),
    // landing
    'ch-lids': i => () => fat(1.75, .9, 2.2, x => { air(x, 0, .22, 3200, 1400, .9, { q: .6, curve: 3, seed: i + 2 }); shards(x, 71 + i, 13, 0, .34, 750, 2600, 1, LID, .4); shards(x, 75 + i, 14, .02, .5, 2200, 4200, .4, TIN); rest(x, .48, 1180 + i * 130, 24, .125, .915, .75); }),
    'ch-smash': i => () => fat(1.15, .92, 2.6, x => { air(x, 0, .16, 4200, 1500, 1.2, { q: .85, curve: 3, seed: i + 8 }); shards(x, 91 + i, 26, 0, .3, 850, 3400, 1, CHINA, .5); air(x, .19, .1, 3600, 1800, .7, { q: .5, curve: 3, seed: i + 5 }); shards(x, 95 + i, 22, .19, .5, 1200, 4200, .65, CHINA, .3); rest(x, .72, 1650 + i * 120, 9, .07, .87, .4, CHINA); }),
    'ch-splat': i => () => fat(.95, .92, 2.4, x => { air(x, 0, .05, 1800, 900, 1.3, { q: .5, curve: 1, seed: i + 2 }); air(x, .02, .3, 2400, 480, 1.4, { q: 1.3, curve: 2.2, seed: i + 3 }); tone(x, 0, .13, 900, 260, .9, { shape: 1, curve: 2 }); const r = dice(15 + i); for (let k = 0; k < 20; k++) bubble(x, .03 + r() * .33, 420 + r() * 900, .55, .03 + r() * .03); air(x, .34, .2, 650, 1900, .6, { q: 3, att: .07, curve: 1, seed: i + 5 }); bubble(x, .62, 620, .5, .05); bubble(x, .76, 820, .4, .045); }), // and two drips
    'ch-tinkle': i => () => fat(1.35, .88, 1.9, x => { [0, .1, .19].forEach((t, k) => pop(x, t, 620 + k * 130 + i * 40, 1.2)); air(x, .26, .1, 4500, 3000, .7, { q: .9, curve: 3 }); shards(x, 81 + i, 34, .26, .9, 1900, 4300, .75, GLASS); }),
    'ch-slap': i => () => fat(.3, .88, 1.8, x => { air(x, 0, .05, 2600, 1100, 1.2, { q: .6, curve: 3, seed: i + 3 }); struck(x, 0, [820, 760][i], [[1, 1, .11], [2.43, .6, .06], [4.1, .3, .03]], 1, 1); struck(x, .018, [1240, 1310][i], WOOD, .6, .4); }),
    'ch-planks': i => () => fat(.9, .92, 2.2, x => { air(x, 0, .12, 2400, 700, 1.4, { q: .5, curve: 3, seed: i + 3 }); for (const [t, f, v] of [[0, 640, 1], [.02, 980, .8], [.21, 860, .55], [.33, 1010, .45], [.42, 1130, .35], [.49, 1240, .3], [.54, 1330, .25]]) struck(x, t, f * (1 + i * .06), [[1, 1, .13], [2.43, .6, .07], [4.1, .3, .03]], v, v); }),
    'ch-grand-piano': i => () => fat(2.3, .93, 2.6, x => { air(x, 0, .26, 2200, 600, 1.6, { q: .5, curve: 3, seed: i + 1 }); const r = dice(61 + i); for (let k = 0; k < 17; k++) struck(x, r() * .05, 210 * 1.171 ** k * (1 + r() * .05), [[1, 1, 1.5], [2.02, .8, 1], [3.05, .5, .6], [4.1, .3, .35]], .55); shards(x, 63 + i, 9, 0, .5, 480, 1200, 1, WOOD, 1); for (const [t, v] of [[1.15, 1]]) { tone(x, t, 1.05, 900 - i * 90, 640 - i * 60, v, { shape: 2, att: .001, curve: 3.4, wob: .07, wr: 13, glide: .4 }); air(x, t, .02, 3000, 2000, v, { q: 1 }); } }), // every key at once, and then the last string lets go
    'ch-boing': i => () => fat(1, .9, 1.4, x => { buzz(x, 0, .98, [150, 175][i], [215, 240][i], u => 1050 + 650 * Math.cos(TAU * (3 * u + 5.5 * u * u)), 1, { curve: 2.2, bw: 380, wob: .05, wr: 11 }); tone(x, 0, .9, 420, 520, .28, { shape: 1, wob: .16, wr: 10, curve: 2.5 }); air(x, 0, .02, 1800, 1200, .5); }),
    'ch-crystal': i => () => fat(1.7, .92, 2.3, x => { air(x, 0, .25, 4400, 2200, 1.3, { q: .85, curve: 3, seed: i + 4 }); struck(x, 0, 610 + i * 50, scaleT(IRON, 1.5), 1, 1); struck(x, .07, 880, IRON, .7, .6); shards(x, 65 + i, 30, 0, .4, 1700, 4600, .9, GLASS); shards(x, 67 + i, 30, .3, 1.1, 2200, 4800, .5, GLASS); }),
    'ch-debris': i => () => made(1.1, .8, x => { const r = dice(131 + i); for (let k = 0, t = 0; k < 13; k++) { struck(x, t, 700 + r() * 2400, [TIN, CHINA, WOOD, LID][(k + i) % 4], .9 - k * .055, .4); t += .035 + r() * .08; } }), // whatever else was on the shelf
    // people
    'ch-up': i => () => made(.6, .85, x => { whistle(x, 0, .56, [620, 540][i], [2500, 2250][i], .9, { glide: .8 }); }),
    'ch-thud': i => () => fat([.75, .85, .6][i], .92, 2, x => {
      tone(x, 0, .16, 620, 210, 1.4, { shape: 1, curve: 3 }); air(x, 0, .1, 1300, 500, 1.2, { q: .6, curve: 3, seed: i + 2 });
      if (i === 0) { tone(x, .12, .12, 1300, 2300, 1, { shape: 1, att: .02, curve: .6 }); tone(x, .27, .22, 2150, 1050, .9, { shape: 1, att: .02, curve: 1.4 }); } // a squeaky toy
      else if (i === 1) { shards(x, 23, 12, .04, .5, 760, 1500, 1.1, PIN, .8); rest(x, .55, 900, 5, .06, .85, .4, PIN); } // ten pins
      else buzz(x, .13, .4, 420, 210, u => 1500 - 700 * u, .9, { curve: 1, wob: .06, wr: 21 }); // a cushion with an opinion
    }),
    'ch-plop': i => () => made(.95, .88, x => { tone(x, 0, .11, 420, 1150, 1.3, { curve: 1.5, glide: 1.4 }); air(x, .01, .12, 1500, 600, .7, { q: 1.4, curve: 2 }); bubble(x, .13, 700, .5, .05); const y = pad(.95); say(y, .27, .16, [[0, 300 + i * 40], [1, 390]], [[0, 'm'], [1, 'u']], 9, { size: 1.35 }); say(y, .45, .3, [[0, 420], [1, 250]], [[0, 'm'], [.4, 'u'], [1, 'm']], 10, { size: 1.35 }); let z = 0; for (let k = 0; k < y.length; k++) { z += .22 * (y[k] - z); x[k] += z * 1.1; } }), // a tier with somebody in it
    'ch-skid': i => () => made(.85, .85, x => { tone(x, 0, .09, 1300, 2500, .8, { shape: 2, att: .01, curve: .5 }); tone(x, .1, .14, 1700 + i * 200, 3000, .9, { shape: 2, att: .01, curve: .5, wob: .02, wr: 40 }); whistle(x, .26, .56, 2600, 620, .8, { glide: 1.2 }); }),
    'ch-bonk': i => () => fat(.5, .9, 1.6, x => { struck(x, 0, [690, 610][i], [[1, 1, .2], [2.02, .6, .12], [3.4, .4, .05]], 1, 1); tone(x, 0, .22, [780, 700][i], [560, 500][i], .8, { shape: 1, curve: 3 }); struck(x, .1, 1050, WOOD, .3, .2); }),
    // the quiet before, the big one, and after
    'ch-hush': () => made(2.03, .8, x => { creak(x, .22, .42, 11, 17, 760, 830, .5, 5); creak(x, .88, .4, 12, 9, 820, 700, .5, 6); struck(x, 1.4, 3300, GLINT, .5); whistle(x, 1.66, .36, 2800, 900, .7, { att: .08 }); }),
    'ch-grand': () => fat(3, .94, 2.8, x => { air(x, 0, .5, 3000, 700, 1.8, { q: .5, curve: 2.6 }); struck(x, 0, 520, scaleT(IRON, 3), 1.2, 1); struck(x, .05, 742, scaleT(IRON, 2.4), 1, 1); shards(x, 101, 26, 0, .3, 900, 3600, 1.1, CHINA, .5); air(x, .3, .3, 4400, 2000, .9, { q: .85, curve: 2.5, seed: 9 }); shards(x, 103, 12, .28, .5, 650, 1900, .9, LID, .5); shards(x, 102, 95, .1, 2.6, 1800, 4800, .55, GLASS); rest(x, 1.6, 1020, 16, .13, .91, .35); }), // two seconds of crystal rain
    'ch-spoon': () => made(1.15, .85, x => { let t = 0; for (let k = 0; k < 13; k++) { struck(x, t, 2350 + (k % 3) * 60, [[1, 1, .13], [1.71, .5, .08], [2.76, .3, .05]], .95 - k * .062, .2); t += .24 * .77 ** k; } }),
    'ch-chef': () => made(1.34, .85, x => { const v = (t, l, f, m) => say(x, t, l, f, m, 7, { size: 1.05, breath: .06, rough: .04 }); v(0, .42, [[0, 185], [.5, 215], [1, 170]], [[0, 'm'], [1, 'm']]); v(.52, .15, [[0, 215], [1, 225]], [[0, 'g'], [.3, 'i'], [1, 'i']]); v(.69, .11, [[0, 200], [1, 190]], [[0, 'b'], [.4, 'i'], [1, 'd']]); v(.84, .44, [[0, 220], [1, 128]], [[0, 'd'], [.2, 'a'], [.7, 'u'], [1, 'n']]); }), // the chef, asleep through all of it
    'ch-wah': () => fat(2.15, .88, 1.3, x => { [[0, .32, 294], [.36, .32, 277], [.72, .32, 262], [1.08, 1.02, 247]].forEach(([t, len, f], k) => buzz(x, t, len, f * .97, k < 3 ? f : f * .9, u => k < 3 ? 520 + 1000 * Math.sin(Math.PI * u) : 700 + 480 * Math.sin(TAU * 4.5 * u), 1, { att: .03, curve: k < 3 ? .5 : 1.3, wob: k < 3 ? 0 : .035, wr: 5, bw: 420 })); }),
    'ch-tada': () => fat(1.5, .9, 1.6, x => { for (const [t, len] of [[0, .13], [.2, 1.1]]) [392, 494, 587, 784].forEach((f, k) => buzz(x, t, len, f * .985, f, u => 1100 + 700 * Math.min(1, u * 6), .5, { att: .015, curve: t ? 1 : .3, bw: 900, wob: t ? .006 : 0, wr: 5.5 + k * .2 })); air(x, .2, 1.25, 4600, 3800, .8, { q: 1, curve: 3, kind: 'h' }); }),
    'ch-hinge': () => made(1.35, .85, x => { creak(x, 0, 1.3, 16, 95, 560, 1700, .9, 8); }),
    'ch-whump': () => fat(1, .94, 2.8, x => { air(x, 0, .3, 1500, 420, 2, { q: .5, curve: 2.6 }); struck(x, 0, 430, scaleT(WOOD, 2.6), 1.6, 1.5); struck(x, .004, 690, scaleT(WOOD, 2), 1, 1); air(x, .1, .85, 1100, 650, .6, { q: .7, att: .1, curve: 2.4, seed: 4 }); shards(x, 7, 6, .3, .4, 900, 1700, .3, WOOD, .3); }), // flat as a pancake, and the dust
    // once in a while, from somewhere off stage
    'ch-cat': () => made(.85, .9, x => { say(x, 0, .8, [[0, 480], [.25, 900], [.6, 820], [1, 430]], [[0, 'i'], [.25, 'e'], [.5, 'a'], [.8, 'a'], [1, 'u']], 6, { size: 1.35, rough: .12, wob: .04, wr: 23, breath: .1 }); }),
    'ch-honk': () => fat(.62, .9, 1.7, x => { buzz(x, 0, .17, 330, 345, () => 1150, 1, { bw: 500, curve: .3 }); buzz(x, .25, .34, 300, 262, () => 1000, 1, { bw: 500, curve: .8 }); }),
    'ch-cuckoo': () => made(.85, .85, x => { for (const [t, f] of [[0, 1190], [.36, 945]]) { tone(x, t, .3, f, f * .985, 1, { shape: 1, att: .02, curve: 1.4 }); air(x, t, .1, f, f, .5, { q: 4, curve: 2 }); } struck(x, .72, 1500, WOOD, .3, .3); }),
    // the bill
    'ch-key': () => made(.2, .85, x => { struck(x, 0, 1500, [[1, 1, .03], [2.4, .8, .025], [3.1, .5, .02]], 1, 1.4); struck(x, .045, 900, WOOD, .7, .8); struck(x, .05, 2600, TIN, .35); }),
    'ch-till': () => made(1.35, .9, x => { struck(x, 0, 760, WOOD, 1, 1.2); shards(x, 5, 12, 0, .13, 1500, 3800, .5, TIN, .3); air(x, .03, .14, 1300, 2600, .5, { q: 1.4, att: .05, curve: 1 }); for (const [t, v] of [[.2, 1], [.29, .8]]) struck(x, t, 2093, [[1, 1, .9], [2.01, .3, .4], [2.76, .4, .3]], v, .4); shards(x, 6, 10, .34, .45, 2600, 4300, .3, GLASS); }),
    'ch-stamp': () => fat(.4, .93, 2.4, x => { air(x, 0, .09, 1700, 600, 1.8, { q: .5, curve: 2.5 }); struck(x, 0, 470, scaleT(WOOD, 1.6), 1.3, 1.2); struck(x, .003, 820, WOOD, .7, .5); air(x, .2, .12, 1500, 2300, .18, { q: 3, att: .05, curve: 1 }); }) // and the ink lets go
  };

  /* ---------- the band holds its breath ---------- */
  const GONE = .9; let until = -1, seen = -1, crash = -9, alive = false, desk = null, last = {}, panel = { k: -1, t: -9 };
  // The desk's own clock. A tape has none, so there everything plays plain. A tape that wants the whole effect sends its time along as o.clock.
  const clock = o => { const c = !(o && num(o.clock)) && globalThis.Music && globalThis.Music.context, t = o && num(o.clock) ? o.clock : c ? c.currentTime : NaN; if (seen > t + 1) { until = crash = -1; desk = null; last = {}; } if (t >= 0) seen = t; return t; }; // a new loudspeaker starts its clock again
  // Keep the band away for so many more seconds. Anything else that dips the tune meanwhile (a voice, a guard) used to let it back in, so while a chain runs its dip gives way to this one.
  // In the game each dip is short and `follow` keeps renewing it for as long as the chain runs, so the tune is back at once when somebody walks out, or is caught, in the middle of it. A tape has no `follow`, and gets the whole dip.
  function away(S, o, secs, end) {
    const t = clock(o); if (!(t >= 0)) return S.duck(GONE, secs); crash = t; if (alive && !end) secs = Math.min(secs, .6); until = end ? t + secs : Math.max(until, t + secs); const D = desk = Object.getPrototypeOf(S);
    if (!D.chaosDuck && D.duck) { const was = D.chaosDuck = D.duck; D.duck = (v, s) => { clock(); const left = until - seen; return left > .05 ? was(GONE, left) : was(v, s); }; }
    (D.chaosDuck || S.duck)(GONE, until - t);
  }
  /* ---------- how each is played ---------- */
  const HOLD = 1.3, place = o => clamp(Math.round(o.n) || 1, 1, 12), grown = o => place(o) - 1;
  // vol: one number, or one for each version of the sound, so that they are equally loud on a phone: test/loudness.js
  const put = (S, o, key, n, vol, q = {}) => { const i = n && turn(key, n); S.buf(n ? key + i : key, n ? N[key](i) : N[key], q.at || 0, (vol[i] ?? vol) * (o.soft || 1) * (1 + grown(o) * .02), { rate: (q.rate || 1) * (1 + grown(o) * .01), wet: q.wet ?? .06 + grown(o) * .012 }); };
  const tell = (key, vol) => (S, o) => { away(S, o, HOLD + (o.at || 0)); put(S, o, key, 2, vol); };
  const land = (key, vol, secs = HOLD) => (S, o) => { away(S, o, secs); put(S, o, key, 2, vol); const n = place(o); if (n > 3) put(S, o, 'ch-debris', 2, .1 + n * .025, { at: .3, rate: 1.1 }); if (n > 7) put(S, o, 'ch-debris', 2, .1 + n * .02, { at: .75, rate: .85 }); }; // the longer it goes on, the more comes down with it
  const plain = (key, n, vol, secs = HOLD) => (S, o) => { away(S, o, secs); put(S, o, key, n, vol); }, timed = (key, n, vol, secs = HOLD) => (S, o) => { away(S, o, secs); put(S, { ...o, n: 1 }, key, n, vol); }; // timed: made to fit something on the screen, so it never speeds up
  const fx = {
    'ch-scratch': (S, o) => { away(S, o, HOLD); S.buf('ch-scratch', N['ch-scratch'], 0, .47, { wet: .05 }); },
    'ch-tell-chandelier': tell('ch-rope', [.78, .77]), 'ch-tell-trolley': tell('ch-cutlery', [.65, .64]), 'ch-tell-cake': tell('ch-lean', .88), 'ch-tell-champagne': tell('ch-fizz', [.52, .5]), 'ch-tell-screens': tell('ch-teeter', [.87, .74]), 'ch-tell-piano': tell('ch-brake', [.29, .3]), 'ch-tell-jelly': tell('ch-wubble', [.79, .76]), 'ch-tell-waiter': tell('ch-chinks', .84),
    'ch-hit-chandelier': land('ch-crystal', [.44, .45]), 'ch-hit-trolley': land('ch-lids', [.34, .45], 1.6), 'ch-hit-cake': land('ch-splat', .44), 'ch-hit-champagne': land('ch-tinkle', [.41, .36]), 'ch-hit-screens': land('ch-planks', [.78, .84]), 'ch-hit-piano': land('ch-grand-piano', [.42, .4], 2.1), 'ch-hit-jelly': land('ch-boing', [.54, .56]), 'ch-hit-waiter': land('ch-smash', [.32, .4]),
    'ch-roll-trolley': plain('ch-casters', 2, [.81, .74], 1.7), 'ch-roll-piano': plain('ch-rumble', 2, [.62, .58], 2.6), 'ch-hoop': plain('ch-hoop', 2, [.82, .8]),
    'ch-clang': (S, o) => { away(S, o, HOLD); put(S, o, 'ch-debris', 2, 1.05, { rate: 1.15 }); }, // a trolley off a wall
    'ch-up': timed('ch-up', 2, .29), 'ch-thud': plain('ch-thud', 3, [.25, .4, .42]), 'ch-hat': plain('ch-plop', 2, [.72, .63], 1.6), 'ch-slip': plain('ch-skid', 2, [.27, .26]), 'ch-boing': plain('ch-boing', 2, [.46, .48]), 'ch-ouch': plain('ch-bonk', 2, [.86, .85]),
    'ch-hush': timed('ch-hush', 0, .33, 2.3), 'ch-big': (S, o) => { away(S, o, 4); S.buf('ch-grand', N['ch-grand'], 0, .43, { wet: .3 }); }, 'ch-ting': timed('ch-spoon', 0, .93, 1.8), 'ch-mutter': (S, o) => { away(S, o, 2.8); S.buf('ch-chef', N['ch-chef'], 0, 1.02, { wet: .1 }); S.buf('snore', N.snore, 1.45, 1, { wet: .1 }); },
    'ch-end': (S, o) => { const big = o.n >= 5; away(S, o, big ? 1.35 : 2, true); S.buf(big ? 'ch-tada' : 'ch-wah', N[big ? 'ch-tada' : 'ch-wah'], .05, big ? .42 : .48, { wet: .15 }); if (big) S.hit('crash', .25, .4); },
    'ch-door0': timed('ch-hinge', 0, .66, 1.6), 'ch-door1': timed('ch-whump', 0, .75),
    'ch-cat': timed('ch-cat', 0, .51), 'ch-honk': timed('ch-honk', 0, .38), 'ch-cuckoo': timed('ch-cuckoo', 0, .36),
    'ch-line': (S, o) => { S.duck(.75, .4); S.buf('ch-key', N['ch-key'], 0, 1.35, { wet: .08, rate: .9 + clamp(num(o.k) ? o.k : 0, 0, 14) * .05 }); }, 'ch-total': S => { S.duck(.6, .9); S.buf('ch-till', N['ch-till'], 0, .72, { wet: .15 }); }, 'ch-stamp': S => { S.duck(.7, .5); S.buf('ch-stamp', N['ch-stamp'], 0, 1.19, { wet: .12 }); }
  };
  for (let k = 0; k < 6; k++) fx['ch-fall' + k] = (S, o) => { away(S, o, HOLD); S.buf('ch-slap' + k % 2, N['ch-slap'](k % 2), 0, (1.03 + k * .05) * (o.soft || 1), { wet: .08, rate: .82 * 1.09 ** k }); }; // six screens, six steps up
  for (let k = 0; k < 3; k++) fx['ch-pop' + k] = (S, o) => { away(S, o, HOLD); S.buf('ch-cork' + k, N['ch-cork'](k), 0, 1.05 * (o.soft || 1), { wet: .12 }); };
  noises['ch-cork'] = i => () => fat(.13, .9, 1.7, x => pop(x, 0, 560 + i * 130, 1));

  /* ---------- the floor's own events, whichever building it is in ---------- */
  const GAGS = ['ch-cat', 'ch-honk', 'ch-cuckoo']; let gag = false, pops = 0;
  // [effect, options, voice cue, sort of sound]. h lands, t warns, r is anything in between.
  function heard(e, run, thief) {
    const t = e.type, w = [e, e.g, run].find(p => p && num(p.x)), o = { who: thief, n: num(e.n) ? e.n : 1, ...(w ? { x: w.x } : {}), ...(num(e.clock) ? { clock: e.clock } : {}) }, kind = KINDS.includes(e.kind) ? e.kind : 'waiter', k = clamp(Math.round(num(e.k) ? e.k : 0), 0, 5);
    if (t === 'chaosTell') return ['ch-tell-' + kind, o, '', 't']; if (t === 'chaosHit') return ['ch-hit-' + kind, o, '', 'h']; if (t === 'chaosRoll') return [e.kind === 'hoop' ? 'ch-hoop' : e.kind === 'piano' ? 'ch-roll-piano' : 'ch-roll-trolley', o, '', 't'];
    if (t === 'chaosFall') { const c = clock(o), row = k === 0 || !(c >= 0) || k === panel.k + 1 && c - panel.t < .5; if (!row || e.kind === 'trolley') return ['ch-clang', o, '', 'r']; panel = { k, t: c }; return ['ch-fall' + k, o, '', 'f']; } // the next screen in a row, or else a trolley off a wall
    if (t === 'chaosPop') return ['ch-pop' + pops++ % 3, o, '', 'p']; if (t === 'chaosDoor') return [k ? 'ch-door1' : 'ch-door0', o, '', k ? 'h' : 't']; if (t === 'chaosOuch') return ['ch-ouch', o, 'hurt', 'b']; if (t === 'chaosSlip') return ['ch-slip', o, e.g ? '' : 'phew', 'r'];
    return { chaosBowl: ['ch-up', o, '', 'u'], chaosThud: ['ch-thud', o, '', 'b'], chaosHat: ['ch-hat', o, '', 'b'], chaosBoing: ['ch-boing', o, '', 'b'], chaosHush: ['ch-hush', o], chaosBig: ['ch-big', o, '', 'h'], chaosTing: ['ch-ting', o], chaosMutter: ['ch-mutter', o], chaosEnd: ['ch-end', o] }[t] || null;
  }
  // Two alike within an eighth of a second make mud: the later one steps back. A warning steps back from a crash for longer, and everything from an alarm that somebody has to act on.
  function manners(sort, t) { let soft = 1; if (sort) { if (t - last[sort] < .12) soft = .55; if (sort === 't' && t - last.h < .35 || 'rp'.includes(sort) && t - last.h < .12) soft = Math.min(soft, .55); if (t - last.a < .5) soft = Math.min(soft, .6); if (t >= 0) last[sort] = t; } return soft; }
  const ALARM = new Set(['spotted', 'backup', 'search', 'wake', 'bark', 'growl', 'lit', 'camera']), START = new Set(['chaosTell', 'chaosBoing', 'chaosBowl', 'chaosHat']), two = ['ch-rope', 'ch-cutlery', 'ch-chinks', 'ch-lean', 'ch-fizz', 'ch-teeter', 'ch-brake', 'ch-smash', 'ch-lids', 'ch-splat', 'ch-tinkle', 'ch-slap', 'ch-planks', 'ch-crystal', 'ch-boing', 'ch-debris', 'ch-casters', 'ch-rumble', 'ch-grand-piano', 'ch-up', 'ch-plop', 'ch-skid', 'ch-bonk', 'ch-hoop', 'ch-wubble'], three = ['ch-thud', 'ch-cork'], one = ['ch-hush', 'ch-grand', 'ch-honk', 'ch-cat', 'ch-cuckoo', 'ch-wah', 'ch-tada', 'ch-spoon', 'ch-chef', 'ch-hinge', 'ch-whump', 'ch-key', 'ch-till', 'ch-stamp'], E = Effects, was = E.event, need = E.needs, follow = E.follow;
  // 71 recordings, over four seconds' work and 9 MB, wanted in about one hotel run in three and nowhere else. So they are a list of their own, under the name of a place nobody can visit, and `follow` asks for them.
  const M = globalThis.Music; if (M && M.SONGS && !M.SONGS.chaos) Object.defineProperty(M.SONGS, 'chaos', { value: M.SONGS.hotel }); // not enumerable: it isn't a tune
  E.needs = (p, thief) => p !== 'chaos' ? need(p, thief) : [['ch-scratch', noises['ch-scratch']], ...two.flatMap(k => [0, 1].map(i => [k + i, noises[k](i)])), ...three.flatMap(k => [0, 1, 2].map(i => [k + i, noises[k](i)])), ...one.map(k => [k, noises[k]])]; // made ahead, off the page where the browser can
  // The deepest dip there is leaves a tenth of the tune, faintly there. While the chain runs the band is stopped altogether, as the moonlit floor stops it, and the dip under it brings the tune back gently.
  if (M && M.hush) { const hush = M.hush; M.hush = (v, left) => hush.call(M, !!v || alive, left); }
  let heist = null, ask = 0, asked = false;
  if (follow) E.follow = (Music, run, mode, thief, dt) => {
    follow(Music, run, mode, thief, dt);
    try {
      const F = run && run.floor, on = !!(F && F.chaos && F.chaos.chain && mode === 'play'), X = globalThis.Chaos; if (run !== heist) { heist = run; ask = 5; asked = false; } // not in the busy first seconds of a run
      if (run && mode === 'play' && X && X.at && run.f <= X.at(run) && ((ask -= dt || 0) <= 0 || F.chaos && !asked)) { ask = 5; asked = true; if (Music.warm) Music.warm('chaos'); } // asked again now and then, in case the helper thread was lost; what is already made isn't made twice
      // Nothing but slapstick from the first accident to the last. If somebody is after you and nothing has fallen for a while, the chase comes back.
      const t = clock(), was = alive; alive = on && F.chaos.chain.n > 0 && !(run.hunted && t - crash > 1.3); if (alive && desk && desk.chaosDuck && until - t < .3) { until = t + .6; desk.chaosDuck(GONE, .6); } if (was && !on) until = -1;
    } catch { /* nor a late one */ }
  };
  E.event = (Music, e, run, thief) => {
    if (!e || typeof e.type !== 'string' || !e.type.startsWith('chaos')) { if (e && ALARM.has(e.type)) last.a = clock(e); return was(Music, e, run, thief); }
    try {
      const s = heard(e, run, thief); if (!s) return; const [name, o, cue, sort] = s, first = e.n === 1 && START.has(e.type), t = clock(o); o.soft = manners(sort, t); if (first) { gag = false; Music.play('ch-scratch', o); o.at = e.type === 'chaosTell' ? .2 : e.type === 'chaosBowl' ? .06 : .14; } // the needle first
      Music.play(name, o); const v = cue ? Voices.cue(cue, o, e, run, thief) : null; if (v) Music.play('voice', v); if (e.lost) Music.play('lost', { at: .3 });
      if (!gag && e.n > 2 && (e.type === 'chaosHit' || e.type === 'chaosBowl')) { const h = hash(Math.round(e.n) + ':' + Math.round(num(e.x) ? e.x : 0)); if (h % 5 === 0) { gag = true; Music.play(GAGS[(h >>> 8) % 3], { ...o, n: 1, soft: 1, at: .62 }); } } // once a chain at most, and always the same for the same accident
    } catch { /* a missing sound must never stop the game */ }
  };
  return { id: 'chaos', noises, fx, early: ['ch-scratch'] };
});
