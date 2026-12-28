// Every sound that isn't music: thieves, guards, dogs, owners, loot, gadgets, bosses and the hum of each building.
// FX is the list. event() turns what happened in the game into sounds. follow() listens to who is near you. Nothing here is needed to play.
const makeEffects = function (root) {
'use strict';
const { SR, TAU, clamp, dice, hash, pad, level, ends, tone, air, struck, bubble, scaleT, BELL, WOOD, TIN, IRON } = root.Band;
const made = (len, peak, f) => { const x = pad(len); f(x); return level(ends(x, .001, .015), peak); };
const turns = {}, turn = (k, n) => turns[k] = ((turns[k] ?? -1) + 1) % n; // the next of n variants

// ---- voices. A buzz pushed through the shape of a mouth: v is a list of [when 0..1, vowel], f of [when, pitch].
const MOUTH = { a: [740, 1150, 2500, 1], e: [530, 1840, 2500, .9], i: [310, 2200, 2950, .7], o: [560, 880, 2400, 1], u: [340, 850, 2250, .8], uh: [630, 1190, 2400, .9], m: [260, 1050, 2200, .35], r: [480, 1100, 1550, .8] };
const along = (list, u) => { let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)]; return [a[1], b[1], b === a ? 0 : clamp((u - a[0]) / (b[0] - a[0] || 1), 0, 1)]; };
function say(x, t, len, f, v, vol, o = {}) {
  const s = Math.floor(t * SR), n = Math.min(Math.floor(len * SR), x.length - s), st = [0, 0, 0, 0, 0, 0], r = dice(o.seed || 5), size = o.size || 1, co = []; let p = 0, last = 0, amp = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (i % 32 === 0) { const [a, b, k] = along(v, u), A = MOUTH[a], B = MOUTH[b], q = k * k * (3 - 2 * k); amp = A[3] + (B[3] - A[3]) * q; for (let j = 0; j < 3; j++) { const w = (A[j] + (B[j] - A[j]) * q) * size, rr = Math.exp(-Math.PI * [90, 120, 190][j] / SR); co[j] = [2 * rr * Math.cos(TAU * Math.min(w, 6000) / SR), rr * rr, (1 - rr) * [1, .75, .45][j]]; } }
    const [a, b, k] = along(f, u), hz = a * (b / a) ** k * (1 + (o.wob || 0) * Math.sin(TAU * (o.wr || 6) * i / SR) + (o.rough || 0) * (r() - .5)); p = (p + hz / SR) % 1;
    const saw = (p < .4 ? Math.sin(Math.PI * p / .4) ** 2 : 0), src = (saw - last) * 9 + (r() * 2 - 1) * (o.breath || .03); last = saw; let y = 0;
    for (let j = 0; j < 3; j++) { const c = co[j], z = src * c[2] + c[0] * st[j * 2] - c[1] * st[j * 2 + 1]; st[j * 2 + 1] = st[j * 2]; st[j * 2] = z; y += z; }
    x[s + i] += y * amp * vol * Math.min(1, i / (SR * (o.att || .015))) * Math.min(1, (n - i) / (SR * .04)) * (o.trem ? .55 + .45 * Math.sin(TAU * o.trem * i / SR) : 1);
  }
  return x;
}
const voice = (len, f, v, o = {}) => () => made(len + .02, .8, x => { say(x, 0, len, f, v, 6, o); });
// Each building's guards have their own pitch, so you learn who is coming.
const GUARD = { hotel: 128, museum: 104, factory: 158, ship: 112, theatre: 172 };
const GRUNT = {
  huh: (f, z) => voice(.26, [[0, f], [.4, f * .95], [1, f * 1.7]], [[0, 'uh'], [.6, 'uh'], [1, 'a']], { breath: .12, size: z }),
  hm: (f, z) => voice(.42, [[0, f * 1.1], [.5, f * 1.25], [1, f * .85]], [[0, 'm'], [1, 'm']], { size: z }),
  oi: (f, z) => voice(.3, [[0, f * 1.5], [.4, f * 2], [1, f * 1.5]], [[0, 'o'], [.45, 'o'], [.8, 'i'], [1, 'i']], { rough: .05, size: z }),
  oh: (f, z) => voice(.34, [[0, f * 1.6], [.3, f * 1.5], [1, f * .8]], [[0, 'o'], [.7, 'uh'], [1, 'u']], { size: z }), // hit by something
  ah: (f, z) => voice(.5, [[0, f], [.4, f * 1.35], [1, f]], [[0, 'uh'], [.3, 'a'], [1, 'a']], { size: z, breath: .08 }), // admiring a statue
  mutter: (f, z) => voice(.55, [[0, f], [.2, f * 1.1], [.5, f * .9], [.7, f], [1, f * .75]], [[0, 'm'], [.2, 'uh'], [.35, 'm'], [.5, 'r'], [.7, 'm'], [.8, 'uh'], [1, 'm']], { size: z })
};
const gruntId = (what, p, g) => `g-${what}-${p}-${g}`, gruntOf = (what, p, g) => GRUNT[what]((GUARD[p] || 128) * (g === 'chief' ? .74 : g === 'dozy' ? .88 : 1), g === 'chief' ? .9 : p === 'factory' ? 1.12 : 1);
const grunt = (S, what, o, vol) => { const g = o.who === 'chief' || o.who === 'dozy' ? o.who : ''; S.buf(gruntId(what, S.place, g), gruntOf(what, S.place, g), o.after || 0, vol, { wet: .25, rate: 1 + (turn('g' + what, 3) - 1) * .05 }); };

// ---- owners: what they shout when they wake.
const SHOUT = {
  chef: voice(.5, [[0, 260], [.4, 420], [1, 300]], [[0, 'm'], [.15, 'a'], [.45, 'i'], [.6, 'i'], [1, 'i']], { rough: .05 }),
  singer: voice(.95, [[0, 620], [.3, 880], [1, 880]], [[0, 'i'], [.3, 'a'], [1, 'a']], { wob: .02, wr: 6.2, breath: .02 }),
  butler: voice(.4, [[0, 150], [.4, 130], [.5, 190], [1, 170]], [[0, 'uh'], [.4, 'uh'], [.5, 'e'], [1, 'm']], { breath: .1 }),
  mummy: voice(.95, [[0, 90], [.4, 120], [1, 78]], [[0, 'm'], [.3, 'r'], [.6, 'uh'], [1, 'o']], { rough: .12, breath: .2 }),
  rex: voice(.85, [[0, 210], [.3, 330], [1, 120]], [[0, 'r'], [.25, 'a'], [.7, 'a'], [1, 'o']], { rough: .5, breath: .5, size: .85, trem: 27 }),
  knight: () => made(.6, .8, x => { for (const [t, f] of [[0, 610], [.09, 480], [.2, 690], [.27, 420]]) struck(x, t, f, IRON, 1, .7); say(x, .05, .4, [[0, 130], [1, 95]], [[0, 'o'], [1, 'o']], 4, { size: .7 }); }),
  king: voice(.55, [[0, 210], [.45, 330], [1, 240]], [[0, 'm'], [.2, 'i'], [.4, 'r'], [.6, 'a'], [1, 'u']], { rough: .04 }),
  bear: voice(.6, [[0, 120], [.5, 165], [1, 100]], [[0, 'm'], [.3, 'o'], [.6, 'uh'], [1, 'o']], { rough: .25, breath: .2, size: .85 }),
  jack: () => made(.7, .8, x => { tone(x, 0, .65, 330, 700, .8, { shape: 1, wob: .28, wr: 15, curve: 2.4 }); struck(x, 0, 900, TIN, .5, .5); }),
  duck: () => made(.55, .8, x => { for (const t of [0, .24]) say(x, t, .22, [[0, 420], [.3, 560], [1, 360]], [[0, 'e'], [.5, 'a'], [1, 'a']], 7, { rough: .15, size: 1.25 }); }),
  captain: voice(.6, [[0, 170], [.3, 270], [1, 180]], [[0, 'm'], [.15, 'i'], [.45, 'u'], [.7, 'i'], [1, 'i']], { rough: .1 }),
  pirate: voice(1.1, [[0, 330], [.5, 560], [1, 380]], [[0, 'u'], [.5, 'o'], [1, 'u']], { wob: .03, wr: 5, breath: .25 }),
  walrus: () => made(.6, .8, x => { for (const t of [0, .28]) say(x, t, .24, [[0, 190], [.3, 250], [1, 150]], [[0, 'a'], [.6, 'a'], [1, 'r']], 7, { rough: .4, breath: .4, size: .85 }); }),
  panto: voice(.95, [[0, 640], [.2, 780], [1, 330]], [[0, 'e'], [.4, 'e'], [1, 'uh']], { trem: 13, breath: .15 }),
  ballerina: voice(.55, [[0, 420], [.3, 640], [1, 480]], [[0, 'm'], [.2, 'o'], [.5, 'i'], [.8, 'u'], [1, 'u']], {}),
  magician: voice(.6, [[0, 190], [.3, 240], [.6, 220], [1, 380]], [[0, 'a'], [.25, 'r'], [.4, 'a'], [.6, 'a'], [.8, 'o'], [1, 'o']], {}),
  lady: voice(.8, [[0, 700], [.25, 1040], [1, 860]], [[0, 'e'], [.2, 'a'], [1, 'a']], { rough: .06, wob: .02, breath: .1 })
};
const SNORE = { mummy: .8, rex: .62, bear: .66, duck: 1.5, singer: 1.45, ballerina: 1.5, jack: 1.3, walrus: .68, knight: .8 };

