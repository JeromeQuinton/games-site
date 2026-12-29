// Six second ways to fight, drawn. What the hero holds and wears on their feet, how they move, and the effects of the blows.
// Art.style(g, kind, x, y, PW, o): 'poke' 'sweep' 'ring' 'slide' 'hop' 'land' 'spray' 'tap' 'thump' 'book' 'shard'; false for any other. PW is one square in px (52 in play).
// x,y is the point on the ground, under the hero or the book; only 'shard' is drawn exactly where it is told. o.k runs 0 to 1, lengths are in squares.
// The weapon in the hand is empty while gear.weapon.away is true (Nim's book). gear.weapon.heavy makes the lamp-pole's swing3 a great thrust instead of a sweep.
(function (root) {
'use strict';
const { TAU, INK, LINEN, EMBER, ell, mix, clamp, wave, bump, inout, ease, halo, disc, oval, P } = root.ArtKit, { WEAPON, STYLED, HILT } = root.ArtGear, H = root.ArtHeroes;
const { sin, cos, PI, max, min, abs, floor } = Math, L = (a, b, u) => a + (b - a) * u, span = (p, a, b) => clamp((p - a) / (b - a));
const CREAM = '#fffaf0', PALE = '#dff6fb', BLUE = '#7fcfe6', GLOW = '#ffb24a', GOLD = '#ffd35a';
// moment, value, moment, value... and slides smoothly between them.
const at = (a, p) => { let i = 2; while (i < a.length - 2 && p > a[i]) i += 2; const u = clamp((p - a[i - 2]) / (a[i] - a[i - 2])); return L(a[i - 1], a[i + 1], u * u * (3 - 2 * u)); };
const pose = (r, p, K) => { r.blink = false; r.mood = 'cross'; for (const n in K) r[n] = at(K[n], p); };
const still = r => { r.x = r.y = r.lean = r.head = r.hy = r.ox = r.oy = r.or = r.ll = r.rl = 0; r.sq = 1; r.trail = 0; r.slam = 0; };
const SWINGS = { swing1: 1, swing2: 1, swing3: 1 };

// ---- in the hand. The hand is at 0,0 and the thing points up.
Object.assign(WEAPON, {
  // Longer than anything else in the wood. It slides through her hands as she pokes.
  'style-pole'(k, s, h, q, r) {
    k.at(0, -(r.slide || 0), 0, 1, () => {
      k.l('M0 44V-126', '#c98a4e', 7, 1); k.l('M-1.5 38V-122', '#f0c088', 1.8); k.f('M-6 34H6V46H-6Z', [GOLD, '#b8701f', 34, 46], 1.8); k.f('M-5.500 -12H5.500V12H-5.500Z', ['#2d8f8a', '#175a5e', -12, 12], 1.8); k.l('M-5 -5L5 -9M-5 3L5 -1M-5 10L5 6', '#9fe0d4', 1.8);
      k.f('M-6 -92H6V-84H-6Z', GOLD, 1.8); k.l('M0 -122C0 -140 19 -142 20 -128', '#33425e', 5.5, 1); k.f('M-5.500 -128H5.500V-116H-5.500Z', ['#5f7391', '#33425e', -128, -116], 1.8);
      k.at(20, -127, -(r.world || 0) + wave((r.t || 0) * 3) * .1 - (r.swing || 0) * .4, 1.5, () => { k.light(0, 14, 66, GLOW, .5); H.lantern(k, r); });
    });
  },
  // A toasting fork, borrowed at the same time as the skates.
  'style-skates'(k, s, h, q) {
    k.l('M0 13V-24', h[0], 6, 1); k.f(ell(0, 14, 5), GOLD, 1.8); k.f('M-4 -20H4V-26H-4Z', GOLD, 1.8); k.l('M0 -26V-36M-10 -56V-42C-10 -34 10 -34 10 -42V-56', s[0], 5, 1); k.l('M0 -28V-35M-10 -54V-43', '#ffffff', 1.6); k.l('M-2 -8L2 -11M-2 -1L2 -4', LINEN, 2);
  },
  // A folded umbrella, for balance. It opens when Moss is off the ground.
  'style-boots'(k, s, h, q, r) {
    const u = r.brolly || 0; if (u < .3) { k.l('M0 14V-50', '#8a5530', 4.5, 1); k.l('M0 12C0 23 -13 23 -12 13', '#8a5530', 4.5, 1); k.f('M-3 -52L3 -52C9 -38 12 -20 9 -10L-9 -10C-12 -20 -9 -38 -3 -52Z', ['#8fdcf2', '#2f86b8', -52, -10]); k.l('M-3 -46C-5 -34 -5 -22 -3 -12M4 -44C6 -34 6 -22 4 -12', CREAM, 2.6); k.l('M-9 -22L9 -26', GOLD, 3.4); k.f(ell(0, -54, 3.4), GOLD, 1.6); return; }
    k.l('M0 14V-50', '#8a5530', 4.5, 1); k.l('M0 12C0 23 -13 23 -12 13', '#8a5530', 4.5, 1);
    k.at(0, -54, 0, .55 + .45 * u, () => { k.f('M0 -16C-26 -16 -42 0 -46 22C-38 14 -28 14 -23 21C-16 13 -7 13 0 20C7 13 16 13 23 21C28 14 38 14 46 22C42 0 26 -16 0 -16Z', ['#8fdcf2', '#2f86b8', -16, 22]); k.d('M0 -15C-12 -10 -21 4 -23 20C-16 13 -7 13 0 19C7 13 16 13 23 20C21 4 12 -10 0 -15Z', CREAM); k.d('M0 -15C-4 -6 -6 8 -5 16L0 19L5 16C6 8 4 -6 0 -15Z', '#5fb4d8'); k.f(ell(0, -18, 4), GOLD, 1.8); }, 1.15 - .15 * u);
  },
  // Paper, with an edge of glass. r.open runs from folded to wide open.
  'style-fan'(k, s, h, q, r) {
    const u = Math.round((r.open === undefined ? .75 : r.open) * 12) / 12, n = 7, half = .16 + 1.1 * u, one = half * 2 / n, w = 58 * Math.tan(min(.36, one * .56)) + 1.5;
    if (u > .8) k.light(0, -44, 60, '#9fe4ff', .5);
    const leaf = `M-3 -14L${-w} -56Q0 -61 ${w} -56L3 -14Z`, edge = `M${-w} -55L${-w * .8} -66L${-w * .25} -61L${w * .1} -72L${w * .5} -62L${w * .9} -67L${w} -55Q0 -60 ${-w} -55Z`, fold = `M0 -14L0 -58L${w} -56L3 -14Z`, band = `M${-w * .72} -42Q0 -46 ${w * .72} -42L${w * .84} -48Q0 -52 ${-w * .84} -48Z`;
    for (let i = 0; i < n; i++) k.at(0, 0, -half + one * (i + .5), 1, () => { k.f(edge, ['#ffffff', '#4fb6e6', -72, -55], 2); k.f(leaf, ['#fffaf0', '#ffdcae', -58, -14], 1.5); k.d(fold, '#e3a76c', .38); k.d(band, i % 2 ? '#a45cf0' : '#ff86b8'); });
    k.f(ell(0, 0, 8), [GOLD, '#c97a22', -8, 8], 2); k.l('M0 6C-3 14 4 18 0 27', '#a45cf0', 3.4, 1); k.f('M-4 26H4L5 38H-5Z', ['#ff86b8', '#c9327f', 26, 38], 1.8);
  },
  // One of the pair; the other is drawn by STYLED below.
  'style-tacks'(k, s, h) { tack(k, s, EMBER, '#d9702a'); },
  // Very big, very late.
  'style-book'(k, s, h, q, r) { if (!r.gone) k.at(-6, 1, 0, 1.04, () => shutBook(k, r)); }
});
function tack(k, s, a, b) { k.l('M0 14V-34', a, 7, 1); k.l('M-1.500 10V-28', '#fff0d0', 1.6); k.f('M-6 6H6V16H-6Z', b, 1.8); k.f('M-19 -48C-19 -52 7 -52 9 -50L22 -42L22 -38L9 -33C7 -31 -19 -31 -19 -35Z', [s[0], s[1], -52, -31]); k.d('M-19 -46H-11V-35H-19Z', INK, .28); k.d('M-15 -49H8V-46H-15Z', '#ffffff', .8); }
const COVER = ['#5fa8e0', '#274f96'], PAGE = '#fff3d7';
function slip(k, x, y, rot, z = 1) { k.at(x, y, rot, z, () => { k.f('M-17 -8H17V9L11 7L6 9L0 7L-6 9L-11 7L-17 9Z', CREAM, 2); if (!k.pass || k.over) return; const g = k.g, m = g.getTransform(); if (m.a * m.d < m.b * m.c) g.scale(-1, 1); g.fillStyle = '#a03c1e'; g.font = '900 8.6px "Atkinson Hyperlegible",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('OVER', 0, -.6, 30); g.fillText('DUE', 0, 6.4, 24); }); }
function shutBook(k, r) {
  const c = r.cape || 0;
  k.at(-12, 28, c * .5, 1, () => { k.f('M-5 -4H5C7 8 1 14 5 27L-2 22L-9 27C-11 14 -4 8 -5 -4Z', ['#ffcf5e', '#f08a2e', -4, 27], 2); });
  k.f('M-22 -30H26V32H-22Z', [PAGE, '#d9b27c', -30, 32]); k.l('M22 -24V30M18 -24V31', '#c79a62', 1.5); k.f('M-28 -34H18C21 -34 22 -33 22 -30V26C22 29 21 30 18 30H-28Z', [...COVER, -34, 30]); k.d('M-28 -34H-18V30H-28Z', '#1c3a72', .8); k.l('M-28 -20H-18M-28 16H-18', GOLD, 3);
  k.d('M22 -34H10L22 -21ZM22 30H10L22 17Z', GOLD); k.l('M-12 -29H6M-12 27H8', '#a9dcf5', 2); k.d('M-1 -19C-9 -26 -11 -17 -3 -12C-9 -8 0 -4 2 -12C10 -6 11 -16 4 -18C9 -24 1 -26 -1 -19Z', GOLD); slip(k, -1, 15, -.12, 1.1);
}

// ---- on the feet. Each leg swings from the hip; the shaft comes up over the coat, so they read from far away.
const legs = (k, r, w, gap, hip, one, z = 1) => { const sit = r.sitting > .5; for (const [x, a] of [[-gap, r.ll], [gap, r.rl]]) sit ? k.at(6 + (x > 0 ? 4 : 0), x > 0 ? -12 : -19, -1.35 + a * .4, z, () => one(k, x)) : k.at(x * w, hip, a * .85, z, () => one(k, x)); };
const skate = k => { k.f('M-10 -9C-10 0 -11 8 -10 13L14 13C17 8 11 3 6 0C4 -2 4 -6 4 -9Z', [CREAM, '#e2c9a4', -9, 13]); k.d('M-10 -9H4V-4H-10Z', '#5fb4d8'); k.l('M1 0L7 3M0 5L7 7', '#5fb4d8', 2); k.f('M-11 12H15V16H-11Z', '#c4742e', 1.6); k.l('M-6 16V20M9 16V20', '#8a9ea6', 3, 1); k.l('M-13 21H15C20 21 21 16 17 14', '#d9f2fb', 4, 1); k.l('M-10 20.500H12', '#ffffff', 1.6); };
const welly = (k, x) => { k.f('M-11 -14L9 -14C8 -4 7 4 9 10C17 10 24 13 24 21L24 25H-12C-14 12 -10 0 -11 -14Z', x < 0 ? ['#f2bd3a', '#c97a18', -14, 25] : ['#ffe866', '#f2a91f', -14, 25]); k.d('M-13 20H25V27H-13Z', '#8a5a2c'); k.f('M-13 -18H11V-10H-13Z', ['#fff6c0', '#f2b83a', -18, -10], 1.8); k.d('M-7 -7C-8 2 -8 9 -8 16H-3C-3 8 -3 0 -2 -7Z', '#ffffff', .85); k.d(ell(16, 15, 4.5, 2.6), '#ffffff', .85); };

// ---- how they stand and move
const POSES = {
  pole(act, r, p, t, W) {
    r.slide = 0; const HIT = 'arm wep slide x lean ll rl la sq y'.split(' ');
    if (SWINGS[act]) {
      still(r); r.tail = .35 * bump(p); r.cape = .8 * bump(p);
      if (act === 'swing3' && !W.heavy) { pose(r, p, { arm: [0, -1.3, .13, -2.5, .24, -2.6, .36, -1.35, .62, -1.1, 1, -1.35], wep: [0, .3, .13, -1.75, .2, -1.5, .36, 1.42, .62, 1.55, 1, .16], slide: [0, 0, .15, 10, .36, 24, .62, 18, 1, 0], x: [0, 0, .14, -13, .36, 22, .64, 20, 1, 0], y: [0, 0, .12, 0, .25, -17, .36, 0, 1, 0], lean: [0, 0, .14, -.22, .36, .3, .62, .24, 1, 0], sq: [0, 1, .12, .84, .25, 1.1, .38, .78, .6, .9, 1, 1], ll: [0, 0, .14, .3, .36, 1.1, .62, 1, 1, 0], rl: [0, 0, .14, -.3, .36, -.8, .62, -.7, 1, 0], la: [0, -.4, .14, 1.3, .36, -1.2, .7, -1, 1, -.4], head: [0, 0, .14, .16, .36, -.16, 1, 0] }); r.swing = bump(span(p, .1, .5)); }
      else { // level, back, and then all of her behind the point of it
        const G = W.heavy ? 1.35 : 1; pose(r, p, { arm: [0, -1.3, .11, .75, .27, -1.66, .52, -1.6, 1, -1.35], wep: [0, .3, .1, 1.62, .27, W.heavy ? 1.12 : 1.22, .55, 1.3, 1, .16], slide: [0, 0, .11, -34, .27, 44, .5, 38, .75, 0, 1, 0], x: [0, 0, .11, -17, .27, 36 * G, .5, 30 * G, 1, 0], lean: [0, 0, .11, -.2, .27, .3 * G, .5, .24, 1, 0], sq: [0, 1, .11, .86, .27, .9, .5, .92, 1, 1], ll: [0, 0, .11, .35, .27, 1.25, .5, 1.1, 1, 0], rl: [0, 0, .11, -.35, .27, -.85, .5, -.7, 1, 0], la: [0, -.4, .11, -.5, .27, -1.75, .5, -1.6, 1, -.4], head: [0, 0, .11, .14, .27, -.26, .5, -.2, 1, 0] });
      } return;
    }
    if (act === 'idle' || act === 'sit') { r.arm = -1.35 + wave(t * 2.4) * .03; r.wep = .16 + wave(t * 1.6) * .03; }
    else if (act === 'run') { const c = wave(t * 12); r.arm = -1.15 + c * .08; r.wep = 1 + c * .07; r.la = -.9 + c * .15; r.slide = -14; }
    else if (act === 'windup') { const u = ease(p); r.arm = L(-1.35, .8, u); r.wep = L(.16, 1.46, u) + wave(t * 40) * .012 * u; r.slide = -34 * u; r.la = -.7 * u; r.x = -15 * u; r.lean = -.2 * u; r.sq = 1 - .18 * u; r.ll = .6 * u; r.rl = -.6 * u; }
    else if (act === 'dodge') r.slide = -62; else if (act === 'stun') { r.arm = -1.1; r.wep = .5 + wave(t * 5) * .1; } else if (act === 'guard') { r.arm = -.7; r.wep = 1.05; r.slide = -20; } else if (act === 'fall') r.wep = 1.9; else if (act === 'cast' || act === 'shoot') { const u = bump(p); r.arm = L(-1.35, -2.4, u); r.wep = .1; r.slide = -20 * u; }
  },
  skates(act, r, p, t) {
    r.spun = undefined; r.flip = 1;
    if (act === 'swing1' || act === 'swing2') { // through and past, on one foot
      const two = act === 'swing2'; still(r); r.tail = -.6 * bump(p); r.ear = -.35 * bump(p); r.cape = 1.1 * bump(p);
      pose(r, p, { arm: two ? [0, -.6, .12, .4, .3, -2.1, .6, -2.3, 1, -.6] : [0, -.6, .12, -2.6, .3, -1.35, .6, -1.1, 1, -.6], wep: two ? [0, .6, .12, 2.7, .3, .7, .6, .3, 1, .6] : [0, .6, .12, -.5, .3, 1.75, .6, 1.6, 1, .6], lean: [0, .1, .12, .12, .3, two ? .3 : .44, .65, two ? .24 : .36, 1, 0], x: [0, 0, .12, -10, .32, 16, .65, 12, 1, 0], sq: [0, 1, .12, .8, .3, two ? 1.02 : .86, .65, .92, 1, 1], head: [0, 0, .3, -.24, .65, -.18, 1, 0], ll: two ? [0, 0, .3, -.35, .65, -.25, 1, 0] : [0, 0, .12, .3, .3, 1.45, .65, 1.25, 1, 0], rl: two ? [0, 0, .12, .3, .3, 1.45, .65, 1.2, 1, 0] : [0, 0, .3, -.35, .65, -.25, 1, 0], la: [0, .4, .12, -.6, .3, 1.7, .65, 1.4, 1, .4] }); return;
    }
    if (act === 'swing3') { // twice round on one toe
      still(r); const u = span(p, .06, .78), on = min(1, u * 5) * (1 - span(p, .7, 1)), a = (1 - (1 - u) ** 1.7) * 2, q = floor(a * 4) % 4, f = (a * 4) % 1; pose(r, p, { arm: [0, -.6, .12, -1.6, .7, -1.62, 1, -.6], wep: [0, .6, .12, 1.45, .7, 1.5, 1, .6], la: [0, .4, .12, 1.35, .7, 1.35, 1, .4], sq: [0, 1, .07, .8, .24, 1.1, .7, 1.04, .84, .9, 1, 1], y: [0, 0, .24, -7, .7, -3, .8, 0] });
      if (u > 0 && u < 1) { r.flip = (q === 1 || q === 2 ? -1 : 1) * (.62 + .38 * bump(f)); r.spun = q > 1; } r.rl = -1.1 * on; r.ll = .1 * on; r.tail = -.9 * on; r.cape = 1.2 * on; r.ear = -.4 * on; r.lean = .07 * on; r.mood = 'laugh'; r.whirl = on; return;
    }
    if (act === 'run') { const s = t * 6.6, c = wave(s), d = Math.cos(s); r.x = 0; r.y = -3 * abs(d); r.sq = .92 + .05 * abs(d); r.lean = .27 + c * .07; r.head = -.2 - c * .04; r.hy = 2; r.ll = .3 + 1.05 * c; r.rl = .3 - 1.05 * c; r.la = .5 + 1.3 * c; r.arm = -.75 - .95 * c; r.wep = 1.05 - .5 * c; r.tail = -.3 + c * .28; r.cape = .95; }
    else if (act === 'idle') { const s = wave(t * 1.9); r.x = s * 4; r.lean = s * .045; r.ll = .1 + s * .16; r.rl = -.1 + s * .16; r.la = .75 - s * .25; r.arm = -.7 - s * .15; r.wep = .75 + s * .1; }
    else if (act === 'windup') { const u = ease(p); r.arm = L(-.6, -2.3, u); r.wep = L(.6, .15, u); r.lean = -.12 * u; r.ll = 1.05 * u + wave(t * 30) * .05 * u; r.rl = -.3 * u; r.la = 1.2 * u; }
  },
  boots(act, r, p, t) {
    r.brolly = 0; const fly = act === 'swing3' ? span(p, .1, .2) * (1 - span(p, .5, .6)) : SWINGS[act] ? span(p, .08, .2) * (1 - span(p, .58, .7)) : 0;
    if (act === 'swing1' || act === 'swing2') { // down, up, and both boots at once
      const two = act === 'swing2'; still(r); pose(r, p, { sq: [0, 1, .08, .66, .2, 1.18, .48, 1.06, .62, .62, .78, 1.08, 1, 1], y: [0, 0, .08, 0, .32, -16, .6, 0, 1, 0], x: [0, 0, .08, -5, .3, 6, .62, 4, 1, 0], arm: [0, -.6, .1, -.2, .22, -2.75, .5, -2.6, .64, -1.4, 1, -.6], wep: [0, .9, .1, .7, .22, .12, .5, -.1, .64, .7, 1, .9], la: [0, .1, .1, -.6, .26, 2, .5, 1.7, .64, .9, 1, .1], ll: two ? [0, 0, .1, 0, .3, 1.25, .48, .7, .6, .15, 1, 0] : [0, 0, .1, 0, .3, .9, .48, -1.1, .6, -.1, 1, 0], rl: two ? [0, 0, .1, 0, .3, -1.3, .48, -.7, .6, -.15, 1, 0] : [0, 0, .1, 0, .3, .7, .48, -1.35, .6, -.1, 1, 0], lean: [0, 0, .1, .12, .3, two ? .1 : .16, .48, two ? 0 : -.24, .62, .05, 1, 0], head: [0, 0, .1, .08, .4, -.08, .64, .14, 1, 0], hy: [0, 0, .08, 8, .25, -3, .62, 9, .78, -2, 1, 0], ear: [0, 0, .1, .3, .3, -.9, .62, .9, .8, -.3, 1, 0] }); r.brolly = fly; r.mood = p < .55 ? 'laugh' : 'cross'; return;
    }
    if (act === 'swing3') { // right over once, and flat on the belly
      still(r); if (p < .1) { const u = p / .1; r.sq = 1 - .36 * u; r.hy = 8 * u; r.arm = -.3; r.la = -.6 * u; r.lean = .1 * u; return; }
      pose(r, p, { rot: [.1, 0, .46, TAU, .6, TAU + 1.42, .82, TAU + 1.42, 1, TAU], y: [.1, -34, .3, -62, .5, -40, .62, -19, .82, -19, 1, -34], x: [.1, 0, .6, 6, .82, 4, 1, 0], sq: [.1, .7, .2, 1.05, .5, 1.12, .62, .92, .7, 1.04, 1, 1], arm: [.1, -.3, .3, -1.1, .55, -2.7, .82, -2.6, 1, -.6], wep: [.1, .8, .3, 1.7, .6, .35, .82, .4, 1, .9], la: [.1, -.6, .3, .8, .55, 2.4, .82, 2.3, 1, .1], ll: [.1, 0, .3, -1, .55, .45, .82, .5, 1, 0], rl: [.1, 0, .3, -1.2, .55, .1, .82, .2, 1, 0], head: [.1, 0, .5, -.3, .82, -.4, 1, 0] }); r.roll = 1; r.brolly = 0; r.mood = p < .6 ? 'laugh' : p < .82 ? 'shock' : 'happy'; return;
    }
    if (act === 'idle') { r.arm = -.75; r.wep = 2.75; r.brolly = 0; const n = t % 3.4; if (n < .5) { r.rl = -.4 * bump(n * 2); r.y = 0; } }
    else if (act === 'run') { r.ll *= .8; r.rl *= .8; r.arm = -.9; r.wep = 1.6; }
    else if (act === 'windup') { const u = ease(p); r.arm = -.35 + .5 * u; r.wep = .9; r.la = -.7 * u; r.ll = .15 * u; r.rl = -.15 * u; }
  },
  fan(act, r, p, t) {
    r.open = .75;
    if (act === 'cast' || act === 'shoot') { // folded behind her ear, then snapped open in their faces; it blows her back
      pose(r, p, { arm: [0, -1.1, .1, -2.7, .22, -1.5, .5, -1.62, 1, -1.1], wep: [0, .8, .1, -1.1, .22, 1.5, .5, 1.28, 1, .8], open: [0, .7, .1, .1, .22, 1.1, .56, 1.05, 1, .75], x: [0, 0, .1, -4, .22, 12, .44, -9, .7, -8, 1, 0], lean: [0, 0, .1, -.12, .22, .2, .42, -.3, .7, -.16, 1, 0], y: [0, 0, .2, 0, .42, -13, .66, 0, 1, 0], sq: [0, 1, .1, .86, .24, 1.08, .5, 1.04, .7, .86, 1, 1], ll: [0, 0, .22, .7, .44, -.7, .7, -.6, 1, 0], rl: [0, 0, .22, -.4, .44, -1, .7, .4, 1, 0], la: [0, .1, .1, -.7, .24, 1.6, .6, 1.2, 1, .1], head: [0, 0, .1, .1, .24, -.14, .44, .16, 1, 0] }); r.glow = .5 + bump(p); r.trail = 0; return;
    }
    if (act === 'windup') { const u = ease(p); r.open = .75 - .7 * u; r.arm = L(-1.1, -2.35, u); r.wep = L(.8, .22, u) + wave(t * 34) * .06 * u; }
    else if (act === 'run') { r.open = .5; r.arm = -1 + wave(t * 12) * .15; r.wep = 1.15; } else if (act === 'dodge' || act === 'fall' || act === 'stun') r.open = .1; else if (act === 'guard') { r.open = 1; r.arm = -1.45; r.wep = .9; }
    else if (act === 'idle' || act === 'sit' || act === 'hurt') { r.arm = -1.1; r.wep = .8 + wave(t * 4.2) * .16; }
  },
  tacks(act, r, p, t) {
    r.noOff = 1; r.cross = 0; r.lw = undefined; const over = a => a > 3 ? a - TAU : a;
    if (act === 'swing1' || act === 'swing2') { // left, right, left: small and quick
      const two = act === 'swing2'; still(r); pose(r, p, { x: [0, 0, .1, -3, .28, 12, .6, 9, 1, 0], lean: [0, 0, .1, -.05, .28, .17, .6, .12, 1, 0], sq: [0, 1, .1, 1.04, .3, .92, .6, .98, 1, 1], head: [0, 0, .28, .06, 1, 0], ll: [0, 0, .28, two ? -.3 : .5, 1, 0], rl: [0, 0, .28, two ? .5 : -.3, 1, 0], arm: two ? [0, -1, .28, -2.75, .6, -2.6, 1, -1] : [0, -1, .1, -2.7, .28, -1.25, .6, -1.25, 1, -1], wep: two ? [0, .55, .28, -.35, .6, -.3, 1, .55] : [0, .55, .1, -.6, .28, 1.75, .42, 1.5, .6, 1.6, 1, .55], la: two ? [0, .75, .1, 2.3, .28, 4.75, .6, 4.75, 1, 7.03] : [0, .75, .28, 2.35, .6, 2.2, 1, .75], lw: two ? [0, -.55, .1, -.7, .28, 1.75, .42, 1.5, .6, 1.6, 1, -.55] : [0, -.55, .28, .2, .6, .15, 1, -.55], cross: two ? [0, 0, .12, .3, .26, 1, .62, 1, .9, 0, 1, 0] : [0, 0, 1, 0] }); r.la = over(r.la); return;
    }
    if (act === 'swing3') { // both at once, and everything he has
      still(r); pose(r, p, { x: [0, 0, .12, -8, .3, 16, .66, 14, 1, 0], y: [0, 0, .08, 0, .2, -20, .3, 0, 1, 0], lean: [0, 0, .14, -.2, .3, .38, .64, .36, 1, 0], sq: [0, 1, .08, .84, .2, 1.12, .31, .7, .45, .8, .7, .82, .86, 1.04, 1, 1], head: [0, 0, .14, -.16, .31, .12, .66, .05, 1, 0], arm: [0, -1, .14, -3, .2, -2.95, .3, -1.15, .7, -1.05, 1, -1], wep: [0, .55, .14, -.3, .2, -.3, .3, 1.5, .7, 1.6, 1, .55], la: [0, .75, .14, 2.6, .2, 2.7, .3, 4.95, .7, 5, 1, 7.03], lw: [0, -.55, .14, -.15, .2, -.2, .3, 1.35, .7, 1.45, 1, -.55], cross: [0, 0, .16, .45, .28, 1, .7, 1, .92, 0, 1, 0], ll: [0, 0, .3, .55, .68, .5, 1, 0], rl: [0, 0, .3, -.5, .68, -.5, 1, 0], hy: [0, 0, .24, 0, .32, 6, .7, 4, 1, 0] }); r.la = over(r.la); const q = p < .3 ? 0 : clamp(1 - (p - .3) / .28); r.x += wave(p * 105) * q * 2; r.sq += wave(p * 95) * q * .025; return;
    }
    if (act === 'idle') { const a = max(0, wave(t * 4.8)), b = max(0, -wave(t * 4.8)); r.arm = -1 - a * .25; r.wep = .55 - a * .4; r.la = .75 + b * .25; r.lw = -.55 + b * .4; }
    else if (act === 'run') { const c = wave(t * 12); r.arm = -1.05 + c * .55; r.wep = .6 + c * .35; r.la = .75 + c * .5; r.lw = -.6 + c * .35; }
    else if (act === 'windup') { const u = ease(p), s = wave(t * 44) * .04 * p; r.arm = L(-1, -2.6, u); r.wep = L(.55, .1, u) + s; r.la = L(.75, 2.65, u); r.lw = L(-.55, -.1, u) - s; }
    else if (act === 'stun' || act === 'guard') { r.arm = act === 'guard' ? -1.3 : -.5; r.wep = act === 'guard' ? -.1 : 1.8; r.lw = act === 'guard' ? .1 : -1.8; r.la = .5; }
  },
  book(act, r, p, t, W) {
    r.noOff = 1; r.gone = !!W.away || W.away === undefined && act === 'shoot' && p > .21;
    if (act === 'shoot') { // wound right round, let go, and left with an empty wing in the air
      pose(r, p, { arm: [0, -.7, .1, .95, .2, -1.7, .5, -1.75, 1, -.8], wep: [0, 0, .1, -.55, .2, 1.3, .5, 1.3, 1, 0], x: [0, 0, .1, -13, .2, 18, .5, 14, 1, 0], y: [0, 0, .1, 0, .28, -9, .5, 0, 1, 0], lean: [0, 0, .1, -.26, .2, .3, .5, .22, 1, 0], sq: [0, 1, .1, .84, .22, 1.08, .5, .95, 1, 1], head: [0, 0, .1, .16, .22, -.2, .6, -.1, 1, 0], ll: [0, 0, .1, .2, .22, 1, .5, .8, 1, 0], rl: [0, 0, .1, -.3, .22, -.7, .5, -.5, 1, 0], la: [0, .1, .1, -.6, .22, 1.9, .5, 1.6, 1, .3] }); r.trail = 0; if (p > .4) r.mood = 'calm'; return;
    }
    if (r.gone && (act === 'idle' || act === 'run')) { r.arm = -1.75 + wave(t * 3) * .06; r.la = act === 'run' ? 1.2 + wave(t * 15) * .4 : .5; r.head -= .07; if (act === 'idle') r.rl = -.35 * max(0, wave(t * 9)); r.mood = 'calm'; return; } // one wing out, waiting for it
    if (act === 'idle') { r.arm = -.72 + wave(t * 2.4) * .03; r.wep = -.06 + wave(t * 2.4) * .02; r.la = -.55; }
    else if (act === 'run') { r.arm = -.8; r.wep = .16 + wave(t * 15) * .06; r.la = .75 + .6 * wave(t * 30); }
    else if (act === 'windup') { const u = ease(p); r.arm = L(-.7, 1.15, u); r.wep = L(0, -.7, u) + wave(t * 34) * .05 * u; r.x = -12 * u; r.lean = -.24 * u; r.sq = 1 - .1 * u; r.ll = .3 * u; r.rl = -.4 * u; r.la = -.6 * u; }
    else if (act === 'guard') { r.arm = -1.3; r.wep = .1; } else if (act === 'cast') { const u = bump(p); r.wep = wave(p * 20) * .12 * u; r.arm = L(-.7, -2.5, u); } else if (act === 'dodge') { r.arm = -.9; r.wep = .4; } else if (act === 'stun') r.wep = .3;
  }
};
// Brass's other arm. It hangs behind him until it is that hammer's turn, and then it comes across the front.
function left(k, r, w, sleeve, s, front) {
  if (r.stow) { if (!front) H.arm(k, -20, -39, .3 + r.la, sleeve, w.paw, 14, 10); return; } const c = r.cross || 0; if (front ? c <= .5 : c > .5) return;
  const a = .3 + r.la; k.at(L(-20, 13, c), L(-39, -36, c), a, 1, () => { k.at(0, 17, (r.lw === undefined ? a + PI : r.lw) - a, 1, () => tack(k, s, '#9fe0ee', '#2f86a8')); H.arm(k, 0, 0, 0, sleeve, w.paw, 14, 10); });
}
Object.assign(STYLED, {
  'style-pole': { pose: POSES.pole }, 'style-fan': { pose: POSES.fan }, 'style-book': { pose: POSES.book },
  'style-skates': { pose: POSES.skates, shoes: (k, r, w) => legs(k, r, w, 13, -18, skate, 1.18) },
  'style-boots': { pose: POSES.boots, shoes: (k, r, w) => legs(k, r, w, 16, -23, welly, 1.03) },
  'style-tacks': { pose: POSES.tacks, far: (k, r, w, sl, s) => left(k, r, w, sl, s, 0), over: (k, r, w, sl, s) => left(k, r, w, sl, s, 1) }
});

// ---- effects. One unit is a 52nd of a square. The ground is seen from a little above, so it is squashed by TALL.
const TALL = 48 / 52, UP = 20;
const poly = (g, a, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); };
const seg = (g, x, y, a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); };
const star = (g, x, y, r, c, n = 4, turn = 0, deep = .36) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = turn + i * PI / n, q = i % 2 ? r * deep : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.closePath(); g.fill(); };
const glint = (g, x, y, l, w, a) => { const c = cos(a), s = sin(a), p = (u, v) => [x + c * u - s * v, y + s * u + c * v]; poly(g, [...p(l + 3, 0), ...p(0, w + 2.6), ...p(-l * .7 - 3, 0), ...p(0, -w - 2.6)], INK); poly(g, [...p(l, 0), ...p(0, w), ...p(-l * .7, 0), ...p(0, -w)], BLUE); poly(g, [...p(l, 0), ...p(0, -w), ...p(-l * .7, 0)], '#ffffff'); };
const dust = (g, x, y, r) => { disc(g, x, y, r + 2, 'rgba(20,46,48,.5)'); disc(g, x, y, r, '#f3ead0'); disc(g, x - r * .25, y - r * .3, r * .55, CREAM); };
// Part of a ring on the ground, thick at its head and thin at its tail.
function arc(g, R, w, from, to, c, a) { const n = max(6, Math.ceil(abs(to - from) * 7)), A = g.globalAlpha; g.globalAlpha = A * a; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const q = L(from, to, i / n); g.lineTo(cos(q) * R, sin(q) * R); } for (let i = n; i >= 0; i--) { const u = i / n, q = L(from, to, u), z = R - w * sin(u * PI * .8); g.lineTo(cos(q) * z, sin(q) * z); } g.fill(); g.globalAlpha = A; }
const hoop = (g, R, w, c, a = 1) => { if (R <= 0 || w <= 0 || a <= 0) return; const A = g.globalAlpha; g.globalAlpha = A * a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, R, R * TALL, 0, 0, TAU); g.stroke(); g.globalAlpha = A; };
const HEAT = ['#dff6fb', '#fff3d7', '#ffe9a8', '#ffd76a', '#ffbf4a', '#ffa62e'];
function sweep(g, o, k, lite) {
  const wide = o.wide || 1, R = (o.len || 2) * 52, full = wide >= 3, q = ease(span(k, 0, .5)), fade = 1 - span(k, .4, 1), cool = o.cool, w = min(46, R * .34); g.translate(0, -UP * .7); g.scale(1, TALL);
  const from = o.dir - wide, to = o.dir + wide * (full ? 3 : 1), end = L(from, to, q), start = L(from, to, clamp(q - (full ? .55 : .8) * (1 - span(k, .3, 1) * .8))); g.globalAlpha *= min(1, fade * 1.4);
  arc(g, R + 4, w + 8, start, end, INK, .34); arc(g, R, w, start, end, cool ? BLUE : EMBER, .85); arc(g, R - 3, w * .5, start, end, CREAM, .97); if (full) { arc(g, R * .74 + 3, w * .5 + 6, start + PI, end + PI, INK, .28); arc(g, R * .74, w * .5, start + PI, end + PI, PALE, .9); }
  const x = cos(end) * (R - 8), y = sin(end) * (R - 8); if (!cool) halo(g, x, y, 46, GLOW, fade, true); star(g, x, y, 15 * fade + 2, INK, 4, end); star(g, x, y, 13 * fade, CREAM, 4, end); if (!lite) for (let i = 1; i < 6; i++) { const a = L(end, start, i / 6), d = R + 4 + k * 16 + (i % 3) * 6; cool ? glint(g, cos(a) * d, sin(a) * d, 8 * fade, 3 * fade, a) : disc(g, cos(a) * d, sin(a) * d, 3.4 * fade, i % 2 ? EMBER : CREAM); }
}
const FX = {
  poke(g, o, k, lite) {
    const len = (o.len || 3) * 52, w = max(9, (o.wide || .34) * 52 * .8), q = ease(span(k, 0, .3)), tip = 20 + (len - 14) * q, tail = 14 + (len - 60) * inout(span(k, .3, 1)), f = 1 - span(k, .45, 1), h = w * (.35 + .65 * f), n = L(tail, tip, .8); g.translate(0, -UP); g.scale(1, TALL); g.rotate(o.dir || 0); g.globalAlpha *= min(1, f * 1.5);
    const A = g.globalAlpha; g.globalAlpha = A * .42; poly(g, [tail - 8, 0, n, -h - 5, tip + 9, 0, n, h + 5], INK); g.globalAlpha = A; poly(g, [tail, 0, n, -h, tip + 2, 0, n, h], EMBER); poly(g, [tail + 8, 0, n + 2, -h * .56, tip, 0, n + 2, h * .56], CREAM);
    halo(g, tip - 6, 0, 58, GLOW, f, true); star(g, tip - 4, 0, 24 * f + 5, INK, 4, 0, .3); star(g, tip - 4, 0, 21 * f + 3, '#ffe08a', 4, 0, .3); star(g, tip - 4, 0, 12 * f + 2, '#ffffff', 4, 0, .4);
    if (!lite) for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, x = L(30, tip - 14, (i + .5) / 5), y = s * (h * .5 + 6 + k * 18); seg(g, x, y, x + 13 * f + 3, y + s * 2, i % 3 ? EMBER : CREAM, 3 * f + .5); }
  },
  sweep, ring(g, o, k, lite) { sweep(g, { ...o, dir: o.dir || 0, len: o.len || o.r, wide: PI }, k, lite); },
  slide(g, o, k, lite) {
    const len = (o.len || 2) * 52, q = ease(span(k, 0, .35)), tip = len * q, f = 1 - span(k, .5, 1), tail = len * .5 * span(k, .55, 1) ** 2; g.scale(1, TALL); g.rotate(o.dir || 0); const A = g.globalAlpha;
    for (const s of [-1, 1]) { const y = s * 7.5, d = `M${tail} ${y}`; for (const [c, w, a] of [[INK, 7, .45], [BLUE, 4.6, .95], ['#ffffff', 2, 1]]) { g.globalAlpha = A * a * f; g.strokeStyle = c; g.lineWidth = w * (.5 + .5 * f); g.beginPath(); g.moveTo(tail, y); g.bezierCurveTo(L(tail, tip, .35), y + s * 7, L(tail, tip, .7), y - s * 4, tip, y); g.stroke(); } }
    const z = 1 - span(k, .3, .85); if (z <= 0) return; g.globalAlpha = A * min(1, z * 1.6); halo(g, tip, 0, 40, EMBER, z, true); const n = lite ? 4 : 9;
    for (let i = 0; i < n; i++) { const a = PI + (i / (n - 1) - .5) * 2.1, d0 = 6 + k * 30, d = d0 + (12 + i * 17 % 15) * z + 3; seg(g, tip + cos(a) * d0, sin(a) * d0, tip + cos(a) * d, sin(a) * d, INK, 5.5 * z + 1); seg(g, tip + cos(a) * d0, sin(a) * d0, tip + cos(a) * d, sin(a) * d, i % 2 ? '#ffd76a' : CREAM, 3 * z + .6); } star(g, tip, 0, 15 * z + 3, CREAM, 4, k * 3);
  },
  hop(g, o, k, lite) {
    const u = ease(k), f = 1 - span(k, .35, 1); g.globalAlpha *= min(1, f * 1.4); const n = lite ? 4 : 8; for (let i = 0; i < n; i++) { const a = i * TAU / n + .3, d = (7 + u * 25) * (i % 2 ? 1 : .72); dust(g, cos(a) * d * 1.15, sin(a) * d * .42 - u * (3 + i % 3 * 4), (6 + i * 5 % 7) * (.35 + .65 * f)); }
    if (!lite) for (const x of [-13, 0, 13]) { const y = -10 - u * 34; seg(g, x, y, x, y - 17 * f - 2, INK, 6 * f); seg(g, x, y, x, y - 17 * f - 2, CREAM, 3 * f); }
  },
  land(g, o, k, lite) {
    const R = (o.r || 1.1) * 52, u = ease(span(k, 0, .7)), f = 1 - span(k, .35, 1), big = o.big, A = g.globalAlpha; g.globalAlpha = A * f * .75; oval(g, 0, 0, R * (.35 + .5 * u), R * (.35 + .5 * u) * TALL, '#5c4030'); g.globalAlpha = A * min(1, f * 1.5);
    // A crown of water, and what was under the water.
    const n = (lite ? 7 : 11) + (big ? 5 : 0); for (let i = 0; i < n; i++) { const a = i * TAU / n + .2, c = cos(a), s = sin(a) * TALL, d = R * (.3 + .62 * u), h = bump(min(1, k * 1.25)) * (22 + i * 11 % 17) * (big ? 1.4 : 1), x = c * d, y = s * d; if (h < 1) continue; const X = x + c * h * .55, Y = y - h, q = i % 3 ? BLUE : PALE, b = 3.2 + i % 2; for (const [z, e] of [[INK, 2.4], [q, 0]]) { g.fillStyle = z; g.beginPath(); g.moveTo(x - 6 - e, y + e); g.quadraticCurveTo(x, y - h * .4, X, Y); g.quadraticCurveTo(x + 5 + e, y - h * .3, x + 7 + e, y + e); g.closePath(); g.fill(); disc(g, X, Y, b + e, z); } }
    hoop(g, R * u, 15 * f + 3, INK, .4); hoop(g, R * u, 11 * f + 1, BLUE); hoop(g, R * u - 1, 4.5 * f + .5, '#ffffff'); if (big) { hoop(g, R * u * .66, 9 * f + 2, INK, .35); hoop(g, R * u * .66, 6 * f, PALE); }
    if (!lite) for (let i = 0; i < (big ? 12 : 8); i++) { const a = i * 2.4, d = R * (.2 + (.6 + i % 3 * .16) * u), x = cos(a) * d, y = sin(a) * d * TALL - bump(k) * (30 + i * 13 % 26), z = (3.4 + i % 3 * 1.5) * (.4 + .6 * f); disc(g, x, y, z + 1.8, INK); disc(g, x, y, z, i % 2 ? '#a9743f' : BLUE); }
  },
  spray(g, o, k, lite) {
    const len = (o.len || 3) * 52, W = o.wide || .3, q = ease(span(k, 0, .75)), f = 1 - span(k, .4, 1), dir = o.dir || 0, A = g.globalAlpha; g.translate(0, -UP); g.scale(1, TALL); g.globalAlpha = A * min(1, f * 1.4);
    for (const [d, w] of [[.34, 9], [.58, 7], [.8, 5]]) { const R = 14 + len * d * q; for (const [c, z] of [['rgba(20,46,48,.35)', w + 5], [PALE, w], ['#ffffff', w * .4]]) { g.strokeStyle = c; g.lineWidth = max(.5, z * f); g.beginPath(); g.arc(0, 0, R, dir - W - .12, dir + W + .12); g.stroke(); } }
    halo(g, cos(dir) * 26, sin(dir) * 26, 44, '#bfeeff', 1 - span(k, 0, .5), true); const n = lite ? 5 : W > .45 ? 13 : 9; for (let i = 0; i < n; i++) { const a = dir + ((i + .5) / n - .5) * 2.1 * W, d = 16 + len * (.35 + (i * 37 % 60) / 100) * q, z = .55 + .45 * f; glint(g, cos(a) * d, sin(a) * d, (9 + i * 5 % 6) * z, (3.4 + i % 2) * z, a + (i % 3 - 1) * k * 1.6); if (!lite && i % 3 === 1) star(g, cos(a) * d + 8, sin(a) * d - 8, 8 * bump(k * 1.3), '#ffffff', 4, 0, .22); }
  },
  tap(g, o, k, lite) {
    const n = clamp(o.step || 1, 1, 6), dir = o.dir || 0, side = n % 2 ? -1 : 1, u = ease(span(k, 0, .4)), f = 1 - span(k, .4, 1), c = HEAT[n - 1], r = (11 + n * 3.2) * (.45 + .55 * u) * (.35 + .65 * f), x = cos(dir) * 52 - sin(dir) * side * 9, y = -UP - 4 + sin(dir) * 48 + cos(dir) * side * 9; g.globalAlpha *= min(1, f * 1.8);
    if (n > 3) halo(g, x, y, r * 2.4, c, f, true); const a = side * .3 + n; star(g, x, y, r + 5, INK, 5 + (n >> 2), a, .5); star(g, x, y, r + 1, c, 5 + (n >> 2), a, .5); star(g, x, y, r * .58, '#ffffff', 5 + (n >> 2), a, .55);
    for (let i = 0; i < (lite ? 0 : n + 1); i++) { const q = a + i * TAU / (n + 1), d = r + 5 + u * 9, e = d + (4 + n) * f; seg(g, x + cos(q) * d, y + sin(q) * d, x + cos(q) * e, y + sin(q) * e, INK, 5 * f + .5); seg(g, x + cos(q) * d, y + sin(q) * d, x + cos(q) * e, y + sin(q) * e, c, 2.6 * f + .3); }
  },
  thump(g, o, k, lite) {
    const R = (o.r || 2) * 52, u = ease(span(k, 0, .65)), f = 1 - span(k, .35, 1); g.globalAlpha *= min(1, f * 1.5); halo(g, 0, -6, R * .8, GLOW, 1 - span(k, 0, .6), true);
    // cracks, out from where both heads came down
    for (let i = 0; i < (lite ? 5 : 8); i++) { const a = i * TAU / (lite ? 5 : 8) + .35, c = cos(a), s = sin(a) * TALL, d = R * (.5 + i * 5 % 3 * .14) * min(1, u * 1.4), m = .5 + i % 3 * .08; for (const [col, w] of [[INK, 6.5], ['#ffd76a', 2.6]]) { g.strokeStyle = col; g.lineWidth = w * (.3 + .7 * f); g.beginPath(); g.moveTo(c * 14, s * 14); g.lineTo(c * d * m - s * 8, s * d * m + c * 6); g.lineTo(c * d, s * d); g.stroke(); } }
    hoop(g, R * u, 18 * f + 3, INK, .36); hoop(g, R * u, 13 * f + 1, EMBER); hoop(g, R * u - 2, 6 * f + .5, CREAM); const z = 1 - span(k, .05, .5); if (z > 0) { star(g, 0, -8, 46 * z + 5, INK, 8, .2, .5); star(g, 0, -8, 41 * z, '#ffd76a', 8, .2, .5); star(g, 0, -8, 24 * z, '#ffffff', 8, .2, .55); }
    if (!lite) for (let i = 0; i < 9; i++) { const a = i * 2.4 + .6, d = R * (.4 + .5 * u); dust(g, cos(a) * d, sin(a) * d * TALL - bump(k) * (10 + i * 7 % 16), (5 + i % 3 * 2) * (.4 + .6 * f)); }
  },
  book(g, o, k, lite, t) {
    const z = o.big ? 1.75 : 1.12, dir = o.dir || 0, lift = 24 + (o.big ? 6 : 0), a = t * (o.back ? -15 : 15), flap = abs(sin(t * 21)), bx = -cos(dir), by = -sin(dir) * TALL, A = g.globalAlpha; g.globalAlpha = A * .4; oval(g, 0, 0, 19 * z, 8 * z, '#061018'); g.globalAlpha = A; g.translate(0, -lift);
    halo(g, 0, 0, 42 * z, o.big ? GLOW : '#bfeeff', .7, true);
    // where it has just been
    for (const s of lite ? [0] : [-1, 0, 1]) { const px = -by * s * 13 * z, py = bx * s * 13 * z, d = (s ? 24 : 30) * z, e = d + (s ? 17 : 26) * z; seg(g, px + bx * d, py + by * d, px + bx * e, py + by * e, 'rgba(20,46,48,.4)', 6); seg(g, px + bx * d, py + by * d, px + bx * e, py + by * e, s ? PALE : CREAM, 3); }
    g.scale(z, z); { const n = [-by, bx], w = sin(t * 17) * 7, X = u => bx * u, Y = u => by * u; for (const [c, q] of [[INK, 9], ['#f08a2e', 5.5], [GOLD, 2]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(X(6), Y(6)); g.quadraticCurveTo(X(20) + n[0] * w, Y(20) + n[1] * w, X(29), Y(29)); g.quadraticCurveTo(X(36) - n[0] * w, Y(36) - n[1] * w, X(43) + n[0] * w * .5, Y(43) + n[1] * w * .5); g.stroke(); } }
    // Open, face up, going round. A cream edge outside the ink holds it clear of any ground.
    g.rotate(a); const w = 15 + 8 * flap, h = 17, wing = (e, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-w - e, -h - e + 3); g.lineTo(0, -h - e); g.lineTo(w + e, -h - e + 3); g.lineTo(w + e, h + e - 3); g.lineTo(0, h + e); g.lineTo(-w - e, h + e - 3); g.closePath(); g.fill(); };
    wing(6, CREAM); wing(4, INK); wing(1.6, '#3f7fc4'); g.fillStyle = GOLD; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(x * (w + 1.6), y * (h - 1.4)); g.lineTo(x * (w - 6), y * h); g.lineTo(x * (w + 1.6), y * (h - 9)); g.fill(); }
    g.fillStyle = CREAM; g.beginPath(); g.moveTo(0, -h + 2); g.quadraticCurveTo(-w * .5, -h - 2, -w + 2.5, -h + 5); g.lineTo(-w + 2.5, h - 5); g.quadraticCurveTo(-w * .5, h - 6, 0, h - 2); g.quadraticCurveTo(w * .5, h - 6, w - 2.5, h - 5); g.lineTo(w - 2.5, -h + 5); g.quadraticCurveTo(w * .5, -h - 2, 0, -h + 2); g.fill();
    g.strokeStyle = '#c79a62'; g.lineWidth = 1.5; g.beginPath(); for (const y of lite ? [0] : [-7, -1, 5]) { g.moveTo(-w + 6, y); g.lineTo(-4, y - 1); g.moveTo(4, y - 1); g.lineTo(w - 6, y); } g.stroke(); seg(g, 0, -h + 2, 0, h - 2, INK, 2);
    // one page always standing up, half way over
    const q = cos(t * 21) * w * .85; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -h + 2); g.quadraticCurveTo(q * .4, -h - 7, q, -h - 1); g.lineTo(q, h - 9); g.quadraticCurveTo(q * .4, h - 9, 0, h - 2); g.closePath(); g.fill(); g.stroke();
  },
  shard(g, o, k, lite) { const a = o.dir || 0, z = o.big ? 1.35 : 1, c = cos(a), s = sin(a); if (!lite) seg(g, -c * 9 * z, -s * 9 * z, -c * 26 * z, -s * 26 * z, 'rgba(223,246,251,.6)', 3 * z); glint(g, 0, 0, 14 * z, 5 * z, a); }
};
function style(g, kind, x, y, PW, o = {}) {
  if (!Object.prototype.hasOwnProperty.call(FX, kind)) return false; const k = clamp(o.k === undefined ? .3 : o.k), timed = kind !== 'book' && kind !== 'shard'; if (timed && k >= 1) return;
  g.save(); g.translate(x, y); g.scale(PW / 52, PW / 52); g.lineCap = g.lineJoin = 'round'; FX[kind](g, { ...o, dir: o.dir || 0 }, k, root.Art.lite | 0, o.t || 0); g.restore();
}

