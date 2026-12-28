// Deep Wood gifts that change how you fight. Rules only; loads in Node. The gifts themselves (names, words, prices) are in deep.js, the drawings in art-ways.js.
// world.js calls these through ways(W, u, 'name', ...), and only for the hero you steer. K is world.js's own toolbox. What a gift remembers lives in W.way, so it stays when you swap hero.
// To play.js: zones 'wayShadow', 'wayEgg', 'wayStick', the event 'way' { id, x, y, ... } and W.way { foe, foeT, owe, stale, pull, ready }.
(function (root) {
'use strict';
const { cos, sin, atan2, hypot, min, max } = Math, PI = Math.PI;
const NUM = {
  shadow: { t: 3, blows: 3, k: .8, reach: 2.6, slow: 1.6 }, marbles: { k: 2.3, back: .9, stun: .8 }, band: { every: 4, r: 2.6, k: 1.2, off: .75 }, scarf: { r: 4.5, pull: 24 },
  egg: { every: 7, fuse: 3.2, r: 2.3, k: 4, self: .12, near: 1.5, kick: 11, dash: 16 }, chairs: { r: 2.4, k: 2.2, gap: 1.5, sit: 8, stale: .7 }, grudge: { t: 6, back: .2, cap: .5 },
  stick: { far: 5.5, v: 12, k: 1.1, r: .55, near: 1.1, slow: .71, fast: 3 }, springs: { r: 1.8, k: 1.6, again: .55 }, spoon: { cost: 8, gap: .5 },
};
const power = u => u.kit.power * u.H.power, w = W => W.way || (W.way = { foe: null, foeT: 0, owe: 0, stale: false, sat: 0, eggT: 2.5, dodgeT: -9, chairT: -9, spoonT: -9, ready: false, pull: false });
const tell = (W, K, id, p, o) => K.say(W, 'way', { id, x: p.x, y: p.y, ...o });
const thump = (W, K, u, r, k, o = {}) => { const x = u.x, y = u.y, P = power(u); K.area(W, x, y, r, f => { K.hurt(W, f, P * k, u, { full: true, heavy: true, quiet: true }); if (f.dead) return; K.shove(W, f, atan2(f.y - y, f.x - x), o.v || 7, u); if (o.stun) K.stun(W, f, o.stun); }); K.strikeThings(W, x, y, r * .7, u); };
const back = (W, K, u, n) => { n = min(u.max - u.hp, Math.round(n)); if (n > 0 && !u.down) { u.hp += n; K.say(W, 'heal', { u, x: u.x, y: u.y, n }); } };
const eggs = W => W.zones.filter(z => z.kind === 'wayEgg' && z.t > 0);
function kick(W, K, u, dir, v) { for (const z of eggs(W)) if (K.dist(z, u) < NUM.egg.near) { z.vx = cos(dir) * v; z.vy = sin(dir) * v; z.kicked = true; z.safe = W.t + .12; tell(W, K, 'kick', z); return true; } return false; }

const Ways = {
  NUM,
  IDS: ['wayShadow', 'wayMarbles', 'wayBand', 'wayScarf', 'wayEgg', 'wayChairs', 'wayGrudge', 'wayStick', 'waySprings', 'waySpoon'],
  any(u) { if (u.wayOf !== u.knack) { u.wayOf = u.knack; u.wayAny = Ways.IDS.some(k => u.knack[k]); } return u.wayAny; },

  // how much harder or softer this blow lands
  k(W, K, u, o) { let k = 1; if (u.knack.wayBand && !o.good && !o.heavy && !o.open) k *= NUM.band.off; if (u.knack.wayChairs && w(W).stale) k *= NUM.chairs.stale; return k; },
  struck(W, K, u, { good, heavy }) {
    const N = u.knack, S = w(W), hit = u.actD * .3;
    if (N.wayBand && good && u.beats % NUM.band.every === 0) K.later(W, hit, () => { if (u.down) return; const B = NUM.band; tell(W, K, 'band', u, { r: B.r }); thump(W, K, u, B.r, B.k, { stun: .4, v: 6 }); });
    if (N.wayShadow) { const z = W.zones.find(z => z.kind === 'wayShadow' && z.left > 0); if (z) { z.left--; K.later(W, .16, () => Ways.copy(W, K, u, z, heavy)); } }
    if (N.wayStick && heavy) { S.ready = false; W.zones = W.zones.filter(z => z.kind !== 'wayStick'); W.zones.push({ kind: 'wayStick', x: u.x + cos(u.dir) * .5, y: u.y + sin(u.dir) * .5, home: { x: u.x, y: u.y }, dir: u.dir, r: NUM.stick.r, t: 3, went: 0, back: false, spin: 0, hit: new Set, by: u }); tell(W, K, 'throw', u); }
    if (N.wayEgg) kick(W, K, u, u.dir, NUM.egg.kick);
  },
  copy(W, K, u, z, heavy) { // the shadow does what you just did, where it stands
    if (z.t <= 0 || u.down) return; const S = NUM.shadow, shot = u.H.shot, far = shot || S.reach; let f = null, m = 1e9; for (const g of W.foes) { const d = K.dist(g, z) - g.r; if (d < far && d < m && K.clear(W, z, g)) { m = d; f = g; } }
    z.act = u.act; z.actT = W.t; if (!f) { if (z.left <= 0) z.t = min(z.t, .3); return; } z.dir = atan2(f.y - z.y, f.x - z.x); const P = power(u) * S.k * (heavy ? 2.4 : 1.1); tell(W, K, 'copy', z, { dir: z.dir, r: shot ? 0 : 1.5, heavy });
    if (shot) W.shots.push({ side: 'hero', by: u, x: z.x + cos(z.dir) * .4, y: z.y + sin(z.dir) * .4, vx: cos(z.dir) * 13, vy: sin(z.dir) * 13, t: 1, dmg: P, kind: u.id === 'purl' ? 'glass' : 'pebble', r: .16, big: !!heavy, how: { quiet: true, full: true, loose: true }, through: null, knack() { } });
    else K.area(W, z.x, z.y, far, g => { if (g === f || Math.abs(K.turn(z.dir, atan2(g.y - z.y, g.x - z.x))) < .7) { K.hurt(W, g, P, u, { full: true, quiet: true, heavy: !!heavy }); if (!g.dead) K.shove(W, g, z.dir, 2, u); } });
    if (z.left <= 0) z.t = min(z.t, .35);
  },
  wind(W, K, u) { return u.knack.wayStick ? NUM.stick.slow * (w(W).ready ? NUM.stick.fast : 1) : 1; },
  dodged(W, K, u, dx, dy) {
    const N = u.knack, S = w(W), dir = atan2(dy, dx);
    if (N.wayShadow) { u.dashCd *= NUM.shadow.slow; W.zones = W.zones.filter(z => z.kind !== 'wayShadow'); W.zones.push({ kind: 'wayShadow', x: u.x, y: u.y, r: .4, t: NUM.shadow.t, left: NUM.shadow.blows, who: u.id, dir, by: u, act: 'idle', actT: W.t }); }
    if (N.waySprings) { if (W.t - S.dodgeT < NUM.springs.again) { S.dodgeT = -9; K.later(W, .2, () => { if (u.down) return; tell(W, K, 'spring', u, { r: NUM.springs.r }); thump(W, K, u, NUM.springs.r, NUM.springs.k, { stun: .35 }); }); } else S.dodgeT = W.t + u.dashCd; }
    if (N.wayEgg) kick(W, K, u, dir, NUM.egg.dash);
  },
  // somebody flying (f) meets somebody standing (g)
  clack(W, K, u, f, g) { if (g.clackT > W.t || f.clackT > W.t) return; const M = NUM.marbles, P = power(u); g.clackT = f.clackT = W.t + .3; tell(W, K, 'clack', g); K.hurt(W, g, P * M.k, u, { full: true, heavy: true, quiet: true }); if (!g.dead) K.stun(W, g, M.stun); if (!f.dead) K.hurt(W, f, P * M.back, u, { full: true, quiet: true }); },
  arrive(W, K, u) { if (!u.knack.wayChairs) return; const S = w(W), C = NUM.chairs; S.sat = 0; S.stale = false; if (W.t - S.chairT < C.gap) return; S.chairT = W.t; tell(W, K, 'chairs', u, { r: C.r }); thump(W, K, u, C.r, C.k, { stun: .7, v: 9 }); },
  stung(W, K, u, by, n) { if (!u.knack.wayGrudge || !by || by.side !== 'foe' || by.dead) return; const S = w(W); if (S.foe !== by) tell(W, K, 'grudge', by); S.foe = by; S.foeT = W.t + NUM.grudge.t; S.owe = min(u.max * NUM.grudge.cap, S.owe + n); },
  hits(W, K, u, f) { const S = w(W); if (!u.knack.wayGrudge || S.foe !== f || S.foeT < W.t || S.owe < 1) return; const n = max(1, S.owe * NUM.grudge.back); S.owe -= n; back(W, K, u, n); },
  beaten(W, K, u, f) { const S = w(W); if (!u.knack.wayGrudge || S.foe !== f) return; if (S.foeT > W.t) { tell(W, K, 'settled', f); back(W, K, u, S.owe); } S.foe = null; S.owe = 0; },
  hurry(W, K, u) { const S = w(W), n = Math.round(u.max / NUM.spoon.cost); if (!u.knack.waySpoon || W.t - S.spoonT < NUM.spoon.gap || u.hp <= n) return false; S.spoonT = W.t; u.hp -= n; u.flash = 1; tell(W, K, 'spoon', u, { n }); return true; },
  // May the button be pressed before the skill is ready? play.js asks, so the press isn't thrown away.
  hasty(u) { return !!(u && u.knack && u.knack.waySpoon && u.hp > Math.round(u.max / NUM.spoon.cost)); },
  step(W, K, u, dt) {
    const N = u.knack, S = w(W), fight = W.heat > .06 && !u.down;
    if (S.foe && (S.foe.dead || S.foeT < W.t)) { S.foe = null; S.owe = 0; }
    S.pull = !!(N.wayScarf && u.charge > .12); if (S.pull) for (const f of W.foes) { const d = K.dist(f, u); if (d > NUM.scarf.r || d < u.r + f.r + .35 || f.guardian || f.st.held > 0 || f.under > .4 || !K.clear(W, u, f)) continue; const a = atan2(u.y - f.y, u.x - f.x), v = NUM.scarf.pull * dt * (f.heavy ? .4 : f.elite ? .6 : 1); f.kx += cos(a) * v; f.ky += sin(a) * v; f.pushed = null; f.awake = true; if (!f.elite && !f.heavy && f.st.sleep > 0) f.st.sleep = 0; }
    if (N.wayChairs && K.standing(W).length > 1) { if (fight) S.sat += dt; const now = S.sat > NUM.chairs.sit; if (now && !S.stale) tell(W, K, 'stale', u); S.stale = now; } else S.stale = false;
    if (N.wayEgg && fight && !eggs(W).length && (S.eggT -= dt) <= 0) { S.eggT = NUM.egg.every - NUM.egg.fuse; let p = u; for (const a of [PI / 2, -PI / 2, 0, PI]) { const q = { x: u.x + cos(u.dir + a) * 1.1, y: u.y + sin(u.dir + a) * 1.1 }; if (!K.solid(W, q.x, q.y)) { p = q; break; } } const z = { kind: 'wayEgg', x: p.x, y: p.y, vx: 0, vy: 0, r: .3, t: NUM.egg.fuse, max: NUM.egg.fuse, spin: 0, by: u }; z.end = () => Ways.bang(W, K, z); W.zones.push(z); tell(W, K, 'egg', z); }
  },
  bang(W, K, z) { const E = NUM.egg, L = K.lead(W), P = power(L); K.say(W, 'boom', { x: z.x, y: z.y, r: E.r, egg: true }); K.area(W, z.x, z.y, E.r, f => { K.hurt(W, f, K.one(f, P * E.k) / (f.guardian ? 2 : 1), L, { full: true, heavy: true, quiet: true }); if (!f.dead) { K.shove(W, f, atan2(f.y - z.y, f.x - z.x), 9, L); K.stun(W, f, .5); } }); K.strikeThings(W, z.x, z.y, 1.4, L, null, 3); if (!L.down && K.dist(L, z) < E.r) K.hurt(W, L, L.max * E.self, null, {}); },
  ZONE: {
    wayShadow() { },
    wayEgg(W, K, z, dt) { if (z.vx || z.vy) { const nx = z.x + z.vx * dt, ny = z.y + z.vy * dt; if (K.solid(W, nx, z.y)) z.vx *= -.6; else z.x = nx; if (K.solid(W, z.x, ny)) z.vy *= -.6; else z.y = ny; const f = Math.exp(-dt * 1.3); z.vx *= f; z.vy *= f; z.spin += hypot(z.vx, z.vy) * dt * 2.4; } if (z.kicked && z.t > 0 && W.foes.some(f => !(f.under > .4) && K.dist(f, z) < f.r + z.r + .1)) z.t = 0; },
    wayStick(W, K, z, dt) { const S = NUM.stick, v = S.v * dt, L = K.lead(W); z.spin += dt * 16;
      if (!z.back) { const x = z.x + cos(z.dir) * v, y = z.y + sin(z.dir) * v; z.went += v; if (z.went > S.far || K.solid(W, x, y)) { z.back = true; z.hit.clear(); } else { z.x = x; z.y = y; } }
      else { const d = hypot(z.home.x - z.x, z.home.y - z.y), a = atan2(z.home.y - z.y, z.home.x - z.x); z.x += cos(a) * min(d, v); z.y += sin(a) * min(d, v); if (z.t > 0 && !L.down && K.dist(L, z) < S.near) { z.t = 0; w(W).ready = true; tell(W, K, 'catch', L); return; } if (d < .15) z.t = min(z.t, .25); }
      for (const f of [...W.foes]) if (!z.hit.has(f) && !(f.under > .4) && K.dist(f, z) < f.r + z.r) { z.hit.add(f); K.hurt(W, f, power(z.by) * S.k, z.by, { full: true, quiet: true }); if (!f.dead) K.shove(W, f, z.back ? atan2(z.home.y - z.y, z.home.x - z.x) : z.dir, 2.5, z.by); } },
  },
};
root.Ways = Ways; if (typeof module !== 'undefined') module.exports = Ways;
})(typeof window === 'undefined' ? globalThis : window);