// ---- dogs, by building: a terrier, a big museum hound, a wind-up tin dog, a sea dog and a poodle.
const DOG = { hotel: [330, 1.15], museum: [190, .85], factory: [520, 1.3], ship: [230, .95], theatre: [560, 1.45] };
const BARK = p => () => { const [f, z] = DOG[p] || DOG.hotel; return made(p === 'theatre' ? .3 : .26, .8, x => {
  for (const t of p === 'theatre' ? [0, .15] : [0]) say(x, t, .15, [[0, f * .8], [.3, f * 1.35], [1, f * .6]], [[0, 'r'], [.3, 'a'], [1, 'o']], 7, { rough: .3, breath: .45, size: z });
  if (p === 'factory') { struck(x, .004, 1150, TIN, .5, .4); struck(x, .13, 1500, TIN, .25, .3); } }); };

// ---- small noises, each worked out once
const N = {
  coin: i => () => made(.4, .7, x => { const f = [2350, 2620, 2090][i]; struck(x, 0, f, [[1, 1, .28], [1.52, .6, .2], [2.63, .3, .1]], 1, .25); struck(x, .055, f * 1.12, [[1, .6, .22], [1.52, .4, .15]], 1); }),
  cloth: i => () => made(.14, .7, x => air(x, 0, .13, [900, 1200, 1050][i], [2200, 1800, 2600][i], 1, { att: .02, q: .7, curve: 3 })),
  whoosh: () => made(.34, .7, x => { air(x, 0, .33, 500, 2600, 1, { att: .1, q: 1.3, curve: 2 }); }),
  fall: () => made(.4, .7, x => air(x, 0, .38, 2600, 420, 1, { att: .05, q: 1.6, curve: 2 })),
  thump: () => made(.24, .85, x => { tone(x, 0, .2, 420, 150, .7, { curve: 4, shape: 1 }); air(x, 0, .1, 1300, 650, 1.1, { q: .8, curve: 3 }); struck(x, 0, 620, WOOD, .7, .4); }),
  boing: () => made(.5, .7, x => tone(x, 0, .48, 190, 520, 1, { shape: 1, wob: .2, wr: 17, curve: 3.4 })),
  bonk: () => made(.3, .8, x => { struck(x, 0, 430, [[1, 1, .16], [2.3, .5, .08], [3.9, .25, .05]], 1, .8); tone(x, 0, .16, 320, 130, .7, { shape: 1, curve: 5 }); }),
  glass: () => made(.6, .7, x => { air(x, 0, .1, 4200, 3000, .7, { kind: 'h' }); const r = dice(8); for (let i = 0; i < 13; i++) struck(x, r() ** 1.6 * .38, 1900 + r() * 2600, [[1, 1, .13], [1.63, .5, .08]], .5 - i * .025); }),
  crash: () => made(.75, .8, x => { tone(x, 0, .2, 240, 80, .9, { shape: 1 }); air(x, 0, .3, 1500, 600, 1, { q: .7 }); const r = dice(18); for (let i = 0; i < 9; i++) struck(x, r() * .42, 500 + r() * 1500, i % 2 ? TIN : WOOD, .7 - i * .05, .4); }),
  splat: () => made(.4, .8, x => { air(x, 0, .16, 700, 1300, 1, { q: 1.6 }); for (let i = 0; i < 5; i++) bubble(x, .07 + i * .05, 380 + i * 70, .5 - i * .07, .05); }),
  splash: () => made(.8, .75, x => { air(x, 0, .7, 2300, 700, 1, { att: .02, q: .5, curve: 3.5 }); for (let i = 0; i < 6; i++) bubble(x, .16 + i * .08, 400 + (i * 137) % 360, .35, .07); }),
  wave: () => made(1.3, .7, x => { air(x, 0, 1.28, 600, 1500, 1, { att: .5, q: .5, curve: 1.8 }); }),
  puff: () => made(.55, .8, x => { air(x, 0, .5, 1700, 380, 1, { q: .6, curve: 4 }); tone(x, 0, .2, 300, 90, .7, { shape: 1 }); }),
  paper: () => made(.4, .7, x => { const r = dice(33); for (let i = 0; i < 9; i++) air(x, i * .035 + r() * .02, .05, 2600 + r() * 1800, 3600, .5 + r() * .5, { q: .8, seed: i + 2 }); }),
  rip: () => made(.34, .7, x => { const r = dice(44); for (let i = 0; i < 22; i++) air(x, i * .014, .02, 1500 + i * 90, 1900 + i * 90, .5 + r() * .5, { q: .9, seed: i + 9 }); }),
  zap: () => made(.4, .65, x => { tone(x, 0, .36, 1500, 210, .8, { shape: 2, wob: .12, wr: 47, curve: 3 }); air(x, 0, .2, 4000, 1800, .5); }),
  hum: () => made(1.4, .6, x => { tone(x, 0, 1.38, 210, 470, 1, { shape: 1, att: .2, curve: 1, wob: .01, wr: 9 }); tone(x, 0, 1.38, 213, 476, .6, { shape: 1, att: .2, curve: 1 }); }),
  switch: () => made(.12, .8, x => { struck(x, 0, 760, TIN, .8, .8); struck(x, .045, 1150, WOOD, .6, .5); }),
  down: () => made(.8, .6, x => { tone(x, 0, .75, 520, 130, 1, { shape: 1, curve: 2.5 }); }),
  click: () => made(.06, .7, x => struck(x, 0, 1650, [[1, 1, .02], [1.7, .5, .012]], 1, .6)),
  safe: () => made(.7, .8, x => { struck(x, 0, 720, IRON, .9, .9); struck(x, .1, 390, scaleT(IRON, 1.4), 1, .6); air(x, .2, .4, 800, 1200, .25, { q: 3, att: .1 }); }),
  creak: () => made(.7, .6, x => { for (let i = 0; i < 16; i++) struck(x, i * .04 + (i * i % 5) * .003, 380 + Math.sin(i * .35) * 150, [[1, .5, .05], [2.6, .4, .03], [4.1, .2, .02]], .4 + .3 * Math.sin(i / 16 * Math.PI)); }),
  clank: () => made(.8, .8, x => { struck(x, 0, 340, scaleT(IRON, 2), 1, 1); struck(x, .03, 610, IRON, .6); }),
  gears: () => made(.9, .7, x => { for (let i = 0; i < 9; i++) struck(x, i * .09, i % 2 ? 540 : 700, IRON, .5, .6); tone(x, 0, .85, 170, 300, .5, { shape: 2, curve: 1 }); }),
  bones: () => made(.8, .75, x => { const r = dice(12); for (let i = 0; i < 12; i++) struck(x, i * .055 + r() * .02, 520 + r() * 900, WOOD, .8, .4); }),
  deep: () => made(1.1, .8, x => { say(x, 0, 1.05, [[0, 85], [.5, 130], [1, 70]], [[0, 'o'], [.5, 'a'], [1, 'u']], 6, { rough: .4, breath: .5, size: .7, att: .12 }); for (let i = 0; i < 7; i++) bubble(x, .1 + i * .12, 260 + (i * 97) % 240, .25, .09); }),
  boo: () => made(1, .65, x => { for (let i = 0; i < 3; i++) say(x, i * .02, .9, [[0, 125 + i * 44], [1, 100 + i * 36]], [[0, 'u'], [1, 'u']], 2, { breath: .15, seed: i + 5, att: .08 }); air(x, .1, .7, 5200, 4800, .22, { att: .2 }); }),
  claps: () => made(1.3, .65, x => { const r = dice(77); for (let i = 0; i < 64; i++) air(x, r() * 1.18, .018, 1100 + r() * 1100, 1000, .35 + r() * .5, { q: 1.6, seed: i + 1 }); }),
  whistle: () => made(.75, .6, x => { for (const t of [0, .26]) { const l = t ? .46 : .17; tone(x, t, l, 2050, 2110, .8, { wob: .035, wr: 29, curve: .8, att: .015 }); tone(x, t, l, 2210, 2270, .35, { wob: .035, wr: 31, curve: .8, att: .015 }); air(x, t, l, 2300, 2300, .2, { att: .015, curve: 1 }); } }), // the pea in a watchman's whistle
  rattle: () => made(.6, .7, x => { for (let i = 0; i < 17; i++) struck(x, i * .032, i % 2 ? 1250 : 980, WOOD, .6 + (i % 4 === 0 ? .3 : 0), .8); struck(x, .02, 1700, TIN, .3); }),
  bosun: () => made(.95, .55, x => { tone(x, 0, .3, 1450, 1460, .8, { curve: .4, att: .03 }); tone(x, .28, .14, 1460, 2250, .8, { curve: .3, att: .01 }); tone(x, .4, .5, 2250, 2230, .9, { wob: .012, wr: 13, curve: 1.6, att: .01 }); air(x, 0, .9, 2300, 2500, .08, { att: .05, curve: .5 }); }),
  shh: () => made(.5, .7, x => { air(x, 0, .48, 2700, 3300, 1, { q: 1, att: .06, curve: 1.6 }); air(x, 0, .4, 4600, 5000, .4, { att: .06, curve: 1.6 }); }),
  deskbell: () => made(1, .65, x => { for (const [t, v] of [[0, 1], [.16, .8], [.32, 1]]) struck(x, t, 2093, [[1, 1, .7], [2.74, .35, .3], [5.1, .12, .12]], v, .35); }),
  clockbell: () => made(.5, .6, x => { for (let i = 0; i < 11; i++) struck(x, i * .042, i % 2 ? 1720 : 1940, [[1, 1, .09], [2.7, .5, .05]], .8, .4); }),
  growl: () => made(.7, .8, x => { say(x, 0, .68, [[0, 105], [.5, 135], [1, 98]], [[0, 'r'], [.5, 'a'], [1, 'r']], 6, { rough: .7, breath: 1, trem: 24, att: .1, size: 1.25 }); }),
  sniff: i => () => made(.42, .6, x => { for (const t of [[0, .15, .25], [0, .19], [.02, .13, .22, .31]][i]) air(x, t, .08, 1500, 2700, .8, { att: .025, q: 1.1, curve: 2 }); }),
  tinwind: () => made(.45, .6, x => { for (let i = 0; i < 10; i++) struck(x, i * .042, 1500 + i * 45, TIN, .5, .5); }),
  snore: () => made(1.25, .6, x => { say(x, 0, .62, [[0, 80], [1, 98]], [[0, 'r'], [1, 'a']], 6, { rough: .6, breath: 1.2, trem: 21, att: .2, size: 1.3 }); air(x, .74, .48, 1700, 900, .7, { att: .12, q: 1.5, curve: 2 }); }),
  squawk: () => made(.42, .7, x => { say(x, 0, .16, [[0, 700], [.5, 980], [1, 760]], [[0, 'a'], [1, 'e']], 6, { rough: .3, size: 1.5 }); say(x, .19, .2, [[0, 980], [1, 520]], [[0, 'a'], [1, 'a']], 6, { rough: .35, size: 1.5 }); }),
  kettle: () => made(1.1, .6, x => { tone(x, 0, 1, 900, 1750, .5, { att: .5, curve: .8, wob: .008, wr: 11 }); air(x, 0, 1, 2200, 3400, .3, { att: .5, curve: .8 }); struck(x, .85, 2300, [[1, .7, .2], [2.4, .3, .1]], .7, .3); }),
  engine: () => made(1.45, .7, x => { for (let i = 0; i < 24; i++) { const t = i * .058; tone(x, t, .05, 250 + i * 5, 150 + i * 4, .7, { shape: 2, curve: 3 }); air(x, t, .03, 900, 600, .3, { seed: i + 1 }); } }),
  wheels: () => made(1.3, .65, x => { air(x, 0, 1.28, 700, 1300, .8, { att: .15, q: 1.2, curve: 1.3 }); for (let i = 0; i < 9; i++) struck(x, .08 + i * .13, i % 2 ? 620 : 720, WOOD, .7, .6); }),
  zip: () => made(1.4, .6, x => { tone(x, 0, 1.38, 420, 1150, .45, { shape: 2, att: .1, curve: 1.2, wob: .012, wr: 33 }); air(x, 0, 1.38, 1500, 3800, .8, { att: .15, q: 2, curve: 1.2 }); }),
  wings: () => made(1.2, .65, x => { for (let i = 0; i < 6; i++) air(x, i * .19, .17, 600, 1500, .9 - i * .08, { att: .06, q: .8, curve: 2.4, seed: i + 3 }); }),
  brolly: () => made(1.2, .65, x => { air(x, 0, .07, 1600, 700, 1); struck(x, .02, 480, WOOD, .7, .5); air(x, .1, 1.05, 700, 1300, .45, { att: .35, q: 1, curve: 1.2 }); }),
  jingle: () => made(.4, .6, x => { for (let i = 0; i < 6; i++) struck(x, i * .045, 2500 + (i * 731) % 1500, [[1, 1, .12], [1.7, .4, .07]], .6); }),
  chugs: () => made(.55, .7, x => { for (const t of [0, .14, .28, .42]) air(x, t, .11, 900, 500, .9, { q: .7, curve: 4 }); }),
  pop: () => made(.07, .7, x => bubble(x, 0, 620, 1, .055)),
  // the live surprises
  door: () => made(1.45, .7, x => { const r = dice(61); for (let i = 0; i < 17; i++) { const t = i * .08 + r() * .018, v = .35 + i * .035; struck(x, t, i % 2 ? 560 : 470, WOOD, v, .6); if (i % 3 === 0) struck(x, t + .02, 1350, TIN, v * .4, .3); } for (let i = 0; i < 8; i++) bubble(x, .25 + i * .15, 420 + (i * 131) % 380, .16 + i * .03, .07); }),
  gush: () => made(1.4, .75, x => { air(x, 0, 1.38, 1700, 750, 1, { att: .05, q: .5, curve: 1.9 }); for (let i = 0; i < 12; i++) bubble(x, .1 + i * .09, 400 + (i * 173) % 520, .4 - i * .02, .06); }),
  plaster: () => made(.8, .8, x => { tone(x, 0, .2, 380, 130, .8, { shape: 1 }); air(x, 0, .22, 1400, 600, 1, { q: .7 }); const r = dice(62); for (let i = 0; i < 12; i++) struck(x, .08 + r() * .6, 520 + r() * 700, WOOD, .5 - i * .03, .5); }),
  skid: () => made(.3, .6, x => { tone(x, 0, .28, 640, 1250, .8, { att: .02, wob: .03, wr: 38, curve: 1.8 }); air(x, 0, .2, 1500, 2400, .2); }),
  teeter: () => made(.5, .6, x => { for (let i = 0; i < 6; i++) struck(x, i * .075, i % 2 ? 900 : 1010, IRON, .35 + i * .05, .3); }),
  armour: i => () => made(.6, .8, x => { const f = [470, 560, 520][i]; struck(x, 0, f, IRON, 1, 1); struck(x, .025, f * 1.9, TIN, .7, .6); struck(x, .11 + i * .02, f * 1.4, IRON, .4, .4); tone(x, 0, .1, 330, 160, .5); }),
  lid: () => made(1.1, .6, x => { for (let i = 0, t = 0; i < 14; i++) { struck(x, t, i % 2 ? 1450 : 1320, TIN, .8 - i * .05, .3); t += .15 * .84 ** i; } }), // a helmet left spinning on the floor
  pump: () => made(.26, .6, x => { air(x, 0, .17, 900, 2100, .9, { att: .05, q: 1.4, curve: 1.6 }); struck(x, .18, 620, WOOD, .5, .4); }),
  squeak: () => made(.8, .55, x => { for (let i = 0; i < 6; i++) tone(x, i * .125, .1, 900 + i * 95, 1180 + i * 120, .7, { shape: 1, att: .012, wob: .05, wr: 45, curve: 1.6 }); }),
  raspberry: () => made(1.4, .7, x => { for (const [f, v] of [[232, 1], [241, .6]]) tone(x, 0, 1.38, f, f * .8, v, { shape: 2, att: .02, wob: .16, wr: 23, curve: .6 }); air(x, 0, 1.38, 1700, 1200, .5, { att: .03, q: .8, curve: .7 }); }),
  rubber: () => made(.28, .7, x => { tone(x, 0, .26, 300, 620, 1, { shape: 1, wob: .1, wr: 26, curve: 3.5 }); struck(x, 0, 700, WOOD, .3, .4); }),
  fizz: () => made(.95, .65, x => { const r = dice(63); air(x, 0, .93, 3200, 4600, .7, { att: .08, q: .7, curve: .4 }); for (let i = 0; i < 22; i++) air(x, r() * .9, .012, 2200 + r() * 1800, 2000, .7 * r(), { seed: i + 2 }); }),
  cannon: () => made(1.1, .85, x => { tone(x, 0, .5, 300, 55, 1, { shape: 1, curve: 4, glide: .5 }); air(x, 0, .5, 1500, 350, 1.3, { q: .6, curve: 4 }); air(x, .1, .95, 700, 380, .5, { att: .06, q: .6, curve: 2.5, seed: 5 }); }),
  crackle: () => made(.2, .6, x => { struck(x, 0, 2700, [[1, 1, .1], [1.6, .5, .06]], 1, .6); struck(x, .06, 3300, [[1, .6, .08]], 1, .4); })
};
const buf = (S, key, o = {}, vol = .4, more = {}) => S.buf(key, N[key], more.at || 0, vol, { wet: more.wet ?? .12, rate: more.rate || 1 });
const many = (S, key, n, o, vol, more = {}) => { const i = turn(key, n); S.buf(key + i, N[key](i), more.at || 0, vol, { wet: more.wet ?? .1, rate: more.rate || 1 }); };
const line = (S, inst, ns, gap, len, vol, o = {}, more = {}) => ns.forEach((m, i) => S.note(inst, m, (more.at || 0) + i * gap, len, vol * (more.swell ? .6 + .4 * i / ns.length : 1), { wet: more.wet ?? .25 }));

