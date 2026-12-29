// The Trickster Tower: Morning's second special battle, and the Nudgelings who shove your stone about. Rules and numbers only. Loads after encores.js and before core.js.
// Every mate here stands on a loose stone. Other critters go round stone. A Nudgeling stops under it, shows for "warn" seconds where the stone is going, then shoves it one ledge along, mate and all, and strolls up the way it has opened. The mate is dizzy for a few seconds after its ride. A big one moves its whole row.
// Whatever a stone slides into gets hurt. A bare stone shoved over a gap falls and flattens the column. A mate holds on at the edge, so it never falls.
// Everything it does can be answered: knock it off, move it (a slam, Toll, Twine, Lob), fill the next ledge, or tap it, which works once on each. Or leave it alone, if the stone will land on its friends.
(function (root) {
const { ENCORES } = root.Encores || require('./encores.js'), MORNING = 3;
const TRICK = { warn: 2.6, tries: 3, rest: 1, laugh: .9, most: 3, dizzy: 8, weak: 1, reach: .55, sure: .35, jump: .8, fright: [.75, .25], big: { grip: 5, speed: .8 } };
const BATTLE = { id: 'tricks', name: 'The Trickster Tower', lead: 'Every mate stands on a loose stone, and Nudgelings love to shove them along. You always see it coming.', hint: 'Arrows show where a stone is going. Tap the Nudgeling and it lets go.',
  loose: true, crush: 3, stones: [[1, 2, 1], [3, 2, 1]], tough: 4, grow: .95, waves: ['nn q', 'qq nn', 'q ss qq nn', 'hh qqq nnn', 'qq nnn qqq ss', 'Q nnnn qqq hh', 'qqq rr nnnn Q hh qqq ssss qq'] };
if (!ENCORES[MORNING]) ENCORES[MORNING] = BATTLE;
// "o" is what this needs from core.js.
function make(o) {
  const { cell, say, hurt, might, toughness, COLS, DT } = o, row = k => Math.floor(k.y + .2);
  // Can this stone go one ledge that way? "going" are stones that will have left by then.
  const loose = (g, c, r, d, going = []) => { const q = cell(g, c, r), to = c + d; if (!q || !q.stone || to < 0 || to >= COLS) return false; const n = cell(g, to, r); return n ? !n.mate && !n.stone || going.includes(to) : !q.mate; };
  // Every stone this Nudgeling would move from here, the furthest first, so each has room when its turn comes: [column, direction]. An ordinary one wants the stone in its way, then one beside it.
  // Ledges another Nudgeling is already using, from or to, are left alone, so the marks never promise two things at once.
  function targets(g, k) {
    const c = Math.round(k.x), r = row(k); if (r < 0 || !g.cells[r]) return []; const taken = new Set(busy(g).filter(b => b !== k && row(b) === r).flatMap(b => b.shove.list.flatMap(([i, d]) => [i, i + d]))), free = (i, d, going) => !taken.has(i) && !taken.has(i + d) && loose(g, i, r, d, going);
    if (!k.giant) { for (const [i, d] of [[c, k.side], [c, -k.side], [c + k.side, k.side], [c - k.side, -k.side]]) if (free(i, d)) return [[i, d]]; return []; }
    const all = [k.side, -k.side].map(d => { const out = []; for (let i = d > 0 ? COLS - 1 : 0; i >= 0 && i < COLS; i -= d) if (free(i, d, out.map(m => m[0]))) out.push([i, d]); return out; }); return all[1].length > all[0].length ? all[1] : all[0];
  }
  function shift(g, k, r, c, d) {
    const q = cell(g, c, r), to = c + d, n = cell(g, to, r); if (n && (n.mate || n.stone)) return; const s = q.stone, chain = { n: 0 }, hit = 40 * might(s) * toughness(g) ** .8 * o.plan(g).crush;
    const near = g.critters.filter(o => o !== k && !o.fall && o.type !== 'm' && Math.min(Math.abs(o.x - c), Math.abs(o.x - to)) < .6 && o.y > r - .5 && o.y < r + .8), m = q.mate; q.stone = q.mate = null;
    say(g, 'shove', { c, r, dir: d, strong: false, drop: !n, look: s.look, key: chain, wind: true, nudge: true, mate: !!m }); for (const o of near) { hurt(g, o, hit, true, chain); if (!o.fall) o.slow = 1.2; }
    if (n) { n.stone = s; n.mate = m; s.act = 0; if (m) m.dizzy = TRICK.dizzy; } else g.rocks.push({ x: to, y: r + .3, v: 2, d: hit * 1.6, met: { [k.id]: 1 }, big: 5, keep: true, chain, stone: true });
    g.tally.flat = (g.tally.flat || 0) + near.length;
  }
  const busy = g => g.critters.filter(k => k.shove && !k.fall);
  function drop(g, k, why) { if (!k.shove) return; k.shove = null; k.rest = TRICK.rest; say(g, 'foiled', { x: k.x, y: k.y, why, big: !!k.giant }); }
  // Called for every Nudgeling before it climbs. True while it stands still.
  function act(g, k) {
    if (k.shove && (k.slip > 0 || k.held > 0 || k.push || k.leap > 0 || Math.abs(k.y - k.shove.y) > .15)) drop(g, k, 'moved'); if (k.slip > 0 || k.held > 0 || k.push || k.leap > 0 || k.to !== null || k.rush) return false;
    if (k.scared > 0) k.scared -= DT; if (k.laugh > 0) { k.laugh -= DT; return true; } if (k.rest > 0) k.rest -= DT;
    if (k.shove) {
      const s = k.shove, r = row(k); const kept = []; for (const m of s.list) if (loose(g, m[0], r, m[1], kept.map(o => o[0]))) kept.push(m); s.list = kept; if (!s.list.length) { drop(g, k, 'held'); return false; }
      if ((s.t -= DT) > 0) return true; k.shove = null; k.laugh = TRICK.laugh; k.rest = TRICK.rest; g.tally.nudged = (g.tally.nudged || 0) + 1; for (const [c, d] of s.list) shift(g, k, r, c, d); say(g, 'nudged', { x: k.x, y: k.y, n: s.list.length, big: !!k.giant }); return true;
    }
    if (!o.plan(g).loose || k.rest > 0 || !(k.tries > 0) || k.y < -.1 || busy(g).length >= TRICK.most) return false; const list = targets(g, k); if (!list.length) return false;
    k.tries--; k.biting = false; k.shove = { t: TRICK.warn, y: k.y, list }; say(g, 'nudging', { x: k.x, y: k.y, n: list.length, id: k.id, big: !!k.giant }); return true;
  }
  // A tap gives a busy one such a fright that it lets go and loses most of its grip, or a quarter for a big one. Each falls for it once.
  function startle(g, x, y, reach = TRICK.reach) {
    if (g.over || g.hold) return false; const k = busy(g).filter(k => !k.wise && Math.hypot(k.x - x, k.y - y) < reach).sort((a, b) => a.shove.t - b.shove.t)[0]; if (!k) return false;
    k.wise = true; k.shove = null; k.rest = TRICK.rest; k.slip = TRICK.jump; k.slow = 1; k.scared = TRICK.laugh; g.tally.startled = (g.tally.startled || 0) + 1; say(g, 'startled', { x: k.x, y: k.y, big: !!k.giant }); hurt(g, k, k.max * TRICK.fright[k.giant ? 1 : 0], true, { n: 0 }); return true;
  }
  // Who a stone would hit if it went now, for the marks: critters beside it, or below the gap it falls down.
  function under(g, r, [c, d], by) { const to = c + d, falls = !cell(g, to, r); return g.critters.filter(k => !k.fall && !k.rush && k.type !== 'm' && k !== by && (Math.min(Math.abs(k.x - c), Math.abs(k.x - to)) < .6 && k.y > r - .5 && k.y < r + .8 || falls && Math.abs(k.x - to) < .55 && k.y < r + .3)); }
  return { act, startle, loose, targets, under, row, busy };
}
root.Tricks = { TRICK, BATTLE, make };
if (typeof module !== 'undefined') module.exports = root.Tricks;
})(globalThis);
