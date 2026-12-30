// Finishers: a beaten boss, or the very last climber of a tower, hangs on by one claw until the player picks a mate and taps in time. Must load before core.js.
// It is already beaten, so nothing here can lose a run: leave it alone, or miss every ring, and it simply drops in the ordinary way.
// g.showy turns finishers on. game.js sets it (through finale-page.js), so rule tests, automatic players and old saves see none unless they ask.
(function (root) {
const BEAT = 60 / 128, CUT = .8, STONE = 11;
const N = { choose: 7, rings: [3 * BEAT, 2.5 * BEAT, 2 * BEAT], gap: .32, perfect: .085, good: .2, pay: [15, 40], hit: 26, best: 1.6 };
// In the order of MATES, then bare stone. "at" is when the blow lands after the opening strip, "len" how long the rest takes. "does" is what it leaves on the wall.
const KINDS = [
  { name: 'Landslide', does: 'Hits its column', card: 'Landslide', at: .95, len: 1.6 }, { name: 'Pop Goes the Flower', does: 'Mends stones', card: 'Flower Pop', at: 1.1, len: 1.6 }, { name: 'Smack on the Glass', does: 'Stings everyone', card: 'Glass Smack', at: 1.2, len: 2 }, { name: 'Golden Rocket', does: 'Extra coins', card: 'Rocket', at: 1.1, len: 1.7 },
  { name: 'Ding Dong', does: 'Shakes climbers', card: 'Ding Dong', at: .6, len: 2.6 }, { name: 'Firebird', does: 'Burns nearby', card: 'Firebird', at: 1, len: 2 }, { name: 'Yo-yo', does: 'Ties climbers', card: 'Yo-yo', at: 1.5, len: 1.3 }, { name: 'Drum Solo', does: 'Fast Beat', card: 'Drum Solo', at: 1.25, len: 1.6 },
  { name: 'The Boot', does: 'Sweeps a ledge', card: 'The Boot', at: .85, len: 1.6 }, { name: 'Flat Out', does: 'Hits low ledges', card: 'Flat Out', at: .85, len: 2.4 }, { name: 'Written in the Stars', does: 'Lights climbers', card: 'Star Map', at: 1.1, len: 2.4 }, { name: 'Stone Sandwich', does: 'Shakes stones', card: 'Sandwich', at: .85, len: 2 }];
const up = g => g.critters.filter(k => !k.fall);
// The nearest mates of different kinds, three at most, with bare stone making up the number.
function options(g, k) {
  const far = q => Math.hypot(q.c - k.x, q.r - k.y), list = [], all = g.cells.flat().filter(Boolean).sort((a, b) => far(a) - far(b));
  for (const q of all) if (q.mate && list.length < 3 && !list.some(o => o.kind === q.mate.kind)) list.push({ kind: q.mate.kind, c: q.c, r: q.r });
  if (list.length < 3) { const q = all.find(q => q.stone && !q.mate); if (q) list.push({ kind: STONE, c: q.c, r: q.r }); } return list;
}
function due(g, k, T) {
  if (!g.showy || g.finale || g.trial || g.lesson || g.over || g.treasure || k.finished || k.rush || g.rope && g.rope.hold) return false; const K = T.CRITTERS[k.type];
  const last = !g.endless && !g.queue.length && g.wave >= T.lastWave(g) && !K.shatter && k.giant !== true && !up(g).some(o => o !== k);
  return (K.boss && !k.small || last) && options(g, k).length > 0;
}
function begin(g, k, chain, T) { const last = !g.queue.length && !g.endless && g.wave >= T.lastWave(g) && !up(g).some(o => o !== k); k.grip = .001; k.biting = false; g.finale = { k, chain, opts: options(g, k), stage: 'choose', t: 0, ring: 0, kind: null, best: false, last }; g.finale.helps = helps(g, T); T.say(g, 'finale', { x: k.x, y: k.y, type: k.type }); }
const held = (g, k) => !!g.finale && g.finale.k === k && !k.finished;
function drop(g, T) { const { k, chain } = g.finale; g.finale = null; k.finished = true; if (g.critters.includes(k)) T.hurt(g, k, 1, true, chain); }
function pick(g, i, T) { const f = g.finale, o = f && f.stage === 'choose' && f.opts[i]; if (!o) return false; f.kind = o.kind; f.from = o; f.stage = 'aim'; f.t = -N.gap; T.say(g, 'finpick', { kind: o.kind }); return true; }
function miss(g, early, T) { const f = g.finale; f.ring++; f.t = -N.gap; T.say(g, 'finmiss', { early, left: N.rings.length - f.ring }); if (f.ring >= N.rings.length) drop(g, T); }
// A tap while the ring closes. True if it counted for anything.
function tap(g, T) {
  const f = g.finale; if (!f) return false;
  if (f.stage === 'show') { const K = KINDS[f.kind], hit = CUT + K.at; if (f.t < .5) return true; if (!f.hit) f.t = Math.max(f.t, hit - .15); else if (f.t > hit + .5) f.t = 99; return true; }
  if (f.stage !== 'aim' || f.t < 0) return false; const off = f.t - N.rings[f.ring], d = Math.abs(off);
  if (d > N.good) { miss(g, off < 0, T); return true; } f.best = d <= N.perfect; f.stage = 'show'; f.t = 0; f.off = off; T.say(g, 'finshow', { kind: f.kind, best: f.best }); return true;
}
function blow(g, T) { // the moment it lands: the climber is knocked off and paid for
  const f = g.finale, k = f.k; f.hit = true; k.finished = true; T.hurt(g, k, 1, true, f.chain); k.gone = true; g.critters = g.critters.filter(o => o !== k); const pay = N.pay[+f.best]; T.earn(g, pay); T.say(g, 'finhit', { kind: f.kind, best: f.best, pay });
}
// What it leaves behind on the wall, once the curtain lifts. Heroic, Storm, special battles and Endless get the show and the coins only, so their difficulty stays as it is.
const helps = (g, T) => !g.heroic && !g.special && !g.endless && !T.rankOf(g) && !g.finale.last;
function after(g, T) {
  const { k, kind, best, chain } = g.finale, on = up(g), much = best ? N.best : 1, d = N.hit * much * Math.sqrt(T.toughness(g)), hit = l => { for (const o of l) if (!o.fall) T.hurt(g, o, d, true, chain); }, stones = g.cells.flat().filter(q => q && q.stone);
  T.say(g, 'finafter', { kind, best, x: k.x, y: k.y }); if (kind === 3) { T.earn(g, Math.round(25 * much)); return; } if (kind === 1) { for (const q of stones) q.stone.hp = Math.min(q.stone.max, q.stone.hp + q.stone.max * .25 * much); return; } if (kind === 7) { g.drive = Math.max(g.drive, 3 * much); return; }
  if (kind === 0) hit(on.filter(o => Math.abs(o.x - k.x) < .6 && o.y < k.y + .5)); else if (kind === 2) { for (const o of on) T.hurt(g, o, d * .35, true, chain); } else if (kind === 4) { for (const o of on) if (!o.boss) o.slip = Math.max(o.slip || 0, .8 * much); } else if (kind === 5) hit(on.filter(o => Math.hypot(o.x - k.x, o.y - k.y) < 1.7));
  else if (kind === 6) { for (const o of on) if (!o.boss) { o.held = Math.max(o.held || 0, 1.5 * much); o.knot = true; } } else if (kind === 8) hit(on.filter(o => Math.abs(o.y - k.y) < .7)); else if (kind === 9) hit(on.filter(o => o.y < 1.6)); else if (kind === 10) { for (const o of on) T.light(g, o, 4 * much, .3); } else hit(on.filter(o => stones.some(q => !q.mate && Math.hypot(q.c - o.x, q.r + .3 - o.y) < 1.2)));
}
function step(g, T) {
  const f = g.finale; f.t += T.DT; if (!f.k.finished && !g.critters.includes(f.k)) { g.finale = null; return; }
  if (f.stage === 'choose') { if (f.t > N.choose) drop(g, T); }
  else if (f.stage === 'aim') { if (f.t > N.rings[f.ring] + N.good) miss(g, false, T); }
  else { const K = KINDS[f.kind]; if (!f.hit && f.t >= CUT + K.at) blow(g, T); if (f.t > CUT + K.at + K.len) { if (!f.hit) blow(g, T); if (f.helps) after(g, T); T.say(g, 'finend', {}); g.finale = null; } }
}
root.Finale = { N, KINDS, CUT, STONE, BEAT, options, due, begin, held, pick, tap, step };
if (typeof module !== 'undefined') module.exports = root.Finale;
})(globalThis);