// ---- feet. A thief's soles, and a guard's, on whatever the building is made of.
const FLOOR = { hotel: ['carpet', 'marble'], museum: ['marble', 'marble'], factory: ['board', 'tin'], ship: ['deck', 'board'], theatre: ['board', 'board'] };
const SOLE = {
  carpet: i => x => { air(x, 0, .045, 1050 + i * 120, 700, .9, { q: .9, curve: 5 }); air(x, 0, .07, 620 + i * 60, 420, .8, { q: .8, curve: 5 }); tone(x, 0, .05, 240, 150, .5, { curve: 5 }); },
  marble: i => x => { struck(x, 0, 760 + i * 70, [[1, 1, .04], [2.2, .5, .025], [3.7, .2, .015]], 1, .7); air(x, .02, .04, 1800, 1200, .2); },
  tin: i => x => { struck(x, 0, 720 + i * 60, TIN, .9, .6); tone(x, 0, .06, 420, 260, .4); },
  deck: i => x => { struck(x, 0, 540 + i * 45, [[1, 1, .07], [2.1, .7, .05], [4.3, .2, .02]], 1, .6); tone(x, 0, .06, 330, 200, .3); },
  board: i => x => { struck(x, 0, 680 + i * 55, WOOD, 1, .7); tone(x, 0, .05, 380, 240, .25); }
};
const foot = (ground, i) => () => made(.13, .85, SOLE[ground](i)), sole = (S, ground, i, at, vol, rate) => S.buf(`foot-${ground}${i}`, foot(ground, i), at, vol, { wet: .08, rate });
const GAIT = { magpie: [1.12, 1], velvet: [.9, .65], pocket: [1.22, .9], dapper: [1.05, 1.05], biscuit: [1.35, .75], nan: [.94, .9] };
// What each thief sounds like when they are pleased with themselves.
const BAND = { magpie: 'glock', velvet: 'vibes', pocket: 'toy', dapper: 'mute', biscuit: 'xylo', nan: 'celesta' }, LOWER = { mute: -12 };
const AWAY = { magpie: 'wings', velvet: 'zip', pocket: 'wheels', dapper: 'brolly', biscuit: 'wheels', nan: 'engine' };

