// Finishers: one enormous, ridiculous last blow for each hero. Rules only, no drawing, so it also runs in Node.
// A strong foe that has lost its balance, or is nearly beaten, stands there swaying for a few seconds. Tap Strike beside it and the fight holds its breath while the finisher plays.
// world.js calls: hold() where harm is dealt, ripen() when a foe loses its balance, hands() from the button and step() first thing every step. K is the world's own tools.
(function (root) {
'use strict';
const { hypot, min, max, atan2, cos, sin } = Math;
// low: the share of its health at which a strong foe starts to sway. sway: how long it does. reach: how near you must be. crowd: how far the finisher reaches the others. harm: what they take, in the hero's own blows.
const NUM = { low: .25, sway: 8, reach: 6.5, crowd: 4.6, harm: 4, rest: 120, fresh: 25, hurry: 2.6, least: .55 };
// T: how long it lasts. beats: the sounds, and what happens to the world, by name. 'hit' is when the foe is beaten and 'crowd' when the others are caught.
const SHOW = {
  sorrel: { name: 'Sunny side down', T: 3.1, beats: [[.12, 'throw'], [.62, 'rise'], [1.62, 'hit'], [1.66, 'crowd'], [2.5, 'catch']] },
  kit: { name: 'Everything must go', T: 3.7, beats: [[.12, 'vanish'], [.36, 'nick1'], [.62, 'nick2'], [.88, 'nick3'], [1.12, 'nick4'], [1.5, 'shiver'], [2.02, 'whistle'], [2.5, 'hit'], [2.54, 'crowd'], [2.86, 'last']] },
  moss: { name: 'Meet Gerald', T: 3.6, beats: [[.1, 'drip'], [.42, 'rise'], [1.12, 'gulp'], [1.72, 'churn'], [2.36, 'hit'], [2.46, 'crowd'], [2.95, 'pat']] },
  purl: { name: 'Bless you', T: 3.5, beats: [[.12, 'ah1'], [.62, 'ah2'], [1.12, 'ah3'], [1.95, 'hit'], [2.02, 'crowd'], [2.8, 'pop']] },
  brass: { name: 'Best foot forward', T: 3.7, beats: [[.1, 'plan'], [.42, 'clank1'], [.66, 'clank2'], [.9, 'clank3'], [1.2, 'wind'], [1.72, 'crowd'], [1.72, 'boot'], [2.72, 'hit'], [2.98, 'twinkle']] },
  nim: { name: 'Happily never after', T: 3.7, beats: [[.1, 'open'], [.66, 'write'], [1.7, 'hit'], [1.74, 'crowd'], [2.2, 'stamp'], [2.72, 'birds']] },
};
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
const strong = f => !(f.under > 0) && !!f.elite && !f.guardian && !f.dead && !f.duel && !f.feud;
const on = W => !W.auto && !W.duel && !W.yard && !W.area.fair && !W.area.ride && !!SHOW[W.lead];
const ripe = f => f.ripe > 0 && !f.dead;

// One at a time, and then a rest, so that the joke stays fresh. A hero whose finisher has never been seen (W.finNew, from play.js) waits far less.
const rested = (W, f) => !W.foes.some(g => g !== f && ripe(g)) && (W.finDone === undefined || W.t - W.finDone >= (W.finNew && W.finNew(W.lead) ? NUM.fresh : NUM.rest));
function ripen(W, K, f, t) { if (!strong(f) || !on(W) || !(f.ripe > 0) && !rested(W, f)) return; const fresh = !(f.ripe > 0); f.ripe = max(f.ripe || 0, t); f.plan = null; if (fresh) K.say(W, 'finripe', { u: f, x: f.x, y: f.y }); }
// How much harm gets through. The blow that would take a strong foe past the line leaves it swaying instead, once; while it sways nobody can take the last of it, so the finisher is yours if you want it.
function hold(W, K, f, n, o = {}) {
  if (!strong(f) || W.fin || !on(W)) return n; const left = f.hp - n;
  if (!f.swayed && left <= f.max * NUM.low && rested(W, f)) { f.swayed = true; ripen(W, K, f, NUM.sway); return max(0, min(n, f.hp - max(1, Math.round(f.max * .06)))); }
  return f.ripe > 0 ? max(0, min(n, f.hp - 1)) : n;
}
const near = (W, u) => { if (u.fly) return null; let b = null, m = 1e9; for (const f of W.foes) { if (!ripe(f)) continue; const d = dist(f, u) - f.r; if (d < NUM.reach && d < m) { m = d; b = f; } } return b; };
// The button. True when a finisher is on its way, so that no ordinary blow comes out as well. A tap in the middle of a dodge, a swing or a knock is remembered for a moment (see step), so a button that says Finish! always means it.
function hands(W, K, u, I) {
  if (W.fin) return true; if (!I.press && !(W.finWant > 0) || !on(W) || !u || u.down) return false; const f = near(W, u); if (!f) return false;
  if (u.dash > 0) return true; W.finWant = 0; start(W, K, u, f); return true;
}
// From further off the hero runs in, and ends up beside the place instead of across the clearing. Only where there is ground to stand on and nothing in the way.
function land(W, K, u, f, side) { if (!K.solid || !K.clear || W.leap || K.solid(W, u.x, u.y) || dist(u, f) < f.r + 1.9 || !K.clear(W, u, f)) return; for (const [a, b] of [[1, 0], [.8, .6], [.8, -.6], [0, 1], [0, -1]]) { const p = { x: f.x - side * a * (f.r + 1.4), y: f.y + b * (f.r + 1.4) }; if ([[0, 0], [.35, 0], [-.35, 0], [0, .35], [0, -.35]].every(([q, r]) => !K.solid(W, p.x + q, p.y + r)) && K.clear(W, f, p)) { u.x = p.x; u.y = p.y; return; } } }
function start(W, K, u, f) {
  const S = SHOW[u.id], side = f.x >= u.x ? 1 : -1; u.press = null; u.charge = 0; u.dir = atan2(f.y - u.y, f.x - u.x); u.vx = u.vy = u.kx = u.ky = 0; const from = [u.x, u.y]; land(W, K, u, f, side); f.plan = null; f.vx = f.vy = f.kx = f.ky = 0;
  const hits = W.foes.filter(g => g !== f && !g.dead && !g.guardian && !g.duel && !(g.nap > W.t) && dist(g, f) < NUM.crowd + g.r); for (const g of hits) K.wake(W, g);
  W.fin = { id: u.id, name: S.name, u, f, hits, side, from, t: 0, T: S.T, beats: S.beats, n: 0, x: f.x, y: f.y, speed: 1, foe: f.name }; W.shots = W.shots.filter(s => s.side === 'hero'); K.say(W, 'finstart', { u, f, x: f.x, y: f.y, id: u.id });
}
// First thing in every step. While a finisher plays nothing else moves, so nothing can hurt anybody.
function step(W, K, dt, I) {
  for (const f of W.foes) if (f.ripe > 0 && !W.fin) { f.ripe -= dt; f.st.stun = max(f.st.stun || 0, .2); f.plan = null; if (f.ripe <= 0) { f.ripe = 0; f.st.stun = 0; f.rest = .6; } }
  if (!W.fin && on(W)) { const u = W.units.find(h => h.id === W.lead && h.side === 'hero'); if (W.finWant > 0) W.finWant -= dt; if (I.press && u && !u.down && near(W, u)) W.finWant = .6; if (W.finWant > 0 && hands(W, K, u, {}) && W.fin) return true; }
  const F = W.fin; if (!F) return false; if (I.press && F.t > NUM.least) F.speed = NUM.hurry;
  F.t += dt * F.speed; while (F.n < F.beats.length && F.beats[F.n][0] <= F.t) { const b = F.beats[F.n++][1]; if (b === 'hit') hit(W, K, F); else if (b === 'crowd') crowd(W, K, F); K.say(W, 'finbeat', { id: F.id, beat: b, x: F.x, y: F.y, side: F.side }); }
  if (F.t >= F.T) { W.fin = null; W.finDone = W.t; W.finWant = 0; const u = F.u; u.safe = max(u.safe, 1.2); u.cool = .15; u.press = null; K.say(W, 'finend', { id: F.id, x: F.x, y: F.y, u, n: F.hits.length }); }
  return true;
}
function hit(W, K, F) { const f = F.f; f.ripe = 0; W.meter = min(1, W.meter + .12); if (!f.dead) K.beat(W, f, F.u, { how: 'finish' }); if (f.dead) { f.taken = true; f.gone = 0; } }
function crowd(W, K, F) {
  const P = F.u.kit.power * F.u.H.power; for (const g of F.hits) { if (g.dead) continue; const a = atan2(g.y - F.y, g.x - F.x) || 0;
    K.hurt(W, g, P * NUM.harm, F.u, { heavy: true, full: true, quiet: true, how: 'finish' }); if (g.dead) continue; if (F.id === 'sorrel') K.burn(W, g, 2.5, F.u); if (F.id === 'moss') K.wet(W, g); K.shove(W, g, a, 9, F.u); K.stun(W, g, 1.6); }
}
root.Finishers = { NUM, SHOW, hold, ripen, ripe, near, hands, start, step, on };
if (typeof module !== 'undefined') module.exports = root.Finishers;
})(typeof window === 'undefined' ? globalThis : window);
