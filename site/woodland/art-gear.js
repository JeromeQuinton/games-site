// Real-time figures: running, combos, dodging, falling, and equipment that shows. Units as in art-heroes.js.
(function (root) {
'use strict';
const { TAU, INK, LINEN, EMBER, ell, mix, clamp, wave, bump, inout, ease, halo, canvas, draw, disc, oval } = root.ArtKit, H = root.ArtHeroes, { HEADS, feet, arm, stitch } = H;
const RARE = { common: '#d8e4dc', fine: '#6fd0ff', rare: '#ffcf4a', legend: '#ff6fae' }, STEEL = { common: ['#f2f7f5', '#8a9ea6'], fine: ['#e0f8ff', '#4a9fd8'], rare: ['#fff6c8', '#e09a2c'], legend: ['#ffe0f0', '#d8408f'] };
const HILT = { common: ['#b87a42', '#6a3a24'], fine: ['#5a8fd0', '#2a4488'], rare: ['#ffcf5e', '#a8601c'], legend: ['#a85fe0', '#4a2388'] };
const RANK = ['common', 'fine', 'rare', 'legend'], norm = v => !v ? null : typeof v === 'string' ? { look: v, rarity: 'common' } : { ...v, rarity: STEEL[v.rarity] ? v.rarity : RANK[v.rarity] || 'common' };

// ---- the pose of a moment. arm: 0 hangs down, -1.57 points ahead. wep: 0 points up, 1.57 points ahead.
const mixr = (a, b, u) => a + (b - a) * u, span = (p, a, b) => clamp((p - a) / (b - a));
const SWING = { // [arm wound, arm struck, weapon wound, weapon struck]
  swing1: [-2.75, -.75, -.75, 2.3], swing2: [.35, -2.3, 3.1, -.35], swing3: [-3.0, -.5, -1.35, 2.75]
};
// ---- how the six show what they feel. base is the pose they share; each then does it in their own way.
const jump = (r, t, f, h) => { const u = Math.abs(wave(t * f)); r.y = -u * h; r.sq = 1 + (u - .45) * .13; }, held = p => ease(clamp(p * 3.2)) * (1 - ease(clamp((p - .72) / .28)));
const FEEL = {
  base: {
    cheer(r) { r.mood = 'laugh'; r.cape = .3; },
    shiver(r, p, t) { r.x = wave(t * 52) * 1.5; r.sq = .93 + wave(t * 3) * .01; r.head = .07 + wave(t * 47) * .022; r.hy = 5; r.la = -.55; r.arm = -.75; r.wep = .25 + wave(t * 50) * .03; r.mood = 'worried'; r.tail = -.15; r.ear = .3; r.lean = -.04; r.blink = false; },
    hug(r, p) { const u = held(p); r.hugging = u; r.stow = u > .15; r.lean = .2 * u; r.la = mixr(.1, -1.5, u); r.arm = mixr(-.35, -1.35, u); r.head = .1 * u; r.sq = 1 - .05 * u; r.mood = 'laugh'; r.tail = .25 * u; },
    sit(r, p, t) { const u = ease(clamp(p * 1.3)), w = wave(t * 1.7); r.sitting = u; r.stow = u > .2; r.y = 9 * u - bump(clamp(p * 1.3)) * 5; r.sq = 1 - .03 * u + w * .012; r.ll = 0; r.rl = 0; r.la = .32 * u; r.arm = mixr(-.35, -.5, u); r.lean = -.05 * u; r.mood = 'happy'; }
  },
  cheer: {
    sorrel(r, p, t) { jump(r, t, 6.5, 20); r.arm = -2.75; r.wep = wave(t * 13) * .12; r.la = .5; r.tail = .3 + wave(t * 13) * .35; r.head = -.1; r.ll = .35; r.rl = -.35; },
    kit(r, p, t) { const s = wave(t * 6.5); r.x = s * 9; r.y = -Math.abs(Math.cos(t * 6.5)) * 6; r.lean = s * .14; r.arm = -2.2 + s * .5; r.wep = s * .5; r.la = -2.2 - s * .5; r.tail = -s * .5; r.head = s * .1; r.ll = Math.max(0, s) * -.7; r.rl = Math.max(0, -s) * .7; },
    moss(r, p, t) { const u = Math.abs(wave(t * 4.4)); r.y = -u * 34; r.sq = .84 + u * .24; r.la = -2.1 * u; r.arm = -.6 - 1.7 * u; r.wep = .25; r.ll = .8 * u; r.rl = -.8 * u; r.ear = -.25 * u; },
    purl(r, p, t) { jump(r, t, 11, 13); r.arm = -2.6; r.la = -2.6; r.wep = wave(t * 22) * .25; r.ear = -.25 + Math.abs(wave(t * 11)) * .5; r.head = wave(t * 5.5) * .09; r.glow = 1.1; r.cast = .6; },
    brass(r, p, t) { const s = wave(t * 5); r.lean = s * .09; r.y = -Math.abs(s) * 4; r.arm = -2.3 + Math.abs(s) * .7; r.wep = -.1 + s * .12; r.la = -2.3 + Math.abs(s) * .7; r.ll = s > 0 ? -.45 * s : 0; r.rl = s < 0 ? .45 * s : 0; r.sq = 1 - (1 - Math.abs(s)) * .06; r.mood = 'happy'; },
    nim(r, p, t) { const s = wave(t * 24); r.y = -13 - wave(t * 4) * 5; r.la = -1.5 + s * .7; r.arm = -1.7 - s * .5; r.wep = .15; r.ll = .25; r.rl = .1; r.head = wave(t * 4) * .06; r.mood = 'happy'; }
  },
  shiver: {
    sorrel(r, p, t) { r.guard = .55; r.lean = -.1; r.la = -1; r.mood = 'cross'; r.wep = 1.2 + wave(t * 50) * .04; },
    kit(r, p, t) { r.tail = .62; r.ll = -.16 + wave(t * 44) * .1; r.rl = .16 - wave(t * 44) * .1; r.lean = -.12; r.la = -1.1; },
    moss(r, p, t) { r.hy = 12; r.sq = .87; r.ear = .22 + wave(t * 48) * .03; r.la = -.9; },
    purl(r, p, t) { r.x = wave(t * 62) * 2.6; r.ear = .62; r.hy = 8; r.sq = .88; r.la = -1.3; r.arm = -1; r.mood = 'shock'; },
    brass(r, p, t) { r.x = wave(t * 40) * .8; r.sq = .9 + wave(t * 2) * .025; r.lean = .12; r.head = .2; r.hy = 7; r.arm = -.75; r.wep = 2.05; r.la = .25; },
    nim(r, p, t) { r.sq = .95 + wave(t * 50) * .014; r.hy = 13; r.head = wave(t * 54) * .03; r.la = -.25; r.arm = -.35; r.mood = 'shock'; }
  },
  hug: {
    sorrel(r, p, t) { r.tail = wave(t * 16) * .35 * r.hugging; r.lean = .24 * r.hugging; },
    kit(r, p) { const u = r.hugging; r.head = -.14 * u; r.lean = .28 * u; r.rl = .75 * u; r.tail = .5 * u; r.mood = 'happy'; },
    moss(r, p, t) { const u = r.hugging; r.sq = 1 - .1 * bump(clamp(p * 1.6)) + .05 * u; r.y = -5 * u; },
    purl(r, p) { const u = r.hugging; r.y = -26 * bump(clamp(p * 2.2)) - 6 * u; r.ll = .7 * u; r.rl = .9 * u; r.ear = -.3 * u; },
    brass(r, p) { const u = r.hugging; r.lean = .27 * u; r.sq = 1 - .11 * u; r.la = mixr(.1, -1.2, u); r.arm = mixr(-.35, -1.05, u); r.head = .16 * u; },
    nim(r, p, t) { const u = r.hugging; r.lean = .08 * u; r.head = -.04 * u; r.arm = mixr(-.35, -1.4 + Math.max(0, wave(p * 30)) * .4, u); r.la = -.9 * u; r.mood = p < .35 ? 'shock' : 'happy'; }
  },
  sit: {
    sorrel(r, p, t) { r.rl += Math.max(0, wave(t * 5)) * .22 * r.sitting; r.tail = wave(t * 2) * .22; r.mood = 'calm'; },
    kit(r, p, t) { const u = r.sitting; r.lean = -.17 * u; r.la = .75 * u; r.head = .1 * u; r.tail = .2 + wave(t * 1.5) * .15; },
    moss(r, p, t) { r.head = wave(t * 1.8) * .09; r.lean = wave(t * 1.8) * .035; if (p > .8) r.mood = 'laugh'; },
    purl(r, p, t) { const s = wave(t * 5) * .28 * r.sitting; r.ll += s; r.rl -= s; r.ear = wave(t * 2.5) * .1; },
    brass(r, p, t) { const n = p > .8 ? (t * .16) % 1 : 0, nod = n > .9 ? 1 - (n - .9) * 10 : clamp(n * 1.5); r.head = .2 * nod; r.hy = 8 * nod; r.mood = nod > .45 ? 'sleep' : 'calm'; r.sq = .95 + wave(t * 1.4) * .02; },
    nim(r, p, t) { r.reading = 1; r.head = .13 + wave(t * 1.1) * .03; r.hy = 3; r.la = -.2; r.mood = 'calm'; }
  }
};
function rigNow(act, p, t, o = {}) {
  const w = wave(t * 2.4), r = { bob: w * 1.2, sq: 1 + w * .015, lean: 0, x: 0, y: 0, la: .1, ra: 0, ll: 0, rl: 0, head: w * .02, hy: 0, tail: w * .12, ear: w * .03, rot: 0, mood: o.mood || 'calm', blink: (t * .37 + (o.off || 0)) % 1 < .035, glow: .5, arm: -.35 + w * .04, wep: .42 + w * .04, cape: w * .06, swing: 0, trail: 0 };
  switch (act) {
    case 'run': { const s = t * 12, c = wave(s); r.y = -Math.abs(wave(s + .5)) * 9; r.ll = c * 1.05; r.rl = -c * 1.05; r.la = -c * .9; r.arm = -.2 + c * .5; r.wep = .75 + c * .22; r.ra = c * .4; r.lean = .17; r.sq = 1 + Math.abs(c) * .05; r.tail = .35 + wave(s * 2) * .16; r.ear = -.22 + wave(s * 2) * .08; r.cape = .75 + wave(s * 2) * .16; r.head = -.05 + c * .03; break; }
    case 'windup': { const u = ease(p); r.lean = -.24 * u; r.x = -10 * u; r.sq = 1 - .13 * u + wave(t * 40) * .012 * u; r.ra = .9 * u; r.la = .5 * u; r.arm = mixr(-.35, -2.75, u); r.wep = mixr(.42, -.75, u); r.mood = 'cross'; r.tail = -.2 * u; r.ear = .15 * u; r.glow = .5 + u; break; }
    case 'swing1': case 'swing2': case 'swing3': { const S = SWING[act], big = act === 'swing3' ? 1 : 0, wind = span(p, 0, .24), hit = inout(span(p, .24, .46)), back = inout(span(p, .68, 1)), live = hit * (1 - back);
      r.arm = mixr(mixr(mixr(-.35, S[0], ease(wind)), S[1], hit), -.35, back); r.wep = mixr(mixr(mixr(.42, S[2], ease(wind)), S[3], hit), .42, back);
      r.x = -9 * wind * (1 - hit) + (20 + big * 12) * live; r.lean = -.2 * wind * (1 - hit) + (.26 + big * .06) * live; r.y = -big * 34 * bump(span(p, .06, .46)) - 4 * bump(span(p, .24, .46)); r.sq = 1 - .1 * wind * (1 - hit) + (big ? -.13 * bump(span(p, .42, .72)) : .05 * bump(hit));
      r.ra = .9 * wind * (1 - hit) - 1.5 * live; r.la = .6 * live - .5 * wind; r.ll = .75 * live; r.rl = -.6 * live; r.tail = .5 * live - .3 * wind; r.ear = -.3 * live; r.cape = .8 * live; r.swing = live; r.mood = 'cross'; r.trail = p > .26 && p < .72 ? [act, hit, 1 - span(p, .44, .72), S[2], S[3]] : 0; break; }
    case 'cast': case 'shoot': { const u = act === 'cast' ? bump(p) : p < .4 ? ease(p / .4) : 1 - span(p, .4, 1), rec = act === 'shoot' && p >= .4 ? bump(span(p, .4, .7)) : 0; r.arm = mixr(-.35, act === 'cast' ? -2.7 : -1.6, u); r.wep = mixr(.42, act === 'cast' ? .1 : 1.35, u); r.la = -2.1 * u * (act === 'cast' ? 1 : .6); r.ra = -1.7 * u; r.y = act === 'cast' ? -9 * u : 0; r.x = -9 * rec; r.lean = act === 'cast' ? -.06 * u : .08 * u - .16 * rec; r.glow = .5 + u; r.cast = u; r.cape = .5 * u; r.mood = p > .5 ? 'happy' : 'cross'; r.tail = .3 * u; break; }
    case 'dodge': { const u = inout(p); r.rot = u * TAU; r.y = -30 - 20 * bump(p); r.roll = 1; r.sq = .86; r.la = .8; r.arm = -.9; r.wep = 2.2; r.ll = .9; r.rl = .7; r.tail = .9; r.ear = -.5; r.mood = 'cross'; r.cape = 1; if (p > .84) { r.rot = 0; r.y = 0; r.roll = 0; r.sq = 1 - .12 * (1 - span(p, .84, 1)); } break; }
    case 'hurt': { const u = 1 - ease(p); r.x = -13 * u; r.lean = -.34 * u; r.la = -1.4 * u; r.ra = -1.2 * u; r.arm = -.35 + 1 * u; r.wep = .42 - 1 * u; r.head = -.22 * u; r.sq = 1 - .12 * bump(p); r.tail = -.4 * u; r.ear = .35 * u; r.mood = 'shock'; break; }
    case 'stun': r.head = wave(t * 5) * .16; r.lean = wave(t * 2.5) * .08; r.la = .3; r.arm = .1; r.wep = 2.3; r.sq = .95; r.mood = 'down'; r.ear = .3; r.stun = 1; break;
    case 'fall': { const q = ease(clamp(p * 1.5)); r.rot = -1.45 * q; r.y = -20 * q - bump(clamp(p * 1.5)) * 26; r.x = -16 * q; r.mood = 'down'; r.la = .5; r.arm = .8; r.wep = 2.6; r.tail = .3; r.ear = .3; r.bob = 0; r.lie = q; break; }
    case 'guard': { const u = ease(clamp(p === undefined ? 1 : p * 4 || 1)); r.guard = u; r.sq = 1 - .13 * u + wave(t * 5) * .008; r.lean = .1 * u; r.la = -1.1 * u; r.arm = mixr(-.35, .55, u); r.wep = mixr(.42, 1.9, u); r.ll = .32 * u; r.rl = -.32 * u; r.ear = -.2 * u; r.tail = .12 + w * .1; r.mood = 'cross'; break; }
    case 'cheer': case 'shiver': case 'hug': case 'sit': if (FEEL[act][o.who]) { FEEL.base[act](r, p, t); FEEL[act][o.who](r, p, t); break; } if (act !== 'cheer') { FEEL.base[act](r, p, t); break; } r.y = -Math.abs(wave(t * 7)) * 18; r.la = -2.4 + wave(t * 14) * .25; r.ra = -2.3; r.arm = -2.8; r.wep = wave(t * 14) * .2; r.tail = wave(t * 14) * .35; r.mood = 'laugh'; r.cape = .3; break;
  }
  return r;
}

// ---- weapons: the hand is at 0,0 and the weapon points up
const grip = (k, h, a = 9, b = -8) => { k.l(`M0 ${a}V${b}`, h[1], 5.500, 1); k.f(ell(0, a + 2, 4), h[0], 1.800); };
const WEAPON = {
  sword(k, s, h) { grip(k, h); k.f('M-6 -12L-7 -58L0 -72L7 -58L6 -12Z', [s[0], s[1], -72, -10]); k.d('M0 -68L6 -57L5 -14L0 -14Z', s[1], .55); k.l('M0 -56V-16', '#ffffff', 1.800); k.f('M-15 -14C-10 -10 10 -10 15 -14L15 -7C8 -5 -8 -5 -15 -7Z', h[0]); },
  sabre(k, s, h) { grip(k, h); k.f('M-5 -11C-8 -34 -2 -56 18 -72C16 -50 10 -30 7 -11Z', [s[0], s[1], -72, -10]); k.l('M0 -16C-2 -34 4 -50 12 -62', '#ffffff', 1.800); k.f('M-10 -13L13 -13L11 -7L-10 -7Z', h[0]); },
  dagger(k, s, h) { grip(k, h, 7, -6); k.f('M-6 -9L-6 -30L0 -44L6 -30L6 -9Z', [s[0], s[1], -44, -8]); k.l('M0 -32V-12', '#ffffff', 1.600); k.f('M-11 -11H11V-5H-11Z', h[0]); },
  axe(k, s, h) { k.l('M0 14V-62', h[0], 6, 1); k.f('M-3 -62C10 -72 26 -70 34 -56C28 -52 28 -42 34 -36C22 -26 10 -28 -3 -36Z', [s[0], s[1], -70, -28]); k.d('M34 -56C28 -52 28 -42 34 -36C28 -32 26 -34 24 -38C22 -44 22 -50 26 -58Z', '#ffffff', .7); k.f('M-3 -58C-12 -58 -17 -52 -18 -48C-14 -44 -8 -42 -3 -42Z', [s[0], s[1], -58, -42]); },
  hammer(k, s, h) { k.l('M0 16V-46', h[0], 6.500, 1); k.f('M-23 -72C-23 -76 23 -76 23 -72V-46C23 -42 -23 -42 -23 -46Z', [s[0], s[1], -76, -42]); k.d('M-23 -68H-14V-48H-23ZM14 -68H23V-48H14Z', h[1], .75); k.d('M-11 -73H11V-69H-11Z', '#ffffff', .6); },
  spear(k, s, h) { k.l('M0 34V-62', h[0], 5, 1); k.f('M0 -92L11 -68L0 -58L-11 -68Z', [s[0], s[1], -92, -58]); k.l('M0 -84V-64', '#ffffff', 1.800); k.f('M-6 -60H6V-53H-6Z', RARE.legend, 1.800); },
  staff(k, s, h, q) { k.l('M0 38C-3 10 3 -20 0 -50C-2 -64 -14 -66 -14 -56', h[0], 5.500, 1); k.l('M0 -50C4 -62 16 -62 15 -52', h[0], 4.500, 1); k.light(1, -66, 34, q, .6); k.f(ell(1, -66, 9), ['#ffffff', q, -76, -58]); },
  wand(k, s, h, q) { k.l('M0 9V-34', h[0], 4.500, 1); k.light(0, -42, 28, q, .6); k.f('M0 -56L4 -46L14 -43L5 -38L4 -28L0 -35L-4 -28L-5 -38L-14 -43L-4 -46Z', ['#ffffff', q, -56, -30]); },
  spoon(k, s, h) { k.l('M0 14V-40', '#c98a4b', 6, 1); k.f('M0 -40C-16 -44 -17 -70 0 -74C17 -70 16 -44 0 -40Z', [s[0], s[1], -74, -40]); k.d(ell(0, -58, 8, 11), s[1], .7); },
  cleaver(k, s, h) { grip(k, h); k.f('M-5 -10V-52C-5 -60 22 -62 27 -52V-22C20 -20 12 -18 7 -10Z', [s[0], s[1], -60, -10]); k.d('M27 -52V-22L22 -21V-55Z', '#ffffff', .75); k.d(ell(3, -48, 3), INK); },
  hook(k, s, h, q, r) { k.l('M0 26V-46C0 -60 20 -62 21 -50', h[0], 5, 1); k.f('M-5 -30H5V-24H-5Z', s[1], 1.600); k.at(21, -48, -(r.world || 0), 1, () => H.lantern(k, r)); },
  needle(k, s, h, q, r) { k.l('M0 16V-46', s[0], 4.600, 1); k.f(ell(0, 18, 4.500), q, 1.800); k.at(0, -52, 0, 1.250, () => H.yarn(k, r, r.t || 0)); },
  can(k, s, h, q, r) { k.at(0, 6, 1.050, 1.050, () => H.can(k, r)); },
  bell(k, s, h, q, r) { k.light(0, -34, 30 + r.glow * 20, '#bfe6ff', .5); k.l('M0 8V-16', h[0], 5.500, 1); k.f('M0 -12C-9 -13 -9 -26 -17 -40H17C9 -26 9 -13 0 -12Z', [s[0], s[1], -40, -12]); k.f('M-20 -46H20V-39H-20Z', RARE.rare, 1.800); k.f(ell(0, -49, 5), RARE.rare, 1.800); }
};
const OFF = {
  shield(k, s, h) { H.shield(k, h === HILT.common); },
  lid(k, s, h) { k.f(ell(0, 0, 23, 23), [s[0], s[1], -23, 23]); k.l('M-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0', s[1], 2.400); k.f(ell(0, 0, 6), h[0]); k.d(ell(-9, -11, 6, 3), '#ffffff', .7); },
  kite(k, s, h, q) { k.f('M-22 -26C-10 -32 10 -32 22 -26C24 0 14 24 0 36C-14 24 -24 0 -22 -26Z', [h[0], h[1], -30, 36]); k.d('M-16 -21C-6 -25 6 -25 16 -21C17 0 10 16 0 26C-10 16 -17 0 -16 -21Z', [q, mix(q, INK, .45), -24, 26]); k.d('M0 -16L5 -5L16 -4L7 3L10 14L0 8L-10 14L-7 3L-16 -4L-5 -5Z', '#ffffff', .85); },
  book(k, s, h, q) { k.light(0, 0, 32, q, .4); k.f('M-20 -15L0 -10L20 -15V13L0 18L-20 13Z', [h[0], h[1], -15, 18]); k.d('M-16 -13L-1 -9V13L-16 9ZM16 -13L1 -9V13L16 9Z', '#fff6de'); k.l('M-13 -6L-4 -4M-13 0L-4 2M4 -4L13 -6M4 2L13 0', '#a87a5a', 1.700); },
  orb(k, s, h, q) { k.light(0, 0, 40, q, .6); k.f(ell(0, 0, 13), ['#ffffff', q, -13, 13]); k.d(ell(-4, -5, 4, 3), '#ffffff', .9); },
  lantern(k, s, h, q, r) { k.at(0, -10, 0, 1.100, () => H.lantern(k, r)); }
};
// Hats sit with their brim at 0,0 and are about 50 wide.
const HAT = {
  cap(k, s, h, q) { k.f('M-24 2C-24 -22 24 -24 26 0L38 4L26 7C10 2 -10 2 -24 6Z', [h[0], h[1], -22, 6]); k.d('M-22 -3C-8 -8 12 -8 25 -3V2C10 -3 -8 -3 -23 2Z', q, .9); },
  hood(k, s, h, q) { k.f('M-36 24C-42 -8 -22 -28 2 -28C26 -28 42 -8 38 24L28 20C32 2 22 -10 3 -10C-16 -10 -26 2 -25 20Z', [mix(h[0], q, .3), h[1], -28, 24]); k.f('M-6 -26C-16 -34 -24 -30 -30 -24C-24 -22 -16 -20 -10 -18Z', [h[0], h[1], -34, -18], 1.800); },
  helm(k, s, h, q) { k.f('M-28 6C-30 -26 34 -28 33 6L24 4C22 -4 -14 -4 -19 4Z', [s[0], s[1], -24, 6]); k.f('M-3 -22H9V6L3 12L-3 6Z', [s[0], s[1], -22, 12], 1.800); k.d('M-22 -4C-20 -14 -12 -18 -8 -18C-14 -12 -16 -6 -17 0Z', '#ffffff', .75); k.f('M0 -20C-10 -34 -28 -34 -34 -22C-26 -26 -14 -22 -6 -16Z', [q, mix(q, INK, .4), -34, -16], 2); },
  crown(k, s, h, q) { k.light(3, -10, 34, '#ffe08a', .4); k.f('M-23 6L-27 -18L-13 -7L3 -26L19 -7L32 -18L28 6C12 1 -8 1 -23 6Z', ['#fff3a0', '#e08a1f', -26, 6]); for (const [x, y] of [[-12, 0], [3, -3], [18, 0]]) k.d(ell(x, y, 3.200), q); },
  witch(k, s, h, q) { k.f('M-20 0C-14 -26 -4 -46 -22 -58C2 -58 22 -34 27 0Z', [mix(h[0], q, .2), h[1], -58, 0]); k.d('M-18 -8C-4 -13 12 -13 25 -8L27 0H-20Z', q); k.f('M-44 6C-24 -8 30 -8 50 6C28 12 -22 12 -44 6Z', [h[0], h[1], -6, 10]); },
  leaf(k, s, h, q) { for (const [x, a, l] of [[-18, -.7, 1], [-6, -.25, 1.200], [10, .2, 1.200], [22, .65, 1]]) k.at(x, 2, a, l, () => { k.f('M0 4C-12 -6 -9 -24 0 -32C9 -24 12 -6 0 4Z', ['#c8f58a', '#3f9e4a', -32, 4], 2); k.l('M0 0V-24', '#2f7a3a', 1.500); }); k.f('M-24 3C-8 -4 12 -4 28 3L26 9C10 3 -8 3 -22 9Z', ['#b98a62', '#6a4434', -3, 9]); k.d(ell(3, 1, 4), q); }
};
// Armour: colours for the torso, plus what sits on top of it.
const BODY = {
  cloth: { c: h => [h[0], h[1]] }, leather: { c: () => ['#c98a4b', '#6f3d22'], pads: 1, straps: 1 }, mail: { c: s => ['#c4d4dc', '#566c7c'], rings: 1, pads: 1 }, plate: { plate: 1, pads: 2, cape: 1 },
  robe: { c: (h, q) => [mix(q, h[0], .4), h[1]], long: 1, cape: 0 }, bark: { c: () => ['#a8784a', '#54352a'], pads: 2, bark: 1 }, cape: { c: h => [h[0], h[1]], cape: 1 }
};
const TORSO = 'M-18 -44C-23 -28 -24 -14 -20 -8C-8 -4 10 -4 20 -8C23 -18 21 -32 17 -44Z';

// ---- the six, for real time. skin: arms. own: what they carry with nothing equipped.
const WHO = {
  sorrel: { z: 1, hy: -70, hat: [2, -24, 1.020], skin: '#f07a2c', paw: '#5a2a1c', boot: ['#7a4526', '#e9b26a'], coat: ['#2d8f8a', '#175a5e'], own: 'sword', off: 'shield', scarf: ['#ffcf5e', '#f08a2e'], back: ['#ffab52', '#e4551f'],
    tail(k, r) { k.at(-14, -20, -.15 + r.tail, 1, () => { k.f('M4 6C-14 14 -36 6 -43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-6 -20 -2 -10 6 -6Z', ['#ff9a3d', '#d94c1d', -45, 10]); k.d('M-43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-20 -31 -22 -24 -27 -26C-30 -20 -36 -24 -43 -16Z', ['#fffaf0', '#ffdcae', -50, -18]); }); } },
  kit: { z: 1, hy: -69, hat: [2, -21, 1.020], skin: '#7a90ac', paw: '#22304a', boot: ['#33425e', '#9fb2c6'], coat: ['#e8414f', '#8c1f45'], own: 'hook', off: null, scarf: ['#ff5b5e', '#a82550'], back: ['#a9bdd0', '#5c7391'],
    tail(k, r) { k.at(-13, -18, r.tail, 1, () => { k.f('M5 7C-12 14 -34 8 -40 -10C-45 -26 -37 -41 -28 -44C-19 -46 -13 -37 -17 -30C-22 -22 -16 -8 5 -7Z', ['#a9bdd0', '#5c7391', -44, 9]); for (const d of ['M-28 -44C-19 -46 -13 -37 -17 -30C-24 -28 -32 -31 -37 -36C-35 -41 -31 -43 -28 -44Z', 'M-41 -24C-35 -18 -27 -16 -20 -17C-19 -14 -17 -11 -15 -9C-24 -5 -34 -7 -40 -11C-42 -16 -42 -20 -41 -24Z', 'M-31 3C-27 -2 -20 -5 -10 -6L-2 -6L-1 8C-12 11 -23 10 -31 3Z']) k.d(d, '#22304a'); }); } },
  moss: { z: 1, hy: -65, hat: [2, -28, 1.150], skin: '#74c04a', paw: '#a9e060', boot: ['#3f9e45', '#2a7a3c'], coat: ['#8a5fc7', '#533393'], own: 'can', off: null, scarf: ['#eefbb8', '#a9d860'], back: ['#b4ec62', '#3f9e45'], tail() { } },
  purl: { z: .95, hy: -67, hat: [2, -20, .9], skin: '#8a50d8', paw: '#fff3e2', boot: ['#f6dcbc', '#c99a6e'], coat: ['#a45cf0', '#4f249c'], own: 'needle', off: null, scarf: ['#ff86b8', '#c9327f'], back: ['#fffaf0', '#f0cfae'], tail(k) { k.f(ell(-20, -16, 8.500), ['#ffffff', '#f0cfae', -24, -8]); } },
  brass: { z: 1.180, hy: -73, hat: [3, -25, 1.150], skin: '#d08a4e', paw: '#6a3720', boot: ['#6a3720', '#3d2016'], coat: ['#8a4f86', '#4b2558'], own: 'hammer', off: null, scarf: ['#ffcf5e', '#c97a22'], back: ['#d08a4e', '#7e4024'], wide: 1.250, tail() { } },
  nim: { z: 1, hy: -69, hat: [3, -26, 1], skin: '#b26fd0', paw: '#5a2f8e', boot: ['#ffd84f', '#e07a1f'], coat: ['#d79be8', '#6f3f9e'], own: 'bell', off: 'book', scarf: ['#2f9fb0', '#1a5f78'], back: ['#d79be8', '#6f3f9e'], tail(k, r) { k.at(-18, -14, .3 + r.tail, 1, () => k.f('M6 -8L-16 -2L-14 4L-18 8L-10 12L8 6Z', ['#6f3f9e', '#3f2370', -8, 12])); } }
};
const HAIR = { sorrel: 'M-8 -10Q3 0 14 -10M-3 2Q3 7 9 2', kit: 'M-9 -12Q2 -4 12 -12M-6 0Q2 6 9 0', moss: '', purl: 'M-6 -8Q2 -2 9 -8', brass: 'M-10 -4Q3 4 16 -4M-5 8Q3 13 11 8', nim: 'M-12 -10l4 5l4 -5M0 -10l4 5l4 -5M-6 2l4 5l4 -5M6 2l4 5l4 -5' };
function headBack(k, id, r) { // The same head, seen from behind: solid shapes only.
  if (id === 'nim') { k.f('M-31 6C-34 -6 -32 -22 -36 -36C-24 -34 -15 -29 -8 -27C-2 -28 6 -28 12 -27C19 -29 28 -34 40 -36C36 -22 38 -6 35 6C32 21 18 27 2 27C-14 27 -28 21 -31 6Z', ['#d79be8', '#6f3f9e', -36, 26]); }
  else if (id === 'brass') { for (const s of [-1, 1]) k.f(ell(s * 25, -20, 11.500), ['#d08a4e', '#7e4024', -31, -9]); k.f('M-35 2C-37 -18 -20 -28 2 -28C24 -28 40 -18 38 2C37 20 20 28 2 28C-17 28 -34 20 -35 2Z', ['#d08a4e', '#7e4024', -28, 28]); k.d('M-34 -9C-14 -15 18 -15 36 -9L35 -16C18 -23 -14 -23 -32 -16Z', '#4a2a1e'); }
  else { const d = k.d, l = k.l; k.d = k.l = () => { }; try { (id === 'moss' ? H.frogHead : HEADS[id])(k, r); } finally { delete k.d; delete k.l; } }
  if (HAIR[id]) k.l(HAIR[id], mix(WHO[id].back[1], INK, .15), 2.600);
}
// ---- scarves for looks. Each sits under that hero's own chin: x, y, width, thickness, and where the ends hang.
const SCARF = { moss: ['#b7e08a', '#4f8f4a', '#f2ffd8'], ember: ['#ffb057', '#d9502a', '#ffe9a8'], sky: ['#9be4ff', '#3a83cf', '#ffffff'], plum: ['#c78cf0', '#6a35a5', '#ffd6f4'], gold: ['#ffe58a', '#d9952a', '#fffbe6'], stripe: ['#fff6e2', '#e0c9a2', '#e2485a'] };
const NECK = { sorrel: [2, 0, 1, -1], kit: [2, 0, 1.12, -1], moss: [1, 2, 1.06, 1], purl: [2, 1, .98, -1], brass: [3, -4, 1.3, 1], nim: [2, 0, 1, 1] };
function neck(k, name, id, r, back) {
  const [a, b, c] = SCARF[name], [x, y, w, side] = NECK[id], fill = [a, b, -52, -32], stripes = name === 'stripe';
  const tail = (rot, l) => k.at(0, 0, rot, 1, () => { k.f(`M-5 -3C-7 8 -8 ${l - 8} -9 ${l}L8 ${l - 2}C7 ${l - 10} 6 8 5 -3Z`, [a, b, 0, l]); if (stripes) k.l(`M-6 ${l * .38}L6 ${l * .34}M-7 ${l * .72}L7 ${l * .67}`, c, 4.500); else { k.l(`M-7.500 ${l - 6}L6.500 ${l - 8}`, c, 2.600); if (name === 'ember') k.d(`M0 ${l - 24}C5 ${l - 18} 4 ${l - 11} 0 ${l - 10}C-4 ${l - 11} -5 ${l - 18} 0 ${l - 24}Z`, c); if (name === 'moss') k.d(`M0 ${l - 24}C7 ${l - 18} 5 ${l - 11} 0 ${l - 9}C-5 ${l - 11} -7 ${l - 18} 0 ${l - 24}Z`, c); if (name === 'sky') k.d(ell(0, l - 16, 4.500, 3), c); if (name === 'plum') { k.d(ell(-2, l - 19, 2.200), c); k.d(ell(2, l - 13, 2.200), c); } if (name === 'gold') k.d(`M0 ${l - 23}l2 5l5 1l-4 3l1 5l-4 -3l-4 3l1 -5l-4 -3l5 -1Z`, c); } });
  k.at(x, y, 0, w, () => { const ends = () => id === 'sorrel' && !back ? k.at(-17, -43, 0, 1, () => { tail(1.12 + r.cape * .5, 40); tail(1.5 + r.cape * .6, 44); }) : k.at(back ? 0 : side * 15, -41, 0, 1, () => { tail(side * -.12 + r.cape * .75 + .28, 27); tail(side * .1 + r.cape * .55 - .12, 23); });
    if (side < 0 && !back) ends();
    k.f('M-22 -51C-11 -43 12 -43 22 -51C27 -46 26 -38 21 -35C9 -29 -10 -29 -20 -35C-26 -39 -26 -47 -22 -51Z', fill); if (stripes) k.l('M-17 -46L-14 -34M-7 -43L-6 -31.500M4 -43L4 -31.500M14 -45L12 -33.500', c, 4.500); else k.l('M-18 -38C-8 -32.500 8 -32.500 18 -38', c, 2.400);
    if (side > 0 || back) ends(); k.f(ell(back ? 0 : side * 15, -41, 7, 6.500), [a, b, -48, -34], 2.200); }, 1);
}
function hero(k, r, id, o) {
  const w = WHO[id], G = o.gear || {}, W = norm(G.weapon), S = G.off === null ? null : norm(G.off), Hd = norm(G.head), B = norm(G.body), back = o.back, bd = B && (BODY[B.look] || BODY.cloth), br = B ? B.rarity : 'common', bq = B && B.tint || RARE[br], bh = B ? HILT[br] : w.coat;
  if (r.stow && !r.reading) r.noOff = 1; const wr = W ? W.rarity : 'common', wq = W && W.tint || (W ? RARE[wr] : id === 'purl' ? '#c77bff' : RARE.fine), wl = W && WEAPON[W.look] ? W.look : w.own, coat = !B ? w.coat : bd.plate ? STEEL[br] : bd.c(bh, bq), sleeve = !B ? w.skin : bd.plate ? STEEL[br][1] : coat[0];
  r.t = o.t; r.cast = r.cast || 0; const wide = w.wide || 1;
  const cape = () => { if (!B || !bd.cape) return; k.at(-6, -46, r.cape * .75 + .1, 1, () => k.f('M-13 -2C-22 14 -26 34 -28 46C-16 42 -8 48 0 44C6 42 12 44 17 40C16 22 14 8 12 -2Z', [bq, mix(bq, INK, .55), -2, 46])); };
  const weapon = () => k.at(17 * wide, -39, r.arm, 1, () => { const hx = 0, hy = 17; k.at(hx, hy + 2, r.wep - r.arm, W ? 1 : 1, () => { r.world = r.wep + r.lean + r.rot; const s = STEEL[wr], h = HILT[wr]; if (wr === 'legend' || wr === 'rare') k.light(0, -40, wr === 'legend' ? 62 : 44, wq, .38 + wave(o.t * 5) * .08); WEAPON[wl](k, s, h, wq, r); }); arm(k, 0, 0, 0, sleeve, w.paw, 15, 11); });
  const off = (up) => { if (r.noOff || !!r.guard !== !!up) return; const l = S ? S.look : w.off; if (!l || !OFF[l]) return; const q = S ? S.rarity : 'common'; k.at(up ? mixr(-13, back ? -20 : 25, r.guard) * wide : (back ? 14 : -13) * wide + (r.swing || 0) * -5, up ? -27 - 9 * r.guard : -27 + r.bob * .5 + (G.scarf && id === 'sorrel' ? 7 : 0), up ? .06 : r.la * .22, up ? .9 + .24 * r.guard : l === 'shield' ? .88 : .95, () => OFF[l](k, STEEL[q], HILT[q], S && S.tint || RARE[q], r)); };
  const torso = () => { k.at(0, 0, 0, wide, () => { k.f(bd && bd.long || id === 'purl' && !B ? 'M-16 -44C-22 -28 -27 -16 -26 -5C-14 0 14 0 27 -5C27 -18 20 -32 16 -44Z' : TORSO, [coat[0], coat[1], -44, -5]);
    if (!B) { if (!back) { if (id === 'nim') { k.d('M-12 -44C-18 -32 -16 -14 -8 -8L12 -8C20 -14 22 -32 16 -44Z', '#ffeede'); k.l('M-8 -34q4 5 7 0M2 -34q4 5 7 0M-6 -24q4 5 7 0M4 -24q4 5 7 0', '#c98ad0', 2); } else if (id === 'moss') { k.d('M-10 -42C-15 -34 -13 -28 -10 -26H15C18 -30 20 -36 16 -42Z', '#eefbb8'); k.f('M2 -20H16V-10H3Z', '#a984e0', 1.500); } else if (id === 'brass') { k.f('M-8 -30L12 -30L11 -13L-7 -13Z', '#a868a2', 1.600); stitch(k, 'M-6 -16L10 -16'); } else k.d('M-5 -44C-2 -34 8 -34 13 -44Z', '#fff3d7'); } if (id === 'purl') k.d('M-26 -10C-14 -5 14 -5 27 -10L27 -5C14 0 -14 0 -26 -5Z', '#ffd45e'); else if (id !== 'nim') k.d('M-21 -20H21V-14.500H-21Z', id === 'kit' ? '#4a2340' : '#5a2f1c'); if (id === 'sorrel' && !back) k.f('M0 -21.500H9V-12.500H0Z', EMBER, 1.500); }
    else { if (bd.rings) for (let y = -36; y < -20; y += 6) k.l(`M-17 ${y}q4 4 8 0t8 0t8 0t8 0`, '#f0f8fa', 1.500); if (bd.plate) { if (!back) { k.d('M-16 -42C-12 -28 -4 -24 1 -23V-43ZM16 -42C14 -28 8 -24 3 -23V-43Z', '#ffffff', .35); k.l('M1 -42V-22', STEEL[br][1], 2); k.d(ell(1, -33, 4.500), bq); } } if (bd.bark) k.l('M-14 -40C-10 -30 -16 -22 -12 -12M0 -42C4 -32 -3 -22 2 -10M12 -40C15 -30 9 -22 13 -12', '#d9a870', 2); if (bd.straps) k.l('M-14 -43L15 -20', '#4a2818', 4.500); if (bd.long) k.d('M-25 -9C-14 -4 14 -4 26 -9L27 -5C14 0 -14 0 -26 -5Z', bq); k.d('M-21 -21H21V-15H-21Z', mix(coat[1], INK, .35)); k.f('M-4 -22.500H7V-13.500H-4Z', br === 'common' ? '#d9c08a' : bq, 1.500); }
  }); };
  const pads = () => { if (!B || !bd.pads) return; const c = bd.plate ? STEEL[br] : bd.bark ? ['#b9e07a', '#4f8a3f'] : [mix(coat[0], '#ffffff', .15), coat[1]], q = bd.pads === 2 ? 1.200 : .95; for (const s of [-1, 1]) k.at(s * 18 * wide, -43, s * .25, q, () => { k.f('M-10 6C-13 -6 -5 -11 1 -11C8 -11 13 -5 11 6C4 9 -4 9 -10 6Z', [c[0], c[1], -11, 8]); if (br !== 'common') k.d(ell(0, -2, 3), bq); }); };
  const head = () => k.at(2, w.hy + r.hy + r.bob, r.head, 1, () => { if (back) headBack(k, id, r); else if (id === 'moss') H.frogHead(k, r); else HEADS[id](k, r); if (Hd && HAT[Hd.look]) k.at(w.hat[0], w.hat[1], -.03, w.hat[2], () => HAT[Hd.look](k, STEEL[Hd.rarity], HILT[Hd.rarity], Hd.tint || RARE[Hd.rarity], r)); else if (id === 'moss') H.lilyHat(k, r); });
  const scarf = () => { if (G.scarf && root.ArtGear.SCARF[G.scarf]) return neck(k, G.scarf, id, r, back); if (id === 'nim' && B && B.look !== 'scarf') return; if (B && B.look === 'scarf') { const q = [mix(bq, '#ffffff', .15), mix(bq, INK, .35)]; k.at(-18, -44, .35 + r.cape * .7, 1, () => { k.f('M4 -5C-12 -8 -26 2 -40 0C-54 -2 -62 6 -72 4L-68 18C-58 20 -50 12 -38 14C-24 16 -10 6 6 7Z', [...q, -8, 18]); k.l('M-60 5L-57 17M-48 2L-45 14M-34 2L-32 14', '#fff6e0', 3); }); k.f('M-24 -54C-10 -42 14 -42 28 -54C33 -46 31 -36 24 -34C10 -28 -10 -28 -22 -34C-29 -40 -28 -48 -24 -54Z', [...q, -54, -30]); return; } k.f('M-20 -50C-10 -42 14 -42 24 -50C27 -46 26 -40 22 -38C10 -33 -10 -33 -20 -39C-24 -43 -23 -47 -20 -50Z', [w.scarf[0], w.scarf[1], -50, -34]); if (id === 'sorrel' || id === 'kit') k.at(-18, -42, .3 + r.cape * .6, 1, () => k.f('M2 -4C-8 -2 -20 0 -29 7L-20 13C-12 9 -2 6 5 6Z', [w.scarf[0], w.scarf[1], -4, 13])); };
  const slung = () => { if (r.stow) k.at(back ? 10 : -6, -28, back ? .7 : -.7, .92, () => { r.world = (back ? .7 : -.7) + r.lean; WEAPON[wl](k, STEEL[wr], HILT[wr], wq, r); }); };
  // Sitting: both legs straight out in front, soles showing.
  const lap = () => { if (!(r.sitting > .5)) return; for (const [x, y, a] of [[4, -15, r.ll], [2, -9, r.rl]]) k.at(x * wide, y, a * .5 + (id === 'kit' && y < -10 ? -.3 : 0), wide > 1 ? 1.15 : 1, () => { k.l('M0 0L22 1', w.boot[0], 11, 1); k.f('M20 7V-9C20 -15 29 -15 30 -9L31 5C31 9 20 10 20 7Z', [...w.boot, -14, 9], 2.200); k.d('M27 -12C30 -11 31 5 30 7L27 8Z', w.boot[1]); }); };
  const shoes = () => { if (!(r.sitting > .5)) feet(k, r, ...w.boot, wide, 11 * wide); };
  const reach = () => arm(k, 17 * wide, -39, r.arm, sleeve, w.paw, 15, 11);
  const ball = r.roll;
  k.at(r.x, r.y, r.rot, w.z, () => k.at(0, ball ? 34 : 0, r.lean, 1, () => {
    if (back) { off(true); r.stow ? reach() : weapon(); off(); lap(); shoes(); torso(); pads(); scarf(); head(); cape(); w.tail(k, r); arm(k, -16 * wide, -39, .3 + r.la, sleeve, w.paw, 14, 10); slung(); }
    else { slung(); cape(); w.tail(k, r); shoes(); arm(k, -16 * wide, -39, .3 + r.la, sleeve, w.paw, 14, 10); torso(); lap(); head(); scarf(); pads(); off(); r.stow ? reach() : weapon(); off(true); }
  }, r.sq));
}
root.ArtGear = { RANK, SWING, RARE, STEEL, HILT, WEAPON, OFF, HAT, BODY, WHO, norm, rigNow, hero, SCARF, FEEL };
})(typeof window === 'undefined' ? globalThis : window);