const alarm = (S, o) => { const p = S.place; if (p === 'museum') buf(S, 'whistle', o, .34, { wet: .4 }); else if (p === 'factory') buf(S, 'rattle', o, .42); else if (p === 'ship') buf(S, 'bosun', o, .34, { wet: .3 }); else if (p === 'theatre') buf(S, 'shh', o, .5); else buf(S, 'deskbell', o, .34, { wet: .3 }); };
const hurt = (S, o) => { S.duck(.5, .5); buf(S, 'thump', o, .6); S.hit('snare', 0, .25); };

const FX = {
  // --- screens
  tap: S => S.hit('block2', 0, .16, { rate: 1.1 + turn('tap', 2) * .12 }),
  buy: S => { buf(S, 'switch', {}, .3); S.buf('coin0', N.coin(0), .05, .35, { wet: .2 }); line(S, 'glock', [S.scale(5), S.scale(7), S.scale(10)], .07, .4, .28, {}, { at: .1 }); },
  count: (S, o) => S.note('xylo', S.scale(3 + Math.floor((o.u || 0) * 12)), 0, .08, .13),
  drop: S => { buf(S, 'thump', {}, .4); S.buf('cloth0', N.cloth(0), 0, .3); S.note('clarinet', S.scale(2), .08, .22, .2, { slide: -3 }); },
  breakin: S => { S.duck(.4, .5); buf(S, 'glass', {}, .45, { wet: .3 }); buf(S, 'thump', {}, .4, { at: .16 }); },
  arrive: (S, o) => { const c = S.chord; if (o.mood > 1) for (let i = 0; i < 4; i++) S.note('brass', c[i % 2 ? 1 : 0] + 12, .15 + i * .15, .13, .2, { wet: .2 }); else for (const t of [.15, .37]) { S.hit('block', t, .34, { rate: .8 }); S.note('piano', c[0], t, .16, .3); } },
  stairs: (S, o) => { const f = Math.min(9, o.f || 1) - 1; for (let i = 0; i < 5; i++) { S.note('vibes', S.scale(f + i), i * .085, .35, .26 + i * .02, { wet: .3 }); if (i < 4) S.hit('shoe', i * .085, .1, { rate: .8 + i * .06 }); } },
  escape: (S, o) => { S.duck(.35, .8); const f = Math.min(9, o.f || 1) - 1; for (let i = 0; i < 6; i++) S.note('brass', S.scale(f + i) - 12, i * .06, i < 5 ? .1 : .5, .2 + i * .035, { wet: .3 }); line(S, 'glock', [S.scale(f + 5), S.scale(f + 7), S.scale(f + 10)], .06, .5, .2, {}, { at: .3 }); S.hit('crash', .3, .22, { wet: .3 }); },
  win: (S, o) => { S.duck(.75, 2); const c = S.chord, r = [c[0], c[1], c[2], c[0] + 12]; r.forEach((m, i) => { S.note('brass', m, [0, .13, .26, .5][i], i < 3 ? .11 : .85, .34, { wet: .35 }); S.note('mute', m + 12, [0, .13, .26, .5][i], i < 3 ? .11 : .9, .2, { wet: .35 }); }); for (let i = 0; i < 7; i++) S.hit('snare', .5 - (7 - i) * .035, .05 + i * .012); for (const m of c) S.note('piano', m, .5, 1.2, .16, { wet: .3 }); S.hit('crash', .5, .3, { wet: .3 }); line(S, 'glock', [5, 7, 9, 10, 12, 14, 15].map(i => S.scale(i)), .06, .5, .16, {}, { at: .62 }); if (o.top) { line(S, 'brass', [c[1], c[2], c[0] + 12, c[1] + 12], .16, .15, .3, {}, { at: 1.35 }); c.forEach(m => S.note('brass', m + 12, 2.02, 1, .2, { wet: .4 })); S.note('timp', c[0] - 12, 2.02, .9, .4); S.hit('crash', 2.02, .3); } },
  caught: S => { S.duck(.85, 2.2); buf(S, 'thump', {}, .5); buf(S, 'clank', {}, .28, { at: .06, wet: .4 }); const k = S.key; [[k + 7, .2], [k + 6, .55], [k + 5, .9]].forEach(([m, t]) => { S.note('mute', m, t, .3, .32, { wet: .3, slide: -.6 }); S.note('brass', m - 12, t, .3, .13, { wet: .3 }); }); S.note('mute', k + 4, 1.25, .95, .34, { wet: .35, slide: -2.4 }); S.note('brass', k - 8, 1.25, .9, .13, { wet: .35, slide: -2.4 }); },
  // --- the thief
  step: (S, o) => { const [rate, soft] = GAIT[o.who] || [1, 1], ground = (FLOOR[S.place] || FLOOR.hotel)[o.hard ? 1 : 0], i = turn('step', 3), v = .28 * soft * (o.soft ?? 1), k = 1 - Math.min(.28, (o.heavy || 0) * .01); sole(S, ground, i, 0, v, rate * k); if (o.who === 'biscuit') sole(S, ground, (i + 1) % 3, .07, v * .7, 1.45); if (o.who === 'dapper' && i === 0) S.hit('shoe', .02, .035); if (o.who === 'nan' && i === 1) S.hit('block', .09, .04, { rate: 1.3 }); if ((o.heavy || 0) > 14 && i !== 2) S.buf('coin' + i, N.coin(i), .03, .035, { rate: .8 }); },
  grab: (S, o) => { const n = Math.min(12, o.n || 0), i = BAND[o.who] || 'glock', up = LOWER[i] || 0; many(S, 'cloth', 3, o, .22); S.note(i, S.scale(3 + n) + up, .02, .16, .34, { wet: .2 }); S.note(i, S.scale(5 + n) + up, .09, .3, .36, { wet: .25 }); if (o.kind === 'coins') many(S, 'coin', 3, o, .26); else if (n > 2) S.note('glock', S.scale(8 + n), .15, .3, .16, { wet: .3 }); },
  treasure: (S, o) => { S.duck(.4, .7); many(S, 'cloth', 3, o, .25); const i = BAND[o.who] || 'glock', up = LOWER[i] || 0; [0, 2, 4, 7].forEach((k, j) => S.note(i, S.scale(k + 3) + up, .02 + j * .06, j > 2 ? .6 : .14, .27, { wet: .3 })); S.hit('tri', .22, .22, { wet: .4 }); S.chord.forEach(m => S.note('strings', m + 12, .2, .5, .07, { wet: .4 })); },
  bag: (S, o) => { S.duck(.3, .6); buf(S, 'thump', o, .4); many(S, 'coin', 3, o, .32, { at: .06 }); many(S, 'coin', 3, o, .28, { at: .15, rate: 1.1 }); line(S, 'piano', [S.scale(0), S.scale(2), S.scale(5)], .08, .35, .3, o, { at: .05 }); },
  open: S => { buf(S, 'switch', {}, .3); S.note('vibes', S.scale(5), .1, .3, .24, { wet: .35 }); S.note('vibes', S.scale(7), .2, .5, .26, { wet: .35 }); },
  throw: (S, o) => { buf(S, 'whoosh', o, .36, { rate: 1.3 }); buf(S, 'thump', o, .4, { at: .16, rate: 1.15 }); many(S, 'coin', 3, o, .2, { at: .17, rate: .8 }); },
  tip: (S, o) => { const near = o.why === 'shave' || o.why === 'escape'; S.note('glock', S.scale(7), 0, .15, .28, { wet: .25 }); S.note('glock', S.scale(near ? 10 : 9), .08, .4, .3, { wet: .3 }); if (near) buf(S, 'whoosh', {}, .25); if (o.why === 'wallet') many(S, 'coin', 3, {}, .28, { at: .06 }); if (o.why === 'bow' || o.why === 'flowers') buf(S, 'claps', {}, .22); if (o.why === 'pose') S.hit('tri', .1, .15); },
  leap: (S, o) => { buf(S, 'whoosh', o, .34, { rate: 1.1 }); S.note(o.who === 'biscuit' ? 'xylo' : 'clarinet', S.scale(1), 0, .24, o.hunted ? .24 : .18, { slide: 9, wet: .15 }); if (o.who === 'nan') buf(S, 'jingle', o, .12); },
  land: (S, o) => { buf(S, 'thump', o, .85, { rate: o.who === 'pocket' || o.who === 'biscuit' ? 1.2 : 1 }); many(S, 'cloth', 3, o, .16); if (o.who === 'dapper') S.hit('shoe', .05, .15); },
  ready: S => { line(S, 'vibes', [S.scale(2), S.scale(4), S.scale(7)], .065, .4, .32, {}, { wet: .35 }); S.hit('tri', .15, .14); },
  // the six special moves
  glide: (S, o) => { S.duck(.3, .8); buf(S, 'wings', o, .5); [0, 2, 4, 5, 7, 9, 11].forEach((k, i) => S.note('glock', S.scale(k + 1), i * .05, .35, .2, { wet: .4 })); },
  fade: S => { S.duck(.45, 1); buf(S, 'fall', {}, .3, { wet: .5 }); S.note('ghost', S.scale(5), 0, .9, .19, { slide: -12, wet: .5 }); S.note('vibes', S.scale(3), .05, .8, .22, { wet: .6 }); S.note('vibes', S.scale(3) + 6, .12, .8, .13, { wet: .6 }); },
  light: S => { S.duck(.3, .7); buf(S, 'boing', {}, .32); [0, 1, 2, 4, 5].forEach((k, i) => S.note('toy', S.scale(k + 2), .04 + i * .06, .25, .28, { wet: .25 })); },
  bow: S => { S.duck(.4, 1); const c = S.chord; S.note('mute', c[0] + 12, 0, .1, .3, { wet: .3 }); S.note('mute', c[2] + 12, .12, .1, .3, { wet: .3 }); c.forEach(m => S.note('brass', m + 12, .25, .5, .17, { wet: .35 })); buf(S, 'claps', {}, .4, { at: .2, wet: .4 }); },
  zoom: S => { S.duck(.3, .8); for (let i = 0; i < 7; i++) S.hit(i % 2 ? 'block' : 'block2', i * .05, .22, { rate: 1 + i * .06 }); buf(S, 'whoosh', {}, .4, { at: .2, rate: .9 }); S.buf('bark-hotel', BARK('hotel'), .3, .34, { wet: .2, rate: 1.15 }); S.note('xylo', S.scale(4), .3, .2, .3, { slide: 7 }); },
  tea: S => { S.duck(.3, 1.1); buf(S, 'kettle', {}, .32, { wet: .25 }); line(S, 'celesta', [S.scale(5), S.scale(4), S.scale(2), S.scale(3)], .13, .4, .28, {}, { wet: .35 }); },
  'move-end': S => { S.note('vibes', S.scale(4), 0, .2, .2, { wet: .3 }); S.note('vibes', S.scale(2), .11, .4, .18, { wet: .3 }); },
  pose: S => { S.hit('block2', 0, .22); S.hit('tri', .05, .22, { wet: .4 }); S.note('celesta', S.scale(7), .05, .5, .22, { wet: .4 }); },
  wrapped: S => { buf(S, 'paper', {}, .4); line(S, 'toy', [S.scale(3), S.scale(5), S.scale(7)], .08, .3, .28, {}, { at: .1 }); },
  unwrap: S => buf(S, 'rip', {}, .45),
  crowd: S => line(S, 'clarinet', [S.scale(1), S.scale(2), S.scale(4)], .08, .16, .22, {}, { wet: .2 }),
  double: S => { buf(S, 'paper', {}, .34); S.note('mute', S.scale(2), .04, .24, .24, { slide: 7, wet: .2 }); },
  wrap: S => { for (let i = 0; i < 6; i++) buf(S, 'pop', {}, .24, { at: i * .05, rate: .8 + (i * 7 % 5) * .16 }); },
  'trick-end': S => S.note('clarinet', S.scale(3), 0, .2, .18, { slide: -5 }),
  smoke: (S, o) => { S.duck(.6, 1); buf(S, 'puff', o, .65, { wet: .3 }); S.hit('crash', 0, .16); S.note('ghost', S.scale(2), .1, .7, .2, { slide: 8, wet: .5 }); },
  lost: S => line(S, 'mute', [S.scale(2), S.scale(1), S.scale(0)], .14, .16, .18, {}, { at: .12 }), // something fell out of the bag
  // --- guards
  huh: (S, o) => grunt(S, o.who === 'ghost' ? 'ah' : 'huh', o, .34), hm: (S, o) => grunt(S, 'hm', o, .3), mutter: (S, o) => grunt(S, 'mutter', o, .36), oh: (S, o) => grunt(S, 'oh', o, .4),
  spotted: (S, o) => { S.duck(.35, .6); alarm(S, o); grunt(S, 'oi', { ...o, after: .06 }, .5); },
  'dog-spots': (S, o) => { S.duck(.3, .5); FX.bark(S, o); S.note('brass', S.chord[1] + 12, 0, .2, .2, { slide: 1 }); },
  'guard-step': (S, o) => { const g = (FLOOR[S.place] || FLOOR.hotel)[o.hard ? 1 : 0], i = turn('guard', 3); sole(S, g, i, 0, .5 * (o.near ?? 1), o.who === 'chief' ? .7 : .84); if (o.who === 'chief') buf(S, 'jingle', o, .05 * (o.near ?? 1), { at: .03, rate: .7 }); },
  bonk: (S, o) => { S.duck(.3, .4); buf(S, 'bonk', o, .55, { wet: .15 }); FX.oh(S, { ...o, after: .05 }); [7, 9, 6, 8].forEach((k, i) => S.note('celesta', S.scale(k), .3 + i * .11, .2, .12, { wet: .3 })); },
  slip: (S, o) => { S.note('clarinet', S.scale(7), 0, .22, .3, { slide: -14 }); buf(S, 'bonk', o, .5, { at: .2 }); FX.oh(S, { ...o, after: .22 }); },
  // the portrait: up, down, sore arms, a guard peering at it, and the frame giving out
  raise: (S, o) => { S.buf('cloth0', N.cloth(0), 0, .3); S.note('mute', S.scale(4), .03, .16, .2, { slide: 3, wet: .2 }); }, lower: (S, o) => { S.buf('cloth1', N.cloth(1), 0, .24); S.note('mute', S.scale(4), 0, .14, .13, { slide: -4 }); },
  ache: S => S.note('clarinet', S.scale(1), 0, .22, .2, { slide: -3 }), inspect: (S, o) => { grunt(S, 'hm', o, .42); S.note('celesta', S.scale(8), .4, .2, .16, { wet: .3 }); S.note('celesta', S.scale(5), .54, .3, .16, { wet: .3 }); },
  worn: (S, o) => { S.duck(.3, .5); buf(S, 'paper', o, .45, { rate: .8 }); buf(S, 'clank', o, .35, { at: .12 }); S.note('clarinet', S.scale(5), .05, .45, .24, { slide: -12 }); },
  jelly: (S, o) => { buf(S, 'boing', o, .5); FX.oh(S, { ...o, after: .1 }); },
  trapdoor: (S, o) => { buf(S, 'switch', o, .4); buf(S, 'fall', o, .45, { at: .05 }); S.note('clarinet', S.scale(7), .05, .45, .24, { slide: -19 }); buf(S, 'thump', o, .35, { at: .5 }); },
  bowled: (S, o) => { for (let i = 0; i < 6; i++) S.hit(i % 2 ? 'block' : 'block2', [0, .02, .06, .09, .15, .22][i], .4 - i * .04, { rate: .8 + (i * 5 % 4) * .12 }); FX.oh(S, { ...o, after: .06 }); },
  shrug: (S, o) => { if (o.who === 'ghost') { buf(S, 'fall', o, .3, { wet: .5 }); S.note('ghost', S.scale(4), 0, .4, .2, { slide: 4, wet: .5 }); } else { buf(S, 'bonk', o, .35, { rate: .8 }); grunt(S, 'hm', { ...o, after: .08 }, .42); } },
  admire: (S, o) => grunt(S, 'ah', o, .36), woke: (S, o) => { grunt(S, 'huh', { ...o, who: 'dozy' }, .4); S.note('clarinet', S.scale(2), .16, .2, .14, { slide: 4 }); },
  jewels: (S, o) => { many(S, 'coin', 3, o, .3); line(S, 'celesta', [5, 6, 7, 9, 10, 12].map(k => S.scale(k)), .045, .3, .15, o, { wet: .35 }); grunt(S, 'oh', { ...o, after: .12 }, .36); },
  camera: S => { for (const t of [0, .17]) { S.hit('block2', t, .25, { rate: 1.5 }); S.note('toy', S.scale(9), t, .12, .3, { wet: .2 }); } buf(S, 'switch', {}, .25, { at: .34, rate: 1.4 }); },
  lit: S => { buf(S, 'switch', {}, .42); S.note('brass', S.chord[1] + 12, .04, .25, .18, { slide: -1, wet: .2 }); },
  wary: S => { S.note('strings', S.chord[0], 0, .8, .22, { wet: .3 }); S.note('strings', S.chord[0] + 1, .1, .7, .13, { wet: .3 }); S.hit('block', 0, .2, { rate: .8 }); },
  search: S => { S.note('brass', S.chord[0], 0, .18, .25); S.note('brass', S.chord[0] + 1, .2, .55, .27, { wet: .25 }); S.note('timp', S.chord[0] - 12, .2, .6, .35); },
  backup: S => { S.hit('block', 0, .3, { rate: .7 }); S.hit('block', .14, .3, { rate: .7 }); S.note('brass', S.chord[1], .28, .35, .24, { slide: -2, wet: .2 }); },
  panel: S => { buf(S, 'switch', {}, .4); buf(S, 'down', {}, .22, { at: .05 }); line(S, 'vibes', [S.scale(7), S.scale(5), S.scale(3), S.scale(5)], .1, .4, .26, {}, { at: .14, wet: .35 }); },
  // --- dogs
  sniff: (S, o) => S.place === 'factory' ? buf(S, 'tinwind', o, .2 * (o.near ?? 1)) : many(S, 'sniff', 3, o, .48 * (o.near ?? 1), { rate: (DOG[S.place] || [330])[0] > 400 ? 1.25 : 1 }),
  growl: (S, o) => { if (S.place === 'factory') buf(S, 'tinwind', o, .3, { rate: .7 }); else buf(S, 'growl', o, .55, { rate: { museum: .85, theatre: 1.6, hotel: 1.2 }[S.place] || 1 }); },
  bark: (S, o) => S.buf('bark-' + S.place, BARK(S.place), 0, .46 * (o.near ?? 1), { wet: .2, rate: 1 + turn('bark', 3) * .06 }),
  // --- owners and rivals
  snore: (S, o) => buf(S, 'snore', o, .4 * (o.near ?? 1), { rate: SNORE[o.who] || 1 }),
  wake: (S, o) => { S.duck(.5, .9); S.note('mute', S.scale(-1), 0, .42, .3, { slide: 12, wet: .25 }); S.note('brass', S.chord[1] + 12, .32, .35, .24, { wet: .3 }); S.note('brass', S.chord[0] + 13, .32, .35, .15, { wet: .3 }); S.hit('crash', .32, .2); if (SHOUT[o.who]) FX.shout(S, { ...o, after: .12 }); },
  shout: (S, o) => { if (SHOUT[o.who]) S.buf('say-' + o.who, SHOUT[o.who], o.after || 0, .48 * (o.near ?? 1), { wet: .3, rate: 1 + (turn('say', 3) - 1) * .04 }); },
  settle: (S, o) => { S.note('clarinet', S.scale(3), 0, .3, .24, { slide: -3, wet: .25 }); buf(S, 'snore', o, .3, { at: .3, rate: SNORE[o.who] || 1 }); },
  scream: (S, o) => { S.duck(.5, .8); S.buf('say-lady', SHOUT.lady, 0, .55, { wet: .4 }); },
  pinch: (S, o) => { S.note('celesta', S.scale(7), 0, .15, .28, { wet: .3 }); S.note('celesta', S.scale(9), .08, .4, .28, { wet: .3 }); buf(S, 'snore', o, .14, { at: .2, rate: 1.4 }); },
  rival: (S, o) => { [[0, 2], [.12, 4], [.24, 3]].forEach(([t, k]) => S.note('oboe', S.scale(k), t, .12, .26, { wet: .2 })); },
  'rival-take': (S, o) => { S.note('oboe', S.scale(5), 0, .16, .2, { slide: -3 }); many(S, 'coin', 3, o, .16); },
  'rival-out': S => { S.note('oboe', S.scale(4), 0, .12, .22); S.note('oboe', S.scale(1), .13, .3, .22, { slide: -2, wet: .3 }); },
  understudy: S => { line(S, 'mute', [S.scale(1), S.scale(3), S.scale(5), S.scale(8)], .075, .16, .28, {}, { wet: .3 }); S.hit('choke', .3, .2); },
  bowout: (S, o) => { S.note('mute', S.scale(4), 0, .3, .2, { slide: -5, wet: .3 }); buf(S, 'claps', o, .24, { at: .1 }); },
  conga: S => { for (const [t, k] of [[0, 2], [.13, 2], [.26, 2], [.4, 4]]) { S.note('accordion', S.scale(k), t, .1, .26); S.hit('block2', t, .2); } S.note('accordion', S.scale(5), .54, .25, .28); S.hit('tom', .54, .4); },
  // --- things to use
  click: S => buf(S, 'click', {}, .2, { rate: 1 + turn('click', 3) * .06 }),
  safe: S => { S.duck(.3, .6); buf(S, 'safe', {}, .5, { wet: .25 }); S.note('glock', S.scale(7), .2, .5, .26, { wet: .3 }); },
  vent: (S, o) => { buf(S, 'switch', o, .24, { rate: .8 }); S.note('clarinet', S.scale(0), .03, .32, .16, { slide: 14 }); buf(S, 'whoosh', o, .42, { at: .04, wet: .5, rate: .85 }); },
  ride: S => { S.note('clarinet', S.scale(1), 0, .45, .24, { slide: 12, wet: .2 }); buf(S, 'wheels', {}, .34, { rate: 1.15 }); },
  trolley: S => { many(S, 'coin', 3, {}, .07, { rate: .55 }); S.hit('block', 0, .13, { rate: .75 + turn('trolley', 3) * .09 }); },
  crash: (S, o) => { S.duck(.45, .6); buf(S, 'crash', o, .6, { wet: .2 }); }, china: (S, o) => { S.duck(.4, .6); buf(S, 'glass', o, .55, { rate: .8 }); buf(S, 'crash', o, .32); },
  hop: (S, o) => S.note('xylo', S.scale(3), 0, .15, .24, { slide: 5 }),
  dark: S => { buf(S, 'switch', {}, .45); buf(S, 'down', {}, .36, { at: .05, wet: .3 }); }, lights: S => { buf(S, 'switch', {}, .45); S.note('vibes', S.scale(5), .05, .5, .24, { wet: .3 }); },
  // --- loot with ideas of its own
  tick: S => { S.hit('block2', 0, .32, { rate: 1.3 }); S.note('toy', S.scale(7), 0, .08, .2); }, ring: (S, o) => { buf(S, 'clockbell', o, .42); },
  waddle: (S, o) => { S.hit('block', 0, .11, { rate: 1.4 }); S.hit('block', .12, .1, { rate: 1.15 }); },
  splat: (S, o) => buf(S, 'splat', o, .5), crack: S => { buf(S, 'crackle', {}, .32); S.note('celesta', S.scale(4), .05, .25, .16, { slide: -2 }); },
  squawk: (S, o) => buf(S, 'squawk', o, .42), plink: S => { for (let i = 0; i < 2; i++) S.note('toy', S.scale(3 + turn('plink', 7)), i * .08, .35, .3, { wet: .25 }); },
  // --- hazards, showpieces and the top floors
  hurt, zap: S => { S.duck(.4, .5); buf(S, 'zap', {}, .42); }, laser: S => buf(S, 'hum', {}, .22), armed: S => { S.duck(.6, .9); buf(S, 'switch', {}, .45); buf(S, 'down', {}, .4, { at: .04 }); S.note('brass', S.chord[0], .45, .6, .26, { slide: 1, wet: .3 }); },
  train: S => { hurt(S, {}); S.note('accordion', S.scale(4), .08, .4, .24, { wet: .3 }); S.note('accordion', S.scale(6), .08, .4, .24, { wet: .3 }); buf(S, 'chugs', {}, .35, { at: .3 }); },
  whistle: S => { S.duck(.5, 1.1); for (const [t, l] of [[0, .22], [.3, .7]]) for (const k of [4, 6, 7]) S.note('accordion', S.scale(k), t, l, .22, { wet: .4 }); buf(S, 'puff', {}, .22); },
  swell: S => buf(S, 'wave', {}, .13, { rate: .75 }), wave: S => buf(S, 'wave', {}, .42), splash: S => { hurt(S, {}); buf(S, 'splash', {}, .55); },
  storm: S => { S.duck(.5, 1.2); buf(S, 'wave', {}, .5, { rate: .8 }); S.note('timp', S.chord[0] - 12, 0, .9, .55); S.note('brass', S.chord[0], .1, .8, .26, { slide: 1, wet: .3 }); S.hit('crash', .05, .3); },
  creak: S => buf(S, 'creak', {}, .15, { rate: .8 + turn('creak', 3) * .12 }), barrel: (S, o) => { hurt(S, o); buf(S, 'wheels', o, .2, { rate: .8 }); }, thump: (S, o) => { S.hit('tom', 0, .1, { rate: 1.6 }); S.hit('block', 0, .2, { rate: .7 }); },
  trapbeat: (S, o) => { S.hit('shoe', 0, .24); S.note('xylo', S.scale(o.k % 4 ? 3 : 5), 0, .1, .2); }, encore: S => { S.duck(.5, .9); line(S, 'brass', [0, 1, 2, 4, 5].map(k => S.scale(k)), .07, .12, .28, {}, { swell: 1, wet: .3 }); S.hit('crash', .3, .3); },
  spotlight: S => { S.hit('tri', 0, .2, { wet: .4 }); buf(S, 'claps', {}, .22); }, dim: S => { S.note('mute', S.scale(2), 0, .32, .28, { slide: -2, wet: .2 }); buf(S, 'boo', {}, .16); }, heckled: S => { hurt(S, {}); buf(S, 'boo', {}, .45, { wet: .3 }); },
  hush: S => buf(S, 'shh', {}, .16, { rate: 1.1 }), tune: S => S.hit('choke', 0, .2),
  bones: S => { S.duck(.6, 1.1); buf(S, 'bones', {}, .6, { wet: .4 }); S.note('timp', S.chord[0] - 12, 0, 1, .55); S.note('xylo', S.scale(0), .5, .3, .3, { slide: -5 }); }, claw: S => { S.duck(.6, 1); buf(S, 'gears', {}, .55); S.note('timp', S.chord[0] - 12, 0, .8, .4); },
  kraken: S => { S.duck(.6, 1.3); buf(S, 'deep', {}, .7, { wet: .35 }); S.note('timp', S.chord[0] - 12, 0, 1, .5); }, show: S => { S.duck(.6, 1.2); for (let i = 0; i < 12; i++) S.hit('snare', i * .045, .08 + i * .018); S.chord.forEach(m => S.note('brass', m + 12, .55, .6, .2, { wet: .4 })); S.hit('crash', .55, .35); buf(S, 'claps', {}, .4, { at: .55 }); },
  aim: S => { buf(S, 'gears', {}, .16, { rate: 1.5 }); S.note('clarinet', S.scale(5), 0, .4, .14, { slide: -7 }); }, slam: S => { S.duck(.5, .6); buf(S, 'clank', {}, .6, { wet: .25 }); S.note('timp', S.chord[0] - 12, 0, .5, .45); },
  charge: S => { buf(S, 'bones', {}, .35, { rate: 1.3 }); S.note('brass', S.chord[0] - 12, 0, .5, .28, { slide: 7 }); }, clang: (S, o) => { S.duck(.35, .5); buf(S, 'clank', o, .5, { rate: 1.4, wet: .4 }); }, thud: S => { buf(S, 'thump', {}, .8, { rate: .8 }); buf(S, 'bones', {}, .22); S.note('timp', S.chord[0] - 12, 0, .3, .25); },
  slapped: S => { hurt(S, {}); buf(S, 'splat', {}, .5); }, grabbed: S => { buf(S, 'clank', {}, .4, { rate: 1.5 }); S.note('clarinet', S.scale(1), .05, .4, .24, { slide: 9 }); }, fell: S => { S.duck(.4, .8); S.note('clarinet', S.scale(8), 0, .6, .21, { slide: -22 }); buf(S, 'fall', {}, .35); buf(S, 'thump', {}, .5, { at: .58 }); },
  blink: (S, o) => { S.note('ghost', S.scale(3), 0, .3, .24, { slide: 12, wet: .5 }); buf(S, 'puff', o, .32, { rate: 1.5 }); S.hit('tri', .22, .16, { wet: .4 }); },
  // --- the live surprises: each warning lasts as long as the picture's
  rattling: (S, o) => { buf(S, 'door', o, .65); S.note('timp', S.chord[0] - 12, 1.2, .5, .22); },
  burst: (S, o) => { S.duck(.35, .8); buf(S, 'crash', o, .35); buf(S, 'gush', o, .36); line(S, 'clarinet', [0, 2, 3, 5].map(k => S.scale(k)), .09, .16, .13); },
  tipout: (S, o) => { buf(S, 'splash', o, .42); S.note('clarinet', S.scale(5), 0, .3, .18, { slide: -10 }); }, through: (S, o) => { S.duck(.4, .6); buf(S, 'plaster', o, .55, { wet: .3 }); }, skid: (S, o) => buf(S, 'skid', o, .24, { rate: .94 + turn('skid', 3) * .06 }),
  teeter: (S, o) => { buf(S, 'teeter', o, .4, { wet: .3 }); S.note('oboe', S.scale(4), .05, .4, .13, { slide: 1 }); },
  clatter: (S, o) => { const k = o.k || 0; many(S, 'armour', 3, o, .58 + (o.last ? .14 : 0), { wet: .35, rate: 1 + k * .035 }); S.note('xylo', S.scale(k), 0, .3, .22, { wet: .3 }); if (o.last) { S.duck(.4, .7); S.note('timp', S.chord[0] - 12, 0, .8, .45); S.hit('crash', .02, .22); buf(S, 'lid', o, .3, { at: .4, wet: .35 }); } }, // each suit a step higher, then a helmet spins to a stop
  pump: (S, o) => buf(S, 'pump', o, .6 + .2 * clamp(o.k || 0, 0, 1), { rate: .85 + .55 * clamp(o.k || 0, 0, 1) }), squeak: (S, o) => buf(S, 'squeak', o, .3),
  letgo: (S, o) => { S.duck(.35, 1); buf(S, 'pop', o, .3); buf(S, 'raspberry', o, .42, { rate: 1.15 }); buf(S, 'raspberry', {}, .22, { at: 1.2, rate: 1.28 }); buf(S, 'raspberry', {}, .13, { at: 2.28, rate: 1.05 }); },
  boing: (S, o) => buf(S, 'rubber', o, .55, { rate: [1, 1.12, .9][turn('rubber', 3)] }), limp: (S, o) => { buf(S, 'raspberry', o, .22, { rate: .72 }); S.note('clarinet', S.scale(2), .3, .7, .12, { slide: -9 }); },
  fuse: (S, o) => { buf(S, 'fizz', o, .3); for (let i = 0; i < 4; i++) S.hit('block', i * .22, .1 + i * .05, { rate: 1 + i * .1 }); },
  boom: (S, o) => { S.duck(.6, .9); buf(S, 'cannon', o, .75, { wet: .3 }); S.note('timp', S.chord[0] - 12, 0, .9, .45); S.note('clarinet', S.scale(0), .08, .55, .2, { slide: 19 }); }, // up and over
  plonk: (S, o) => { buf(S, 'thump', o, .8); buf(S, 'boing', o, .32, { at: .04, rate: .9 }); if (o.me) S.chord.forEach(m => S.note('brass', m + 12, .1, .3, .13, { wet: .3 })); },
  cane: S => { S.note('mute', S.scale(3), 0, .3, .24, { slide: -1, wet: .3 }); S.note('mute', S.scale(3) - 1, .34, .75, .26, { slide: -3, wet: .3 }); }, // the audience has seen enough
  swish: (S, o) => { buf(S, 'whoosh', o, .42); S.note('ghost', S.scale(2), 0, .22, .16, { slide: 10 }); },
  offstage: (S, o) => { line(S, 'xylo', [7, 5, 4, 2, 0].map(k => S.scale(k)), .07, .25, .28); buf(S, 'claps', o, .3, { at: .2 }); },
  scooped: (S, o) => { buf(S, 'splash', o, .32); line(S, 'clarinet', [0, 2, 4, 5].map(k => S.scale(k)), .07, .15, .13); }, clonked: (S, o) => { hurt(S, {}); many(S, 'armour', 3, o, .4); }, bopped: (S, o) => { hurt(S, {}); buf(S, 'rubber', o, .4, { rate: .8 }); },
  squashed: (S, o) => { hurt(S, {}); buf(S, 'boing', o, .3, { rate: .7 }); }, hooked: (S, o) => { hurt(S, {}); S.note('clarinet', S.scale(3), .05, .35, .2, { slide: 12 }); },
  // --- the way out
  signal: S => { S.duck(.6, 1.3); const c = S.chord; for (const [t, m, l] of [[0, c[0], .12], [.16, c[0], .12], [.32, c[2], .4], [.8, c[0], .12], [.96, c[2], .5]]) { S.note('brass', m + 12, t, l, .3, { wet: .35 }); S.note('mute', m + 12, t, l, .16, { wet: .4 }); } }, // calling for a way out
  arrived: (S, o) => { buf(S, AWAY[o.who] || 'whoosh', {}, .42); FX.go(S); },
  go: S => { S.duck(.4, .8); const c = S.chord; S.note('brass', c[0] + 12, .12, .09, .32, { wet: .25 }); S.note('brass', c[1] + 12, .24, .09, .32, { wet: .25 }); c.forEach(m => S.note('brass', m + 12, .38, .5, .22, { wet: .35 })); S.hit('crash', .38, .3); S.hit('kick', .38, .5); },
  getaway: (S, o) => { const w = AWAY[o.who] || 'whoosh', p = o.place || S.place; buf(S, w, {}, .4, { wet: .3 }); buf(S, w, {}, .28, { at: 1.1, wet: .4, rate: 1.06 }); if (o.who === 'nan') { S.note('toy', S.scale(6), .5, .1, .3); S.note('toy', S.scale(6), .66, .25, .3); } if (o.who === 'biscuit') S.buf('bark-hotel', BARK('hotel'), .5, .34, { wet: .3, rate: 1.15 }); if (p === 'ship') for (const k of [0, 2]) S.note('brass', S.scale(k) - 12, 1.6, .8, .16, { wet: .5 }); else if (p === 'theatre') buf(S, 'claps', {}, .3, { at: 1.3, wet: .5 }); else if (p === 'factory') buf(S, 'chugs', {}, .25, { at: 1.5, wet: .4 }); else if (p === 'museum') S.hit('bell', 1.5, .2, { rate: .5, wet: .6 }); else buf(S, 'deskbell', {}, .16, { at: 1.5, wet: .6 }); }
};

