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
// ---- how the six strike. One is a quick cut downward, two rises from a crouch, three leaps and lands with everything.
// go: how far they step in. hop: how high. sq: how much they squash. lean: how far they tip. two: both hands on it.
const MOVE = {
  sorrel: { go: 1, hop: 1, sq: 1, lean: 1 }, kit: { go: 1.15, hop: .55, sq: 1.1, lean: 1.25, two: 1 }, moss: { go: .9, hop: 1.35, sq: 1.6, lean: .75 },
  purl: { go: .8, hop: 1.2, sq: .9, lean: .8 }, brass: { go: .8, hop: .4, sq: 1.25, lean: 1.2, two: 1 }, nim: { go: .7, hop: 1, sq: .8, lean: .7 }
};
const HERO_SWING = { swing1: [-2.35, -.95, -.6, 2.05], swing2: [.5, -2.3, 3.2, .1], swing3: [-3.25, -.6, -1.75, 2.25] };
// Each hero's own touches, run after the shared pose: OWN.kit = { swing1(r, p, t, n) { ... } }. Any act may have one; n is which blow of three this is. Change r only.
const OWN = { sorrel: {}, kit: {}, moss: {}, purl: {}, brass: {}, nim: {} };
const STYLED = {}; // art-styles.js: look -> { pose(act, r, p, t, weapon), shoes, far, over }. Empty for the usual weapons.
const STRIKE = {
  swing1(r, p, M, S) {
    const w = ease(span(p, 0, .22)), h = 1 - (1 - span(p, .23, .43)) ** 2, b = inout(span(p, .62, 1)), on = h * (1 - b), wound = w * (1 - h);
    r.arm = mixr(mixr(mixr(-.35, S[0], w), S[1], h), -.35, b); r.wep = mixr(mixr(mixr(.42, S[2], w), S[3], h), .42, b);
    r.x = (-5 * wound + 17 * on) * M.go; r.lean = (-.1 * wound + .17 * on) * M.lean; r.sq = 1 + (.04 * wound - .05 * bump(h)) * M.sq; r.head = .05 * wound - .08 * on; r.la = -.4 * wound + .75 * on; r.ll = .7 * on; r.rl = -.4 * on; r.ox = 5 * wound - 6 * on; r.tail = -.15 * wound + .3 * on; r.ear = -.18 * on; r.cape = .55 * on; return [on, h, .62];
  },
  swing2(r, p, M, S) {
    const w = ease(span(p, 0, .22)), h = 1 - (1 - span(p, .23, .43)) ** 2, b = inout(span(p, .66, 1)), on = h * (1 - b), wound = w * (1 - h);
    r.arm = mixr(mixr(mixr(-.35, S[0], w), S[1], h), -.35, b); r.wep = mixr(mixr(mixr(.42, S[2], w), S[3], h), .42, b);
    r.x = (5 * wound + 13 * on) * M.go; r.y = -13 * M.hop * bump(span(p, .26, .74)); r.lean = (.24 * wound - .17 * on) * M.lean; r.sq = 1 + (-.15 * wound + .08 * on) * M.sq; r.head = .14 * wound - .17 * on; r.la = -.7 * wound + 1.25 * on; r.ll = -.25 * wound - .45 * on; r.rl = .3 * wound + .65 * on; r.ox = 8 * wound - 13 * on; r.oy = -7 * on; r.or = .3 * wound - .5 * on; r.tail = .4 * wound - .45 * on; r.ear = .15 * wound - .2 * on; r.cape = -.2 * wound + .5 * on; return [on, h, .66];
  },
  swing3(r, p, M, S) {
    const w = ease(span(p, 0, .2)), h = span(p, .23, .41) ** 1.6, b = inout(span(p, .76, 1)), on = h * (1 - b), wound = w * (1 - h), land = p < .4 ? 0 : (1 - span(p, .4, .74)) ** 2, air = bump(span(p, .1, .41));
    r.arm = mixr(mixr(mixr(-.35, S[0], w), S[1], h), -.35, b); r.wep = mixr(mixr(mixr(.42, S[2], w), S[3], h), .42, b) + wave(p * 95) * .07 * land;
    r.x = (-13 * wound + 34 * on) * M.go; r.y = -40 * M.hop * air; r.lean = (-.36 * wound + .4 * on) * M.lean; r.sq = 1 + (-.17 * bump(span(p, 0, .16)) + .1 * air - .24 * land) * M.sq; r.head = -.2 * wound + .16 * on; r.hy = 5 * land; r.la = M.two ? -1.15 * Math.max(wound, on) : -.9 * wound + 1.3 * on; r.ll = .5 * wound + .95 * on; r.rl = .7 * wound - .85 * on; r.ox = 6 * wound - 9 * on; r.oy = -6 * wound; r.or = -.35 * on; r.tail = -.5 * wound + .75 * on; r.ear = .25 * wound - .42 * on; r.cape = -.15 * wound + 1.05 * on; r.slam = land; return [on, h, .5];
  }
};
function rigNow(act, p, t, o = {}) {
  const w = wave(t * 2.4), r = { bob: w * 1.2, sq: 1 + w * .015, lean: 0, x: 0, y: 0, la: .1, ra: 0, ll: 0, rl: 0, head: w * .02, hy: 0, tail: w * .12, ear: w * .03, rot: 0, mood: o.mood || 'calm', blink: (t * .37 + (o.off || 0)) % 1 < .035, glow: .5, arm: -.35 + w * .04, wep: .42 + w * .04, cape: w * .06, swing: 0, trail: 0 };
  switch (act) {
    case 'run': { const s = t * 12, c = wave(s); r.y = -Math.abs(wave(s + .5)) * 9; r.ll = c * 1.05; r.rl = -c * 1.05; r.la = -c * .9; r.arm = -.2 + c * .5; r.wep = .75 + c * .22; r.ra = c * .4; r.lean = .17; r.sq = 1 + Math.abs(c) * .05; r.tail = .35 + wave(s * 2) * .16; r.ear = -.22 + wave(s * 2) * .08; r.cape = .75 + wave(s * 2) * .16; r.head = -.05 + c * .03; break; }
    case 'windup': { const u = ease(p); r.lean = -.24 * u; r.x = -10 * u; r.sq = 1 - .13 * u + wave(t * 40) * .012 * u; r.ra = .9 * u; r.la = .5 * u; r.arm = mixr(-.35, -2.75, u); r.wep = mixr(.42, -.75, u); r.mood = 'cross'; r.tail = -.2 * u; r.ear = .15 * u; r.glow = .5 + u; break; }
    case 'swing1': case 'swing2': case 'swing3': { if (MOVE[o.who]) { const S = HERO_SWING[act], [on, h, gone] = STRIKE[act](r, p, MOVE[o.who], S); r.swing = on; r.mood = 'cross'; r.trail = p > .25 && p < gone + .1 ? [act, h, 1 - span(p, .42, gone + .1), S[2], S[3], 1] : 0; break; } const S = SWING[act], big = act === 'swing3' ? 1 : 0, wind = span(p, 0, .24), hit = inout(span(p, .24, .46)), back = inout(span(p, .68, 1)), live = hit * (1 - back);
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
  const own = OWN[o.who], way = act !== 'dodge' || !own ? act : root.ArtGear.newDodges && own.newDodge ? 'newDodge' : own.tryDodge && root.ArtGear.tryDodges[o.who] ? 'tryDodge' : act; if (own && own[way]) own[way](r, p, t, o.n || 1);
  const X = way !== 'newDodge' && o.weapon && STYLED[o.weapon.look]; if (X) X.pose(act, r, p, t, o.weapon); // a second way to fight: art-styles.js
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
  can(k, s, h, q, r) { k.at(0, 6, 0, 1.050, () => H.can(k, r)); },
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
    tail(k, r) { k.at(-14, -20, -.15 + r.tail, 1, () => { k.f(curl('M4 6C-14 14 -36 6 -43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-6 -20 -2 -10 6 -6Z', 48, r.tailTip), ['#ff9a3d', '#d94c1d', -45, 10]); k.d(curl('M-43 -16C-47 -31 -40 -43 -32 -50C-29 -40 -21 -38 -14 -30C-20 -31 -22 -24 -27 -26C-30 -20 -36 -24 -43 -16Z', 48, r.tailTip), ['#fffaf0', '#ffdcae', -50, -18]); }); } },
  kit: { z: 1, hy: -69, hat: [2, -21, 1.020], skin: '#7a90ac', paw: '#22304a', boot: ['#33425e', '#9fb2c6'], coat: ['#e8414f', '#8c1f45'], own: 'hook', off: null, scarf: ['#ff5b5e', '#a82550'], back: ['#a9bdd0', '#5c7391'],
    tail(k, r) { k.at(-13, -18, r.tail, 1, () => { k.f(curl('M5 7C-12 14 -34 8 -40 -10C-45 -26 -37 -41 -28 -44C-19 -46 -13 -37 -17 -30C-22 -22 -16 -8 5 -7Z', 46, r.tailTip), ['#a9bdd0', '#5c7391', -44, 9]); for (const d of ['M-28 -44C-19 -46 -13 -37 -17 -30C-24 -28 -32 -31 -37 -36C-35 -41 -31 -43 -28 -44Z', 'M-41 -24C-35 -18 -27 -16 -20 -17C-19 -14 -17 -11 -15 -9C-24 -5 -34 -7 -40 -11C-42 -16 -42 -20 -41 -24Z', 'M-31 3C-27 -2 -20 -5 -10 -6L-2 -6L-1 8C-12 11 -23 10 -31 3Z']) k.d(curl(d, 46, r.tailTip), '#22304a'); }); } },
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
// Bend a shape along its length: the root stays put and the tip turns by a.
const nums = new Map(), curled = new Map();
function bent(d, x, y, len, a) {
  let q = nums.get(d); if (!q) nums.set(d, q = d.match(/[MCL][^MCLZ]*/g).map(s => [s[0], s.slice(1).match(/-?[\d.]+/g).map(Number)]));
  const out = new Path2D(), at = (u, v) => { const X = u - x, Y = v - y, m = Math.min(1.2, Math.hypot(X, Y) / len), z = a * m * m, c = Math.cos(z), s = Math.sin(z); return [x + X * c - Y * s, y + X * s + Y * c]; };
  for (const [c, v] of q) { if (c === 'M') out.moveTo(...at(v[0], v[1])); else for (let i = 0; i < v.length; i += c === 'C' ? 6 : 2) c === 'C' ? out.bezierCurveTo(...at(v[i], v[i + 1]), ...at(v[i + 2], v[i + 3]), ...at(v[i + 4], v[i + 5])) : out.lineTo(...at(v[i], v[i + 1])); } out.closePath(); return out;
}
function curl(d, len, a) { const n = Math.round((a || 0) * 32); if (!n) return d; let m = curled.get(d); if (!m) curled.set(d, m = {}); return m[n] || (m[n] = bent(d, 0, 0, len, n / 32)); } // a few dozen steps, each worked out once
function hero(k, r, id, o) {
  const round = r.turn === undefined ? 1 : Math.abs(r.turn) < .14 ? r.turn < 0 ? -.14 : .14 : r.turn; // a turn on the spot: 1 is facing us, -1 has their back to us
  const w = WHO[id], G = o.gear || {}, W = norm(G.weapon), S = G.off === null ? null : norm(G.off), Hd = norm(G.head), B = norm(G.body), back = (r.spun === undefined ? !!o.back : r.spun) !== round < 0, bd = B && (BODY[B.look] || BODY.cloth), br = B ? B.rarity : 'common', bq = B && B.tint || RARE[br], bh = B ? HILT[br] : w.coat, X = W && STYLED[W.look] || {};
  if (r.stow && !r.reading) r.noOff = 1; const wr = W ? W.rarity : 'common', wq = W && W.tint || (W ? RARE[wr] : id === 'purl' ? '#c77bff' : RARE.fine), wl = W && WEAPON[W.look] ? W.look : w.own, coat = !B ? w.coat : bd.plate ? STEEL[br] : bd.c(bh, bq), sleeve = !B ? w.skin : bd.plate ? STEEL[br][1] : coat[0];
  r.t = o.t; r.cast = r.cast || 0; const wide = w.wide || 1;
  const cape = () => { if (!B || !bd.cape) return; k.at(-6, -46, r.cape * .75 + .1, 1, () => k.f(curl('M-13 -2C-22 14 -26 34 -28 46C-16 42 -8 48 0 44C6 42 12 44 17 40C16 22 14 8 12 -2Z', 46, r.capeTip), [bq, mix(bq, INK, .55), -2, 46])); };
  const weapon = () => k.at(17 * wide, -39, r.arm, 1, () => { const hx = 0, hy = 17; k.at(hx, hy + 2, r.wep - r.arm, W ? 1 : 1, () => { r.world = r.wep + r.lean + r.rot; const s = STEEL[wr], h = HILT[wr]; if (wr === 'legend' || wr === 'rare') k.light(0, -40, wr === 'legend' ? 62 : 44, wq, .38 + wave(o.t * 5) * .08); WEAPON[wl](k, s, h, wq, r); }); arm(k, 0, 0, 0, sleeve, w.paw, 15, 11); });
  const off = (up) => { if (r.noOff || !!r.guard !== !!up) return; const l = S ? S.look : w.off; if (!l || !OFF[l]) return; const q = S ? S.rarity : 'common'; k.at(up ? mixr(-13, back ? -20 : 25, r.guard) * wide : (back ? 14 : -13) * wide + (r.ox === undefined ? (r.swing || 0) * -5 : r.ox), up ? -27 - 9 * r.guard : -27 + r.bob * .5 + (G.scarf && id === 'sorrel' ? 7 : 0) + (r.oy || 0), up ? .06 : r.la * .22 + (r.or || 0), up ? .9 + .24 * r.guard : l === 'shield' ? .88 : .95, () => OFF[l](k, STEEL[q], HILT[q], S && S.tint || RARE[q], r)); };
  const torso = () => { k.at(0, 0, 0, wide, () => { k.f(bd && bd.long || id === 'purl' && !B ? 'M-16 -44C-22 -28 -27 -16 -26 -5C-14 0 14 0 27 -5C27 -18 20 -32 16 -44Z' : TORSO, [coat[0], coat[1], -44, -5]);
    if (!B) { if (!back) { if (id === 'nim') { k.d('M-12 -44C-18 -32 -16 -14 -8 -8L12 -8C20 -14 22 -32 16 -44Z', '#ffeede'); k.l('M-8 -34q4 5 7 0M2 -34q4 5 7 0M-6 -24q4 5 7 0M4 -24q4 5 7 0', '#c98ad0', 2); } else if (id === 'moss') { k.d('M-10 -42C-15 -34 -13 -28 -10 -26H15C18 -30 20 -36 16 -42Z', '#eefbb8'); if (k.pass) k.f('M2 -20H16V-10H3Z', '#a984e0', 1.500); } else if (id === 'brass') { if (k.pass) k.f('M-8 -30L12 -30L11 -13L-7 -13Z', '#a868a2', 1.600); stitch(k, 'M-6 -16L10 -16'); } else k.d('M-5 -44C-2 -34 8 -34 13 -44Z', '#fff3d7'); } if (id === 'purl') k.d('M-26 -10C-14 -5 14 -5 27 -10L27 -5C14 0 -14 0 -26 -5Z', '#ffd45e'); else if (id !== 'nim') k.d('M-21 -20H21V-14.500H-21Z', id === 'kit' ? '#4a2340' : '#5a2f1c'); if (id === 'sorrel' && !back && k.pass) k.f('M0 -21.500H9V-12.500H0Z', EMBER, 1.500); }
    else { if (bd.rings) for (let y = -36; y < -20; y += 6) k.l(`M-17 ${y}q4 4 8 0t8 0t8 0t8 0`, '#f0f8fa', 1.500); if (bd.plate) { if (!back) { k.d('M-16 -42C-12 -28 -4 -24 1 -23V-43ZM16 -42C14 -28 8 -24 3 -23V-43Z', '#ffffff', .35); k.l('M1 -42V-22', STEEL[br][1], 2); k.d(ell(1, -33, 4.500), bq); } } if (bd.bark) k.l('M-14 -40C-10 -30 -16 -22 -12 -12M0 -42C4 -32 -3 -22 2 -10M12 -40C15 -30 9 -22 13 -12', '#d9a870', 2); if (bd.straps) k.l('M-14 -43L15 -20', '#4a2818', 4.500); if (bd.long) k.d('M-25 -9C-14 -4 14 -4 26 -9L27 -5C14 0 -14 0 -26 -5Z', bq); k.d('M-21 -21H21V-15H-21Z', mix(coat[1], INK, .35)); if (k.pass) k.f('M-4 -22.500H7V-13.500H-4Z', br === 'common' ? '#d9c08a' : bq, 1.500); }
  }); };
  const pads = () => { if (back && X.shoes) X.shoes(k, r, wide, 1); if (!B || !bd.pads) return; const c = bd.plate ? STEEL[br] : bd.bark ? ['#b9e07a', '#4f8a3f'] : [mix(coat[0], '#ffffff', .15), coat[1]], q = bd.pads === 2 ? 1.200 : .95; for (const s of [-1, 1]) k.at(s * 18 * wide, -43, s * .25, q, () => { k.f('M-10 6C-13 -6 -5 -11 1 -11C8 -11 13 -5 11 6C4 9 -4 9 -10 6Z', [c[0], c[1], -11, 8]); if (br !== 'common') k.d(ell(0, -2, 3), bq); }); };
  const head = () => k.at(2, w.hy + r.hy + r.bob, r.head, 1, () => { if (back) headBack(k, id, r); else if (id === 'moss') H.frogHead(k, r); else HEADS[id](k, r); if (Hd && HAT[Hd.look]) k.at(w.hat[0], w.hat[1], -.03, w.hat[2], () => HAT[Hd.look](k, STEEL[Hd.rarity], HILT[Hd.rarity], Hd.tint || RARE[Hd.rarity], r)); else if (id === 'moss') H.lilyHat(k, r); if (r.sweat > 0 && !back) k.at(-30, -20 + r.sweat * 22, .25, 1, () => k.f('M0 -9C6 -1 6 6 0 6C-6 6 -6 -1 0 -9Z', ['#e9fdff', '#5fc4ee', -8, 6], 2)); });
  const scarf = () => { if (G.scarf && root.ArtGear.SCARF[G.scarf]) return neck(k, G.scarf, id, r, back); if (id === 'nim' && B && B.look !== 'scarf') return; if (B && B.look === 'scarf') { const q = [mix(bq, '#ffffff', .15), mix(bq, INK, .35)]; k.at(-18, -44, .35 + r.cape * .7, 1, () => { k.f('M4 -5C-12 -8 -26 2 -40 0C-54 -2 -62 6 -72 4L-68 18C-58 20 -50 12 -38 14C-24 16 -10 6 6 7Z', [...q, -8, 18]); k.l('M-60 5L-57 17M-48 2L-45 14M-34 2L-32 14', '#fff6e0', 3); }); k.f('M-24 -54C-10 -42 14 -42 28 -54C33 -46 31 -36 24 -34C10 -28 -10 -28 -22 -34C-29 -40 -28 -48 -24 -54Z', [...q, -54, -30]); return; } k.f('M-20 -50C-10 -42 14 -42 24 -50C27 -46 26 -40 22 -38C10 -33 -10 -33 -20 -39C-24 -43 -23 -47 -20 -50Z', [w.scarf[0], w.scarf[1], -50, -34]); if (id === 'sorrel' || id === 'kit') k.at(-18, -42, .3 + r.cape * .6, 1, () => k.f('M2 -4C-8 -2 -20 0 -29 7L-20 13C-12 9 -2 6 5 6Z', [w.scarf[0], w.scarf[1], -4, 13])); };
  const slung = () => { if (r.stow) k.at(back ? 10 : -6, -28, back ? .7 : -.7, .92, () => { r.world = (back ? .7 : -.7) + r.lean; WEAPON[wl](k, STEEL[wr], HILT[wr], wq, r); }); };
  // Sitting: both legs straight out in front, soles showing.
  const lap = () => { if (X.shoes) return back || X.shoes(k, r, wide); if (!(r.sitting > .5)) return; for (const [x, y, a] of [[4, -15, r.ll], [2, -9, r.rl]]) k.at(x * wide, y, a * .5 + (id === 'kit' && y < -10 ? -.3 : 0), wide > 1 ? 1.15 : 1, () => { k.l('M0 0L22 1', w.boot[0], 11, 1); k.f('M20 7V-9C20 -15 29 -15 30 -9L31 5C31 9 20 10 20 7Z', [...w.boot, -14, 9], 2.200); k.d('M27 -12C30 -11 31 5 30 7L27 8Z', w.boot[1]); }); };
  const shoes = () => { if (!X.shoes && !(r.sitting > .5)) feet(k, r, ...w.boot, wide, 11 * wide); };
  const reach = () => arm(k, 17 * wide, -39, r.arm, sleeve, w.paw, 15, 11);
  const far = () => X.far ? X.far(k, r, w, sleeve, STEEL[wr]) : id === 'nim' ? H.wing(k, -15, .3 + r.la, .8) : arm(k, -16 * wide, -39, .3 + r.la, sleeve, w.paw, 14, 10), ball = r.roll;
  k.at(r.x, r.y, r.rot, w.z * (r.flip || 1), () => k.at(0, ball ? 34 : 0, r.lean, (r.wide || 1) * round, () => {
    if (back) { off(true); r.stow ? reach() : weapon(); off(); lap(); shoes(); torso(); pads(); scarf(); head(); cape(); w.tail(k, r); far(); slung(); }
    else { slung(); cape(); w.tail(k, r); shoes(); far(); torso(); lap(); head(); scarf(); pads(); off(); r.stow ? reach() : weapon(); off(true); if (X.over) X.over(k, r, w, sleeve, STEEL[wr]); }
  }, r.sq));
}
// newDodges: Purl, Nim and Brass dodge in their own way in place of the roll.
// tryDodges: Sorrel, Kit and Moss the same, each on a switch of its own.
root.ArtGear = { newDodges: true, tryDodges: { sorrel: true, kit: true, moss: true }, RANK, MOVE, OWN, HERO_SWING, SWING, RARE, STEEL, HILT, WEAPON, OFF, HAT, BODY, WHO, norm, rigNow, hero, SCARF, FEEL, STYLED };
})(typeof window === 'undefined' ? globalThis : window);

