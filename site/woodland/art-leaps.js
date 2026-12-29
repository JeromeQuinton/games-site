// What Sorrel slides down, what Kit swings from and what Moss bounces on. ArtLeaps.ground is drawn under everybody, ArtLeaps.air over them. px on the map: 52 a square wide, 48 tall.
(function (root) {
'use strict';
const PW = 52, PH = 48, TAU = Math.PI * 2, INK = '#142E30', LINEN = '#FFF3D7', EMBER = '#FFBC62', { sin, cos, max, min, hypot, atan2, abs, round, PI } = Math;
const COL = { sorrel: EMBER, kit: '#9FD6DD', moss: '#A8D29D' };
const EARTH = { snow: ['#cfe6f2', '#ffffff', '#8fb4cf'], ash: ['#8d7f86', '#c9bcc0', '#564a55'], glass: ['#8d7f86', '#d6c6c4', '#564a55'], clay: ['#8d6a4c', '#b8966c', '#5d4330'], floor: ['#6f5d70', '#9b879a', '#483a50'] };
const SOIL = { hartsease: 'snow', 'ash-nursery': 'ash', 'glass-kiln': 'ash', 'glass-moor': 'glass', 'hundred-year-table': 'floor', 'night-auction': 'floor' };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const P = p => [p.x * PW, p.y * PH], mix = (a, b, k) => a + (b - a) * k;
const seen = (s, v) => s.ends.some(e => e.x * PW > v.x - 220 && e.x * PW < v.x + v.w + 220 && e.y * PH > v.y - 220 && e.y * PH < v.y + v.h + 220);

// ---- the slide: a worn chute with a lip at the top and a little spill at the bottom
function chute(g, s, id) {
  const [ax, ay] = P(s.ends[0]), [bx, by] = P(s.ends[1]), [mid, hi, lo] = EARTH[SOIL[id] || 'clay'], L = hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux, at = (k, w, bend = 0) => [ax + ux * L * k + nx * (w + bend), ay + uy * L * k + ny * (w + bend)];
  // it fades into the ground at both ends, or it looks like a log lying in the wood
  const fade = c => { const q = g.createLinearGradient(...at(-.14, 0), ...at(1.14, 0)); q.addColorStop(0, c + '00'); q.addColorStop(.16, c); q.addColorStop(.84, c); q.addColorStop(1, c + '00'); return q; };
  const band = (w, col, a = -.14, b = 1.14, off = 0) => { g.strokeStyle = fade(col); g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...at(a, off)); g.bezierCurveTo(...at(.33, off, 9), ...at(.66, off, -9), ...at(b, off)); g.stroke(); };
  g.globalAlpha = .4; band(72, INK); g.globalAlpha = 1; band(58, lo); band(47, mid); g.globalAlpha = .5; band(25, hi); g.globalAlpha = 1; for (const o of [-10, 10]) { band(6, lo, -.05, 1.05, o); band(2, hi, 0, 1, o + 3.5); }
  for (let i = 0; i < 9; i++) { const k = (i + .5) / 9, w = (i % 2 ? 1 : -1) * (31 + i * 7 % 5), [x, y] = at(k, w, sin(k * TAU) * 6); oval(g, x, y, 9, 7, INK); oval(g, x, y - 1.5, 6.5, 5, i % 3 ? lo : hi); }
}
// ---- the lilies
function pad(g, x, y, r, dip, flower, turn) {
  y += dip * 6; oval(g, x, y + 6, r * 1.02, r * .62, 'rgba(6,28,38,.5)'); const cut = (R, c, dy = 0) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + dy); g.ellipse(x, y + dy, R, R * .6, 0, turn + .28, turn + TAU - .28); g.closePath(); g.fill(); };
  cut(r + 4, INK); cut(r, '#3f8a4c', 1); cut(r - 2, '#69b45c', -2); cut(r * .72, '#86cc6c', -2.5); g.strokeStyle = '#4c9a50'; g.lineWidth = 2.5; for (let i = 1; i < 7; i++) { const a = turn + i * TAU / 7; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + cos(a) * r * .82, y - 2 + sin(a) * r * .48); g.stroke(); }
  if (flower) { const X = x + cos(turn + 2.4) * r * .5, Y = y - 6 + sin(turn + 2.4) * r * .3; for (const [q, c, z] of [[10.5, INK, 6.5], [9, '#ffb9d2', 5]]) for (let i = 0; i < 6; i++) { const a = i * TAU / 6; oval(g, X + cos(a) * q * .7, Y + sin(a) * q * .5, z, z * .72, c, a); } oval(g, X, Y - 1, 4.5, 3.6, '#ffe08a'); }
}
const pads = s => { const n = max(2, round(hypot(s.ends[1].x - s.ends[0].x, s.ends[1].y - s.ends[0].y) / 1.7)); return Array.from({ length: n - 1 }, (_, i) => ({ x: mix(s.ends[0].x, s.ends[1].x, (i + 1) / n), y: mix(s.ends[0].y, s.ends[1].y, (i + 1) / n) })); };
// ---- the branches: a leafy bough over the gap for each swing, with a loop of vine hanging from it
const boughs = s => { const n = max(2, round(hypot(s.ends[1].x - s.ends[0].x, s.ends[1].y - s.ends[0].y) / 2.6)); return Array.from({ length: n }, (_, i) => ({ x: mix(s.ends[0].x, s.ends[1].x, (i + .5) / n), y: mix(s.ends[0].y, s.ends[1].y, (i + .5) / n) })); }, UP = 146;
const LEAF = { green: ['#4f8f52', '#79b765'], ember: ['#a8683a', '#d99a52'], frost: ['#6f8fb8', '#a9c6e4'] }, TREE = { 'glass-moor': 'frost', 'root-archive': 'ember', 'high-street': 'ember', 'hundred-year-table': 'ember', 'night-auction': 'ember', 'ash-nursery': 'ember' };
function bough(g, x, y, i, sway, leaf) {
  const f = i % 2 ? -1 : 1; g.save(); g.translate(x, y - UP); g.scale(f, 1); g.lineCap = 'round';
  for (const [w, c] of [[19, INK], [12.5, '#8a5f3c'], [4, '#b98556']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-64, -13 - (w < 5 ? 2 : 0)); g.quadraticCurveTo(-14, 5 - (w < 5 ? 3 : 0), 52, -7 - (w < 5 ? 2 : 0)); g.stroke(); }
  for (const [X, Y, r] of [[-60, -18, 21], [-38, -24, 17], [44, -16, 19], [62, -8, 14], [20, -15, 12]]) oval(g, X + sway * 2, Y, r + 3.5, r * .8 + 3.5, INK); for (const [X, Y, r] of [[-60, -18, 21], [-38, -24, 17], [44, -16, 19], [62, -8, 14], [20, -15, 12]]) { oval(g, X + sway * 2, Y, r, r * .8, leaf[0]); oval(g, X + sway * 2 - 3, Y - 4, r * .6, r * .42, leaf[1]); }
  g.restore();
}
function vine(g, x, y, X, Y) { for (const [w, c] of [[8, INK], [4, '#86b85e']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + 5, X, Y); g.stroke(); } }
// ---- the post: whose place this is. It glows when that hero is here.
function post(g, e, s, side, on, t, calm) {
  const x = e.x * PW + side[0], y = e.y * PH + side[1], c = COL[s.who]; oval(g, x, y + 2, 13, 5, 'rgba(0,0,0,.35)'); g.fillStyle = INK; g.fillRect(x - 5, y - 30, 10, 32); g.fillStyle = '#a87547'; g.fillRect(x - 2.5, y - 28, 5, 28);
  if (on) { g.globalAlpha = .28 + (calm ? 0 : .12 * sin(t * 3)); oval(g, x, y - 41, 29, 27, c); g.globalAlpha = 1; } oval(g, x, y - 41, 19, 18, INK); oval(g, x, y - 41, 15.5, 14.5, on ? c : '#8b9a94'); g.fillStyle = g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; const Y = y - 41; g.beginPath();
  if (s.who === 'sorrel') { g.moveTo(x - 8, Y - 7); g.quadraticCurveTo(x, Y - 10, x + 8, Y - 7); g.quadraticCurveTo(x + 8, Y + 5, x, Y + 9.5); g.quadraticCurveTo(x - 8, Y + 5, x - 8, Y - 7); g.fill(); g.strokeStyle = LINEN; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, Y - 6); g.lineTo(x, Y + 5); g.moveTo(x - 4.5, Y - 2); g.lineTo(x + 4.5, Y - 2); g.stroke(); }
  else if (s.who === 'kit') { g.lineWidth = 3.6; g.moveTo(x - 10, Y - 6); g.quadraticCurveTo(x, Y - 9, x + 10, Y - 6); g.stroke(); g.lineWidth = 2.8; g.beginPath(); g.moveTo(x - 1, Y - 7); g.quadraticCurveTo(x - 7, Y + 3, x, Y + 7); g.quadraticCurveTo(x + 7, Y + 3, x + 1, Y - 7); g.stroke(); }
  else { g.moveTo(x, Y); g.ellipse(x, Y, 10.5, 7.5, 0, -.35, TAU - 1.1); g.closePath(); g.fill(); }
}
const stands = s => s.ends.map((e, i) => { const o = s.ends[1 - i], a = atan2((o.y - e.y) * PH, (o.x - e.x) * PW), f = abs(cos(a)) > .5 ? -1 : 1; return f < 0 ? [cos(a) * 26, -36 + sin(a) * 8] : [40, sin(a) * 14]; });