// ---- what the building itself sounds like. Loops: the last quarter second fades into the first.
const loop = (secs, f) => () => { const q = .25, x = pad(secs + q), n = Math.floor(secs * SR), k = Math.floor(q * SR), out = new Float32Array(n); f(x, dice(secs * 99)); for (let i = 0; i < n; i++) out[i] = i < k ? x[i] * Math.sin(i / k * Math.PI / 2) + x[n + i] * Math.cos(i / k * Math.PI / 2) : x[i]; return level(out, .5); };
const breeze = (x, lo, v, seed = 3, slow = 0) => { const r = dice(seed); let a = 0, b = 0; const c = lo / SR * TAU; for (let i = 0; i < x.length; i++) { a += c * ((r() * 2 - 1) - a); b += c * .25 * (a - b); x[i] += (a - b) * v * (slow ? .6 + .4 * Math.sin(TAU * i / SR / slow) : 1); } };
const ROOMS = {
  hotel: loop(4, x => { breeze(x, 900, .5); for (let i = 0; i < 4.2; i++) { struck(x, i + .02, 1050, WOOD, .3, .2); struck(x, i + .52, 860, WOOD, .24, .2); } }), // a grandfather clock down the corridor
  museum: loop(5, x => { breeze(x, 500, .8, 4, 5); struck(x, 1.3, 1750, [[1, 1, .12]], .16); struck(x, 1.55, 1750, [[1, 1, .1]], .06); struck(x, 3.7, 1420, [[1, 1, .12]], .1); struck(x, 3.95, 1420, [[1, 1, .1]], .04); }), // a drip and its echo
  factory: loop(4, x => { breeze(x, 700, .4); for (let i = 0; i < 8; i++) { struck(x, i * .5 + .02, i % 2 ? 520 : 390, IRON, .14, .3); air(x, i * .5 + .25, .18, 1500, 900, .14, { att: .05, q: .8, seed: i + 1 }); } }), // presses and steam
  ship: loop(5, x => { breeze(x, 1000, 1.1, 6, 5); for (const t of [.8, 3.1]) for (let i = 0; i < 9; i++) struck(x, t + i * .05, 330 + i * 9, [[1, .2, .05], [2.6, .15, .03]], .3); }), // the sea, and old timber
  theatre: loop(4, (x, r) => { breeze(x, 800, .5); for (let i = 0; i < 5; i++) say(x, r() * 3.4, .5, [[0, 120 + r() * 120], [1, 110 + r() * 110]], [[0, 'm'], [.4, i % 2 ? 'uh' : 'o'], [.7, 'r'], [1, 'm']], .35, { breath: .4, att: .1, seed: i + 1 }); }) // an audience finding its seats
};

