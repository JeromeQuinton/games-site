// Treasure rush: a short, harmless bonus wave. Critters carrying gold race up the tower, and only the player's finger can knock them off. Rules only: treasure-page.js draws it and plays its tune.
// Everything else on the tower stands still while it runs, so it never costs a lantern, hurts a mate or grows a coin by itself.
(function (root) {
const T = root.Treasure = {
  // The switch. false: the game is exactly as it was before this file.
  on: true,
  // It comes once in an ordinary run, when wave "after" or a later one has been cleared and another wave is still to come. A run picked up again has "soon" seconds left before its next wave by then, so nothing talks over its welcome. When the next wave is due this very moment, the wave goes first.
  after: 3, soon: 3,
  // The page can ask it to wait for a later wave (treasure-page.js), while something else is being explained.
  ready: null,
  // What it pays, in coins: each thief, each tap on the big one, and the big one's chest. A good rush is worth one mate, 50 to 60 coins. Twice as much won about 3 more ordinary towers in 100; this wins about 1 more (test/treasure-pay.js).
  pay: { thief: 1, tap: 1, chest: 5 }, taps: 8,
  reach: .66, wide: 1.05   // how near a tap has to be, in ledges: to a thief, and to the big one
};
// Who comes: [seconds, columns in order, seconds between them, kind, ledges a second]. "2+3" sends a row together. The columns are mirrored in half the runs.
const CAST = [[1.5, '2 1 3', .4, 'n', 1.3], [3.2, '0 1 2 3 4', .22, 'c', 1.5], [5, '3 1 3 1 3 1', .2, 's', 2], [6.9, '0+1+2+3+4', 0, 'n', 1.5], [8.4, '4 2 0 3 1', .18, 'j', 1.85], [10, '1+3 2 0+4', .3, 'c', 1.75], [11.6, '4 3 2 1 0', .15, 's', 2.2], [13, 'B', 0, 'n', .74], [14.4, '0 4 0 4', .3, 's', 2.1], [16.2, '1+3 0+4', .5, 'n', 1.9], [18, '0 1 3 4', .16, 'j', 2.1]];
const BIG = 'big', LAST = 26, BOW = 2.6;   // it is over by LAST seconds whatever happens, and the total shows for BOW
const list = flip => CAST.flatMap(([at, cols, gap, type, v]) => cols.split(' ').flatMap((o, i) => o.split('+').map(c => c === 'B' ? { at, c: 2, type, v, big: true } : { at: at + i * gap, c: flip ? 4 - c : +c, type, v })));
const most = T.most = () => { const all = list(), n = all.filter(o => !o.big).length; return n * T.pay.thief + (T.taps - 1) * T.pay.tap + T.pay.chest; };
// Only after a wave that really came (it has a list), and never in the middle of a slam that is still running from stone to stone.
T.due = (g, last) => T.on && !g.treasure && !g.tally.rushed && !!g.list && !(g.runs && g.runs.length) && g.wave >= T.after && g.wave < last && g.gap <= T.soon && g.gap > .02 && !g.trial && !g.special && !g.endless && !g.heroic && !g.rank && !g.lesson && !g.bug && !g.bugAt && !g.queue.length && !g.critters.length && !(g.rope && (g.rope.swing || g.rope.hold)) && (!T.ready || T.ready(g));
// "tools" is what this needs from core.js: say, earn, ROWS and DT.
T.start = (g, tools) => {
  g.tally.rushed = 1; g.gap -= tools.DT;   // this moment still counts towards the next wave, so a rush nobody taps leaves the rest of the run exactly as it would have been
  const all = list(!!(g.rand.at() & 1));
  g.treasure = { t: 0, queue: all.sort((a, b) => a.at - b.at), folk: [], next: 1, haul: 0, got: 0, gone: 0, many: all.length, most: most(), end: 0 }; tools.say(g, 'treasure', { many: all.length });
};
function knock(g, k, tools, chain) {
  const o = g.treasure, pay = k.big ? T.pay.chest : T.pay.thief; chain.n++; k.fall = { v: k.big ? 4.5 : 3.6, dx: (k.id % 2 ? 1 : -1) * (.7 + k.id % 3 * .45), chain }; o.got++; o.haul += pay; g.tally.treasure = (g.tally.treasure || 0) + pay; tools.earn(g, pay);
  tools.say(g, 'thief', { x: k.x, y: k.y, type: k.type, big: !!k.big, pay, n: chain.n, got: o.got, id: k.id });
}
// A tap: the nearest thief within reach goes. True if it hit somebody.
T.tap = (g, x, y, tools) => {
  const o = g.treasure; if (!o || o.end || g.hold || g.over) return false; let best = null, low = 1;
  for (const k of o.folk) if (!k.fall) { const d = Math.hypot(k.x - x, k.y - y) / (k.big ? T.wide : T.reach); if (d < low) { low = d; best = k; } }
  if (!best) return false; best.hit = 0;
  if (best.big && --best.left > 0) { best.y = Math.max(-.4, best.y - .16); o.haul += T.pay.tap; g.tally.treasure = (g.tally.treasure || 0) + T.pay.tap; tools.earn(g, T.pay.tap); tools.say(g, 'spill', { x: best.x, y: best.y, left: best.left, pay: T.pay.tap }); return true; }
  knock(g, best, tools, { n: 0 }); return true;
};
T.step = (g, tools) => {
  const o = g.treasure, { DT, ROWS } = tools; o.t += DT;
  if (o.end) { if (o.t >= o.end) { g.treasure = null; tools.say(g, 'treasureover', {}); } return; }
  while (o.queue.length && o.queue[0].at <= o.t) { const q = o.queue.shift(); o.folk.push({ id: o.next++, type: q.type, big: q.big, home: q.c, x: q.c, y: q.big ? -1.1 : -.6, v: q.v, left: T.taps, hit: 9, age: 0, fall: null }); if (q.big) tools.say(g, 'bigthief', {}); }
  for (const k of o.folk) {
    k.age += DT; k.hit += DT;
    if (!k.fall) { k.y += k.v * (k.big && k.hit < .18 ? .2 : 1) * DT; k.x = k.home + Math.sin(k.age * (k.big ? 2 : 4) + k.id) * (k.big ? .5 : .13); if (k.y > ROWS - .1) { k.gone = true; o.gone++; tools.say(g, 'gotaway', { x: k.x, type: k.type, big: !!k.big }); } continue; }
    const f = k.fall; f.v -= 17 * DT; k.y += f.v * DT; k.x += f.dx * DT; if (k.x < 0 || k.x > 4) { k.x = Math.max(0, Math.min(4, k.x)); f.dx *= -1; }
    if (f.v < 0) for (const p of o.folk) if (p !== k && !p.fall && !p.big && !p.gone && Math.abs(p.x - k.x) < (k.big ? .9 : .5) && Math.abs(p.y - k.y) < .4) { p.hit = 0; knock(g, p, tools, f.chain); }
    if (k.y < -1.3) k.gone = true;
  }
  o.folk = o.folk.filter(k => !k.gone);
  if (!o.queue.length && !o.folk.length || o.t > LAST) { o.gone += o.folk.filter(k => !k.fall).length; o.folk = []; o.end = o.t + BOW; tools.say(g, 'haul', { haul: o.haul, got: o.got, many: o.many }); }
};
Object.assign(T, { CAST, LAST, BOW, list });
if (typeof module !== 'undefined') module.exports = T;
})(globalThis);
