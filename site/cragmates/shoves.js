// Shows what a Nudgeling is about to do, always before it does it: a violet ghost where the stone will land, a violet arrow, a ring round the Nudgeling that empties as time runs out, and a gold star on any critter the stone will hit. Drawing only; the rules are in tricks.js. Loads after nudgeling.js.
(function (root) {
const DARK = '#1c1430', VIOLET = '#9b5cff', PALE = '#efe4ff', GOLD = '#ffd23f', Nudge = root.Nudge;
const lay = (x, draw, coats) => { for (const [c, w, dash] of coats) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); draw(); x.stroke(); } x.setLineDash([]); };
const chevron = (x, X, Y, a, z) => { const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [X + (u * c - v * s) * z, Y + (u * s + v * c) * z]; lay(x, () => { x.moveTo(...at(-6, -10)); x.lineTo(...at(6, 0)); x.lineTo(...at(-6, 10)); }, [[DARK, 10], [PALE, 5.5]]); };
let o = { warn: 1 }; const each = (g, T, f) => { for (const k of T.busy(g)) for (const m of k.shove.list) f(k, m, T.row(k), 1 - Math.max(0, k.shove.t) / o.warn); };
// Behind the critters: where each stone will be. "stone" draws one in its own look.
function under(x, g, R, e) {
  o.warn = R.TRICK.warn; each(g, R.tricks, (k, [c, d], r, u) => {
    const q = R.cell(g, c, r), n = R.cell(g, c + d, r); if (!q || !q.stone) return; const X = e.px(c + d), Y = -e.feet(r), wide = e.W * .43;
    x.save(); x.lineCap = x.lineJoin = 'round';
    if (!n) { x.globalAlpha = .2 + .16 * u; x.fillStyle = VIOLET; x.fillRect(X - wide, Y, wide * 2, 10 - Y); x.globalAlpha = 1; lay(x, () => { for (const s of [-1, 1]) { x.moveTo(X + s * wide, Y); x.lineTo(X + s * wide, 8); } }, [[VIOLET, 2.5, [8, 7]]]); const run = e.calm ? 0 : e.now / 14 % 52; for (let y = Y + 26 + run; y < -6; y += 52) chevron(x, X, y, Math.PI / 2, 1); }
    x.globalAlpha = .38 + .22 * u; e.stone(q.stone, X, Y); x.globalAlpha = 1; const up = q.mate ? 98 : 48;
    x.fillStyle = VIOLET + '30'; x.beginPath(); x.roundRect(X - wide, Y - up, wide * 2, up + 2, 11); x.fill(); lay(x, () => x.roundRect(X - wide, Y - up, wide * 2, up + 2, 11), [[DARK, 6], [PALE, 3.4, [9, 7]]]); x.restore();
  });
}
// In front of them: the arrow, the ring and the stars.
function over(x, g, R, e) {
  const T = R.tricks, hits = new Set(); x.save(); x.lineCap = x.lineJoin = 'round';
  each(g, T, (k, [c, d], r, u) => {
    const X = e.px(c), Y = -e.feet(r) - 21, go = e.calm ? 0 : Math.sin(e.now / (170 - 90 * u)) * 5, a = X + d * 17, b = X + d * (e.W * .74) + d * go;
    lay(x, () => { x.moveTo(a, Y); x.lineTo(b, Y); x.moveTo(b - d * 13, Y - 13); x.lineTo(b, Y); x.lineTo(b - d * 13, Y + 13); }, [[DARK, 15], [PALE, 9.5], [VIOLET, 5]]);
    for (const h of T.under(g, r, [c, d], k)) hits.add(h);
  });
  for (const k of T.busy(g)) { const X = e.px(k.x), Y = -k.y * e.H, z = (k.giant ? 50 : 32) + (k.wise || e.calm ? 0 : Math.abs(Math.sin(e.now / 190)) * 3), u = Math.max(0, k.shove.t) / R.TRICK.warn, ring = v => () => x.arc(X, Y, z, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v); lay(x, ring(1), [[DARK, 8], [k.wise ? '#6d5f8a' : '#ffffff', 2.5]]); lay(x, ring(u), [[k.wise ? '#a99bc4' : VIOLET, 6]]); }
  for (const k of hits) e.star(e.px(k.x), -k.y * e.H - (k.giant ? 58 : 36), 11); x.restore();
}
// A mate that has just been for a ride sees stars.
function dizzy(x, X, Y, now, calm, left) { x.save(); x.globalAlpha = Math.min(1, left * 2); for (let i = 0; i < 3; i++) { const a = i * 2.094 + (calm ? .5 : now / 260), z = 1 + Math.sin(a) * .25; x.translate(X + Math.cos(a) * 21, Y + Math.sin(a) * 6); x.fillStyle = GOLD; x.strokeStyle = DARK; x.lineWidth = 2; x.beginPath(); for (let j = 0; j < 10; j++) { const b = j * .6283 - 1.571, r = (j % 2 ? 3 : 6.5) * z; x.lineTo(Math.cos(b) * r, Math.sin(b) * r); } x.closePath(); x.stroke(); x.fill(); x.translate(-X - Math.cos(a) * 21, -Y - Math.sin(a) * 6); } x.restore(); }
// Sets how a Nudgeling is drawn next. Call rest() afterwards, so pictures of it elsewhere stay in the climbing pose.
function pose(k, warn) { const s = k.shove; Nudge.pose = k.fall ? 'fright' : s ? 'push' : k.scared > 0 ? 'fright' : k.laugh > 0 ? 'laugh' : 'climb'; if (s && s.list[0]) { Nudge.dir = s.list[0][1]; Nudge.u = 1 - Math.max(0, s.t) / warn; } }
const rest = () => { Nudge.pose = 'climb'; Nudge.u = 0; };
root.Shoves = { under, over, dizzy, pose, rest };
})(globalThis);
