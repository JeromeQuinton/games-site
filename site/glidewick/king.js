// The Hollow King: one big shadow at the end of a Shadows ride, fought in three stages. Rules only: no drawing, no clock, no randomness.
// Every attack lands at a fixed place on the road and shows itself first. Some leave an ember in reach: an opening. Any weapon that meets an opening counts one, so no weapon is stronger than another. With the Moonglass his thrown dark is the way in instead.
// Out of light, or a stage that ends too soon: back to that stage's lamp, never further. Load after glass.js.
(function (root) {
const A = root.Arms, { THINGS, clamp } = root.Core, { FOE, ground, val, put } = A;
// lights: the least you start again with. mercy: after this many losses in a stage, what you had already struck stays struck.
const K = { lights: 2, mercy: 2, heat: .25, open: 1.5, drop: 15, down: 9.5 };
Object.assign(FOE, { fist: { r: 1.6, hp: 1 }, face: { r: 1.7, hp: 1 }, crown: { r: 1.6, hp: 1 }, shard: { r: .9, hp: 1 }, low: { r: 1, hp: 1, hard: 1 }, high: { r: 1.3, hp: 1, hard: 1 }, palm: { r: 1.6, hp: 1, hard: 1, hands: 1 } });
const OPEN = { fist: 1, face: 1, crown: 1 }, KIND = Object.assign({ shard: 1, low: 1, high: 1, palm: 1 }, OPEN);
// ['foe', distance, 0, kind, stage], and for the palm ['foe', distance, 0, 'palm', stage, hits, throws, how far ahead].
const make = THINGS.foe.make; THINGS.foe.make = (it, x, top) => { const o = make(it, x, top); if (KIND[o.k]) { o.st = it[4]; o.len = o.k === 'palm' ? 400 : 1; } return o; };
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const stage = (S, C) => { const q = C.king.stages; for (let n = 0; n < 3; n++) if (S.x >= q[n].x0 && S.x < q[n].x1) return n; return -1; };
const won = (S, n) => val(S, 'won' + n, 0) === 1;
// How many times he has been struck in stage n.
function struck(S, C, n) { const q = C.king.stages[n]; let k = val(S, 'kept' + n, 0); for (const i of q.open) if (S.got[i] === 1) k++; if (q.palm != null) k += val(S, 'palm' + n, 0); return Math.min(q.need, k); }
function at(S, C, o) {
  if (won(S, o.st)) return null; const u = S.x - o.x, q = C.king.stages[o.st];
  if (o.k === 'palm') { if (S.x < q.x0 - 2 || S.x > q.x1) return null; const x = S.x + o.ahead; return { x, y: ground(C, x) - 5 - .7 * Math.sin(S.x * .09), out: false }; }
  if (u < -30 || u > 9) return null; let x = o.x, h, out;
  if (o.k === 'low' || o.k === 'high') { x = o.x - u * .35; h = o.k === 'low' ? .9 : 4.5; out = u < -20; }
  else if (o.k === 'shard') { const k = clamp((u + 13) / 4.5, 0, 1); h = .75 + (1 - k * k) * 9; out = k < .8; }
  else { const k = clamp((u + K.drop) / (K.drop - K.down), 0, 1), v = o.k === 'face' ? ease(k) : k * k; h = K.open + (1 - v) * (o.k === 'face' ? 5 : 9); if (o.k === 'face') x += (1 - v) * 9; out = k < .85; }
  return { x, y: ground(C, x) - h, out, u };
}
// A weapon has met something of his. Returns whether it counted.
function strike(S, C, i, how, n, p) {
  const o = C.items[i]; if (o.k === 'low' || o.k === 'high' || how === 'star' && S.fire && S.hot < K.heat) return false;
  if (o.k === 'palm') { if (how !== 'glass') return false; put(S, 'palm' + o.st, val(S, 'palm' + o.st, 0) + 1); }
  else S.got[i] = 1;
  if (how === 'bell') { S.dud = 0; S.rung = S.t; }
  if (o.k === 'shard') { S.motes++; S.ev.push(['shard', i, { x: p.x, y: p.y }]); return true; }
  const k = struck(S, C, o.st), need = C.king.stages[o.st].need; root.Core.addFlow(S, 1); S.motes += 2; S.ev.push(['kinghit', i, { x: p.x, y: p.y, how, n: k, need, st: o.st }]);
  if (k >= need && !won(S, o.st)) { put(S, 'won' + o.st, 1); if (o.k === 'palm') S.got[i] = 3; put(S, 'wonx' + o.st, S.x); put(S, 'wont' + o.st, S.t); S.motes += 10; if (S.lights < S.G.cap) S.lights++; S.inv = Math.max(S.inv, .8); S.ev.push([o.st === 2 ? 'kingdown' : 'kingstage', i, { x: p.x, y: p.y, st: o.st }]); }
  return true;
}
function lose(S, C, n, why) {
  const key = 'lost' + n, times = val(S, key, 0) + 1, had = struck(S, C, n), f = {}; for (const k in S.foes) if (k !== 'palm' + n) f[k] = S.foes[k]; f[key] = times; f['kept' + n] = why === 'out' || times >= K.mercy ? had : 0; S.foes = f;
  for (const i of C.king.stages[n].open) if (S.got[i] === 1) S.got[i] = 3; S.losses = (S.losses || 0) + 1; S.lights = Math.max(S.lights, K.lights); S.mode = 'back'; S.timer = 1.1; S.why = 'king'; S.fx = S.x; S.fy = S.y; S.bx = C.king.stages[n].lamp; S.flow = 0; S.ev.push(['kinglost', null, { why, st: n, kept: f['kept' + n], need: C.king.stages[n].need }]);
}
function tick(S, C) {
  if (S.arm !== 3) S.dud = 0;
  if (S.mode !== 'run') { S.kh = S.hits; S.kl = S.lights; return; } const n = stage(S, C), had = S.kl, more = S.hits > (S.kh || 0); S.kh = S.hits; S.kl = S.lights;
  if (n < 0) return; if (S.holds == null) S.holds = Math.min(1, A.grown(S, C.w)); if (!won(S, n)) { if (more && had === 0) return lose(S, C, n, 'light'); if (S.x > C.king.stages[n].x1 - 1) return lose(S, C, n, 'out'); }
}
// A slam that meets nothing of his dulls the bell, and the next one costs two. A good one clears it.
function dull(S, C) { if (stage(S, C) < 0 || S.rung === S.t) return; if (S.dud && S.amt >= 1) A.spend(S, 1); S.dud = 1; }
// A weapon that has grown holds on through a knock, once in the fight. It keeps half its charge.
const spared = A.spared; A.spared = (S, what) => { if (!S.arm || !(S.holds > 0)) return spared(S, what); S.holds--; S.amt = Math.max(1, S.arm === 2 ? S.amt / 2 : Math.floor(S.amt / 2)); S.inv = 1.3; S.ev.push(['armheld', S.arm, what]); return true; };
function finish(C) {
  A.Glass.finish(C); C.king = C.kingPlan; C.king.stages = [0, 1, 2].map(n => { const ids = C.foes.filter(i => C.items[i].st === n), lamps = C.items.filter(o => o.t === 'beacon'), [need, len] = C.king.plan[n], lamp = lamps[lamps.length - 3 + n].x, palm = ids.find(i => C.items[i].k === 'palm'); return { lamp, x0: lamp + 14, x1: lamp + 14 + len, need, open: C.w === 4 ? [] : ids.filter(i => OPEN[C.items[i].k]), palm: C.w === 4 ? palm : null }; });
  const t = C.tick; C.tick = (S, C) => { tick(S, C); const had = S.arm === 3 ? S.amt : 0; if (S.mode === 'run' || S.mode === 'back') t(S, C); if (had && S.arm === 3 && S.amt < had) dull(S, C); }; return C;
}
A.King = { K, KIND, OPEN, at, strike, struck, won, stage, finish };
})(globalThis);
