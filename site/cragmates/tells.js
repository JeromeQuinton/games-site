// Shows where a boss's attack will land, how long is left, and which mates are safe. Drawing only; the rules are in core.js.
(function (root) {
const RED = '#ff3f6e', DARK = '#3a0c1c', SAFE = '#2fcf8f', DEEP = '#0c3a28';
const ICON = {
  B(x) { x.beginPath(); x.moveTo(-6, 5); x.lineTo(-7, -1); x.lineTo(-2, -6); x.lineTo(5, -5); x.lineTo(7, 1); x.lineTo(5, 5); x.closePath(); x.fill(); },
  Y(x) { x.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 6, c = Math.cos(a) * 7, s = Math.sin(a) * 7; x.moveTo(-c, -s); x.lineTo(c, s); } x.stroke(); },
  Z(x) { x.beginPath(); for (const d of [-4.5, 0, 4.5]) { x.moveTo(d, 6); x.quadraticCurveTo(d - 4, 2, d, 0); x.quadraticCurveTo(d + 4, -2, d, -6); } x.stroke(); },
  W(x) { x.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * 8, s = Math.sin(a) * 8; x.moveTo(-c, -s); x.lineTo(c, s); } x.stroke(); x.beginPath(); for (let i = 0; i <= 6; i++) x.lineTo(Math.cos(i * Math.PI / 3) * 4.5, Math.sin(i * Math.PI / 3) * 4.5); x.stroke(); },
  tick(x) { x.beginPath(); x.moveTo(-6, 0); x.lineTo(-2, 5); x.lineTo(6, -5); x.stroke(); } };
function disc(x, X, Y, fill, line, icon) { x.save(); x.translate(X, Y); x.fillStyle = fill; x.strokeStyle = line; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); x.stroke(); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; ICON[icon](x); x.restore(); }
// "u" runs from 1, just announced, to 0, landing now. The ring drains with it. Brackets close in once the boss has settled on it, except on a calm screen.
// Brumble's frost is blue, with no brackets: it covers a row, and no single mate can dodge it.
function target(x, X, Y, u, icon, calm) {
  const R = 30, frost = icon === 'Y', RED = frost ? '#29a9e0' : '#ff3f6e', DARK = frost ? '#0c2c44' : '#3a0c1c'; x.save(); x.translate(X, Y); x.lineCap = 'round';
  x.strokeStyle = DARK; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke(); x.strokeStyle = frost ? '#d8f6ff' : '#ffd5de'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke();
  x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.001, u)); x.stroke();
  if (!calm && !frost) { const d = R + 5 + u * 20; for (const [c, w] of [[DARK, 7], ['#fff', 3.5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; x.moveTo(Math.cos(a - .22) * d, Math.sin(a - .22) * d); x.arc(0, 0, d, a - .22, a + .22); } x.stroke(); } }
  x.restore(); disc(x, X + 23, Y - 23, RED, DARK, icon);
}
const each = (g, R, f) => { if (!g.over) for (const k of g.critters) { const at = R.foretell(g, k); if (at != null) f(k, Math.min(1, Math.max(0, k.gaze / R.TELL[k.type])), R.CRITTERS[k.type], at); } };
// Behind the mates: Brumble's row, a pale sheet of ice hung with icicles, with the brighter part draining away towards the moment it lands. The wind's box is darker, flat-edged and full of arrows, so the two differ by shape and brightness as well as colour.
const TEETH = [15, 9, 19, 11, 16, 8, 18, 12];
function ice(x, y, H, u) {
  x.fillStyle = '#e6f8ff70'; x.fillRect(8, y, 384, H); x.fillStyle = '#e6f8ff66'; x.fillRect(8, y, 384 * u, H);
  teeth(x, y);
}
function teeth(x, y) { x.fillStyle = '#fff'; x.strokeStyle = '#0c2c44'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); x.moveTo(8, y); for (let i = 0; i < 24; i++) { x.lineTo(16 + i * 16, y + TEETH[i * 5 % 8]); x.lineTo(24 + i * 16, y + 3); } x.lineTo(392, y); x.closePath(); x.stroke(); x.fill(); }
let frosted = [];
function under(x, g, R, o) { frosted = []; each(g, R, (k, u, K, at) => { if (!K.frost) return; const also = R.second(g, k); for (const row of also == null ? [at] : [at, also]) { const y = -(row + 1) * o.H; frosted.push(y); ice(x, y, o.H, u); } }); }
// The frame of the wind's box, over its blue. Its dark edge shows on pale ice as well as on the wall, and where the box lies over a frosted row the icicles are painted again in front, so both can be read.
function gust(x, y, h) { for (const [c, w] of [['#0d2b33', 7], ['#fff', 3]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'miter'; x.strokeRect(8, y, 384, h); } for (const Y of frosted) if (Y >= y && Y < y + h) teeth(x, Y); }
// Three chevrons showing where the boss itself is about to go: "a" is the angle, "n" how far it starts from the boss.
function going(x, X, Y, a, n, now, calm) { x.save(); x.translate(X, Y); x.rotate(a); x.lineCap = x.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const d = n + i * 15 + (calm ? 0 : (now / 40) % 15); for (const [c, w] of [[DARK, 9], ['#ffd23f', 4.5]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(d - 8, -13); x.lineTo(d, 0); x.lineTo(d - 8, 13); x.stroke(); } } x.restore(); }
// In front of everything on the tower.
function over(x, g, R, o) {
  each(g, R, (k, u, K, at) => {
    const X0 = o.px(k.x) + o.apart(k), Y0 = o.py(k.y), wide = k.second ? 21 : 15; if (k.second && K.boil && !R.plugOf(g, at)) going(x, X0, Y0 - 60, -Math.PI / 2, 22, o.now, o.calm); if (k.second && K.weave) { const d = R.swing(g, k); if (d) going(x, X0, Y0, d > 0 ? 0 : Math.PI, 50, o.now, o.calm); }
    if (K.weave) return target(x, o.px(at.c), -at.r * o.H, u, 'W', o.calm);
    const all = R.marked(g, k); if (all.length > 1 && k.type === 'B') all.sort((a, b) => a.q.c - b.q.c); for (const { q, safe } of all) { const X = o.px(q.c), Y = -o.feet(q.r) - 25 - (q.stone ? 39 : 0);
      if (safe) { disc(x, X + 23, Y - 23, SAFE, DEEP, 'tick'); continue; }
      if (k.type === 'B') { const x0 = X0, y0 = Y0 - 23; for (const [c, w] of [[DARK + '99', 7], [RED + 'cc', 2 + (1 - u) * 4]]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); for (const d of all.length > 1 ? [q === all[0].q ? -wide : wide] : [-wide, wide]) { const a = Math.atan2(y0 - Y, x0 + d - X); x.moveTo(x0 + d, y0); x.lineTo(X + Math.cos(a) * 30, Y + Math.sin(a) * 30); } x.stroke(); } }
      target(x, X, Y, u, k.type, o.calm || k.aim == null); }
  });
}
root.Tells = { under, gust, over };
})(globalThis);
