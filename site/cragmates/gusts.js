// Shows what the coming gust will do: who gets thrown, which stone they will hit, and which mate is worth turning to stone before it blows. Drawing only; the rules are in core.js.
(function (root) {
const GOLD = '#ffd23f', DARK = '#5a1a0c', ICE = '#d9f4ff', DEEP = '#0d2b33';
function dart(x, X, Y, d, n, c, k) { x.lineCap = x.lineJoin = 'round'; for (const [s, w] of [[k, 9], [c, 4.5]]) { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + d * n, Y); x.moveTo(X + d * (n - 8), Y - 8); x.lineTo(X + d * n, Y); x.lineTo(X + d * (n - 8), Y + 8); x.stroke(); } }
function smack(x, X, Y, z) { x.save(); x.translate(X, Y); x.scale(z, z); x.fillStyle = GOLD; x.strokeStyle = DARK; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 7 : 14; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.stroke(); x.fill(); x.restore(); }
// Mates that would catch somebody if they were stone, with how many.
function catches(list, R, g) { const m = new Map(); for (const f of list) { const q = R.cell(g, f.c, f.r); if (!f.stone && q && q.mate && !(q.mate.ice > 0)) m.set(q, (m.get(q) || 0) + 1); } return m; }
function over(x, g, R, o) {
  if (!g.wind.dir || g.over) return; const list = R.flung(g), d = g.wind.dir, z = o.calm ? 1 : 1 + Math.sin(o.now / 90) * .12;
  for (const f of list) { const X = o.px(f.k.x), Y = o.py(f.k.y) - 24; if (f.stone) smack(x, X + d * 30, Y, z); else dart(x, X + d * 17, Y, d, 19, ICE, DEEP); }
  for (const [q, n] of catches(list, R, g)) {
    const X = o.px(q.c), Y = -o.feet(q.r); for (const [c, w] of [[DARK, 7], [GOLD, 3.5]]) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash([11, 7]); x.lineDashOffset = o.calm ? 0 : -o.now / 40; x.beginPath(); x.roundRect(X - 33, Y - 54, 66, 58, 11); x.stroke(); } x.setLineDash([]); x.lineDashOffset = 0;
    if (n > 1) { smack(x, X + 27, Y - 52, 1.15); x.fillStyle = DARK; x.font = '900 15px ' + o.font; x.textAlign = 'center'; x.fillText(n, X + 27, Y - 47); }
  }
}
root.Gusts = { over, catches };
})(globalThis);