// ---- turning events into sounds
const HIT = { grabbed: 'grabbed', trampled: 'hurt', washed: 'splash', slapped: 'slapped', fell: 'fell', heckled: 'heckled', scooped: 'scooped', clonked: 'clonked', bopped: 'bopped', squashed: 'squashed', hooked: 'hooked' };
const STUNT = new Set('rattling burst tipout through skid teeter clatter pump squeak letgo boing limp fuse boom plonk cane swish offstage'.split(' '));
const SAME = new Set('open camera rival click safe admire aim clang swell wave storm bowout encore dim thump barrel slam charge thud armed laser zap whistle tick ring waddle splat crack jewels panel pinch scream crowd wrapped unwrap conga ride hop dark squawk plink lit backup pose leap land ready woke throw smoke wake shout hush tune crash blink caught tip shrug vent raise lower ache inspect worn'.split(' '));
const RENAME = { powerEnd: 'move-end', trickEnd: 'trick-end', rivalTake: 'rival-take', rivalOut: 'rival-out', rivalHit: 'bonk', acting: 'understudy', star: 'spotlight', bump: 'train', called: 'signal', rattle: 'trolley', turn: 'creak', calm: 'settle', light: 'lights' };
const num = v => typeof v === 'number' && isFinite(v);
let streak = 0, lastFloor = null, lastTake = -9;
// The name and options for one game event, or null for silence.
function sound(e, run, thief) {
  const at = [e, e.g, e.o, e.item, e.c, e.to, run].find(p => p && num(p.x)), o = { who: thief, ...(at ? { x: at.x } : {}) }, by = e.g || e.o, kind = by ? by.ghost ? 'ghost' : by.dog ? 'dog' : by.id || by.type || '' : '', t = e.type;
  if (t === 'take') { const F = run.floor, l = e.item || {}; streak = F === lastFloor && F.t - lastTake < 4 ? streak + 1 : 0; lastFloor = F; lastTake = F.t; return [l.kind === 'bag' ? 'bag' : l.treasure || l.prize || l.big ? 'treasure' : 'grab', { ...o, n: streak, kind: l.kind }]; }
  if (t === 'stairs') return [run.hunted || run.cold ? 'escape' : 'stairs', { f: run.f, who: thief }];
  if (t === 'spotted') return [kind === 'dog' ? 'dog-spots' : 'spotted', { ...o, who: kind }];
  if (t === 'heard') return kind === 'dog' ? ['growl', o] : [e.why === 'steps' ? 'huh' : 'hm', { ...o, who: kind }];
  if (t === 'bonk') return [e.trap ? 'trapdoor' : e.jelly ? 'jelly' : e.banana ? 'slip' : e.bowl ? 'bowled' : 'bonk', { ...o, who: kind }];
  if (t === 'power') return [e.id, o]; if (t === 'trick') return [e.id === 'wrap' ? 'wrap' : 'double', o];
  if (t === 'pressure') return [e.stage === 1 ? 'wary' : 'search', o]; if (t === 'trap') return ['trapbeat', { k: e.k }]; if (t === 'smash') return [e.china ? 'china' : 'crash', o];
  if (t === 'boss') return [{ bones: 'bones', kraken: 'kraken', show: 'show' }[e.o && e.o.id] || 'claw', o]; if (t === 'arrived') return ['arrived', { who: thief }];
  if (STUNT.has(t)) return [t, { ...o, k: e.k, last: !!e.last, me: !!e.me }];
  if (HIT[t]) return [HIT[t], o]; if (RENAME[t]) return [RENAME[t], { ...o, who: t === 'calm' || t === 'rivalHit' ? kind : thief }];
  if (SAME.has(t)) return [t, { ...o, who: by ? kind : thief, ...(e.why ? { why: e.why } : {}), ...(e.hunted ? { hunted: true } : {}) }];
  return null;
}
function event(Music, e, run, thief) { try { const s = sound(e, run, thief); if (!s) return; Music.play(s[0], s[1]); if (HIT[e.type] || e.type === 'smoke' && e.lost) Music.play('lost', { at: .3 }); } catch { /* a missing sound must never stop the game */ } }