// ---- how each hero moves, one block each
// Kit's own way of moving: low, sidelong and quick. Loaded straight after art-gear.js. Poses only.
(function (root) {
'use strict';
const { clamp, wave, bump, inout, ease } = root.ArtKit, { OWN } = root.ArtGear;
const span = (p, a, b) => clamp((p - a) / (b - a)), mixr = (a, b, u) => a + (b - a) * u;
// Each strike is five poses: rest, wound, struck, follow, rest. The blow lands as the third arrives, just before p .4.
const IN = [u => 1 - (1 - u) ** 3, u => u ** 1.5, u => 1 - (1 - u) ** 2, inout];
function play(r, p, at, poses) { let i = 0; while (i < 3 && p > at[i + 1]) i++; const u = IN[i](span(p, at[i], at[i + 1])); for (const n in poses) { const v = poses[n]; r[n] = mixr(v[i], v[i + 1], u); } r.blink = false; }
// The sweep follows the hook's true angle, and never lies across the face.
function swept(r, p, act, from, start, end) { r.trail = p > start && p < end ? [act, 1, 1 - span(p, .42, end), from, Math.max(from + .05, r.wep + r.lean + .12), 1] : 0; }
// One: a flick from the hip, flat and straight ahead, that snaps straight back.
const T1 = [0, .19, .385, .54, 1], ONE = {
  arm: [-.35, .2, -1.7, -1.15, -.35], wep: [.42, .34, 1.2, .62, .42], x: [0, -11, 21, 15, 0], y: [0, 0, 0, 0, 0], lean: [0, -.17, .16, .08, 0], sq: [1, .84, .93, .93, 1], head: [0, .12, -.12, -.06, 0], hy: [0, 5, 2, 2, 0],
  la: [.1, -.5, 1.15, .95, .1], ll: [0, .35, 1.05, .9, 0], rl: [0, -.45, -.85, -.7, 0], tail: [0, .15, -.5, -.3, 0], ear: [0, .1, -.3, -.2, 0], cape: [0, -.1, .7, .6, 0]
};
// Two: down on the haunches, then up on tiptoe to hook something off a shelf, and a tug to bring it home.
const T2 = [0, .2, .385, .6, 1], TWO = {
  arm: [-.35, -1.05, -2.05, -1.5, -.35], wep: [.42, 1.6, .42, .5, .42], x: [0, 7, 14, -3, 0], y: [0, 0, -11, -3, 0], lean: [0, .24, -.1, -.24, 0], sq: [1, .74, 1.14, 1.05, 1], head: [0, -.12, -.16, -.08, 0], hy: [0, 6, -3, 0, 0],
  la: [.1, .8, 1.3, 1.6, .1], ll: [0, .5, -.15, .4, 0], rl: [0, -.5, .55, .1, 0], tail: [0, .35, -.75, -.5, 0], ear: [0, .2, -.2, -.05, 0], cape: [0, -.2, .5, .3, 0]
};
// Three: coiled right round behind the hip, then a wide reaping swing drawn home along the ground.
const T3 = [0, .21, .39, .66, 1], THREE = {
  arm: [-.35, 1.0, -1.5, -.95, -.35], wep: [.42, -1.75, 1.46, 1.66, .42], x: [0, -15, 30, 24, 0], y: [0, 0, 0, 0, 0], lean: [0, -.3, .32, .16, 0], sq: [1, .8, .72, .78, 1], head: [0, .22, -.3, -.2, 0], hy: [0, 4, 7, 6, 0],
  la: [.1, -1.3, -1.5, -1.3, .1], ll: [0, .75, 1.25, 1.05, 0], rl: [0, -.6, -1.15, -.95, 0], ear: [0, .2, -.42, -.25, 0], cape: [0, -.2, 1.05, .8, 0]
};
Object.assign(OWN.kit, {
  swing1(r, p) { play(r, p, T1, ONE); swept(r, p, 'swing1', .35, .25, .66); },
  swing2(r, p) { play(r, p, T2, TWO); r.trail = p > .25 && p < .7 ? ['swing2', 1, 1 - span(p, .42, .7), 1.85, Math.min(1.8, r.wep + r.lean + .1), 1] : 0; },
  swing3(r, p) {
    // The hands lead and the hook trails round after them, so it passes clear above the face.
    play(r, p, T3, THREE); r.arm -= 1.5 * bump(span(p, 0, .2)) + 1.7 * bump(span(p, .2, .39)); r.sq += .26 * bump(span(p, .23, .39)); r.y = -12 * bump(span(p, .23, .39)); swept(r, p, 'swing3', mixr(-1.7, 1.02, span(p, .3, .39)), .25, .62);
    // The tail lies out flat behind until the hook has gone by, then comes whipping over after it. The spring in art-move.js smooths these steps.
    r.tail = p < .1 ? -.4 : p < .33 ? -1.7 : p < .5 ? 1.1 : -.1;
  },
  windup(r, p, t) {
    const u = ease(p), q = wave(t * 40) * .012 * u; r.arm = mixr(-.35, 1, u) - 1.6 * bump(span(p, 0, .45)); r.wep = mixr(.42, -1.7, u) + q; r.x = -13 * u; r.lean = -.24 * u; r.sq = 1 - .22 * u + q; r.head = .17 * u; r.hy = 5 * u; r.la = mixr(.1, -1.2, u); r.ll = .7 * u; r.rl = -.6 * u; r.tail = (-.3 + wave(t * 17) * .16) * u; r.ear = .2 * u;
  },
  // A scuttle: short fast steps, belly low, head up, the lantern held out steady in front.
  run(r, p, t) {
    const s = t * 17, c = wave(s), d = wave(s * 2); r.y = -Math.abs(wave(s + .5)) * 3.5; r.sq = .85 + d * .025; r.lean = .27 + c * .05; r.hy = 5; r.head = -.2 - c * .05; r.ll = .1 + c * .95; r.rl = .1 - c * .95; r.la = .75 - c * .35; r.arm = -.95 + c * .12; r.wep = .85 - c * .08; r.tail = -.38 + c * .16; r.ear = -.24 + d * .07; r.cape = .8 + d * .14;
  },
  dodge(r, p) {
    if (p <= .84) { r.sq = .74; r.y = -32 - 9 * bump(p); r.arm = .7; r.wep = -1.9; return; }
    const u = span(p, .84, 1); r.x = mixr(15, 9, u); r.sq = mixr(.68, .8, u); r.lean = mixr(-.3, -.2, u); r.head = .16; r.hy = 5; r.ll = mixr(1.2, .6, u); r.rl = mixr(-1, -.55, u); r.la = 1.1; r.arm = -1; r.wep = .75; r.tail = .1;
  },
  hurt(r, p) {
    const u = 1 - p * p; r.x = -17 * u; r.y = -9 * bump(clamp(p * 1.7)); r.lean = -.36 * u; r.sq = 1 - .2 * u; r.head = -.24 * u; r.arm = mixr(-.35, -2, u); r.wep = mixr(.42, .75, u); r.la = mixr(.1, 1.7, u); r.ll = .85 * u; r.rl = .25 * u; r.tail = -.6 * u; r.ear = .5 * u;
  },
  idle(r, p, t) { r.tail = wave(t * 1.7) * .2 - .05; }
});
})(window);
// Moss moves like a frog: down, spring, squash, and the lily hat gets there last. Loaded right after art-gear.js.
(function (root) {
'use strict';
// Each row is moment, value, moment, value... and slides smoothly between them. At .4 the blow lands.
const key = (a, p) => { let i = 2; while (i < a.length - 2 && p > a[i]) i += 2; const u = Math.min(1, Math.max(0, (p - a[i - 2]) / (a[i] - a[i - 2]))); return a[i - 1] + (a[i + 1] - a[i - 1]) * u * u * (3 - 2 * u); };
const pose = (r, p, K) => { r.blink = false; for (const n in K) r[n] = key(K[n], p); };
const { wave } = root.ArtKit;
// The can's spout points where wep + 2.3 does, so wep stays low enough for it to face the foe while a blade still reads.
const BONK = { // a hop on the spot and a knock on the head
  arm: [0, -.35, .2, -2.2, .39, -1.5, .58, -1.35, 1, -.35], wep: [0, .42, .2, -.5, .39, .85, .58, 1.1, 1, .42], x: [0, 0, .18, -5, .4, 12, .62, 11, 1, 0], y: [0, 0, .16, 0, .29, -15, .4, 0, .52, 0, .64, -4, .78, 0],
  sq: [0, 1, .15, .78, .28, 1.13, .42, .8, .6, 1.09, .8, .97, 1, 1], lean: [0, 0, .18, -.1, .4, .13, .65, .08, 1, 0], head: [0, 0, .2, -.06, .45, .12, .7, -.05, 1, 0], hy: [0, 0, .15, 5, .28, -2, .44, 5, .65, -1, 1, 0],
  la: [0, .1, .2, -.6, .4, 1, .7, .7, 1, .1], ll: [0, 0, .28, .6, .42, .5, 1, 0], rl: [0, 0, .28, .5, .42, -.45, 1, 0], ear: [0, 0, .15, .35, .3, -.9, .46, -.6, .56, .9, .8, -.2, 1, 0]
};
const SCOOP = { // sinks low with the can behind, then flings it up and goes up after it
  arm: [0, -.35, .2, .75, .4, -1.75, .56, -2.3, .7, -2.2, 1, -.35], wep: [0, .42, .2, 2.5, .4, .35, .56, -.25, .7, -.2, 1, .42], x: [0, 0, .2, 2, .4, 13, .7, 10, 1, 0], y: [0, 0, .24, 0, .52, -27, .78, 0],
  sq: [0, 1, .2, .66, .42, 1.2, .6, 1.06, .8, .82, .92, 1.03, 1, 1], lean: [0, 0, .2, .26, .42, -.2, .65, -.16, 1, 0], head: [0, 0, .2, .12, .42, -.14, .8, .06, 1, 0], hy: [0, 0, .2, 7, .4, -3, .8, 5, 1, 0],
  la: [0, .1, .2, -.7, .42, 1.2, .7, .9, 1, .1], ll: [0, 0, .22, -.3, .5, .75, .78, -.1, 1, 0], rl: [0, 0, .22, .3, .5, 1, .78, .2, 1, 0], ear: [0, 0, .2, .3, .4, .9, .55, .5, .72, -.9, .86, .6, 1, 0]
};
const FLOP = { // a great leap, all legs, and down flat on the belly
  arm: [0, -.35, .13, .3, .26, -2.2, .4, -1.4, .7, -1.15, 1, -.35], wep: [0, .42, .13, .7, .26, -.45, .4, 1, .7, 1.05, 1, .42], x: [0, 0, .12, -9, .4, 23, .72, 22, 1, 0], y: [0, 0, .11, 0, .27, -62, .4, 0, .54, 0, .66, -7, .78, 0],
  sq: [0, 1, .11, .62, .23, 1.24, .34, 1.08, .41, .52, .52, .58, .67, 1.1, .82, .93, 1, 1], lean: [0, 0, .11, -.06, .24, .22, .4, .48, .55, .44, .8, .05, 1, 0], head: [0, 0, .11, .1, .25, -.24, .41, -.22, .55, -.15, .8, .05, 1, 0], hy: [0, 0, .11, 8, .24, -3, .41, 13, .55, 11, .68, -2, 1, 0],
  la: [0, .1, .11, .6, .26, -2, .41, 1.5, .6, 1.4, 1, .1], ll: [0, 0, .11, -.2, .24, 1.2, .41, 1.35, .56, 1.2, .8, 0], rl: [0, 0, .11, .2, .24, 1, .41, -1.1, .56, -1, .8, 0], ear: [0, 0, .11, .3, .22, .5, .3, -1.2, .43, -1.2, .52, 1.2, .72, -.4, .88, .2, 1, 0]
};
root.ArtGear.pose = pose;
root.ArtGear.OWN.moss = {
  swing1(r, p) { pose(r, p, BONK); }, swing2(r, p) { pose(r, p, SCOOP); }, swing3(r, p) { if (p < .36) r.trail = 0; pose(r, p, FLOP); },
  // Held: pressed down like a spring, shaking a little.
  windup(r, p, t) { const u = 1 - (1 - p) ** 3; r.sq = 1 - .3 * u + wave(t * 40) * .014 * u; r.hy = 8 * u; r.lean = .07 * u; r.x = -8 * u; r.head = -.06 * u; r.arm = -.35 - 1.4 * u; r.wep = .42 - .75 * u; r.la = .1 + .9 * u; r.ll = .3 * u; r.rl = -.3 * u; r.ear = .35 * u; },
  // Hops, both feet together.
  run(r, p, t) { const s = t * 10, u = Math.abs(wave(s)), v = Math.cos(s) * Math.max(-1, Math.min(1, wave(s) * 3)); r.y = -19 * u; r.sq = .84 + .3 * Math.min(1, u * 1.5) - .06 * u; r.lean = .12 + .1 * v; r.hy = 4 * (1 - u); r.ll = .15 + .85 * v; r.rl = -.1 + .85 * v; r.la = .3 + .8 * v; r.arm = -.7 - .3 * v; r.wep = -.05 - .15 * v; r.head = -.08 * v; r.ear = -.15 + .5 * v; },
  dodge(r, p) { r.wep = .25; if (p > .84) { const u = 1 - (p - .84) / .16; r.sq = .76 - .08 * u; r.hy = 7; r.la = 1.1; r.arm = -.9; r.wep = .5; r.ll = .6; r.rl = -.6; r.ear = .9; } },
  // Squashed flat by it, then springs back up.
  hurt(r, p) { const u = 1 - p, q = Math.exp(-4 * p); r.x = -14 * (1 - (1 - u) ** 3) * u; r.sq = 1 - .32 * q * Math.cos(p * 9); r.hy = 8 * q; r.y = -10 * Math.max(0, wave(p * 5 - .6)) * u; r.lean = -.3 * u; r.la = -1.6 * u + .1; r.arm = -.35 - 1.1 * u; r.wep = .42 - .15 * u; r.ll = .5 * u; r.rl = .7 * u; r.ear = -1.1 * q + .6 * Math.max(0, wave(p * 6 - 1)); }
};
})(window);
// How Purl moves: light on her feet, needle in the wrist, ears always half a beat late.
(function (root) {
'use strict';
const { clamp, wave, bump, inout, ease, mix } = root.ArtKit, G = root.ArtGear, L = (a, b, u) => a + (b - a) * u, span = (p, a, b) => clamp((p - a) / (b - a)), out = u => 1 - (1 - u) ** 3;
// Both ears lean back together (minus: forward), or spread apart. The head's cast turns the long ear alone, so the pair can be aimed.
// It gets the same spring art-move.js gives r.ear, so the two swing as one and never jump between moves.
const lag = { t: -9, at: 0, v: 0 };
const ears = (r, t, back, apart = 0) => {
  const to = 20 * back, dt = t - lag.t; r.ear += (apart - back) / 1.6; if (dt < 0 || dt > .12) { lag.at = to; lag.v = 0; }
  else for (let left = dt; left > 0; left -= .02) { const h = Math.min(.02, left); lag.v += ((to - lag.at) * 576 - lag.v * 17) * h; lag.at += lag.v * h; }
  lag.t = t; r.cast = clamp(lag.at, -22, 22);
};
// Her second and third shots. The needle is out level by .2, when the shot leaves, and still is at .36, for when she is not the one being steered.
const LOB = { // from down by her toes, up on one foot after it, and a wobble
  arm: [0, -.35, .1, .35, .2, -1.4, .38, -1.65, .6, -2.05, 1, -.35], wep: [0, .42, .1, 2.35, .2, 1.4, .38, 1.12, .6, .15, 1, .42], x: [0, 0, .1, -4, .22, 9, .6, 6, 1, 0], y: [0, 0, .12, 0, .32, -13, .52, 0, 1, 0],
  sq: [0, 1, .1, .74, .26, 1.16, .5, 1.04, .62, .94, .8, 1.02, 1, 1], lean: [0, 0, .1, .26, .26, -.12, .5, .15, .68, -.07, .84, .04, 1, 0], head: [0, 0, .1, -.12, .28, -.16, .6, .1, 1, 0], hy: [0, 0, .1, 5, .26, -3, .6, 2, 1, 0],
  la: [0, .1, .1, -.9, .26, 1.9, .5, 1.5, .7, 2, 1, .1], ll: [0, 0, .1, -.4, .24, -.2, .6, -.1, 1, 0], rl: [0, 0, .1, .4, .26, 1.35, .62, 1.1, .84, 0, 1, 0]
};
const BANG = { // everything she has, both paws, and it sits her down
  arm: [0, -.35, .1, -2.75, .2, -1.5, .4, -1.7, .62, -2.2, 1, -.35], wep: [0, .42, .1, -1.15, .2, 1.45, .4, 1.15, .62, .5, 1, .42], x: [0, 0, .1, -7, .2, 13, .3, 5, .52, -17, .78, -12, 1, 0], y: [0, 0, .06, 0, .14, -18, .22, -6, .36, -10, .5, 0, .72, 0, .84, -12, .96, 0],
  sq: [0, 1, .06, .76, .14, 1.17, .22, .9, .36, 1.05, .52, .68, .64, .8, .74, .74, .86, 1.14, 1, 1], lean: [0, 0, .1, -.24, .2, .32, .32, -.1, .52, -.36, .72, -.28, .88, .06, 1, 0], head: [0, 0, .1, -.12, .2, .1, .36, .2, .54, -.12, .8, .05, 1, 0], hy: [0, 0, .1, -2, .22, 5, .54, 8, .76, 5, .88, -2, 1, 0],
  la: [0, .1, .1, -2.6, .2, -1.35, .38, 1.4, .54, .9, .76, 1, 1, .1], ll: [0, 0, .1, .5, .2, .8, .38, -.8, .54, -1.35, .74, -1.2, .88, 0, 1, 0], rl: [0, 0, .1, .8, .2, -.6, .38, -.6, .54, -1.05, .74, -.95, .88, 0, 1, 0]
};
G.MOVE.purl = { go: .8, hop: 1.35, sq: 1.15, lean: .8 };
G.OWN.purl = {
  // A flick from the wrist with a little hop. Ears fly back, then flop over her brow as she lands.
  shoot(r, p, t, n) {
    if (n === 2) { G.pose(r, p, LOB); r.tail = .3; r.mood = p > .42 ? 'happy' : 'cross'; r.glow = .5 + 1.2 * bump(span(p, .1, .6)); return ears(r, t, -.7 * bump(span(p, 0, .22)) + 1.1 * bump(span(p, .14, .56)) - .5 * bump(span(p, .5, .9)), .2 * bump(span(p, .5, .95))); }
    if (n === 3) { G.pose(r, p, BANG); r.cape = bump(span(p, .1, .7)); r.mood = p > .42 ? 'happy' : 'cross'; r.glow = .5 + 2 * bump(span(p, .02, .5)); return ears(r, t, .9 * bump(span(p, .02, .22)) - 1.3 * bump(span(p, .2, .56)), 1.1 * bump(span(p, .5, .9))); }
    const w = out(span(p, 0, .1)), h = out(span(p, .09, .21)), b = inout(span(p, .46, .96)), on = h * (1 - b), wound = w * (1 - h), snap = bump(span(p, .16, .4)), air = bump(span(p, .1, .56)), land = bump(span(p, .54, .86));
    r.arm = L(L(L(-.35, -2.25, w), -1.5, h), -.35, b); r.wep = L(L(L(.42, -.75, w), 1.3, h), .42, b) + .38 * snap;
    r.x = -5 * wound + 8 * on - 5 * land; r.y = -19 * air; r.sq = 1 - .13 * wound + .09 * air - .11 * land; r.lean = -.13 * wound + .13 * on - .06 * land;
    r.head = -.12 * wound - .1 * on + .17 * land; r.la = .1 - .8 * wound + 1.5 * on; r.ll = .75 * air; r.rl = .95 * air - .3 * land; r.tail = .3 * on; r.cape = .6 * on; r.mood = p > .42 ? 'happy' : 'cross'; r.glow = .5 + 1.1 * on;
    ears(r, t, 1.05 * bump(span(p, 0, .46)) - .75 * bump(span(p, .42, .92)), .1 * land);
  },
  // Up on her toes, one round flourish of the needle beside her head, like winding wool.
  cast(r, p, t) {
    const u = out(span(p, 0, .28)) * (1 - inout(span(p, .68, 1))), turn = 6.283 * inout(span(p, .1, .8)), air = bump(span(p, .1, .84));
    r.arm = L(-.35, -2.05, u) - .5 * wave(turn) * u; r.wep = L(.42, .75, u) + (.75 * wave(turn + 1.57) - .1) * u; r.la = .1 + 1.6 * u; r.y = -20 * air; r.sq = 1 + .1 * air - .12 * bump(span(p, 0, .16)) - .1 * bump(span(p, .82, 1));
    r.x = 0; r.lean = -.1 * u; r.head = -.14 * u; r.ll = .3 * air; r.rl = -.45 * air; r.tail = .3 * u; r.mood = p > .35 ? 'happy' : 'cross'; r.glow = .5 + 1.3 * u;
    ears(r, t, .25 * bump(span(p, .05, .6)) - .45 * bump(span(p, .62, 1)), .45 * u);
  },
  swing1(r, p, t) { ears(r, t, .6 * bump(span(p, .2, .75)) - .4 * bump(span(p, .7, 1)), 0); r.head -= .05 * r.swing; },
  swing2(r, p, t) { ears(r, t, -.55 * bump(span(p, .02, .34)) + .3 * bump(span(p, .34, .8)), .45 * r.swing); r.la += .5 * r.swing; r.ll += .35 * bump(span(p, .26, .74)); },
  swing3(r, p, t) { ears(r, t, .7 * bump(span(p, .05, .46)) - .8 * bump(span(p, .42, .96)), .15 * r.slam); r.ll += .3 * bump(span(p, .1, .41)); r.rl += .5 * bump(span(p, .1, .41)); },
  // Coiled low, needle hidden behind her, ears pressed flat and trembling.
  windup(r, p, t) { const u = ease(p); r.sq -= .06 * u; r.arm = L(-.35, .75, u); r.wep = L(.42, -1.95, u); r.la = .1 - 1.2 * u; r.head = .08 * u; r.hy = 3 * u; r.ll = .2 * u; r.rl = -.35 * u; r.glow = .5 + 1.4 * u; ears(r, t, .72 * u + wave(t * 38) * .04 * u); },
  // Both feet together: she bounds rather than runs, ears streaming, then dropping as she falls.
  run(r, p, t) {
    const s = t * 10.5, up = Math.abs(wave(s)), v = Math.cos(s) * clamp(wave(s) * 3, -1, 1), low = 1 - up; // v: 1 springing up, -1 coming down
    r.y = -21 * up; r.sq = .8 + .3 * Math.min(1, up * 1.6) - .05 * up; r.lean = .16 - .15 * v; r.head = -.04 + .1 * v; r.hy = 5 * low * low; r.ll = .1 + 1.15 * v; r.rl = -.2 + 1.2 * v; r.la = .7 - .95 * v; r.arm = -.75 + .3 * v; r.wep = 1.05 - .2 * v; r.tail = .3 * v; r.cape = .7 + .3 * v;
    ears(r, t, .45 + .75 * v, .15 * low);
  },
  // Out of the tumble she lands flat, ears splayed like a dropped pancake.
  dodge(r, p, t) { const d = span(p, .84, 1); if (p > .84) { r.sq = .78 + .16 * d; r.ear = 0; ears(r, t, 0, 1.1); r.hy = 6 * (1 - d); r.la = .9; r.arm = -.7; r.wep = 1.5 - .9 * d; r.ll = .6 * (1 - d); r.rl = -.6 * (1 - d); r.mood = 'happy'; } else { r.sq = .8; r.hy = 6; r.ear = 0; ears(r, t, .5); } },
  // One long flat leap, as a hare goes over a gate. She lands low, ears splayed like a dropped pancake.
  newDodge(r, p, t) { const d = span(p, .84, 1), u = clamp(p / .84), fly = bump(u) ** .6; if (p <= .84) { r.rot = r.roll = 0; r.lean = 1.02 * fly - .3 * bump(span(u, 0, .3)); r.y = -34 * fly; r.x = 6 * fly; r.sq = .8 + .36 * fly; r.head = -.55 * fly; r.hy = 4; const over = span(u, .7, 1); r.arm = -2.1 + 1.4 * over; r.wep = .35 + 1.15 * over; r.la = -2.3 + 3.2 * over; r.ll = 1.15 * fly - .5 * span(u, .75, 1); r.rl = .75 * fly - .5 * span(u, .75, 1); r.ear = 0; ears(r, t, 1.05 - 1.3 * span(u, .7, 1)); return; } if (p > .84) { r.sq = .78 + .16 * d; r.ear = 0; ears(r, t, 0, 1.1); r.hy = 6 * (1 - d); r.la = .9; r.arm = -.7; r.wep = 1.5 - .9 * d; r.ll = .6 * (1 - d); r.rl = -.6 * (1 - d); r.mood = 'happy'; } },
  hurt(r, p, t) { const u = 1 - ease(p); r.y = -13 * bump(span(p, 0, .5)); r.ll = .7 * u; r.rl = -.5 * u; r.la = -1.7 * u; r.arm = -.35 - .8 * u; r.wep = .42 + .95 * u; r.ear = 0; ears(r, t, 0, 1 * u); },
  // Now and then the long ear twitches.
  idle(r, p, t) { ears(r, t, 0); const n = (t % 4.3) / .34; if (n < 1) r.cast += wave(n * 12.566) * 2.6 * (1 - n); }
};
for (const act of ['stun', 'fall', 'guard', 'cheer', 'shiver', 'hug', 'sit']) G.OWN.purl[act] = (r, p, t) => ears(r, t, 0);
})(typeof window === 'undefined' ? globalThis : window);
// How Nim moves: upright and proper, book held close, wings doing the work and trying not to be noticed.
(function (root) {
'use strict';
const { clamp, wave, bump, inout, ease } = root.ArtKit, G = root.ArtGear, L = (a, b, u) => a + (b - a) * u, span = (p, a, b) => clamp((p - a) / (b - a)), out = u => 1 - (1 - u) ** 3;
// Their bell rests a touch further out than most weapons, clear of the spectacles.
const REST = .66;
const clutch = (r, u) => { r.ox = 9 * u; r.oy = -5 * u; r.or = -.16 * u - r.la * .22; };
// The second and third rings. The bell is out level by .2, when the note leaves, and still is at .36.
const TWICE = { // picked up from beside a foot and rung with a bow, one leg out behind
  arm: [0, -.35, .1, .3, .2, -1.35, .38, -1.5, .62, -1.2, 1, -.35], wep: [0, .66, .1, 2.5, .2, 1.55, .3, 1.05, .4, 1.45, .52, 1, .64, 1.25, 1, .66], x: [0, 0, .1, -5, .24, 8, .6, 7, 1, 0], y: [0, 0, .1, 0, .22, -7, .36, 0, 1, 0],
  sq: [0, 1, .1, .86, .24, 1.07, .42, .93, .66, .95, .84, 1.05, 1, 1], lean: [0, 0, .1, -.16, .24, .22, .5, .3, .7, .2, .86, -.08, 1, 0], head: [0, 0, .1, .1, .24, -.1, .5, .12, .8, -.1, 1, 0], hy: [0, 0, .1, 3, .3, 0, .5, 5, .8, -1, 1, 0],
  la: [0, .1, .1, .2, .24, 1.7, .4, 1.3, .52, 1.75, .66, 1.3, 1, .1], ll: [0, 0, .24, -.3, .6, -.2, 1, 0], rl: [0, 0, .1, -.3, .26, 1.05, .6, .9, .82, 0, 1, 0], tail: [0, 0, .1, -.3, .3, .8, .6, .5, 1, 0]
};
const PEAL = { // clean off the ground with every feather out, and only then embarrassed
  arm: [0, -.35, .1, -2.6, .2, -1.5, .32, -1.65, .5, -2.15, .72, -1.9, 1, -.35], wep: [0, .66, .1, -.5, .2, 1.5, .3, 1.25, .38, 1.5, .48, .1, .58, 1.1, .68, .2, .78, .85, 1, .66], x: [0, 0, .1, -5, .2, 6, .34, -10, .6, -8, .84, -2, 1, 0], y: [0, 0, .05, 0, .2, -14, .4, -30, .62, -24, .8, 0, 1, 0],
  sq: [0, 1, .06, .8, .16, 1.17, .4, 1.1, .7, 1.05, .82, .8, .92, 1.05, 1, 1], lean: [0, 0, .1, -.2, .2, .16, .34, -.2, .6, -.08, .82, .1, 1, 0], head: [0, 0, .1, -.12, .2, .06, .36, -.16, .6, -.08, .82, .16, 1, 0], hy: [0, 0, .06, 4, .2, -3, .7, -1, .82, 7, 1, 0],
  la: [0, .1, .08, 2.3, .18, .5, .28, 2.2, .38, .8, .48, 2.2, .58, .8, .7, 2.1, .84, 1, 1, .1], ll: [0, 0, .2, .6, .6, .5, .8, -.1, 1, 0], rl: [0, 0, .2, .35, .6, .3, .8, .1, 1, 0], tail: [0, 0, .14, .9, .3, .2, .46, .9, .64, .3, 1, 0]
};
G.MOVE.nim = { go: .7, hop: 1.1, sq: .8, lean: .6 };
G.OWN.nim = {
  // One prim ring: the bell tips, dings, rocks back. Two flaps hold a hover and the sound nudges them backwards.
  shoot(r, p, t, n) {
    if (n > 1) { G.pose(r, p, n === 2 ? TWICE : PEAL); const e = clamp(p * 8) * clamp((1 - p) * 5); r.mood = p > .5 ? 'happy' : 'calm'; r.glow = .5 + (n === 2 ? 1.2 : 2) * bump(span(p, .08, .7)); r.cape = .5 * e; if (n === 3) r.specs = bump(span(p, .74, 1)); return clutch(r, e); }
    const w = out(span(p, 0, .1)), h = out(span(p, .09, .21)), b = inout(span(p, .55, .98)), on = h * (1 - b), wound = w * (1 - h), hover = out(span(p, .05, .24)) * (1 - inout(span(p, .52, .88))), kick = bump(span(p, .2, .66));
    r.arm = L(L(L(-.35, -1.95, w), -1.45, h), -.35, b); r.wep = L(L(L(REST, .1, w), 1.4, h), REST, b) - .75 * bump(span(p, .24, .44)) * on + .25 * bump(span(p, .4, .56)) * on;
    r.la = .1 + 1.5 * bump(span(p, 0, .26)) + 1.5 * bump(span(p, .28, .56)) + .7 * bump(span(p, .58, .84)); r.y = -14 * hover - 5 * bump(span(p, .26, .54)); r.x = 3 * on - 13 * kick; r.lean = .07 * h * (1 - kick) * (1 - b) - .17 * kick; r.sq = 1 - .07 * wound + .06 * hover - .09 * bump(span(p, .78, 1));
    r.head = .05 * wound - .1 * kick; r.ll = .42 * hover; r.rl = .3 * hover; r.tail = .7 * bump(span(p, .05, .3)) + .6 * bump(span(p, .3, .7)); r.cape = .5 * on; r.mood = p > .5 ? 'happy' : 'calm'; r.blink = false; r.glow = .5 + 1.2 * on; clutch(r, Math.min(1, w) * (1 - b));
  },
  // The bell goes up and is rung to the whole room: left, right, left. Wing wide, toes dangling.
  cast(r, p, t) {
    const u = out(span(p, 0, .24)) * (1 - inout(span(p, .7, 1))), ring = wave(span(p, .14, .82) * 9.425) * u;
    r.arm = L(-.35, -2.1, u) - .14 * ring; r.wep = L(REST, .62, u) + .68 * ring; r.la = .1 + (1.15 + .5 * wave(p * 25)) * u; r.y = -22 * bump(span(p, .02, .96)); r.x = 0; r.lean = -.05 * ring; r.sq = 1 + .09 * u - .1 * bump(span(p, .84, 1));
    r.head = -.1 * u; r.ll = .4 * u; r.rl = .28 * u; r.tail = .5 * u; r.mood = p > .3 ? 'happy' : 'calm'; r.glow = .5 + 1.4 * u; clutch(r, u);
  },
  swing1(r, p) { clutch(r, r.swing); r.head -= .05 * r.swing; },
  swing2(r, p) { r.la = .1 + 2 * bump(span(p, .2, .5)) + 1.2 * bump(span(p, .5, .85)); r.wep += .4 * r.swing; clutch(r, r.swing); r.ll = r.rl = .45 * bump(span(p, .26, .74)); },
  // Flaps up, hangs a moment, then simply stops flapping.
  swing3(r, p) { const air = bump(span(p, .1, .41)); r.la = .1 + 2.3 * air + 1.5 * r.slam; clutch(r, air); r.ll += .3 * air; r.rl += .4 * air; r.head += .1 * r.slam; },
  windup(r, p, t) { const u = ease(p); r.sq += .1 * u; r.lean = -.12 * u; r.x = -7 * u; r.arm = L(-.35, -2.1, u); r.wep = L(REST, .5, u) + wave(t * 34) * .12 * u; r.la = .1 + 1.3 * u + wave(t * 30) * .12 * u; r.head = .1 * u; r.glow = .5 + 1.4 * u; clutch(r, u); },
  // Short quick steps, back straight, rolling from side to side; the free wing flutters and the bell is kept level so as not to ring.
  run(r, p, t) {
    const s = t * 15, c = wave(s); r.y = -5 * Math.abs(wave(s + .5)) - 2; r.ll = c * .95; r.rl = -c * .95; r.lean = .1 + c * .09; r.la = .75 + .6 * wave(s * 2); r.arm = -1 + .06 * c; r.wep = .85 - .06 * c; r.head = -.05 - c * .13; r.sq = .98 + Math.abs(c) * .07; r.tail = .3 + c * .3; r.x = c * 2.5; r.hy = 2.5 * (1 - Math.abs(c)); r.lean += c * .055;
    // Every second or so walking is not enough, and there is a flutter in it. Then back to walking, as if nothing had happened.
    const q = (t % 1.35) / .46; if (q < 1) { const e = bump(q); r.y -= 15 * e; r.la = L(r.la, 1.35 + .85 * wave(t * 38), Math.min(1, e * 1.6)); r.ll = L(r.ll, .55, e); r.rl = L(r.rl, .3, e); r.lean += .1 * e; r.sq += .05 * e; r.head += .05 * e; }
    clutch(r, .8);
  },
  // Comes out of the tumble with a flap to steady themselves, spectacles down, book safe.
  dodge(r, p) { const d = span(p, .84, 1); if (p > .84) { r.sq = .84 + .12 * d; r.la = 2.1 - 1.2 * d; r.arm = -1.1 + .5 * d; r.wep = .9 - .3 * d; r.hy = 4 * (1 - d); r.ll = .5 * (1 - d); r.rl = -.5 * (1 - d); r.tail = .5; r.mood = 'worried'; } clutch(r, 1); },
  // Nothing so rough as a tumble: one flap, right round on a toe and out of the way, book safe, spectacles nearly.
  newDodge(r, p) { const d = span(p, .84, 1), u = clamp(p / .84), e = bump(u) ** .7; r.rot = r.roll = 0; if (p > .84) { r.y = 0; r.sq = .84 + .12 * d; r.la = 2.1 - 1.2 * d; r.arm = -1.1 + .5 * d; r.wep = .9 - .3 * d; r.hy = 4 * (1 - d); r.ll = .5 * (1 - d); r.rl = -.5 * (1 - d); r.tail = .5; r.mood = 'worried'; r.specs = 1 - d; }
    else { r.turn = Math.cos(6.283 * inout(u)); r.y = -26 * e; r.x = 5 * e; r.lean = .2 * e; r.sq = .86 + .24 * e; r.head = -.12 * e; r.la = .4 + 1.7 * e; r.arm = -.7 - .8 * e; r.wep = 1.1 + .3 * e; r.ll = .7 * e; r.rl = -.25 * e; r.tail = .9 * e; } clutch(r, 1); },
  hurt(r, p) { const u = 1 - ease(p); r.y = -8 * bump(span(p, 0, .5)); r.sq = 1 + .1 * u - .14 * bump(span(p, .4, 1)); r.la = 1.9 * u; r.arm = -.35 - 1.1 * u; r.wep = REST + .5 * u; r.head = -.2 * u; r.ll = .5 * u; r.rl = .2 * u; clutch(r, u); },
  // Every so often, the slow sideways look of an owl.
  idle(r, p, t) { const n = t % 5.7; r.wep += REST - .42; r.head += .2 * inout(span(n, 0, .22)) * (1 - inout(span(n, 1.1, 1.4))); }
};
})(typeof window === 'undefined' ? globalThis : window);
// Brass moves like something very heavy: the body goes first, the mallet comes after it, and nothing stops at once.
(function (root) {
'use strict';
const { wave, clamp, bump, inout } = root.ArtKit, G = root.ArtGear, IN = 1, OUT = 2;
// One joint through time: moment, value, and how it gets there (IN gathers speed, OUT spends it, nothing is smooth).
const at = (k, p) => { let i = 3; while (i < k.length && p > k[i]) i += 3; if (i >= k.length) return k[k.length - 2]; const u = clamp((p - k[i - 3]) / (k[i] - k[i - 3])), e = k[i + 2]; return k[i - 2] + (k[i + 1] - k[i - 2]) * (e === IN ? u * u : e === OUT ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u)); };
const play = (keys, r, p) => { for (const n in keys) r[n] = at(keys[n], p); };
// The sweep follows the mallet itself, so it never runs ahead of it.
const sweep = (r, act, p, on, from, to, gone) => { r.trail = p > on && p < gone ? [act, clamp((r.wep + r.lean - from) / (to - from)), 1 - clamp((p - .42) / (gone - .42)), from, to, 1] : 0; };
const ONE = {
  arm: [0, -.35, 0, .2, -1.75, 0, .4, -1.2, IN, .52, -1.4, OUT, .66, -1.25, 0, 1, -.35, 0], wep: [0, .42, 0, .22, .02, 0, .4, 1.6, IN, .5, 1.22, OUT, .64, 1.42, 0, 1, .42, 0],
  // He steps into it. The foot comes down as the mallet does, and then the mallet takes him a little further than he meant to go.
  lean: [0, 0, 0, .18, -.17, 0, .4, .2, IN, .54, .27, OUT, .72, .1, 0, .86, -.05, 0, 1, 0, 0], x: [0, 0, 0, .18, -9, 0, .4, 11, IN, .54, 16, OUT, .72, 9, 0, 1, 0, 0], y: [0, 0, 0, .18, 0, 0, .3, -7, OUT, .4, 0, IN], sq: [0, 1, 0, .12, .9, 0, .28, 1.09, 0, .41, .84, IN, .54, .96, OUT, .72, 1.03, 0, 1, 1, 0],
  head: [0, 0, 0, .2, -.13, 0, .34, -.04, 0, .43, .17, IN, .6, .02, OUT, .8, -.05, 0, 1, 0, 0], hy: [0, 0, 0, .1, 3, 0, .28, -2, 0, .42, 7, IN, .6, 1, 0, 1, 0, 0], la: [0, .1, 0, .2, -.95, 0, .42, 1.35, IN, .58, 1.6, OUT, .8, .5, 0, 1, .1, 0], ll: [0, 0, 0, .2, -.35, 0, .4, .6, 0, .66, .5, 0, .84, 0, 0, 1, 0, 0], rl: [0, 0, 0, .14, .2, 0, .28, -1, 0, .4, -.5, IN, .66, -.4, 0, .84, 0, 0, 1, 0, 0], ear: [0, 0, 0, .2, .15, 0, .44, -.3, 0, .7, .1, 0, 1, 0, 0]
};
const TWO = {
  arm: [0, -.35, 0, .08, -2.2, 0, .2, -2, 0, .27, -2.3, 0, .4, -2, 0, .55, -2.35, OUT, .7, -2.3, 0, 1, -.35, 0], wep: [0, .42, 0, .18, 3.75, 0, .22, 3.7, 0, .4, 1.2, IN, .56, .62, OUT, .7, .6, 0, 1, .42, 0],
  lean: [0, 0, 0, .15, .18, 0, .33, -.16, 0, .52, -.22, OUT, .68, -.18, 0, 1, 0, 0], x: [0, 0, 0, .13, -9, 0, .32, 17, 0, .66, 16, 0, 1, 0, 0], y: [0, 0, 0, .24, 0, 0, .44, -5, 0, .6, 0, IN], sq: [0, 1, 0, .15, .84, 0, .4, 1.08, 0, .58, 1.05, 0, .66, .96, 0, 1, 1, 0],
  head: [0, 0, 0, .15, .12, 0, .42, -.12, 0, .7, -.1, 0, 1, 0, 0], hy: [0, 0, 0], la: [0, .1, 0, .15, -.8, 0, .42, .9, 0, .68, .8, 0, 1, .1, 0], ll: [0, 0, 0, .15, .2, 0, .36, -.5, 0, .66, -.4, 0, 1, 0, 0], rl: [0, 0, 0, .15, -.2, 0, .36, .35, 0, .66, .3, 0, 1, 0, 0]
};
const THREE = {
  arm: [0, -.35, 0, .17, -3, 0, .28, -3, 0, .4, -1.4, IN, .68, -1.35, 0, .84, -1.1, 0, 1, -.35, 0], wep: [0, .42, 0, .2, -.12, 0, .28, -.2, 0, .4, 1.17, IN, .77, 1.24, 0, 1, .46, 0],
  lean: [0, 0, 0, .18, -.2, 0, .34, .3, 0, .41, .4, 0, .64, .4, 0, .84, -.08, 0, 1, 0, 0], x: [0, 0, 0, .16, -9, 0, .37, 12, 0, .66, 12, 0, .9, 1, 0, 1, 0, 0], y: [0, 0, 0, .15, 0, 0, .27, -8, OUT, .38, 0, IN], sq: [0, 1, 0, .1, .9, 0, .25, 1.1, 0, .33, 1.02, 0, .42, .72, IN, .52, .8, 0, .66, .78, 0, .84, 1.04, 0, 1, 1, 0],
  head: [0, 0, 0, .2, -.16, 0, .36, .02, 0, .43, .12, 0, .66, .06, 0, .84, -.06, 0, 1, 0, 0], hy: [0, 0, 0, .36, 0, 0, .43, 6, 0, .66, 4, 0, .85, 0, 0], la: [0, .1, 0, .2, -2.7, 0, .3, -2.6, 0, .4, -1.5, IN, .7, -1.5, 0, 1, .1, 0], ll: [0, 0, 0, .2, .3, 0, .38, .5, 0, .66, .5, 0, .9, 0, 0], rl: [0, 0, 0, .2, .15, 0, .38, -.5, 0, .66, -.5, 0, .9, 0, 0]
};
Object.assign(G.OWN.brass, {
  swing1(r, p) { play(ONE, r, p); sweep(r, 'swing1', p, .27, .3, 1.7, .6); },
  swing2(r, p) { play(TWO, r, p); sweep(r, 'swing2', p, .24, 3.7, .45, .72); },
  // It hits, and all of him shakes with it. Then he has to pick the thing up again.
  swing3(r, p) { play(THREE, r, p); const q = p < .4 ? 0 : clamp(1 - (p - .4) / .28), s = wave(p * 105) * q; r.wep += s * .06; r.sq += s * .025; r.head -= s * .05; r.x += s * 1.5; sweep(r, 'swing3', p, .3, .1, 1.62, .66); },
  // Knees first, then the mallet, slowly. The longer he holds it the more it shakes.
  windup(r, p, t) { const b = inout(clamp(p / .45)), u = inout(clamp((p - .12) / .7)), s = wave(t * 44) * p * p; r.arm = -.35 - 2.7 * u; r.wep = .42 - .52 * u + s * .035; r.la = .1 - 2.8 * u; r.lean = .1 * b - .24 * u; r.x = -7 * u; r.sq = 1 - .15 * b + .07 * u + s * .008; r.head = .1 * b - .2 * u; r.ll = .28 * b; r.rl = -.28 * b; },
  // A trundle: he rolls from foot to foot, sinks on each one, and the mallet nods a beat late.
  run(r, p, t) { const s = t * 11, c = wave(s), up = Math.abs(c), low = (1 - up) ** 2; r.y = -9 * up; r.sq = 1.03 - .15 * low; r.x = c * 3; r.lean = .13 + c * .13; r.head = -.05 - c * .15; r.hy = 6 * Math.abs(wave(s - .5) * wave(s - .5) - 1); r.ll = c * 1.05; r.rl = -c * 1.05; r.la = .1 - c * .95; r.arm = -.5 + c * .2; r.wep = .86 + wave(s - 1.1) * .27; r.ear = .16 * wave(s * 2 - 1); },
  // Curled round the mallet, then down flat on both feet.
  dodge(r, p) { r.wep = 3.3; r.arm = -2.5; r.y = -40 - 8 * bump(p); if (p > .8) { const u = clamp((p - .8) / .2); r.rot = r.y = r.roll = 0; r.lean = .1; r.sq = .66 + .13 * u; r.hy = 7 * (1 - u); r.ll = .5; r.rl = -.5; r.la = 1.1; r.arm = -.9 + .5 * u; r.wep = 1.5 - .9 * u; r.mood = 'cross'; } },
  // He doesn't roll. He puts a shoulder down and goes, and then there is the matter of stopping.
  newDodge(r, p) { r.rot = r.roll = 0; r.mood = 'cross'; if (p <= .8) { const u = p / .8, e = bump(u) ** .5, s = wave(u * 9.4); r.lean = .62 * e; r.y = -7 * Math.abs(s) * e; r.x = 8 * e; r.sq = .9 - .1 * e + .04 * Math.abs(s); r.head = -.34 * e; r.hy = 9 * e; r.la = -1.5 * e; r.ll = 1.1 * s; r.rl = -1.1 * s; r.ear = .5 * e; const over = inout(clamp((u - .72) / .28)); r.arm = .3 + .65 * e - 2.4 * over; r.wep = -1.75 - .5 * e + 1.75 * over; }
    else { const u = clamp((p - .8) / .2); r.y = 0; r.lean = -.3 + .12 * u; r.x = 9 - 5 * u; r.sq = .74 + .12 * u; r.head = .16; r.hy = 7 * (1 - u); r.ll = -.75 + .3 * u; r.rl = -.4 + .2 * u; r.la = 1.5 - .5 * u; r.arm = -2.1 + 1.6 * u; r.wep = 1.5 * bump(clamp(u * .9)) + .45 * u; r.ear = -.3; } },
  hurt(r, p) { const u = (1 - p) * (1 - p); r.x = -3.5 * u; r.lean = -.05 * u; r.sq = 1 - .05 * u; r.head = -.12 * u; r.la = .1 - .3 * u; r.arm = -.35 - .1 * u; r.wep = .42 + .28 * u; r.ll = r.rl = 0; }
});
})(window);

