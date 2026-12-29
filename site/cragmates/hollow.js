// Hollow Mountain, the eleventh tower: mates only aim at critters standing in light, and the stone you leave is the light. Rules and numbers only; the drawing is in dark.js. Loads before core.js.
(function (root) {
// How far each light reaches, in ledges. "join" is added for each stone it touches, twice at most. "hide" is how much of a hit gets through to a critter in the dark. "rest" is a stone that has just answered a slam.
// "close" is how much smaller a stone’s own light gets with each wave after the tenth, down to "least"; what touching stones add stays whole, so stone kept together holds the dark off.
// "every", "lasts", "first" and "warn" are the seconds of the mountain's heartbeat.
const GLOW = { close: .05, least: .5, hide: .1, mate: .7, warm: 1.6, stone: 1.8, join: .3, rest: .6, lamp: 1.5, every: 20, lasts: 3.5, first: 14, warn: 1.8 };
function make({ COLS, ROWS, DT, say, plan }) {
  const dark = g => !!plan(g).hollow;
  const stone = (g, c, r) => { const q = r >= 0 && r < ROWS && g.cells[r][c]; return q && q.stone && !(q.stone.rest > 0) ? 1 : 0; };
  // Every light there is now: [x, y, reach, what gives it].
  function lights(g) {
    if (g.glows && g.glows.at === g.time) return g.glows.list; const list = [], near = Math.max(GLOW.least, 1 - GLOW.close * Math.max(0, g.wave - 10));
    for (let i = 0; i < g.lights; i++) list.push([(COLS - 1) / 2 + i - (g.full - 1) / 2, ROWS, GLOW.lamp, 'lamp']);
    for (const q of g.cells.flat()) if (q) { if (q.stone) { const n = Math.min(2, stone(g, q.c - 1, q.r) + stone(g, q.c + 1, q.r) + stone(g, q.c, q.r - 1) + stone(g, q.c, q.r + 1)); list.push([q.c, q.r + .3, q.stone.rest > 0 ? GLOW.rest : GLOW.stone * near + GLOW.join * n, 'stone', q]); } if (q.mate && !(q.mate.ice > 0)) list.push([q.c, q.r + .45, q.mate.kind === 5 ? GLOW.warm : GLOW.mate, 'mate', q]); }
    Object.defineProperty(g, 'glows', { value: { at: g.time, list }, configurable: true, enumerable: false }); return list;   // out of sight, so that a run put away doesn't carry it
  }
  const bright = g => !!g.treasure || !!g.heart && g.heart.on > 0, heart = g => g.heart || (g.heart = { t: GLOW.first, on: 0, soon: false });
  const seen = (g, k) => bright(g) || k.burn > 0 || k.mark > 0 || !!k.fall || !!k.rush || lights(g).some(([x, y, r]) => Math.hypot(k.x - x, k.y - y) < r);
  // Gold lights the whole hall while a treasure rush runs (treasure.js).
  // How much of the wall is lit, 0 to 1, worked out at most twice a second.
  let kept = null; const share = g => { if (kept && kept.g === g && Math.abs(g.time - kept.at) < .5) return kept.v; let n = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (bright(g) || lights(g).some(([x, y, d]) => Math.hypot(c - x, r + .3 - y) < d)) n++; kept = { g, at: g.time, v: n / ROWS / COLS }; return kept.v; };
  // Mates look for something to hit among what they can see. Anything that joins the fight meanwhile is kept.
  function among(g, act) { if (!dark(g)) return act(); const all = g.critters, some = all.filter(k => seen(g, k)), n = some.length; g.critters = some; act(); g.critters = some.length > n ? all.concat(some.slice(n)) : all; }
  // The mountain's heart: a warning, then the whole tower glows for a moment.
  function beat(g) { if (!dark(g) || !g.wave) return; const h = heart(g); if (h.on > 0) { h.on -= DT; return; } h.t -= DT; if (!h.soon && h.t <= GLOW.warn) { h.soon = true; say(g, 'heartsoon', {}); } if (h.t <= 0) { h.t = GLOW.every; h.on = GLOW.lasts; h.soon = false; say(g, 'heart', {}); } }
  // A power lights the whole tower for a moment.
  const flare = g => { if (dark(g)) heart(g).on = Math.max(heart(g).on, 1.5); };
  // How much of a hit gets through. A slam is its own flash of light, and so is a tumble, so neither is ever lost in the dark.
  let flash = 0; const lit = f => { flash++; try { return f(); } finally { flash--; } };
  function through(g, k) { if (flash || !dark(g) || seen(g, k)) return 1; if (!(g.time < g.dimAt)) { g.dimAt = g.time + 2.5; say(g, 'dim', { x: k.x, y: k.y }); } return GLOW.hide; }
  return { lights, seen, bright, share, among, beat, flare, lit, through, dark };
}
root.Hollow = { GLOW, make };
if (typeof module !== 'undefined') module.exports = root.Hollow;
})(globalThis);