// ---- who is near: guards' boots, dogs, snores, and how close trouble is
const seen = new WeakMap(); let near = 0, sent = 0, hum = '', rest = 0;
const danger = (Music, v) => { near = v < .004 ? 0 : v; if (Math.abs(near - sent) > .015 || (!near && sent)) { sent = near; Music.near(near); } };
function follow(Music, run, mode, thief, dt) {
  const F = run && run.floor, on = !!F && (mode === 'play' || mode === 'out'), room = !F || mode === 'end' ? 0 : on ? 1 : .4, key = room + (run && run.loc || ''); if (key !== hum) { hum = key; Music.room(room); }
  if (!on || !num(run.x) || !num(run.y)) { danger(Music, 0); return; }
  let most = 0; rest = Math.max(0, rest - dt);
  for (const g of [...(F.guards || []), F.owner, ...(F.mob || [])]) {
    if (!g || !num(g.x) || !num(g.y)) continue; let m = seen.get(g); if (!m) seen.set(g, m = { x: g.x, y: g.y, far: 0, mode: g.mode, say: .6 + (hash(g.x + ',' + g.y) % 20) / 10 });
    const d = Math.hypot(g.x - run.x, g.y - run.y), close = clamp((190 - d) / 165, 0, 1), chase = g.mode === 'chase', awake = g.mode !== 'sleep' && !(g.dizzy > 0), at = { x: Math.round(g.x), who: g.ghost ? 'ghost' : g.id || g.type || '' };
    if (awake) most = Math.max(most, chase ? Math.max(.7, close) : clamp(close ** 1.4 * (g.mode === 'look' ? 1.15 : 1), 0, 1), clamp(g.alert || 0, 0, 1));
    const moved = Math.min(20, Math.hypot(g.x - m.x, g.y - m.y)), was = m.mode; m.x = g.x; m.y = g.y; m.mode = g.mode; if (mode !== 'play') continue; m.say -= dt; m.far += moved;
    const gap = chase ? 34 : 25; if (m.far > gap) { m.far %= gap; if (awake && !g.ghost && !g.dog && close > .12 && g.id !== 'ballerina') Music.play('guard-step', { ...at, near: +(close * (chase ? 1.15 : .8)).toFixed(2) }); }
    if (g.dog) { if (chase && was !== 'chase') m.say = .75; if (awake && m.say <= 0 && (chase || close > .1)) { Music.play(chase ? 'bark' : 'sniff', { ...at, near: +(.35 + close * .65).toFixed(2) }); m.say = chase ? .8 + g.x % 3 * .15 : 2.4 + g.x % 5 * .3; } }
    else if (g.mode === 'sleep') { if (m.say <= 0) { if (d < 230) Music.play('snore', { ...at, near: +clamp(1.15 - d / 230, .1, 1).toFixed(2) }); m.say = 3.3 + g.x % 7 * .1; } }
    else if (!g.thing && was === 'look' && g.mode === 'patrol' && close > .1 && rest <= 0) { Music.play('mutter', at); rest = 2; }
  }
  danger(Music, near + (most - near) * Math.min(1, dt * (most > near ? 9 : 2.5)));
}
// What a building will need, soonest first, as [key, maker]: working these out ahead of time stops a phone stumbling when one is first heard.
const OWN = { hotel: ['chef', 'singer', 'butler', 'king'], museum: ['mummy', 'rex', 'knight'], factory: ['bear', 'jack', 'duck'], ship: ['captain', 'pirate', 'walrus'], theatre: ['panto', 'ballerina', 'magician'] };
const HERE = { hotel: ['deskbell', 'glass', 'hum', 'zap', 'door', 'gush', 'splash', 'plaster', 'skid'], museum: ['whistle', 'bones', 'armour0', 'armour1', 'armour2', 'lid', 'teeter'], factory: ['rattle', 'tinwind', 'gears', 'chugs', 'pump', 'raspberry', 'rubber', 'squeak', 'pop'], ship: ['bosun', 'wave', 'creak', 'splash', 'deep', 'fizz', 'cannon', 'boing'], theatre: ['shh', 'claps', 'boo'] };
function needs(p, thief) {
  if (!OWN[p]) return []; const list = [], add = (...ks) => { for (const k of ks) { const i = k.slice(-1); list.push([k, i >= '0' && i <= '9' ? N[k.slice(0, -1)](+i) : N[k]]); } }, three = k => { for (let i = 0; i < 3; i++) list.push([k + i, N[k](i)]); };
  for (const g of FLOOR[p]) for (let i = 0; i < 3; i++) list.push([`foot-${g}${i}`, foot(g, i)]);
  three('cloth'); three('coin'); add('glass', 'thump', 'whoosh', 'switch', HERE[p][0], 'bonk'); for (const w of ['huh', 'oi', 'hm', 'oh', 'mutter', 'ah']) list.push([gruntId(w, p, ''), gruntOf(w, p, '')]);
  add('snore'); for (const o of OWN[p]) list.push(['say-' + o, SHOUT[o]]); list.push(['bark-' + p, BARK(p)]); add('growl'); three('sniff'); for (const w of ['huh', 'oi', 'hm', 'oh']) list.push([gruntId(w, p, 'chief'), gruntOf(w, p, 'chief')]);
  add(...HERE[p].slice(1), 'crash', 'clank', 'jingle', 'fall', 'click', AWAY[thief] || 'wings', 'puff', 'paper', 'safe'); return list.filter(([k], i) => list.findIndex(q => q[0] === k) === i);
}
root.Effects = { needs, FX, ROOMS, follow, event, sound, SHOUT, N };
};
makeEffects(globalThis); Effects.source = makeEffects.toString();