// ---- acting: what a hero feels, and shows. Art.felt hears what has just happened, Art.mind looks at where things stand, and feel() turns both into eyes, brows, mouth and the way they hold themselves. Looks only: nothing here goes back to the rules.
(function (root) {
'use strict';
const { clamp, wave, bump, ease } = root.ArtKit, G = root.ArtGear, L = (a, b, u) => a + (b - a) * u, span = (p, a, b) => clamp((p - a) / (b - a));
const seen = new Map(); let now = 0, scene = null;
const of = id => { let m = seen.get(id); if (!m) seen.set(id, m = { t: 0, ready: 0, low: 0, lx: 0, ly: 0, still: 0, face: 1, turned: -9, f: null }); return m; };
// A feeling: which, for how long, how strong (a stronger one is not cut short by a weaker), and what they look at.
function give(id, what, long, rank = 1, at = null) { const m = of(id), f = m.f; if (f && now < f.t + f.long && now >= f.t && f.rank > rank) return; m.f = { what, t: now, long, rank, at }; }
const heroes = W => W.units.filter(u => u.side === 'hero' && !u.down), all = (W, what, long, rank, at, but) => { for (const h of heroes(W)) if (h !== but) give(h.id, what, long, rank, at); };
const HEAR = {
  ouch(e) { give(e.u.id, 'grit', 1, 2); }, trip(e) { if (e.u) give(e.u.id, 'shock', .6, 2); },
  down(e, W) { all(W, 'shock', 1.2, 4, e, e.u); }, revive(e) { give(e.u.id, 'joy', 1.6, 4); if (e.by) give((e.by.id || e.by), 'joy', 1.2, 4, e); },
  heal(e) { give(e.u.id, 'relief', .9, 1); }, counter(e) { give(e.u.id, 'proud', .9, 3); }, parried(e) { give(e.u.id, 'proud', .9, 3); }, tag(e) { give(e.u.id, 'proud', .8, 3); if (e.from) give(e.from.id || e.from, 'proud', .8, 2, e); },
  kill(e, W) { if (e.guardian) all(W, 'joy', 2.4, 5, e); else { const h = heroes(W).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (h) give(h.id, e.elite ? 'joy' : 'proud', e.elite ? 1.3 : .8, 2); } },
  chest(e, W) { all(W, 'awe', 1.3, 2, e); }, find(e, W) { all(W, 'awe', 1.1, 2, e); }, secret(e, W) { all(W, 'awe', 1.6, 3, e); }, light(e, W) { all(W, 'awe', 1.4, 3, e); },
  phase(e, W) { all(W, 'shock', .7, 3, e); }, missed(e, W) { give(W.lead, 'oops', .5, 1); }, spot(e, W) { for (const h of heroes(W)) if (of(h.id).ready < .2) give(h.id, 'start', .4, 1, e); }
};
function felt(e, W) { const f = HEAR[e.k]; if (f) f(e, W); }
// Called for each hero as they are drawn. Returns what feel() needs.
function mind(u, W, time, talk) {
  now = time; if (scene !== W) { scene = W; for (const m of seen.values()) { m.f = null; m.still = 0; } } let foe = null, d = 7.5; for (const f of W.foes) if (f.awake && !f.dead) { const q = Math.hypot(f.x - u.x, f.y - u.y) - (f.r || 0); if (q < d) { d = q; foe = f; } }
  const m = of(u.id), lead = W.lead === u.id, f = m.f && now < m.f.t + m.f.long ? m.f : null; let at = f && f.at || foe; if (!at && W.near && lead) at = W.near.t || W.near; if (!at && talk && talk.u && talk.u !== u) at = talk.u; if (!at && !lead) { const l = W.units.find(q => q.id === W.lead); if (l && Math.hypot(l.x - u.x, l.y - u.y) > .8 && (now * .13 + u.id.length * .31) % 1 < .45) at = l; }
  return { foe: !!foe, near: foe ? d : 9, hp: u.hp / u.max, x: at && at.x !== undefined ? clamp((at.x - u.x) * (u.face === -1 ? -1 : 1) / 1.5, -1, 1) : 0, y: at && at.y !== undefined ? clamp((at.y - u.y) / 2, -1, 1) : 0, any: !!at, landed: !!u.landed, talk: !!(talk && talk.u === u), n: u.swing, peace: !W.fight && W.heat < .1 };
}
// Both of Purl's ears together: 1 lays them flat back, minus tips them over her brow. And Nim's book, carried about.
const both = (r, a) => { r.ear -= a / 1.6; r.cast = (r.cast || 0) + 20 * a; }, book = (r, x, y, a) => { r.ox = (r.ox || 0) + x; r.oy = (r.oy || 0) + y; r.or = (r.or || 0) + a; };
// Joy and pride in their own way, on top of the shared one or instead of it.
const SELF = {
  joy: {
    purl(r, u, e, t) { const j = Math.abs(wave(t * 11)); r.y -= j * 17 * e; r.sq += (j - .5) * .18 * e; r.arm = L(r.arm, -2.4, e); r.la = L(r.la, 2, e); r.ll += .5 * j * e; r.rl -= .5 * j * e; both(r, (.7 - 1.5 * j) * e * .6); r.glow += .7 * e; }, // the ears are always one hop behind
    brass(r, u, e, t) { const s = wave(t * 7), a = Math.abs(s); r.lean += s * .12 * e; r.y -= a * 6 * e; r.sq += (a - .6) * .14 * e; r.ll -= Math.max(0, s) * .6 * e; r.rl += Math.max(0, -s) * .6 * e; r.la = L(r.la, 1.95 + s * .3, e); r.head -= .06 * e; }, // stamps from foot to foot, one paw up
    nim(r, u, e, t) { const f = wave(t * 26); r.y -= (13 + wave(t * 6) * 4) * e; r.la = L(r.la, 1.5 + f * .7, e); r.ll += .35 * e; r.rl += .2 * e; r.ear -= .4 * e; r.sq += .05 * e; r.arm = L(r.arm, -1.3, e); book(r, 6 * e, -5 * e, f * .05 * e); if (u > .78) r.mood = 'proud'; } // off the ground before they notice, then very proper
  },
  proud: {
    purl(r, u, e, t) { const h = bump(clamp(u * 2.4)); r.y -= 13 * h; r.sq += .07 * e; r.la = L(r.la, 2.05, e); r.head -= .06 * e; both(r, -.3 * h + .12 * wave(t * 16) * e); }, // one paw in the air
    brass(r, u, e, t) { r.mood = 'happy'; r.la = L(r.la, 2.05 + wave(t * 20) * .14, e); r.head += .13 * e; r.hy += 3 * e; r.sq -= .03 * e; r.lean -= .04 * e; }, // bashful: rubs the back of his head
    nim(r, u, e, t) { r.sq += .1 * e; r.lean -= .1 * e; r.head -= .1 * e; r.la = L(r.la, .9, e); book(r, 7 * e, -7 * e, -.1 * e); r.glint = u > .3 && u < .62 ? span(u, .3, .62) : 0; } // puffs right up, and the spectacles flash
  }
};
// Whole-body feelings. u runs 0 to 1 over the feeling, e is how much of it shows.
const BODY = {
  joy(r, u, e, t, id) { r.mood = 'laugh'; if (r.free && SELF.joy[id]) SELF.joy[id](r, u, e, t); else if (r.free) { const j = Math.abs(wave(t * 9)); r.y -= j * 15 * e; r.sq += (j - .5) * .16 * e; r.arm = L(r.arm, -2.5, e); r.wep = L(r.wep, .1, e); r.la = L(r.la, 2.3, e); r.tail += wave(t * 18) * .3 * e; } },
  proud(r, u, e, t, id) { r.mood = 'proud'; if (r.free && SELF.proud[id]) SELF.proud[id](r, u, e, t); else if (r.free) { r.sq += .06 * e; r.lean -= .07 * e; r.head -= .07 * e; r.tail += wave(t * 16) * .22 * e; r.y -= 9 * bump(clamp(u * 3)); } },
  relief(r, u, e) { r.mood = 'happy'; if (r.free) { r.sq += .05 * bump(u); r.head -= .06 * e; r.ear -= .1 * e; } },
  awe(r, u, e, t) { r.mood = 'awe'; if (r.free) { r.sq += .08 * e * bump(clamp(u * 2.2)); r.head -= .08 * e; r.ear -= .14 * e; r.la = L(r.la, 1.1, e); r.tail += wave(t * 12) * .14 * e; } },
  shock(r, u, e, t) { r.mood = 'shock'; if (r.free) { r.sq += .09 * e; r.lean -= .13 * e; r.ear -= .2 * e; r.la = L(r.la, 1.7, e); r.x += wave(t * 46) * 1.2 * e; } },
  start(r, u, e) { r.mood = 'shock'; if (r.free) { r.y -= 13 * bump(clamp(u * 1.6)); r.sq += .08 * bump(clamp(u * 1.6)); r.ear -= .25 * e; } },
  grit(r) { r.mood = 'grit'; }, oops(r, u, e) { r.mood = 'worried'; if (r.free) { r.head += .1 * e; r.ear += .2 * e; } }
};
// What each does when there is nothing to do, one thing at a time. u goes 0 to 1.
const PASS = {
  sorrel: [
    (r, u) => { const e = bump(u); r.arm = L(r.arm, -1.5, e); r.wep = L(.42, .42 + Math.PI * 2, ease(span(u, .15, .8))); r.mood = u > .6 ? 'proud' : 'calm'; r.lean -= .05 * e; }, // spins the sword
    (r, u, t) => { const e = clamp(bump(u) * 2); r.lx = -1 * e; r.head += .05 * e; r.tail += wave(t * 11) * .25 * e; r.mood = 'happy'; }, // looks round for the others
    (r, u, t) => { const e = clamp(bump(u) * 2.5); r.sq += .07 * bump(span(u, .1, .5)) - .06 * bump(span(u, .5, .9)); r.la = L(r.la, 2.4, e); r.ear += .15 * e; r.mood = u > .15 && u < .8 ? 'sleep' : 'calm'; } // a stretch
  ],
  kit: [
    (r, u, t) => { const e = clamp(bump(u) * 2.2); r.arm = L(r.arm, -1.5, e); r.wep = L(r.wep, -.35, e); r.head += .1 * e; r.lx = .9 * e; r.ly = -.3 * e; r.glow = .5 + e * .8; r.mood = 'awe'; }, // peers into the lantern
    (r, u, t) => { const s = u < .5 ? -1 : 1, e = clamp(bump((u * 2) % 1) * 2.4); r.lx = s * e; r.lean += s * .06 * e; r.sq -= .06 * e; r.mood = 'sly'; r.ear += s * .1 * e; }, // checks nobody is looking
    (r, u, t) => { const e = clamp(bump(u) * 2.5); r.la = L(r.la, 2.2 + wave(t * 26) * .22, e); r.head += (.13 + wave(t * 26) * .025) * e; r.ear += .16 * e; r.mood = 'laugh'; } // scratches an ear
  ],
  moss: [
    (r, u, t) => { const e = bump(clamp(u * 1.15)); r.sq += .07 * e - .1 * bump(span(u, .8, 1)); r.head -= .08 * e; r.ly = -.8 * e; r.mood = u < .78 ? 'sleep' : 'shout'; }, // breathes right in, and croaks
    (r, u, t) => { const e = clamp(bump(u) * 2.4); r.la = L(r.la, 2.15, e); r.ear += .5 * bump(span(u, .25, .75)); r.head += .06 * e; r.mood = 'happy'; }, // sets the hat straight
    (r, u, t) => { const e = clamp(bump(u) * 2); r.lean += .1 * e; r.arm = L(r.arm, -1.05, e); r.wep = L(r.wep, .5 + wave(t * 7) * .12, e); r.ly = .9 * e; r.lx = .7 * e; r.mood = 'happy'; } // waters whatever is there
  ],
  purl: [
    (r, u, t) => { const up = ease(span(u, 0, .5)) * (1 - ease(span(u, .56, .62))), hitch = bump(span(u, .16, .3)) + bump(span(u, .34, .5)), out = bump(span(u, .56, .84)), oh = span(u, .72, .78) * (1 - span(u, .9, 1)); r.sq += .07 * up + .05 * hitch * up - .18 * out; r.head += -.26 * up + .3 * out; r.hy += 7 * out; r.la = L(r.la, 1.9, Math.max(out, oh)); both(r, .45 * up - 1.05 * out); r.ear += .3 * oh; r.glow = .5 + 1.3 * out; r.mood = u < .1 ? 'calm' : u < .56 ? 'tired' : u < .74 ? 'ow' : u < .94 ? 'shock' : 'calm'; }, // a sneeze that takes its time, then who was that?
    (r, u, t) => { const e = ease(span(u, .04, .24)) * (1 - span(u, .6, .64)), s = span(u, .62, 1), spring = u > .62 ? Math.exp(-4 * s) * Math.cos(s * 24) * (1 - s) : 0; r.la = L(r.la, 2.15, e); r.head -= .12 * e; r.cast += 18 * e - 7 * spring; r.sq += -.05 * e + .06 * spring; r.lx = -.7 * e; r.mood = u > .06 && u < .62 ? 'worried' : u > .62 && u < .95 ? 'laugh' : 'calm'; }, // holds on to an ear, for company, and lets it spring
    (r, u, t) => { const e = clamp(bump(u) * 2.2), s = wave(u * 25.13); r.y -= Math.abs(s) * 6 * e; r.lean += s * .1 * e; r.ll -= Math.max(0, s) * .7 * e; r.rl += Math.max(0, -s) * .7 * e; r.head -= s * .1 * e; both(r, -s * .4 * e); r.la = L(r.la, 1 + s * .5, e); r.mood = 'laugh'; } // her foot is joining in, and the ears keep time
  ],
  brass: [
    (r, u, t) => { const g = ease(span(u, .1, .24)) * (1 - ease(span(u, .8, .93))), e = clamp(bump(u) * 2.4), hand = bump(span(u, 0, .3)) + bump(span(u, .72, 1)), nod = bump(span(u, .5, .72)); r.goggles = g; r.la = L(r.la, 2.1, hand); r.lean += .07 * g; r.head += (.12 * g - .05 * hand) + .1 * nod; r.hy += 3 * nod; r.arm = L(r.arm, -.95, g); r.wep = L(r.wep, .3 + .2 * wave(u * 12), g); r.mood = u > .5 && u < .97 ? 'happy' : 'calm'; }, // goggles down, a look at the joints on that, good
    (r, u, t) => { const e = clamp(bump(u) * 2.2), s = wave(u * 12.566); r.lean += s * .1 * e; r.x += s * 3 * e; r.head += s * .1 * e; r.sq -= .05 * Math.abs(s) * e; r.ll -= Math.max(0, s) * .4 * e; r.rl += Math.max(0, -s) * .4 * e; r.la = L(r.la, .3 - s * .5, e); r.hum = u > .08 && u < .92 ? (u * 2.2) % 1 : 0; r.mood = u > .05 && u < .95 ? 'sleep' : 'calm'; }, // hums the tune he had, rocking from foot to foot
    (r, u, t) => { const e = clamp(bump(u) * 2.3), a = bump(span(u, .1, .46)), b = bump(span(u, .46, .78)), pop = bump(span(u, .56, .7)); r.la = L(r.la, 2.1, e); r.head += -.24 * a + .3 * b; r.lean += -.06 * a + .06 * b; r.sq += .07 * a - .1 * pop; r.hy += 4 * pop; r.mood = u < .1 ? 'calm' : u < .5 ? 'tired' : u < .7 ? 'ow' : 'happy'; } // that shoulder: one way, the other way, click
  ],
  nim: [
    (r, u, t) => { const e = ease(span(u, .02, .18)) * (1 - ease(span(u, .76, .96))), w = u > .18 && u < .62 ? 1 : 0, dot = bump(span(u, .6, .72)); book(r, 9 * e, -13 * e + 4 * dot, -.1 * e + w * wave(t * 34) * .05); r.la = L(r.la, .8 + w * wave(t * 34) * .16, e); r.head += (.17 * e + w * wave(t * 17) * .02) * (1 - span(u, .62, .74)) - .12 * bump(span(u, .66, 1)); r.hy += 4 * e * (1 - span(u, .62, .74)); r.lx = -.6 * e; r.ly = .9 * e * (1 - span(u, .62, .7)); r.sq += .05 * dot; r.mood = u > .06 && u < .64 ? 'focus' : u >= .64 && u < .96 ? 'proud' : 'calm'; }, // takes the minutes, full stop, approved
    (r, u, t) => { const a = ease(span(u, .06, .2)) * (1 - ease(span(u, .48, .58))), b = ease(span(u, .5, .6)) * (1 - ease(span(u, .84, .98))); r.head += -.5 * a + .5 * b; r.hy += 3 * (a + b); r.lx = -.8 * a + .8 * b; r.sq += .05 * bump(span(u, .44, .62)); r.mood = u > .08 && u < .94 ? 'awe' : 'calm'; }, // tips the whole head one way, then the other, as owls do
    (r, u, t) => { const slip = ease(span(u, .04, .34)) * (1 - ease(span(u, .56, .66))), e = ease(span(u, .38, .54)) * (1 - ease(span(u, .72, .94))), hop = bump(span(u, .54, .72)); r.specs = slip; r.la = L(r.la, 2.75, e); r.head += .15 * slip - .12 * hop; r.hy += 3 * slip; r.sq += .05 * hop; r.ly = -.6 * slip; r.glint = u > .64 && u < .84 ? span(u, .64, .84) : 0; r.mood = u > .1 && u < .58 ? 'worried' : u >= .58 && u < .95 ? 'proud' : 'calm'; } // spectacles slide, spectacles go back, nobody saw
  ]
};
// Faces for the blows: winding, landing, after. The blow itself is not touched.
const BLOW = { sorrel: ['grit', 'shout', 'focus'], kit: ['sly', 'grit', 'sly'], moss: ['ow', 'shout', 'happy'], purl: ['focus', 'shout', 'happy'], brass: ['grit', 'shout', 'focus'], nim: ['worried', 'awe', 'proud'] };
const RUN = { sorrel: 'happy', kit: 'sly', moss: 'happy', purl: 'happy', brass: 'calm', nim: 'worried' };
// How each stands when foes are about.
const READY = {
  sorrel(r, e, t) { const b = wave(t * 5.5); r.sq -= (.07 + b * .022) * e; r.lean += .1 * e; r.arm = L(r.arm, -.95 + b * .05, e); r.wep = L(r.wep, .85, e); r.ll += .26 * e; r.rl -= .26 * e; r.tail += (.2 + b * .1) * e; r.ear -= .1 * e; },
  kit(r, e, t) { const b = wave(t * 6.5); r.sq -= (.13 + b * .02) * e; r.x += wave(t * 3.2) * 3 * e; r.lean += .16 * e; r.hy += 3 * e; r.head -= .1 * e; r.arm = L(r.arm, -.8, e); r.wep = L(r.wep, .95, e); r.la = L(r.la, .7, e); r.ll += .34 * e; r.rl -= .34 * e; r.tail += (-.3 + b * .14) * e; },
  moss(r, e, t) { const b = Math.abs(wave(t * 4.2)); r.sq += (-.13 + b * .09) * e; r.y -= b * b * 5 * e; r.arm = L(r.arm, -.75, e); r.wep = L(r.wep, .1, e); r.la = L(r.la, .55, e); r.ear += (.18 - b * .25) * e; },
  purl(r, e, t) { const b = Math.abs(wave(t * 6)); r.sq += (-.12 + b * .06) * e; r.y -= b * 4 * e; r.lean -= .05 * e; r.hy += 3 * e; r.arm = L(r.arm, -.85, e); r.wep = L(r.wep, .72, e); r.la = L(r.la, -1.05, e); r.ll += .18 * e; r.rl -= .18 * e; both(r, (.62 + wave(t * 40) * .035) * e); }, // both paws to the needle, on her toes; it is only the ears that are scared
  brass(r, e, t) { const b = wave(t * 3.1); r.sq -= (.09 + b * .025) * e; r.lean += (.07 + b * .03) * e; r.hy += 4 * e; r.head -= .05 * e; r.arm = L(r.arm, -.55, e); r.wep = L(r.wep, 1.05 + b * .06, e); r.la = L(r.la, 1.15 + b * .08, e); r.ll += .42 * e; r.rl -= .42 * e; r.ear -= .12 * e; }, // feet wide, mallet low, one arm out for people to stand behind
  nim(r, e, t) { const b = wave(t * 7); r.sq += (.03 + b * .015) * e; r.lean -= .08 * e; r.head += .1 * e; r.hy += 3 * e; r.la = L(r.la, 1.15 + b * .16, e); r.arm = L(r.arm, -.8, e); r.wep = L(r.wep, .8, e); r.ll += .16 * e; r.rl -= .16 * e; book(r, 9 * e, -8 * e, -.2 * e); }, // book hugged close, one wing half open, looking over the rims
  any(r, e, t) { const b = wave(t * 5); r.sq -= (.06 + b * .02) * e; r.lean += .07 * e; r.arm = L(r.arm, -.7, e); r.ll += .2 * e; r.rl -= .2 * e; }
};
// What acting adds to a pose slides in and out, so a blow that starts from a crouch does not jump.
const EASED = ['arm', 'wep', 'la', 'll', 'rl', 'lean', 'head', 'hy', 'ear', 'tail', 'x', 'y', 'sq'];
function feel(r, id, act, p, t, o) {
  r.lx = r.ly = 0; if (!o.mind) return r; const m = of(id), dt = clamp(now - m.t, 0, .1), old = EASED.map(n => r[n]), add = m.add || (m.add = EASED.map(() => 0)); m.t = now; act_(r, id, act, p, t, o, m, dt);
  const q = Math.min(1, dt * (act === 'dodge' || act === 'fall' ? 60 : 24)); EASED.forEach((n, i) => { let to = r[n] - old[i], d = to - add[i]; if (n === 'wep' && Math.abs(d) > 5) add[i] = to; else add[i] += d * q; r[n] = old[i] + add[i]; }); return shape(r, m, act, o);
}
function act_(r, id, act, p, t, o, m, dt) {
  const M = o.mind, calm = o.calm ? .4 : 1; const go = (k, to, v) => { m[k] += (to - m[k]) * Math.min(1, dt * v); return m[k]; };
  const idle = act === 'idle', run = act === 'run', tired = go('low', M.hp < .3 && M.hp > 0 ? 1 : 0, 3), ready = go('ready', M.foe ? 1 : 0, 7); r.free = idle; m.still = idle && !M.foe && !M.talk ? m.still + dt : 0;
  const f = m.f && now >= m.f.t && now < m.f.t + m.f.long ? m.f : null, swing = act.startsWith('swing') || act === 'shoot' || act === 'cast';
  // Where they look; eyes arrive before the head does.
  const own = act === 'sit' || act === 'hug' || act === 'cheer' || act === 'fall' || act === 'stun', lx = go('lx', own ? 0 : M.any ? M.x : run ? .5 : 0, 13), ly = go('ly', own ? 0 : M.y, 13); r.lx = lx; r.ly = ly; if (idle) r.head += ly * .07 - (lx < 0 ? lx * .05 : 0);
  if (own || act === 'dodge' && p < .84) { if (act === 'dodge') r.mood = id === 'moss' || id === 'purl' ? 'laugh' : 'grit'; return; }
  if (act === 'shiver') { r.mood = 'tired'; r.sweat = now * .9 % 1; return; }
  if (swing) { const B = BLOW[id]; r.mood = p < .22 ? B[0] : p < .64 ? B[1] : f && f.what === 'proud' ? 'proud' : B[2]; r.blink = false; return; }
  if (act === 'hurt') { r.mood = p < .6 ? 'ow' : 'grit'; r.sq -= .1 * bump(clamp(p * 2.4)); return; }
  if (act === 'windup') { r.mood = 'grit'; return; }
  if (act === 'guard') { r.mood = f && f.what === 'proud' ? 'proud' : 'focus'; return; }
  r.mood = ready > .4 ? 'focus' : run ? RUN[id] : 'calm';
  if (idle && ready > .02) (READY[id] || READY.any)(r, ready * (calm < 1 ? .7 : 1), t);
  if (run) { r.lean += .05 * ready; if (ready < .4 && tired < .4) r.head -= .04; }
  // Nothing to do: every seven seconds or so, something small, never two heroes at once.
  if (idle && m.still > 2.5 && PASS[id].length && !f && tired < .3) { const w = (now + { sorrel: 0, kit: 2.4, moss: 4.8, purl: 1.2, brass: 3.6, nim: 6 }[id]) / 7.2, u = w % 1 * 7.2 / 2.1; if (u < 1) { r.blink = false; const was = calm < 1 ? EASED.map(n => r[n]) : null; PASS[id][Math.floor(w) % PASS[id].length](r, u, t); if (was) EASED.forEach((n, i) => { r[n] = L(was[i], r[n], .4); }); } }
  if (tired > .02) { const e = tired * (idle ? 1 : .5), b = wave(t * 7); r.sq += (-.05 + b * .035) * e; r.lean += .13 * e; r.hy += 5 * e; r.head += (.1 + b * .03) * e; r.ear += .28 * e; r.tail -= .3 * e; if (idle) { r.arm = L(r.arm, -.15, e); r.wep = L(r.wep, 1.75, e); } if (tired > .5) { r.mood = 'tired'; r.sweat = now * .8 % 1; } }
  if (M.talk) { r.mood = Math.floor(t * 9) % 3 ? 'happy' : 'calm'; r.la = L(r.la, -1.1 + wave(t * 5) * .35, .8); r.head += wave(t * 4.5) * .05; }
  if (f && BODY[f.what]) { const u = (now - f.t) / f.long, e = clamp(u * 7) * clamp((1 - u) * 5) * (ready > .5 && f.what !== 'shock' ? .55 : 1) * calm; BODY[f.what](r, u, e, t, id); r.blink = false; }
}
// Squash and stretch keep their bulk, and turning round is narrow for a moment.
function shape(r, m, act, o) { if (o.face !== m.face) { m.face = o.face; m.turned = now; } const a = now - m.turned; r.wide = clamp(1 + (1 - r.sq) * .45, .86, 1.24); if (a >= 0 && a < .13 && act !== 'dodge') { const q = 1 - a / .13; r.wide *= 1 - .45 * q * q; r.sq += .05 * q; } return r; }
Object.assign(G, { feel, PASS, BLOW, READY, RUN, FEELING: BODY, give, minds: seen }); Object.assign(root.Art = root.Art || {}, { felt, mind });
})(window);
// ---- a dodge of their own for Sorrel, Kit and Moss, in place of the roll. Off until chosen (ArtGear.tryDodges). Poses only: how far, how fast and how safe a dodge is belongs to world.js.
(function (root) {
'use strict';
const { clamp, wave, bump, inout } = root.ArtKit, { OWN } = root.ArtGear, span = (p, a, b) => clamp((p - a) / (b - a));
const up = (r, mood) => { r.rot = r.roll = 0; r.blink = false; r.mood = mood; };
// Sorrel: a fox's dart. Shield in front, nose to the ground, stretched out long and low with the sword and tail streaming behind, then up again blade first.
OWN.sorrel.tryDodge = (r, p) => { up(r, 'cross'); const k = inout(clamp(p / .2)) * (1 - inout(span(p, .74, 1)) * .8), out = span(p, .74, 1), s = wave(p * 15); r.lean = .95 * k; r.sq = 1 - .1 * k; r.y = -6 * k - 5 * bump(clamp(p / .74)); r.x = 12 * k; r.hy = 3 * k; r.head = -.62 * k; r.ll = 1 * s * k + .2 * k; r.rl = -1 * s * k + .2 * k; r.la = .1 - .9 * k; r.ox = 12 * k; r.oy = -2 * k; r.arm = -.35 + 1.25 * k - 1.3 * bump(out); r.wep = .42 - 2.6 * k + (out > 0 ? .7 * bump(out) : 0); r.tail = 1.05 * k + s * .12; r.ear = -.6 * k; r.cape = 1.3 * k; };
// Kit: feet first, flat on the back and under it, lantern held up out of the wet, then a neat flick upright.
OWN.kit.tryDodge = (r, p) => { up(r, p > .7 ? 'sly' : 'cross'); const k = inout(clamp(p / .2)) * (1 - inout(span(p, .72, 1)) * .85); r.lean = -1.08 * k; r.sq = 1 - .06 * k; r.y = 3 * k; r.x = 14 * k; r.hy = 3 * k; r.head = .72 * k; r.ll = -.75 * k; r.rl = -1.35 * k; r.la = .1 + 1.5 * k; r.arm = -.35 - .55 * k; r.wep = .42 + .5 * k; r.tail = .4 * k + wave(p * 18) * .14; r.ear = .3 * k; r.cape = -.5 * k; };
// Moss: one great frog leap. Up with the legs trailing long, knees round the ears at the top, and flat as a pancake.
OWN.moss.tryDodge = (r, p) => { up(r, p > .84 ? 'happy' : 'awe'); if (p <= .84) { const u = p / .84, h = 4 * u * (1 - u), long = 1 - span(u, .3, .62), tuck = span(u, .3, .62); r.y = -64 * h; r.x = 4 * h; r.sq = 1 + .26 * long * Math.min(1, h * 2) - .16 * tuck * h; r.lean = .5 * long * Math.min(1, h * 2) - .12 * tuck; r.head = -.3 * long; r.hy = -3 * h; r.ll = -1 * long * h + 1.35 * tuck; r.rl = -.7 * long * h - 1.1 * tuck; r.la = .1 - 2.3 * h; r.arm = -.5 - .8 * h; r.wep = .4 - .2 * h; r.ear = .8 * long - 1.3 * tuck; return; } const d = span(p, .84, 1); r.y = 0; r.lean = 0; r.sq = .6 + .3 * d; r.hy = 11 * (1 - d); r.la = 1.3 - .5 * d; r.arm = -.9; r.wep = .6; r.ll = 1 - .6 * d; r.rl = -1 + .6 * d; r.ear = 1.1; };
})(typeof window === 'undefined' ? globalThis : window);

