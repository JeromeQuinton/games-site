// Dares, and the festival you can hold when you like. Rules only; loads in Node. Words come from dares.js, pictures from art-fair.js, drawing from play.js.
(function (root) {
'use strict';
const C = root.Content, { min, max, hypot, atan2, cos, sin, floor, abs, round, PI } = Math, TAU = PI * 2;

// ==== Dares: one small extra thing to try on a trip. see(e) is handed every event; tick() every tenth of a second. ====
const COUNT = {
  sendback: { of: 5, see: (e, S) => e.k === 'parried' && e.u.id === 'sorrel' && S.add(1) }, foxfire3: { of: 3, see: (e, S, W) => S.burst(e, W, 'foxfire', 'sorrel', .7) },
  pockets: { of: 8, see: (e, S) => e.k === 'picked' && S.add(1) }, junk: { of: 6, see: (e, S) => e.k === 'hit' && e.junk && S.add(1) },
  bloom4: { of: 4, see: (e, S, W) => S.burst(e, W, 'bloom', 'moss', .15) }, soaked: { of: 10, tick(S, W) { for (const f of W.foes) if (f.st.wet > 0 && !f.soaked) { f.soaked = true; S.add(1); } } },
  sneeze4: { of: 4, see: (e, S, W) => S.burst(e, W, 'sneeze', 'purl', .15) }, pepper3: { of: 3, see(e, S) { if (e.k === 'sneeze') { S.set.add(e.el); S.to(S.set.size); } } },
  clank2: { of: 3, see: (e, S) => e.k === 'built' && S.add(1) }, overkill: { of: 6, see: (e, S, W) => e.k === 'wall' && W.lead === 'brass' && S.add(1) },
  read4: { of: 4, see: (e, S) => e.k === 'readout' && S.to(e.n) }, hush: { of: 4, see: (e, S, W) => e.k === 'interrupt' && W.lead === 'nim' && S.add(1) },
  untouched: { of: 1, see(e, S) { if (e.k === 'kill') S.kills = (S.kills || 0) + 1; if (e.k === 'ouch' && e.lead) S.hurt = true; }, tick(S, W) { if (W.heat > .06 || W.foes.some(f => f.awake && !f.duel && hypot(f.x - lead(W).x, f.y - lead(W).y) < 11)) return; if (S.kills > 3 && !S.hurt) S.add(1); S.kills = 0; S.hurt = false; } },
  ontime8: { of: 8, see: (e, S) => e.k === 'beat' && S.to(e.n) }, barrel3: { of: 3, see(e, S, W) { if (e.k === 'smash' && /barrel/.test(e.look)) { S.at = W.t; S.got = new Set; } if (S.at && W.t - S.at < .6 && (e.k === 'hit' && e.kind === 'fire' || e.k === 'steam')) S.got.add(e.u || e); }, tick(S, W) { if (!S.at) return; if (W.t - S.at < .6) for (const f of W.foes) if (f.st.wet > 4.4) S.got.add(f); S.to(S.got.size); } },
  counter5: { of: 5, see: (e, S) => e.k === 'counter' && S.add(1) },
};
const lead = W => W.units.find(u => u.id === W.lead);
function dare(id) {
  const D = COUNT[id]; if (!D) return null;
  const S = { id, n: 0, of: D.of, done: false, set: new Set, add(k) { S.to(S.n + k); }, to(n) { if (!S.done && n > S.n) { S.n = min(D.of, n); S.moved = true; if (S.n >= D.of) S.done = true; } },
    burst(e, W, k, who, T) { if (e.k === k) { S.at = W.t; S.got = new Set; } else if (S.at && e.k === 'hit' && e.by === who && W.t - S.at < T && e.u) { S.got.add(e.u); S.to(S.got.size); } },
    see(e, W) { if (!S.done && D.see) D.see(e, S, W); }, tick(W) { if (!S.done && D.tick) D.tick(S, W); } };
  return S;
}
root.Dares = { COUNT, start: dare };

// ==== The festival: three games on one green, each begun by striking its bell. Nobody can be hurt. ====
C.foe({ id: 'skittle', name: 'Skittle', art: 'skittle', hp: 9e5, dmg: 0, speed: 0, size: .3, xp: 0, sight: .01, light: 1.25, blurb: 'Would rather be outside the ring.', attacks: [] });
C.foe({ id: 'bun-baker', name: 'A Neighbour with Buns', art: 'bun-baker', hp: 9e5, dmg: 0, speed: 0, size: .36, xp: 0, sight: .01, heavy: true, blurb: 'Aims for the hat.', attacks: [] });
const RING = { x: 10, y: 6.6, r: 3.3 }, GREEN = { x: 26, y: 6.6, r: 4.6 }, LANE = { x: 9.5, y: 14.5, end: 38 };
const AT = { skittles: { x: 10, y: 10.8, T: 40 }, buns: { x: 26, y: 8.2, T: 40 }, cheese: { x: 6.6, y: 14.5, T: 60 } };
function build(level = 1) {
  const w = 46, h = 19, M = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x < 2 || x > w - 3 || y < 2 || y > h - 3 ? 'T' : '.'));
  for (let x = 13; x < w - 2; x++) M[12][x] = 'f'; for (const x of [22, 23, 34, 35]) M[12][x] = '.'; // a fence between the green and the lane, with two gaps
  const marks = { '@': { start: true }, f: { prop: 'fence', name: '' }, d: { door: 'village', name: 'Back to the village' }, s: { prop: 'stall', name: '' } };
  M[9][17] = '@'; M[9][2] = 'd'; for (const [x, y] of [[15, 3], [18, 3], [35, 4], [39, 5], [40, 8]]) M[y][x] = 's';
  return { id: 'fair', name: ((C.festival || {}).name) || 'The Kindlewick Fair', wide: true, bright: true, fair: true, yard: true, road: false, theme: 'butterbank', level, music: 'fair', goals: [], events: [], marks, map: M.map(r => r.join('')), seed: 11 };
}
Object.defineProperty(C.areas, 'fair', { get: () => build(root.Game ? root.Game.save.level || 1 : 1), enumerable: false, configurable: true });

