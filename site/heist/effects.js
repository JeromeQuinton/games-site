// Every sound that isn't music: thieves, guards, dogs, owners, loot, gadgets, bosses and the hum of each building.
// FX is the list. event() turns what happened in the game into sounds. follow() listens to who is near you. Nothing here is needed to play.
const makeEffects = function (root) {
'use strict';
const { SR, TAU, clamp, dice, hash, pad, level, ends, tone, air, struck, bubble, scaleT, BELL, WOOD, TIN, IRON } = root.Band;
const GLINT = [[1, 1, .5], [2.76, .28, .2], [5.4, .1, .08]]; // something small and bright, struck
const made = (len, peak, f) => { const x = pad(len); f(x); return level(ends(x, .001, .015), peak); };
const turns = {}, turn = (k, n) => turns[k] = ((turns[k] ?? -1) + 1) % n; // the next of n variants

// ---- voices live in voices.js. Without it everything here still plays, just without the babble.
const Voices = root.Voices || { needs: () => [], say: x => x, cue: () => null, near: () => null, sing: () => {}, pass: () => {}, OWNERS: {}, me: '' }, { say } = Voices;
const SHOUT = Object.fromEntries(Object.values(Voices.OWNERS).flat().map(o => [o, 1]));
const SNORE = { mummy: .8, rex: .62, bear: .66, duck: 1.5, singer: 1.45, ballerina: 1.5, jack: 1.3, walrus: .68, knight: .8 };

const OWN = {}, joined = []; // buildings that came in a file of their own: see join, at the end

// ---- dogs, by building: a terrier, a big museum hound, a wind-up tin dog, a sea dog and a poodle.
const DOG = { hotel: [330, 1.15], museum: [190, .85], factory: [520, 1.3], ship: [230, .95], theatre: [560, 1.45] };
const BARK = p => () => { if (OWN[p] && OWN[p].bark) return OWN[p].bark(); const [f, z] = DOG[p] || DOG.hotel; return made(p === 'theatre' ? .3 : .26, .8, x => {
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
  cards: () => made(.42, .7, x => { for (let i = 0; i < 15; i++) { const t = .36 * (i / 14) ** .72; air(x, t, .022, 2300 + i * 90, 3300, .5 + i * .03, { q: .9, seed: i + 3 }); struck(x, t, 900 + i * 35, WOOD, .16, .3); } }), // a pack riffled by somebody showing off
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
  // the lift's odd rooms
  spring: () => made(.9, .6, x => { for (let i = 0; i < 13; i++) struck(x, i * .062, 520 + i * 55, TIN, .5, .5); tone(x, 0, .85, 190, 420, .3, { shape: 1, att: .1, wob: .02, wr: 16, curve: 1 }); }),
  yip: () => made(.17, .75, x => { say(x, 0, .16, [[0, 520], [.3, 860], [1, 610]], [[0, 'i'], [.4, 'a'], [1, 'i']], 6, { rough: .15, breath: .15, att: .006, size: 1.35 }); }),
  blower: () => made(.62, .6, x => { tone(x, .02, .5, 330, 470, .8, { shape: 2, att: .03, wob: .03, wr: 38, curve: 1.2 }); air(x, 0, .5, 1200, 2300, .3, { att: .05, q: .8, curve: 2 }); tone(x, .5, .1, 440, 260, .4, { shape: 2, curve: 3 }); }),
  gasp: () => made(.62, .75, x => { for (const [t, f, z] of [[0, 300, 1], [.03, 410, 1.15], [.05, 210, .9], [.02, 520, 1.25]]) say(x, t, .45, [[0, f], [1, f * 1.5]], [[0, 'uh'], [1, 'a']], 1.6, { breath: 1.1, att: .1, size: z, seed: f }); }),
  munch: () => made(.6, .7, x => { for (let k = 0; k < 3; k++) { air(x, k * .18, .07, 1500, 900, 1, { q: .7, curve: 3, seed: k + 2 }); air(x, k * .18 + .07, .05, 700, 500, .7, { q: .8, curve: 3, seed: k + 9 }); } }),
  snort: () => made(1, .75, x => { say(x, 0, .55, [[0, 70], [.6, 105], [1, 88]], [[0, 'r'], [1, 'a']], 7, { rough: .6, breath: 1.3, trem: 22, att: .05, size: .85 }); say(x, .62, .34, [[0, 120], [1, 78]], [[0, 'm'], [1, 'U']], 5, { breath: .3, att: .04, size: .8 }); }),
  icy: () => made(.7, .7, x => { struck(x, 0, 1480, [[1, 1, .3], [1.47, .6, .22], [2.31, .35, .12]], .7, .8); air(x, .02, .4, 2600, 1300, .5, { q: .9, curve: 3 }); for (let i = 0; i < 6; i++) struck(x, .1 + i * i * .014, 1900 + (i * 577) % 900, GLINT, .16 - i * .02); }),
  rip: () => made(.3, .7, x => { for (let i = 0; i < 16; i++) air(x, i * .011, .014, 1700 + i * 80, 2300, .7, { q: .8, seed: i + 1, curve: 2 }); tone(x, .19, .06, 700, 300, .6, { shape: 1, curve: 4 }); }),
  // a thief at a tight corner and out of breath, a guard's ways of going down, and paper, pins and sealing wax
  scuff: i => () => made(.2, .65, x => { air(x, 0, .18, [1500, 1750, 1300][i], [2300, 2500, 2050][i], .8, { att: .015, q: 1.4, curve: 2, seed: i + 3 }); tone(x, .01, .14, [780, 860, 700][i], [1050, 1120, 960][i], .3, { att: .01, wob: .04, wr: 41, curve: 1.6 }); }),
  pant: i => () => made(.3, .6, x => { say(x, 0, .26, [[0, [230, 250, 215][i]], [1, [190, 205, 180][i]]], [[0, 'uh'], [.3, 'a'], [1, 'uh']], .8, { breath: 1.4, att: .07, seed: i + 2 }); air(x, 0, .25, 1300, 800, .5, { att: .08, q: .9, curve: 1.8, seed: i + 6 }); }),
  whirl: () => made(1, .6, x => { for (let k = 0, t = 0; k < 7; k++) { const l = .09 + k * .022; tone(x, t, l, 620 - k * 45, 900 - k * 70, .6, { shape: 1, att: .02, curve: 1.4 }); air(x, t, l, 900, 1700, .35, { att: .03, q: 1, curve: 2, seed: k + 1 }); t += l * .98; } }),
  plump: () => made(.62, .75, x => { tone(x, 0, .14, 330, 130, .8, { shape: 1, curve: 4 }); air(x, 0, .12, 900, 450, .8, { q: .7, curve: 3 }); bubble(x, .16, 520, .7, .07); struck(x, .46, 620, WOOD, .45, .5); struck(x, .53, 700, WOOD, .25, .4); }), // down he sits, and his hat comes back
  seesaw: () => made(1.05, .6, x => { for (const [t, a, b] of [[0, 420, 560], [.27, 540, 400], [.54, 420, 540], [.8, 520, 410]]) for (let k = 0; k < 6; k++) { const u = k / 5; struck(x, t + u * .2, a + (b - a) * u, [[1, .7, .045], [2.4, .4, .03], [4.2, .15, .015]], (.7 - t * .35) * (.5 + .5 * Math.sin(u * Math.PI))); } }),
  timber: () => made(.95, .6, x => { tone(x, 0, .62, 640, 360, .7, { shape: 1, att: .03, wob: .015, wr: 6, curve: .5 }); tone(x, .66, .16, 380, 820, .8, { shape: 1, att: .01, curve: 2 }); struck(x, .8, 900, WOOD, .5, .4); }), // tips, and tips, and thinks better of it
  pin: () => made(.32, .7, x => { struck(x, 0, 980, WOOD, .9, .7); struck(x, .004, 410, WOOD, .6, .6); tone(x, .03, .26, 330, 322, .3, { shape: 2, wob: .03, wr: 24, curve: 2.6 }); }), // a drawing pin, and the string that hangs from it
  wax: () => made(.35, .7, x => { struck(x, 0, 760, WOOD, .9, .9); for (const [t, v] of [[.02, .7], [.05, .5], [.085, .6], [.13, .3]]) air(x, t, .02, 2300, 1500, v, { q: 1.1, curve: 3, seed: t * 200 | 0 }); }),
  // special nights: old boards, a dog a long way off, an owl, a mantel clock and lights dying
  plank: i => () => made([.2, .26, .17][i], .7, x => { const n = [9, 12, 7][i], f = [300, 245, 370][i]; for (let k = 0; k < n; k++) struck(x, .004 + k * (.013 + k * .0004), f * (1 + .35 * Math.sin(k * .5 + i)), [[1, .6, .035], [2.4, .5, .02], [4.3, .2, .012]], .35 + .5 * Math.sin((k + 1) / (n + 1) * Math.PI)); }),
  howl: () => made(1.3, .75, x => { say(x, 0, 1.28, [[0, 300], [.22, 520], [.7, 505], [1, 330]], [[0, 'u'], [.3, 'o'], [1, 'u']], 5, { breath: .12, att: .09, wob: .012, wr: 5, size: 1.1 }); }),
  owl: () => made(1.1, .7, x => { for (const [t, l] of [[0, .16], [.27, .13], [.45, .55]]) tone(x, t, l, 415, 385, .8, { shape: 1, att: .035, wob: .012, wr: 7, curve: 1.6 }); }),
  clock: () => made(.62, .6, x => { struck(x, .01, 1320, WOOD, .8, .3); struck(x, .5, 1040, WOOD, .7, .3); }),
  dying: () => made(1, .6, x => { for (const t of [0, .09, .13, .3, .36]) air(x, t, .03, 2900, 2300, .5, { q: .9, curve: 3 }); tone(x, .02, .95, 330, 62, .8, { shape: 1, att: .02, wob: .05, wr: 17, curve: 1.6 }); }),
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
  // the mystery elevator: cables complaining, a bell with a wow in it, a folding brass gate (0 shuts, 1 opens), a breath of motor, and a wavering glass voice
  groan: () => made(.6, .7, x => { for (let t = 0, i = 0; t < .5; i++) { const u = t / .5; struck(x, t, 430 + 170 * Math.sin(u * 3.6), [[1, 1, .035], [2.1, .55, .025], [3.7, .16, .012]], (.35 + .65 * Math.sin(u * Math.PI)) * (i % 3 ? .75 : 1)); t += 1 / (34 + 44 * Math.sin(u * 2.7)); } }), // rope sticking and slipping
  oddbell: () => made(1, .7, x => { const y = struck(pad(1.1), 0, 659.26, BELL, 1, .3); for (let i = 0; i < x.length; i++) { const u = i / x.length, p = i + 95 * u * (1 - Math.cos(TAU * 4.3 * i / SR)), a = p | 0; x[i] = (y[a] + (y[a + 1] - y[a]) * (p - a)) * Math.min(1, (1 - u) * 5); } }), // true when struck, then it loses its nerve
  gate: i => () => made(.45, .7, x => { for (let k = 0; k < 13; k++) { const u = k / 12, t = .38 * (i ? u ** 1.35 : u ** .7), v = i ? 1 - u * .5 : .5 + u * .5; struck(x, t, [820, 1010, 910][k % 3] * (i ? 1.1 - u * .15 : .95 + u * .15), TIN, v * .7, .35); struck(x, t + .006, 560, WOOD, v * .5); } air(x, 0, .43, i ? 1500 : 1000, i ? 1000 : 1500, .3, { att: .05, q: .8, curve: 1 }); }),
  motor: () => made(.5, .7, x => { for (const f of [146.83, 148.1]) tone(x, 0, .5, f, f, 1, { shape: 2, curve: .01 }); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.4) * Math.sin(i / x.length * Math.PI) ** 2; }),
  glassy: () => made(.9, .7, x => { tone(x, 0, .9, 659.26, 659.26, 1, { wob: .009, wr: 5.3, curve: .01 }); tone(x, 0, .9, 1318.5, 1318.5, .14, { wob: .009, wr: 5.3, curve: .01 }); for (let i = 0; i < x.length; i++) x[i] *= Math.sin(Math.sqrt(i / x.length) * Math.PI) ** 2; }),
  // the wedding cake: plates chattering, a tier sliding off, a tier landing on somebody
  plates: () => made(.32, .6, x => { for (let i = 0; i < 8; i++) struck(x, i * .034 + (i * i % 3) * .004, i % 2 ? 1840 : 2130, [[1, 1, .045], [2.4, .4, .03]], .45 + i * .05, .4); tone(x, .07, .22, 760, 1420, .42, { shape: 1, att: .05, wob: .03, wr: 31, curve: 1.4 }); }),
  tierfall: () => made(.85, .75, x => { tone(x, 0, .4, 1500, 420, .55, { shape: 1, att: .02, wob: .02, wr: 13, curve: .9 }); tone(x, .4, .12, 300, 110, .8, { shape: 1, curve: 4 }); air(x, .4, .2, 1300, 560, 1.2, { q: 1.1, curve: 3 }); for (let i = 0; i < 5; i++) bubble(x, .47 + i * .055, 360 + i * 65, .5 - i * .07, .05); }),
  creampie: () => made(.55, .75, x => { air(x, 0, .18, 1500, 620, 1.2, { q: 1.1, curve: 3 }); tone(x, 0, .1, 340, 130, .7, { shape: 1, curve: 4 }); for (let i = 0; i < 4; i++) bubble(x, .06 + i * .05, 400 + i * 75, .45 - i * .08, .05); struck(x, .05, 2350, [[1, 1, .22], [2.62, .4, .1], [4.2, .15, .05]], .6, .3); }),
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
  chick: () => made(.42, .7, x => { tone(x, 0, .13, 780, 1560, 1, { shape: 1, att: .01, wob: .04, wr: 60, curve: 1.4 }); air(x, .12, .1, 2400, 1500, .35, { att: .02, q: 1.2, curve: 2 }); tone(x, .19, .19, 1380, 640, .8, { shape: 1, att: .015, wob: .07, wr: 38, curve: 1.8 }); }),
  raspberry: () => made(1.4, .7, x => { for (const [f, v] of [[232, 1], [241, .6]]) tone(x, 0, 1.38, f, f * .8, v, { shape: 2, att: .02, wob: .16, wr: 23, curve: .6 }); air(x, 0, 1.38, 1700, 1200, .5, { att: .03, q: .8, curve: .7 }); }),
  rubber: () => made(.28, .7, x => { tone(x, 0, .26, 300, 620, 1, { shape: 1, wob: .1, wr: 26, curve: 3.5 }); struck(x, 0, 700, WOOD, .3, .4); }),
  fizz: () => made(.95, .65, x => { const r = dice(63); air(x, 0, .93, 3200, 4600, .7, { att: .08, q: .7, curve: .4 }); for (let i = 0; i < 22; i++) air(x, r() * .9, .012, 2200 + r() * 1800, 2000, .7 * r(), { seed: i + 2 }); }),
  cannon: () => made(1.1, .85, x => { tone(x, 0, .5, 300, 55, 1, { shape: 1, curve: 4, glide: .5 }); air(x, 0, .5, 1500, 350, 1.3, { q: .6, curve: 4 }); air(x, .1, .95, 700, 380, .5, { att: .06, q: .6, curve: 2.5, seed: 5 }); }),
  // things meeting the floor, or each other: see MATTER. None of these breaks
  'on-china': () => made(.34, .7, x => { struck(x, 0, 1180, [[1, 1, .09], [1.83, .7, .06], [2.71, .35, .04]], 1, .6); struck(x, .055, 1390, [[1, .5, .06], [1.9, .3, .04]], 1); struck(x, .1, 1270, [[1, .35, .05]], 1); tone(x, 0, .05, 420, 260, .3); }),
  'on-wood': () => made(.26, .75, x => { struck(x, 0, 470, scaleT(WOOD, 1.2), 1, .7); struck(x, .004, 790, WOOD, .4); tone(x, 0, .09, 300, 160, .4, { shape: 1, curve: 5 }); }),
  'on-metal': () => made(.5, .7, x => { struck(x, 0, 690, scaleT(IRON, 1.1), 1, .7); struck(x, .012, 1530, TIN, .4, .3); }),
  'on-cloth': () => made(.24, .75, x => { air(x, 0, .16, 900, 480, 1, { q: .7, curve: 4 }); tone(x, 0, .13, 310, 170, .55, { shape: 1, curve: 4 }); air(x, .05, .16, 1500, 1000, .3, { att: .03, q: .8, curve: 3, seed: 4 }); }),
  'on-cake': () => made(.34, .75, x => { air(x, 0, .14, 1200, 560, 1.1, { q: 1.1, curve: 3 }); tone(x, 0, .09, 330, 140, .6, { shape: 1, curve: 4 }); for (let i = 0; i < 3; i++) bubble(x, .06 + i * .055, 430 + i * 90, .4 - i * .09, .05); }),
  'on-stone': () => made(.3, .75, x => { struck(x, 0, 540, [[1, 1, .045], [1.71, .7, .035], [2.9, .4, .02]], 1, 1); tone(x, 0, .1, 340, 140, .6, { shape: 1, curve: 5 }); air(x, .02, .2, 1700, 900, .3, { q: .7, curve: 4, seed: 6 }); }),
  'on-glass': () => made(.42, .65, x => { struck(x, 0, 1760, [[1, 1, .2], [2.32, .5, .1], [4.1, .2, .04]], 1, .5); struck(x, .07, 1910, [[1, .4, .14], [2.3, .2, .07]], 1); }),
  'on-paper': () => made(.24, .7, x => { air(x, 0, .06, 1300, 700, 1, { q: .7, curve: 4 }); tone(x, 0, .07, 330, 180, .45, { shape: 1, curve: 5 }); for (let i = 0; i < 4; i++) air(x, .04 + i * .035, .04, 2400 + i * 260, 3000, .35 - i * .05, { q: .8, seed: i + 2 }); }),
  crackle: () => made(.2, .6, x => { struck(x, 0, 2700, [[1, 1, .1], [1.6, .5, .06]], 1, .6); struck(x, .06, 3300, [[1, .6, .08]], 1, .4); })
};
// The noises heard most, each in three ways from the one recording: how fast, then a second, softer knock [secs later, how loud, how fast].
const WAYS = { bonk: [[1], [.94, .085, .24, 1.22], [1.06, .13, .2, .9]], thump: [[1], [.94, .07, .26, 1.3], [1.06, .1, .22, .84]], whoosh: [[1], [.9, .05, .2, 1.35], [1.1, .08, .25, .8]], crash: [[1], [.93, .17, .22, 1.3], [1.07, .24, .2, .86]], glass: [[1], [.95, .16, .26, 1.25], [1.06, .22, .22, .9]], switch: [[1], [.94, .06, .22, 1.3], [1.07, .035, .2, .8]], safe: [[1], [.96, .19, .2, 1.2], [1.04, .26, .2, .9]], boing: [[1], [.93, .12, .2, 1.4], [1.08, .16, .2, .8]], splat: [[1], [.92, .09, .24, 1.3], [1.08, .13, .22, .86]], clank: [[1], [.95, .1, .22, 1.25], [1.05, .15, .2, .88]], fall: [[1], [.94], [1.07]], wheels: [[1], [.94], [1.06]], snore: [[1], [.95], [1.05]], tinwind: [[1], [.94], [1.07]] };
const buf = (S, key, o = {}, vol = .4, more = {}) => { const at = more.at || 0, wet = more.wet ?? .12, rate = more.rate || 1, w = WAYS[key], [k, t, v, q] = w ? w[turn('way-' + key, w.length)] : [1]; S.buf(key, N[key], at, vol, { wet, rate: rate * k }); if (t) S.buf(key, N[key], at + t, vol * v, { wet, rate: rate * q }); };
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
const GAIT = { magpie: [1.12, 1], velvet: [.9, .65], pocket: [1.22, .9], dapper: [1.05, 1.05], biscuit: [1.35, .75], nan: [.94, .9], flourish: [1.1, .95] };
// What each thief sounds like when they are pleased with themselves.
const BAND = { magpie: 'glock', velvet: 'vibes', pocket: 'toy', dapper: 'mute', biscuit: 'xylo', nan: 'celesta', flourish: 'accordion' }, LOWER = { mute: -12 }, EVEN = { mute: .68, celesta: .74, accordion: .78, vibes: .88, toy: 1.25, xylo: 1.4 }; // EVEN: each thief's instrument as loud as the next on a phone
const AWAY = { magpie: 'wings', velvet: 'zip', pocket: 'wheels', dapper: 'brolly', biscuit: 'wheels', nan: 'engine', flourish: 'cards', bicycle: 'wheels', bath: 'splash', train: 'chugs', swan: 'brolly', sedan: 'yip', cake: 'plates', book: 'paper', camera: 'motor' };

const alarm = (S, o) => { const p = S.place; if (OWN[p] && OWN[p].alarm) OWN[p].alarm(S, o); else if (p === 'museum') buf(S, 'whistle', o, .34, { wet: .4 }); else if (p === 'factory') buf(S, 'rattle', o, .78); else if (p === 'ship') buf(S, 'bosun', o, .34, { wet: .3 }); else if (p === 'theatre') buf(S, 'shh', o, .5); else buf(S, 'deskbell', o, .46, { wet: .3 }); };
const hurt = (S, o) => { S.duck(.5, .5); buf(S, 'thump', o, .6); S.hit('snare', 0, .25); };

// ---- what things are made of, by the kind of loot or the look of the furniture. Anything not here is DEFAULT, and says nothing extra.
const MATTER = {}, DEFAULT = 'plain', of = (m, words) => { for (const w of words.split(' ')) MATTER[w] = m; };
of('metal', 'watch phone laptop gold clock penguin candlestick coins tiara crown teapot mask sword key plug compass goblet fish shoe wand skull horse robot spoon carriage regalia ring teeth locket buzzer sun mic pinball skate cup safe targets flipper anchor star dictionary mouse tooth bone quill');
of('wood', 'painting piano portrait case musicbox telly castle lifeboat long slide throne altar pew desk kennel hurdle toybox gramophone sledge podium judges booth'); of('china', 'vase china honey egg bath'); of('stone', 'statue pillar pool pearl globe');
of('glass', 'gems comet diamond ruby slipper hanky swan glass specs mirror drinks frozen'); of('cloth', 'bag parrot balloons teddy tunnel sling sofa head belly feet hats snowman'); of('cake', 'jelly cake gateau cheese cakes'); of('paper', 'treaty speech lastpage book books cards presents');
const FURNITURE = { hotel: ['cloth', 'cloth', 'china', 'glass', 'metal', 'wood'], museum: ['glass', 'stone', 'wood', 'stone', 'cloth', 'wood'], factory: ['wood', 'paper', 'wood', 'wood', 'cloth', 'metal'], ship: ['cloth', 'wood', 'wood', 'glass', 'wood', 'glass'], theatre: ['cloth', 'glass', 'wood', 'wood', 'wood', 'cloth'] }; // the six ordinary pieces, by number
const matter = (what, place) => (typeof what === 'number' ? (FURNITURE[place] || [])[what] : typeof what === 'string' && Object.hasOwn(MATTER, what) ? MATTER[what] : '') || DEFAULT;
const KNOCKS = [[1, .13, .34, 1.08], [.95, .1, .4, 1.14], [1.06, .16, .3, .97]], EVENLY = { china: 1.12, wood: 1.15, metal: 1, cloth: 1, cake: 1, stone: 1.25, glass: .86, paper: 1.05 }; // as loud as each other on a phone
const knock = (S, m, at, vol) => { const key = 'on-' + m; if (!Object.hasOwn(EVENLY, m)) return false; const [k, t, v, q] = KNOCKS[turn(key, 3)]; vol *= EVENLY[m]; S.buf(key, N[key], at, vol, { wet: .12, rate: k }); S.buf(key, N[key], at + t, vol * v, { wet: .12, rate: q }); return true; }; // a thing lands, and settles

const tuned = (S, key, home, m, at, vol, wet = .3) => S.buf(key, N[key], at, vol, { wet, rate: 2 ** ((m - home) / 12) }); // a noise made at note `home`, played at note m

const FX = {
  // --- screens
  tap: S => S.hit('block2', 0, .45, { rate: 1.1 + turn('tap', 3) * .07 }),
  buy: S => { buf(S, 'switch', {}, .3); S.buf('coin0', N.coin(0), .05, .35, { wet: .2 }); line(S, 'glock', [S.scale(5), S.scale(7), S.scale(10)], .07, .4, .28, {}, { at: .1 }); },
  count: (S, o) => S.note('xylo', S.scale(3 + Math.floor((o.u || 0) * 12)), 0, .08, .13),
  drop: S => { buf(S, 'thump', {}, .4); S.buf('cloth0', N.cloth(0), 0, .3); S.note('clarinet', S.scale(2), .08, .22, .2, { slide: -3 }); },
  breakin: S => { S.duck(.4, .5); buf(S, 'glass', {}, .45, { wet: .3 }); buf(S, 'thump', {}, .4, { at: .16 }); },
  arrive: (S, o) => { const c = S.chord; if (o.mood > 1) for (let i = 0; i < 4; i++) S.note('brass', c[i % 2 ? 1 : 0] + 12, .15 + i * .15, .13, .2, { wet: .2 }); else for (const t of [.15, .37]) { S.hit('block', t, .34, { rate: .8 }); S.note('piano', c[0], t, .16, .3); } },
  stairs: (S, o) => { const f = Math.min(9, o.f || 1) - 1; for (let i = 0; i < 5; i++) { S.note('vibes', S.scale(f + i), i * .085, .35, .26 + i * .02, { wet: .3 }); if (i < 4) S.hit('shoe', i * .085, .1, { rate: .8 + i * .06 }); } },
  escape: (S, o) => { S.duck(.35, .8); const f = Math.min(9, o.f || 1) - 1; for (let i = 0; i < 6; i++) S.note('brass', S.scale(f + i) - 12, i * .06, i < 5 ? .1 : .5, .2 + i * .035, { wet: .3 }); line(S, 'glock', [S.scale(f + 5), S.scale(f + 7), S.scale(f + 10)], .06, .5, .2, {}, { at: .3 }); S.hit('crash', .3, .22, { wet: .3 }); },
  win: (S, o) => { S.duck(.75, 2); Voices.sing(S, { who: Voices.me, mood: 'prize', after: 1.35, vol: .8 }); const c = S.chord, r = [c[0], c[1], c[2], c[0] + 12]; r.forEach((m, i) => { S.note('brass', m, [0, .13, .26, .5][i], i < 3 ? .11 : .85, .34, { wet: .35 }); S.note('mute', m + 12, [0, .13, .26, .5][i], i < 3 ? .11 : .9, .2, { wet: .35 }); }); for (let i = 0; i < 7; i++) S.hit('snare', .5 - (7 - i) * .035, .05 + i * .012); for (const m of c) S.note('piano', m, .5, 1.2, .16, { wet: .3 }); S.hit('crash', .5, .3, { wet: .3 }); line(S, 'glock', [5, 7, 9, 10, 12, 14, 15].map(i => S.scale(i)), .06, .5, .16, {}, { at: .62 }); if (o.top) { line(S, 'brass', [c[1], c[2], c[0] + 12, c[1] + 12], .16, .15, .3, {}, { at: 1.35 }); c.forEach(m => S.note('brass', m + 12, 2.02, 1, .2, { wet: .4 })); S.note('timp', c[0] - 12, 2.02, .9, .4); S.hit('crash', 2.02, .3); } },
  caught: S => { S.duck(.85, 2.2); buf(S, 'thump', {}, .5); buf(S, 'clank', {}, .28, { at: .06, wet: .4 }); const k = S.key; [[k + 7, .2], [k + 6, .55], [k + 5, .9]].forEach(([m, t]) => { S.note('mute', m, t, .3, .32, { wet: .3, slide: -.6 }); S.note('brass', m - 12, t, .3, .13, { wet: .3 }); }); S.note('mute', k + 4, 1.25, .95, .34, { wet: .35, slide: -2.4 }); S.note('brass', k - 8, 1.25, .9, .13, { wet: .35, slide: -2.4 }); },
  // --- the thief
  step: (S, o) => { if (law === 'hush') { many(S, 'cloth', 3, o, .07, { rate: .6 }); return; } if (law === 'creak' && turn('plank', 2)) many(S, 'plank', 3, o, .26 * (o.soft ?? 1), { rate: .9 + turn('board', 5) * .07 }); if (law === 'clatter') S.note('oboe', S.scale(8) + turn('shoe', 2) * 2, .03, .05, .1, { slide: 4 });
    const [rate, soft] = GAIT[o.who] || [1, 1], ground = (FLOOR[S.place] || FLOOR.hotel)[o.hard ? 1 : 0], i = turn('step', 3), v = .28 * soft * (o.soft ?? 1), k = 1 - Math.min(.28, (o.heavy || 0) * .01); sole(S, ground, i, 0, v, rate * k); if (o.who === 'biscuit') sole(S, ground, (i + 1) % 3, .07, v * .7, 1.45); if (o.who === 'dapper' && i === 0) S.hit('shoe', .02, .035); if (o.who === 'nan' && i === 1) S.hit('block', .09, .04, { rate: 1.3 }); if ((o.heavy || 0) > 14 && i !== 2) S.buf('coin' + i, N.coin(i), .03, .035, { rate: .8 }); },
  grab: (S, o) => { const n = Math.min(12, o.n || 0), i = BAND[o.who] || 'glock', up = LOWER[i] || 0, e = EVEN[i] || 1; const w = turn('grab', 3); many(S, 'cloth', 3, o, .22); if (w === 1) S.note(i, S.scale(4 + n) + up, .065, .05, .16 * e, { wet: .2 }); S.note(i, S.scale(3 + n) + up, .02, w ? .1 : .16, .34 * e, { wet: .2 }); S.note(i, S.scale(5 + n) + up, w === 1 ? .11 : w ? .075 : .09, .3, .36 * e, { wet: .25 }); if (w === 2) S.note(i, S.scale(5 + n) + up, .2, .12, .12 * e, { wet: .3 }); if (o.kind === 'coins') many(S, 'coin', 3, o, .26); else if (n > 2) S.note('glock', S.scale(8 + n), .15, .3, .16, { wet: .3 }); },
  treasure: (S, o) => { S.duck(.4, .7); many(S, 'cloth', 3, o, .25); const i = BAND[o.who] || 'glock', up = LOWER[i] || 0; [[0, 2, 4, 7], [2, 0, 4, 7], [0, 4, 5, 7]][turn('treasure', 3)].forEach((k, j) => S.note(i, S.scale(k + 3) + up, .02 + j * .06, j > 2 ? .6 : .14, .27 * (EVEN[i] || 1), { wet: .3 })); S.hit('tri', .22, .22, { wet: .4 }); S.chord.forEach(m => S.note('strings', m + 12, .2, .5, .07, { wet: .4 })); },
  bag: (S, o) => { S.duck(.35, .6); buf(S, 'thump', o, .4); many(S, 'coin', 3, o, .4, { at: .06 }); many(S, 'coin', 3, o, .36, { at: .15, rate: 1.1 }); line(S, 'piano', [S.scale(0), S.scale(2), S.scale(5)], .08, .35, .44, o, { at: .05 }); },
  open: S => { const w = turn('open', 3); buf(S, 'switch', {}, .3); if (w) S.note('vibes', S.scale(w > 1 ? 9 : 4), w > 1 ? .29 : .05, .2, .09, { wet: .35 }); S.note('vibes', S.scale(5), .1, .3, .24, { wet: .35 }); S.note('vibes', S.scale(7), .2, .5, .26, { wet: .35 }); },
  throw: (S, o) => { const at = o.lands || .16; buf(S, 'whoosh', o, .36, { rate: 1.3 }); if (o.shattered) return; const m = matter(o.kind, S.place), soft = /cloth|cake|paper/.test(m); buf(S, 'thump', o, soft ? .36 : .3, { at, rate: 1.15 }); if (!knock(S, m, at, soft ? .42 : .36)) many(S, 'coin', 3, o, .2, { at: at + .01, rate: .8 }); },
  tip: (S, o) => { const near = o.why === 'shave' || o.why === 'escape'; const w = turn('tip', 3); S.note('glock', S.scale(7), 0, .15, .28, { wet: .25 }); if (w === 1) S.note('glock', S.scale(8), .045, .05, .12, { wet: .25 }); S.note('glock', S.scale(near ? 10 : 9), w > 1 ? .1 : .08, .4, .3, { wet: .3 }); if (w > 1) S.note('glock', S.scale(7), .2, .2, .1, { wet: .35 }); if (near) buf(S, 'whoosh', {}, .25); if (o.why === 'wallet') many(S, 'coin', 3, {}, .28, { at: .06 }); if (o.why === 'bow' || o.why === 'flowers') buf(S, 'claps', {}, .22); if (o.why === 'pose') S.hit('tri', .1, .15); },
  leap: (S, o) => { S.duck(.28, .35); buf(S, 'whoosh', o, .34, { rate: 1.1 }); S.note(o.who === 'biscuit' ? 'xylo' : 'clarinet', S.scale(1), 0, .24, (o.hunted ? .24 : .18) * (o.who === 'biscuit' ? 1.6 : 1), { slide: 9, wet: .15 }); if (o.who === 'nan') buf(S, 'jingle', o, .12); },
  land: (S, o) => { S.duck(.28, .2); if (o.floor) sole(S, (FLOOR[S.place] || FLOOR.hotel)[o.hard ? 1 : 0], turn('land', 3), .012, .3, .82); buf(S, 'thump', o, .82, { rate: o.who === 'pocket' || o.who === 'biscuit' ? 1.2 : 1 }); many(S, 'cloth', 3, o, .16); if (o.who === 'dapper') S.hit('shoe', .05, .15); },
  // A near thing, got away with: a wink on the thief's own instrument, up the chord of the moment, with three ways to finish.
  narrow: (S, o) => { S.duck(.2, .6); const i = BAND[o.who] || 'glock', c = S.chord, up = 12 + (LOWER[i] || 0), v = .3 * (EVEN[i] || 1), n = (m, at, len, k = 1) => S.note(i, m + up, at, len, v * k, { wet: .25 }), top = c[0] + 12; [c[0], c[1], c[2]].forEach((m, j) => n(m, j * .06, .07, .7 + j * .12));
    [() => n(top, .19, .42), () => { n(top, .19, .07); n(c[2], .27, .07, .8); n(top, .35, .32); }, () => { n(top, .19, .15); n(c[2], .4, .08); n(c[0], .5, .22, 1.1); S.hit('block2', .5, .16); }][turn('narrow', 3)](); }, // held; over the top and back; or two dry notes down, hat on
  ready: S => { line(S, 'vibes', [S.scale(2), S.scale(4), S.scale(7)], .065, .4, .32, {}, { wet: .35 }); S.hit('tri', .15, .14); },
  // the six special moves
  glide: (S, o) => { S.duck(.3, .8); buf(S, 'wings', o, .5); [0, 2, 4, 5, 7, 9, 11].forEach((k, i) => S.note('glock', S.scale(k + 1), i * .05, .35, .2, { wet: .4 })); },
  fade: S => { S.duck(.45, 1); buf(S, 'fall', {}, .3, { wet: .5 }); S.note('ghost', S.scale(5), 0, .9, .19, { slide: -12, wet: .5 }); S.note('vibes', S.scale(3), .05, .8, .22, { wet: .6 }); S.note('vibes', S.scale(3) + 6, .12, .8, .13, { wet: .6 }); },
  light: S => { S.duck(.3, .7); buf(S, 'boing', {}, .32); [0, 1, 2, 4, 5].forEach((k, i) => S.note('toy', S.scale(k + 2), .04 + i * .06, .25, .28, { wet: .25 })); },
  bow: S => { S.duck(.4, 1); const c = S.chord; S.note('mute', c[0] + 12, 0, .1, .3, { wet: .3 }); S.note('mute', c[2] + 12, .12, .1, .3, { wet: .3 }); c.forEach(m => S.note('brass', m + 12, .25, .5, .17, { wet: .35 })); buf(S, 'claps', {}, .4, { at: .2, wet: .4 }); },
  zoom: S => { S.duck(.3, .8); for (let i = 0; i < 7; i++) S.hit(i % 2 ? 'block' : 'block2', i * .05, .22, { rate: 1 + i * .06 }); buf(S, 'whoosh', {}, .4, { at: .2, rate: .9 }); S.note('xylo', S.scale(4), .3, .2, .3, { slide: 7 }); },
  // ---- the lift's odd rooms. Warnings (plunger, grope) climb; what they warn of lands low.
  gate: (S, o) => FX['lift-open'](S, o), ding: (S, o) => { FX['lift-bell'](S, o); FX['lift-arrive'](S, o); },
  jackpot: (S, o) => { S.duck(.6, 1.1); [0, .11, .22].forEach((t, i) => S.note('brass', S.scale(i * 2 + 2), t, .09, .26, { wet: .3 })); S.chord.forEach(m => S.note('brass', m + 12, .34, .6, .18, { wet: .35 })); for (let i = 0; i < 10; i++) S.note('glock', S.scale(i % 2 ? 9 : 7), .36 + i * .06, .1, .16, { wet: .3 }); },
  plunger: (S, o) => { S.duck(.35, .8); buf(S, 'spring', o, .72, { wet: .2 }); }, launch: (S, o) => { S.duck(.35, .4); buf(S, 'thump', o, .7, { rate: 1.3 }); for (let i = 0; i < 6; i++) S.note('xylo', S.scale(i * 2), .02 + i * .04, .06, .2, { wet: .2 }); },
  bumper: (S, o) => { const k = turn('bumper', 5); S.hit('block', 0, .4); S.note('xylo', S.scale(k + 3), 0, .08, .34, { wet: .2 }); S.note('vibes', S.scale(k + 5), .05, .4, .26, { wet: .3 }); if (o.v2) many(S, 'coin', 3, o, .3, { at: .08 }); },
  clack: (S, o) => { if (o.bell) S.note('glock', S.scale(turn('bell', 3) * 2 + 2), 0, .2, .13, { wet: .3 }); else S.hit('block2', 0, .12); }, drain: S => { [7, 5, 4, 2, 0].forEach((k, i) => S.note('xylo', S.scale(k), i * .08, .07, .22, { wet: .2 })); S.note('mute', S.scale(0), .42, .4, .22, { slide: -4, wet: .3 }); },
  yip: (S, o) => { buf(S, 'yip', o, .4, { rate: [1, 1.18, .9, 1.3][turn('yip', 4)] }); S.note('toy', S.scale(5 + turn('pup', 4)), .08, .12, .14, { wet: .2 }); },
  yap: (S, o) => { for (let i = 0; i < Math.min(5, o.n || 1); i++) buf(S, 'yip', o, .38 - i * .03, { at: i * .085 + (i % 2) * .02, rate: [1, 1.22, .86, 1.36, 1.1][i] }); },
  fetch: (S, o) => { S.duck(.35, .7); buf(S, 'yip', o, .4); buf(S, 'yip', o, .32, { at: .1, rate: 1.25 }); for (let i = 0; i < 12; i++) S.hit('block', .16 + i * .045, .24 - i * .014, { rate: 1.3 + i % 3 * .12 }); S.note('clarinet', S.scale(2), .08, .4, .2, { slide: 12, wet: .2 }); },
  fetched: (S, o) => { [4, 5, 7].forEach((k, i) => S.note('clarinet', S.scale(k), i * .09, .1, .22, { wet: .2 })); buf(S, 'yip', o, .4, { at: .3, rate: 1.2 }); buf(S, 'yip', o, .34, { at: .42, rate: .95 }); },
  evening: (S, o) => { if (turn('evening', 2)) buf(S, 'blower', o, .24, { wet: .2 }); else { S.note('accordion', S.scale(4), 0, .12, .18, { wet: .2 }); S.note('accordion', S.scale(5), .16, .24, .18, { wet: .2 }); } },
  gasp: (S, o) => { S.duck(o.again ? .5 : .92, o.again ? .5 : 1.3); buf(S, 'gasp', o, o.again ? .4 : .6, { wet: .3 }); if (!o.again) S.note('mute', S.scale(5), .55, .7, .22, { slide: -9, wet: .3 }); },
  cakedown: (S, o) => { S.duck(.4, .6); buf(S, 'creampie', o, .55); S.note('accordion', S.scale(3), .25, .3, .16, { slide: 3, wet: .3 }); }, munch: (S, o) => buf(S, 'munch', o, .42),
  snort: (S, o) => { S.duck(.3, .8); buf(S, 'snort', o, .6, { wet: .3 }); }, grope: (S, o) => { S.duck(.2, .7); S.buf('cloth0', N.cloth(0), 0, .5, { rate: .5 }); [0, 1, 2, 3].forEach(i => { S.note('timp', S.chord[0] - 12 + i, i * .16, .3, .2 + i * .04); S.note('oboe', S.scale(i + 1), i * .16, .1, .18, { wet: .2 }); }); },
  swat: (S, o) => { S.duck(.6, .6); buf(S, 'thump', o, .9, { rate: .6 }); buf(S, 'thump', o, .4, { rate: 1 }); S.note('timp', S.chord[0] - 12, 0, .6, .4); S.buf('cloth0', N.cloth(0), .06, .5, { rate: .6 }); },
  smack: (S, o) => { S.duck(.35, .5); buf(S, 'thump', o, .5); buf(S, 'icy', o, .45, { wet: .3 }); const n = 1 + Math.round((o.k || 0) / 3); for (let i = 0; i < n; i++) S.note('glock', S.scale(4 + i * 2), .5 + i * .1, .25, .24, { wet: .3 }); }, // the judges' marks: a better crash climbs higher
  blend: S => { S.hit('shoe', 0, .1); S.hit('shoe', .13, .1); S.note('vibes', S.scale(4), .05, .25, .2, { wet: .3 }); S.note('vibes', S.scale(4), .22, .3, .12, { wet: .5 }); }, // the same note twice
  wrongone: (S, o) => { S.duck(.4, .8); buf(S, 'bonk', o, .5); S.note('mute', S.scale(4), .14, .2, .26, { slide: 5, wet: .2 }); S.note('clarinet', S.scale(4), .42, .34, .24, { slide: -5, wet: .2 }); }, moustache: (S, o) => { buf(S, 'rip', o, .5); S.note('clarinet', S.scale(8), .18, .16, .21, { slide: 5, wet: .2 }); },
  // The night's rule, said in about a second. Each has a voice of its own, and night-bit brings it back now and then.
  night: (S, o) => { const f = NIGHT[o.rule]; if (!f) return; S.duck(.45, 1.2); f(S, o); },
  'night-bit': (S, o) => { const v = o.v2 ?? .2, b = turn('bit', 3); if (o.rule === 'dogs') { if (b === 1) S.buf('bark-' + S.place, BARK(S.place), 0, v * .8, { wet: .7, rate: .9 }); else buf(S, 'howl', o, v, { wet: .7, rate: b ? 1.15 : 1 }); } else if (o.rule === 'dark') { if (b === 1) buf(S, 'switch', o, v * 1.8, { wet: .6, rate: .6 }); else buf(S, 'owl', o, v, { wet: .6, rate: b ? .92 : 1 }); } else if (o.rule === 'hush') buf(S, 'clock', o, v * 2.6, { wet: .3 }); else if (o.rule === 'creak') buf(S, 'creak', o, v * 2.6, { wet: .4, rate: [.55, .7, .62][b] }); },
  // a harder rule beaten: the star goes up, sticks, and shines
  'star-won': S => { S.duck(.6, 1.8); [0, 2, 4, 5, 7].forEach((k, i) => S.note('glock', S.scale(k + 2), i * .07, .25, .16 + i * .02, { wet: .3 })); S.hit('snare', .3, .1); S.hit('tri', .46, .3, { wet: .5 }); S.chord.forEach((m, i) => { S.note('brass', m + 12, .46, .12, .2, { wet: .3 }); S.note('brass', m + 12, .64, .9, .24, { wet: .4 }); S.note('strings', m + 24, .64, 1.1, .06, { wet: .5 }); S.note('celesta', m + 24, .8 + i * .09, .6, .2, { wet: .5 }); }); },
  // which staircase: on tiptoe, with your pockets rattling, or the way you always go
  way: (S, o) => { if (o.side === 'quiet') { [7, 5, 4, 2].forEach((k, i) => S.note('clarinet', S.scale(k), i * .13, .06, .2 - i * .025, { wet: .3 })); buf(S, 'shh', o, .16, { at: .5 }); } else if (o.side === 'rich') { for (let i = 0; i < 4; i++) many(S, 'coin', 3, o, .26, { at: i * .08, rate: 1 + i * .08 }); [0, 2, 4, 7].forEach((k, i) => S.note('brass', S.scale(k), i * .08, i > 2 ? .4 : .07, .22, { wet: .3 })); } else [0, 2, 4].forEach((k, i) => { S.note('piano', S.scale(k), i * .12, .16, .28, { wet: .2 }); S.hit('shoe', i * .12, .1); }); },
  // Flourish: a drum roll and a puff of cards, then the reveal
  swap: (S, o) => { S.duck(.4, .7); for (let i = 0; i < 6; i++) S.hit('snare', i * .035, .06 + i * .02); buf(S, 'cards', o, .5, { at: .1 }); buf(S, 'puff', o, .45, { at: .2, wet: .3, rate: 1.2 }); [0, 2, 4].forEach((k, i) => S.note('accordion', S.scale(k + 1), .2 + i * .07, .18, .2, { wet: .3 })); },
  swapped: (S, o) => { S.duck(.6, .9); buf(S, 'cards', o, .5, { rate: 1.25 }); buf(S, 'puff', o, .5, { at: .05, wet: .35 }); S.hit('crash', .1, .18); S.chord.forEach(m => { S.note('brass', m + 12, .1, .1, .2, { wet: .3 }); S.note('brass', m + 12, .26, .55, .24, { wet: .35 }); }); S.note('glock', S.scale(9), .3, .5, .22, { wet: .4 }); },
  'twin-touched': (S, o) => { buf(S, 'cards', o, .32, { rate: 1.5 }); S.note('clarinet', S.scale(4), .05, .3, .2, { slide: -5, wet: .2 }); },
  'twin-end': (S, o) => { buf(S, 'cards', o, .26, { rate: .8 }); buf(S, 'puff', o, .2, { at: .06, rate: 1.5 }); S.note('accordion', S.scale(2), .05, .22, .14, { wet: .3 }); },
  tea: S => { S.duck(.3, 1.1); buf(S, 'kettle', {}, .32, { wet: .25 }); line(S, 'celesta', [S.scale(5), S.scale(4), S.scale(2), S.scale(3)], .13, .4, .28, {}, { wet: .35 }); },
  'move-end': S => { S.note('vibes', S.scale(4), 0, .2, .26, { wet: .3 }); S.note('vibes', S.scale(2), .11, .4, .24, { wet: .3 }); },
  pose: S => { S.hit('block2', 0, .22); S.hit('tri', .05, .22, { wet: .4 }); S.note('celesta', S.scale(7), .05, .5, .22, { wet: .4 }); },
  wrapped: S => { buf(S, 'paper', {}, .4); line(S, 'toy', [S.scale(3), S.scale(5), S.scale(7)], .08, .3, .28, {}, { at: .1 }); },
  unwrap: S => buf(S, 'rip', {}, .45),
  crowd: S => line(S, 'clarinet', [S.scale(1), S.scale(2), S.scale(4)], .08, .16, .19, {}, { wet: .2 }),
  double: S => { buf(S, 'paper', {}, .34); S.note('mute', S.scale(2), .04, .24, .24, { slide: 7, wet: .2 }); },
  wrap: S => { for (let i = 0; i < 6; i++) buf(S, 'pop', {}, .3, { at: i * .05, rate: .8 + (i * 7 % 5) * .16 }); },
  'trick-end': S => S.note('clarinet', S.scale(3), 0, .2, .18, { slide: -5 }),
  smoke: (S, o) => { S.duck(.6, 1); buf(S, 'puff', o, .65, { wet: .3 }); S.hit('crash', 0, .16); S.note('ghost', S.scale(2), .1, .7, .2, { slide: 8, wet: .5 }); },
  lost: S => line(S, 'mute', [S.scale(2), S.scale(1), S.scale(0)], .14, .16, .18, {}, { at: .12 }), // something fell out of the bag
  // --- how people carry themselves
  scuff: (S, o) => many(S, 'scuff', 3, o, .3), pant: (S, o) => many(S, 'pant', 3, o, .3, { rate: { biscuit: 1.35, pocket: 1.2, nan: .95, velvet: 1.1, dapper: .9 }[o.who] || 1 }),
  'fall-top': (S, o) => buf(S, 'whirl', o, .34 * (o.near ?? 1), { at: .1 }), 'fall-sit': (S, o) => buf(S, 'plump', o, .42 * (o.near ?? 1), { at: .16 }), 'fall-boat': (S, o) => buf(S, 'seesaw', o, .56 * (o.near ?? 1), { at: .2 }), 'fall-tip': (S, o) => buf(S, 'timber', o, .27 * (o.near ?? 1), { at: .2 }),
  // --- the society: three notes that stop short, until the last piece finishes them
  'society-piece': (S, o) => { S.duck(.4, 1.5); const a = o.art; buf(S, a === 'seal' ? 'wax' : a === 'barnaby' ? 'pin' : 'paper', o, a === 'paper' || a === 'letter' || a === 'label' ? .36 : .5, { rate: a === 'letter' ? .8 : a === 'label' ? 1.3 : 1 }); if (a === 'letter') buf(S, 'wax', o, .34, { at: .02 }); const who = a === 'rival' ? 'mute' : a === 'barnaby' ? 'oboe' : 'clarinet'; [[.32, 0], [.52, 3], [.72, 2]].forEach(([t, k], i) => S.note(who, S.scale(k), t, i > 1 ? .75 : .17, who === 'clarinet' ? .22 : .18, { wet: .4 })); S.note('vibes', S.chord[0] + 12, .72, .9, .15, { wet: .5 }); },
  'society-end': S => { S.duck(.65, 3); const c = S.chord; [[0, 0, .17], [.2, 3, .17], [.4, 2, .5], [1, 0, .17], [1.2, 3, .17], [1.4, 2, .24], [1.66, 5, 1.2]].forEach(([t, k, l]) => { S.note('clarinet', S.scale(k), t, l, .25, { wet: .4 }); if (t > .9) S.note('celesta', S.scale(k + 5), t, l, .15, { wet: .5 }); }); c.forEach((m, i) => { S.note('strings', m + 12, 1.66 + i * .02, 1.3, .1, { wet: .5 }); S.note('brass', m, 1.66, .9, .13, { wet: .4 }); }); S.note('timp', c[0] - 12, 1.66, .9, .3); S.hit('tri', 1.72, .2, { wet: .5 }); },
  'society-board': (S, o) => { buf(S, 'paper', o, .2, { rate: 1.15 }); buf(S, 'pin', o, .5, { at: .12, rate: 1 + turn('pin', 3) * .06 }); S.note('oboe', S.scale(0), .2, .2, .12, { wet: .3 }); },
  // --- guards
  voice: (S, o) => Voices.sing(S, o),
  huh: S => { const w = turn('huh', 3); if (w === 1) S.note('clarinet', S.scale(1), 0, .05, .1); S.note('clarinet', S.scale(2), w === 1 ? .055 : 0, w > 1 ? .1 : .16, .13, { slide: w > 1 ? 2 : 4 }); if (w > 1) S.note('clarinet', S.scale(3), .12, .1, .12, { slide: 2 }); },
  hm: S => { const w = turn('hm', 3); if (w === 1) S.note('clarinet', S.scale(1), 0, .07, .11); if (w > 1) S.note('clarinet', S.scale(2), 0, .06, .1); S.note('clarinet', S.scale(1), w ? w > 1 ? .065 : .11 : 0, .2, .15, { slide: 3 }); }, // always heard, whether or not the guard has something to say
  spotted: (S, o) => { S.duck(.35, .6); alarm(S, o); },
  'dog-spots': (S, o) => { S.duck(.3, .5); FX.bark(S, o); S.note('brass', S.chord[1] + 12, 0, .2, .2, { slide: 1 }); },
  'guard-step': (S, o) => { const g = (FLOOR[S.place] || FLOOR.hotel)[o.hard ? 1 : 0], i = turn('guard', 3); sole(S, g, i, 0, .5 * (o.near ?? 1), o.who === 'chief' ? .7 : .84); if (o.who === 'chief') buf(S, 'jingle', o, .05 * (o.near ?? 1), { at: .03, rate: .7 }); },
  bonk: (S, o) => { S.duck(.3, .4); buf(S, 'bonk', o, .55, { wet: .15 }); if (o.kind) knock(S, matter(o.kind, S.place), .015, .2); [[7, 9, 6, 8], [9, 7, 8, 6], [7, 8, 9, 7]][turn('birds', 3)].forEach((k, i) => S.note('celesta', S.scale(k), .3 + i * .11, .2, .12, { wet: .3 })); },
  slip: (S, o) => { S.duck(.3, .45); const w = turn('slip', 3); if (w === 1) S.note('clarinet', S.scale(6), 0, .04, .16); S.note('clarinet', S.scale(7), w === 1 ? .04 : 0, w > 1 ? .17 : .22, .3, { slide: w > 1 ? -10 : -14 }); buf(S, 'bonk', o, .5, { at: .2 }); },
  // the portrait: up, down, sore arms, a guard peering at it, and the frame giving out
  raise: (S, o) => { S.buf('cloth0', N.cloth(0), 0, .3); S.note('mute', S.scale(4), .03, .16, .2, { slide: 3, wet: .2 }); }, lower: (S, o) => { S.buf('cloth1', N.cloth(1), 0, .24); S.note('mute', S.scale(4), 0, .14, .13, { slide: -4 }); },
  ache: S => S.note('clarinet', S.scale(1), 0, .22, .2, { slide: -3 }), inspect: S => { S.note('celesta', S.scale(8), .4, .2, .16, { wet: .3 }); S.note('celesta', S.scale(5), .54, .3, .16, { wet: .3 }); },
  worn: (S, o) => { S.duck(.3, .5); buf(S, 'paper', o, .45, { rate: .8 }); buf(S, 'clank', o, .35, { at: .12 }); S.note('clarinet', S.scale(5), .05, .45, .24, { slide: -12 }); },
  wobble: (S, o) => { S.duck(.35, .4); buf(S, 'plates', o, .7, { rate: .96 + .04 * turn('wobble', 3) }); }, topple: (S, o) => { S.duck(.35, .7); buf(S, 'tierfall', o, .5); }, cakehit: (S, o) => { S.duck(.35, .4); buf(S, 'creampie', o, .5); },
  jelly: (S, o) => { S.duck(.25, .3); buf(S, 'boing', o, .5); },
  trapdoor: (S, o) => { S.duck(.3, .6); buf(S, 'switch', o, .4); buf(S, 'fall', o, .45, { at: .05 }); S.note('clarinet', S.scale(7), .05, .45, .19, { slide: -19 }); buf(S, 'thump', o, .35, { at: .5 }); },
  bowled: (S, o) => { S.duck(.35, .4); const w = turn('bowled', 3); for (let i = 0; i < 6; i++) S.hit((i + w) % 2 ? 'block' : 'block2', [[0, .02, .06, .09, .15, .22], [0, .03, .05, .11, .14, .25], [0, .015, .07, .1, .17, .2]][w][i], .4 - i * .04, { rate: .8 + ((i + w) * 5 % 4) * .12 }); },
  shrug: (S, o) => { S.duck(.25, .3); if (o.who === 'ghost') { buf(S, 'fall', o, .3, { wet: .5 }); S.note('ghost', S.scale(4), 0, .4, .17, { slide: 4, wet: .5 }); } else { buf(S, 'bonk', o, .35, { rate: .8 }); if (o.kind) knock(S, matter(o.kind, S.place), .015, .1); } },
  clue: S => { S.duck(.3, .6); S.note('clarinet', S.scale(0), 0, .09, .17); S.note('clarinet', S.scale(2), .13, .09, .17); S.note('clarinet', S.scale(5), .26, .3, .2, { slide: 2 }); S.note('celesta', S.scale(9), .34, .4, .15, { wet: .4 }); }, // the detective: a-ha!
  admire: S => { S.note('celesta', S.scale(4), 0, .2, .16, { wet: .3 }); S.note('celesta', S.scale(6), .1, .35, .16, { wet: .3 }); }, woke: S => S.note('clarinet', S.scale(2), .1, .2, .16, { slide: 4 }),
  jewels: (S, o) => { many(S, 'coin', 3, o, .3); line(S, 'celesta', [5, 6, 7, 9, 10, 12].map(k => S.scale(k)), .045, .3, .15, o, { wet: .35 }); },
  camera: S => { S.duck(.3, .5); for (const t of [0, .17]) { S.hit('block2', t, .32, { rate: 1.5 }); S.note('toy', S.scale(9), t, .12, .38, { wet: .2 }); } buf(S, 'switch', {}, .25, { at: .34, rate: 1.4 }); },
  lit: S => { S.duck(.3, .4); buf(S, 'switch', {}, .42); S.note('brass', S.chord[1] + 12, .04, .25, .23, { slide: -1, wet: .2 }); },
  wary: S => { S.note('strings', S.chord[0], 0, .8, .37, { wet: .3 }); S.note('strings', S.chord[0] + 1, .1, .7, .23, { wet: .3 }); S.hit('block', 0, .35, { rate: .8 }); },
  search: S => { const w = turn('search', 3); if (w === 2) S.note('brass', S.chord[0], .1, .07, .24); S.note('brass', S.chord[0], 0, w > 1 ? .07 : .18, .31); if (w === 1) S.hit('block', 0, .2, { rate: .7 }); S.note('brass', S.chord[0] + 1, .2, .55, .33, { wet: .25 }); S.note('timp', S.chord[0] - 12, .2, .6, .35); },
  backup: S => { S.duck(.35, .6); S.hit('block', 0, .3, { rate: .7 }); S.hit('block', .14, .3, { rate: .7 }); S.note('brass', S.chord[1], .28, .35, .24, { slide: -2, wet: .2 }); },
  panel: S => { buf(S, 'switch', {}, .4); buf(S, 'down', {}, .22, { at: .05 }); line(S, 'vibes', [S.scale(7), S.scale(5), S.scale(3), S.scale(5)], .1, .4, .26, {}, { at: .14, wet: .35 }); },
  // --- dogs
  sniff: (S, o) => S.place === 'factory' ? buf(S, 'tinwind', o, .32 * (o.near ?? 1)) : many(S, 'sniff', 3, o, .48 * (o.near ?? 1), { rate: (DOG[S.place] || [330])[0] > 400 ? 1.25 : 1 }),
  growl: (S, o) => { S.duck(.3, .6); if (S.place === 'factory') buf(S, 'tinwind', o, .62, { rate: .7 }); else buf(S, 'growl', o, .55 * (o.near ?? 1), { rate: { museum: .85, theatre: 1.6, hotel: 1.2 }[S.place] || (OWN[S.place] && OWN[S.place].growl) || 1 }); },
  bark: (S, o) => S.buf('bark-' + S.place, BARK(S.place), 0, (S.place === 'factory' ? .66 : .55) * (o.near ?? 1), { wet: .2, rate: 1 + turn('bark', 3) * .06 }),
  // --- owners and rivals
  snore: (S, o) => buf(S, 'snore', o, .4 * (o.near ?? 1), { rate: SNORE[o.who] || 1 }),
  wake: (S, o) => { S.duck(.5, .9); S.note('mute', S.scale(-1), 0, .42, .3, { slide: 12, wet: .25 }); S.note('brass', S.chord[1] + 12, .32, .35, .24, { wet: .3 }); S.note('brass', S.chord[0] + 13, .32, .35, .15, { wet: .3 }); S.hit('crash', .32, .2); },
  shout: (S, o) => Voices.sing(S, { who: o.who, mood: 'wake', vol: .85 }),
  settle: (S, o) => { S.note('clarinet', S.scale(3), 0, .3, .19, { slide: -3, wet: .25 }); buf(S, 'snore', o, .3, { at: .3, rate: SNORE[o.who] || 1 }); },
  scream: S => { S.duck(.5, .8); Voices.sing(S, { who: 'walker', mood: 'scream', vol: 1, wet: .35 }); },
  pinch: (S, o) => { S.note('celesta', S.scale(7), 0, .15, .25, { wet: .3 }); S.note('celesta', S.scale(9), .08, .4, .25, { wet: .3 }); buf(S, 'snore', o, .14, { at: .2, rate: 1.4 }); },
  rival: (S, o) => { [[0, 2], [.12, 4], [.24, 3]].forEach(([t, k]) => S.note('oboe', S.scale(k), t, .12, .24, { wet: .2 })); },
  'rival-take': (S, o) => { S.note('oboe', S.scale(5), 0, .16, .2, { slide: -3 }); many(S, 'coin', 3, o, .16); },
  'rival-out': S => { S.note('oboe', S.scale(4), 0, .12, .22); S.note('oboe', S.scale(1), .13, .3, .22, { slide: -2, wet: .3 }); },
  understudy: S => { line(S, 'mute', [S.scale(1), S.scale(3), S.scale(5), S.scale(8)], .075, .16, .18, {}, { wet: .3 }); S.hit('choke', .3, .2); },
  bowout: (S, o) => { S.note('mute', S.scale(4), 0, .3, .2, { slide: -5, wet: .3 }); buf(S, 'claps', o, .24, { at: .1 }); },
  conga: S => { for (const [t, k] of [[0, 2], [.13, 2], [.26, 2], [.4, 4]]) { S.note('accordion', S.scale(k), t, .1, .26); S.hit('block2', t, .2); } S.note('accordion', S.scale(5), .54, .25, .28); S.hit('tom', .54, .4); },
  // --- things to use
  click: S => buf(S, 'click', {}, .4, { rate: 1 + turn('click', 3) * .06 }),
  safe: S => { S.duck(.3, .6); buf(S, 'safe', {}, .5, { wet: .25 }); S.note('glock', S.scale(7), .2, .5, .26, { wet: .3 }); },
  vent: (S, o) => { buf(S, 'switch', o, .24, { rate: .8 }); S.note('clarinet', S.scale(0), .03, .32, .16, { slide: 14 }); buf(S, 'whoosh', o, .42, { at: .04, wet: .5, rate: .85 }); },
  ride: S => { S.note('clarinet', S.scale(1), 0, .45, .22, { slide: 12, wet: .2 }); buf(S, 'wheels', {}, .34, { rate: 1.15 }); },
  trolley: S => { many(S, 'coin', 3, {}, .07, { rate: .55 }); S.hit('block', 0, .13, { rate: .75 + turn('trolley', 3) * .09 }); },
  crash: (S, o) => { S.duck(.45, .6); buf(S, 'crash', o, .58, { wet: .2 }); if (o.kind !== undefined) knock(S, matter(o.kind, S.place), .03, .34); }, china: (S, o) => { S.duck(.4, .6); buf(S, 'glass', o, .55, { rate: .8 }); buf(S, 'crash', o, .32); },
  hop: (S, o) => S.note('xylo', S.scale(3), 0, .15, .34, { slide: 5 }),
  dark: S => { S.duck(.35, .6); buf(S, 'switch', {}, .45); buf(S, 'down', {}, .36, { at: .05, wet: .3 }); }, lights: S => { buf(S, 'switch', {}, .45); S.note('vibes', S.scale(5), .05, .5, .24, { wet: .3 }); },
  // --- loot with ideas of its own
  tick: S => { S.duck(.25, .15); S.hit('block2', 0, .8, { rate: 1.3 }); S.note('toy', S.scale(7), 0, .08, .5); }, ring: (S, o) => { S.duck(.35, .5); buf(S, 'clockbell', o, .7); },
  // surprises in a lost bag: a squeeze and a wheeze, a spring and paper, and a clarinet that wishes it hadn't
  squeaky: (S, o) => { buf(S, 'chick', o, .34, { rate: [1, 1.09, .94][turn('chick', 3)] }); }, spring: (S, o) => { buf(S, 'rubber', o, .5, { rate: 1.25 }); buf(S, 'paper', o, .34, { at: .05 }); S.note('toy', S.scale(9), .16, .3, .2, { wet: .2 }); },
  whiff: (S, o) => { buf(S, 'raspberry', o, .1, { rate: 1.5 }); S.note('clarinet', S.scale(4), .1, .2, .2, { slide: -2 }); S.note('clarinet', S.scale(2), .34, .5, .2, { slide: -7 }); },
  waddle: (S, o) => { S.hit('block', 0, .11, { rate: 1.4 }); S.hit('block', .12, .1, { rate: 1.15 }); },
  splat: (S, o) => { S.duck(.25, .3); buf(S, 'splat', o, .5); }, crack: S => { buf(S, 'crackle', {}, .32); S.note('celesta', S.scale(4), .05, .25, .16, { slide: -2 }); },
  squawk: (S, o) => buf(S, 'squawk', o, .42), plink: S => { for (let i = 0; i < 2; i++) S.note('toy', S.scale(3 + turn('plink', 7)), i * .08, .35, .3, { wet: .25 }); },
  // --- hazards, showpieces and the top floors
  hurt, zap: S => { S.duck(.4, .5); buf(S, 'zap', {}, .42); }, laser: S => buf(S, 'hum', {}, .22), armed: S => { S.duck(.6, .9); buf(S, 'switch', {}, .45); buf(S, 'down', {}, .4, { at: .04 }); S.note('brass', S.chord[0], .45, .6, .26, { slide: 1, wet: .3 }); },
  train: S => { hurt(S, {}); S.note('accordion', S.scale(4), .08, .4, .24, { wet: .3 }); S.note('accordion', S.scale(6), .08, .4, .24, { wet: .3 }); buf(S, 'chugs', {}, .35, { at: .3 }); },
  whistle: S => { S.duck(.5, 1.1); for (const [t, l] of [[0, .22], [.3, .7]]) for (const k of [4, 6, 7]) S.note('accordion', S.scale(k), t, l, .22, { wet: .4 }); buf(S, 'puff', {}, .22); },
  swell: S => buf(S, 'wave', {}, .32, { rate: .75 }), wave: S => buf(S, 'wave', {}, .42), splash: S => { hurt(S, {}); buf(S, 'splash', {}, .55); },
  storm: S => { S.duck(.5, 1.2); buf(S, 'wave', {}, .5, { rate: .8 }); S.note('timp', S.chord[0] - 12, 0, .9, .55); S.note('brass', S.chord[0], .1, .8, .26, { slide: 1, wet: .3 }); S.hit('crash', .05, .3); },
  creak: S => buf(S, 'creak', {}, .15, { rate: .8 + turn('creak', 3) * .12 }), barrel: (S, o) => { hurt(S, o); knock(S, 'wood', .01, .18); buf(S, 'wheels', o, .2, { rate: .8 }); }, thump: (S, o) => { const w = turn('knock', 3); S.hit('tom', 0, .1, { rate: 1.6 }); S.hit('block', 0, .2, { rate: [.7, .76, .65][w] }); if (w) S.hit('block', w * .05, .07, { rate: .9 }); },
  trapbeat: (S, o) => { S.hit('shoe', 0, .24); S.note('xylo', S.scale(o.k % 4 ? 3 : 5), 0, .1, .2); }, encore: S => { S.duck(.5, .9); line(S, 'brass', [0, 1, 2, 4, 5].map(k => S.scale(k)), .07, .12, .28, {}, { swell: 1, wet: .3 }); S.hit('crash', .3, .3); },
  spotlight: S => { S.hit('tri', 0, .2, { wet: .4 }); buf(S, 'claps', {}, .22); }, dim: S => { S.note('mute', S.scale(2), 0, .32, .28, { slide: -2, wet: .2 }); buf(S, 'boo', {}, .16); }, heckled: S => { hurt(S, {}); buf(S, 'boo', {}, .45, { wet: .3 }); },
  hush: S => buf(S, 'shh', {}, .16, { rate: 1.1 }), tune: S => S.hit('choke', 0, .2),
  bones: S => { S.duck(.6, 1.1); buf(S, 'bones', {}, .6, { wet: .4 }); S.note('timp', S.chord[0] - 12, 0, 1, .55); S.note('xylo', S.scale(0), .5, .3, .3, { slide: -5 }); }, claw: S => { S.duck(.6, 1); buf(S, 'gears', {}, .55); S.note('timp', S.chord[0] - 12, 0, .8, .4); },
  kraken: S => { S.duck(.6, 1.3); buf(S, 'deep', {}, .7, { wet: .35 }); S.note('timp', S.chord[0] - 12, 0, 1, .5); }, show: S => { S.duck(.6, 1.2); for (let i = 0; i < 12; i++) S.hit('snare', i * .045, .08 + i * .018); S.chord.forEach(m => S.note('brass', m + 12, .55, .6, .2, { wet: .4 })); S.hit('crash', .55, .35); buf(S, 'claps', {}, .4, { at: .55 }); },
  aim: S => { S.duck(.3, .4); buf(S, 'gears', {}, .22, { rate: 1.5 }); S.note('clarinet', S.scale(5), 0, .4, .22, { slide: -7 }); }, slam: S => { S.duck(.5, .6); buf(S, 'clank', {}, .6, { wet: .25 }); S.note('timp', S.chord[0] - 12, 0, .5, .45); },
  charge: S => { S.duck(.3, .5); buf(S, 'bones', {}, .35, { rate: 1.3 }); S.note('brass', S.chord[0] - 12, 0, .5, .28, { slide: 7 }); }, clang: (S, o) => { S.duck(.35, .5); buf(S, 'clank', o, .5, { rate: 1.4, wet: .4 }); }, thud: S => { S.duck(.4, .4); buf(S, 'thump', {}, .8, { rate: .8 }); buf(S, 'bones', {}, .22); S.note('timp', S.chord[0] - 12, 0, .3, .25); },
  slapped: S => { hurt(S, {}); buf(S, 'splat', {}, .5); }, grabbed: S => { S.duck(.35, .4); buf(S, 'clank', {}, .4, { rate: 1.5 }); S.note('clarinet', S.scale(1), .05, .4, .22, { slide: 9 }); }, fell: S => { S.duck(.4, .8); S.note('clarinet', S.scale(8), 0, .6, .21, { slide: -22 }); buf(S, 'fall', {}, .35); buf(S, 'thump', {}, .5, { at: .58 }); },
  blink: (S, o) => { S.note('ghost', S.scale(3), 0, .3, .24, { slide: 12, wet: .5 }); buf(S, 'puff', o, .32, { rate: 1.5 }); S.hit('tri', .22, .16, { wet: .4 }); },
  // --- the live surprises: each warning lasts as long as the picture's
  rattling: (S, o) => { S.duck(.3, 1.2); buf(S, 'door', o, .65); S.note('timp', S.chord[0] - 12, 1.2, .5, .22); },
  burst: (S, o) => { S.duck(.35, .8); buf(S, 'crash', o, .35); buf(S, 'gush', o, .36); line(S, 'clarinet', [0, 2, 3, 5].map(k => S.scale(k)), .09, .16, .13); },
  tipout: (S, o) => { S.duck(.35, .5); buf(S, 'splash', o, .42); S.note('clarinet', S.scale(5), 0, .3, .18, { slide: -10 }); }, through: (S, o) => { S.duck(.4, .6); buf(S, 'plaster', o, .55, { wet: .3 }); }, skid: (S, o) => buf(S, 'skid', o, .24, { rate: .94 + turn('skid', 3) * .06 }),
  teeter: (S, o) => { S.duck(.4, .6); buf(S, 'teeter', o, .76, { wet: .3 }); S.note('oboe', S.scale(4), .05, .4, .19, { slide: 1 }); },
  clatter: (S, o) => { const k = o.k || 0; S.duck(.3, .4); many(S, 'armour', 3, o, .7 + (o.last ? .02 : 0), { wet: .35, rate: 1 + k * .035 }); S.note('xylo', S.scale(k), 0, .3, .3, { wet: .3 }); if (o.last) { S.duck(.4, .7); S.note('timp', S.chord[0] - 12, 0, .8, .45); S.hit('crash', .02, .22); buf(S, 'lid', o, .3, { at: .4, wet: .35 }); } }, // each suit a step higher, then a helmet spins to a stop
  pump: (S, o) => buf(S, 'pump', o, .7 + .1 * clamp(o.k || 0, 0, 1), { rate: .85 + .55 * clamp(o.k || 0, 0, 1) }), squeak: (S, o) => buf(S, 'squeak', o, .3),
  letgo: (S, o) => { S.duck(.35, 1); buf(S, 'pop', o, .3); buf(S, 'raspberry', o, .42, { rate: 1.15 }); buf(S, 'raspberry', {}, .22, { at: 1.2, rate: 1.28 }); buf(S, 'raspberry', {}, .13, { at: 2.28, rate: 1.05 }); },
  boing: (S, o) => buf(S, 'rubber', o, .55, { rate: [1, 1.12, .9][turn('rubber', 3)] }), limp: (S, o) => { buf(S, 'raspberry', o, .22, { rate: .72 }); S.note('clarinet', S.scale(2), .3, .7, .12, { slide: -9 }); },
  fuse: (S, o) => { buf(S, 'fizz', o, .3); for (let i = 0; i < 4; i++) S.hit('block', i * .22, .1 + i * .05, { rate: 1 + i * .1 }); },
  boom: (S, o) => { S.duck(.6, .9); buf(S, 'cannon', o, .75, { wet: .3 }); S.note('timp', S.chord[0] - 12, 0, .9, .45); S.note('clarinet', S.scale(0), .08, .55, .2, { slide: 19 }); }, // up and over
  plonk: (S, o) => { S.duck(.35, .4); buf(S, 'thump', o, .8); buf(S, 'boing', o, .32, { at: .04, rate: .9 }); if (o.me) S.chord.forEach(m => S.note('brass', m + 12, .1, .3, .13, { wet: .3 })); },
  cane: S => { S.note('mute', S.scale(3), 0, .3, .27, { slide: -1, wet: .3 }); S.note('mute', S.scale(3) - 1, .34, .75, .29, { slide: -3, wet: .3 }); }, // the audience has seen enough
  swish: (S, o) => { buf(S, 'whoosh', o, .42); S.note('ghost', S.scale(2), 0, .22, .16, { slide: 10 }); },
  offstage: (S, o) => { S.duck(.3, .6); line(S, 'xylo', [7, 5, 4, 2, 0].map(k => S.scale(k)), .07, .25, .28); buf(S, 'claps', o, .3, { at: .2 }); },
  scooped: (S, o) => { buf(S, 'splash', o, .32); line(S, 'clarinet', [0, 2, 4, 5].map(k => S.scale(k)), .07, .15, .13); }, clonked: (S, o) => { hurt(S, {}); many(S, 'armour', 3, o, .4); }, bopped: (S, o) => { hurt(S, {}); buf(S, 'rubber', o, .4, { rate: .8 }); },
  squashed: (S, o) => { hurt(S, {}); buf(S, 'boing', o, .3, { rate: .7 }); }, hooked: (S, o) => { hurt(S, {}); S.note('clarinet', S.scale(3), .05, .35, .2, { slide: 12 }); },
  // --- the mystery elevator. The glassy voice belongs to the lift: it calls, hums along on the way, and sings the room that isn't there.
  'lift-come': (S, o) => { const c = S.chord; buf(S, 'groan', o, .42, { wet: .3, rate: .85 }); buf(S, 'groan', o, .34, { at: .62, wet: .3, rate: 1.1 }); for (let i = 0; i < 9; i++) { const t = 1.2 * (i / 9) ** 1.6; S.hit('block', t, .2, { rate: 1.3 - i * .05 }); buf(S, 'click', o, .16, { at: t, rate: .75 }); } buf(S, 'thump', o, .4, { at: 1.24, rate: .85 }); buf(S, 'switch', o, .22, { at: 1.27, rate: .7 }); tuned(S, 'glassy', 76, c[0] + 12, .3, .15); tuned(S, 'glassy', 76, c[c.length - 1] + 12, .75, .17); }, // an invitation: two notes up, and left hanging
  'lift-bell': (S, o) => { const m = S.chord[1] + 12; S.duck(.25, .6); tuned(S, 'oddbell', 76, m, 0, .56, .35); tuned(S, 'oddbell', 76, m - .22, .27, .32, .35); }, // the second ding is a shade flat, so the two quarrel
  'lift-shut': (S, o) => { S.buf('gate0', N.gate(0), 0, .48, { wet: .2 }); buf(S, 'switch', o, .42, { at: .44, rate: .85 }); S.hit('block', .45, .2, { rate: .7 }); },
  'lift-open': (S, o) => { buf(S, 'switch', o, .36, { rate: 1.1 }); S.buf('gate1', N.gate(1), .1, .6, { wet: .2 }); S.hit('block', .56, .15, { rate: .85 }); },
  'lift-ride': (S, o) => { // up or down an octave, a pause where it ought to stop, then three steps more. Each floor clicks by sooner than the last.
    const c = S.chord, way = o.up === false ? -1 : 1, from = way > 0 ? c[0] - 12 : c[0], T = (o.secs || 1.9) / 1.9, bend = u => way * (u < .6 ? 20 * u : u < .74 ? 12 : 12 + (u - .74) * 11.5); S.duck(.4, 1.9 * T);
    for (let i = 0; i < 13; i++) tuned(S, 'motor', 50, from + bend(i / 12), i * .145 * T, .22 * Math.min(1, .4 + i * .2), .1);
    for (let i = 0; i < 13; i++) { const t = .05 + 1.9 * T * (i / 12) ** .62; buf(S, 'click', o, .26, { at: t, rate: .8 + way * i * .025 }); S.hit('block2', t, .13, { rate: 1 + way * i * .03 }); }
    [0, 1, 2, 1].forEach((k, i) => tuned(S, 'glassy', 76, c[(way > 0 ? k : 2 - k) % c.length] + 12, (.2 + i * .42) * T, .24, .5)); },
  'lift-arrive': (S, o) => { // everything holds its breath, then a chord from the flat side of the key: at home in a minor tune, from nowhere in a major one. A toy piano isn't sure about it.
    const k = S.key, up = [8, 12, 15, 19, 22, 26]; S.duck(.85, 1.7); buf(S, 'shh', o, .1, { rate: .7, wet: .5 });
    up.forEach((n, i) => tuned(S, 'glassy', 76, k + n, .32 + i * .07, .15, .6)); up.slice(0, 4).forEach((n, i) => S.note('strings', k + n, .34, 1.3, .075, { wet: .5, pan: (i - 1.5) * .3 })); up.forEach((n, i) => S.note('celesta', k + n + (n < 15 ? 12 : 0), .32 + i * .07, .7, .13, { wet: .5 })); S.note('toy', k + 26, 1.15, .2, .2, { wet: .4 }); S.note('toy', k + 27, 1.3, .3, .16, { wet: .4 }); },
  'lift-gone': (S, o) => { buf(S, 'click', o, .2, { rate: .7 }); buf(S, 'groan', o, .3, { at: .04, wet: .25, rate: .95 }); buf(S, 'groan', o, .22, { at: .5, wet: .35, rate: .7 }); S.note('clarinet', S.scale(1), .15, .7, .15, { slide: -5, wet: .3 }); },
  // --- the way out
  signal: S => { S.duck(.6, 1.3); const c = S.chord; for (const [t, m, l] of [[0, c[0], .12], [.16, c[0], .12], [.32, c[2], .4], [.8, c[0], .12], [.96, c[2], .5]]) { S.note('brass', m + 12, t, l, .3, { wet: .35 }); S.note('mute', m + 12, t, l, .16, { wet: .4 }); } }, // calling for a way out
  arrived: (S, o) => { buf(S, AWAY[o.who] || 'whoosh', {}, .42); FX.go(S); },
  go: S => { S.duck(.4, .8); const c = S.chord; S.note('brass', c[0] + 12, .12, .09, .32, { wet: .25 }); S.note('brass', c[1] + 12, .24, .09, .32, { wet: .25 }); c.forEach(m => S.note('brass', m + 12, .38, .5, .22, { wet: .35 })); S.hit('crash', .38, .3); S.hit('kick', .38, .5); },
  getaway: (S, o) => { const w = AWAY[o.ride] || AWAY[o.who] || 'whoosh', p = o.place || S.place; Voices.sing(S, { who: o.who, mood: 'away', after: .7, vol: .95 }); buf(S, w, {}, .4, { wet: .3 }); buf(S, w, {}, .28, { at: 1.1, wet: .4, rate: 1.06 }); if (o.who === 'nan' && !o.ride) { S.note('toy', S.scale(6), .5, .1, .3); S.note('toy', S.scale(6), .66, .25, .3); } if (OWN[p] && OWN[p].away) OWN[p].away(S, o); if (p === 'ship') for (const k of [0, 2]) S.note('brass', S.scale(k) - 12, 1.6, .8, .16, { wet: .5 }); else if (p === 'theatre') buf(S, 'claps', {}, .3, { at: 1.3, wet: .5 }); else if (p === 'factory') buf(S, 'chugs', {}, .25, { at: 1.5, wet: .4 }); else if (p === 'museum') S.hit('bell', 1.5, .2, { rate: .5, wet: .6 }); else if (!OWN[p]) buf(S, 'deskbell', {}, .16, { at: 1.5, wet: .6 }); }
};

// ---- what the building itself sounds like. Loops: the last quarter second fades into the first.
const loop = (secs, f, top = .5) => () => { const q = .25, x = pad(secs + q), n = Math.floor(secs * SR), k = Math.floor(q * SR), out = new Float32Array(n); f(x, dice(secs * 99)); for (let i = 0; i < n; i++) out[i] = i < k ? x[i] * Math.sin(i / k * Math.PI / 2) + x[n + i] * Math.cos(i / k * Math.PI / 2) : x[i]; return level(out, top); };
const breeze = (x, lo, v, seed = 3, slow = 0) => { const r = dice(seed); let a = 0, b = 0; const c = lo / SR * TAU; for (let i = 0; i < x.length; i++) { a += c * ((r() * 2 - 1) - a); b += c * .25 * (a - b); x[i] += (a - b) * v * (slow ? .6 + .4 * Math.sin(TAU * i / SR / slow) : 1); } };
const ROOMS = {
  hotel: loop(4, x => { breeze(x, 900, .5); for (let i = 0; i < 4.2; i++) { struck(x, i + .02, 1050, WOOD, .3, .2); struck(x, i + .52, 860, WOOD, .24, .2); } }), // a grandfather clock down the corridor
  museum: loop(5, x => { breeze(x, 500, .8, 4, 5); struck(x, 1.3, 1750, [[1, 1, .12]], .16); struck(x, 1.55, 1750, [[1, 1, .1]], .06); struck(x, 3.7, 1420, [[1, 1, .12]], .1); struck(x, 3.95, 1420, [[1, 1, .1]], .04); }), // a drip and its echo
  factory: loop(4, x => { breeze(x, 700, .4); for (let i = 0; i < 8; i++) { struck(x, i * .5 + .02, i % 2 ? 520 : 390, IRON, .14, .3); air(x, i * .5 + .25, .18, 1500, 900, .14, { att: .05, q: .8, seed: i + 1 }); } }), // presses and steam
  ship: loop(5, x => { breeze(x, 1000, 1.1, 6, 5); for (const t of [.8, 3.1]) for (let i = 0; i < 9; i++) struck(x, t + i * .05, 330 + i * 9, [[1, .2, .05], [2.6, .15, .03]], .3); }), // the sea, and old timber
  // the lift's six odd rooms
  pinball: loop(4, x => { breeze(x, 600, .3); for (const [t, f] of [[.2, 1760], [.32, 1320], [1.5, 1568], [2.6, 1976], [2.7, 1760], [2.8, 1568]]) struck(x, t, f, GLINT, .1); for (let i = 0; i < 14; i++) struck(x, .9 + i * .045 + (i > 6 ? 1.3 : 0), 900, TIN, .12, .3); }, .41), // reels ticking over and far-off bells
  puppies: loop(4, x => { for (let i = 0; i < 12; i++) air(x, .1 + i * .32, .13, i % 2 ? 1500 : 1900, i % 2 ? 1200 : 2100, .35, { att: .05, q: .9, seed: i + 1 }); for (const t of [.6, .7, .8, 2.3, 2.4, 2.5, 2.6]) struck(x, t, 1250, WOOD, .16, .2); }), // panting, and paws on a wooden floor
  party: loop(4, (x, r) => { breeze(x, 800, .3); for (let i = 0; i < 7; i++) say(x, r() * 3.3, .3 + r() * .3, [[0, 130 + r() * 160], [.5, 190 + r() * 150], [1, 120 + r() * 120]], [[0, 'a'], [.5, i % 2 ? 'o' : 'e'], [1, 'a']], .3, { breath: .4, att: .06, seed: i + 1 }); for (const t of [1.1, 2.9]) struck(x, t, 2300, GLINT, .1); }), // chatter and a glass or two
  giant: loop(5, x => { say(x, .1, 1.9, [[0, 62], [1, 74]], [[0, 'r'], [1, 'a']], 5, { rough: .5, breath: 1.4, trem: 17, att: .5, size: .8 }); air(x, 2.6, 2, 900, 420, .9, { att: .5, q: 1.1, curve: 2 }); }), // somebody very large, breathing
  ice: loop(5, x => { breeze(x, 1300, .8, 6, 5); for (const [t, a, b] of [[.5, 1700, 2900], [1.6, 2900, 1800], [3.1, 1800, 3100]]) air(x, t, .55, a, b, .35, { att: .2, q: 1.6, curve: 2, seed: t * 10 | 0 }); }, .35), // wind and somebody skating away
  contest: loop(4, (x, r) => { breeze(x, 700, .4); for (let i = 0; i < 6; i++) for (const k of [0, .16]) { struck(x, .3 + i * .6 + k + r() * .03, i % 2 ? 640 : 560, WOOD, .22, .3); } for (const t of [1.2, 2.95]) say(x, t, .22, [[0, 210], [1, 160]], [[0, 'uh'], [1, 'm']], .5, { breath: .8, att: .02, seed: 8 }); }), // everybody shuffling in step, and a cough
  odd: loop(3.5, x => { breeze(x, 700, .7, 8, 3.5); const tock = (t, f, v) => { const y = struck(pad(.2), 0, f, scaleT(WOOD, 1.8), v, .2), s = Math.floor(t * SR); for (let i = 0; i < y.length; i++) x[s + i] += y[y.length - 1 - i]; }; for (const [t, f] of [[.1, 900], [.7, 760], [1.3, 900], [2.15, 760], [2.7, 900]]) tock(t, f, .3); for (const [t, v] of [[1.62, .05], [1.8, .13]]) bubble(x, t, 720, v, .09); say(x, 2.45, .5, [[0, 190], [.6, 215], [1, 260]], [[0, 'm'], [1, 'm']], .3, { breath: .3, att: .12, seed: 4 }); }), // the floor that isn't there: a clock running backwards and losing count, a drip that falls up after its echo, somebody going "mm?"
  theatre: loop(4, (x, r) => { breeze(x, 800, .5); for (let i = 0; i < 5; i++) say(x, r() * 3.4, .5, [[0, 120 + r() * 120], [1, 110 + r() * 110]], [[0, 'm'], [.4, i % 2 ? 'uh' : 'o'], [.7, 'r'], [1, 'm']], .35, { breath: .4, att: .1, seed: i + 1 }); }) // an audience finding its seats
};

// ---- turning events into sounds
const HIT = { grabbed: 'grabbed', trampled: 'hurt', washed: 'splash', slapped: 'slapped', fell: 'fell', heckled: 'heckled', scooped: 'scooped', clonked: 'clonked', bopped: 'bopped', squashed: 'squashed', hooked: 'hooked' };
const STUNT = new Set('rattling burst tipout through skid teeter clatter pump squeak letgo boing limp fuse boom plonk cane swish offstage'.split(' '));
const SAME = new Set('clue squeaky spring whiff open camera rival click safe admire aim clang swell wave storm bowout encore dim thump barrel slam charge thud armed laser zap whistle tick ring waddle splat crack jewels panel pinch scream crowd wrapped unwrap conga ride hop dark squawk plink lit backup pose leap land ready woke throw smoke wake shout hush tune crash blink caught tip shrug vent raise lower ache inspect worn wobble topple cakehit'.split(' '));
const LIFTED = new Set('gate ding jackpot plunger launch bumper clack drain yip yap fetch fetched evening gasp cakedown munch snort grope swat smack blend wrongone moustache'.split(' '));
const RENAME = { powerEnd: 'move-end', liftCome: 'lift-come', liftBell: 'lift-bell', liftShut: 'lift-shut', liftOpen: 'lift-open', liftArrive: 'lift-arrive', liftGone: 'lift-gone', swap: 'swapped', twinTouched: 'twin-touched', twinEnd: 'twin-end', trickEnd: 'trick-end', rivalTake: 'rival-take', rivalOut: 'rival-out', rivalHit: 'bonk', acting: 'understudy', star: 'spotlight', bump: 'train', called: 'signal', rattle: 'trolley', turn: 'creak', calm: 'settle', light: 'lights', crumple: 'unwrap' };
const num = v => typeof v === 'number' && isFinite(v);
const nigh = (a, b, r) => a && b && num(a.x) && num(a.y) && Math.hypot(a.x - b.x, a.y - b.y) < r;
const rooms = new WeakMap(), pieces = F => { let b = rooms.get(F); if (!b) rooms.set(F, b = [...(F.blocks || [])]); return b; }; // the furniture as it was when the floor began: a smashed piece has left the rules' own list
const piece = (run, e, r = 16) => { const F = run && run.floor; if (!F || !num(e.x) || !num(e.y)) return; let best = r, look; for (const b of pieces(F)) if (b && num(b.x) && num(b.w)) { const d = Math.hypot(Math.max(b.x - e.x, 0, e.x - b.x - b.w), Math.max(b.y - e.y, 0, e.y - b.y - b.h)); if (d < best) { best = d; look = b.art || b.look; } } return look; };
const thrown = (run, e) => { const F = run && run.floor, l = F && num(e.x) && (F.loot || []).filter(l => l && l.from && l.cool > .6 && nigh(l, e, 14)).sort((a, b) => b.cool - a.cool)[0]; return l ? l.kind : undefined; }, BUMP = { armour: 'gold', cards: 'cards', cake: 'cake', icing: 'cake' };
let broke = null, streak = 0, lastFloor = null, lastTake = -9, thumped = null, thumpAt = -9;
// The name and options for one game event, or null for silence.
function sound(e, run, thief) {
  const at = [e, e.g, e.o, e.item, e.c, e.to, run].find(p => p && num(p.x)), o = { who: thief, ...(at ? { x: at.x } : {}) }, by = e.g || e.o, kind = by ? by.ghost ? 'ghost' : by.dog ? 'dog' : by.id || by.type || '' : '', t = e.type, own = run && OWN[run.loc] && OWN[run.loc].events || {};
  if (Object.hasOwn(own, t)) { const w = own[t], got = typeof w === 'function' ? w(e, run, { ...o, who: by ? kind : thief }) : w; if (got !== undefined) return got === null ? null : typeof got === 'string' ? [got, { ...o, who: by ? kind : thief }] : got; }
  if (t === 'take') { const F = run.floor, l = e.item || {}; streak = F === lastFloor && F.t - lastTake < 4 ? streak + 1 : 0; lastFloor = F; lastTake = F.t; return [l.kind === 'bag' ? 'bag' : l.treasure || l.prize || l.big ? 'treasure' : 'grab', { ...o, n: streak, kind: l.kind }]; }
  if (t === 'thump') { const F = run.floor; if (!F || thumped === F && F.t - thumpAt < 12) return null; thumped = F; thumpAt = F.t; } // barrels rock against the rail all night: one knock now and then is plenty
  if (LIFTED.has(t)) return [t, { ...o, k: e.k, n: e.n, v2: e.v, bell: !!e.bell, again: !!e.again }];
  if (t === 'liftRide') return ['lift-ride', { ...o, up: e.up !== false }];
  if (t === 'stairs') return [run.hunted || run.cold ? 'escape' : 'stairs', { f: run.f, who: thief }];
  if (t === 'spotted') return [kind === 'dog' ? 'dog-spots' : 'spotted', { ...o, who: kind }];
  if (t === 'gift') return [{ toy: 'squeaky', fish: 'whiff' }[e.id] || 'raise', o];
  if (t === 'heard' && e.why === 'clue') return null; // the clue has a sound of its own
  if (t === 'heard') return kind === 'dog' ? [e.why === 'steps' ? 'dog-spots' : 'growl', o] : [e.why === 'steps' ? 'huh' : 'hm', { ...o, who: kind }];
  if (t === 'bonk') return [e.trap ? 'trapdoor' : e.jelly ? 'jelly' : e.banana ? 'slip' : e.bowl ? 'bowled' : 'bonk', { ...o, who: kind, kind: BUMP[e.stunt] || (e.cards ? 'cards' : e.cake || e.icing ? 'cake' : thrown(run, e)) }];
  if (t === 'shrug') return [t, { ...o, who: kind, kind: thrown(run, e) }]; if (t === 'land') { return [t, { ...o, floor: true, hard: !!(run && run.tile) }]; }
  if (t === 'throw') { const F = run && run.floor, kind = thrown(run, e), cracked = broke && F && broke.F === F && broke.t === F.t && nigh(broke, e, 2); return [t, { ...o, ...(kind ? { lands: e.hit ? .4 : .28 } : {}), ...(cracked ? { shattered: true } : { kind: e.cake ? 'cake' : kind || e.kind }) }]; } // heard when it is seen to land
  if (t === 'power') return [e.id, o]; if (t === 'trick') return [e.id === 'wrap' ? 'wrap' : 'double', o];
  if (t === 'pressure') return [e.stage === 1 ? 'wary' : 'search', o]; if (t === 'trap') return ['trapbeat', { k: e.k }]; if (t === 'smash') { if (e.china) broke = { F: run && run.floor, t: run && run.floor && run.floor.t, x: e.x, y: e.y }; return e.china ? ['china', o] : ['crash', { ...o, kind: e.books ? 'books' : e.look ?? piece(run, e, 9) ?? 'pillar' }]; }
  if (t === 'crash') return [t, { ...o, kind: e.look ?? piece(run, e) }];
  if (t === 'boss') return [{ bones: 'bones', kraken: 'kraken', show: 'show' }[e.o && e.o.id] || 'claw', o]; if (t === 'arrived') return ['arrived', { who: thief }];
  if (STUNT.has(t)) return [t, { ...o, k: e.k, last: !!e.last, me: !!e.me }];
  if (HIT[t]) return [HIT[t], o]; if (RENAME[t]) return [RENAME[t], { ...o, who: t === 'calm' || t === 'rivalHit' ? kind : thief }];
  if (SAME.has(t)) return [t, { ...o, who: by ? kind : thief, ...(e.why ? { why: e.why } : {}), ...(e.hunted ? { hunted: true } : {}) }];
  return null;
}
const SPOKEN = new Set(['shout', 'scream']); // nothing but a voice
// ---- a narrow escape. Three things count, and in each somebody was chasing, awake, and able to catch the thief:
//   lost them: whoever gives up came within NARROW.close of the thief in the last NARROW.fresh seconds of the chase, and nobody else is chasing;
//   the stairs: somebody is within NARROW.stairs as the thief goes up. It waits for the fanfare to finish;
//   a leap: somebody comes within NARROW.leap while the thief is in the air, and is left more than NARROW.clear behind.
// (Touching is 17. A thief who has just been knocked about, or is using a special move, can't be caught, so that is no escape.) It is said a moment later, if all is still well, at most once in NARROW.every seconds, and never over a sound that dips the music. If one of those comes, or the thief is caught, it stops short.
const NARROW = { close: 40, fresh: 2.4, stairs: 64, leap: 34, clear: 40, every: 12, lasts: .9 }, tight = new WeakMap(); let clock = 0, last = -99, rings = 0, busy = 0, owe = null, jump = null;
const DIPS = {}, dips = k => DIPS[k] ??= (() => { const s = String(FX[k] || ''), m = [...s.matchAll(/S\.duck\(([^,]*),\s*([\d.]*)/g)].map(q => [parseFloat((q[1].match(/[\d.]+/) || [1])[0]), +q[2] || 1]).filter(q => q[0] >= .3); return k === 'narrow' ? 0 : Math.max({ tip: .5, stairs: .8, open: .6, lost: .75, way: .8, 'lift-come': 2, voice: 0 }[k] ?? 0, /hurt\(S/.test(s) ? .7 : 0, ...m.map(q => q[1])); })(); // how long a sound has the floor to itself
const cut = Music => { if (clock < rings) { rings = 0; if (Music.drop) Music.drop(); } };
const heard = (Music, k, o = {}) => { const secs = dips(k); if (!secs) return; busy = Math.max(busy, clock + (o.at || 0) + secs); if (k !== 'open' && k !== 'tip') cut(Music); };
const chasers = run => { const F = run && run.floor; return F ? [...(F.guards || []), F.owner, ...(F.mob || [])].filter(g => g && g.mode === 'chase' && !(g.dizzy > 0) && !(g.duped > 0) && !g.soft && num(g.x) && num(g.y)) : []; };
const within = (run, r) => num(run.x) && num(run.y) && chasers(run).some(g => nigh(g, run, r)), promise = (run, why, wait) => { if (!owe && clock - last >= NARROW.every) owe = { run, F: run.floor, why, at: clock + wait, by: clock + wait + .7 }; };
function escaped(Music, run, mode, thief, dt) {
  if (dt > 0 && dt < 1) clock += dt; if (!run || run.over || mode === 'end' || mode === 'fall') { cut(Music); owe = jump = null; return; }
  if (owe && (owe.run !== run || owe.F !== run.floor || clock > owe.by || owe.why !== 'stairs' && (run.atStairs || within(run, owe.why === 'leap' ? NARROW.clear : 999)))) owe = null;
  if (owe && clock >= owe.at && clock >= busy) { const F = run.floor, why = owe.why, rest = why !== 'stairs' && F && F.tune && F.t % 8 > 4.4; owe = null; if (!rest) { last = clock; rings = clock + NARROW.lasts; Music.play('narrow', { who: thief, why, hold: true }); } }
  if (mode !== 'play') { jump = null; return; }
  if (run.leap) { jump = jump || { run, d: false }; if (jump.run === run && !run.power && within(run, NARROW.leap)) jump.d = true; } else if (jump) { if (jump.d && jump.run === run) promise(run, 'leap', .3); jump = null; }
}
const sane = o => { for (const k in o) if (typeof o[k] === 'number' && !isFinite(o[k])) delete o[k]; return o; };
function event(Music, e, run, thief) { try { if (e.type === 'caught' || HIT[e.type] || e.type === 'smoke') owe = jump = null; const s = sound(e, run, thief); if (!s) return; sane(s[1]); heard(Music, s[0], s[1]); if (e.type === 'stairs' && !(root.Core && root.Core.liftAt && root.Core.liftAt(run)) && within(run, NARROW.stairs)) promise(run, 'stairs', 1); const v = Voices.cue(s[0], s[1], e, run, thief); if (!SPOKEN.has(s[0])) Music.play(s[0], v && v.big ? { ...s[1], v: .8 } : s[1]); if (v) Music.play('voice', v); if (HIT[e.type] || e.type === 'smoke' && e.lost) { heard(Music, 'lost', { at: .3 }); Music.play('lost', { at: .3 }); } } catch { /* a missing sound must never stop the game */ } }

// ---- who is near: guards' boots, dogs, snores, and how close trouble is
const seen = new WeakMap(), owned = new Set(Object.values(Voices.OWNERS).flat()); let now = {}, near = 0, sent = 0, hum = '', chat = 6, doze = 0;
const danger = (Music, v) => { near = v < .004 ? 0 : v; if (Math.abs(near - sent) > .015 || (!near && sent)) { sent = near; Music.near(near); } };
const ears = new WeakMap(), listen = Music => { let M = ears.get(Music); if (!M) ears.set(Music, M = Object.create(Music, { play: { value: (k, o) => { heard(Music, k, o); return Music.play(k, o); } } })); return M; };
// How they carry themselves is worked out by the drawing (antics.js and slapstick.js); this only listens.
const carried = new WeakMap(), fell = new WeakMap();
function antics(Music, run, F, thief) {
  const A = root.Antics && root.Antics.stateOf && root.Antics.stateOf(run), P = root.Slapstick;
  if (A) { const c = carried.get(run), same = c && c.A === A; if (same && A.skids > c.skids) Music.play('scuff', { x: Math.round(run.x), who: thief }); if (same && A.puffs > c.puffs) Music.play('pant', { x: Math.round(run.x), who: thief }); carried.set(run, { A, skids: A.skids, puffs: A.puffs }); }
  if (P && P.pick) (F.guards || []).forEach((g, i) => { // the same count slapstick.js keeps, so the sound is of the fall that is seen
    if (!g || g.dog || g.ghost || !num(g.x)) return; let s = fell.get(g); if (!s) fell.set(g, s = { was: 0, n: 0 }); const left = num(g.dizzy) ? g.dizzy : 0, down = left > s.was + .02 && (s.was <= 0 || left > s.was + .3) && left >= P.LEAST; s.was = Math.max(0, left); if (!down) return;
    s.n++; if (g.pose || g.clap || g.tea || g.conga || g.odd || g.mode === 'sleep') return; Music.play('fall-' + P.ACTS[P.pick(run, i, s.n - 1)], { x: Math.round(g.x), near: +(.55 + .45 * clamp(1.25 - Math.hypot(g.x - run.x, g.y - run.y) / 260, 0, 1)).toFixed(2) });
  });
}
function follow(Music, run, mode, thief, dt) {
  now = { run, mode }; escaped(Music, run, mode, thief, dt);
  Voices.pass(dt);
  const F = run && run.floor, on = !!F && (mode === 'play' || mode === 'out'), room = !F || mode === 'end' ? 0 : on ? F.lift ? 1.7 : { dark: .35, hush: .3 }[F.rule] || 1 : .4, as = F && F.lift && mode !== 'stairs' && mode !== 'end' ? ROOMS[F.lift] ? F.lift : 'odd' : '', key = room + as + (run && run.loc || ''); if (key !== hum) { hum = key; Music.room(room, as); }
  if (F) pieces(F); if (!on || !num(run.x) || !num(run.y)) { law = ''; danger(Music, 0); return; }
  if (mode === 'play') night(listen(Music), run, F, dt);
  let most = 0; const own = OWN[run.loc]; if (own && own.follow) { const k = own.follow(listen(Music), run, mode, thief, dt); if (num(k)) most = clamp(k, 0, 1); }
  if (mode === 'play') antics(Music, run, F, thief);
  chat -= dt; doze -= dt;
  for (const g of [...(F.guards || []), F.owner, ...(F.mob || [])]) {
    if (!g || !num(g.x) || !num(g.y)) continue; let m = seen.get(g); if (!m) seen.set(g, m = { x: g.x, y: g.y, far: 0, mode: g.mode, say: .6 + (hash(g.x + ',' + g.y) % 20) / 10 });
    const d = Math.hypot(g.x - run.x, g.y - run.y), close = clamp((190 - d) / 165, 0, 1), chase = g.mode === 'chase', awake = g.mode !== 'sleep' && !(g.dizzy > 0), at = { x: Math.round(g.x), who: g.ghost ? 'ghost' : g.id || g.type || '' };
    if (awake) most = Math.max(most, chase ? Math.max(.7, close) : clamp(close ** 1.4 * (g.mode === 'look' ? 1.15 : 1), 0, 1), clamp(g.alert || 0, 0, 1));
    const moved = Math.min(20, Math.hypot(g.x - m.x, g.y - m.y)), was = m.mode; if (chase && awake && d < NARROW.close && !g.soft && !run.power && !(run.grace > .1)) tight.set(g, clock); else if (was === 'chase' && g.mode === 'look' && awake && !(g.duped > 0) && !run.power && clock - (tight.get(g) ?? -99) < NARROW.fresh && !chasers(run).length) promise(run, 'lost', .6); m.x = g.x; m.y = g.y; m.mode = g.mode; if (mode !== 'play') continue; m.say -= dt; m.far += moved;
    const gap = chase ? 34 : 25; if (m.far > gap) { m.far %= gap; if (awake && !g.ghost && !g.dog && close > .12 && g.id !== 'ballerina') Music.play('guard-step', { ...at, near: +(close * (chase ? 1.15 : .8)).toFixed(2) }); }
    if (g.dog) { const near = root.Feel && root.Feel.heed(run, g) === 'near'; if (near && !m.heed) { Music.play('growl', { ...at, near: .5 }); m.say = 1; } m.heed = near; if (chase && was !== 'chase') m.say = .75; if (awake && m.say <= 0 && (chase || close > .1)) { Music.play(chase ? 'bark' : 'sniff', { ...at, near: +(.35 + close * .65).toFixed(2) }); m.say = chase ? .8 + g.x % 3 * .15 : 2.4 + g.x % 5 * .3; } }
    else if (g.mode === 'sleep') { if (m.say <= 0 && doze <= 0) { if (d < 230) doze = 2.4; if (d < 230) Music.play('snore', { ...at, near: +clamp(1.15 - d / 230, .1, 1).toFixed(2) }); m.say = 5 + g.x % 7 * .2; } }
    else if (!g.thing && was === 'look' && g.mode === 'patrol' && close > .1) { const v = Voices.near('lose', g, run, at.x, close); if (v) Music.play('voice', v); }
    else if (!g.thing && !g.ghost && awake && g.mode === 'patrol' && !owned.has(g.id) && chat <= 0 && close > .35) { const v = Voices.near('mutter', g, run, at.x, close); if (v) Music.play('voice', v); chat = 9 + g.x % 5; } // passing the time
  }
  if (mode === 'out') most = 0; // on the stairs: the danger is over
  danger(Music, near + (most - near) * Math.min(1, dt * (most > near ? 9 : 2.5)));
}
// What a building will need, soonest first, as [key, maker]: working these out ahead of time stops a phone stumbling when one is first heard.
const HERE = { hotel: ['deskbell', 'glass', 'hum', 'zap', 'door', 'gush', 'splash', 'plaster', 'skid'], museum: ['whistle', 'bones', 'armour0', 'armour1', 'armour2', 'lid', 'teeter'], factory: ['rattle', 'tinwind', 'gears', 'chugs', 'pump', 'raspberry', 'rubber', 'squeak', 'pop'], ship: ['bosun', 'wave', 'creak', 'splash', 'deep', 'fizz', 'cannon', 'boing'], theatre: ['shh', 'claps', 'boo'] };
const ODD = { pinball: ['spring', 'thump', 'coin0', 'coin1', 'coin2'], puppies: ['yip', 'whistle'], party: ['blower', 'gasp', 'munch', 'creampie'], giant: ['snort', 'thump', 'cloth0'], ice: ['icy', 'thump'], contest: ['rip', 'bonk'] }; // asked for when the lift turns up beside the stairs
function needs(p, thief) {
  if (ODD[p]) return [...ODD[p].map(k => [k, /\d$/.test(k) ? N[k.slice(0, -1)](+k.slice(-1)) : N[k]]), ['room-' + p, ROOMS[p]]];
  if (!HERE[p]) return []; const list = [], add = (...ks) => { for (const k of ks) { const i = k.slice(-1); list.push([k, i >= '0' && i <= '9' ? N[k.slice(0, -1)](+i) : N[k]]); } }, three = k => { for (let i = 0; i < 3; i++) list.push([k + i, N[k](i)]); };
  for (const g of FLOOR[p]) for (let i = 0; i < 3; i++) list.push([`foot-${g}${i}`, foot(g, i)]);
  three('cloth'); three('coin'); add('glass', 'thump', 'whoosh', 'switch', HERE[p][0], 'bonk', 'on-metal', 'on-wood', 'on-china', 'on-stone'); const said = Voices.needs(p, thief); list.push(...said.slice(0, 26));
  add('snore'); list.push(['bark-' + p, BARK(p)]); add('growl'); three('sniff'); list.push(...said.slice(26));
  add(...HERE[p].slice(1), 'crash', 'clank', 'jingle', 'fall', 'click', AWAY[thief] || 'wings', 'puff', 'cards', 'paper', 'safe', 'plates', 'tierfall', 'creampie', 'on-cloth', 'on-cake', 'on-glass', 'on-paper', 'plank0', 'plank1', 'plank2', 'howl', 'owl', 'clock', 'dying', 'shh', 'creak'); add('scuff0', 'scuff1', 'scuff2', 'pant0', 'pant1', 'pant2', 'plump', 'whirl', 'seesaw', 'timber'); add('groan', 'oddbell', 'gate0', 'gate1', 'motor', 'glassy'); return list.filter(([k], i) => list.findIndex(q => q[0] === k) === i);
}
// ---- the night's rule
const NIGHT = {
  dark: (S, o) => { buf(S, 'dying', o, .5, { wet: .2 }); S.note('clarinet', S.scale(5), .1, .7, .2, { slide: -14, wet: .3 }); buf(S, 'owl', o, .34, { at: .95, wet: .5 }); },
  dogs: (S, o) => { buf(S, 'howl', o, .38, { wet: .45 }); buf(S, 'howl', o, .22, { at: .5, wet: .7, rate: 1.26 }); S.buf('bark-' + S.place, BARK(S.place), 1.35, .3, { wet: .3 }); },
  creak: (S, o) => { [0, .3, .52].forEach((t, i) => many(S, 'plank', 3, o, .5 + i * .05, { at: t, rate: [.8, 1, .65][i], wet: .25 })); [2, 1, 4].forEach((k, i) => S.note('oboe', S.scale(k), [.1, .4, .8][i], .1, .17, { wet: .3 })); },
  hush: (S, o) => { buf(S, 'shh', o, .45); S.chord.forEach((m, i) => S.note('vibes', m + 12, .35 + i * .1, .9, .17, { wet: .5 })); many(S, 'cloth', 3, o, .3, { at: .4, rate: .6 }); },
  crowd: (S, o) => { for (let i = 0; i < 4; i++) sole(S, (FLOOR[S.place] || FLOOR.hotel)[1], i % 3, i * .26, .5, .72); S.note('mute', S.scale(4), .1, .75, .24, { slide: -7, wet: .3 }); },
  heavy: (S, o) => { S.note('tuba', S.chord[0] - 12, 0, .4, .4); S.note('tuba', S.chord[0] - 17, .42, .7, .45, { slide: -2 }); buf(S, 'thump', o, .6, { at: .42, rate: .7 }); },
  roll: (S, o) => { S.note('accordion', S.scale(2), 0, .5, .24, { slide: 5, wet: .3 }); S.note('accordion', S.scale(4), .5, .7, .24, { slide: -7, wet: .3 }); buf(S, 'creak', o, .35, { at: .3, rate: .7 }); },
  rich: (S, o) => { for (let i = 0; i < 6; i++) many(S, 'coin', 3, o, .3, { at: i * .09, rate: .9 + i * .07 }); [0, 2, 4, 5, 7].forEach((k, i) => S.note('glock', S.scale(k + 3), .1 + i * .09, .3, .2, { wet: .3 })); },
  fast: S => { for (let i = 0; i < 10; i++) S.note('xylo', S.scale(i), i * .055, .08, .24, { wet: .2 }); S.hit('tri', .6, .2); },
  clatter: S => { for (let i = 0; i < 5; i++) S.note('oboe', S.scale(8) + i % 2 * 2, i * .17, .06, .17, { slide: 4 }); },
  weighty: (S, o) => NIGHT.heavy(S, o),
  hands: (S, o) => { buf(S, 'squeak', o, .3, { rate: .6 }); S.note('mute', S.scale(3), .5, .4, .22, { slide: -3, wet: .2 }); },
  nomove: S => { S.note('mute', S.scale(4), 0, .22, .24); S.note('mute', S.scale(2), .26, .22, .22); S.note('mute', S.scale(0), .52, .7, .22, { slide: -3, wet: .3 }); },
  extra: (S, o) => { for (let i = 0; i < 3; i++) sole(S, (FLOOR[S.place] || FLOOR.hotel)[1], i, i * .2, .45, .84); S.note('brass', S.chord[0], .6, .4, .28, { wet: .3 }); }
};
const BITS = { dark: 1, dogs: 1, creak: 1, hush: 1 };
let law = '', said = null, bit = 0, nth = 0;
// Said once a run, just after the band starts. Then a reminder soon, one more, and after that only now and then. In the theatre never near the silence, which people play by.
function night(Music, run, F, dt) {
  law = F.rule || ''; if (!law || !NIGHT[law]) return; if (said !== run) { said = run; bit = 4; nth = 0; Music.play('night', { rule: law, at: .35 }); return; }
  if (!BITS[law] || run.hunted || (bit -= dt) > 0) return; if (F.tune && (F.t % 8 < .4 || F.t % 8 > 3.4)) return; nth++; bit = nth < 2 ? 6 : 13 + hash(nth + law) % 7; Music.play('night-bit', { rule: law, x: hash(law + nth) % 2 ? 40 : 320, v2: nth < 3 ? .26 : .18 });
}

// ---- a building in a file of its own. sound-<id>.js calls Effects.join(function (K) { ...; return B; }) and is loaded after music.js.
// The function is also sent to the helper thread as text, so it may use nothing from outside but K, which holds everything these files make sounds with.
//   B = { id, song, hall: [seconds, brightness], songs: { [id]: song }, halls: { [id]: [..] }, tune(run, mode): which of them to play, or nothing for the building's own,
//     floor: [carpets, hard floor], soles: { [name]: i => x => ... }, dog: [pitch, size] or bark: () => samples, growl: rate, alarm(S, o), away(S, o), room: () => samples,
//     noises: { [name]: () => samples }, early: [names of noises to make ahead, the alarm's first], fx: { [name]: (S, o) => ... }, snore: { [owner]: rate }, voices: see voices.js,
//     events: { [event type]: name of an effect, or null for silence, or (e, run, o) => name, [name, options], null, or undefined for the usual }, spoken: [effects that are only a voice],
//     matter: { [kind of loot or look of furniture]: 'china', 'wood', 'metal', 'cloth', 'cake', 'stone', 'glass' or 'paper' }, furniture: [the same for its six ordinary pieces],
//     follow(Music, run, mode, thief, dt): every frame of play, for what has no event; may return how near trouble is, 0 to 1 }
function join(F) {
  const B = F({ ...root.Band, Band: root.Band, Voices, N, FX, ROOMS, SOLE, GLINT, made, matter, turn, turns, buf, many, line, tuned, sole, foot, hurt, loop, breeze, say, num, plug: id => root.Core && root.Core.plug ? root.Core.plug(id) : {}, near: v => clamp((190 - v) / 165, 0, 1) }), p = B.id; if (!p || OWN[p]) return; OWN[p] = B; joined.push(F.toString());
  Object.assign(N, B.noises); Object.assign(SOLE, B.soles); Object.assign(FX, B.fx); Object.assign(SNORE, B.snore); Object.assign(MATTER, B.matter); if (B.furniture) FURNITURE[p] = B.furniture; if (B.room) ROOMS[p] = B.room; FLOOR[p] = B.floor || FLOOR.hotel; DOG[p] = B.dog || DOG.hotel; HERE[p] = B.early && B.early.length ? B.early : ['deskbell']; for (const s of B.spoken || []) SPOKEN.add(s);
  if (Voices.join) { Voices.join(p, B.voices); for (const o of Voices.OWNERS[p] || []) { SHOUT[o] = 1; owned.add(o); } } if (root.Music && root.Music.join) root.Music.join(B);
}
const tune = p => { const B = OWN[p], id = B && B.tune && now.run && now.run.loc === p ? B.tune(now.run, now.mode) : ''; return id || p; }; // a building may change its tune

root.Effects = { join, joined, tune, needs, FX, ROOMS, follow, event, sound, SHOUT, N, WAYS, matter, piece, NARROW };
};
makeEffects(globalThis); Effects.source = makeEffects.toString();
