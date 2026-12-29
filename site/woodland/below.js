// Further down the Deep Wood, a depth can have a rule of its own, told in a few words as you arrive. Rules only; loads in Node. art-below.js draws them.
// Deep.area puts the ids on the area (`below: ['cloud']`); world.js calls begin, step, marks, fell, held, still, edge and leave, and only when an area has some.
// Everything here uses its own chance, so a map and its fights are otherwise laid out exactly as they were.
(function (root) {
'use strict';
const { min, max, abs, hypot, cos, sin, atan2, floor, PI } = Math, TAU = PI * 2;
const RULES = {
  cloud: { name: 'A Cloud Has Taken to You', line: 'The lightning follows you. Lead it to somebody else.' },
  jars: { name: 'They Go Off', line: 'Everyone you beat goes off with a bang. Stand clear.' },
  wind: { name: 'The Wind Has Opinions', line: 'It shoves everybody, the small ones furthest.' },
  pairs: { name: 'Neither Goes Home Alone', line: 'Two on one ribbon get up again, unless both are down.' },
  spot: { name: 'The Good Spot', line: 'Whoever stands in the light hits much harder. Anybody.' },
  shy: { name: 'Not While You’re Looking', line: 'The small ones freeze, and toughen, while you watch. Mind your back.' },
};
const NUM = {
  cloud: { every: 6, come: 1.15, set: .6, r: 1.45, speed: 3.3, hero: .85, foe: .4, big: .1 }, // hero: times what an ordinary foe's blow does; foe and big: share of their full health
  jars: { wait: 1.15, r: 1.25, wide: 1.8, hero: .5, foe: .3, big: .06, again: .6 },
  wind: { every: 8, come: 1.4, blow: 1.7, hero: 13, foe: 27, elite: 14, heavy: 6 },
  pairs: { nap: 5, up: .4, times: 2, most: 5 },
  spot: { every: 11, warm: 1.2, r: 1.75, more: 1.5 },
  shy: { see: 7.5, arc: 1, less: .7 },
};
const N = NUM, lead = W => W.units.find(u => u.id === W.lead), has = (W, id) => !!W.below && W.below.ids.includes(id), turn = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const chance = B => (B.seed = B.seed * 16807 % 2147483647) / 2147483647, small = f => !f.elite && !f.guardian && !f.heavy;

function begin(W, K) {
  const ids = (W.area.below || []).filter(id => RULES[id]); if (!ids.length) return; let s = 7; for (const c of W.area.map.join('')) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const hits = W.foes.filter(f => !f.elite && !f.guardian).map(f => f.dmg).sort((a, b) => a - b), B = W.below = { ids, seed: s || 7, dmg: hits[hits.length >> 1] || 6 * W.scale };
  if (has(W, 'cloud')) B.cloud = { x: W.start.x, y: W.start.y - 2, phase: 'idle', t: 2.5, k: 0 };
  if (has(W, 'jars')) B.jars = [];
  if (has(W, 'wind')) B.wind = { phase: 'calm', t: 4, k: 0, dir: 0 };
  if (has(W, 'spot')) B.spot = null;
  if (has(W, 'pairs')) { const groups = new Map; for (const f of W.foes) if (!f.elite && !f.guardian && !f.D.twin && !f.D.thief && f.pack != null) groups.set(f.pack, [...(groups.get(f.pack) || []), f]); let n = 0; for (const l of [...groups.values()].filter(l => l.length > 2)) { if (n >= N.pairs.most) break; l.sort((a, b) => b.max - a.max || (a.id < b.id ? -1 : 1)); const [a, b] = l; a.bond = b; b.bond = a; a.ribbon = b.ribbon = n++; a.ups = b.ups = 0; } }
}

function step(W, K, dt) { const B = W.below, L = lead(W); if (!B || W.over || !L) return;
  const near = W.foes.filter(f => f.awake && !(f.nap > W.t) && hypot(f.x - L.x, f.y - L.y) < 9), on = near.length > 0;
  if (B.cloud) cloud(W, K, B.cloud, L, on, dt); if (B.jars && B.jars.length) jars(W, K, B, dt); if (B.wind) wind(W, K, B, L, on, dt); if (has(W, 'spot')) spot(W, K, B, L, on, dt); if (has(W, 'pairs')) pairs(W, K);
  if (has(W, 'shy')) for (const f of W.foes) if (small(f)) { const seen = f.awake && !L.down && watched(L, f); if (seen && !f.seen && !(f.plan && !f.plan.done)) K.say(W, 'peek', { u: f, x: f.x, y: f.y }); f.seen = seen; }
}
const watched = (L, f) => { const d = hypot(f.x - L.x, f.y - L.y); return d < N.shy.see && (d < .3 || abs(turn(L.dir, atan2(f.y - L.y, f.x - L.x))) < N.shy.arc); };

// Follows you a little slower than you walk, stops, and strikes where it stopped.
function cloud(W, K, c, L, on, dt) { const q = N.cloud; c.t -= dt; const chase = v => { const dx = L.x - c.x, dy = L.y - c.y, d = hypot(dx, dy); if (d > .02) { const s = min(d, v * dt); c.x += dx / d * s; c.y += dy / d * s; } };
  if (c.phase === 'idle') { c.k = 0; const d = hypot(L.x - c.x, L.y - c.y); if (d > 1.2) chase(d > 5 ? 9 : 2.4); if (c.t <= 0 && on && d < 3) { c.phase = 'follow'; c.t = q.come; K.say(W, 'cloudcome', { x: c.x, y: c.y }); } else if (c.t < 0) c.t = 0; }
  else if (c.phase === 'follow') { chase(q.speed); c.k = .6 * (1 - c.t / q.come); if (c.t <= 0) { c.phase = 'set'; c.t = q.set; K.say(W, 'cloudset', { x: c.x, y: c.y }); } }
  else { c.k = .6 + .4 * (1 - c.t / q.set); if (c.t <= 0) { strike(W, K, c, q.r, q, 1); K.say(W, 'strike', { x: c.x, y: c.y, r: q.r }); c.phase = 'idle'; c.t = q.every - q.come - q.set; c.k = 0; } }
}
// Hurts everybody in the circle: people by as much as an ordinary foe's blow, foes by a share of their health.
function strike(W, K, at, r, q, stuns) { const B = W.below; for (const u of [...W.units]) { if (u.dead || u.down || hypot(u.x - at.x, u.y - at.y) >= r + (u.side === 'hero' ? 0 : u.r * .5)) continue;
  if (u.side === 'hero') { if (q.again && u.bangT > W.t) continue; if (K.hurt(W, u, B.dmg * q.hero, null, {}) > 0) u.bangT = W.t + (q.again || 0); }
  else if (!(u.nap > W.t) && !(u.under > .4)) { K.hurt(W, u, u.max * (u.guardian ? 0 : u.elite ? q.big : q.foe), null, { heavy: true, how: 'friend' }); if (stuns && !u.dead) K.stun(W, u, .8); else if (!u.dead) K.shove(W, u, atan2(u.y - at.y, u.x - at.x) || 0, 5, null); } } }

function fell(W, K, u) { const B = W.below; if (!B || !B.jars || u.guardian) return; const wide = u.elite || u.heavy; B.jars.push({ x: u.x, y: u.y, r: wide ? N.jars.wide : N.jars.r, at: W.t + N.jars.wait, from: W.t }); K.say(W, 'fizz', { x: u.x, y: u.y }); }
function jars(W, K, B, dt) { const now = B.jars.filter(j => j.at <= W.t); if (!now.length) return; B.jars = B.jars.filter(j => j.at > W.t); for (const j of now) { K.say(W, 'jarpop', { x: j.x, y: j.y, r: j.r }); strike(W, K, j, j.r, N.jars, 0); } }

// It never blows a foe into water: only somebody's shove does that.
const wet = (W, K, u, a) => [0, .6, 1.2, 1.8].some(d => [-.6, 0, .6].some(e => K.tile(W, u.x + cos(a) * d - sin(a) * e, u.y + sin(a) * d + cos(a) * e) === 'W'));
function wind(W, K, B, L, on, dt) { const w = B.wind, q = N.wind; w.t -= dt;
  if (w.phase === 'calm') { w.k = 0; if (w.t <= 0) { if (!on) { w.t = .5; return; } w.phase = 'coming'; w.t = q.come; w.dir = floor(chance(B) * 4) * PI / 2; K.say(W, 'windcome', { dir: w.dir }); } }
  else if (w.phase === 'coming') { w.k = 1 - w.t / q.come; if (w.t <= 0) { w.phase = 'blow'; w.t = q.blow; K.say(W, 'windblow', { dir: w.dir }); } }
  else { w.k = min(1, (q.blow - w.t) * 5, w.t * 3); const x = cos(w.dir) * w.k * dt, y = sin(w.dir) * w.k * dt;
    for (const u of W.units) { if (u.dead || u.down || u.fly || u.dash > 0 || u.guardian || u.nap > W.t || u.side === 'foe' && (!u.awake || u.plan || hypot(u.x - L.x, u.y - L.y) > 10)) continue; if (u.side === 'foe' && wet(W, K, u, w.dir)) { if (!u.pushed) { u.kx *= .7; u.ky *= .7; } continue; } const ice = K.tile(W, u.x, u.y) === 'i' ? .25 : 1, v = ice * (u.side === 'hero' ? (u.brace > 0 || u.guardT > 0 ? 0 : q.hero) : u.heavy ? q.heavy : u.elite ? q.elite : q.foe); u.kx += x * v; u.ky += y * v; }
    if (w.t <= 0) { w.phase = 'calm'; w.t = q.every - q.come - q.blow; w.k = 0; } }
}

// One of a pair that is beaten sits down for a while. If the other is beaten in that time both are done; if not, it gets up.
function held(W, K, u, o_) { if (!u.bond || u.bond.dead || u.letGo) return false; const o = u.bond; if (o.nap > W.t) { u.letGo = o.letGo = true; o.nap = 0; K.say(W, 'bothdown', { x: (u.x + o.x) / 2, y: (u.y + o.y) / 2 }); o.hp = 0; K.later(W, 0, () => { if (!o.dead) K.beat(W, o, lead(W)); }); return false; }
  if (o_.how === 'water' || u.ups >= N.pairs.times) return false; u.ups++; u.hp = 1; u.nap = W.t + N.pairs.nap; u.napFrom = W.t; u.plan = null; u.st = {}; u.kx *= .3; u.ky *= .3; u.act = 'stun'; K.say(W, 'sitdown', { u, x: u.x, y: u.y }); return true; }
function pairs(W, K) { for (const f of W.foes) if (f.napFrom != null && f.nap <= W.t && !f.letGo) { f.napFrom = null; f.nap = 0; f.hp = Math.round(f.max * N.pairs.up); f.rest = .8; f.awake = true; K.say(W, 'getup', { u: f, x: f.x, y: f.y }); } }

// A patch of light near the fight. It warms up, stays a while, and moves on.
function spot(W, K, B, L, on, dt) { const q = N.spot, s = B.spot; if (s) { s.t -= dt; s.k = min(1, (q.every - s.t) / q.warm, max(0, s.t / .6)); if (s.t > 0) return; B.spot = null; } if (!on) return;
  for (let i = 0; i < 24; i++) { const a = chance(B) * TAU, d = 1.8 + chance(B) * 2.4, x = L.x + cos(a) * d, y = L.y + sin(a) * d; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => K.solid(W, x + i, y + j)) || K.tile(W, x, y) === 'W') continue; B.spot = { x, y, r: q.r, t: q.every, k: 0 }; K.say(W, 'spotlit', { x, y }); return; } }
