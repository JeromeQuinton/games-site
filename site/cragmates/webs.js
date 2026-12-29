// Draws a web in two parts, because it does two things. A thick pale net with hanging drops is where boulders stop: one drop falls for each small boulder it takes to tear it. A pink twisted rope with arrows is where critters swing into the next column. With stone in the way nobody can swing, so the rope hangs loose and the arrows go. Drawing only; the rules are in core.js.
(function (root) {
const DARK = '#1c1430', PALE = '#fffbea', PINK = '#ff5fa2', DEEP = '#8e1550', WET = '#bfeaff';
const lay = (x, draw, coats) => { for (const [c, w, dash] of coats) { x.strokeStyle = c; x.lineWidth = w; x.setLineDash(dash || []); x.beginPath(); draw(); x.stroke(); } x.setLineDash([]); };
function drop(x, X, Y, z) { x.beginPath(); x.moveTo(X, Y - 9 * z); x.bezierCurveTo(X + 2 * z, Y - 4 * z, X + 6 * z, Y - 1 * z, X + 6 * z, Y + 3 * z); x.arc(X, Y + 3 * z, 6 * z, 0, Math.PI); x.bezierCurveTo(X - 6 * z, Y - 1 * z, X - 2 * z, Y - 4 * z, X, Y - 9 * z); x.closePath(); x.strokeStyle = DARK; x.lineWidth = 3; x.stroke(); x.fillStyle = WET; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - 2 * z, Y + 2 * z, 1.8 * z, 0, 7); x.fill(); }
function net(x, X, Y, sag, live, drops) {
  const at = (u, v) => [X + u * (30 - v * 3) , Y - 17 + v * 27 + (1 - u * u) * (5 + sag) * (.4 + v)], line = (a, b) => { x.moveTo(...at(...a)); x.lineTo(...at(...b)); };
  const mesh = () => { for (let i = -3; i < 3; i++) { const u = i / 3, n = (i + 1) / 3; line([u, 0], [n, .5]); line([n, 0], [u, .5]); line([u, .5], [n, 1]); line([n, .5], [u, 1]); } }, edge = () => { for (const v of [0, 1]) for (let i = 0; i <= 8; i++) x[i ? 'lineTo' : 'moveTo'](...at(i / 4 - 1, v)); };
  if (!live) return lay(x, () => { mesh(); edge(); }, [[DARK, 5, [5, 6]], [PALE, 2.6, [5, 6]]]);
  lay(x, mesh, [[DARK, 6], [PALE, 3.2]]); lay(x, edge, [[DARK, 9], [PALE, 5.5]]);
  for (let i = 0; i < drops; i++) { const [a, b] = at(drops === 1 ? 0 : drops === 2 ? i * 1.1 - .55 : (i - 1) * .72, 1); drop(x, a, b + 9, 1); }
}
function rope(x, X, Y, d, W, sag, live, open, o) {
  const A = X + d * 29, B = X + d * W, coats = live ? [[DARK, 9], [PINK, 5.5], [DEEP, 5.5, [3, 6]]] : [[DARK, 6, [6, 8]], [PINK, 3.4, [6, 8]]];
  if (!open) return lay(x, () => { x.moveTo(A, Y - 12); x.quadraticCurveTo(A + d * 13, Y + 2, A + d * 8, Y + 22); }, coats);
  lay(x, () => { x.moveTo(A, Y - 14); x.quadraticCurveTo(A + d * (W - 29) * .5, Y + 20 + sag, B, Y - 10); }, coats);
  if (live) { x.fillStyle = PINK; x.strokeStyle = DARK; x.lineWidth = 3; x.beginPath(); x.arc(B, Y - 10, 6, 0, 7); x.stroke(); x.fill(); }
  const go = o.calm ? 0 : Math.sin(o.now / 190) * 4; for (const i of [0, 1]) { const C = X + d * (34 + i * 13 + go), y = Y - 27; x.lineCap = x.lineJoin = 'round'; lay(x, () => { x.moveTo(C - d * 5, y - 8); x.lineTo(C + d * 5, y); x.lineTo(C - d * 5, y + 8); }, [[DARK, 9.5], [live ? PINK : '#ffb3d2', 5.5]]); }
}
// "near" runs from 0 to 1 while a web is still being spun. "open" is false when stone blocks the next column.
function draw(x, w, o) {
  const X = o.px(w.c), Y = -w.r * o.H, live = w.hp > 0, sag = live && w.hurt < .25 && !o.calm ? Math.sin(w.hurt * 40) * 6 * (1 - w.hurt * 4) : 0;
  x.save(); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = live ? Math.min(1, w.t * 1.5) : .5 + o.near * .5; rope(x, X, Y, w.dir, o.W, sag, live, o.open, o); net(x, X, Y, sag, live, Math.min(3, w.hp || 0)); x.restore();
}
root.Webs = { draw };
})(globalThis);