const words = id => (((C.festival || {}).games || {})[id]) || { name: { skittles: 'Skittles', buns: 'The Bun Fight', cheese: 'The Great Cheese' }[id], start: '' };
function open(W, H) {
  const F = W.fair = { game: null, t: 0, score: 0, bells: {}, out: 0 };
  for (const id in AT) { const b = { kind: 'bell', look: 'fair-bell', id, x: AT[id].x, y: AT[id].y, r: .3, t: 0, m: {}, rung: 0, solid: true, born: W.t }; W.things.push(b); F.bells[id] = b; }
  F.cheese = { kind: 'cheese', look: 'cheese', x: LANE.x, y: LANE.y, r: .62, t: 0, m: {}, solid: true, spin: 0, hit: 0, vx: 0, vy: 0, hurtT: 0 }; W.things.push(F.cheese); W.things.push(F.line = { kind: 'road', look: 'finish', x: LANE.end, y: LANE.y, t: 0, m: {}, hit: 0, r: 0, act: 'idle', face: 1 });
  for (let i = 0; i < 6; i++) pin(W, H, i); for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * .95, f = H.foe(W, 'bun-baker', GREEN.x + cos(a) * GREEN.r, GREEN.y + sin(a) * GREEN.r * .72); f.next = i * .6; f.nth = i; f.at = { x: f.x, y: f.y }; }
  return F;
}
function pin(W, H, i, gold) { for (let k = 0; k < 20; k++) { const a = (i + W.rng()) * TAU / 6, r = W.rng() * 1.5, x = RING.x + cos(a) * r, y = RING.y + sin(a) * r; if (W.foes.some(f => hypot(f.x - x, f.y - y) < .62) || hypot(lead(W).x - x, lead(W).y - y) < .8 && k < 15) continue; const f = H.foe(W, 'skittle', x, y); f.gold = !!gold; f.nth = i; H.say(W, 'poof', { x, y }); return f; } }
function ring(W, H, b) { // a bell has been struck
  const F = W.fair; if (F.game || W.t < (F.again || 0) || W.t - b.born < .3) return; b.rung = 1; Object.assign(F, { game: b.id, t: -1.4, score: 0, run: 0, out: 0, T: AT[b.id].T }); H.say(W, 'fairbell', { id: b.id, x: b.x, y: b.y });
  if (b.id === 'cheese') home(F.cheese); for (const f of W.foes) if (f.at) f.next = .4 + f.nth * .5;
}
const home = c => Object.assign(c, { x: LANE.x, y: LANE.y, vx: 0, vy: 0 });
function knock(W, H, t, by, power) {
  if (t.kind === 'bell') return ring(W, H, t); if (W.t < t.hurtT || W.fair && W.fair.game && W.fair.t < 0) return; t.hurtT = W.t + .18; const F = W.fair, k = power > 2 ? 9.5 : power > 1 ? 6 : 4.4, d = by && by.x != null ? atan2(t.y - by.y, t.x - by.x) : 0, x = cos(d) + .3, y = sin(d) * .8, m = hypot(x, y) || 1;
  t.vx = max(t.vx, 0) * .6 + x / m * k; t.vy = t.vy * .4 + y / m * k; t.hit = 1; H.say(W, 'cheesehit', { x: t.x, y: t.y, k }); if (F && !F.game && W.t > (F.again || 0)) ring(W, H, F.bells.cheese);
}
function point(W, H, n, x, y, why) { const F = W.fair; F.score = max(0, F.score + n); H.say(W, 'fairpoint', { n, x, y, why, score: F.score }); }
function stop(W, H, won = true, why = '') { const F = W.fair, id = F.game, score = id === 'cheese' ? won ? round(F.t * 10) / 10 : 0 : F.score; F.game = null; F.again = W.t + 2; H.say(W, 'fairend', { id, score, won: won && score > 0, why, x: lead(W).x, y: lead(W).y }); }