const lit = (W, u) => { const s = W.below && W.below.spot; return !!s && s.k >= .99 && !!u && hypot(u.x - s.x, u.y - s.y) < s.r; };
// How much more or less a blow does.
function edge(W, u, by, o) { let k = 1; if (by && by.side && by.side !== u.side && lit(W, by)) k *= N.spot.more; if (u.seen && u.side === 'foe' && has(W, 'shy') && by && by.kit) k *= N.shy.less; return k; }
const still = (W, f) => f.nap > W.t || !!f.seen && !f.carry && has(W, 'shy') && small(f);

// The ground that is about to hurt, in the same shape as every other mark.
const BOLT = { do: 'bolt' }, POP = { do: 'jar' };
function marks(W, out) { const B = W.below, c = B.cloud, by = (x, y) => ({ x, y, r: .3, id: 'below', type: 'below', D: {}, awake: true, side: 'foe' }); if (c && c.phase !== 'idle') out.push({ f: by(c.x, c.y), a: BOLT, shape: 'circle', x: c.x, y: c.y, r: N.cloud.r, k: c.k, live: false }); if (B.jars) for (const j of B.jars) out.push({ f: by(j.x, j.y), a: POP, shape: 'circle', x: j.x, y: j.y, r: j.r, k: min(1, (W.t - j.from) / (j.at - j.from)), live: false }); }
// Which way a friend you aren't steering should step to be off all that, or null.
function leave(W, u) { const l = []; marks(W, l); let x = 0, y = 0; for (const d of l) { const dx = u.x - d.x, dy = u.y - d.y, q = hypot(dx, dy) || .01; if (q < d.r + .3) { x += dx / q || .7; y += dy / q; } } return x || y ? atan2(y, x) : null; }

// Which rules a depth has: one new one at a time down to depth 18, then a few again, and from depth 21 two together (never the cloud with the jars, which was too much). Dealt by the run's seed. Some depths have none, and neither do guardians'.
const FIRST = [8, 9, 11, 13, 16, 18];
function of(run, deal) { const d = run.depth; if (run.day || d < 8 || d % 5 === 0) return []; const at = i => deal(Object.keys(RULES), floor(run.seed) * 13 + 9, i), i = FIRST.indexOf(d); if (i >= 0) return [at(i)]; if (d === 14) return [at(0)]; if (d === 19) return [at(2)]; if (d > 20 && d % 5 !== 2) { const n = d - 21, a = at(6 + n), b = at(7 + n); const c = a === b || a + b === 'cloudjars' || a + b === 'jarscloud' ? 'wind' : b; return [a, c === a ? 'shy' : c]; } return []; }
root.Below = { RULES, NUM, FIRST, of, begin, step, marks, fell, held, still, edge, leave, lit, has };
if (typeof module !== 'undefined') module.exports = root.Below;
})(typeof window === 'undefined' ? globalThis : window);
