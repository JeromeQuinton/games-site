// The fourth weapon, the Moonglass, and the shadow it is for, the Juggler. Rules only: no drawing, no clock, no randomness.
// The glass turns the dark back. Press just as a ball of dark reaches you and it flies home; press at any other time and you jump, as always. The later the press, the harder it flies.
// Load after arms.js. A road uses it by going through Arms.Glass.finish(C) in place of Arms.finish(C); no other road is touched.
(function (root) {
const A = root.Arms, { THINGS, DT, addFlow, clamp, hurt } = root.Core, { KIND, FOE, ground, val, put, strike, spend } = A;
// window: how long before it reaches you a press counts, in seconds. sweet: the last moment, which costs nothing and hits twice as hard. rest: after a tap that met nothing the glass cannot turn a ball for this long, so drumming the screen is no use; after an ordinary jump it is shorter, and for one overhead shorter still, since the tap before it is the jump. late: how far past you, in units, before it counts as a knock. reach: how far above or below.
const G = { window: .28, sweet: .11, late: -.4, reach: 1.9, home: .3, top: 3.7, rest: .5, restJump: .3, restHigh: .15 };
// What a throw can be: how fast it rolls to meet you, and whether it comes along the road or over your head.
const THROW = { l: { pace: .2 }, q: { pace: .85 }, h: { pace: .3, high: 1 }, H: { pace: .85, high: 1 } };
KIND[4] = { id: 'glass', name: 'Moonglass', say: 'Tap just as the dark reaches you', col: '#bfe6ff', full: 8, more: 11 };
FOE.juggler = { r: 1.5, hp: 5, hard: 1 };
const make = THINGS.foe.make; THINGS.foe.make = (it, x, top) => { const o = make(it, x, top); if (FOE[o.k].hands || o.k === 'juggler') { o.th = String(it[6] || '').split(' ').filter(Boolean).map(q => [parseFloat(q), q.slice(-1)]); o.ahead = it[7] || 13.5; } return o; };
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
function at(S, C, o) {
  if (o.k === 'palm') return A.King.at(S, C, o);
  const u = S.x - o.x; if (u < -4 || u > o.len + 12) return null; const come = 1 - ease((u + 4) / 14), go = ease((u - o.len) / 12), x = S.x + o.ahead + come * 16 + go * 18;
  return { x, y: ground(C, x) - 3.6 - .9 * Math.sin(u * .09 + o.ahead) - (come + go) * 6, out: u > o.len || u < 6 };
}
function balls(S, C, o, i) {
  const out = []; o.th.forEach(([X, t], n) => { const d = o.x + X - S.x, q = THROW[t], from = o.ahead / (1 + q.pace), key = 'b' + i + '_' + n; if (d < -1.2 || d > from + 6 || val(S, key, 0)) return;
    const p = at(S, C, o), k = clamp(d / from, 0, 1), x = S.x + d * (1 + q.pace), g = ground(C, x) - (q.high ? G.top : .9); out.push({ X: o.x + X, key, d, n, from, live: d <= from, high: q.high, x, y: p ? g + (p.y - g) * k * k * k : g }); }); return out;
}
// Every ball in the air, whoever threw it. The Gathering Dark's throwers and the Lampeater can be answered too.
function coming(S, C) { const out = []; for (const i of C.foes) { if (S.got[i]) continue; const o = C.items[i]; if (o.k === 'juggler' || o.k === 'palm' || o.k === 'caster' || o.k === 'eater') for (const b of o.k === 'juggler' || o.k === 'palm' ? balls(S, C, o, i) : A.balls(S, C, o, i)) if (b.live) { b.i = i; b.left = b.d / Math.max(S.vx, 8); b.near = Math.abs(S.y - 1.1 - b.y) < G.reach; out.push(b); } } return out.sort((a, b) => a.d - b.d); }
function turn(S, C) {
  const b = coming(S, C).find(b => b.left < G.window && b.d > G.late - .05 && b.near && S.t - (S.missT == null ? -9 : S.missT) > (b.high ? G.restHigh : S.missJ ? G.restJump : G.rest));
  if (!b) { S.missT = S.t; S.missJ = S.on >= 0; if (coming(S, C).some(b => !b.high && b.left < .75)) S.ev.push(['soon']); return false; } const sweet = b.left < G.sweet, n = (sweet ? 2 : 1) + (b.high ? 1 : 0);
  put(S, b.key, 1); S.turned = (S.turned || []).concat({ i: b.i, n, sweet, u: 0, x: S.x + 1, y: b.y, x0: S.x + 1, y0: b.y, hit: [] }); S.turns = (S.turns || 0) + 1; if (sweet) S.sweets = (S.sweets || 0) + 1; addFlow(S, sweet ? 2 : 1); S.ev.push(['turned', b.i, { x: S.x + 1, y: b.y, sweet, high: b.high }]);
  // Fully grown: a perfect tap turns every other ball in the air as well, from where it is.
  if (sweet && A.grown(S, 4) > 1) for (const q of coming(S, C)) { put(S, q.key, 1); S.turned = S.turned.concat({ i: q.i, n: 1, u: 0, x: q.x, y: q.y, x0: q.x, y0: q.y, hit: [] }); S.ev.push(['swept', null, { x: q.x, y: q.y }]); }
  if (!sweet) spend(S, 1); return true;
}
// A turned ball goes back the way it came, and takes any small shadow on the way with it.
function fly(S, C) {
  const keep = []; for (const s0 of S.turned) { const s = Object.assign({}, s0), o = C.items[s.i], p = S.got[s.i] ? null : A.at(S, C, o, s.i), was = s.x; s.u += DT / (s.sweet ? G.home * .75 : G.home); const u = Math.min(1, s.u), X = p ? p.x : S.x + 20, Y = p ? p.y : s.y0 - 4; s.x = s.x0 + (S.x - (s.sx || (s.sx = S.x))) * (1 - u) + (X - s.x0) * u; s.y = s.y0 + (Y - s.y0) * u * u;
    for (const j of C.foes) { const f = C.items[j]; if (S.got[j] || s.hit.includes(j) || f.k !== 'snuff' && f.k !== 'shell') continue; const q = A.at(S, C, f, j); if (q && q.x > was - 1 && q.x < s.x + 1.2 && Math.abs(q.y - s.y) < 2) { s.hit = s.hit.concat(j); strike(S, C, j, 'glass'); } }
    if (u < 1) keep.push(s); else if (p && !p.out) strike(S, C, s.i, 'glass', s.n);
  } S.turned = keep;
}
// Once a step, before the other weapons and before the courier moves.
function tick(S, C) {
  const press = S.down && !S.gdown; S.gdown = S.down; S.ate = 0;
  // Set back to a lamp: what was thrown past it is thrown again.
  if (S.mode !== 'run') { S.turned = null; if (S.foes && S.mode === 'back') { const f = {}; for (const k in S.foes) if (!/^t?b\d+_/.test(k)) f[k] = S.foes[k]; S.foes = f; } return; }
  if (press && S.arm === 4 && !S.ride && turn(S, C)) { S.ate = 1; S.buf = 0; }
  if (S.turned && S.turned.length) fly(S, C);
  if (S.ride) return; const cx = S.y - 1.1;
  for (const i of C.foes) { const o = C.items[i]; if (S.got[i] || o.k !== 'juggler' && o.k !== 'palm') continue; for (const b of balls(S, C, o, i)) { if (!b.live) continue; if (!val(S, 't' + b.key, 0)) { put(S, 't' + b.key, 1); S.ev.push(['thrown', i, { x: b.x, y: b.y, high: b.high }]); }
    if (b.d > (S.arm === 4 ? G.late : .35)) continue; put(S, b.key, 1); if (Math.abs(cx - b.y) < 1.5) hurt(S, 'dark'); else if (S.y < b.y) addFlow(S, 1, 'skim'); } }
}
function finish(C) { A.finish(C); C.glass = 1; const t = C.tick; C.tick = (S, C) => { tick(S, C); t(S, C); }; return C; }
A.Glass = { G, THROW, at, balls, coming, finish };
})(globalThis);