function ground(g, W, t, v, calm) {
  for (const s of W.leaps || []) { if (!seen(s, v)) continue; const J = W.leap && W.leap.s === s ? W.leap : null, on = !!root.Leaps.able(W, s.who); g.save();
    if (s.how === 'slide') chute(g, s, W.id);
    else if (s.how === 'bounce') pads(s).forEach((p, i) => { const dip = J ? J.riders.reduce((m, r) => max(m, 1 - hypot(r.u.x - p.x, r.u.y - p.y) * 1.6), 0) : 0; pad(g, p.x * PW, p.y * PH + (calm ? 0 : sin(t * 1.3 + i * 2) * 1.6), 33, dip, i % 2 === 0, i * 2.1 + .6); if (dip > .3) { g.globalAlpha = dip * .6; g.strokeStyle = '#dff6f4'; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x * PW, p.y * PH + 6, 40 + (1 - dip) * 26, 23 + (1 - dip) * 14, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } });
    else for (const p of boughs(s)) oval(g, p.x * PW, p.y * PH + 4, 52, 15, 'rgba(4,16,20,.4)');
    const b = stands(s); s.ends.forEach((e, i) => { if (!(s.hidden && i)) post(g, e, s, b[i], on, t, calm); else post(g, e, s, b[i], true, t, calm); });
    if (J && J.how === 'slide') for (const r of J.riders) if (r.t > 0 && !r.done) board(g, r, J); g.restore(); }
}
// the shield they all sit on, and what it throws up behind
function board(g, r, J) {
  const x = r.u.x * PW, y = (r.u.y - (r.u.z || 0)) * PH, k = r.t / J.T; oval(g, x, y + 5, 29, 14, INK); oval(g, x, y + 3, 25, 11, '#d9984e'); oval(g, x, y + 2, 17, 7, '#ffcf8a'); g.fillStyle = LINEN; g.globalAlpha = .75; for (let i = 0; i < 6; i++) { const q = (k * 5 + i * .37) % 1; g.beginPath(); g.arc(x - cos(J.dir) * (24 + q * 40) - sin(J.dir) * (i - 2.5) * 6, y - sin(J.dir) * (20 + q * 34) + cos(J.dir) * (i - 2.5) * 5 - q * 12, 5.5 * (1 - q) + 1, 0, 7); g.fill(); } g.globalAlpha = 1;
}
function air(g, W, t, v, calm) {
  for (const s of W.leaps || []) { if (s.how !== 'swing' || !seen(s, v)) continue; const J = W.leap && W.leap.s === s ? W.leap : null, l = boughs(s), held = new Set; g.save();
    if (J) for (const r of J.riders) if (r.t > 0 && !r.done) { const u = r.u, x = u.x * PW, y = (u.y - (u.z || 0)) * PH - 58; let i = 0, m = 1e9; l.forEach((p, n) => { const d = hypot(p.x - u.x, p.y - u.y); if (d < m) { m = d; i = n; } }); held.add(i); vine(g, l[i].x * PW, l[i].y * PH - UP, x + cos(J.dir) * 8, y); }
    const near = root.World.lead(W), hide = l.some(p => abs(p.x - near.x) < 1.1 && near.y > p.y - 3.4 && near.y < p.y - 1.2) && !J ? .45 : 1; g.globalAlpha = hide;
    l.forEach((p, i) => { const w = calm ? 0 : sin(t * 1.1 + i * 1.9); if (!held.has(i)) { const x = p.x * PW, y = p.y * PH - UP; vine(g, x - 9, y, x + w * 5 - 1, y + 66); vine(g, x + 9, y, x + w * 5 + 1, y + 66); } bough(g, p.x * PW, p.y * PH, i, w, LEAF[TREE[W.id] || 'green']); }); g.restore(); }
}
root.ArtLeaps = { ground, air };
})(typeof window === 'undefined' ? globalThis : window);