// ---- icons on the 24 grid, in the same hand as the rest. Art.icon knows them as 'style-pole' and so on, and by the bare id too.
const ICON = {
  pole: { l: 'M2 22L14.500 9.500C17 7 19 6 19 9', f: 'M14.500 9.500H22.500L24 18.500H13Z', h: 'M18.500 12V15.500' },
  skates: { f: 'M4 1.500H12.500V7.500C16.500 8.500 20 10.500 20 15H4Z', l: 'M7 15V19M16 15V19M2.500 20H18.500C21.500 20 22 18 21.500 16.500', h: 'M4 11.500H19' },
  boots: { f: 'M5 1H15V11.500C20 12 23 14.500 23 19V22.500H5Z', h: 'M5 5.500H15M5 18.500H23' },
  fan: { f: 'M12 22L.500 10C3 5 7 2.500 12 2.500C17 2.500 21 5 23.500 10Z', h: 'M12 20L5 7.500M12 20V5M12 20L19 7.500' },
  tacks: { l: 'M5 22L18 6M19 22L6 6', f: 'M23.600 7.500L20.400 11.500L13.200 5.700L16.400 1.700ZM.400 7.500L3.600 11.500L10.800 5.700L7.600 1.700Z' },
  book: { f: 'M3 2H18.500C20 2 21 3 21 4.500V18H6.500V24L4.700 22.500L3 24Z', h: 'M7.500 2V15M11.500 7H17.500M11.500 10.500H15.500' }
};
const known = root.ArtBoard.ICON; for (const id in ICON) { known['style-' + id] = ICON[id]; if (!known[id]) known[id] = ICON[id]; }
const styleIcon = (g, id, x, y, s, col) => root.Art.icon(g, 'style-' + id, x, y, s, col);
Object.assign(root.Art = root.Art || {}, { style, styleIcon }); root.ArtStyles = { FX, POSES, ICON };
})(typeof window === 'undefined' ? globalThis : window);