const PLAY = {
  skittles(W, H, F) {
    if (hypot(lead(W).x - RING.x, lead(W).y - RING.y) > 11) return stop(W, H, F.score > 0);
    for (const f of [...W.foes]) if (f.foe === 'skittle' && !f.dead && hypot(f.x - RING.x, f.y - RING.y) > RING.r) out(W, H, F, f);
  },
  buns(W, H, F, dt) {
    if (hypot(lead(W).x - GREEN.x, lead(W).y - GREEN.y) > 12) return stop(W, H, F.score > 0); const L = lead(W), fast = 1 - .55 * min(1, F.t / 34);
    for (const f of W.foes) if (f.at && !(f.bop > W.t)) { f.dir = atan2(L.y - f.y, L.x - f.x); if ((f.next -= dt) <= 0) { f.next = (2.1 + W.rng() * 1.1) * fast; f.throwing = .45; } if (f.throwing > 0) { f.act = 'windup'; f.actT = .1; f.actD = .5; if ((f.throwing -= dt) <= 0) { f.act = 'shoot'; f.actT = 0; f.actD = .3; const a = f.dir + (W.rng() - .5) * .16, v = 5.4 + F.t * .06; W.shots.push({ side: 'foe', by: f, x: f.x + cos(a) * .5, y: f.y + sin(a) * .5, vx: cos(a) * v, vy: sin(a) * v, t: 2.6, dmg: 1, kind: 'bun', r: .2, a: {} }); H.say(W, 'bunthrow', { x: f.x, y: f.y }); } } }
  },
  cheese(W, H, F) { const c = F.cheese; if (c.x > LANE.end) { H.say(W, 'cheesehome', { x: c.x, y: c.y }); c.vx *= .4; stop(W, H, true); H.later(W, 2.2, () => { if (F.game !== 'cheese') home(c); }); } else if (hypot(lead(W).x - c.x, lead(W).y - c.y) > 16) stop(W, H, false, 'You left the cheese behind.'); },
};
function out(W, H, F, f) {
  f.dead = true; f.gone = .55; f.act = 'fly'; const i = f.nth; if (F.game === 'skittles' && F.t > 0) { F.run = W.t - (F.last ?? -9) < 1.1 ? F.run + 1 : 1; F.last = W.t; point(W, H, (f.gold ? 3 : 1) + min(3, F.run - 1), f.x, f.y, 'skittle'); F.out++; }
  H.later(W, 1.5, () => { if (!W.foes.some(g => g.foe === 'skittle' && !g.dead && g.nth === i)) pin(W, H, i, F.game === 'skittles' && F.out % 7 === 6 && !W.foes.some(g => g.gold && !g.dead)); });
}
function step(W, H, dt) {
  const F = W.fair || open(W, H), L = lead(W), c = F.cheese; W.meter = min(1, W.meter + dt * .03); for (const h of W.units) if (h.side === 'hero') { h.hp = h.max; for (let i = 0; i < 2; i++) if (h.cd[i] > dt * 2) h.cd[i] -= dt; }
  for (const id in F.bells) { const b = F.bells[id]; b.rung = max(0, b.rung - dt * .7); }
  // buns: anything you swing at close by goes straight back where it came from
  const swinging = /^(swing|shoot)/.test(L.act) && L.actT < .24; for (const s of W.shots) if (s.kind === 'bun' && s.t > 0) {
    if (s.side === 'foe') { const d = hypot(s.x - L.x, s.y - L.y); if (d < 1.75 && swinging && s.by || d < .8 && L.guardT > 0) { const a = s.by ? atan2(s.by.y - s.y, s.by.x - s.x) : L.dir; L.dir = a; s.side = 'back'; s.vx = cos(a) * 14; s.vy = sin(a) * 14; s.t = 1; H.say(W, 'bunback', { x: s.x, y: s.y }); } else if (d < L.r + s.r + .1 && L.dash <= 0) { s.t = 0; if (F.game === 'buns') point(W, H, -1, L.x, L.y, 'bun'); H.say(W, 'bunhit', { x: L.x, y: L.y }); } else if (d < 1 && L.dash > 0) s.side = 'past'; }
    else if (s.side === 'back') for (const f of W.foes) if (f.at && hypot(f.x - s.x, f.y - s.y) < f.r + .35) { s.t = 0; bop(W, H, F, f, 2); break; } }
  for (const f of W.foes) { f.awake = true; f.want = [0, 0]; if (f.hp < f.max) { f.hp = f.max; if (f.at) bop(W, H, F, f, 1); } if (f.at) { f.x += (f.at.x - f.x) * min(1, dt * 6); f.y += (f.at.y - f.y) * min(1, dt * 6); if (f.bop > W.t) { f.act = 'stun'; f.throwing = 0; } } else if (F.game !== 'skittles' && hypot(f.x - RING.x, f.y - RING.y) > RING.r) out(W, H, F, f); }
  // the cheese rolls, slows, and slides back a little: the lane goes uphill
  if (c) { c.hit = max(0, c.hit - dt * 5); c.vx -= dt * (c.x > LANE.x ? 2.4 : 0); const q = Math.exp(-dt * 1.35); c.vx *= q; c.vy *= Math.exp(-dt * 1.6); if (c.x <= LANE.x && c.vx < 0) c.vx = 0; const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt; if (H.solid(W, nx + Math.sign(c.vx) * c.r, c.y)) c.vx *= -.5; else c.x = nx; if (ny < 13.4 || ny > 15.6) c.vy *= -.6; else c.y = ny; c.spin += c.vx * dt / c.r; const v = hypot(c.vx, c.vy); if (v > .8 && (c.say = (c.say || 0) - dt) <= 0) { c.say = .4; H.say(W, 'cheeseroll', { x: c.x, y: c.y, v }); }
    if (F.game !== 'cheese' && F.t >= 0 && !F.game && c.x > LANE.x + .1 && W.t > (F.again || 0)) home(c); }
  if (!F.game) { W.task = ''; W.aim = null; return; } const was = F.t; F.t += dt; if (was < 0 && F.t >= 0) H.say(W, 'fairgo', { id: F.game }); if (F.t < 0) return; F.press = min(1, F.t / F.T);
  W.aim = F.game === 'cheese' ? hypot(c.x - L.x, c.y - L.y) < 2.6 ? F.line : c : null; PLAY[F.game](W, H, F, dt); if (F.game && F.t >= F.T) stop(W, H, F.game !== 'cheese' && F.score > 0, 'Time’s up.');
}
function bop(W, H, F, f, n) { if (f.bop > W.t) return; f.bop = W.t + (n > 1 ? 1.9 : 2.6); H.say(W, 'bunbop', { x: f.x, y: f.y, n }); if (F.game === 'buns' && F.t > 0) point(W, H, n, f.x, f.y, 'baker'); }
const left = F => F.game === 'cheese' ? `${max(0, F.t).toFixed(1)} of ${F.T} s` : `${max(0, Math.ceil(F.T - max(0, F.t)))} s`;
root.Fair = { build, step, knock, words, left, AT, RING, GREEN, LANE };
if (typeof module !== 'undefined') module.exports = root.Fair;
})(typeof window === 'undefined' ? globalThis : window);
